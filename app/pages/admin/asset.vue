<template>
  <div class="as-wrap">
    <!-- Toast -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="toast" class="as-toast" :class="toast.type" role="status">
          <UIcon
            :name="
              toast.type === 'err'
                ? 'i-lucide-circle-alert'
                : 'i-lucide-circle-check'
            "
          />
          {{ toast.msg }}
        </div>
      </Transition>
    </Teleport>

    <p class="adm-page-desc">
      Kelola foto dan musik yang dipakai customer di editor undangan.
    </p>

    <!-- Ringkasan -->
    <section class="as-stats" aria-label="Ringkasan asset">
      <div class="as-stat">
        <span class="as-stat-ico a"><UIcon name="i-lucide-image" /></span>
        <div>
          <p class="as-stat-v">{{ assetStore.fotoAsset.length }}</p>
          <p class="as-stat-l">Foto</p>
        </div>
      </div>
      <div class="as-stat">
        <span class="as-stat-ico b"><UIcon name="i-lucide-music" /></span>
        <div>
          <p class="as-stat-v">{{ assetStore.musikAsset.length }}</p>
          <p class="as-stat-l">Musik · {{ totalDurText }}</p>
        </div>
      </div>
      <div class="as-stat as-stat-wide">
        <span class="as-stat-ico c"><UIcon name="i-lucide-hard-drive" /></span>
        <div class="as-stat-grow">
          <p class="as-stat-v">{{ fmtBytes(totalBytes) }}</p>
          <p class="as-stat-l">Total penyimpanan</p>
          <div
            class="as-bar"
            role="img"
            :aria-label="`Foto ${fotoPct}%, musik ${100 - fotoPct}%`"
          >
            <span class="as-bar-a" :style="{ width: fotoPct + '%' }" />
            <span
              class="as-bar-b"
              :style="{ width: (totalBytes ? 100 - fotoPct : 0) + '%' }"
            />
          </div>
          <p class="as-bar-l">
            <i class="a" /> Foto {{ fmtBytes(fotoBytes) }} <i class="b" /> Musik
            {{ fmtBytes(musikBytes) }}
          </p>
        </div>
      </div>
    </section>

    <!-- Tab -->
    <div class="as-seg" role="tablist">
      <button
        type="button"
        role="tab"
        :aria-selected="tab === 'foto'"
        :class="{ on: tab === 'foto' }"
        @click="switchTab('foto')"
      >
        <UIcon name="i-lucide-image" /> Foto
        <i>{{ assetStore.fotoAsset.length }}</i>
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="tab === 'musik'"
        :class="{ on: tab === 'musik' }"
        @click="switchTab('musik')"
      >
        <UIcon name="i-lucide-music" /> Musik
        <i>{{ assetStore.musikAsset.length }}</i>
      </button>
    </div>

    <!-- ═════════ FOTO ═════════ -->
    <div v-if="tab === 'foto'" class="adm-card">
      <div class="as-tools">
        <div class="adm-search-wrap as-search">
          <UIcon name="i-lucide-search" class="adm-search-ico" />
          <input
            ref="searchEl"
            v-model="qFoto"
            class="adm-input adm-search"
            placeholder="Cari foto…  ( / )"
            aria-label="Cari foto"
          />
        </div>
        <select
          v-model="sortFoto"
          class="adm-select as-sort"
          aria-label="Urutkan"
        >
          <option value="new">Terbaru</option>
          <option value="old">Terlama</option>
          <option value="az">Nama A–Z</option>
          <option value="size">Ukuran terbesar</option>
        </select>
        <div class="as-view" role="group" aria-label="Tampilan">
          <button
            type="button"
            :class="{ on: view === 'grid' }"
            aria-label="Grid"
            @click="view = 'grid'"
          >
            <UIcon name="i-lucide-layout-grid" />
          </button>
          <button
            type="button"
            :class="{ on: view === 'list' }"
            aria-label="Daftar"
            @click="view = 'list'"
          >
            <UIcon name="i-lucide-list" />
          </button>
        </div>
        <button class="adm-btn adm-btn-primary as-up" @click="openUploadFoto()">
          <UIcon name="i-lucide-upload" /> <span>Upload Foto</span>
        </button>
      </div>

      <div class="as-chips" role="group" aria-label="Kategori">
        <button type="button" :class="{ on: !kategori }" @click="kategori = ''">
          Semua <i>{{ assetStore.fotoAsset.length }}</i>
        </button>
        <button
          v-for="k in assetStore.kategoriList"
          :key="k"
          type="button"
          :class="{ on: kategori === k }"
          @click="kategori = k"
        >
          {{ cap(k) }} <i>{{ countKat(k) }}</i>
        </button>
      </div>

      <!-- Aksi massal -->
      <div
        v-if="selFoto.length"
        class="as-bulk"
        role="toolbar"
        aria-label="Aksi massal"
      >
        <span
          ><b>{{ selFoto.length }}</b> dipilih</span
        >
        <button class="as-link" @click="selectAllFoto">
          {{
            selFoto.length === filteredFoto.length
              ? "Batal pilih semua"
              : "Pilih semua"
          }}
        </button>
        <span class="as-grow" />
        <select
          class="adm-select as-bulk-sel"
          :disabled="busy"
          aria-label="Pindah kategori"
          @change="bulkMove($event)"
        >
          <option value="" selected disabled>Pindah kategori…</option>
          <option v-for="k in assetStore.kategoriList" :key="k" :value="k">
            {{ cap(k) }}
          </option>
        </select>
        <button
          class="adm-btn adm-btn-outline adm-btn-sm"
          @click="copyMany(selFotoItems)"
        >
          <UIcon name="i-lucide-link" /> Salin URL
        </button>
        <button
          class="adm-btn adm-btn-danger adm-btn-sm"
          @click="askDelete('foto', selFotoItems)"
        >
          <UIcon name="i-lucide-trash-2" /> Hapus
        </button>
        <button class="as-x" aria-label="Batal" @click="selFoto = []">
          <UIcon name="i-lucide-x" />
        </button>
      </div>

      <div
        class="as-body"
        @dragover.prevent="dragAny = true"
        @dragleave.self="dragAny = false"
        @drop.prevent="onBodyDrop"
      >
        <div v-if="dragAny" class="as-dropveil">
          <UIcon name="i-lucide-cloud-upload" /> Lepas untuk upload
        </div>

        <div v-if="loading && !assetStore.fotoAsset.length" class="as-grid">
          <div v-for="n in 8" :key="n" class="as-skel" />
        </div>

        <div v-else-if="filteredFoto.length && view === 'grid'" class="as-grid">
          <figure
            v-for="(f, i) in filteredFoto"
            :key="f.id"
            v-memo="[
              f.id,
              f.nama,
              f.kategori,
              f.ukuran,
              f.url,
              selFotoSet.has(f.id),
              i,
            ]"
            class="as-card"
            :class="{ sel: selFotoSet.has(f.id) }"
          >
            <button
              type="button"
              class="as-thumb"
              :aria-label="`Lihat ${f.nama}`"
              @click="openLightbox(i)"
            >
              <img
                :src="f.url"
                :alt="f.nama"
                loading="lazy"
                decoding="async"
                @error="onImgError"
              />
            </button>
            <label
              class="as-check"
              :class="{ on: selFotoSet.has(f.id) }"
              :aria-label="`Pilih ${f.nama}`"
            >
              <input
                type="checkbox"
                :checked="selFotoSet.has(f.id)"
                @change="toggleSel(f.id)"
              />
              <UIcon name="i-lucide-check" />
            </label>
            <figcaption>
              <p class="as-name" :title="f.nama">{{ f.nama }}</p>
              <div class="as-meta">
                <span class="as-tag">{{ cap(f.kategori) }}</span
                ><span>{{ f.ukuran }}</span>
              </div>
              <div class="as-acts">
                <button
                  type="button"
                  aria-label="Salin URL"
                  title="Salin URL"
                  @click="copyUrl(f.url)"
                >
                  <UIcon name="i-lucide-link" />
                </button>
                <button
                  type="button"
                  aria-label="Edit"
                  title="Edit"
                  @click="openUploadFoto(f)"
                >
                  <UIcon name="i-lucide-pencil" />
                </button>
                <button
                  type="button"
                  class="d"
                  aria-label="Hapus"
                  title="Hapus"
                  @click="askDelete('foto', [f])"
                >
                  <UIcon name="i-lucide-trash-2" />
                </button>
              </div>
            </figcaption>
          </figure>
        </div>

        <div v-else-if="filteredFoto.length" class="as-list">
          <div
            v-for="(f, i) in filteredFoto"
            :key="f.id"
            v-memo="[
              f.id,
              f.nama,
              f.kategori,
              f.ukuran,
              f.url,
              f.uploadedAt,
              selFotoSet.has(f.id),
              i,
            ]"
            class="as-lrow"
            :class="{ sel: selFotoSet.has(f.id) }"
          >
            <label
              class="as-check as-check-s"
              :class="{ on: selFotoSet.has(f.id) }"
              ><input
                type="checkbox"
                :checked="selFotoSet.has(f.id)"
                @change="toggleSel(f.id)" /><UIcon name="i-lucide-check"
            /></label>
            <button
              type="button"
              class="as-lthumb"
              :aria-label="`Lihat ${f.nama}`"
              @click="openLightbox(i)"
            >
              <img
                :src="f.url"
                :alt="f.nama"
                loading="lazy"
                decoding="async"
                @error="onImgError"
              />
            </button>
            <div class="as-linfo">
              <p class="as-name">{{ f.nama }}</p>
              <p class="as-meta">
                <span class="as-tag">{{ cap(f.kategori) }}</span
                ><span>{{ f.ukuran }}</span
                ><span>{{ f.uploadedAt }}</span>
              </p>
            </div>
            <div class="as-acts as-acts-l">
              <button
                type="button"
                aria-label="Salin URL"
                @click="copyUrl(f.url)"
              >
                <UIcon name="i-lucide-link" />
              </button>
              <button
                type="button"
                aria-label="Edit"
                @click="openUploadFoto(f)"
              >
                <UIcon name="i-lucide-pencil" />
              </button>
              <button
                type="button"
                class="d"
                aria-label="Hapus"
                @click="askDelete('foto', [f])"
              >
                <UIcon name="i-lucide-trash-2" />
              </button>
            </div>
          </div>
        </div>

        <div v-else class="as-empty">
          <span class="as-empty-ico"><UIcon name="i-lucide-image-plus" /></span>
          <p class="as-empty-t">
            {{
              assetStore.fotoAsset.length
                ? "Tidak ada foto yang cocok"
                : "Belum ada foto"
            }}
          </p>
          <p class="as-sub">
            {{
              assetStore.fotoAsset.length
                ? "Ubah kata kunci atau kategori."
                : "Seret foto ke sini atau klik Upload Foto."
            }}
          </p>
          <button
            v-if="!assetStore.fotoAsset.length"
            class="adm-btn adm-btn-primary adm-btn-sm"
            @click="openUploadFoto()"
          >
            Upload Foto
          </button>
        </div>
      </div>
    </div>

    <!-- ═════════ MUSIK ═════════ -->
    <div v-else class="adm-card">
      <div class="as-tools">
        <div class="adm-search-wrap as-search">
          <UIcon name="i-lucide-search" class="adm-search-ico" />
          <input
            ref="searchEl"
            v-model="qMusik"
            class="adm-input adm-search"
            placeholder="Cari lagu atau artis…  ( / )"
            aria-label="Cari musik"
          />
        </div>
        <select
          v-model="sortMusik"
          class="adm-select as-sort"
          aria-label="Urutkan"
        >
          <option value="new">Terbaru</option>
          <option value="old">Terlama</option>
          <option value="az">Judul A–Z</option>
          <option value="artis">Artis A–Z</option>
        </select>
        <button
          v-if="filteredMusik.length"
          class="adm-btn adm-btn-outline as-Playall"
          @click="PlayAll"
        >
          <UIcon name="i-lucide-Play" /> <span>Putar semua</span>
        </button>
        <button
          class="adm-btn adm-btn-primary as-up"
          @click="openUploadMusik()"
        >
          <UIcon name="i-lucide-upload" /> <span>Upload Musik</span>
        </button>
      </div>

      <div
        v-if="selMusik.length"
        class="as-bulk"
        role="toolbar"
        aria-label="Aksi massal"
      >
        <span
          ><b>{{ selMusik.length }}</b> dipilih</span
        >
        <button
          class="as-link"
          @click="
            selMusik =
              selMusik.length === filteredMusik.length
                ? []
                : filteredMusik.map((m) => m.id)
          "
        >
          {{
            selMusik.length === filteredMusik.length
              ? "Batal pilih semua"
              : "Pilih semua"
          }}
        </button>
        <span class="as-grow" />
        <button
          class="adm-btn adm-btn-outline adm-btn-sm"
          @click="copyMany(selMusikItems)"
        >
          <UIcon name="i-lucide-link" /> Salin URL
        </button>
        <button
          class="adm-btn adm-btn-danger adm-btn-sm"
          @click="askDelete('musik', selMusikItems)"
        >
          <UIcon name="i-lucide-trash-2" /> Hapus
        </button>
        <button class="as-x" aria-label="Batal" @click="selMusik = []">
          <UIcon name="i-lucide-x" />
        </button>
      </div>

      <div v-if="loading && !assetStore.musikAsset.length" class="as-songs">
        <div v-for="n in 4" :key="n" class="as-skel as-skel-row" />
      </div>

      <div v-else-if="filteredMusik.length" class="as-songs" role="list">
        <div
          v-for="m in filteredMusik"
          :key="m.id"
          v-memo="[
            m.id,
            m.nama,
            m.artis,
            m.ukuran,
            m.uploadedAt,
            durText(m),
            selMusikSet.has(m.id),
            PlayId === m.id,
            PlayId === m.id && Playing,
            PlayId === m.id && buffering,
            PlayId === m.id ? pct : 0,
          ]"
          class="as-song"
          :class="{ Playing: PlayId === m.id, sel: selMusikSet.has(m.id) }"
          role="listitem"
          @dblclick="PlayTrack(m)"
        >
          <label
            class="as-check as-check-s"
            :class="{ on: selMusikSet.has(m.id) }"
            :aria-label="`Pilih ${m.nama}`"
            ><input
              type="checkbox"
              :checked="selMusikSet.has(m.id)"
              @change="toggleSelM(m.id)" /><UIcon name="i-lucide-check"
          /></label>
          <button
            type="button"
            class="as-Play"
            :aria-label="PlayId === m.id && Playing ? 'Jeda' : 'Putar'"
            @click="PlayTrack(m)"
          >
            <UIcon
              v-if="PlayId === m.id && buffering"
              name="i-lucide-loader-circle"
              class="as-rot"
            />
            <UIcon
              v-else
              :name="
                PlayId === m.id && Playing ? 'i-lucide-pause' : 'i-lucide-Play'
              "
            />
          </button>
          <div class="as-song-info">
            <p class="as-name">
              {{ m.nama }}
              <span
                v-if="PlayId === m.id && Playing && !buffering"
                class="as-eq"
                aria-hidden="true"
                ><i /><i /><i
              /></span>
            </p>
            <p class="as-meta">
              <span>{{ m.artis }}</span
              ><span class="as-hide-s">{{ m.ukuran }}</span
              ><span class="as-hide-s">{{ m.uploadedAt }}</span>
            </p>
            <div v-if="PlayId === m.id" class="as-mini">
              <span :style="{ width: pct + '%' }" />
            </div>
          </div>
          <span class="as-dur">{{ durText(m) }}</span>
          <div class="as-acts as-acts-l">
            <button
              type="button"
              aria-label="Salin URL"
              @click="copyUrl(m.url)"
            >
              <UIcon name="i-lucide-link" />
            </button>
            <button type="button" aria-label="Edit" @click="openUploadMusik(m)">
              <UIcon name="i-lucide-pencil" />
            </button>
            <button
              type="button"
              class="d"
              aria-label="Hapus"
              @click="askDelete('musik', [m])"
            >
              <UIcon name="i-lucide-trash-2" />
            </button>
          </div>
        </div>
      </div>

      <div v-else class="as-empty">
        <span class="as-empty-ico"><UIcon name="i-lucide-music" /></span>
        <p class="as-empty-t">
          {{
            assetStore.musikAsset.length
              ? "Tidak ada lagu yang cocok"
              : "Belum ada musik"
          }}
        </p>
        <p v-if="!assetStore.musikAsset.length" class="as-sub">
          Upload satu atau banyak lagu sekaligus.
        </p>
        <button
          v-if="!assetStore.musikAsset.length"
          class="adm-btn adm-btn-primary adm-btn-sm"
          @click="openUploadMusik()"
        >
          Upload Musik
        </button>
      </div>
    </div>

    <!-- ═════════ Pemutar musik (menempel di bawah) ═════════ -->
    <Transition name="rise">
      <div
        v-if="curTrack"
        class="as-Player"
        role="region"
        aria-label="Pemutar musik"
      >
        <div class="as-pl-track">
          <span class="as-pl-art" :class="{ spin: Playing && !buffering }"
            ><UIcon name="i-lucide-disc-3"
          /></span>
          <div class="as-pl-txt">
            <p class="as-pl-t">{{ curTrack.nama }}</p>
            <p class="as-pl-a">
              {{ failed ? "Gagal diputar" : curTrack.artis }}
            </p>
          </div>
          <button
            type="button"
            class="as-pl-b as-pl-close-m"
            aria-label="Tutup pemutar"
            @click="stopAudio"
          >
            <UIcon name="i-lucide-x" />
          </button>
        </div>

        <div class="as-pl-main">
          <div class="as-pl-ctl">
            <button
              type="button"
              class="as-pl-b"
              :class="{ on: shuffle }"
              :aria-pressed="shuffle"
              aria-label="Acak"
              title="Acak"
              @click="shuffle = !shuffle"
            >
              <UIcon name="i-lucide-shuffle" />
            </button>
            <button
              type="button"
              class="as-pl-b"
              aria-label="Sebelumnya"
              title="Sebelumnya (P)"
              @click="prevTrack"
            >
              <UIcon name="i-lucide-skip-back" />
            </button>
            <button
              type="button"
              class="as-pl-Play"
              :aria-label="Playing ? 'Jeda' : 'Putar'"
              @click="toggleCurrent"
            >
              <UIcon
                v-if="buffering"
                name="i-lucide-loader-circle"
                class="as-rot"
              />
              <UIcon
                v-else
                :name="Playing ? 'i-lucide-pause' : 'i-lucide-Play'"
              />
            </button>
            <button
              type="button"
              class="as-pl-b"
              aria-label="Berikutnya"
              title="Berikutnya (N)"
              @click="step(1, false)"
            >
              <UIcon name="i-lucide-skip-forward" />
            </button>
            <button
              type="button"
              class="as-pl-b"
              :class="{ on: repeat !== 'off' }"
              :aria-label="`Ulang: ${repeat}`"
              title="Ulangi"
              @click="cycleRepeat"
            >
              <UIcon
                :name="
                  repeat === 'one' ? 'i-lucide-repeat-1' : 'i-lucide-repeat'
                "
              />
            </button>
          </div>
          <div class="as-pl-seek">
            <span>{{ clock(curTime) }}</span>
            <input
              type="range"
              min="0"
              :max="duration || 0"
              step="0.1"
              :value="curTime"
              :disabled="!duration"
              :style="{ '--p': pct + '%' }"
              aria-label="Posisi lagu"
              @input="seek($event.target.value)"
            />
            <span>{{ clock(duration) }}</span>
          </div>
        </div>

        <div class="as-pl-side">
          <button
            type="button"
            class="as-pl-b as-pl-rate"
            aria-label="Kecepatan putar"
            title="Kecepatan putar"
            @click="cycleRate"
          >
            {{ rate }}×
          </button>
          <button
            type="button"
            class="as-pl-b"
            :aria-label="muted || volume === 0 ? 'Aktifkan suara' : 'Bisukan'"
            title="Bisukan (M)"
            @click="toggleMute"
          >
            <UIcon
              :name="
                muted || volume === 0
                  ? 'i-lucide-volume-x'
                  : 'i-lucide-volume-2'
              "
            />
          </button>
          <input
            class="as-pl-vol"
            type="range"
            min="0"
            max="1"
            step="0.01"
            :value="muted ? 0 : volume"
            :style="{ '--p': (muted ? 0 : volume * 100) + '%' }"
            aria-label="Volume"
            @input="setVolume($event.target.value)"
          />
          <button
            type="button"
            class="as-pl-b"
            aria-label="Tutup pemutar"
            title="Tutup pemutar"
            @click="stopAudio"
          >
            <UIcon name="i-lucide-x" />
          </button>
        </div>
      </div>
    </Transition>

    <!-- ═════════ Modal upload / edit FOTO ═════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="fotoModal"
          class="adm-modal-overlay as-ov"
          @click.self="closeFoto"
        >
          <div
            class="adm-modal as-modal as-dlg"
            role="dialog"
            aria-modal="true"
          >
            <div class="adm-modal-head">
              <h3 class="adm-modal-title">
                {{ editFoto ? "Edit Foto" : "Upload Foto" }}
              </h3>
              <button
                class="adm-modal-close"
                aria-label="Tutup"
                @click="closeFoto"
              >
                <UIcon name="i-lucide-x" />
              </button>
            </div>
            <div class="adm-modal-body as-form">
              <template v-if="!editFoto">
                <div
                  class="as-dz"
                  :class="{ hover: dz }"
                  @dragover.prevent="dz = true"
                  @dragleave="dz = false"
                  @drop.prevent="
                    dz = false;
                    addFiles($event.dataTransfer.files);
                  "
                  @click="$refs.fotoInput.click()"
                  @keydown.enter="$refs.fotoInput.click()"
                  tabindex="0"
                  role="button"
                  aria-label="Pilih foto"
                >
                  <input
                    ref="fotoInput"
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    @change="
                      addFiles($event.target.files);
                      $event.target.value = '';
                    "
                  />
                  <UIcon name="i-lucide-cloud-upload" class="as-dz-ico" />
                  <p class="as-dz-t">
                    Seret foto ke sini atau <u>pilih dari perangkat</u>
                  </p>
                  <p class="as-sub">
                    Bisa banyak sekaligus · PNG, JPG, WEBP · maks 5 MB per foto
                  </p>
                </div>
                <ul v-if="queue.length" class="as-queue">
                  <li v-for="(q, i) in queue" :key="q.key" :class="q.state">
                    <img :src="q.preview" alt="" />
                    <div class="as-q-info">
                      <input
                        v-if="q.state === 'wait'"
                        v-model="q.nama"
                        class="as-q-name"
                        :aria-label="`Nama ${q.file.name}`"
                      />
                      <p v-else class="as-name">{{ q.nama }}</p>
                      <p class="as-sub">
                        {{ fmtBytes(q.file.size)
                        }}<template v-if="q.state === 'up'">
                          · mengunggah…</template
                        ><template v-if="q.state === 'err'">
                          · {{ q.err }}</template
                        >
                      </p>
                    </div>
                    <span v-if="q.state === 'done'" class="as-q-ok"
                      ><UIcon name="i-lucide-circle-check"
                    /></span>
                    <span v-else-if="q.state === 'up'" class="as-spin" />
                    <button
                      v-else
                      type="button"
                      class="as-x"
                      :aria-label="`Hapus ${q.file.name} dari antrean`"
                      @click="removeQ(i)"
                    >
                      <UIcon name="i-lucide-x" />
                    </button>
                  </li>
                </ul>
              </template>
              <div v-else class="as-edit-prev">
                <img
                  :src="editFoto.url"
                  :alt="editFoto.nama"
                  @error="onImgError"
                />
              </div>

              <div v-if="editFoto" class="adm-field">
                <label class="adm-label" for="as-fn">Nama</label
                ><input id="as-fn" v-model="fotoForm.nama" class="adm-input" />
              </div>
              <div class="adm-form-grid">
                <div class="adm-field">
                  <label class="adm-label" for="as-fk"
                    >Kategori{{ editFoto ? "" : " (semua foto)" }}</label
                  >
                  <select
                    id="as-fk"
                    v-model="fotoForm.kategori"
                    class="adm-select"
                  >
                    <option
                      v-for="k in assetStore.kategoriList"
                      :key="k"
                      :value="k"
                    >
                      {{ cap(k) }}
                    </option>
                  </select>
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="as-fd">Deskripsi</label
                  ><input
                    id="as-fd"
                    v-model="fotoForm.deskripsi"
                    class="adm-input"
                    placeholder="Opsional"
                  />
                </div>
              </div>
            </div>
            <div class="adm-modal-footer">
              <button
                class="adm-btn adm-btn-outline"
                :disabled="busy"
                @click="closeFoto"
              >
                {{ allDone ? "Tutup" : "Batal" }}
              </button>
              <button
                class="adm-btn adm-btn-primary"
                :disabled="
                  busy ||
                  (!editFoto && !pending.length) ||
                  (editFoto && !fotoForm.nama.trim())
                "
                @click="saveFoto"
              >
                {{
                  busy
                    ? "Mengunggah…"
                    : editFoto
                      ? "Simpan"
                      : `Upload ${pending.length || ""} Foto`.trim()
                }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═════════ Modal upload / edit MUSIK ═════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="musikModal"
          class="adm-modal-overlay as-ov"
          @click.self="closeMusik"
        >
          <div
            class="adm-modal as-modal as-dlg"
            role="dialog"
            aria-modal="true"
          >
            <div class="adm-modal-head">
              <h3 class="adm-modal-title">
                {{ editMusik ? "Edit Musik" : "Upload Musik" }}
              </h3>
              <button
                class="adm-modal-close"
                aria-label="Tutup"
                @click="closeMusik"
              >
                <UIcon name="i-lucide-x" />
              </button>
            </div>
            <div class="adm-modal-body as-form">
              <template v-if="!editMusik">
                <div
                  class="as-dz"
                  :class="{ hover: dz }"
                  @dragover.prevent="dz = true"
                  @dragleave="dz = false"
                  @drop.prevent="
                    dz = false;
                    addMusik($event.dataTransfer.files);
                  "
                  @click="$refs.musikInput.click()"
                  @keydown.enter="$refs.musikInput.click()"
                  tabindex="0"
                  role="button"
                  aria-label="Pilih audio"
                >
                  <input
                    ref="musikInput"
                    type="file"
                    accept="audio/*"
                    multiple
                    hidden
                    @change="
                      addMusik($event.target.files);
                      $event.target.value = '';
                    "
                  />
                  <UIcon name="i-lucide-cloud-upload" class="as-dz-ico" />
                  <p class="as-dz-t">
                    Seret audio ke sini atau <u>pilih dari perangkat</u>
                  </p>
                  <p class="as-sub">
                    Bisa banyak sekaligus · MP3, WAV, M4A · maks 20 MB per lagu
                  </p>
                </div>
                <ul v-if="mqueue.length" class="as-queue">
                  <li v-for="(q, i) in mqueue" :key="q.key" :class="q.state">
                    <button
                      type="button"
                      class="as-q-ico as-q-Play"
                      :aria-label="
                        pvKey === q.key && pvPlaying
                          ? 'Jeda pratinjau'
                          : 'Putar pratinjau'
                      "
                      @click="previewM(q)"
                    >
                      <UIcon
                        :name="
                          pvKey === q.key && pvPlaying
                            ? 'i-lucide-pause'
                            : 'i-lucide-Play'
                        "
                      />
                    </button>
                    <div class="as-q-info">
                      <template v-if="q.state === 'wait' || q.state === 'err'">
                        <input
                          v-model="q.nama"
                          class="as-q-name"
                          placeholder="Judul lagu"
                          :aria-label="`Judul ${q.file.name}`"
                        />
                        <input
                          v-model="q.artis"
                          class="as-q-name as-q-art"
                          placeholder="Artis (opsional)"
                          :aria-label="`Artis ${q.file.name}`"
                        />
                      </template>
                      <p v-else class="as-name">{{ q.nama }}</p>
                      <p class="as-sub">
                        {{ fmtBytes(q.file.size)
                        }}<template v-if="q.dur"> · {{ q.dur }}</template
                        ><template v-if="q.state === 'up'">
                          · mengunggah…</template
                        ><template v-if="q.state === 'err'">
                          · {{ q.err }}</template
                        >
                      </p>
                    </div>
                    <span v-if="q.state === 'done'" class="as-q-ok"
                      ><UIcon name="i-lucide-circle-check"
                    /></span>
                    <span v-else-if="q.state === 'up'" class="as-spin" />
                    <button
                      v-else
                      type="button"
                      class="as-x"
                      :aria-label="`Hapus ${q.file.name} dari antrean`"
                      @click="removeM(i)"
                    >
                      <UIcon name="i-lucide-x" />
                    </button>
                  </li>
                </ul>
                <div class="adm-field">
                  <label class="adm-label" for="as-md"
                    >Deskripsi (semua lagu)</label
                  ><input
                    id="as-md"
                    v-model="musikForm.deskripsi"
                    class="adm-input"
                    placeholder="Opsional"
                  />
                </div>
              </template>
              <div v-else class="adm-form-grid">
                <div class="adm-field">
                  <label class="adm-label" for="as-mn"
                    >Judul lagu <b class="as-req">*</b></label
                  ><input
                    id="as-mn"
                    v-model="musikForm.nama"
                    class="adm-input"
                    placeholder="Judul lagu"
                  />
                </div>
                <div class="adm-field">
                  <label class="adm-label" for="as-ma">Artis</label
                  ><input
                    id="as-ma"
                    v-model="musikForm.artis"
                    class="adm-input"
                    placeholder="Nama artis"
                  />
                </div>
                <div class="adm-field as-span">
                  <label class="adm-label" for="as-md2">Deskripsi</label
                  ><input
                    id="as-md2"
                    v-model="musikForm.deskripsi"
                    class="adm-input"
                    placeholder="Opsional"
                  />
                </div>
              </div>
            </div>
            <div class="adm-modal-footer">
              <button
                class="adm-btn adm-btn-outline"
                :disabled="busy"
                @click="closeMusik"
              >
                {{ mAllDone ? "Tutup" : "Batal" }}
              </button>
              <button
                class="adm-btn adm-btn-primary"
                :disabled="
                  busy ||
                  (editMusik
                    ? !musikForm.nama.trim()
                    : !mPending.length || mPending.some((q) => !q.nama.trim()))
                "
                @click="saveMusik"
              >
                {{
                  busy
                    ? "Mengunggah…"
                    : editMusik
                      ? "Simpan"
                      : `Upload ${mPending.length || ""} Lagu`.trim()
                }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Lightbox -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="lb >= 0 && filteredFoto[lb]"
          class="as-lb"
          role="dialog"
          aria-modal="true"
          @click.self="lb = -1"
        >
          <button class="as-lb-x" aria-label="Tutup" @click="lb = -1">
            <UIcon name="i-lucide-x" />
          </button>
          <button
            v-if="filteredFoto.length > 1"
            class="as-lb-nav l"
            aria-label="Sebelumnya"
            @click="stepLb(-1)"
          >
            <UIcon name="i-lucide-chevron-left" />
          </button>
          <img
            :src="filteredFoto[lb].url"
            :alt="filteredFoto[lb].nama"
            class="as-lb-img"
            :class="{ zoom: lbZoom }"
            @load="onLbLoad"
            @click="lbZoom = !lbZoom"
          />
          <button
            v-if="filteredFoto.length > 1"
            class="as-lb-nav r"
            aria-label="Berikutnya"
            @click="stepLb(1)"
          >
            <UIcon name="i-lucide-chevron-right" />
          </button>
          <div class="as-lb-bar">
            <div class="as-lb-t">
              <b>{{ filteredFoto[lb].nama }}</b
              ><span
                >{{ cap(filteredFoto[lb].kategori) }} ·
                {{ filteredFoto[lb].ukuran
                }}<template v-if="lbDim"> · {{ lbDim }}</template> ·
                {{ lb + 1 }}/{{ filteredFoto.length }}</span
              >
            </div>
            <button
              class="adm-btn adm-btn-outline adm-btn-sm"
              @click="editFromLb"
            >
              <UIcon name="i-lucide-pencil" /> Edit
            </button>
            <button
              class="adm-btn adm-btn-outline adm-btn-sm"
              @click="copyUrl(filteredFoto[lb].url)"
            >
              <UIcon name="i-lucide-link" /> Salin URL
            </button>
            <a
              class="adm-btn adm-btn-outline adm-btn-sm"
              :href="filteredFoto[lb].url"
              target="_blank"
              rel="noopener"
              ><UIcon name="i-lucide-external-link" /> Buka</a
            >
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Konfirmasi hapus -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="del"
          class="adm-modal-overlay as-ov"
          @click.self="del = null"
        >
          <div
            class="adm-modal as-confirm as-dlg"
            role="alertdialog"
            aria-modal="true"
          >
            <div class="adm-modal-body as-confirm-b">
              <span class="as-confirm-ico"
                ><UIcon name="i-lucide-trash-2"
              /></span>
              <h3 class="adm-modal-title">
                Hapus
                {{
                  del.items.length > 1
                    ? del.items.length + " " + del.kind
                    : "“" + del.items[0].nama + "”"
                }}?
              </h3>
              <p class="as-confirm-t">
                File akan dihapus permanen dari penyimpanan. Undangan yang masih
                memakainya bisa kehilangan gambar atau lagu.
              </p>
            </div>
            <div class="adm-modal-footer">
              <button
                class="adm-btn adm-btn-outline"
                :disabled="busy"
                @click="del = null"
              >
                Batal
              </button>
              <button
                class="adm-btn adm-btn-danger"
                :disabled="busy"
                @click="doDelete"
              >
                {{ busy ? "Menghapus…" : "Ya, hapus" }}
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
  onMounted,
  onBeforeUnmount,
  watch,
} from "vue";
import { useAssetStore } from "~/stores/useAssetStore";

definePageMeta({
  layout: "admin",
  title: "Kelola Asset",
  subtitle: "Foto dan musik untuk editor undangan",
});

const assetStore = useAssetStore();
const loading = ref(true);
const searchEl = ref(null);

onMounted(async () => {
  initAudio();
  window.addEventListener("keydown", onKey);
  // Data sudah ada di store (pindah halaman bolak-balik) → tampilkan langsung, segarkan di belakang layar
  if (assetStore.fotoAsset.length || assetStore.musikAsset.length)
    loading.value = false;
  try {
    await assetStore.loadAssets();
  } finally {
    loading.value = false;
  }
  probeDurations();
});
onBeforeUnmount(() => {
  dead = true;
  window.removeEventListener("keydown", onKey);
  stopAudio();
  stopPreview();
  clearTimeout(tT);
  queue.value.forEach((q) => URL.revokeObjectURL(q.preview));
  mqueue.value.forEach((q) => URL.revokeObjectURL(q.url));
});

const tab = ref("foto");
const view = ref("grid");
const busy = ref(false);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
const fmtBytes = (b) => {
  b = Number(b) || 0;
  if (!b) return "0 B";
  if (b < 1024) return b + " B";
  if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
  if (b < 1073741824) return (b / 1048576).toFixed(1) + " MB";
  return (b / 1073741824).toFixed(2) + " GB";
};
// "1.2 MB" / "340 KB" → byte (ukuran di DB disimpan sebagai teks)
const parseSize = (t) => {
  const m = /([\d.,]+)\s*(B|KB|MB|GB)/i.exec(String(t || ""));
  if (!m) return 0;
  return (
    parseFloat(m[1].replace(",", ".")) *
    { B: 1, KB: 1024, MB: 1048576, GB: 1073741824 }[m[2].toUpperCase()]
  );
};
// Ukuran (byte) dihitung sekali per daftar, bukan di setiap sort / render
const bytesOf = computed(() => {
  const m = new Map();
  for (const f of assetStore.fotoAsset) m.set(f.id, parseSize(f.ukuran));
  for (const a of assetStore.musikAsset) m.set(a.id, parseSize(a.ukuran));
  return m;
});
const sumBytes = (l) =>
  l.reduce((s, a) => s + (bytesOf.value.get(a.id) || 0), 0);
const fotoBytes = computed(() => sumBytes(assetStore.fotoAsset));
const musikBytes = computed(() => sumBytes(assetStore.musikAsset));

// Jalankan fn untuk tiap item dengan maksimal n proses bersamaan
async function pool(items, n, fn) {
  let i = 0;
  const run = async () => {
    while (i < items.length) await fn(items[i++]);
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, run));
}
// Nilai input yang ditunda sebentar supaya filter tidak jalan di tiap ketukan
function debounced(src, ms = 160) {
  const out = ref(src.value);
  let t;
  watch(src, (v) => {
    clearTimeout(t);
    t = setTimeout(() => {
      out.value = v;
    }, ms);
  });
  onBeforeUnmount(() => clearTimeout(t));
  return out;
}
const totalBytes = computed(() => fotoBytes.value + musikBytes.value);
const fotoPct = computed(() =>
  totalBytes.value ? Math.round((fotoBytes.value / totalBytes.value) * 100) : 0,
);

