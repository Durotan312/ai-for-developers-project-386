#!/usr/bin/env bash
# Перегенерирует артефакты контракта и падает, если они разошлись с репозиторием.
set -euo pipefail

paths=(api/openapi frontend/src/api/generated)

npm run generate

if [ -n "$(git status --porcelain -- "${paths[@]}")" ]; then
  echo "Сгенерированные файлы разошлись с контрактом. Запустите 'mise run generate' и закоммитьте результат:" >&2
  git status --short -- "${paths[@]}" >&2
  exit 1
fi
