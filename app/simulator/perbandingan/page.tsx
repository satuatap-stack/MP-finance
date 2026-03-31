'use client'
import { useState, useMemo } from 'react'
import {
  SimulatorInputs, calculate, formatRp, formatPct, formatNum,
  DEFAULT_INPUTS, SHOPEE_DEFAULTS, TIKTOK_DEFAULTS
} from '@/lib/calculator'

const COMPARE_ROWS: { key: string; label: string; format: 'rp' | 'pct' | 'x'; higherBetter: boolean }[] = [
  { key: 'sellerRevenueBasis', label: 'Seller revenue basis', format: 'rp', higherBetter: true },
  { key: 'marketplaceSettlement', label: 'Marketplace settlement', format: 'rp', higherBetter: true },
  { key: 'totalMarketplaceFees', label: 'Total marketplace fees', format: 'rp', higherBetter: false },
  { key: 'directOperatingCost', label: 'Direct operating cost', format: 'rp', higherBetter: false },
  { key: 'nonAdMarketingCost', label: 'Non-ad marketing cost', format: 'rp', higherBetter: false },
  { key: 'operatingProfitBeforeAds', label: 'Operating profit before ads', format: 'rp', higherBetter: true },
  { key: 'netProfitAfterAds', label: 'Net profit after ads', format: 'rp', higherBetter: true },
  { key: 'netMargin', label: 'Net margin', format: 'pct', higherBetter: true },
  { key: 'takeRate', label: 'Take rate', format: 'pct', higherBetter: false },
  { key: 'payoutRate', label: 'Payout rate', format: 'pct', higherBetter: true },
  { key: 'roasSellerRevenue', label: 'ROAS seller revenue', format: 'x', higherBetter: true },
  { key: 'acos', label: 'ACOS', format: 'pct', higherBetter: false },
  { key: 'breakEvenAcos', label: 'Break-even ACOS', format: 'pct', higherBetter: true },
  { key: 'breakEvenRoas', label: 'Break-even ROAS', format: 'x', higherBetter: false },
  { key: 'maxCpa', label: 'Max CPA', format: 'rp', higherBetter: true },
  { key: 'maxCpc', label: 'Max CPC', format: 'rp', higherBetter: true },
]

function fmt(val: number, format: 'rp' | 'pct' | 'x') {
  if (format === 'rp') return formatRp(val)
  if (format === 'pct') return formatPct(val)
  return formatNum(val) + 'x'
}

type InputKey = keyof SimulatorInputs

const SHARED_INPUTS: { key: InputKey; label: string; unit: string; isPct?: boolean }[] = [
  { key: 'hargaAsli', label: 'Harga asli per unit', unit: 'Rp' },
  { key: 'qty', label: 'Qty terjual', unit: 'unit' },
  { key: 'diskonSeller', label: 'Diskon seller', unit: 'Rp' },
  { key: 'diskonPlatform', label: 'Diskon platform', unit: 'Rp' },
  { key: 'hpp', label: 'HPP per unit', unit: 'Rp' },
  { key: 'packingCost', label: 'Packing cost', unit: 'Rp' },
  { key: 'pickPackWarehouse', label: 'Pick-pack / warehouse', unit: 'Rp' },
  { key: 'adSpend', label: 'Ad spend', unit: 'Rp' },
  { key: 'affiliateRate', label: 'Affiliate %', unit: '%', isPct: true },
  { key: 'impressions', label: 'Impressions', unit: '' },
  { key: 'clicks', label: 'Clicks', unit: '' },
  { key: 'purchasesAttributed', label: 'Purchases', unit: '' },
]

