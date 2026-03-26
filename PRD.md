Tentu. Saya buatkan versi PRD yang jauh lebih rinci, lebih sistematis, dan lebih siap dipakai sebagai acuan tim produk, tim developer, maupun stakeholder. Versi ini dikembangkan dari draft PRD yang Anda kirim.

# Product Requirements Document (PRD)

# Sistem CBT Offline “Sumatif”

## 1. Informasi Dokumen

**Nama Produk:** Sumatif CBT
**Versi Dokumen:** 1.0
**Status:** Draft Pengembangan
**Jenis Produk:** Sistem Ujian Berbasis Komputer (CBT) Offline untuk Sekolah
**Platform:** Desktop Admin + Browser Siswa via LAN/WiFi Lokal
**Basis Arsitektur:** Tauri + Nuxt 3 + Nitro + SQLite + Bun

---

## 2. Latar Belakang

Banyak sekolah membutuhkan sistem CBT yang stabil, mudah dipasang, dan tidak bergantung pada internet. Solusi CBT berbasis cloud sering menghadapi kendala kuota, gangguan jaringan, biaya server, dan proses instalasi yang rumit. Pada kondisi sekolah dengan fasilitas jaringan lokal sederhana, dibutuhkan aplikasi CBT yang bisa berjalan penuh secara offline, namun tetap mampu melayani banyak siswa secara bersamaan melalui browser di HP atau laptop.

Produk “Sumatif CBT” dirancang untuk menjawab kebutuhan tersebut. Sistem ini memanfaatkan satu komputer guru atau admin sebagai pusat kontrol sekaligus server lokal. Siswa cukup terhubung ke jaringan WiFi lokal untuk mengakses ujian melalui browser. Dengan pendekatan ini, sekolah tidak perlu menyiapkan server online, domain, atau koneksi internet aktif selama pelaksanaan ujian.

---

## 3. Ringkasan Eksekutif

Sumatif CBT adalah sistem ujian berbasis komputer skala sekolah yang berjalan **100% offline** dan **plug-and-play**. Aplikasi desktop guru berfungsi sebagai panel kontrol administrasi, pusat pengelolaan soal, pengaturan ujian, pemantauan peserta, serta server lokal untuk akses siswa. Siswa cukup membuka URL lokal atau memindai QR code yang disediakan oleh admin.

Sistem ini mengutamakan kemudahan penggunaan, kecepatan akses, kestabilan saat trafik lokal padat, serta keamanan dasar untuk mencegah akses ujian yang tidak sah. Produk juga difokuskan agar mudah dibangun, mudah dipelihara, dan mudah didistribusikan ke lingkungan sekolah dengan sumber daya TI terbatas.

---

## 4. Visi Produk

Menghadirkan sistem CBT sekolah yang cepat, stabil, aman, dan mudah digunakan tanpa ketergantungan pada internet maupun infrastruktur server yang kompleks.

---

## 5. Misi Produk

1. Menyediakan sistem ujian offline yang dapat dioperasikan oleh guru tanpa kemampuan teknis tinggi.
2. Menjamin siswa dapat mengerjakan ujian dari perangkat pribadi melalui browser.
3. Menyimpan data ujian secara lokal dengan aman dan konsisten.
4. Memberikan pengalaman penggunaan yang sederhana, responsif, dan minim gangguan saat ujian berlangsung.
5. Memudahkan sekolah dalam membuat, menjalankan, memantau, dan merekap hasil ujian.

---

## 6. Tujuan Produk

### 6.1 Tujuan Bisnis

1. Mengurangi kebutuhan biaya langganan server atau platform ujian online.
2. Mengurangi ketergantungan pada koneksi internet sekolah.
3. Mempercepat pelaksanaan ujian digital di sekolah dengan sumber daya terbatas.
4. Memberikan solusi yang dapat dipasang dan dipakai secara langsung.

### 6.2 Tujuan Pengguna

1. Guru dapat mengelola bank soal dan jadwal ujian dengan mudah.
2. Siswa dapat login dan mengerjakan ujian tanpa proses yang membingungkan.
3. Admin dapat memantau progres peserta secara real-time.
4. Nilai ujian dapat diolah dan diekspor dengan cepat setelah ujian selesai.

---

## 7. Permasalahan yang Ingin Diselesaikan

### 7.1 Masalah Utama

