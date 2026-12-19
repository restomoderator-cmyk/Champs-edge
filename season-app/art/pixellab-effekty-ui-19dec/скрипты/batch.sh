#!/bin/bash
# batch.sh <эндпоинт> имя1 имя2 ... : шлёт запросы/q_<имя>.json по 3 сразу, ответы в ответы/
cd "$(dirname "$0")/.."; ep=$1; shift
printf '%s\n' "$@" | xargs -P 3 -I{} sh -c "python3 скрипты/pl.py ответы {} $ep запросы/q_{}.json > ответы/{}.log 2>&1; tail -n 1 ответы/{}.log | cut -c1-200"
