# 3D Parallax Card Studio

> Zero-dependency WebGL multi-layer 3D parallax card & 2.5D cinema reel studio — upload transparent PNG layers, tilt with mouse or mobile gyroscope, add shader living motion, and export seamless-loop MP4/WebM videos, animated GIFs, or standalone interactive HTML pages.
>
> 零依赖纯原生 WebGL 多图层 3D 视差卡牌 & 2.5D 窗景运镜工作室 —— 上传多层透明 PNG，自由调节景深、轮廓光与活体微动，一键导出无缝循环社媒视频（MP4/WebM）、网页动图（GIF）或独立交互网页（HTML）。

**🌐 在线体验 / Live Demo:** https://yiailin1995-code.github.io/-parallax-card-studio/

---

## 🎬 Showcase / 效果展示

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

---

## ✨ Features / 核心功能

- **Built-in Showcase Presets / 内置精选示例**
  - **丹顶仙鹤 · 牡丹 (`Red-Crowned Cranes & Peonies`)**: 4-layer HD Chinese silk brocade parallax preset (`cranes-layers/`) showcasing crimson damask background, auspicious clouds, soaring cranes, and swaying foreground peonies.
  - **霓虹灵狐 (`Neon Kitsune`) & 星穹圣殿 (`Astral Sanctuary`)**: Pure procedural Canvas multi-layer demos (`demo-assets.js`).
- **Dual Display Modes / 双模式一键切换**
  - **3D 卡片 (`3D Card`)**: Physical rounded-rect extruded card slab with metallic side rim, glass specular sheen, real-time GPU Sobel **Contour Glow** (Holo Rainbow / Cyan / Gold / Silver), spring-physics drag, 180° flick/double-tap card-back flip, and mobile gyroscope.
  - **窗景运镜 (`Cinema Reel`)**: Stationary minimalist dark window bezel with smooth autonomous 2.5D camera pan & differential dolly zoom (background, midground, and foreground scale at perspective rates for a living film-window feel).
- **Living Motion Shaders / 逐层活体微动**
  - Built-in GPU shader micro-animations assignable per layer: **Wind (`微风披风/枝叶`)**, **Cloud Drift (`云海漂移`)**, **Halo Rotate (`法轮旋转`)**, **Breathe (`呼吸浮沉`)**, plus subtle stenciled **Ambient Embers (`飘浮微粒`)**.
- **Layer Studio / 多图层工作室**
  - Batch drag-and-drop PNG / WebP / JPG / SVG layers with automatic natural filename sorting (`01_bg.png`, `02_mid.png`, `03_fg.png`).
  - Per-layer Z-depth, scale, X/Y offset, opacity, frame clipping, contour glow toggle, background overscan edge-fill, and living motion type.
  - Customizable aspect ratio, corner radius, card thickness, metallic rim color, and custom card-back image.
- **100% Client-Side Export / 纯前端一键导出**
  - **Seamless Loop Video (`.mp4` / `.webm`, 60fps)**: Supports Cinema Reel Loop, 3D Card Sway, and 360° Flip across `Auto`, `3:4` (Xiaohongshu), `9:16` (Reels/Douyin/Live Photo), and `1:1` ratios.
  - **Web Animated GIF (`.gif`, 20fps)**: Built-in zero-dependency GIF89a encoder with Median-Cut 256-color quantization, Bayer dithering, and LZW compression.
  - **Standalone Interactive `.html`** & **Project `.json`**: Share a single self-contained interactive webpage or save/reload your layer setup anytime.

---

## 🚀 Quick Start / 快速开始

### Option 1: Deploy Free on GitHub Pages (Recommended — HTTPS included for Mobile Gyroscope)
1. Fork or push this repository to GitHub.
2. Go to **Settings → Pages → Build and deployment**.
3. Set **Source** to `Deploy from a branch`, select `main` and `/ (root)`, then click **Save**.
4. Open `https://<your-username>.github.io/<repo-name>/` on desktop or mobile.

### Option 2: Run Locally
No build tools or `npm install` required — just serve the folder with any static HTTP server:

```bash
python3 -m http.server 8765
# Open http://localhost:8765/
```

---

## 🎨 How to Prepare Custom Layers / 自定义图层建议

1. Keep all layers at the **exact same canvas resolution** (e.g. `756×1344`, `680×950`, or `1024×768`).
2. Export midground and foreground subjects as **transparent PNG / WebP**.
3. Name files in back-to-front order (e.g. `01_background.png`, `02_midground.png`, `03_character.png`, `04_foreground.png`).
4. Drag and drop all files onto the page (or into **图层工作室**) — Z-depths are distributed automatically, and enabling **背景边缘补全 (`autoFill`)** on the bottom background layer prevents black edges even at steep tilt angles.

> **Mobile Gyroscope Note / 手机陀螺仪说明**: iOS Safari and modern Android browsers require **HTTPS** (such as GitHub Pages or Vercel) to grant `DeviceOrientationEvent` permission when tapping **Enable motion**. On desktop browsers, clicking **Enable motion** automatically activates smooth mouse-hover virtual gyro tracking.

---

## 🛠 Tech Stack / 技术架构

- Pure **WebGL1** (runs universally across WebGL1 & WebGL2 browsers) with hardware **Stencil Buffer** portal clipping and custom GLSL shaders (`engine.js`).
- Pure **Vanilla JavaScript & CSS** — zero frameworks, zero external CDNs, works completely offline (`app.js`, `exporter.js`, `demo-assets.js`).

---

## 📄 License & Disclaimer / 协议与声明

- Code and built-in procedural demos (`demo-assets.js`) are released under the [MIT License](LICENSE).
- All image processing, rendering, and video/GIF exports happen **100% locally in your browser** — no user images are uploaded to any server. Users are solely responsible for ensuring they hold the necessary rights or licenses for any custom artwork they upload or share.