1. Sekolah kesulitan menjalankan CBT jika internet tidak stabil.
2. Instalasi server lokal konvensional terlalu teknis bagi guru.
3. Sistem online berisiko lambat saat banyak pengguna masuk bersamaan.
4. Pengelolaan soal dan data siswa sering tidak terpusat.
5. Kehilangan jawaban siswa dapat terjadi jika perangkat mati atau browser tertutup.

### 7.2 Solusi Produk

1. Server lokal dijalankan langsung dari aplikasi desktop guru.
2. Sistem bekerja penuh offline melalui jaringan LAN/WiFi lokal.
3. Jawaban siswa disimpan otomatis secara berkala.
4. Semua data tersimpan di SQLite lokal.
5. Antarmuka admin dan siswa dibuat sederhana serta cepat diakses.

---

## 8. Ruang Lingkup Produk

### 8.1 In Scope

1. Aplikasi desktop admin/guru.
2. Server lokal untuk akses siswa.
3. Bank soal pilihan ganda.
4. Manajemen siswa dan sesi ujian.
5. Login siswa dengan kredensial dan token ujian.
6. Pengerjaan soal melalui browser mobile atau desktop.
7. Auto-save jawaban.
8. Monitoring progres peserta.
9. Penilaian otomatis untuk soal objektif.
10. Ekspor hasil ke Excel.

### 8.2 Out of Scope

1. Proctoring berbasis kamera atau AI.
2. Ujian essay dengan penilaian otomatis penuh.
3. Sinkronisasi cloud antar sekolah.
4. Integrasi dengan LMS pihak ketiga pada fase awal.
5. Analitik lanjutan berbasis dashboard pusat.
6. Dukungan multi-sekolah dalam satu instalasi pada fase MVP.

---

## 9. Target Pengguna

### 9.1 Admin Sekolah

Pengguna yang bertanggung jawab atas instalasi, pengaturan awal, data siswa, jadwal ujian, dan hasil pelaksanaan.

**Kebutuhan utama:**

* Instalasi sederhana
* Kontrol server lokal
* Pengelolaan database
* Ekspor hasil

### 9.2 Guru

Pengguna yang membuat soal, mengatur ujian, dan memantau pelaksanaan.

**Kebutuhan utama:**

* Input soal cepat
* Pengelolaan kelas/peserta
* Pemantauan ujian
* Rekap nilai

### 9.3 Siswa

Pengguna akhir yang mengikuti ujian melalui browser dari HP atau laptop.

**Kebutuhan utama:**

* Login mudah
* Tampilan mobile-friendly
* Navigasi soal jelas
* Jawaban aman tersimpan

---

## 10. Persona Pengguna

### 10.1 Persona Admin

**Nama:** Pak Arif
**Peran:** Operator sekolah
**Karakteristik:** Paham komputer dasar, tidak terbiasa dengan server
**Tujuan:** Menjalankan ujian tanpa instalasi rumit
**Pain point:** Takut sistem error saat ujian dimulai

### 10.2 Persona Guru

**Nama:** Bu Rina
**Peran:** Guru mata pelajaran
**Karakteristik:** Terbiasa memakai Word dan Excel
**Tujuan:** Membuat ujian dengan cepat dan rapi
**Pain point:** Ribet jika harus pindah-pindah halaman dan input manual terlalu banyak

### 10.3 Persona Siswa

**Nama:** Dimas
**Peran:** Peserta ujian
**Karakteristik:** Mengakses dari HP Android
**Tujuan:** Mengerjakan soal lancar sampai selesai
**Pain point:** Khawatir jawaban hilang jika koneksi terputus

---

## 11. Nilai Utama Produk

1. **Offline penuh**
   Tidak membutuhkan internet untuk operasional inti.

2. **Plug-and-play**
   Aplikasi cukup dijalankan dari komputer guru.

3. **Mobile-first**
   Siswa nyaman mengerjakan dari HP.

4. **Cepat dan ringan**
   Fokus pada performa di jaringan lokal.

5. **Aman secara operasional**
   Ada token, sesi, dan auto-save jawaban.

---

## 12. Asumsi Produk

1. Sekolah memiliki minimal satu laptop atau PC untuk admin.
2. Sekolah memiliki router atau hotspot lokal yang dapat menghubungkan perangkat siswa.
3. Semua siswa berada pada jaringan yang sama selama ujian.
4. Mayoritas soal pada fase awal adalah soal objektif.
5. Admin menjalankan aplikasi sebelum sesi ujian dimulai.

