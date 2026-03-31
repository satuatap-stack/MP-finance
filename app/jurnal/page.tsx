'use client'
import { useState } from 'react'

const COA_MAP: Record<string, string> = {
  '1-100': 'Kas / Bank',
  '1-110': 'Piutang Payout Marketplace',
  '1-120': 'Persediaan',
  '4-100': 'Penjualan Marketplace',
  '4-110': 'Diskon Ditanggung Seller',
  '4-120': 'Refund / Retur Penjualan',
  '5-100': 'HPP / COGS',
  '5-110': 'Biaya Packing',
  '5-120': 'Biaya Gudang / Pick-Pack',
  '5-130': 'Ongkir Ditanggung Seller',
  '6-100': 'Biaya Admin / Platform Commission',
  '6-110': 'Biaya Layanan Program',
  '6-120': 'Payment / Buyer Service Fee',
  '6-130': 'Order Processing Fee',
  '6-140': 'Pre-order Fee',
  '6-150': 'Affiliate Commission',
  '6-160': 'Ad Spend',
  '6-170': 'Creator / Live Host Fee',
  '6-180': 'Other Marketing Cost',
}

type JurnalEntry = {
  id: string
  tanggal: string
  akun: string
  ref: string
  debit: number
  kredit: number
  keterangan: string
  tahap: string
}

const TEMPLATE_JOURNAL: JurnalEntry[] = [
  { id: '1', tanggal: new Date().toISOString().split('T')[0], akun: '1-110', ref: 'INV-001', debit: 98000, kredit: 0, keterangan: 'Akui hak tagih atas penjualan marketplace setelah potongan platform', tahap: 'Saat pesanan selesai' },
  { id: '2', tanggal: new Date().toISOString().split('T')[0], akun: '6-100', ref: 'INV-001', debit: 8000, kredit: 0, keterangan: 'Catat fee inti marketplace', tahap: 'Saat pesanan selesai' },
  { id: '3', tanggal: new Date().toISOString().split('T')[0], akun: '6-110', ref: 'INV-001', debit: 3000, kredit: 0, keterangan: 'Catat biaya promo/gratis ongkir/lainnya', tahap: 'Saat pesanan selesai' },
  { id: '4', tanggal: new Date().toISOString().split('T')[0], akun: '4-100', ref: 'INV-001', debit: 0, kredit: 109000, keterangan: 'Catat penjualan basis seller revenue', tahap: 'Saat pesanan selesai' },
  { id: '5', tanggal: new Date().toISOString().split('T')[0], akun: '5-100', ref: 'INV-001', debit: 55000, kredit: 0, keterangan: 'Catat harga pokok barang terjual', tahap: 'Saat pesanan selesai' },
  { id: '6', tanggal: new Date().toISOString().split('T')[0], akun: '1-120', ref: 'INV-001', debit: 0, kredit: 55000, keterangan: 'Kurangi nilai stok', tahap: 'Saat pesanan selesai' },
  { id: '7', tanggal: new Date().toISOString().split('T')[0], akun: '1-100', ref: 'PAYOUT-001', debit: 98000, kredit: 0, keterangan: 'Dana cair ke rekening/balance', tahap: 'Saat payout cair' },
  { id: '8', tanggal: new Date().toISOString().split('T')[0], akun: '1-110', ref: 'PAYOUT-001', debit: 0, kredit: 98000, keterangan: 'Tutup piutang payout', tahap: 'Saat payout cair' },
  { id: '9', tanggal: new Date().toISOString().split('T')[0], akun: '6-160', ref: 'ADS-001', debit: 15000, kredit: 0, keterangan: 'Iklan dibayar dari saldo/kartu', tahap: 'Saat biaya iklan dicatat' },
  { id: '10', tanggal: new Date().toISOString().split('T')[0], akun: '1-100', ref: 'ADS-001', debit: 0, kredit: 15000, keterangan: 'Keluar kas untuk iklan', tahap: 'Saat biaya iklan dicatat' },
]

