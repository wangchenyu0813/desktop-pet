#!/bin/bash
# 双击本文件即可在 Mac 上一键打出 .dmg 安装包（首次会自动安装依赖）
set -e
cd "$(dirname "$0")"

echo "==> 检查 Node..."
if ! command -v npm >/dev/null 2>&1; then
  echo "未检测到 Node.js，请先安装：https://nodejs.org/ （建议 LTS 版）"
  exit 1
fi

echo "==> 安装依赖（首次约 1-2 分钟）..."
npm install

echo "==> 打包 Mac 安装包（.dmg + .zip，arm64 + x64）..."
npm run dist:mac

echo "==> 完成！产物在 release/ 目录，自动打开："
open release
