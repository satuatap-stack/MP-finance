'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase, BukuKasRow } from '@/lib/supabase'

const EMPTY: Omit<BukuKasRow, 'id' | 'revenue_basis' | 'laba_bersih' | 'created_at'> = {
  tanggal: new Date().toISOString().split('T')[0],
  platform: 'Shopee',
  order_id: '',
  sku: '',
  qty: 1,
  harga_asli: 0,
  diskon_seller: 0,
  diskon_platform: 0,
  fee_marketplace: 0,
  ad_spend: 0,
  affiliate: 0,
  hpp: 0,
  packing_ops: 0,
  refund: 0,
  catatan: '',
}

function calcLaba(r: Partial<BukuKasRow>) {
  const rev = (r.harga_asli || 0) * (r.qty || 1) - (r.diskon_seller || 0)
  return rev - (r.fee_marketplace || 0) - (r.ad_spend || 0) - (r.affiliate || 0)
    - (r.hpp || 0) * (r.qty || 1) - (r.packing_ops || 0) - (r.refund || 0)
}

function calcRevBasis(r: Partial<BukuKasRow>) {
  return (r.harga_asli || 0) * (r.qty || 1) - (r.diskon_seller || 0)
}

const rp = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function BukuKasPage() {
  const [rows, setRows] = useState<BukuKasRow[]>([])
  const [form, setForm] = useState({ ...EMPTY })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [useDb, setUseDb] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [filterPlatform, setFilterPlatform] = useState<'all' | 'Shopee' | 'TikTok Shop'>('all')

  // Check if Supabase is configured
  const hasSupabase = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

  const loadFromDb = useCallback(async () => {
    if (!hasSupabase) return
    setLoading(true)
    const { data } = await supabase.from('buku_kas').select('*').order('tanggal', { ascending: false }).limit(200)
    if (data) setRows(data as BukuKasRow[])
    setLoading(false)
  }, [hasSupabase])

  useEffect(() => {
    if (hasSupabase && useDb) loadFromDb()
  }, [hasSupabase, useDb, loadFromDb])

  const save = async () => {
    setSaving(true)
    const entry: BukuKasRow = { ...form }
    if (useDb && hasSupabase) {
      if (editId) {
        await supabase.from('buku_kas').update(entry).eq('id', editId)
      } else {
        await supabase.from('buku_kas').insert(entry)
      }
      await loadFromDb()
    } else {
      if (editId) {
        setRows(prev => prev.map(r => r.id === editId ? { ...entry, id: editId } : r))
      } else {
        const newRow: BukuKasRow = { ...entry, id: Math.random().toString(36).slice(2) }
        setRows(prev => [newRow, ...prev])
      }
    }
    setForm({ ...EMPTY })
    setEditId(null)
    setSaving(false)
  }

  const del = async (id: string) => {
    if (useDb && hasSupabase) {
      await supabase.from('buku_kas').delete().eq('id', id)
      await loadFromDb()
    } else {
      setRows(prev => prev.filter(r => r.id !== id))
    }
  }

  const startEdit = (r: BukuKasRow) => {
    setForm({ tanggal: r.tanggal, platform: r.platform, order_id: r.order_id || '', sku: r.sku || '', qty: r.qty, harga_asli: r.harga_asli, diskon_seller: r.diskon_seller, diskon_platform: r.diskon_platform, fee_marketplace: r.fee_marketplace, ad_spend: r.ad_spend, affiliate: r.affiliate, hpp: r.hpp, packing_ops: r.packing_ops, refund: r.refund, catatan: r.catatan || '' })
    setEditId(r.id || null)
  }

  const filtered = filterPlatform === 'all' ? rows : rows.filter(r => r.platform === filterPlatform)

  const totalRevBasis = filtered.reduce((s, r) => s + calcRevBasis(r), 0)
  const totalFee = filtered.reduce((s, r) => s + (r.fee_marketplace || 0), 0)
  const totalAds = filtered.reduce((s, r) => s + (r.ad_spend || 0), 0)
  const totalHpp = filtered.reduce((s, r) => s + (r.hpp || 0) * r.qty, 0)
  const totalLaba = filtered.reduce((s, r) => s + calcLaba(r), 0)

  const setF = (k: keyof typeof EMPTY, v: string | number) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div>
      <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>Buku Kas / Transaksi Harian</h1>
          <p style={{ fontSize: 11, color: 'var(--text2)' }}>Isi per order, per hari, atau per SKU</p>
        </div>
        {hasSupabase && (
          <label style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text2)', cursor: 'pointer' }}>
            <input type="checkbox" checked={useDb} onChange={e => setUseDb(e.target.checked)} />
            Simpan ke database
          </label>
        )}
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 14 }}>
        {[
          { label: 'Revenue Basis', val: rp(totalRevBasis), color: 'var(--text)' },
          { label: 'Fee Marketplace', val: rp(totalFee), color: 'var(--amber)' },
          { label: 'Ad Spend', val: rp(totalAds), color: 'var(--amber)' },
          { label: 'HPP Total', val: rp(totalHpp), color: 'var(--amber)' },
          { label: 'Total Laba', val: rp(totalLaba), color: totalLaba >= 0 ? 'var(--green)' : 'var(--red)' },
        ].map(m => (
          <div key={m.label} className="metric-card">
            <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>{m.label}</div>
            <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'DM Mono, monospace', color: m.color }}>{m.val}</div>
          </div>
        ))}
      </div>

      {/* Form */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9, padding: '12px 14px', marginBottom: 12 }}>
        <div className="section-label" style={{ marginBottom: 10 }}>{editId ? 'Edit Transaksi' : 'Tambah Transaksi'}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
          {[
            { k: 'tanggal', label: 'Tanggal', type: 'date' },
            { k: 'order_id', label: 'Order ID / Batch', type: 'text' },
            { k: 'sku', label: 'SKU / Catatan', type: 'text' },
          ].map(f => (
            <div key={f.k}>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>{f.label}</div>
              <input className="input-field input-yellow" type={f.type}
                value={(form as Record<string, unknown>)[f.k] as string}
                onChange={e => setF(f.k as keyof typeof EMPTY, e.target.value)} />
            </div>
          ))}
          <div>
            <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Platform</div>
            <select className="input-field input-yellow" value={form.platform}
              onChange={e => setF('platform', e.target.value as 'Shopee' | 'TikTok Shop')}>
              <option value="Shopee">Shopee</option>
              <option value="TikTok Shop">TikTok Shop</option>
            </select>
          </div>
          {[
            { k: 'qty', label: 'Qty' },
            { k: 'harga_asli', label: 'Harga Asli/Unit (Rp)' },
            { k: 'diskon_seller', label: 'Diskon Seller (Rp)' },
            { k: 'diskon_platform', label: 'Diskon Platform (Rp)' },
            { k: 'fee_marketplace', label: 'Fee Marketplace (Rp)' },
            { k: 'ad_spend', label: 'Ad Spend (Rp)' },
            { k: 'affiliate', label: 'Affiliate (Rp)' },
            { k: 'hpp', label: 'HPP/Unit (Rp)' },
            { k: 'packing_ops', label: 'Packing+Ops (Rp)' },
            { k: 'refund', label: 'Refund (Rp)' },
          ].map(f => (
            <div key={f.k}>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>{f.label}</div>
              <input className="input-field input-yellow" type="number" min="0"
                value={(form as Record<string, unknown>)[f.k] as number}
                onChange={e => setF(f.k as keyof typeof EMPTY, parseFloat(e.target.value) || 0)} />
            </div>
          ))}
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>Catatan</div>
            <input className="input-field input-yellow" type="text"
              value={form.catatan || ''} onChange={e => setF('catatan', e.target.value)} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, alignItems: 'center', paddingTop: 4 }}>
            <div style={{ fontSize: 11, color: 'var(--text2)' }}>
              Preview laba: <span style={{ fontFamily: 'DM Mono', fontWeight: 600, color: calcLaba(form) >= 0 ? 'var(--green)' : 'var(--red)' }}>{rp(calcLaba(form))}</span>
            </div>
            <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={save} disabled={saving}>
              {saving ? 'Menyimpan...' : editId ? 'Update' : '+ Simpan'}
            </button>
            {editId && (
              <button className="btn btn-ghost" onClick={() => { setForm({ ...EMPTY }); setEditId(null) }}>Batal</button>
            )}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 8, alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--text3)' }}>Filter:</span>
        {(['all', 'Shopee', 'TikTok Shop'] as const).map(p => (
          <button key={p} className="btn btn-ghost"
            style={{ fontSize: 11, padding: '4px 10px', background: filterPlatform === p ? 'var(--surface2)' : undefined, color: filterPlatform === p ? 'var(--text)' : 'var(--text2)' }}
            onClick={() => setFilterPlatform(p)}>
            {p === 'all' ? 'Semua' : p}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text3)' }}>{filtered.length} transaksi</span>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Platform</th>
                <th>Order / SKU</th>
                <th style={{ textAlign: 'right' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Rev Basis</th>
                <th style={{ textAlign: 'right' }}>Fee Mktp</th>
                <th style={{ textAlign: 'right' }}>Ad Spend</th>
                <th style={{ textAlign: 'right' }}>HPP</th>
                <th style={{ textAlign: 'right' }}>Refund</th>
                <th style={{ textAlign: 'right' }}>Laba Bersih</th>
                <th style={{ textAlign: 'right' }}>Margin</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={12} style={{ textAlign: 'center', color: 'var(--text3)', padding: 20 }}>Memuat...</td></tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={12} style={{ textAlign: 'center', color: 'var(--text3)', padding: 20 }}>Belum ada transaksi. Tambahkan di atas.</td></tr>
              )}
              {filtered.map(r => {
                const laba = calcLaba(r)
                const rev = calcRevBasis(r)
                const margin = rev > 0 ? laba / rev : 0
                return (
                  <tr key={r.id}>
                    <td style={{ fontSize: 11 }}>{r.tanggal}</td>
                    <td><span className={`badge ${r.platform === 'Shopee' ? 'badge-shopee' : 'badge-tiktok'}`}>{r.platform}</span></td>
                    <td style={{ fontSize: 11 }}>
                      {r.order_id && <span style={{ color: 'var(--text)' }}>{r.order_id}</span>}
                      {r.sku && <span style={{ color: 'var(--text3)', marginLeft: 4 }}>{r.sku}</span>}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>{r.qty}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{rp(rev)}</td>
                    <td className="mono" style={{ textAlign: 'right', color: 'var(--amber)' }}>{rp(r.fee_marketplace)}</td>
                    <td className="mono" style={{ textAlign: 'right', color: 'var(--amber)' }}>{rp(r.ad_spend)}</td>
                    <td className="mono" style={{ textAlign: 'right', color: 'var(--amber)' }}>{rp(r.hpp * r.qty)}</td>
                    <td className="mono" style={{ textAlign: 'right', color: r.refund > 0 ? 'var(--red)' : 'var(--text3)' }}>{rp(r.refund)}</td>
                    <td className="mono" style={{ textAlign: 'right', color: laba >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 500 }}>{rp(laba)}</td>
                    <td className="mono" style={{ textAlign: 'right', color: margin >= 0 ? 'var(--green)' : 'var(--red)', fontSize: 11 }}>{(margin * 100).toFixed(1)}%</td>
                    <td style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost" style={{ padding: '2px 8px', fontSize: 10 }} onClick={() => startEdit(r)}>Edit</button>
                      <button className="btn btn-danger" style={{ padding: '2px 8px', fontSize: 10 }} onClick={() => del(r.id!)}>×</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            {filtered.length > 0 && (
              <tfoot>
                <tr style={{ background: 'var(--surface2)' }}>
                  <td colSpan={4} style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)', padding: '7px 10px' }}>TOTAL ({filtered.length} transaksi)</td>
                  <td className="mono" style={{ textAlign: 'right', fontWeight: 600, color: 'var(--text)' }}>{rp(totalRevBasis)}</td>
                  <td className="mono" style={{ textAlign: 'right', color: 'var(--amber)', fontWeight: 600 }}>{rp(totalFee)}</td>
                  <td className="mono" style={{ textAlign: 'right', color: 'var(--amber)', fontWeight: 600 }}>{rp(totalAds)}</td>
                  <td className="mono" style={{ textAlign: 'right', color: 'var(--amber)', fontWeight: 600 }}>{rp(totalHpp)}</td>
                  <td></td>
                  <td className="mono" style={{ textAlign: 'right', fontWeight: 700, color: totalLaba >= 0 ? 'var(--green)' : 'var(--red)' }}>{rp(totalLaba)}</td>
                  <td className="mono" style={{ textAlign: 'right', fontWeight: 600, color: totalLaba >= 0 ? 'var(--green)' : 'var(--red)', fontSize: 11 }}>
                    {totalRevBasis > 0 ? ((totalLaba / totalRevBasis) * 100).toFixed(1) + '%' : '—'}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
      {!hasSupabase && (
        <div style={{ marginTop: 8, fontSize: 10, color: 'var(--text3)', lineHeight: 1.6 }}>
          💡 Data disimpan di browser saja (tidak permanen). Untuk penyimpanan permanen, tambahkan <code style={{ background: 'var(--surface2)', padding: '0 4px', borderRadius: 3 }}>NEXT_PUBLIC_SUPABASE_URL</code> dan <code style={{ background: 'var(--surface2)', padding: '0 4px', borderRadius: 3 }}>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di environment variables Vercel, lalu jalankan <code style={{ background: 'var(--surface2)', padding: '0 4px', borderRadius: 3 }}>supabase-schema.sql</code> di Supabase SQL editor.
        </div>
      )}
    </div>
  )
}
