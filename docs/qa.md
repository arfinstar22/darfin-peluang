# Pemeriksaan antarmuka
Versi 1.0.0, 21 Desember 2026. Pengujian pada Chrome desktop dan pratinjau responsif. Pengujian langsung perangkat Android masih diperlukan.

## Fungsi dan kejujuran
- R02 PASS. Salinan antarmuka memakai bahasa Indonesia tanpa tanda pisah panjang.
- R03 PASS. Lebar 360, 390 dan 520 menampilkan tiga kolom kategori dan satu kolom hasil tanpa teks keluar.
- R17 PASS. Angka hasil berasal dari array setelah filter. Selisih hari memakai WIB.
- R18 PASS. Tidak ada testimoni.
- R23 PASS. Pemilik menyetujui ikon dan ilustrasi hijau dengan lanskap Indonesia.
- R24 PASS. Jelajahi, Tersimpan dan Lamaran berpindah melalui hash.
- R25 PASS. Teks sekunder #536862 pada putih dan #abc4bd pada #142723, tombol putih pada #007855.
- R26 PASS. Pengujian mencari Hafizh di Yogyakarta memberi satu hasil. Tombol simpan dan status memperbarui data perangkat.
- R27 PASS. Teks memuat, hasil kosong setelah menyaring Seleksi, dan pesan koneksi gagal terpisah.
- R28 N/A. Tidak ada FAQ.
- R32 PASS. Input, tombol, tautan, select dan dialog native. Outline fokus terlihat dan dialog bisa ditutup lewat Escape.
- R33 PASS. CSS dan modul JS ada di sumber yang dapat diedit tanpa injeksi waktu build.
- R34 PASS. Tema memakai variabel bersama. Tema gelap dapat diaktifkan dan dikembalikan ke terang.
- R35 PASS untuk web. Alur yang diuji meliputi pencarian, kategori, lokasi, preferensi, urutan, filter, detail, simpan, ganti status, hapus dan navigasi. URL kalender dan pendaftaran ditinjau tanpa mengirim formulir eksternal. Bukan pengujian setiap kombinasi.
- R36 PASS. Tidak ada klaim keamanan atau performa.
- R37 PASS. Arahan warna dan ilustrasi didokumentasikan sebelum implementasi.
- R38 PASS. Data bersumber dari portal yang ditautkan dengan tanggal pemeriksaan.
- R39 PASS. Landmark, bahasa, nama tombol, aria-pressed dan reduced motion tersedia.
- R40 PASS. Dimensi gambar ditetapkan, ilustrasi dimuat prioritas tinggi, font lokal.

## Tujuan visual
- R01 PASS. Transisi mint memberi kontras di belakang judul.
- R04 PASS. Ikon garis menggambarkan kategori dan tindakan.
- R06 PASS. Plus Jakarta Sans untuk kata dan nama instansi.
- R07 PASS. Lanskap memberi konteks lokasi nasional.
- R08 PASS. Tidak ada panah dekoratif.
- R09 PASS. Label memuat sasaran, format dan jenis program.
- R10 PASS. Permukaan solid menjaga keterbacaan.
- R12 PASS. Bayangan tipis memisahkan kolom pencarian dari ilustrasi.
- R13 PASS. Tanpa efek cahaya.
- R14 PASS. Keseragaman posisi tanggal memudahkan perbandingan.
- R19 PASS. Perubahan warna singkat pada kontrol.
- R22 PASS. Latar Monas dan dua anak muda mengikuti arahan pengguna.

## Identitas dan mutu
- ENERGY 2, RHYTHM 2, MOTION 1 PASS. Aksen zamrud, fokus pada pencarian, jarak antarbagian berbeda dari jarak antarkartu, transisi singkat dan ikon buku.
- C1 PASS. Setiap keputusan utama dijelaskan di DESIGN.md.
- C2 PASS. Kontrol mengubah keadaan atau membuka tujuan.
- C3 PASS. Bagian utama untuk pencarian dan pencatatan.
- C4 PASS dalam cakupan pratinjau. Navigasi berpindah ke bawah pada layar kecil.
- C5 PASS. Hasil berasal dari data yang disertakan dan API.
- R05 PASS. Pencarian dan hasil dalam satu layar kerja.
- R11 PASS. Bentuk kategori berbeda dari kartu dan kolom.
- R15 PASS. Tindakan spesifik seperti Simpan peluang dan Terapkan filter.
- R16 PASS. Tanpa jargon promosi.
- R20 PASS. Ilustrasi Indonesia, nama daerah dan tenggat WIB.
- R21 PASS. Tema terang awal dan tombol perubahan tema.
- R29 PASS. Mint, hijau tua dan putih dengan warna semantik per kategori.
- R30 PASS. Identitas kustom dan komposisi mandiri.
- R31 PASS. Alasan visual di bagian sebelumnya.

## Versi 2.0.0, 21 Desember 2026

- Chrome desktop serta pratinjau 360, 390 dan 520 piksel. Kategori menggunakan baris yang dapat digeser. Navigasi ponsel berada di bawah.
- Uji Baubau menghasilkan pilihan untuk memperluas ke Sulawesi Tenggara atau Nasional. Berhasil menyimpan pencarian dan membandingkan dua lowongan di Kendari.
- Target pribadi 29 Desember dan progres satu dari empat tugas tetap terlihat setelah memuat ulang. Peta menampilkan 31 provinsi dengan hasil lokal saat pengujian.
- 14 uji Node lulus. Aset APK cocok dengan dist. Tanda tangan APK lokal cocok dengan paket 1.0.0 lokal. Belum diuji di perangkat Android fisik.
