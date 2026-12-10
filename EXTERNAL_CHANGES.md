# AI Studio 之外的改动记录

这个仓库主要在 Google AI Studio 里开发。凡是**没有经过 AI Studio、直接提交到 GitHub 的改动**，都记在这里，最新的写在最前面。

> 在 AI Studio 里继续开发之前，**请先拉取（pull）GitHub 上的最新代码**。如果忘了拉、导致冲突或者改动被覆盖，按下面每条记录里的「被覆盖了怎么办」处理。

---

## 2026-12-10 · 应用图标更换为「双骑士对垒」版

**提交人**：Muse（经仓库所有者确认）
**影响范围**：只换图标资源，**没有改任何玩法、数值和画面代码**。

### 为什么改

仓库所有者在上架前确认：正式图标使用「双骑士对垒」版（金骑士持剑 vs 黑骑士持矛，米色纸面底），不用蓝骑士版。这张图此前只存在于本地备份（Mac 上的 `_inkfolk-本地改动备份-20261126/icon_1024.png`，2026-11-24），从未提交进仓库，本次正式入库。

### 具体改了什么

- `assets/appstore-icon-1024.png`、`assets/icon-only.png`：换成双骑士 1024 原图。
- `public/icon-512.png`、`icon-192.png`、`apple-touch-icon.png`、`favicon.png`、`favicon-32x32.png`：由原图等比缩放生成。
- `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`：换成双骑士 1024。
- `android/app/src/main/res/mipmap-*` 的 `ic_launcher` / `ic_launcher_round` / `ic_launcher_foreground` 全部重新生成；`values/ic_launcher_background.xml` 的自适应图标背景色改为 `#EBDCBE`（与图标纸面底色一致）。

### 被覆盖了怎么办

若 AI Studio 重新生成图标把蓝骑士带回来，以 `assets/appstore-icon-1024.png` 里的双骑士图为准，重新生成各尺寸即可；两个商店后台的图标也要同步替换。

---

## 2026-12-10 · 双商店上架工程化（包名标准化、签名 AAB、iOS 工程）

**提交人**：Muse（上架流水线，经仓库所有者确认）
**影响范围**：只动打包/上架配置，**没有改任何玩法、数值和画面代码**。

### 为什么改

游戏准备上架 Google Play 与 App Store。测试期包名 `com.inkfolkclash.game` 从未提交过任何商店，现统一为组织标准包名；同时补齐签名发布包构建与 iOS 原生工程。

### 具体改了什么

1. **包名标准化**：`capacitor.config.ts` 的 `appId` 与 `android/app/build.gradle` 的 `applicationId` 改为 `com.oneaddtwo.inkfolkclash`（`namespace` 与 Java 包名保持 `com.inkfolkclash.game` 不动，不影响运行）。
2. **签名 AAB**：`.github/workflows/build-android-apk.yml` 新增「Build Signed Release AAB」步骤（非 PR 构建时执行）：versionCode 自动取 GitHub run number，用仓库 Secrets（`KEYSTORE_BASE64` / `STORE_PASSWORD` / `KEY_PASSWORD`）解码上传密钥并以 jarsigner 签名，产物 `InkfolkClash-release-vc<run>.aab` 随 debug APK 一起发布到 `latest-apk`。密钥本体不在仓库里，由上架方保管。
3. **iOS 工程**：新增 `ios/`（Capacitor 8.6.3，`@capacitor/ios` 已加入 `package.json` 依赖）：bundle ID 与安卓包名一致 `com.oneaddtwo.inkfolkclash`，仅 iPhone、仅竖屏，`Info.plist` 已预置 `ITSAppUsesNonExemptEncryption=false`，App 图标已放入素材目录。

### 被覆盖了怎么办

- 若 AI Studio 同步时把 `appId` 改回 `com.inkfolkclash.game`，打包前务必改回 `com.oneaddtwo.inkfolkclash`——商店档案与这个包名绑定，改回去向的包无法上传更新。
- `ios/` 目录与工作流的 AAB 步骤属于上架基础设施，不要删除；删掉后需要重新生成并重新配置签名。

---

## 2026-11-22 · 图片改用 import 引用（提交 `0846463`）

