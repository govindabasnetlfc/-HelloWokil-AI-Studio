#!/usr/bin/env bash
# Extra UI sounds for the Zoteva explainer reels, made from scratch with ffmpeg (no downloads).
# Usage (from remotion/): bash scripts/make-sfx-extra.sh
# Output: public/sfx/{upload,send,snap,scan,sparkle}.wav, 48 kHz stereo, peaks near -6 dBFS.
set -euo pipefail
OUT="public/sfx"
mkdir -p "$OUT"
FMT="aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo"
mk() { ffmpeg -v error -y -f lavfi -i "aevalsrc='$3':s=48000:d=$2" -af "$4,alimiter=limit=0.5:level=disabled,$FMT" "$OUT/$1.wav"; }

# Upload: two soft rising blips.
mk upload 0.42 "0.7*sin(2*PI*(520*t+900*t*t))*exp(-mod(t,0.16)*30)*lt(t,0.32)*min(1,t*300)" "highpass=f=200,afade=t=out:st=0.3:d=0.12"
# Send: quick upward sweep with a soft tail.
mk send 0.32 "0.7*sin(2*PI*(380*t+2600*t*t))*exp(-t*9)*min(1,t*250)" "highpass=f=250,afade=t=out:st=0.22:d=0.1"
# Snap: a crisp double tick, for pieces locking together.
mk snap 0.16 "0.8*sin(2*PI*2300*t)*exp(-t*160)+0.6*sin(2*PI*1500*(t-0.05))*exp(-(t-0.05)*140)*gt(t,0.05)" "highpass=f=500"
# Sparkle: three light high notes for a logo shine.
mk sparkle 1.0 "(0.35*sin(2*PI*2093*t)*exp(-t*7)+0.3*sin(2*PI*2637*(t-0.08))*exp(-(t-0.08)*7)*gt(t,0.08)+0.25*sin(2*PI*3136*(t-0.16))*exp(-(t-0.16)*7)*gt(t,0.16))*min(1,t*300)" "highpass=f=600"
# Scan: soft filtered-noise sweep (fixed seed, so it is the same every time).
ffmpeg -v error -y -f lavfi -i "anoisesrc=c=pink:d=1.5:a=0.8:r=48000:seed=7" \
  -af "bandpass=f=2000:width_type=o:w=1.5,volume='0.7*pow(sin(PI*t/1.5),2)':eval=frame,alimiter=limit=0.5:level=disabled,$FMT" "$OUT/scan.wav"

for f in upload send snap sparkle scan; do
  printf "%-12s " "$f"; ffmpeg -hide_banner -i "$OUT/$f.wav" -af volumedetect -f null - 2>&1 | grep -oE "max_volume: [-0-9.]+ dB"
done
