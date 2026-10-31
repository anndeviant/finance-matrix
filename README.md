# AnnDeVinance Dashboard (Kost Edition) 🏡

Dashboard laporan keuangan pribadi berbasis web untuk anak kost, dilengkapi sistem **Money Management** (Health Indicator: Aman, Waspada, Kritis), pelacak **5 Plan Anggaran Kost**, dan visualisasi statistik real-time dari Supabase.

---

## 🚀 Fitur Utama
1. **Health Indicator Bar**:
   - Status: 🟢 **AMAN**, 🟡 **WASPADA**, atau 🔴 **KRITIS**.
   - Menghitung **Safe Daily Allowance** (jatah aman belanja harian) dan countdown sisa hari menuju akhir bulan.
2. **Compact Bento Grid + Tab Switcher**:
   - Didesain khusus agar **pas di layar HP Android/iOS tanpa overlap**, padat informasi, dan tidak memanjang ke bawah.
3. **3 Tab Navigasi**:
   - 📊 **Ringkasan**: 4 Kartu KPI (Pemasukan, Pengeluaran, Sisa Saldo, Burn Rate), Donut Chart Kategori, dan Tren Bar Chart Harian.
   - 🎯 **5 Plan Anak Kost**: Pantau progres 5 pos pengeluaran & tabungan impian, lengkap dengan fitur edit target nominal langsung dari web.
   - 📜 **Riwayat Transaksi**: Feed transaksi lengkap dengan filter kategori, tipe (masuk/keluar), dan pencarian real-time.

---

## 💻 Menjalankan Secara Lokal

```bash
cd dashboard
npm install
npm run dev
```

Buka browser Anda di `http://localhost:5173`.

---

## ☁️ Cara Deploy ke Cloudflare Pages (Gratis & Sangat Cepat)

### Opsi A: Lewat Dashboard Cloudflare (Rekomendasi)
1. Push folder `dashboard` (atau seluruh repositori ini) ke GitHub Anda.
2. Buka [dash.cloudflare.com](https://dash.cloudflare.com/) > **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
3. Pilih repositori GitHub Anda.
4. Pada **Build settings**:
   - **Framework preset**: `Vite`
   - **Root directory**: `dashboard` (jika dalam monorepo)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Pada **Environment variables**, tambahkan:
   - `VITE_SUPABASE_URL`: URL project Supabase Anda
   - `VITE_SUPABASE_ANON_KEY`: Anon key Supabase Anda
6. Klik **Save and Deploy**. Website Anda langsung live dalam hitungan detik!

### Opsi B: Lewat Terminal (Wrangler CLI)
```bash
cd dashboard
npm run build
npx wrangler pages deploy dist --project-name anndevinance
```
