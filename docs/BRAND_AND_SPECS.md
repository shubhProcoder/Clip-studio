# Clip Studio — Brand & Verified Product Specs (Single Source of Truth)

> Every claim on the landing page, README, OpenGraph card, and Product Hunt gallery must match the verified values in this file and the Python source code referenced below.

## 1. Identity & Naming

- **Product name (user-facing):** `Clip Studio`
- **Python package / CLI identifier:** `streamclipper` (kept intact for backwards compatibility — e.g. `streamclipper dashboard`, `pip install -e ".[asr,vision]"`)
- **Version:** `5.3.0` ([pyproject.toml](../pyproject.toml))
- **License:** `AGPL-3.0-or-later`
- **Repository:** `https://github.com/shubhProcoder/Clip-studio`
- **Public landing site:** `https://clipstudios.vercel.app/` (static showcase only — no hosted app backend)
- **Local dashboard:** `http://127.0.0.1:8765` (served by `streamclipper dashboard`)
- **Logo mark:** Matte obsidian rounded square (`#0D0E11`) with a bold white `C`-frame, cobalt-to-violet `9:16` vertical pill (`#2B4AE8 → #6B44EE`), centered white vertical bar, and vermilion REC dot (`#EF442B`) (`src/streamclipper/dashboard/static/logo.svg` + `logo.png`), flat vector with zero glow blurs.

## 2. Visual System — Twilight Aperture Hero + 6-Point Mixed Mesh + Peach Footer

| Zone / Role | Token | Value | Usage |
|---|---|---|---|
| Hero Backdrop | `--hero-bg` | `#161B2E` layered with soft cobalt/periwinkle/coral radial washes | Lighter-toned twilight broadcast stage fading smoothly into the mesh below |
| Hero Aperture Word | `CLIP STUDIO` SVG | Cobalt `#3B63F6` → Violet `#8456F5` → Periwinkle `#9AAEFF` | Subtle oversized editorial wordmark with oscilloscope line (zero `<foreignObject>`/`<canvas>`) |
| Below-the-Fold Mesh | `--mesh-*` | `#EDF5FD` base + `#488CE8` cerulean + `#7EB4F2` sky + `#D7D8C5` sand + `#F27D65` coral + `#F7B955` amber + `#FAF3E3` warm glow | Atmospheric Wallpaper-Framed backdrop for all product windows |
| Frosted Window Card | `--glass-bg` | `rgba(255, 255, 255, 0.88)` + `blur(18px)` + white bevel border | Crisp product windows floating on the mesh |
| Hardware Monitor Frame | `--monitor` | `#0C0D11` (`#14161D` chrome, `#252834` borders) | Dark obsidian dashboard/output/caption preview frames |
| Brand Accent | `--cobalt` / `--violet` | `#2B4AE8` → `#6B44EE` | Primary CTAs, active tabs, pill highlights, playhead |
| REC Vermilion | `--rec` | `#EF442B` | Hero REC status dot, logo REC dot, static-reject indicators |
| Pass / Local | `--emerald` | `#0E7A4D` | Local-only rows, passed quality filter, HUD CV shipped tag |
| Footer CTA | `--footer-bg` | `#F5F0EB` + radial peach dome (`rgba(243, 166, 131, 0.72)`) | Warm closing install section |

**Typography (self-hosted, zero external CDNs):**
- Sans: `Geist` (`300`, `400`, `500`, `600` — hosted at `static/fonts/geist-sans-*.woff2`)
- Mono: `Geist Mono` (`400`, `500` — hosted at `static/fonts/geist-mono-*.woff2`), `font-variant-numeric: tabular-nums`

## 3. Verified Output Artifacts & Technical Specs

| Capability | Verified Value | Source File |
|---|---|---|
| Render FPS | `30 fps` (`RENDER_FPS = 30`) | `src/streamclipper/render.py` |
| Loudness target | `-11.0 LUFS` (`LOUD_TARGET = -11.0`), sample-peak limiter `-3.0 dBFS`, AAC true peak `< -1.2 dBTP` | `src/streamclipper/render.py` |
| Output aspect ratios | `9:16` (`1080×1920`), `1:1` (`1080×1080`), plus CapCut `4:5` (`1080×1350`) and `16:9` (`1920×1080`) | `src/streamclipper/cli.py`, `src/streamclipper/draft/writer.py` |
| Split-screen layout (`9:16`) | **Top: Facecam (`1080×672`)** · **Bottom: Gameplay (`1080×1248`)** (in `1:1`: `454` / `626`) | `src/streamclipper/layout.py` |
| Speech enhancement | Optional RNNoise denoising (`bd.rnnn`, light `0.6` / strong `0.9` mix) + highpass | `src/streamclipper/render.py` |
| Caption presets | `15` presets (including `bold-pop`, `comic-burst`, `minimal-clean`, `karaoke-highlight`, `highlight-box`, `gaming-glitch`, etc.) — default `auto` picks by clip category | `src/streamclipper/captions/styles.py` |
| Static/menu rejection | FFmpeg `tblend=all_mode=difference,signalstats` (`YAVG < 0.4` over `>= 6s`; rejects if `>= 75%` static, penalizes `>= 25%`) | `src/streamclipper/quality.py` |
| Scoring weights | `hook: 20`, `story: 25`, `emotion: 25`, `pacing: 10`, `engagement: 20`, optional `hud: 15` (renormalized over available signals; `FACE_MOTION_WEIGHT = 0.0`) | `src/streamclipper/scoring.py` |
| Honest eval baseline (`5.3.0`) | Blind unseen-stream eval recorded in `scoring.py`: `TUNE 19/118 (~16%)`, `HOLDOUT 5/62 (~8%)` — candidate picks are meant for human review in the Studio/gallery | `src/streamclipper/scoring.py` |
| Shipped HUD CV profiles (`data/hud/`) | **3 shipped:** `gta5` (calibrated on 2 videos, measured on 2), `gta6` (`experimental: true`, copy of `gta5`), `generic` (`big_text`, `flash`, `kill_feed_burst`) + `calibrate-hud` CLI for custom games | `src/streamclipper/data/hud/` |
| Game metadata profiles (`games.py`) | **20 games** (hooks, event taxonomy, hashtags, LLM prompt context — e.g. GTA V/VI, Valorant, CS2, Fortnite, LoL, Minecraft, Elden Ring, Apex, Rocket League) | `src/streamclipper/games.py` |
| Output files written | `clip_NN.mp4`, `clip_NN.timeline.json`, `clips.json`, `clips.csv`, static offline `index.html` review gallery, CapCut Desktop draft folder (`draft_content.json` + optional `--portable-drafts` media), `publish_pack/<clip>/` (`clip.mp4`, `caption.txt`, `hashtags.txt`, `best_time.txt`) | `src/streamclipper/cli.py`, `report.py`, `draft/writer.py`, `publish/pack.py` |
| Publishing integrations | **YouTube Shorts** (BYO Google Desktop OAuth client JSON, PKCE loopback), **Instagram Reels** (BYO Business/Creator Graph API token), **TikTok** (export pack only — API requires app review) | `src/streamclipper/publish/` |
| Local vs. Network boundary | **Local:** FFmpeg rendering, static motion-map, MediaPipe/Haar tracking, RNNoise, draft writing, static HTML gallery, Faster-Whisper inference (after model download). **Network (opt-in):** `yt-dlp`/`streamlink` URL fetch, first-run Whisper model download, optional LLM API pass, YouTube/Instagram uploads, Colab Drive share | `pyproject.toml`, `publish/`, `download.py`, `llm.py` |
