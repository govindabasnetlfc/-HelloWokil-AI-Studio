#!/usr/bin/env bash
# Makes HelloWokil's UI sound effects from scratch with ffmpeg (no downloads, no licences).
# Usage (from remotion/): bash scripts/make-sfx.sh
# Output: public/sfx/*.wav, 48 kHz stereo, peaks around -6 dBFS (set mix levels in the reel).
set -euo pipefail
OUT="public/sfx"
mkdir -p "$OUT"
FMT="aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo"

mk() { # name, duration, expression, extra filters
  ffmpeg -v error -y -f lavfi -i "aevalsrc='$3':s=48000:d=$2" -af "$4,alimiter=limit=0.5:level=disabled,$FMT" "$OUT/$1.wav"
}

# Soft tap on a button.
mk click 0.08 "0.8*sin(2*PI*1700*t)*exp(-t*120)+0.5*(random(0)*2-1)*exp(-t*500)" "highpass=f=400,afade=t=out:st=0.05:d=0.03"
# Very light key tick for type-on.
mk tick 0.04 "0.5*sin(2*PI*3400*t)*exp(-t*260)+0.35*(random(1)*2-1)*exp(-t*800)" "highpass=f=900"
# Gentle pop for highlights and reveals (pitch falls quickly).
mk pop 0.18 "(0.85*sin(2*PI*(720*t-1700*t*t))+0.15*sin(2*PI*(1440*t-3400*t*t)))*exp(-t*28)*min(1,t*400)" "highpass=f=120"
# Soft two-note chime for the result reveal.
mk chime 1.4 "(0.45*sin(2*PI*1318.5*t)*exp(-t*3.5)+0.3*sin(2*PI*1975.5*t)*exp(-t*4.5)+0.12*sin(2*PI*2637*t)*exp(-t*6))*min(1,t*200)" "highpass=f=300"

# Short crisp impact for news-headline cuts: a low thump with a snap on top.
mk hit 0.5 "(0.9*sin(2*PI*(95*t-120*t*t))*exp(-t*14)+0.45*(random(2)*2-1)*exp(-t*70)+0.35*sin(2*PI*2400*t)*exp(-t*160))*min(1,t*900)" "lowpass=f=7000,highpass=f=40"
# Restrained phone ring (two short bursts of the 440+480 Hz ring tone).
mk ring 1.25 "0.32*(sin(2*PI*440*t)+sin(2*PI*480*t))*(min(1,t*60)*lt(t,0.42)+min(1,(t-0.62)*60)*gte(t,0.62)*lt(t,1.04))*(1-0.25*sin(2*PI*20*t))" "highpass=f=200,lowpass=f=3500,afade=t=out:st=1.0:d=0.2"
# Call ended: two low falling beeps.
mk callend 0.5 "0.45*(sin(2*PI*620*t)*lt(t,0.16)+sin(2*PI*470*t)*gte(t,0.22)*lt(t,0.42))*min(1,t*300)" "highpass=f=150,afade=t=out:st=0.4:d=0.1"

# Whoosh for scene changes: filtered pink noise with a smooth swell.
ffmpeg -v error -y -f lavfi -i "anoisesrc=c=pink:d=0.7:a=0.9:r=48000" \
  -af "bandpass=f=1300:width_type=o:w=2.2,volume='pow(sin(PI*t/0.7),2)':eval=frame,alimiter=limit=0.5:level=disabled,$FMT" "$OUT/whoosh.wav"
# Short swoosh for cards sliding in.
ffmpeg -v error -y -f lavfi -i "anoisesrc=c=pink:d=0.35:a=0.9:r=48000" \
  -af "bandpass=f=2400:width_type=o:w=1.8,volume='pow(sin(PI*t/0.35),2)':eval=frame,alimiter=limit=0.5:level=disabled,$FMT" "$OUT/swoosh.wav"
# Pen scribble: bright noise with quick strokes.
ffmpeg -v error -y -f lavfi -i "anoisesrc=c=white:d=0.9:a=0.6:r=48000" \
  -af "highpass=f=2800,lowpass=f=9000,volume='0.6*pow(abs(sin(2*PI*7*t)),3)*min(1,t*20)*min(1,(0.9-t)*10)':eval=frame,alimiter=limit=0.5:level=disabled,$FMT" "$OUT/scribble.wav"

for f in "$OUT"/*.wav; do
  printf "%-22s %ss  " "$(basename "$f")" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" | cut -c1-5)"
  ffmpeg -hide_banner -i "$f" -af volumedetect -f null - 2>&1 | grep -oE "max_volume: [-0-9.]+ dB" ;
done
