<template>
  <div class="un">
    <svg width="0" height="0" style="position: absolute" aria-hidden="true">
      <defs>
        <symbol id="u-search" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </symbol>
        <symbol id="u-refresh" viewBox="0 0 24 24">
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </symbol>
        <symbol id="u-download" viewBox="0 0 24 24">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </symbol>
        <symbol id="u-edit" viewBox="0 0 24 24">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
        </symbol>
        <symbol id="u-eye" viewBox="0 0 24 24">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </symbol>
        <symbol id="u-send" viewBox="0 0 24 24">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </symbol>
        <symbol id="u-copy" viewBox="0 0 24 24">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </symbol>
        <symbol id="u-trash" viewBox="0 0 24 24">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </symbol>
        <symbol id="u-x" viewBox="0 0 24 24">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </symbol>
        <symbol id="u-check" viewBox="0 0 24 24">
          <polyline points="20 6 9 17 4 12" />
        </symbol>
        <symbol id="u-grid" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </symbol>
        <symbol id="u-list" viewBox="0 0 24 24">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </symbol>
        <symbol id="u-cal" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </symbol>
        <symbol id="u-mail" viewBox="0 0 24 24">
          <path
            d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
          />
          <polyline points="22 6 12 13 2 6" />
        </symbol>
        <symbol id="u-clock" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </symbol>
        <symbol id="u-alert" viewBox="0 0 24 24">
          <path
            d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
          />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </symbol>
        <symbol id="u-inbox" viewBox="0 0 24 24">
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path
            d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"
          />
        </symbol>
        <symbol id="u-globe" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path
            d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
          />
        </symbol>
        <symbol id="u-layers" viewBox="0 0 24 24">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </symbol>
        <symbol id="u-chat" viewBox="0 0 24 24">
          <path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
          />
        </symbol>
      </defs>
    </svg>

    <!-- ══ Header ══ -->
    <header class="un-head">
      <div>
        <h2>Semua Undangan</h2>
        <p
          class="un-sync"
          :class="{ err: syncError, busy: syncing }"
          role="status"
        >
          <span class="dot" aria-hidden="true"></span>
          <template v-if="syncing">Menyinkronkan data…</template>
          <template v-else-if="syncError"
            >Gagal sinkron, menampilkan data terakhir.</template
          >
          <template v-else-if="lastSync"
            >Tersinkron {{ jamSinkron }} · otomatis tiap 60 detik</template
          >
          <template v-else>Memuat data…</template>
        </p>
      </div>
      <div class="un-head-act">
        <button
          type="button"
          class="un-btn ghost"
          :disabled="syncing"
          title="Sinkronkan sekarang"
          @click="refresh()"
        >
          <svg class="ic" :class="{ spin: syncing }">
            <use href="#u-refresh" /></svg
          ><span class="hide-sm">Sinkron</span>
        </button>
        <button
          type="button"
          class="un-btn ghost"
          :disabled="!filtered.length"
          title="Ekspor hasil filter ke CSV"
          @click="exportCsv"
        >
          <svg class="ic"><use href="#u-download" /></svg
          ><span class="hide-sm">Ekspor</span>
        </button>
      </div>
    </header>

    <!-- ══ KPI ══ -->
    <section class="un-kpis" aria-label="Ringkasan undangan">
      <button
        v-for="k in kpis"
        :key="k.key"
        type="button"
        class="un-kpi"
        :class="[k.tone, { on: k.active, static: !k.set }]"
        @click="applyKpi(k)"
      >
        <span class="k-ico"
          ><svg class="ic"><use :href="'#' + k.icon" /></svg
        ></span>
        <span class="k-body"
          ><span class="k-num">{{ k.value }}</span
          ><span class="k-lbl">{{ k.label }}</span></span
        >
      </button>
    </section>

    <!-- ══ Toolbar + daftar ══ -->
    <section class="un-card">
      <div class="un-tools">
        <label class="un-search">
          <svg class="ic"><use href="#u-search" /></svg>
          <input
            ref="searchEl"
            v-model="search"
            type="search"
            placeholder="Cari judul, customer, email, atau link…   ( / )"
            autocomplete="off"
            aria-label="Cari undangan"
          />
        </label>
        <div class="un-selects">
          <select v-model="filterStatus" aria-label="Status">
            <option value="">Semua status</option>
            <option v-for="s in statusOptions" :key="s.val" :value="s.val">
              {{ s.label }}
            </option>
          </select>
          <select v-model="filterOnline" aria-label="Publikasi">
            <option value="">Online &amp; offline</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
          </select>
          <select v-model="filterPaket" aria-label="Paket">
            <option value="">Semua paket</option>
            <option v-for="p in paketNames" :key="p" :value="p">{{ p }}</option>
          </select>
          <select v-model="filterTema" aria-label="Tema">
            <option value="">Semua tema</option>
            <option v-for="t in temaOptions" :key="t.key" :value="t.key">
              {{ t.label }}
            </option>
          </select>
          <select v-model="filterAcara" aria-label="Tanggal acara">
            <option value="">Semua tanggal acara</option>
            <option value="soon">≤ 7 hari lagi</option>
            <option value="future">Akan datang</option>
            <option value="past">Sudah lewat</option>
            <option value="none">Belum ada tanggal</option>
          </select>
          <select v-model="sortKey" aria-label="Urutkan">
            <option value="baru">Terbaru dibuat</option>
            <option value="acara">Acara terdekat</option>
            <option value="views">Views terbanyak</option>
            <option value="judul">Judul A–Z</option>
            <option value="customer">Customer A–Z</option>
          </select>
        </div>
        <div class="un-seg hide-md" role="group" aria-label="Tampilan">
          <button
            type="button"
            :class="{ on: view === 'grid' }"
            aria-label="Kartu"
            title="Kartu"
            @click="setView('grid')"
          >
            <svg class="ic"><use href="#u-grid" /></svg>
          </button>
          <button
            type="button"
            :class="{ on: view === 'table' }"
            aria-label="Tabel"
            title="Tabel"
            @click="setView('table')"
          >
            <svg class="ic"><use href="#u-list" /></svg>
          </button>
        </div>
      </div>

      <div v-if="hasFilter" class="un-chips">
        <span class="mut">Filter aktif:</span>
        <button v-if="search" type="button" class="chip" @click="search = ''">
          “{{ search }}” <svg class="ic"><use href="#u-x" /></svg>
        </button>
        <button
          v-if="filterStatus"
          type="button"
          class="chip"
          @click="filterStatus = ''"
        >
          {{ statusLabel[filterStatus] }}
          <svg class="ic"><use href="#u-x" /></svg>
        </button>
        <button
          v-if="filterOnline"
          type="button"
          class="chip"
          @click="filterOnline = ''"
        >
          {{ filterOnline === "online" ? "Online" : "Offline" }}
          <svg class="ic"><use href="#u-x" /></svg>
        </button>
        <button
          v-if="filterPaket"
          type="button"
          class="chip"
          @click="filterPaket = ''"
        >
          {{ filterPaket }} <svg class="ic"><use href="#u-x" /></svg>
        </button>
        <button
          v-if="filterTema"
          type="button"
          class="chip"
          @click="filterTema = ''"
        >
          {{ temaLabelOf(filterTema) }}
          <svg class="ic"><use href="#u-x" /></svg>
        </button>
        <button
          v-if="filterAcara"
          type="button"
          class="chip"
          @click="filterAcara = ''"
        >
          {{ acaraFilterLabel }} <svg class="ic"><use href="#u-x" /></svg>
        </button>
        <button type="button" class="un-link" @click="resetFilters">
          Reset semua
        </button>
      </div>

      <!-- Kartu -->
      <div v-if="mode === 'grid'" class="un-grid">
        <template v-if="loading && !rows.length">
          <div v-for="n in 6" :key="'s' + n" class="uc sk">
            <span class="skel th"></span><span class="skel"></span
            ><span class="skel w60"></span>
          </div>
        </template>
        <article v-for="u in paginated" :key="u.id" class="uc">
          <button
            type="button"
            class="uc-thumb"
            :style="{ background: u.thumbBg }"
            :aria-label="'Detail ' + u.judul"
            @click="openDrawer(u.id)"
          >
            <img
              v-if="u.thumbImg"
              :src="u.thumbImg"
              :alt="u.judul"
              loading="lazy"
            />
            <span v-else class="mono" :style="{ color: u.thumbColor }">{{
              u.monogram
            }}</span>
            <span class="badge st" :class="u.status">{{
              statusLabel[u.status] || u.status
            }}</span>
            <span class="badge off" v-if="!u.online">Offline</span>
          </button>
          <div class="uc-body">
            <h3 class="uc-title" :title="u.judul">
              {{ u.judul || "Tanpa judul" }}
            </h3>
            <p class="uc-meta">
              <svg class="ic"><use href="#u-clock" /></svg>{{ u.acara.text
              }}<em v-if="u.acara.badge" :class="u.acara.state">{{
                u.acara.badge
              }}</em>
            </p>
            <p class="uc-meta">
              <svg class="ic"><use href="#u-layers" /></svg
              >{{ u.temaLabel || "—" }}<span class="dotsep">·</span
              ><svg class="ic"><use href="#u-eye" /></svg>{{ u.views }}
            </p>
            <p class="uc-meta">
              <svg class="ic"><use href="#u-cal" /></svg>Dibuat {{ u.dibuat }}
            </p>
            <div class="uc-owner">
              <span class="av" :style="avStyle(u)">{{ initial(u) }}</span>
              <span class="uc-owner-n">{{
                u.customerName || "Tanpa customer"
              }}</span>
              <span class="pill paket">{{ u.paket || "—" }}</span>
            </div>
            <p v-if="u.ownerIssue" class="uc-warn">
              <svg class="ic"><use href="#u-alert" /></svg>{{ u.ownerIssue }}
            </p>
          </div>
          <div class="uc-act">
            <button type="button" class="un-btn sm" @click="editUndangan(u)">
              <svg class="ic"><use href="#u-edit" /></svg>Edit
            </button>
            <button type="button" class="un-btn sm" @click="previewUndangan(u)">
              <svg class="ic"><use href="#u-eye" /></svg>Preview
            </button>
            <button type="button" class="un-btn sm" @click="kirimUndangan(u)">
              <svg class="ic"><use href="#u-send" /></svg>Kirim
            </button>
            <button
              type="button"
              class="un-btn sm solid"
              @click="openDrawer(u.id)"
            >
              Detail
            </button>
          </div>
        </article>
      </div>

      <!-- Tabel -->
      <div v-else class="un-tablewrap">
        <table class="un-table">
          <thead>
            <tr>
              <th>Undangan</th>
              <th>Customer</th>
              <th>Tema &amp; paket</th>
              <th>Acara</th>
              <th>Dibuat</th>
              <th>Status</th>
              <th>Views</th>
              <th class="c-act">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !rows.length"
              ><tr v-for="n in 6" :key="'t' + n" class="sk">
                <td colspan="8"><span class="skel"></span></td></tr
            ></template>
            <tr v-for="u in paginated" :key="u.id" @click="openDrawer(u.id)">
              <td>
                <div class="who">
                  <span class="tn" :style="{ background: u.thumbBg }"
                    ><img
                      v-if="u.thumbImg"
                      :src="u.thumbImg"
                      :alt="u.judul"
                      loading="lazy"
                    /><b v-else :style="{ color: u.thumbColor }">{{
                      u.monogram
                    }}</b></span
                  >
                  <span class="who-t"
                    ><b>{{ u.judul || "Tanpa judul" }}</b
                    ><small>Playmoment.id/{{ u.slug }}</small></span
                  >
                </div>
              </td>
              <td>
                <div class="who">
                  <span class="av sm" :style="avStyle(u)">{{
                    initial(u)
                  }}</span>
                  <span class="who-t"
                    ><b>{{ u.customerName || "Tanpa customer" }}</b
                    ><small v-if="u.ownerIssue" class="warn">{{
                      u.ownerIssue
                    }}</small
                    ><small v-else>{{ u.email }}</small></span
                  >
                </div>
              </td>
              <td>
                <span class="who-t"
                  ><b>{{ u.temaLabel || "—" }}</b
                  ><small>{{ u.paket || "—" }}</small></span
                >
              </td>
              <td>
                <span class="who-t"
                  ><b>{{ u.acara.text }}</b
                  ><small v-if="u.acara.badge" :class="u.acara.state">{{
                    u.acara.badge
                  }}</small></span
                >
              </td>
              <td class="num">{{ u.dibuat }}</td>
              <td>
                <span class="badge st inline" :class="u.status">{{
                  statusLabel[u.status] || u.status
                }}</span
                ><span v-if="!u.online" class="badge off inline">Offline</span>
              </td>
              <td class="num">{{ u.views }}</td>
              <td class="c-act" @click.stop>
                <div class="acts">
                  <button
                    type="button"
                    class="ib"
                    title="Edit"
                    aria-label="Edit"
                    @click="editUndangan(u)"
                  >
                    <svg class="ic"><use href="#u-edit" /></svg>
                  </button>
                  <button
                    type="button"
                    class="ib"
                    title="Preview"
                    aria-label="Preview"
                    @click="previewUndangan(u)"
                  >
                    <svg class="ic"><use href="#u-eye" /></svg>
                  </button>
                  <button
                    type="button"
                    class="ib"
                    title="Kirim"
                    aria-label="Kirim"
                    @click="kirimUndangan(u)"
                  >
                    <svg class="ic"><use href="#u-send" /></svg>
                  </button>
                  <button
                    type="button"
                    class="ib"
                    title="Salin link"
                    aria-label="Salin link"
                    @click="copy(u.publicUrl, 'Link')"
                  >
                    <svg class="ic"><use href="#u-copy" /></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && !paginated.length" class="un-empty">
        <svg class="ic big"><use href="#u-inbox" /></svg>
        <p>
          {{
            rows.length
              ? "Tidak ada undangan yang cocok dengan filter."
              : "Belum ada undangan."
          }}
        </p>
        <button
          v-if="hasFilter"
          type="button"
          class="un-btn"
          @click="resetFilters"
        >
          Reset filter
        </button>
      </div>

      <footer v-if="filtered.length" class="un-foot">
        <span class="mut"
          >Menampilkan {{ rangeFrom }}–{{ rangeTo }} dari
          {{ filtered.length }}</span
        >
        <div class="pg">
          <select v-model.number="perPage" aria-label="Per halaman">
            <option :value="9">9 / hal</option>
            <option :value="18">18 / hal</option>
            <option :value="36">36 / hal</option>
          </select>
          <button
            type="button"
            :disabled="page === 1"
            aria-label="Sebelumnya"
            @click="page--"
          >
            ‹
          </button>
          <template v-for="(n, i) in pageList" :key="i">
            <span v-if="n === '…'" class="gap">…</span>
            <button
              v-else
              type="button"
              :class="{ on: page === n }"
              :aria-current="page === n ? 'page' : undefined"
              @click="page = n"
            >
              {{ n }}
            </button>
          </template>
          <button
            type="button"
            :disabled="page === totalPages"
            aria-label="Berikutnya"
            @click="page++"
          >
            ›
          </button>
        </div>
      </footer>
    </section>

    <!-- ══ Drawer detail ══ -->
    <Teleport to="body">
      <Transition name="un-fade"
        ><div v-if="drawer" class="un-scrim" @click="drawerId = null"></div
      ></Transition>
      <Transition name="un-drawer">
        <aside
          v-if="drawer"
          class="un-drawer"
          role="dialog"
          aria-modal="true"
          :aria-label="'Detail ' + drawer.judul"
        >
          <header class="dr-head">
            <div class="dr-thumb" :style="{ background: drawer.thumbBg }">
              <img
                v-if="drawer.thumbImg"
                :src="drawer.thumbImg"
                :alt="drawer.judul"
              /><span v-else :style="{ color: drawer.thumbColor }">{{
                drawer.monogram
              }}</span>
            </div>
            <div class="dr-id">
              <h3>{{ drawer.judul || "Tanpa judul" }}</h3>
              <div class="dr-tags">
                <span class="badge st inline" :class="drawer.status">{{
                  statusLabel[drawer.status] || drawer.status
                }}</span
                ><span
                  class="badge inline"
                  :class="drawer.online ? 'on' : 'off'"
                  >{{ drawer.online ? "Online" : "Offline" }}</span
                ><span class="pill paket">{{ drawer.paket || "—" }}</span>
              </div>
            </div>
            <button
              type="button"
              class="ib"
              aria-label="Tutup"
              @click="drawerId = null"
            >
              <svg class="ic"><use href="#u-x" /></svg>
            </button>
          </header>

          <div class="dr-body">
            <div class="dr-quick">
              <button
                type="button"
                class="un-btn sm"
                @click="editUndangan(drawer)"
              >
                <svg class="ic"><use href="#u-edit" /></svg>Edit
              </button>
              <button
                type="button"
                class="un-btn sm"
                @click="previewUndangan(drawer)"
              >
                <svg class="ic"><use href="#u-eye" /></svg>Preview
              </button>
              <button
                type="button"
                class="un-btn sm"
                @click="kirimUndangan(drawer)"
              >
                <svg class="ic"><use href="#u-send" /></svg>Kirim
              </button>
            </div>

            <section class="dr-sec">
              <h4>Link undangan</h4>
              <div class="linkbox">
                <code>{{ drawer.publicUrl }}</code
                ><button
                  type="button"
                  class="ib sm"
                  aria-label="Salin link"
                  @click="copy(drawer.publicUrl, 'Link')"
                >
                  <svg class="ic"><use href="#u-copy" /></svg>
                </button>
              </div>
              <div class="dr-quick tight">
                <a
                  class="un-btn sm wa"
                  :href="
                    'https://wa.me/?text=' +
                    encodeURIComponent('Undangan: ' + drawer.publicUrl)
                  "
                  target="_blank"
                  rel="noopener"
                  ><svg class="ic"><use href="#u-chat" /></svg>Bagikan
                  WhatsApp</a
                >
                <a
                  class="un-btn sm"
                  :href="drawer.publicUrl"
                  target="_blank"
                  rel="noopener"
                  ><svg class="ic"><use href="#u-globe" /></svg>Buka link</a
                >
              </div>
            </section>

            <section class="dr-sec">
              <h4>Pengaturan cepat</h4>
              <div class="row">
                <span
                  ><b>Status</b><small>Tahap pengerjaan undangan</small></span
                >
                <select
                  :value="drawer.status"
                  :disabled="busyKey === drawer.id + ':status'"
                  aria-label="Status undangan"
                  @change="setStatus(drawer, $event.target.value)"
                >
                  <option
                    v-for="s in statusOptions"
                    :key="s.val"
                    :value="s.val"
                  >
                    {{ s.label }}
                  </option>
                </select>
              </div>
              <div v-for="t in toggles" :key="t.key" class="row">
                <span
                  ><b>{{ t.label }}</b
                  ><small>{{ t.hint }}</small></span
                >
                <button
                  type="button"
                  class="sw"
                  :class="{ on: drawer[t.field] }"
                  role="switch"
                  :aria-checked="!!drawer[t.field]"
                  :aria-label="t.label"
                  :disabled="busyKey === drawer.id + ':' + t.key"
                  @click="toggle(drawer, t)"
                >
                  <i></i>
                </button>
              </div>
            </section>

            <section class="dr-sec">
              <h4>Portofolio website</h4>
              <div class="row">
                <span
                  ><b>Tampilkan di halaman Tentang</b
                  ><small
                    >Nama, foto &amp; tanggal diambil langsung dari undangan
                    ini</small
                  ></span
                >
                <button
                  type="button"
                  class="sw"
                  :class="{ on: isPorto(drawer) }"
                  role="switch"
                  :aria-checked="isPorto(drawer)"
                  aria-label="Tampilkan di portofolio"
                  :disabled="busyKey === drawer.id + ':porto'"
                  @click="togglePorto(drawer)"
                >
                  <i></i>
                </button>
              </div>
              <div v-if="isPorto(drawer)" class="row">
                <span
                  ><b>Kategori</b
                  ><small>Tab filter di halaman Tentang</small></span
                >
                <select
                  :value="portoKategoriOf(drawer)"
                  :disabled="busyKey === drawer.id + ':porto'"
                  aria-label="Kategori portofolio"
                  @change="setPortoKategori(drawer, $event.target.value)"
                >
                  <option v-for="k in PORTO_KATEGORI" :key="k" :value="k">
                    {{ k }}
                  </option>
                </select>
              </div>
              <p v-if="portoTableMissing" class="alert">
                <svg class="ic"><use href="#u-alert" /></svg>Tabel portofolio
                belum dibuat. Jalankan portofolio.sql di Supabase.
              </p>
              <p
                v-else-if="
                  isPorto(drawer) &&
                  (!drawer.online ||
                    drawer.status === 'draft' ||
                    drawer.status === 'nonaktif')
                "
                class="hintline"
              >
                Undangan ini belum tampil di website karena sedang offline /
                draft / nonaktif.
              </p>
            </section>

            <section class="dr-sec">
              <h4>Informasi</h4>
              <div class="kv">
                <span>Customer</span
                ><b
                  ><NuxtLink
                    v-if="drawer.customerId"
                    :to="{
                      path: '/admin/customers',
                      query: { q: drawer.customerEmail || drawer.customerName },
                    }"
                    >{{ drawer.customerName }}</NuxtLink
                  ><template v-else>Tanpa customer</template></b
                >
              </div>
              <div v-if="drawer.customerEmail" class="kv">
                <span>Email</span><b>{{ drawer.customerEmail }}</b>
              </div>
              <p v-if="drawer.ownerIssue" class="alert">
                <svg class="ic"><use href="#u-alert" /></svg
                >{{ drawer.ownerIssue }}
              </p>
              <div class="kv">
                <span>Tema</span><b>{{ drawer.temaLabel || "—" }}</b>
              </div>
              <div class="kv">
                <span>Tanggal acara</span
                ><b
                  >{{ drawer.acara.text
                  }}<template v-if="drawer.waktuAcara">
                    · {{ drawer.waktuAcara }}</template
                  ><em
                    v-if="drawer.acara.badge"
                    class="tag"
                    :class="drawer.acara.state"
                    >{{ drawer.acara.badge }}</em
                  ></b
                >
              </div>
              <p v-if="drawer.acara.state === 'none'" class="hintline">
                Atur lewat <b>Edit → Pengaturan → Tgl Acara Utama</b>.
              </p>
              <div class="kv">
                <span>Views</span><b>{{ drawer.views }}</b>
              </div>
              <div class="kv">
                <span>Dibuat</span><b>{{ waktu(drawer.createdAt) }}</b>
              </div>
              <div class="kv">
                <span>Diperbarui</span><b>{{ waktu(drawer.updatedAt) }}</b>
              </div>
              <div class="kv">
                <span>ID editor</span
                ><b class="mono-t">{{ drawer.editorId || "—" }}</b>
              </div>
            </section>

            <section class="dr-sec danger-zone">
              <button
                type="button"
                class="un-btn danger"
                @click="hapus(drawer)"
              >
                <svg class="ic"><use href="#u-trash" /></svg>Hapus undangan
              </button>
            </section>
          </div>
        </aside>
      </Transition>

      <Transition name="un-fade">
        <div
          v-if="confirmState"
          class="un-modal-bg"
          @mousedown.self="confirmState = null"
        >
          <div
            class="un-modal"
            role="alertdialog"
            aria-modal="true"
            :aria-label="confirmState.title"
          >
            <div class="m-body">
              <span class="c-ico"
                ><svg class="ic"><use href="#u-trash" /></svg
              ></span>
              <h3>{{ confirmState.title }}</h3>
              <p class="mut">{{ confirmState.message }}</p>
            </div>
            <footer class="m-foot">
              <button type="button" class="un-btn" @click="confirmState = null">
                Batal</button
              ><button
                type="button"
                class="un-btn danger solid"
                :disabled="deleting"
                @click="runConfirm"
              >
                {{ deleting ? "Menghapus…" : "Ya, hapus" }}
              </button>
            </footer>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import { getThemeLabel, resolveThemeKey } from "~/config/themes";
