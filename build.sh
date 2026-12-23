#!/bin/bash
set -e
cd "$(dirname "$0")"
npm install --legacy-peer-deps
node scripts/generate-icons.mjs
cd client
../node_modules/.bin/vite build
