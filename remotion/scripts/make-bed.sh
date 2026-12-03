#!/usr/bin/env bash
# Soft background bed for the Zoteva reels, made from scratch with ffmpeg (no downloads, no licence).
# A slow, warm pad (D major add9, gently breathing) that sits far under the voice.
# Usage (from remotion/): bash scripts/make-bed.sh   ->   public/sfx/bed-soft.wav (70 s, 48 kHz stereo)
set -euo pipefail
OUT="public/sfx/bed-soft.wav"
D=70
# Each voice: a sine with a little 2nd harmonic, its own slow swell, so the chord moves.
V() { echo "$2*(sin(2*PI*$1*t)+0.18*sin(4*PI*$1*t))*(0.65+0.35*sin(2*PI*t/$3))"; }
EXPR="$(V 73.42 0.30 11)+$(V 146.83 0.22 13)+$(V 220.00 0.16 9)+$(V 293.66 0.12 15)+$(V 329.63 0.08 7)+$(V 440.00 0.05 17)"
ffmpeg -v error -y -f lavfi -i "aevalsrc='$EXPR':s=48000:d=$D" \
  -af "lowpass=f=1400,aecho=0.8:0.7:180|260:0.35|0.25,afade=t=in:d=1.5,afade=t=out:st=$((D-3)):d=3,loudnorm=I=-30:TP=-9:LRA=7,aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo" \
  "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | head -1