import { getAdminPaketNames, getCreditCost } from "~/config/paket";
import { normalizeEmail } from "~/utils/auth-credentials";
import { keTanggal, formatWaktu } from "~/utils/waktu";
import { PORTO_KATEGORI } from "~/config/portofolio";

definePageMeta({
  layout: "admin",
  title: "Semua Undangan",
  subtitle: "Undangan yang dibuat customer",
});

const store = useAccountStore();
const notify = useNotify();
const route = useRoute();
const router = useRouter();

const paketNames = getAdminPaketNames();
const statusLabel = {
  aktif: "Aktif",
  draft: "Draft",
  selesai: "Selesai",
  nonaktif: "Nonaktif",
};
const statusOptions = [
  { val: "aktif", label: "Aktif" },
  { val: "draft", label: "Draft" },
  { val: "selesai", label: "Selesai" },
];
const toggles = [
  {
    key: "online",
    field: "online",
    label: "Undangan online",
    hint: "Mati = tamu tidak bisa membuka link",
    kind: "row",
    col: "undanganAktif",
  },
  {
    key: "musik",
    field: "musikAktif",
    label: "Musik latar",
    hint: "Putar musik saat undangan dibuka",
    kind: "row",
    col: "musikAktif",
  },
  {
    key: "rsvp",
    field: "rsvpAktif",
    label: "RSVP & ucapan",
    hint: "Tamu bisa konfirmasi kehadiran",
    kind: "row",
    col: "rsvpAktif",
  },
  {
    key: "wmlogo",
    field: "showLogoWatermark",
    label: "Watermark logo",
    hint: "Logo PlayMoment di undangan",
    kind: "wm",
    col: "logo",
  },
  {
    key: "wmmusik",
    field: "showMusikWatermark",
    label: "Watermark musik",
    hint: "Label musik di undangan",
    kind: "wm",
    col: "musik",
  },
];
const DAY = 86400000;
const BULAN = [
  "januari",
  "februari",
  "maret",
  "april",
  "mei",
  "juni",
  "juli",
  "agustus",
  "september",
  "oktober",
  "november",
  "desember",
];

