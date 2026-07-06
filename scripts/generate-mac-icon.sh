#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SOURCE_IMAGE="$ROOT_DIR/public/assets/dadan-pet-character.png"
ICON_WORK_DIR="$ROOT_DIR/build/icon.iconset"
SQUARE_IMAGE="$ROOT_DIR/build/icon-square.png"
ICON_PNG="$ROOT_DIR/build/icon.png"

mkdir -p "$ICON_WORK_DIR" "$ROOT_DIR/public/icons"

sips --cropToHeightWidth 1024 1024 "$SOURCE_IMAGE" --out "$SQUARE_IMAGE" >/dev/null
cp "$SQUARE_IMAGE" "$ICON_PNG"
cp "$SQUARE_IMAGE" "$ROOT_DIR/public/icons/icon.png"

sips -z 16 16 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_16x16.png" >/dev/null
sips -z 32 32 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_16x16@2x.png" >/dev/null
sips -z 32 32 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_32x32.png" >/dev/null
sips -z 64 64 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_32x32@2x.png" >/dev/null
sips -z 128 128 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_128x128.png" >/dev/null
sips -z 256 256 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_128x128@2x.png" >/dev/null
sips -z 256 256 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_256x256.png" >/dev/null
sips -z 512 512 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_256x256@2x.png" >/dev/null
sips -z 512 512 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_512x512.png" >/dev/null
sips -z 1024 1024 "$SQUARE_IMAGE" --out "$ICON_WORK_DIR/icon_512x512@2x.png" >/dev/null

if iconutil -c icns "$ICON_WORK_DIR" -o "$ROOT_DIR/build/icon.icns"; then
  echo "Generated build/icon.icns"
else
  echo "Skipped build/icon.icns because iconutil rejected the generated iconset"
fi

echo "Generated build/icon.png and public/icons/icon.png"
