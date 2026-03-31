'use client'
import { useState, useMemo } from 'react'
import {
  SimulatorInputs, SimulatorOutputs,
  calculate, formatRp, formatPct, formatNum,
  DEFAULT_INPUTS, SHOPEE_DEFAULTS, TIKTOK_DEFAULTS
} from '@/lib/calculator'

type Props = { platform: 'Shopee' | 'TikTok Shop' }

type InputGroup = {
  label: string
  fields: { key: keyof SimulatorInputs; label: string; unit: string; isPct?: boolean; isQty?: boolean }[]
}

const INPUT_GROUPS: InputGroup[] = [
  {
    label: 'Produk & Penjualan',
    fields: [
      { key: 'hargaAsli', label: 'Harga asli / list price per unit', unit: 'Rp/unit' },
      { key: 'qty', label: 'Qty terjual', unit: 'unit', isQty: true },
      { key: 'diskonSeller', label: 'Diskon seller total', unit: 'Rp/order' },
      { key: 'diskonPlatform', label: 'Diskon platform total', unit: 'Rp/order' },
      { key: 'buyerShipping', label: 'Buyer shipping paid', unit: 'Rp/order' },
      { key: 'salesTax', label: 'Sales tax (dalam customer payment)', unit: 'Rp/order' },
      { key: 'refund', label: 'Refund / return deduction', unit: 'Rp/order' },
      { key: 'otherDeduction', label: 'Other balance deduction', unit: 'Rp/order' },
    ]
  },
  {
    label: 'Biaya Langsung',
    fields: [
      { key: 'hpp', label: 'COGS / HPP per unit', unit: 'Rp/unit' },
      { key: 'packingCost', label: 'Packaging cost per order', unit: 'Rp/order' },
      { key: 'pickPackWarehouse', label: 'Pick-pack / warehouse per order', unit: 'Rp/order' },
      { key: 'shippingSubsidi', label: 'Shipping subsidy seller', unit: 'Rp/order' },
      { key: 'otherDirectCost', label: 'Other direct cost per order', unit: 'Rp/order' },
    ]
  },
  {
    label: 'Tarif Fee Platform',
    fields: [
      { key: 'adminFeeRate', label: 'Admin / platform commission fee %', unit: '%', isPct: true },
      { key: 'serviceFeeRate', label: 'Service / promo fee %', unit: '%', isPct: true },
      { key: 'paymentFeeRate', label: 'Payment / buyer-service fee %', unit: '%', isPct: true },
      { key: 'preorderFeeRate', label: 'Pre-order fee %', unit: '%', isPct: true },
      { key: 'orderProcessingFee', label: 'Order processing fee / order', unit: 'Rp/order' },
    ]
  },
  {
    label: 'Marketing & Iklan',
    fields: [
      { key: 'affiliateRate', label: 'Affiliate commission %', unit: '%', isPct: true },
      { key: 'adSpend', label: 'Ad spend allocated', unit: 'Rp/order' },
      { key: 'liveHostFee', label: 'Live host / creator fee allocated', unit: 'Rp/order' },
      { key: 'otherMarketingCost', label: 'Other marketing cost allocated', unit: 'Rp/order' },
    ]
  },
  {
    label: 'Data Iklan (untuk KPI)',
    fields: [
      { key: 'impressions', label: 'Impressions', unit: 'tayang', isQty: true },
      { key: 'clicks', label: 'Clicks', unit: 'klik', isQty: true },
      { key: 'pdpViews', label: 'PDP views', unit: 'view', isQty: true },
      { key: 'addsToCart', label: 'Adds to cart', unit: 'ATC', isQty: true },
      { key: 'checkoutsInitiated', label: 'Checkouts initiated', unit: 'checkout', isQty: true },
      { key: 'purchasesAttributed', label: 'Purchases attributed', unit: 'order', isQty: true },
    ]
  },
]

type OutputRow = { label: string; value: string; note?: string; style?: 'normal' | 'highlight' | 'profit' | 'warning' | 'danger' | 'section' }