/* ───────────── Sinkronisasi ───────────── */
const loading = ref(true);
const syncing = ref(false);
const syncError = ref(false);
const lastSync = ref(null);
const jamSinkron = computed(() =>
  lastSync.value
    ? lastSync.value.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "",
);

// Undangan + customer dimuat bersama: nama pemilik, status akun & saldo selalu sama dengan halaman Customer.
const refresh = async ({ silent = false } = {}) => {
  if (syncing.value) return;
  syncing.value = true;
  try {
    const [okInv, okCust] = await Promise.all([
      store.loadInvitations(),
      store.loadCustomers(),
    ]);
    syncError.value = okInv === false || okCust === false;
    if (!syncError.value) {
      lastSync.value = new Date();
      if (!silent)
        notify.success("Data undangan tersinkron", { id: "un-sync" });
    } else if (!silent)
      notify.error("Gagal sinkron", {
        description: "Periksa koneksi lalu coba lagi.",
        id: "un-sync",
      });
  } catch {
    syncError.value = true;
  } finally {
    syncing.value = false;
    loading.value = false;
  }
};
let timer = null;
const onVisible = () => {
  if (
    !document.hidden &&
    (!lastSync.value || Date.now() - lastSync.value > 30000)
  )
    refresh({ silent: true });
};

