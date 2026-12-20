#!/bin/bash
set -e
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [ ! -d node_modules/@remotion/cli ]; then
  npm install --prefer-offline --ignore-scripts --no-audit --no-fund
fi
node launcher.mjs
