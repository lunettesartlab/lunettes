#!/bin/bash
# 쓰는 법: 에피소드 작업 폴더(episode.py, img/*.jpg, mp3/*.mp3, music.mp3)에서 build.sh <파이썬>
set -e
H=$(cd "$(dirname "$0")" && pwd); P=${1:-python3}; mkdir -p out
$P $H/prep.py; $P $H/mix.py; $P $H/srt.py
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 narr.wav); E=$($P -c "print($D-4)")
ffmpeg -v error -y -i narr.wav -stream_loop 2 -i music.mp3 -filter_complex "[0]loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,aformat=channel_layouts=stereo[n];[1]loudnorm=I=-24:TP=-6,volume=-13dB,aresample=48000,aformat=channel_layouts=stereo,atrim=0:$D,afade=t=in:d=2,afade=t=out:st=$E:d=4[m];[n][m]amix=inputs=2:normalize=0:duration=first" aud.wav
[ "$2" = still ] && { $P $H/render.py still; exit; }
N=$($P -c "from scenes import S;print(len(S)-1)")
for c in 0 1 2 3; do $P $H/render.py $(seq $c 4 $N) & done; wait
ffmpeg -v error -y -f concat -i list.txt -i aud.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
