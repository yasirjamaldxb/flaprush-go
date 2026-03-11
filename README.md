# FlapRush Go

A fast, mobile-friendly tap arcade game built with Phaser 3 and Vite. Fly through pipes, beat your high score, and submit global scores to Supabase.

## Features

- Tap/click/space flight controls with smooth gravity physics
- Procedural pipe generation with simple tap-to-fly gameplay
- Score + local high score persistence
- Unlockable bird looks every 10 high-score points
- Pipe speed increases every 5 points
- Game over scene with restart/menu and automatic leaderboard submission
- Procedural placeholder visuals and Web Audio sound effects
- Supabase leaderboard integration
- Monetization-ready ad hooks
- Responsive portrait-friendly layout optimized for mobile browsers

## Project Structure

```text
public/
  assets/
    og-image.svg
src/
  components/
    PipeManager.js
    ScoreManager.js
  scenes/
    BootScene.js
    PlayScene.js
    GameOverScene.js
  services/
    adsService.js
    soundService.js
    storageService.js
    supabaseService.js
  gameConfig.js
  main.js
  styles.css
index.html
```

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open the local URL shown by Vite (usually `http://localhost:5173`).

## Build + Preview

```bash
npm run build
npm run preview
```

## Supabase Leaderboard Setup

1. Copy `.env.example` to `.env` and set values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
VITE_SUPABASE_TABLE=leaderboard_scores
```

2. In Supabase SQL editor, create table:

```sql
create table if not exists public.leaderboard_scores (
  id bigserial primary key,
  player_name text not null check (char_length(player_name) between 1 and 16),
  score integer not null check (score >= 0),
  mode text not null default 'classic' check (mode in ('classic', 'daily')),
  created_at timestamptz not null default now()
);

alter table public.leaderboard_scores enable row level security;

create policy "allow insert scores"
on public.leaderboard_scores
for insert
with check (true);

create policy "allow read scores"
on public.leaderboard_scores
for select
using (true);
```

If env vars are missing, the game still runs and stores only local high score.

## Deploy to Vercel

1. Push this project to a Git repo.
2. Import repo in Vercel.
3. Add environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, optional `VITE_SUPABASE_TABLE`).
4. Deploy.

Build command: `npm run build`
Output directory: `dist`

## Deploy to Netlify

1. Push repo and import in Netlify.
2. Add same environment variables in Site Settings.
3. Deploy.

Build command: `npm run build`
Publish directory: `dist`

`netlify.toml` already includes SPA redirect fallback.

## Mobile Wrapping (Capacitor)

1. Build web app:

```bash
npm run build
```

2. Install Capacitor packages:

```bash
npm install @capacitor/core @capacitor/cli
npx cap init flaprush-go com.example.flaprushgo --web-dir=dist
```

3. Add platforms:

```bash
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
```

4. Sync and open native projects:

```bash
npx cap sync
npx cap open ios
npx cap open android
```

5. In Xcode/Android Studio, set app icons/splash, bundle ids, signing, and store metadata.
6. For ads later, wire `adsService.js` to AdMob SDK plugins in native wrappers.

## Controls

- Tap / Click / Space: flap
- F: toggle fullscreen

## Notes

- `window.render_game_to_text()` exposes test-friendly game state JSON.
- `window.advanceTime(ms)` advances gameplay simulation for automation checks.