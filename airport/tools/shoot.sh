#!/bin/bash
# Render views of the airport into airport/shots/.
#   airport/tools/shoot.sh [tag=name] [only=ground,runway] [hide=vehicles] [aircraft=0] view [view...]
# Views: overview apron gate ramp taxi runway top bridge north low, custom (with pos=x,y,z at=x,y,z), and ortho
# (straight down, framed exactly as ref/aerial.jpg at half its size, for laying a render over the photo), and
# ortho-field (the same for the whole airport: ref/field.jpg at a quarter of its size, 1408 x 1856).
# Phase 2 views: field west landside tower cargo ga west18 outward.
# Writes shots/<tag>-<view>.png and prints which pieces built, draw calls, triangles, and any errors.
cd "$(dirname "$0")/.."
NODE="$(command -v node || echo /opt/homebrew/bin/node)"
TAG=all; EXTRA=""
while :; do case "$1" in tag=*) TAG="${1#tag=}"; shift;; only=*|hide=*|aircraft=*|x0=*|x1=*|z0=*|z1=*|pos=*|at=*|fov=*|hud=*|intro=*) EXTRA="$EXTRA&$1"; shift;; *) break;; esac; done
for v in "$@"; do
  Q="view=$v$EXTRA"; SIZE="1440 900"
  if [ "$v" = "ortho" ]; then SIZE="1792 1280"; fi
  if [ "$v" = "ortho-field" ]; then Q="view=ortho&ref=field$EXTRA"; SIZE="1408 1856"; fi
  "$NODE" ../tools/shoot.js index.html shots "$TAG-$v" "$Q" $SIZE 2>&1 | sed "s/^/$TAG $v: /"
done