/* ───────────── Data turunan ───────────── */
const tanggalAcaraDate = (v) => {
  if (!v) return null;
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = s.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
  if (m) {
    const mi = BULAN.findIndex((b) => b.startsWith(m[2].slice(0, 3)));
    if (mi >= 0) return new Date(+m[3], mi, +m[1]);
  }
  return keTanggal(s);
};
const startOfDay = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const acaraInfo = (raw) => {
  const d = tanggalAcaraDate(raw);
  if (!d)
    return {
      state: "none",
      days: null,
      text: raw ? String(raw) : "Belum diatur",
      badge: "",
    };
  const days = Math.round((startOfDay(d) - startOfDay(new Date())) / DAY);
  const text = d.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (days < 0) return { state: "past", days, text, badge: "Sudah lewat" };
  if (days === 0) return { state: "soon", days, text, badge: "Hari ini" };
  if (days <= 7) return { state: "soon", days, text, badge: `H-${days}` };
  return { state: "future", days, text, badge: `H-${days}` };
};
const tglPendek = (v) => {
  const d = keTanggal(v);
  return d
    ? d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
};
const temaKeyOf = (u) =>
  resolveThemeKey(
    String(u.temaSlug || u.tema || "")
      .toLowerCase()
      .replace(/\s+/g, "-"),
  ) || "";
const temaLabelOf = (key) => getThemeLabel(key);

const rows = computed(() =>
  store.invitations.map((item) => {
    const em = normalizeEmail(item.email || "");
    const cust =
      store.customers.find(
        (c) => item.customerId && String(c.id) === String(item.customerId),
      ) ||
      (!item.customerId && em
        ? store.customers.find((c) => normalizeEmail(c.email) === em)
        : null);
    const ed = item.editorData?.undangan;
    const thumbImg =
      ed?.thumbnailWa ||
      (ed?.fotoCouple && !String(ed.fotoCouple).startsWith("/assets")
        ? ed.fotoCouple
        : null) ||
      item.foto ||
      "";
    // Status akun pemilik (selaras dengan halaman Customer)
    let ownerIssue = "";
    if (cust) {
      const exp = keTanggal(cust.expiryDate);
      if (cust.status !== "aktif") ownerIssue = "Akun customer nonaktif";
      else if (exp && exp < new Date())
        ownerIssue = "Masa aktif customer sudah berakhir";
    }
    const slug = item.slug || item.editorId || "";
    return {
      ...item,
      judul: ed?.judulPengaturan || item.judul || "",
      thumbImg,
      thumbBg: item.thumbBg || "#99f6e4",
      thumbColor: item.thumbColor || "#0f766e",
      monogram: item.monogram || (item.judul || "?").slice(0, 2).toUpperCase(),
      color: cust?.color || "#0d9488",
      customerId: cust?.id ?? item.customerId ?? null,
      customerName: cust?.nama || item.customer || "",
      customerEmail: cust?.email || item.email || "",
      ownerIssue,
      online: item.undanganAktif !== false,
      views: Number(item.views) || 0,
      temaKey: temaKeyOf(item),
      temaLabel: getThemeLabel(item.temaSlug || item.tema),
      acara: acaraInfo(item.tanggalAcara),
      dibuat: tglPendek(item.createdAt),
      waktuAcara: [ed?.waktuAcaraUtama, ed?.zonaWaktuAcara]
        .filter(Boolean)
        .join(" "),
      publicUrl: `https://Playmoment.id/${slug}`,
      slug,
    };
  }),
);

/* Thumbnail: ambil editor_data hanya untuk kartu di halaman aktif (bukan semua undangan sekaligus) */
const triedThumb = new Set();
let thumbQueue = Promise.resolve();
const loadThumbs = (list) => {
  const need = list.filter(
    (u) => u.editorId && !u.editorData && !triedThumb.has(u.id),
  );
  need.forEach((u) => triedThumb.add(u.id));
  const run = async () => {
    for (let i = 0; i < need.length; i += 3)
      await Promise.all(
        need
          .slice(i, i + 3)
          .map((u) =>
            store.loadInvitationEditorData(u.editorId).catch(() => null),
          ),
      );
  };
  thumbQueue = thumbQueue.then(run);
};

const kpis = computed(() => {
  const r = rows.value;
  const n = (f) => r.filter(f).length;
  const is = (s, o, a) =>
    filterStatus.value === s &&
    filterOnline.value === o &&
    filterAcara.value === a &&
    !filterPaket.value &&
    !filterTema.value;
  return [
    {
      key: "all",
      label: "Total undangan",
      value: r.length,
      icon: "u-layers",
      tone: "",
      set: ["", "", ""],
      active: !hasFilter.value,
    },
    {
      key: "aktif",
      label: "Aktif",
      value: n((u) => u.status === "aktif"),
      icon: "u-check",
      tone: "ok",
      set: ["aktif", "", ""],
      active: is("aktif", "", ""),
    },
    {
      key: "draft",
      label: "Draft",
      value: n((u) => u.status === "draft"),
      icon: "u-edit",
      tone: "warn",
      set: ["draft", "", ""],
      active: is("draft", "", ""),
    },
    {
      key: "selesai",
      label: "Selesai",
      value: n((u) => u.status === "selesai"),
      icon: "u-clock",
      tone: "info",
      set: ["selesai", "", ""],
      active: is("selesai", "", ""),
    },
    {
      key: "offline",
      label: "Offline",
      value: n((u) => !u.online),
      icon: "u-globe",
      tone: "bad",
      set: ["", "offline", ""],
      active: is("", "offline", ""),
    },
    {
      key: "soon",
      label: "Acara ≤ 7 hari",
      value: n((u) => u.acara.state === "soon"),
      icon: "u-clock",
      tone: "warn",
      set: ["", "", "soon"],
      active: is("", "", "soon"),
    },
    {
      key: "views",
      label: "Total views",
      value: r.reduce((a, u) => a + u.views, 0).toLocaleString("id-ID"),
      icon: "u-eye",
      tone: "info",
      set: null,
      active: false,
    },
  ];
});
const applyKpi = (k) => {
  if (!k.set) return;
  [filterStatus.value, filterOnline.value, filterAcara.value] = k.set;
  filterPaket.value = "";
  filterTema.value = "";
  if (k.key === "all") search.value = "";
};

