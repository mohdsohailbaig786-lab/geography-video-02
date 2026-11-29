#!/bin/sh
# Downloads the NASA medium MP4s listed in clips.json into ./clips (not stored in this repo: about 594 MB).
set -e
mkdir -p clips
python3 -c "import json;[print(c['medium_mp4_url']) for c in json.load(open('clips.json')) if c.get('medium_mp4_url')]" | while read u; do
  curl -sL -o "clips/$(basename "$u")" "$u"
done
