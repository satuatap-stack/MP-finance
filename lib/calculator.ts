export type SimulatorInputs = {
  hargaAsli: number
  qty: number
  diskonSeller: number
  diskonPlatform: number
  buyerShipping: number
  salesTax: number
  refund: number
  otherDeduction: number
  hpp: number
  packingCost: number
  pickPackWarehouse: number
  shippingSubsidi: number
  otherDirectCost: number
  adminFeeRate: number
  serviceFeeRate: number
  paymentFeeRate: number
  preorderFeeRate: number
  orderProcessingFee: number
  affiliateRate: number
  adSpend: number
  liveHostFee: number
  otherMarketingCost: number
  impressions: number
  clicks: number
  pdpViews: number
  addsToCart: number
  checkoutsInitiated: number
  purchasesAttributed: number
}

export type SimulatorOutputs = {
  grossListSales: number
  sellerRevenueBasis: number
  customerProductPayment: number
  customerCheckoutTotal: number
  gmvStyleExclTax: number
  adsGrossRevenueProxy: number
  feeBase: number
  adminCommissionFee: number
  servicePromoFee: number
  paymentFee: number
  preorderFee: number
  totalMarketplaceFees: number
  marketplaceSettlement: number
  directOperatingCost: number
  nonAdMarketingCost: number
  operatingProfitBeforeAds: number
  netProfitAfterAds: number
  netMargin: number
  takeRate: number
  payoutRate: number
  averageOrderValue: number
  ctr: number
  cpc: number
  cpm: number
  pdpRate: number
  atcRate: number
  checkoutRate: number
  cvrClickToPurchase: number
  cvrPdpToPurchase: number
  cpaCpo: number
  roasSellerRevenue: number
  roasAdsGrossRevenue: number
  acos: number
  mer: number
  breakEvenAcos: number
  breakEvenRoas: number
  maxCpa: number
  maxCpc: number
}

const safe = (n: number, d = 0) => (isFinite(n) && !isNaN(n) ? n : d)
const safeDiv = (a: number, b: number) => (b !== 0 ? a / b : 0)

