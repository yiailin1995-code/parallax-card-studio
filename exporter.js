/**
 * ParallaxMediaExporter — Zero-dependency Social Media Video (MP4/WebM) & Web Animated GIF89a Exporter
 * Features:
 *  - Deterministic seamless-loop rendering (Cinema Reel / 3D Card Sway / 360° Flip)
 *  - Social ratio presets (Auto Fit, 3:4 Xiaohongshu, 9:16 Reels/Douyin, 1:1 Square)
 *  - Native MediaRecorder MP4/WebM 60fps export
 *  - Self-contained GIF89a encoder with Median-Cut 256-color quantization, RGB555 LUT, Bayer dithering & LZW
 */
(function initParallaxExporter(global) {
  'use strict';

  function computeExportDimensions(ratioMode, cardAspect, isGif) {
    // Keep even dimensions (required by H.264/VP9 codecs)
    const even = (n) => Math.max(64, Math.round(n / 2) * 2);

    // Exact Pinterest 2:3 golden ratio (1000x1500 for crisp Video Pin, 360x540 for GIF)
    if (ratioMode === '2:3') {
      return isGif ? { width: 360, height: 540 } : { width: 1000, height: 1500 };
    }

    const maxLong = isGif ? 480 : 1080;
    const minShort = isGif ? 320 : 720;

    let targetAspect = cardAspect;
    if (ratioMode === '3:4') targetAspect = 3 / 4;
    else if (ratioMode === '9:16') targetAspect = 9 / 16;
    else if (ratioMode === '1:1') targetAspect = 1.0;

    let w, h;
    if (targetAspect >= 1) {
      w = maxLong;
      h = Math.round(w / targetAspect);
      if (h < minShort && !isGif) {
        h = minShort;
        w = Math.round(h * targetAspect);
      }
    } else {
      h = maxLong;
      w = Math.round(h * targetAspect);
      if (w < minShort && !isGif) {
        w = minShort;
        h = Math.round(w / targetAspect);
      }
    }
    // Cap GIF total pixels so encoding stays fast (~2-4s) & file size stays social-friendly
    if (isGif && w * h > 440 * 440) {
      const s = Math.sqrt((440 * 440) / (w * h));
      w = Math.round(w * s);
      h = Math.round(h * s);
    }
    return { width: even(w), height: even(h) };
  }

  function paintStudioBackdrop(ctx, w, h) {
    const cx = w * 0.5;
    const cy = h * 0.42;
    const r = Math.max(w, h) * 0.85;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, '#171b24');
    grad.addColorStop(0.72, '#0b0d13');
    grad.addColorStop(1, '#07090d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // ---- 1. Seamless Loop Video Exporter (MP4 / WebM) ----
  async function exportLoopVideo(engine, options) {
    const {
      style = 'cinema',
      ratio = 'auto',
      durationSec = 4,
      fullBleed = false,
      savedCardGlow = 0.35,
      filenamePrefix = 'parallax-reel',
      onProgress = () => {},
      shouldCancel = () => false
    } = options || {};

    if (typeof MediaRecorder === 'undefined') {
      throw new Error('当前浏览器不支持 MediaRecorder 视频录制，请改用 Chrome / Safari / Edge，或使用 GIF 动图导出');
    }

    const candidates = [
      { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' }
    ];
    let picked = null;
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c.mime)) {
        picked = c;
        break;
      }
    }
    if (!picked) {
      throw new Error('当前浏览器未提供可用的视频编码格式，请改用 GIF 导出');
    }

    const { width, height } = computeExportDimensions(ratio, engine.config.aspect, false);
    const outCanvas = document.createElement('canvas');
    outCanvas.width = width;
    outCanvas.height = height;
    const ctx = outCanvas.getContext('2d', { alpha: false });

    engine.beginExportSession({ width, height, style, savedCardGlow, fullBleed });

    const chunks = [];
    const stream = outCanvas.captureStream(60);
    let recorder;
    try {
      recorder = new MediaRecorder(stream, {
        mimeType: picked.mime,
        videoBitsPerSecond: 10_000_000
      });
    } catch (_) {
      recorder = new MediaRecorder(stream, { mimeType: picked.mime });
    }

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const stoppedPromise = new Promise((resolve) => {
      recorder.onstop = () => resolve();
    });

    try {
      // Paint initial frame 0 before starting recorder so frame 0 is never black
      engine.renderExportFrame(0, durationSec);
      paintStudioBackdrop(ctx, width, height);
      ctx.drawImage(engine.canvas, 0, 0, width, height);

      recorder.start();
      const durationMs = durationSec * 1000;
      const t0 = performance.now();

      await new Promise((resolve, reject) => {
        function step(now) {
          if (shouldCancel()) {
            reject(new Error('EXPORT_CANCELLED'));
            return;
          }
          const elapsed = now - t0;
          const frac = Math.min(1, elapsed / durationMs);
          engine.renderExportFrame(frac < 1 ? frac : 0, durationSec);
          paintStudioBackdrop(ctx, width, height);
          ctx.drawImage(engine.canvas, 0, 0, width, height);
          onProgress(frac * 0.94, `正在录制高清视频 ${Math.round(frac * 100)}%`);
          if (elapsed < durationMs) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(step);
      });

      onProgress(0.96, '正在封装视频文件...');
      recorder.stop();
      await stoppedPromise;

      const ratioTag = ratio === '2:3' ? '-pinterest-2x3' : '';
      const blob = new Blob(chunks, { type: picked.mime });
      const fname = `${filenamePrefix}-${style}${ratioTag}-${durationSec}s.${picked.ext}`;
      downloadBlob(blob, fname);
      onProgress(1.0, `已导出 ${fname}`);
      return { filename: fname, ext: picked.ext, size: blob.size, width, height };
    } finally {
      if (recorder && recorder.state !== 'inactive') {
        try { recorder.stop(); } catch (_) {}
      }
      stream.getTracks().forEach((tr) => tr.stop());
      engine.endExportSession();
    }
  }

  // ---- 2. Self-Contained GIF89a Encoder (Median-Cut Palette + Bayer Dither + LZW) ----
  function buildMedianCutPalette(samplesRGB, maxColors) {
    // samplesRGB: flat Uint8Array [r,g,b, r,g,b, ...]
    const count = samplesRGB.length / 3;
    const indices = new Uint32Array(count);
    for (let i = 0; i < count; i++) indices[i] = i;

    function makeBox(start, end) {
      let rMin = 255, rMax = 0, gMin = 255, gMax = 0, bMin = 255, bMax = 0;
      for (let i = start; i < end; i++) {
        const off = indices[i] * 3;
        const r = samplesRGB[off], g = samplesRGB[off + 1], b = samplesRGB[off + 2];
        if (r < rMin) rMin = r; if (r > rMax) rMax = r;
        if (g < gMin) gMin = g; if (g > gMax) gMax = g;
        if (b < bMin) bMin = b; if (b > bMax) bMax = b;
      }
      const dr = rMax - rMin, dg = gMax - gMin, db = bMax - bMin;
      const axis = (dr >= dg && dr >= db) ? 0 : (dg >= db ? 1 : 2);
      const span = Math.max(dr, dg, db);
      return { start, end, axis, span, volume: (end - start) * span };
    }

    const boxes = [makeBox(0, count)];
    while (boxes.length < maxColors) {
      let bestIdx = -1, bestScore = 0;
      for (let i = 0; i < boxes.length; i++) {
        const bx = boxes[i];
        if (bx.end - bx.start > 1 && bx.span > 0 && bx.volume > bestScore) {
          bestScore = bx.volume;
          bestIdx = i;
        }
      }
      if (bestIdx < 0) break;
      const bx = boxes[bestIdx];
      const sub = indices.subarray(bx.start, bx.end);
      const axis = bx.axis;
      sub.sort((a, b) => samplesRGB[a * 3 + axis] - samplesRGB[b * 3 + axis]);
      const mid = (bx.start + bx.end) >> 1;
      boxes[bestIdx] = makeBox(bx.start, mid);
      boxes.push(makeBox(mid, bx.end));
    }

    const palette = new Uint8Array(256 * 3);
    for (let i = 0; i < boxes.length; i++) {
      const bx = boxes[i];
      let sr = 0, sg = 0, sb = 0;
      const n = Math.max(1, bx.end - bx.start);
      for (let j = bx.start; j < bx.end; j++) {
        const off = indices[j] * 3;
        sr += samplesRGB[off];
        sg += samplesRGB[off + 1];
        sb += samplesRGB[off + 2];
      }
      palette[i * 3 + 0] = Math.round(sr / n);
      palette[i * 3 + 1] = Math.round(sg / n);
      palette[i * 3 + 2] = Math.round(sb / n);
    }
    return { palette, colorCount: boxes.length };
  }

  function buildRGB555Lut(palette, colorCount) {
    const lut = new Uint8Array(32768);
    for (let r5 = 0; r5 < 32; r5++) {
      const r = (r5 << 3) | (r5 >> 2);
      for (let g5 = 0; g5 < 32; g5++) {
        const g = (g5 << 3) | (g5 >> 2);
        for (let b5 = 0; b5 < 32; b5++) {
          const b = (b5 << 3) | (b5 >> 2);
          let best = 0, bestD = 1e9;
          for (let c = 0; c < colorCount; c++) {
            const dr = r - palette[c * 3];
            const dg = g - palette[c * 3 + 1];
            const db = b - palette[c * 3 + 2];
            // Perceptual RGB weights
            const d = dr * dr * 2 + dg * dg * 4 + db * db;
            if (d < bestD) {
              bestD = d;
              best = c;
              if (d === 0) break;
            }
          }
          lut[(r5 << 10) | (g5 << 5) | b5] = best;
        }
      }
    }
    return lut;
  }

  function encodeLZW(indices, minCodeSize) {
    const clearCode = 1 << minCodeSize;
    const eoiCode = clearCode + 1;
    let codeSize = minCodeSize + 1;
    let nextCode = eoiCode + 1;
    const MAX_CODE = 4096;

    // Fast integer hash table for LZW dictionary (avoids GC pressure!)
    const HASH_SIZE = 8192;
    const hashKeys = new Int32Array(HASH_SIZE);
    const hashVals = new Int16Array(HASH_SIZE);
    hashKeys.fill(-1);

    const out = [];
    let curByte = 0;
    let curBits = 0;

    function writeCode(code) {
      curByte |= (code << curBits);
      curBits += codeSize;
      while (curBits >= 8) {
        out.push(curByte & 0xFF);
        curByte >>= 8;
        curBits -= 8;
      }
    }

    function resetTable() {
      hashKeys.fill(-1);
      codeSize = minCodeSize + 1;
      nextCode = eoiCode + 1;
    }

    writeCode(clearCode);
    let prefix = indices[0];

    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      let slot = ((prefix << 5) ^ k) & (HASH_SIZE - 1);
      let found = -1;
      while (hashKeys[slot] !== -1) {
        if (hashKeys[slot] === key) {
          found = hashVals[slot];
          break;
        }
        slot = (slot + 1) & (HASH_SIZE - 1);
      }

      if (found !== -1) {
        prefix = found;
      } else {
        writeCode(prefix);
        if (nextCode < MAX_CODE) {
          hashKeys[slot] = key;
          hashVals[slot] = nextCode;
          if (nextCode === (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
          nextCode++;
        } else {
          writeCode(clearCode);
          resetTable();
        }
        prefix = k;
      }
    }

    writeCode(prefix);
    writeCode(eoiCode);
    if (curBits > 0) out.push(curByte & 0xFF);
    return out;
  }

  function createGifBytes(width, height, palette, indexedFrames, delayCs) {
    const chunks = [];
    function pushBytes(arr) { chunks.push(new Uint8Array(arr)); }
    function u16(v) { return [v & 0xFF, (v >> 8) & 0xFF]; }

    // Header "GIF89a"
    pushBytes([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
    // Logical Screen Descriptor: w, h, GCT flag(1)+res(7)+sort(0)+size(7 => 256 colors)=0xF7, bg=0, aspect=0
    pushBytes([...u16(width), ...u16(height), 0xF7, 0x00, 0x00]);
    // Global Color Table (768 bytes)
    chunks.push(palette);
    // Netscape 2.0 Application Extension (infinite loop: 0)
    pushBytes([
      0x21, 0xFF, 0x0B,
      0x4E, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2E, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00
    ]);

    for (let f = 0; f < indexedFrames.length; f++) {
      // Graphic Control Extension (disposal=1 keep, delay=delayCs, no transparency)
      pushBytes([0x21, 0xF9, 0x04, 0x04, ...u16(delayCs), 0x00, 0x00]);
      // Image Descriptor
      pushBytes([0x2C, 0x00, 0x00, 0x00, 0x00, ...u16(width), ...u16(height), 0x00]);
      // LZW Minimum Code Size = 8
      const lzw = encodeLZW(indexedFrames[f], 8);
      const subBlocks = [8];
      for (let off = 0; off < lzw.length; off += 255) {
        const len = Math.min(255, lzw.length - off);
        subBlocks.push(len);
        for (let k = 0; k < len; k++) subBlocks.push(lzw[off + k]);
      }
      subBlocks.push(0x00); // Block terminator
      pushBytes(subBlocks);
    }

    // GIF Trailer
    pushBytes([0x3B]);

    let totalLen = 0;
    for (const c of chunks) totalLen += c.length;
    const result = new Uint8Array(totalLen);
    let pos = 0;
    for (const c of chunks) {
      result.set(c, pos);
      pos += c.length;
    }
    return result;
  }

  async function exportLoopGif(engine, options) {
    const {
      style = 'cinema',
      ratio = 'auto',
      durationSec = 4,
      fps = 20,
      fullBleed = false,
      savedCardGlow = 0.35,
      filenamePrefix = 'parallax-reel',
      onProgress = () => {},
      shouldCancel = () => false
    } = options || {};

    const { width, height } = computeExportDimensions(ratio, engine.config.aspect, true);
    const totalFrames = Math.max(12, Math.round(durationSec * fps));
    const delayCs = Math.max(2, Math.round(100 / fps)); // centiseconds per frame

    const outCanvas = document.createElement('canvas');
    outCanvas.width = width;
    outCanvas.height = height;
    const ctx = outCanvas.getContext('2d', { willReadFrequently: true, alpha: false });

    engine.beginExportSession({ width, height, style, savedCardGlow, fullBleed });

    try {
      const yieldUI = () => new Promise((r) => setTimeout(r, 0));

      // Step 1: Capture RGBA frames cleanly
      const rawFrames = [];
      for (let i = 0; i < totalFrames; i++) {
        if (shouldCancel()) throw new Error('EXPORT_CANCELLED');
        engine.renderExportFrame(i / totalFrames, durationSec);
        paintStudioBackdrop(ctx, width, height);
        ctx.drawImage(engine.canvas, 0, 0, width, height);
        rawFrames.push(ctx.getImageData(0, 0, width, height).data);
        if (i % 4 === 0) {
          onProgress((i / totalFrames) * 0.42, `正在渲染动图帧 ${i + 1}/${totalFrames}`);
          await yieldUI();
        }
      }

      // Step 2: Build adaptive 256-color palette sampled across 4 key frames
      onProgress(0.45, '正在优化 256 色自适应调色板...');
      await yieldUI();
      const sampleStep = Math.max(2, Math.floor((width * height) / 14000));
      const keyIdx = [0, Math.floor(totalFrames * 0.25), Math.floor(totalFrames * 0.5), Math.floor(totalFrames * 0.75)];
      const sampleList = [];
      for (const fi of keyIdx) {
        const d = rawFrames[fi];
        for (let p = 0; p < width * height; p += sampleStep) {
          const o = p * 4;
          sampleList.push(d[o], d[o + 1], d[o + 2]);
        }
      }
      const { palette, colorCount } = buildMedianCutPalette(new Uint8Array(sampleList), 256);
      const lut = buildRGB555Lut(palette, colorCount);

      // Step 3: Map each frame to palette indices with light 2x2 Bayer ordered dithering
      const bayer2 = [-4, 4, 2, -2];
      const indexedFrames = [];
      for (let f = 0; f < totalFrames; f++) {
        if (shouldCancel()) throw new Error('EXPORT_CANCELLED');
        const rgba = rawFrames[f];
        const idxBuf = new Uint8Array(width * height);
        for (let y = 0; y < height; y++) {
          const by = (y & 1) << 1;
          const rowOff = y * width;
          for (let x = 0; x < width; x++) {
            const p = rowOff + x;
            const o = p << 2;
            const dither = bayer2[by | (x & 1)];
            const r = Math.max(0, Math.min(255, rgba[o] + dither)) >> 3;
            const g = Math.max(0, Math.min(255, rgba[o + 1] + dither)) >> 3;
            const b = Math.max(0, Math.min(255, rgba[o + 2] + dither)) >> 3;
            idxBuf[p] = lut[(r << 10) | (g << 5) | b];
          }
        }
        indexedFrames.push(idxBuf);
        if (f % 4 === 0) {
          onProgress(0.48 + (f / totalFrames) * 0.44, `正在编码 GIF 帧 ${f + 1}/${totalFrames}`);
          await yieldUI();
        }
      }

      onProgress(0.95, '正在封装 GIF 动图...');
      await yieldUI();

      const ratioTag = ratio === '2:3' ? '-pinterest-2x3' : '';
      const gifBytes = createGifBytes(width, height, palette, indexedFrames, delayCs);
      const blob = new Blob([gifBytes], { type: 'image/gif' });
      const fname = `${filenamePrefix}-${style}${ratioTag}-${durationSec}s.gif`;
      downloadBlob(blob, fname);
      onProgress(1.0, `已导出 ${fname}`);
      return { filename: fname, ext: 'gif', size: blob.size, width, height, frames: totalFrames };
    } finally {
      engine.endExportSession();
    }
  }

  global.ParallaxMediaExporter = {
    exportLoopVideo,
    exportLoopGif,
    // Exposed for automated verification
    _internal: { buildMedianCutPalette, buildRGB555Lut, encodeLZW, createGifBytes }
  };
})(window);
