'use client'
import { useState } from 'react'

const METRICS = [
  { group: 'Penjualan', term: 'Harga asli / list price', short: 'Harga produk sebelum diskon apa pun', formula: 'Harga per unit sebelum voucher/diskon', why: 'Menjadi anchor untuk pricing dan persepsi value' },
  { group: 'Penjualan', term: 'Qty', short: 'Jumlah unit terjual', formula: 'Unit per order / per periode', why: 'Mengalikan omzet, HPP, dan fee per unit' },
  { group: 'Penjualan', term: 'Diskon seller', short: 'Potongan yang ditanggung penjual sendiri', formula: 'Harga asli − diskon seller = seller revenue basis', why: 'Langsung menekan margin; banyak fee dihitung setelah diskon seller' },
  { group: 'Penjualan', term: 'Diskon platform', short: 'Potongan yang dibiayai marketplace/platform', formula: 'Customer payment turun, tapi seller bisa tetap menerima lebih tinggi', why: 'Penting untuk memahami beda GMV, customer payment, dan pendapatan seller' },
  { group: 'Penjualan', term: 'Customer payment', short: 'Total yang dibayar pembeli untuk produk', formula: 'Harga asli − diskon seller − diskon platform + komponen checkout lain', why: 'Memengaruhi GMV dan persepsi harga final di mata pembeli' },
  { group: 'Penjualan', term: 'GMV', short: 'Gross Merchandise Value; nilai bruto transaksi', formula: 'Umumnya berbasis pembayaran pelanggan sebelum dikurangi banyak biaya', why: 'Naik belum tentu laba naik; GMV harus dibaca bersama margin' },
  { group: 'Penjualan', term: 'Omzet', short: 'Istilah praktis untuk total penjualan kotor', formula: 'Sering dipakai sebagai shorthand untuk penjualan/GMV', why: 'Bagus untuk growth, tapi tidak cukup untuk ukur profit' },
  { group: 'Penjualan', term: 'AOV', short: 'Average Order Value; rata-rata nilai pesanan', formula: 'Penjualan ÷ jumlah order', why: 'AOV tinggi membuat fee tetap per order lebih ringan secara persentase' },
  { group: 'Settlement', term: 'Saldo diterima / settlement', short: 'Estimasi dana yang dilepas marketplace ke saldo seller', formula: 'Seller revenue basis − fee marketplace − refund/deduction', why: 'Ini angka kas yang paling dekat dengan dana masuk dari platform' },
  { group: 'Settlement', term: 'Payout rate', short: 'Persentase revenue yang benar-benar cair ke saldo seller', formula: 'Settlement ÷ seller revenue basis', why: 'Membantu menilai seberapa besar potongan platform secara kas' },
  { group: 'Biaya platform', term: 'Biaya administrasi', short: 'Potongan platform yang umum dipakai Shopee', formula: '(Basis fee) × tarif admin', why: 'Potongan inti yang paling sering menekan margin seller Shopee' },
  { group: 'Biaya platform', term: 'Platform commission fee', short: 'Potongan komisi platform; istilah umum TikTok Shop', formula: '(Basis fee) × tarif komisi', why: 'Potongan inti platform di TikTok Shop' },
  { group: 'Biaya platform', term: 'Biaya layanan / promo fee', short: 'Potongan untuk program promo, gratis ongkir, live, XTRA', formula: '(Basis fee) × tarif program', why: 'Program bisa menaikkan traffic, tapi menurunkan margin jika tidak dikontrol' },
  { group: 'Biaya platform', term: 'Payment / buyer service fee', short: 'Biaya terkait layanan pembayaran/teknologi', formula: 'Biasanya % dari basis fee atau potongan fixed', why: 'Sering kecil per order, tapi besar bila volume tinggi' },
  { group: 'Biaya platform', term: 'Order processing fee', short: 'Biaya tetap per pesanan', formula: 'Tarif tetap × jumlah order', why: 'Sangat terasa pada produk murah/AOV kecil' },
  { group: 'Biaya platform', term: 'Pre-order fee', short: 'Biaya tambahan untuk produk pre-order', formula: '(Basis fee) × tarif pre-order', why: 'Harus dimasukkan agar produk PO tidak terlihat palsu lebih untung' },
  { group: 'Biaya platform', term: 'Take rate', short: 'Persentase potongan marketplace terhadap revenue basis', formula: 'Total fee marketplace ÷ seller revenue basis', why: 'Ringkasan cepat apakah potongan platform sudah terlalu berat' },
  { group: 'Biaya platform', term: 'Refund / return deduction', short: 'Potongan karena retur/pengembalian/refund', formula: 'Nominal retur yang mengurangi settlement atau profit', why: 'Seller sering profit tipis jadi retur kecil pun sangat berpengaruh' },
  { group: 'Biaya langsung', term: 'HPP / COGS', short: 'Harga pokok penjualan barang', formula: 'Biaya modal per unit × qty', why: 'Komponen terbesar untuk hitung gross profit riil' },
  { group: 'Biaya langsung', term: 'Packing cost', short: 'Biaya kemasan per order', formula: 'Biaya bubble wrap, dus, polymailer, dll.', why: 'Sering terlupa padahal langsung menggerus margin' },
  { group: 'Biaya langsung', term: 'Pick-pack / warehouse', short: 'Biaya operasional pemrosesan pesanan', formula: 'Biaya per order untuk picking, packing, gudang', why: 'Penting untuk seller dengan volume besar atau outsource gudang' },
  { group: 'Biaya langsung', term: 'Shipping subsidy seller', short: 'Bagian ongkir yang ditanggung seller', formula: 'Nominal per order atau per unit', why: 'Kalau tak dihitung, banyak produk terlihat untung padahal rugi' },
  { group: 'Profit', term: 'Gross profit', short: 'Laba setelah biaya barang dan biaya langsung utama', formula: 'Revenue − HPP − biaya langsung', why: 'Mengukur kesehatan dasar produk sebelum marketing' },
  { group: 'Profit', term: 'Contribution before ads', short: 'Sisa margin yang tersedia untuk menutup iklan', formula: 'Settlement − biaya langsung − non-ad marketing', why: 'Inti untuk menentukan max CPC, max CPA, dan break-even ROAS' },
  { group: 'Profit', term: 'Net profit', short: 'Laba bersih setelah semua fee, biaya langsung, dan marketing', formula: 'Revenue − semua biaya', why: 'Target utama; bukan GMV, bukan omzet' },
  { group: 'Profit', term: 'Net margin', short: 'Persentase laba bersih terhadap revenue basis', formula: 'Net profit ÷ seller revenue basis', why: 'Memudahkan banding lintas produk/platform' },
  { group: 'Marketing', term: 'Impressions', short: 'Jumlah tayangan iklan', formula: 'Berapa kali iklan tampil', why: 'Awal funnel; besar tapi tanpa klik/conversion belum berarti' },
  { group: 'Marketing', term: 'Clicks', short: 'Jumlah klik iklan', formula: 'Klik ke PDP/live/destination', why: 'Menjadi basis CPC dan CVR' },
  { group: 'Marketing', term: 'CTR', short: 'Click-through rate; rasio klik terhadap tayangan', formula: 'Clicks ÷ impressions', why: 'Mengukur daya tarik iklan/thumbnail/offer' },
  { group: 'Marketing', term: 'CPC', short: 'Cost per click; biaya per klik', formula: 'Ad spend ÷ clicks', why: 'Semakin tinggi CPC, semakin mahal traffic Anda' },
  { group: 'Marketing', term: 'CPM', short: 'Cost per mille; biaya per 1.000 tayangan', formula: '(Ad spend ÷ impressions) × 1.000', why: 'Membantu membaca biaya reach dan kompetisi auction' },
  { group: 'Marketing', term: 'PDP views', short: 'Kunjungan ke halaman detail produk', formula: 'Jumlah view PDP yang diatribusikan', why: 'Membantu bedakan masalah iklan vs masalah halaman produk' },
  { group: 'Marketing', term: 'ATC / add to cart', short: 'Jumlah tambah ke keranjang', formula: 'Event add-to-cart', why: 'Menunjukkan ketertarikan setelah melihat PDP' },
  { group: 'Marketing', term: 'ATC rate', short: 'Rasio add-to-cart', formula: 'ATC ÷ PDP views', why: 'Berguna mengukur kekuatan listing, harga, dan trust' },
  { group: 'Marketing', term: 'Checkout rate', short: 'Rasio checkout dari ATC', formula: 'Checkout initiated ÷ ATC', why: 'Membantu mendeteksi friksi saat checkout' },
  { group: 'Marketing', term: 'CVR', short: 'Conversion rate; rasio pembelian', formula: 'Purchases ÷ clicks atau purchases ÷ PDP views', why: 'Jika rendah, biasanya problem di listing, harga, rating, atau trust' },
  { group: 'Marketing', term: 'CPA / CPO', short: 'Biaya per akuisisi/order', formula: 'Ad spend ÷ purchases', why: 'Harus di bawah contribution per order agar iklan aman' },
  { group: 'Marketing', term: 'ROAS', short: 'Return on ad spend', formula: 'Revenue atau gross revenue ÷ ad spend', why: 'Ukuran utama efisiensi iklan dari sisi revenue' },
  { group: 'Marketing', term: 'ACOS', short: 'Advertising cost of sales', formula: 'Ad spend ÷ revenue', why: 'Kebalikan ROAS; makin rendah umumnya makin baik' },
  { group: 'Marketing', term: 'MER', short: 'Marketing efficiency ratio', formula: 'Total revenue ÷ total marketing spend', why: 'Lebih luas dari ROAS karena melihat semua marketing spend' },
  { group: 'Marketing', term: 'Break-even ACOS', short: 'Batas maksimum ACOS sebelum profit nol', formula: 'Contribution before ads ÷ revenue', why: 'Kalau ACOS aktual di atas angka ini, kampanye rugi' },
  { group: 'Marketing', term: 'Break-even ROAS', short: 'ROAS minimum agar impas', formula: 'Revenue ÷ contribution before ads = 1 ÷ break-even ACOS', why: 'Target aman saat scale budget' },
  { group: 'Marketing', term: 'Max CPA', short: 'Biaya order maksimum agar masih impas', formula: 'Contribution before ads ÷ purchases', why: 'Membantu set target bid/goal' },
  { group: 'Marketing', term: 'Max CPC', short: 'Biaya klik maksimum agar masih impas', formula: 'Contribution before ads ÷ clicks', why: 'Sangat praktis untuk kontrol bidding' },
  { group: 'Marketing', term: 'Affiliate commission', short: 'Komisi untuk creator/afiliasi', formula: 'Revenue basis × komisi affiliate', why: 'Harus dipisah dari iklan supaya evaluasi channel lebih jernih' },
  { group: 'Marketing', term: 'Live host / creator fee', short: 'Biaya host live, talent, atau konten creator', formula: 'Nominal per sesi/order/periode', why: 'Sering tersembunyi tapi penting untuk profit live selling' },
]