// "m:ss" / "h:mm:ss" ⇄ detik
const clock = (s) => {
  s = Math.max(0, Math.floor(Number(s) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};
const parseClock = (t) => {
  const p = String(t || "")
    .split(":")
    .map(Number);
  if (p.length < 2 || p.some((x) => !isFinite(x))) return 0;
  return p.reduce((a, x) => a * 60 + x, 0);
};
const totalDurText = computed(() => {
  const s = assetStore.musikAsset.reduce(
    (a, m) => a + parseClock(durText(m)),
    0,
  );
  return s ? clock(s) : "–";
});

// ── Toast ──
const toast = ref(null);
let tT = null;
const say = (msg, type = "ok") => {
  toast.value = { msg, type };
  clearTimeout(tT);
  tT = setTimeout(() => {
    toast.value = null;
  }, 3200);
};
const copyText = async (t, okMsg) => {
  try {
    await navigator.clipboard.writeText(t);
    say(okMsg);
  } catch {
    say("Gagal menyalin.", "err");
  }
};
const copyUrl = (u) => copyText(u, "URL disalin.");
const copyMany = (items) =>
  copyText(items.map((i) => i.url).join("\n"), `${items.length} URL disalin.`);
const onImgError = (e) => {
  e.target.style.visibility = "hidden";
};

function switchTab(t) {
  tab.value = t;
  selFoto.value = [];
  selMusik.value = [];
}

// ═══ FOTO ═══
const qFoto = ref("");
const kategori = ref("");
const sortFoto = ref("new");
const selFoto = ref([]);
const qFotoD = debounced(qFoto);
const selFotoSet = computed(() => new Set(selFoto.value));
const katCounts = computed(() => {
  const c = {};
  for (const f of assetStore.fotoAsset)
    c[f.kategori] = (c[f.kategori] || 0) + 1;
  return c;
});
const countKat = (k) => katCounts.value[k] || 0;
const filteredFoto = computed(() => {
  const q = qFotoD.value.trim().toLowerCase();
  const l = assetStore.fotoAsset.filter(
    (f) =>
      (!kategori.value || f.kategori === kategori.value) &&
      (!q || String(f.nama).toLowerCase().includes(q)),
  );
  if (sortFoto.value === "old") return [...l].reverse();
  if (sortFoto.value === "az")
    return [...l].sort((a, b) =>
      String(a.nama).localeCompare(String(b.nama), "id"),
    );
  if (sortFoto.value === "size")
    return [...l].sort(
      (a, b) => (bytesOf.value.get(b.id) || 0) - (bytesOf.value.get(a.id) || 0),
    );
  return l;
});
const selFotoItems = computed(() =>
  assetStore.fotoAsset.filter((f) => selFoto.value.includes(f.id)),
);
const toggleSel = (id) => {
  selFoto.value = selFoto.value.includes(id)
    ? selFoto.value.filter((x) => x !== id)
    : [...selFoto.value, id];
};
const selectAllFoto = () => {
  selFoto.value =
    selFoto.value.length === filteredFoto.value.length
      ? []
      : filteredFoto.value.map((f) => f.id);
};
watch([qFotoD, kategori], () => {
  selFoto.value = [];
});

// Pindah kategori untuk banyak foto sekaligus
async function bulkMove(e) {
  const k = e.target.value;
  e.target.value = "";
  if (!k || !selFotoItems.value.length) return;
  busy.value = true;
  let ok = 0;
  try {
    await pool(selFotoItems.value, 4, async (f) => {
      const res = await assetStore.updateFotoAsset(f.id, {
        nama: f.nama,
        kategori: k,
        deskripsi: f.deskripsi || "",
      });
      if (res?.ok !== false) ok++;
    });
    say(
      ok === selFotoItems.value.length
        ? `${ok} foto dipindah ke ${cap(k)}.`
        : `${ok} dari ${selFotoItems.value.length} foto dipindah.`,
      ok ? "ok" : "err",
    );
    selFoto.value = [];
  } finally {
    busy.value = false;
  }
}

// Seret file ke area galeri → langsung buka dialog upload
const dragAny = ref(false);
function onBodyDrop(e) {
  dragAny.value = false;
  if (tab.value !== "foto") return;
  openUploadFoto();
  addFiles(e.dataTransfer.files);
}

const fotoModal = ref(false);
const editFoto = ref(null);
const dz = ref(false);
const fotoForm = ref({ nama: "", kategori: "lainnya", deskripsi: "" });
const queue = ref([]);
let qk = 0;
const pending = computed(() =>
  queue.value.filter((q) => q.state === "wait" || q.state === "err"),
);
const allDone = computed(
  () => queue.value.length > 0 && queue.value.every((q) => q.state === "done"),
);

function openUploadFoto(f = null) {
  editFoto.value = f;
  queue.value = [];
  fotoForm.value = f
    ? { nama: f.nama, kategori: f.kategori, deskripsi: f.deskripsi || "" }
    : { nama: "", kategori: kategori.value || "lainnya", deskripsi: "" };
  fotoModal.value = true;
}
function closeFoto() {
  if (busy.value) return;
  queue.value.forEach((q) => URL.revokeObjectURL(q.preview));
  queue.value = [];
  fotoModal.value = false;
  editFoto.value = null;
}
function addFiles(list) {
  const MAX = 5 * 1024 * 1024;
  for (const file of Array.from(list || [])) {
    if (!file.type.startsWith("image/")) {
      say(`${file.name}: bukan gambar.`, "err");
      continue;
    }
    if (file.size > MAX) {
      say(`${file.name}: lebih dari 5 MB.`, "err");
      continue;
    }
    queue.value.push({
      key: ++qk,
      file,
      preview: URL.createObjectURL(file),
      nama:
        file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .trim() || "Foto",
      state: "wait",
      err: "",
    });
  }
}
const removeQ = (i) => {
  URL.revokeObjectURL(queue.value[i].preview);
  queue.value.splice(i, 1);
};

async function saveFoto() {
  busy.value = true;
  try {
    if (editFoto.value) {
      const res = await assetStore.updateFotoAsset(editFoto.value.id, {
        ...fotoForm.value,
        nama: fotoForm.value.nama.trim(),
      });
      if (res?.ok === false) {
        say("Gagal: " + res.message, "err");
        return;
      }
      say("Foto diperbarui.");
      fotoModal.value = false;
      editFoto.value = null;
      return;
    }
    let ok = 0;
    await pool(pending.value, 3, async (q) => {
      q.state = "up";
      q.err = "";
      try {
        const { publicUrl, path } = await assetStore.uploadFotoToStorage(
          q.file,
        );
        // ID asset dibuat acak 3 digit di store → bila bentrok, coba lagi
        let lastErr;
        for (let t = 0; t < 3; t++) {
          try {
            await assetStore.addFotoAsset({
              nama: q.nama,
              kategori: fotoForm.value.kategori,
              deskripsi: fotoForm.value.deskripsi,
              url: publicUrl,
              _path: path,
              ukuran: fmtBytes(q.file.size),
              tipe: q.file.type,
            });
            lastErr = null;
            break;
          } catch (e) {
            lastErr = e;
          }
        }
        if (lastErr) throw lastErr;
        q.state = "done";
        ok++;
      } catch (e) {
        q.state = "err";
        q.err = e?.message || "gagal";
      }
    });
    if (ok) say(`${ok} foto berhasil diupload.`);
    if (!queue.value.some((q) => q.state === "err"))
      setTimeout(() => {
        if (!busy.value) closeFoto();
      }, 600);
    else say("Sebagian foto gagal. Coba lagi.", "err");
  } finally {
    busy.value = false;
  }
}

// Lightbox
const lb = ref(-1);
const lbDim = ref("");
const lbZoom = ref(false);
const stepLb = (d) => {
  const n = filteredFoto.value.length;
  lb.value = (lb.value + d + n) % n;
};
const openLightbox = (i) => {
  lb.value = i;
};
const onLbLoad = (e) => {
  lbDim.value = `${e.target.naturalWidth}×${e.target.naturalHeight}`;
};
watch(lb, (i) => {
  lbDim.value = "";
  lbZoom.value = false;
  if (i < 0) return;
  const l = filteredFoto.value;
  const n = l.length;
  for (const d of [1, -1]) {
    const f = l[(i + d + n) % n];
    if (f && f !== l[i]) new Image().src = f.url;
  } // muat foto sebelah lebih dulu
});
function editFromLb() {
  const f = filteredFoto.value[lb.value];
  lb.value = -1;
  if (f) openUploadFoto(f);
}

// ═══ KEYBOARD ═══
const isTyping = (e) =>
  ["INPUT", "TEXTAREA", "SELECT"].includes(e.target?.tagName) ||
  e.target?.isContentEditable;
function onKey(e) {
  if (lb.value >= 0) {
    if (e.key === "Escape") lb.value = -1;
    else if (e.key === "ArrowLeft") stepLb(-1);
    else if (e.key === "ArrowRight") stepLb(1);
    return;
  }
  if (e.key === "Escape") {
    if (del.value) del.value = null;
    else if (fotoModal.value) closeFoto();
    else if (musikModal.value) closeMusik();
    return;
  }
  if (
    isTyping(e) ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    fotoModal.value ||
    musikModal.value ||
    del.value
  )
    return;
  if (e.key === "/") {
    e.preventDefault();
    searchEl.value?.focus();
    return;
  }
  if (!curTrack.value) return;
  const onBtn = ["BUTTON", "A"].includes(e.target?.tagName);
  if (e.code === "Space" && !onBtn) {
    e.preventDefault();
    toggleCurrent();
  } else if (e.key === "ArrowRight")
    seek(Math.min(duration.value, curTime.value + 5));
  else if (e.key === "ArrowLeft") seek(Math.max(0, curTime.value - 5));
  else if (e.key === "n" || e.key === "N") step(1, false);
  else if (e.key === "p" || e.key === "P") prevTrack();
  else if (e.key === "m" || e.key === "M") toggleMute();
}

// ═══ MUSIK ═══
const qMusik = ref("");
const sortMusik = ref("new");
const selMusik = ref([]);
const qMusikD = debounced(qMusik);
const selMusikSet = computed(() => new Set(selMusik.value));
const filteredMusik = computed(() => {
  const q = qMusikD.value.trim().toLowerCase();
  const l = assetStore.musikAsset.filter(
    (m) =>
      !q ||
      String(m.nama).toLowerCase().includes(q) ||
      String(m.artis).toLowerCase().includes(q),
  );
  if (sortMusik.value === "old") return [...l].reverse();
  if (sortMusik.value === "az")
    return [...l].sort((a, b) =>
      String(a.nama).localeCompare(String(b.nama), "id"),
    );
  if (sortMusik.value === "artis")
    return [...l].sort((a, b) =>
      String(a.artis).localeCompare(String(b.artis), "id"),
    );
  return l;
});
const selMusikItems = computed(() =>
  assetStore.musikAsset.filter((m) => selMusik.value.includes(m.id)),
);
const toggleSelM = (id) => {
  selMusik.value = selMusik.value.includes(id)
    ? selMusik.value.filter((x) => x !== id)
    : [...selMusik.value, id];
};
watch(qMusikD, () => {
  selMusik.value = [];
});

// Durasi lagu lama yang belum tercatat ("-") dibaca otomatis dari file-nya
const durMap = reactive({});
let probing = false;
let dead = false;
const durText = (m) =>
  m.durasi && m.durasi !== "-" ? m.durasi : durMap[m.id] || "–";
const probeOne = (url) =>
  new Promise((res) => {
    const a = new Audio();
    a.preload = "metadata";
    const done = (v) => {
      clearTimeout(t);
      a.onloadedmetadata = a.onerror = null;
      a.removeAttribute("src");
      a.load();
      res(v);
    };
    const t = setTimeout(() => done("–"), 8000);
    a.onloadedmetadata = () =>
      done(isFinite(a.duration) ? clock(a.duration) : "–");
    a.onerror = () => done("–");
    a.src = url;
  });
async function probeDurations() {
  if (probing) return;
  probing = true;
  try {
    // Ulangi bila ada lagu baru masuk saat pengecekan berjalan; 3 file dibaca bersamaan
    for (;;) {
      const todo = assetStore.musikAsset.filter(
        (m) => !(m.durasi && m.durasi !== "-") && !durMap[m.id] && m.url,
      );
      if (!todo.length || dead) break;
      await pool(todo, 3, async (m) => {
        if (!dead) durMap[m.id] = await probeOne(m.url);
      });
    }
  } finally {
    probing = false;
  }
}
watch(() => assetStore.musikAsset.length, probeDurations);

// Upload / edit musik (banyak file sekaligus)
const musikModal = ref(false);
const editMusik = ref(null);
const musikForm = ref({ nama: "", artis: "", deskripsi: "" });
const mqueue = ref([]);
let mk = 0;
const mPending = computed(() =>
  mqueue.value.filter((q) => q.state === "wait" || q.state === "err"),
);
const mAllDone = computed(
  () =>
    mqueue.value.length > 0 && mqueue.value.every((q) => q.state === "done"),
);

function openUploadMusik(m = null) {
  editMusik.value = m;
  mqueue.value = [];
  musikForm.value = m
    ? {
        nama: m.nama,
        artis: m.artis === "-" ? "" : m.artis,
        deskripsi: m.deskripsi || "",
      }
    : { nama: "", artis: "", deskripsi: "" };
  musikModal.value = true;
}
function closeMusik() {
  if (busy.value) return;
  stopPreview();
  mqueue.value.forEach((q) => URL.revokeObjectURL(q.url));
  mqueue.value = [];
  musikModal.value = false;
  editMusik.value = null;
}
// Nama file "Artis - Judul.mp3" otomatis dipecah jadi artis & judul
function parseName(fileName) {
  const base = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/_+/g, " ")
    .trim();
  const p = base.split(/\s+-\s+/);
  if (p.length >= 2)
    return { artis: p[0].trim(), nama: p.slice(1).join(" - ").trim() };
  return { artis: "", nama: base.replace(/-+/g, " ").trim() || "Lagu Baru" };
}
function addMusik(list) {
  const MAX = 20 * 1024 * 1024;
  for (const file of Array.from(list || [])) {
    if (!file.type.startsWith("audio/")) {
      say(`${file.name}: bukan file audio.`, "err");
      continue;
    }
    if (file.size > MAX) {
      say(`${file.name}: lebih dari 20 MB.`, "err");
      continue;
    }
    const url = URL.createObjectURL(file);
    const q = reactive({
      key: ++mk,
      file,
      url,
      ...parseName(file.name),
      dur: "",
      state: "wait",
      err: "",
    });
    mqueue.value.push(q);
    const a = new Audio();
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      if (isFinite(a.duration)) q.dur = clock(a.duration);
    }; // durasi otomatis
    a.src = url;
  }
}
const removeM = (i) => {
  if (pvKey.value === mqueue.value[i].key) stopPreview();
  URL.revokeObjectURL(mqueue.value[i].url);
  mqueue.value.splice(i, 1);
};

