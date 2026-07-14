-- Run this in Supabase: Project > SQL Editor > New Query > paste > Run

create table reports (
  id uuid primary key default gen_random_uuid(),
  store text not null,
  suburb text not null,
  status text not null check (status in ('SIZZLING', 'QUEUE', 'SOLD OUT')),
  price text not null,
  onion boolean not null default true,
  reporter text not null default 'Anonymous',
  upvotes int not null default 0,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table reports enable row level security;

-- Anyone can read reports (public feed)
create policy "Anyone can view reports"
  on reports for select
  using (true);

-- Anyone can submit a report (no auth required for MVP)
create policy "Anyone can submit reports"
  on reports for insert
  with check (true);

-- Anyone can upvote (updates upvotes column only — MVP simplicity,
-- tighten this later once you add real auth to prevent vote abuse)
create policy "Anyone can update upvotes"
  on reports for update
  using (true);

-- Seed data so the feed isn't empty on first launch
insert into reports (store, suburb, status, price, onion, reporter, upvotes) values
  ('Bunnings Chullora', 'Chullora, NSW', 'SIZZLING', '$3.50', true, 'SnagScout_Barry', 28),
  ('Bunnings Marsden Park', 'Marsden Park, NSW', 'QUEUE', '$4.00', true, 'TongsOfDestiny', 11),
  ('Bunnings Alexandria', 'Alexandria, NSW', 'SOLD OUT', '—', false, 'SausageSeeker', 6);
