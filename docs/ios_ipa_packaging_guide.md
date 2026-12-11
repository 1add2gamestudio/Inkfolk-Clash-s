# Inkfolk Clash iOS `.ipa` 打包发布说明

本文档说明 **Inkfolk Clash**（仓库 `Inkfolk-Clash-s`）如何从 Web 工程（React + Vite + Tailwind）经 Capacitor 封装、用 Xcode 打出 iOS 安装包，以及本地与 CI 两条出包路径。

与安卓版共用同一套思路：**玩法/渲染逻辑全在 Web 侧，Capacitor 只提供原生壳**。

---

## 一、关键参数

| 项 | 值 |
|---|---|
| iOS Bundle ID | `com.inkfolkclash.ios` |
| Capacitor appId（Android / 配置文件） | `com.inkfolkclash.game` |
| appName | `Inkfolk Clash` |
| webDir | `dist` |
| Capacitor | 8.x |
| iOS 最低版本 | 15.0 |
| 工程 | `ios/App/App.xcodeproj`（scheme `App`） |
| 签名方式 | 本地 Automatic；CI 手动（导入证书 + 描述文件） |
| Development Team | `B3TNB39X9V`（Vic Jay Pennington） |

> Bundle ID 一旦上架不可更改。App 名称、图标在 `ios/App/App/Info.plist` 与 `Assets.xcassets/AppIcon` 中修改。

---

## 二、本地打包（推荐，Automatic Signing）

本机 Xcode 已登录开发者账号，用自动签名最省事，Xcode 会自动生成/更新描述文件。

### 前置

- macOS + Xcode（本机为 27.2），且 **Xcode → Settings → Accounts** 已登录有打包权限的 Apple 开发者账号
- Node 22+
- 设备上安装需区分：Ad-hoc / Development 包要设备的 UDID 已加入对应描述文件；App Store 包走 TestFlight

### 步骤

```bash
# 1. 安装依赖（首次或依赖变更时）
npm install --legacy-peer-deps

# 2. 一键打 ad-hoc IPA（构建 web → cap sync → archive → 导出）
npm run ios:build

# 其他导出方式：
bash scripts/build-ios.sh development   # 开发包，需注册设备
bash scripts/build-ios.sh app-store     # 用于 TestFlight / App Store

# 已有 dist/ 只想重新签名打包：
bash scripts/build-ios.sh ad-hoc --skip-web

# 只做 Archive，在 Xcode Organizer 里验证/上传：
npm run ios:archive
```

产物：`dist-ipa/InkfolkClash-v<版本>-<方式>-<时间戳>.ipa`

### 需要换签名账号时

脚本默认 Team ID 为 `B3TNB39X9V`，可用环境变量覆盖：

```bash
APPLE_TEAM_ID=你的TEAMID npm run ios:build
```

---

## 三、CI 自动打包（GitHub Actions）

工作流：`.github/workflows/build-ios-ipa.yml`

触发条件与安卓版一致：push 到 `main`/`master`、`v*` tag、手动触发、PR。流程为：

```
构建 web → cap sync ios → 导入证书/描述文件 → archive → 导出 IPA
   → 上传 Artifact（保留 14 天）
   → tag/manual 发布到 Release；主分支更新 latest-ipa 滚动 Release
```

### 必须配置的 Secrets

GitHub 托管 runner **没有登录 Apple 账号**，不能用自动签名，必须把签名资产作为 Secrets 导入：

| Secret | 说明 |
|---|---|
| `IOS_CERTIFICATE_P12` | 分发证书 `.p12` 的 **Base64**（见下方生成命令） |
| `IOS_CERTIFICATE_PASSWORD` | `.p12` 的导入密码 |
| `IOS_PROVISIONING_PROFILE` | 描述文件 `.mobileprovision` 的 **Base64** |

可选 Variables（Settings → Secrets and variables → Actions → Variables）：

| Variable | 默认值 | 说明 |
|---|---|---|
| `APPLE_TEAM_ID` | `B3TNB39X9V` | Development Team ID |
| `IOS_PROVISIONING_PROFILE_NAME` | `Inkfolk Clash Ad Hoc` | 描述文件名称，须与 profile 内的 name 一致 |

生成 Base64：

```bash
base64 -i cert.p12 | tr -d '\n'          # → IOS_CERTIFICATE_P12
base64 -i profile.mobileprovision | tr -d '\n'  # → IOS_PROVISIONING_PROFILE
```

> 若任一 Secret 缺失，工作流会直接失败并提示缺哪个，不会产出无效包。

### iOS 工程需提交进仓库

当前 `ios/` 尚未被 git 跟踪（安卓 `android/` 已提交）。CI checkout 后若没有该目录，`cap sync ios` 无法运行。工作流已内置兜底：检测到缺失时自动执行 `npx cap add ios`，但这样会丢失自定义图标、启动图和 Info.plist 改动。**建议把 `ios/` 提交进仓库**（约 17MB，`.gitignore` 已排除构建产物），与安卓保持一致：

```bash
git add ios/ package.json package-lock.json scripts/ .github/workflows/build-ios-ipa.yml docs/ios_ipa_packaging_guide.md README.md
git commit -m "chore: add iOS IPA build & release pipeline"
git push
```

### 描述文件要求

- Bundle ID 必须是 `com.inkfolkclash.ios`（或 App ID 前缀匹配 `com.inkfolkclash.*`）
- Ad-hoc / Development：包含目标测试设备的 UDID
- App Store：Distribution 类型，用于 TestFlight

---

## 四、下载与安装

- **Artifact**：Actions → 对应 run → Artifacts（`InkfolkClash-<方式>-ipa`，保留 14 天）
- **Release**：仓库 Releases → `latest-ipa`（滚动更新）或对应 `v*` tag
- Ad-hoc / Development 包：设备 UDID 需在描述文件内，用 Finder / Apple Configurator 安装
- App Store 包：上传 App Store Connect → TestFlight → 测试者安装

---

## 五、上架 App Store（可选）

1. 本地或 CI 打 `app-store` 包；
2. Xcode → Window → Organizer → Validate App / Distribute App，或 `xcrun altool` / `xcrun notarytool` 上传；
3. App Store Connect 中创建 App（Bundle ID `com.inkfolkclash.ios`），填版本信息、隐私清单、截图；
4. 提交审核。

> 首次上架前请确认应用名 `Inkfolk Clash`、类别、隐私权限说明（本作无特殊权限）符合 App Store 审核规范。

---

## 六、常见问题

- **exportArchive 报 "No profiles for 'com.inkfolkclash.ios'"**：描述文件 Bundle ID 不匹配，或 CI 未配置 Secrets。
- **安装后提示"未完成签名"/无法安装**：设备 UDID 未加入 Ad-hoc/Development 描述文件；改用 TestFlight。
- **`sandbox-exec: Operation not permitted`**：某些受管环境下 xcodebuild 的 SPM 沙盒被限制，需在 Xcode GUI 中打包或调整环境权限。
- **图片打包后空白**：`src/assets` 下的图片必须用 `import` 引用（见 `EXTERNAL_CHANGES.md`），不能写 `/src/assets/...` 字符串路径。