// Pratinjau lagu di antrean upload (terpisah dari pemutar utama)
const pvKey = ref(null);
const pvPlaying = ref(false);
let pv = null;
function stopPreview() {
  if (pv) {
    pv.onPlay = pv.onpause = pv.onended = pv.onerror = null;
    pv.pause();
    pv.removeAttribute("src");
    pv.load();
    pv = null;
  }
  pvKey.value = null;
  pvPlaying.value = false;
}
function previewM(q) {
  if (pv && pvKey.value === q.key) {
    if (pv.paused) pv.Play().catch(() => {});
    else pv.pause();
    return;
  }
  stopPreview();
  if (audio && !audio.paused) audio.pause();
  pv = new Audio(q.url);
  pvKey.value = q.key;
  pv.onPlay = () => {
    pvPlaying.value = true;
  };
  pv.onpause = () => {
    pvPlaying.value = false;
  };
  pv.onended = () => {
    pvPlaying.value = false;
  };
  pv.onerror = () => {
    say("Pratinjau gagal diputar.", "err");
    stopPreview();
  };
  pv.Play().catch(() => {});
}

async function saveMusik() {
  stopPreview();
  busy.value = true;
  try {
    if (editMusik.value) {
      const res = await assetStore.updateMusikAsset(editMusik.value.id, {
        ...musikForm.value,
        nama: musikForm.value.nama.trim(),
      });
      if (res?.ok === false) {
        say("Gagal: " + res.message, "err");
        return;
      }
      say("Musik diperbarui.");
      musikModal.value = false;
      editMusik.value = null;
      return;
    }
    let ok = 0;
    await pool(mPending.value, 3, async (q) => {
      q.state = "up";
      q.err = "";
      try {
        const { publicUrl, path } = await assetStore.uploadMusikToStorage(
          q.file,
        );
        let lastErr;
        for (let t = 0; t < 3; t++) {
          try {
            await assetStore.addMusikAsset({
              nama: q.nama,
              artis: q.artis,
              deskripsi: musikForm.value.deskripsi,
              url: publicUrl,
              _path: path,
              ukuran: fmtBytes(q.file.size),
              durasi: q.dur || "-",
              tipe: q.file.type,
            });
            lastErr = null;
            break;
          } catch (e) {
            lastErr = e;
          }
        }
        if (lastErr) throw lastErr;
        q.state = "done";
        ok++;
      } catch (e) {
        q.state = "err";
        q.err = e?.message || "gagal";
      }
    });
    if (ok) say(`${ok} lagu berhasil diupload.`);
    if (!mqueue.value.some((q) => q.state === "err"))
      setTimeout(() => {
        if (!busy.value) closeMusik();
      }, 600);
    else say("Sebagian lagu gagal. Coba lagi.", "err");
  } finally {
    busy.value = false;
  }
}

