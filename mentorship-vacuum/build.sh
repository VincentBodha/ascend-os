#!/bin/sh
# Rebuild "Who Teaches Kai?" from scratch: sh build.sh   (needs the Lemo-Opuscar library; LIB points to it)
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
cd "$LIB"
$PY core/tts/tts.py "$HERE/lines.json" "$HERE/out/raw"            # 1. Kokoro voices (offline)
$PY "$HERE/voice.py"                                              # 2. per-character processing + lip-sync envelopes
node core/render/events.mjs "$HERE"                               # 3. timeline -> events.json
$PY "$HERE/music/score.py"                                        # 4. original synthesized score
$PY "$HERE/mix.py"                                                # 5. foley + dialogue + ducked score + ambience -> mix.wav
$PY "$HERE/subs_json.py" && $PY core/render/srt.py "$HERE/out/cues.json" "$HERE/who-teaches-kai.srt"   # 6. subtitles
node core/render/video.mjs "$HERE" --fps 24 --size 1080x1920 --out "$HERE/out/video.mp4"            # 7. frames
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/mix.wav" "$HERE/who-teaches-kai.mp4" 24          # 8. mux + -14 LUFS
