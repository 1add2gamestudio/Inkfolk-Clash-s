# Inkfolk Clash 项目扫描与营销素材清单（Asset Manifest）

> 本文档记录基于当前正式版代码库扫描整理的真实美术资产、音频轨道、上架文案与首批 3 套自媒体营销资料。所有参数与机制均已与 `src/game/` 代码核对一致。

---

## 1. 原始美术原画与商店图标

| 资产编号 | 原始项目路径 | 独立副本路径 | 说明 |
| :--- | :--- | :--- | :--- |
| ICON-1024 | `assets/appstore-icon-1024.png` | `assets/appstore-icon-1024.png` | App Store 主图标（1024×1024，无透明通道 PNG24） |
| ICON-512 | `public/icon-512.png` | `public/icon-512.png` | Google Play / Web 主图标（512×512） |
| CG-V1 | `src/assets/images/victory_banner_dawn_1795078405542.jpg` | `_marketing_assets/raw_assets/cgs/victory_banner_dawn.jpg` | **First Dawn · 破晓旌旗**（己方城堡损血 >40% 后险胜） |
| CG-V2 | `src/assets/images/victory_swarm_surge_1795078403724.jpg` | `_marketing_assets/raw_assets/cgs/victory_swarm_surge.jpg` | **Tide of Vanguard · 铁骑破阵**（己方城堡损血 1%–40% 取胜） |
| CG-V3 | `src/assets/images/victory_astral_crown_1795078445702.jpg` | `_marketing_assets/raw_assets/cgs/victory_astral_crown.jpg` | **Sovereign of the Spire · 星穹加冕**（己方城堡 100% 无伤取胜） |
| CG-D1 | `src/assets/images/defeat_rain_retreat_1795571655585.jpg` | `_marketing_assets/raw_assets/cgs/defeat_rain_retreat.jpg` | **Rain Before Dawn · 孤灯雨撤**（敌城损血 1%–40% 后落败） |
| CG-D2 | `src/assets/images/defeat_inches_short_1795078407840.jpg` | `_marketing_assets/raw_assets/cgs/defeat_inches_short.jpg` | **One Stone Short · 功亏一篑**（敌城损血 >40% 惜败） |
| CG-D3 | `src/assets/images/defeat_siege_eclipse_1795570789261.jpg` | `_marketing_assets/raw_assets/cgs/defeat_siege_eclipse.jpg` | **Ashes of the Siege · 暗日战鼓**（敌城 100% 满血时落败） |

---

## 2. 实机截图（待用最终正式包重新抓取）

> **注意**：`_marketing_assets/raw_assets/screenshots/screen_01~06.png` 为早期开发期参考截图，含旧版 UI 元素。正式提交 App Store（1290×2796 / 1320×2868）与 Google Play 前，需基于最新构建在目标分辨率重新截取 6 张干净实机图替换。

---

## 3. 音频与程序化音效资产

游戏内音乐与战斗音效由 `src/game/musicEngine.ts` + `src/game/audio.ts` + `src/game/useBattleCollisionAudio.ts` 基于 Web Audio API 100% 本地程序化实时合成。另配套 4 条宣传视频可用 `.wav` 音轨：

| 音频路径 | 风格与时长 | 适用视频 |
| :--- | :--- | :--- |
| `_marketing_assets/raw_assets/audio/bgm_heroic_march.wav` | 108 BPM 史诗行军战鼓 + 号角（22s） | 概念 PV、核心玩法演示 |
| `_marketing_assets/raw_assets/audio/bgm_warhorn_siege.wav` | 124 BPM 攻城高燃急鼓 + 刀剑高频泛音（20s） | 巨像反推高光、短视频 Kit 01 |
| `_marketing_assets/raw_assets/audio/bgm_chronicle_calm.wav` | 92 BPM 苍凉史诗铜管铺底（18s） | 5 时代进化与世界观展示 |
| `_marketing_assets/raw_assets/audio/bgm_countdown_hype.wav` | 136 BPM 强节奏预告鼓点（16s） | 发售预告 / 悬念冲刺片 |

---

## 4. 首批自媒体营销资料（3 套，位于 `_marketing_assets/social_media/`）

| 套号 | 文件路径 | 形式与渠道 | 配套资产 |
| :--- | :--- | :--- | :--- |
| **Kit 01** | `_marketing_assets/social_media/kit_01_short_video_giant_comeback.md` | 30 秒竖屏短视频脚本（抖音 / TikTok / Reels / Shorts） | `bgm_warhorn_siege.wav` + `victory_swarm_surge.jpg` + 实机录屏分镜 |
| **Kit 02** | `_marketing_assets/social_media/kit_02_carousel_5_ages_evolution.md` | 5 页进化图文轮播 + 中英双语文案（小红书 / Instagram / X） | `assets/appstore-icon-1024.png` + `victory_banner_dawn.jpg` + `victory_astral_crown.jpg` |
| **Kit 03** | `_marketing_assets/social_media/kit_03_story_post_6_chronicle_cgs.md` | 6 幅手绘战果 CG 美术赏析长帖 + 双语文案（TapTap / Reddit / X） | 全部 6 张 `_marketing_assets/raw_assets/cgs/*.jpg` |

---

## 5. 核心代码与数值来源索引

- **发布开关配置**：`src/game/config.ts`（`MONETIZATION_ENABLED = false`，v1.0.0 纯离线无广告无内购）
- **时代与兵种配置**：`src/game/content.ts`（5 大时代、进化费 `75 / 220 / 480 / 920`、15 关锯齿难度曲线、3 大波次节奏、无限 Timeline 倍率）
- **战斗引擎逻辑**：`src/game/engine.ts`（3–5 目标近战顺劈、单体精准长弓、42 粮草机械巨像 20% 护甲与 2D 霸体震地、波次全清后 `Final Charge` +80% 移速/+50% 攻城伤害）
- **战史 CG 与本地存档**：`src/game/cgCatalog.ts`、`src/game/storage.ts`
- **移动原生封装**：`capacitor.config.ts`（`com.inkfolkclash.game`）、`android/`（含定制水彩主题 `splash.png` 与 `values-v28` 挖孔安全区配置）