// ═══ PEMUTAR ═══
// Satu elemen <audio> dipakai terus. Event dipasang sekali, sehingga mengganti
// lagu tidak memicu event error/pause dari lagu sebelumnya.
const PlayId = ref(null);
const Playing = ref(false);
const buffering = ref(false);
const failed = ref(false);
const curTime = ref(0);
const duration = ref(0);
const volume = ref(0.8);
const muted = ref(false);
const rate = ref(1);
const repeat = ref("off");
const shuffle = ref(false);
const curTrack = computed(
  () => assetStore.musikAsset.find((m) => m.id === PlayId.value) || null,
);
const pct = computed(() =>
  duration.value ? Math.min(100, (curTime.value / duration.value) * 100) : 0,
);
let audio = null;

function initAudio() {
  audio = new Audio();
  audio.preload = "metadata";
  try {
    const v = parseFloat(localStorage.getItem("asset-vol"));
    if (isFinite(v)) volume.value = Math.min(1, Math.max(0, v));
  } catch {
    /* abaikan */
  }
  audio.volume = volume.value;
  audio.addEventListener("Play", () => {
    Playing.value = true;
  });
  audio.addEventListener("pause", () => {
    Playing.value = false;
  });
  audio.addEventListener("waiting", () => {
    buffering.value = true;
  });
  audio.addEventListener("Playing", () => {
    buffering.value = false;
    failed.value = false;
  });
  audio.addEventListener("canPlay", () => {
    buffering.value = false;
  });
  audio.addEventListener("timeupdate", () => {
    const t = audio.currentTime;
    if (Math.abs(t - curTime.value) >= 0.25) curTime.value = t;
  }); // jangan render ulang tiap tick
  audio.addEventListener("durationchange", () => {
    if (isFinite(audio.duration)) {
      duration.value = audio.duration;
      if (PlayId.value && !durMap[PlayId.value])
        durMap[PlayId.value] = clock(audio.duration);
    }
  });
  audio.addEventListener("ended", onEnded);
  audio.addEventListener("error", () => {
    if (audio.getAttribute("src")) failTrack();
  });
}
function failTrack() {
  Playing.value = false;
  buffering.value = false;
  failed.value = true;
  say("Lagu gagal diputar. Periksa file atau URL-nya.", "err");
}
function PlayTrack(m) {
  if (!audio) return;
  if (PlayId.value === m.id) {
    toggleCurrent();
    return;
  }
  stopPreview();
  PlayId.value = m.id;
  curTime.value = 0;
  duration.value = 0;
  buffering.value = true;
  failed.value = false;
  audio.src = m.url;
  audio.PlaybackRate = rate.value;
  audio.muted = muted.value;
  audio.Play().catch((e) => {
    if (e?.name !== "AbortError") failTrack();
  });
  syncMedia(m);
}
function toggleCurrent() {
  if (!audio || !PlayId.value) return;
  if (failed.value) {
    const m = curTrack.value;
    PlayId.value = null;
    if (m) PlayTrack(m);
    return;
  }
  if (audio.paused)
    audio.Play().catch((e) => {
      if (e?.name !== "AbortError") failTrack();
    });
  else audio.pause();
}
function PlayAll() {
  const l = filteredMusik.value;
  if (!l.length) return;
  PlayTrack(shuffle.value ? l[Math.floor(Math.random() * l.length)] : l[0]);
}
function step(dir, auto) {
  const list = filteredMusik.value;
  if (!list.length) return;
  const i = list.findIndex((x) => x.id === PlayId.value);
  let n;
  if (shuffle.value && list.length > 1) {
    do {
      n = Math.floor(Math.random() * list.length);
    } while (n === i);
  } else {
    n = i + dir;
    if (n >= list.length) {
      if (auto && repeat.value !== "all") {
        audio.currentTime = 0;
        curTime.value = 0;
        return;
      }
      n = 0;
    }
    if (n < 0) n = list.length - 1;
  }
  if (list[n].id === PlayId.value) {
    audio.currentTime = 0;
    audio.Play().catch(() => {});
    return;
  }
  PlayTrack(list[n]);
}
function onEnded() {
  if (repeat.value === "one") {
    audio.currentTime = 0;
    audio.Play().catch(() => {});
    return;
  }
  step(1, true);
}
function prevTrack() {
  if (curTime.value > 3) seek(0);
  else step(-1, false);
}
const seek = (v) => {
  if (audio && isFinite(Number(v))) {
    audio.currentTime = Number(v);
    curTime.value = Number(v);
  }
};
function setVolume(v) {
  volume.value = Number(v);
  muted.value = false;
  if (audio) {
    audio.volume = volume.value;
    audio.muted = false;
  }
  try {
    localStorage.setItem("asset-vol", String(volume.value));
  } catch {
    /* abaikan */
  }
}
function toggleMute() {
  muted.value = !muted.value;
  if (audio) audio.muted = muted.value;
}
function cycleRate() {
  const r = [0.75, 1, 1.25, 1.5, 2];
  rate.value = r[(r.indexOf(rate.value) + 1) % r.length];
  if (audio) audio.PlaybackRate = rate.value;
}
function cycleRepeat() {
  repeat.value =
    repeat.value === "off" ? "all" : repeat.value === "all" ? "one" : "off";
}
function stopAudio() {
  if (audio) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }
  PlayId.value = null;
  Playing.value = false;
  buffering.value = false;
  failed.value = false;
  curTime.value = 0;
  duration.value = 0;
  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.metadata = null;
    } catch {
      /* abaikan */
    }
  }
}
// Kontrol dari layar kunci / tombol media keyboard
function syncMedia(m) {
  if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined")
    return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: m.nama,
      artist: m.artis === "-" ? "" : m.artis,
      album: "Asset Musik",
    });
    navigator.mediaSession.setActionHandler("Play", () => audio?.Play());
    navigator.mediaSession.setActionHandler("pause", () => audio?.pause());
    navigator.mediaSession.setActionHandler("previoustrack", prevTrack);
    navigator.mediaSession.setActionHandler("nexttrack", () => step(1, false));
    navigator.mediaSession.setActionHandler("seekto", (d) => seek(d.seekTime));
  } catch {
    /* abaikan */
  }
}