/* ───────────── Filter, urutan, halaman ───────────── */
const search = ref(String(route.query.q || ""));
const filterStatus = ref("");
const filterOnline = ref("");
const filterPaket = ref("");
const filterTema = ref("");
const filterAcara = ref("");
const sortKey = ref("baru");
const page = ref(1);
const perPage = ref(9);
const searchEl = ref(null);

const hasFilter = computed(
  () =>
    !!(
      search.value ||
      filterStatus.value ||
      filterOnline.value ||
      filterPaket.value ||
      filterTema.value ||
      filterAcara.value
    ),
);
const acaraFilterLabel = computed(
  () =>
    ({
      soon: "≤ 7 hari lagi",
      future: "Akan datang",
      past: "Sudah lewat",
      none: "Belum ada tanggal",
    })[filterAcara.value] || "",
);
const resetFilters = () => {
  search.value = "";
  filterStatus.value = "";
  filterOnline.value = "";
  filterPaket.value = "";
  filterTema.value = "";
  filterAcara.value = "";
};
const temaOptions = computed(() => {
  const seen = new Map();
  rows.value.forEach((u) => {
    if (u.temaKey && !seen.has(u.temaKey))
      seen.set(u.temaKey, u.temaLabel || u.temaKey);
  });
  return [...seen]
    .map(([key, label]) => ({ key, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "id"));
});

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = rows.value.filter((u) => {
    if (filterStatus.value && u.status !== filterStatus.value) return false;
    if (filterOnline.value && u.online !== (filterOnline.value === "online"))
      return false;
    if (filterPaket.value && u.paket !== filterPaket.value) return false;
    if (filterTema.value && u.temaKey !== filterTema.value) return false;
    const a = filterAcara.value;
    if (
      a === "future"
        ? !(u.acara.state === "future" || u.acara.state === "soon")
        : a && u.acara.state !== a
    )
      return false;
    if (!q) return true;
    return [
      u.judul,
      u.slug,
      u.editorId,
      u.customerName,
      u.customerEmail,
      u.temaLabel,
    ].some((v) =>
      String(v || "")
        .toLowerCase()
        .includes(q),
    );
  });
  const t = (u) => keTanggal(u.createdAt)?.getTime() || 0;
  const by = {
    baru: (a, b) => t(b) - t(a),
    acara: (a, b) => {
      const f = (u) =>
        u.acara.days == null
          ? 9e9
          : u.acara.days < 0
            ? 5e9 - u.acara.days
            : u.acara.days; // yang akan datang dulu, lalu yang lewat
      return f(a) - f(b);
    },
    views: (a, b) => b.views - a.views,
    judul: (a, b) => String(a.judul).localeCompare(String(b.judul), "id"),
    customer: (a, b) =>
      String(a.customerName).localeCompare(String(b.customerName), "id"),
  };
  return list.sort(by[sortKey.value]);
});
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / perPage.value)),
);
const paginated = computed(() =>
  filtered.value.slice(
    (page.value - 1) * perPage.value,
    page.value * perPage.value,
  ),
);
const rangeFrom = computed(() =>
  filtered.value.length ? (page.value - 1) * perPage.value + 1 : 0,
);
const rangeTo = computed(() =>
  Math.min(page.value * perPage.value, filtered.value.length),
);
const pageList = computed(() => {
  const t = totalPages.value,
    p = page.value;
  if (t <= 7) return Array.from({ length: t }, (_, i) => i + 1);
  const out = [];
  [...new Set([1, t, p - 1, p, p + 1])]
    .filter((n) => n >= 1 && n <= t)
    .sort((a, b) => a - b)
    .forEach((n, i, a) => {
      if (i && n - a[i - 1] > 1) out.push("…");
      out.push(n);
    });
  return out;
});
watch(
  [
    filterStatus,
    filterOnline,
    filterPaket,
    filterTema,
    filterAcara,
    sortKey,
    perPage,
    search,
  ],
  () => {
    page.value = 1;
  },
);
watch(totalPages, (t) => {
  if (page.value > t) page.value = t;
});
watch(paginated, (list) => loadThumbs(list), { immediate: true });

// Pencarian ⇄ URL (?q=)
watch(
  () => route.query.q,
  (v) => {
    const s = String(v || "");
    if (s !== search.value) search.value = s;
  },
);
let qTimer;
watch(search, (v) => {
  clearTimeout(qTimer);
  qTimer = setTimeout(() => {
    if (String(route.query.q || "") !== v.trim())
      router.replace({ query: { ...route.query, q: v.trim() || undefined } });
  }, 350);
});

/* ───────────── Tampilan ───────────── */
const view = ref("grid");
const narrow = ref(false);
const mode = computed(() => (narrow.value ? "grid" : view.value));
const setView = (v) => {
  view.value = v;
  try {
    localStorage.setItem("adm-und-view", v);
  } catch {}
};
let mq;
const onMq = (e) => {
  narrow.value = e.matches;
};

const initial = (u) => (u.customerName || "?").trim().charAt(0).toUpperCase();
const avStyle = (u) => ({ background: u.color + "22", color: u.color });
const waktu = (v) => (v ? formatWaktu(v) : "—");

/* ───────────── Aksi ───────────── */
const editUndangan = (u) =>
  router.push(`/edit-undangan/${u.editorId || u.slug}`);
const previewUndangan = (u) =>
  window.open(`/preview/${u.slug}`, "_blank", "noopener");
const kirimUndangan = (u) =>
  router.push(`/edit-undangan/${u.editorId || u.slug}/kirim`);

const busyKey = ref("");
const setStatus = async (u, status) => {
  if (status === u.status) return;
  busyKey.value = u.id + ":status";
  const res = await store.updateInvitation(
    u.id,
    { status },
    { notify: "Status undangan diperbarui", notifyId: "un-status" },
  );
  busyKey.value = "";
  if (!res.ok)
    notify.error("Gagal mengubah status", { description: res.message });
};
const toggle = async (u, t) => {
  busyKey.value = u.id + ":" + t.key;
  const next = !u[t.field];
  let ok;
  if (t.kind === "wm")
    ok = u.editorId
      ? await store.setWatermark(u.editorId, { [t.col]: next })
      : false;
  else {
    const res = await store.updateInvitation(
      u.id,
      { [t.col]: next },
      {
        notify: `${t.label} ${next ? "dinyalakan" : "dimatikan"}`,
        notifyId: "un-toggle",
      },
    );
    ok = res.ok;
  }
  busyKey.value = "";
  if (!ok)
    notify.error(`Gagal mengubah ${t.label.toLowerCase()}`, {
      description: "Perubahan belum tersimpan.",
    });
};

/* Hapus — credit dikembalikan ke pemilik oleh server (sama seperti saat customer menghapus) */
const confirmState = ref(null);
const deleting = ref(false);
const hapus = (u) => {
  const refund = u.customerId ? getCreditCost(u.paket) : 0;
  confirmState.value = {
    title: `Hapus “${u.judul || "undangan ini"}”?`,
    message: refund
      ? `Undangan dihapus permanen. ${refund} credit akan dikembalikan ke ${u.customerName || "customer"}, dan kuota undangannya bertambah satu.`
      : "Undangan dihapus permanen dan tidak bisa dikembalikan.",
    run: async () => {
      const ok = await store.deleteInvitation(u.id, { notify: true });
      if (ok) {
        if (drawerId.value === u.id) drawerId.value = null;
        store.loadCustomers();
      }
    },
  };
};
const runConfirm = async () => {
  const st = confirmState.value;
  if (!st) return;
  deleting.value = true;
  try {
    await st.run();
  } finally {
    deleting.value = false;
    confirmState.value = null;
  }
};

