# Darfin Peluang

Situs dan APK untuk menemukan peluang di Indonesia. Antarmuka dan logika yang sama ada di `dist/`. Tidak diperlukan akun. Data pribadi tersimpan di localStorage per perangkat. Membersihkan data aplikasi akan menghapus catatan.

## Menjalankan

Gunakan Node.js 22 untuk menjalankan `node --test`. Untuk pengembangan, jalankan `python3 -m http.server --directory dist 8080` dan buka http://localhost:8080. Host statis harus menyajikan .mjs dengan tipe JavaScript.

## Sumber dan batasan

- `dist/catalog.mjs` berisi tautan dan ringkasan program yang dikurasi pada 21 Desember 2026. Perbarui entri di sana, periksa sumber, dan terbitkan kembali situs Cloudflare. Portal dan katalog bukan jaminan pendaftaran aktif.
- Peramban mengecek Xendit dan Agoda lewat Greenhouse serta Grab, Cermati.com, Bosch, Accor, Carousell Group, AgriAku, Avery Dennison dan Louis Dreyfus Company lewat SmartRecruiters. Saat dibuka atau kembali terlihat setelah enam jam, aplikasi mencoba mengambil pembaruan. Koneksi yang kembali aktif juga memicu pemeriksaan. Salinan per sumber dipertahankan jika koneksi gagal. Berkas awal ada di dist/jobs.json dan dist/openings.json. Tanggal terbit dan status aktif dapat berbeda. Periksa ketersediaan pada situs penyedia.
- SmartRecruiters dibatasi hingga 500 entri per penyedia dengan negara Indonesia dan lokasi kota. Deskripsi lengkap diminta saat membuka detail jika tersedia. Permintaan mengirim metadata koneksi ke penyedia terkait. Preferensi, catatan dan status tetap lokal.
- Pilih satu dari 38 provinsi atau 514 kabupaten/kota. Entri dengan lokasi umum seperti Bandung bisa muncul pada kota dan kabupaten bernama sama. Bila hasil kosong, pengguna dapat memperluas pencarian ke provinsi atau nasional. Titik peta adalah perkiraan dari penyedia.
- Bandingkan dua atau tiga peluang. Simpan pencarian untuk melihat hasil baru saat kembali ke Tersimpan. Buat rencana untuk mencatat target, tugas dan progres di Lamaran. Aplikasi tidak mengirim notifikasi latar belakang.
- Tenggat memakai tanggal WIB dan disembunyikan dari pencarian setelah lewat. Jam penutupan harus diperiksa pada sumber. Tombol Google Kalender membuka formulir berisi judul, tautan, dan tanggal. Pengguna mengatur pengingat lalu menyimpan sendiri.
- Profil mengurutkan sesuai kategori (+4), lokasi (+5), dan kecocokan kata (+3). Tidak ada pemrosesan atau pengiriman lamaran. Status dipilih pengguna sendiri.

## Android

Android SDK Platform 35, build-tools 35.0.0, JDK 17 dan zip diperlukan. Dengan ANDROID_HOME terpasang, jalankan `bash android/build.sh`. Hasil ada di `build/Darfin-Peluang.apk`. Minimum Android 8 dengan Android System WebView terkini. Sejak versi 2.1.0, APK membuka https://darfin-peluang.pages.dev/ melalui WebView dan mengarahkan tautan eksternal HTTPS ke browser. Mulai 2.2.0, aplikasi menampilkan splash native, status koneksi, progress, tombol muat ulang, menu berbagi Android dan tarik untuk memuat ulang. Jika jaringan tidak tersedia atau pemuatan gagal, WebView memakai salinan `dist/` di APK pada origin yang sama sehingga catatan pribadi tetap dapat dibuka. Salinan lokal adalah snapshot saat build, bukan jaminan lowongan masih aktif; saat internet kembali, ketuk muat ulang untuk memakai Cloudflare. Tautan eksternal dan pembaruan data memerlukan internet. Saat peluncuran pertama setelah pembaruan, preferensi, catatan, pencarian dan tema dari origin APK lama dicoba dipindahkan ke penyimpanan lokal origin Cloudflare tanpa menimpa data yang sudah ada. Data WebView tetap terpisah dari browser biasa. Perubahan website tersedia tanpa membangun APK lagi, setelah website dipublikasikan ulang.

Kunci uji dibuat otomatis di build/test.jks dan tidak ada di repo. Build dari runner baru akan memiliki kunci berbeda. Untuk distribusi berkelanjutan gunakan keystore tetap milik penerbit, tentukan KEYSTORE dan SIGN_PASS melalui lingkungan privat, dan naikkan versionCode. Jangan commit kunci. Gunakan satu alias dan sandi kunci yang sama dengan sandi keystore.

Font Plus Jakarta Sans berlisensi OFL, lihat dist/OFL.txt.

Nama dan kode wilayah diolah dari [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) dengan lisensi MIT di dist/wilayah-license.txt. Garis pantai disederhanakan dari [Natural Earth](https://www.naturalearthdata.com/) skala 1:10 juta, domain publik.
