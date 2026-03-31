const COA = [
  { code: '1-100', name: 'Kas / Bank', group: 'Aset', fn: 'Dana tunai dan dana hasil pencairan marketplace' },
  { code: '1-110', name: 'Piutang Payout Marketplace', group: 'Aset', fn: 'Dana yang masih tertahan di marketplace sebelum cair' },
  { code: '1-120', name: 'Persediaan', group: 'Aset', fn: 'Nilai stok barang' },
  { code: '4-100', name: 'Penjualan Marketplace', group: 'Pendapatan', fn: 'Revenue basis setelah diskon seller; akun utama penjualan' },
  { code: '4-110', name: 'Diskon Ditanggung Seller', group: 'Contra Revenue', fn: 'Memisahkan potongan yang dibiayai seller' },
  { code: '4-120', name: 'Refund / Retur Penjualan', group: 'Contra Revenue', fn: 'Mengurangi pendapatan karena retur/refund' },
  { code: '5-100', name: 'HPP / COGS', group: 'Beban Pokok', fn: 'Harga pokok barang terjual' },
  { code: '5-110', name: 'Biaya Packing', group: 'Beban Pokok', fn: 'Bubble wrap, dus, polymailer, label' },
  { code: '5-120', name: 'Biaya Gudang / Pick-Pack', group: 'Beban Operasional', fn: 'Biaya proses order dan gudang' },
  { code: '5-130', name: 'Ongkir Ditanggung Seller', group: 'Beban Operasional', fn: 'Subsidi ongkir / selisih ongkir yang ditanggung seller' },
  { code: '6-100', name: 'Biaya Admin / Platform Commission', group: 'Beban Marketplace', fn: 'Fee inti dari Shopee atau TikTok Shop' },
  { code: '6-110', name: 'Biaya Layanan Program', group: 'Beban Marketplace', fn: 'Gratis ongkir, promo, live, XTRA, dll.' },
  { code: '6-120', name: 'Payment / Buyer Service Fee', group: 'Beban Marketplace', fn: 'Biaya pembayaran/layanan teknologi yang memotong saldo seller' },
  { code: '6-130', name: 'Order Processing Fee', group: 'Beban Marketplace', fn: 'Biaya tetap per order' },
  { code: '6-140', name: 'Pre-order Fee', group: 'Beban Marketplace', fn: 'Biaya tambahan produk pre-order' },
  { code: '6-150', name: 'Affiliate Commission', group: 'Beban Marketing', fn: 'Komisi creator/affiliate' },
  { code: '6-160', name: 'Ad Spend', group: 'Beban Marketing', fn: 'Biaya iklan GMV Max, search ads, live ads, dll.' },
  { code: '6-170', name: 'Creator / Live Host Fee', group: 'Beban Marketing', fn: 'Honor talent/live host/konten' },
  { code: '6-180', name: 'Other Marketing Cost', group: 'Beban Marketing', fn: 'Voucher tambahan, agency, editing, bonus, dll.' },
]

const GROUP_COLOR: Record<string, string> = {
  'Aset': 'badge-blue',
  'Pendapatan': 'badge-green',
  'Contra Revenue': 'badge-red',
  'Beban Pokok': 'badge-amber',
  'Beban Operasional': 'badge-amber',
  'Beban Marketplace': 'badge-tiktok',
  'Beban Marketing': 'badge-tiktok',
}

const GROUPS = ['Aset', 'Pendapatan', 'Contra Revenue', 'Beban Pokok', 'Beban Operasional', 'Beban Marketplace', 'Beban Marketing']

export default function COAPage() {
  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>Chart of Accounts (Simple)</h1>
        <p style={{ fontSize: 11, color: 'var(--text2)' }}>Daftar akun untuk pembukuan kas basis atau accrual sederhana</p>
      </div>

      {GROUPS.map(group => {
        const items = COA.filter(c => c.group === group)
        return (
          <div key={group} style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span className={`badge ${GROUP_COLOR[group] || 'badge-blue'}`}>{group}</span>
              <span style={{ fontSize: 10, color: 'var(--text3)' }}>{items.length} akun</span>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 70 }}>Kode</th>
                    <th>Nama Akun</th>
                    <th>Fungsi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(c => (
                    <tr key={c.code}>
                      <td style={{ fontFamily: 'DM Mono, monospace', color: 'var(--accent)', fontSize: 12, fontWeight: 500 }}>{c.code}</td>
                      <td style={{ fontWeight: 500, color: 'var(--text)', fontSize: 12 }}>{c.name}</td>
                      <td style={{ fontSize: 11, color: 'var(--text2)' }}>{c.fn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', marginTop: 8 }}>
        <div className="section-label" style={{ marginBottom: 6 }}>Cara Penggunaan</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 6 }}>
          {[
            'Kode 1-xxx adalah akun Aset (neraca)',
            'Kode 4-xxx adalah Pendapatan (laba rugi)',
            'Kode 5-xxx adalah Beban Pokok & Operasional (laba rugi)',
            'Kode 6-xxx adalah Beban Platform & Marketing (laba rugi)',
            'Setiap transaksi harus punya debit = kredit (double entry)',
            'Gunakan Jurnal tab untuk mencatat ayat jurnal dengan akun ini',
          ].map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 10, color: 'var(--accent)', marginTop: 2 }}>→</span>
              <span style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.5 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
