<template>
  <div class="cu">
    <!-- Sprite ikon (dipakai lewat <use>) -->
    <svg width="0" height="0" style="position: absolute" aria-hidden="true">
      <defs>
        <symbol id="i-search" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </symbol>
        <symbol id="i-refresh" viewBox="0 0 24 24">
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </symbol>
        <symbol id="i-plus" viewBox="0 0 24 24">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </symbol>
        <symbol id="i-download" viewBox="0 0 24 24">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </symbol>
        <symbol id="i-edit" viewBox="0 0 24 24">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
        </symbol>
        <symbol id="i-cal" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </symbol>
        <symbol id="i-coin" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          <path
            d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"
          />
        </symbol>
        <symbol id="i-chat" viewBox="0 0 24 24">
          <path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
          />
        </symbol>
        <symbol id="i-trash" viewBox="0 0 24 24">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </symbol>
        <symbol id="i-x" viewBox="0 0 24 24">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </symbol>
        <symbol id="i-check" viewBox="0 0 24 24">
          <polyline points="20 6 9 17 4 12" />
        </symbol>
        <symbol id="i-copy" viewBox="0 0 24 24">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </symbol>
        <symbol id="i-grid" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </symbol>
        <symbol id="i-list" viewBox="0 0 24 24">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </symbol>
        <symbol id="i-users" viewBox="0 0 24 24">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </symbol>
        <symbol id="i-clock" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </symbol>
        <symbol id="i-alert" viewBox="0 0 24 24">
          <path
            d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
          />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </symbol>
        <symbol id="i-dice" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1" />
          <circle cx="15.5" cy="15.5" r="1" />
          <circle cx="12" cy="12" r="1" />
        </symbol>
        <symbol id="i-eye" viewBox="0 0 24 24">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </symbol>
        <symbol id="i-power" viewBox="0 0 24 24">
          <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
          <line x1="12" y1="2" x2="12" y2="12" />
        </symbol>
        <symbol id="i-inbox" viewBox="0 0 24 24">
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path
            d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"
          />
        </symbol>
      </defs>
    </svg>

    <!-- ══ Header ══ -->
    <header class="cu-head">
      <div class="cu-head-txt">
        <h2>Data Customer</h2>
        <p
          class="cu-sync"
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
      <div class="cu-head-act">
        <button
          class="cu-btn ghost"
          type="button"
          :disabled="syncing"
          @click="refresh()"
          title="Sinkronkan sekarang"
        >
          <svg class="ic" :class="{ spin: syncing }">
            <use href="#i-refresh" /></svg
          ><span class="hide-sm">Sinkron</span>
        </button>
        <button
          class="cu-btn ghost"
          type="button"
          :disabled="!filtered.length"
          @click="exportCsv(filtered)"
          title="Ekspor hasil filter ke CSV"
        >
          <svg class="ic"><use href="#i-download" /></svg
          ><span class="hide-sm">Ekspor</span>
        </button>
        <button class="cu-btn primary" type="button" @click="openForm('add')">
          <svg class="ic"><use href="#i-plus" /></svg>Buat Akun
        </button>
      </div>
    </header>

    <!-- ══ KPI ══ -->
    <section class="cu-kpis" aria-label="Ringkasan customer">
      <button
        v-for="k in kpis"
        :key="k.key"
        type="button"
        class="cu-kpi"
        :class="[k.tone, { on: k.active }]"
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

    <!-- ══ Toolbar ══ -->
    <section class="cu-card">
      <div class="cu-tools">
        <label class="cu-search">
          <svg class="ic"><use href="#i-search" /></svg>
          <input
            ref="searchEl"
            v-model="search"
            type="search"
            placeholder="Cari nama, email, atau no. HP…   ( / )"
            autocomplete="off"
            aria-label="Cari customer"
          />
        </label>
        <div class="cu-selects">
          <select v-model="filterStatus" aria-label="Status">
            <option value="">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
          <select v-model="filterPaket" aria-label="Paket">
            <option value="">Semua paket</option>
            <option v-for="n in paketNames" :key="n" :value="n">{{ n }}</option>
          </select>
          <select v-model="filterExpiry" aria-label="Masa aktif">
            <option value="">Semua masa aktif</option>
            <option value="soon">Segera berakhir (≤ 7 hari)</option>
            <option value="expired">Sudah kadaluarsa</option>
            <option value="ok">Masih panjang</option>
            <option value="unset">Belum diatur</option>
            <option value="lowcredit">Credit kurang</option>
          </select>
          <select v-model="sortKey" aria-label="Urutkan">
            <option value="baru">Terbaru daftar</option>
            <option value="nama">Nama A–Z</option>
            <option value="expiry">Masa aktif terdekat</option>
            <option value="credit">Credit terbanyak</option>
          </select>
        </div>
        <div class="cu-seg hide-md" role="group" aria-label="Tampilan">
          <button
            type="button"
            :class="{ on: view === 'table' }"
            aria-label="Tabel"
            title="Tabel"
            @click="setView('table')"
          >
            <svg class="ic"><use href="#i-list" /></svg>
          </button>
          <button
            type="button"
            :class="{ on: view === 'cards' }"
            aria-label="Kartu"
            title="Kartu"
            @click="setView('cards')"
          >
            <svg class="ic"><use href="#i-grid" /></svg>
          </button>
        </div>
      </div>

      <div v-if="hasFilter" class="cu-chips">
        <span class="cu-chips-lbl">Filter aktif:</span>
        <button v-if="search" type="button" class="chip" @click="search = ''">
          “{{ search }}” <svg class="ic"><use href="#i-x" /></svg>
        </button>
        <button
          v-if="filterStatus"
          type="button"
          class="chip"
          @click="filterStatus = ''"
        >
          {{ filterStatus === "aktif" ? "Aktif" : "Nonaktif" }}
          <svg class="ic"><use href="#i-x" /></svg>
        </button>
        <button
          v-if="filterPaket"
          type="button"
          class="chip"
          @click="filterPaket = ''"
        >
          {{ filterPaket }} <svg class="ic"><use href="#i-x" /></svg>
        </button>
        <button
          v-if="filterExpiry"
          type="button"
          class="chip"
          @click="filterExpiry = ''"
        >
          {{ expiryFilterLabel }} <svg class="ic"><use href="#i-x" /></svg>
        </button>
        <button type="button" class="cu-link" @click="resetFilters">
          Reset semua
        </button>
      </div>

      <!-- ══ Tabel (desktop) ══ -->
      <div v-if="mode === 'table'" class="cu-tablewrap">
        <table class="cu-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Paket</th>
              <th>Masa aktif</th>
              <th>Credit &amp; kuota</th>
              <th>Status</th>
              <th class="c-act">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !rows.length">
              <tr v-for="n in 6" :key="'sk' + n" class="sk">
                <td colspan="6"><span class="skel"></span></td>
              </tr>
            </template>
            <tr v-for="c in paginated" :key="c.id" @click="openDrawer(c.id)">
              <td>
                <div class="who">
                  <span class="av" :style="avStyle(c)">{{ initial(c) }}</span>
                  <span class="who-t"
                    ><b>{{ c.nama }}</b
                    ><small>{{ c.email }}</small
                    ><small v-if="hpOk(c)" class="mut">{{ c.hp }}</small></span
                  >
                </div>
              </td>
              <td>
                <span class="pill paket">{{ c.paket || "—" }}</span>
              </td>
              <td>
                <div class="exp">
                  <span class="exp-d">{{ tanggal(c.expiryDate) }}</span>
                  <span class="exp-l" :class="c.exp.state">{{
                    c.exp.label
                  }}</span>
                  <span class="bar"
                    ><i
                      :class="c.exp.state"
                      :style="{ width: c.exp.pct + '%' }"
                    ></i
                  ></span>
                </div>
              </td>
              <td>
                <div class="cr">
                  <span class="cr-n" :class="{ low: c.lowCredit }"
                    ><svg class="ic"><use href="#i-coin" /></svg>{{ c.credits
                    }}<em v-if="c.lowCredit">kurang</em></span
                  >
                  <span class="cr-q">{{ c.quotaText }} undangan</span>
                  <span class="bar"
                    ><i
                      :class="c.quotaFull ? 'expired' : 'ok'"
                      :style="{ width: c.quotaPct + '%' }"
                    ></i
                  ></span>
                </div>
              </td>
              <td @click.stop>
                <button
                  type="button"
                  class="sw"
                  :class="{ on: c.status === 'aktif' }"
                  role="switch"
                  :aria-checked="c.status === 'aktif'"
                  :aria-label="'Status ' + c.nama"
                  :disabled="busyId === c.id"
                  @click="toggleStatus(c)"
                >
                  <i></i
                  ><span>{{
                    c.status === "aktif" ? "Aktif" : "Nonaktif"
                  }}</span>
                </button>
              </td>
              <td class="c-act" @click.stop>
                <div class="acts">
                  <button
                    type="button"
                    class="ib"
                    title="Edit"
                    aria-label="Edit"
                    @click="openForm('edit', c)"
                  >
                    <svg class="ic"><use href="#i-edit" /></svg>
                  </button>
                  <button
                    type="button"
                    class="ib"
                    title="Perpanjang"
                    aria-label="Perpanjang"
                    @click="openExtend(c)"
                  >
                    <svg class="ic"><use href="#i-cal" /></svg>
                  </button>
                  <button
                    type="button"
                    class="ib"
                    title="Atur credit"
                    aria-label="Atur credit"
                    @click="openCredit(c)"
                  >
                    <svg class="ic"><use href="#i-coin" /></svg>
                  </button>
                  <a
                    v-if="
                      waLink(c, c.exp.state === 'ok' ? 'welcome' : 'expiry')
                    "
                    class="ib wa"
                    title="WhatsApp"
                    aria-label="WhatsApp"
                    :href="
                      waLink(c, c.exp.state === 'ok' ? 'welcome' : 'expiry')
                    "
                    target="_blank"
                    rel="noopener"
                    ><svg class="ic"><use href="#i-chat" /></svg
                  ></a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- ══ Kartu (mobile / pilihan) ══ -->
      <div v-else class="cu-cards">
        <template v-if="loading && !rows.length">
          <div v-for="n in 4" :key="'ck' + n" class="cd sk">
            <span class="skel"></span>
          </div>
        </template>
        <article v-for="c in paginated" :key="c.id" class="cd">
          <div class="cd-top">
            <button type="button" class="who cd-who" @click="openDrawer(c.id)">
              <span class="av" :style="avStyle(c)">{{ initial(c) }}</span>
              <span class="who-t"
                ><b>{{ c.nama }}</b
                ><small>{{ c.email }}</small></span
              >
            </button>
            <button
              type="button"
              class="sw"
              :class="{ on: c.status === 'aktif' }"
              role="switch"
              :aria-checked="c.status === 'aktif'"
              :aria-label="'Status ' + c.nama"
              :disabled="busyId === c.id"
              @click="toggleStatus(c)"
            >
              <i></i
              ><span>{{ c.status === "aktif" ? "Aktif" : "Nonaktif" }}</span>
            </button>
          </div>
          <div class="cd-grid">
            <div>
              <small>Paket</small
              ><span class="pill paket">{{ c.paket || "—" }}</span>
            </div>
            <div>
              <small>Masa aktif</small
              ><b :class="c.exp.state">{{ c.exp.label }}</b>
            </div>
            <div>
              <small>Credit</small
              ><b :class="{ low: c.lowCredit }">{{ c.credits }}</b>
            </div>
            <div>
              <small>Undangan</small><b>{{ c.quotaText }}</b>
            </div>
          </div>
          <span class="bar"
            ><i :class="c.exp.state" :style="{ width: c.exp.pct + '%' }"></i
          ></span>
          <div class="cd-act">
            <button
              type="button"
              class="cu-btn sm"
              @click="openForm('edit', c)"
            >
              <svg class="ic"><use href="#i-edit" /></svg>Edit
            </button>
            <button type="button" class="cu-btn sm" @click="openExtend(c)">
              <svg class="ic"><use href="#i-cal" /></svg>Perpanjang
            </button>
            <button type="button" class="cu-btn sm" @click="openCredit(c)">
              <svg class="ic"><use href="#i-coin" /></svg>Credit
            </button>
            <a
              v-if="waLink(c, 'welcome')"
              class="cu-btn sm wa"
              :href="waLink(c, c.exp.state === 'ok' ? 'welcome' : 'expiry')"
              target="_blank"
              rel="noopener"
              ><svg class="ic"><use href="#i-chat" /></svg>WA</a
            >
          </div>
        </article>
      </div>

      <!-- Kosong -->
      <div v-if="!loading && !paginated.length" class="cu-empty">
        <svg class="ic big"><use href="#i-inbox" /></svg>
        <p>
          {{
            rows.length
              ? "Tidak ada customer yang cocok dengan filter."
              : "Belum ada customer."
          }}
        </p>
        <button
          v-if="hasFilter"
          type="button"
          class="cu-btn"
          @click="resetFilters"
        >
          Reset filter
        </button>
        <button
          v-else
          type="button"
          class="cu-btn primary"
          @click="openForm('add')"
        >
          Buat akun pertama
        </button>
      </div>

      <!-- Pagination -->
      <footer v-if="filtered.length" class="cu-foot">
        <span class="mut"
          >Menampilkan {{ rangeFrom }}–{{ rangeTo }} dari
          {{ filtered.length }}</span
        >
        <div class="pg">
          <select v-model.number="perPage" aria-label="Baris per halaman">
            <option :value="10">10 / hal</option>
            <option :value="25">25 / hal</option>
            <option :value="50">50 / hal</option>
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
      <Transition name="cu-fade"
        ><div v-if="drawer" class="cu-scrim" @click="drawerId = null"></div
      ></Transition>
      <Transition name="cu-drawer">
        <aside
          v-if="drawer"
          class="cu-drawer"
          role="dialog"
          aria-modal="true"
          :aria-label="'Detail ' + drawer.nama"
        >
          <header class="dr-head">
            <span class="av lg" :style="avStyle(drawer)">{{
              initial(drawer)
            }}</span>
            <div class="dr-id">
              <h3>{{ drawer.nama }}</h3>
              <div class="dr-tags">
                <span class="pill paket">{{ drawer.paket || "—" }}</span
                ><span
                  class="pill"
                  :class="drawer.status === 'aktif' ? 'ok' : 'off'"
                  >{{ drawer.status === "aktif" ? "Aktif" : "Nonaktif" }}</span
                >
              </div>
            </div>
            <button
              type="button"
              class="ib"
              aria-label="Tutup"
              @click="drawerId = null"
            >
              <svg class="ic"><use href="#i-x" /></svg>
            </button>
          </header>

          <div class="dr-body">
            <div class="dr-quick">
              <button
                type="button"
                class="cu-btn sm"
                @click="openForm('edit', drawer)"
              >
                <svg class="ic"><use href="#i-edit" /></svg>Edit
              </button>
              <button
                type="button"
                class="cu-btn sm"
                @click="openExtend(drawer)"
              >
                <svg class="ic"><use href="#i-cal" /></svg>Perpanjang
              </button>
              <button
                type="button"
                class="cu-btn sm"
                @click="openCredit(drawer)"
              >
                <svg class="ic"><use href="#i-coin" /></svg>Credit
              </button>
              <button
                type="button"
                class="cu-btn sm"
                :disabled="busyId === drawer.id"
                @click="toggleStatus(drawer)"
              >
                <svg class="ic"><use href="#i-power" /></svg
                >{{ drawer.status === "aktif" ? "Nonaktifkan" : "Aktifkan" }}
              </button>
            </div>

            <section class="dr-sec">
              <h4>Kontak</h4>
              <div class="kv">
                <span>Email</span><b>{{ drawer.email }}</b
                ><button
                  type="button"
                  class="ib sm"
                  aria-label="Salin email"
                  @click="copy(drawer.email, 'Email')"
                >
                  <svg class="ic"><use href="#i-copy" /></svg>
                </button>
              </div>
              <div class="kv">
                <span>No. HP</span><b>{{ hpOk(drawer) ? drawer.hp : "—" }}</b
                ><button
                  v-if="hpOk(drawer)"
                  type="button"
                  class="ib sm"
                  aria-label="Salin nomor"
                  @click="copy(drawer.hp, 'No. HP')"
                >
                  <svg class="ic"><use href="#i-copy" /></svg>
                </button>
              </div>
              <div class="kv">
                <span>Terdaftar</span><b>{{ tanggal(drawer.tglDaftar) }}</b>
              </div>
              <div v-if="hpOk(drawer)" class="wa-box">
                <select v-model="waTpl" aria-label="Template pesan">
                  <option value="expiry">Pengingat masa aktif</option>
                  <option value="welcome">Sambutan akun</option>
                  <option value="credit">Info credit</option>
                </select>
                <a
                  class="cu-btn sm wa"
                  :href="waLink(drawer, waTpl)"
                  target="_blank"
                  rel="noopener"
                  ><svg class="ic"><use href="#i-chat" /></svg>Kirim WhatsApp</a
                >
              </div>
            </section>

            <section class="dr-sec">
              <h4>Masa aktif</h4>
              <p class="dr-big" :class="drawer.exp.state">
                {{ drawer.exp.label }}
              </p>
              <p class="mut">Berlaku s/d {{ tanggal(drawer.expiryDate) }}</p>
              <span class="bar lg"
                ><i
                  :class="drawer.exp.state"
                  :style="{ width: drawer.exp.pct + '%' }"
                ></i
              ></span>
            </section>

            <section class="dr-sec dr-two">
              <div>
                <h4>Credit</h4>
                <p class="dr-big" :class="{ low: drawer.lowCredit }">
                  {{ drawer.credits }}
                </p>
                <p class="mut">{{ drawer.cost }} credit / undangan</p>
              </div>
              <div>
                <h4>Kuota undangan</h4>
                <p class="dr-big">{{ drawer.quotaText }}</p>
                <span class="bar lg"
                  ><i
                    :class="drawer.quotaFull ? 'expired' : 'ok'"
                    :style="{ width: drawer.quotaPct + '%' }"
                  ></i
                ></span>
              </div>
            </section>

            <section class="dr-sec">
              <div class="tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  :aria-selected="drawerTab === 'undangan'"
                  :class="{ on: drawerTab === 'undangan' }"
                  @click="drawerTab = 'undangan'"
                >
                  Undangan ({{ drawerInvites.length }})
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="drawerTab === 'pesanan'"
                  :class="{ on: drawerTab === 'pesanan' }"
                  @click="drawerTab = 'pesanan'"
                >
                  Pesanan ({{ drawerOrders.length }})
                </button>
              </div>
              <ul v-if="drawerTab === 'undangan'" class="mini">
                <li v-for="i in drawerInvites" :key="i.id">
                  <NuxtLink
                    :to="{
                      path: '/admin/undangan',
                      query: { q: i.judul || i.slug },
                    }"
                    ><b>{{ i.judul || i.slug || "Tanpa judul" }}</b
                    ><small
                      >{{ i.status || "—" }} · {{ i.views ?? 0 }} views</small
                    ></NuxtLink
                  >
                </li>
                <li v-if="!drawerInvites.length" class="mut">
                  Belum ada undangan.
                </li>
              </ul>
              <ul v-else class="mini">
                <li v-for="o in drawerOrders" :key="o.id">
                  <NuxtLink
                    :to="{
                      path: '/admin/pesanan',
                      query: { q: o.invoiceCode || o.email },
                    }"
                    ><b
                      >{{ o.invoiceCode || "#" + o.id }} ·
                      {{ rupiah(o.total) }}</b
                    ><small
                      >{{ orderLabel[o.status] || o.status }} ·
                      {{ tanggal(o.tanggal) }}</small
                    ></NuxtLink
                  >
                </li>
                <li v-if="!drawerOrders.length" class="mut">
                  Belum ada pesanan.
                </li>
              </ul>
            </section>

            <section class="dr-sec danger-zone">
              <button
                type="button"
                class="cu-btn danger"
                @click="hapus(drawer)"
              >
                <svg class="ic"><use href="#i-trash" /></svg>Hapus akun ini
              </button>
            </section>
          </div>
        </aside>
      </Transition>
    </Teleport>

    <!-- ══ Modal: Form tambah / edit ══ -->
    <Teleport to="body">
      <Transition name="cu-fade">
        <div v-if="formOpen" class="cu-modal-bg" @mousedown.self="closeForm">
          <div
            class="cu-modal wide"
            role="dialog"
            aria-modal="true"
            :aria-label="
              formMode === 'add' ? 'Buat akun customer' : 'Edit customer'
            "
          >
            <!-- Berhasil dibuat -->
            <template v-if="createdInfo">
              <header class="m-head">
                <h3>Akun berhasil dibuat</h3>
                <button
                  type="button"
                  class="ib"
                  aria-label="Tutup"
                  @click="closeForm"
                >
                  <svg class="ic"><use href="#i-x" /></svg>
                </button>
              </header>
              <div class="m-body">
                <div class="okbox">
                  <svg class="ic big"><use href="#i-check" /></svg>
                  <p>
                    <b>{{ createdInfo.nama }}</b> sudah bisa login.
                  </p>
                </div>
                <div class="cred">
                  <div class="kv">
                    <span>Email</span><b>{{ createdInfo.email }}</b>
                  </div>
                  <div class="kv">
                    <span>Password</span
                    ><b class="mono">{{ createdInfo.password }}</b>
                  </div>
                </div>
                <p class="mut">
                  Simpan atau kirim kredensial ini sekarang. Password tidak
                  ditampilkan lagi setelah jendela ditutup.
                </p>
              </div>
              <footer class="m-foot">
                <button
                  type="button"
                  class="cu-btn"
                  @click="
                    copy(
                      `Email: ${createdInfo.email}\nPassword: ${createdInfo.password}`,
                      'Kredensial',
                    )
                  "
                >
                  <svg class="ic"><use href="#i-copy" /></svg>Salin
                </button>
                <a
                  v-if="createdInfo.wa"
                  class="cu-btn wa"
                  :href="createdInfo.wa"
                  target="_blank"
                  rel="noopener"
                  ><svg class="ic"><use href="#i-chat" /></svg>Kirim via
                  WhatsApp</a
                >
                <button type="button" class="cu-btn primary" @click="closeForm">
                  Selesai
                </button>
              </footer>
            </template>

            <!-- Form -->
            <form v-else novalidate @submit.prevent="submitForm">
              <header class="m-head">
                <h3>
                  {{
                    formMode === "add" ? "Buat akun customer" : "Edit customer"
                  }}
                </h3>
                <button
                  type="button"
                  class="ib"
                  aria-label="Tutup"
                  @click="closeForm"
                >
                  <svg class="ic"><use href="#i-x" /></svg>
                </button>
              </header>
              <div class="m-body">
                <p v-if="formError" class="alert" role="alert">
                  <svg class="ic"><use href="#i-alert" /></svg>{{ formError }}
                </p>
                <div class="grid">
                  <label class="fld"
                    ><span>Nama lengkap</span
                    ><input
                      ref="firstField"
                      v-model.trim="form.nama"
                      :class="{ bad: errs.nama }"
                      placeholder="Nama customer"
                      autocomplete="off"
                      @input="errs.nama = ''"
                    /><em v-if="errs.nama">{{ errs.nama }}</em></label
                  >
                  <label class="fld"
                    ><span>Email</span
                    ><input
                      v-model.trim="form.email"
                      type="email"
                      inputmode="email"
                      :class="{ bad: errs.email }"
                      placeholder="email@customer.com"
                      autocomplete="off"
                      @input="errs.email = ''"
                    /><em v-if="errs.email">{{ errs.email }}</em></label
                  >
                  <label class="fld"
                    ><span>No. HP / WhatsApp</span
                    ><input
                      v-model.trim="form.hp"
                      inputmode="tel"
                      :class="{ bad: errs.hp }"
                      placeholder="08xx-xxxx-xxxx"
                      autocomplete="off"
                      @input="errs.hp = ''"
                    /><em v-if="errs.hp">{{ errs.hp }}</em></label
                  >
                  <div class="fld">
                    <span
                      >Password
                      <template v-if="formMode === 'edit'"
                        >(kosong = tidak diubah)</template
                      ></span
                    >
                    <div class="pw">
                      <input
                        v-model="form.password"
                        :type="showPw ? 'text' : 'password'"
                        :class="{ bad: errs.password }"
                        placeholder="Min. 8 karakter"
                        autocomplete="new-password"
                        @input="errs.password = ''"
                      />
                      <button
                        type="button"
                        class="ib sm"
                        :aria-label="showPw ? 'Sembunyikan' : 'Tampilkan'"
                        @click="showPw = !showPw"
                      >
                        <svg class="ic"><use href="#i-eye" /></svg>
                      </button>
                      <button
                        type="button"
                        class="ib sm"
                        aria-label="Buat password acak"
                        title="Buat password acak"
                        @click="genPw"
                      >
                        <svg class="ic"><use href="#i-dice" /></svg>
                      </button>
                    </div>
                    <em v-if="errs.password">{{ errs.password }}</em>
                  </div>
                  <label class="fld"
                    ><span>Paket</span>
                    <select v-model="form.paket" @change="onPaketChange">
                      <option v-for="n in paketChoices" :key="n" :value="n">
                        {{ n }}
                      </option>
                    </select>
                  </label>
                  <label class="fld"
                    ><span>Status</span
                    ><select v-model="form.status">
                      <option value="aktif">Aktif</option>
                      <option value="nonaktif">Nonaktif</option>
                    </select></label
                  >
                  <label class="fld"
                    ><span>Kuota undangan (maks.)</span
                    ><input
                      v-model.number="form.maxUndangan"
                      type="number"
                      min="1"
                      max="99"
                      inputmode="numeric"
                      :class="{ bad: errs.maxUndangan }"
                      @input="errs.maxUndangan = ''"
                    /><em v-if="errs.maxUndangan">{{ errs.maxUndangan }}</em
                    ><small v-else class="mut">99 = tanpa batas</small></label
                  >
                  <label v-if="formMode === 'add'" class="fld"
                    ><span>Credit awal</span
                    ><input
                      v-model.number="form.credits"
                      type="number"
                      min="0"
                      inputmode="numeric"
                    /><small class="mut"
                      >Default paket {{ form.paket }}:
                      {{ paketCredits(form.paket) }}</small
                    ></label
                  >
                  <label v-else class="fld"
                    ><span>Masa aktif berakhir</span
                    ><input v-model="form.expiryDate" type="date" /><small
                      class="mut"
                      >Ubah tanggal ini bila perlu koreksi manual</small
                    ></label
                  >
                </div>
                <p v-if="formMode === 'add'" class="hint">
                  Masa aktif dihitung otomatis:
                  <b>{{ paketDays(form.paket) }} hari</b> sejak akun dibuat.
                </p>
              </div>
              <footer class="m-foot">
                <button type="button" class="cu-btn" @click="closeForm">
                  Batal
                </button>
                <button type="submit" class="cu-btn primary" :disabled="saving">
                  {{
                    saving
                      ? "Menyimpan…"
                      : formMode === "add"
                        ? "Buat akun"
                        : "Simpan perubahan"
                  }}
                </button>
              </footer>
            </form>
          </div>
        </div>
      </Transition>

      <!-- Modal: Credit -->
      <Transition name="cu-fade">
        <div
          v-if="creditOpen"
          class="cu-modal-bg"
          @mousedown.self="creditOpen = false"
        >
          <form
            class="cu-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Atur credit"
            @submit.prevent="applyCredit"
          >
            <header class="m-head">
              <h3>Atur credit</h3>
              <button
                type="button"
                class="ib"
                aria-label="Tutup"
                @click="creditOpen = false"
              >
                <svg class="ic"><use href="#i-x" /></svg>
              </button>
            </header>
            <div class="m-body">
              <div v-if="creditTarget" class="tgt">
                <b>{{ creditTarget.nama }}</b
                ><span class="mut"
                  >Saldo sekarang {{ creditTarget.credits }} credit</span
                >
              </div>
              <div class="quick">
                <button
                  v-for="n in [10, 20, 50, 100, -10, -20]"
                  :key="n"
                  type="button"
                  class="chip"
                  :class="{ on: creditAmount === n }"
                  @click="creditAmount = n"
                >
                  {{ n > 0 ? "+" + n : n }}
                </button>
              </div>
              <label class="fld"
                ><span>Jumlah (minus untuk mengurangi)</span
                ><input
                  ref="creditField"
                  v-model.number="creditAmount"
                  type="number"
                  step="1"
                  inputmode="numeric"
                  placeholder="cth. 50 atau -20"
              /></label>
              <label class="fld"
                ><span>Catatan (opsional)</span
                ><input
                  v-model.trim="creditNote"
                  placeholder="cth. Top up manual"
              /></label>
              <p
                v-if="creditTarget && creditAmount"
                class="hint"
                :class="{ bad: creditAfter < 0 }"
              >
                Saldo setelahnya: <b>{{ creditAfter }}</b> credit<template
                  v-if="creditAfter < 0"
                >
                  — tidak boleh negatif</template
                >
              </p>
              <p v-if="creditError" class="alert" role="alert">
                <svg class="ic"><use href="#i-alert" /></svg>{{ creditError }}
              </p>
            </div>
            <footer class="m-foot">
              <button type="button" class="cu-btn" @click="creditOpen = false">
                Batal</button
              ><button
                type="submit"
                class="cu-btn primary"
                :disabled="saving || !creditAmount || creditAfter < 0"
              >
                {{ saving ? "Menyimpan…" : "Simpan" }}
              </button>
            </footer>
          </form>
        </div>
      </Transition>

      <!-- Modal: Perpanjang -->
      <Transition name="cu-fade">
        <div
          v-if="extendOpen"
          class="cu-modal-bg"
          @mousedown.self="extendOpen = false"
        >
          <form
            class="cu-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Perpanjang masa aktif"
            @submit.prevent="applyExtend(extendDays)"
          >
            <header class="m-head">
              <h3>Perpanjang masa aktif</h3>
              <button
                type="button"
                class="ib"
                aria-label="Tutup"
                @click="extendOpen = false"
              >
                <svg class="ic"><use href="#i-x" /></svg>
              </button>
            </header>
            <div class="m-body">
              <div v-if="extendTarget" class="tgt">
                <b>{{ extendTarget.nama }}</b
                ><span class="mut"
                  >Berlaku s/d {{ tanggal(extendTarget.expiryDate) }} ·
                  {{ extendTarget.exp.label }}</span
                >
              </div>
              <div class="quick">
                <button
                  v-for="n in [7, 30, 90, 180, 365]"
                  :key="n"
                  type="button"
                  class="chip"
                  :class="{ on: extendDays === n }"
                  @click="extendDays = n"
                >
                  +{{ n }} hari
                </button>
              </div>
              <label class="fld"
                ><span>Kustom (hari)</span
                ><input
                  v-model.number="extendDays"
                  type="number"
                  min="1"
                  max="1095"
                  inputmode="numeric"
              /></label>
              <p v-if="extendPreview" class="hint">
                Masa aktif baru: <b>{{ extendPreview }}</b
                ><template v-if="extendTarget.exp.state === 'expired'">
                  (dihitung dari hari ini karena sudah kadaluarsa)</template
                >
              </p>
              <p v-if="extendError" class="alert" role="alert">
                <svg class="ic"><use href="#i-alert" /></svg>{{ extendError }}
              </p>
            </div>
            <footer class="m-foot">
              <button type="button" class="cu-btn" @click="extendOpen = false">
                Batal</button
              ><button
                type="submit"
                class="cu-btn primary"
                :disabled="saving || !(extendDays > 0)"
              >
                {{ saving ? "Menyimpan…" : "Perpanjang" }}
              </button>
            </footer>
          </form>
        </div>
      </Transition>

      <!-- Dialog konfirmasi -->
      <Transition name="cu-fade">
        <div
          v-if="confirmState"
          class="cu-modal-bg"
          @mousedown.self="confirmState = null"
        >
          <div
            class="cu-modal sm"
            role="alertdialog"
            aria-modal="true"
            :aria-label="confirmState.title"
          >
            <div class="m-body c-body">
              <span class="c-ico" :class="{ danger: confirmState.danger }"
                ><svg class="ic">
                  <use
                    :href="confirmState.danger ? '#i-trash' : '#i-alert'"
                  /></svg
              ></span>
              <h3>{{ confirmState.title }}</h3>
              <p class="mut">{{ confirmState.message }}</p>
            </div>
            <footer class="m-foot center">
              <button type="button" class="cu-btn" @click="confirmState = null">
                Batal</button
              ><button
                type="button"
                class="cu-btn"
                :class="confirmState.danger ? 'danger solid' : 'primary'"
                :disabled="saving"
                @click="runConfirm"
              >
                {{ confirmState.ok }}
              </button>
            </footer>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import {
  getAdminPaketNames,
  getCreditCost,
  getDefaultMaxUndangan,
  getPackageCredits,
  getPackageDays,
  formatRupiahLabel,
} from "~/config/paket";
import { formatKuotaUndangan } from "~/utils/customer-quota";
import { normalizeEmail } from "~/utils/auth-credentials";
import { keTanggal } from "~/utils/waktu";