---

## 13. Arsitektur Produk

## 13.1 Arsitektur Umum

Sistem terdiri dari dua komponen utama:

### A. Aplikasi Desktop Admin

Berbasis **Tauri**, berjalan di komputer guru/admin.
Fungsi:

* Antarmuka kontrol
* Manajemen data
* Menjalankan local server
* Menampilkan QR Code dan status server

### B. Antarmuka Siswa

Berbasis web **Nuxt 3**, diakses melalui browser siswa.
Fungsi:

* Login
* Pengerjaan soal
* Auto-save jawaban
* Pengiriman progres ke server lokal

## 13.2 Teknologi

* **Package Manager / Runtime:** Bun
* **Desktop Wrapper:** Tauri
* **Frontend Framework:** Nuxt 3
* **Backend Engine:** Nitro
* **UI Library:** Nuxt UI
* **CSS Framework:** Tailwind CSS
* **Database Lokal:** better-sqlite3
* **Format Ekspor:** .xlsx

## 13.3 Alur Teknis

1. Admin membuka aplikasi desktop.
2. Aplikasi menyalakan Nitro server lokal.
3. Database SQLite dibuka atau dibuat otomatis.
4. Admin melihat IP lokal dan QR Code.
5. Siswa mengakses URL lokal dari browser.
6. Semua request siswa diproses ke server lokal.
7. Jawaban disimpan ke SQLite secara periodik dan saat submit.

---

## 14. Kebutuhan Fungsional

# 14.1 Modul Admin / Guru

## 14.1.1 Dashboard Utama

**Deskripsi:** Halaman utama setelah admin masuk.

**Fungsi:**

* Menampilkan status server lokal
* Menampilkan status database
* Menampilkan jumlah ujian aktif
* Menampilkan jumlah peserta online
* Menampilkan shortcut ke modul penting

**Komponen UI:**

* `UCard`
* `UBadge`
* `UButton`
* `UAlert`

**Acceptance Criteria:**

* Admin dapat melihat apakah server aktif atau tidak
* Admin dapat melihat IP dan port aktif
* Admin dapat melihat database terhubung

---

## 14.1.2 Control Panel Server Lokal

**Deskripsi:** Panel untuk mengelola status server lokal.

**Fitur:**

1. Start server
2. Stop server
3. Restart server
4. Menampilkan IP lokal
5. Menampilkan URL akses siswa
6. Menampilkan QR code akses ujian
7. Indikator koneksi database
8. Log singkat status server

**Acceptance Criteria:**

* Saat server aktif, sistem menampilkan URL yang dapat diakses
* QR Code sesuai dengan URL aktif
* Jika server mati, siswa tidak dapat mengakses sistem
* Restart server tidak merusak data yang sudah tersimpan

---

## 14.1.3 Manajemen Bank Soal

**Deskripsi:** Modul CRUD soal.

**Fitur Inti:**

1. Tambah soal
2. Edit soal
3. Hapus soal
4. Cari soal
5. Filter berdasarkan mapel, kelas, bab, tingkat kesulitan
6. Pagination
7. Simpan gambar lokal
8. Kategori soal
9. Penandaan jawaban benar
10. Penentuan bobot nilai

**Jenis Soal Fase Awal:**

* Pilihan ganda satu jawaban benar

**Field Soal:**

* ID soal
* Mata pelajaran
* Kelas
* Topik/Bab
* Teks soal
* Lampiran gambar
* Opsi A-E
* Kunci jawaban
* Bobot nilai
* Tingkat kesulitan
* Status aktif/nonaktif

**Komponen UI:**

* `UTable`
* `UInput`
* `USelect`
* `UTextarea`
* `UForm`
* `USlideover`
* `UPagination`

**Acceptance Criteria:**

* Guru dapat menyimpan soal baru tanpa reload penuh halaman
* Soal dapat dicari berdasarkan kata kunci
* Soal bergambar dapat ditampilkan saat ujian
* Data soal tersimpan permanen di SQLite

---

## 14.1.4 Manajemen Data Siswa

**Deskripsi:** Modul pengelolaan peserta ujian.

**Fitur:**