// ═══ Hapus (satu / banyak) ═══
const del = ref(null);
const askDelete = (kind, items) => {
  if (items.length) del.value = { kind, items };
};
async function doDelete() {
  const { kind, items } = del.value;
  busy.value = true;
  let ok = 0;
  let fail = 0;
  let lastErr = null;
  try {
    await pool(items, 3, async (it) => {
      try {
        if (kind === "musik" && PlayId.value === it.id) stopAudio();
        await (kind === "foto"
          ? assetStore.deleteFotoAsset(it.id)
          : assetStore.deleteMusikAsset(it.id));
        ok++;
      } catch (e) {
        fail++;
        lastErr = e;
      }
    });
    if (fail)
      say(
        `Gagal menghapus ${fail} item${ok ? ` (${ok} berhasil)` : ""}: ` +
          (lastErr?.message || lastErr),
        "err",
      );
    else say(`${ok > 1 ? ok + " item" : "Item"} dihapus.`);
  } finally {
    if (kind === "foto") {
      selFoto.value = [];
      lb.value = -1;
    } else selMusik.value = [];
    del.value = null;
    busy.value = false;
  }
}
</script>

<style scoped>
.as-wrap {
  --as-pri: var(--pm-primary, #0d9488);
  --as-pri-d: var(--pm-primary-dark, #0f766e);
  --as-soft: var(--pm-primary-soft, #f0fdfa);
  --as-ink: #0f172a;
  --as-mut: #64748b;
  --as-line: #e5e7eb;
  --as-bg: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: relative;
}
.as-wrap .adm-page-desc {
  margin: 0;
  color: var(--as-mut);
}
.as-wrap :deep(.adm-card) {
  border: 1px solid var(--as-line);
  border-radius: 16px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.as-grow {
  flex: 1;
}
.as-toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 9999;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100vw - 32px);
  padding: 11px 18px;
  border-radius: 12px;
  background: #0f172a;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}
.as-toast.err {
  background: #b91c1c;
}

/* Ringkasan */
.as-stats {
  display: grid;
  grid-template-columns: 1fr 1fr 1.6fr;
  gap: 12px;
}
.as-stat {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: #fff;
  border: 1px solid var(--as-line);
  border-radius: 16px;
  min-width: 0;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.as-stat-ico {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.as-stat-ico.a {
  background: #ccfbf1;
  color: #0f766e;
}
.as-stat-ico.b {
  background: #ede9fe;
  color: #6d28d9;
}
.as-stat-ico.c {
  background: #fef3c7;
  color: #b45309;
}
.as-stat-v {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  color: var(--as-ink);
  line-height: 1.1;
  letter-spacing: -0.01em;
}
.as-stat-l {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--as-mut);
  font-weight: 600;
}
.as-stat-grow {
  flex: 1;
  min-width: 0;
}
.as-bar {
  display: flex;
  height: 6px;
  border-radius: 99px;
  overflow: hidden;
  background: #eef2f6;
  margin-top: 10px;
}
.as-bar-a {
  background: #14b8a6;
}
.as-bar-b {
  background: #8b5cf6;
}
.as-bar-l {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  margin: 6px 0 0;
  font-size: 11.5px;
  color: var(--as-mut);
  font-weight: 600;
}
.as-bar-l i {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: -6px;
}
.as-bar-l i.a {
  background: #14b8a6;
}
.as-bar-l i.b {
  background: #8b5cf6;
}

/* Tab */
.as-seg {
  display: inline-flex;
  align-self: flex-start;
  padding: 3px;
  gap: 2px;
  background: #eef2f6;
  border-radius: 12px;
}
.as-seg button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 38px;
  padding: 0 16px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--as-mut);
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}
.as-seg button.on {
  background: #fff;
  color: var(--as-ink);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}
.as-seg i,
.as-chips i {
  font-style: normal;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 20px;
  background: rgba(15, 23, 42, 0.07);
}

/* Toolbar */
.as-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--as-line);
}
.as-search {
  flex: 1 1 200px;
  max-width: 320px;
}
.as-sort {
  width: auto;
  min-width: 130px;
}
.as-view {
  display: inline-flex;
  padding: 3px;
  background: #eef2f6;
  border-radius: 10px;
}
.as-view button {
  width: 34px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--as-mut);
  cursor: pointer;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.as-view button.on {
  background: #fff;
  color: var(--as-ink);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}