export function calculate(inputs: SimulatorInputs): SimulatorOutputs {
  const {
    hargaAsli, qty, diskonSeller, diskonPlatform, buyerShipping, salesTax,
    refund, otherDeduction, hpp, packingCost, pickPackWarehouse, shippingSubsidi,
    otherDirectCost, adminFeeRate, serviceFeeRate, paymentFeeRate, preorderFeeRate,
    orderProcessingFee, affiliateRate, adSpend, liveHostFee, otherMarketingCost,
    impressions, clicks, pdpViews, addsToCart, checkoutsInitiated, purchasesAttributed
  } = inputs

  const grossListSales = hargaAsli * qty
  const sellerRevenueBasis = grossListSales - diskonSeller
  const customerProductPayment = grossListSales - diskonSeller - diskonPlatform
  const customerCheckoutTotal = customerProductPayment + buyerShipping
  const gmvStyleExclTax = customerCheckoutTotal - salesTax
  const adsGrossRevenueProxy = gmvStyleExclTax + diskonPlatform

  const feeBase = sellerRevenueBasis
  const adminCommissionFee = feeBase * adminFeeRate
  const servicePromoFee = feeBase * serviceFeeRate
  const paymentFee = feeBase * paymentFeeRate
  const preorderFee = feeBase * preorderFeeRate
  const totalMarketplaceFees = adminCommissionFee + servicePromoFee + paymentFee + preorderFee + orderProcessingFee
  const marketplaceSettlement = sellerRevenueBasis - totalMarketplaceFees - refund - otherDeduction

  const directOperatingCost = (hpp * qty) + packingCost + pickPackWarehouse + shippingSubsidi + otherDirectCost
  const affiliateCost = sellerRevenueBasis * affiliateRate
  const nonAdMarketingCost = affiliateCost + liveHostFee + otherMarketingCost

  const operatingProfitBeforeAds = marketplaceSettlement - directOperatingCost - nonAdMarketingCost
  const netProfitAfterAds = operatingProfitBeforeAds - adSpend

  const netMargin = safe(safeDiv(netProfitAfterAds, sellerRevenueBasis))
  const takeRate = safe(safeDiv(totalMarketplaceFees, sellerRevenueBasis))
  const payoutRate = safe(safeDiv(marketplaceSettlement, sellerRevenueBasis))
  const totalMarketingSpend = adSpend + nonAdMarketingCost
  const averageOrderValue = safe(safeDiv(sellerRevenueBasis, purchasesAttributed || 1))

  const ctr = safe(safeDiv(clicks, impressions))
  const cpc = safe(safeDiv(adSpend, clicks))
  const cpm = safe(safeDiv(adSpend, impressions) * 1000)
  const pdpRate = safe(safeDiv(pdpViews, clicks))
  const atcRate = safe(safeDiv(addsToCart, pdpViews))
  const checkoutRate = safe(safeDiv(checkoutsInitiated, addsToCart))
  const cvrClickToPurchase = safe(safeDiv(purchasesAttributed, clicks))
  const cvrPdpToPurchase = safe(safeDiv(purchasesAttributed, pdpViews))
  const cpaCpo = safe(safeDiv(adSpend, purchasesAttributed))
  const roasSellerRevenue = safe(safeDiv(sellerRevenueBasis, adSpend))
  const roasAdsGrossRevenue = safe(safeDiv(adsGrossRevenueProxy, adSpend))
  const acos = safe(safeDiv(adSpend, sellerRevenueBasis))
  const mer = safe(safeDiv(sellerRevenueBasis, totalMarketingSpend))
  const breakEvenAcos = safe(safeDiv(operatingProfitBeforeAds, sellerRevenueBasis))
  const breakEvenRoas = safe(safeDiv(sellerRevenueBasis, operatingProfitBeforeAds))
  const maxCpa = safe(safeDiv(operatingProfitBeforeAds, purchasesAttributed || 1))
  const maxCpc = safe(safeDiv(operatingProfitBeforeAds, clicks || 1))

  return {
    grossListSales, sellerRevenueBasis, customerProductPayment, customerCheckoutTotal,
    gmvStyleExclTax, adsGrossRevenueProxy, feeBase, adminCommissionFee, servicePromoFee,
    paymentFee, preorderFee, totalMarketplaceFees, marketplaceSettlement, directOperatingCost,
    nonAdMarketingCost, operatingProfitBeforeAds, netProfitAfterAds, netMargin, takeRate,
    payoutRate, averageOrderValue, ctr, cpc, cpm, pdpRate, atcRate, checkoutRate,
    cvrClickToPurchase, cvrPdpToPurchase, cpaCpo, roasSellerRevenue, roasAdsGrossRevenue,
    acos, mer, breakEvenAcos, breakEvenRoas, maxCpa, maxCpc
  }
}

export const SHOPEE_DEFAULTS: Partial<SimulatorInputs> = {
  adminFeeRate: 0.08,
  serviceFeeRate: 0.03,
  paymentFeeRate: 0,
  preorderFeeRate: 0,
  orderProcessingFee: 1250,
}

export const TIKTOK_DEFAULTS: Partial<SimulatorInputs> = {
  adminFeeRate: 0.06,
  serviceFeeRate: 0,
  paymentFeeRate: 0,
  preorderFeeRate: 0,
  orderProcessingFee: 1250,
}

export const DEFAULT_INPUTS: SimulatorInputs = {
  hargaAsli: 100000,
  qty: 1,
  diskonSeller: 10000,
  diskonPlatform: 5000,
  buyerShipping: 10000,
  salesTax: 0,
  refund: 0,
  otherDeduction: 0,
  hpp: 50000,
  packingCost: 3000,
  pickPackWarehouse: 2000,
  shippingSubsidi: 0,
  otherDirectCost: 0,
  adminFeeRate: 0.08,
  serviceFeeRate: 0.03,
  paymentFeeRate: 0,
  preorderFeeRate: 0,
  orderProcessingFee: 1250,
  affiliateRate: 0,
  adSpend: 15000,
  liveHostFee: 0,
  otherMarketingCost: 0,
  impressions: 5000,
  clicks: 150,
  pdpViews: 120,
  addsToCart: 25,
  checkoutsInitiated: 10,
  purchasesAttributed: 3,
}

export function formatRp(val: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

export function formatPct(val: number): string {
  return (val * 100).toFixed(2) + '%'
}

export function formatNum(val: number, decimals = 2): string {
  return val.toFixed(decimals)
}