1. Tambah siswa manual
2. Edit data siswa
3. Hapus siswa
4. Import data siswa dari file
5. Pengelompokan berdasarkan kelas
6. Reset password siswa
7. Aktivasi/nonaktifkan peserta

**Field Siswa:**

* ID siswa
* NIS/NISN
* Nama lengkap
* Kelas
* Username
* Password
* Status aktif
* Riwayat ujian

**Acceptance Criteria:**

* Guru/admin dapat mencari siswa dengan cepat
* Siswa nonaktif tidak dapat login
* Password dapat direset sebelum ujian

---

## 14.1.5 Manajemen Ujian

**Deskripsi:** Modul untuk membuat sesi ujian.

**Fitur:**

1. Buat ujian baru
2. Pilih bank soal
3. Atur durasi
4. Atur tanggal dan jam mulai
5. Atur tanggal dan jam selesai
6. Atur token ujian
7. Atur peserta atau kelas peserta
8. Atur randomisasi soal
9. Atur randomisasi pilihan jawaban
10. Atur batas percobaan login
11. Aktifkan atau nonaktifkan sesi

**Field Ujian:**

* ID ujian
* Nama ujian
* Mata pelajaran
* Kelas target
* Durasi
* Token
* Waktu mulai
* Waktu selesai
* Status ujian
* Mode randomisasi
* Total soal
* Bobot penilaian

**Acceptance Criteria:**

* Ujian tidak bisa diakses sebelum waktu aktif
* Token harus valid agar siswa bisa masuk
* Admin dapat mengaktifkan dan menonaktifkan ujian kapan saja

---

## 14.1.6 Monitoring Real-Time

**Deskripsi:** Modul untuk memantau peserta selama ujian berjalan.

**Status Peserta:**

* Belum login
* Login
* Sedang mengerjakan
* Idle/tidak aktif
* Selesai
* Terputus koneksi

**Informasi yang Ditampilkan:**

* Nama siswa
* Kelas
* Waktu login
* Nomor soal terakhir
* Jumlah soal terjawab
* Sisa waktu
* Status sesi

**Fitur Tambahan:**

* Refresh otomatis
* Cari peserta
* Filter per kelas atau ujian
* Paksa submit jika dibutuhkan
* Izinkan login ulang

**Acceptance Criteria:**

* Status siswa diperbarui tanpa reload penuh
* Admin dapat melihat progres kerja tiap siswa
* Sistem menandai siswa yang tidak aktif terlalu lama

---

## 14.1.7 Penilaian dan Laporan

**Deskripsi:** Modul hasil ujian dan ekspor data.

**Fitur:**

1. Hitung skor otomatis
2. Tampilkan nilai per siswa
3. Tampilkan statistik ujian
4. Ekspor ke Excel
5. Rekap per kelas
6. Rekap per ujian
7. Riwayat nilai

**Output Minimum:**

* Nama siswa
* NIS
* Kelas
* Nama ujian
* Skor
* Jumlah benar
* Jumlah salah
* Waktu selesai

**Acceptance Criteria:**

* Hasil nilai muncul setelah ujian selesai
* File `.xlsx` dapat diunduh dan dibuka di Excel
* Rekap sesuai dengan data yang tersimpan di database

---

# 14.2 Modul Siswa

## 14.2.1 Halaman Login

**Deskripsi:** Halaman awal untuk akses ujian.

**Field Login:**

* NIS/Username
* Password
* Token ujian

**Fitur:**

* Validasi input
* Pesan error yang jelas
* Identifikasi sesi ujian aktif
* Tampilan mobile-first

**Acceptance Criteria:**

* Siswa hanya bisa masuk jika data valid
* Token salah menghasilkan pesan error
* Login hanya tersedia untuk ujian aktif

---

## 14.2.2 Halaman Instruksi Ujian

**Deskripsi:** Halaman sebelum memulai ujian.

**Informasi yang Ditampilkan:**

* Nama ujian
* Durasi
* Jumlah soal
* Aturan ujian
* Tombol mulai ujian

**Acceptance Criteria:**

* Siswa harus membaca instruksi sebelum mulai
* Timer dimulai setelah siswa menekan tombol mulai

---

## 14.2.3 Lembar Kerja Ujian

**Deskripsi:** Halaman utama pengerjaan soal.

**Komponen Utama:**