.as-up {
  margin-left: auto;
}
.as-Playall + .as-up {
  margin-left: 0;
}
.as-chips {
  display: flex;
  gap: 6px;
  padding: 12px 20px 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.as-chips::-webkit-scrollbar {
  display: none;
}
.as-chips button {
  flex-shrink: 0;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--as-line);
  background: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: var(--as-mut);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition:
    border-color 0.15s,
    color 0.15s;
}
.as-chips button:hover {
  border-color: var(--as-pri);
  color: var(--as-ink);
}
.as-chips button.on {
  background: var(--as-ink);
  border-color: var(--as-ink);
  color: #fff;
}
.as-chips button.on i {
  background: rgba(255, 255, 255, 0.22);
}
.as-bulk {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 12px 20px 0;
  padding: 9px 14px;
  background: var(--as-soft);
  border: 1px solid #99f6e4;
  border-radius: 12px;
  font-size: 13px;
  color: var(--as-ink);
}
.as-bulk-sel {
  width: auto;
  min-width: 150px;
  padding: 6px 10px;
  font-size: 12px;
}
.as-link {
  border: 0;
  background: none;
  color: var(--as-pri-d);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}
.as-x {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--as-mut);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.as-x:hover {
  background: rgba(15, 23, 42, 0.08);
}

