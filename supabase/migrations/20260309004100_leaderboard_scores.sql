create table if not exists public.leaderboard_scores (
  id bigserial primary key,
  player_name text not null check (char_length(player_name) between 1 and 16),
  score integer not null check (score >= 0),
  mode text not null default 'classic' check (mode in ('classic', 'daily')),
  created_at timestamptz not null default now()
);

create index if not exists leaderboard_scores_score_idx
on public.leaderboard_scores (score desc, created_at asc);

alter table public.leaderboard_scores enable row level security;

drop policy if exists "allow read scores" on public.leaderboard_scores;
create policy "allow read scores"
on public.leaderboard_scores
for select
using (true);

drop policy if exists "allow insert scores" on public.leaderboard_scores;
create policy "allow insert scores"
on public.leaderboard_scores
for insert
with check (true);