1. Header ujian
2. Timer ujian
3. Kartu soal
4. Opsi jawaban
5. Tombol navigasi soal
6. Papan nomor soal
7. Penanda status soal
8. Tombol ragu-ragu
9. Tombol submit

**Status Soal:**

* Belum dijawab
* Sudah dijawab
* Ditandai ragu-ragu
* Sedang aktif

**Perilaku Sistem:**

* Saat siswa memilih jawaban, sistem menyimpan otomatis
* Saat berpindah soal, jawaban tetap tersimpan
* Saat koneksi lokal terputus sementara, sistem mencoba sinkron ulang
* Saat waktu habis, sistem auto-submit

**Acceptance Criteria:**

* Semua tombol mudah ditekan di layar HP
* Siswa bisa berpindah soal dengan cepat
* Jawaban tetap ada setelah refresh halaman bila sesi masih aktif

---

## 14.2.4 Auto-save dan Recovery

**Deskripsi:** Fitur keamanan data selama ujian.

**Fitur:**

1. Simpan jawaban saat opsi dipilih
2. Simpan berkala setiap interval tertentu
3. Simpan saat pindah soal
4. Simpan saat submit
5. Recovery sesi jika browser tertutup lalu dibuka kembali

**Acceptance Criteria:**

* Jawaban tidak hilang saat siswa refresh browser
* Sistem memulihkan sesi aktif bila siswa login ulang pada perangkat yang sama atau sesuai kebijakan admin
* Tidak ada duplikasi jawaban dalam database

---

## 14.2.5 Submit Ujian

**Deskripsi:** Penyelesaian ujian oleh siswa.

**Fitur:**

* Konfirmasi sebelum submit
* Ringkasan jumlah soal terjawab
* Submit otomatis saat waktu habis
* Tanda bahwa ujian telah selesai

**Acceptance Criteria:**

* Setelah submit, siswa tidak dapat mengubah jawaban
* Waktu submit tercatat di sistem
* Nilai dapat diproses sesuai aturan ujian

---

## 15. Kebutuhan Non-Fungsional

### 15.1 Performa

1. Waktu buka halaman admin maksimal 3 detik pada perangkat standar.
2. Waktu respon aksi siswa idealnya di bawah 1 detik pada jaringan lokal normal.
3. Sistem mampu melayani minimal 30 sampai 100 siswa secara bersamaan, tergantung spesifikasi perangkat host dan kualitas jaringan.

### 15.2 Keandalan

1. Sistem harus tetap berjalan stabil selama sesi ujian penuh.
2. Jika browser siswa tertutup, data terakhir tetap tersimpan.
3. Jika server restart, data yang sudah masuk tetap aman di database.

### 15.3 Keamanan

1. Akses siswa dibatasi oleh token ujian.
2. Sesi login dibatasi sesuai ujian aktif.
3. Password siswa disimpan dengan mekanisme aman, tidak dalam bentuk plaintext.
4. Hak akses admin dan siswa dipisahkan tegas.
5. Validasi input dilakukan di frontend dan backend.

### 15.4 Usability

1. UI admin harus mudah dipahami oleh guru non-teknis.
2. UI siswa harus fokus pada satu tugas, yaitu mengerjakan soal.
3. Semua aksi penting memiliki pesan konfirmasi atau feedback.

### 15.5 Portabilitas

1. Aplikasi desktop dapat dibangun untuk Windows dan macOS.
2. Siswa hanya membutuhkan browser modern.

### 15.6 Maintainability

1. Struktur kode modular.
2. API internal konsisten.
3. Database schema terdokumentasi.
4. Konfigurasi lokal mudah diubah tanpa merusak sistem.

---

## 16. User Stories

### 16.1 Admin/Guru

1. Sebagai admin, saya ingin menyalakan server lokal dari satu aplikasi agar saya tidak perlu mengonfigurasi server manual.
2. Sebagai guru, saya ingin membuat dan mengedit soal dengan cepat agar persiapan ujian lebih efisien.
3. Sebagai guru, saya ingin membuat token ujian agar hanya siswa yang berhak yang bisa masuk.
4. Sebagai admin, saya ingin memantau siapa saja yang sedang mengerjakan agar saya bisa mengawasi pelaksanaan ujian.
5. Sebagai guru, saya ingin mengekspor hasil ujian ke Excel agar mudah direkap.

### 16.2 Siswa

