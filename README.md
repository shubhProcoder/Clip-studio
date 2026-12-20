# Clip Studio

> Long streams in. Editable vertical clips out. An open-source, local-first clipping tool (`CLI: streamclipper`) that turns Twitch, YouTube, Kick, or local OBS recordings into **30 fps, -11.0 LUFS MP4s**, editable **CapCut Desktop drafts**, ranked metadata (`clips.json` / `.csv`), and offline review galleries.

[Open in Colab (T4 GPU)](https://colab.research.google.com/github/shubhProcoder/Clip-studio/blob/main/notebooks/StreamClipper_Colab.ipynb) · [Website](https://clipstudios.vercel.app/) · [Brand & Verified Specs](./docs/BRAND_AND_SPECS.md) · [Guide](./docs/GUIDE.md) · [Report a Bug](https://github.com/shubhProcoder/Clip-studio/issues)

---

## What It Outputs

Every run writes plain, editable files into your output folder (no locked cloud library):

```text
clips/
├── clip_01.mp4                   # 1080×1920 (9:16) or 1080×1080 (1:1), 30 fps H.264, -11.0 LUFS, ASS captions
├── clip_01.timeline.json         # Frame-accurate sidecar for auditing & re-editing
├── clips.json                    # Ranked candidates (score, breakdown, category, title, timestamps)
├── clips.csv                     # Spreadsheet export of every candidate moment
├── index.html                    # Self-contained static review gallery (zero scripts, offline-safe)
└── publish_pack/clip_01/         # Manual TikTok pack (clip.mp4, caption.txt, hashtags.txt, best_time.txt)

<CapCut Drafts>/clip_01/          # Multi-track CapCut Desktop project (9:16, 1:1, 4:5, 16:9)
├── draft_content.json            # Separate facecam, gameplay, SFX, and animated caption tracks
└── media/                        # Bundled automatically with --portable-drafts
```

- **Split-screen 9:16 geometry (`layout.py`):** **Top = Facecam (`1080×672`)** · **Bottom = Gameplay (`1080×1248`)** (in `1:1`: `454` / `626`). Falls back cleanly to full gameplay when no facecam is detected.
- **Audio & captions (`render.py`, `captions/styles.py`):** `-11.0 LUFS` loudness target (`-3.0 dBFS` limiter, `< -1.2 dBTP`), optional RNNoise (`bd.rnnn`) denoising, and **15 caption presets** (`bold-pop`, `comic-burst`, `minimal-clean`, `karaoke-highlight`, `highlight-box`, `gaming-glitch`, etc.) + **3 hook banners**.

---

## Key Capabilities & Honest Boundaries

- **Multi-signal candidate ranking (`scoring.py`):** Combines available `hook (20)`, `story (25)`, `emotion (25)`, `pacing (10)`, `engagement (20)`, and optional `hud (15)` signals, renormalized over what's present. *(Blind unseen-stream eval recorded in `scoring.py` for v5.3.0: ~16% TUNE precision `19/118`, ~8% HOLDOUT precision `5/62`; `FACE_MOTION_WEIGHT = 0.0` — intended to cut scrubbing time before human review.)*
- **Static-screen rejection (`quality.py`):** Uses FFmpeg `tblend=all_mode=difference,signalstats` (`YAVG < 0.4` over `>= 6s`) to reject `>= 75%` static menus/loading screens and penalize partial overlap.
- **HUD computer vision vs. metadata profiles:**
  - **Shipped HUD CV (`src/streamclipper/data/hud/`):** `gta5.json` (calibrated on 2 videos, measured on 2), `gta6.json` (`experimental: true`, starts as a copy of `gta5`), and `generic.json` (`big_text`, `flash`, `kill_feed_burst`), plus `calibrate-hud` CLI for custom games.
  - **Metadata & prompt profiles (`games.py`):** 20 games (GTA V/VI/IV, Valorant, CS2, Fortnite, League of Legends, Minecraft, Elden Ring, Apex, Rocket League, etc.) for hooks, taxonomy, and hashtags.
- **Publishing (`publish/`):** **TikTok** writes a manual `publish_pack/` (no auto-upload — TikTok API requires app review). **YouTube Shorts** uses *your own* Google Desktop OAuth client JSON (PKCE loopback). **Instagram Reels** uses *your own* Meta Business/Creator Graph API token.
- **Local vs. network boundary:**
  - **Local:** FFmpeg rendering, motion-map filtering, MediaPipe/Haar facecam tracking, RNNoise denoising, Faster-Whisper inference (after model download), CapCut draft writing, offline HTML gallery, dashboard (`127.0.0.1` with strict CSP + CSRF).
  - **Opt-in network:** `yt-dlp`/`streamlink` URL fetch, one-time Whisper model weight download, optional LLM API pass, BYO YouTube/Instagram publishing, and Colab Drive share.

---

## Preview

### Landing Showcase (`https://clipstudios.vercel.app/` / `/welcome`)

![Clip Studio Landing Page](./docs/landing_preview.png)

### Local Studio Dashboard (`http://127.0.0.1:8765`)

![Clip Studio Dashboard](./src/streamclipper/dashboard/static/studio_preview.png)

### Caption Presets (15 Rendered Styles + 3 Hook Banners)

![Clip Studio Caption Styles](./src/streamclipper/dashboard/static/styles_gallery.jpg)

---

## Quick Start

### 1. Local Installation (`Python 3.10+` + `FFmpeg`)
```bash
git clone https://github.com/shubhProcoder/Clip-studio.git
cd Clip-studio
python3 -m pip install -e ".[asr,vision]"
streamclipper doctor
```

### 2. Usage Commands
```bash
# Launch the local web dashboard at http://127.0.0.1:8765 (landing also at /welcome)
streamclipper dashboard

# Clip a VOD or local recording into 9:16 vertical MP4s + CapCut drafts
streamclipper clip-stream --url "https://www.youtube.com/watch?v=VIDEO_ID" --out clips --render

# Render all 15 caption preset & 3 hook banner samples
streamclipper styles --preview

# Clip a live Twitch/YouTube stream (~35 s behind live)
streamclipper live --url "https://www.twitch.tv/CHANNEL" --out live_clips --render
```

### 3. Google Colab (Zero Local Setup, T4 GPU)
Click **[Open in Colab](https://colab.research.google.com/github/shubhProcoder/Clip-studio/blob/main/notebooks/StreamClipper_Colab.ipynb)**, select a **T4 GPU**, paste your URL, and click **Run All**.

---

## Architecture

```text
Clip-studio/
├── docs/
│   ├── BRAND_AND_SPECS.md  # Single source of truth for brand tokens & verified specs
│   ├── GUIDE.md            # Setup, CapCut drafts & BYO OAuth publishing guide
│   └── AUDIT.md            # Baseline repository & FFmpeg 9 audit notes
├── src/streamclipper/
│   ├── quality.py          # FFmpeg motion-map static-screen rejection
│   ├── games.py            # 20 game metadata profiles (hooks, tags, LLM context)
│   ├── hud/                # OCR/vision HUD engine (gta5, gta6 exp., generic)
│   ├── chat.py             # YouTube/Twitch rechat/JSONL unique-viewer velocity
│   ├── facecam.py          # Hybrid MediaPipe/Haar + border geometry fusion
│   ├── layout.py           # 9:16 (672/1248) & 1:1 (454/626) panel geometry
│   ├── asr.py              # Faster-Whisper chunked transcription
│   ├── captions/           # 15 styles, ASS subtitles & CapCut caption writer
│   ├── scoring.py          # Renormalized multi-signal scoring & eval notes
│   ├── render.py           # 30 fps H.264 / -11.0 LUFS / RNNoise FFmpeg pipeline
│   ├── draft/              # CapCut Desktop draft writer, importer & auditor
│   ├── publish/            # TikTok pack, BYO YouTube OAuth & Instagram Graph API
│   ├── report.py           # clips.csv & offline static index.html gallery
│   └── dashboard/          # Local stdlib HTTP server, editor & static/ landing
├── notebooks/              # Google Colab T4 notebook
└── tests/                  # Pytest unit, integration & security suites
```

---

## License & Copyright

- **Copyright (c) 2026 Shubh Mehrotra**
- Licensed under the [GNU Affero General Public License v3.0](LICENSE).
