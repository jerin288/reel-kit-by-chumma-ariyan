#!/usr/bin/env bash
# usage: tools/assemble.sh reels/<name> [vo.mp3]
# Builds the music+SFX bed (reel's bed.py), mixes the optional voiceover with ducking, joins the scenes,
# and writes final.mp4, mix.m4a (for the Chrome preview), cover.jpg and a 1-fps contact sheet.
set -euo pipefail
cd "$1"; VO="${2:-}"
python3 bed.py
DUR=$(python3 -c "import wave;w=wave.open('bed.wav');print(w.getnframes()/w.getframerate())")
if [ -n "$VO" ]; then
  ffmpeg -v error -y -i "$VO" -af "aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=$DUR" -ar 48000 vo_norm.wav
  ffmpeg -v error -y -i bed.wav -i vo_norm.wav -filter_complex "[1:a]asplit=2[vo][sc];[0:a]volume=0.32[bed];[bed][sc]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=300[duck];[duck][vo]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95,atrim=0:$DUR[a]" -map "[a]" -ar 48000 mix.wav
else
  ffmpeg -v error -y -i bed.wav -af "loudnorm=I=-15:TP=-1.5:LRA=11" -ar 48000 mix.wav
fi
ls scenes/scene*.mp4 | grep -v tmp | sed "s/^/file '/;s/$/'/" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video_only.mp4
ffmpeg -v error -y -i video_only.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
ffmpeg -v error -y -i final.mp4 -vn -c:a copy mix.m4a
ffmpeg -v error -y -i final.mp4 -vf "fps=1,scale=216:384,tile=10x4" -frames:v 1 contact.jpg
echo "final.mp4: $(ffprobe -v error -show_entries format=duration -of csv=p=0 final.mp4)s"