/* ───────────── Drawer ───────────── */
/* ───────────── Portofolio website ───────────── */
const portoMap = ref({}); // { [invitationId]: kategori }
const portoTableMissing = ref(false);
const portoCall = (body) =>
  $fetch("/api/admin/portofolio", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${store.currentUser?.sessionToken || ""}`,
    },
    body,
  });
const loadPorto = async () => {
  try {
    const res = await portoCall({ action: "list" });
    if (!res?.ok) return;
    portoTableMissing.value = !!res.tableMissing;
    const map = {};
    for (const r of res.items || []) map[String(r.invitation_id)] = r.kategori;
    portoMap.value = map;
  } catch {
    /* abaikan: bagian portofolio saja yang kosong */
  }
};
const isPorto = (u) => !!u && String(u.id) in portoMap.value;
const portoKategoriOf = (u) =>
  portoMap.value[String(u.id)] || PORTO_KATEGORI[0];
const savePorto = async (u, aktif, kategori) => {
  busyKey.value = u.id + ":porto";
  try {
    const res = await portoCall({
      action: "set",
      invitationId: u.id,
      aktif,
      kategori,
    });
    if (!res?.ok) throw new Error(res?.message || "Gagal menyimpan");
    const next = { ...portoMap.value };
    if (aktif) next[String(u.id)] = kategori;
    else delete next[String(u.id)];
    portoMap.value = next;
    portoTableMissing.value = false;
    notify.success(
      aktif ? "Ditampilkan di portofolio" : "Dihapus dari portofolio",
      { id: "un-porto" },
    );
  } catch (err) {
    const msg = err?.data?.message || err?.message || "Coba lagi.";
    if (/portofolio\.sql/i.test(msg)) portoTableMissing.value = true;
    notify.error("Gagal mengubah portofolio", { description: msg });
  } finally {
    busyKey.value = "";
  }
};
const togglePorto = (u) => savePorto(u, !isPorto(u), portoKategoriOf(u));
const setPortoKategori = (u, kategori) => savePorto(u, true, kategori);

const drawerId = ref(null);
const drawer = computed(
  () => rows.value.find((u) => u.id === drawerId.value) || null,
);
const openDrawer = (id) => {
  drawerId.value = id;
};

/* ───────────── Salin & ekspor ───────────── */
const copy = async (text, label) => {
  try {
    await navigator.clipboard.writeText(text);
    notify.success(`${label} disalin`, { id: "un-copy" });
  } catch {
    notify.error("Tidak bisa menyalin", { description: text });
  }
};
const csvCell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};
const exportCsv = () => {
  const list = filtered.value;
  if (!list.length) return;
  const head = [
    "Judul",
    "Link",
    "Customer",
    "Email",
    "Paket",
    "Tema",
    "Tanggal acara",
    "Dibuat",
    "Status",
    "Online",
    "Views",
    "Dibuat",
  ];
  const lines = list.map((u) =>
    [
      u.judul,
      u.publicUrl,
      u.customerName,
      u.customerEmail,
      u.paket,
      u.temaLabel,
      u.acara.text,
      u.dibuat,
      statusLabel[u.status] || u.status,
      u.online ? "Ya" : "Tidak",
      u.views,
      waktu(u.createdAt),
    ]
      .map(csvCell)
      .join(","),
  );
  const blob = new Blob(
    ["\ufeff" + [head.map(csvCell).join(","), ...lines].join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `undangan-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  notify.success(`${list.length} undangan diekspor`, { id: "un-export" });
};

/* ───────────── Keyboard & siklus hidup ───────────── */
const onKey = (e) => {
  const tag = (e.target?.tagName || "").toLowerCase();
  const typing = tag === "input" || tag === "textarea" || tag === "select";
  if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    searchEl.value?.focus();
    return;
  }
  if (e.key !== "Escape") return;
  if (confirmState.value) confirmState.value = null;
  else if (drawerId.value) drawerId.value = null;
};
const anyLayer = computed(() => !!(drawer.value || confirmState.value));
watch(anyLayer, (v) => {
  if (import.meta.client) document.body.style.overflow = v ? "hidden" : "";
});

onMounted(() => {
  try {
    const v = localStorage.getItem("adm-und-view");
    if (v === "grid" || v === "table") view.value = v;
  } catch {}
  mq = window.matchMedia("(max-width: 900px)");
  narrow.value = mq.matches;
  mq.addEventListener("change", onMq);
  window.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisible);
  refresh({ silent: true });
  loadPorto();
  timer = setInterval(() => {
    if (!document.hidden && !deleting.value) refresh({ silent: true });
  }, 60000);
});
onUnmounted(() => {
  clearInterval(timer);
  clearTimeout(qTimer);
  mq?.removeEventListener("change", onMq);
  window.removeEventListener("keydown", onKey);
  document.removeEventListener("visibilitychange", onVisible);
  if (import.meta.client) document.body.style.overflow = "";
});
</script>

<style scoped>
.un {
  --c-ok: #15803d;
  --c-ok-bg: #dcfce7;
  --c-warn: #b45309;
  --c-warn-bg: #fef3c7;
  --c-bad: #b91c1c;
  --c-bad-bg: #fee2e2;
  --c-info: #1d4ed8;
  --c-info-bg: #dbeafe;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  color: var(--pm-ink, #0f172a);
}
.un * {
  box-sizing: border-box;
}
.ic {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}
.ic.big {
  width: 36px;
  height: 36px;
  stroke-width: 1.5;
}
.spin {
  animation: un-spin 0.8s linear infinite;
}
@keyframes un-spin {
  to {
    transform: rotate(360deg);
  }
}
.mut {
  color: var(--pm-muted, #64748b);
  font-size: 12px;
}

.un-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.un-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.3px;
}
.un-sync {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--pm-muted, #64748b);
  display: flex;
  align-items: center;
  gap: 6px;
}
.un-sync .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
}
.un-sync.busy .dot {
  background: #f59e0b;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2);
  animation: un-pulse 1s infinite;
}
.un-sync.err .dot {
  background: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.18);
}
@keyframes un-pulse {
  50% {
    opacity: 0.35;
  }
}
.un-head-act {
  display: flex;
  gap: 8px;
}

