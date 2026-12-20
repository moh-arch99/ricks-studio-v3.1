#!/bin/bash
set -eu
node src/engine/tools/stills.mjs . "${4:-src/index.ts}" "${3:-Preview}" "$1" "$2" "${VIDEO:-02_clock}"
