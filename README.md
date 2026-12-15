<div align="center">

# ✨ 3D Parallax Card Studio

**Turn Nano Banana 3 separated layers into interactive 3D Holo Cards & Cinema Parallax Videos in seconds.**  
**把 Nano Banana 3 拆出的透明图层，10 秒变成裸眼 3D 镭射卡牌 & 电影感窗景运镜！**

[![Live Demo](https://img.shields.io/badge/🚀_在线直接体验_Live_Demo-点击免费玩-ff4d6d?style=for-the-badge)](https://yiailin1995-code.github.io/parallax-card-studio/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](./LICENSE)
[![Pure WebGL](https://img.shields.io/badge/Pure_Frontend-WebGL_零依赖-10b981?style=for-the-badge)](#-本地运行--local-development)

### 👉 [点这里直接在线体验（免费 · 免安装 · 手机电脑都能玩）](https://yiailin1995-code.github.io/parallax-card-studio/)

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/cranes-cinema.gif" alt="丹顶仙鹤 · 牡丹 窗景运镜" width="240" /><br/>
      <b>丹顶仙鹤 · 牡丹</b><br/>
      <sub>窗景运镜 + 活体微动（内置示例）</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/wukong-cinema.gif" alt="悟空 · 巨佛 窗景运镜" width="240" /><br/>
      <b>悟空 · 巨佛</b><br/>
      <sub>窗景运镜 + 披风微风 + 佛光旋转</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/pikachu-flip.gif" alt="皮卡丘 V 3D 卡牌翻转" width="240" /><br/>
      <b>皮卡丘 V · 3D 翻转</b><br/>
      <sub>3D 实体卡牌 + 金属侧边 + 360° 翻转</sub>
    </td>
  </tr>
</table>

</div>

---

## 🌟 这是什么？ / What is this?

**3D Parallax Card Studio** 是一个纯前端、零依赖的开源 WebGL 3D 多图层视差展示与创作工具。  
它是 **Nano Banana 3（图层分解 / Layer Separation）** 的绝佳下半场搭档——只需将 AI 拆出的 3~6 张透明 PNG 图层拖入网页，即可瞬间生成带有真实景深、全息轮廓光和手机陀螺仪交互的 3D 立体作品，并支持一键导出小红书 / 抖音短视频与独立交互网页。

---

## 🔥 核心亮点 / Features

- 🃏 **双展示模式自由切换**
  - **3D 实体卡牌模式**：模拟真实收藏卡物理质感，支持自定义**金属侧边**（钛银 / 鎏金 / 曜石 / 电蓝）、**轮廓光效**（镭射彩虹 Holo / 冰蓝流光 / 鎏金轮廓 / 纯白高光）、圆角半径、卡牌厚度与**自定义卡背**，双击或横滑即可 360° 翻面。
  - **窗景运镜模式**：极简画框 + 2.5D 内部相机自动巡航与推拉景深，像一面会呼吸的立体橱窗。
- 🌬️ **活体微动（Living Motion）**：支持微风摆动、云海漂移、光环旋转及飘浮火星/尘埃粒子，让静态拆层真正“活”起来。
- 📱 **手机陀螺仪裸眼 3D**：手机浏览器打开点击 `Enable motion` 授权陀螺仪，轻轻晃动手机即可感受丝滑立体视差；电脑端自动启用鼠标跟随与拖拽交互。
- 🧩 **图层工作室（专为 AI 拆层优化）**：
  - 支持批量拖拽上传透明 `PNG / WebP / JPG / SVG`，按文件名序号（如 `01_bg.png`, `02_fg.png`）自动排序并一键分配景深；
  - 支持双向景深（`-3x ~ +3x`）与**底层背景边缘补全**，大幅倾斜也不露黑边；
  - 内置 `2.5:3.5`（TCG 卡牌）、`3:4`（小红书）、`9:16`（全屏）、`1:1`、`16:9` 等多种画幅。
- 🎬 **一键导出社媒视频、GIF 与独立网页**：
  - 内置 3 种动画脚本（窗景运镜无缝循环 / 3D 卡片摇摆 / 360° 翻转展示），直接适配 **2:3 Pinterest 黄金比例（1000×1500 满铺无黑边）**、**3:4 小红书推荐比例** 与 **9:16 抖音/Reels 比例**，一键导出 `MP4/WebM` 视频或 `.gif` 动图；
  - 支持一键打包为**单个独立 `.html` 展示网页**发给朋友交互把玩，或保存/导入 `.json` 工程配置包。

---

## 🎨 内置 7 套多图层示例（打开即玩）

无需准备素材，打开网页即可在左上角切换体验：

| 示例名称 | 图层结构 | 推荐玩法 |
| :--- | :--- | :--- |
| **奔跑的小八 · 阳光走廊** | 4 层实拍纵深（蓝天远山 + 栏杆藤灯走廊 + 奔跑小八 + 近景砖墙檐口） | 窗景运镜 / 手机陀螺仪扑面视差 |
| **丹顶仙鹤 · 牡丹** | 4 层高清织锦（朱红暗纹锦 + 青金祥云 + 双飞仙鹤 + 盛放牡丹） | 窗景运镜 + 活体微动 + 3:4 导出 |
| **悟空 · 巨佛** | 4 层国风插画（佛光轮云天 + 巨佛石像 + 云海山亭 + 红披风悟空） | 窗景运镜 + 披风微风 + 佛光旋转 |
| **皮卡丘 V · 雷电** | 4 层全息卡牌（青空草地 + 雷电环 + 皮卡丘 + 高清 V 卡框） | 3D 实体卡牌 + 镭射彩虹 Holo + 翻面 |
| **重庆 · 洪崖洞夜景** | 4 层赛博山城（来福士晚霞 + 千厮门大桥江船 + 洪崖洞 + 滨江护栏） | 窗景运镜 + 鎏金光效 + 飘浮粒子 |
| **霓虹灵狐** | 5 层 TCG 收藏卡（背景 + 鸟居 + 角色 + 特效 + 卡框） | 3D 实体卡牌 + 镭射彩虹 Holo |
| **星穹圣殿** | 4 层艺术海报（星云 + 山峦 + 星碑 + 画框） | 窗景运镜 + 冰蓝流光 |

> 💡 示例素材仅用于技术效果演示与学习交流，不作任何商业用途；如有版权方要求下架，欢迎随时提 Issue 联系处理。

---

## 🚀 3 步上手：Nano Banana 3 × 3D 视差卡工作流

1. **拆出透明图层**：使用 **Nano Banana 3**（或其他支持图层分解的 AI/PS 工具）将原图拆分为 3~6 张相同画布尺寸的透明底 `PNG`（建议按从远到近命名：`01_bg.png`、`02_mid.png`、`03_hero.png`、`04_fg.png`）。
2. **拖入图层工作室**：打开 [在线网站](https://yiailin1995-code.github.io/parallax-card-studio/) → 点击左上角 **「图层工作室」** → 批量拖入图层 → 点击 **「自动分配景深」**（最底层背景建议开启边缘补全防黑边）。
3. **调光效 & 一键导出**：在「卡牌外观」中挑选金属边与轮廓光，在「示例与导出」中选择 **3:4 竖版**，一键导出无缝循环视频或 GIF 发小红书！

> 📱 **手机陀螺仪小贴士**：iOS / Android 需通过 HTTPS 网址（直接打开上方在线链接即可）点击底部 `Enable motion` 并允许传感器权限，即可晃动手机体验裸眼 3D。

---

## 💻 本地运行 / Local Development

纯静态原生 HTML / CSS / JavaScript + WebGL 实现，**无需安装 Node.js 或任何构建工具**：

```bash
git clone https://github.com/yiailin1995-code/parallax-card-studio.git
cd parallax-card-studio

# 使用任意本地静态服务器启动（例如 Python）
python3 -m http.server 8080
```

然后浏览器访问 `http://localhost:8080` 即可。

---

## 🤝 交流与支持 / Support

- 如果这个工具帮到了你，或者你用它做出了很酷的 3D 卡片，欢迎点一个免费的 **⭐ Star** 支持一下！
- 欢迎提 [Issue](https://github.com/yiailin1995-code/parallax-card-studio/issues) 反馈 Bug、许愿新特效，或提交 PR 一起完善它。

## 📄 License & Disclaimer

- 本项目代码与内置示例基于 [MIT License](./LICENSE) 开源，可自由使用、修改与二次开发。
- 所有图像处理与视频/动图导出均在浏览器本地完成，不会上传至任何服务器；请使用者自行确保所上传及分享的图片素材拥有合法版权。