const EMPTY_ENTRY: Omit<JurnalEntry, 'id'> = {
  tanggal: new Date().toISOString().split('T')[0],
  akun: '4-100',
  ref: '',
  debit: 0,
  kredit: 0,
  keterangan: '',
  tahap: 'Saat pesanan selesai',
}

const rp = (n: number) => n === 0 ? '—' : new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(n)

export default function JurnalPage() {
  const [entries, setEntries] = useState<JurnalEntry[]>(TEMPLATE_JOURNAL)
  const [form, setForm] = useState({ ...EMPTY_ENTRY })
  const [editId, setEditId] = useState<string | null>(null)
  const [showTemplate, setShowTemplate] = useState(true)

  const totalDebit = entries.reduce((s, e) => s + e.debit, 0)
  const totalKredit = entries.reduce((s, e) => s + e.kredit, 0)
  const balanced = Math.abs(totalDebit - totalKredit) < 0.01

  const save = () => {
    if (editId) {
      setEntries(prev => prev.map(e => e.id === editId ? { ...form, id: editId } : e))
    } else {
      setEntries(prev => [...prev, { ...form, id: Math.random().toString(36).slice(2) }])
    }
    setForm({ ...EMPTY_ENTRY })
    setEditId(null)
  }

  const del = (id: string) => setEntries(prev => prev.filter(e => e.id !== id))
  const startEdit = (e: JurnalEntry) => { setForm({ tanggal: e.tanggal, akun: e.akun, ref: e.ref, debit: e.debit, kredit: e.kredit, keterangan: e.keterangan, tahap: e.tahap }); setEditId(e.id) }

  const setF = (k: keyof typeof EMPTY_ENTRY, v: string | number) => setForm(p => ({ ...p, [k]: v }))

  const groupedTahap = entries.reduce((acc, e) => {
    if (!acc[e.tahap]) acc[e.tahap] = []
    acc[e.tahap].push(e)
    return acc
  }, {} as Record<string, JurnalEntry[]>)

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>Jurnal Akuntansi</h1>
          <p style={{ fontSize: 11, color: 'var(--text2)' }}>Template double-entry sederhana untuk seller marketplace</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: balanced ? 'var(--green)' : 'var(--red)' }}>
            {balanced ? '✓ Balanced' : '⚠ Unbalanced'}
          </span>
          <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => setShowTemplate(!showTemplate)}>
            {showTemplate ? 'Sembunyikan form' : 'Tampilkan form'}
          </button>
          <button className="btn btn-ghost" style={{ fontSize: 11, color: 'var(--red)' }} onClick={() => { if (confirm('Reset ke template?')) setEntries(TEMPLATE_JOURNAL) }}>
            Reset Template
          </button>
        </div>
      </div>

      {/* Add/edit form */}
      {showTemplate && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9, padding: '12px 14px', marginBottom: 14 }}>
          <div className="section-label" style={{ marginBottom: 10 }}>{editId ? 'Edit Jurnal' : 'Tambah Baris Jurnal'}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Tanggal</div>
              <input className="input-field input-yellow" type="date" value={form.tanggal} onChange={e => setF('tanggal', e.target.value)} />
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Akun</div>
              <select className="input-field input-yellow" value={form.akun} onChange={e => setF('akun', e.target.value)}>
                {Object.entries(COA_MAP).map(([code, name]) => (
                  <option key={code} value={code}>{code} – {name}</option>
                ))}
              </select>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Ref / No. Dokumen</div>
              <input className="input-field input-yellow" type="text" value={form.ref} onChange={e => setF('ref', e.target.value)} />
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Debit (Rp)</div>
              <input className="input-field input-yellow" type="number" min="0" value={form.debit} onChange={e => setF('debit', parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Kredit (Rp)</div>
              <input className="input-field input-yellow" type="number" min="0" value={form.kredit} onChange={e => setF('kredit', parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Tahap</div>
              <select className="input-field input-yellow" value={form.tahap} onChange={e => setF('tahap', e.target.value)}>
                <option>Saat pesanan selesai</option>
                <option>Saat payout cair</option>
                <option>Saat biaya iklan dicatat</option>
                <option>Lainnya</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Keterangan</div>
              <input className="input-field input-yellow" type="text" value={form.keterangan} onChange={e => setF('keterangan', e.target.value)} />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" onClick={save}>{editId ? 'Update' : '+ Tambah Baris'}</button>
              {editId && <button className="btn btn-ghost" onClick={() => { setForm({ ...EMPTY_ENTRY }); setEditId(null) }}>Batal</button>}
            </div>
          </div>
        </div>
      )}

      {/* Journal table grouped by tahap */}
      {Object.entries(groupedTahap).map(([tahap, items]) => {
        const subtotalD = items.reduce((s, e) => s + e.debit, 0)
        const subtotalK = items.reduce((s, e) => s + e.kredit, 0)
        return (
          <div key={tahap} style={{ marginBottom: 14 }}>
            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px 8px 0 0', padding: '7px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)' }}>{tahap}</span>
              <span style={{ fontSize: 10, color: 'var(--text3)' }}>D: {rp(subtotalD)} | K: {rp(subtotalK)}</span>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderTop: 'none', borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Akun</th>
                    <th>Ref</th>
                    <th style={{ textAlign: 'right' }}>Debit (Rp)</th>
                    <th style={{ textAlign: 'right' }}>Kredit (Rp)</th>
                    <th>Keterangan</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(e => (
                    <tr key={e.id}>
                      <td style={{ fontSize: 11 }}>{e.tanggal}</td>
                      <td style={{ fontSize: 11 }}>
                        <span style={{ color: 'var(--text3)', marginRight: 4 }}>{e.akun}</span>
                        <span style={{ color: 'var(--text)' }}>{COA_MAP[e.akun] || e.akun}</span>
                      </td>
                      <td style={{ fontSize: 11 }}>{e.ref}</td>
                      <td className="mono" style={{ textAlign: 'right', color: e.debit > 0 ? 'var(--text)' : 'var(--text3)' }}>{rp(e.debit)}</td>
                      <td className="mono" style={{ textAlign: 'right', color: e.kredit > 0 ? 'var(--text)' : 'var(--text3)' }}>{rp(e.kredit)}</td>
                      <td style={{ fontSize: 11, color: 'var(--text2)', maxWidth: 300 }}>{e.keterangan}</td>
                      <td style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost" style={{ padding: '2px 7px', fontSize: 10 }} onClick={() => startEdit(e)}>Edit</button>
                        <button className="btn btn-danger" style={{ padding: '2px 7px', fontSize: 10 }} onClick={() => del(e.id)}>×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}

      {/* Balance summary */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', display: 'flex', gap: 20, alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)' }}>Total Jurnal</span>
        <span style={{ fontSize: 12, fontFamily: 'DM Mono, monospace', color: 'var(--text)' }}>Debit: {rp(totalDebit)}</span>
        <span style={{ fontSize: 12, fontFamily: 'DM Mono, monospace', color: 'var(--text)' }}>Kredit: {rp(totalKredit)}</span>
        <span className={`badge ${balanced ? 'badge-green' : 'badge-red'}`} style={{ marginLeft: 'auto' }}>
          {balanced ? '✓ Balanced' : '⚠ Selisih: ' + rp(Math.abs(totalDebit - totalKredit))}
        </span>
      </div>

      <div style={{ marginTop: 8, fontSize: 10, color: 'var(--text3)', lineHeight: 1.7 }}>
        💡 Contoh di atas adalah template sederhana. Anda bisa memilih cash basis atau accrual, asal konsisten tiap bulan.
      </div>
    </div>
  )
}
