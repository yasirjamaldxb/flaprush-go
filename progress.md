Original prompt: Build a complete Flappy Bird-style tap arcade game for web (Phaser 3), with daily challenge mode, unlockable skins, rage mode, Supabase leaderboard, ad placeholders, mobile optimization, SEO metadata, and deploy-ready setup for Vercel/Netlify plus Capacitor wrap guidance.

Progress log:
- Initialized project scaffold with Vite + Phaser + Supabase client.
- Added game constants, global style, SEO metadata, and OG image.
- Implemented BootScene, PlayScene, GameOverScene.
- Implemented pipe generation, scoring/high-score persistence, daily challenge RNG, skin unlocks, rage speed scaling.
- Added ad placeholder service (interstitial/rewarded/remove-ads flag).
- Added sound service (generated procedural SFX via Web Audio).
- Added Supabase leaderboard service + graceful fallback when not configured.
- Added deployment files (.env.example, netlify.toml, vercel.json).

TODO / next-agent notes:
- Run npm install/build and validate Playwright loop screenshots + state output.
- If needed, tune difficulty constants (gap, gravity, speed) after gameplay test.
- Validate leaderboard table schema against README SQL and adjust column names only if user schema differs.
- Installed dependencies and validated production build locally (`npm run build` passes).
- Ran Playwright automation loop with screenshots + state output.
- Fixed headless render issue by forcing Phaser canvas renderer for reliable captures.
- Verified menu -> gameplay -> game over transitions with screenshots and render state.
- Deployed to Vercel production via CLI.

Latest deploy:
- Inspect URL: https://vercel.com/yasirs-projects-21eab07e/tap-bird-fly-arcade/E34umKY6i4rrLo69PC5WYyTdM22E
- Production URL: https://tap-bird-fly-arcade-c5uuj9sxw-yasirs-projects-21eab07e.vercel.app
- Alias URL: https://tap-bird-fly-arcade.vercel.app
- Linked Supabase CLI to project ref `ilgjvpohowjftndwxdvh` (snapcalories).
- Added and pushed migration `20260309004100_leaderboard_scores.sql` to remote DB.
- Added local `.env` with Supabase URL/anon/table for immediate local leaderboard use.
- Added Vercel production env vars `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_TABLE` via CLI and redeployed.
- Updated art/UI to a sharper modern style; removed stretched blurry pipe sprites by switching to vector-drawn pipe segments.
- Updated renderer strategy: AUTO by default, canvas fallback in webdriver/test mode for deterministic automation screenshots.
- Re-ran Playwright loop and confirmed state transitions plus `leaderboard_enabled: true` locally.

Latest deployment after Supabase + visual update:
- Inspect URL: https://vercel.com/yasirs-projects-21eab07e/tap-bird-fly-arcade/HYnyvH7Vyy8f8qew61qJbhqan2o9
- Production URL: https://tap-bird-fly-arcade-ddhr4o9tl-yasirs-projects-21eab07e.vercel.app
- Alias URL: https://tap-bird-fly-arcade.vercel.app
- Completed major visual refresh to a modern style (new background system, modern typography, updated UI components).
- Reworked procedural assets for clarity and sharpness: high-res birds, new pipe body/cap textures, modern ground and atmospheric blobs.
- Updated pipe rendering to avoid stretched blurry visuals by using tiled body textures + separate caps.
- Updated menu, gameplay HUD, and game-over scene styling and motion polish.
- Rebuilt successfully and verified with Playwright screenshots (menu, gameplay, game-over).
- Redeployed production after visual refresh.

Latest visual refresh deploy:
- Inspect URL: https://vercel.com/yasirs-projects-21eab07e/tap-bird-fly-arcade/HModjRouEzDoTsCE3K9pkjqPHgdK
- Production URL: https://tap-bird-fly-arcade-9108szjhc-yasirs-projects-21eab07e.vercel.app
- Alias URL: https://tap-bird-fly-arcade.vercel.app
- Pivoted visuals to classic Flappy-inspired look (bright sky, cloud silhouettes, grassy ground, simplified classic pipes).
- Reworked bird to classic profile with separate wing texture and dynamic in-flight wing animation linked to velocity and flap input.
- Revalidated build and screenshots for menu/gameplay/game-over.
- Redeployed production with updated classic look.