**提交人**：binw31103-dev（官网组）
**影响范围**：Inkfolk Clash，只改了下面 1 个文件里引用图片的几行，没有改玩法、数值和画面。

### 为什么改

原来代码里把图片写成了 `"/src/assets/images/xxx.jpg"` 这样的路径。这种路径**只在开发预览（Vite dev server）里能显示**。一旦打包，不管是网页版还是 Capacitor 打出来的 APK，`dist/` 里都没有 `src/` 目录，这些图片就会变成空白。

改法是把图片 `import` 进来再使用。这样 Vite 打包时会把图片复制进 `dist/assets/`（文件名带哈希），开发预览和正式包都能正常显示。

### 具体改了什么

#### `src/game/cgCatalog.ts`

新增的 import：

```ts
import defeatInchesShortImg from '../assets/images/defeat_inches_short_1795078407840.jpg';
import defeatRainRetreatImg from '../assets/images/defeat_rain_retreat_1795078407722.jpg';
import defeatSiegeEclipseImg from '../assets/images/defeat_siege_eclipse_1795078407548.jpg';
import victoryAstralCrownImg from '../assets/images/victory_astral_crown_1795078445702.jpg';
import victoryBannerDawnImg from '../assets/images/victory_banner_dawn_1795078405542.jpg';
import victorySwarmSurgeImg from '../assets/images/victory_swarm_surge_1795078403724.jpg';
```

改前 → 改后：

```diff
- imagePath: '/src/assets/images/victory_banner_dawn_1795078405542.jpg',
- imagePath: '/src/assets/images/victory_swarm_surge_1795078403724.jpg',
- imagePath: '/src/assets/images/victory_astral_crown_1795078445702.jpg',
- imagePath: '/src/assets/images/defeat_rain_retreat_1795078407722.jpg',
- imagePath: '/src/assets/images/defeat_inches_short_1795078407840.jpg',
- imagePath: '/src/assets/images/defeat_siege_eclipse_1795078407548.jpg',
+ imagePath: victoryBannerDawnImg,
+ imagePath: victorySwarmSurgeImg,
+ imagePath: victoryAstralCrownImg,
+ imagePath: defeatRainRetreatImg,
+ imagePath: defeatInchesShortImg,
+ imagePath: defeatSiegeEclipseImg,
```

### 以后要换图、加图怎么做

1. **只换图、不改文件名**：直接覆盖 `src/assets/images/` 里的同名文件，代码不用动。
2. **换成新文件名**：把新图放进 `src/assets/images/`，再改对应文件顶部那行 `import`，变量名不用变。例如：

   ```ts
   import 原来的变量名 from '../assets/images/新文件名.jpg';
   ```

3. **新增一张图**：在用到它的文件顶部加一行 import，路径写**相对于当前文件**的路径，例如 `src/components/` 下的文件写 `import 变量名 from '../assets/images/文件名.jpg'`，然后在代码里用这个变量，比如 `src={变量名}`、`` backgroundImage: `url("${变量名}")` ``。
4. **不要再写** `"/src/assets/..."` 这种字符串路径，开发预览里看着正常，打包后就会丢图。

在 AI Studio 里让 AI 改图时，可以直接贴这句给它：

> 引用 src/assets 里的图片时，请在文件顶部用 import 引入，再用变量引用；不要在代码里写 "/src/assets/..." 字符串路径。

### 被覆盖了怎么办

如果在 AI Studio 里没拉代码就继续改，然后同步回 GitHub，有两种可能：

- **出现合并冲突**：冲突的地方保留**你自己的玩法改动**，同时保留 `import xxxImg from ...` 这几行，引用处用变量，不用 `"/src/assets/..."`。
- **改动被直接覆盖**（APK 里这些图又变空白了）：在仓库根目录运行

  ```bash
  grep -rn "/src/assets/" src
  ```

  有输出就说明又退回了旧写法，按上面「具体改了什么」逐处改回 import 写法即可。只要你没改过这几个文件的其他内容，也可以直接恢复：

  ```bash
  git checkout 0846463 -- src/game/cgCatalog.ts
  ```

  （执行前先确认这几个文件里没有你新做的改动，否则会被一起还原。）
