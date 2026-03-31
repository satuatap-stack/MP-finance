import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey)

export type BukuKasRow = {
  id?: string
  tanggal: string
  platform: 'Shopee' | 'TikTok Shop'
  order_id?: string
  sku?: string
  qty: number
  harga_asli: number
  diskon_seller: number
  diskon_platform: number
  fee_marketplace: number
  ad_spend: number
  affiliate: number
  hpp: number
  packing_ops: number
  refund: number
  revenue_basis?: number
  laba_bersih?: number
  catatan?: string
  created_at?: string
}