definePageMeta({
  layout: "admin",
  title: "Data Customer",
  subtitle: "Kelola semua customer",
});

const store = useAccountStore();
const notify = useNotify();
const route = useRoute();
const router = useRouter();

const paketNames = getAdminPaketNames();
const paketCredits = getPackageCredits;
const paketDays = getPackageDays;
const rupiah = formatRupiahLabel;
const orderLabel = {
  menunggu_konfirmasi: "Menunggu konfirmasi",
  pending: "Pending",
  dikonfirmasi: "Lunas",
  batal: "Batal",
};
const DAY = 86400000;

/* ───────────── Sinkronisasi data ───────────── */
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

// Customer + undangan + pesanan dimuat ulang bersama supaya angka kuota & riwayat selalu cocok.
const refresh = async ({ silent = false } = {}) => {
  if (syncing.value) return;
  syncing.value = true;
  try {
    const [okCust] = await Promise.all([
      store.loadCustomers(),
      store.loadInvitations(),
      store.loadOrders(),
    ]);
    syncError.value = okCust === false;
    if (!syncError.value) {
      lastSync.value = new Date();
      if (!silent)
        notify.success("Data customer tersinkron", { id: "cu-sync" });
    } else if (!silent)
      notify.error("Gagal sinkron", {
        description: "Periksa koneksi lalu coba lagi.",
        id: "cu-sync",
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
const hpDigits = (hp) => String(hp || "").replace(/\D/g, "");
const hpOk = (c) => hpDigits(c.hp).length >= 8;
const initial = (c) =>
  (c.nama || c.email || "?").trim().charAt(0).toUpperCase();
const avStyle = (c) => {
  const col = c.color || "#0d9488";
  return { background: col + "22", color: col };
};

const tanggal = (v) => {
  const d = keTanggal(v);
  return d
    ? d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
};

const expiryInfo = (c) => {
  const d = keTanggal(c.expiryDate);
  if (!d) return { state: "unset", days: null, label: "Belum diatur", pct: 0 };
  const days = Math.ceil((d.getTime() - Date.now()) / DAY);
  const total = Math.max(1, getPackageDays(c.paket));
  const pct = Math.max(0, Math.min(100, (days / total) * 100));
  if (days < 0)
    return {
      state: "expired",
      days,
      label: `Kadaluarsa ${Math.abs(days)} hari lalu`,
      pct: 0,
    };
  if (days === 0)
    return { state: "soon", days, label: "Berakhir hari ini", pct: 4 };
  return {
    state: days <= 7 ? "soon" : "ok",
    days,
    label: `${days} hari tersisa`,
    pct: Math.max(pct, 4),
  };
};

const rows = computed(() =>
  store.customers.map((c) => {
    const quota = store.customerInvitationQuota(c);
    const used = store.invitationCountByCustomer(c);
    const max = quota.max || getDefaultMaxUndangan(c.paket);
    const cost = getCreditCost(c.paket);
    const credits = Math.max(0, Number(c.credits ?? 0));
    return {
      ...c,
      credits,
      cost,
      exp: expiryInfo(c),
      used,
      max,
      quotaText: formatKuotaUndangan(used, max),
      quotaPct:
        max >= 99 ? Math.min(100, used * 5) : Math.min(100, (used / max) * 100),
      quotaFull: max < 99 && used >= max,
      lowCredit: credits < cost,
    };
  }),
);

const kpis = computed(() => {
  const r = rows.value;
  const aktif = r.filter((c) => c.status === "aktif").length;
  const act = (s, p, e) =>
    filterStatus.value === s &&
    filterPaket.value === p &&
    filterExpiry.value === e;
  return [
    {
      key: "all",
      label: "Total customer",
      value: r.length,
      icon: "i-users",
      tone: "",
      set: ["", "", ""],
      active: !hasFilter.value,
    },
    {
      key: "aktif",
      label: "Aktif",
      value: aktif,
      icon: "i-check",
      tone: "ok",
      set: ["aktif", "", ""],
      active: act("aktif", "", ""),
    },
    {
      key: "off",
      label: "Nonaktif",
      value: r.length - aktif,
      icon: "i-power",
      tone: "off",
      set: ["nonaktif", "", ""],
      active: act("nonaktif", "", ""),
    },
    {
      key: "soon",
      label: "Segera berakhir",
      value: r.filter((c) => c.exp.state === "soon").length,
      icon: "i-clock",
      tone: "warn",
      set: ["", "", "soon"],
      active: act("", "", "soon"),
    },
    {
      key: "exp",
      label: "Kadaluarsa",
      value: r.filter((c) => c.exp.state === "expired").length,
      icon: "i-alert",
      tone: "bad",
      set: ["", "", "expired"],
      active: act("", "", "expired"),
    },
    {
      key: "cr",
      label: "Total credit beredar",
      value: r.reduce((a, c) => a + c.credits, 0).toLocaleString("id-ID"),
      icon: "i-coin",
      tone: "info",
      set: null,
      active: false,
    },
  ];
});
const applyKpi = (k) => {
  if (!k.set) return;
  [filterStatus.value, filterPaket.value, filterExpiry.value] = k.set;
  if (k.key === "all") search.value = "";
};

/* ───────────── Filter, urutan, halaman ───────────── */
const search = ref(String(route.query.q || ""));
const filterStatus = ref("");
const filterPaket = ref("");
const filterExpiry = ref("");
const sortKey = ref("baru");
const page = ref(1);
const perPage = ref(10);
const searchEl = ref(null);

const hasFilter = computed(
  () =>
    !!(
      search.value ||
      filterStatus.value ||
      filterPaket.value ||
      filterExpiry.value
    ),
);
const expiryFilterLabel = computed(
  () =>
    ({
      soon: "Segera berakhir",
      expired: "Kadaluarsa",
      ok: "Masih panjang",
      unset: "Belum diatur",
      lowcredit: "Credit kurang",
    })[filterExpiry.value] || "",
);
const resetFilters = () => {
  search.value = "";
  filterStatus.value = "";
  filterPaket.value = "";
  filterExpiry.value = "";
};

// Cari tanpa peduli format nomor (0812…, +62812…, 62812…)
const phoneKey = (v) => hpDigits(v).replace(/^62/, "0");
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  const qd = phoneKey(q);
  const list = rows.value.filter((c) => {
    if (filterStatus.value && c.status !== filterStatus.value) return false;
    if (filterPaket.value && c.paket !== filterPaket.value) return false;
    const f = filterExpiry.value;
    if (f === "lowcredit" ? !c.lowCredit : f && c.exp.state !== f) return false;
    if (!q) return true;
    return (
      String(c.nama || "")
        .toLowerCase()
        .includes(q) ||
      String(c.email || "")
        .toLowerCase()
        .includes(q) ||
      (qd.length >= 3 && phoneKey(c.hp).includes(qd))
    );
  });
  const t = (c) => keTanggal(c.tglDaftar)?.getTime() || 0;
  const by = {
    baru: (a, b) =>
      t(b) - t(a) ||
      String(b.id).localeCompare(String(a.id), undefined, { numeric: true }),
    nama: (a, b) =>
      String(a.nama || "").localeCompare(String(b.nama || ""), "id"),
    expiry: (a, b) => (a.exp.days ?? 9e9) - (b.exp.days ?? 9e9),
    credit: (a, b) => b.credits - a.credits,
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
  const s = new Set([1, t, p - 1, p, p + 1]);
  const out = [];
  [...s]
    .filter((n) => n >= 1 && n <= t)
    .sort((a, b) => a - b)
    .forEach((n, i, a) => {
      if (i && n - a[i - 1] > 1) out.push("…");
      out.push(n);
    });
  return out;
});
watch(
  [filterStatus, filterPaket, filterExpiry, sortKey, perPage, search],
  () => {
    page.value = 1;
  },
);
watch(totalPages, (t) => {
  if (page.value > t) page.value = t;
});

// Pencarian ⇄ URL (?q=) supaya tautan dari “Cari data” dan tombol Back tetap sinkron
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

/* ───────────── Tampilan (tabel / kartu) ───────────── */
const view = ref("table");
const narrow = ref(false);
const mode = computed(() => (narrow.value ? "cards" : view.value));
const setView = (v) => {
  view.value = v;
  try {
    localStorage.setItem("adm-cust-view", v);
  } catch {}
};
let mq;
const onMq = (e) => {
  narrow.value = e.matches;
};

const saving = ref(false);
const busyId = ref(null);

/* ───────────── Konfirmasi ───────────── */
const confirmState = ref(null);
const ask = (o) => {
  confirmState.value = o;
};
const runConfirm = async () => {
  const st = confirmState.value;
  if (!st) return;
  saving.value = true;
  try {
    await st.run();
  } finally {
    saving.value = false;
    confirmState.value = null;
  }
};

/* ───────────── Status ───────────── */
const toggleStatus = async (c) => {
  busyId.value = c.id;
  const res = await store.toggleCustomerStatus(c.id);
  busyId.value = null;
  if (!res?.ok)
    notify.error("Gagal mengubah status", { description: res?.message });
};

/* ───────────── Hapus ───────────── */
const hapus = (c) => {
  const n = store.invitationCountByCustomer(c);
  ask({
    title: `Hapus akun ${c.nama}?`,
    danger: true,
    ok: "Ya, hapus",
    message: n
      ? `Customer ini memiliki ${n} undangan. Akun dihapus permanen dan tidak bisa dikembalikan.`
      : "Akun dihapus permanen dan tidak bisa dikembalikan.",
    run: async () => {
      const ok = await store.deleteCustomer(c.id);
      if (ok && drawerId.value === c.id) drawerId.value = null;
    },
  });
};

/* ───────────── Form tambah / edit ───────────── */
const formOpen = ref(false);
const formMode = ref("add");
const editId = ref(null);
const formError = ref("");
const showPw = ref(false);
const createdInfo = ref(null);
const firstField = ref(null);
const errs = ref({});
const blankForm = () => ({
  nama: "",
  email: "",
  password: "",
  hp: "",
  paket: "Basic",
  credits: getPackageCredits("Basic"),
  status: "aktif",
  expiryDate: "",
  maxUndangan: getDefaultMaxUndangan("Basic"),
});
const form = ref(blankForm());
let origExpiry = "";

// Paket lama (mis. data migrasi) tetap muncul di pilihan agar tidak tampil kosong
const paketChoices = computed(() =>
  form.value.paket && !paketNames.includes(form.value.paket)
    ? [form.value.paket, ...paketNames]
    : paketNames,
);
// Hanya saat ADMIN mengganti paket; bukan saat form dibuka, agar kuota manual tidak tertimpa.
const onPaketChange = () => {
  form.value.maxUndangan = getDefaultMaxUndangan(form.value.paket);
  if (formMode.value === "add")
    form.value.credits = getPackageCredits(form.value.paket);
};
const localDateInput = (v) => {
  const d = keTanggal(v);
  if (!d) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const openForm = (m, c = null) => {
  formMode.value = m;
  editId.value = c?.id ?? null;
  formError.value = "";
  errs.value = {};
  showPw.value = false;
  createdInfo.value = null;
  if (c) {
    origExpiry = localDateInput(c.expiryDate);
    form.value = {
      nama: c.nama || "",
      email: c.email || "",
      password: "",
      hp: hpOk(c) ? c.hp : "",
      paket: c.paket || "Basic",
      credits: 0,
      status: c.status || "aktif",
      expiryDate: origExpiry,
      maxUndangan:
        store.customerInvitationQuota(c).max || getDefaultMaxUndangan(c.paket),
    };
  } else {
    origExpiry = "";
    form.value = blankForm();
  }
  formOpen.value = true;
  nextTick(() => firstField.value?.focus());
};
const closeForm = () => {
  formOpen.value = false;
  createdInfo.value = null;
};
const genPw = () => {
  const set = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const buf = new Uint32Array(10);
  crypto.getRandomValues(buf);
  form.value.password = Array.from(buf, (n) => set[n % set.length]).join("");
  showPw.value = true;
  errs.value.password = "";
};
const validateForm = () => {
  const f = form.value,
    e = {};
  if (!f.nama) e.nama = "Nama wajib diisi.";
  if (!f.email) e.email = "Email wajib diisi.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
    e.email = "Format email tidak valid.";
  else if (
    store.customers.some(
      (c) =>
        c.id !== editId.value &&
        normalizeEmail(c.email) === normalizeEmail(f.email),
    )
  )
    e.email = "Email sudah dipakai customer lain.";
  const hd = hpDigits(f.hp);
  if (formMode.value === "add" || f.hp) {
    if (hd.length < 9 || hd.length > 15)
      e.hp = "No. HP tidak valid (9–15 angka).";
  }
  if (
    formMode.value === "add"
      ? f.password.length < 8
      : f.password && f.password.trim().length < 8
  )
    e.password = "Password minimal 8 karakter.";
  const mu = Math.trunc(Number(f.maxUndangan));
  if (!(mu >= 1 && mu <= 99)) e.maxUndangan = "Isi 1–99.";
  errs.value = e;
  return !Object.keys(e).length;
};
const submitForm = async () => {
  formError.value = "";
  if (!validateForm()) return;
  const f = form.value;
  const maxUndangan = Math.trunc(Number(f.maxUndangan));
  saving.value = true;
  try {
    if (formMode.value === "add") {
      const c = await store.addCustomer(
        {
          nama: f.nama,
          email: f.email,
          hp: f.hp,
          paket: f.paket,
          credits: Math.max(0, Math.trunc(Number(f.credits) || 0)),
          password: f.password,
          status: f.status,
          maxUndangan,
        },
        { notify: true },
      );
      if (!c) {
        formError.value =
          "Akun gagal dibuat. Pastikan email belum terdaftar dan koneksi aktif.";
        return;
      }
      const info = { nama: c.nama, email: c.email, password: f.password };
      const msg = `Halo ${c.nama}, akun PlayMoment Anda sudah aktif.\n\nEmail: ${c.email}\nPassword: ${f.password}\n\nSilakan login dan segera ganti password Anda. Selamat berkarya!`;
      createdInfo.value = { ...info, wa: waRaw(f.hp, msg) };
      refresh({ silent: true });
    } else {
      const patch = {
        nama: f.nama,
        email: f.email,
        hp: f.hp || "-",
        paket: f.paket,
        status: f.status,
        maxUndangan,
      };
      if (f.password?.trim()) patch.password = f.password.trim();
      // Kirim tanggal hanya bila diubah admin → tidak menggeser jam/zona waktu data lama
      if (f.expiryDate && f.expiryDate !== origExpiry)
        patch.expiryDate = new Date(`${f.expiryDate}T23:59:00`).toISOString();
      const cur = store.getCustomerById(editId.value);
      if (cur && patch.paket !== cur.paket && patch.expiryDate === undefined)
        patch.expiryDate = cur.expiryDate; // jangan reset masa aktif diam-diam saat ganti paket
      const res = await store.updateCustomer(editId.value, patch, {
        notify: true,
      });
      if (!res?.ok) {
        formError.value = res?.message || "Perubahan gagal disimpan.";
        return;
      }
      closeForm();
    }
  } finally {
    saving.value = false;
  }
};

/* ───────────── Credit ───────────── */
const creditOpen = ref(false);
const creditTarget = ref(null);
const creditAmount = ref(0);
const creditNote = ref("");
const creditError = ref("");
const creditField = ref(null);
const creditAfter = computed(
  () =>
    (creditTarget.value?.credits ?? 0) +
    (Math.trunc(Number(creditAmount.value)) || 0),
);
const openCreditRaw = (c) => {
  creditTarget.value = c;
  creditAmount.value = 0;
  creditNote.value = "";
  creditError.value = "";
  creditOpen.value = true;
  nextTick(() => creditField.value?.focus());
};
const openCredit = (c) => openCreditRaw(c);
const applyCredit = async () => {
  const amount = Math.trunc(Number(creditAmount.value));
  if (!amount) {
    creditError.value = "Jumlah tidak boleh 0.";
    return;
  }
  const note = creditNote.value || "Koreksi manual admin";
  saving.value = true;
  try {
    const res = await store.grantCredits(creditTarget.value.id, amount, {
      type: "adjust",
      note,
    });
    if (!res.ok) {
      creditError.value = res.message || "Gagal mengubah credit";
      return;
    }
    notify.success("Credit diperbarui", {
      description: `Saldo sekarang ${res.credits ?? creditAfter.value}`,
      id: "cu-credit",
    });
    creditOpen.value = false;
  } finally {
    saving.value = false;
  }
};

/* ───────────── Perpanjang ───────────── */
const extendOpen = ref(false);
const extendTarget = ref(null);
const extendDays = ref(30);
const extendError = ref("");
const extendPreview = computed(() => {
  const c = extendTarget.value;
  const n = Number(extendDays.value);
  if (!c || !(n > 0)) return "";
  const old = keTanggal(c.expiryDate);
  const base = old && old > new Date() ? new Date(old) : new Date();
  base.setDate(base.getDate() + n);
  return base.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});
const openExtendRaw = (c) => {
  extendTarget.value = c;
  extendDays.value = 30;
  extendError.value = "";
  extendOpen.value = true;
};
const openExtend = (c) => openExtendRaw(c);
const applyExtend = async (days) => {
  const n = Math.trunc(Number(days));
  if (!(n > 0)) {
    extendError.value = "Jumlah hari harus lebih dari 0.";
    return;
  }
  saving.value = true;
  try {
    const res = await store.extendCustomerExpiry(extendTarget.value.id, n);
    if (!res?.ok) {
      extendError.value = res?.message || "Gagal memperpanjang";
      return;
    }
    extendOpen.value = false;
  } finally {
    saving.value = false;
  }
};

/* ───────────── Drawer detail ───────────── */
const drawerId = ref(null);
const drawerTab = ref("undangan");
const waTpl = ref("expiry");
const drawer = computed(
  () => rows.value.find((c) => c.id === drawerId.value) || null,
);
const openDrawer = (id) => {
  drawerId.value = id;
  drawerTab.value = "undangan";
  const c = rows.value.find((x) => x.id === id);
  waTpl.value = c && c.exp.state !== "ok" ? "expiry" : "welcome";
};
const drawerInvites = computed(() => {
  const c = drawer.value;
  if (!c) return [];
  const em = normalizeEmail(c.email || "");
  return store.invitations.filter(
    (i) =>
      String(i.customerId) === String(c.id) ||
      (!i.customerId && em && normalizeEmail(i.email || "") === em),
  );
});
const drawerOrders = computed(() =>
  drawer.value ? store.customerOrders(drawer.value) : [],
);

/* ───────────── WhatsApp, salin, ekspor ───────────── */
const waRaw = (hp, text) => {
  let n = hpDigits(hp);
  if (n.length < 8) return "";
  if (n.startsWith("0")) n = "62" + n.slice(1);
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
};
const waLink = (c, tpl) => {
  if (!hpOk(c)) return "";
  const tgl = tanggal(c.expiryDate);
  const T = {
    expiry: `Halo ${c.nama}, masa aktif paket ${c.paket} Anda ${c.exp.state === "expired" ? "sudah berakhir" : "akan berakhir"} pada ${tgl}. Apakah ingin diperpanjang? Balas pesan ini, kami bantu prosesnya. Terima kasih.`,
    welcome: `Halo ${c.nama}, terima kasih sudah bergabung di PlayMoment. Paket ${c.paket} Anda berlaku sampai ${tgl}. Jika butuh bantuan, balas pesan ini ya.`,
    credit: `Halo ${c.nama}, sisa credit Anda ${c.credits}. Membuat 1 undangan membutuhkan ${c.cost} credit. Mau kami bantu top up?`,
  };
  return waRaw(c.hp, T[tpl] || T.welcome);
};
const copy = async (text, label) => {
  try {
    await navigator.clipboard.writeText(text);
    notify.success(`${label} disalin`, { id: "cu-copy" });
  } catch {
    notify.error("Tidak bisa menyalin", {
      description: "Salin manual dari layar.",
    });
  }
};
const csvCell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // cegah formula injection di Excel
  return `"${s.replace(/"/g, '""')}"`;
};
const exportCsv = (list) => {
  if (!list.length) return;
  const head = [
    "Nama",
    "Email",
    "No. HP",
    "Paket",
    "Status",
    "Masa aktif s/d",
    "Sisa hari",
    "Credit",
    "Undangan terpakai",
    "Kuota undangan",
    "Tgl daftar",
  ];
  const lines = list.map((c) =>
    [
      c.nama,
      c.email,
      c.hp,
      c.paket,
      c.status,
      tanggal(c.expiryDate),
      c.exp.days ?? "",
      c.credits,
      c.used,
      c.max >= 99 ? "Tanpa batas" : c.max,
      tanggal(c.tglDaftar),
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
  a.download = `customer-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  notify.success(`${list.length} customer diekspor`, { id: "cu-export" });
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
  else if (creditOpen.value) creditOpen.value = false;
  else if (extendOpen.value) extendOpen.value = false;
  else if (formOpen.value) closeForm();
  else if (drawerId.value) drawerId.value = null;
};
const anyLayer = computed(
  () =>
    !!(
      drawer.value ||
      formOpen.value ||
      creditOpen.value ||
      extendOpen.value ||
      confirmState.value
    ),
);
watch(anyLayer, (v) => {
  if (import.meta.client) document.body.style.overflow = v ? "hidden" : "";
});

onMounted(() => {
  try {
    const v = localStorage.getItem("adm-cust-view");
    if (v === "table" || v === "cards") view.value = v;
  } catch {}
  mq = window.matchMedia("(max-width: 900px)");
  narrow.value = mq.matches;
  mq.addEventListener("change", onMq);
  window.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisible);
  refresh({ silent: true });
  timer = setInterval(() => {
    if (!document.hidden && !saving.value) refresh({ silent: true });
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
.cu {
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
.cu * {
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
  animation: cu-spin 0.8s linear infinite;
}
@keyframes cu-spin {
  to {
    transform: rotate(360deg);
  }
}
.mut {
  color: var(--pm-muted, #64748b);
  font-size: 12px;
}

/* Header */
.cu-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.cu-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.3px;
}
.cu-sync {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--pm-muted, #64748b);
  display: flex;
  align-items: center;
  gap: 6px;
}
.cu-sync .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
}
.cu-sync.busy .dot {
  background: #f59e0b;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2);
  animation: cu-pulse 1s infinite;
}
.cu-sync.err .dot {
  background: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.18);
}
@keyframes cu-pulse {
  50% {
    opacity: 0.35;
  }
}
.cu-head-act {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* Buttons */
.cu-btn {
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
    border-color 0.15s,
    box-shadow 0.15s;
}
.cu-btn:hover:not(:disabled) {
  border-color: var(--pm-primary, #0d9488);
  color: var(--pm-primary-dark, #0f766e);
}
.cu-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.cu-btn.sm {
  min-height: 32px;
  padding: 0 11px;
  font-size: 12px;
  border-radius: 8px;
}
.cu-btn.primary {
  background: var(--pm-primary, #0d9488);
  border-color: var(--pm-primary, #0d9488);
  color: #fff;
  box-shadow: 0 1px 2px rgba(13, 148, 136, 0.3);
}
.cu-btn.primary:hover:not(:disabled) {
  background: var(--pm-primary-dark, #0f766e);
  color: #fff;
}
.cu-btn.ghost {
  background: transparent;
}
.cu-btn.danger {
  color: var(--c-bad);
  border-color: #fecaca;
  background: #fff;
}
.cu-btn.danger:hover:not(:disabled) {
  background: var(--c-bad-bg);
  color: var(--c-bad);
  border-color: #fca5a5;
}
.cu-btn.danger.solid {
  background: #dc2626;
  border-color: #dc2626;
  color: #fff;
}
.cu-btn.danger.solid:hover:not(:disabled) {
  background: #b91c1c;
  color: #fff;
}
.cu-btn.wa {
  color: #15803d;
  border-color: #bbf7d0;
  background: #f0fdf4;
}
.cu-btn.wa:hover {
  background: #dcfce7;
  color: #166534;
  border-color: #86efac;
}
.cu-link {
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
  text-decoration: none;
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
.ib.wa:hover {
  background: #dcfce7;
  color: #15803d;
}
:where(.cu button, .cu a, .cu input, .cu select):focus-visible {
  outline: 2px solid var(--pm-primary, #0d9488);
  outline-offset: 2px;
}

/* KPI */
.cu-kpis {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}
.cu-kpi {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px 14px;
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
.cu-kpi:hover {
  border-color: var(--pm-primary, #0d9488);
  box-shadow: var(--pm-shadow, 0 4px 16px rgba(15, 23, 42, 0.06));
  transform: translateY(-1px);
}
.cu-kpi.on {
  border-color: var(--pm-primary, #0d9488);
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
}
.k-ico {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: #f1f5f9;
  color: #475569;
  flex: none;
}
.cu-kpi.ok .k-ico {
  background: var(--c-ok-bg);
  color: var(--c-ok);
}
.cu-kpi.off .k-ico {
  background: #f1f5f9;
  color: #64748b;
}
.cu-kpi.warn .k-ico {
  background: var(--c-warn-bg);
  color: var(--c-warn);
}
.cu-kpi.bad .k-ico {
  background: var(--c-bad-bg);
  color: var(--c-bad);
}
.cu-kpi.info .k-ico {
  background: var(--c-info-bg);
  color: var(--c-info);
}
.k-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.k-num {
  font-size: 20px;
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
.cu-kpi.info {
  cursor: default;
}
.cu-kpi.info:hover {
  transform: none;
  border-color: var(--pm-line, #e5e7eb);
  box-shadow: none;
}

/* Card + toolbar */
.cu-card {
  background: var(--pm-surface, #fff);
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 16px;
  box-shadow: var(--pm-shadow, none);
  overflow: hidden;
  min-width: 0;
}
.cu-tools {
  display: flex;
  gap: 10px;
  padding: 14px 16px;
  flex-wrap: wrap;
  align-items: center;
}
.cu-search {
  position: relative;
  flex: 1 1 260px;
  min-width: 0;
}
.cu-search .ic {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
}
.cu-search input,
.cu-selects select,
.pg select,
.fld input,
.fld select,
.wa-box select {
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
.cu-search input {
  width: 100%;
  height: 40px;
  padding: 0 12px 0 36px;
}
.cu-search input::placeholder {
  color: #94a3b8;
  font-weight: 500;
}
.cu-search input:focus,
.cu-selects select:focus,
.fld input:focus,
.fld select:focus {
  outline: none;
  border-color: var(--pm-primary, #0d9488);
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
}
.cu-selects {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  flex: 1 1 auto;
}
.cu-selects select {
  height: 40px;
  padding: 0 30px 0 12px;
  max-width: 100%;
}
.cu-seg {
  display: inline-flex;
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 10px;
  overflow: hidden;
}
.cu-seg button {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 0;
  background: #fff;
  color: #94a3b8;
  cursor: pointer;
}
.cu-seg button.on {
  background: var(--pm-primary-soft, #f0fdfa);
  color: var(--pm-primary-dark, #0f766e);
}
.cu-chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
  padding: 0 16px 12px;
}
.cu-chips-lbl {
  font-size: 12px;
  color: var(--pm-muted, #64748b);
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
.chip:hover,
.chip.on {
  border-color: var(--pm-primary, #0d9488);
  background: var(--pm-primary-soft, #f0fdfa);
  color: var(--pm-primary-dark, #0f766e);
}

/* Table */
.cu-tablewrap {
  overflow-x: auto;
  border-top: 1px solid var(--pm-line, #e5e7eb);
}
.cu-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  min-width: 860px;
}
.cu-table th {
  text-align: left;
  padding: 10px 14px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--pm-muted, #64748b);
  background: #f8fafc;
  border-bottom: 1px solid var(--pm-line, #e5e7eb);
  white-space: nowrap;
  position: sticky;
  top: 0;
}
.cu-table td {
  padding: 12px 14px;
  border-bottom: 1px solid var(--pm-line-soft, #f1f5f9);
  vertical-align: middle;
}
.cu-table tbody tr {
  cursor: pointer;
  transition: background 0.12s;
}
.cu-table tbody tr:hover td {
  background: #f8fafc;
}
.cu-table tbody tr:last-child td {
  border-bottom: 0;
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
  gap: 11px;
  min-width: 0;
}
.who-t {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.who-t b {
  font-weight: 700;
  font-size: 13.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.who-t small {
  font-size: 12px;
  color: var(--pm-muted, #64748b);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.who-t small.mut {
  font-size: 11.5px;
}
.av {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 14px;
  flex: none;
}
.av.lg {
  width: 48px;
  height: 48px;
  font-size: 19px;
}
.pill {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  background: #f1f5f9;
  color: #475569;
}
.pill.paket {
  background: var(--pm-primary-soft, #f0fdfa);
  color: var(--pm-primary-dark, #0f766e);
  border: 1px solid #99f6e4;
}
.pill.ok {
  background: var(--c-ok-bg);
  color: var(--c-ok);
}
.pill.off {
  background: #f1f5f9;
  color: #64748b;
}
.exp,
.cr {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 128px;
}
.exp-d {
  font-weight: 700;
  font-size: 12.5px;
}
.exp-l {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--pm-muted, #64748b);
}
.exp-l.soon,
.soon {
  color: var(--c-warn);
}
.exp-l.expired,
.expired {
  color: var(--c-bad);
}
.exp-l.ok {
  color: var(--c-ok);
}
.cr-n {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 800;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.cr-n .ic {
  width: 14px;
  height: 14px;
  color: #d97706;
}
.cr-n em {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--c-bad);
  background: var(--c-bad-bg);
  padding: 1px 7px;
  border-radius: 99px;
}
.cr-n.low,
.low {
  color: var(--c-bad);
}
.cr-q {
  font-size: 11.5px;
  color: var(--pm-muted, #64748b);
}
.bar {
  display: block;
  height: 5px;
  border-radius: 99px;
  background: #e2e8f0;
  overflow: hidden;
  margin-top: 2px;
}
.bar.lg {
  height: 8px;
  margin-top: 8px;
}
.bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #22c55e;
  transition: width 0.35s;
}
.bar i.soon {
  background: #f59e0b;
}
.bar i.expired {
  background: #ef4444;
}
.bar i.unset {
  background: #cbd5e1;
}

/* Switch */
.sw {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 10px 3px 3px;
  border-radius: 99px;
  border: 1px solid var(--pm-line, #e5e7eb);
  background: #f8fafc;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  white-space: nowrap;
}
.sw i {
  width: 24px;
  height: 16px;
  border-radius: 99px;
  background: #cbd5e1;
  position: relative;
  transition: background 0.18s;
}
.sw i::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.18s;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
}
.sw.on {
  color: var(--c-ok);
  background: #f0fdf4;
  border-color: #bbf7d0;
}
.sw.on i {
  background: #22c55e;
}
.sw.on i::after {
  transform: translateX(8px);
}
.sw:disabled {
  opacity: 0.55;
  cursor: wait;
}

/* Cards */
.cu-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 12px;
  padding: 14px 16px;
  border-top: 1px solid var(--pm-line, #e5e7eb);
  background: #f8fafc;
}
.cd {
  background: #fff;
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
.cd-top {
  display: flex;
  align-items: center;
  gap: 10px;
}
.cd-who {
  flex: 1;
  min-width: 0;
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.cd-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 14px;
}
.cd-grid > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.cd-grid small {
  font-size: 11px;
  color: var(--pm-muted, #64748b);
  font-weight: 600;
}
.cd-grid b {
  font-size: 13px;
  font-weight: 700;
}
.cd-grid .pill {
  align-self: flex-start;
}
.cd-act {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.cd-act .cu-btn {
  flex: 1 1 auto;
}

/* Skeleton */
.skel {
  display: block;
  height: 44px;
  border-radius: 10px;
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 37%, #f1f5f9 63%);
  background-size: 400% 100%;
  animation: cu-sh 1.3s ease infinite;
}
@keyframes cu-sh {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}
tr.sk {
  cursor: default !important;
}
.cd.sk {
  padding: 10px;
}

/* Empty + footer */
.cu-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 48px 16px;
  color: var(--pm-muted, #64748b);
  text-align: center;
  border-top: 1px solid var(--pm-line, #e5e7eb);
}
.cu-empty p {
  margin: 0;
  font-size: 14px;
}
.cu-foot {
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

/* Drawer */
.cu-scrim {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(2px);
  z-index: 600;
}
.cu-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(440px, 100%);
  background: #fff;
  z-index: 610;
  display: flex;
  flex-direction: column;
  box-shadow: -12px 0 40px rgba(15, 23, 42, 0.16);
  color: var(--pm-ink, #0f172a);
  font-family: "Nunito", "Segoe UI", sans-serif;
}
.dr-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 18px 14px;
  border-bottom: 1px solid var(--pm-line, #e5e7eb);
}
.dr-id {
  flex: 1;
  min-width: 0;
}
.dr-id h3 {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 800;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dr-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.dr-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 18px 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  overscroll-behavior: contain;
}
.dr-quick {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.dr-sec h4 {
  margin: 0 0 8px;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: var(--pm-muted, #64748b);
}
.dr-sec {
  padding-bottom: 16px;
  border-bottom: 1px solid var(--pm-line-soft, #f1f5f9);
}
.dr-sec.danger-zone {
  border: 0;
  padding: 0;
}
.dr-two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.dr-big {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.dr-sec p.mut {
  margin: 3px 0 0;
}
.kv {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
  font-size: 13px;
}
.kv span {
  width: 76px;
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
.mono {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  letter-spacing: 0.3px;
}
.wa-box {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  flex-wrap: wrap;
}
.wa-box select {
  height: 32px;
  padding: 0 8px;
  font-size: 12px;
  flex: 1 1 150px;
  min-width: 0;
}
.tabs {
  display: flex;
  gap: 4px;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 10px;
  margin-bottom: 10px;
}
.tabs button {
  flex: 1;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: var(--pm-muted, #64748b);
  cursor: pointer;
}
.tabs button.on {
  background: #fff;
  color: var(--pm-ink, #0f172a);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.1);
}
.mini {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mini li {
  font-size: 12.5px;
}
.mini a {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 9px 11px;
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 10px;
  color: inherit;
  text-decoration: none;
}
.mini a:hover {
  border-color: var(--pm-primary, #0d9488);
  background: var(--pm-primary-soft, #f0fdfa);
}
.mini b {
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mini small {
  color: var(--pm-muted, #64748b);
  font-size: 11.5px;
}
.cu-drawer-enter-active,
.cu-drawer-leave-active {
  transition: transform 0.26s cubic-bezier(0.4, 0, 0.2, 1);
}
.cu-drawer-enter-from,
.cu-drawer-leave-to {
  transform: translateX(100%);
}
.cu-fade-enter-active,
.cu-fade-leave-active {
  transition: opacity 0.18s;
}
.cu-fade-enter-from,
.cu-fade-leave-to {
  opacity: 0;
}

/* Modal */
.cu-modal-bg {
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
.cu-modal {
  background: #fff;
  border-radius: 18px;
  width: 100%;
  max-width: 440px;
  max-height: calc(100dvh - 32px);
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
  color: var(--pm-ink, #0f172a);
  animation: cu-pop 0.2s ease;
  overflow: hidden;
}
.cu-modal.wide {
  max-width: 640px;
}
.cu-modal.sm {
  max-width: 380px;
}
.cu-modal > form,
form.cu-modal {
  min-height: 0;
}
.cu-modal > form {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
}
@keyframes cu-pop {
  from {
    transform: translateY(10px) scale(0.98);
    opacity: 0;
  }
}
.m-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 18px;
  border-bottom: 1px solid var(--pm-line, #e5e7eb);
  flex: none;
}
.m-head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
}
.m-body {
  padding: 18px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  flex: 1;
}
.m-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
  padding: 14px 18px;
  border-top: 1px solid var(--pm-line, #e5e7eb);
  background: #f8fafc;
  flex: none;
}
.m-foot.center {
  justify-content: center;
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.fld {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}
.fld > span {
  font-size: 12px;
  font-weight: 700;
  color: var(--pm-ink-soft, #334155);
}
.fld input,
.fld select {
  width: 100%;
  height: 40px;
  padding: 0 12px;
}
.fld input.bad {
  border-color: #ef4444;
  background: #fef2f2;
}
.fld em {
  font-style: normal;
  font-size: 11.5px;
  font-weight: 600;
  color: #dc2626;
}
.fld small {
  font-size: 11.5px;
}
.pw {
  display: flex;
  align-items: center;
  gap: 2px;
  position: relative;
}
.pw input {
  padding-right: 68px;
}
.pw .ib {
  position: absolute;
  right: 2px;
}
.pw .ib + .ib {
  right: 30px;
}
.pw .ib:first-of-type {
  right: 30px;
}
.pw .ib:last-of-type {
  right: 2px;
}
.hint {
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--pm-primary-soft, #f0fdfa);
  border: 1px solid #99f6e4;
  font-size: 12.5px;
  color: #115e59;
}
.hint.bad {
  background: #fef2f2;
  border-color: #fecaca;
  color: #991b1b;
}
.alert {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
  font-size: 12.5px;
  font-weight: 600;
}
.tgt {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  background: #f8fafc;
  border: 1px solid var(--pm-line, #e5e7eb);
  border-radius: 10px;
}
.quick {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.okbox {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
  border-radius: 12px;
}
.okbox p {
  margin: 0;
  font-size: 14px;
}
.cred {
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  padding: 6px 14px;
  background: #f8fafc;
}
.c-body {
  align-items: center;
  text-align: center;
  padding: 26px 22px 8px;
  gap: 8px;
}
.c-body h3 {
  margin: 6px 0 0;
  font-size: 16px;
  font-weight: 800;
}
.c-body p {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
}
.c-ico {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--c-warn-bg);
  color: var(--c-warn);
}
.c-ico.danger {
  background: var(--c-bad-bg);
  color: var(--c-bad);
}
.c-ico .ic {
  width: 22px;
  height: 22px;
}

/* Responsif */
@media (max-width: 1180px) {
  .cu-kpis {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .hide-md {
    display: none;
  }
}
@media (max-width: 640px) {
  .cu {
    gap: 12px;
  }
  .hide-sm {
    display: none;
  }
  .cu-head h2 {
    font-size: 18px;
  }
  .cu-head-act {
    width: 100%;
  }
  .cu-head-act .cu-btn.primary {
    flex: 1;
  }
  .cu-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .cu-kpi {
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
  .cu-tools {
    padding: 12px;
  }
  .cu-selects {
    display: grid;
    grid-template-columns: 1fr 1fr;
    width: 100%;
  }
  .cu-selects select {
    width: 100%;
    font-size: 16px;
  }
  .cu-search input {
    font-size: 16px;
  }
  .cu-chips,
  .cu-foot {
    padding-left: 12px;
    padding-right: 12px;
  }
  .cu-cards {
    grid-template-columns: 1fr;
    padding: 12px;
  }
  .cu-foot {
    justify-content: center;
  }
  .pg {
    justify-content: center;
  }
  .grid,
  .dr-two {
    grid-template-columns: 1fr;
  }
  .fld input,
  .fld select {
    font-size: 16px;
  }
  .cu-modal-bg {
    align-items: flex-end;
    padding: 0;
  }
  .cu-modal,
  .cu-modal.wide,
  .cu-modal.sm {
    max-width: none;
    border-radius: 18px 18px 0 0;
    max-height: 92dvh;
    animation: cu-sheet 0.24s ease;
  }
  .cu-modal.sm {
    border-radius: 18px;
    margin: 16px;
  }
  .m-foot .cu-btn {
    flex: 1 1 auto;
    min-height: 42px;
  }
}
@keyframes cu-sheet {
  from {
    transform: translateY(40px);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cu *,
  .cu-drawer,
  .cu-modal {
    animation: none !important;
    transition: none !important;
  }
}
</style>
