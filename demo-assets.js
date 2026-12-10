/**
 * High-resolution procedural multi-layer demo cards & collector card back.
 * Generated client-side on HTML5 Canvas (zero external image URLs, 100% offline-ready).
 */
(function (global) {
  'use strict';

  const W = 750;
  const H = 1050;

  function makeCanvas(w = W, h = H) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ---- Built-in Collector Card Back ----
  function createDefaultCardBack() {
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');

    // Deep sapphire border
    const borderGrad = ctx.createLinearGradient(0, 0, W, H);
    borderGrad.addColorStop(0, '#134e9e');
    borderGrad.addColorStop(0.5, '#0c2d6b');
    borderGrad.addColorStop(1, '#1554a6');
    ctx.fillStyle = borderGrad;
    ctx.fillRect(0, 0, W, H);

    // Inner dark cosmic field
    const pad = 42;
    const innerGrad = ctx.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 540);
    innerGrad.addColorStop(0, '#1e3c78');
    innerGrad.addColorStop(0.45, '#0e1d42');
    innerGrad.addColorStop(1, '#070e24');
    ctx.fillStyle = innerGrad;
    roundedRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 26);
    ctx.fill();

    // Subtle energy vortex swirl
    ctx.save();
    ctx.translate(W / 2, H / 2);
    for (let i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8);
      const g = ctx.createLinearGradient(0, 0, 320, 120);
      g.addColorStop(0, 'rgba(122, 226, 255, 0.22)');
      g.addColorStop(0.5, 'rgba(72, 149, 239, 0.08)');
      g.addColorStop(1, 'rgba(72, 149, 239, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(48, 0);
      ctx.quadraticCurveTo(180, 90, 310, 10);
      ctx.stroke();
    }

    // Center metallic emblem
    const orbGrad = ctx.createRadialGradient(-32, -32, 10, 0, 0, 130);
    orbGrad.addColorStop(0, '#ffffff');
    orbGrad.addColorStop(0.28, '#9be8ff');
    orbGrad.addColorStop(0.6, '#2766c9');
    orbGrad.addColorStop(1, '#0c1c45');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 122, 0, Math.PI * 2);
    ctx.fill();

    // Orbit rings
    ctx.strokeStyle = 'rgba(228, 238, 135, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 178, 64, -0.45, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(122, 226, 255, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 178, 64, 0.45, 0, Math.PI * 2);
    ctx.stroke();

    // Center diamond glyph
    ctx.fillStyle = '#0c1733';
    ctx.strokeStyle = '#e4ee87';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.lineTo(42, 0);
    ctx.lineTo(0, 54);
    ctx.lineTo(-42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e4ee87';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Metallic inner border line
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.45)';
    ctx.lineWidth = 4;
    roundedRectPath(ctx, pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2, 18);
    ctx.stroke();

    // Top & Bottom brand wordmark
    ctx.fillStyle = '#e4ee87';
    ctx.font = '700 34px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '6px';
    ctx.fillText('PARALLAX STUDIO', W / 2, 148);

    ctx.save();
    ctx.translate(W / 2, H - 148);
    ctx.rotate(Math.PI);
    ctx.fillText('PARALLAX STUDIO', 0, 0);
    ctx.restore();

    return c;
  }

  // ---- Demo 1: Neon Kitsune (5-Layer Full-Art Collectible Card) ----
  function buildNeonKitsuneDemo() {
    // Layer 1: Deep Cyberpunk City & Moon Background
    const bg = makeCanvas();
    {
      const ctx = bg.getContext('2d');
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0c0b22');
      sky.addColorStop(0.42, '#221244');
      sky.addColorStop(0.72, '#4a1752');
      sky.addColorStop(1, '#120d26');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Huge luminous cyber moon
      const moonGrad = ctx.createRadialGradient(W * 0.52, H * 0.31, 20, W * 0.52, H * 0.31, 240);
      moonGrad.addColorStop(0, '#fff7d6');
      moonGrad.addColorStop(0.32, '#ff6ec7');
      moonGrad.addColorStop(0.68, 'rgba(125, 60, 255, 0.38)');
      moonGrad.addColorStop(1, 'rgba(125, 60, 255, 0)');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(W * 0.52, H * 0.31, 240, 0, Math.PI * 2);
      ctx.fill();

      // Solid moon core with retro scanline cuts
      ctx.save();
      ctx.beginPath();
      ctx.arc(W * 0.52, H * 0.31, 138, 0, Math.PI * 2);
      ctx.clip();
      const coreG = ctx.createLinearGradient(0, H * 0.16, 0, H * 0.45);
      coreG.addColorStop(0, '#fff4cc');
      coreG.addColorStop(0.55, '#ff8b94');
      coreG.addColorStop(1, '#c84bff');
      ctx.fillStyle = coreG;
      ctx.fillRect(W * 0.25, H * 0.14, 400, 350);
      ctx.fillStyle = 'rgba(34, 18, 68, 0.55)';
      for (let y = H * 0.33; y < H * 0.46; y += 16) {
        ctx.fillRect(W * 0.25, y, 400, 5);
      }
      ctx.restore();

      // Distant city skyline silhouettes
      const buildings = [
        [20, 460, 90, 590], [95, 390, 75, 660], [160, 500, 85, 550],
        [235, 420, 70, 630], [490, 410, 80, 640], [560, 470, 95, 580],
        [640, 365, 110, 685]
      ];
      buildings.forEach(([x, y, bw, bh], idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#110d29' : '#171136';
        ctx.fillRect(x, y, bw, bh);
        // Neon windows
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(92, 242, 255, 0.55)' : 'rgba(255, 96, 198, 0.52)';
        for (let wy = y + 22; wy < H - 140; wy += 24) {
          for (let wx = x + 12; wx < x + bw - 14; wx += 18) {
            if (((wx * 7 + wy * 3) % 5) !== 0) {
              ctx.fillRect(wx, wy, 8, 10);
            }
          }
        }
      });

      // Perspective neon wet floor grid
      ctx.save();
      const floorGrad = ctx.createLinearGradient(0, 720, 0, H);
      floorGrad.addColorStop(0, '#1e0e3a');
      floorGrad.addColorStop(1, '#070614');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, 730, W, H - 730);

      ctx.strokeStyle = 'rgba(0, 238, 255, 0.34)';
      ctx.lineWidth = 2;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(W / 2 + i * 34, 730);
        ctx.lineTo(W / 2 + i * 165, H);
        ctx.stroke();
      }
      for (let y = 745; y < H; y += (y - 720) * 0.28 + 12) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();

      // Atmospheric mist glow
      const mist = ctx.createRadialGradient(W * 0.5, 735, 30, W * 0.5, 735, 390);
      mist.addColorStop(0, 'rgba(255, 86, 192, 0.42)');
      mist.addColorStop(0.55, 'rgba(72, 219, 255, 0.16)');
      mist.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 420, W, 560);
    }

    // Layer 2: Midground Glowing Cyber Torii Gate & Holo Ring
    const mid = makeCanvas();
    {
      const ctx = mid.getContext('2d');
      ctx.save();

      // Holographic sacred halo ring behind hero
      ctx.strokeStyle = 'rgba(116, 240, 255, 0.78)';
      ctx.shadowColor = '#4de8ff';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.45, 225, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 92, 184, 0.72)';
      ctx.shadowColor = '#ff4eb8';
      ctx.lineWidth = 3;
      ctx.setLineDash([28, 16]);
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.45, 252, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Neon Torii Gate silhouette
      ctx.shadowColor = '#ff387d';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#1b0b2b';
      ctx.strokeStyle = '#ff4b8b';
      ctx.lineWidth = 6;

      // Left & right pillars
      ctx.fillRect(150, 290, 38, 500);
      ctx.strokeRect(150, 290, 38, 500);
      ctx.fillRect(W - 188, 290, 38, 500);
      ctx.strokeRect(W - 188, 290, 38, 500);

      // Lower lintel
      ctx.fillRect(110, 345, W - 220, 28);
      ctx.strokeRect(110, 345, W - 220, 28);

      // Curved top beam
      ctx.beginPath();
      ctx.moveTo(75, 260);
      ctx.quadraticCurveTo(W / 2, 298, W - 75, 260);
      ctx.lineTo(W - 95, 304);
      ctx.quadraticCurveTo(W / 2, 332, 95, 304);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Center plaque
      ctx.fillStyle = '#240f3b';
      ctx.strokeStyle = '#6cf0ff';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 28, 295, 56, 72);
      ctx.strokeRect(W / 2 - 28, 295, 56, 72);

      // Diagonal speed light beams
      ctx.shadowBlur = 0;
      const beamGrad = ctx.createLinearGradient(120, 180, 620, 820);
      beamGrad.addColorStop(0, 'rgba(98, 244, 255, 0)');
      beamGrad.addColorStop(0.5, 'rgba(98, 244, 255, 0.22)');
      beamGrad.addColorStop(1, 'rgba(255, 92, 184, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(80, 720);
      ctx.lineTo(540, 190);
      ctx.lineTo(620, 190);
      ctx.lineTo(175, 760);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    // Layer 3: Hero Character — Cyber Kitsune Spirit (Crisp Transparent PNG Layer)
    const hero = makeCanvas();
    {
      const ctx = hero.getContext('2d');
      ctx.save();
      ctx.translate(W * 0.5, H * 0.51);

      // Flowing luminous energy tails behind body
      const tailDefs = [
        { ang: -0.95, len: 295, col1: '#ff4fb3', col2: '#ffd86b' },
        { ang: -0.45, len: 310, col1: '#53e8ff', col2: '#ffffff' },
        { ang:  0.48, len: 305, col1: '#ff5cb8', col2: '#78f0ff' },
        { ang:  0.96, len: 285, col1: '#a259ff', col2: '#ff87cf' }
      ];
      tailDefs.forEach((t) => {
        ctx.save();
        ctx.rotate(t.ang);
        const tg = ctx.createLinearGradient(0, 60, 0, -t.len);
        tg.addColorStop(0, t.col1);
        tg.addColorStop(0.75, t.col2);
        tg.addColorStop(1, '#ffffff');
        ctx.fillStyle = tg;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 95);
        ctx.bezierCurveTo(-82, -20, -68, -t.len * 0.72, 0, -t.len);
        ctx.bezierCurveTo(72, -t.len * 0.65, 62, -10, 0, 95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Flowing cyber haori / cloak silhouette
      const cloakG = ctx.createLinearGradient(-140, -10, 150, 320);
      cloakG.addColorStop(0, '#221d42');
      cloakG.addColorStop(0.55, '#131229');
      cloakG.addColorStop(1, '#2b1345');
      ctx.fillStyle = cloakG;
      ctx.strokeStyle = '#6cf2ff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -45);
      ctx.bezierCurveTo(-115, 0, -175, 130, -195, 290);
      ctx.quadraticCurveTo(0, 330, 195, 290);
      ctx.bezierCurveTo(175, 130, 115, 0, 0, -45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner neon scarf / armor sash
      const sashG = ctx.createLinearGradient(-90, 20, 90, 220);
      sashG.addColorStop(0, '#ff3e8a');
      sashG.addColorStop(1, '#ffae42');
      ctx.fillStyle = sashG;
      ctx.strokeStyle = '#fff5d6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-64, 24);
      ctx.lineTo(64, 24);
      ctx.lineTo(86, 175);
      ctx.lineTo(0, 225);
      ctx.lineTo(-86, 175);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing cyber emblem on chest
      ctx.fillStyle = '#70f5ff';
      ctx.shadowColor = '#70f5ff';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(0, 68);
      ctx.lineTo(28, 108);
      ctx.lineTo(0, 148);
      ctx.lineTo(-28, 108);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Kitsune Mask / Head (iconic sharp silhouette!)
      ctx.save();
      ctx.translate(0, -108);

      // Fox ears
      function drawEar(sign) {
        ctx.fillStyle = '#f5f2ff';
        ctx.strokeStyle = '#181330';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(sign * 34, -52);
        ctx.lineTo(sign * 108, -178);
        ctx.lineTo(sign * 112, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner neon ear accent
        ctx.fillStyle = '#ff3d8b';
        ctx.beginPath();
        ctx.moveTo(sign * 52, -56);
        ctx.lineTo(sign * 96, -142);
        ctx.lineTo(sign * 96, -48);
        ctx.closePath();
        ctx.fill();
      }
      drawEar(-1);
      drawEar(1);

      // Porcelain-white sculpted kitsune mask
      const maskG = ctx.createLinearGradient(0, -90, 0, 105);
      maskG.addColorStop(0, '#ffffff');
      maskG.addColorStop(0.65, '#ede9ff');
      maskG.addColorStop(1, '#c5c9f5');
      ctx.fillStyle = maskG;
      ctx.strokeStyle = '#16112b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, -86);
      ctx.bezierCurveTo(106, -82, 128, -8, 104, 48);
      ctx.quadraticCurveTo(56, 102, 0, 118);
      ctx.quadraticCurveTo(-56, 102, -104, 48);
      ctx.bezierCurveTo(-128, -8, -106, -82, 0, -86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crimson kitsune facial markings
      ctx.strokeStyle = '#ff2a78';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      // Forehead crest
      ctx.fillStyle = '#ff2a78';
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(14, -40);
      ctx.lineTo(0, -18);
      ctx.lineTo(-14, -40);
      ctx.closePath();
      ctx.fill();

      // Cheek strokes
      [-1, 1].forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(s * 68, 22);
        ctx.quadraticCurveTo(s * 54, 48, s * 28, 66);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 84, 34);
        ctx.quadraticCurveTo(s * 70, 58, s * 44, 78);
        ctx.stroke();
      });

      // Glowing golden-cyan slit eyes
      [-1, 1].forEach((s) => {
        ctx.save();
        ctx.fillStyle = '#140f26';
        ctx.beginPath();
        ctx.moveTo(s * 18, 2);
        ctx.quadraticCurveTo(s * 50, -24, s * 80, -10);
        ctx.quadraticCurveTo(s * 54, 22, s * 18, 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#e8ff6b';
        ctx.shadowColor = '#e8ff6b';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(s * 28, -1);
        ctx.quadraticCurveTo(s * 50, -14, s * 68, -7);
        ctx.quadraticCurveTo(s * 50, 12, s * 28, -1);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();

      // Glowing Plasma Katana held diagonally across foreground
      ctx.save();
      ctx.rotate(-0.42);
      ctx.shadowColor = '#66f7ff';
      ctx.shadowBlur = 24;
      const bladeG = ctx.createLinearGradient(-260, 110, 270, 110);
      bladeG.addColorStop(0, '#ffffff');
      bladeG.addColorStop(0.55, '#68f2ff');
      bladeG.addColorStop(1, '#ff4fc3');
      ctx.fillStyle = bladeG;
      ctx.beginPath();
      ctx.moveTo(-190, 92);
      ctx.lineTo(255, 84);
      ctx.lineTo(295, 98);
      ctx.lineTo(255, 110);
      ctx.lineTo(-190, 110);
      ctx.closePath();
      ctx.fill();

      // Katana hilt
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#161426';
      ctx.strokeStyle = '#e4ee87';
      ctx.lineWidth = 4;
      ctx.fillRect(-295, 91, 104, 20);
      ctx.strokeRect(-295, 91, 104, 20);
      // Tsuba guard
      ctx.fillStyle = '#e4ee87';
      ctx.fillRect(-198, 74, 14, 54);
      ctx.restore();

      ctx.restore();
    }

    // Layer 4: Foreground Floating Sakura Petals & Energy Sparks
    const fx = makeCanvas();
    {
      const ctx = fx.getContext('2d');
      const petals = [
        [120, 210, 28, 0.6, '#ff85c8'],
        [635, 240, 34, -0.8, '#ffb3df'],
        [95, 570, 24, 1.1, '#7cf4ff'],
        [645, 520, 30, 0.4, '#ff7ec4'],
        [185, 760, 26, -0.5, '#e8ff78'],
        [575, 720, 32, 0.9, '#ff91cf'],
        [375, 165, 20, 0.2, '#8cf6ff'],
        [610, 380, 18, -1.2, '#ffffff']
      ];
      petals.forEach(([x, y, size, rot, col]) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.bezierCurveTo(size * 0.85, -size * 0.4, size * 0.7, size * 0.7, 0, size);
        ctx.bezierCurveTo(-size * 0.7, size * 0.7, -size * 0.85, -size * 0.4, 0, -size);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Glowing sparkle stars
      const stars = [
        [155, 340, 16, '#fff8c4'],
        [595, 185, 20, '#85f7ff'],
        [530, 625, 15, '#ff82ca'],
        [210, 645, 18, '#85f7ff'],
        [650, 650, 14, '#e8ff78']
      ];
      stars.forEach(([x, y, r, col]) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    }

    // Layer 5: Floating Collectible Card Frame & Typography Overlay
    const ui = makeCanvas();
    {
      const ctx = ui.getContext('2d');

      // Outer metallic silver/holo card rim border
      const rimG = ctx.createLinearGradient(0, 0, W, H);
      rimG.addColorStop(0, '#dfe6f2');
      rimG.addColorStop(0.3, '#8e99ad');
      rimG.addColorStop(0.55, '#f2f6ff');
      rimG.addColorStop(0.8, '#7a8499');
      rimG.addColorStop(1, '#d2dae8');
      ctx.strokeStyle = rimG;
      ctx.lineWidth = 34;
      roundedRectPath(ctx, 17, 17, W - 34, H - 34, 34);
      ctx.stroke();

      // Crisp inner hairline bevel
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2.5;
      roundedRectPath(ctx, 35, 35, W - 70, H - 70, 20);
      ctx.stroke();

      // Top Header Bar: Tag + Title + HP
      ctx.save();
      // Tag pill
      ctx.fillStyle = 'rgba(22, 26, 38, 0.78)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2;
      roundedRectPath(ctx, 52, 52, 92, 30, 15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e4ee87';
      ctx.font = '700 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EX RARE', 98, 72);

      // Card Title with crisp outline shadow
      ctx.textAlign = 'left';
      ctx.font = '800 36px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(10, 10, 22, 0.85)';
      ctx.strokeText('Neon Kitsune', 158, 82);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Neon Kitsune', 158, 82);

      // HP indicator
      ctx.textAlign = 'right';
      ctx.font = '700 18px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.strokeText('HP', W - 132, 80);
      ctx.fillStyle = '#d0dcff';
      ctx.fillText('HP', W - 132, 80);

      ctx.font = '800 38px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.strokeText('280', W - 62, 82);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('280', W - 62, 82);
      ctx.restore();

      // Bottom Skill Typography Block (floating over lower art, like the reference card!)
      ctx.save();
      const panelGrad = ctx.createLinearGradient(0, 740, 0, 995);
      panelGrad.addColorStop(0, 'rgba(14, 14, 30, 0.0)');
      panelGrad.addColorStop(0.28, 'rgba(14, 14, 30, 0.56)');
      panelGrad.addColorStop(1, 'rgba(10, 12, 24, 0.88)');
      ctx.fillStyle = panelGrad;
      roundedRectPath(ctx, 36, 745, W - 72, 268, 18);
      ctx.fill();

      // Energy orb icons
      function drawOrb(cx, cy, c1, c2) {
        const og = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 16);
        og.addColorStop(0, '#ffffff');
        og.addColorStop(0.45, c1);
        og.addColorStop(1, c2);
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      drawOrb(86, 818, '#72f2ff', '#1c53b5');
      drawOrb(124, 818, '#ff70c8', '#8d196b');

      // Skill Title
      ctx.font = '800 32px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(8, 10, 20, 0.9)';
      ctx.textAlign = 'left';
      ctx.strokeText('Prism Phantom', 156, 828);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Prism Phantom', 156, 828);

      ctx.textAlign = 'right';
      ctx.strokeText('190+', W - 64, 828);
      ctx.fillStyle = '#e4ee87';
      ctx.fillText('190+', W - 64, 828);

      // Skill description
      ctx.textAlign = 'left';
      ctx.font = '500 20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.lineWidth = 4;
      const line1 = 'Shifts between holographic planes, refracting';
      const line2 = 'incoming light into a radiant multi-layer slash.';
      ctx.strokeText(line1, 70, 872);
      ctx.fillStyle = 'rgba(242, 245, 255, 0.94)';
      ctx.fillText(line1, 70, 872);
      ctx.strokeText(line2, 70, 900);
      ctx.fillText(line2, 70, 900);

      // Bottom meta footer divider
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(64, 932);
      ctx.lineTo(W - 64, 932);
      ctx.stroke();

      ctx.font = '600 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = 'rgba(218, 226, 242, 0.85)';
      ctx.fillText('ILLUS. PARALLAX STUDIO   •   001 / 099 ★★★', 68, 964);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#e4ee87';
      ctx.fillText('3D LAYERED EDITION', W - 68, 964);
      ctx.restore();
    }

    return {
      name: '霓虹灵狐 · Neon Kitsune',
      aspect: W / H,
      layers: [
        { name: '01_背景_赛博都市', image: bg, depth: -1.0, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: true, autoFill: true },
        { name: '02_中景_霓虹鸟居', image: mid, depth: -0.42, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: true, autoFill: false },
        { name: '03_主体_灵狐角色', image: hero, depth: 0.08, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: true, autoFill: false },
        { name: '04_前景_光效花瓣', image: fx, depth: 0.42, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: true, autoFill: false },
        { name: '05_卡框_文字与边框', image: ui, depth: 0.62, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: true, autoFill: false }
      ]
    };
  }

  // ---- Demo 2: Astral Sanctuary (4-Layer Art Poster) ----
  function buildAstralSanctuaryDemo() {
    const bg = makeCanvas();
    {
      const ctx = bg.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#040814');
      g.addColorStop(0.45, '#0b1d36');
      g.addColorStop(0.8, '#13314c');
      g.addColorStop(1, '#060c18');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Nebula clouds
      const neb1 = ctx.createRadialGradient(220, 280, 20, 220, 280, 360);
      neb1.addColorStop(0, 'rgba(65, 224, 212, 0.42)');
      neb1.addColorStop(0.55, 'rgba(34, 114, 196, 0.16)');
      neb1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, W, H);

      const neb2 = ctx.createRadialGradient(560, 560, 20, 560, 560, 360);
      neb2.addColorStop(0, 'rgba(235, 198, 108, 0.32)');
      neb2.addColorStop(0.6, 'rgba(130, 74, 212, 0.14)');
      neb2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, W, H);

      // Starfield
      for (let i = 0; i < 180; i++) {
        const sx = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * W;
        const sy = (Math.sin(i * 78.233) * 19341.123 % 1 + 1) % 1 * H;
        const sr = (i % 7 === 0) ? 2.6 : 1.2;
        ctx.fillStyle = i % 5 === 0 ? '#a8f8ff' : '#ffffff';
        ctx.globalAlpha = 0.35 + (i % 6) * 0.11;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const mountains = makeCanvas();
    {
      const ctx = mountains.getContext('2d');
      // Back mountain range
      ctx.fillStyle = '#0c1f38';
      ctx.strokeStyle = 'rgba(116, 232, 240, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 690);
      ctx.lineTo(175, 510);
      ctx.lineTo(340, 640);
      ctx.lineTo(545, 470);
      ctx.lineTo(W, 650);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Closer crystalline peaks
      const fgG = ctx.createLinearGradient(0, 620, 0, H);
      fgG.addColorStop(0, '#102944');
      fgG.addColorStop(1, '#040a14');
      ctx.fillStyle = fgG;
      ctx.strokeStyle = '#73f0e8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 770);
      ctx.lineTo(130, 645);
      ctx.lineTo(270, 795);
      ctx.lineTo(480, 790);
      ctx.lineTo(625, 620);
      ctx.lineTo(W, 745);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    const monolith = makeCanvas();
    {
      const ctx = monolith.getContext('2d');
      ctx.save();
      ctx.translate(W / 2, H * 0.48);

      // Celestial golden orbital rings
      ctx.strokeStyle = '#f2d07a';
      ctx.shadowColor = '#f2d07a';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 260, 88, -0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#72f4ee';
      ctx.shadowColor = '#72f4ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 220, 220, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Floating Crystal Monolith
      const monoG = ctx.createLinearGradient(-90, -240, 90, 240);
      monoG.addColorStop(0, '#2a4d78');
      monoG.addColorStop(0.5, '#0e1b30');
      monoG.addColorStop(1, '#1b385a');
      ctx.fillStyle = monoG;
      ctx.strokeStyle = '#f5dc96';
      ctx.lineWidth = 5;
      ctx.shadowColor = '#7cf7ef';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.moveTo(0, -245);
      ctx.lineTo(108, -45);
      ctx.lineTo(76, 175);
      ctx.lineTo(0, 245);
      ctx.lineTo(-76, 175);
      ctx.lineTo(-108, -45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Center illuminated facet line & glowing core
      ctx.strokeStyle = 'rgba(130, 250, 242, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -245);
      ctx.lineTo(0, 245);
      ctx.moveTo(-108, -45);
      ctx.lineTo(0, -10);
      ctx.lineTo(108, -45);
      ctx.stroke();

      const coreG = ctx.createRadialGradient(0, -10, 4, 0, -10, 56);
      coreG.addColorStop(0, '#ffffff');
      coreG.addColorStop(0.45, '#86fff5');
      coreG.addColorStop(1, 'rgba(134, 255, 245, 0)');
      ctx.fillStyle = coreG;
      ctx.beginPath();
      ctx.arc(0, -10, 56, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    const frame = makeCanvas();
    {
      const ctx = frame.getContext('2d');
      // Gilded thin art gallery border
      ctx.strokeStyle = 'rgba(242, 212, 130, 0.82)';
      ctx.lineWidth = 6;
      roundedRectPath(ctx, 36, 36, W - 72, H - 72, 24);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(130, 245, 238, 0.45)';
      ctx.lineWidth = 2;
      roundedRectPath(ctx, 50, 50, W - 100, H - 100, 16);
      ctx.stroke();

      // Minimalist poster typography
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f5e1a4';
      ctx.font = '700 32px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('ASTRAL SANCTUARY', W / 2, 922);

      ctx.fillStyle = 'rgba(162, 235, 242, 0.85)';
      ctx.font = '500 16px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('MULTI-LAYER DEPTH DIORAMA  •  NO. 02', W / 2, 956);
    }

    return {
      name: '星穹圣殿 · Astral Sanctuary',
      aspect: W / H,
      layers: [
        { name: '01_背景_星云宇宙', image: bg, depth: -1.0, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: false, autoFill: true },
        { name: '02_中景_晶岩群山', image: mountains, depth: -0.45, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: true, autoFill: false },
        { name: '03_主体_浮空星碑', image: monolith, depth: 0.14, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: true, autoFill: false },
        { name: '04_前景_鎏金画框', image: frame, depth: 0.56, scale: 1.0, offsetX: 0, offsetY: 0, opacity: 1, visible: true, clipToFrame: true, glowEnabled: true, autoFill: false }
      ]
    };
  }

  global.DemoAssets = {
    createDefaultCardBack,
    buildNeonKitsuneDemo,
    buildAstralSanctuaryDemo
  };
})(window);
