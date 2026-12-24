// stores/useAccountStore.js
// Versi Supabase — menggantikan versi localStorage
import { saveStatus } from "~/composables/useSaveStatus";
import { defineStore } from "pinia";
import { supabase } from "../lib/supabase";
import { createEditorId } from "~/utils/invitation-id";
import { getDefaultMaxUndangan } from "~/utils/customer-quota";
import {
  DEFAULT_CUSTOMER_PASSWORD,
  normalizeEmail,
} from "~/utils/auth-credentials";
import {
  formatRupiahNumber,
  getCreditCost,
  getPackageCredits,
  getPackageDays,
} from "~/config/paket";
import { calculatePromoDiscount, isPromoExpired } from "~/utils/promo";
import { adminQuery } from "~/utils/admin-query";

const palette = [
  "#7ecec4",
  "#f6ad55",
  "#b794f4",
  "#68d391",
  "#fc8181",
  "#4299e1",
];
const resolveDays = (paket) => getPackageDays(paket);

let saveSeq = 0;
let retryTimer = null;

export const useAccountStore = defineStore("account", {
  state: () => ({
    currentUser: null,
    lastInvitationError: "",
    customers: [],
    orders: [],
    invitations: [],
    promos: [],
    _loaded: false,
  }),

  getters: {
    activeCustomers: (state) =>
      state.customers.filter((c) => c.status === "aktif"),
    defaultCustomer: (state) =>
      state.customers.find((c) => c.status === "aktif") ??
      state.customers[0] ??
      null,
    pendingOrders: (state) =>
      state.orders.filter(
        (o) => o.status === "menunggu_konfirmasi" || o.status === "pending",
      ),
    ordersAwaitingConfirmation: (state) =>
      state.orders.filter((o) => o.status === "menunggu_konfirmasi"),

    invitationCountByCustomer: (state) => (customerOrRef) => {
      if (!customerOrRef) return 0;
      const id =
        typeof customerOrRef === "object" ? customerOrRef.id : customerOrRef;
      const email =
        typeof customerOrRef === "object" ? customerOrRef.email : null;
      if (id)
        return state.invitations.filter(
          (i) => String(i.customerId) === String(id),
        ).length;
      if (email)
        return state.invitations.filter((i) => i.email === email).length;
      return 0;
    },

    customerInvitations: (state) => {
      if (state.currentUser?.role !== "customer") return [];
      const customerId = state.currentUser?.id;
      if (customerId)
        return state.invitations.filter(
          (i) => String(i.customerId) === String(customerId),
        );
      return state.invitations.filter(
        (i) => i.email === state.currentUser?.email,
      );
    },

    getCustomerById: (state) => (id) =>
      state.customers.find((c) => c.id === id) ?? null,
    getCustomerByEmail: (state) => (email) => {
      const key = normalizeEmail(email);
      return (
        state.customers.find((c) => normalizeEmail(c.email) === key) ?? null
      );
    },
    getOrderByInvoiceCode: (state) => (code) =>
      state.orders.find(
        (o) =>
          String(o.invoiceCode || "").toUpperCase() ===
          String(code || "").toUpperCase(),
      ) ?? null,
    getPromoByCode: (state) => (code) => {
      const key = String(code || "")
        .trim()
        .toUpperCase();
      return (
        state.promos.find(
          (p) => p.code === key && p.active && !isPromoExpired(p),
        ) ?? null
      );
    },
    customerOrders: (state) => (customerRef) => {
      if (!customerRef) return [];
      const id = typeof customerRef === "object" ? customerRef.id : customerRef;
      const email =
        typeof customerRef === "object"
          ? normalizeEmail(customerRef.email || "")
          : "";
      return state.orders.filter((o) => {
        if (id && String(o.customerId) === String(id)) return true;
        if (email && normalizeEmail(o.email) === email) return true;
        return false;
      });
    },
    customerInvitationQuota: (state) => (customerOrRef) => {
      if (!customerOrRef)
        return { used: 0, max: 0, remaining: 0, canCreate: false };
      const id =
        typeof customerOrRef === "object" ? customerOrRef.id : customerOrRef;
      let customer =
        typeof customerOrRef === "object"
          ? customerOrRef
          : (state.customers.find((c) => c.id === id) ?? null);
      // Fallback ke currentUser kalau customers array belum di-load
      if (!customer && state.currentUser?.id === id) {
        customer = state.currentUser;
      }
      if (!customer) return { used: 0, max: 0, remaining: 0, canCreate: false };
      // Batas jumlah undangan per paket (Basic 1 · Premium 2 · Prioritas 2).
      // Admin bisa mengatur per customer lewat customer.maxUndangan; kosong/0 → default paket.
      const credits = Math.max(0, Number(customer.credits ?? 0));
      const cost = getCreditCost(customer.paket);
      const used = state.invitations.filter(
        (i) => String(i.customerId) === String(customer.id),
      ).length;
      const max =
        Number(customer.maxUndangan) > 0
          ? Number(customer.maxUndangan)
          : getDefaultMaxUndangan(customer.paket);
      const limitReached = used >= max;
      const remainingByCredit = Math.floor(credits / cost);
      const remaining = Math.max(0, Math.min(max - used, remainingByCredit));
      return {
        used,
        max,
        remaining,
        credits,
        cost,
        limitReached,
        canCreate:
          customer.status === "aktif" && !limitReached && credits >= cost,
      };
    },
  },

  actions: {
    // ── LOAD SEMUA DATA DARI SUPABASE ──────────────────────────
    async loadAll(force = false) {
      if (this._loaded && !force) return;
      await Promise.all([
        this.loadCustomers(),
        this.loadOrders(),
        this.loadInvitations(),
        this.loadPromos(),
      ]);
      this._loaded = true;

      // Validasi session: kalau customer yang login sudah dihapus dari DB → logout
      const user = this.currentUser;
      if (user?.role === "customer" && user?.email) {
        try {
          // Verifikasi via server API agar tidak bypass RLS
          const res = await $fetch("/api/auth/verify-session", {
            method: "POST",
            body: { email: user.email },
          }).catch(() => null);
          if (res && res.exists === false) {
            this.currentUser = null;
            if (import.meta.client) {
              await navigateTo("/login");
            }
          }
        } catch {
          // Network error — biarkan session tetap ada
        }
      }
    },

    async loadCustomers() {
      try {
        const data = await adminQuery({
          table: "customers",
          operation: "select",
          select: "*",
          order: { column: "id", ascending: true },
        });
        this.customers = (data || []).map(mapCustomer);
        // Samakan saldo credit di sesi customer yang sedang login
        const me = this.currentUser;
        if (me?.role === "customer") {
          const mine = this.customers.find(
            (c) => String(c.id) === String(me.id),
          );
          if (mine) this.currentUser = { ...me, credits: mine.credits };
        }
        return true;
      } catch (err) {
        console.error("loadCustomers:", err);
        return false;
      }
    },

    async loadOrders() {
      try {
        const data = await adminQuery({
          table: "orders",
          operation: "select",
          select: "*",
          order: { column: "created_at", ascending: false },
        });
        this.orders = (data || []).map(mapOrder);
      } catch (err) {
        console.error("loadOrders:", err);
      }
    },

    async loadInvitations() {
      const currentUser = this.currentUser;
      const isAdmin = currentUser?.role === "admin";
      const isCustomer = currentUser?.role === "customer";

      let query = supabase
        .from("invitations")
        // Jangan select editor_data di sini — terlalu besar & mengandung daftarTamu
        // editor_data hanya diambil saat dibutuhkan via loadInvitationEditorData()
        .select(
          "id, editor_id, customer_id, customer_name, email, judul, slug, paket, tanggal_acara, tema, tema_slug, status, views, link, foto, theme_color, thumb_bg, thumb_color, monogram, undangan_aktif, musik_aktif, rsvp_aktif, sound_effect_aktif, sound_typing_aktif, show_logo_watermark, show_musik_watermark, template_pesan_kirim, created_at, updated_at",
        )
        .order("created_at", { ascending: false });

      // Customer hanya bisa load undangan milik sendiri
      if (isCustomer && currentUser?.id) {
        query = query.eq("customer_id", currentUser.id);
      } else if (!isAdmin) {
        // Bukan admin dan bukan customer yang login → tidak load apa-apa
        // (preview publik pakai loadPublicInvitationBySlug yang terpisah)
        // JANGAN reset this.invitations — bisa hapus data yang sudah di-load via loadPublicInvitationBySlug
        return;
      }

      const { data, error } = await query;
      if (error) {
        console.error("loadInvitations:", error);
        return false;
      }
      // Pertahankan editor_data yang sudah dimuat (foto thumbnail) supaya refresh tidak mengosongkannya
      const kept = new Map(this.invitations.map((i) => [i.id, i.editorData]));
      this.invitations = data.map((row) => {
        const inv = mapInvitation(row);
        const prev = kept.get(inv.id);
        if (prev) inv.editorData = prev;
        return inv;
      });
      return true;
    },

    // Ambil editor_data untuk satu undangan — dipanggil saat editor/preview butuh data lengkap
    async loadInvitationEditorData(editorId) {
      const { data, error } = await supabase
        .from("invitations")
        .select("id, editor_id, slug, editor_data")
        .eq("editor_id", String(editorId))
        .single();
      if (error || !data) return null;
      // Merge editor_data ke invitation yang sudah ada di store
      const inv = this.invitations.find(
        (i) => String(i.editorId) === String(editorId),
      );
      if (inv) {
        inv.editorData = data.editor_data;
      }
      return data.editor_data;
    },

    // Ambil flag watermark terbaru dari DB (bisa baru diubah admin) lalu merge ke store
    async refreshWatermark(editorId) {
      const { data, error } = await supabase
        .from("invitations")
        .select("editor_id, show_logo_watermark, show_musik_watermark")
        .eq("editor_id", String(editorId))
        .maybeSingle();
      if (error || !data) return null;
      const inv = this.invitations.find(
        (i) => String(i.editorId) === String(editorId),
      );
      if (inv) {
        inv.showLogoWatermark = data.show_logo_watermark ?? true;
        inv.showMusikWatermark = data.show_musik_watermark ?? true;
      }
      return {
        showLogoWatermark: data.show_logo_watermark ?? true,
        showMusikWatermark: data.show_musik_watermark ?? true,
      };
    },

    // Admin: simpan toggle watermark SEKETIKA ke kolom DB (tidak menunggu autosave editor).
    // Kalau gagal, adminQuery menampilkan toast error — jadi admin tahu bila tidak tersimpan.
    async setWatermark(editorId, { logo, musik }) {
      if (this.currentUser?.role !== "admin") return false;
      const data = {};
      if (typeof logo === "boolean") data.show_logo_watermark = logo;
      if (typeof musik === "boolean") data.show_musik_watermark = musik;
      if (!Object.keys(data).length) return false;
      try {
        await adminQuery({
          table: "invitations",
          operation: "update",
          data,
          match: { editor_id: String(editorId) },
          notify: "Watermark diperbarui",
          notifyId: "editor-watermark",
        });
      } catch (err) {
        console.error("setWatermark:", err);
        return false;
      }
      const inv = this.invitations.find(
        (i) => String(i.editorId) === String(editorId),
      );
      if (inv) {
        if ("show_logo_watermark" in data) inv.showLogoWatermark = logo;
        if ("show_musik_watermark" in data) inv.showMusikWatermark = musik;
      }
      return true;
    },

    // Ambil satu undangan by slug untuk preview publik — tanpa perlu login
    async loadPublicInvitationBySlug(slug) {
      try {
        // Pakai server API route agar tidak terhalang RLS policy anon
        const data = await $fetch(
          `/api/public/invitation/${encodeURIComponent(String(slug))}`,
        );
        if (!data) return null;
        const inv = mapInvitation(data);
        inv.editorData = data.editor_data;
        // Upsert ke invitations array (untuk dipakai hydration)
        const idx = this.invitations.findIndex((i) => i.slug === slug);
        if (idx !== -1) {
          this.invitations[idx] = { ...this.invitations[idx], ...inv };
        } else {
          this.invitations.push(inv);
        }
        return inv;
      } catch (err) {
        console.error("loadPublicInvitationBySlug:", err);
        return null;
      }
    },

    async loadPromos() {
      try {
        // Admin perlu baca semua promo (aktif dan nonaktif) → pakai adminQuery
        // Anon hanya bisa baca promo aktif via RLS policy
        const isAdmin = this.currentUser?.role === "admin";
        if (isAdmin) {
          const data = await adminQuery({
            table: "promos",
            operation: "select",
            select: "*",
            order: { column: "id", ascending: true },
          });
          this.promos = (data || []).map(mapPromo);
        } else {
          const { data, error } = await supabase
            .from("promos")
            .select("*")
            .order("id");
          if (!error) this.promos = (data || []).map(mapPromo);
        }
      } catch (err) {
        console.error("loadPromos:", err);
      }
    },

    // ── AUTH ────────────────────────────────────────────────────
    setCurrentUser(user) {
      this.currentUser = user;
    },
    logout() {
      this.currentUser = null;
      useNotify().info("Berhasil logout");
    },

    async authenticate(email, password) {
      const key = normalizeEmail(email);

      // Gunakan server API route agar credentials tidak dicek dari client
      // (menghindari query langsung ke Supabase dengan anon key)
      try {
        const result = await $fetch("/api/auth/login", {
          method: "POST",
          body: { email: key, password },
        });
        if (!result.success) {
          return { success: false, message: result.message };
        }
        return {
          success: true,
          token: result.token,
          user: { ...result.user, sessionToken: result.token },
        };
      } catch (err) {
        console.warn("Server auth gagal:", err);
      }

      // Customer login tidak bisa fallback ke client-side karena customers table
      // sudah di-lock oleh RLS — kembalikan error yang jelas
      return {
        success: false,
        message: "Server autentikasi tidak tersedia. Hubungi admin.",
      };
    },

    // ── CUSTOMERS ───────────────────────────────────────────────
    async addCustomer(payload, opts = {}) {
      const days = resolveDays(payload.paket);
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + days);
      const maxUndangan =
        payload.maxUndangan ?? getDefaultMaxUndangan(payload.paket);

      const row = {
        nama: payload.nama,
        email: normalizeEmail(payload.email),
        password: payload.password?.trim() || DEFAULT_CUSTOMER_PASSWORD,
        hp: payload.hp || "-",
        paket: payload.paket,
        max_undangan: maxUndangan,
        status: payload.status || "aktif",
        color: palette[this.customers.length % palette.length],
        expiry_date: expiry.toISOString(),
        tgl_daftar: new Date().toISOString(),
      };

      try {
        const data = await adminQuery({
          table: "customers",
          operation: "insert",
          data: row,
          single: true,
          notify: opts.notify ? "Customer berhasil ditambahkan" : undefined,
        });
        const customer = mapCustomer(data);
        this.customers.push(customer);
        // Credit awal sesuai paket (confirmOrder mengatur grant sendiri → opts.skipCredits)
        if (!opts.skipCredits) {
          const initial = payload.credits ?? getPackageCredits(payload.paket);
          if (initial > 0) {
            await this.grantCredits(customer.id, initial, {
              ref: `init:${customer.id}`,
              note: `Credit awal paket ${payload.paket}`,
            });
          }
        }
        return customer;
      } catch (err) {
        console.error("addCustomer:", err);
        return null;
      }
    },

    async updateCustomer(id, patch, opts = {}) {
      const target = this.customers.find((c) => c.id === id);
      if (!target) return { ok: false, message: "Customer tidak ditemukan." };

      const row = {};
      if (patch.nama !== undefined) row.nama = patch.nama;
      if (patch.email !== undefined) row.email = normalizeEmail(patch.email);
      if (patch.password !== undefined) row.password = patch.password;
      if (patch.hp !== undefined) row.hp = patch.hp;
      if (patch.paket !== undefined) {
        row.paket = patch.paket;
        // Hanya hitung expiry dari paket kalau expiryDate tidak di-pass manual
        if (patch.expiryDate === undefined) {
          const days = resolveDays(patch.paket);
          const expiry = new Date();
          expiry.setDate(expiry.getDate() + days);
          row.expiry_date = expiry.toISOString();
        }
      }
      if (patch.paket !== undefined && patch.maxUndangan === undefined) {
        patch = { ...patch, maxUndangan: getDefaultMaxUndangan(patch.paket) };
      }
      if (patch.maxUndangan !== undefined) row.max_undangan = patch.maxUndangan;
      if (patch.status !== undefined) row.status = patch.status;
      if (patch.expiryDate !== undefined) row.expiry_date = patch.expiryDate;

      try {
        await adminQuery({
          table: "customers",
          operation: "update",
          data: row,
          match: { id },
          notify: opts.notify ? "Data customer berhasil disimpan" : undefined,
        });
        Object.assign(target, patch);
        if (row.expiry_date && patch.expiryDate === undefined)
          target.expiryDate = row.expiry_date;
        return { ok: true };
      } catch (err) {
        console.error("updateCustomer:", err);
        return { ok: false, message: err?.message };
      }
    },

    async deleteCustomer(id) {
      try {
        await adminQuery({
          table: "customers",
          operation: "delete",
          match: { id },
          notify: "Customer berhasil dihapus",
        });
        this.customers = this.customers.filter((c) => c.id !== id);
        return true;
      } catch (err) {
        console.error("deleteCustomer:", err);
        return false;
      }
    },

    // ── ORDERS ──────────────────────────────────────────────────
    async addOrder(payload) {
      const row = {
        id:
          payload.id || `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        invoice_code: payload.invoiceCode,
        customer_id: payload.customerId ?? null,
        nama: payload.nama,
        email: normalizeEmail(payload.email),
        hp: payload.hp || "-",
        paket: payload.paket,
        harga: payload.harga,
        diskon: payload.diskon ?? 0,
        kode_unik: payload.kodeUnik ?? 0,
        total: payload.total,
        tanggal: payload.tanggal || new Date().toISOString(),
        status: payload.status || "menunggu_konfirmasi",
        max_undangan:
          payload.maxUndangan ?? getDefaultMaxUndangan(payload.paket),
        catatan: payload.catatan || "",
        catatan_admin: payload.catatanAdmin || "",
        pembayaran_dikonfirmasi: payload.pembayaranDikonfirmasi ?? false,
        login_password: payload.loginPassword || DEFAULT_CUSTOMER_PASSWORD,
      };

      try {
        const data = await adminQuery({
          table: "orders",
          operation: "insert",
          data: row,
          single: true,
          notify: "Pesanan berhasil dikirim",
        });
        const order = mapOrder(data);
        this.orders.unshift(order);
        return order;
      } catch (err) {
        console.error("addOrder:", err);
        return null;
      }
    },

    async updateOrder(id, patch) {
      const target = this.orders.find((o) => o.id === id);
      if (!target) return;

      const row = {};
      if (patch.status !== undefined) row.status = patch.status;
      if (patch.catatanAdmin !== undefined)
        row.catatan_admin = patch.catatanAdmin;
      if (patch.pembayaranDikonfirmasi !== undefined)
        row.pembayaran_dikonfirmasi = patch.pembayaranDikonfirmasi;
      if (patch.confirmedAt !== undefined) row.confirmed_at = patch.confirmedAt;
      if (patch.customerId !== undefined) row.customer_id = patch.customerId;
      if (patch.email !== undefined) row.email = normalizeEmail(patch.email);

      try {
        await adminQuery({
          table: "orders",
          operation: "update",
          data: row,
          match: { id },
        });
        Object.assign(target, patch);
      } catch (err) {
        console.error("updateOrder:", err);
      }
    },

    // Dipanggil dari halaman invoice (pembeli belum tentu login)
    async markOrderPaymentSubmitted(invoiceCode) {
      const { data, error } = await supabase
        .from("orders")
        .update({ status: "menunggu_konfirmasi" })
        .eq("invoice_code", invoiceCode)
        .eq("status", "pending")
        .select("id");
      if (error) console.error("markOrderPaymentSubmitted:", error);
      return !!data?.length;
    },

    async patchCustomer(id, row, patch, notify) {
      const target = this.customers.find((c) => c.id === id);
      if (!target) return { ok: false, message: "Customer tidak ditemukan." };
      try {
        await adminQuery({
          table: "customers",
          operation: "update",
          data: row,
          match: { id },
          notify,
        });
        Object.assign(target, patch);
        return { ok: true };
      } catch (err) {
        return { ok: false, message: err.message };
      }
    },

    async toggleCustomerStatus(id) {
      const c = this.customers.find((x) => x.id === id);
      const status = c?.status === "aktif" ? "nonaktif" : "aktif";
      return this.patchCustomer(
        id,
        { status },
        { status },
        "Status customer diperbarui",
      );
    },

    async extendCustomerExpiry(id, days) {
      const n = Number(days);
      if (!(n > 0))
        return { ok: false, message: "Jumlah hari harus lebih dari 0." };
      const c = this.customers.find((x) => x.id === id);
      const old = c?.expiryDate ? new Date(c.expiryDate) : null;
      const date = old && old > new Date() ? old : new Date();
      date.setDate(date.getDate() + n);
      const iso = date.toISOString();
      return this.patchCustomer(
        id,
        { expiry_date: iso },
        { expiryDate: iso },
        "Masa aktif diperpanjang",
      );
    },

    async deleteOrder(id) {
      try {
        await adminQuery({
          table: "orders",
          operation: "delete",
          match: { id },
        });
        this.orders = this.orders.filter((o) => o.id !== id);
      } catch (err) {
        console.error("deleteOrder:", err);
      }
    },

    async confirmOrder(
      orderId,
      { maxUndangan, credits, catatanAdmin, password },
    ) {
      const order = this.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };

      let customer = this.getCustomerByEmail(order.email);
      const existingCustomer = !!customer;
      const loginPassword =
        password || order.loginPassword || DEFAULT_CUSTOMER_PASSWORD;

      // Hitung expiry: perpanjang dari tanggal expiry lama (kalau belum expired) atau dari sekarang
      const days = resolveDays(order.paket);
      const baseDate =
        customer?.expiryDate && new Date(customer.expiryDate) > new Date()
          ? new Date(customer.expiryDate) // masih aktif → perpanjang dari expiry lama
          : new Date(); // sudah expired / baru → mulai dari sekarang
      baseDate.setDate(baseDate.getDate() + days);
      const newExpiryDate = baseDate.toISOString();

      if (!customer) {
        customer = await this.addCustomer(
          {
            nama: order.nama,
            email: order.email,
            password: loginPassword,
            hp: order.hp,
            paket: order.paket,
            maxUndangan: maxUndangan ?? getDefaultMaxUndangan(order.paket),
            status: "aktif",
          },
          { skipCredits: true },
        );
        if (!customer) {
          return { ok: false, message: "Gagal membuat akun customer." };
        }
        // Override expiry yang baru dihitung addCustomer dengan expiry kita
        await adminQuery({
          table: "customers",
          operation: "update",
          data: { expiry_date: newExpiryDate },
          match: { id: customer.id },
        });
        customer.expiryDate = newExpiryDate;
      } else {
        await this.updateCustomer(customer.id, {
          status: "aktif",
          paket: order.paket,
          maxUndangan:
            maxUndangan ??
            (customer.maxUndangan || getDefaultMaxUndangan(order.paket)),
          // Password hanya diganti kalau admin mengisinya; password pendaftaran tetap dipakai
          ...(password ? { password } : {}),
          expiryDate: newExpiryDate, // set manual agar tidak override dari paket saja
        });
      }

      // Tambah credit sesuai paket. ref = order → konfirmasi ulang tidak menambah dua kali.
      const paketCredits = credits ?? getPackageCredits(order.paket);
      if (paketCredits > 0) {
        const granted = await this.grantCredits(customer.id, paketCredits, {
          ref: `order:${order.id}`,
          note: `Paket ${order.paket} (invoice ${order.invoiceCode || order.id})`,
        });
        if (!granted.ok) {
          return {
            ok: false,
            message: `Gagal menambah credit: ${granted.message}. Coba konfirmasi lagi.`,
          };
        }
      }

      const patch = {
        status: "dikonfirmasi",
        pembayaranDikonfirmasi: true,
        confirmedAt: new Date().toISOString(),
        catatanAdmin: catatanAdmin || "Dikonfirmasi oleh admin",
        customerId: customer.id,
      };

      await this.updateOrder(orderId, patch);

      const keptOwnPassword = !!existingCustomer && !password;
      return {
        ok: true,
        order,
        loginPassword: keptOwnPassword
          ? "(password saat pendaftaran)"
          : loginPassword,
      };
    },

    async rejectOrder(orderId, alasan) {
      const order = this.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };

      const patch = {
        status: "batal",
        catatanAdmin: alasan || "Dibatalkan oleh admin",
      };

      await this.updateOrder(orderId, patch);
      return { ok: true, order };
    },

    async submitPublicRsvp(editorId, rsvpData) {
      let invitation = this.getInvitationByEditorId(editorId);
      if (!invitation) {
        await this.loadInvitations();
        invitation = this.getInvitationByEditorId(editorId);
      }
      if (!invitation)
        return { ok: false, message: "Undangan tidak ditemukan." };

      const snapshot = invitation.editorData || {};
      if (!snapshot.daftarTamu) snapshot.daftarTamu = [];

      const nameKey = String(rsvpData.name || "")
        .trim()
        .toLowerCase();
      let index = snapshot.daftarTamu.findIndex(
        (t) =>
          String(t.nama || "")
            .trim()
            .toLowerCase() === nameKey,
      );

      const isHadir =
        rsvpData.attendance === "Hadir" ||
        rsvpData.attendance === 1 ||
        rsvpData.attendance === true ||
        String(rsvpData.attendance).toLowerCase() === "hadir";
      const tamuRecord = {
        nama: rsvpData.name,
        whatsapp: rsvpData.phone || rsvpData.whatsapp || "",
        hadir: isHadir,
        jumlah: parseInt(rsvpData.jumlah) || 1,
        ucapan: rsvpData.comment || rsvpData.ucapan || "",
        ...(rsvpData.grup ? { grup: rsvpData.grup } : {}),
      };

      if (index !== -1) {
        snapshot.daftarTamu[index] = {
          ...snapshot.daftarTamu[index],
          ...tamuRecord,
        };
      } else {
        tamuRecord.id = Date.now();
        snapshot.daftarTamu.push(tamuRecord);
      }

      const patch = {
        editor_data: snapshot,
      };

      const { error } = await supabase
        .from("invitations")
        .update(patch)
        .eq("editor_id", editorId);

      if (error) {
        console.error("submitPublicRsvp error:", error);
        return { ok: false, message: error.message };
      }

      invitation.editorData = snapshot;
      this.invitations = this.invitations.map((i) =>
        i.editorId === editorId ? { ...i, editorData: snapshot } : i,
      );

      const store = useUndanganStore();
      if (String(store.editorId) === String(editorId)) {
        store.daftarTamu = snapshot.daftarTamu;
      }

      return { ok: true, rsvpData, daftarTamu: snapshot.daftarTamu };
    },

    // ── PROMOS ──────────────────────────────────────────────────
    validatePromo(kode, subtotal) {
      if (!kode || !String(kode).trim())
        return { ok: false, message: "Masukkan kode promo." };
      const promo = this.getPromoByCode(String(kode).trim());
      if (!promo)
        return {
          ok: false,
          message: "Kode promo tidak ditemukan atau tidak aktif.",
        };
      if (promo.minBelanja && subtotal < promo.minBelanja) {
        return {
          ok: false,
          message: `Minimum belanja Rp ${formatRupiahNumber(promo.minBelanja)} untuk kode ini.`,
        };
      }
      const diskon = calculatePromoDiscount(promo, subtotal);
      if (!diskon || diskon <= 0)
        return {
          ok: false,
          message: "Promo tidak berlaku untuk transaksi ini.",
        };
      return {
        ok: true,
        diskon,
        promoKode: promo.code,
        promoLabel: promo.label || promo.code,
      };
    },
    async addPromo(payload) {
      const row = toDbPromo(payload);
      try {
        const data = await adminQuery({
          table: "promos",
          operation: "insert",
          data: row,
          single: true,
          notify: "Promo berhasil ditambahkan",
        });
        const promo = mapPromo(data);
        this.promos.push(promo);
        return promo;
      } catch (err) {
        console.error("addPromo:", err);
        return null;
      }
    },

    async updatePromo(id, patch) {
      const target = this.promos.find((p) => p.id === id);
      if (!target) return;
      const row = toDbPromo({ ...target, ...patch });
      try {
        await adminQuery({
          table: "promos",
          operation: "update",
          data: row,
          match: { id },
          notify: "Promo berhasil disimpan",
        });
        Object.assign(target, patch);
      } catch (err) {
        console.error("updatePromo:", err);
      }
    },

    async deletePromo(id) {
      try {
        await adminQuery({
          table: "promos",
          operation: "delete",
          match: { id },
          notify: "Promo berhasil dihapus",
        });
        this.promos = this.promos.filter((p) => p.id !== id);
      } catch (err) {
        console.error("deletePromo:", err);
      }
    },

    // ── INVITATIONS ─────────────────────────────────────────────
    getInvitationByEditorId(editorId) {
      return this.invitations.find((i) => i.editorId === editorId) ?? null;
    },

    getInvitationBySlug(slug) {
      return this.invitations.find((i) => i.slug === slug) ?? null;
    },

    getCustomerForInvitation(invitation) {
      if (!invitation) return null;
      const customerId = invitation.customerId;
      if (customerId) {
        const c = this.customers.find(
          (c) => String(c.id) === String(customerId),
        );
        if (c) return c;
      }
      if (invitation.email) {
        const key = normalizeEmail(invitation.email);
        const c = this.customers.find((c) => normalizeEmail(c.email) === key);
        if (c) return c;
      }
      return null;
    },

    isCustomerExpired(customer) {
      if (!customer || !customer.expiryDate) return false;
      return new Date(customer.expiryDate) < new Date();
    },

    async addInvitation(payload) {
      // Load customers kalau belum ada
      if (this.customers.length === 0) {
        await this.loadCustomers();
      }

      let customer = this.getCustomerById(payload.customerId);

      // Fallback: cari by currentUser.id
      if (!customer && this.currentUser?.id) {
        customer = this.getCustomerById(this.currentUser.id);
      }

      // Fallback terakhir: pakai currentUser langsung (customers mungkin belum di-load)
      if (!customer && this.currentUser?.role === "customer") {
        customer = this.currentUser;
      }

      if (!customer) {
        console.error(
          "addInvitation: customer tidak ditemukan untuk id:",
          payload.customerId,
        );
        return null;
      }

      // Load invitations kalau belum ada supaya quota counting akurat
      if (this.invitations.length === 0) {
        await this.loadInvitations();
      }

      // Cek kuota sebelum insert
      const quota = this.customerInvitationQuota(customer);
      if (!quota.canCreate) {
        console.error(
          "addInvitation: kuota habis atau akun tidak aktif. quota:",
          quota,
        );
        return null;
      }

      const editorId = payload.editorId || createEditorId();

      const row = {
        id: payload.id || `INV-${editorId}`,
        editor_id: editorId,
        customer_id: payload.customerId,
        customer_name: customer.nama,
        email: normalizeEmail(customer.email),
        judul: payload.judul || "The Wedding Of",
        slug: payload.slug || editorId,
        paket: customer.paket,
        tanggal_acara: payload.tanggalAcara || null,
        tema: payload.tema || "Tema 1",
        tema_slug: payload.temaSlug || "tema-1",
        status: payload.status || "aktif",
        tamu: 0,
        ucapan: 0,
        link: payload.link || `Playmoment.id/${editorId}`,
        views: 0,
        foto: payload.foto || null,
        undangan_aktif: payload.undanganAktif ?? true,
        musik_aktif: payload.musikAktif ?? true,
        rsvp_aktif: payload.rsvpAktif ?? true,
        theme_color: payload.themeColor ?? "#7ecec4",
        thumb_bg: payload.thumbBg ?? "#7ecec4",
        thumb_color: payload.thumbColor ?? "#fff",
        monogram:
          payload.monogram ??
          customer.nama
            .split(" ")
            .map((x) => x[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
        editor_data: payload.editorData ?? {},
      };

      // Potong credit + simpan undangan di server (atomik). Credit balik otomatis kalau gagal simpan.
      this.lastInvitationError = "";
      const res = await callCreditsApi(
        "create-invitation",
        { row, customerId: customer.id },
        this.currentUser?.sessionToken,
      );
      if (!res.ok) {
        console.error("addInvitation:", res.message);
        this.lastInvitationError = res.message || "Gagal membuat undangan.";
        useNotify().error("Gagal membuat undangan", {
          description: this.lastInvitationError,
        });
        return null;
      }

      this._syncCredits(customer.id, res.credits);
      const invitation = mapInvitation(res.data);
      this.invitations.unshift(invitation);
      useNotify().success("Undangan berhasil dibuat", {
        description: `${res.cost} credit terpakai · sisa ${res.credits} credit`,
      });
      return invitation;
    },

    // ── CREDIT ──────────────────────────────────────────────────
    _syncCredits(customerId, credits) {
      if (typeof credits !== "number") return;
      const c = this.customers.find((c) => String(c.id) === String(customerId));
      if (c) c.credits = credits;
      const me = this.currentUser;
      if (me?.role === "customer" && String(me.id) === String(customerId)) {
        this.currentUser = { ...me, credits };
      }
    },

    /** Admin: tambah (type 'grant') atau koreksi ± (type 'adjust') credit customer. */
    async grantCredits(
      customerId,
      amount,
      { type = "grant", ref = null, note = "" } = {},
    ) {
      const res = await callCreditsApi(
        "grant",
        { customerId, amount, type, ref, note },
        this.currentUser?.sessionToken,
      );
      if (res.ok) this._syncCredits(customerId, res.credits);
      return res;
    },

    async updateInvitation(id, patch, opts = {}) {
      const target = this.invitations.find((i) => i.id === id);
      if (!target) return { ok: false, message: "Undangan tidak ditemukan." };
      const row = toDbInvitationPatch(patch);
      try {
        await adminQuery({
          table: "invitations",
          operation: "update",
          data: row,
          match: { id },
          notify: opts.notify,
          notifyId: opts.notifyId,
        });
        Object.assign(target, patch);
        return { ok: true };
      } catch (err) {
        console.error("updateInvitation:", err);
        return { ok: false, message: err?.message };
      }
    },

    /**
     * Hapus undangan + kembalikan credit-nya (atomik di server).
     * Refund = biaya paket saat undangan dibuat (inv.paket → getCreditCost).
     */
    async deleteInvitation(id, opts = {}) {
      const target = this.invitations.find((i) => i.id === id);
      const customerId = target?.customerId;
      const refund = customerId ? getCreditCost(target.paket) : 0;

      // Undangan milik customer → lewat server supaya hapus & refund satu transaksi
      if (customerId) {
        const res = await callCreditsApi(
          "delete-invitation",
          { id, customerId, refund },
          this.currentUser?.sessionToken,
        );
        if (!res.ok) {
          console.error("deleteInvitation:", res.message);
          useNotify().error("Gagal menghapus undangan", {
            description: res.message || "Coba lagi.",
          });
          return false;
        }
        this.invitations = this.invitations.filter((i) => i.id !== id);
        this._syncCredits(customerId, res.credits);
        if (opts.notify) {
          if (res.refundFailed) {
            useNotify().error(
              "Undangan terhapus, tapi credit gagal dikembalikan",
              {
                description: "Hubungi admin untuk pengembalian credit.",
              },
            );
          } else {
            useNotify().success("Undangan berhasil dihapus", {
              description: `${res.refunded ?? 0} credit dikembalikan · saldo ${res.credits} credit`,
            });
          }
        }
        return true;
      }

      // Undangan tanpa customer (data lama/admin) → hapus biasa
      try {
        await adminQuery({
          table: "invitations",
          operation: "delete",
          match: { id },
          notify: opts.notify ? "Undangan berhasil dihapus" : undefined,
        });
        this.invitations = this.invitations.filter((i) => i.id !== id);
        return true;
      } catch (err) {
        console.error("deleteInvitation:", err);
        return false;
      }
    },

    // Gagal simpan → dicoba lagi otomatis; simpanan yang lebih baru menggantikan percobaan lama.
    async saveEditorSnapshot(editorId, snapshot, attempt = 0) {
      clearTimeout(retryTimer);
      const seq = ++saveSeq;
      saveStatus.value = "saving";
      let ok = false;
      try {
        ok = await this.writeEditorSnapshot(editorId, snapshot);
      } catch (err) {
        console.error("saveEditorSnapshot:", err);
      }
      if (seq !== saveSeq) return;
      saveStatus.value = ok ? "saved" : "error";
      if (!ok && import.meta.client) {
        const wait = [3000, 6000, 12000][attempt] || 30000;
        retryTimer = setTimeout(
          () => this.saveEditorSnapshot(editorId, snapshot, attempt + 1),
          wait,
        );
      }
    },

    async writeEditorSnapshot(editorId, snapshot) {
      let invitation = this.getInvitationByEditorId(editorId);
      // Jika belum loaded (misal akses langsung via URL), load dulu dari DB
      if (!invitation) {
        await this.loadInvitations();
        invitation = this.getInvitationByEditorId(editorId);
      }
      if (!invitation) {
        console.warn(
          "saveEditorSnapshot: invitation not found for editorId:",
          editorId,
        );
        useNotify().error("Undangan tidak ditemukan", {
          description: "Perubahan belum tersimpan. Muat ulang halaman.",
          id: "editor-save",
        });
        return false;
      }

      const fotoCouple = snapshot?.undangan?.fotoCouple;

      // Tentukan status kolom berdasarkan undanganAktif
      // - undanganAktif = true  → 'aktif'
      // - undanganAktif = false → 'nonaktif'
      // Ini agar status badge di halaman /undangan (customer) sinkron dengan toggle editor
      const undanganAktifVal =
        typeof snapshot?.undanganAktif === "boolean"
          ? snapshot.undanganAktif
          : (invitation.undanganAktif ?? true);
      const derivedStatus = undanganAktifVal ? "aktif" : "nonaktif";

      const canEditWatermark = this.currentUser?.role === "admin";

      // Sync semua kolom dedicated agar tabel tidak stale
      const patch = {
        editor_data: snapshot,
        judul: snapshot?.undangan?.judul || invitation.judul,
        foto:
          fotoCouple && !fotoCouple.startsWith("/assets")
            ? fotoCouple
            : invitation.foto,
        // Status sinkron dengan toggle undanganAktif
        status: derivedStatus,
        // Kolom boolean status — selalu sync dari snapshot
        undangan_aktif: undanganAktifVal,
        musik_aktif:
          typeof snapshot?.musikAktif === "boolean"
            ? snapshot.musikAktif
            : (invitation.musikAktif ?? true),
        rsvp_aktif:
          typeof snapshot?.rsvpAktif === "boolean"
            ? snapshot.rsvpAktif
            : (invitation.rsvpAktif ?? true),
        sound_effect_aktif:
          typeof snapshot?.soundEffectAktif === "boolean"
            ? snapshot.soundEffectAktif
            : (invitation.soundEffectAktif ?? false),
        sound_typing_aktif:
          typeof snapshot?.soundTypingAktif === "boolean"
            ? snapshot.soundTypingAktif
            : (invitation.soundTypingAktif ?? false),
        // Watermark logo PlayMoment + sosmed & nama musik: HANYA admin yang boleh mengubah.
        // Customer selalu memakai nilai DB, supaya simpanan editor customer yang basi
        // tidak menimpa pengaturan admin.
        show_logo_watermark: canEditWatermark
          ? typeof snapshot?.showLogoWatermark === "boolean"
            ? snapshot.showLogoWatermark
            : (invitation.showLogoWatermark ?? true)
          : (invitation.showLogoWatermark ?? true),
        show_musik_watermark: canEditWatermark
          ? typeof snapshot?.showMusikWatermark === "boolean"
            ? snapshot.showMusikWatermark
            : (invitation.showMusikWatermark ?? true)
          : (invitation.showMusikWatermark ?? true),
        // Tema
        tema_slug: snapshot?.temaSlug || invitation.temaSlug || "tema-1",
        // Tanggal acara: dari kolom "Tgl Acara Utama" di Pengaturan (terpisah dari teks tema).
        // Belum pernah diisi → pertahankan nilai lama di database.
        tanggal_acara:
          typeof snapshot?.undangan?.tglAcaraUtama === "string"
            ? snapshot.undangan.tglAcaraUtama || null
            : invitation.tanggalAcara || null,
      };

      if (snapshot?.slug) patch.slug = snapshot.slug;
      if (snapshot?.undangan?.domain) {
        patch.link = snapshot.undangan.domain.includes("/")
          ? snapshot.undangan.domain.replace(/^https?:\/\//, "")
          : `Playmoment.id/${snapshot.undangan.domain}`;
      }

      // editor_data ikut memakai nilai watermark final (sama dengan kolom)
      patch.editor_data = {
        ...snapshot,
        showLogoWatermark: patch.show_logo_watermark,
        showMusikWatermark: patch.show_musik_watermark,
      };

      try {
        await adminQuery({
          table: "invitations",
          operation: "update",
          data: patch,
          match: { editor_id: editorId },
          notify: "Perubahan data tersimpan",
          notifyId: "editor-save",
        });
      } catch (err) {
        console.error("saveEditorSnapshot:", err);
        return false;
      }
      // Sync in-memory store juga
      Object.assign(invitation, {
        editorData: patch.editor_data,
        judul: patch.judul,
        foto: patch.foto,
        status: patch.status,
        slug: patch.slug ?? invitation.slug,
        link: patch.link ?? invitation.link,
        undanganAktif: patch.undangan_aktif,
        musikAktif: patch.musik_aktif,
        rsvpAktif: patch.rsvp_aktif,
        soundEffectAktif: patch.sound_effect_aktif,
        soundTypingAktif: patch.sound_typing_aktif,
        showLogoWatermark: patch.show_logo_watermark,
        showMusikWatermark: patch.show_musik_watermark,
        temaSlug: patch.tema_slug,
        tanggalAcara: patch.tanggal_acara,
      });
      return true;
    },

    // ── HELPERS TAMBAHAN ────────────────────────────────────────
    async linkOrderToCustomerByInvoice(invoiceCode, customerId) {
      const order = this.getOrderByInvoiceCode(invoiceCode);
      if (!order)
        return { ok: false, message: "Kode invoice tidak ditemukan." };
      const customer = this.getCustomerById(customerId);
      if (!customer) return { ok: false, message: "Customer tidak ditemukan." };
      try {
        await adminQuery({
          table: "orders",
          operation: "update",
          data: {
            customer_id: customerId,
            email: normalizeEmail(customer.email),
          },
          match: { id: order.id },
        });
        order.customerId = customerId;
        order.email = normalizeEmail(customer.email);
        return { ok: true, order };
      } catch (err) {
        return { ok: false, message: err.message };
      }
    },

    async updateOrderFromInvoice(invoiceCode, patch) {
      const order = this.getOrderByInvoiceCode(invoiceCode);
      if (!order) return null;
      try {
        await adminQuery({
          table: "orders",
          operation: "update",
          data: patch,
          match: { id: order.id },
        });
        Object.assign(order, patch);
        return order;
      } catch (err) {
        console.error("updateOrderFromInvoice:", err);
        return null;
      }
    },
  },

  persist: {
    key: "account-store",
    storage: typeof window !== "undefined" ? window.localStorage : null,
    paths: ["currentUser"],
  },
});

// ── MAPPER: database row → store object ─────────────────────────
function mapCustomer(row) {
  return {
    id: row.id,
    nama: row.nama,
    email: row.email,
    password: row.password,
    hp: row.hp,
    paket: row.paket,
    maxUndangan: row.max_undangan,
    credits: row.credits ?? 0,
    status: row.status,
    color: row.color,
    expiryDate: row.expiry_date,
    tglDaftar: row.tgl_daftar,
  };
}

function mapOrder(row) {
  return {
    id: row.id,
    invoiceCode: row.invoice_code,
    customerId: row.customer_id,
    nama: row.nama,
    email: row.email,
    hp: row.hp,
    paket: row.paket,
    harga: row.harga,
    diskon: row.diskon,
    kodeUnik: row.kode_unik,
    total: row.total,
    tanggal: row.tanggal,
    status: row.status,
    maxUndangan: row.max_undangan,
    catatan: row.catatan,
    catatanAdmin: row.catatan_admin,
    pembayaranDikonfirmasi: row.pembayaran_dikonfirmasi,
    confirmedAt: row.confirmed_at,
    loginPassword: row.login_password,
  };
}

function mapInvitation(row) {
  return {
    id: row.id,
    editorId: row.editor_id,
    customerId: row.customer_id,
    customer: row.customer_name,
    email: row.email,
    judul: row.judul,
    slug: row.slug,
    paket: row.paket,
    tanggalAcara: row.tanggal_acara,
    tema: row.tema,
    temaSlug: row.tema_slug,
    status: row.status,
    tamu: row.tamu ?? 0,
    ucapan: row.ucapan ?? 0,
    link: row.link,
    views: row.views,
    foto: row.foto,
    themeColor: row.theme_color,
    thumbBg: row.thumb_bg,
    thumbColor: row.thumb_color,
    monogram: row.monogram,
    editorData: row.editor_data,
    undanganAktif: row.undangan_aktif ?? true,
    musikAktif: row.musik_aktif ?? true,
    rsvpAktif: row.rsvp_aktif ?? true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    soundEffectAktif: row.sound_effect_aktif ?? false,
    soundTypingAktif: row.sound_typing_aktif ?? false,
    showLogoWatermark: row.show_logo_watermark ?? true,
    showMusikWatermark: row.show_musik_watermark ?? true,
  };
}

function mapPromo(row) {
  return {
    id: row.id,
    code: row.code,
    label: row.label,
    type: row.type,
    value: row.value,
    minBelanja: row.min_belanja,
    maxDiskon: row.max_diskon,
    active: row.active,
    // iklan banner website (kolom baru: lihat promo-iklan.sql)
    showAd: !!row.tampil_iklan,
    validUntil: row.berlaku_sampai || null,
    adCols: "tampil_iklan" in row,
  };
}

function toDbPromo(p) {
  const ad =
    p.adCols || p.showAd || p.validUntil
      ? { tampil_iklan: !!p.showAd, berlaku_sampai: p.validUntil || null }
      : {};
  return {
    ...ad,
    id: p.id,
    code: p.code,
    label: p.label,
    type: p.type,
    value: p.value,
    min_belanja: p.minBelanja,
    max_diskon: p.maxDiskon,
    active: p.active,
  };
}

function toDbInvitationPatch(patch) {
  const map = {
    editorId: "editor_id",
    customerId: "customer_id",
    customer: "customer_name",
    tanggalAcara: "tanggal_acara",
    temaSlug: "tema_slug",
    themeColor: "theme_color",
    thumbBg: "thumb_bg",
    thumbColor: "thumb_color",
    editorData: "editor_data",
    undanganAktif: "undangan_aktif",
    musikAktif: "musik_aktif",
    rsvpAktif: "rsvp_aktif",
  };
  const row = {};
  for (const [k, v] of Object.entries(patch)) {
    row[map[k] ?? k] = v;
  }
  return row;
}

// ── HELPER: panggil /api/credits/<action> (server) ──────────────
async function callCreditsApi(action, body, token) {
  try {
    return await $fetch(`/api/credits/${action}`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body,
    });
  } catch (err) {
    return {
      ok: false,
      status: err?.statusCode || err?.response?.status,
      message:
        err?.data?.message || err?.message || "Tidak bisa terhubung ke server.",
    };
  }
}
