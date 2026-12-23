#!/bin/zsh
# rall.sh out scale ids...
o=$1; s=$2; shift 2
mkdir -p $o
for i in 0 1 2 3; do node render.mjs $o $s @$i/4 "$@" & done
wait
