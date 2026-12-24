<template>
  <NuxtPage v-if="isChildRoute" />

  <div v-else class="ep-root">
    <!-- ══ LOADING OVERLAY ══ -->
    <Transition name="ep-overlay-fade">
      <div v-if="pageLoading" class="ep-page-loading-overlay">
        <div class="ep-loading-card">
          <div class="ep-loading-logo-wrap">
            <!-- Spinning ring -->
            <svg class="ep-spin-ring" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="5"/>
              <circle cx="50" cy="50" r="44" fill="none" stroke="#fff" stroke-width="5"
                stroke-linecap="round"
                stroke-dasharray="80 196"
                stroke-dashoffset="0"/>
            </svg>
            <img
              :src="logoEditor"
              alt="Velluna"
              class="ep-loading-logo"
            />
          </div>
          <p class="ep-loading-title">Menyiapkan data anda...</p>
          <p class="ep-loading-sub">
            Mohon tunggu sebentar, template sedang dimuat.
          </p>
        </div>
      </div>
    </Transition>
    <!-- ══ TOPBAR (komponen terpisah) ══ -->
    <EditorTopBar :menu="topMenu" :title="store.undangan.judulPengaturan" :show-history="isPageType" @back="goBackToUndangan" @menu="onBottomNav" @preview="openPreview" @publish="goToKirim" />

    <!-- ══ SCROLLABLE BODY ══ -->
    <div class="ep-body">
      <!-- panel kanan editor (tab Elemen | Section) dirender ke sini oleh PageEditor di desktop -->
      <div id="pe-right-slot" />
      <!-- desktop: isi "Ringkasan" dipindah ke dalam modal Pengaturan -->
      <Teleport :to="extraEl || 'body'" :disabled="!(extraWide && extraEl)">
      <div class="ep-extra">
      <!-- ── INFO STRIP: Aktif Sampai ── -->
      <div class="ep-info-strip">
        <div class="ep-info-left">
          <span class="ep-info-label">Masa Aktif Akun</span>
          <ClientOnly fallback="-">
            <span
              class="ep-info-date"
              :style="{ color: isAkunExpired ? '#e53e3e' : '' }"
            >
              {{ isAkunExpired ? "⚠ Sudah Berakhir" : masaAktifAkun }}
            </span>
          </ClientOnly>
        </div>
        <button class="ep-perpanjang-btn" @click="perpanjangOpen = true">
          Perpanjang
        </button>
      </div>

      <!-- ── PROMO BANNER ── -->
      <div class="ep-promo-banner">
        <div class="ep-promo-content">
          <div class="ep-promo-avatar">
            <img src="https://i.pravatar.cc/40?img=47" alt="admin" />
          </div>
          <div class="ep-promo-text">
            <strong>Bingung Bikin Sendiri?</strong>
            <span>Sini Kami Bantu Bikin Undangan</span>
          </div>
        </div>
        <a
          href="https://wa.me/628123456789"
          target="_blank"
          class="ep-promo-wa-btn"
        >
          <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
            />
          </svg>
          WhatsApp Admin
        </a>
      </div>

      <!-- ── SHORTCUT MENU ── -->
      <div class="ep-shortcut-grid" data-tour="shortcuts">
        <button
          v-for="sc in shortcutMenus"
          :key="sc.key"
          class="ep-sc-item"
          :data-tour="`sc-${sc.key}`"
          @click="sc.action"
        >
          <div class="ep-sc-ico">
            <img
              :src="sc.img"
              :alt="sc.label"
              :style="{ width: '56px', height: '56px', objectFit: 'contain' }"
            />
          </div>
          <span>{{ sc.label }}</span>
        </button>
      </div>

      <!-- ── STATUS UNDANGAN ── -->
      <div class="ep-status-row">
        <!-- Status Undangan -->
        <div class="ep-status-card">
          <span class="ep-status-label">Status Undangan</span>
          <span style="margin-left:8px;" class="ep-badge-aktif" v-if="store.undanganAktif">Aktif</span>
          <span style="margin-left:8px;" class="ep-badge-nonaktif" v-else>Nonaktif</span>
          <button
            class="ep-toggle"
            :class="{ 'ep-toggle-on': store.undanganAktif }"
            style="margin-left: auto"
            @click="store.undanganAktif = !store.undanganAktif"
          >
            <span class="ep-toggle-knob"></span>
          </button>
        </div>

      </div>

      <!-- ── MUSIK: baris ringkas (sama seperti Editor 2) — saklar langsung di sini, daftar lagu di modal ── -->
      <div v-if="!isPageType" class="ep-mrow">
        <UIcon name="i-lucide-music" class="ep-mrow-ico" />
        <span class="ep-mrow-name">{{ !store.musikAktif ? "Musik nonaktif" : store.undangan.musik || "Belum ada lagu dipilih" }}</span>
        <button type="button" class="ep-mrow-sw" :class="{ on: store.musikAktif }" role="switch" :aria-checked="!!store.musikAktif" aria-label="Musik latar aktif" @click="store.musikAktif = !store.musikAktif"><i /></button>
        <button type="button" class="ep-mrow-pick" @click="musikOpen = true">Pilih Musik</button>
      </div>

      <!-- ══ RUANG KERJA: di desktop (≥1024px) = kanvas abu-abu ala Canva dengan scroll sendiri; di HP wrapper ini tidak punya efek (display: contents) ══ -->
      </div>
      </Teleport>
      <div class="ep-work">
      <!-- ── EDITOR VISUAL (Tema 1): tampil seperti preview, klik objek → form edit ── -->
      <div v-if="veActive" class="ve-wrap" data-tour="sections">
        <div class="ve-tabs">
          <button
            class="ve-tab"
            :class="{ 've-tab-on': vePage === 'cover' }"
            @click="vePage = 'cover'"
          >
            Cover
          </button>
          <button
            class="ve-tab"
            :class="{ 've-tab-on': vePage === 'isi' }"
            @click="vePage = 'isi'"
          >
            Isi Undangan
          </button>
        </div>
        <p class="ve-hint">
          {{
            vePage === "cover"
              ? "Ketuk teks atau foto di cover untuk mengubahnya."
              : "Ketuk bagian yang ingin diisi, lalu ketuk teks atau foto di dalamnya. Bagian yang pudar sedang dinonaktifkan."
          }}
        </p>
        <div class="ve-phone">
          <ClientOnly>
            <Tema1
              v-if="!pageLoading"
              edit-mode
              :edit-page="vePage"
              @edit="onVisualEdit"
              @edit-image="onVisualEditImage"
              @edit-text="onVisualEditText"
              @save="persistEditorSnapshot"
            />
          </ClientOnly>
        </div>
        <!-- Custom Colors: tepat di bawah tampilan visual; ketuk → modal dengan preview langsung -->
        <button type="button" class="ve-colorbar" data-tour="colors" @click="colorOpen = true">
          <span class="ve-colorbar-dots" aria-hidden="true">
            <i v-for="c in customColors" :key="c.key" :class="{ off: !isColorOn(c.key) }" :style="isColorOn(c.key) ? { background: store.customColors[c.key] } : null" />
          </span>
          <span class="ve-colorbar-txt">
            <b>Custom Colors</b>
            <small>Tombol, heading modal, efek &amp; border</small>
          </span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <Transition name="color-saved">
          <div v-if="warnaSaved" class="ep-color-saved-notice ve-colorbar-note">Warna berhasil disimpan!</div>
        </Transition>
        <div class="ve-chips">
          <span class="ve-chips-label">Pengaturan:</span>
          <button class="ve-chip" @click="musikOpen = true">Musik</button>
          <button v-if="hiddenList.length" class="ve-chip" @click="hiddenOpen = true">
            Dihapus ({{ hiddenList.length }})
          </button>
          <button
            class="ve-chip"
            :class="{ 've-chip-on': veToggleOpen }"
            @click="veToggleOpen = !veToggleOpen"
          >
            Aktif/Nonaktif Section
          </button>
        </div>
        <div v-if="veToggleOpen" class="ve-toggle-panel">
          <p class="ve-toggle-note">
            Matikan section yang tidak mau ditampilkan di undangan. Objeknya akan pudar di tampilan ini.
          </p>
          <div
            v-for="sec in veToggleSections"
            :key="sec.key"
            class="ve-toggle-row"
            :class="{ 've-toggle-off': store.sectionStates[sec.key]?.active === false }"
          >
            <span class="ve-toggle-name">{{ secDisplayName(sec) }}</span>
            <button
              class="ep-toggle ep-toggle-sm"
              :class="{ 'ep-toggle-on': store.sectionStates[sec.key]?.active !== false }"
              @click="toggleSection(sec.key)"
            >
              <span class="ep-toggle-knob"></span>
            </button>
          </div>
        </div>
        <button type="button" class="ve-btn" @click="veListMode = true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
          Pakai tampilan daftar
        </button>
      </div>
      <div v-else-if="isVisualType && !isPageType && visualModeOn" class="ve-list-head">
        <button type="button" class="ve-btn" @click="veListMode = false">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
          Kembali ke tampilan visual
        </button>
      </div>

      <!-- ── SECTION LIST (tampilan sama seperti daftar halaman: geser ikon panah untuk ubah urutan) ── -->
      <div v-if="!isPageType" ref="accListEl" class="ep-acc-list">
        <p v-if="veActive && accSections.length" class="ve-extra-title">Bagian lain (tidak ada objeknya di tampilan)</p>
        <div
          v-for="(sec, i) in accSections"
          :key="sec.key"
          :id="`sec-acc-${sec.key}`"
          class="ep-acc-item"
          :class="{
            'ep-acc-open': isSecOpen(sec.key),
            'ep-sec-off': !store.sectionStates[sec.key]?.active,
            'ep-acc-over': accOverTop === i,
            'ep-acc-over-end': accOverTop === accSections.length && i === accSections.length - 1,
            'ep-acc-dragging': accDragFrom === i,
          }"
          :style="accDragFrom === i ? { transform: `translateY(${accDragDy}px)` } : null"
        >
          <div class="ep-acc-head" @click="openSectionEdit(sec)">
            <span
              class="ep-acc-handle"
              title="Geser untuk ubah urutan"
              aria-label="Geser untuk ubah urutan section"
              @pointerdown="onAccHandleDown(i, $event)"
              @click.stop
              @contextmenu.prevent
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 16-4 4-4-4" /><path d="M17 20V4" /><path d="m3 8 4-4 4 4" /><path d="M7 4v16" /></svg>
            </span>
            <span class="ep-acc-name">{{ secDisplayName(sec) }}</span>
            <button
              class="ep-toggle ep-toggle-sm"
              :class="{ 'ep-toggle-on': store.sectionStates[sec.key]?.active }"
              @click.stop="toggleSection(sec.key)"
            >
              <span class="ep-toggle-knob"></span>
            </button>
            <button
              type="button"
              class="ep-acc-editbtn"
              :class="{ 'ep-acc-editbtn-on': isSecOpen(sec.key) }"
              @click.stop="openSectionEdit(sec)"
            >
              {{ isSecOpen(sec.key) ? "Tutup" : "Edit" }}
            </button>
          </div>
          <div v-if="isSecOpen(sec.key)" class="ep-acc-panel">
        <div class="ep-acc-body" v-if="activeSec">
          <!-- Tema 1: Cover tampil langsung sebagai visual (ketuk teks/foto di cover untuk mengubah) -->
          <div v-if="isVisualType && activeSec.key === 'opening'" class="ep-cover-body">
            <!-- Toolbar di atas kartu (pola yang sama dengan editor Tema 2): judul halaman + tombol background -->
            <div class="ep-cover-bar">
              <span class="ep-cover-ttl"><UIcon name="i-lucide-image" /> Cover</span>
              <div class="ep-cover-acts">
                <button type="button" class="ep-cover-bg" aria-label="Pilih layout cover" @click="pickVeLayout">
                  <UIcon name="i-lucide-layout-template" /><span>Layout</span>
                </button>
                <button type="button" class="ep-cover-bg" aria-label="Ganti background cover" @click="bgcOpen = true">
                  <UIcon name="i-lucide-palette" /><span>Background</span>
                </button>
              </div>
            </div>
            <div class="ve-cover-card">
              <SectionTemplate section="opening" editable hide-reset @bg="bgcOpen = true" @layout="pickVeLayout" />
            </div>
          </div>
          <!-- Tema 1: tampilkan isi modal langsung (semua elemen bisa diklik, editor lengkap), bukan form per kolom -->
          <div v-else-if="isVisualType && TPL_SECTIONS.includes(activeSec.key)" class="ep-tpl-body">
            <!-- Toolbar halaman: tombol Layout langsung di sini (sama seperti Cover), tidak perlu lewat Tambah → Layout -->
            <div v-if="veLayoutKey" class="ep-cover-bar ep-tpl-bar">
              <span class="ep-cover-ttl"><UIcon name="i-lucide-layout-template" /> {{ secDisplayName(activeSec) }}</span>
              <div class="ep-cover-acts">
                <button type="button" class="ep-cover-bg" aria-label="Pilih layout halaman" @click="pickVeLayout">
                  <UIcon name="i-lucide-layout-template" /><span>Layout</span>
                </button>
              </div>
            </div>
            <!-- Judul modal = bar header seperti di editor (ketuk → edit judul, font, warna & latar header); quote/ayat = elemen teks biasa di halaman -->
            <SectionTemplate :key="activeSec.key" :section="activeSec.key" editable show-head @layout="pickVeLayout" />
          </div>
          <!-- Form field — accordion expand style -->
          <div v-else-if="sectionFields[activeSec.key]" class="sec-form-list">
            <div
              v-for="fd in sectionFields[activeSec.key]"
              :key="fd._group || fd.field"
            >
              <!-- Group header pemisah -->
              <div v-if="fd._group" class="sec-group-header">
                {{ fd._group }}
              </div>

              <!-- Field baris biasa -->
              <div v-else class="sec-field-row-wrap">
                <!-- Baris utama: label + toggle + tombol edit -->
                <div class="sec-field-row">
                  <div
                    class="sec-field-main"
                    :class="{ 'is-clickable': fd.type !== 'visibility-only' }"
                    @click="fd.type !== 'visibility-only' && toggleFieldExpand(fd.field)"
                  >
                    <span class="sec-field-name">{{ fd.label }}</span>
                    <template v-if="fd.type !== 'visibility-only' && !isFieldOpen(fd.field)">
                      <img
                        v-if="fd.type === 'image' && getFieldValue(fd)"
                        :src="getFieldValue(fd)"
                        class="sec-field-thumb"
                        alt="preview"
                      />
                      <span
                        v-else
                        class="sec-field-preview"
                        :class="{ 'is-empty': !fieldPreview(fd) }"
                        >{{ fieldPreview(fd) || "Belum diisi — ketuk untuk mengisi" }}</span
                      >
                    </template>
                  </div>
                  <div class="sec-field-actions">
                    <button
                      v-if="fd.type !== 'visibility-only'"
                      class="ep-edit-btn"
                      :class="{
                        'ep-edit-btn-active': isFieldOpen(fd.field),
                      }"
                      @click="toggleFieldExpand(fd.field)"
                    >
                      <svg
                        width="12"
                        height="12"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2.5"
                      >
                        <path
                          d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                        />
                        <path
                          d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                        />
                      </svg>
                    </button>
                    <button
                      class="ep-toggle ep-toggle-sm"
                      :class="{
                        'ep-toggle-on': isFieldActive(activeSec.key, fd),
                      }"
                      @click="toggleField(activeSec.key, fd)"
                    >
                      <span class="ep-toggle-knob"></span>
                    </button>
                  </div>
                </div>

                <!-- Expand area: muncul saat klik edit -->
                <div
                  v-if="isFieldOpen(fd.field)"
                  class="sec-field-expand"
                >
                  <!-- Visibility-only -->
                  <p v-if="fd.type === 'visibility-only'" class="sec-form-hint">
                    Aktifkan toggle untuk menampilkan elemen ini di undangan.
                  </p>

                  <!-- Countdown config: toggle aktif + datetime target + warna bg -->
                  <div
                    v-else-if="fd.type === 'countdown-config'"
                    class="sec-countdown-config"
                  >
                    <p class="sec-form-hint">
                      Aktifkan toggle untuk menampilkan countdown. Isi tanggal &
                      waktu target di bawah.
                    </p>
                    <label class="sec-instagram-label" style="margin-top: 8px"
                      >Target Tanggal & Waktu</label
                    >
                    <input
                      class="sec-form-input sec-datetime-input"
                      type="datetime-local"
                      :value="store.sectionContents[fd._s]?.[fd._kTarget] ?? ''"
                      @input="
                        store.sectionContents[fd._s] ??= {};
                        store.sectionContents[fd._s][fd._kTarget] =
                          $event.target.value;
                      "
                    />
                    <div class="sec-text-color-row" style="margin-top: 8px">
                      <label class="sec-text-color-label"
                        >Warna Background</label
                      >
                      <label class="sec-text-color-pick">
                        <input
                          type="color"
                          class="sec-text-color-input"
                          :value="
                            store.sectionContents[fd._s]?.[fd._kBg] || '#1a2e45'
                          "
                          @input="
                            store.sectionContents[fd._s] ??= {};
                            store.sectionContents[fd._s][fd._kBg] =
                              $event.target.value;
                          "
                        />
                        <span
                          class="sec-text-color-dot"
                          :style="{
                            background:
                              store.sectionContents[fd._s]?.[fd._kBg] ||
                              '#1a2e45',
                          }"
                        ></span>
                        <span class="sec-text-color-val">{{
                          store.sectionContents[fd._s]?.[fd._kBg] || "#1a2e45"
                        }}</span>
                      </label>
                      <button
                        v-if="store.sectionContents[fd._s]?.[fd._kBg]"
                        class="sec-text-color-reset"
                        @click="store.sectionContents[fd._s][fd._kBg] = ''"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <!-- Upload foto -->
                  <div v-else-if="fd.type === 'image'" class="sec-img-field">
                    <img
                      v-if="getFieldValue(fd)"
                      :src="getFieldValue(fd)"
                      class="sec-img-preview"
                      alt="preview"
                    />
                    <button class="img-upload-btn" @click="openFieldImage(fd)">
                      <svg
                        width="15"
                        height="15"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      {{ getFieldValue(fd) ? "Ganti Foto" : "Upload Foto" }}
                    </button>
                  </div>

                  <!-- List manager (Rundown) -->
                  <div v-else-if="fd.type === 'list'" class="sec-list-manager">
                    <div
                      v-for="(item, i) in getListItems(fd)"
                      :key="i"
                      class="sec-list-item"
                    >
                      <div class="sec-list-item-fields">
                        <input
                          class="sec-form-input sec-list-input-sm"
                          :value="item.waktu"
                          placeholder="Waktu (09.00)"
                          @input="
                            updateListItem(fd, i, 'waktu', $event.target.value)
                          "
                        />
                        <input
                          class="sec-form-input"
                          :value="item.kegiatan"
                          placeholder="Nama Kegiatan"
                          @input="
                            updateListItem(
                              fd,
                              i,
                              'kegiatan',
                              $event.target.value,
                            )
                          "
                        />
                      </div>
                      <button
                        class="sec-list-remove-btn"
                        @click="removeListItem(fd, i)"
                      >
                        <svg
                          width="13"
                          height="13"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2.5"
                        >
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                    <button class="sec-list-add-btn" @click="addListItem(fd)">
                      <svg
                        width="13"
                        height="13"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2.5"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Tambah Item
                    </button>
                  </div>

                  <!-- Color list -->
                  <div
                    v-else-if="fd.type === 'color-list'"
                    class="sec-list-manager"
                  >
                    <div
                      v-for="(color, i) in getColorList(fd)"
                      :key="i"
                      class="sec-color-item"
                    >
                      <input
                        class="sec-form-input"
                        :value="color"
                        placeholder="Contoh: Sage Green"
                        @input="updateColorItem(fd, i, $event.target.value)"
                      />
                      <button
                        class="sec-list-remove-btn"
                        @click="removeColor(fd, i)"
                      >
                        <svg
                          width="13"
                          height="13"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2.5"
                        >
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                    <button class="sec-list-add-btn" @click="addColor(fd)">
                      <svg
                        width="13"
                        height="13"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2.5"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Tambah Warna
                    </button>
                  </div>

                  <!-- Story list (Love Story items) -->
                  <div
                    v-else-if="fd.type === 'story-list'"
                    class="sec-list-manager"
                  >
                    <!-- ── Pilih Layout ── -->
                    <p class="sec-story-layout-title">Pilih Layout Tampilan</p>
                    <div class="sec-story-layout-grid">
                      <button
                        v-for="lo in storyLayouts"
                        :key="lo.value"
                        class="sec-story-layout-btn"
                        :class="{ active: getStoryLayout(fd) === lo.value }"
                        @click="setStoryLayout(fd, lo.value)"
                      >
                        <span
                          class="sec-story-layout-icon"
                          v-html="lo.icon"
                        ></span>
                        <span class="sec-story-layout-name">{{
                          lo.label
                        }}</span>
                      </button>
                    </div>

                    <!-- ── Daftar Momen ── -->
                    <div
                      v-for="(item, i) in getStoryItems(fd)"
                      :key="i"
                      class="sec-story-item"
                    >
                      <div class="sec-story-item-header">
                        <span class="sec-story-item-num"
                          >Momen {{ i + 1 }}</span
                        >
                        <div class="sec-story-item-actions">
                          <button
                            class="sec-story-move-btn"
                            :disabled="i === 0"
                            @click="moveStoryItem(fd, i, -1)"
                            title="Naik"
                          >
                            ↑
                          </button>
                          <button
                            class="sec-story-move-btn"
                            :disabled="i >= getStoryItems(fd).length - 1"
                            @click="moveStoryItem(fd, i, 1)"
                            title="Turun"
                          >
                            ↓
                          </button>
                          <button
                            class="sec-list-remove-btn"
                            @click="removeStoryItem(fd, i)"
                          >
                            <svg
                              width="13"
                              height="13"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              stroke-width="2.5"
                            >
                              <line x1="18" y1="6" x2="6" y2="18" />
                              <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <input
                        class="sec-form-input"
                        :value="item.title"
                        placeholder="Judul (cth: Pertemuan Pertama)"
                        @input="
                          updateStoryItem(fd, i, 'title', $event.target.value)
                        "
                      />
                      <input
                        class="sec-form-input"
                        :value="item.date"
                        placeholder="Tanggal (cth: Januari 2020)"
                        @input="
                          updateStoryItem(fd, i, 'date', $event.target.value)
                        "
                      />
                      <textarea
                        class="sec-form-textarea"
                        rows="2"
                        :value="item.description"
                        placeholder="Cerita singkat..."
                        @input="
                          updateStoryItem(
                            fd,
                            i,
                            'description',
                            $event.target.value,
                          )
                        "
                      />

                      <!-- Upload Foto — hanya tampil jika layout pakai foto -->
                      <template v-if="isStoryPhotoLayout(fd)">
                        <p class="sec-story-foto-label">Foto Momen</p>
                        <div class="sec-story-foto-wrap">
                          <div
                            v-if="item.image_url"
                            class="sec-story-foto-preview"
                          >
                            <img
                              :src="item.image_url"
                              alt="preview"
                              class="sec-story-foto-img"
                            />
                            <button
                              class="sec-story-foto-remove"
                              @click="updateStoryItem(fd, i, 'image_url', '')"
                            >
                              ✕
                            </button>
                          </div>
                          <button
                            type="button"
                            class="sec-story-foto-upload"
                            @click="openLoveStoryMedia(i, item.image_url)"
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2"
                              stroke-linecap="round"
                            >
                              <path
                                d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
                              />
                              <polyline points="17 8 12 3 7 8" />
                              <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                            {{ item.image_url ? "Ganti Foto" : "Upload Foto" }}
                          </button>
                        </div>
                      </template>
                      <div v-else class="sec-story-no-foto">
                        💡 Pilih layout foto di atas untuk menambahkan gambar
                      </div>
                    </div>

                    <button class="sec-list-add-btn" @click="addStoryItem(fd)">
                      <svg
                        width="13"
                        height="13"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2.5"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Tambah Momen
                    </button>
                  </div>

                  <!-- Textarea -->
                  <textarea
                    v-else-if="fd.multiline"
                    class="sec-form-textarea"
                    :rows="fd.rows || 3"
                    :placeholder="fd.placeholder || fd.label"
                    :value="getFieldValue(fd)"
                    @input="onFieldInput(fd, $event.target.value)"
                  />
                  <!-- Maps: text tombol + link Google Maps -->
                  <div
                    v-else-if="fd.type === 'maps-link'"
                    class="sec-instagram-wrap"
                  >
                    <label class="sec-instagram-label">Teks di Tombol</label>
                    <input
                      class="sec-form-input"
                      type="text"
                      :placeholder="'Contoh: Buka Google Maps'"
                      :value="getFieldValue(fd)"
                      @input="onFieldInput(fd, $event.target.value)"
                    />
                    <label class="sec-instagram-label" style="margin-top: 10px"
                      >Link Google Maps</label
                    >
                    <div class="sec-instagram-input-row">
                      <span
                        class="sec-instagram-prefix sec-instagram-prefix-link"
                        >maps.google.com/</span
                      >
                      <input
                        class="sec-form-input sec-instagram-input"
                        type="text"
                        placeholder="?q=... atau embed link"
                        :value="getMapsLinkShort(fd)"
                        @input="onMapsLinkInput(fd, $event.target.value)"
                      />
                    </div>
                    <p class="sec-instagram-hint">
                      Full link:
                      {{ getMapsLinkFull(fd) || "https://maps.google.com/..." }}
                    </p>
                  </div>

                  <!-- Instagram: username + link dengan prefix -->
                  <div
                    v-else-if="fd.type === 'instagram'"
                    class="sec-instagram-wrap"
                  >
                    <!-- Input 1: Username (tampil di tombol IG) -->
                    <label class="sec-instagram-label"
                      >Tampilan di Tombol</label
                    >
                    <div class="sec-instagram-input-row">
                      <span class="sec-instagram-prefix">@</span>
                      <input
                        class="sec-form-input sec-instagram-input"
                        type="text"
                        :placeholder="fd.placeholder || 'username'"
                        :value="getIgUsername(fd)"
                        @input="onIgUsernameInput(fd, $event.target.value)"
                      />
                    </div>
                    <!-- Input 2: Link (prefix otomatis https://instagram.com/) -->
                    <label class="sec-instagram-label" style="margin-top: 10px"
                      >Link Instagram</label
                    >
                    <div class="sec-instagram-input-row">
                      <span
                        class="sec-instagram-prefix sec-instagram-prefix-link"
                        >instagram.com/</span
                      >
                      <input
                        class="sec-form-input sec-instagram-input"
                        type="text"
                        :placeholder="fd.placeholder || 'username'"
                        :value="getIgUsername(fd)"
                        @input="onIgUsernameInput(fd, $event.target.value)"
                      />
                    </div>
                    <p class="sec-instagram-hint">
                      Link: https://instagram.com/{{
                        getIgUsername(fd) || "username"
                      }}
                    </p>
                  </div>

                  <!-- Default: text input -->
                  <input
                    v-else-if="!fd.type || fd.type === 'text' || fd.type === 'maps-link-plain'"
                    class="sec-form-input"
                    type="text"
                    :placeholder="fd.placeholder || fd.label"
                    :value="getFieldValue(fd)"
                    @input="onFieldInput(fd, $event.target.value)"
                  />
                </div>
                <!-- /sec-field-expand -->
              </div>
              <!-- /sec-field-row-wrap v-else -->
            </div>
            <!-- /v-for -->
          </div>
          <!-- /sec-form-list -->

          <!-- Kosong jika tidak ada field -->
          <div v-else class="sec-no-fields">
            <svg
              width="32"
              height="32"
              fill="none"
              viewBox="0 0 24 24"
              stroke="#d1d5db"
              stroke-width="1.5"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <p>Tidak ada field yang bisa diedit untuk section ini.</p>
          </div>
        
          <!-- Tanpa tombol Tutup di bawah (tutup lewat tombol di header section). Simpan hanya untuk section berbentuk form; section visual tersimpan otomatis -->
          <div v-if="!(isVisualType && (TPL_SECTIONS.includes(activeSec.key) || activeSec.key === 'opening'))" class="ep-acc-footer">
            <button class="ep-acc-btn-save" @click="saveSectionEdit">Simpan</button>
          </div>
