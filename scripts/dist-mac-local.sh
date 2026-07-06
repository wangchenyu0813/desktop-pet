#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
APP_PATH="$ROOT_DIR/release/mac-arm64/大单智能桌宠.app"
VERSION="$(node -p "require('./package.json').version")"
DMG_PATH="$ROOT_DIR/release/大单智能桌宠-$VERSION-arm64.dmg"

cd "$ROOT_DIR"

npm run icon:mac
npm run build

npx electron-builder --mac dir --arm64

codesign --force --deep --sign - "$APP_PATH"
codesign --verify --deep --strict --verbose=2 "$APP_PATH"

npx electron-builder --mac dmg --arm64 --prepackaged "$APP_PATH"
hdiutil verify "$DMG_PATH"

echo "Generated release/大单智能桌宠-$VERSION-arm64.dmg"