/* Galeri foto */
.as-body {
  position: relative;
  padding: 16px 20px 20px;
  min-height: 180px;
}
.as-dropveil {
  position: absolute;
  inset: 8px;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 2px dashed var(--as-pri);
  border-radius: 16px;
  background: rgba(240, 253, 250, 0.94);
  color: var(--as-pri-d);
  font-weight: 800;
  font-size: 15px;
  pointer-events: none;
}
.as-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
  gap: 14px;
}
.as-skel {
  height: 200px;
  border-radius: 14px;
  background: linear-gradient(90deg, #f1f5f9, #e8edf3, #f1f5f9);
  background-size: 200% 100%;
  animation: sh 1.2s infinite;
}
.as-skel-row {
  height: 60px;
  margin-bottom: 8px;
}
@keyframes sh {
  to {
    background-position: -200% 0;
  }
}
.as-card {
  position: relative;
  margin: 0;
  border: 1px solid var(--as-line);
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
  content-visibility: auto;
  contain-intrinsic-size: auto 214px;
}
@media (hover: hover) {
  .as-card:hover {
    box-shadow: 0 8px 22px rgba(15, 23, 42, 0.09);
  }
}
.as-card.sel {
  border-color: var(--as-pri);
  box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.25);
}
.as-thumb {
  display: block;
  width: 100%;
  height: 132px;
  padding: 0;
  border: 0;
  background: #eef2f6;
  cursor: zoom-in;
  overflow: hidden;
}
.as-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.25s;
}
@media (hover: hover) {
  .as-card:hover .as-thumb img {
    transform: scale(1.04);
  }
}
.as-card figcaption {
  padding: 10px 12px;
}
.as-name {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--as-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 8px;
}
.as-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  margin: 4px 0 0;
  font-size: 11.5px;
  color: #94a3b8;
}
.as-tag {
  background: var(--as-soft);
  color: var(--as-pri-d);
  font-weight: 700;
  padding: 1px 8px;
  border-radius: 6px;
  font-size: 11px;
}
.as-sub {
  margin: 0;
  font-size: 12px;
  color: #94a3b8;
}
.as-acts {
  display: flex;
  gap: 4px;
  margin-top: 8px;
}
.as-acts button {
  flex: 1;
  height: 32px;
  border: 1px solid var(--as-line);
  border-radius: 8px;
  background: #fff;
  color: #475569;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  transition:
    border-color 0.15s,
    color 0.15s,
    background 0.15s;
}
.as-acts button:hover {
  border-color: var(--as-pri);
  color: var(--as-pri-d);
  background: var(--as-soft);
}
.as-acts button.d:hover {
  border-color: #fca5a5;
  color: #b91c1c;
  background: #fff5f5;
}
.as-acts-l {
  margin-top: 0;
  flex-shrink: 0;
}
.as-acts-l button {
  flex: none;
  width: 34px;
}
.as-check {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 2;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  border: 2px solid #fff;
  background: rgba(15, 23, 42, 0.35);
  color: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 14px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
}
.as-check input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
  margin: 0;
}
.as-check.on {
  background: var(--as-pri);
  color: #fff;
}
.as-check-s {
  position: relative;
  top: auto;
  left: auto;
  border-color: #cbd5e1;
  background: #fff;
  flex-shrink: 0;
  box-shadow: none;
}
.as-check-s.on {
  border-color: var(--as-pri);
  background: var(--as-pri);
}
.as-check:focus-within {
  outline: 2px solid var(--as-ink);
  outline-offset: 2px;
}

.as-list,
.as-songs {
  display: flex;
  flex-direction: column;
}
.as-lrow,
.as-song {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 6px;
  border-bottom: 1px solid #f1f5f9;
  border-radius: 10px;
}
.as-lrow,
.as-song {
  content-visibility: auto;
  contain-intrinsic-size: auto 76px;
}
.as-lrow:last-child,
.as-song:last-child {
  border-bottom: 0;
}
.as-lrow.sel,
.as-song.sel {
  background: var(--as-soft);
}
.as-lthumb {
  width: 56px;
  height: 56px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  overflow: hidden;
  background: #eef2f6;
  flex-shrink: 0;
  cursor: zoom-in;
}
.as-lthumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.as-linfo,
.as-song-info {
  flex: 1;
  min-width: 0;
}

/* Daftar musik */
.as-songs {
  padding: 8px 14px 12px;
}
.as-song {
  padding: 10px 8px;
  transition: background 0.15s;
}
.as-song:hover {
  background: var(--as-bg);
}
.as-song.Playing {
  background: var(--as-soft);
}
.as-Play {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 0;
  background: #ccfbf1;
  color: var(--as-pri-d);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  transition:
    transform 0.15s,
    background 0.15s;
}
.as-Play:hover {
  transform: scale(1.08);
}
.as-song.Playing .as-Play {
  background: var(--as-pri);
  color: #fff;
}
.as-dur {
  font-size: 12px;
  color: var(--as-mut);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  min-width: 40px;
  text-align: right;
}
.as-mini {
  height: 3px;
  margin-top: 7px;
  border-radius: 3px;
  background: rgba(15, 23, 42, 0.08);
  overflow: hidden;
}
.as-mini span {
  display: block;
  height: 100%;
  background: var(--as-pri);
  border-radius: 3px;
}
.as-eq {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
  flex-shrink: 0;
}
.as-eq i {
  width: 3px;
  background: var(--as-pri);
  border-radius: 2px;
  animation: eq 0.9s ease-in-out infinite;
}
.as-eq i:nth-child(1) {
  height: 60%;
  animation-delay: -0.2s;
}
.as-eq i:nth-child(2) {
  height: 100%;
  animation-delay: -0.5s;
}
.as-eq i:nth-child(3) {
  height: 40%;
  animation-delay: -0.8s;
}
@keyframes eq {
  0%,
  100% {
    transform: scaleY(0.35);
  }
  50% {
    transform: scaleY(1);
  }
}
.as-eq i {
  transform-origin: bottom;
}
.as-rot {
  animation: sp 0.8s linear infinite;
}