1. Sebagai siswa, saya ingin login dengan mudah agar bisa segera mulai ujian.
2. Sebagai siswa, saya ingin tampilan soal nyaman di HP agar saya tidak kesulitan membaca dan memilih jawaban.
3. Sebagai siswa, saya ingin jawaban tersimpan otomatis agar tidak hilang jika terjadi gangguan.
4. Sebagai siswa, saya ingin tahu soal mana yang sudah dijawab agar saya dapat mengatur waktu dengan baik.

---

## 17. Alur Pengguna

### 17.1 Alur Admin

1. Buka aplikasi desktop
2. Login admin
3. Nyalakan server lokal
4. Cek IP dan QR code
5. Siapkan data siswa dan ujian
6. Aktifkan ujian
7. Pantau peserta
8. Tutup ujian
9. Ekspor hasil

### 17.2 Alur Siswa

1. Hubungkan perangkat ke WiFi lokal
2. Buka URL atau scan QR
3. Login dengan NIS, password, token
4. Baca instruksi
5. Mulai ujian
6. Jawab soal
7. Submit
8. Lihat status selesai

---

## 18. Struktur Data Inti

### 18.1 Tabel Users/Admin

* id
* username
* password_hash
* role
* created_at
* updated_at

### 18.2 Tabel Students

* id
* nis
* name
* class_name
* username
* password_hash
* is_active
* created_at
* updated_at

### 18.3 Tabel Questions

* id
* subject
* class_level
* topic
* question_text
* image_path
* option_a
* option_b
* option_c
* option_d
* option_e
* correct_answer
* score_weight
* difficulty
* is_active
* created_at
* updated_at

### 18.4 Tabel Exams

* id
* title
* subject
* class_target
* start_time
* end_time
* duration_minutes
* token
* randomize_questions
* randomize_options
* status
* created_at
* updated_at

### 18.5 Tabel Exam_Questions

* id
* exam_id
* question_id
* order_no

### 18.6 Tabel Exam_Participants

* id
* exam_id
* student_id
* login_time
* start_time
* finish_time
* status
* last_seen_at

### 18.7 Tabel Answers

* id
* exam_id
* student_id
* question_id
* selected_answer
* is_marked_doubt
* saved_at

### 18.8 Tabel Results

* id
* exam_id
* student_id
* total_correct
* total_wrong
* unanswered
* final_score
* submitted_at

---

## 19. Aturan Bisnis

1. Siswa hanya dapat mengikuti ujian yang aktif.
2. Siswa wajib memasukkan token yang sesuai.
3. Satu siswa hanya memiliki satu sesi aktif per ujian, kecuali admin mengizinkan relogin.
4. Saat waktu ujian habis, sistem melakukan submit otomatis.
5. Jawaban terakhir yang tersimpan dianggap sebagai jawaban final sebelum submit.
6. Soal yang tidak dijawab diberi nilai nol.
7. Nilai otomatis dihitung setelah submit selesai.
8. Ujian yang sudah selesai tidak bisa diubah oleh siswa.
9. Data ujian yang sudah final tidak boleh dihapus tanpa otorisasi admin.

---

## 20. Persyaratan UI/UX

### 20.1 Admin

* Layout dashboard dua panel
* Sidebar tetap
* Navigasi cepat tanpa full reload
* Notifikasi jelas untuk aksi simpan, gagal, hapus, dan publish

### 20.2 Siswa

* Fokus ke keterbacaan soal
* Elemen besar untuk sentuhan
* Warna status soal konsisten
* Timer selalu terlihat
* Minim distraksi

---

## 21. Risiko Produk dan Mitigasi

### Risiko 1: Jaringan lokal tidak stabil

**Mitigasi:** Auto-save, retry sinkronisasi, indikator koneksi siswa.

### Risiko 2: Komputer host terlalu lemah

**Mitigasi:** Spesifikasi minimum perangkat ditetapkan, jumlah peserta disesuaikan, optimasi query database.

### Risiko 3: Guru salah konfigurasi ujian

**Mitigasi:** Form validasi, preview ujian, konfirmasi sebelum aktivasi.

### Risiko 4: Siswa login ganda

**Mitigasi:** Batasi satu sesi aktif, admin bisa override.

### Risiko 5: Data rusak saat listrik mati

**Mitigasi:** Simpan sinkron ke SQLite, fitur backup database berkala.

