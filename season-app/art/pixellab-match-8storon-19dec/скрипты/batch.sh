#!/bin/bash
# batch.sh endpoint name1 name2 ... : по 3 сразу
ep=$1; shift; n=0
for q in "$@"; do
  [ -f otv/$q.json ] && continue
  (python3 scr/pl.py otv $q $ep zap/q_$q.json | tail -1 | sed "s/^/$q: /") &
  n=$((n+1)); [ $((n%3)) -eq 0 ] && wait
done; wait
