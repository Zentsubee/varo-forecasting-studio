# DES Brown Forecasting Studio

Aplikasi web interaktif untuk **peramalan data time series** menggunakan metode **Double Exponential Smoothing (DES) Brown** 1-Parameter.

---

## Cara Menjalankan

### Prasyarat
- Node.js >= 18
- npm >= 8

### Development

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

### Build Produksi

```bash
npm run build
npm run preview
```

---

## Format File CSV

Aplikasi menerima file CSV dengan **dua kolom**:

Kolom 1: `Tahun` atau `Bulan`
Kolom 2: `Jumlah`

### Contoh — Tahunan
```
Tahun,Jumlah
2015,47230
2016,45100
```

### Contoh — Bulanan
```
Bulan,Jumlah
Jan-2023,3200
Feb-2023,3450
```

### Aturan
- Pemisah: koma, titik-koma, pipe, atau tab
- Desimal: titik atau koma (47230.5 atau 47230,5)
- JANGAN gunakan pemisah ribuan (47230, bukan 47.230)
- Minimal 3 baris data

File contoh: `public/contoh_data.csv`

---

## Fitur

- Upload CSV (drag & drop atau klik)
- Pemilihan alpha otomatis (trial 0.1-0.9)
- Grafik interaktif (aktual + fitted + forecast)
- Tabel hasil lengkap dengan error metrics
- Perbandingan semua nilai alpha
- Laporan analisis otomatis
- Export hasil ke CSV

---

## Metode

Double Exponential Smoothing Brown 1-Parameter:

  S1_t = alpha * Y_t + (1-alpha) * S1_(t-1)
  S2_t = alpha * S1_t + (1-alpha) * S2_(t-1)
  a_t  = 2*S1_t - S2_t
  b_t  = alpha/(1-alpha) * (S1_t - S2_t)
  F_(t+m) = a_t + b_t * m

Kriteria MAPE: <10% Sangat Akurat, 10-20% Akurat, 20-50% Kurang Akurat, >50% Tidak Akurat

---

## Stack

React 18 + Vite, Tailwind CSS 3, Recharts, Lucide React