/* Pemutar menempel */
.as-Player {
  position: sticky;
  bottom: 12px;
  z-index: 30;
  contain: layout paint;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1fr);
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: #fff;
  border: 1px solid var(--as-line);
  border-radius: 18px;
  box-shadow: 0 10px 32px rgba(15, 23, 42, 0.16);
}
.as-pl-track {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.as-pl-art {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #14b8a6, #6366f1);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
.as-pl-art.spin :deep(svg) {
  animation: sp 3s linear infinite;
}
.as-pl-txt {
  min-width: 0;
}
.as-pl-t {
  margin: 0;
  font-size: 13.5px;
  font-weight: 800;
  color: var(--as-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.as-pl-a {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--as-mut);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.as-pl-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.as-pl-ctl {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.as-pl-b {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #475569;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  transition:
    background 0.15s,
    color 0.15s;
}
.as-pl-b:hover {
  background: #eef2f6;
  color: var(--as-ink);
}
.as-pl-b.on {
  color: var(--as-pri-d);
  background: var(--as-soft);
}
.as-pl-rate {
  width: auto;
  min-width: 44px;
  padding: 0 8px;
  border-radius: 17px;
  font: inherit;
  font-size: 12px;
  font-weight: 800;
}
.as-pl-Play {
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 50%;
  background: var(--as-pri);
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 4px 12px rgba(13, 148, 136, 0.35);
  transition: transform 0.15s;
}
.as-pl-Play:hover {
  transform: scale(1.06);
}
.as-pl-seek {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: var(--as-mut);
  font-variant-numeric: tabular-nums;
}
.as-pl-seek span {
  min-width: 34px;
}
.as-pl-seek span:last-child {
  text-align: right;
}
.as-pl-side {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}
.as-pl-close-m {
  display: none;
}
.as-pl-vol {
  width: 90px;
}
.as-pl input[type="range"],
.as-Player input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  flex: 1;
  min-width: 0;
  height: 5px;
  border-radius: 99px;
  outline: none;
  cursor: pointer;
  background: linear-gradient(
    to right,
    var(--as-pri) var(--p, 0%),
    #e2e8f0 var(--p, 0%)
  );
}
.as-Player input[type="range"]:disabled {
  opacity: 0.5;
  cursor: default;
}
.as-Player input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #fff;
  border: 3px solid var(--as-pri);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
}
.as-Player input[type="range"]::-moz-range-thumb {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
  border: 3px solid var(--as-pri);
}
.as-Player input[type="range"]:focus-visible {
  outline: 2px solid var(--as-ink);
  outline-offset: 4px;
}

.as-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 48px 12px;
  text-align: center;
}
.as-empty-ico {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: var(--as-soft);
  color: var(--as-pri-d);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 27px;
}
.as-empty-t {
  margin: 6px 0 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--as-ink);
}
.as-empty .adm-btn {
  margin-top: 8px;
}

/* Modal mengambang (di-teleport ke body): selalu di tengah layar dengan jarak di semua sisi, juga di HP */
.as-ov {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 20, 35, 0.5);
  backdrop-filter: blur(3px);
  padding: max(16px, env(safe-area-inset-top, 0px))
    max(16px, env(safe-area-inset-right, 0px))
    max(16px, env(safe-area-inset-bottom, 0px))
    max(16px, env(safe-area-inset-left, 0px));
}
.as-ov .as-dlg {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 100%;
  margin: 0;
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  animation: none;
  box-shadow:
    0 0 0 1px rgba(15, 23, 42, 0.06),
    0 18px 48px rgba(15, 23, 42, 0.28),
    0 4px 12px rgba(15, 23, 42, 0.12);
}
.as-ov .as-dlg .adm-modal-head {
  flex-shrink: 0;
}
.as-ov .as-dlg .adm-modal-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.as-ov .as-dlg .adm-modal-footer {
  flex-shrink: 0;
  background: #fff;
}
.modal-enter-active .as-dlg,
.modal-leave-active .as-dlg {
  transition:
    transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.15),
    opacity 0.18s;
}
.modal-enter-from .as-dlg,
.modal-leave-to .as-dlg {
  transform: translateY(14px) scale(0.96);
  opacity: 0;
}
@media (max-width: 640px) {
  .as-ov {
    backdrop-filter: none;
  }
  .as-ov .as-dlg {
    border-radius: 18px;
  }
  .as-ov .as-dlg .adm-modal-footer {
    padding: 12px 16px;
  }
  .as-ov .as-dlg .adm-modal-footer .adm-btn {
    flex: 1;
    justify-content: center;
  }
}
.as-modal {
  max-width: 540px;
}
.as-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.as-req {
  color: #ef4444;
}
.as-span {
  grid-column: 1 / -1;
}
.as-dz {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 26px 16px;
  text-align: center;
  border: 2px dashed #d5dde6;
  border-radius: 14px;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background 0.15s;
}
.as-dz:hover,
.as-dz.hover {
  border-color: var(--as-pri);
  background: var(--as-soft);
}
.as-dz:focus-visible {
  outline: 2px solid var(--as-ink);
  outline-offset: 2px;
}
.as-dz-ico {
  font-size: 34px;
  color: var(--as-pri);
}
.as-dz-t {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--as-ink);
  overflow-wrap: anywhere;
}
.as-queue {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 260px;
  overflow-y: auto;
}
.as-queue li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: 1px solid var(--as-line);
  border-radius: 12px;
}
.as-queue li.err {
  border-color: #fca5a5;
  background: #fff8f8;
}
.as-queue li.done {
  border-color: #99f6e4;
  background: #f6fffd;
}
.as-queue img {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}
.as-q-ico {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  background: #ede9fe;
  color: #6d28d9;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.as-q-Play {
  border: 0;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}
.as-q-Play:hover {
  background: #6d28d9;
  color: #fff;
}
.as-q-info {
  flex: 1;
  min-width: 0;
}
.as-q-name {
  width: 100%;
  border: 0;
  border-bottom: 1px dashed #cbd5e1;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--as-ink);
  padding: 2px 0;
  outline: none;
}
.as-q-art {
  font-weight: 600;
  font-size: 12px;
  color: var(--as-mut);
  margin-bottom: 2px;
}
.as-q-name:focus {
  border-bottom-color: var(--as-pri);
}
.as-q-ok {
  color: var(--as-pri);
  font-size: 20px;
  display: inline-flex;
}
.as-spin {
  width: 20px;
  height: 20px;
  border: 3px solid #ccfbf1;
  border-top-color: var(--as-pri);
  border-radius: 50%;
  animation: sp 0.7s linear infinite;
  flex-shrink: 0;
}
@keyframes sp {
  to {
    transform: rotate(360deg);
  }
}
.as-edit-prev {
  display: flex;
  justify-content: center;
  background: #eef2f6;
  border-radius: 12px;
  overflow: hidden;
}
.as-edit-prev img {
  max-width: 100%;
  max-height: 200px;
  object-fit: contain;
}

/* Lightbox */
.as-lb {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(8, 15, 28, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 56px 16px 90px;
  overflow: auto;
}
.as-lb-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
  cursor: zoom-in;
  transition: transform 0.2s;
}
.as-lb-img.zoom {
  transform: scale(2);
  cursor: zoom-out;
}
.as-lb-x,
.as-lb-nav {
  position: absolute;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 0;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  font-size: 22px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.as-lb-x:hover,
.as-lb-nav:hover {
  background: rgba(255, 255, 255, 0.26);
}
.as-lb-x {
  top: 12px;
  right: 12px;
}
.as-lb-nav {
  top: 50%;
  transform: translateY(-50%);
}
.as-lb-nav.l {
  left: 10px;
}
.as-lb-nav.r {
  right: 10px;
}
.as-lb-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(transparent, rgba(8, 15, 28, 0.9));
  color: #fff;
  flex-wrap: wrap;
}
.as-lb-t {
  flex: 1 1 200px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  font-size: 12px;
  color: #b8c4d2;
}
.as-lb-t b {
  color: #fff;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Konfirmasi */
.as-confirm {
  max-width: 400px;
}
.as-confirm-b {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}
.as-confirm-ico {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #fee2e2;
  color: #b91c1c;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}
.as-confirm-t {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #475569;
}

.fade-enter-active,
.fade-leave-active,
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to,
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.rise-enter-active,
.rise-leave-active {
  transition:
    opacity 0.22s,
    transform 0.22s;
}
.rise-enter-from,
.rise-leave-to {
  opacity: 0;
  transform: translateY(16px);
}

@media (prefers-reduced-motion: reduce) {
  .as-eq i,
  .as-rot,
  .as-pl-art.spin :deep(svg),
  .as-skel {
    animation: none;
  }
  .modal-enter-active .as-dlg,
  .modal-leave-active .as-dlg {
    transition: opacity 0.15s;
  }
  .modal-enter-from .as-dlg,
  .modal-leave-to .as-dlg {
    transform: none;
  }
}

@media (max-width: 980px) {
  .as-Player {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
  }
  .as-pl-side {
    display: none;
  }
  .as-pl-close-m {
    display: inline-flex;
  }
}
@media (max-width: 768px) {
  .as-stats {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .as-stat-wide {
    grid-column: 1 / -1;
  }
  .as-stat {
    padding: 12px;
    gap: 10px;
  }
  .as-tools {
    padding: 12px 14px;
  }
  .as-search {
    max-width: none;
    flex-basis: 100%;
  }
  .as-sort {
    flex: 1;
  }
  .as-up {
    margin-left: 0;
    flex: 1;
    justify-content: center;
  }
  .as-Playall {
    flex: 1;
    justify-content: center;
  }
  .as-chips {
    padding: 10px 14px 0;
  }
  .as-bulk {
    margin: 10px 14px 0;
  }
  .as-body {
    padding: 14px;
  }
  .as-songs {
    padding: 6px 8px 10px;
  }
  .as-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .as-thumb {
    height: 110px;
  }
  .as-seg {
    align-self: stretch;
  }
  .as-seg button {
    flex: 1;
    justify-content: center;
  }
  .as-song {
    flex-wrap: wrap;
  }
  .as-song .as-acts-l {
    margin-left: auto;
  }
  .as-hide-s {
    display: none;
  }
  .as-lb-nav {
    display: none;
  }
  /* di atas navigasi bawah milik layout admin */
  .as-Player {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 10px 12px;
    bottom: calc(64px + env(safe-area-inset-bottom, 0px));
  }
  .as-pl-track {
    padding-right: 4px;
  }
  .as-pl-close-m {
    margin-left: auto;
  }
}
@media (max-width: 380px) {
  .as-up span,
  .as-Playall span {
    display: none;
  }
}
</style>
