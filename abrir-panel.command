#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  for d in /opt/homebrew/bin /usr/local/bin "$HOME"/.nvm/versions/node/*/bin; do [ -x "$d/node" ] && PATH="$d:$PATH"; done
fi
if ! command -v node >/dev/null 2>&1; then
  echo "Falta Node. Instala la versión LTS desde https://nodejs.org y vuelve a abrir este archivo."
  read -r -p "Pulsa Intro para cerrar."
  exit 1
fi
node panel/scripts/arrancar.mjs || read -r -p "Pulsa Intro para cerrar."
