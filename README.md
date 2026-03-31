# Marketplace Finance Master
### Kalkulator profit, simulator iklan & pembukuan untuk Shopee & TikTok Shop

---

## Fitur
- **Simulator Shopee** – hitung profit, settlement, ROAS, ACOS, break-even ACOS/ROAS, max CPC/CPA
- **Simulator TikTok Shop** – sama seperti Shopee, dengan tarif fee TikTok
- **Perbandingan** – bandingkan kedua platform side-by-side dengan input yang sama
- **Buku Kas** – catat transaksi harian per order/SKU, total otomatis, tersimpan ke Supabase
- **Jurnal Akuntansi** – template double-entry dengan COA terintegrasi
- **Kamus Metrik** – 45+ istilah dengan rumus dan penjelasan
- **Chart of Accounts** – COA sederhana untuk seller marketplace

---

## Deploy ke Vercel

### 1. Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USERNAME/marketplace-finance.git
git push -u origin main
```

### 2. Import di Vercel
1. Buka [vercel.com](https://vercel.com) → New Project
2. Import repository GitHub Anda
3. Framework: **Next.js** (auto-detected)
4. Klik **Deploy**

---

## Setup Supabase (opsional, untuk Buku Kas permanen)

### 1. Buat project di [supabase.com](https://supabase.com)

### 2. Jalankan schema
Buka **SQL Editor** di Supabase dashboard, paste isi file `supabase-schema.sql`, dan klik **Run**.

### 3. Tambahkan env vars di Vercel
Di Vercel project → **Settings → Environment Variables**:
```
NEXT_PUBLIC_SUPABASE_URL    = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
```

Nilai ini ada di Supabase → **Project Settings → API**.

### 4. Redeploy
Setelah menambahkan env vars, trigger redeploy di Vercel.

---

## Jalankan Lokal

```bash
npm install
cp .env.example .env.local
# Edit .env.local dengan nilai Supabase Anda (opsional)
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

---

## Catatan Penting
- Semua tarif fee dapat diinput manual karena kebijakan Shopee & TikTok Shop berubah menurut kategori, status toko, dan tanggal kebijakan
- Gunakan Seller Center Anda sebagai **sumber final** sebelum mengambil keputusan harga
- Tanpa Supabase, Buku Kas hanya tersimpan di memori browser (hilang saat refresh)