const GROUPS = ['Semua', 'Penjualan', 'Settlement', 'Biaya platform', 'Biaya langsung', 'Profit', 'Marketing']
const GROUP_COLORS: Record<string, string> = {
  'Penjualan': 'badge-blue',
  'Settlement': 'badge-green',
  'Biaya platform': 'badge-amber',
  'Biaya langsung': 'badge-amber',
  'Profit': 'badge-green',
  'Marketing': 'badge-tiktok',
}

export default function KamusPage() {
  const [search, setSearch] = useState('')
  const [activeGroup, setActiveGroup] = useState('Semua')

  const filtered = METRICS.filter(m => {
    const matchGroup = activeGroup === 'Semua' || m.group === activeGroup
    const q = search.toLowerCase()
    const matchSearch = !q || m.term.toLowerCase().includes(q) || m.short.toLowerCase().includes(q) || m.formula.toLowerCase().includes(q)
    return matchGroup && matchSearch
  })

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>Kamus Metrik & Istilah</h1>
        <p style={{ fontSize: 11, color: 'var(--text2)' }}>Fokus pada istilah yang memengaruhi harga, potongan, settlement, dan profit</p>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="input-field" placeholder="Cari istilah..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: 220 }}
        />
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {GROUPS.map(g => (
            <button key={g} className="btn btn-ghost"
              style={{ fontSize: 11, padding: '4px 10px', background: activeGroup === g ? 'var(--surface2)' : undefined, color: activeGroup === g ? 'var(--text)' : 'var(--text2)' }}
              onClick={() => setActiveGroup(g)}>
              {g}
            </button>
          ))}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text3)', marginLeft: 'auto' }}>{filtered.length} istilah</span>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Grup</th>
              <th>Istilah</th>
              <th>Arti singkat</th>
              <th>Rumus / cara baca</th>
              <th>Kenapa penting</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m, i) => (
              <tr key={i}>
                <td><span className={`badge ${GROUP_COLORS[m.group] || 'badge-blue'}`}>{m.group}</span></td>
                <td style={{ fontWeight: 600, color: 'var(--text)', fontSize: 12, whiteSpace: 'nowrap' }}>{m.term}</td>
                <td style={{ fontSize: 11, color: 'var(--text2)', maxWidth: 200 }}>{m.short}</td>
                <td style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'DM Mono, monospace', maxWidth: 220 }}>{m.formula}</td>
                <td style={{ fontSize: 11, color: 'var(--text2)', maxWidth: 220 }}>{m.why}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text3)', padding: 20 }}>Tidak ada hasil untuk &ldquo;{search}&rdquo;</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