function buildOutputs(o: SimulatorOutputs): { finance: OutputRow[]; ads: OutputRow[] } {
  const rp = formatRp
  const pct = formatPct
  const n = formatNum

  const isLoss = o.netProfitAfterAds < 0
  const acosOk = o.acos < o.breakEvenAcos
  const profitStyle = isLoss ? 'danger' : 'profit'

  return {
    finance: [
      { label: 'Gross list sales', value: rp(o.grossListSales), note: 'Harga × qty' },
      { label: 'Seller revenue basis', value: rp(o.sellerRevenueBasis), note: 'Sesudah diskon seller', style: 'highlight' },
      { label: 'Customer product payment', value: rp(o.customerProductPayment), note: 'Bayar produk' },
      { label: 'Customer checkout total', value: rp(o.customerCheckoutTotal), note: 'Produk + shipping' },
      { label: 'GMV (excl. tax)', value: rp(o.gmvStyleExclTax), note: 'Checkout − pajak' },
      { label: 'Ads gross revenue proxy', value: rp(o.adsGrossRevenueProxy), note: 'GMV + diskon platform' },
      { label: '─ Fee base', value: rp(o.feeBase), note: 'Basis fee', style: 'section' },
      { label: 'Admin / commission fee', value: rp(o.adminCommissionFee), note: 'Fee inti' },
      { label: 'Service / promo fee', value: rp(o.servicePromoFee), note: 'Fee program' },
      { label: 'Payment fee', value: rp(o.paymentFee), note: 'Fee payment' },
      { label: 'Pre-order fee', value: rp(o.preorderFee), note: 'Fee PO' },
      { label: 'Total marketplace fees', value: rp(o.totalMarketplaceFees), note: 'Semua fee', style: 'warning' },
      { label: 'Marketplace settlement', value: rp(o.marketplaceSettlement), note: 'Dana cair', style: 'highlight' },
      { label: '─ Biaya operasional', value: rp(o.directOperatingCost), note: 'HPP + ops', style: 'section' },
      { label: 'Non-ad marketing cost', value: rp(o.nonAdMarketingCost), note: 'Affiliate + creator' },
      { label: 'Operating profit before ads', value: rp(o.operatingProfitBeforeAds), note: 'Sisa untuk iklan', style: 'highlight' },
      { label: 'Net profit after ads', value: rp(o.netProfitAfterAds), note: 'Laba bersih', style: profitStyle },
      { label: 'Net margin', value: pct(o.netMargin), note: 'Profit %', style: profitStyle },
      { label: 'Take rate', value: pct(o.takeRate), note: 'Fee %' },
      { label: 'Payout rate', value: pct(o.payoutRate), note: 'Settlement %' },
      { label: 'Average order value', value: rp(o.averageOrderValue), note: 'Revenue / purchase' },
    ],
    ads: [
      { label: 'CTR', value: pct(o.ctr), note: 'Klik / tayang' },
      { label: 'CPC', value: rp(o.cpc), note: 'Spend / klik' },
      { label: 'CPM', value: rp(o.cpm), note: 'Per 1.000 tayang' },
      { label: 'PDP rate', value: pct(o.pdpRate), note: 'PDP / klik' },
      { label: 'ATC rate', value: pct(o.atcRate), note: 'ATC / PDP' },
      { label: 'Checkout rate', value: pct(o.checkoutRate), note: 'Checkout / ATC' },
      { label: 'CVR click → purchase', value: pct(o.cvrClickToPurchase), note: 'Purchase / klik' },
      { label: 'CVR PDP → purchase', value: pct(o.cvrPdpToPurchase), note: 'Purchase / PDP' },
      { label: 'CPA / CPO', value: rp(o.cpaCpo), note: 'Spend / purchase' },
      { label: 'ROAS (seller revenue)', value: n(o.roasSellerRevenue) + 'x', note: 'Revenue / spend', style: 'highlight' },
      { label: 'ROAS (ads gross revenue)', value: n(o.roasAdsGrossRevenue) + 'x', note: 'Gross rev / spend' },
      { label: 'ACOS', value: pct(o.acos), note: 'Spend / revenue', style: acosOk ? 'profit' : 'warning' },
      { label: 'MER', value: n(o.mer) + 'x', note: 'Revenue / marketing' },
      { label: 'Break-even ACOS', value: pct(o.breakEvenAcos), note: 'Batas ACOS', style: 'highlight' },
      { label: 'Break-even ROAS', value: n(o.breakEvenRoas) + 'x', note: 'ROAS impas', style: 'highlight' },
      { label: 'Max CPA', value: rp(o.maxCpa), note: 'Batas/order', style: 'highlight' },
      { label: 'Max CPC', value: rp(o.maxCpc), note: 'Batas/klik', style: 'highlight' },
    ]
  }
}

function styleColor(s?: string) {
  if (s === 'profit') return 'var(--green)'
  if (s === 'danger') return 'var(--red)'
  if (s === 'warning') return 'var(--amber)'
  if (s === 'highlight') return 'var(--text)'
  if (s === 'section') return 'var(--text3)'
  return 'var(--text2)'
}

