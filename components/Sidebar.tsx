'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const nav = [
  { href: '/', label: 'Dashboard', icon: '▦' },
  { href: '/simulator', label: 'Simulator', icon: '⊞', sub: [
    { href: '/simulator/shopee', label: 'Shopee' },
    { href: '/simulator/tiktok', label: 'TikTok Shop' },
    { href: '/simulator/perbandingan', label: 'Perbandingan' },
  ]},
  { href: '/buku-kas', label: 'Buku Kas', icon: '≡' },
  { href: '/jurnal', label: 'Jurnal', icon: '◎' },
  { href: '/kamus', label: 'Kamus Metrik', icon: '⊙' },
  { href: '/coa', label: 'Chart of Accounts', icon: '⊟' },
]

export default function Sidebar() {
  const path = usePathname()
  return (
    <aside style={{
      width: 200,
      minWidth: 200,
      height: '100vh',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '16px 10px',
      gap: 2,
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{ padding: '6px 10px 16px', borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text)', letterSpacing: '0.05em' }}>
          MKT FINANCE
        </div>
        <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>
          Shopee · TikTok Shop
        </div>
      </div>

      {nav.map(item => {
        const isActive = item.href === '/' ? path === '/' : path.startsWith(item.href)
        const hasChildren = item.sub && item.sub.length > 0
        return (
          <div key={item.href}>
            <Link href={hasChildren ? item.sub![0].href : item.href}
              className={`nav-link ${isActive ? 'active' : ''}`}>
              <span style={{ fontSize: 11, color: isActive ? 'var(--accent)' : 'var(--text3)' }}>
                {item.icon}
              </span>
              {item.label}
            </Link>
            {hasChildren && isActive && (
              <div style={{ paddingLeft: 18, marginTop: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                {item.sub!.map(s => (
                  <Link key={s.href} href={s.href}
                    className={`nav-link ${path === s.href ? 'active' : ''}`}
                    style={{ fontSize: 11, paddingTop: 5, paddingBottom: 5 }}>
                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: path === s.href ? 'var(--accent)' : 'var(--text3)', display: 'inline-block', flexShrink: 0 }} />
                    {s.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )
      })}

      <div style={{ marginTop: 'auto', padding: '12px 10px 0', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 9, color: 'var(--text3)', lineHeight: 1.6 }}>
          v1.0 · Marketplace Finance<br />
          Tarif final: cek Seller Center
        </div>
      </div>
    </aside>
  )
}