</div>
          </div>
        </div>
      </div>
      <!-- ── EDITOR TIPE HALAMAN (Tema 2): menggantikan daftar section ── -->
      <PageEditor v-else-if="isPageType && !pageLoading" ref="pageEditorRef" @musik="musikOpen = true" @persist="onPagePersist" @tutorial="onBottomNav('tutorial')" />
      </div><!-- /ep-work -->
      <Teleport :to="extraEl || 'body'" :disabled="!(extraWide && extraEl)">
      <div class="ep-extra">

      <!-- ══ PENGATURAN UNDANGAN — di bawah editor, supaya jelas mana area edit & mana pengaturan ══ -->
      <div class="ep-set-head">
        <h2 class="ep-set-title">Pengaturan Undangan</h2>
        <p class="ep-set-sub">{{ isPageType ? "Watermark undangan." : "Warna, musik, suara, dan watermark." }}</p>
      </div>

      <!-- ── CUSTOM COLORS ── (paling atas pengaturan, sebelum Music) (tampilan visual: tombolnya ada tepat di bawah tampilan visual; tampilan daftar: kartu ini) -->
      <div v-if="!isPageType && !veActive" class="ep-colors-card">
        <h3 class="ep-colors-title">Custom Colors Undangan</h3>
        <button type="button" class="ve-colorbar ve-colorbar-flat" @click="colorOpen = true">
          <span class="ve-colorbar-dots" aria-hidden="true">
            <i v-for="c in customColors" :key="c.key" :class="{ off: !isColorOn(c.key) }" :style="isColorOn(c.key) ? { background: store.customColors[c.key] } : null" />
          </span>
          <span class="ve-colorbar-txt">
            <b>Atur warna</b>
            <small>Ada preview langsung di dalamnya</small>
          </span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <a href="#" class="ep-colors-tutorial" @click.prevent="startTour('warna')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M10 8.5l5 3.5-5 3.5z" /></svg>
          Lihat tutorial
        </a>
        <Transition name="color-saved">
          <div v-if="warnaSaved" class="ep-color-saved-notice">Warna berhasil disimpan!</div>
        </Transition>
      </div>

        <!-- Sound Effect & Sound Typing -->
      <div v-if="!isPageType" class="ep-status-row">
        <!-- Sound Effect (hanya tema tap to open) -->
        <div v-if="!isPageType" class="ep-status-card" style="gap: 10px; align-items: center">
          <svg
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 24 24"
            stroke="#ff7940"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            style="flex-shrink: 0"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
          <div
            style="
              display: flex;
              flex-direction: column;
              gap: 2px;
              flex: 1;
              min-width: 0;
            "
          >
            <div style="display: flex; align-items: center; gap: 6px">
              <span class="ep-status-label" style="margin: 0"
                >Sound Effect</span
              >
              <span class="ep-badge-aktif" v-if="store.soundEffectAktif"
                >Aktif</span
              >
              <span class="ep-badge-nonaktif" v-else>Nonaktif</span>
            </div>
            <span style="font-size: 11px; color: #9ca3af; font-weight: 400"
              >Suara klik, hover &amp; buka undangan</span
            >
            <button type="button" class="ep-snd-pick" @click="soundModal = 'effect'">
              Suara: {{ soundLabel('effect') }} <span aria-hidden="true">›</span>
            </button>
          </div>
          <button
            class="ep-toggle"
            :class="{ 'ep-toggle-on': store.soundEffectAktif }"
            style="flex-shrink: 0; margin-left: auto"
            @click="store.soundEffectAktif = !store.soundEffectAktif"
          >
            <span class="ep-toggle-knob"></span>
          </button>
        </div>

        <!-- Sound Typing (hanya tema tap to open) -->
        <div v-if="!isPageType" class="ep-status-card" style="gap: 10px; align-items: center">
          <svg
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 24 24"
            stroke="#7c3aed"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            style="flex-shrink: 0"
          >
            <rect x="2" y="6" width="20" height="12" rx="2" />
            <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" />
          </svg>
          <div
            style="
              display: flex;
              flex-direction: column;
              gap: 2px;
              flex: 1;
              min-width: 0;
            "
          >
            <div style="display: flex; align-items: center; gap: 6px">
              <span class="ep-status-label" style="margin: 0"
                >Sound Typing</span
              >
              <span class="ep-badge-aktif" v-if="store.soundTypingAktif"
                >Aktif</span
              >
              <span class="ep-badge-nonaktif" v-else>Nonaktif</span>
            </div>
            <span style="font-size: 11px; color: #9ca3af; font-weight: 400"
              >Suara tick saat mengetik input</span
            >
            <button type="button" class="ep-snd-pick" @click="soundModal = 'typing'">
              Suara: {{ soundLabel('typing') }} <span aria-hidden="true">›</span>
            </button>
          </div>
          <button
            class="ep-toggle"
            :class="{ 'ep-toggle-on': store.soundTypingAktif }"
            style="flex-shrink: 0; margin-left: auto"
            @click="store.soundTypingAktif = !store.soundTypingAktif"
          >
            <span class="ep-toggle-knob"></span>
          </button>
        </div>
      </div>

      <!-- ── BACKGROUND COVER (editor 1) — dibuka dari baris "Background Cover" di section Opening ── -->
      <PageBgModal
        v-if="!isPageType"
        v-model:open="bgcOpen"
        fx
        hide-apply-all
        show-save
        :page="bgcPage"
        @set-fx="bgcFx"
        @pick-slide="bgcPickSlide"
        @remove-slide="bgcRemoveSlide"
        @pick-custom="bgcPick"
        @use-main="bgcUseMain"
        @use-custom="bgcUseCustom"
        @remove-custom="bgcRemove"
        @save="bgcSave"
      />
      <MediaPicker v-if="!isPageType" v-model:open="bgcPickerOpen" :multiple="bgcTarget === 'slide'" :max="bgcMax" @select="bgcPicked" @select-many="bgcPickedMany" />

      <ColorCustomModal v-if="!isPageType" v-model:open="colorOpen" @save="simpanWarna" />

      <!-- ── WATERMARK — satu kartu, dipakai di Editor 1 & Editor 2 ── -->
      <section class="ep-wm-section" aria-labelledby="ep-wm-title">
        <div class="ep-wm-head">
          <span class="ep-wm-ico" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
          </span>
          <div class="ep-wm-head-text">
            <h3 id="ep-wm-title" class="ep-wm-title">Watermark</h3>
            <p class="ep-wm-sub">Tanda Velluna yang tampil di undangan Anda.</p>
          </div>
        </div>

        <ul class="ep-wm-list">
          <li class="ep-wm-row">
            <div class="ep-wm-row-main">
              <span class="ep-wm-name">Logo Velluna</span>
              <span class="ep-wm-desc">Logo kecil di undangan</span>
            </div>
            <span class="ep-wm-pill" :class="store.showLogoWatermark ? 'ep-wm-pill--on' : 'ep-wm-pill--off'">
              {{ store.showLogoWatermark ? "Tampil" : "Tidak tampil" }}
            </span>
            <button
              v-if="accountStore.currentUser?.role === 'admin'"
              type="button"
              class="ep-toggle"
              :class="{ 'ep-toggle-on': store.showLogoWatermark }"
              :aria-pressed="!!store.showLogoWatermark"
              aria-label="Tampilkan watermark logo"
              @click="toggleWatermark('logo')"
            >
              <span class="ep-toggle-knob"></span>
            </button>
            <a
              v-else-if="store.showLogoWatermark"
              :href="waHapusLogoUrl"
              target="_blank"
              rel="noopener"
              class="ep-wm-hapus-btn"
            >Hapus</a>
          </li>

          <li class="ep-wm-row">
            <div class="ep-wm-row-main">
              <span class="ep-wm-name">Nama musik</span>
              <span class="ep-wm-desc">Judul lagu yang sedang diputar</span>
            </div>
            <span class="ep-wm-pill" :class="store.showMusikWatermark ? 'ep-wm-pill--on' : 'ep-wm-pill--off'">
              {{ store.showMusikWatermark ? "Tampil" : "Tidak tampil" }}
            </span>
            <button
              v-if="accountStore.currentUser?.role === 'admin'"
              type="button"
              class="ep-toggle"
              :class="{ 'ep-toggle-on': store.showMusikWatermark }"
              :aria-pressed="!!store.showMusikWatermark"
              aria-label="Tampilkan watermark nama musik"
              @click="toggleWatermark('musik')"
            >
              <span class="ep-toggle-knob"></span>
            </button>
            <a
              v-else-if="store.showMusikWatermark"
              :href="waHapusMusikUrl"
              target="_blank"
              rel="noopener"
              class="ep-wm-hapus-btn"
            >Hapus</a>
          </li>
        </ul>

        <p
          v-if="accountStore.currentUser?.role !== 'admin' && (store.showLogoWatermark || store.showMusikWatermark)"
          class="ep-wm-note"
        >
          Tombol Hapus membuka WhatsApp admin untuk memproses permintaan Anda.
        </p>
      </section>

      <!-- ── HUBUNGI ADMIN ── -->
      <div class="ep-admin-bar">
        <a
          href="https://wa.me/628123456789"
          target="_blank"
          class="ep-admin-btn"
        >
          Hubungi Admin
        </a>
      </div>
      </div>
      </Teleport>
    </div>
    <!-- /ep-body -->

    <!-- ══ BOTTOM NAV EDITOR (mobile) ══ -->
    <NavEditorBottom v-if="!pageLoading" :items="bottomNavItems" :desktop-top="desktopTop" :elements="railElements" :utility="railUtility" @navigate="onBottomNav" @add="onRailAdd" />
    <!-- Pilih layout halaman: tombol "Layout" langsung membuka modal "Pilih Layout Halaman" (trigger bawaan disembunyikan) -->
    <LayoutPicker
      v-if="veLayoutKey"
      ref="veLpRef"
      :key="`lp-${veLayoutKey}`"
      class="ve-lp-hidden"
      :options="[]"
      :templates="templatesFor(veLayoutKey)"
      :model-value="secLayout(veLayoutKey)"
      :section="veLayoutKey"
      @update:model-value="setSecLayout(veLayoutKey, $event)"
    />
    <!-- Menu "Tambah" editor 1: elemen saja (tanpa halaman) -->
    <Teleport to="body">
      <Transition name="ve-addm">
        <div v-if="veAddOpen" class="ve-addm-bg" @click.self="veAddOpen = false">
          <div class="ve-addm" role="menu" aria-label="Tambah elemen">
            <button type="button" role="menuitem" @click="pickVeLayout">
              <UIcon name="i-lucide-layout-template" /><span>Layout</span>
            </button>
            <button v-for="it in VE_ADD_ITEMS" :key="it.k" type="button" role="menuitem" @click="pickVeAdd(it.k)">
              <UIcon :name="it.icon" /><span>{{ it.label }}</span>
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <GiftTypePicker v-model:open="veGiftOpen" :data="store.undangan" @select="pickVeGift" />
    <UModal
      v-model:open="soonOpen"
      title="Elemen lainnya"
      :ui="{
        overlay: '!z-[100040]',
        content: '!z-[100041] w-[calc(100vw-24px)] max-w-[380px] mx-auto my-auto rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
        title: '!text-[#1a2e45] dark:!text-[#1a2e45]',
        body: '!p-4'
      }"
    >
      <template #body>
        <div style="text-align:center;padding:8px 4px 4px">
          <div style="font-size:40px;line-height:1">🚧</div>
          <p style="margin:10px 0 4px;font-size:16px;font-weight:700;color:#1a2e45">Segera hadir</p>
          <p style="margin:0 0 14px;font-size:13px;color:#64748b">Elemen lainnya sedang kami siapkan. Nantikan ya!</p>
          <button type="button" style="width:100%;min-height:44px;border-radius:12px;background:#0f766e;color:#fff;font-weight:700;font-size:14px" @click="soonOpen = false">Oke, mengerti</button>
        </div>
      </template>
    </UModal>

    <!-- ══ PREVIEW MODE: dibuka di tab baru via /preview/[slug] ══ -->

    <!-- ══════════════════════════════════════════════
         MODALS NUXT UI
    ══════════════════════════════════════════════ -->

    <!-- ── MODAL: RSVP Settings ── -->
    <UModal v-model:open="rsvpOpen" title="RSVP Settings" :ui="modalUiCenter">
      <template #body>
        <div class="modal-body-pad">
          <!-- Toggle Fitur RSVP -->
          <div
            class="modal-toggle-row"
            style="
              border: 1.5px solid #7ecec4;
              border-radius: 12px;
              padding: 12px 16px;
              margin-bottom: 20px;
            "
          >
            <div>
              <span class="modal-row-label">Fitur RSVP</span>
              <span
                class="ep-badge-aktif"
                v-if="store.rsvpAktif"
                style="margin-left: 8px"
                >Aktif</span
              >
              <span class="ep-badge-nonaktif" v-else style="margin-left: 8px"
                >Nonaktif</span
              >
            </div>
            <button
              class="ep-toggle"
              @click="store.setRsvpAktif(!store.rsvpAktif)"
              :class="{ 'ep-toggle-on': store.rsvpAktif }"
            >
              <span class="ep-toggle-knob"></span>
            </button>
          </div>

          <p class="modal-section-label">Kolom Inputan</p>
          <p class="modal-section-sub">
            Atur kolom inputan yang ingin ditampilkan
          </p>

          <!-- RSVP Fields -->
          <div class="rsvp-fields-list">
            <div
              v-for="field in store.rsvpFields"
              :key="field.key"
              class="rsvp-field-row-wrap"
            >
              <!-- Row utama -->
              <div class="rsvp-field-row">
                <span class="rsvp-field-name">{{ field.label }}</span>
                <div class="rsvp-field-actions">
                  <button
                    class="ep-toggle ep-toggle-sm"
                    :class="{ 'ep-toggle-on': field.active }"
                    @click="toggleRsvpField(field)"
                  >
                    <span class="ep-toggle-knob"></span>
                  </button>
                  <button
                    class="ep-edit-btn"
                    :class="{
                      'ep-edit-btn-active': expandedRsvpKey === field.key,
                    }"
                    @click="toggleExpandRsvp(field.key)"
                  >
                    <svg
                      width="12"
                      height="12"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2.5"
                    >
                      <path
                        d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                      />
                      <path
                        d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Expand: form lengkap per field -->
              <div
                v-if="expandedRsvpKey === field.key"
                class="rsvp-field-expand"
              >
                <!-- Label -->
                <div class="rsvp-expand-group">
                  <label class="rsvp-expand-label">Label</label>
                  <input
                    class="modal-input"
                    v-model="field.label"
                    placeholder="Nama label..."
                    @input="saveRsvpFields(field)"
                  />
                </div>

                <!-- Value / Default — khusus kehadiran: select option -->
                <div class="rsvp-expand-group" v-if="field.key === 'kehadiran'">
                  <label class="rsvp-expand-label">Pilihan Kehadiran</label>
                  <div class="rsvp-options-list">
                    <div
                      v-for="(opt, idx) in field.options || [
                        'Hadir',
                        'Tidak Hadir',
                        'Mungkin Hadir',
                      ]"
                      :key="idx"
                      class="rsvp-option-item"
                    >
                      <input
                        class="modal-input rsvp-option-input"
                        :value="opt"
                        @input="
                          updateRsvpOption(field, idx, $event.target.value)
                        "
                        :placeholder="'Opsi ' + (idx + 1)"
                      />
                      <button
                        class="rsvp-option-del"
                        @click="removeRsvpOption(field, idx)"
                        v-if="(field.options || []).length > 1"
                        title="Hapus opsi"
                      >
                        ✕
                      </button>
                    </div>
                    <button
                      class="rsvp-add-option-btn"
                      @click="addRsvpOption(field)"
                    >
                      + Tambah Opsi
                    </button>
                  </div>
                  <label class="rsvp-expand-label" style="margin-top: 10px"
                    >Default Terpilih</label
                  >
                  <select
                    class="modal-input modal-select"
                    v-model="field.defaultValue"
                    @change="saveRsvpFields(field)"
                  >
                    <option value="">— Tidak ada default —</option>
                    <option
                      v-for="opt in field.options || [
                        'Hadir',
                        'Tidak Hadir',
                        'Mungkin Hadir',
                      ]"
                      :key="opt"
                      :value="opt"
                    >
                      {{ opt }}
                    </option>
                  </select>
                </div>

                <!-- Value — khusus jumlah: number + maxTamu -->
                <div
                  class="rsvp-expand-group"
                  v-else-if="field.key === 'jumlah'"
                >
                  <label class="rsvp-expand-label">Value Default</label>
                  <input
                    class="modal-input"
                    type="number"
                    min="1"
                    :max="field.maxTamu || 10"
                    v-model="field.defaultValue"
                    placeholder="Contoh: 2"
                    @input="saveRsvpFields(field)"
                  />
                  <label class="rsvp-expand-label" style="margin-top: 10px"
                    >Maksimal Tamu</label
                  >
                  <input
                    class="modal-input"
                    type="number"
                    min="1"
                    max="100"
                    v-model.number="field.maxTamu"
                    placeholder="Contoh: 5"
                    @input="saveRsvpFields(field)"
                  />
                </div>

                <!-- Value — field lainnya: text biasa -->
                <div class="rsvp-expand-group" v-else>
                  <label class="rsvp-expand-label">Value Default</label>
                  <input
                    class="modal-input"
                    v-model="field.defaultValue"
                    :placeholder="field.placeholder || 'Nilai default...'"
                    @input="saveRsvpFields(field)"
                  />
                </div>

                <!-- Wajib Diisi -->
                <div class="rsvp-expand-group">
                  <label class="rsvp-expand-label">Wajib Diisi</label>
                  <select
                    class="modal-input modal-select"
                    v-model="field.required"
                    @change="saveRsvpFields(field)"
                  >
                    <option :value="true">Ya</option>
                    <option :value="false">Tidak</option>
                  </select>
                </div>

                <!-- Read Only -->
                <div class="rsvp-expand-group">
                  <label class="rsvp-expand-label">Read Only</label>
                  <select
                    class="modal-input modal-select"
                    v-model="field.readOnly"
                    @change="saveRsvpFields(field)"
                  >
                    <option :value="false">Tidak</option>
                    <option :value="true">Ya</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-primary" @click="rsvpOpen = false"
            >Simpan Perubahan</UButton
          >
        </div>
      </template>
    </UModal>

    <!-- ── MODAL: Pengaturan ── -->
    <UModal v-model:open="pengaturanOpen" title="Pengaturan" :ui="modalUiCenter">
      <template #body>
        <div class="modal-body-pad">
          <!-- Form Fields -->
          <div class="modal-field-group">
            <label class="modal-field-label">Judul (WA & Preview)</label>
            <p style="font-size: 12px; color: #888; margin: 2px 0 6px 0">
              Muncul di topbar editor, thumbnail WhatsApp, dan daftar undangan.
              <strong style="color: #e53e3e">Tidak terhubung ke konten tema/cover undangan.</strong>
            </p>
            <input
              class="modal-input"
              v-model="store.undangan.judulPengaturan"
              placeholder="Contoh: The Wedding Of Adam & Hawa"
            />
          </div>
          <div class="modal-field-group">
            <label class="modal-field-label">Link Undangan (slug)</label>
            <div class="domain-input-wrap">
              <span class="domain-prefix">playmoment.id/</span>
              <input
                class="modal-input domain-input"
                v-model="store.undangan.domain"
                placeholder="abu-dan-faizah"
                @input="syncPublicSlugFromDomain"
              />
            </div>
          </div>
          <div class="modal-field-group">
            <label class="modal-field-label">Tgl Acara Utama</label>
            <p style="font-size: 12px; color: #888; margin: 2px 0 6px 0">
              Dipakai untuk daftar undangan &amp; dashboard admin.
              <strong style="color: #e53e3e">Tidak terhubung ke teks tanggal di tema/cover undangan.</strong>
            </p>
            <input class="modal-input" type="date" v-model="store.undangan.tglAcaraUtama" />
          </div>
          <div class="modal-field-group">
            <label class="modal-field-label">Waktu Acara Utama</label>
            <input class="modal-input" type="time" v-model="store.undangan.waktuAcaraUtama" />
          </div>
          <div class="modal-field-group">
            <label class="modal-field-label">Zona Waktu</label>
            <select class="modal-input" v-model="store.undangan.zonaWaktuAcara">
              <option value="">Pilih...</option>
              <option value="WIB">WIB (Waktu Indonesia Barat)</option>
              <option value="WITA">WITA (Waktu Indonesia Tengah)</option>
              <option value="WIT">WIT (Waktu Indonesia Timur)</option>
            </select>
          </div>
          <div :ref="(el) => (extraEl = el)" class="pg-extra" />
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-primary" @click="simpanPengaturan"
            >Simpan Perubahan</UButton
          >
        </div>
      </template>
    </UModal>

    <!-- ── MODAL: Music ── -->
    <UModal v-model:open="musikOpen" title="Musik Undangan" :ui="modalUiCenter">
      <template #body>
        <div class="mz">
          <!-- Status & saklar musik -->
          <div class="mz-status" :class="{ off: !store.musikAktif }">
            <span class="mz-status-ico" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
            </span>
            <span class="mz-status-txt">
              <span class="mz-status-label">{{ store.musikAktif ? "Musik latar aktif" : "Musik latar nonaktif" }}</span>
              <span class="mz-status-now">{{ store.musikAktif ? (store.undangan.musik || "Belum memilih lagu") : "Tidak ada musik yang diputar" }}</span>
            </span>
            <button
              type="button"
              class="ep-toggle"
              :class="{ 'ep-toggle-on': store.musikAktif }"
              :aria-pressed="store.musikAktif"
              aria-label="Aktifkan musik latar"
              @click="store.musikAktif = !store.musikAktif"
            >
              <span class="ep-toggle-knob"></span>
            </button>
          </div>

          <!-- Pencarian -->
          <label class="mz-search">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            <input v-model="musikSearch" type="search" placeholder="Cari judul atau artis…" autocomplete="off" />
            <button v-if="musikSearch" type="button" class="mz-search-clear" aria-label="Hapus pencarian" @click.prevent="musikSearch = ''">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </label>
          <div class="mz-meta">
            <span>{{ musikSearch.trim() ? `${filteredLagu.length} hasil` : `${allLagu.length} lagu tersedia` }}</span>
            <span v-if="playingUrl" class="mz-meta-play">Sedang preview</span>
          </div>

          <!-- Daftar lagu -->
          <ul v-if="filteredLagu.length" class="mz-list">
            <li
              v-for="lagu in filteredLagu"
              :key="lagu.url || lagu.title"
              class="mz-item"
              :class="{ 'is-selected': store.undangan.musik === lagu.title }"
            >
              <button
                type="button"
                class="mz-play"
                :class="{ 'is-playing': playingUrl === lagu.url }"
                :aria-label="playingUrl === lagu.url ? `Jeda ${lagu.title}` : `Putar ${lagu.title}`"
                @click.stop="togglePlay(lagu)"
              >
                <svg v-if="playingUrl === lagu.url" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6a1 1 0 0 0 1.52.85l11-6.8a1 1 0 0 0 0-1.7l-11-6.8A1 1 0 0 0 8 5.2z" /></svg>
              </button>
              <span class="mz-info">
                <span class="mz-title">{{ lagu.title }}</span>
                <span class="mz-sub">
                  <span v-if="playingUrl === lagu.url" class="mz-eq" aria-hidden="true"><i></i><i></i><i></i></span>
                  <template v-if="lagu.artis && lagu.artis !== '-'">{{ lagu.artis }}</template>
                  <template v-if="lagu.artis && lagu.artis !== '-' && lagu.durasi && lagu.durasi !== '-'"> · </template>
                  <template v-if="lagu.durasi && lagu.durasi !== '-'">{{ lagu.durasi }}</template>
                </span>
              </span>
              <button
                type="button"
                class="mz-pick"
                :class="{ 'is-active': store.undangan.musik === lagu.title }"
                @click="store.undangan.musik = lagu.title; store.undangan.musikUrl = lagu.url"
              >
                <svg v-if="store.undangan.musik === lagu.title" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
                {{ store.undangan.musik === lagu.title ? "Dipilih" : "Pilih" }}
              </button>
            </li>
          </ul>
          <div v-else class="mz-empty">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
            <p v-if="musikSearch.trim()">Tidak ada lagu untuk “{{ musikSearch }}”.</p>
            <p v-else>Belum ada musik. Upload di <strong>Admin → Kelola Asset</strong>.</p>
          </div>

          <button v-if="!musikSearch.trim() && visibleCount < allLagu.length" type="button" class="mz-more" @click="loadMoreMusik">
            Tampilkan lebih banyak ({{ allLagu.length - visibleCount }})
          </button>
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-cancel" as="a" :href="waCustomMusikUrl" target="_blank" rel="noopener" icon="i-lucide-music-4">Custom Musik</UButton>
          <UButton class="btn-footer-primary" @click="musikOpen = false">Selesai</UButton>
        </div>
      </template>
    </UModal>

    <!-- ── MODAL: Pilih suara (Sound Effect / Sound Typing). Pilihan langsung tersimpan, tidak perlu tombol simpan ── -->
    <UModal v-model:open="soundModalOpen" :title="soundModal === 'typing' ? 'Pilih Sound Typing' : 'Pilih Sound Effect'" :ui="modalUi">
      <template #body>
        <div class="snd-list" role="radiogroup" :aria-label="soundModal === 'typing' ? 'Pilihan sound typing' : 'Pilihan sound effect'">
          <div
            v-for="o in soundOptions"
            :key="o.value"
            class="snd-item"
            :class="{ on: soundPick(store, soundModal) === o.value }"
          >
            <button type="button" class="snd-main" role="radio" :aria-checked="soundPick(store, soundModal) === o.value" @click="chooseSound(o.value)">
              <span class="snd-radio" aria-hidden="true"></span>
              <span class="snd-txt">
                <span class="snd-name">{{ o.label }}</span>
                <span class="snd-desc">{{ o.desc }}</span>
              </span>
            </button>
            <button type="button" class="snd-play" :aria-label="`Dengar ${o.label}`" @click="previewSound(o.value)">▶</button>
          </div>
          <p v-if="(soundModal === 'typing' ? !store.soundTypingAktif : !store.soundEffectAktif)" class="snd-off">
            Suara ini sedang nonaktif. Pilihan tetap tersimpan, aktifkan saklarnya agar terdengar di undangan.
          </p>
        </div>
      </template>
    </UModal>

    <!-- ── MODAL: Elemen yang dihapus → kembalikan ── -->
    <UModal v-model:open="hiddenOpen" title="Elemen yang Dihapus" :ui="modalUi">
      <template #body>
        <div class="modal-body-pad">
          <p v-if="!hiddenList.length" class="sec-form-hint">Tidak ada elemen yang dihapus.</p>
          <div v-for="[key, label] in hiddenList" :key="key" class="hidden-el-row">
            <span class="hidden-el-name">{{ label }}</span>
            <button type="button" class="hidden-el-btn" @click="restoreEl(key)">Kembalikan</button>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-cancel" @click="hiddenOpen = false">Tutup</UButton>
          <UButton v-if="hiddenList.length" class="btn-footer-primary" @click="restoreAllEls">Kembalikan semua</UButton>
        </div>
      </template>
    </UModal>

    <!-- ── MODAL: Edit Field Text ── -->
    <UModal
      v-model:open="fieldEditOpen"
      :title="activeField?.label || 'Edit'"
      :ui="modalUi"
    >
      <template #body>
        <div class="modal-body-pad">
          <p class="fe-help">Ubah teksnya lalu ketuk <b>Simpan</b>. Hasilnya langsung tampil di undanganmu.</p>
          <label v-if="activeField?._link" class="modal-field-label">Label / teks tombol</label>
          <textarea
            v-if="activeField"
            ref="fieldInputEl"
            class="modal-textarea"
            v-model="fieldValue"
            :rows="activeField.rows || 3"
            :placeholder="activeField.placeholder || activeField.label"
            :enterkeyhint="(activeField.rows || 3) <= 2 ? 'done' : 'enter'"
            @keydown.enter.exact="onFieldEnter"
            @keydown.ctrl.enter.prevent="saveFieldValue"
            @keydown.meta.enter.prevent="saveFieldValue"
          ></textarea>
          <div v-if="activeField" class="fe-meta">
            <span>{{ String(fieldValue || "").length }} karakter</span>
            <button v-if="fieldEdited" type="button" class="fe-reset" @click="fieldValue = fieldOrig">↺ Kembalikan teks awal</button>
          </div>
          <div v-if="activeField?._link" class="modal-field-group" style="margin-top: 12px">
            <label class="modal-field-label">{{ activeField._link.label }}</label>
            <input
              class="modal-input"
              type="url"
              inputmode="url"
              v-model="linkValue"
              :placeholder="activeField._link.placeholder"
            />
          </div>
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-stack">
          <div class="modal-footer-btns">
            <UButton class="btn-footer-cancel" @click="fieldEditOpen = false"
              >Batal</UButton
            >
            <UButton class="btn-footer-primary" @click="saveFieldValue"
              >Simpan</UButton
            >
          </div>
          <button
            v-if="activeField?._remove"
            type="button"
            class="btn-remove-el"
            style="margin-top: 0"
            @click="removeActiveField"
          >
            🗑 Hapus bagian ini
          </button>
        </div>
      </template>
    </UModal>

    <!-- ══ MODAL: Media upload (dari tombol Upload ke Media) ══ -->
    <UModal v-model:open="mediaUploadOnly" title="Media" :ui="modalUi">
      <template #body>
        <div class="media-modal-body">
          <div class="media-tabs">
            <button class="media-tab-btn media-tab-active">Gallery</button>
          </div>
          <div class="media-grid-wrap">
            <label class="media-upload-slot">
              <svg
                width="28"
                height="28"
                fill="none"
                viewBox="0 0 24 24"
                stroke="#9ca3af"
                stroke-width="1.5"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                multiple
                class="img-file-input"
                @change="onMediaMultiUpload"
              />
            </label>
            <!-- Loading indicator -->
            <div v-if="isUploading" class="media-loading-item">
              <div class="media-loading-spinner"></div>
              <span>Uploading...</span>
            </div>
            <div
              v-for="(img, i) in mediaGallery"
              :key="i"
              class="media-grid-item"
              :class="{ 'is-landscape': imageOrientations[img.url] }"
            >
              <img
                :src="img.url"
                :alt="img.name"
                @load="onImgLoad($event, img.url)"
              />
              <button class="media-delete-btn" @click.stop="deleteMediaItem(i)">
                <svg
                  width="13"
                  height="13"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="white"
                  stroke-width="2.5"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
            <div v-if="mediaGallery.length === 0" class="media-empty">
              <p>Belum ada foto. Upload di atas.</p>
            </div>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-primary" @click="mediaUploadOnly = false"
            >Selesai</UButton
          >
        </div>
      </template>
    </UModal>

    <!-- ══ MODAL: Media (tampilan sama dengan editor halaman) ══ -->
    <MediaPicker
      v-model:open="galleryMediaOpen"
      multiple
      :max="galleryMediaMax"
      deletable
      @select="onGalleryPicked"
      @select-many="onGalleryPickedMany"
    />
    <MediaPicker v-model:open="imageModalOpen" deletable @select="onImagePicked" />

    <!-- ── MODAL: Tutorial (pilih topik → tutorial interaktif menyorot objek di layar) ── -->
    <UModal v-model:open="tutorialOpen" title="Tutorial" :ui="modalUiCenter">
      <template #body>
        <div class="modal-body-pad">
          <p class="tutorial-intro">Pilih topik. Layar akan menuntunmu langkah demi langkah sambil menunjukkan bagian yang dimaksud.</p>
          <div class="tutorial-list">
            <button v-for="t in tourTopics" :key="t.key" type="button" class="tutorial-item tutorial-topic" @click="startTour(t.key)">
              <div class="tutorial-num"><UIcon :name="t.icon" /></div>
              <div class="tutorial-topic-text">
                <p class="tutorial-title">{{ t.title }}</p>
                <p class="tutorial-desc">{{ t.desc }}</p>
              </div>
              <UIcon name="i-lucide-chevron-right" class="tutorial-chev" />
            </button>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-primary" @click="tutorialOpen = false">Tutup</UButton>
        </div>
      </template>
    </UModal>

    <EditorTour :topic="activeTour" :type="isPageType ? 'page' : 'scroll'" @close="onTourClose" />

    <!-- ── MODAL: Perpanjang ── -->
    <UModal
      v-model:open="perpanjangOpen"
      title="Perpanjang Undangan"
      :ui="modalUi"
    >
      <template #body>
        <div class="modal-body-pad">
          <!-- Info aktif saat ini -->
          <div class="perpanjang-info-card">
            <div class="perpanjang-info-row">
              <span class="perpanjang-info-label">Masa Aktif Akun</span>
              <ClientOnly fallback="-">
                <span
                  class="perpanjang-info-val"
                  :style="{ color: isAkunExpired ? '#e53e3e' : '' }"
                >
                  {{ masaAktifAkun }}
                </span>
              </ClientOnly>
            </div>
            <div class="perpanjang-info-row" style="margin-top: 6px">
              <span class="perpanjang-info-label">Status</span>
              <ClientOnly>
                <span class="ep-badge-aktif" v-if="!isAkunExpired">Aktif</span>
                <span class="ep-badge-nonaktif" v-else>Berakhir</span>
              </ClientOnly>
            </div>
          </div>

          <p class="modal-section-label" style="margin-bottom: 12px">
            Pilih Paket Perpanjangan
          </p>

          <!-- Pilihan paket -->
          <div class="perpanjang-paket-list">
            <button
              v-for="paket in perpanjangPaketList"
              :key="paket.id"
              class="perpanjang-paket-card"
              :class="{ 'perpanjang-paket-active': selectedPaket === paket.id }"
              @click="selectedPaket = paket.id"
            >
              <div class="perpanjang-paket-left">
                <div class="perpanjang-paket-check">
                  <svg
                    v-if="selectedPaket === paket.id"
                    width="14"
                    height="14"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="3"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <div>
                  <p class="perpanjang-paket-nama">{{ paket.nama }}</p>
                  <p class="perpanjang-paket-durasi">{{ paket.durasi }}</p>
                </div>
              </div>
              <div class="perpanjang-paket-harga">
                <span v-if="paket.diskon" class="perpanjang-paket-coret"
                  >Rp {{ paket.hargaAsli }}</span
                >
                <span class="perpanjang-paket-price">Rp {{ paket.harga }}</span>
              </div>
              <span v-if="paket.label" class="perpanjang-paket-badge">{{
                paket.label
              }}</span>
            </button>
          </div>

          <!-- Metode Pembayaran -->
          <p
            class="modal-section-label"
            style="margin-bottom: 12px; margin-top: 20px"
          >
            Metode Pembayaran
          </p>
          <div class="perpanjang-payment-list">
            <button
              v-for="pm in paymentMethods"
              :key="pm.id"
              class="perpanjang-payment-item"
              :class="{
                'perpanjang-payment-active': selectedPayment === pm.id,
              }"
              @click="selectedPayment = pm.id"
            >
              <div class="perpanjang-payment-check">
                <svg
                  v-if="selectedPayment === pm.id"
                  width="12"
                  height="12"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <span class="perpanjang-payment-nama">{{ pm.nama }}</span>
            </button>
          </div>

          <!-- Total -->
          <div class="perpanjang-total-row">
            <span class="perpanjang-total-label">Total Pembayaran</span>
            <span class="perpanjang-total-val"
              >Rp {{ selectedPaketData?.harga || "0" }}</span
            >
          </div>
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-cancel" @click="perpanjangOpen = false"
            >Batal</UButton
          >
          <UButton class="btn-footer-primary" @click="konfirmasiPerpanjang"
            >Simpan</UButton
          >
        </div>
      </template>
    </UModal>

    <!-- ── MODAL: Kirim Undangan ── -->
    <UModal v-model:open="kirimOpen" title="Kirim Undangan" :ui="{ content: 'w-[calc(100vw-32px)] max-w-[540px] mx-auto rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200' }">
      <template #body>
        <div class="kx-scroll">
          <KirimOverview :k="kirimApi" :title="store.undangan.judul || 'Undangan Digital'" />

          <!-- Daftar tamu + alat kirim (komponen bersama dengan halaman Kirim) -->
          <input ref="importInput" type="file" accept=".csv,.txt,.xlsx,.xls" style="display: none" @change="handleImportFile" />
          <KirimGuestList :k="kirimApi" @import="triggerImport" />
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-primary" @click="kirimOpen = false">Tutup</UButton>
        </div>
      </template>
    </UModal>

    <!-- ── MODAL: Tambah Tamu (Nested) ── -->
    <UModal v-model:open="tamuModalOpen" :title="editingTamuId ? 'Edit Tamu' : 'Tambah Tamu'" :ui="modalUiCenter">
      <template #body>
        <div class="modal-body-pad" style="max-height: min(60dvh, 500px); overflow-y: auto;">
          <p class="kirim-modal-desc" style="font-size: 12px; color: #6b7280; line-height: 1.5; margin: 0 0 14px;">
            Isi data tamu seperti form RSVP. Kehadiran dan jumlah tamu akan diisi tamu saat membuka undangan.
          </p>
          <div
            v-for="field in tamuFormFields"
            :key="field.key"
            class="kirim-form-field"
            style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px;"
          >
            <label style="font-size: 12px; font-weight: 700; color: #1a2e45;">
              {{ field.label }}
              <span v-if="field.required" class="kirim-required" style="color: #dc2626;">*</span>
            </label>
            <input
              v-if="field.key !== 'ucapan'"
              v-model="tamuForm[field.key]"
              type="text"
              class="modal-input"
              :placeholder="field.placeholder || field.label"
              :required="field.required"
            />
            <textarea
              v-else
              v-model="tamuForm[field.key]"
              class="modal-textarea"
              rows="3"
              :placeholder="field.placeholder || field.label"
              :required="field.required"
            />
          </div>
          <p v-if="!tamuFormFields.length" class="kirim-modal-desc">
            Tidak ada kolom tamu aktif. Aktifkan kolom di pengaturan RSVP.
          </p>
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns">
          <UButton class="btn-footer-cancel" @click="closeTamuModal">Batal</UButton>
          <UButton class="btn-footer-primary" @click="submitTamuForm">Simpan Tamu</UButton>
        </div>
      </template>
    </UModal>

    <!-- ── MODAL: Edit Template Pesan (Nested) ── -->
    <UModal v-model:open="templateModalOpen" title="Edit Template Pesan" :ui="modalUiCenter">
      <template #body>
        <div class="modal-body-pad" style="max-height: min(65dvh, 500px); overflow-y: auto;">
          <p class="kirim-hint" style="font-size: 12px; color: #6b7280; margin: 0 0 8px;">
            Gunakan <code>{nama_tamu}</code> dan <code>{link_undangan}</code> sebagai placeholder.
          </p>
          <textarea v-model="templatePesan" class="modal-textarea" rows="8" style="margin-bottom: 12px;" />
          <p class="kirim-modal-label" style="font-size: 12px; font-weight: 700; color: #1a2e45; margin: 12px 0 8px;">Preview pesan</p>
          <div class="kirim-pesan-preview" style="background: #f8fafc; border: 1px solid #edf2f7; border-radius: 10px; padding: 12px; font-size: 12px; color: #374151; line-height: 1.7;" v-html="templatePreview" />
        </div>
      </template>
      <template #footer>
        <div class="modal-footer-btns" style="display: flex; gap: 8px; width: 100%;">
          <UButton class="btn-footer-cancel" style="flex: 1;" @click="resetTemplate">Reset Default</UButton>
          <UButton class="btn-footer-cancel" style="flex: 1;" @click="closeTemplateModal">Batal</UButton>
          <UButton class="btn-footer-primary" style="flex: 1;" @click="saveTemplateModal">Simpan</UButton>
        </div>
      </template>
    </UModal>
  </div>

  <!-- ══ TOAST — Teleport ke body supaya tidak tertimpa overlay modal ══ -->
  <Teleport to="body">
    <Transition name="toast-fade">
      <div
        v-if="showUploadSuccess"
        class="upload-success-toast"
        :class="toastType === 'error' ? 'upload-toast-error' : ''"
      >
        {{ toastMsg }}
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import logoEditor from "~/assets/images/logo-editor.png";
import EditorTopBar from "~/components/editor/EditorTopBar.vue";
import { useDesktopZoomGuard } from "~/composables/useDesktopZoomGuard";
import { useMediaQuery } from "@vueuse/core";
import { saveStatus } from "~/composables/useSaveStatus";
import { usePageHistory } from "~/composables/usePageHistory";
import {
  ref,
  computed,
  reactive,
  watch,
  nextTick,
  onMounted,
  onUnmounted,
  defineAsyncComponent,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import { useUndanganStore } from "@/stores/useUndanganStore";
import { useAccountStore } from "@/stores/useAccountStore";
import { useAssetStore } from "@/stores/useAssetStore";
import { TEMA_DEFAULT_COLORS } from "@/stores/useUndanganStore";
import { hydrateUndanganStoreFromEditor } from "~/composables/useInvitationEditorHydration";
import { supabase } from "~/lib/supabase";
import { useCustomerIdentity } from "~/composables/useCustomerIdentity";
import { useKirimUndangan } from "~/composables/useKirimUndangan";
import { useColorMode } from "#imports";
import { isPageTheme, getEditorType, editorFeatures } from "~/config/editor-types";
import Tema1 from "~/components/themes/Tema1.vue";
import SectionTemplate from "~/components/themes/SectionTemplate.vue";
import { addToVisible } from "~/composables/useSectionAdd";
import LayoutPicker from "~/components/themes/LayoutPicker.vue";
import GiftTypePicker from "~/components/editor/GiftTypePicker.vue";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import PageBgModal from "~/components/editor/PageBgModal.vue";
import NavEditorBottom from "~/components/editor/NavEditorBottom.vue";
import HistoryBar from "~/components/editor/HistoryBar.vue";
import { fillGallerySlots, gallerySlotRoom } from "~/utils/page-defaults";
import ColorCustomModal from "~/components/editor/ColorCustomModal.vue";
import { templatesFor, plainPage, isTplKey, effectiveLayout, quoteElements } from "~/utils/section-templates";
import * as soundLib from "~/utils/sound-presets";
const { EFFECT_SOUNDS, TYPING_SOUNDS, soundPick, setSoundPick, sharedAudioContext } = soundLib;
// nama fungsi bisa PlayEffect/PlayTyping atau playEffect/playTyping tergantung versi sound-presets.js
const playEffect = (...a) => (soundLib.PlayEffect || soundLib.playEffect)(...a);
const playTyping = (...a) => (soundLib.PlayTyping || soundLib.playTyping)(...a);
import { TOUR_TOPICS, TOUR_SEEN_KEY, topicsFor } from "~/config/editor-tours";
import { useLockPageZoom } from "~/composables/useLockPageZoom";
import KirimGuestList from "~/components/editor/KirimGuestList.vue";
import KirimOverview from "~/components/editor/KirimOverview.vue";

useLockPageZoom(); // cegah zoom browser menggeser topbar & bottom nav (zoom kanvas tetap jalan)

const kirimOpen = ref(false);
const kirimApi = useKirimUndangan();
const {
  editingTamuId,
  namaTamu,
  searchTamu,
  filterStatus,
  copied,
  selectedIds,
  tamuModalOpen,
  templateModalOpen,
  tamuForm,
  tamuFormFields,
  importInput,
  undanganLink,
  templatePesan,
  templatePreview,
  filteredTamu,
  tamuBelum,
  allFilteredSelected,
  copyLink,
  shareUndangan,
  openTamuModal,
  closeTamuModal,
  submitTamuForm,
  openTemplateModal,
  closeTemplateModal,
  saveTemplateModal,
  hapusTamu,
  hapusTerpilih,
  toggleSelect,
  toggleSelectAll,
  kirimKeTerpilih,
  kirimKeSatu,
  triggerImport,
  handleImportFile,
  resetTemplate,
  statusLabel,
  statusClass,
} = kirimApi;

// ── Store & Router
const store = useUndanganStore();
const accountStore = useAccountStore();

// ── FIX: paksa mode terang, jangan ikut dark mode sistem/browser
// (mencegah UButton, UModal, native <select>/<input type="color">, scrollbar
// dll otomatis ganti tampilan pas HP/browser user diset dark mode)
const colorMode = useColorMode();
colorMode.preference = "light";

// ── Link WA admin: request hapus watermark logo (dipakai customer)
const waHapusLogoUrl = computed(() => {
  const nama =
    store.undangan?.judul || store.undangan?.domain || store.slug || "-";
  const pesan = `Halo Admin Velluna, saya mau menghilangkan watermark logo di undangan saya "${nama}" (slug: ${store.slug || "-"}). Mohon info caranya.`;
  return `https://wa.me/628123456789?text=${encodeURIComponent(pesan)}`;
});

// ── Link WA admin: request hapus watermark nama musik (dipakai customer)
const waHapusMusikUrl = computed(() => {
  const nama =
    store.undangan?.judul || store.undangan?.domain || store.slug || "-";
  const pesan = `Halo Admin Velluna, saya mau menghilangkan watermark nama musik di undangan saya "${nama}" (slug: ${store.slug || "-"}). Mohon info caranya.`;
  return `https://wa.me/628123456789?text=${encodeURIComponent(pesan)}`;
});
// ── Link WA admin: request musik custom (lagu pilihan sendiri di luar daftar)
const waCustomMusikUrl = computed(() => {
  const nama = store.undangan?.judul || store.undangan?.domain || store.slug || "-";
  const pesan = `Halo Admin Velluna, saya mau pakai musik custom (lagu pilihan sendiri) di undangan saya "${nama}" (slug: ${store.slug || "-"}). Mohon info caranya.`;
  return `https://wa.me/628123456789?text=${encodeURIComponent(pesan)}`;
});
const assetStore = useAssetStore();
const route = useRoute();
const router = useRouter();

// ── Customer identity (masa aktif akun dari Supabase)
const { customerSource } = useCustomerIdentity();

const masaAktifAkun = computed(() => {
  const expiry = customerSource.value?.expiryDate;
  if (!expiry) return "-";
  const d = new Date(expiry);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});

const isAkunExpired = computed(() => {
  const expiry = customerSource.value?.expiryDate;
  if (!expiry) return false;
  return new Date(expiry) < new Date();
});

const isChildRoute = computed(() => {
  const slug = String(route.params.slug || "");
  if (!slug) return false;
  const base = `/edit-undangan/${slug}`;
  return route.path.startsWith(`${base}/`);
});

// ── Init dari route
onMounted(async () => {
  const editorId = route.params.slug || route.params.id || "";
  if (editorId) store.editorId = String(editorId);

  // Load data dari Supabase dulu sebelum hydrate
  // Tanpa ini getInvitationByEditorId() selalu null, store kosong, tidak bisa save
  await accountStore.loadAll();

  await hydrateUndanganStoreFromEditor(String(editorId));

  // Load assets from Supabase
  assetsLoading.value = true;
  await assetStore.loadAssets();
  assetsLoading.value = false;

  const domainRaw = store.undangan.domain?.trim();
  if (domainRaw && (domainRaw.includes("://") || domainRaw.includes("/"))) {
    store.undangan.domain = domainRaw
      .replace(/^https?:\/\/[^/]+\//, "")
      .replace(/^\//, "");
  }
  if (store.undangan.domain) store.slug = store.undangan.domain;

  const tema = route.query.tema || "";
  if (tema) {
    store.setTema(tema);
    const temaSlug = tema.startsWith("tema-")
      ? tema
      : tema.toLowerCase().replace(/\s+/g, "-");
    // Warna tema hanya dipasang kalau undangan belum pernah diubah warnanya. Kalau tidak, warna tersimpan
    // (termasuk yang dinonaktifkan = kosong) akan tertimpa warna bawaan tiap editor dibuka.
    const cc = store.customColors;
    const belumDiubah = cc.tombol === "#7ecec4" && cc.popup === "#1a2e45" && cc.efek === "#f472b6" && cc.border === "#1a2e45" && !cc._saved;
    if (belumDiubah) store.applyTemaColors(temaSlug);
  }

  // Init section states jika belum ada
  store.themeSections.forEach((sec) => {
    if (!store.sectionStates[sec.key]) {
      store.sectionStates[sec.key] = { active: true };
    }
  });

  // State customColors, rsvpFields, musikAktif, rsvpAktif, daftarTamu
  // sudah diinit di useUndanganStore.js — tidak perlu init ulang di sini

  // Semua data sudah siap — tampilkan editor
  pageLoading.value = false;
});

// Admin: toggle watermark → simpan langsung ke DB (customer langsung ikut berubah)
async function toggleWatermark(kind) {
  if (accountStore.currentUser?.role !== "admin") return;
  const key = kind === "logo" ? "showLogoWatermark" : "showMusikWatermark";
  const prev = store[key];
  store[key] = !prev;
  const ok = await accountStore.setWatermark(
    String(store.editorId),
    kind === "logo" ? { logo: store[key] } : { musik: store[key] },
  );
  if (!ok) store[key] = prev; // gagal simpan → kembalikan tampilan agar tidak menipu
}

// Debounce timer untuk auto-save
let _saveTimer = null;

watch(
  () => ({
    editorId: store.editorId,
    slug: store.slug,
    temaSlug: store.temaSlug,
    undangan: JSON.parse(JSON.stringify(store.undangan)),
    sectionContents: JSON.parse(JSON.stringify(store.sectionContents)),
    sectionStates: JSON.parse(JSON.stringify(store.sectionStates)),
    sectionOrder: [...store.sectionOrder],
    customColors: JSON.parse(JSON.stringify(store.customColors)),
    textColors: JSON.parse(JSON.stringify(store.textColors)),
    rsvpFields: JSON.parse(JSON.stringify(store.rsvpFields)),
    daftarTamu: JSON.parse(JSON.stringify(store.daftarTamu)),
    undanganAktif: store.undanganAktif,
    musikAktif: store.musikAktif,
    rsvpAktif: store.rsvpAktif,
    soundEffectAktif: store.soundEffectAktif,
    soundTypingAktif: store.soundTypingAktif,
    showLogoWatermark: store.showLogoWatermark,
    showMusikWatermark: store.showMusikWatermark,
  }),
  (snapshot) => {
    if (!snapshot.editorId) return;
    // Debounce 1.5 detik agar tidak flood Supabase setiap keystroke
    saveStatus.value = "pending";
    clearTimeout(_saveTimer);
    _saveTimer = setTimeout(() => {
      accountStore.saveEditorSnapshot(String(snapshot.editorId), snapshot);
    }, 1500);
  },
  { deep: true },
);

function persistEditorSnapshot() {
  if (!store.editorId) return;
  accountStore.saveEditorSnapshot(String(store.editorId), {
    editorId: store.editorId,
    slug: store.slug,
    temaSlug: store.temaSlug,
    undangan: JSON.parse(JSON.stringify(store.undangan)),
    sectionContents: JSON.parse(JSON.stringify(store.sectionContents)),
    sectionStates: JSON.parse(JSON.stringify(store.sectionStates)),
    sectionOrder: [...store.sectionOrder],
    customColors: JSON.parse(JSON.stringify(store.customColors)),
    textColors: JSON.parse(JSON.stringify(store.textColors)),
    rsvpFields: JSON.parse(JSON.stringify(store.rsvpFields)),
    daftarTamu: JSON.parse(JSON.stringify(store.daftarTamu)),
    musikAktif: store.musikAktif,
    rsvpAktif: store.rsvpAktif,
    undanganAktif: store.undanganAktif,
    soundEffectAktif: store.soundEffectAktif,
    soundTypingAktif: store.soundTypingAktif,
    showLogoWatermark: store.showLogoWatermark,
    showMusikWatermark: store.showMusikWatermark,
  });
}

// ── Tema component map
const temaMap = {
  "tema-1": defineAsyncComponent(() => import("@/components/themes/Tema1.vue")),
  "tema-2": defineAsyncComponent(() => import("@/components/themes/TemaPage.vue")),
  "tema-3": defineAsyncComponent(() => import("@/components/themes/Tema3.vue")),
  "tema-4": defineAsyncComponent(() => import("@/components/themes/Tema4.vue")),
};
const temaComponent = computed(
  () => temaMap[store.temaSlug] ?? temaMap["tema-1"],
);

// ── Modal UI config (Nuxt UI)
// HP (<768px): modal naik dari bawah sebagai bottom sheet (jempol mudah jangkau, keyboard tidak menutupi tombol).
// Desktop/tablet: tetap dialog di tengah. Tinggi pakai dvh supaya pas dengan toolbar browser HP yang naik-turun.
// Modal melayang di tengah (RSVP & Musik): di HP TIDAK menempel ke bawah
const modalUiCenter = {
  overlay: "!z-[100000]",
  content: "!z-[100001] w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[85dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  header: "max-md:!px-4 max-md:!py-3",
  body: "overflow-y-auto overscroll-contain",
  footer: "max-md:!pb-[calc(12px+env(safe-area-inset-bottom,0px))]",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]",
  description: "!text-slate-500 dark:!text-slate-500",
};
const modalUi = {
  overlay: "!z-[100000]",
  content:
    "!z-[100001] w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[85dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200 " +
    "max-md:!fixed max-md:!top-auto max-md:!bottom-0 max-md:!left-0 max-md:!right-0 max-md:!translate-x-0 max-md:!translate-y-0 " +
    "max-md:!w-full max-md:!max-w-none max-md:!mx-0 max-md:!my-0 max-md:max-h-[88dvh] max-md:!rounded-b-none max-md:rounded-t-2xl " +
    "max-md:shadow-[0_-8px_30px_rgba(15,23,42,.18)]",
  header: "max-md:!px-4 max-md:!py-3",
  body: "overflow-y-auto overscroll-contain",
  footer: "max-md:!pb-[calc(12px+env(safe-area-inset-bottom,0px))]",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]",
  description: "!text-slate-500 dark:!text-slate-500",
};

// ── Modal booleans
const rsvpOpen = ref(false);
const pageLoading = ref(true);
// "scroll" (Tema 1: daftar section) vs "page" (Tema 2: editor per halaman)
const isPageType = computed(() => isPageTheme(store.temaSlug));

// ── Editor visual (Tema 1): 2 halaman — Cover & Isi Undangan, klik objek → form edit ──
const isVisualType = computed(() => getEditorType(store.temaSlug) === "visual");
// Tema 1 hanya memakai tampilan DAFTAR (tanpa mockup visual) — diatur di config/editor-types.js (visualMode)
const visualModeOn = computed(() => editorFeatures(store.temaSlug).visualMode !== false);
const veListMode = ref(!editorFeatures(store.temaSlug).visualMode); // true = pakai daftar section
watch(() => store.temaSlug, () => { veListMode.value = !visualModeOn.value; }, { immediate: true });
// Section yang isinya dirender dari template (sama dengan isi modal Tema 1)
const TPL_SECTIONS = ["mempelai", "galeri", "acara", "lovestory", "rsvp", "gift", "dresscode", "maps", "rundown", "contact"];
// Judul modal per section (sama dengan header modal Tema 1: field & teks bawaan)
const MODAL_TITLE = {
  mempelai: ["judulModal", "Profil Mempelai"], acara: ["judulModal", "Acara"], lovestory: ["judul", "Love Story"],
  rsvp: ["judul", "Konfirmasi Kehadiran"], gift: ["judul", "Amplop Digital"], dresscode: ["judul", "Dress Code"],
  maps: ["judul", "Lokasi Acara"], rundown: ["judul", "Rundown Acara"], contact: ["judul", "Informasi Kontak"],
  galeri: ["judul", "Gallery"]
};
const modalTitle = (key) => store.sectionContents?.[key]?.[MODAL_TITLE[key]?.[0]] || MODAL_TITLE[key]?.[1] || key;
const modalTitleInput = (key) => store.sectionContents?.[key]?.[MODAL_TITLE[key]?.[0]] ?? MODAL_TITLE[key]?.[1] ?? "";
// Nama section di header daftar ikut judul modal kalau sudah diganti
function secDisplayName(sec) {
  if (!isVisualType.value || !MODAL_TITLE[sec.key]) return sec.name;
  const v = String(store.sectionContents?.[sec.key]?.[MODAL_TITLE[sec.key][0]] ?? "").trim();
  return v || sec.name;
}
function setModalTitle(key, v) {
  const [field] = MODAL_TITLE[key] || ["judul"];
  if (!store.sectionContents[key]) store.sectionContents[key] = {};
  store.sectionContents[key][field] = v;
}
// Layout section (template halaman) — sama seperti pemilih layout di modal Tema 1
const secLayout = (key) => effectiveLayout(key, store.sectionContents?.[key]?.layout || "");
function setSecLayout(key, v) {
  if (!store.sectionContents[key]) store.sectionContents[key] = {};
  const n = store.sectionContents[key];
  if (isTplKey(v)) {
    const t = templatesFor(key).find((x) => x.key === v);
    if (t && n.tpl?.key !== v) n.tpl = { key: v, page: plainPage(t, key, store.undangan, n, key === "mempelai" ? quoteElements(store) : null) };
  }
  n.layout = v;
}
const veActive = computed(() => isVisualType.value && !veListMode.value);
// Pindah visual ⇄ daftar → layar kembali ke awal area editor (bukan puncak halaman)
watch(veListMode, () => {
  if (typeof window === "undefined") return;
  nextTick(() => {
    const target = document.querySelector(".ve-wrap, .ve-list-head");
    if (!target) return;
    const bar = document.querySelector(".ep-topbar"); // topbar sticky jangan menutupi
    target.style.scrollMarginTop = `${(bar ? bar.getBoundingClientRect().height : 0) + 8}px`;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});
// Opening (welcome) & Penutup tidak dipakai di Tema 1 → tidak ditampilkan di daftar
const HIDDEN_LIST_SECTIONS = ["welcome", "penutup", "quotes"]; // quotes tampil & diedit di dalam Mempelai
const accSections = computed(() => {
  if (veActive.value) return veExtraSections.value;
  return isVisualType.value
    ? store.themeSections.filter((x) => !HIDDEN_LIST_SECTIONS.includes(x.key))
    : store.themeSections;
});
const vePage = ref("cover"); // "cover" | "isi"
// Section yang tidak punya objek klik di scene (isinya muncul di dalam modal lain)
// (Opening/Quotes/Penutup dihapus dari panel; teksnya diedit langsung di modal/preview)
const veExtraSections = computed(() => []);
// Daftar section yang bisa di-ON/OFF dari editor visual (hanya yang punya objek di tampilan Tema 1)
const veToggleOpen = ref(false);
const VE_TOGGLE_KEYS = ["opening", "mempelai", "acara", "maps", "lovestory", "galeri", "rsvp", "gift", "rundown", "dresscode", "contact"];
const veToggleSections = computed(() =>
  VE_TOGGLE_KEYS.map((k) => store.themeSections.find((x) => x.key === k)).filter(Boolean),
);
function onVisualEdit(key) {
  if (key === "musik") {
    musikOpen.value = true;
    return;
  }
  if (key === "rsvp-fields") {
    rsvpOpen.value = true;
    return;
  }
  const sec = store.themeSections.find((s) => s.key === key);
  if (sec) openSectionEdit(sec);
}
// Klik gambar di dalam modal Tema 1 → buka pemilih foto
// Klik teks di modal Tema 1 → buka modal "Edit Field Text"
function onVisualEditText(payload) {
  activeField.value = {
    label: payload.label || "Edit Teks",
    placeholder: payload.placeholder || "Tulis teks…",
    rows: payload.multiline ? 5 : 2,
    _commit: payload.commit,
    _link: payload.link || null,
    _remove: payload.remove || null,
  };
  fieldValue.value = payload.value ?? "";
  linkValue.value = payload.link?.value ?? "";
  fieldEditOpen.value = true;
}
// Hapus elemen (sebenarnya disembunyikan; bisa dikembalikan lewat tombol "Dihapus")
function removeActiveField() {
  const fd = activeField.value;
  if (!fd?._remove) return;
  if (!confirm("Hapus bagian ini dari undangan? Bisa dikembalikan lewat tombol \"Dihapus\".")) return;
  fd._remove();
  fieldEditOpen.value = false;
}
const hiddenOpen = ref(false);
const hiddenList = computed(() => Object.entries(store.sectionContents?.hiddenEls || {}));
function restoreEl(key) {
  if (store.sectionContents?.hiddenEls) delete store.sectionContents.hiddenEls[key];
  if (!hiddenList.value.length) hiddenOpen.value = false;
}
function restoreAllEls() {
  if (store.sectionContents) store.sectionContents.hiddenEls = {};
  hiddenOpen.value = false;
}
function onVisualEditImage(field) {
  const f = String(field || "");
  // Klik background cover (Tema 1) → buka editor background (Bg Utama / Bg Custom / overlay / slideshow), bukan langsung Media
  if (f === "fotoCouple") {
    bgcOpen.value = true;
    return;
  }
  if (f.startsWith("lovestory:")) {
    const idx = Number(f.split(":")[1]);
    const items = store.sectionContents?.lovestory?.items || [];
    openLoveStoryMedia(idx, items[idx]?.image_url || "");
    return;
  }
  if (f.startsWith("galeri:")) {
    openGalleryMedia(Number(f.split(":")[1]));
    return;
  }
  const label =
    {
      fotoBride: "Foto Mempelai Wanita",
      fotoGroom: "Foto Mempelai Pria",
      logoBank: "Logo Bank",
      dresscodeImage: "Foto Contoh Dresscode",
      fotoContact: "Foto Profil",
      fotoCouple: "Foto Couple (Cover)",
    }[f] || "Foto";
  openImageModal(f, store.undangan?.[f] || "", label);
}
const pengaturanOpen = ref(false);
const extraEl = shallowRef(null); // tempat isi "Ringkasan" di dalam modal Pengaturan
const extraWide = useMediaQuery("(min-width: 1024px)");
const musikOpen = ref(false);

// ── Pilihan suara (Sound Effect / Sound Typing) lewat modal ──
const soundModal = ref(""); // "" | "effect" | "typing"
const soundModalOpen = computed({
  get: () => !!soundModal.value,
  set: (v) => { if (!v) soundModal.value = ""; }
});
const soundOptions = computed(() => (soundModal.value === "typing" ? TYPING_SOUNDS : EFFECT_SOUNDS));
function soundLabel(which) {
  const list = which === "typing" ? TYPING_SOUNDS : EFFECT_SOUNDS;
  return list.find((o) => o.value === soundPick(store, which))?.label || "";
}
function previewSound(value) {
  const ctx = sharedAudioContext();
  if (soundModal.value === "typing") playTyping(ctx, value);
  else playEffect(ctx, value, "click");
}
function chooseSound(value) {
  setSoundPick(store, soundModal.value, value);
  previewSound(value);
}
const sectionEditOpen = ref(false);
const fieldEditOpen = ref(false);
const imageModalOpen = ref(false);
const tutorialOpen = ref(false);
// ── Tutorial interaktif (product tour) ──
const tourType = computed(() => (isPageType.value ? "page" : "scroll"));
const tourTopics = computed(() => topicsFor(tourType.value));
const activeTour = ref(null);
function startTour(key) {
  const t = tourTopics.value.find((x) => x.key === key);
  if (!t) return;
  tutorialOpen.value = false;
  setTimeout(() => { activeTour.value = t; }, 250); // tunggu modal pilihan tertutup
}
function onTourClose() {
  activeTour.value = null;
  try { localStorage.setItem(TOUR_SEEN_KEY(tourType.value), "1"); } catch { /* abaikan */ }
}
// Pertama kali pembuat undangan masuk editor → tutorial dasar otomatis berjalan
const { resetHistory } = usePageHistory();
watch(pageLoading, (loading) => {
  if (loading || typeof window === "undefined") return;
  setTimeout(resetHistory, 700);
  let seen = false;
  try { seen = !!localStorage.getItem(TOUR_SEEN_KEY(tourType.value)); } catch { seen = true; }
  if (seen) return;
  const t = TOUR_TOPICS.find((x) => x.auto && x.types.includes(tourType.value));
  if (t) setTimeout(() => { if (!activeTour.value) activeTour.value = t; }, 900);
});
const perpanjangOpen = ref(false);
// Preview → buka di tab baru
async function openPreview() {
  const publicSlug = store.slug || store.undangan.domain?.trim();
  if (!publicSlug) return;

  // 1. Paksa save ke Supabase sekarang (tidak tunggu debounce)
  clearTimeout(_saveTimer);
  const snapshot = {
    editorId: store.editorId,
    slug: store.slug,
    temaSlug: store.temaSlug,
    undangan: JSON.parse(JSON.stringify(store.undangan)),
    sectionContents: JSON.parse(JSON.stringify(store.sectionContents)),
    sectionStates: JSON.parse(JSON.stringify(store.sectionStates)),
    sectionOrder: [...store.sectionOrder],
    customColors: JSON.parse(JSON.stringify(store.customColors)),
    textColors: JSON.parse(JSON.stringify(store.textColors)),
    rsvpFields: JSON.parse(JSON.stringify(store.rsvpFields)),
    daftarTamu: JSON.parse(JSON.stringify(store.daftarTamu)),
    musikAktif: store.musikAktif,
    rsvpAktif: store.rsvpAktif,
    undanganAktif: store.undanganAktif,
    soundEffectAktif: store.soundEffectAktif,
    soundTypingAktif: store.soundTypingAktif,
    showLogoWatermark: store.showLogoWatermark,
    showMusikWatermark: store.showMusikWatermark,
  };
  await accountStore.saveEditorSnapshot(String(store.editorId), snapshot);

  // 2. Broadcast ke tab preview via BroadcastChannel agar langsung sync
  try {
    const bc = new BroadcastChannel("undangan-preview-sync");
    bc.postMessage({ type: "SYNC", slug: publicSlug, payload: snapshot });
    bc.close();
  } catch (e) {}

  window.open(`/preview/${publicSlug}`, "_blank");
}

// ── Active states
const activeSec = ref(null);
const activeField = ref(null);
const fieldValue = ref("");
const linkValue = ref("");
// Form edit teks: fokus otomatis, "Kembalikan teks awal", Enter = simpan (teks 1 baris)
const fieldInputEl = ref(null);
const fieldOrig = ref("");
const fieldEdited = computed(() => String(fieldValue.value ?? "") !== String(fieldOrig.value ?? ""));
watch(fieldEditOpen, (o) => {
  if (!o) return;
  fieldOrig.value = String(fieldValue.value ?? "");
  nextTick(() => setTimeout(() => { const el = fieldInputEl.value; if (el) { el.focus(); el.select?.(); } }, 120));
});
function onFieldEnter(e) {
  if ((activeField.value?.rows || 3) > 2) return; // teks panjang: Enter = baris baru
  e.preventDefault();
  saveFieldValue();
}

// ── Drag & drop urutan section (pointer events → jalan di HP & desktop, sama seperti daftar halaman).
// Sentuh & geser ikon panah; urutan berubah saat dilepas dan langsung ikut ke menu preview.
const accListEl = ref(null);
const accDragFrom = ref(-1); // index yang sedang digeser
const accDragTo = ref(-1); // posisi tujuan (index setelah item dicabut)
const accDragDy = ref(0); // offset visual item yang digeser
let accStartY = 0, accLastY = 0, accStartScroll = 0, accRaf = 0, accScroller = null;

function saveRsvpFields(field) {
  // Simpan SEMUA property field ke store, bukan hanya label
  store.updateRsvpFieldFull(field.key, {
    label: field.label,
    required: field.required,
    readOnly: field.readOnly,
    defaultValue: field.defaultValue,
    placeholder: field.placeholder,
    options: field.options,
    maxTamu: field.maxTamu,
  });
}

function accGetScroller(el) {
  let n = el?.parentElement;
  while (n && n !== document.body) {
    const oy = getComputedStyle(n).overflowY;
    if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight) return n;
    n = n.parentElement;
  }
  return document.scrollingElement || document.documentElement;
}
const accScrollTop = () => (accScroller ? accScroller.scrollTop : 0);
function accDragUpdate() {
  if (accDragFrom.value < 0 || !accListEl.value) return;
  accDragDy.value = accLastY - accStartY + (accScrollTop() - accStartScroll);
  const rows = accListEl.value.querySelectorAll(".ep-acc-item > .ep-acc-head");
  let c = 0;
  rows.forEach((r, idx) => {
    if (idx === accDragFrom.value) return;
    const b = r.getBoundingClientRect();
    if (accLastY > b.top + b.height / 2) c++;
  });
  accDragTo.value = c;
}
function accDragTick() {
  if (accDragFrom.value < 0) return;
  const EDGE = 90, SPEED = 14;
  if (accScroller) {
    if (accLastY < EDGE) accScroller.scrollTop -= SPEED;
    else if (accLastY > window.innerHeight - EDGE) accScroller.scrollTop += SPEED;
  }
  accDragUpdate();
  accRaf = requestAnimationFrame(accDragTick);
}
function onAccHandleDown(i, e) {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  e.preventDefault();
  // tutup panel edit dulu supaya tinggi tiap baris seragam saat digeser
  sectionEditOpen.value = false;
  accScroller = accGetScroller(accListEl.value);
  accStartScroll = accScrollTop();
  accStartY = accLastY = e.clientY;
  accDragFrom.value = i; accDragTo.value = i; accDragDy.value = 0;
  window.addEventListener("pointermove", onAccDragMove, { passive: false });
  window.addEventListener("pointerup", onAccDragEnd);
  window.addEventListener("pointercancel", onAccDragCancel);
  accRaf = requestAnimationFrame(accDragTick);
}
function onAccDragMove(e) {
  if (accDragFrom.value < 0) return;
  e.preventDefault();
  accLastY = e.clientY;
  accDragUpdate();
}
function accDragCleanup() {
  cancelAnimationFrame(accRaf);
  window.removeEventListener("pointermove", onAccDragMove);
  window.removeEventListener("pointerup", onAccDragEnd);
  window.removeEventListener("pointercancel", onAccDragCancel);
  accDragFrom.value = -1; accDragTo.value = -1; accDragDy.value = 0; accScroller = null;
}
function onAccDragEnd() {
  const from = accDragFrom.value, to = accDragTo.value;
  accDragCleanup();
  if (from < 0 || to < 0 || from === to) return;
  // urutan baru untuk section yang tampil; section yang disembunyikan dari daftar tetap di slot aslinya
  const visible = accSections.value.map((x) => x.key);
  const [moved] = visible.splice(from, 1);
  visible.splice(to, 0, moved);
  const vis = new Set(visible);
  let k = 0;
  store.setSectionOrder(store.themeSections.map((x) => (vis.has(x.key) ? visible[k++] : x.key)));
}
function onAccDragCancel() { accDragCleanup(); }
onUnmounted(accDragCleanup);
// garis penanda tujuan: di atas item `accOverTop`, atau di bawah item terakhir
const accOverTop = computed(() => {
  if (accDragFrom.value < 0 || accDragTo.value === accDragFrom.value) return -1;
  return accDragTo.value < accDragFrom.value ? accDragTo.value : accDragTo.value + 1;
});

// ── Quotes / ayat: ketuk teks di panel Mempelai → form edit yang sama dengan tampilan visual
function onQuotesEditList({ key, value }) {
  onVisualEditText({
    value,
    multiline: key === "text",
    label: key === "text" ? "Quotes / Ayat" : "Nama Surah / Sumber Ayat",
    commit: (v) => {
      if (v === value) return;
      if (!store.sectionContents.quotes) store.sectionContents.quotes = {};
      store.sectionContents.quotes[key] = v;
      if (key === "text") store.sectionContents.quotes.text2 = ""; // ayat satu teks utuh
    },
  });
}

// ── Toggle section active/inactive
function toggleSection(key) {
  if (!store.sectionStates[key]) {
    store.sectionStates[key] = { active: true };
  } else {
    store.sectionStates[key].active = !store.sectionStates[key].active;
  }
}

// ── Toggle per-field active/inactive (utk field visibility-only di modal edit)
// - Field biasa (fd = string key ATAU object tanpa type 'visibility-only'):
//   disimpan di store.sectionStates[sectionKey].fields[fieldKey], default aktif (true)
// - Field type 'visibility-only' (mis. Background Overlay):
//   langsung baca/tulis ke store.sectionContents[fd._s][fd._k], karena itu
//   adalah nilai boolean asli yang dibaca komponen Tema untuk nampilin elemen
function isFieldActive(sectionKey, fd) {
  if (fd && typeof fd === "object" && fd.type === "visibility-only") {
    return store.sectionContents[fd._s]?.[fd._k] !== false;
  }
  const fieldKey = fd && typeof fd === "object" ? fd.field : fd;
  return store.sectionStates[sectionKey]?.fields?.[fieldKey] !== false;
}
function toggleField(sectionKey, fd) {
  if (fd && typeof fd === "object" && fd.type === "visibility-only") {
    if (!store.sectionContents[fd._s]) store.sectionContents[fd._s] = {};
    store.sectionContents[fd._s][fd._k] = !isFieldActive(sectionKey, fd);
    return;
  }
  const fieldKey = fd && typeof fd === "object" ? fd.field : fd;
  if (!store.sectionStates[sectionKey]) {
    store.sectionStates[sectionKey] = { active: true, fields: {} };
  }
  if (!store.sectionStates[sectionKey].fields) {
    store.sectionStates[sectionKey].fields = {};
  }
  store.sectionStates[sectionKey].fields[fieldKey] = !isFieldActive(
    sectionKey,
    fd,
  );
}

// ── Open edit section modal
function openSectionEdit(sec) {
  // Accordion: ketuk section yang sedang terbuka = tutup
  if (sectionEditOpen.value && activeSec.value?.key === sec.key) {
    sectionEditOpen.value = false;
    return;
  }
  activeSec.value = sec;
  Object.keys(expandedFields).forEach((k) => delete expandedFields[k]);
  sectionEditOpen.value = true;
  nextTick(() => {
    document
      .getElementById(`sec-acc-${sec.key}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
function isSecOpen(key) {
  return sectionEditOpen.value && activeSec.value?.key === key;
}

// ── Per-section field definitions
// _t: 'und'       → store.undangan[field]
// _t: 'sec'       → store.sectionContents[_s][_k]
// _t: 'galeri'    → store.undangan.galeri[_idx]
// type: 'image'         → upload button UI
// type: 'list'          → add/edit/remove items (rundown)
// type: 'color-list'    → add/edit/remove warna (dresscode)
// type: 'visibility-only' → hanya toggle, tidak ada input teks
const sectionFields = {
  // ── 1. Opening / Cover
  opening: [
    {
      field: "fotoCouple",
      label: "🖼️ Background Cover",
      type: "image",
      _t: "und",
    },
    {
      field: "openingOverlay",
      label: "Background Overlay",
      type: "visibility-only",
      _t: "sec",
      _s: "opening",
      _k: "showOverlay",
    },
    { field: "judul", label: "Judul Acara", _t: "und" },
    {
      field: "namaMempelai",
      label: "Nama Mempelai (di bawah judul)",
      type: "text",
      placeholder: "Adam & Hawa",
      _t: "sec",
      _s: "opening",
      _k: "namaMempelai",
    },
    {
      field: "kepadaYth",
      label: "Text Yth. Bapak/Ibu…",
      _t: "sec",
      _s: "opening",
      _k: "kepadaYth",
    },
    {
      field: "openingBtnText",
      label: "Text di Dalam Button",
      _t: "sec",
      _s: "opening",
      _k: "btnText",
    },
  ],

  // ── 2. Mempelai (key untuk section 'mempelai')
  mempelai: [
    { _group: "Heading Modal" },

    {
      field: "mempelaiJudulModal",
      label: "Judul / Heading Modal",
      _t: "sec",
      _s: "mempelai",
      _k: "judulModal",
    },

    {
      field: "mempelaiDesc",
      label: "Deskripsi Modal",
      _t: "sec",
      _s: "mempelai",
      _k: "desc",
      multiline: true,
      rows: 3,
    },

    { _group: "Mempelai Wanita" },

    {
      field: "brideLabelSub",
      label: "Label / Sub-judul Wanita",
      _t: "sec",
      _s: "bride",
      _k: "labelSub",
    },

    {
      field: "nama1",
      label: "Nama Pendek Wanita",
      _t: "und",
    },

    {
      field: "fotoBride",
      label: "📷 Foto Mempelai Wanita",
      type: "image",
      _t: "und",
    },

    {
      field: "brideFull",
      label: "Nama Lengkap Wanita",
      _t: "sec",
      _s: "bride",
      _k: "namaLengkap",
    },

    {
      field: "brideOrangTua",
      label: "Putri dari (Orang Tua)",
      _t: "sec",
      _s: "bride",
      _k: "orangTua",
      multiline: true,
      rows: 3,
    },

    {
      field: "instagramBride",
      label: "Instagram Wanita",
      _t: "und",
      type: "instagram",
      placeholder: "username",
    },

    { _group: "Mempelai Pria" },

    {
      field: "groomLabelSub",
      label: "Label / Sub-judul Pria",
      _t: "sec",
      _s: "groom",
      _k: "labelSub",
    },

    {
      field: "nama2",
      label: "Nama Pendek Pria",
      _t: "und",
    },

    {
      field: "fotoGroom",
      label: "📷 Foto Mempelai Pria",
      type: "image",
      _t: "und",
    },

    {
      field: "groomFull",
      label: "Nama Lengkap Pria",
      _t: "sec",
      _s: "groom",
      _k: "namaLengkap",
    },

    {
      field: "groomOrangTua",
      label: "Putra dari (Orang Tua)",
      _t: "sec",
      _s: "groom",
      _k: "orangTua",
      multiline: true,
      rows: 3,
    },

    {
      field: "instagramGroom",
      label: "Instagram Pria",
      _t: "und",
      type: "instagram",
      placeholder: "username",
    },
  ],
  // ── 2b. Opening / Welcome (muncul setelah undangan diklik buka, sebelum Quotes)
  welcome: [
    {
      field: "welcomeLabel",
      label: "Label Atas",
      _t: "sec",
      _s: "welcome",
      _k: "label",
    },
    {
      field: "welcomeJudul",
      label: "Judul Sambutan",
      _t: "sec",
      _s: "welcome",
      _k: "judul",
    },
    {
      field: "welcomePesan",
      label: "Pesan Sambutan",
      _t: "sec",
      _s: "welcome",
      _k: "pesan",
      multiline: true,
      rows: 4,
    },
  ],
  // ── 3. Quotes / Ayat
  quotes: [
    {
      field: "quotesText",
      label: "Quotes / Ayat",
      _t: "sec",
      _s: "quotes",
      _k: "text",
      multiline: true,
      rows: 4,
    },
    {
      field: "quotesSource",
      label: "Nama Surah / Sumber Ayat",
      _t: "sec",
      _s: "quotes",
      _k: "source",
    },
  ],

  // ── 4. Event / Acara
  acara: [
    {
      field: "acaraJudul",
      label: "Judul / Heading Modal",
      _t: "sec",
      _s: "acara",
      _k: "judulAkad",
    },
    {
      field: "acaraDesc",
      label: "Deskripsi",
      _t: "sec",
      _s: "acara",
      _k: "desc",
      multiline: true,
      rows: 3,
    },
    {
      field: "acaraCountdown",
      label: "Countdown Hitung Mundur",
      type: "countdown-config",
      _t: "sec",
      _s: "acara",
      _k: "showCountdown",
      _kTarget: "countdownTarget",
      _kBg: "countdownBg",
    },
    { field: "tanggalAkad", label: "Tanggal Akad", _t: "und" },
    { field: "waktuAkad", label: "Waktu Akad", _t: "und" },
    { field: "lokasiAkad", label: "Nama Tempat Akad", _t: "und" },
    {
      field: "alamatAkad",
      label: "Alamat Akad",
      _t: "und",
      multiline: true,
      rows: 2,
    },
    {
      field: "mapsAkad",
      label: "Tombol Maps Akad",
      type: "maps-link",
      _t: "sec",
      _s: "acara",
      _k: "mapsAkad",
      linkField: "linkMapsAkad",
      linkT: "und",
    },
    { field: "tanggalResepsi", label: "Tanggal Resepsi", _t: "und" },
    { field: "waktuResepsi", label: "Waktu Resepsi", _t: "und" },
    { field: "lokasiResepsi", label: "Nama Tempat Resepsi", _t: "und" },
    {
      field: "alamatResepsi",
      label: "Alamat Resepsi",
      _t: "und",
      multiline: true,
      rows: 2,
    },
    {
      field: "mapsResepsi",
      label: "Tombol Maps Resepsi",
      type: "maps-link",
      _t: "sec",
      _s: "acara",
      _k: "mapsResepsi",
      linkField: "linkMapsResepsi",
      linkT: "und",
    },
  ],

  // ── 5. Galeri
  galeri: [
    {
      field: "galeriJudul",
      label: "Judul / Heading",
      _t: "sec",
      _s: "galeri",
      _k: "judul",
    },
    {
      field: "galeriSubJudul",
      label: "Deskripsi",
      _t: "sec",
      _s: "galeri",
      _k: "subJudul",
    },
    {
      field: "galeri_0",
      label: "Foto Frame 1",
      type: "image",
      _t: "galeri",
      _idx: 0,
    },
    {
      field: "galeri_1",
      label: "Foto Frame 2",
      type: "image",
      _t: "galeri",
      _idx: 1,
    },
    {
      field: "galeri_2",
      label: "Foto Frame 3",
      type: "image",
      _t: "galeri",
      _idx: 2,
    },
    {
      field: "galeri_3",
      label: "Foto Frame 4",
      type: "image",
      _t: "galeri",
      _idx: 3,
    },
    {
      field: "galeri_4",
      label: "Foto Frame 5",
      type: "image",
      _t: "galeri",
      _idx: 4,
    },
    {
      field: "galeri_5",
      label: "Foto Frame 6",
      type: "image",
      _t: "galeri",
      _idx: 5,
    },
  ],

  // ── 6. RSVP
  rsvp: [
    {
      field: "rsvpJudul",
      label: "Judul / Heading Modal",
      _t: "sec",
      _s: "rsvp",
      _k: "judul",
    },
    {
      field: "rsvpDesc",
      label: "Deskripsi RSVP",
      _t: "sec",
      _s: "rsvp",
      _k: "desc",
      multiline: true,
      rows: 3,
    },
    {
      field: "rsvpBatasKonfirmasi",
      label: "Batas Konfirmasi (Tanggal)",
      _t: "sec",
      _s: "rsvp",
      _k: "batasKonfirmasi",
      placeholder: "Contoh: 20 Mei 2025",
    },
    {
      field: "rsvpBtnText",
      label: "Text Button Konfirmasi",
      _t: "sec",
      _s: "rsvp",
      _k: "btnText",
    },
    {
      field: "rsvpBtnTextAfter",
      label: "Text Setelah Konfirmasi",
      _t: "sec",
      _s: "rsvp",
      _k: "btnTextAfter",
      placeholder: "Contoh: Terima Kasih!",
    },
  ],

  // ── 7. Maps
  maps: [
    {
      field: "mapsJudul",
      label: "Judul / Heading Modal",
      _t: "sec",
      _s: "maps",
      _k: "judul",
    },
    {
      field: "mapsDesc",
      label: "Deskripsi",
      _t: "sec",
      _s: "maps",
      _k: "desc",
      multiline: true,
      rows: 3,
    },
    {
      field: "mapsBtnText",
      label: "Tombol Maps",
      type: "maps-link",
      _t: "sec",
      _s: "maps",
      _k: "btnText",
      linkField: "linkMapsResepsi",
      linkT: "und",
    },
    { field: "lokasiResepsi", label: "Nama Tempat Acara", _t: "und" },
    {
      field: "alamatResepsi",
      label: "Alamat Acara",
      _t: "und",
      multiline: true,
      rows: 2,
    },
  ],

  // ── 8. Gift
  gift: [
    {
      field: "giftJudul",
      label: "Judul / Heading Modal",
      _t: "sec",
      _s: "gift",
      _k: "judul",
    },
    {
      field: "giftDesc",
      label: "Deskripsi Gift",
      _t: "sec",
      _s: "gift",
      _k: "desc",
      multiline: true,
      rows: 3,
    },
    { field: "logoBank", label: "Upload Logo Bank", type: "image", _t: "und" },
    { field: "namaBankRekening", label: "Nama Bank", _t: "und" },
    { field: "nomorRekening", label: "Nomor Rekening", _t: "und" },
    { field: "namaRekening", label: "Atas Nama Rekening", _t: "und" },
    {
      field: "giftWaMe",
      label: "No. WhatsApp Konfirmasi",
      placeholder: "628123456789",
      _t: "sec",
      _s: "gift",
      _k: "waMe",
    },
    {
      field: "giftKonfirmasiText",
      label: "Teks Tombol Konfirmasi",
      placeholder: "Konfirmasi Bukti Trf",
      _t: "sec",
      _s: "gift",
      _k: "konfirmasiText",
    },
  ],

  // ── 9. Rundown
  rundown: [
    {
      field: "rundownJudul",
      label: "Judul / Heading Modal",
      _t: "sec",
      _s: "rundown",
      _k: "judul",
    },
    {
      field: "rundownDesc",
      label: "Deskripsi",
      _t: "sec",
      _s: "rundown",
      _k: "desc",
      multiline: true,
      rows: 3,
    },
    {
      field: "rundownItems",
      label: "Isi Rundown",
      type: "list",
      _t: "sec",
      _s: "rundown",
      _k: "items",
    },
  ],

  // ── 10. Dresscode
  dresscode: [
    {
      field: "dresscodeJudul",
      label: "Judul / Heading Modal",
      _t: "sec",
      _s: "dresscode",
      _k: "judul",
    },
    {
      field: "dresscodeDesc",
      label: "Deskripsi",
      _t: "sec",
      _s: "dresscode",
      _k: "description",
      multiline: true,
      rows: 3,
    },
    {
      field: "dresscodeImage",
      label: "Upload Foto Contoh Dresscode",
      type: "image",
      _t: "und",
    },
    {
      field: "dresscodeTema",
      label: "Nama Tema Dresscode",
      _t: "sec",
      _s: "dresscode",
      _k: "theme",
    },
    {
      field: "dresscodeColors",
      label: "Kategori Warna Dresscode",
      type: "color-list",
      _t: "sec",
      _s: "dresscode",
      _k: "colors",
    },
  ],

  // ── 11. Contact
  contact: [
    {
      field: "contactJudul",
      label: "Heading / Judul Acara",
      _t: "sec",
      _s: "contact",
      _k: "judul",
    },
    {
      field: "fotoContact",
      label: "Upload Foto Profil",
      type: "image",
      _t: "und",
    },
    {
      field: "contactNama",
      label: "Nama Contact Person",
      _t: "sec",
      _s: "contact",
      _k: "nama",
    },
    {
      field: "contactLabel",
      label: "Jabatan / Label (contoh: Panitia)",
      _t: "sec",
      _s: "contact",
      _k: "labelContact",
      placeholder: "Panitia / Contact Person",
    },
    {
      field: "contactBtnText",
      label: "Text di Button",
      _t: "sec",
      _s: "contact",
      _k: "btnText",
    },
    {
      field: "contactWa",
      label: "Link / Nomor WhatsApp",
      _t: "sec",
      _s: "contact",
      _k: "wa",
      placeholder: "628123456789",
    },
  ],

  // ── Wedding (cover slide)
  wedding: [
    {
      field: "weddingSub",
      label: "Text Sub / Label",
      _t: "sec",
      _s: "wedding",
      _k: "subText",
    },
    {
      field: "fotoCouple",
      label: "Foto Bersama (Cover)",
      type: "image",
      _t: "und",
    },
    {
      field: "weddingAmpersand",
      label: "Simbol & Antar Nama",
      _t: "sec",
      _s: "wedding",
      _k: "ampersand",
      placeholder: "&",
    },
    { field: "tanggalAkad", label: "Tanggal Akad", _t: "und" },
  ],

  // ── Ucapan & Doa
  ucapan: [
    {
      field: "ucapanJudul",
      label: "Judul Ucapan",
      _t: "sec",
      _s: "ucapan",
      _k: "judul",
    },
    {
      field: "ucapanSubJudul",
      label: "Sub Judul / Deskripsi",
      _t: "sec",
      _s: "ucapan",
      _k: "subJudul",
    },
    {
      field: "ucapanBtnText",
      label: "Text Tombol",
      _t: "sec",
      _s: "ucapan",
      _k: "btnText",
    },
  ],

  // ── Penutup
  penutup: [
    {
      field: "penutupDesc",
      label: "Teks Penutup",
      _t: "sec",
      _s: "penutup",
      _k: "desc",
      multiline: true,
      rows: 4,
    },
    {
      field: "penutupHormat",
      label: "Hormat Kami",
      _t: "sec",
      _s: "penutup",
      _k: "hormat",
    },
    {
      field: "penutupAmpersand",
      label: "Simbol & Antar Nama",
      _t: "sec",
      _s: "penutup",
      _k: "ampersand",
      placeholder: "&",
    },
    {
      field: "fotoCouple",
      label: "Foto Couple (Penutup)",
      type: "image",
      _t: "und",
    },
  ],

  // ── Salam / Opening Screen
  salam: [
    {
      field: "salamTitle",
      label: "Judul Salam",
      _t: "sec",
      _s: "salam",
      _k: "judul",
    },
    {
      field: "salamMessage",
      label: "Pesan Salam",
      _t: "sec",
      _s: "salam",
      _k: "message",
      multiline: true,
      rows: 5,
    },
    { field: "fotoCouple", label: "Foto Salam", type: "image", _t: "und" },
  ],

  // ── Love Story
  lovestory: [
    {
      field: "lovestoryJudul",
      label: "Judul Love Story",
      _t: "sec",
      _s: "lovestory",
      _k: "judul",
    },
    {
      field: "lovestoryDesc",
      label: "Deskripsi",
      _t: "sec",
      _s: "lovestory",
      _k: "desc",
      multiline: true,
      rows: 3,
    },
    {
      field: "lovestoryItems",
      label: "Isi Love Story",
      type: "story-list",
      _t: "sec",
      _s: "lovestory",
      _k: "items",
    },
  ],
};

function toggleRsvpField(field) {
  field.active = !field.active;
  saveRsvpFields(field);
}

// ── RSVP option helpers (untuk field kehadiran)
function addRsvpOption(field) {
  if (!field.options) field.options = [];
  field.options.push("Opsi Baru");
  saveRsvpFields(field);
}
function removeRsvpOption(field, idx) {
  if (!field.options) return;
  const removedVal = field.options[idx];
  field.options.splice(idx, 1);
  if (field.defaultValue === removedVal) field.defaultValue = "";
  saveRsvpFields(field);
}
function updateRsvpOption(field, idx, val) {
  if (!field.options) return;
  field.options[idx] = val;
  saveRsvpFields(field);
}

// ── Open field editor
function openFieldModal(fd) {
  activeField.value = fd;
  // Baca nilai dari store
  if (fd._t === "und") {
    fieldValue.value = store.undangan[fd.field] ?? "";
  } else if (fd._t === "sec") {
    fieldValue.value = store.sectionContents?.[fd._s]?.[fd._k] ?? "";
  }
  fieldEditOpen.value = true;
}

function onEditText(field, value, label, opts) {
  openFieldModal({ field, label, _t: "und", placeholder: label, rows: 3 });
}

// Buka media upload only (dari tombol "Upload ke Media" di gallery modal)
function openMediaForUpload() {
  mediaUploadOnly.value = true;
}

// ── Toast notification system (harus di atas validateImageFile)
const showUploadSuccess = ref(false);
const toastMsg = ref("");
const toastType = ref("success"); // 'success' | 'error'

function showToast(msg, type = "success", duration = 3500) {
  toastMsg.value = msg;
  toastType.value = type;
  showUploadSuccess.value = true;
  setTimeout(() => {
    showUploadSuccess.value = false;
  }, duration);
}

// ── Validasi file gambar: hanya png/jpg/jpeg/webp, max 3MB
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_IMAGE_SIZE_MB = 3;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

function validateImageFile(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    showToast(
      `❌ Format tidak didukung: ${file.name} — hanya PNG, JPG, WEBP`,
      "error",
    );
    return false;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMB = (file.size / 1024 / 1024).toFixed(2);
    showToast(
      `❌ File terlalu besar: ${file.name} (${sizeMB} MB) — maks ${MAX_IMAGE_SIZE_MB} MB`,
      "error",
    );
    return false;
  }
  return true;
}

// Upload langsung ke slot galeri (dari modal gallery, bukan media picker)
async function onGaleriMultiUpload(e) {
  const files = Array.from(e.target.files || []);
  const arr = [...(store.undangan.galeri || Array(7).fill(""))];

  // Validasi semua file sebelum upload
  for (const file of files) {
    if (!validateImageFile(file)) {
      e.target.value = "";
      return;
    }
  }

  isUploading.value = true;
  try {
    let successCount = 0;
    for (const file of files) {
      const ext = file.name.split(".").pop();
      const fileName = `undangan/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

      const { error } = await supabase.storage
        .from("foto-assets")
        .upload(fileName, file, { upsert: false });

      if (error) {
        console.error("Upload galeri gagal:", error);
        continue;
      }

      const { data: publicData } = supabase.storage
        .from("foto-assets")
        .getPublicUrl(fileName);

      const url = publicData.publicUrl;
      mediaGallery.value.unshift({ url, name: file.name });

      let si = arr.findIndex((s) => !s);
      if (si === -1) arr.push(url);
      else arr[si] = url;
      successCount++;
    }
    store.undangan.galeri = [...arr];
    if (successCount > 0) {
      showToast(`✅ ${successCount} foto berhasil diupload!`);
    }
  } finally {
    isUploading.value = false;
    e.target.value = "";
  }
}

// ── Gallery modal helpers
function openGalleryMedia(idx) {
  // idx = number → ganti 1 foto, null → tambah banyak sekaligus
  galleryMediaTarget.value = idx;
  galleryMultiSelect.value = [];
  mediaTab.value = "gallery";
  mediaSelected.value = "";
  galleryMediaOpen.value = true;
}

function saveGalleryMedia() {
  const arr = [...(store.undangan.galeri || Array(7).fill(""))];
  if (galleryMediaTarget.value !== null) {
    // Ganti satu slot
    arr[galleryMediaTarget.value] = mediaSelected.value || "";
  } else {
    // Multi: isi slot kosong dari kiri
    let si = 0;
    for (const url of galleryMultiSelect.value) {
      while (si < arr.length && arr[si]) si++;
      if (si >= arr.length) arr.push(url);
      else arr[si] = url;
    }
  }
  store.undangan.galeri = arr;
  persistEditorSnapshot();
  galleryMediaOpen.value = false;
  galleryMultiSelect.value = [];
  mediaSelected.value = "";
}

function removeGaleriSlot(i) {
  const arr = [...(store.undangan.galeri || [])];
  arr[i] = "";
  store.undangan.galeri = arr;
  persistEditorSnapshot();
}

// ── Multi-select toggle untuk gallery media picker
function toggleMultiSelect(url) {
  const idx = galleryMultiSelect.value.indexOf(url);
  if (idx === -1) galleryMultiSelect.value.push(url);
  else galleryMultiSelect.value.splice(idx, 1);
}

// ── Upload multiple file ke mediaGallery sekaligus
async function onMediaMultiUpload(e) {
  const files = Array.from(e.target.files || []);

  // Validasi semua file sebelum upload
  for (const file of files) {
    if (!validateImageFile(file)) {
      e.target.value = "";
      return;
    }
  }

  isUploading.value = true;
  try {
    let successCount = 0;
    for (const file of files) {
      const ext = file.name.split(".").pop();
      const fileName = `undangan/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

      const { error } = await supabase.storage
        .from("foto-assets")
        .upload(fileName, file, { upsert: false });

      if (error) {
        console.error("Upload multi gagal:", error);
        continue;
      }

      const { data: publicData } = supabase.storage
        .from("foto-assets")
        .getPublicUrl(fileName);

      const url = publicData.publicUrl;
      const updated = [...mediaGallery.value];
      updated.unshift({ url, name: file.name });
      mediaGallery.value = updated;
      if (galleryMediaOpen.value && galleryMediaTarget.value === null) {
        galleryMultiSelect.value.push(url);
      }
      successCount++;
    }
    if (successCount > 0) {
      showToast(`✅ ${successCount} foto berhasil diupload!`);
    }
  } finally {
    isUploading.value = false;
    e.target.value = "";
  }
}

function getMapsLinkFull(fd) {
  return store.undangan[fd.linkField] ?? "";
}
function getMapsLinkShort(fd) {
  const full = getMapsLinkFull(fd);
  return full
    .replace(/^https?:\/\/(www\.)?maps\.google\.com\//i, "")
    .replace(/^https?:\/\/(www\.)?google\.com\/maps\//i, "")
    .trim();
}
function onMapsLinkInput(fd, val) {
  // Jika user paste full URL, simpan apa adanya; jika hanya path, tambahkan prefix
  const trimmed = val.trim();
  if (trimmed.startsWith("http")) {
    store.undangan[fd.linkField] = trimmed;
  } else {
    store.undangan[fd.linkField] = trimmed
      ? `https://maps.google.com/${trimmed}`
      : "";
  }
}

// ── Helper khusus Instagram: username saja (tanpa @ dan tanpa URL prefix)
function getIgUsername(fd) {
  const raw = store.undangan[fd.field] ?? "";
  // Bersihkan prefix https://instagram.com/ atau @ jika ada
  return raw
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .trim();
}

function onIgUsernameInput(fd, val) {
  // Simpan hanya username bersih (tanpa @ dan tanpa URL)
  const clean = val
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .trim();
  store.undangan[fd.field] = clean;
}

// ── Baca nilai field dari store (dipakai di form section edit)
function getFieldValue(fd) {
  if (fd._t === "und") return store.undangan[fd.field] ?? "";
  if (fd._t === "sec") return store.sectionContents?.[fd._s]?.[fd._k] ?? "";
  if (fd._t === "galeri") return store.undangan.galeri?.[fd._idx] ?? "";
  return "";
}

// ── Tulis nilai field ke store secara langsung (live saat user ketik)
function onFieldInput(fd, val) {
  if (fd._t === "und") {
    store.undangan[fd.field] = val;
  } else if (fd._t === "sec") {
    if (!store.sectionContents[fd._s]) store.sectionContents[fd._s] = {};
    store.sectionContents[fd._s][fd._k] = val;
  } else if (fd._t === "galeri") {
    const arr = [...(store.undangan.galeri || [])];
    while (arr.length <= fd._idx) arr.push(null);
    arr[fd._idx] = val;
    store.undangan.galeri = arr;
  }
}

// ── Toggle visibility per field (ON/OFF di modal edit section)

// ── Buka imageModal dari field definition
function openFieldImage(fd) {
  let target, currentUrl;
  if (fd._t === "galeri") {
    target = `galeri_${fd._idx}`;
    currentUrl = store.undangan.galeri?.[fd._idx] ?? "";
  } else {
    target = fd.field;
    currentUrl = store.undangan[fd.field] ?? "";
  }
  openImageModal(target, currentUrl, fd.label);
}

// ── List manager (Rundown items)
function getListItems(fd) {
  return store.sectionContents?.[fd._s]?.[fd._k] || [];
}
function addListItem(fd) {
  if (!store.sectionContents[fd._s]) store.sectionContents[fd._s] = {};
  const arr = [...(store.sectionContents[fd._s][fd._k] || [])];
  arr.push({ waktu: "", kegiatan: "" });
  store.sectionContents[fd._s][fd._k] = arr;
}
function removeListItem(fd, idx) {
  const arr = [...(store.sectionContents?.[fd._s]?.[fd._k] || [])];
  arr.splice(idx, 1);
  store.sectionContents[fd._s][fd._k] = arr;
}
function updateListItem(fd, idx, key, val) {
  const arr = [...(store.sectionContents?.[fd._s]?.[fd._k] || [])];
  if (!arr[idx]) arr[idx] = {};
  arr[idx] = { ...arr[idx], [key]: val };
  store.sectionContents[fd._s][fd._k] = arr;
}

// ── Story list manager (Love Story items)
function getStoryItems(fd) {
  return store.sectionContents?.[fd._s]?.[fd._k] || [];
}
function addStoryItem(fd) {
  if (!store.sectionContents[fd._s]) store.sectionContents[fd._s] = {};
  const arr = [...(store.sectionContents[fd._s][fd._k] || [])];
  arr.push({ title: "", description: "", date: "", image_url: "" });
  store.sectionContents[fd._s][fd._k] = arr;
}
function removeStoryItem(fd, idx) {
  const arr = [...(store.sectionContents?.[fd._s]?.[fd._k] || [])];
  arr.splice(idx, 1);
  store.sectionContents[fd._s][fd._k] = arr;
}
function updateStoryItem(fd, idx, key, val) {
  const arr = [...(store.sectionContents?.[fd._s]?.[fd._k] || [])];
  if (!arr[idx]) arr[idx] = {};
  arr[idx] = { ...arr[idx], [key]: val };
  store.sectionContents[fd._s][fd._k] = arr;
}

// ── Story layout & upload foto
const storyLayouts = [
  {
    value: "foto-atas",
    label: "Foto Atas",
    icon: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="3" y="3" width="26" height="12" rx="2" fill="#7ecec4"/><rect x="3" y="18" width="26" height="3" rx="1.5" fill="#ddd"/><rect x="3" y="24" width="18" height="2.5" rx="1.25" fill="#eee"/></svg>`,
  },
  {
    value: "foto-kanan",
    label: "Foto Kanan",
    icon: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="3" y="7" width="13" height="3" rx="1.5" fill="#ddd"/><rect x="3" y="13" width="10" height="2.5" rx="1.25" fill="#eee"/><rect x="18" y="5" width="11" height="22" rx="2" fill="#7ecec4"/></svg>`,
  },
  {
    value: "foto-kiri",
    label: "Foto Kiri",
    icon: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="3" y="5" width="11" height="22" rx="2" fill="#7ecec4"/><rect x="17" y="7" width="12" height="3" rx="1.5" fill="#ddd"/><rect x="17" y="13" width="10" height="2.5" rx="1.25" fill="#eee"/></svg>`,
  },
  {
    value: "teks-klasik",
    label: "Teks Klasik",
    icon: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="5" y="6" width="22" height="3" rx="1.5" fill="#ddd"/><rect x="7" y="12" width="18" height="2.5" rx="1.25" fill="#eee"/><rect x="7" y="18" width="18" height="2.5" rx="1.25" fill="#eee"/></svg>`,
  },
  {
    value: "teks-quote",
    label: "Teks Quote",
    icon: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><text x="3" y="22" font-size="20" fill="#7ecec4" font-family="serif">"</text><rect x="13" y="9" width="15" height="3" rx="1.5" fill="#ddd"/><rect x="11" y="15" width="17" height="2.5" rx="1.25" fill="#eee"/></svg>`,
  },
  {
    value: "teks-timeline",
    label: "Timeline",
    icon: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><circle cx="9" cy="9" r="3" fill="#7ecec4"/><line x1="9" y1="12" x2="9" y2="21" stroke="#7ecec4" stroke-width="2"/><circle cx="9" cy="24" r="3" fill="#7ecec4"/><rect x="15" y="7" width="13" height="3" rx="1.5" fill="#ddd"/></svg>`,
  },
];
function getStoryLayout(fd) {
  return store.sectionContents?.[fd._s]?.layout || "foto-atas";
}
function setStoryLayout(fd, val) {
  if (!store.sectionContents[fd._s]) store.sectionContents[fd._s] = {};
  store.sectionContents[fd._s].layout = val;
}
function isStoryPhotoLayout(fd) {
  return ["foto-atas", "foto-kanan", "foto-kiri"].includes(getStoryLayout(fd));
}
function moveStoryItem(fd, idx, dir) {
  const arr = [...(store.sectionContents?.[fd._s]?.[fd._k] || [])];
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= arr.length) return;
  [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
  store.sectionContents[fd._s][fd._k] = arr;
}
function openLoveStoryMedia(idx, currentUrl) {
  openImageModal(`love_story_${idx}`, currentUrl, `Foto Momen ${idx + 1}`);
}

// ── Color list manager (Dresscode warna)
function getColorList(fd) {
  return store.sectionContents?.[fd._s]?.[fd._k] || [];
}
function addColor(fd) {
  if (!store.sectionContents[fd._s]) store.sectionContents[fd._s] = {};
  const arr = [...(store.sectionContents[fd._s][fd._k] || [])];
  arr.push("");
  store.sectionContents[fd._s][fd._k] = arr;
}
function removeColor(fd, idx) {
  const arr = [...(store.sectionContents?.[fd._s]?.[fd._k] || [])];
  arr.splice(idx, 1);
  store.sectionContents[fd._s][fd._k] = arr;
}
function updateColorItem(fd, idx, val) {
  const arr = [...(store.sectionContents?.[fd._s]?.[fd._k] || [])];
  arr[idx] = val;
  store.sectionContents[fd._s][fd._k] = arr;
}

// ── Simpan dan tutup modal section edit
function saveSectionEdit() {
  sectionEditOpen.value = false;
  // Paksa save sekarang agar tidak bergantung pada debounce watcher
  persistEditorSnapshot();
}

function saveFieldValue() {
  if (!activeField.value) return;
  const fd = activeField.value;
  if (typeof fd._commit === "function") {
    fd._commit(String(fieldValue.value ?? "").trim());
    if (fd._link) fd._link.commit(String(linkValue.value ?? "").trim());
  } else if (fd._t === "und") {
    store.undangan[fd.field] = fieldValue.value;
  } else if (fd._t === "sec") {
    if (!store.sectionContents) store.sectionContents = {};
    if (!store.sectionContents[fd._s]) store.sectionContents[fd._s] = {};
    store.sectionContents[fd._s][fd._k] = fieldValue.value;
  }
  fieldEditOpen.value = false;
}

const galleryMediaOpen = ref(false);
const galleryMediaTarget = ref(null);
const galleryMultiSelect = ref([]);
const galExpand = ref(null);
const mediaUploadOnly = ref(false);
const isUploading = ref(false);

// New states for search and dynamic orientation
const assetsSearch = ref("");
const assetsLoading = ref(false);
const imageOrientations = reactive({});

function onImgLoad(event, url) {
  const { naturalWidth, naturalHeight } = event.target;
  imageOrientations[url] = naturalWidth > naturalHeight;
}


const imageModal = reactive({
  show: false,
  target: "",
  currentUrl: "",
  urlInput: "",
  previewNew: "",
  fileData: null,
});

// ── Media Library state
const mediaTab = ref("gallery");
const mediaSelected = ref("");
const mediaGallery = computed({
  get: () => store.undangan.mediaGallery || [],
  set: (val) => {
    store.undangan.mediaGallery = val;
  },
});
// mediaAssets diambil dari assetStore (admin upload di /admin/asset)
const mediaAssets = computed(() =>
  assetStore.fotoAsset.map((f) => ({
    url: f.url,
    name: f.nama,
    kategori: f.kategori,
  })),
);

const filteredAssets = computed(() => {
  if (!assetsSearch.value) return mediaAssets.value;
  const q = assetsSearch.value.toLowerCase().trim();
  return mediaAssets.value.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      (f.kategori || "").toLowerCase().includes(q),
  );
});

function openImageModal(target, currentUrl = "", label = "") {
  imageModal.target = target;
  imageModal.currentUrl = currentUrl || store.undangan?.images?.[target] || "";
  imageModal.urlInput = "";
  imageModal.previewNew = "";
  imageModal.fileData = null;
  mediaTab.value = "gallery";
  mediaSelected.value = "";
  imageModalOpen.value = true;
}

// Upload foto ke Supabase Storage, simpan URL permanen
async function onMediaFileUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  // Validasi format dan ukuran
  if (!validateImageFile(file)) {
    e.target.value = "";
    return;
  }

  isUploading.value = true;
  try {
    const ext = file.name.split(".").pop();
    const fileName = `undangan/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("foto-assets")
      .upload(fileName, file, { upsert: false });

    if (error) {
      console.error("Upload gagal:", error);
      showToast("❌ Upload foto gagal, coba lagi.", "error");
      return;
    }

    const { data: publicData } = supabase.storage
      .from("foto-assets")
      .getPublicUrl(fileName);

    const url = publicData.publicUrl;
    const updated = [...mediaGallery.value];
    updated.unshift({ url, name: file.name });
    mediaGallery.value = updated;
    mediaSelected.value = url;

    // Trigger toast notification
    showToast("✅ Foto berhasil diupload!");
  } catch (err) {
    console.error("Upload error:", err);
    showToast("❌ Terjadi kesalahan saat upload, coba lagi.", "error");
  } finally {
    isUploading.value = false;
    e.target.value = "";
  }
}

// Hapus item dari gallery
function deleteMediaItem(i) {
  if (mediaSelected.value === mediaGallery.value[i]?.url)
    mediaSelected.value = "";
  const updated = [...mediaGallery.value];
  updated.splice(i, 1);
  mediaGallery.value = updated;
}

// Hapus item yang sedang dipilih
function deleteMediaSelected() {
  const idx = mediaGallery.value.findIndex(
    (m) => m.url === mediaSelected.value,
  );
  if (idx !== -1) {
    const updated = [...mediaGallery.value];
    updated.splice(idx, 1);
    mediaGallery.value = updated;
  }
  mediaSelected.value = "";
}

async function onImageFileChange(e) {
  await onMediaFileUpload(e);
  // Otomatis simpan ke field setelah upload selesai
  if (mediaSelected.value) {
    saveImage();
  }
}

function onImageUrlInput() {
  const url = imageModal.urlInput.trim();
  if (url.startsWith("http")) {
    imageModal.previewNew = url;
    imageModal.fileData = null;
  }
}

// Hasil dari MediaPicker (tampilan Media yang sama dengan editor halaman)
function onImagePicked(url) { mediaSelected.value = url; saveImage(); }
function onGalleryPicked(url) { mediaSelected.value = url; saveGalleryMedia(); }
// Galeri: pilih banyak foto sekaligus. Klik satu slot → foto pertama mengganti slot itu, sisanya mengisi slot kosong lain.
const GALERI_MAX = 8;
const galleryMediaMax = computed(() => {
  const t = galleryMediaTarget.value;
  if (t === null || t === undefined) return 0;
  return gallerySlotRoom(store.undangan.galeri || [], t, GALERI_MAX);
});
function onGalleryPickedMany(urls) {
  const list = (urls || []).filter(Boolean);
  if (!list.length) return;
  const t = galleryMediaTarget.value;
  if (t === null || t === undefined) { galleryMultiSelect.value = list; saveGalleryMedia(); return; }
  const base = [...(store.undangan.galeri || [])];
  const count = Math.max(GALERI_MAX, base.length);
  store.undangan.galeri = fillGallerySlots(base, t, list, count);
  persistEditorSnapshot();
  galleryMediaOpen.value = false;
  galleryMultiSelect.value = [];
  mediaSelected.value = "";
}

function saveImage() {
  const { target } = imageModal;
  const selectedUrl = mediaSelected.value;
  if (!selectedUrl) return;
  const galeriMatch = target.match(/^galeri_(\d+)$/);
  const storyMatch = target.match(/^love_story_(\d+)$/);
  if (galeriMatch) {
    const idx = parseInt(galeriMatch[1]);
    const arr = [...(store.undangan.galeri || [])];
    while (arr.length <= idx) arr.push(null);
    arr[idx] = selectedUrl;
    store.undangan.galeri = arr;
  } else if (storyMatch) {
    const idx = parseInt(storyMatch[1]);
    if (!store.sectionContents.lovestory) store.sectionContents.lovestory = {};
    const arr = [...(store.sectionContents.lovestory.items || [])];
    if (arr[idx]) {
      arr[idx].image_url = selectedUrl;
      store.sectionContents.lovestory.items = arr;
    }
  } else {
    if (target in store.undangan) {
      store.undangan[target] = selectedUrl;
    } else {
      if (!store.undangan.images) store.undangan.images = {};
      store.undangan.images[target] = selectedUrl;
    }
  }
  mediaSelected.value = "";
  imageModalOpen.value = false;
}

// ── BOTTOM NAV (mobile): pakai aksi yang sama dengan shortcut menu
const pageEditorRef = ref(null);
const bottomNavItems = computed(() => [
  { key: "pengaturan", label: "Pengaturan", icon: "i-lucide-settings" },
  { key: "rsvp", label: "RSVP", icon: "i-lucide-mail-check" },
  { key: "tambah", label: "Tambah", icon: "i-lucide-plus", center: true },
  { key: "musik", label: "Musik", icon: "i-lucide-music", dot: !!store.undangan?.musik && store.musikAktif !== false },
  { key: "kirim", label: "Kirim", icon: "i-lucide-send" },
]);
// Desktop: pintasan Ringkasan pindah ke rail kiri (ikon saja)
const railUtility = computed(() => {
  const nav = Object.fromEntries(bottomNavItems.value.map((i) => [i.key, i]));
  // Urutan: pengaturan → isi → bantuan → hasil akhir; "Kirim" paling bawah sebagai tombol utama
  return [
    nav.pengaturan,
    { ...nav.rsvp, label: "Atur RSVP" },
    nav.musik,
    { key: "tutorial", label: "Tutorial", icon: "i-lucide-book-open" },
    { key: "preview", label: "Preview", icon: "i-lucide-eye" },
    { ...nav.kirim, cta: true },
  ].filter(Boolean);
});
useDesktopZoomGuard(computed(() => !isChildRoute.value)); // desktop: cubit trackpad / Ctrl+roda / Ctrl +−0 = zoom kanvas, bukan zoom halaman
const topMenu = computed(() => railUtility.value.filter((u) => u.key !== "preview" && u.key !== "kirim"));
// Editor 1: "Tambah" hanya menambah ELEMEN ke halaman yang sedang terbuka (tidak bisa tambah halaman)
const veAddOpen = ref(false);
const veLpRef = ref(null);
// section yang sedang dibuka di mode edit (Cover / Gallery / dst) dan punya pilihan layout
const veLayoutKey = computed(() => {
  if (!isVisualType.value || !sectionEditOpen.value) return "";
  const k = activeSec.value?.key;
  return k && (k === "opening" || TPL_SECTIONS.includes(k)) && templatesFor(k).length ? k : "";
});
const VE_ADD_ITEMS = [
  { k: "teks", label: "Teks", icon: "i-lucide-type" },
  { k: "foto", label: "Foto", icon: "i-lucide-image-plus" },
  { k: "tombol", label: "Tombol", icon: "i-lucide-mouse-pointer-click" },
  { k: "peta", label: "Peta", icon: "i-lucide-map-pin" },
  { k: "countdown", label: "Countdown", icon: "i-lucide-timer" },
  { k: "rsvp", label: "RSVP", icon: "i-lucide-mail-check" },
  { k: "gift", label: "Gift", icon: "i-lucide-gift" },
  { k: "lainnya", label: "Elemen lainnya", icon: "i-lucide-layout-grid" },
];
const soonOpen = ref(false); // modal "Elemen lainnya" (segera hadir)
const veGiftOpen = ref(false); // pemilih tipe Gift (kartu / tanpa kartu), sama seperti editor 2
// "Layout" (menggantikan "Halaman" di editor 2): ganti layout halaman yang sedang terbuka
function pickVeLayout() {
  veAddOpen.value = false;
  if (veLayoutKey.value) nextTick(() => veLpRef.value?.openPicker?.());
  else showToast("Buka dulu salah satu bagian (Cover, Gallery, Acara, dll.) lalu ketuk Tambah.");
}
function pickVeGift(kind) {
  veGiftOpen.value = false;
  if (!addToVisible(`gift:${kind}`)) showToast("Buka dulu salah satu bagian (Cover, Gallery, Acara, dll.) lalu ketuk Tambah.");
}
function pickVeAdd(kind) {
  veAddOpen.value = false;
  if (kind === "gift") { veGiftOpen.value = true; return; }
  if (kind === "lainnya") { soonOpen.value = true; return; }
  if (!addToVisible(kind)) showToast("Buka dulu salah satu bagian (Cover, Gallery, Acara, dll.) lalu ketuk Tambah.");
}
// Rail desktop: "Tambah" teratas hanya untuk Halaman (editor halaman) / Layout (editor visual); elemen ada di rail
const desktopTop = computed(() => isPageType.value
  ? { key: "halaman", label: "Halaman", icon: "i-lucide-file-plus" }
  : { key: "layout", label: "Layout", icon: "i-lucide-layout-template" });
const railElements = computed(() => {
  const base = VE_ADD_ITEMS.map((it) => (it.k === "rsvp" ? { ...it, label: "Form RSVP" } : it.k === "lainnya" ? { ...it, label: "Lainnya" } : it.k === "foto" ? { ...it, label: "Gambar" } : it));
  // editor halaman: "Kotak" dulu hanya ada di deretan chip di bawah kanvas (sudah dihapus) → pindah ke sidebar kiri
  if (isPageType.value) base.splice(Math.max(0, base.findIndex((i) => i.k === "lainnya")), 0, { k: "kotak", label: "Kotak", icon: "i-lucide-square-dashed" });
  return base;
});
function onRailAdd(k) {
  if (isPageType.value) pageEditorRef.value?.addByKey?.(k);
  else pickVeAdd(k);
}
function onBottomNav(key) {
  if (key === "halaman") return pageEditorRef.value?.openAddPage?.();
  if (key === "layout") return pickVeLayout();
  if (key === "tambah") return isPageType.value ? pageEditorRef.value?.openAddMenu?.() : (veAddOpen.value = true);
  shortcutMenus.value.find((m) => m.key === key)?.action?.();
}

// ── Custom Colors
// ── SHORTCUT MENU — ganti img path & width sesuai file iconmu
const shortcutMenus = computed(() => [
  {
    key: "pengaturan",
    label: "Pengaturan",
    img: "/icons/menu/pengaturan.png", // ← ganti path ikonmu
    width: "32px", // ← atur width bebas
    action: () => {
      // Hanya isi deskripsi default kalau masih kosong
      // judulPengaturan TIDAK diambil dari store.undangan.judul —
      // keduanya adalah field terpisah (metadata vs konten tema)
      if (!store.undangan.deskripsi) {
        store.undangan.deskripsi =
          "Tanpa Mengurangi Rasa Hormat. Kami Bermaksud Mengundang Bapak/Ibu/Saudara/i, Pada Acara Pernikahan Kami.";
      }
      // Tgl Acara Utama: tampilkan tanggal yang sudah tersimpan di database bila belum pernah diisi di sini
      if (store.undangan.tglAcaraUtama === undefined) {
        const saved = accountStore.getInvitationByEditorId?.(String(store.editorId))?.tanggalAcara;
        const iso = /^\d{4}-\d{2}-\d{2}$/.exec(String(saved || ""));
        if (iso) store.undangan.tglAcaraUtama = iso[0];
      }
      pengaturanOpen.value = true;
    },
  },
  {
    key: "rsvp",
    label: "RSVP",
    img: "/icons/menu/rsvp.png",
    width: "32px",
    action: () => {
      rsvpOpen.value = true;
    },
  },
  {
    key: "musik",
    label: "Music",
    img: "/icons/menu/music.png",
    width: "30px",
    action: () => {
      musikOpen.value = true;
    },
  },
  {
    key: "preview",
    label: "Preview",
    img: "/icons/menu/preview.png",
    width: "32px",
    action: () => openPreview(),
  },
  {
    key: "kirim",
    label: "Kirim",
    img: "/icons/menu/kirim.png",
    width: "28px",
    action: () => goToKirim(),
  },
  {
    key: "tutorial",
    label: "Tutorial",
    img: "/icons/menu/tutorial.png",
    width: "30px",
    action: () => {
      tutorialOpen.value = true;
    },
  },
]);

// ── SECTION ICONS — ganti img path & width sesuai file iconmu
// key harus sama dengan key di DEFAULT_SECTIONS di store
const sectionIcons = {
  opening: { img: "/icons/sections/cover.png", width: "38px" },
  mempelai: { img: "/icons/sections/mempelai.png", width: "38px" },
  welcome: { img: "/icons/sections/welcome.png", width: "36px" },
  quotes: { img: "/icons/sections/quotes.png", width: "36px" },
  acara: { img: "/icons/sections/acara.png", width: "34px" },
  galeri: { img: "/icons/sections/galeri.png", width: "36px" },
  rsvp: { img: "/icons/sections/rsvp.png", width: "34px" },
  maps: { img: "/icons/sections/maps.png", width: "36px" },
  lovestory: { img: "/icons/sections/lovestory.png", width: "34px" },
  gift: { img: "/icons/sections/gift.png", width: "34px" },
  rundown: { img: "/icons/sections/rundown.png", width: "32px" },
  dresscode: { img: "/icons/sections/dresscode.png", width: "36px" },
  contact: { img: "/icons/sections/contact.png", width: "32px" },
  penutup: { img: "/icons/sections/penutup.png", width: "34px" },
};

const customColors = [
  { key: "tombol", label: "Warna Tombol" },
  { key: "popup", label: "Custom Heading Modal" },
  { key: "efek", label: "Warna Efek" },
  { key: "border", label: "Custom Border" },
];

const warnaSaved = ref(false);
const colorOpen = ref(false);
// ── Background cover editor 1 (disimpan di store.sectionContents.bgCustom → ikut autosave & preview)
// Isi: custom, active, overlayColor, overlayAlpha, slideOn, slides[], slideFx, slideSec
const bgcOpen = ref(false);
const bgcPickerOpen = ref(false);
const bgcTarget = ref("custom"); // custom | slide
function bgcData() {
  if (!store.sectionContents.bgCustom) store.sectionContents.bgCustom = { custom: "", active: false };
  return store.sectionContents.bgCustom;
}
const bgcPage = computed(() => {
  const b = store.sectionContents.bgCustom || {};
  const main = store.undangan.fotoCouple || "";
  const custom = b.custom || "";
  // Isi cover SEBENARNYA (teks dari data undangan) supaya pratinjau modal Background = tampilan cover asli
  const sc = store.sectionContents || {};
  const op = sc.opening || {};
  const bride = sc.bride?.namaLengkap || "Hawa Putri Pertiwi";
  const groom = sc.groom?.namaLengkap || "Adam Putra Santosa";
  const txt = (id, text, size, extra = {}) => ({ id, type: "text", text, font: "'Cormorant Garamond', serif", size, color: "#ffffff", bold: false, italic: false, align: "center", mt: 0, ...extra });
  const elements = [
    txt("bgc-badge", op.badge || "Wedding Invitation", 13, { font: "'Lato', sans-serif" }),
    txt("bgc-judul", store.undangan.judul || "The Wedding Of", 18, { mt: 6 }),
    txt("bgc-nama", op.namaMempelai || `${bride} & ${groom}`, 26, { font: "'Great Vibes', cursive", mt: 6 }),
    txt("bgc-kepada", op.kepadaYth || "Kepada Yth.", 13, { font: "'Lato', sans-serif", mt: 150 }),
    txt("bgc-tamu", store.undangan.namaTamu || "Nama Tamu", 18, { bold: true, mt: 4 }),
    { id: "bgc-btn", type: "button", label: op.btnText || "▶ Play Invitation", action: "next", font: "'Lato', sans-serif", size: 14, color: "#ffffff", bg: "rgba(255,255,255,.22)", mt: 18 }
  ];
  return {
    name: "Cover",
    elements,
    bg: {
      main, custom, image: b.active && custom ? custom : main,
      overlayColor: b.overlayColor, overlayAlpha: b.overlayAlpha,
      slideOn: b.slideOn, slides: b.slides || [], slideFx: b.slideFx, slideSec: b.slideSec
    }
  };
});
// tombol Simpan di panel edit halaman → simpan ke database sekarang (tidak menunggu autosave)
function onPagePersist() {
  persistEditorSnapshot();
}
// Panel pengaturan (dialog) menempel di sisi yang sama dengan tombol yang membukanya: tombol di kolom kanan → panel di kanan, selain itu (kolom kiri, sidebar, halaman) → di kiri
function noteDockSide(e) {
  const t = e.target;
  if (!t?.closest || t.closest('[role="dialog"]')) return; // klik di dalam panel tidak mengubah sisi
  if (document.querySelector('[role="dialog"][data-state="open"]')) return; // panel masih terbuka: kunci sisinya (supaya tidak melompat saat menutup)
  document.documentElement.dataset.pmDock = t.closest("#pe-right-slot") ? "right" : "left";
}
onMounted(() => {
  document.addEventListener("pointerdown", noteDockSide, true);
  // SAKLAR UJI: buka halaman dengan ?dock=off untuk mematikan panel menempel (kartu melayang seperti semula) — untuk mencari penyebab kedip
  if (new URLSearchParams(location.search).get("dock") === "off") document.documentElement.dataset.pmNoDock = "1";
});
onUnmounted(() => { document.removeEventListener("pointerdown", noteDockSide, true); delete document.documentElement.dataset.pmDock; delete document.documentElement.dataset.pmNoDock; });
// Tombol "Save Draft" di navbar desktop: simpan ke database sekarang (autosave tetap berjalan)
async function saveDraft() {
  try { await persistEditorSnapshot(); showToast("Draft tersimpan"); }
  catch { showToast("Gagal menyimpan draft", "error"); }
}
function bgcSave() {
  // Simpan background cover langsung ke DB (tidak tunggu autosave), lalu tutup modal
  persistEditorSnapshot();
  bgcOpen.value = false; // tanpa toast sendiri: notifikasi simpan bawaan sudah muncul
}
function bgcFx(patch) { Object.assign(bgcData(), patch); }
function bgcUseMain() { bgcData().active = false; }
function bgcUseCustom() { const b = bgcData(); if (b.custom) b.active = true; }
function bgcRemove() { const b = bgcData(); b.custom = ""; b.active = false; }
function bgcOpenPicker(target) {
  bgcTarget.value = target;
  bgcOpen.value = false;
  nextTick(() => setTimeout(() => { bgcPickerOpen.value = true; }, 220));
}
function bgcPick() { bgcOpenPicker("custom"); }
function bgcPickSlide() { bgcOpenPicker("slide"); }
function bgcRemoveSlide(i) {
  const b = bgcData();
  const next = (b.slides || []).filter((_, k) => k !== i);
  b.slides = next;
  if (!next.length) b.slideOn = false;
}
function bgcPicked(url) {
  const b = bgcData();
  if (bgcTarget.value === "slide") {
    b.slides = [...(b.slides || []), url].slice(0, 8);
    b.slideOn = true;
  } else {
    b.custom = url;
    b.active = true;
  }
}
// Slideshow: pilih banyak foto sekaligus dari Media (maks. 8 foto)
const bgcMax = computed(() => Math.max(1, 8 - ((store.sectionContents.bgCustom && store.sectionContents.bgCustom.slides) || []).length));
function bgcPickedMany(urls) {
  const list = (urls || []).filter(Boolean);
  if (!list.length) return;
  const b = bgcData();
  b.slides = [...(b.slides || []), ...list].slice(0, 8);
  b.slideOn = true;
}
watch(bgcPickerOpen, (v) => {
  if (!v) setTimeout(() => { bgcOpen.value = true; }, 220);
});


// Tiap warna custom bisa dinonaktifkan: nilai dikosongkan → tampilan tanpa warna (transparan, mis. border hilang).
// Warna terakhir diingat di customColors._saved supaya saat diaktifkan lagi tidak hilang.
const isColorOn = (key) => !!store.customColors[key];
function toggleColor(key) {
  const c = store.customColors;
  if (isColorOn(key)) {
    c._saved = { ...(c._saved || {}), [key]: c[key] };
    c[key] = "";
  } else {
    c[key] = c._saved?.[key] || TEMA_DEFAULT_COLORS[store.temaSlug]?.[key] || TEMA_DEFAULT_COLORS["tema-1"][key];
  }
}

function simpanWarna() {
  // Broadcast perubahan warna langsung ke tab preview
  try {
    const bc = new BroadcastChannel("undangan-preview-sync");
    bc.postMessage({ type: "COLORS", customColors: { ...store.customColors } });
    bc.close();
  } catch (e) {}
  // Paksa simpan ke DB (tidak tunggu debounce watcher)
  persistEditorSnapshot();
  warnaSaved.value = true;
  setTimeout(() => {
    warnaSaved.value = false;
  }, 2800);
}

// ── Music — daftar lagu diambil dari assetStore (admin upload di /admin/asset)
const musikSearch = ref("");
const visibleCount = ref(6);
const playingUrl = ref("");
let _previewAudio = null;

function togglePlay(lagu) {
  if (!lagu.url) return;
  if (playingUrl.value === lagu.url) {
    _previewAudio?.pause();
    playingUrl.value = "";
    return;
  }
  if (_previewAudio) { _previewAudio.pause(); _previewAudio = null; }
  playingUrl.value = lagu.url;
  _previewAudio = new Audio(lagu.url);
  _previewAudio.volume = 0.7;
  _previewAudio.play().catch(() => {});
  _previewAudio.onended = () => { playingUrl.value = ""; };
}

// allLagu diambil live dari assetStore agar sinkron dengan admin
const allLagu = computed(() =>
  assetStore.musikAsset.map((m) => ({
    title: m.nama,
    artis: m.artis,
    url: m.url,
    durasi: m.durasi,
  })),
);

const filteredLagu = computed(() => {
  if (musikSearch.value.trim()) {
    const q = musikSearch.value.toLowerCase();
    return allLagu.value.filter(
      l =>
        l.title.toLowerCase().includes(q) ||
        (l.artis || "").toLowerCase().includes(q)
    );
  }
  return allLagu.value.slice(0, visibleCount.value);
});
function loadMoreMusik() {
  visibleCount.value = Math.min(visibleCount.value + 4, allLagu.value.length);
}
// Preview lagu otomatis berhenti begitu modal Musik ditutup (Selesai / klik luar). Pilihan lagu & saklar langsung tersimpan.
watch(musikOpen, (v) => {
  if (v) return;
  if (_previewAudio) { _previewAudio.pause(); _previewAudio = null; }
  playingUrl.value = "";
});

// Tombol panah kembali: selalu ke halaman daftar undangan (bukan history sebelumnya)
function goBackToUndangan() {
  const isAdmin = accountStore.currentUser?.role === "admin";
  router.replace(isAdmin ? "/admin/undangan" : "/undangan");
}

function goToKirim() {
  router.push(`/edit-undangan/${store.editorId}/kirim`);
}

const publicSlug = computed(() => {
  const raw = (store.undangan?.domain || store.slug || "").trim();
  return raw.replace(/^https?:\/\/[^/]+\//, "").replace(/^\//, "");
});

function syncPublicSlugFromDomain() {
  store.slug = publicSlug.value;
}

const expandedRsvpKey = ref(null);
// Banyak field boleh terbuka bersamaan (tidak perlu tutup satu-satu)
const expandedFields = reactive({});
function isFieldOpen(key) {
  return !!expandedFields[key];
}
function toggleFieldExpand(key) {
  // Baris "Background Cover" (section Opening) langsung membuka pengatur background
  if (key === "fotoCouple" && activeSec.value?.key === "opening") {
    bgcOpen.value = true;
    return;
  }
  expandedFields[key] = !expandedFields[key];
}
// Ringkasan nilai yang tampil langsung di baris field (sebelum diklik)
function fieldPreview(fd) {
  const clip = (t) => String(t ?? "").replace(/\s+/g, " ").trim();
  switch (fd.type) {
    case "image":
      return getFieldValue(fd) ? "Foto terpasang" : "";
    case "list": {
      const arr = getListItems(fd);
      if (!arr.length) return "";
      const first = arr
        .slice(0, 2)
        .map((i) => clip(`${i.waktu || ""} ${i.kegiatan || ""}`))
        .filter(Boolean)
        .join(" · ");
      return `${arr.length} item${first ? " — " + first : ""}`;
    }
    case "story-list": {
      const arr = getStoryItems(fd);
      if (!arr.length) return "";
      const first = arr
        .slice(0, 2)
        .map((i) => clip(i.title))
        .filter(Boolean)
        .join(" · ");
      return `${arr.length} momen${first ? " — " + first : ""}`;
    }
    case "color-list":
      return getColorList(fd).filter(Boolean).join(", ");
    case "countdown-config":
      return clip(
        (store.sectionContents?.[fd._s]?.[fd._kTarget] || "").replace("T", " "),
      );
    case "instagram": {
      const u = getIgUsername(fd);
      return u ? "@" + u : "";
    }
    default:
      return clip(getFieldValue(fd));
  }
}

function toggleExpandRsvp(key) {
  expandedRsvpKey.value = expandedRsvpKey.value === key ? null : key;
}

// ── Tutorial content
const tutorials = [
  {
    title: "Edit Konten",
    desc: 'Klik tombol "Edit" pada setiap section untuk mengubah teks, foto, dan detail undangan.',
  },
  {
    title: "Aktifkan Section",
    desc: "Gunakan toggle di setiap section untuk menampilkan atau menyembunyikan bagian tertentu.",
  },
  {
    title: "Drag & Drop",
    desc: "Seret section untuk mengubah urutan tampilan undangan kamu.",
  },
  {
    title: "Custom Warna",
    desc: "Ubah warna tombol, efek, dan teks sesuai selera di bagian Custom Colors.",
  },
  {
    title: "Kirim Undangan",
    desc: 'Klik tombol "Kirim" untuk membagikan link undangan ke tamu.',
  },
];

// ── Perpanjang
const selectedPaket = ref(null);
const selectedPayment = ref(null);

const perpanjangPaketList = [
  {
    id: "1bln",
    nama: "Paket 1 Bulan",
    durasi: "+30 hari aktif",
    harga: "29.000",
    hargaAsli: "",
    diskon: false,
    label: "",
  },
  {
    id: "3bln",
    nama: "Paket 3 Bulan",
    durasi: "+90 hari aktif",
    harga: "69.000",
    hargaAsli: "87.000",
    diskon: true,
    label: "Hemat 21%",
  },
  {
    id: "6bln",
    nama: "Paket 6 Bulan",
    durasi: "+180 hari aktif",
    harga: "119.000",
    hargaAsli: "174.000",
    diskon: true,
    label: "🔥 Terlaris",
  },
  {
    id: "12bln",
    nama: "Paket 1 Tahun",
    durasi: "+365 hari aktif",
    harga: "199.000",
    hargaAsli: "348.000",
    diskon: true,
    label: "Hemat 43%",
  },
];

const paymentMethods = [
  { id: "transfer", nama: "Transfer Bank (BCA / Mandiri / BNI)" },
  { id: "qris", nama: "QRIS" },
  { id: "gopay", nama: "GoPay / OVO / Dana" },
];

const selectedPaketData = computed(
  () => perpanjangPaketList.find((p) => p.id === selectedPaket.value) || null,
);

function konfirmasiPerpanjang() {
  if (!selectedPaket.value || !selectedPayment.value) return;
  alert(
    `Pesanan diterima!\nPaket: ${selectedPaketData.value?.nama}\nMetode: ${paymentMethods.find((p) => p.id === selectedPayment.value)?.nama}\n\nSilakan hubungi admin untuk konfirmasi pembayaran.`,
  );
  perpanjangOpen.value = false;
  selectedPaket.value = null;
  selectedPayment.value = null;
}

// ── Upload Thumbnail WA (modal Pengaturan) → simpan ke Supabase Storage
async function onThumbnailUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  isUploading.value = true;
  try {
    const ext = file.name.split(".").pop();
    const fileName = `undangan/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("foto-assets")
      .upload(fileName, file, { upsert: false });

    if (error) {
      console.error("Upload thumbnail gagal:", error);
      showToast("❌ Upload foto gagal, coba lagi.", "error");
      return;
    }

    const { data: publicData } = supabase.storage
      .from("foto-assets")
      .getPublicUrl(fileName);

    const url = publicData.publicUrl;
    // Simpan ke store (reactive) — hanya thumbnailWa, tidak mengubah fotoCouple/cover tema
    store.undangan = { ...store.undangan, thumbnailWa: url };

    // Paksa simpan snapshot sekarang agar tidak menunggu debounce watcher
    if (store.editorId) {
      accountStore.saveEditorSnapshot(String(store.editorId), {
        editorId: store.editorId,
        slug: store.slug,
        temaSlug: store.temaSlug,
        undangan: JSON.parse(JSON.stringify(store.undangan)),
        sectionContents: JSON.parse(JSON.stringify(store.sectionContents)),
        sectionStates: JSON.parse(JSON.stringify(store.sectionStates)),
        sectionOrder: [...store.sectionOrder],
        customColors: JSON.parse(JSON.stringify(store.customColors)),
        textColors: JSON.parse(JSON.stringify(store.textColors)),
        rsvpFields: JSON.parse(JSON.stringify(store.rsvpFields)),
        daftarTamu: JSON.parse(JSON.stringify(store.daftarTamu)),
        musikAktif: store.musikAktif,
        rsvpAktif: store.rsvpAktif,
        undanganAktif: store.undanganAktif,
        soundEffectAktif: store.soundEffectAktif,
        soundTypingAktif: store.soundTypingAktif,
        showLogoWatermark: store.showLogoWatermark,
        showMusikWatermark: store.showMusikWatermark,
      });
    }
  } catch (err) {
    console.error("Upload thumbnail error:", err);
    showToast("❌ Terjadi kesalahan saat upload.", "error");
  } finally {
    isUploading.value = false;
    e.target.value = "";
  }
}

// ── Simpan Pengaturan WA (judul, deskripsi, domain, thumbnail)
async function simpanPengaturan() {
  if (store.editorId) {
    await accountStore.saveEditorSnapshot(String(store.editorId), {
      editorId: store.editorId,
      slug: store.slug,
      temaSlug: store.temaSlug,
      undangan: JSON.parse(JSON.stringify(store.undangan)),
      sectionContents: JSON.parse(JSON.stringify(store.sectionContents)),
      sectionStates: JSON.parse(JSON.stringify(store.sectionStates)),
      sectionOrder: [...store.sectionOrder],
      customColors: JSON.parse(JSON.stringify(store.customColors)),
      textColors: JSON.parse(JSON.stringify(store.textColors)),
      rsvpFields: JSON.parse(JSON.stringify(store.rsvpFields)),
      daftarTamu: JSON.parse(JSON.stringify(store.daftarTamu)),
      musikAktif: store.musikAktif,
      rsvpAktif: store.rsvpAktif,
      undanganAktif: store.undanganAktif,
      soundEffectAktif: store.soundEffectAktif,
      soundTypingAktif: store.soundTypingAktif,
      showLogoWatermark: store.showLogoWatermark,
      showMusikWatermark: store.showMusikWatermark,
    });
  }
  pengaturanOpen.value = false;
}
</script>

<style scoped>
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* ══ PAGE LOADING SCREEN ══ */
/* ══ LOADING OVERLAY (tampil di atas editor) ══ */
.ep-page-loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(20, 60, 55, 0.55);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
/* UNUSED — kept as dead class to avoid breaking anything */
.ep-page-loading {
  position: fixed;
  inset: 0;
  background: #a8dccb;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.ep-loading-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 40px 36px;
  text-align: center;
  background: #a8dccb;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  min-width: 260px;
  max-width: 320px;
}
.ep-loading-logo-wrap {
  width: 96px;
  height: 96px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}
/* SVG spinning ring */
.ep-spin-ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  animation: ep-ring-spin 1.1s linear infinite;
}
@keyframes ep-ring-spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
.ep-loading-logo {
  width: 58px;
  height: 58px;
  object-fit: contain;
  position: relative;
  z-index: 1;
}
.ep-loading-title {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  margin: 0;
  letter-spacing: 0.2px;
  line-height: 1.4;
}
.ep-loading-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
  line-height: 1.5;
}
/* Overlay fade transition */
.ep-overlay-fade-enter-active,
.ep-overlay-fade-leave-active {
  transition: opacity 0.35s ease;
}
.ep-overlay-fade-enter-from,
.ep-overlay-fade-leave-to {
  opacity: 0;
}

/* Desktop: frame HP di tengah, latar brand lembut, bayangan halus */
@media (min-width: 768px) {
  .ep-root { box-shadow: 0 0 0 1px #e6edf3, 0 24px 60px rgba(15, 23, 42, 0.08); left: 44px; } /* geser setengah lebar rail (88px) → frame HP tepat di tengah area kanan rail */
}
/* ruang untuk bottom nav editor di mobile */
@media (max-width: 767px) {
  .ep-root { padding-bottom: calc(78px + env(safe-area-inset-bottom, 0px)); }
}
.ep-root {
  min-height: 100dvh;
  background: #f5f7fa;
  font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  color: #004835;
  display: flex;
  flex-direction: column;
  max-width: 480px;
  margin: 0 auto;
  position: relative;
}

/* ── BODY ── */
.ep-body {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 24px;
}

/* ── INFO STRIP ── */
.ep-info-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: #fff;
  border-bottom: 1px solid #f0f4f8;
}
.ep-info-left {
  display: flex;
  flex-direction: column;
}
.ep-info-label {
  font-size: 11px;
  color: #9ca3af;
  font-weight: 500;
}
.ep-info-date {
  font-size: 12px;
  color: #374151;
  font-weight: 600;
}
.ep-perpanjang-btn {
  background: #004835;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}
.ep-perpanjang-btn:hover {
  background: #0a5c45;
}

/* ── PROMO BANNER ── */
.ep-promo-banner {
  margin: 12px 16px;
  background: linear-gradient(135deg, #004835, #2d4a70);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.ep-promo-content {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ep-promo-avatar img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.3);
}
.ep-promo-text {
  display: flex;
  flex-direction: column;
}
.ep-promo-text strong {
  font-size: 13px;
  color: #fff;
  font-weight: 700;
}
.ep-promo-text span {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.75);
}
.ep-promo-wa-btn {
  background: #25d366;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 7px 12px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 5px;
  text-decoration: none;
  flex-shrink: 0;
  transition: background 0.15s;
}
.ep-promo-wa-btn:hover {
  background: #1ebe5a;
}

/* ── SHORTCUT GRID ── */
/* desktop/tablet: pintasan sudah ada di rail kiri */
@media (min-width: 768px) { .ep-root .ep-shortcut-grid { display: none !important; } }
.ep-extra { display: contents; }
.pg-extra:empty { display: none; }
.pg-extra { margin-top: 18px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
/* sudah punya tombol sendiri di sidebar, atau bukan pengaturan */
.pg-extra .ep-shortcut-grid,
.pg-extra .ep-mrow,
.pg-extra .ep-promo-banner,
.pg-extra .ep-set-head,
.pg-extra .ep-admin-bar { display: none !important; }
.pg-extra .ep-extra > * { margin: 0 0 10px !important; }
.pg-extra .ep-info-strip,
.pg-extra .ep-status-card,
.pg-extra .ep-colors-card,
.pg-extra .ep-wm-section { border: 1px solid #e2e8f0; border-radius: 12px; background: #fff; box-shadow: none; }
.pg-extra .ep-info-strip,
.pg-extra .ep-status-card,
.pg-extra .ep-colors-card { padding: 12px 14px; }
.pg-extra .ep-status-row { display: flex; flex-direction: column; gap: 10px; padding: 0; border: 0; }
.ep-shortcut-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 12px 16px;
  background: #fff;
  border-bottom: 1px solid #f0f4f8;
}
.ep-sc-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  background: #fff;
  border: 1.5px solid #a8dccb;
  border-radius: 12px;
  padding: 12px 8px 10px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  transition: all 0.15s;
  box-shadow:
    0 4px 0 #a8dccb,
    0 6px 12px rgba(168, 220, 203, 0.25);
}
.ep-sc-item:hover {
  background: #ffffff;
  border-color: #a8dccb;
  transform: translateY(2px);
  box-shadow:
    0 2px 0 #a8dccb,
    0 4px 8px rgba(168, 220, 203, 0.2);
}
.ep-sc-ico {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
}

/* ── STATUS ROW ── */
.ep-status-row {
  padding: 12px 16px 0;
}
.ep-status-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 14px 16px;
  margin-bottom: 10px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
}
.ep-status-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ep-status-label {
  font-size: 14px;
  font-weight: 700;
  color: #004835;
}
.ep-badge-aktif {
  display: inline-flex;
  align-items: center;
  background: #dcfce7;
  color: #15803d;
  border-radius: 50px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 700;
}

.ep-badge-nonaktif {
  display: inline-flex;
  align-items: center;
  background: #fee2e2;
  color: #ef4444;
  border-radius: 50px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 700;
}

/* ── TOGGLE SWITCH ── */
.ep-toggle {
  position: relative;
  width: 46px;
  height: 26px;
  background: #d1d5db;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: background 0.25s;
  flex-shrink: 0;
  padding: 0;
}
.ep-toggle-sm {
  width: 38px;
  height: 22px;
}
.ep-toggle-on {
  background: #a8dccb;
}
.ep-toggle-knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  background: #fff;
  border-radius: 50%;
  transition: left 0.25s;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
}
.ep-toggle-sm .ep-toggle-knob {
  width: 16px;
  height: 16px;
}
.ep-toggle-on .ep-toggle-knob {
  left: calc(100% - 23px);
}
.ep-toggle-sm.ep-toggle-on .ep-toggle-knob {
  left: calc(100% - 19px);
}

/* ── CUSTOM COLORS CARD ── */
.ep-colors-card {
  margin: 12px 16px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 18px 16px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
}
.ep-colors-title {
  font-size: 14px;
  font-weight: 800;
  color: #004835;
  margin-bottom: 14px;
}
.ep-colors-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 12px;
}
.ep-color-item {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 12px;
  cursor: pointer;
  position: relative;
  min-width: 0;
  transition:
    border-color 0.15s,
    box-shadow 0.15s,
    background 0.15s;
}
.ep-color-item:hover {
  border-color: #a8dccb;
  background: #f8fffe;
  box-shadow: 0 2px 8px rgba(168, 220, 203, 0.22);
}
.ep-color-item:focus-within {
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.3);
}
.ep-color-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.ep-color-dot {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  flex-shrink: 0;
  border: 1px solid rgba(15, 23, 42, 0.12);
  box-shadow: inset 0 0 0 2px #fff;
  pointer-events: none;
}
.ep-color-tog { position: relative; z-index: 2; margin-left: auto; flex-shrink: 0; }
.ep-color-off .ep-color-dot { background: repeating-linear-gradient(45deg, #e2e8f0 0 4px, #f8fafc 4px 8px); }
.ep-color-off .ep-color-lbl { color: #94a3b8; }
.ep-color-off { cursor: default; }
.ep-color-sub { display: block; font-size: 10.5px; font-weight: 500; color: #94a3b8; }
.ep-color-lbl {
  font-size: 12.5px;
  font-weight: 600;
  color: #334155;
  line-height: 1.25;
  pointer-events: none;
}
.ep-colors-tutorial {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: #004835;
  font-weight: 700;
  margin-bottom: 14px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #ecfaf8;
  text-decoration: none;
  transition: background 0.15s;
}
.ep-colors-tutorial:hover {
  background: #d9f4f0;
}
.ep-save-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  background: #004835;
  color: #fff;
  border: none;
  border-radius: 12px;
  padding: 13px 16px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 72, 53, 0.25);
  transition:
    background 0.15s,
    transform 0.1s,
    box-shadow 0.15s;
}
.ep-save-btn:hover {
  background: #0a5c45;
  box-shadow: 0 4px 12px rgba(0, 72, 53, 0.3);
}

/* ── Color saved notice ── */
.ep-color-saved-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  border: 1.5px solid #6ee7b7;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 700;
  color: #065f46;
  margin-top: 8px;
}

/* Transition */
.color-saved-enter-active {
  transition: all 0.3s ease;
}
.color-saved-leave-active {
  transition: all 0.4s ease;
}
.color-saved-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}
.color-saved-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.ep-save-btn:active {
  transform: scale(0.97);
}


/* ── SECTION LIST: accordion, isi tampil langsung ── */
.ve-extra-title {
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  margin: 4px 2px 0;
}
.ep-acc-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 16px;
  margin-top: 4px;
}
.ep-acc-item {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 6px rgba(0, 72, 53, 0.1);
  overflow: hidden;
  scroll-margin-top: 70px;
  transition: box-shadow 0.15s;
}
.ep-acc-item.ep-acc-open {
  box-shadow: 0 0 0 1.5px #a8dccb, 0 4px 16px rgba(168, 220, 203, 0.22);
}
.ep-acc-item.ep-sec-off .ep-acc-head {
  opacity: 0.55;
}
.ep-acc-item.ep-acc-over { box-shadow: 0 -3px 0 #a8dccb; }
.ep-acc-item.ep-acc-over-end { box-shadow: 0 3px 0 #a8dccb; }
.ep-acc-item.ep-acc-dragging {
  position: relative;
  z-index: 20;
  opacity: 0.92;
  transition: none;
  pointer-events: none;
  filter: drop-shadow(0 8px 14px rgba(0, 72, 53, 0.28));
}
.ep-acc-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  cursor: pointer;
  background: #fff;
}
.ep-acc-handle {
  color: #f97316;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  margin: -8px -6px -8px -8px;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
.ep-acc-item.ep-sec-off .ep-acc-handle { color: #64748b; }
.ep-acc-name {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  color: #004835;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ep-acc-chev {
  flex-shrink: 0;
  color: #94a3b8;
  transition: transform 0.2s;
}
.ep-acc-open .ep-acc-chev {
  transform: rotate(180deg);
}
.ep-acc-editbtn {
  flex-shrink: 0;
  height: 34px;
  min-width: 58px;
  padding: 0 12px;
  border: none;
  border-radius: 8px;
  background: #cbd1d9;
  color: #004835;
  font-size: 14px;
  cursor: pointer;
}
.ep-acc-editbtn-on {
  box-shadow: 0 0 0 2px #aab3be;
}
.ep-cover-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.ep-cover-acts { display: inline-flex; gap: 8px; flex: 0 0 auto; }
.ep-cover-ttl { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ep-cover-bg { flex: 0 0 auto; white-space: nowrap; }
.ep-cover-bg :deep(svg), .ep-cover-bg :deep(.iconify), .ep-cover-bg :deep([class*="i-lucide"]) { flex: 0 0 auto; }
/* layar sempit: tombol Layout/Background jadi ikon saja supaya judul & tombol tidak berdesakan */
@media (max-width: 360px) { .ep-cover-bg { padding: 0; width: 38px; justify-content: center; } .ep-cover-bg span { display: none; } }
.ep-tpl-bar { margin-bottom: 12px; }
.ep-cover-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; }
.ep-cover-ttl { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: #004835; }
.ep-cover-ttl :deep(svg), .ep-cover-ttl .iconify { font-size: 18px; color: #00664b; }
.ep-cover-bg { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 14px; border: 1px solid #cbd5e1; border-radius: 10px; background: #fff; color: #004835; font-size: 13px; font-weight: 700; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.ep-cover-bg:active { background: #e6f4f1; border-color: #a8dccb; }
.ep-tpl-body {
  max-width: 420px;
  margin: 0 auto;
}
.ep-tpl-name {
  display: block;
  width: 100%;
  height: 38px;
  margin-bottom: 10px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 0 12px;
  font-size: 14px;
  color: #004835;
  background: #fff;
}
.ep-acc-panel {
  border-top: 1px solid #edf2f7;
  background: #fafcfc;
}
.ep-acc-body {
  padding: 14px;
}
.ep-acc-footer {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
.ep-acc-btn-close,
.ep-acc-btn-save {
  flex: 1;
  border: none;
  border-radius: 10px;
  padding: 11px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.ep-acc-btn-close {
  background: #eef2f6;
  color: #475569;
}
.ep-acc-btn-save {
  background: #004835;
  color: #fff;
}

/* ── SECTION LIST ── */
.ep-section-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 0 16px;
  margin-top: 4px;
}
.ep-sec-card {
  background: #fff;
  border: 1.5px solid #a8dccb;
  border-radius: 14px;
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: grab;
  transition: all 0.15s;
  box-shadow:
    0 4px 0 #a8dccb,
    0 6px 16px rgba(168, 220, 203, 0.2);
  height: 137px;
  position: relative;
  justify-content: center;
  box-sizing: border-box;
}
.ep-sec-card:hover {
  border-color: #a8dccb;
  background: #f9fffe;
  transform: translateY(2px);
  box-shadow:
    0 2px 0 #a8dccb,
    0 4px 8px rgba(168, 220, 203, 0.15);
}
.ep-sec-card.ep-sec-off {
  opacity: 0.5;
}
.ep-sec-toggle-corner {
  position: absolute !important;
  top: 8px;
  right: 8px;
}
.ep-sec-ico-wrap {
  width: 56px;
  height: 56px;
  background: #f0faf9;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ep-sec-ico {
  display: flex;
}
.ep-sec-ico-img {
  display: block;
  object-fit: contain;
  width: 56px;
  height: 56px;
}
.ep-sec-name {
  font-size: 12px;
  font-weight: 700;
  color: #004835;
  text-align: center;
}
.ep-sec-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ep-edit-btn {
  background: #004835;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 5px 14px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}
.ep-edit-btn:hover {
  background: #0a5c45;
}

/* ── MUSIC STRIP ── */
.ep-mrow { margin: 10px 16px 0; display: flex; align-items: center; gap: 10px; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 10px 16px; } /* sejajar dengan kartu Status Undangan di atasnya */
.ep-mrow-ico { color: #b76b78; flex-shrink: 0; }
.ep-mrow-name { flex: 1; min-width: 0; font-size: 13px; color: #004835; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ep-mrow-sw { flex: none; width: 46px; height: 28px; border-radius: 999px; border: 0; background: #cbd5e1; padding: 3px; display: inline-flex; align-items: center; cursor: pointer; transition: background-color .2s; -webkit-tap-highlight-color: transparent; }
.ep-mrow-sw i { width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(15, 23, 42, .3); transition: transform .2s; }
.ep-mrow-sw.on { background: #00664b; }
.ep-mrow-sw.on i { transform: translateX(18px); }
.ep-mrow-pick { flex: none; min-height: 34px; padding: 0 12px; border-radius: 10px; border: 1px solid #cbd5e1; background: #fff; color: #004835; font-size: 13px; font-weight: 700; cursor: pointer; white-space: nowrap; -webkit-tap-highlight-color: transparent; }
.ep-mrow-pick:active { background: #e6f4f1; border-color: #a8dccb; }
@media (prefers-reduced-motion: reduce) { .ep-mrow-sw, .ep-mrow-sw i { transition: none; } }
.ep-music-strip {
  margin: 14px 16px 0;
  background: #fff;
  border: 1px solid #edf2f7;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 1px 8px rgba(0, 72, 53, 0.05);
}
.ep-set-head { margin: 22px 16px 0; padding-top: 18px; border-top: 1px solid #e2e8f0; }
.ep-set-title { font-size: 16px; font-weight: 800; color: #004835; margin: 0; }
.ep-set-sub { font-size: 12px; color: #6b7c7a; margin: 3px 0 2px; }

/* ── WATERMARK ── */
.ep-wm-section { margin: 12px 16px 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 16px; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05); }
.ep-wm-head { display: flex; align-items: flex-start; gap: 12px; }
.ep-wm-ico { width: 36px; height: 36px; border-radius: 10px; background: #eef7f6; color: #004835; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ep-wm-title { font-size: 14px; font-weight: 800; color: #004835; margin: 0; }
.ep-wm-sub { font-size: 12px; color: #6b7c7a; margin: 2px 0 0; line-height: 1.4; }
.ep-wm-list { list-style: none; margin: 12px 0 0; padding: 0; }
.ep-wm-row { display: flex; align-items: center; gap: 10px; padding: 12px 0; border-top: 1px solid #f1f5f4; }
.ep-wm-row-main { flex: 1; min-width: 0; }
.ep-wm-name { display: block; font-size: 13.5px; font-weight: 700; color: #004835; }
.ep-wm-desc { display: block; font-size: 11.5px; color: #9ca3af; margin-top: 2px; }
.ep-wm-pill { display: inline-flex; align-items: center; border-radius: 999px; padding: 3px 10px; font-size: 11px; font-weight: 700; white-space: nowrap; flex-shrink: 0; }
.ep-wm-pill--on { background: #fef3c7; color: #92400e; }
.ep-wm-pill--off { background: #dcfce7; color: #15803d; }
.ep-wm-hapus-btn { display: inline-flex; align-items: center; justify-content: center; height: 32px; padding: 0 14px; border: 1px solid #004835; border-radius: 8px; background: #fff; color: #004835; font-size: 12px; font-weight: 700; text-decoration: none; flex-shrink: 0; transition: background .15s, color .15s; }
.ep-wm-hapus-btn:hover { background: #004835; color: #fff; }
.ep-wm-note { margin: 4px 0 0; padding-top: 10px; border-top: 1px solid #f1f5f4; font-size: 11.5px; color: #6b7c7a; line-height: 1.45; }
.ep-music-strip-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.ep-music-strip-title {
  font-size: 14px;
  font-weight: 800;
  color: #004835;
}
.ep-music-now {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
}
.ep-music-name {
  font-size: 12px;
  color: #374151;
  flex: 1;
  font-weight: 500;
}
.ep-music-ganti-btn {
  background: #e0f7f4;
  color: #004835;
  border: none;
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.ep-music-actions {
  display: flex;
  gap: 10px;
}

/* ── BUTTONS ── */
.ep-snd-pick { align-self: flex-start; margin-top: 4px; padding: 3px 10px; border: 1px solid #d1d5db; border-radius: 999px; background: #fff; color: #004835; font-size: 11.5px; font-weight: 700; cursor: pointer; }
.ep-snd-pick:hover { border-color: #7c3aed; color: #7c3aed; }
.snd-list { display: flex; flex-direction: column; gap: 8px; }
.snd-item { display: flex; align-items: stretch; gap: 8px; border: 1.5px solid #e2e8f0; border-radius: 12px; background: #fff; overflow: hidden; }
.snd-item.on { border-color: #7c3aed; background: #f5f3ff; }
.snd-main { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: none; background: transparent; text-align: left; cursor: pointer; }
.snd-radio { flex: 0 0 18px; width: 18px; height: 18px; border-radius: 50%; border: 2px solid #cbd5e1; box-sizing: border-box; }
.snd-item.on .snd-radio { border-color: #7c3aed; background: radial-gradient(circle, #7c3aed 0 45%, transparent 50%); }
.snd-txt { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.snd-name { font-size: 13.5px; font-weight: 700; color: #004835; }
.snd-desc { font-size: 11.5px; color: #64748b; }
.snd-play { flex: 0 0 48px; border: none; border-left: 1px solid #e2e8f0; background: #f8fafc; color: #004835; font-size: 14px; cursor: pointer; }
.snd-play:hover { background: #ede9fe; color: #7c3aed; }
.snd-off { margin: 4px 0 0; font-size: 12px; color: #b45309; }
.ep-btn-outline {
  flex: 1;
  background: #fff;
  color: #004835;
  border: 1.5px solid #d1d5db;
  border-radius: 10px;
  padding: 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
}
.ep-btn-outline:hover {
  border-color: #a8dccb;
  color: #004835;
}
.ep-btn-primary {
  flex: 1;
  background: #004835;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background 0.15s;
}
.ep-btn-primary:hover {
  background: #0a5c45;
}
.ep-btn-dark {
  background: #004835;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
}
.ep-btn-dark-full {
  width: 100%;
  background: #004835;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 11px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  margin-top: 10px;
}
.ep-btn-danger {
  background: #fee2e2;
  color: #dc2626;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* ── ADMIN BAR ── */
.ep-admin-bar {
  margin: 14px 16px;
}
.ep-admin-btn {
  display: block;
  width: 100%;
  background: #004835;
  color: #fff;
  border: none;
  border-radius: 12px;
  padding: 15px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  text-align: center;
  text-decoration: none;
  transition: background 0.15s;
}
.ep-admin-btn:hover {
  background: #0a5c45;
}

/* ── PREVIEW OVERLAY ── */
/* ════════════════════
   MODAL STYLES
════════════════════ */
.modal-body-pad {
  padding: 6px 16px 12px;
}

/* Force light modal regardless system theme */
:deep(.u-modal-content) {
  background: #ffffff !important;
  color: #004835 !important;
  overflow: hidden !important;
  box-shadow: 0 18px 48px rgba(0, 72, 53, 0.18) !important;
  display: flex !important;
  flex-direction: column !important;
  /* ── Paksa center presisi di tengah layar (override posisi bawaan Nuxt UI) ── */
  position: fixed !important;
  top: 50% !important;
  left: 50% !important;
  right: auto !important;
  bottom: auto !important;
  margin: 0 !important;
  transform: translate(-50%, -50%) !important;
  max-height: 85dvh !important;
}

:deep(.u-modal-body) {
  overflow-y: auto !important;
}

:deep(.u-modal-header),
:deep(.u-modal-body),
:deep(.u-modal-footer) {
  background: #ffffff !important;
  color: #004835 !important;
}

:deep(.u-modal-header) {
  min-height: 64px !important;
  padding: 18px 24px !important;
  border-bottom: 1px solid #edf2f7 !important;
}

:deep(.u-modal-body) {
  padding: 0 !important;
}

:deep(.u-modal-footer) {
  padding: 18px 24px !important;
  border-top: 1px solid #edf2f7 !important;
}
.modal-section-label {
  font-size: 14px;
  font-weight: 800;
  color: #004835;
}
.modal-section-sub {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
  margin-bottom: 14px;
}
.modal-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.modal-row-label {
  font-size: 14px;
  font-weight: 700;
  color: #004835;
}

/* RSVP */
.rsvp-fields-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}
.rsvp-field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #edf2f7;
  border-radius: 10px;
  padding: 12px 14px;
  background: #fafbfc;
}
.rsvp-field-name {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}
.rsvp-field-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Pengaturan */
.modal-field-group {
  margin-bottom: 14px;
}
.modal-field-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: #374151;
  margin-bottom: 6px;
}
.modal-input {
  width: 100%;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 11px 14px;
  font-size: 13px;
  color: #004835;
  outline: none;
  font-family: inherit;
  transition: border-color 0.2s;
}
.modal-input:focus {
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.15);
}
.domain-input-wrap {
  display: flex;
  align-items: stretch;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
}
.domain-input-wrap:focus-within {
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.15);
}
.domain-prefix {
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  background: #f8fafc;
  border-right: 1.5px solid #e2e8f0;
  white-space: nowrap;
}
.domain-input {
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
.fe-help { margin: 0 0 10px; font-size: 13px; color: #64748b; line-height: 1.45; }
.fe-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px; font-size: 12px; color: #94a3b8; min-height: 20px; }
.fe-reset { border: none; background: none; padding: 4px 2px; font-size: 12.5px; font-weight: 600; color: #00664b; cursor: pointer; }
.fe-reset:active { opacity: 0.7; }
.modal-textarea {
  width: 100%;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px 14px;
  font-size: 16px;
  line-height: 1.5;
  color: #004835;
  outline: none;
  font-family: inherit;
  resize: vertical;
  min-height: 112px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}
.modal-textarea:focus {
  border-color: #a8dccb;
}

/* Music modal */
.mz { display: flex; flex-direction: column; gap: 14px; padding: 14px 16px 16px; }
.mz-status { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; color: #fff; background: linear-gradient(135deg, #004835, #2b4c73); }
.mz-status.off { background: #f1f5f9; color: #64748b; }
.mz-status-ico { width: 40px; height: 40px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; background: rgba(255, 255, 255, 0.14); }
.mz-status.off .mz-status-ico { background: #e2e8f0; }
.mz-status-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.mz-status-label { font-size: 11px; font-weight: 700; letter-spacing: 0.4px; text-transform: uppercase; opacity: 0.7; }
.mz-status-now { font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mz-search { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 12px; border: 1.5px solid #e2e8f0; border-radius: 12px; background: #fff; color: #94a3b8; transition: border-color 0.15s, box-shadow 0.15s; }
.mz-search:focus-within { border-color: #a8dccb; box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.25); color: #004835; }
.mz-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 14px; color: #004835; -webkit-appearance: none; appearance: none; }
.mz-search input::placeholder { color: #94a3b8; }
.mz-search input::-webkit-search-cancel-button { display: none; }
.mz-search-clear { width: 22px; height: 22px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; background: #e2e8f0; color: #475569; flex-shrink: 0; }
.mz-search-clear:hover { background: #cbd5e1; }
.mz-meta { display: flex; justify-content: space-between; align-items: center; margin-top: -6px; font-size: 12px; font-weight: 600; color: #94a3b8; }
.mz-meta-play { color: #004835; }
.mz-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.mz-item { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1.5px solid #eef2f6; border-radius: 14px; background: #fff; transition: border-color 0.15s, background 0.15s; }
.mz-item:hover { border-color: #cfe9e5; background: #fafdfd; }
.mz-item.is-selected { border-color: #a8dccb; background: rgba(168, 220, 203, 0.12); }
.mz-play { width: 42px; height: 42px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; background: #004835; color: #fff; transition: background 0.15s, transform 0.1s; }
.mz-play:hover { background: #27476b; }
.mz-play:active { transform: scale(0.95); }
.mz-play.is-playing { background: #a8dccb; }
.mz-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.mz-title { font-size: 14px; font-weight: 700; line-height: 1.25; color: #004835; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mz-sub { display: flex; align-items: center; font-size: 12px; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mz-eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; margin-right: 6px; flex-shrink: 0; }
.mz-eq i { display: block; width: 3px; height: 100%; border-radius: 1px; background: #a8dccb; transform-origin: bottom; animation: mz-eq 0.9s ease-in-out infinite; }
.mz-eq i:nth-child(2) { animation-delay: 0.2s; }
.mz-eq i:nth-child(3) { animation-delay: 0.4s; }
@keyframes mz-eq { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }
.mz-pick { display: inline-flex; align-items: center; gap: 5px; height: 34px; padding: 0 14px; border-radius: 10px; flex-shrink: 0; border: 1.5px solid #004835; background: #fff; color: #004835; font-size: 12px; font-weight: 700; white-space: nowrap; transition: background 0.15s, color 0.15s; }
.mz-pick:hover { background: #004835; color: #fff; }
.mz-pick.is-active { border-color: #a8dccb; background: #a8dccb; color: #004835; }
.mz-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 28px 12px; text-align: center; color: #94a3b8; font-size: 13px; }
.mz-empty p { margin: 0; }
.mz-more { width: 100%; height: 42px; border: 1.5px dashed #cbd5e1; border-radius: 12px; background: transparent; color: #475569; font-size: 13px; font-weight: 700; transition: border-color 0.15s, color 0.15s; }
.mz-more:hover { border-color: #a8dccb; color: #004835; }
@media (max-width: 380px) {
  .mz { padding: 12px; }
  .mz-item { gap: 10px; padding: 9px 10px; }
  .mz-pick { padding: 0 11px; }
}

/* Kirim Undangan */
.kirim-note-box {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 14px;
  background: #fafbfc;
  margin-bottom: 14px;
}
.kirim-note-title {
  font-size: 13px;
  font-weight: 800;
  color: #004835;
  margin-bottom: 8px;
}
.kirim-note-list {
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.kirim-note-list li {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.55;
}
.kirim-section-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 14px;
  background: #fff;
  margin-bottom: 12px;
}
.kirim-card-title {
  font-size: 13px;
  font-weight: 800;
  color: #004835;
  margin-bottom: 10px;
}
.kirim-link-url {
  display: block;
  font-size: 12px;
  color: #a8dccb;
  font-weight: 600;
  word-break: break-all;
  margin-bottom: 8px;
  text-decoration: underline;
}
.kirim-link-actions {
  display: flex;
  gap: 10px;
}
.kirim-share-btn {
  justify-content: center;
  display: flex;
  align-items: center;
  gap: 6px;
}
.kirim-pesan-preview {
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 10px;
  padding: 12px;
  font-size: 12px;
  color: #374151;
  line-height: 1.7;
}
.kirim-stats-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 12px;
}
.kirim-stat-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  background: #fff;
}
.kirim-stat-label {
  display: block;
  font-size: 12px;
  color: #6b7280;
  font-weight: 600;
  margin-bottom: 4px;
}
.kirim-stat-val {
  font-size: 26px;
  font-weight: 900;
}
.kirim-hadir {
  color: #16a34a;
}
.kirim-tidak {
  color: #dc2626;
}
.kirim-tamu-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}
.kirim-tamu-search {
  display: flex;
  align-items: center;
  gap: 0;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 10px;
}
.kirim-tamu-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.kirim-tamu-selected {
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 6px;
}
.kirim-tamu-list {
  min-height: 40px;
}
.kirim-tamu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 4px;
  border-bottom: 1px solid #f3f4f6;
  font-size: 12px;
  color: #374151;
}
.kirim-tamu-status {
  font-size: 11px;
  font-weight: 700;
}
.kirim-tamu-status.hadir {
  color: #16a34a;
}
.kirim-tamu-status.tidak {
  color: #dc2626;
}
.kirim-tamu-empty {
  font-size: 12px;
  color: #9ca3af;
  text-align: center;
  padding: 16px 0;
}

/* Section edit */
.sec-preview-wrap {
  border: 1px solid #edf2f7;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 14px;
  max-height: 300px;
  overflow-y: auto;
}
.field-pills-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.field-pill {
  background: #f0faf9;
  color: #004835;
  border: 1.5px solid #c8ede9;
  border-radius: 50px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
}
.field-pill:hover {
  background: #a8dccb;
  color: #fff;
  border-color: #a8dccb;
}
.sec-toolbar {
  display: flex;
  gap: 10px;
}
.ep-tool-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  cursor: pointer;
  transition: all 0.15s;
}
.ep-tool-btn:hover {
  background: #f0faf9;
  border-color: #a8dccb;
  color: #004835;
}
.ep-tool-danger {
  color: #dc2626 !important;
}
.ep-tool-danger:hover {
  background: #fee2e2 !important;
  border-color: #fca5a5 !important;
}

/* Image modal */
.img-preview-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
}
.img-preview {
  width: 100%;
  max-height: 180px;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}
.img-preview-label {
  font-size: 11px;
  color: #6b7280;
}
.img-upload-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  background: #f8fafc;
  border: 1.5px dashed #d1d5db;
  border-radius: 10px;
  padding: 20px;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s;
  margin-bottom: 12px;
}
.img-upload-btn:hover {
  border-color: #a8dccb;
  color: #004835;
  background: #f0faf9;
}
.img-file-input {
  display: none;
}
.img-url-section {
}
.img-url-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 6px;
}

/* Tutorial */
.tutorial-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.tutorial-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
.tutorial-intro { font-size: 12.5px; color: #6b7280; line-height: 1.55; margin: 0 0 12px; }
.tutorial-topic { width: 100%; text-align: left; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px 12px; cursor: pointer; }
.tutorial-topic:hover { border-color: #a8dccb; background: #f0faf9; }
.tutorial-topic-text { flex: 1; min-width: 0; }
.tutorial-chev { color: #94a3b8; flex-shrink: 0; }
.tutorial-num {
  width: 28px;
  height: 28px;
  background: #a8dccb;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 800;
  flex-shrink: 0;
}
.tutorial-title {
  font-size: 13px;
  font-weight: 700;
  color: #004835;
  margin-bottom: 3px;
}
.tutorial-desc {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.55;
}

/* Modal footer */
.modal-footer-stack { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.modal-footer-btns {
  display: flex;
  gap: 12px;
  padding: 0;
  width: 100%;
}

/* Tombol Batal */
.btn-footer-cancel {
  flex: 1;
  justify-content: center !important;
  border-radius: 14px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  height: 44px !important;
  background: #e8eaed !important;
  color: #004835 !important;
  border: none !important;
  box-shadow: none !important;
  transition:
    opacity 0.15s,
    transform 0.1s !important;
}
.btn-footer-cancel:hover {
  background: #dde0e4 !important;
  color: #004835 !important;
}
.btn-footer-cancel:active {
  transform: scale(0.97) !important;
}

/* Tombol Simpan / Aksi utama */
.btn-footer-primary {
  flex: 1;
  justify-content: center !important;
  border-radius: 14px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  height: 44px !important;
  background: #004835 !important;
  color: #fff !important;
  border: none !important;
  box-shadow: none !important;
  transition:
    opacity 0.15s,
    transform 0.1s !important;
}
.btn-footer-primary:hover {
  background: #0a5c45 !important;
  color: #fff !important;
}
.btn-footer-primary:active {
  transform: scale(0.97) !important;
}
.btn-footer-primary:disabled {
  opacity: 0.5 !important;
  cursor: not-allowed !important;
}

/* ── MODAL EDIT SECTION — FORM LANGSUNG ── */
.sec-modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: white;
  border-radius: 12px;
  margin-bottom: 18px;
  border: 1px solid #edf2f7;
}
.sec-modal-ico {
  display: flex;
  flex-shrink: 0;
}
.sec-modal-title {
  font-size: 14px;
  font-weight: 800;
  color: #004835;
}
.sec-modal-sub {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 2px;
}

.sec-form-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.sec-form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* Accordion row style (mirip RSVP fields) */
.sec-group-header {
  font-size: 11px;
  font-weight: 700;
  color: #a8dccb;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  padding: 16px 4px 8px;
  border-bottom: 1.5px solid #e2e8f0;
  margin-bottom: 6px;
}
.sec-group-header:first-child {
  padding-top: 4px;
}
.sec-field-row-wrap {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 8px;
}
.sec-field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  background: #fff;
  flex-wrap: wrap;
}
.sec-field-main {
  flex: 1 1 140px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.sec-field-main.is-clickable {
  cursor: pointer;
}
.sec-field-preview {
  font-size: 12px;
  color: #64748b;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}
.sec-field-preview.is-empty {
  color: #cbd5e1;
  font-style: italic;
}
.sec-field-main.is-clickable:hover .sec-field-preview:not(.is-empty) {
  color: #004835;
}
.sec-field-thumb {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}
.sec-field-name {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  flex: 0 0 auto; /* jangan 1 1 140px: di dalam kolom, basis 140px jadi TINGGI */
  min-width: 0;
  word-break: break-word;
}
.btn-remove-el {
  margin-top: 14px;
  width: 100%;
  padding: 10px 12px;
  border: 1.5px solid #fecaca;
  background: #fef2f2;
  color: #dc2626;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.btn-remove-el:hover { background: #fee2e2; }
.hidden-el-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f1f5f9;
}
.hidden-el-name {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 13px;
  color: #374151;
  word-break: break-word;
}
.hidden-el-btn {
  flex: 0 0 auto;
  padding: 6px 12px;
  border: none;
  border-radius: 8px;
  background: #004835;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.sec-field-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  margin-left: auto;
}
.sec-field-expand {
  padding: 0 14px 14px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid #f1f5f9;
  padding-top: 12px;
}
.sec-form-label {
  font-size: 12px;
  font-weight: 700;
  color: #374151;
}
.sec-form-input,
.sec-form-textarea {
  width: 100%;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 11px 14px;
  font-size: 13px;
  color: #004835;
  outline: none;
  font-family: inherit;
  transition: border-color 0.2s;
  background: #fff;
}
.sec-form-input:focus,
.sec-form-textarea:focus {
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.15);
}
.sec-form-textarea {
  resize: vertical;
  min-height: 72px;
}

.sec-no-fields {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 32px 16px;
  color: #9ca3af;
  font-size: 13px;
  text-align: center;
}

/* ── Sec form item header (label + toggle) ── */
.sec-form-item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sec-form-hint {
  font-size: 11px;
  color: #9ca3af;
  font-style: italic;
  padding: 4px 0;
}
.sec-form-hidden-hint {
  font-size: 11px;
  color: #d1d5db;
  font-style: italic;
  padding: 4px 0;
  text-align: center;
}

/* ── Sec image field ── */
.sec-img-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sec-img-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

/* ── Sec list manager (Rundown, Dresscode warna) ── */
.sec-list-manager {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sec-list-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sec-list-item-fields {
  display: flex;
  flex: 1;
  gap: 8px;
  flex-wrap: wrap;
}
.sec-list-input-sm {
  max-width: 90px;
  flex-shrink: 0;
}
.sec-list-remove-btn {
  background: #fee2e2;
  border: none;
  border-radius: 8px;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #dc2626;
  flex-shrink: 0;
  transition: background 0.15s;
}
.sec-list-remove-btn:hover {
  background: #fca5a5;
}
.sec-list-add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f0faf9;
  border: 1.5px dashed #a8dccb;
  border-radius: 10px;
  padding: 9px 14px;
  font-size: 12px;
  font-weight: 700;
  color: #004835;
  cursor: pointer;
  transition: all 0.15s;
  justify-content: center;
}
.sec-list-add-btn:hover {
  background: #a8dccb;
  color: #fff;
}

/* ── Sec color item ── */
.sec-color-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ── Sec story item (Love Story editor) ── */
.sec-story-item {
  background: #fdf4ff;
  border: 1.5px solid #e9d5ff;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 10px;
}
.sec-story-item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}
.sec-story-item-num {
  font-size: 12px;
  font-weight: 700;
  color: #7c3aed;
  letter-spacing: 0.5px;
}
/* ── Story layout picker ── */
.sec-story-layout-title {
  font-size: 12px;
  font-weight: 700;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 8px;
}
.sec-story-layout-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-bottom: 14px;
}
.sec-story-layout-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  padding: 8px 4px 6px;
  background: #fff;
  cursor: pointer;
  transition: all 0.18s;
}
.sec-story-layout-btn:hover {
  border-color: #a8dccb;
  background: #f0faf9;
}
.sec-story-layout-btn.active {
  border-color: #a8dccb;
  background: #e8f8f6;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.2);
}
.sec-story-layout-icon {
  line-height: 0;
}
.sec-story-layout-name {
  font-size: 10px;
  font-weight: 700;
  color: #004835;
}
/* ── Story item actions (move + delete) ── */
.sec-story-item-actions {
  display: flex;
  gap: 4px;
  align-items: center;
}
.sec-story-move-btn {
  width: 26px;
  height: 26px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #f9f9f9;
  color: #666;
  font-size: 13px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}
.sec-story-move-btn:hover:not(:disabled) {
  background: #ede9fe;
  color: #7c3aed;
}
.sec-story-move-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
/* ── Story foto upload ── */
.sec-story-foto-label {
  font-size: 11px;
  font-weight: 700;
  color: #555;
  margin: 2px 0 4px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.sec-story-foto-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sec-story-foto-preview {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  border: 1.5px solid #e5e7eb;
}
.sec-story-foto-img {
  width: 100%;
  height: 110px;
  object-fit: cover;
  display: block;
}
.sec-story-foto-remove {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  border: none;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sec-story-foto-upload {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 2px dashed #d1faf4;
  border-radius: 8px;
  padding: 10px 12px;
  cursor: pointer;
  background: #f0faf9;
  color: #a8dccb;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.18s;
}
.sec-story-foto-upload:hover {
  background: #e0f5f2;
  border-color: #a8dccb;
}
.sec-story-foto-upload--loading {
  opacity: 0.65;
  cursor: not-allowed;
  pointer-events: none;
  background: #f0faf9;
  border-color: #b2e8e2;
}
.spin {
  animation: spin 0.9s linear infinite;
}
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
.sec-story-no-foto {
  font-size: 11px;
  color: #aaa;
  background: #f9f9f9;
  border-radius: 8px;
  padding: 8px 10px;
  text-align: center;
}

/* ── PERPANJANG MODAL ── */
.perpanjang-info-card {
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 20px;
}
.perpanjang-info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.perpanjang-info-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}
.perpanjang-info-val {
  font-size: 13px;
  font-weight: 700;
  color: #004835;
}

.perpanjang-paket-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.perpanjang-paket-card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px 16px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  overflow: hidden;
}
.perpanjang-paket-card:hover {
  border-color: #a8dccb;
  background: #f0faf9;
}
.perpanjang-paket-active {
  border-color: #a8dccb !important;
  background: #f0faf9 !important;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.2);
}
.perpanjang-paket-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.perpanjang-paket-check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
  color: #fff;
}
.perpanjang-paket-active .perpanjang-paket-check {
  background: #a8dccb;
  border-color: #a8dccb;
}
.perpanjang-paket-nama {
  font-size: 13px;
  font-weight: 700;
  color: #004835;
}
.perpanjang-paket-durasi {
  font-size: 11px;
  color: #9ca3af;
  margin-top: 2px;
}
.perpanjang-paket-harga {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.perpanjang-paket-coret {
  font-size: 11px;
  color: #9ca3af;
  text-decoration: line-through;
}
.perpanjang-paket-price {
  font-size: 14px;
  font-weight: 800;
  color: #004835;
}
.perpanjang-paket-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #a8dccb;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 0 10px 0 10px;
}

.perpanjang-payment-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.perpanjang-payment-item {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px 14px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  text-align: left;
  transition: all 0.15s;
}
.perpanjang-payment-item:hover {
  border-color: #a8dccb;
  background: #f0faf9;
}
.perpanjang-payment-active {
  border-color: #a8dccb !important;
  background: #f0faf9 !important;
}
.perpanjang-payment-check {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #fff;
  transition: all 0.2s;
}
.perpanjang-payment-active .perpanjang-payment-check {
  background: #a8dccb;
  border-color: #a8dccb;
}
.perpanjang-payment-nama {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.perpanjang-total-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #004835;
  border-radius: 12px;
  padding: 14px 18px;
  margin-top: 18px;
}
.perpanjang-total-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
  font-weight: 500;
}
.perpanjang-total-val {
  font-size: 18px;
  font-weight: 800;
  color: #a8dccb;
}

/* ── TEMPLATE PREVIEW ── */
.template-preview-box {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 14px;
  font-size: 13px;
  color: #374151;
  line-height: 1.7;
  min-height: 80px;
}
.rsvp-field-row-wrap {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 8px;
}
.rsvp-field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: #fff;
}
.rsvp-field-expand {
  padding: 0 14px 14px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-top: 1px solid #f1f5f9;
}
.rsvp-expand-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}
/* ══ LAYOUT PICKER MODAL ══ */
.layout-modal-body {
  padding: 8px 0 4px;
}
.layout-modal-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 0 12px 8px;
}
.layout-modal-card {
  position: relative;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
  background: #fff;
}
.layout-modal-card:hover {
  border-color: #a8dccb;
}
.layout-modal-active {
  border-color: #a8dccb !important;
  box-shadow: 0 0 0 2px #7ecec430;
}
.layout-card-preview {
  padding: 8px 6px 4px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-height: 130px;
}
.lcp-heading {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
}
.lcp-heading-line {
  height: 4px;
  border-radius: 2px;
  background: #cbd5e1;
}
.lcp-line-short {
  width: 40%;
}
.lcp-line-long {
  width: 65%;
}

/* Grid sesuai layout */
.lcp-grid {
  flex: 1;
  display: grid;
  gap: 2px;
}
.lcp-grid-1col {
  grid-template-columns: 1fr;
}
.lcp-grid-2col {
  grid-template-columns: 1fr 1fr;
}
.lcp-grid-masonry {
  grid-template-columns: 1fr 1fr;
}
.lcp-grid-3col {
  grid-template-columns: 1fr 1fr 1fr;
}
.lcp-grid-hero {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: auto auto;
}
.lcp-grid-5foto {
  grid-template-columns: 1fr 1fr;
}
.lcp-cell-empty {
  border-radius: 3px;
  min-height: 18px;
  background: transparent;
}

.lcp-cell-img {
  background: #e2e8f0;
  border-radius: 3px;
  min-height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.lcp-cell-img::after {
  content: "";
  display: block;
  width: 8px;
  height: 6px;
  background: #94a3b8;
  border-radius: 1px;
  clip-path: polygon(0 70%, 30% 30%, 55% 55%, 75% 20%, 100% 70%);
}
.lcp-tall {
  min-height: 38px;
}
.lcp-short {
  min-height: 17px;
}
.lcp-hero {
  grid-column: 1 / -1;
  min-height: 32px;
}
.lcp-masonry-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.lcp-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 0 2px;
}
.lcp-crown {
  font-size: 10px;
}
.lcp-label {
  font-size: 10px;
  font-weight: 700;
  color: #475569;
}

.layout-card-check {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #a8dccb;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ══ GALLERY MODAL ══ */
.gal-modal-body {
  padding: 6px 16px 12px;
}

.gal-feature-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  margin: 0 0 12px;
}
.gal-feature-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.gal-feature-label {
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
}
.gal-badge-aktif {
  background: #dcfce7;
  color: #16a34a;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 20px;
}
.gal-badge-nonaktif {
  background: #f1f5f9;
  color: #94a3b8;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 20px;
}
.gal-field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 0;
  border-bottom: 1px solid #f1f5f9;
}
.gal-field-label {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}
.gal-field-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.gal-section-title {
  font-size: 14px;
  font-weight: 800;
  color: #1e293b;
  margin: 16px 0 10px;
}
.gal-layout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1.5px solid #a8dccb;
  border-radius: 24px;
  background: #fff;
  color: #a8dccb;
  font-size: 13px;
  font-weight: 700;
  padding: 10px 0;
  cursor: pointer;
  transition: background 0.15s;
  margin-bottom: 10px;
}
.gal-layout-btn:hover {
  background: #f0faf9;
}

/* Layout picker */
.gal-layout-picker {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 8px;
  margin-bottom: 12px;
}
.gal-layout-opt {
  flex-shrink: 0;
  width: 72px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  padding: 6px;
  border-radius: 10px;
  border: 2px solid transparent;
  transition:
    border-color 0.15s,
    background 0.15s;
}
.gal-layout-opt:hover {
  background: #f0faf9;
}
.gal-layout-active {
  border-color: #a8dccb !important;
  background: #f0faf9;
}
.gal-layout-preview {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.gal-lp-row {
  display: flex;
  gap: 2px;
  height: 14px;
}
.gal-lp-cell {
  border-radius: 2px;
  background: #cbd5e1;
  flex: 1;
}
.gal-layout-name {
  font-size: 10px;
  color: #64748b;
  font-weight: 600;
  text-align: center;
}

/* Grid foto dinamis */
.gal-grid-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}

/* gal-multi-upload removed */

/* Layout grids */
.gal-dyn-grid {
  display: grid;
  gap: 6px;
}
.gal-dyn-1col {
  grid-template-columns: 1fr;
}
.gal-dyn-1col .gal-slot {
  aspect-ratio: 16/7;
}

.gal-dyn-2col {
  grid-template-columns: 1fr 1fr;
}
.gal-dyn-2col .gal-slot {
  aspect-ratio: 1;
}

.gal-dyn-masonry {
  display: block !important;
  column-count: 2;
  column-gap: 6px;
}
.gal-dyn-masonry .gal-slot {
  break-inside: avoid;
  display: block;
  margin-bottom: 6px;
  aspect-ratio: unset;
}
.gal-dyn-masonry .gal-slot-tall {
  aspect-ratio: unset;
}
.gal-dyn-masonry .gal-slot-short {
  aspect-ratio: unset;
}
.gal-dyn-masonry .gal-slot-img {
  width: 100%;
  height: auto;
  display: block;
}

.gal-dyn-3col {
  grid-template-columns: 1fr 1fr 1fr;
}
.gal-dyn-3col .gal-slot {
  aspect-ratio: 1;
}

.gal-dyn-hero {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.gal-slot-hero {
  aspect-ratio: 16/9 !important;
  width: 100%;
}
.gal-dyn-hero-sub {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.gal-dyn-hero-sub .gal-slot {
  aspect-ratio: 1;
}

/* 5 Foto: 2x2 + 1 bawah pojok kiri */
.gal-dyn-5foto {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.gal-dyn-5foto .gal-slot {
  aspect-ratio: 1;
}
.gal-slot-empty-placeholder {
  border-radius: 10px;
  background: transparent;
  border: 2px dashed transparent;
}

/* Slot shared styles */
.gal-slot {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  border: 2px dashed #e2e8f0;
  transition: border-color 0.15s;
  background: #f8fafc;
}
.gal-slot:hover {
  border-color: #a8dccb;
}
.gal-slot-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
/* Hover overlay for gallery slots containing an image */
.gal-slot:has(.gal-slot-img)::after {
  content: "📷 Ganti Foto";
  position: absolute;
  inset: 0;
  background: rgba(0, 72, 53, 0.6);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
  z-index: 2;
  backdrop-filter: blur(2px);
}
.gal-slot:has(.gal-slot-img):hover::after {
  opacity: 1;
}
.gal-slot-empty {
  width: 100%;
  height: 100%;
  min-height: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #9ca3af;
  font-size: 11px;
}
.gal-slot-empty-sm {
  font-size: 9px;
  gap: 3px;
}
.gal-slot-del {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ef4444;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10; /* Keep delete button clickable and above overlay */
}

.gal-multi-hint {
  padding: 8px 16px 0;
  font-size: 12px;
  color: #a8dccb;
  font-weight: 600;
  text-align: center;
}
.media-multi-badge {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #a8dccb;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ══ MEDIA MODAL ══ */
.media-modal-body {
  padding: 0;
  display: flex;
  flex-direction: column;
  height: min(66vh, 540px);
  overflow: hidden;
}
.media-tabs {
  display: flex;
  gap: 0;
  padding: 10px 22px 0;
  border-bottom: 1.5px solid #e2e8f0;
  margin-bottom: 0;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 5;
}
.media-tab-btn {
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  border-bottom: 2.5px solid transparent;
  margin-bottom: -1.5px;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  gap: 6px;
}
.media-tab-btn:first-child {
  border-radius: 8px 8px 0 0;
}
.media-tab-active {
  color: #a8dccb;
  border-bottom-color: #a8dccb !important;
  background: #f0faf9;
}
.media-tab-new {
  background: #a8dccb;
  color: #fff;
  font-size: 9px;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}
.media-tab-assets {
  color: #a8dccb;
}
.media-assets-tab-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.media-assets-tab-content .media-grid-wrap {
  flex: 1;
  min-height: 0;
}
.media-grid-wrap {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-flow: row;
  gap: 10px;
  padding: 6px 14px 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
  flex: 1;
  min-height: 0;
}
.media-grid-wrap::-webkit-scrollbar {
  width: 8px;
}
.media-grid-wrap::-webkit-scrollbar-track {
  background: transparent;
}
.media-grid-wrap::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 999px;
}
.media-upload-slot {
  aspect-ratio: 1 / 1;
  min-height: auto;
  border: 1.5px dashed #c7d6df;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 4px;
  cursor: pointer;
  background: #f8fafc;
  color: #64748b;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s,
    transform 0.15s;
  align-self: start;
}
.media-upload-slot:hover {
  border-color: #a8dccb;
  background: #f0faf9;
  color: #004835;
}
.media-upload-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #eef3f7;
  display: flex;
  align-items: center;
  justify-content: center;
}
.media-upload-text {
  font-size: 10px;
  font-weight: 800;
}
.media-grid-item {
  position: relative;
  aspect-ratio: 1 / 1;
  min-height: auto;
  border-radius: 12px;
  cursor: pointer;
  border: 2.5px solid transparent;
  background: #f0f4f8;
  transition:
    border-color 0.15s,
    box-shadow 0.15s,
    transform 0.15s;
  align-self: start;
  overflow: hidden;
}
.media-grid-item.is-landscape {
  aspect-ratio: 1 / 1;
}
.media-grid-item::before {
  content: "🖼️";
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  background: #f1f5f9;
  color: #cbd5e1;
  z-index: 0;
  border-radius: 12px;
}
.media-grid-item img {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  background: #fff;
  border-radius: 10px;
}
.media-grid-item:hover {
  border-color: #a8dccb;
  box-shadow: 0 4px 14px rgba(168, 220, 203, 0.25);
  transform: translateY(-1px);
}
.media-grid-selected {
  border-color: #a8dccb !important;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.3) !important;
}
.media-delete-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #ff5c5c;
  border: 1px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 1;
  box-shadow: 0 3px 8px rgba(255, 92, 92, 0.35);
  transition:
    background 0.15s,
    transform 0.15s;
  z-index: 10;
}
.media-delete-btn:hover {
  background: #e04b4b;
  transform: scale(1.08);
}
.media-loading-item {
  aspect-ratio: 3 / 4;
  min-height: auto;
  border-radius: 12px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #a8dccb;
  font-size: 12px;
  font-weight: 700;
  position: relative;
  overflow: hidden;
  align-self: start;
}
.media-loading-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid #e2e8f0;
  border-top-color: #a8dccb;
  border-radius: 50%;
  animation: media-spin 1s linear infinite;
}
@keyframes media-spin {
  to {
    transform: rotate(360deg);
  }
}
.media-uploading {
  grid-column: 1 / -1;
  text-align: center;
  padding: 10px;
  font-size: 13px;
  color: #a8dccb;
  font-weight: 600;
  background: #f0faf9;
  border-radius: 8px;
  border: 1.5px dashed #a8dccb;
}
.media-grid-check {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #a8dccb;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 480px) {
  :deep(.u-modal-header) {
    padding: 16px 18px !important;
  }

  :deep(.u-modal-footer) {
    padding: 14px 18px !important;
  }

  .modal-body-pad,
  .gal-modal-body {
    padding: 6px 12px 12px;
  }

  .sec-modal-header {
    padding: 12px;
    gap: 10px;
  }

  .sec-field-row {
    padding: 10px 12px;
  }

  .media-modal-body {
    height: min(68vh, 520px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .media-tabs {
    padding: 12px 18px 0;
  }

  .media-grid-wrap {
    gap: 6px;
    padding: 8px 12px 14px;
  }

  .media-upload-slot,
  .media-grid-item,
  .media-loading-item {
    min-height: auto;
    border-radius: 8px;
  }

  .modal-footer-btns {
    gap: 10px;
  }
}
.media-empty {
  grid-column: 1/-1;
  padding: 32px 16px;
  text-align: center;
  color: #9ca3af;
  font-size: 13px;
}
.media-asset-label {
  display: none;
}
.media-url-section {
  padding: 12px 16px 0;
}
.media-url-label {
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 6px;
}
.btn-footer-danger {
  background: #fee2e2 !important;
  color: #ef4444 !important;
  border: none;
  font-weight: 600;
  font-size: 13px;
  border-radius: 10px;
  padding: 9px 16px;
}

/* ── INSTAGRAM INPUT ── */
.sec-countdown-config {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sec-datetime-input {
  width: 100%;
  cursor: pointer;
  background: #fff;
}

.sec-instagram-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sec-instagram-label {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 2px;
}
.sec-instagram-input-row {
  display: flex;
  align-items: center;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  transition: border-color 0.15s;
}
.sec-instagram-input-row:focus-within {
  border-color: #a8dccb;
}
.sec-instagram-prefix {
  padding: 0 10px;
  font-size: 13px;
  font-weight: 700;
  color: #9ca3af;
  background: #f8fafc;
  border-right: 1.5px solid #e2e8f0;
  height: 38px;
  display: flex;
  align-items: center;
  white-space: nowrap;
  flex-shrink: 0;
}
.sec-instagram-prefix-link {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}
.sec-instagram-input {
  border: none !important;
  border-radius: 0 !important;
  flex: 1;
  min-width: 0;
  background: transparent;
}
.sec-instagram-hint {
  font-size: 10px;
  color: #9ca3af;
  margin-top: 4px;
  word-break: break-all;
}

.ep-edit-btn-active {
  background: #a8dccb !important;
  color: #fff !important;
}

/* ── Text Color Picker Row ── */
.sec-text-color-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 8px 12px;
}
.sec-text-color-label {
  font-size: 11px;
  font-weight: 700;
  color: #6b7280;
  white-space: nowrap;
}
.sec-text-color-pick {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  flex: 1;
  position: relative;
}
.sec-text-color-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
  cursor: pointer;
}
.sec-text-color-val {
  font-size: 11px;
  font-weight: 600;
  color: #374151;
  font-family: monospace;
}
.sec-text-color-reset {
  background: #fee2e2;
  color: #ef4444;
  border: none;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

/* ── RSVP Expand Form ── */
.rsvp-expand-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}
.modal-select {
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 30px !important;
  cursor: pointer;
}
.rsvp-options-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.rsvp-option-item {
  display: flex;
  align-items: center;
  gap: 6px;
}
.rsvp-option-input {
  flex: 1;
  margin-bottom: 0 !important;
}
.rsvp-option-del {
  background: #fee2e2;
  color: #ef4444;
  border: none;
  border-radius: 6px;
  width: 26px;
  height: 26px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rsvp-add-option-btn {
  background: #f0fdf9;
  color: #10b981;
  border: 1.5px dashed #10b981;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
  transition: background 0.15s;
}
.rsvp-add-option-btn:hover {
  background: #d1fae5;
}

/* ── WA BUBBLE PREVIEW ── */
.wa-preview-wrap {
  background: #e5ddd5;
  border-radius: 12px;
  padding: 16px 14px;
  margin-bottom: 18px;
}
.wa-bubble {
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  display: flex;
}
.wa-bubble-img-wrap {
  width: 100px;
  flex-shrink: 0;
  background: #f0f0f0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: 100px;
}
.wa-bubble-img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  display: block;
}
.wa-bubble-img-empty {
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e8e8e8;
}
.wa-bubble-ganti-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  padding: 7px 4px;
  background: #004835;
  color: #a8dccb;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  border: none;
}
.wa-bubble-ganti-btn input {
  display: none;
}
.wa-bubble-text {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
}
.wa-bubble-title {
  font-size: 13px;
  font-weight: 800;
  color: #111;
  margin: 0;
  line-height: 1.3;
}
.wa-bubble-desc {
  font-size: 12px;
  color: #555;
  margin: 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ── Assets Search Bar ── */
.media-search-container {
  position: sticky;
  top: 39px;
  z-index: 4;
  background: #fff;
  margin: 0;
  padding: 6px 14px 8px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.media-search-input {
  width: 100%;
  border: 1.5px solid #e2e8f0;
  border-radius: 999px;
  padding: 9px 14px 9px 36px;
  font-size: 13px;
  color: #004835;
  outline: none;
  font-family: inherit;
  transition: border-color 0.2s;
  background: #f8fafc;
}
.media-search-input:focus {
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.15);
  background: #fff;
}
.media-search-icon {
  position: absolute;
  left: 26px;
  top: 50%;
  transform: translateY(-50%);
  color: #a8dccb;
  pointer-events: none;
}

/* ── Success Toast Banner ── */
.upload-success-toast {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  background: #def7ec;
  color: #03543f;
  border: 1.5px solid #bdf5d4;
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  box-shadow: 0 8px 30px rgba(3, 84, 63, 0.12);
  z-index: 100000;
  text-align: center;
  letter-spacing: 0.2px;
}

/* Success Toast Transitions */
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.toast-fade-enter-from {
  transform: translate(-50%, -24px);
  opacity: 0;
}
.toast-fade-leave-to {
  transform: translate(-50%, -10px);
  opacity: 0;
}

/* Toast Error Variant */
.upload-toast-error {
  background: #fef2f2;
  color: #991b1b;
  border-color: #fca5a5;
  box-shadow: 0 8px 30px rgba(153, 27, 27, 0.12);
}

/* ══ EDITOR VISUAL (Tema 1) ══ */
.ve-wrap { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 4px 12px 16px; width: 100%; box-sizing: border-box; }
/* tab Cover / Isi Undangan menempel di bawah topbar → bisa pindah halaman tanpa scroll balik ke atas */
.ve-tabs { position: sticky; top: 54px; z-index: 6; display: flex; gap: 6px; background: #eef7f6; padding: 4px; border-radius: 999px; width: min(100%, 480px); box-shadow: 0 0 0 6px #f5f7fa, 0 4px 14px rgba(15, 23, 42, .08); }
.ve-tab { flex: 1; min-height: 44px; border: 0; background: transparent; padding: 9px 12px; border-radius: 999px; font-weight: 700; font-size: 14px; color: #4b6b68; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.ve-tab-on { background: #a8dccb; color: #004835; box-shadow: 0 2px 8px rgba(168, 220, 203, 0.4); }
.ve-hint { margin: 0; font-size: 13px; line-height: 1.5; color: #5b6b69; text-align: center; max-width: 480px; padding: 0 4px; }
/* kanvas penuh seperti editor tipe halaman (bukan bingkai ponsel): lebar mengikuti layar, maks 480px */
/* tombol kanan atas (lampu, musik, contact) di editor: turunkan agar tidak terlalu tinggi / menempel tepi atas kanvas */
.ve-phone :deep(.right-btns) { top: 9%; }
.ve-phone :deep(.light-notif-card) { top: calc(9% + clamp(20px, 2.75dvh, 40px) - 18px); }
.ve-cover-card { position: relative; isolation: isolate; width: 100%; border-radius: 22px; overflow: hidden; background: linear-gradient(160deg, #e9eef3, #d8e2ea); box-shadow: 0 0 0 1px rgba(15, 23, 42, .08), 0 10px 28px rgba(15, 23, 42, .14); }
.ve-addm-bg { position: fixed; inset: 0; z-index: 100000; background: rgba(15, 23, 42, .35); display: flex; align-items: flex-end; justify-content: center; }
.ve-addm { width: 100%; max-width: 480px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 16px 12px calc(16px + env(safe-area-inset-bottom, 0px)); background: #fff; border-radius: 20px 20px 0 0; box-shadow: 0 -8px 30px rgba(15, 23, 42, .18); }
.ve-addm button { min-height: 76px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border-radius: 16px; border: 1px solid #e2e8f0; background: #f8fafc; color: #004835; font-size: 12px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.ve-addm button :first-child { font-size: 24px; }
.ve-addm button:active { background: #ccfbf1; color: #00664b; }
.ve-lp-hidden { height: 0; overflow: hidden; }
.ve-lp-hidden :deep(.tl-trigger) { display: none; }
.ve-addm-enter-active, .ve-addm-leave-active { transition: opacity .18s; }
.ve-addm-enter-from, .ve-addm-leave-to { opacity: 0; }
.ve-phone { position: relative; isolation: isolate; z-index: 0; width: 100%; max-width: 480px; aspect-ratio: 9 / 16; border-radius: 22px; overflow: hidden; background: #1a1a2e; }
.ve-chips { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; width: min(100%, 480px); }
.ve-chips-label { font-size: 12.5px; color: #6b7c7a; }
.ve-chip-on { background: #a8dccb !important; color: #fff !important; }
.ve-toggle-panel { width: min(100%, 480px); background: #fff; border: 1.5px solid #e5e7eb; border-radius: 14px; padding: 10px 14px; margin-top: 4px; }
.ve-toggle-note { font-size: 11.5px; color: #6b7c7a; margin: 0 0 6px; }
.ve-toggle-row { display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 6px 0; border-top: 1px solid #f1f5f4; }
.ve-toggle-row:first-of-type { border-top: none; }
.ve-toggle-name { font-size: 14px; font-weight: 600; color: #1f2937; }
.ve-toggle-off .ve-toggle-name { color: #9ca3af; text-decoration: line-through; }
.ve-chip { min-height: 44px; border: 1px solid #cfe9e5; background: #fff; color: #004835; border-radius: 999px; padding: 8px 16px; font-size: 13.5px; font-weight: 700; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background .15s, border-color .15s; }
.ve-chip:active { transform: scale(.97); }
.ve-chip:hover { background: #f0faf9; border-color: #a8dccb; }
.ve-link { border: 0; background: transparent; color: #6b7c7a; font-size: 12px; text-decoration: underline; cursor: pointer; }
.ve-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; border: 1px solid #cfe9e5; background: #fff; color: #004835; border-radius: 12px; padding: 10px 18px; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 1px 3px rgba(15, 23, 42, .06); transition: background .15s, border-color .15s, box-shadow .15s; }
.ve-btn:hover { background: #f0faf9; border-color: #a8dccb; box-shadow: 0 3px 10px rgba(168, 220, 203, .25); }
.ve-btn:active { transform: scale(.98); }
.ve-list-head { display: flex; justify-content: center; padding: 8px 16px; }
/* Custom Colors: tombol di bawah tampilan visual */
.ve-colorbar { display: flex; align-items: center; gap: 12px; width: min(100%, 480px); min-height: 56px; padding: 12px 14px; border: 1.5px solid #cfe9e5; border-radius: 14px; background: #fff; color: #004835; text-align: left; cursor: pointer; box-shadow: 0 1px 3px rgba(15, 23, 42, .06); transition: border-color .15s, box-shadow .15s, background .15s; }
.ve-colorbar:hover { border-color: #a8dccb; background: #f8fffe; box-shadow: 0 3px 10px rgba(168, 220, 203, .25); }
.ve-colorbar-flat { width: 100%; margin-bottom: 12px; }
.ve-colorbar-dots { display: inline-flex; flex-shrink: 0; }
.ve-colorbar-dots i { width: 24px; height: 24px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px rgba(15, 23, 42, .15); margin-left: -7px; }
.ve-colorbar-dots i:first-child { margin-left: 0; }
.ve-colorbar-dots i.off { background: repeating-linear-gradient(45deg, #e2e8f0 0 3px, #f8fafc 3px 6px); }
.ve-colorbar-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.ve-colorbar-txt b { font-size: 14px; }
.ve-colorbar-txt small { font-size: 12px; color: #64748b; }
.ve-colorbar-note { width: min(100%, 480px); box-sizing: border-box; margin-top: 0; }
@media (max-width: 767px) {
  .ve-wrap { padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px)); }
  .ve-tabs { top: 50px; }
}

</style>

<!-- FIX DARK MODE: tidak scoped, biar berlaku ke :root/html juga -->
<style>
@media (min-width: 768px) {
  body:has(.ep-root) { background: linear-gradient(180deg, #f0faf8 0%, #eef3f9 100%) !important; background-attachment: fixed; }

  /* ══ Desktop (gaya Canva): SEMUA modal editor = panel kartu di samping rail kiri (rail 88px) ══
     HP (<768px) tidak berubah: tetap bottom sheet. Tour/tutorial (div custom tanpa data-state) tidak kena. */
  body:has(.ep-root) [role="dialog"][data-state="open"],
  body:has(.ep-root) [role="dialog"][data-state="closed"] {
    position: fixed !important;
    left: 100px !important; right: auto !important;
    top: 12px !important; bottom: auto !important;
    margin: 0 !important; transform: none; /* tanpa !important agar animasi geser bisa berjalan */
    /* Tailwind v4 memakai properti `translate`/`rotate`/`scale` TERPISAH dari `transform` (mis. -translate-x-1/2 bawaan UModal),
       jadi `transform: none` saja tidak cukup → panel tergeser ke kiri & terpotong di luar layar. Reset semuanya. */
    translate: none !important; rotate: none !important; scale: none !important;
    width: 400px !important; max-width: min(400px, calc(100vw - 24px)) !important;
    height: auto !important; max-height: calc(100dvh - 24px) !important;
    border-radius: 16px !important;
    box-shadow: 0 12px 40px rgba(15, 23, 42, 0.18), 0 0 0 1px #e6edf3 !important;
    overflow-y: auto !important;
  }
  /* animasi: masuk & keluar tetap di posisi samping (tidak melompat ke tengah saat menutup) */
  body:has(.ep-root) [role="dialog"][data-state="open"] { animation: pm-side-in 0.16s ease-out both !important; }
  body:has(.ep-root) [role="dialog"][data-state="closed"] { animation: pm-side-out 0.12s ease-in both !important; pointer-events: none !important; }
  /* di mode edit, rail tertutup overlay → panel rapat ke kiri layar */
  body:has(.tx-ov, .eo-ov, .mh-ov, .go-ov) [role="dialog"][data-state="open"],
  body:has(.tx-ov, .eo-ov, .mh-ov, .go-ov) [role="dialog"][data-state="closed"] { left: 16px !important; }
  /* latar belakang modal tidak digelapkan (kanvas tetap terlihat saat live-preview).
     BERLAKU JUGA SAAT MENUTUP (data-state="closed"): dulu aturan ini hanya untuk "open", jadi begitu modal mulai menutup overlay
     kembali gelap sesaat di seluruh layar → terlihat berkedip. */
  body:has(.ep-root) div.fixed.inset-0[data-state]:not([role="dialog"]) {
    background: transparent !important; backdrop-filter: none !important; animation: none !important; transition: none !important;
  }
  /* isi panel: header & footer tetap, hanya isi yang bergulir; tombol tidak terpotong */
  body:has(.ep-root) [role="dialog"][data-state="open"] { display: flex !important; flex-direction: column !important; }
  body:has(.ep-root) [role="dialog"][data-state="open"] > * { min-width: 0; }
}
@keyframes pm-side-in { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: none; } }
@keyframes pm-side-out { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateX(-8px); } }
/* scrollbar halaman editor disembunyikan (tetap bisa di-scroll dengan roda mouse / trackpad / sentuh) */
html:has(.ep-root), body:has(.ep-root) { scrollbar-width: none; -ms-overflow-style: none; }
html:has(.ep-root)::-webkit-scrollbar, body:has(.ep-root)::-webkit-scrollbar { display: none; width: 0; height: 0; }
/* ══ Desktop (≥1024px) — EDITOR PROFESIONAL (master–detail) ══
   • Topbar: kembali · JUDUL DI TENGAH · Kirim
   • Ruang kerja (scroll sendiri): daftar halaman 260px di kiri + kanvas halaman terpilih di kanan (ukuran halaman tetap 480px)
   • Panel kanan 340px menempel: ringkasan akun, shortcut, status, pengaturan
   HP & tablet kecil (<1024px): .ep-work = display: contents → tidak ada perubahan. */
.ep-work { display: contents; }
@media (min-width: 1024px) {
  .ep-root { max-width: none !important; width: auto !important; margin: 0 0 0 88px !important; left: 0 !important; box-shadow: none !important; background: transparent !important; min-height: 100dvh; }

  /* ── scrollbar tipis & halus (ruang kerja + panel kanan) ── */
  .ep-work, .ep-body { scrollbar-width: thin; scrollbar-color: #c3ccd8 transparent; }
  .ep-work::-webkit-scrollbar, .ep-body::-webkit-scrollbar { width: 8px; height: 8px; }
  .ep-work::-webkit-scrollbar-thumb, .ep-body::-webkit-scrollbar-thumb { background: #c3ccd8; border-radius: 8px; border: 2px solid transparent; background-clip: padding-box; }
  .ep-work::-webkit-scrollbar-thumb:hover, .ep-body::-webkit-scrollbar-thumb:hover { background: #a7b3c2; background-clip: padding-box; border: 2px solid transparent; }
  .ep-work::-webkit-scrollbar-track, .ep-body::-webkit-scrollbar-track { background: transparent; }

  /* ── PANEL KANAN ── */
  .ep-body { position: fixed !important; top: 52px; right: 0; bottom: 0; width: 340px; box-sizing: border-box; z-index: 30; overflow-y: auto !important; overflow-x: hidden; overscroll-behavior: contain; padding: 0 0 28px !important; background: #fafbfd; border-left: 1px solid #e6edf3; display: block !important; }
  .ep-body::before { content: "Ringkasan"; display: block; position: sticky; top: 0; z-index: 2; padding: 16px 18px 12px; background: #fafbfd; font-size: 11px; font-weight: 800; letter-spacing: .09em; text-transform: uppercase; color: #8794a6; }
  .ep-body > *:not(.ep-work) { margin: 0 14px 12px !important; width: auto; min-width: 0; }
  .ep-body > .ep-info-strip, .ep-body > .ep-shortcut-grid, .ep-body > .ep-status-row, .ep-body > .ep-mrow, .ep-body > .ep-colors-card { background: #fff; border: 1px solid #e6edf3; border-radius: 12px; overflow: hidden; box-shadow: none; }
  .ep-body > .ep-info-strip { padding: 12px 14px; }
  .ep-body > .ep-promo-banner { margin-top: 0 !important; border-radius: 12px; padding: 12px 14px; background: linear-gradient(135deg, #17283d, #28476b); }
  .ep-body > .ep-status-row { padding: 0 !important; }
  .ep-body > .ep-status-row .ep-status-card { margin: 0; border: 0; border-radius: 0; box-shadow: none; padding: 12px 14px; }
  .ep-body > .ep-shortcut-grid { gap: 8px; padding: 12px; }
  .ep-body .ep-sc-item { border: 1px solid #e3e9f0; box-shadow: none !important; border-radius: 10px; padding: 10px 4px 8px; gap: 5px; font-size: 11.5px; transform: none !important; background: #fff; }
  .ep-body .ep-sc-item:hover { background: #f4fbfa; border-color: #a8dccb; }
  .ep-body .ep-sc-ico { width: 34px; height: 34px; }
  .ep-body .ep-sc-ico img { width: 34px !important; height: 34px !important; }
  .ep-body .ep-set-head { margin: 22px 18px 12px !important; padding-top: 16px; border-top: 1px solid #e6edf3; }

  /* ── RUANG KERJA ── */
  .ep-work {
    display: block; position: fixed; top: 52px; left: 88px; right: 340px; bottom: 0; z-index: 1;
    overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; box-sizing: border-box; padding: 28px 32px 140px;
    background: #eceff4 radial-gradient(circle at 1px 1px, rgba(100, 116, 139, .14) 1px, transparent 0) 0 0 / 20px 20px;
  }
  .ep-work > .ve-wrap, .ep-work > .ep-acc-list, .ep-work > .ve-list-head { width: 520px; max-width: 100%; margin: 0 auto !important; }

  /* editor halaman → master–detail */
  .ep-work > .pe-root {
    width: min(100%, 900px); max-width: none; margin: 0 auto !important; row-gap: 0 !important; column-gap: 24px !important;
    display: grid !important; grid-template-columns: 260px minmax(0, 1fr);
    grid-template-rows: repeat(40, auto) 1fr; align-items: start; counter-reset: pg;
  }
  .pe-root::before { content: "Halaman"; grid-column: 1; align-self: end; padding: 0 4px 10px; font-size: 11px; font-weight: 800; letter-spacing: .09em; text-transform: uppercase; color: #7b8798; }
  .pe-root > .pe-item { display: contents !important; }
  .pe-root > .pe-music, .pe-root > .pe-mode, .pe-root > .pe-item > .pe-row, .pe-root > .pe-addpage { grid-column: 1; margin: 0 0 8px !important; }
  .pe-root > .pe-open { grid-column: 2; grid-row: 1 / -1; background: transparent !important; padding: 0 !important; margin: 0 !important; }

  /* kartu musik & tipe undangan */
  .pe-root > .pe-music, .pe-root > .pe-mode { background: #fff; border: 1px solid #e3e9f0; box-shadow: none; border-radius: 12px; padding: 10px 12px; flex-wrap: wrap; gap: 8px; }
  .pe-root > .pe-music .pe-music-name { flex: 1 1 0; min-width: 110px; }
  .pe-root > .pe-music .pe-edit { flex: 1 1 100%; order: 5; height: 32px; background: #eef2f7; font-size: 13px; font-weight: 600; }
  .pe-root > .pe-music .pe-edit:hover { background: #e2e9f1; }
  .pe-root > .pe-mode .pe-mode-lbl { flex: 0 0 100%; font-size: 11px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #7b8798; }
  .pe-root > .pe-mode .pe-mode-btn { flex: 1 1 0; justify-content: center; height: 34px; border-radius: 9px; }

  /* daftar halaman */
  .pe-root > .pe-item > .pe-row { padding: 8px 10px; min-height: 52px; gap: 10px; background: #fff; border: 1px solid #e3e9f0; box-shadow: none; border-radius: 12px; cursor: pointer; transition: background .12s, border-color .12s, box-shadow .12s; }
  .pe-root > .pe-item > .pe-row:hover { background: #f7fafc; border-color: #cfd9e4; }
  .pe-root > .pe-item > .pe-row::before { counter-increment: pg; content: counter(pg); flex: 0 0 24px; height: 24px; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center; font-size: 11.5px; font-weight: 800; color: #64748b; background: #eef2f7; }
  .pe-root > .pe-item.on > .pe-row { background: #effaf8; border-color: #a8dccb; box-shadow: 0 0 0 3px rgba(168, 220, 203, .22); }
  .pe-root > .pe-item.on > .pe-row::before { background: #00664b; color: #fff; }
  .pe-root > .pe-item > .pe-row .pe-rname { font-size: 13.5px; font-weight: 600; }
  .pe-root > .pe-item > .pe-row .pe-handle { width: 26px; height: 32px; margin: -4px -4px -4px 0; color: #9aa7b8; font-size: 16px; order: 5; }
  .pe-root > .pe-item > .pe-row .pe-handle:hover { color: #475569; }
  .pe-root > .pe-item > .pe-row .pe-handle.off { color: #cbd5e1; }
  .pe-root > .pe-item > .pe-row .pe-rname { order: 2; }
  .pe-root > .pe-item > .pe-row .pe-code { order: 3; width: 28px; height: 28px; }
  .pe-root > .pe-item > .pe-row .pe-tog { order: 4; width: 36px; height: 21px; }
  .pe-root > .pe-item > .pe-row .pe-tog span { top: 2.5px; left: 2.5px; width: 16px; height: 16px; }
  .pe-root > .pe-item > .pe-row .pe-tog.on span { transform: translateX(15px); }
  .pe-root > .pe-item > .pe-row .pe-edit { display: none; } /* baris diklik = pilih halaman */
  .pe-root > .pe-item.dragging > .pe-row { position: relative; z-index: 20; transform: translateY(var(--pe-dy, 0)); box-shadow: 0 10px 24px rgba(0, 72, 53, .22); pointer-events: none; }
  .pe-root > .pe-item.over > .pe-row { box-shadow: 0 -3px 0 #a8dccb; }
  .pe-root > .pe-item.over-end > .pe-row { box-shadow: 0 3px 0 #a8dccb; }
  .pe-root > .pe-addpage { height: 44px; border: 1.5px dashed #b9c6d4; border-radius: 12px; background: transparent; color: #475569; font-size: 13px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; transition: all .12s; }
  .pe-root > .pe-addpage:hover { border-color: #a8dccb; background: #effaf8; color: #00664b; }

  /* kanvas halaman terpilih */
  .pe-open .pe-toolbar { margin: 0 12px 14px; padding: 6px; background: #fff; border: 1px solid #e3e9f0; border-radius: 12px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); gap: 6px; }
  .pe-open .pe-toolbar .pe-ico { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 8px; font-size: 17px; color: #334155; }
  .pe-open .pe-toolbar .pe-ico:hover:not(:disabled) { background: #eef2f7; }
  .pe-open .pe-toolbar .pe-ico.on { background: #e1f5f1; color: #00664b; }
  .pe-open .pe-toolbar .pe-name { height: 34px; border: 1px solid transparent; background: transparent; font-weight: 700; border-radius: 8px; }
  .pe-open .pe-toolbar .pe-name:hover { background: #f4f6f9; }
  .pe-open .pe-toolbar .pe-name:focus { background: #fff; border-color: #a8dccb; outline: none; }
  .pe-open .pe-canvas { box-shadow: 0 0 0 1px rgba(15, 23, 42, .06), 0 14px 44px rgba(15, 23, 42, .2); }
  .pe-open .pe-bar-desk { justify-content: center; flex-wrap: wrap; overflow: visible; padding: 18px 12px 0; }
  .pe-open .pe-bar-desk .pe-btn { background: #fff; border: 1px solid #dbe3ec; color: #334155; height: 34px; border-radius: 9px; }
  .pe-open .pe-bar-desk .pe-btn:hover { background: #effaf8; border-color: #a8dccb; color: #00664b; }
}
/* ══ Desktop (≥1024px): layar edit elemen (teks / foto·tombol·peta·dll / galeri / header modal) TIDAK lagi seperti HP ══
   HP: halaman di atas + bar alat selebar layar di bawah. Desktop: bar atas penuh, PANEL ALAT di kiri (kartu), halaman tetap di tengah area kanan
   dengan ukuran yang sama (skala dihitung otomatis dari lebar/tinggi area kanvas). Overlay lain/HP tidak berubah. */
@media (min-width: 1024px) {
  .tx-ov, .eo-ov, .go-ov, .mh-ov {
    display: grid !important;
    grid-template-columns: 360px minmax(0, 1fr) !important;
    grid-template-rows: auto minmax(0, 1fr) !important;
    background: linear-gradient(180deg, #f0faf8 0%, #eef3f9 100%) !important;
  }
  .tx-top, .eo-top, .go-top, .mh-top { grid-column: 1 / -1 !important; grid-row: 1 !important; padding: 8px 20px !important; min-height: 56px !important; box-shadow: 0 1px 0 #e2e8f0; }
  .tx-canvas, .eo-canvas, .go-canvas, .mh-canvas { grid-column: 2 !important; grid-row: 2 !important; min-width: 0 !important; min-height: 0 !important; padding: 8px 0; }
  .tx-sheet, .eo-sheet, .go-sheet, .mh-sheet {
    grid-column: 1 !important; grid-row: 2 !important; align-self: start !important;
    margin: 12px 0 12px 12px !important; width: auto !important; box-sizing: border-box;
    max-height: calc(100% - 24px) !important; overflow-y: auto !important; overflow-x: hidden !important;
    border-radius: 16px !important; padding: 14px !important;
    box-shadow: 0 8px 28px rgba(15, 23, 42, .12), 0 0 0 1px #e6edf3 !important;
  }
  /* di desktop tidak ada keyboard layar → panel alat tetap tampil saat mengetik */
  .tx-sheet, .eo-sheet, .mh-sheet { display: block !important; }
  .go-panel, .mh-pn { max-height: none !important; }
}
/* ══ KIRIM UNDANGAN (modal): wadah scroll; isi ada di KirimOverview & KirimGuestList ══ */
.kx-scroll { display: flex; flex-direction: column; gap: 12px; max-height: min(72dvh, 680px); overflow-y: auto; overscroll-behavior: contain; padding-right: 2px; }
:root {
  color-scheme: light only;
}

/* ══ Desktop lebar (≥1024px): panel pengaturan elemen MENEMPEL di sisi kiri, tepat di samping sidebar menu (docked, ala Canva), bukan kartu melayang ══ */
@media (min-width: 1024px) {
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="open"],
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="closed"],
  html:not([data-pm-no-dock]) body:has(.tx-ov, .eo-ov, .mh-ov, .go-ov) [role="dialog"][data-state="open"],
  html:not([data-pm-no-dock]) body:has(.tx-ov, .eo-ov, .mh-ov, .go-ov) [role="dialog"][data-state="closed"] {
    left: 96px !important; right: auto !important; /* 88px sidebar menu + jarak 8px */
    top: 62px !important; bottom: 12px !important;
    width: 360px !important; max-width: 360px !important;
    height: auto !important; max-height: none !important;
    border-radius: 16px !important;
    box-shadow: 0 8px 28px rgba(15, 23, 42, .12) !important;
    border: 1px solid #e3e8ee !important;
    background: #fff !important;
  }
  /* animasi: panel meluncur MASUK dari sisi tempat ia menempel (kiri/kanan), solid. Keluar tanpa animasi (langsung hilang)
     supaya tidak ada tabrakan dengan proses unmount dialog (penyebab berkedip). z-index di bawah sidebar menu (40) tapi di atas kolom lain,
     jadi saat meluncur dari kiri ia lewat DI BAWAH sidebar (tidak menimpanya). */
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="open"],
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="closed"] { z-index: 35 !important; }
  /* Jendela modal (Media, Crop, Layout, dll.) punya lapisan penutup di z-[1000xx]. Kalau isinya dipaksa ke 35, lapisan itu menutupi
     jendelanya → klik di mana pun dianggap "klik di luar" dan jendela langsung tertutup. Kembalikan urutan lapisannya. */
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state][class*="z-[100001]"] { z-index: 100001 !important; }
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state][class*="z-[100011]"] { z-index: 100011 !important; }
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state][class*="z-[100013]"] { z-index: 100013 !important; }
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state][class*="z-[100021]"] { z-index: 100021 !important; }
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state][class*="z-[100041]"] { z-index: 100041 !important; }
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="open"],
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="closed"] { animation: none !important; transition: none !important; }
}

/* ══ Panel kiri proporsional: canvas bergeser supaya tidak tertutup, panel meluncur masuk dari kiri ══ */
@media (min-width: 1024px) {
  :root { --pm-w: clamp(300px, 26vw, 360px); }
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="open"],
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="closed"],
  html:not([data-pm-no-dock]) body:has(.tx-ov, .eo-ov, .mh-ov, .go-ov) [role="dialog"][data-state="open"],
  html:not([data-pm-no-dock]) body:has(.tx-ov, .eo-ov, .mh-ov, .go-ov) [role="dialog"][data-state="closed"] {
    width: var(--pm-w) !important; max-width: var(--pm-w) !important;
  }
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="open"] { animation: pm-dock-in 0.24s cubic-bezier(0.22, 1, 0.36, 1) both !important; }
  html:not([data-pm-no-dock]) body:has([role="dialog"][data-state="open"]:not(.pc-dialog)) .ep-root .ep-work { left: calc(104px + var(--pm-w)) !important; }
  /* toolbar ikut bergeser bersama canvas, untuk jendela apa pun (termasuk Pilih Media) */
  html:not([data-pm-no-dock]) body:has([role="dialog"][data-state="open"]:not(.pc-dialog)) .efb-wrap { left: calc(104px + var(--pm-w)) !important; }
  html:not([data-pm-no-dock]) body:has([role="dialog"][data-state="open"]:not(.pc-dialog)) .efb-wrap .efb { max-width: calc(100% - 24px) !important; }
  html:not([data-pm-no-dock]) body:has([role="dialog"][data-state="open"]:not(.pc-dialog)) :is(.tx-ov, .eo-ov, .go-ov, .mh-ov) :is(.tx-canvas, .eo-canvas, .go-canvas, .mh-canvas) {
    margin-left: calc(88px + var(--pm-w) - 360px) !important;
  }
  .ep-root .ep-work { transition: left 0.24s cubic-bezier(0.22, 1, 0.36, 1); }
}
@keyframes pm-dock-in { from { transform: translateX(-100%); } to { transform: none; } }
@media (prefers-reduced-motion: reduce) {
  html:not([data-pm-no-dock]) body:has(.ep-root) [role="dialog"][data-state="open"] { animation: none !important; }
  .ep-root .ep-work { transition: none; }
}

/* ══ Desktop lebar (≥1024px): daftar section/halaman, musik & tipe undangan pindah ke panel kanan → kolom kiri editor dihapus, kanvas satu kolom di tengah ══ */
@media (min-width: 1024px) {
  .ep-work > .pe-root { width: min(100%, 560px); grid-template-columns: minmax(0, 1fr) !important; }
  .pe-root::before,
  .pe-root > .pe-music, .pe-root > .pe-mode, .pe-root > .pe-item > .pe-row, .pe-root > .pe-addpage { display: none !important; }
  .pe-root > .pe-open { grid-column: 1 !important; }
  /* kanvas penuh seperti studio desain: menempel ke topbar, latar polos, menyambung ke bawah */
  .ep-work:has(> .pe-root) { padding-top: 0; padding-bottom: 12px; background: #f4f5f7; }
  .pe-open .pe-stage-area { padding-top: 0; padding-bottom: 0; }
}

/* ══ Desktop lebar (≥1024px): kiri = Ringkasan akun + Pengaturan undangan (watermark, dll.), tengah = kanvas, kanan = Section/Elemen ══ */
@media (min-width: 1024px) {
  .ep-body { left: 88px !important; right: auto !important; width: 360px !important; border-left: 0 !important; border-right: 0; }
  /* kolom Ringkasan dihapus: nav di kiri, kanvas di tengah, panel editor di kanan */
  .ep-root .ep-body { display: contents !important; }
  .ep-root .ep-body::before { display: none !important; }
  .ep-root .ep-body > .ep-extra { display: none !important; }
  /* panel kanan dihapus: pengaturan elemen lewat toolbar melayang di atas kanvas */
  #pe-right-slot { display: none !important; }
  .ep-work { left: 88px !important; right: 0 !important; }
  .ep-work:has(.pe-root) { padding-top: 84px; } /* jarak awal dengan toolbar; saat digulir canvas lewat di belakang toolbar, tidak terpotong */
  .pe-root .pe-head { margin: 0; }
}

</style>
<style>
/* warna brand khusus editor (modal ikut karena ditempel di body) */
html:has(.ep-root), body:has(.ep-root) { touch-action: pan-x pan-y; }
body:has(.ep-root), body:has(.kirim-page) { --pm-primary: #007a5a; --pm-primary-dark: #00664b; --pm-primary-soft: #eef8f4; --pm-teal: #a8dccb; --ui-primary: #00664b; }
@media (min-width: 1024px) { .ep-work:has(.pe-zoom) { bottom: 44px !important; } }
@media (min-width: 1024px) { body:has(.ep-root) { background: #f4f5f7 !important; } }

/* Scrollbar jendela samping disembunyikan: scrollbar membuat sudut kanan jadi kotak. Isi tetap bisa digulir. */
@media (min-width: 1024px) {
  body:has(.ep-root) .efb-wrap .efb-pop.side,
  body:has(.ep-root) [role="dialog"],
  body:has(.ep-root) [role="dialog"] > * { scrollbar-width: none; }
  body:has(.ep-root) .efb-wrap .efb-pop.side::-webkit-scrollbar,
  body:has(.ep-root) [role="dialog"]::-webkit-scrollbar,
  body:has(.ep-root) [role="dialog"] > *::-webkit-scrollbar { display: none; }
}
</style>
