import type { Metadata } from 'next'
import './globals.css'
import Sidebar from '@/components/Sidebar'

export const metadata: Metadata = {
  title: 'Marketplace Finance Master',
  description: 'Kalkulator profit, simulator iklan & pembukuan untuk Shopee & TikTok Shop',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
          <Sidebar />
          <main style={{
            flex: 1,
            overflowY: 'auto',
            background: 'var(--bg)',
            padding: '20px 24px',
          }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
