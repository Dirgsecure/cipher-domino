# Cipher Domino

Alat enkripsi dan dekripsi teks di browser. Kuncinya berupa urutan kartu domino: tiap kartu memberi dua angka (jumlah titik tiap sisi), dan angka-angka itu menggeser setiap huruf pesan.

## Fitur

- Pilih kunci dari 28 kartu domino (set double-six), atau acak dengan satu tombol
- Mode enkripsi dan dekripsi, hasil muncul langsung saat mengetik
- Tabel langkah per huruf: huruf, kode ASCII, nomor, kunci, nomor hasil, huruf hasil
- Tap satu kolom di tabel untuk melihat sisi kartu yang dipakai
- Berjalan sepenuhnya di browser, tanpa library dan tanpa server

## Cara menjalankan

Klik dua kali `index.html`, atau jalankan server lokal:

```
python -m http.server 8000
```

lalu buka `http://localhost:8000`.

## Cara kerja

1. Setiap kartu dipecah jadi dua angka, lalu semua angka disambung berurutan jadi deret kunci. Contoh: `3-5 0-2` menjadi `3, 5, 0, 2`.
2. Setiap huruf diubah ke kode ASCII, lalu dikurangi 32 supaya jadi nomor 0 sampai 94 (spasi = 0).
3. Nomor huruf ditambah angka kunci, lalu diambil sisa bagi 95. Deret kunci diulang kalau pesan lebih panjang.
4. Nomor hasil ditambah 32 dan diubah kembali jadi karakter.

```
Enkripsi: C = (P + K) mod 95
Dekripsi: P = (C - K + 95) mod 95
P = ASCII - 32
```

Contoh: `halo` dengan kunci `3-5 0-2` menjadi `kflq`.

## Struktur folder

| File | Isi |
| --- | --- |
| `index.html` | Kerangka halaman |
| `style.css` | Tampilan (warna ada di bagian `:root`) |
| `script.js` | Logika cipher (fungsi `compute`) |

## Catatan keamanan

Ini sandi klasik jenis polialfabetik (mirip Vigenere) untuk keperluan belajar. Kunci pendek yang diulang bisa dipecahkan dengan analisis frekuensi. Jangan dipakai untuk melindungi data penting.