Latest deploy:
- Inspect: https://vercel.com/yasirs-projects-21eab07e/tap-bird-fly-arcade/FmGVcKEazqCyY6mGGn2wc4xjAE5h
- Production: https://tap-bird-fly-arcade-8w60z6zkn-yasirs-projects-21eab07e.vercel.app
- Alias: https://tap-bird-fly-arcade.vercel.app
- Reworked homepage for SEO and review-readiness: removed hidden SEO copy, added visible product copy, policy/footer links, and a crawlable landing-page layout around the game canvas.
- Added explicit `google-adsense-account` meta alongside the AdSense verification script and kept canonical/OG/Twitter/JSON-LD metadata aligned to `https://flaprushgo.com/`.
- Expanded `privacy.html` and `terms.html` so policy pages look intentional and explain leaderboard, advertising, and third-party service usage more clearly.
- Hid unfinished ad placeholder UX by default (`VITE_ENABLE_AD_PLACEHOLDERS=false` unless explicitly enabled) so the live site does not advertise rewarded/interstitial flows that are not actually wired yet.
- `npm run build` passes after the SEO/AdSense changes.
- Attempted a local Playwright verification loop, but browser launch/bridge was blocked in this environment (`spawn EPERM` / MCP bridge timeout). Used dist-level HTML verification as fallback.
- Fixed Vercel routing for AdSense crawlability by removing the catch-all rewrite from `vercel.json`; it was likely causing `/ads.txt` to resolve to the app shell instead of a plain text file.
- Simplified site UX toward a flappybird.io-style focus: centered game-first layout with minimal surrounding copy.
- Moved flow to a single gameplay screen: BootScene now only prepares textures, PlayScene owns start overlay and in-game game-over popup.
- Replaced browser prompt with an in-game leaderboard name form using Phaser DOM elements.
- PipeManager reset now reseeds initial pipes so restart works cleanly inside the same scene.
- Updated the site shell to a flappybird.io-style fixed bottom dock with brand/logo + menu on the left and support email + privacy on the right.
- Shifted the surrounding page treatment to a darker black stage so the centered game stands out more like the reference.
- Split dock links into real pages: added `/leaderboard.html` and `/about.html`, and aligned `privacy.html`/`terms.html` with a shared site shell CSS.
- Moved support email into the Privacy Policy page.
- Reduced dock height and made the homepage hide all shell UI on mobile so the game occupies the full viewport on first visit.
- Updated sitemap with the new standalone pages.
- Fixed the homepage game stage to a fixed 360x640 desktop footprint and removed frame/border styling so only the game area remains visible.
- Added direct canvas sizing rules on desktop and mobile to reduce black letterbox gaps caused by parent/container mismatch.
- Changed desktop homepage game sizing from fixed CSS pixels to viewport-height-driven 9:16 scaling so it behaves more like flappybird.io when browser zoom changes.
- Locked homepage mobile viewport using a JS-driven `--app-height` and fixed positioning to stop page movement and scroll jumps.
- Increased mobile input font sizing to avoid browser zoom.
- Disabled the automatic leaderboard name form on compact mobile so the game-over popup no longer triggers viewport changes there.
- Reworked game flow toward the classic feel: bottom start button without panel, separate tap-to-begin state, silent falling death, and a classic-style game-over board with Play and Share buttons.
- Added support textures for cloud band, ground top, and tap hand prompt.
- Replaced the old blue-sky/city background art with a procedural mountain-and-hills scene that follows the user's supplied reference more closely.
- Updated cloud, horizon, grass-top, and dirt textures so the moving ground matches the new background instead of the older city style.
- Removed the skyline layer from PlayScene and swapped it for simpler cloud/horizon overlays so the new background stays visible during menu and gameplay.
- 
pm run build passes after the background refresh.
- Attempted the required Playwright web-game client loop again, but Chromium launch is still blocked locally with spawn EPERM; Playwright MCP browser fallback is also unavailable here due bridge timeout.
- Added a shared pixel-font utility so UI labels and score digits can be rendered in the same retro style instead of mixed modern text.
- Rebuilt BootScene art generation around a retro sprite-sheet look: pixel birds, wings, clouds, pipes, buttons, score board, score box, tap badge, and FlapRush Go logo.
- Reworked PlayScene to use sprite-like UI textures for the menu, HUD, ready prompt, and game-over layout, matching the reference style without using any Flappy Bird branding.
- Switched Phaser render config to ntialias: false and oundPixels: true for crisper pixel-art presentation.
- 
pm run build passed after the retro art pass and the site was redeployed to production: https://tap-bird-fly-arcade-f1is530q6-yasirs-projects-21eab07e.vercel.app (aliased to https://flaprushgo.com).
