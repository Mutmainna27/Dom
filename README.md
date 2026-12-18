# Mutmainna 27

Dashboard klinik responsif untuk ringkasan pendaftaran dan pengelolaan data pasien. Aplikasi dibuat dengan HTML, CSS, dan JavaScript murni; elemen daftar dan ringkasan dirender serta diperbarui melalui DOM.

## Fitur

- Halaman ringkasan dengan statistik dan pendaftaran terbaru.
- Formulir pasien dengan validasi data wajib dan validasi NIK 16 digit.
- Tambah, ubah, hapus, cari, dan filter data pasien.
- Penyimpanan data pada `localStorage` browser.
- Navigasi responsif untuk perangkat desktop dan mobile.

## Menjalankan

Buka `index.html` di browser atau jalankan server statis sederhana dari direktori ini, misalnya:

```sh
python3 -m http.server 8000
```

Kemudian kunjungi `http://localhost:8000`.

> **Privasi:** Ini adalah prototipe sisi-klien. Data hanya disimpan di browser perangkat dan tidak dikirim ke server, tetapi `localStorage` bukan penyimpanan aman untuk informasi kesehatan. Gunakan data contoh saja; jangan masukkan informasi pasien nyata.
