#!/usr/bin/env bash
# Inkfolk Clash — iOS IPA 打包（本地，Xcode Automatic Signing）
#
# 流程：vite build → cap sync ios → xcodebuild archive → exportArchive → IPA
# 前提：Xcode 已登录 Apple 开发者账号（Automatic Signing 会自动生成/更新描述文件）
#
# 用法：
#   npm run ios:build                         # 默认 ad-hoc，输出 dist-ipa/
#   bash scripts/build-ios.sh development     # 开发包（需注册设备）
#   bash scripts/build-ios.sh app-store       # App Store / TestFlight 包
#   bash scripts/build-ios.sh ad-hoc --skip-web   # 已有 dist/ 时跳过 web 构建
#
# 产物：dist-ipa/InkfolkClash-<version>-<method>-<build>.ipa

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IOS_DIR="$ROOT_DIR/ios/App"
PROJECT="$IOS_DIR/App.xcodeproj"
SCHEME="App"
BUNDLE_ID="com.inkfolkclash.ios"
TEAM_ID="${APPLE_TEAM_ID:-B3TNB39X9V}"
METHOD="${1:-ad-hoc}"
SKIP_WEB="${2:-}"

if [[ ! "$METHOD" =~ ^(ad-hoc|development|app-store|enterprise)$ ]]; then
  echo "错误：导出方式必须是 ad-hoc / development / app-store / enterprise，收到：$METHOD" >&2
  exit 1
fi

# ---- 前置检查 ----
command -v xcodebuild >/dev/null 2>&1 || { echo "错误：未找到 xcodebuild，请先安装 Xcode。" >&2; exit 1; }
[[ -d "$PROJECT" ]] || { echo "错误：找不到 iOS 工程 $PROJECT" >&2; exit 1; }

VERSION="$(node -p "require('$ROOT_DIR/package.json').version")"
BUILD_NUM="$(date +%Y%m%d%H%M)"
IPA_NAME="InkfolkClash-v${VERSION}-${METHOD}-${BUILD_NUM}.ipa"
OUT_DIR="$ROOT_DIR/dist-ipa"
ARCHIVE_PATH="$ROOT_DIR/build/ios/App-${METHOD}.xcarchive"
EXPORT_DIR="$ROOT_DIR/build/ios/export-${METHOD}"
EXPORT_PLIST="$ROOT_DIR/build/ios/exportOptions-${METHOD}.plist"

mkdir -p "$ROOT_DIR/build/ios" "$OUT_DIR"

# ---- 1. Web 构建 + Capacitor 同步 ----
if [[ "$SKIP_WEB" != "--skip-web" ]]; then
  echo "==> [1/4] 构建 Web 资源并同步到 iOS 工程"
  (cd "$ROOT_DIR" && npm run ios:sync)
else
  echo "==> [1/4] 跳过 Web 构建（沿用现有 dist/），仅同步 Capacitor"
  (cd "$ROOT_DIR" && npx cap sync ios)
fi

# ---- 2. 生成 exportOptions plist（Automatic Signing）----
echo "==> [2/4] 生成导出配置（method=$METHOD, team=$TEAM_ID）"
cat > "$EXPORT_PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>method</key>
  <string>${METHOD}</string>
  <key>teamID</key>
  <string>${TEAM_ID}</string>
  <key>signingStyle</key>
  <string>automatic</string>
  <key>uploadSymbols</key>
  <true/>
  <key>compileBitcode</key>
  <false/>
</dict>
</plist>
EOF

# ---- 3. Archive ----
echo "==> [3/4] Archive（允许 Xcode 自动更新签名资产）"
rm -rf "$ARCHIVE_PATH"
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

# ---- 4. 导出 IPA ----
echo "==> [4/4] 导出 IPA"
rm -rf "$EXPORT_DIR"
xcodebuild \
  -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportPath "$EXPORT_DIR" \
  -exportOptionsPlist "$EXPORT_PLIST" \
  -allowProvisioningUpdates

IPA_SRC="$(find "$EXPORT_DIR" -maxdepth 1 -name '*.ipa' -print -quit)"
[[ -n "$IPA_SRC" ]] || { echo "错误：导出目录中没有 IPA，请检查上面的 xcodebuild 输出。" >&2; exit 1; }
cp "$IPA_SRC" "$OUT_DIR/$IPA_NAME"

echo ""
echo "✅ 打包完成：$OUT_DIR/$IPA_NAME"
echo "   Bundle ID: $BUNDLE_ID"
echo "   导出方式:  $METHOD"
echo "   构建时间:  $BUILD_NUM"
