# Darfin Peluang

Situs dan APK untuk menemukan peluang di Indonesia. Antarmuka dan logika yang sama ada di `dist/`. Tidak diperlukan akun. Data pribadi tersimpan di localStorage per perangkat. Membersihkan data aplikasi akan menghapus catatan.

## Menjalankan

Gunakan Node.js 22 untuk menjalankan `node --test`. Untuk pengembangan, jalankan `python3 -m http.server --directory dist 8080` dan buka http://localhost:8080. Host statis harus menyajikan .mjs dengan tipe JavaScript.

## Sumber dan batasan

- `dist/catalog.mjs` berisi tautan dan ringkasan program yang dikurasi pada 21 Desember 2026. Perbarui entri di sana, periksa sumber, dan rilis ulang situs dan APK. Portal dan katalog bukan jaminan pendaftaran aktif.
- Peramban menghubungi Job Board API Greenhouse untuk Xendit dan Agoda ketika dibuka atau kembali online. Hanya sebagian lokasi Indonesia dikenali. `dist/jobs.json` menjadi cadangan awal. Permintaan jaringan mengirim metadata koneksi ke penyedia terkait, tanpa mengirim minat atau lamaran.
- Tenggat memakai tanggal WIB dan disembunyikan dari pencarian setelah lewat. Jam penutupan harus diperiksa pada sumber. Tombol Google Kalender membuka formulir berisi judul, tautan, dan tanggal. Pengguna mengatur pengingat lalu menyimpan sendiri.
- Profil mengurutkan sesuai kategori (+4), lokasi (+2), dan kecocokan kata (+3). Tidak ada pemrosesan atau pengiriman lamaran. Status dipilih pengguna sendiri.

## Android

Android SDK Platform 35, build-tools 35.0.0, JDK 17 dan zip diperlukan. Dengan ANDROID_HOME terpasang, jalankan `bash android/build.sh`. Hasil ada di `build/Darfin-Peluang.apk`. Minimum Android 8 dengan Android System WebView terkini. APK membundel halaman lokal dan mengarahkan tautan eksternal ke browser. Salinan aplikasi dan situs menyimpan data terpisah.

Kunci uji dibuat otomatis di build/test.jks dan tidak ada di repo. Build dari runner baru akan memiliki kunci berbeda. Untuk distribusi berkelanjutan gunakan keystore tetap milik penerbit, tentukan KEYSTORE dan SIGN_PASS melalui lingkungan privat, dan naikkan versionCode. Jangan commit kunci. Gunakan satu alias dan sandi kunci yang sama dengan sandi keystore.

Font Plus Jakarta Sans berlisensi OFL, lihat dist/OFL.txt.
