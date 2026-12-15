#!/usr/bin/env bash
set -euo pipefail

RAW="out/clip_studio_raw.mp4"
WEB_RAW="out/hero_preview_raw.mp4"
LINKEDIN="out/clip_studio_linkedin_30s.mp4"
WEB_MP4="out/hero_preview.mp4"
WEB_WEBM="out/hero_preview.webm"
WEB_POSTER="out/hero_poster.jpg"
MUSIC="public/audio/music_bed.mp3"

mkdir -p out

echo "1/4 Mastering LinkedIn 1080p60 MP4 (H.264 High, 18 Mbps, yuv420p, bt709, -14 LUFS 2-pass, +faststart)..."
AUDIO_INPUTS=(-i "$RAW")
FILTER_PRE="[0:a]aresample=48000[a0]"
if [ -f "$MUSIC" ]; then
  echo "    Mixing optional music bed: $MUSIC"
  AUDIO_INPUTS+=(-stream_loop -1 -i "$MUSIC")
  FILTER_PRE="[1:a]volume=0.22[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=2,aresample=48000[a0]"
fi

LN_JSON=$(ffmpeg -hide_banner -y "${AUDIO_INPUTS[@]}" \
  -filter_complex "${FILTER_PRE};[a0]loudnorm=I=-14:TP=-1.0:LRA=9:print_format=json[aout]" \
  -map "[aout]" -f null - 2>&1 | node -e '
    const s = require("fs").readFileSync(0, "utf8");
    const m = s.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
    if (!m) process.exit(1);
    const d = JSON.parse(m[0]);
    console.log([d.input_i, d.input_tp, d.input_lra, d.input_thresh, d.target_offset].join(":"));
  ')
IFS=":" read -r MEAS_I MEAS_TP MEAS_LRA MEAS_THRESH OFFSET <<< "$LN_JSON"

ffmpeg -v error -y "${AUDIO_INPUTS[@]}" \
  -filter_complex "${FILTER_PRE};[a0]loudnorm=I=-14:TP=-1.0:LRA=9:measured_I=${MEAS_I}:measured_TP=${MEAS_TP}:measured_LRA=${MEAS_LRA}:measured_thresh=${MEAS_THRESH}:offset=${OFFSET}:linear=true,aresample=async=1[aout]" \
  -map 0:v:0 -map "[aout]" \
  -vf "scale=1920:1080:in_range=full:out_range=tv:flags=lanczos,fps=60,format=yuv420p" \
  -c:v libx264 -profile:v high -level:v 4.2 -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -b:v 18M -minrate 16M -maxrate 20M -bufsize 36M -g 60 \
  -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart \
  "$LINKEDIN"

WEB_SRC="$WEB_RAW"
if [ ! -f "$WEB_SRC" ]; then
  echo "    Note: $WEB_RAW missing, falling back to $RAW for web exports"
  WEB_SRC="$RAW"
fi

echo "2/4 Mastering WebHeroLoop 720p30 muted MP4 ($WEB_MP4)..."
ffmpeg -v error -y -i "$WEB_SRC" \
  -an \
  -vf "scale=1280:720:in_range=full:out_range=tv:flags=lanczos,fps=30,format=yuv420p" \
  -c:v libx264 -profile:v high -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -crf 23 -g 30 \
  -movflags +faststart \
  "$WEB_MP4"

echo "3/4 Mastering WebHeroLoop 720p30 muted VP9 WebM ($WEB_WEBM)..."
ffmpeg -v error -y -i "$WEB_SRC" \
  -an \
  -vf "scale=1280:720:in_range=full:out_range=tv:flags=lanczos,fps=30,format=yuv420p" \
  -c:v libvpx-vp9 -b:v 0 -crf 32 -row-mt 1 -deadline good -cpu-used 2 -g 30 -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  "$WEB_WEBM"

echo "4/4 Extracting crisp WebHeroLoop poster ($WEB_POSTER)..."
ffmpeg -v error -y -ss 4.0 -i "$WEB_MP4" -frames:v 1 -q:v 2 "$WEB_POSTER"

echo "Done:"
ls -lh "$LINKEDIN" "$WEB_MP4" "$WEB_WEBM" "$WEB_POSTER"