.un-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid var(--pm-line, #e5e7eb);
  background: #fff;
  color: var(--pm-ink-soft, #334155);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background 0.15s,
    border-color 0.15s;
}
.un-btn:hover:not(:disabled) {
  border-color: var(--pm-primary, #0d9488);
  color: var(--pm-primary-dark, #0f766e);
}
.un-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.un-btn.sm {
  min-height: 32px;
  padding: 0 11px;
  font-size: 12px;
  border-radius: 8px;
}
.un-btn.ghost {
  background: transparent;
}
.un-btn.solid {
  background: var(--pm-primary, #0d9488);
  border-color: var(--pm-primary, #0d9488);
  color: #fff;
}
.un-btn.solid:hover:not(:disabled) {
  background: var(--pm-primary-dark, #0f766e);
  color: #fff;
}
.un-btn.danger {
  color: var(--c-bad);
  border-color: #fecaca;
}
.un-btn.danger:hover:not(:disabled) {
  background: var(--c-bad-bg);
  color: var(--c-bad);
  border-color: #fca5a5;
}
.un-btn.danger.solid {
  background: #dc2626;
  border-color: #dc2626;
  color: #fff;
}
.un-btn.danger.solid:hover:not(:disabled) {
  background: #b91c1c;
  color: #fff;
}
.un-btn.wa {
  color: #15803d;
  border-color: #bbf7d0;
  background: #f0fdf4;
}
.un-btn.wa:hover {
  background: #dcfce7;
  color: #166534;
  border-color: #86efac;
}
.un-link {
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: var(--pm-primary-dark, #0f766e);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.ib {
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--pm-muted, #64748b);
  cursor: pointer;
  transition: all 0.15s;
}
.ib:hover {
  background: var(--pm-primary-soft, #f0fdfa);
  color: var(--pm-primary-dark, #0f766e);
  border-color: var(--pm-line, #e5e7eb);
}
.ib.sm {
  width: 28px;
  height: 28px;
}
:where(.un button, .un a, .un input, .un select):focus-visible {
  outline: 2px solid var(--pm-primary, #0d9488);
  outline-offset: 2px;
}

.un-kpis {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 10px;
}
.un-kpi {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: var(--pm-surface, #fff);
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 14px;
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
  min-width: 0;
  transition:
    border-color 0.15s,
    box-shadow 0.15s,
    transform 0.15s;
}
.un-kpi:hover:not(.static) {
  border-color: var(--pm-primary, #0d9488);
  box-shadow: var(--pm-shadow, 0 4px 16px rgba(15, 23, 42, 0.06));
  transform: translateY(-1px);
}
.un-kpi.on {
  border-color: var(--pm-primary, #0d9488);
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
}
.un-kpi.static {
  cursor: default;
}
.k-ico {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: #f1f5f9;
  color: #475569;
  flex: none;
}
.un-kpi.ok .k-ico {
  background: var(--c-ok-bg);
  color: var(--c-ok);
}
.un-kpi.warn .k-ico {
  background: var(--c-warn-bg);
  color: var(--c-warn);
}
.un-kpi.bad .k-ico {
  background: var(--c-bad-bg);
  color: var(--c-bad);
}
.un-kpi.info .k-ico {
  background: var(--c-info-bg);
  color: var(--c-info);
}
.k-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.k-num {
  font-size: 19px;
  font-weight: 800;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}
.k-lbl {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--pm-muted, #64748b);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.un-card {
  background: var(--pm-surface, #fff);
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 16px;
  box-shadow: var(--pm-shadow, none);
  overflow: hidden;
  min-width: 0;
}
.un-tools {
  display: flex;
  gap: 10px;
  padding: 14px 16px;
  flex-wrap: wrap;
  align-items: center;
}
.un-search {
  position: relative;
  flex: 1 1 100%;
  min-width: 0;
}
.un-search .ic {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
}
.un-search input,
.un-selects select,
.pg select,
.row select {
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  color: var(--pm-ink, #0f172a);
  background: #fff;
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 10px;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.un-search input {
  width: 100%;
  height: 40px;
  padding: 0 12px 0 36px;
}
.un-search input::placeholder {
  color: #94a3b8;
  font-weight: 500;
}
.un-search input:focus,
.un-selects select:focus,
.row select:focus {
  outline: none;
  border-color: var(--pm-primary, #0d9488);
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
}
.un-selects {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  flex: 1 1 auto;
}
.un-selects select {
  height: 38px;
  padding: 0 28px 0 11px;
  max-width: 100%;
}
.un-seg {
  display: inline-flex;
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 10px;
  overflow: hidden;
}
.un-seg button {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 0;
  background: #fff;
  color: #94a3b8;
  cursor: pointer;
}
.un-seg button.on {
  background: var(--pm-primary-soft, #f0fdfa);
  color: var(--pm-primary-dark, #0f766e);
}
.un-chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
  padding: 0 16px 12px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border-radius: 99px;
  border: 1px solid var(--pm-line, #e5e7eb);
  background: #f8fafc;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: var(--pm-ink-soft, #334155);
  cursor: pointer;
}
.chip .ic {
  width: 12px;
  height: 12px;
}
.chip:hover {
  border-color: var(--pm-primary, #0d9488);
  background: var(--pm-primary-soft, #f0fdfa);
  color: var(--pm-primary-dark, #0f766e);
}

/* Kartu */
.un-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 14px;
  padding: 16px;
  border-top: 1px solid var(--pm-line, #e5e7eb);
  background: #f8fafc;
}
.uc {
  background: #fff;
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-width: 0;
  transition:
    box-shadow 0.18s,
    border-color 0.18s;
}
.uc:hover {
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
  border-color: #cbd5e1;
}
.uc-thumb {
  position: relative;
  height: 140px;
  display: grid;
  place-items: center;
  border: 0;
  padding: 0;
  cursor: pointer;
  overflow: hidden;
}
.uc-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}
.uc:hover .uc-thumb img {
  transform: scale(1.04);
}
.uc-thumb .mono {
  font-size: 38px;
  font-weight: 900;
  opacity: 0.65;
}
.badge {
  font-size: 10.5px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 99px;
  letter-spacing: 0.2px;
}
.uc-thumb .badge {
  position: absolute;
  top: 10px;
  backdrop-filter: blur(4px);
}
.uc-thumb .badge.st {
  left: 10px;
}
.uc-thumb .badge.off {
  right: 10px;
}
.badge.st.aktif {
  background: rgba(220, 252, 231, 0.95);
  color: var(--c-ok);
}
.badge.st.draft {
  background: rgba(254, 243, 199, 0.95);
  color: var(--c-warn);
}
.badge.st.selesai {
  background: rgba(219, 234, 254, 0.95);
  color: var(--c-info);
}
.badge.st.nonaktif {
  background: rgba(254, 226, 226, 0.95);
  color: var(--c-bad);
}
.badge.off {
  background: rgba(15, 23, 42, 0.8);
  color: #fff;
}
.badge.on {
  background: var(--c-ok-bg);
  color: var(--c-ok);
}
.badge.inline {
  display: inline-block;
  position: static;
}
.badge.inline + .badge.inline {
  margin-left: 4px;
}
.uc-body {
  padding: 12px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  min-width: 0;
}
.uc-title {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  line-height: 1.35;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.uc-meta {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--pm-muted, #64748b);
  flex-wrap: wrap;
}
.uc-meta .ic {
  width: 13px;
  height: 13px;
}
.uc-meta em,
.tag {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 800;
  padding: 1px 8px;
  border-radius: 99px;
  background: #f1f5f9;
  color: #475569;
}
.uc-meta em.soon,
.tag.soon {
  background: var(--c-warn-bg);
  color: var(--c-warn);
}
.uc-meta em.future,
.tag.future {
  background: var(--c-ok-bg);
  color: var(--c-ok);
}
.uc-meta em.past,
.tag.past {
  background: #f1f5f9;
  color: #64748b;
}
.tag {
  margin-left: 8px;
}
.dotsep {
  opacity: 0.5;
}
.uc-owner {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  padding-top: 8px;
  border-top: 1px dashed var(--pm-line, #e5e7eb);
  min-width: 0;
}
.uc-owner-n {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.uc-warn {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--c-warn);
}
.uc-warn .ic {
  width: 13px;
  height: 13px;
}
.uc-act {
  display: flex;
  gap: 6px;
  padding: 10px 14px 14px;
  flex-wrap: wrap;
}
.uc-act .un-btn {
  flex: 1 1 auto;
  padding: 0 8px;
}
.av {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 11.5px;
  flex: none;
}
.av.sm {
  width: 30px;
  height: 30px;
  font-size: 12px;
}
.pill {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 9px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}
.pill.paket {
  background: var(--pm-primary-soft, #f0fdfa);
  color: var(--pm-primary-dark, #0f766e);
  border: 1px solid #99f6e4;
}

/* Tabel */
.un-tablewrap {
  overflow-x: auto;
  border-top: 1px solid var(--pm-line, #e5e7eb);
}
.un-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  min-width: 900px;
}
.un-table th {
  text-align: left;
  padding: 10px 14px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--pm-muted, #64748b);
  background: #f8fafc;
  border-bottom: 1px solid var(--pm-line, #e5e7eb);
  white-space: nowrap;
}
.un-table td {
  padding: 11px 14px;
  border-bottom: 1px solid var(--pm-line-soft, #f1f5f9);
  vertical-align: middle;
}
.un-table tbody tr {
  cursor: pointer;
}
.un-table tbody tr:hover td {
  background: #f8fafc;
}
.un-table tbody tr:last-child td {
  border-bottom: 0;
}
.un-table .num {
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}
.c-act {
  width: 1%;
  white-space: nowrap;
  text-align: right !important;
}
.acts {
  display: inline-flex;
  gap: 2px;
}
.who {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.who-t {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.who-t b {
  font-weight: 700;
  font-size: 13px;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.who-t small {
  font-size: 11.5px;
  color: var(--pm-muted, #64748b);
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.who-t small.warn,
.who-t small.soon {
  color: var(--c-warn);
}
.who-t small.past {
  color: #94a3b8;
}
.who-t small.future {
  color: var(--c-ok);
}
.tn {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  overflow: hidden;
  display: grid;
  place-items: center;
  flex: none;
}
.tn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.tn b {
  font-size: 14px;
  opacity: 0.7;
}

.skel {
  display: block;
  height: 14px;
  border-radius: 8px;
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 37%, #f1f5f9 63%);
  background-size: 400% 100%;
  animation: un-sh 1.3s ease infinite;
}
.skel.th {
  height: 140px;
  border-radius: 0;
}
.skel.w60 {
  width: 60%;
}
.uc.sk {
  padding-bottom: 14px;
  gap: 10px;
}
.uc.sk .skel:not(.th) {
  margin: 0 14px;
}
tr.sk td {
  padding: 10px 14px;
}
tr.sk {
  cursor: default !important;
}
tr.sk .skel {
  height: 40px;
}
@keyframes un-sh {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}

.un-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 48px 16px;
  color: var(--pm-muted, #64748b);
  text-align: center;
  border-top: 1px solid var(--pm-line, #e5e7eb);
}
.un-empty p {
  margin: 0;
  font-size: 14px;
}
.un-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 12px 16px;
  border-top: 1px solid var(--pm-line, #e5e7eb);
}
.pg {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
.pg select {
  height: 32px;
  padding: 0 8px;
  margin-right: 6px;
  font-size: 12px;
}
.pg button {
  min-width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--pm-line, #e5e7eb);
  background: #fff;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--pm-ink-soft, #334155);
  cursor: pointer;
}
.pg button:hover:not(:disabled):not(.on) {
  border-color: var(--pm-primary, #0d9488);
  color: var(--pm-primary-dark, #0f766e);
}
.pg button.on {
  background: var(--pm-primary, #0d9488);
  border-color: var(--pm-primary, #0d9488);
  color: #fff;
}
.pg button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.pg .gap {
  padding: 0 4px;
  color: #94a3b8;
}

/* Switch */
.sw {
  flex: none;
  width: 40px;
  height: 24px;
  border-radius: 99px;
  border: 0;
  background: #cbd5e1;
  position: relative;
  cursor: pointer;
  transition: background 0.18s;
}
.sw i {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.18s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
}
.sw.on {
  background: #22c55e;
}
.sw.on i {
  transform: translateX(16px);
}
.sw:disabled {
  opacity: 0.55;
  cursor: wait;
}

/* Drawer & modal */
.un-scrim {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(2px);
  z-index: 600;
}
.un-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(460px, 100%);
  background: #fff;
  z-index: 610;
  display: flex;
  flex-direction: column;
  box-shadow: -12px 0 40px rgba(15, 23, 42, 0.16);
  color: var(--pm-ink, #0f172a);
  font-family: "Nunito", "Segoe UI", sans-serif;
}
.un-drawer * {
  box-sizing: border-box;
}
.dr-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-bottom: 1px solid var(--pm-line, #e5e7eb);
}
.dr-thumb {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  overflow: hidden;
  display: grid;
  place-items: center;
  font-weight: 900;
  font-size: 18px;
  flex: none;
}
.dr-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.dr-id {
  flex: 1;
  min-width: 0;
}
.dr-id h3 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.3;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.dr-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
}
.dr-tags .badge.inline + .badge.inline {
  margin-left: 0;
}
.dr-tags .badge.st.aktif {
  background: var(--c-ok-bg);
}
.dr-tags .badge.st.draft {
  background: var(--c-warn-bg);
}
.dr-tags .badge.st.selesai {
  background: var(--c-info-bg);
}
.dr-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 18px 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overscroll-behavior: contain;
}
.dr-quick {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.dr-quick.tight {
  margin-top: 8px;
}
.dr-sec {
  padding-bottom: 16px;
  border-bottom: 1px solid var(--pm-line-soft, #f1f5f9);
}
.dr-sec.danger-zone {
  border: 0;
  padding: 0;
}
.dr-sec h4 {
  margin: 0 0 8px;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: var(--pm-muted, #64748b);
}
.linkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 6px 6px 12px;
  background: #f8fafc;
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 10px;
}
.linkbox code {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
}
.row + .row {
  border-top: 1px solid var(--pm-line-soft, #f1f5f9);
}
.row > span {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.row b {
  font-size: 13px;
  font-weight: 700;
}
.row small {
  font-size: 11.5px;
  color: var(--pm-muted, #64748b);
}
.row select {
  height: 34px;
  padding: 0 26px 0 10px;
  font-size: 12.5px;
}
.kv {
  display: flex;
  gap: 10px;
  padding: 6px 0;
  font-size: 13px;
  align-items: baseline;
}
.kv span {
  width: 96px;
  color: var(--pm-muted, #64748b);
  font-size: 12px;
  flex: none;
}
.kv b {
  flex: 1;
  min-width: 0;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.kv b a {
  color: var(--pm-primary-dark, #0f766e);
  text-decoration: underline;
  text-underline-offset: 2px;
}
.hintline {
  margin: 0 0 4px;
  font-size: 12px;
  color: var(--pm-muted, #64748b);
}
.hintline b {
  color: var(--pm-ink-soft, #334155);
}
.mono-t {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 12px;
}
.alert {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0;
  padding: 9px 12px;
  border-radius: 10px;
  background: var(--c-warn-bg);
  border: 1px solid #fde68a;
  color: #92400e;
  font-size: 12.5px;
  font-weight: 600;
}
.un-drawer-enter-active,
.un-drawer-leave-active {
  transition: transform 0.26s cubic-bezier(0.4, 0, 0.2, 1);
}
.un-drawer-enter-from,
.un-drawer-leave-to {
  transform: translateX(100%);
}
.un-fade-enter-active,
.un-fade-leave-active {
  transition: opacity 0.18s;
}
.un-fade-enter-from,
.un-fade-leave-to {
  opacity: 0;
}
.un-modal-bg {
  position: fixed;
  inset: 0;
  z-index: 700;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  font-family: "Nunito", "Segoe UI", sans-serif;
}
.un-modal {
  background: #fff;
  border-radius: 18px;
  width: 100%;
  max-width: 390px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
  color: var(--pm-ink, #0f172a);
  animation: un-pop 0.2s ease;
  overflow: hidden;
}
@keyframes un-pop {
  from {
    transform: translateY(10px) scale(0.98);
    opacity: 0;
  }
}
.m-body {
  padding: 26px 22px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}
.m-body h3 {
  margin: 6px 0 0;
  font-size: 16px;
  font-weight: 800;
}
.m-body p {
  margin: 0;
  line-height: 1.5;
  font-size: 13px;
}
.c-ico {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--c-bad-bg);
  color: var(--c-bad);
}
.c-ico .ic {
  width: 22px;
  height: 22px;
}
.m-foot {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 14px 18px 18px;
}

@media (max-width: 1280px) {
  .un-kpis {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .hide-md {
    display: none;
  }
}
@media (max-width: 640px) {
  .un {
    gap: 12px;
  }
  .hide-sm {
    display: none;
  }
  .un-head h2 {
    font-size: 18px;
  }
  .un-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .un-kpi {
    padding: 10px;
    gap: 9px;
  }
  .k-ico {
    width: 32px;
    height: 32px;
  }
  .k-num {
    font-size: 17px;
  }
  .un-tools {
    padding: 12px;
  }
  .un-selects {
    display: grid;
    grid-template-columns: 1fr 1fr;
    width: 100%;
  }
  .un-selects select {
    width: 100%;
    font-size: 16px;
  }
  .un-search input {
    font-size: 16px;
  }
  .un-chips,
  .un-foot {
    padding-left: 12px;
    padding-right: 12px;
  }
  .un-foot {
    justify-content: center;
  }
  .pg {
    justify-content: center;
  }
  .un-grid {
    grid-template-columns: 1fr;
    padding: 12px;
  }
  .uc-thumb {
    height: 160px;
  }
  .row select {
    font-size: 16px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .un *,
  .un-drawer,
  .un-modal {
    animation: none !important;
    transition: none !important;
  }
}
</style>
