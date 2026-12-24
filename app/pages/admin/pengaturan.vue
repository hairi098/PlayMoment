<template>
  <div class="pg">
    <!-- ═════════ Ringkasan akun ═════════ -->
    <section class="adm-card pg-hero">
      <div
        class="pg-hero-av"
        :style="{ background: settings.profil.avatar }"
        aria-hidden="true"
      >
        {{ initial }}
      </div>
      <div class="pg-hero-txt">
        <h2 class="pg-hero-name">{{ user?.name || "Admin" }}</h2>
        <p class="pg-hero-mail">{{ user?.email }}</p>
        <div class="pg-chips">
          <span class="pg-chip ok"
            ><UIcon name="i-lucide-shield-check" /> Super Admin</span
          >
          <span class="pg-chip"
            ><UIcon name="i-lucide-timer" /> {{ idleLabel }}</span
          >
          <span class="pg-chip"
            ><UIcon name="i-lucide-save" /> {{ savedAt }}</span
          >
        </div>
      </div>
    </section>

    <div class="pg-layout">
      <!-- ═════════ Tab ═════════ -->
      <nav class="pg-tabs" role="tablist" aria-label="Pengaturan admin">
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          role="tab"
          class="pg-tab"
          :class="{ on: tab === t.key }"
          :aria-selected="tab === t.key"
          @click="tab = t.key"
        >
          <UIcon :name="t.icon" /><span>{{ t.label }}</span
          ><i v-if="t.dirty" class="pg-dot" title="Belum disimpan" />
        </button>
      </nav>

      <section class="adm-card pg-panel" role="tabpanel">
        <!-- ═════════ AKUN ═════════ -->
        <template v-if="tab === 'akun'">
          <div class="adm-card-head">
            <h2 class="adm-card-title">Akun Admin</h2>
            <span v-if="akunDirty" class="pg-unsaved">Belum disimpan</span>
          </div>
          <div class="adm-card-body pg-stack">
            <div class="adm-form-grid">
              <div class="adm-field">
                <label class="adm-label" for="pg-nama">Nama lengkap</label>
                <input
                  id="pg-nama"
                  v-model="akun.nama"
                  class="adm-input"
                  autocomplete="name"
                  :class="{ bad: show('nama') && akunErr.nama }"
                  @blur="touched.nama = true"
                />
                <p v-if="show('nama') && akunErr.nama" class="pg-err">
                  {{ akunErr.nama }}
                </p>
              </div>
              <div class="adm-field">
                <label class="adm-label" for="pg-hp">No. HP</label>
                <input
                  id="pg-hp"
                  v-model="akun.hp"
                  class="adm-input"
                  inputmode="tel"
                  autocomplete="tel"
                  placeholder="08xxxxxxxxxx"
                  :class="{ bad: show('hp') && akunErr.hp }"
                  @blur="touched.hp = true"
                />
                <p v-if="show('hp') && akunErr.hp" class="pg-err">
                  {{ akunErr.hp }}
                </p>
              </div>
              <div class="adm-field pg-span">
                <label class="adm-label" for="pg-email">Email login</label>
                <input
                  id="pg-email"
                  v-model="akun.email"
                  class="adm-input"
                  type="email"
                  autocomplete="email"
                  :class="{ bad: show('email') && akunErr.email }"
                  @blur="touched.email = true"
                />
                <p v-if="show('email') && akunErr.email" class="pg-err">
                  {{ akunErr.email }}
                </p>
                <p v-else class="pg-hint">
                  Email ini dipakai untuk masuk ke panel admin.
                </p>
              </div>
              <div v-if="emailChanged" class="adm-field pg-span pg-confirm">
                <label class="adm-label" for="pg-konf"
                  >Password saat ini <b class="pg-req">*</b></label
                >
                <div class="pg-pw">
                  <input
                    id="pg-konf"
                    v-model="akun.konfirmasi"
                    class="adm-input"
                    :type="show_.konfirmasi ? 'text' : 'password'"
                    autocomplete="current-password"
                    :class="{ bad: show('konfirmasi') && akunErr.konfirmasi }"
                    @blur="touched.konfirmasi = true"
                  />
                  <button
                    type="button"
                    class="pg-eye"
                    :aria-label="show_.konfirmasi ? 'Sembunyikan' : 'Tampilkan'"
                    @click="show_.konfirmasi = !show_.konfirmasi"
                  >
                    <UIcon
                      :name="
                        show_.konfirmasi ? 'i-lucide-eye-off' : 'i-lucide-eye'
                      "
                    />
                  </button>
                </div>
                <p
                  v-if="show('konfirmasi') && akunErr.konfirmasi"
                  class="pg-err"
                >
                  {{ akunErr.konfirmasi }}
                </p>
                <p v-else class="pg-hint">
                  Demi keamanan, mengganti email butuh konfirmasi password.
                </p>
              </div>
            </div>

            <div class="adm-field">
              <span class="adm-label"
                >Warna avatar
                <span class="pg-hint"
                  >· tampil di sidebar &amp; topbar</span
                ></span
              >
              <div
                class="pg-swatches"
                role="radiogroup"
                aria-label="Warna avatar"
              >
                <button
                  v-for="c in AVATAR_COLORS"
                  :key="c"
                  type="button"
                  role="radio"
                  :aria-checked="settings.profil.avatar === c"
                  class="pg-swatch"
                  :class="{ on: settings.profil.avatar === c }"
                  :style="{ background: c }"
                  :aria-label="`Warna ${c}`"
                  @click="setOpt('profil', 'avatar', c)"
                >
                  <UIcon
                    v-if="settings.profil.avatar === c"
                    name="i-lucide-check"
                  />
                </button>
              </div>
            </div>

            <div class="pg-actions">
              <button
                class="adm-btn adm-btn-outline"
                :disabled="!akunDirty || busy.akun"
                @click="syncAkun"
              >
                Batalkan
              </button>
              <button
                class="adm-btn adm-btn-primary"
                :disabled="!akunDirty || busy.akun"
                @click="saveAkun"
              >
                <span v-if="busy.akun" class="pg-spin" />
                {{ busy.akun ? "Menyimpan…" : "Simpan perubahan" }}
              </button>
            </div>
          </div>
        </template>

        <!-- ═════════ KEAMANAN ═════════ -->
        <template v-else-if="tab === 'keamanan'">
          <div class="adm-card-head">
            <h2 class="adm-card-title">Keamanan</h2>
          </div>
          <div class="adm-card-body pg-stack">
            <div class="pg-block">
              <h3 class="pg-h3">
                <UIcon name="i-lucide-key-round" /> Ganti password
              </h3>
              <div class="adm-form-grid">
                <div class="adm-field pg-span">
                  <label class="adm-label" for="pw-lama"
                    >Password saat ini</label
                  >
                  <div class="pg-pw">
                    <input
                      id="pw-lama"
                      v-model="pw.lama"
                      class="adm-input"
                      :type="show_.lama ? 'text' : 'password'"
                      autocomplete="current-password"
                    />
                    <button
                      type="button"
                      class="pg-eye"
                      :aria-label="show_.lama ? 'Sembunyikan' : 'Tampilkan'"
                      @click="show_.lama = !show_.lama"
                    >
                      <UIcon
                        :name="show_.lama ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                      />
                    </button>
                  </div>
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="pw-baru">Password baru</label>
                  <div class="pg-pw">
                    <input
                      id="pw-baru"
                      v-model="pw.baru"
                      class="adm-input"
                      :type="show_.baru ? 'text' : 'password'"
                      autocomplete="new-password"
                    />
                    <button
                      type="button"
                      class="pg-eye"
                      :aria-label="show_.baru ? 'Sembunyikan' : 'Tampilkan'"
                      @click="show_.baru = !show_.baru"
                    >
                      <UIcon
                        :name="show_.baru ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                      />
                    </button>
                  </div>
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="pw-ulang"
                    >Ulangi password baru</label
                  >
                  <div class="pg-pw">
                    <input
                      id="pw-ulang"
                      v-model="pw.ulang"
                      class="adm-input"
                      :type="show_.ulang ? 'text' : 'password'"
                      autocomplete="new-password"
                      :class="{ bad: pw.ulang && pw.ulang !== pw.baru }"
                    />
                    <button
                      type="button"
                      class="pg-eye"
                      :aria-label="show_.ulang ? 'Sembunyikan' : 'Tampilkan'"
                      @click="show_.ulang = !show_.ulang"
                    >
                      <UIcon
                        :name="
                          show_.ulang ? 'i-lucide-eye-off' : 'i-lucide-eye'
                        "
                      />
                    </button>
                  </div>
                  <p v-if="pw.ulang && pw.ulang !== pw.baru" class="pg-err">
                    Password tidak sama.
                  </p>
                </div>
              </div>

              <div v-if="pw.baru" class="pg-meter" :data-s="strength.score">
                <div class="pg-meter-bar">
                  <i
                    v-for="n in 4"
                    :key="n"
                    :class="{ on: n <= strength.score }"
                  />
                </div>
                <span class="pg-meter-l">{{ strength.label }}</span>
              </div>
              <ul class="pg-checks">
                <li v-for="c in pwChecks" :key="c.t" :class="{ ok: c.ok }">
                  <UIcon
                    :name="c.ok ? 'i-lucide-circle-check' : 'i-lucide-circle'"
                  />
                  {{ c.t }}
                </li>
              </ul>
              <p v-if="pwCommon" class="pg-err">
                Password ini terlalu mudah ditebak. Pilih yang lain.
              </p>

              <div class="pg-actions pg-actions-split">
                <button
                  type="button"
                  class="adm-btn adm-btn-outline"
                  @click="generatePw"
                >
                  <UIcon name="i-lucide-wand-sparkles" /> Buat password kuat
                </button>
                <button
                  class="adm-btn adm-btn-primary"
                  :disabled="!pwValid || busy.pw"
                  @click="savePw"
                >
                  <span v-if="busy.pw" class="pg-spin" />
                  {{ busy.pw ? "Menyimpan…" : "Ganti password" }}
                </button>
              </div>
            </div>

            <div class="pg-block">
              <h3 class="pg-h3">
                <UIcon name="i-lucide-timer" /> Sesi &amp; logout otomatis
              </h3>
              <div class="pg-row">
                <div>
                  <p class="pg-row-t">Logout otomatis saat tidak aktif</p>
                  <p class="pg-row-d">
                    Panel admin keluar sendiri bila tidak disentuh. Ada
                    peringatan 1 menit sebelumnya.
                  </p>
                </div>
                <select
                  class="adm-select pg-select"
                  :value="settings.sistem.idleMenit"
                  aria-label="Logout otomatis"
                  @change="
                    setOpt('sistem', 'idleMenit', Number($event.target.value))
                  "
                >
                  <option v-for="o in IDLE_OPTIONS" :key="o.v" :value="o.v">
                    {{ o.l }}
                  </option>
                </select>
              </div>
              <div class="pg-row">
                <div>
                  <p class="pg-row-t">Perangkat ini</p>
                  <p class="pg-row-d">Masuk sebagai {{ user?.email }}</p>
                </div>
                <button
                  class="adm-btn adm-btn-outline adm-btn-sm"
                  @click="logoutAndRedirect('/login')"
                >
                  <UIcon name="i-lucide-log-out" /> Logout
                </button>
              </div>
            </div>
          </div>
        </template>

        <!-- ═════════ BISNIS ═════════ -->
        <template v-else-if="tab === 'bisnis'">
          <div class="adm-card-head">
            <h2 class="adm-card-title">Informasi Bisnis</h2>
            <span v-if="bisnisDirty" class="pg-unsaved">Belum disimpan</span>
          </div>
          <div class="adm-card-body pg-bis">
            <div class="pg-stack">
              <div class="adm-form-grid">
                <div class="adm-field">
                  <label class="adm-label" for="b-nama">Nama brand</label
                  ><input
                    id="b-nama"
                    v-model="bisnis.nama"
                    class="adm-input"
                    placeholder="NamaBrand"
                  />
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="b-tag">Tagline</label
                  ><input
                    id="b-tag"
                    v-model="bisnis.tagline"
                    class="adm-input"
                  />
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="b-mail">Email bisnis</label
                  ><input
                    id="b-mail"
                    v-model="bisnis.email"
                    class="adm-input"
                    type="email"
                    :class="{ bad: bisnisErr.email }"
                  />
                  <p v-if="bisnisErr.email" class="pg-err">
                    {{ bisnisErr.email }}
                  </p>
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="b-wa">No. WhatsApp</label
                  ><input
                    id="b-wa"
                    v-model="bisnis.wa"
                    class="adm-input"
                    inputmode="tel"
                    placeholder="08xx atau 62xx"
                    :class="{ bad: bisnisErr.wa }"
                  />
                  <p v-if="bisnisErr.wa" class="pg-err">{{ bisnisErr.wa }}</p>
                  <p v-else-if="waNorm" class="pg-hint">
                    Disimpan sebagai {{ waNorm }}
                  </p>
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="b-web">Website</label
                  ><input
                    id="b-web"
                    v-model="bisnis.website"
                    class="adm-input"
                    placeholder="https://"
                  />
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="b-ig">Instagram</label
                  ><input
                    id="b-ig"
                    v-model="bisnis.instagram"
                    class="adm-input"
                    placeholder="@namabrand"
                  />
                </div>
                <div class="adm-field pg-span">
                  <label class="adm-label" for="b-jam">Jam operasional</label
                  ><input
                    id="b-jam"
                    v-model="bisnis.jam"
                    class="adm-input"
                    placeholder="Senin–Sabtu, 09.00–17.00 WIB"
                  />
                </div>
                <div class="adm-field pg-span">
                  <label class="adm-label" for="b-alamat">Alamat</label
                  ><textarea
                    id="b-alamat"
                    v-model="bisnis.alamat"
                    class="adm-textarea"
                    rows="2"
                  />
                </div>
              </div>
              <p class="pg-hint">
                Harga paket diatur di <b>config/paket.js</b>.
              </p>
              <div class="pg-actions">
                <button
                  class="adm-btn adm-btn-outline"
                  :disabled="!bisnisDirty || busy.bisnis"
                  @click="syncBisnis"
                >
                  Batalkan
                </button>
                <button
                  class="adm-btn adm-btn-primary"
                  :disabled="!bisnisDirty"
                  @click="saveBisnis"
                >
                  Simpan perubahan
                </button>
              </div>
            </div>

            <aside class="pg-prev" aria-label="Pratinjau">
              <p class="pg-prev-l">Pratinjau</p>
              <div class="pg-prev-card">
                <div class="pg-prev-logo">{{ (bisnis.nama || "B")[0] }}</div>
                <p class="pg-prev-n">{{ bisnis.nama || "Nama brand" }}</p>
                <p class="pg-prev-t">{{ bisnis.tagline }}</p>
                <ul class="pg-prev-ul">
                  <li v-if="bisnis.email">
                    <UIcon name="i-lucide-mail" /> {{ bisnis.email }}
                  </li>
                  <li v-if="waNorm">
                    <UIcon name="i-lucide-message-circle" />
                    <a
                      :href="`https://wa.me/${waNorm}`"
                      target="_blank"
                      rel="noopener"
                      >+{{ waNorm }}</a
                    >
                  </li>
                  <li v-if="bisnis.instagram">
                    <UIcon name="i-lucide-instagram" /> {{ bisnis.instagram }}
                  </li>
                  <li v-if="bisnis.website">
                    <UIcon name="i-lucide-globe" /> {{ bisnis.website }}
                  </li>
                  <li v-if="bisnis.jam">
                    <UIcon name="i-lucide-clock" /> {{ bisnis.jam }}
                  </li>
                  <li v-if="bisnis.alamat">
                    <UIcon name="i-lucide-map-pin" /> {{ bisnis.alamat }}
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </template>

        <!-- ═════════ NOTIFIKASI ═════════ -->
        <template v-else-if="tab === 'notif'">
          <div class="adm-card-head">
            <h2 class="adm-card-title">Notifikasi</h2>
            <span class="pg-auto"
              ><UIcon name="i-lucide-zap" /> Tersimpan otomatis</span
            >
          </div>
          <div class="adm-card-body pg-stack">
            <div class="pg-block">
              <h3 class="pg-h3">
                <UIcon name="i-lucide-bell-ring" /> Kejadian yang diberitahukan
              </h3>
              <div v-for="n in notifRows" :key="n.key" class="pg-row">
                <div>
                  <p class="pg-row-t">
                    {{ n.label }}
                    <span v-if="n.soon" class="pg-soon">Segera</span>
                  </p>
                  <p class="pg-row-d">{{ n.desc }}</p>
                </div>
                <button
                  type="button"
                  class="pg-sw"
                  :class="{ on: settings.notif[n.key] }"
                  role="switch"
                  :aria-checked="settings.notif[n.key]"
                  :aria-label="n.label"
                  :disabled="n.soon"
                  @click="setOpt('notif', n.key, !settings.notif[n.key])"
                >
                  <span />
                </button>
              </div>
            </div>
            <div class="pg-block">
              <h3 class="pg-h3">
                <UIcon name="i-lucide-radio" /> Cara pemberitahuan
              </h3>
              <div class="pg-row">
                <div>
                  <p class="pg-row-t">Cek data baru setiap</p>
                  <p class="pg-row-d">
                    Seberapa sering panel memeriksa pesanan &amp; customer baru.
                  </p>
                </div>
                <select
                  class="adm-select pg-select"
                  :value="settings.sistem.pollDetik"
                  aria-label="Interval cek"
                  @change="
                    setOpt('sistem', 'pollDetik', Number($event.target.value))
                  "
                >
                  <option v-for="o in POLL_OPTIONS" :key="o.v" :value="o.v">
                    {{ o.l }}
                  </option>
                </select>
              </div>
              <div class="pg-row">
                <div>
                  <p class="pg-row-t">Bunyi notifikasi</p>
                  <p class="pg-row-d">
                    Bunyi singkat saat ada pemberitahuan baru.
                  </p>
                </div>
                <button
                  type="button"
                  class="pg-sw"
                  :class="{ on: settings.notif.suara }"
                  role="switch"
                  :aria-checked="settings.notif.suara"
                  aria-label="Bunyi notifikasi"
                  @click="setOpt('notif', 'suara', !settings.notif.suara)"
                >
                  <span />
                </button>
              </div>
              <div class="pg-row">
                <div>
                  <p class="pg-row-t">Notifikasi browser</p>
                  <p class="pg-row-d">
                    {{
                      desktopSupported()
                        ? "Muncul walau tab admin sedang di latar belakang."
                        : "Browser ini tidak mendukung notifikasi."
                    }}
                  </p>
                </div>
                <button
                  type="button"
                  class="pg-sw"
                  :class="{ on: settings.notif.desktop }"
                  role="switch"
                  :aria-checked="settings.notif.desktop"
                  aria-label="Notifikasi browser"
                  :disabled="!desktopSupported()"
                  @click="toggleDesktop"
                >
                  <span />
                </button>
              </div>
              <div class="pg-actions pg-actions-start">
                <button
                  class="adm-btn adm-btn-outline adm-btn-sm"
                  @click="testNotif"
                >
                  <UIcon name="i-lucide-send" /> Kirim notifikasi tes
                </button>
              </div>
            </div>
          </div>
        </template>

        <!-- ═════════ TAMPILAN ═════════ -->
        <template v-else-if="tab === 'tampilan'">
          <div class="adm-card-head">
            <h2 class="adm-card-title">Tampilan</h2>
            <span class="pg-auto"
              ><UIcon name="i-lucide-zap" /> Tersimpan otomatis</span
            >
          </div>
          <div class="adm-card-body pg-stack">
            <div class="pg-block">
              <div v-for="r in viewRows" :key="r.key" class="pg-row">
                <div>
                  <p class="pg-row-t">{{ r.label }}</p>
                  <p class="pg-row-d">{{ r.desc }}</p>
                </div>
                <button
                  type="button"
                  class="pg-sw"
                  :class="{ on: settings.sistem[r.key] }"
                  role="switch"
                  :aria-checked="settings.sistem[r.key]"
                  :aria-label="r.label"
                  @click="setOpt('sistem', r.key, !settings.sistem[r.key])"
                >
                  <span />
                </button>
              </div>
            </div>
            <p class="pg-hint">
              Perubahan langsung berlaku di seluruh halaman admin, termasuk tab
              admin lain yang sedang terbuka.
            </p>
          </div>
        </template>

        <!-- ═════════ DATA & AKTIVITAS ═════════ -->
        <template v-else>
          <div class="adm-card-head">
            <h2 class="adm-card-title">Data &amp; Aktivitas</h2>
          </div>
          <div class="adm-card-body pg-stack">
            <div class="pg-block">
              <h3 class="pg-h3">
                <UIcon name="i-lucide-hard-drive-download" /> Cadangan
                pengaturan
              </h3>
              <p class="pg-row-d">
                Pengaturan disimpan di browser ini ({{ sizeText }}). Ekspor
                untuk memindahkannya ke perangkat lain. Password tidak pernah
                ikut diekspor.
              </p>
              <div class="pg-actions pg-actions-start">
                <button class="adm-btn adm-btn-outline" @click="doExport">
                  <UIcon name="i-lucide-download" /> Ekspor
                </button>
                <button
                  class="adm-btn adm-btn-outline"
                  @click="fileEl?.click()"
                >
                  <UIcon name="i-lucide-upload" /> Impor
                </button>
                <button
                  class="adm-btn adm-btn-danger"
                  @click="resetOpen = true"
                >
                  <UIcon name="i-lucide-rotate-ccw" /> Reset ke default
                </button>
                <input
                  ref="fileEl"
                  type="file"
                  accept="application/json,.json"
                  hidden
                  @change="doImport"
                />
              </div>
            </div>

            <div class="pg-block">
              <div class="pg-h3-row">
                <h3 class="pg-h3">
                  <UIcon name="i-lucide-history" /> Riwayat perubahan
                </h3>
                <button v-if="log.length" class="pg-link" @click="clearLog">
                  Hapus riwayat
                </button>
              </div>
              <ul v-if="log.length" class="pg-log">
                <li v-for="(l, i) in log" :key="l.t + i">
                  <span class="pg-log-ico" :class="l.a"
                    ><UIcon :name="logIcon(l.a)"
                  /></span>
                  <div>
                    <p class="pg-log-m">{{ l.m }}</p>
                    <p class="pg-log-t">{{ fmtTime(l.t) }}</p>
                  </div>
                </li>
              </ul>
              <p v-else class="pg-empty">Belum ada perubahan tercatat.</p>
            </div>
          </div>
        </template>
      </section>
    </div>

    <!-- Konfirmasi reset (mengambang) -->
    <Teleport to="body">
      <Transition name="pg-modal">
        <div v-if="resetOpen" class="pg-ov" @click.self="resetOpen = false">
          <div class="pg-dlg" role="alertdialog" aria-modal="true">
            <span class="pg-dlg-ico"><UIcon name="i-lucide-rotate-ccw" /></span>
            <h3 class="pg-dlg-t">Reset semua pengaturan?</h3>
            <p class="pg-dlg-d">
              Info bisnis, notifikasi, dan tampilan kembali ke bawaan. Nama,
              email, dan password akun tidak berubah.
            </p>
            <div class="pg-dlg-f">
              <button
                class="adm-btn adm-btn-outline"
                @click="resetOpen = false"
              >
                Batal
              </button>
              <button class="adm-btn adm-btn-danger" @click="doReset">
                Ya, reset
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import {
  ref,
  reactive,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { useNotify } from "~/composables/useNotify";
import { useCustomerIdentity } from "~/composables/useCustomerIdentity";
import { useAdminSettings } from "~/composables/useAdminSettings";
import { useAdminAccount } from "~/composables/useAdminAccount";
import { normalizeEmail } from "~/utils/auth-credentials";

definePageMeta({
  layout: "admin",
  title: "Pengaturan",
  subtitle: "Akun, keamanan, bisnis, dan notifikasi",
});

const route = useRoute();
const router = useRouter();
const notify = useNotify();
const { logoutAndRedirect } = useCustomerIdentity();
const {
  settings,
  log,
  ensureLoaded,
  update,
  resetAll,
  exportJson,
  importJson,
  addLog,
  clearLog,
  storageBytes,
  requestDesktop,
  desktopSupported,
  adminNotify,
  AVATAR_COLORS,
  POLL_OPTIONS,
  IDLE_OPTIONS,
} = useAdminSettings();
const { user, updateProfile, changePassword } = useAdminAccount();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const busy = reactive({ akun: false, pw: false, bisnis: false });
const initial = computed(() =>
  (user.value?.name || "A").trim().charAt(0).toUpperCase(),
);
const idleLabel = computed(() => {
  const m = settings.value.sistem.idleMenit;
  return m
    ? `Auto-logout ${IDLE_OPTIONS.find((o) => o.v === m)?.l || m + " mnt"}`
    : "Auto-logout nonaktif";
});
const fmtTime = (iso) => {
  const d = new Date(iso);
  return isNaN(d)
    ? ""
    : d.toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};
const savedAt = computed(() =>
  settings.value.updatedAt
    ? `Disimpan ${fmtTime(settings.value.updatedAt)}`
    : "Pakai pengaturan bawaan",
);

// ── Tab (tersimpan di URL: /admin/pengaturan?tab=keamanan) ──
const tab = ref("akun");
const TAB_KEYS = ["akun", "keamanan", "bisnis", "notif", "tampilan", "data"];
if (TAB_KEYS.includes(route.query.tab)) tab.value = route.query.tab;
watch(tab, (t) => router.replace({ query: { ...route.query, tab: t } }));

// ── Akun ──
const akun = reactive({ nama: "", email: "", hp: "", konfirmasi: "" });
const touched = reactive({
  nama: false,
  email: false,
  hp: false,
  konfirmasi: false,
});
const show_ = reactive({
  konfirmasi: false,
  lama: false,
  baru: false,
  ulang: false,
});
const normHp = (s) => String(s || "").replace(/[^\d+]/g, "");
const emailChanged = computed(
  () => normalizeEmail(akun.email) !== normalizeEmail(user.value?.email),
);
const akunDirty = computed(
  () =>
    akun.nama.trim() !== (user.value?.name || "") ||
    emailChanged.value ||
    normHp(akun.hp) !== (settings.value.profil.hp || ""),
);
const akunErr = computed(() => ({
  nama: akun.nama.trim().length < 2 ? "Nama minimal 2 karakter." : "",
  email: EMAIL_RE.test(akun.email.trim()) ? "" : "Format email tidak valid.",
  hp:
    akun.hp && !/^\+?\d{8,15}$/.test(normHp(akun.hp))
      ? "No. HP harus 8–15 digit."
      : "",
  konfirmasi:
    emailChanged.value && !akun.konfirmasi
      ? "Isi password saat ini untuk mengganti email."
      : "",
}));
const show = (k) => touched[k];
function syncAkun() {
  akun.nama = user.value?.name || "";
  akun.email = user.value?.email || "";
  akun.hp = settings.value.profil.hp || "";
  akun.konfirmasi = "";
  Object.keys(touched).forEach((k) => {
    touched[k] = false;
  });
}
watch(
  [
    () => user.value?.name,
    () => user.value?.email,
    () => settings.value.profil.hp,
  ],
  () => {
    if (!akunDirty.value) syncAkun();
  },
);

async function saveAkun() {
  Object.keys(touched).forEach((k) => {
    touched[k] = true;
  });
  const firstErr = Object.values(akunErr.value).find(Boolean);
  if (firstErr) {
    notify.error("Periksa kembali isian", { description: firstErr });
    return;
  }
  if (!akunDirty.value) return;
  const changed = [];
  if (akun.nama.trim() !== (user.value?.name || "")) changed.push("nama");
  if (emailChanged.value) changed.push("email");
  if (normHp(akun.hp) !== (settings.value.profil.hp || ""))
    changed.push("No. HP");
  busy.akun = true;
  const r = await updateProfile({
    nama: akun.nama.trim(),
    email: akun.email.trim(),
    hp: normHp(akun.hp),
    passwordSaatIni: akun.konfirmasi,
  });
  busy.akun = false;
  if (!r.ok) {
    notify.error("Akun gagal disimpan", { description: r.message });
    return;
  }
  addLog("akun", `Akun diperbarui: ${changed.join(", ")}`);
  if (r.server) notify.success("Akun berhasil diperbarui");
  else
    notify.warning("Tersimpan di perangkat ini", {
      description:
        "Server belum mendukung ubah akun, jadi perubahan belum berlaku di perangkat lain.",
    });
  syncAkun();
}

// ── Password ──
const pw = reactive({ lama: "", baru: "", ulang: "" });
const COMMON = [
  "12345678",
  "123456789",
  "admin123",
  "admin1234",
  "password",
  "password123",
  "qwerty123",
  "11111111",
  "Playmoment",
  "Playmoment123",
];
const pwCommon = computed(
  () => !!pw.baru && COMMON.includes(pw.baru.toLowerCase()),
);
const pwChecks = computed(() => [
  { ok: pw.baru.length >= 8, t: "Minimal 8 karakter" },
  {
    ok: /[a-z]/.test(pw.baru) && /[A-Z]/.test(pw.baru),
    t: "Huruf besar & kecil",
  },
  { ok: /\d/.test(pw.baru), t: "Mengandung angka" },
  { ok: /[^A-Za-z0-9]/.test(pw.baru), t: "Simbol (disarankan)" },
  { ok: !!pw.baru && pw.baru !== pw.lama, t: "Berbeda dari password lama" },
]);
const strength = computed(() => {
  const p = pw.baru;
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  if (pwCommon.value) s = 0;
  return {
    score: Math.min(4, s),
    label: ["Lemah", "Lemah", "Cukup", "Bagus", "Kuat"][Math.min(4, s)],
  };
});
const pwValid = computed(
  () =>
    !!pw.lama &&
    pw.baru.length >= 8 &&
    pw.baru === pw.ulang &&
    pw.baru !== pw.lama &&
    !pwCommon.value,
);
function genPass(len = 14) {
  const sets = [
    "abcdefghjkmnpqrstuvwxyz",
    "ABCDEFGHJKMNPQRSTUVWXYZ",
    "23456789",
    "!@#$%^&*?",
  ];
  const all = sets.join("");
  const rnd = (n) => {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] % n;
  };
  const out = sets.map((s) => s[rnd(s.length)]);
  while (out.length < len) out.push(all[rnd(all.length)]);
  for (let i = out.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join("");
}
async function generatePw() {
  pw.baru = pw.ulang = genPass();
  show_.baru = show_.ulang = true;
  try {
    await navigator.clipboard.writeText(pw.baru);
    notify.info("Password dibuat & disalin", {
      description:
        "Simpan di pengelola password sebelum menekan Ganti password.",
    });
  } catch {
    notify.info("Password kuat dibuat");
  }
}
async function savePw() {
  if (!pwValid.value) return;
  busy.pw = true;
  const r = await changePassword({ lama: pw.lama, baru: pw.baru });
  busy.pw = false;
  if (!r.ok) {
    notify.error("Password gagal diganti", { description: r.message });
    return;
  }
  pw.lama = pw.baru = pw.ulang = "";
  show_.lama = show_.baru = show_.ulang = false;
  addLog("keamanan", "Password admin diganti");
  notify.success("Password berhasil diganti");
}

// ── Bisnis ──
const bisnis = reactive({ ...settings.value.bisnis });
const normWa = (s) => {
  let d = String(s || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return d;
};
const waNorm = computed(() => normWa(bisnis.wa));
const bisnisDirty = computed(() =>
  Object.keys(bisnis).some((k) => bisnis[k] !== settings.value.bisnis[k]),
);
const bisnisErr = computed(() => ({
  email:
    bisnis.email && !EMAIL_RE.test(bisnis.email.trim())
      ? "Format email tidak valid."
      : "",
  wa:
    bisnis.wa && !/^\d{9,15}$/.test(waNorm.value)
      ? "No. WhatsApp harus 9–15 digit."
      : "",
}));
const syncBisnis = () => Object.assign(bisnis, settings.value.bisnis);
watch(
  () => settings.value.bisnis,
  () => {
    if (!bisnisDirty.value) syncBisnis();
  },
  { deep: true },
);
function saveBisnis() {
  if (bisnisErr.value.email || bisnisErr.value.wa) {
    notify.error("Periksa kembali isian", {
      description: bisnisErr.value.email || bisnisErr.value.wa,
    });
    return;
  }
  const clean = Object.fromEntries(
    Object.entries(bisnis).map(([k, v]) => [k, String(v).trim()]),
  );
  clean.wa = waNorm.value;
  if (clean.instagram && !clean.instagram.startsWith("@"))
    clean.instagram =
      "@" +
      clean.instagram
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/\/$/, "");
  if (!update("bisnis", clean)) {
    notify.error("Gagal menyimpan di browser ini");
    return;
  }
  syncBisnis();
  addLog("bisnis", "Informasi bisnis diperbarui");
  notify.success("Informasi bisnis disimpan");
}

// ── Opsi yang tersimpan otomatis (notifikasi, tampilan, keamanan, avatar) ──
function setOpt(section, key, val) {
  if (update(section, { [key]: val }))
    notify.success("Tersimpan", { id: "pg-auto", duration: 1200 });
  else notify.error("Gagal menyimpan di browser ini");
}
const notifRows = [
  {
    key: "pesananBaru",
    label: "Pesanan baru",
    desc: "Saat ada pesanan masuk dan menunggu konfirmasi.",
  },
  {
    key: "pesananSelesai",
    label: "Pesanan dikonfirmasi",
    desc: "Saat status pesanan berubah menjadi dikonfirmasi.",
  },
  {
    key: "pesananBatal",
    label: "Pesanan dibatalkan",
    desc: "Saat sebuah pesanan dibatalkan.",
  },
  {
    key: "akunBaru",
    label: "Customer baru",
    desc: "Saat ada customer baru terdaftar.",
  },
  {
    key: "emailSummary",
    label: "Ringkasan email mingguan",
    desc: "Laporan singkat tiap Senin pagi. Butuh pengirim email di server.",
    soon: true,
  },
];
const viewRows = [
  {
    key: "ringkas",
    label: "Mode ringkas",
    desc: "Tabel dan kartu lebih rapat sehingga lebih banyak data terlihat sekaligus.",
  },
  {
    key: "hemat",
    label: "Kurangi animasi",
    desc: "Matikan transisi dan animasi. Lebih ringan di perangkat lawas.",
  },
];
async function toggleDesktop() {
  if (!settings.value.notif.desktop && !(await requestDesktop())) {
    notify.warning("Izin notifikasi browser ditolak", {
      description: "Izinkan lewat pengaturan situs di browser, lalu coba lagi.",
    });
    return;
  }
  setOpt("notif", "desktop", !settings.value.notif.desktop);
}
const testNotif = () =>
  adminNotify("Tes notifikasi", "Notifikasi admin berfungsi dengan baik.");

// ── Data & riwayat ──
const fileEl = ref(null);
const resetOpen = ref(false);
const sizeText = ref("0 KB");
const calcSize = () => {
  sizeText.value = (storageBytes() / 1024).toFixed(1) + " KB";
};
const logIcon = (a) =>
  ({
    akun: "i-lucide-user-round",
    keamanan: "i-lucide-shield-check",
    bisnis: "i-lucide-store",
    data: "i-lucide-database",
  })[a] || "i-lucide-circle-dot";
function doExport() {
  const url = URL.createObjectURL(
    new Blob([exportJson()], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `pengaturan-admin-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify.success("Pengaturan diekspor");
}
async function doImport(e) {
  const f = e.target.files?.[0];
  e.target.value = "";
  if (!f) return;
  if (f.size > 512 * 1024) {
    notify.error("File terlalu besar");
    return;
  }
  const r = importJson(await f.text());
  if (!r.ok) {
    notify.error("Impor gagal", { description: r.message });
    return;
  }
  syncBisnis();
  syncAkun();
  calcSize();
  addLog("data", `Pengaturan diimpor dari ${f.name}`);
  notify.success("Pengaturan berhasil diimpor");
}
function doReset() {
  resetOpen.value = false;
  if (!resetAll()) {
    notify.error("Gagal menyimpan di browser ini");
    return;
  }
  syncBisnis();
  syncAkun();
  calcSize();
  addLog("data", "Pengaturan dikembalikan ke bawaan");
  notify.success("Pengaturan dikembalikan ke bawaan");
}

// ── Tab + penanda belum tersimpan ──
const pwDirty = computed(() => !!(pw.lama || pw.baru || pw.ulang));
const tabs = computed(() => [
  {
    key: "akun",
    label: "Akun",
    icon: "i-lucide-user-round",
    dirty: akunDirty.value,
  },
  {
    key: "keamanan",
    label: "Keamanan",
    icon: "i-lucide-shield-check",
    dirty: pwDirty.value,
  },
  {
    key: "bisnis",
    label: "Bisnis",
    icon: "i-lucide-store",
    dirty: bisnisDirty.value,
  },
  { key: "notif", label: "Notifikasi", icon: "i-lucide-bell" },
  { key: "tampilan", label: "Tampilan", icon: "i-lucide-palette" },
  { key: "data", label: "Data", icon: "i-lucide-database" },
]);
const anyDirty = computed(() => akunDirty.value || bisnisDirty.value);

function onKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
    e.preventDefault();
    if (tab.value === "akun") saveAkun();
    else if (tab.value === "bisnis") saveBisnis();
    else if (tab.value === "keamanan") savePw();
  }
}
const onUnload = (e) => {
  if (anyDirty.value) {
    e.preventDefault();
    e.returnValue = "";
  }
};
onBeforeRouteLeave(() => {
  if (
    anyDirty.value &&
    !window.confirm("Ada perubahan yang belum disimpan. Tinggalkan halaman?")
  )
    return false;
});

onMounted(() => {
  ensureLoaded();
  syncAkun();
  syncBisnis();
  calcSize();
  window.addEventListener("keydown", onKey);
  window.addEventListener("beforeunload", onUnload);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  window.removeEventListener("beforeunload", onUnload);
});
watch(log, calcSize, { deep: false });
</script>

<style scoped>
.pg {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.pg-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
}
.pg-hero-av {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 800;
  color: #1a2e45;
  flex-shrink: 0;
}
.pg-hero-txt {
  min-width: 0;
}
.pg-hero-name {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  color: #1a2e45;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pg-hero-mail {
  margin: 2px 0 8px;
  font-size: 13px;
  color: #6b7280;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pg-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.pg-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 99px;
  background: #f0f4f8;
  color: #4a5568;
  font-size: 11.5px;
  font-weight: 700;
}
.pg-chip.ok {
  background: rgba(104, 211, 145, 0.16);
  color: #166534;
}

.pg-layout {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
.pg-tabs {
  position: sticky;
  top: calc(var(--pm-topbar-total) + 12px);
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px;
  background: #fff;
  border: 1.5px solid #e8edf3;
  border-radius: 14px;
}
.pg-tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 0;
  border-radius: 10px;
  background: none;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: #6b7280;
  cursor: pointer;
  text-align: left;
  transition:
    background 0.15s,
    color 0.15s;
}
.pg-tab:hover {
  background: #f0f4f8;
  color: #1a2e45;
}
.pg-tab.on {
  background: rgba(126, 206, 196, 0.18);
  color: #1a2e45;
}
.pg-tab:focus-visible {
  outline: 2px solid #1a2e45;
  outline-offset: 2px;
}
.pg-dot {
  margin-left: auto;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f59e0b;
}
.pg-panel {
  min-height: 320px;
}
.pg-stack {
  display: flex;
  flex-direction: column;
  gap: 22px;
}
.pg-span {
  grid-column: 1 / -1;
}
.pg-unsaved {
  font-size: 11.5px;
  font-weight: 800;
  color: #b45309;
  background: rgba(246, 173, 85, 0.16);
  padding: 3px 10px;
  border-radius: 99px;
}
.pg-auto {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 700;
  color: #166534;
}
.pg-req {
  color: #ef4444;
}
.pg-hint {
  margin: 4px 0 0;
  font-size: 11.5px;
  color: #9ca3af;
  font-weight: 600;
}
.pg-err {
  margin: 4px 0 0;
  font-size: 11.5px;
  color: #dc2626;
  font-weight: 700;
}
.adm-input.bad,
.adm-textarea.bad {
  border-color: #f87171;
  background: #fff8f8;
}
.pg-confirm {
  padding: 12px;
  border-radius: 12px;
  background: #fffbeb;
  border: 1.5px solid #fde68a;
}
.pg-pw {
  position: relative;
}
.pg-pw .adm-input {
  padding-right: 42px;
}
.pg-eye {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: #9ca3af;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
}
.pg-eye:hover {
  background: #f0f4f8;
  color: #1a2e45;
}
.pg-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}
.pg-swatch {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 0 0 1.5px #e2e8f0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #1a2e45;
  font-size: 17px;
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}
.pg-swatch:hover {
  transform: scale(1.08);
}
.pg-swatch.on {
  box-shadow: 0 0 0 2px #1a2e45;
}
.pg-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}
.pg-actions-split {
  justify-content: space-between;
}
.pg-actions-start {
  justify-content: flex-start;
}
.adm-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.pg-spin {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: pgsp 0.7s linear infinite;
}
@keyframes pgsp {
  to {
    transform: rotate(360deg);
  }
}

.pg-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1.5px solid #e8edf3;
  border-radius: 14px;
}
.pg-h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 13.5px;
  font-weight: 800;
  color: #1a2e45;
}
.pg-h3-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.pg-link {
  border: 0;
  background: none;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: #0f766e;
  cursor: pointer;
}
.pg-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-top: 1px solid #f1f5f9;
}
.pg-h3 + .pg-row {
  border-top: 0;
}
.pg-row-t {
  margin: 0 0 2px;
  font-size: 13px;
  font-weight: 700;
  color: #1a2e45;
}
.pg-row-d {
  margin: 0;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.5;
}
.pg-select {
  width: auto;
  min-width: 130px;
  flex-shrink: 0;
}
.pg-soon {
  margin-left: 6px;
  font-size: 10px;
  font-weight: 800;
  color: #6d28d9;
  background: #ede9fe;
  padding: 2px 7px;
  border-radius: 99px;
  vertical-align: middle;
}
.pg-sw {
  position: relative;
  width: 44px;
  height: 24px;
  border: 0;
  border-radius: 12px;
  background: #e5e7eb;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s;
}
.pg-sw span {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s;
}
.pg-sw.on {
  background: #14b8a6;
}
.pg-sw.on span {
  transform: translateX(20px);
}
.pg-sw:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.pg-sw:focus-visible {
  outline: 2px solid #1a2e45;
  outline-offset: 2px;
}

.pg-meter {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pg-meter-bar {
  display: flex;
  gap: 4px;
  flex: 1;
}
.pg-meter-bar i {
  flex: 1;
  height: 5px;
  border-radius: 99px;
  background: #e5e7eb;
  transition: background 0.2s;
}
.pg-meter[data-s="0"] .pg-meter-bar i.on,
.pg-meter[data-s="1"] .pg-meter-bar i.on {
  background: #ef4444;
}
.pg-meter[data-s="2"] .pg-meter-bar i.on {
  background: #f59e0b;
}
.pg-meter[data-s="3"] .pg-meter-bar i.on {
  background: #84cc16;
}
.pg-meter[data-s="4"] .pg-meter-bar i.on {
  background: #16a34a;
}
.pg-meter-l {
  font-size: 12px;
  font-weight: 800;
  color: #4a5568;
  min-width: 46px;
  text-align: right;
}
.pg-checks {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 6px 14px;
}
.pg-checks li {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
}
.pg-checks li.ok {
  color: #166534;
}

.pg-bis {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 260px;
  gap: 20px;
  align-items: start;
}
.pg-prev {
  position: sticky;
  top: calc(var(--pm-topbar-total) + 12px);
}
.pg-prev-l {
  margin: 0 0 8px;
  font-size: 11px;
  font-weight: 800;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}
.pg-prev-card {
  padding: 18px;
  border-radius: 16px;
  background: linear-gradient(160deg, #f0fdfa, #fff);
  border: 1.5px solid #ccfbf1;
}
.pg-prev-logo {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #1a2e45;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 800;
  text-transform: uppercase;
}
.pg-prev-n {
  margin: 10px 0 2px;
  font-size: 16px;
  font-weight: 800;
  color: #1a2e45;
  overflow-wrap: anywhere;
}
.pg-prev-t {
  margin: 0 0 12px;
  font-size: 12.5px;
  color: #6b7280;
  overflow-wrap: anywhere;
}
.pg-prev-ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.pg-prev-ul li {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 12px;
  color: #374151;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.pg-prev-ul li :deep(svg) {
  flex-shrink: 0;
  margin-top: 2px;
  color: #14b8a6;
}
.pg-prev-ul a {
  color: inherit;
  text-decoration: none;
}
.pg-prev-ul a:hover {
  text-decoration: underline;
}

.pg-log {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  max-height: 320px;
  overflow-y: auto;
}
.pg-log li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 0;
  border-top: 1px solid #f1f5f9;
}
.pg-log li:first-child {
  border-top: 0;
}
.pg-log-ico {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #f0f4f8;
  color: #4a5568;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pg-log-ico.keamanan {
  background: #dcfce7;
  color: #166534;
}
.pg-log-ico.akun {
  background: #dbeafe;
  color: #1d4ed8;
}
.pg-log-ico.bisnis {
  background: #fef3c7;
  color: #b45309;
}
.pg-log-m {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #1a2e45;
}
.pg-log-t {
  margin: 2px 0 0;
  font-size: 11.5px;
  color: #9ca3af;
}
.pg-empty {
  margin: 0;
  padding: 14px 0;
  text-align: center;
  font-size: 13px;
  color: #a0aec0;
}

/* Dialog konfirmasi — mengambang di tengah layar, juga di HP */
.pg-ov {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top, 0px)) 16px
    max(16px, env(safe-area-inset-bottom, 0px));
  background: rgba(10, 20, 35, 0.5);
}
.pg-dlg {
  width: 100%;
  max-width: 400px;
  padding: 24px 20px 16px;
  border-radius: 20px;
  background: #fff;
  text-align: center;
  box-shadow:
    0 0 0 1px rgba(15, 23, 42, 0.06),
    0 18px 48px rgba(15, 23, 42, 0.28);
}
.pg-dlg-ico {
  width: 48px;
  height: 48px;
  margin: 0 auto 10px;
  border-radius: 50%;
  background: #fee2e2;
  color: #b91c1c;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}
.pg-dlg-t {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 800;
  color: #1a2e45;
}
.pg-dlg-d {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #475569;
}
.pg-dlg-f {
  display: flex;
  gap: 10px;
  margin-top: 18px;
}
.pg-dlg-f .adm-btn {
  flex: 1;
  justify-content: center;
}
.pg-modal-enter-active,
.pg-modal-leave-active {
  transition: opacity 0.18s;
}
.pg-modal-enter-active .pg-dlg,
.pg-modal-leave-active .pg-dlg {
  transition: transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.15);
}
.pg-modal-enter-from,
.pg-modal-leave-to {
  opacity: 0;
}
.pg-modal-enter-from .pg-dlg,
.pg-modal-leave-to .pg-dlg {
  transform: translateY(14px) scale(0.96);
}

@media (max-width: 900px) {
  .pg-bis {
    grid-template-columns: 1fr;
  }
  .pg-prev {
    position: static;
    order: -1;
  }
}
@media (max-width: 720px) {
  .pg-layout {
    grid-template-columns: 1fr;
  }
  .pg-tabs {
    position: static;
    flex-direction: row;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 6px;
  }
  .pg-tabs::-webkit-scrollbar {
    display: none;
  }
  .pg-tab {
    flex-shrink: 0;
    padding: 9px 12px;
  }
  .pg-dot {
    margin-left: 2px;
  }
  .pg-hero {
    padding: 14px;
    gap: 12px;
  }
  .pg-hero-av {
    width: 50px;
    height: 50px;
    font-size: 20px;
  }
  .pg-row {
    align-items: flex-start;
  }
  .pg-actions .adm-btn {
    flex: 1;
    justify-content: center;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pg-spin,
  .pg-sw span,
  .pg-modal-enter-active .pg-dlg,
  .pg-modal-leave-active .pg-dlg {
    animation: none;
    transition: none;
  }
}
</style>
