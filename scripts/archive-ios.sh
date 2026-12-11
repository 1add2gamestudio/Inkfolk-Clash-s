#!/usr/bin/env bash
# Inkfolk Clash — 仅做 iOS Archive（不导出 IPA），用于在 Xcode Organizer 里检查/上传。
# 用法：npm run ios:archive

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IOS_DIR="$ROOT_DIR/ios/App"
PROJECT="$IOS_DIR/App.xcodeproj"
SCHEME="App"
BUNDLE_ID="com.inkfolkclash.ios"
TEAM_ID="${APPLE_TEAM_ID:-B3TNB39X9V}"

command -v xcodebuild >/dev/null 2>&1 || { echo "错误：未找到 xcodebuild。" >&2; exit 1; }
[[ -d "$PROJECT" ]] || { echo "错误：找不到 iOS 工程 $PROJECT" >&2; exit 1; }

echo "==> 同步 Web 资源"
(cd "$ROOT_DIR" && npm run ios:sync)

ARCHIVE_PATH="$ROOT_DIR/build/ios/App-organizer.xcarchive"
mkdir -p "$ROOT_DIR/build/ios"
rm -rf "$ARCHIVE_PATH"

echo "==> Archive 到 $ARCHIVE_PATH"
xcodebuild \
  -project "$PROJECT" \
  -scheme "$SCHEME" \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$ARCHIVE_PATH" \
  DEVELOPMENT_TEAM="$TEAM_ID" \
  PRODUCT_BUNDLE_IDENTIFIER="$BUNDLE_ID" \
  -allowProvisioningUpdates \
  clean archive

echo ""
echo "✅ Archive 完成，可用 Xcode → Window → Organizer 打开并验证/上传。"
echo "   $ARCHIVE_PATH"
