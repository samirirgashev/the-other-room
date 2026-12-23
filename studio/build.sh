#!/bin/sh
# Rebuilds ../index.html and ../lang/*.json from build.py and tr/*.txt
set -e
cd "$(dirname "$0")"
python3 build.py .. sizes.txt
python3 tag.py ..
python3 keys.py ..