export default function PerbandinganPage() {
  const [shared, setShared] = useState<SimulatorInputs>({ ...DEFAULT_INPUTS })
  const [shopeeExtra, setShopeeExtra] = useState<Partial<SimulatorInputs>>(SHOPEE_DEFAULTS)
  const [tiktokExtra, setTiktokExtra] = useState<Partial<SimulatorInputs>>(TIKTOK_DEFAULTS)

  const shopeeInputs = useMemo(() => ({ ...shared, ...shopeeExtra }), [shared, shopeeExtra])
  const tiktokInputs = useMemo(() => ({ ...shared, ...tiktokExtra }), [shared, tiktokExtra])

  const shopeeOut = useMemo(() => calculate(shopeeInputs), [shopeeInputs])
  const tiktokOut = useMemo(() => calculate(tiktokInputs), [tiktokInputs])

  const setSharedVal = (key: InputKey, raw: string, isPct?: boolean) => {
    const val = parseFloat(raw) || 0
    setShared(p => ({ ...p, [key]: isPct ? val / 100 : val }))
  }

  const feeInputs = [
    { key: 'adminFeeRate' as InputKey, label: 'Admin fee %', state: shopeeExtra, setState: setShopeeExtra },
    { key: 'adminFeeRate' as InputKey, label: 'Commission fee %', state: tiktokExtra, setState: setTiktokExtra },
  ]

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>Perbandingan Skenario</h1>
        <p style={{ fontSize: 11, color: 'var(--text2)' }}>Bandingkan profit & efisiensi Shopee vs TikTok Shop dengan input yang sama</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 12 }}>
        {/* Input panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Shared inputs */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px' }}>
            <div className="section-label" style={{ marginBottom: 8 }}>Input Bersama</div>
            {SHARED_INPUTS.map(f => (
              <div key={f.key} style={{ display: 'grid', gridTemplateColumns: '1fr 72px', gap: 6, marginBottom: 5, alignItems: 'center' }}>
                <label style={{ fontSize: 11, color: 'var(--text2)' }}>{f.label}</label>
                <input className="input-field input-yellow"
                  type="number" min="0"
                  value={f.isPct ? ((shared[f.key] as number) * 100).toString() : (shared[f.key] as number).toString()}
                  onChange={e => setSharedVal(f.key, e.target.value, f.isPct)}
                />
              </div>
            ))}
          </div>

          {/* Platform-specific fee */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px' }}>
            <div className="section-label" style={{ marginBottom: 8 }}>Tarif Fee Platform</div>
            {[
              { label: 'Shopee admin fee %', val: (shopeeExtra.adminFeeRate || 0) * 100, onChange: (v: string) => setShopeeExtra(p => ({ ...p, adminFeeRate: parseFloat(v) / 100 })) },
              { label: 'Shopee service fee %', val: (shopeeExtra.serviceFeeRate || 0) * 100, onChange: (v: string) => setShopeeExtra(p => ({ ...p, serviceFeeRate: parseFloat(v) / 100 })) },
              { label: 'TikTok commission %', val: (tiktokExtra.adminFeeRate || 0) * 100, onChange: (v: string) => setTiktokExtra(p => ({ ...p, adminFeeRate: parseFloat(v) / 100 })) },
              { label: 'TikTok service fee %', val: (tiktokExtra.serviceFeeRate || 0) * 100, onChange: (v: string) => setTiktokExtra(p => ({ ...p, serviceFeeRate: parseFloat(v) / 100 })) },
            ].map(f => (
              <div key={f.label} style={{ display: 'grid', gridTemplateColumns: '1fr 72px', gap: 6, marginBottom: 5, alignItems: 'center' }}>
                <label style={{ fontSize: 11, color: 'var(--text2)' }}>{f.label}</label>
                <input className="input-field input-yellow" type="number" min="0" step="0.1"
                  value={f.val.toString()} onChange={e => f.onChange(e.target.value)} />
              </div>
            ))}
          </div>
        </div>

        {/* Comparison table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Hero cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { platform: 'Shopee', out: shopeeOut, color: 'var(--shopee)' },
              { platform: 'TikTok Shop', out: tiktokOut, color: 'var(--tiktok-accent)' },
            ].map(({ platform, out, color }) => (
              <div key={platform} style={{ background: 'var(--surface)', border: `1px solid var(--border)`, borderRadius: 9, padding: '12px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <div style={{ width: 3, height: 14, background: color, borderRadius: 2 }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{platform}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {[
                    { label: 'Net Profit', val: formatRp(out.netProfitAfterAds), ok: out.netProfitAfterAds > 0 },
                    { label: 'Net Margin', val: formatPct(out.netMargin), ok: out.netMargin > 0 },
                    { label: 'Settlement', val: formatRp(out.marketplaceSettlement), ok: true },
                    { label: 'Take Rate', val: formatPct(out.takeRate), ok: out.takeRate < 0.12 },
                  ].map(m => (
                    <div key={m.label}>
                      <div style={{ fontSize: 9, color: 'var(--text3)', marginBottom: 2 }}>{m.label}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'DM Mono, monospace', color: m.ok ? color : 'var(--red)' }}>{m.val}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Full comparison table */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Metrik</th>
                  <th style={{ textAlign: 'right', color: '#ee4d2d' }}>Shopee</th>
                  <th style={{ textAlign: 'right', color: '#fe2c55' }}>TikTok Shop</th>
                  <th style={{ textAlign: 'right' }}>Selisih (TTS − SHP)</th>
                  <th>Lebih Baik</th>
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map(row => {
                  const sVal = (shopeeOut as Record<string, number>)[row.key] ?? 0
                  const tVal = (tiktokOut as Record<string, number>)[row.key] ?? 0
                  const diff = tVal - sVal
                  const diffPct = Math.abs(diff) < 0.0001
                  const tiktokWins = row.higherBetter ? tVal > sVal : tVal < sVal
                  const shopeeWins = row.higherBetter ? sVal > tVal : sVal < tVal
                  const same = Math.abs(diff) < 0.001

                  return (
                    <tr key={row.key}>
                      <td style={{ fontSize: 11, color: 'var(--text2)' }}>{row.label}</td>
                      <td className="mono" style={{ textAlign: 'right', color: shopeeWins ? 'var(--green)' : 'var(--text2)' }}>{fmt(sVal, row.format)}</td>
                      <td className="mono" style={{ textAlign: 'right', color: tiktokWins ? 'var(--green)' : 'var(--text2)' }}>{fmt(tVal, row.format)}</td>
                      <td className="mono" style={{ textAlign: 'right', color: same ? 'var(--text3)' : diff > 0 === row.higherBetter ? 'var(--green)' : 'var(--red)', fontSize: 11 }}>
                        {same ? '—' : (diff > 0 ? '+' : '') + fmt(diff, row.format)}
                      </td>
                      <td>
                        {same ? <span style={{ fontSize: 10, color: 'var(--text3)' }}>Sama</span>
                          : tiktokWins ? <span className="badge badge-tiktok">TikTok Shop</span>
                          : <span className="badge badge-shopee">Shopee</span>}
                      </td>
                      <td style={{ fontSize: 10, color: 'var(--text3)', maxWidth: 180 }}>
                        {row.key === 'marketplaceSettlement' ? 'Kas yang paling cepat terasa' :
                         row.key === 'takeRate' ? 'Semakin rendah makin baik' :
                         row.key === 'netProfitAfterAds' ? 'Angka paling penting' :
                         row.key === 'breakEvenRoas' ? 'Target minimum saat scale' :
                         row.key === 'maxCpc' ? 'Batas biaya klik agar impas' : ''}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Recommendation */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 14 }}>💡</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>Rekomendasi Otomatis</div>
              <div style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.6 }}>
                {tiktokOut.netProfitAfterAds > shopeeOut.netProfitAfterAds
                  ? `TikTok Shop menghasilkan net profit lebih tinggi (${formatRp(tiktokOut.netProfitAfterAds)} vs ${formatRp(shopeeOut.netProfitAfterAds)}) dan take rate lebih rendah (${formatPct(tiktokOut.takeRate)} vs ${formatPct(shopeeOut.takeRate)}). Untuk skenario ini, pertimbangkan untuk scale budget di TikTok Shop.`
                  : shopeeOut.netProfitAfterAds > tiktokOut.netProfitAfterAds
                  ? `Shopee menghasilkan net profit lebih tinggi (${formatRp(shopeeOut.netProfitAfterAds)} vs ${formatRp(tiktokOut.netProfitAfterAds)}) untuk skenario ini. Pertimbangkan untuk scale budget di Shopee.`
                  : 'Kedua platform menghasilkan profit yang sama untuk skenario ini.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