---

## 22. Kebutuhan Sistem Minimum

### Untuk Host/Admin

* OS Windows 10+ atau macOS versi yang didukung
* RAM minimal 4 GB, rekomendasi 8 GB
* Prosesor dual-core atau lebih
* Ruang kosong minimal 1 GB
* Router atau hotspot lokal

### Untuk Siswa

* Browser modern
* Android, iPhone, laptop, atau tablet
* Terhubung ke jaringan lokal yang sama

---

## 23. Metrik Keberhasilan

### 23.1 Metrik Teknis

1. Tingkat keberhasilan login siswa > 95%
2. Tingkat keberhasilan auto-save > 99%
3. Crash rate aplikasi admin < 1% per sesi ujian
4. Waktu respon simpan jawaban < 1 detik dalam kondisi normal

### 23.2 Metrik Operasional

1. Waktu setup ujian oleh admin < 30 menit
2. Waktu onboarding pengguna admin baru < 1 hari
3. Persentase ujian selesai tanpa kehilangan data > 99%

### 23.3 Metrik Pengalaman Pengguna

1. Guru merasa proses pengelolaan ujian lebih mudah dibanding metode manual
2. Siswa dapat menyelesaikan ujian tanpa kebingungan navigasi
3. Sekolah dapat menjalankan CBT tanpa internet aktif

---

## 24. Roadmap Pengembangan

### Fase 1: MVP Fondasi

* Setup Nuxtor + Bun + Tauri
* Integrasi Nuxt UI
* Setup SQLite
* Modul admin dasar
* CRUD soal dasar
* CRUD siswa dasar
* Start/stop server lokal

**Output:** Sistem dasar berjalan offline

### Fase 2: Engine Ujian

* Login siswa
* Instruksi ujian
* Pengerjaan soal
* Timer
* Auto-save
* Submit manual dan otomatis

**Output:** Siswa dapat mengikuti ujian penuh

### Fase 3: Monitoring dan Hasil

* Monitoring real-time
* Perhitungan nilai otomatis
* Rekap hasil
* Ekspor Excel

**Output:** Ujian dapat dipantau dan direkap

### Fase 4: Hardening dan Distribusi

* Tauri sidecar build
* Pengujian multi-device
* Optimasi performa
* Backup dan restore database
* Dokumentasi pengguna

**Output:** Produk siap distribusi ke sekolah

---

## 25. Acceptance Criteria Tingkat Produk

Produk dianggap siap untuk fase implementasi awal jika:

1. Admin dapat menjalankan aplikasi dan menyalakan server lokal.
2. Guru dapat membuat soal dan ujian.
3. Siswa dapat login dari HP melalui browser.
4. Siswa dapat mengerjakan soal dan jawaban tersimpan otomatis.
5. Admin dapat memantau progres peserta.
6. Sistem dapat menghitung nilai objektif secara otomatis.
7. Hasil ujian dapat diekspor ke Excel.
8. Sistem tetap berfungsi tanpa internet.

---

## 26. Rekomendasi Prioritas Pengembangan

### Prioritas Tinggi

* Stabilitas server lokal
* Login siswa
* Engine ujian
* Auto-save
* Monitoring real-time
* SQLite reliability

### Prioritas Menengah

* Import data siswa
* Randomisasi soal
* Ekspor hasil lanjutan
* Recovery sesi

### Prioritas Rendah

* Tema kustom
* Statistik lanjutan
* Multi-role lebih kompleks
* Integrasi eksternal

---

## 27. Catatan Implementasi

1. Fase awal sebaiknya fokus pada soal objektif agar engine stabil lebih dulu.
2. Struktur data harus disiapkan untuk mendukung jenis soal baru di masa depan.
3. Perlu dibuat SOP sekolah untuk:

   * Menyalakan server sebelum ujian
   * Menguji akses siswa 10 sampai 15 menit sebelum mulai
   * Menyiapkan backup perangkat host
4. Perlu ada fitur backup database manual sebelum dan sesudah ujian.

---

Kalau Anda mau, saya bisa lanjutkan ini menjadi salah satu dari tiga bentuk berikut:

1. **versi PRD formal yang siap dipresentasikan ke klien/investor**
2. **versi PRD teknis yang siap diberikan ke programmer**
3. **versi PRD dalam format tabel Word yang lebih rapi dan profesional**
