-- Marketplace Finance Master - Supabase Schema
-- Run this in your Supabase SQL editor

-- Buku Kas (Cash Book / Transaction Log)
create table if not exists buku_kas (
  id uuid default gen_random_uuid() primary key,
  tanggal date not null,
  platform text not null check (platform in ('Shopee', 'TikTok Shop')),
  order_id text,
  sku text,
  qty integer default 1,
  harga_asli numeric default 0,
  diskon_seller numeric default 0,
  diskon_platform numeric default 0,
  revenue_basis numeric generated always as (harga_asli * qty - diskon_seller) stored,
  fee_marketplace numeric default 0,
  ad_spend numeric default 0,
  affiliate numeric default 0,
  hpp numeric default 0,
  packing_ops numeric default 0,
  refund numeric default 0,
  laba_bersih numeric generated always as (
    (harga_asli * qty - diskon_seller) - fee_marketplace - ad_spend - affiliate - hpp - packing_ops - refund
  ) stored,
  catatan text,
  created_at timestamptz default now()
);

-- Simulator presets (saved scenarios)
create table if not exists simulator_presets (
  id uuid default gen_random_uuid() primary key,
  nama text not null,
  platform text not null check (platform in ('Shopee', 'TikTok Shop')),
  inputs jsonb not null,
  created_at timestamptz default now()
);

-- Enable RLS (Row Level Security) - open access for now, customize as needed
alter table buku_kas enable row level security;
alter table simulator_presets enable row level security;

create policy "Allow all" on buku_kas for all using (true) with check (true);
create policy "Allow all" on simulator_presets for all using (true) with check (true);
