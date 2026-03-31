import Link from 'next/link'

const cards = [
  {
    href: '/simulator/shopee',
    title: 'Simulator Shopee',
    desc: 'Hitung profit, settlement, ROAS & break-even untuk order Shopee',
    badge: 'Shopee',
    badgeClass: 'badge-shopee',
    icon: '🛍',
  },
  {
    href: '/simulator/tiktok',
    title: 'Simulator TikTok Shop',
    desc: 'Hitung profit, settlement, ROAS & break-even untuk order TikTok Shop',
    badge: 'TikTok Shop',
    badgeClass: 'badge-tiktok',
    icon: '🎵',
  },
  {
    href: '/simulator/perbandingan',
    title: 'Perbandingan Platform',
    desc: 'Bandingkan profit, take rate & max CPC Shopee vs TikTok Shop',
    badge: 'Komparasi',
    badgeClass: 'badge-blue',
    icon: '⚖',
  },
  {
    href: '/buku-kas',
    title: 'Buku Kas',
    desc: 'Catat transaksi harian per order, per SKU, atau per hari',
    badge: 'Pembukuan',
    badgeClass: 'badge-green',
    icon: '📒',
  },
  {
    href: '/jurnal',
    title: 'Jurnal Akuntansi',
    desc: 'Template jurnal double-entry untuk seller marketplace',
    badge: 'Akuntansi',
    badgeClass: 'badge-amber',
    icon: '📋',
  },
  {
    href: '/kamus',
    title: 'Kamus Metrik',
    desc: '50+ istilah: GMV, ROAS, ACOS, settlement, take rate, dan lainnya',
    badge: 'Referensi',
    badgeClass: 'badge-blue',
    icon: '📖',
  },
  {
    href: '/coa',
    title: 'Chart of Accounts',
    desc: 'Daftar akun sederhana untuk pembukuan kas basis atau accrual',
    badge: 'COA',
    badgeClass: 'badge-amber',
    icon: '🗂',
  },
]

const tips = [
  'Isi sel kuning di Simulator → lihat output profit otomatis',
  'Semua tarif fee bisa diinput manual karena kebijakan berubah per kategori',
  'Seller revenue basis = harga × qty − diskon seller',
  'Net profit ≠ settlement; profit riil muncul setelah HPP, packing, dan ads dimasukkan',
  'Break-even ACOS = contribution before ads ÷ seller revenue basis',
  'Untuk scale iklan, fokus pada: contribution before ads, max CPC, dan break-even ROAS',
]

export default function Home() {
  return (
    <div style={{ maxWidth: 900 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
          Master Keuangan Marketplace
        </h1>
        <p style={{ fontSize: 12, color: 'var(--text2)' }}>
          Kalkulator profit · Kamus metrik · Template pembukuan untuk Shopee & TikTok Shop
        </p>
      </div>

      {/* Quick flow */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Alur:</span>
        {['Harga', 'Diskon', 'GMV', 'Fee', 'Settlement', 'Biaya Langsung', 'Marketing', 'Laba'].map((s, i, a) => (
          <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, color: 'var(--text2)' }}>{s}</span>
            {i < a.length - 1 && <span style={{ fontSize: 10, color: 'var(--text3)' }}>→</span>}
          </span>
        ))}
      </div>

      {/* Module cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 10, marginBottom: 24 }}>
        {cards.map(c => (
          <Link key={c.href} href={c.href} style={{ textDecoration: 'none' }}>
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 9,
              padding: '12px 14px',
              cursor: 'pointer',
              transition: 'border-color 0.15s',
              height: '100%',
            }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border2)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <span style={{ fontSize: 16 }}>{c.icon}</span>
                <span className={`badge ${c.badgeClass}`}>{c.badge}</span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{c.title}</div>
              <div style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.5 }}>{c.desc}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Tips */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9, padding: '12px 14px' }}>
        <div className="section-label" style={{ marginBottom: 8 }}>Tips Penggunaan</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 6 }}>
          {tips.map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 10, color: 'var(--accent)', marginTop: 2, flexShrink: 0 }}>→</span>
              <span style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.5 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
