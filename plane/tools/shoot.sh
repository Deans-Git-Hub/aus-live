#!/bin/bash
# Render views of one aircraft into plane/shots/.
#   plane/tools/shoot.sh [type=b738] [livery=delta] view [view...]
# Views: hero side top nose engine rear flight all. Writes shots/<type>-<livery>-<view>.png.
cd "$(dirname "$0")/.."
NODE="$(command -v node || echo /opt/homebrew/bin/node)"
TYPE=b738; LIV=delta
while :; do case "$1" in type=*) TYPE="${1#type=}"; shift;; livery=*) LIV="${1#livery=}"; shift;; *) break;; esac; done
for v in "$@"; do
  "$NODE" ../tools/shoot.js index.html shots "$TYPE-$LIV-$v" "view=$v&livery=$LIV&type=$TYPE" 2>&1 | tail -n +2 | sed "s/^/$TYPE $LIV $v: /"
done