export default function SimulatorUI({ platform }: Props) {
  const defaults = platform === 'Shopee' ? SHOPEE_DEFAULTS : TIKTOK_DEFAULTS
  const [inputs, setInputs] = useState<SimulatorInputs>({ ...DEFAULT_INPUTS, ...defaults })

  const outputs = useMemo(() => calculate(inputs), [inputs])
  const { finance, ads } = useMemo(() => buildOutputs(outputs), [outputs])

  const set = (key: keyof SimulatorInputs, raw: string) => {
    const val = parseFloat(raw) || 0
    setInputs(prev => ({ ...prev, [key]: val }))
  }

  const isShopee = platform === 'Shopee'
  const accentColor = isShopee ? 'var(--shopee)' : 'var(--tiktok-accent)'

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 3, height: 20, background: accentColor, borderRadius: 2 }} />
        <div>
          <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>
            Simulator {platform}
          </h1>
          <p style={{ fontSize: 11, color: 'var(--text2)' }}>
            Isi input kuning · Output dihitung otomatis
          </p>
        </div>
        <button className="btn btn-ghost" style={{ marginLeft: 'auto', fontSize: 11 }}
          onClick={() => setInputs({ ...DEFAULT_INPUTS, ...defaults })}>
          Reset
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 12 }}>
        {/* INPUT PANEL */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {INPUT_GROUPS.map(group => (
            <div key={group.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px' }}>
              <div className="section-label" style={{ marginBottom: 8 }}>{group.label}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {group.fields.map(f => {
                  const val = inputs[f.key] as number
                  const display = f.isPct ? (val * 100).toString() : val.toString()
                  return (
                    <div key={f.key} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 36px', gap: 5, alignItems: 'center' }}>
                      <label style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.3 }}>{f.label}</label>
                      <input
                        className="input-field input-yellow"
                        type="number"
                        value={display}
                        onChange={e => set(f.key, f.isPct ? String(parseFloat(e.target.value || '0') / 100) : e.target.value)}
                        step={f.isPct ? '0.1' : f.isQty ? '1' : '500'}
                        min="0"
                      />
                      <span style={{ fontSize: 10, color: 'var(--text3)', textAlign: 'right' }}>{f.unit}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* OUTPUT PANEL */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Key metrics row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {[
              { label: 'Settlement', value: formatRp(outputs.marketplaceSettlement), ok: outputs.marketplaceSettlement > 0 },
              { label: 'Net Profit', value: formatRp(outputs.netProfitAfterAds), ok: outputs.netProfitAfterAds > 0 },
              { label: 'Net Margin', value: formatPct(outputs.netMargin), ok: outputs.netMargin > 0 },
              { label: 'Take Rate', value: formatPct(outputs.takeRate), ok: outputs.takeRate < 0.15 },
            ].map(m => (
              <div key={m.label} className="metric-card">
                <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 4 }}>{m.label}</div>
                <div style={{ fontSize: 15, fontWeight: 600, fontFamily: 'DM Mono, monospace', color: m.ok ? 'var(--green)' : 'var(--red)' }}>{m.value}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {[
              { label: 'Break-even ACOS', value: formatPct(outputs.breakEvenAcos) },
              { label: 'Break-even ROAS', value: formatNum(outputs.breakEvenRoas) + 'x' },
              { label: 'Max CPA', value: formatRp(outputs.maxCpa) },
              { label: 'Max CPC', value: formatRp(outputs.maxCpc) },
            ].map(m => (
              <div key={m.label} className="metric-card">
                <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 4 }}>{m.label}</div>
                <div style={{ fontSize: 14, fontWeight: 600, fontFamily: 'DM Mono, monospace', color: 'var(--accent)' }}>{m.value}</div>
              </div>
            ))}
          </div>

          {/* Output tables side by side */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {/* Finance output */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', background: 'var(--surface2)' }}>
                <span className="section-label">Output Keuangan</span>
              </div>
              <table className="data-table">
                <tbody>
                  {finance.map((row, i) => (
                    <tr key={i}>
                      <td style={{ color: row.style === 'section' ? 'var(--text3)' : 'var(--text2)', fontSize: 11 }}>{row.label}</td>
                      <td className="mono" style={{ textAlign: 'right', color: styleColor(row.style), fontWeight: ['profit','danger','highlight'].includes(row.style || '') ? 500 : 400 }}>
                        {row.value}
                      </td>
                      <td style={{ color: 'var(--text3)', fontSize: 10, whiteSpace: 'nowrap' }}>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Ads output */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', background: 'var(--surface2)' }}>
                <span className="section-label">Output Iklan / KPI</span>
              </div>
              <table className="data-table">
                <tbody>
                  {ads.map((row, i) => (
                    <tr key={i}>
                      <td style={{ color: 'var(--text2)', fontSize: 11 }}>{row.label}</td>
                      <td className="mono" style={{ textAlign: 'right', color: styleColor(row.style), fontWeight: ['profit','danger','highlight'].includes(row.style || '') ? 500 : 400 }}>
                        {row.value}
                      </td>
                      <td style={{ color: 'var(--text3)', fontSize: 10, whiteSpace: 'nowrap' }}>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Warning */}
          <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 7, padding: '8px 12px', fontSize: 11, color: 'var(--text2)', lineHeight: 1.6 }}>
            <span style={{ color: 'var(--amber)', fontWeight: 600 }}>⚠ Catatan: </span>
            Settlement positif tidak otomatis berarti order untung. Profit riil baru terlihat setelah HPP, packing, creator, affiliate, dan ads dimasukkan.
            Tarif fee berubah menurut kategori, status toko, dan program — gunakan Seller Center Anda sebagai sumber final.
          </div>
        </div>
      </div>
    </div>
  )
}
