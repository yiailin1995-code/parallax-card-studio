/**
 * ParallaxCardEngine — Zero-dependency WebGL 3D Multi-Layer Parallax & Contour Glow Engine
 * Features:
 *  - Rounded-rectangle extruded 3D card slab with metallic side rim & front/back faces
 *  - Hardware stencil-clipped 3D shadowbox window + optional pop-out layers
 *  - Perspective-compensated Z depth (perfect alignment at 0° view for any depth multiplier)
 *  - Real-time GPU Sobel luminance + alpha silhouette Contour Glow reacting to tilt angle
 *  - Critically damped spring physics for drag, 180° flip, gyroscope, and recenter
 */
(function initParallaxEngine(global) {
  'use strict';

  // ---- Minimal 4x4 Column-Major Matrix Utilities ----
  const Mat4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    perspective(fovyRad, aspect, near, far) {
      const m = new Float32Array(16);
      const f = 1.0 / Math.tan(fovyRad / 2);
      const nf = 1 / (near - far);
      m[0] = f / aspect;
      m[5] = f;
      m[10] = (far + near) * nf;
      m[11] = -1;
      m[14] = 2 * far * near * nf;
      return m;
    },
    multiply(a, b) {
      const out = new Float32Array(16);
      for (let col = 0; col < 4; col++) {
        const b0 = b[col * 4];
        const b1 = b[col * 4 + 1];
        const b2 = b[col * 4 + 2];
        const b3 = b[col * 4 + 3];
        out[col * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
        out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
        out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
      return out;
    },
    translate(x, y, z) {
      const m = Mat4.create();
      m[12] = x; m[13] = y; m[14] = z;
      return m;
    },
    scale(x, y, z) {
      const m = Mat4.create();
      m[0] = x; m[5] = y; m[10] = z;
      return m;
    },
    rotateX(rad) {
      const m = Mat4.create();
      const c = Math.cos(rad), s = Math.sin(rad);
      m[5] = c; m[6] = s; m[9] = -s; m[10] = c;
      return m;
    },
    rotateY(rad) {
      const m = Mat4.create();
      const c = Math.cos(rad), s = Math.sin(rad);
      m[0] = c; m[2] = -s; m[8] = s; m[10] = c;
      return m;
    }
  };

  // ---- GLSL Shaders (WebGL1 compatible, runs universally on WebGL1 & WebGL2) ----

  // 1. Layer Parallax + Living Motion + Real-Time Sobel Contour Glow Shader
  const LAYER_VS = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uMVP;
    uniform vec2 uCardHalfSize;
    varying vec2 vUv;
    varying vec2 vNormPos;
    void main() {
      vUv = aUv;
      vNormPos = aPos.xy / max(uCardHalfSize, vec2(0.001));
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const LAYER_FS = `
    precision highp float;
    uniform sampler2D uTex;
    uniform vec2 uTexelSize;
    uniform float uOpacity;
    uniform float uContourGlow;
    uniform float uGlowEnabled;
    uniform int uGlowStyle; // 0: holo rainbow, 1: ice cyan, 2: warm gold, 3: pure silver
    uniform vec2 uTilt;     // normalized tilt (-1..1)
    uniform float uTime;
    uniform float uAutoFill; // 1.0 for background edge clamp, 0.0 for strict transparent bounds
    uniform float uLayerDepth;
    uniform int uMotionType; // 0: none, 1: wind/cloth, 2: cloud drift, 3: halo rotate, 4: breathe
    uniform float uMotionStrength;
    uniform float uAspect;
    varying vec2 vUv;
    varying vec2 vNormPos;

    float luma(vec3 c) {
      return dot(c, vec3(0.299, 0.587, 0.114));
    }

    vec3 holoPalette(float t) {
      vec3 a = vec3(0.74, 0.80, 0.88);
      vec3 b = vec3(0.32, 0.28, 0.34);
      vec3 c = vec3(1.0, 1.0, 1.0);
      vec3 d = vec3(0.08, 0.36, 0.67);
      return a + b * cos(6.28318 * (c * t + d));
    }

    vec2 mirrorUv(vec2 uv) {
      // Smooth mirrored repeat outside [0,1] for seamless deep background overscan
      vec2 m = abs(fract(uv * 0.5 + 0.5) * 2.0 - 1.0);
      return clamp(m, 0.002, 0.998);
    }

    void main() {
      vec2 sampleUv = vUv;
      float haloPulse = 0.0;

      // Living Motion UV micro-animation (smooth, artifact-free per-layer shader motion)
      if (uMotionStrength > 0.001 && uMotionType > 0) {
        if (uMotionType == 1) {
          // Wind / Flowing cloth, feathers & overhanging autumn canopy: grounded at lower-left, billowing outward & upward
          float groundGuard = smoothstep(0.03, 0.14, sampleUv.y);
          float capeFlow = groundGuard * smoothstep(0.46, 0.80, sampleUv.x);
          float upperFlow = smoothstep(0.34, 0.45, sampleUv.y) * smoothstep(0.38, 0.58, sampleUv.x);
          float canopyFlow = smoothstep(0.48, 0.68, sampleUv.y) * 0.72;
          float flowMask = clamp(capeFlow + upperFlow * 0.85 + canopyFlow, 0.0, 1.0);
          float w1 = sin(sampleUv.x * 10.5 - uTime * 2.55 + sampleUv.y * 4.2);
          float w2 = sin(sampleUv.x * 18.0 - uTime * 4.10 - sampleUv.y * 5.8) * 0.42;
          float w3 = cos(sampleUv.y * 9.0 - uTime * 1.95 + sampleUv.x * 3.0);
          sampleUv.y += (w1 + w2) * 0.0052 * flowMask * uMotionStrength;
          sampleUv.x += w3 * 0.0028 * flowMask * uMotionStrength;
        } else if (uMotionType == 2) {
          // Rolling cloud / mist drift
          float mistRipple = sin(sampleUv.y * 6.5 + uTime * 0.65) * 0.0042;
          sampleUv.x += (sin(uTime * 0.34) * 0.016 + mistRipple) * uMotionStrength;
          sampleUv.y += cos(sampleUv.x * 4.5 + uTime * 0.48) * 0.0028 * uMotionStrength;
        } else if (uMotionType == 3) {
          // Sacred Mandala Halo slow spin (aspect-corrected around upper center 0.50, 0.84)
          vec2 center = vec2(0.50, 0.84);
          vec2 delta = sampleUv - center;
          vec2 aspDelta = vec2(delta.x * uAspect, delta.y);
          float dist = length(aspDelta);
          float innerMask = 1.0 - smoothstep(0.155, 0.225, dist);
          float angle = uTime * 0.11 * innerMask * uMotionStrength;
          float ca = cos(angle);
          float sa = sin(angle);
          vec2 rotAsp = vec2(aspDelta.x * ca - aspDelta.y * sa, aspDelta.x * sa + aspDelta.y * ca);
          sampleUv = center + vec2(rotAsp.x / max(uAspect, 0.01), rotAsp.y);
          // Subtle slow sky mist drift outside halo
          float outerCloud = 1.0 - innerMask;
          sampleUv.x += sin(uTime * 0.25 + sampleUv.y * 3.0) * 0.005 * outerCloud * uMotionStrength;
          haloPulse = innerMask * (0.5 + 0.5 * sin(uTime * 1.35)) * 0.09 * uMotionStrength;
        } else if (uMotionType == 4) {
          // Monumental slow breathing / floating
          float breath = sin(uTime * 0.95) * uMotionStrength;
          vec2 centered = sampleUv - vec2(0.5, 0.5);
          sampleUv = vec2(0.5, 0.5) + centered * (1.0 - breath * 0.0065);
          sampleUv.y += breath * 0.0038;
        }
      }

      if (uAutoFill < 0.5) {
        if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) {
          discard;
        }
      } else {
        if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) {
          sampleUv = mirrorUv(sampleUv);
        }
      }

      vec4 center = texture2D(uTex, sampleUv);
      float alpha = center.a * uOpacity;
      if (alpha < 0.004) discard;

      vec3 col = center.rgb;
      if (haloPulse > 0.0001) {
        float lum = luma(col);
        col += vec3(1.0, 0.98, 0.92) * smoothstep(0.45, 0.95, lum) * haloPulse;
      }

      // Subtle depth atmospheric shading (recessed layers slightly deeper, foreground slightly crisper)
      float depthShade = clamp(1.0 + uLayerDepth * 0.04, 0.90, 1.05);
      col *= depthShade;

      // Real-time Sobel Contour Glow
      if (uContourGlow > 0.001 && uGlowEnabled > 0.5) {
        vec2 t = uTexelSize * 1.45;
        vec4 tl = texture2D(uTex, clamp(sampleUv + vec2(-t.x,  t.y), 0.001, 0.999));
        vec4 tc = texture2D(uTex, clamp(sampleUv + vec2( 0.0,  t.y), 0.001, 0.999));
        vec4 tr = texture2D(uTex, clamp(sampleUv + vec2( t.x,  t.y), 0.001, 0.999));
        vec4 ml = texture2D(uTex, clamp(sampleUv + vec2(-t.x,  0.0), 0.001, 0.999));
        vec4 mr = texture2D(uTex, clamp(sampleUv + vec2( t.x,  0.0), 0.001, 0.999));
        vec4 bl = texture2D(uTex, clamp(sampleUv + vec2(-t.x, -t.y), 0.001, 0.999));
        vec4 bc = texture2D(uTex, clamp(sampleUv + vec2( 0.0, -t.y), 0.001, 0.999));
        vec4 br = texture2D(uTex, clamp(sampleUv + vec2( t.x, -t.y), 0.001, 0.999));

        float gxL = -luma(tl.rgb) - 2.0*luma(ml.rgb) - luma(bl.rgb)
                    + luma(tr.rgb) + 2.0*luma(mr.rgb) + luma(br.rgb);
        float gyL = -luma(tl.rgb) - 2.0*luma(tc.rgb) - luma(tr.rgb)
                    + luma(bl.rgb) + 2.0*luma(bc.rgb) + luma(br.rgb);
        float edgeL = length(vec2(gxL, gyL));

        float gxA = -tl.a - 2.0*ml.a - bl.a + tr.a + 2.0*mr.a + br.a;
        float gyA = -tl.a - 2.0*tc.a - tr.a + bl.a + 2.0*bc.a + br.a;
        float edgeA = length(vec2(gxA, gyA));

        float edge = smoothstep(0.14, 0.72, edgeL * 1.15 + edgeA * 1.35);

        // Directional tilt shimmer wave across card surface
        vec2 lightDir = normalize(vec2(0.7, 0.85) + uTilt * 1.4);
        float proj = dot(vNormPos, lightDir);
        float tiltPhase = uTilt.x * 2.4 + uTilt.y * 1.8;
        float shimmer = 0.42 + 0.58 * pow(0.5 + 0.5 * cos(proj * 3.1 - tiltPhase * 2.2), 2.0);
        float tiltEnergy = clamp(0.45 + length(uTilt) * 1.15, 0.45, 1.55);

        vec3 glowCol;
        if (uGlowStyle == 0) {
          glowCol = holoPalette(proj * 0.42 + uTilt.x * 0.65 - uTilt.y * 0.45 + 0.25);
        } else if (uGlowStyle == 1) {
          glowCol = mix(vec3(0.55, 0.92, 1.0), vec3(0.88, 0.97, 1.0), shimmer);
        } else if (uGlowStyle == 2) {
          glowCol = mix(vec3(1.0, 0.80, 0.38), vec3(1.0, 0.96, 0.82), shimmer);
        } else {
          glowCol = vec3(0.95, 0.97, 1.0);
        }

        // Blend softly with original hue so artwork stays vibrant
        vec3 tintedGlow = mix(glowCol, normalize(col + vec3(0.12)) * 1.25, 0.22);
        float strength = edge * uContourGlow * shimmer * tiltEnergy * 1.35;
        col += tintedGlow * strength;
      }

      gl_FragColor = vec4(col, alpha);
    }
  `;

  // 2. Card Base / Stencil Backing / Top Glass Specular Coat Shader
  const COAT_VS = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uMVP;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const COAT_FS = `
    precision highp float;
    uniform vec4 uBaseColor;
    uniform float uMode; // 0: solid backing, 1: top glass sheen + rim highlight
    uniform vec2 uTilt;
    uniform float uContourGlow;
    uniform int uGlowStyle;
    uniform float uCinemaBlend;
    varying vec2 vUv;

    vec3 holoPalette(float t) {
      vec3 a = vec3(0.70, 0.78, 0.88);
      vec3 b = vec3(0.30, 0.28, 0.32);
      vec3 c = vec3(1.0, 1.0, 1.0);
      vec3 d = vec3(0.05, 0.33, 0.67);
      return a + b * cos(6.28318 * (c * t + d));
    }

    void main() {
      if (uMode < 0.5) {
        gl_FragColor = uBaseColor;
        return;
      }

      // Diagonal specular glass sheen moving smoothly with card tilt (suppressed in Cinema Reel mode)
      vec2 p = vUv * 2.0 - 1.0;
      float diag = p.x * 0.72 + p.y * 0.58;
      float lightCenter = uTilt.x * 1.35 - uTilt.y * 0.95;
      float broadBand = exp(-pow((diag - lightCenter) * 2.1, 2.0)) * 0.14;
      float sharpBand = exp(-pow((diag - lightCenter * 1.12 - 0.12) * 7.5, 2.0)) * 0.13;

      // Subtle glossy corner / inner bevel rim highlight
      vec2 edgeDist = min(vUv, 1.0 - vUv);
      float minEdge = min(edgeDist.x, edgeDist.y);
      float innerRim = (1.0 - smoothstep(0.0, 0.022, minEdge)) * 0.24;

      vec3 sheenCol = vec3(0.95, 0.97, 1.0);
      if (uGlowStyle == 0) {
        sheenCol = mix(sheenCol, holoPalette(diag * 0.55 + lightCenter * 0.7), 0.42 * clamp(uContourGlow * 1.4, 0.15, 1.0));
      } else if (uGlowStyle == 1) {
        sheenCol = mix(sheenCol, vec3(0.65, 0.94, 1.0), 0.38);
      } else if (uGlowStyle == 2) {
        sheenCol = mix(sheenCol, vec3(1.0, 0.88, 0.58), 0.38);
      }

      float cardFactor = 1.0 - uCinemaBlend;
      float cardIntensity = ((broadBand + sharpBand) * (0.55 + uContourGlow * 0.85 + length(uTilt) * 0.6) + innerRim * (0.45 + uContourGlow * 0.6)) * cardFactor;

      // Sleek minimalist matte hairline frame for Cinema Reel mode (like reference video)
      float cinemaBorder = (1.0 - smoothstep(0.0, 0.0085, minEdge)) * 0.28 * uCinemaBlend;
      vec3 cinemaBorderCol = vec3(0.68, 0.73, 0.82);

      vec3 finalRgb = sheenCol * cardIntensity + cinemaBorderCol * cinemaBorder;
      float finalAlpha = clamp(cardIntensity + cinemaBorder, 0.0, 1.0);
      gl_FragColor = vec4(finalRgb, finalAlpha);
    }
  `;

  // 2b. Subtle Floating Atmospheric Embers / Dust Motes Shader (Living Motion overlay)
  const EMBERS_VS = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uMVP;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const EMBERS_FS = `
    precision highp float;
    uniform float uTime;
    uniform float uAspect;
    uniform float uStrength;
    uniform vec2 uParallax;
    varying vec2 vUv;

    float hash11(float p) {
      p = fract(p * 0.1031);
      p *= p + 33.33;
      p *= p + p;
      return fract(p);
    }

    void main() {
      if (uStrength < 0.01) discard;
      vec2 aspUv = vec2(vUv.x * uAspect, vUv.y);
      vec3 accum = vec3(0.0);
      float alphaAcc = 0.0;

      for (int i = 0; i < 18; i++) {
        float fi = float(i);
        float seedA = hash11(fi * 17.31 + 1.7);
        float seedB = hash11(fi * 31.17 + 4.2);
        float seedC = hash11(fi * 53.79 + 9.1);

        // Depth layer (0.35..1.0) controls parallax and bokeh size
        float depthW = 0.35 + 0.65 * seedC;
        float speed = 0.032 + 0.055 * seedB;

        // Rising + gentle wind drift to the right
        float py = fract(seedA + uTime * speed);
        float pxBase = fract(seedB + uTime * (0.012 + 0.025 * seedC) + sin(uTime * (0.8 + seedA) + fi) * 0.04);
        vec2 p = vec2(pxBase * uAspect, py) + uParallax * (0.08 * depthW);

        // Wrap softly in aspect space
        vec2 d = aspUv - p;
        float radius = (0.0045 + 0.0085 * depthW);
        float dist = length(d);
        float glow = exp(-pow(dist / radius, 2.0));

        // Fade in/out near top & bottom + gentle twinkle
        float lifeFade = smoothstep(0.0, 0.14, py) * (1.0 - smoothstep(0.82, 1.0, py));
        float twinkle = 0.55 + 0.45 * sin(uTime * (2.2 + seedC * 3.0) + fi * 2.1);

        // Mix subtle crimson-amber embers (near bottom/mid) and pale mist motes (higher up)
        vec3 emberCol = mix(vec3(1.0, 0.46, 0.24), vec3(1.0, 0.88, 0.68), smoothstep(0.25, 0.85, py));
        vec3 col = mix(emberCol, vec3(0.88, 0.92, 0.98), seedA * 0.48);

        float weight = glow * lifeFade * twinkle * (0.28 + 0.26 * depthW);
        accum += col * weight;
        alphaAcc += weight;
      }

      accum *= uStrength * 0.85;
      alphaAcc = clamp(alphaAcc * uStrength * 0.65, 0.0, 0.72);
      if (alphaAcc < 0.003) discard;
      gl_FragColor = vec4(accum, alphaAcc);
    }
  `;

  // 3. Card Back Face Shader
  const BACK_VS = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uMVP;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const BACK_FS = `
    precision highp float;
    uniform sampler2D uTex;
    uniform vec2 uTilt;
    uniform float uContourGlow;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(uTex, vUv);
      vec2 p = vUv * 2.0 - 1.0;
      float diag = p.x * 0.7 + p.y * 0.6;
      float sheen = exp(-pow((diag - uTilt.x * 1.2 + uTilt.y * 0.8) * 2.6, 2.0)) * (0.14 + uContourGlow * 0.12);
      vec3 col = tex.rgb + vec3(0.92, 0.95, 1.0) * sheen;
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // 4. Metallic Extruded Card Side Edge Shader
  const EDGE_VS = `
    attribute vec3 aPos;
    attribute vec3 aNormal;
    uniform mat4 uMVP;
    uniform mat4 uModel;
    varying vec3 vWorldNormal;
    varying vec3 vLocalPos;
    void main() {
      vWorldNormal = normalize((uModel * vec4(aNormal, 0.0)).xyz);
      vLocalPos = aPos;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const EDGE_FS = `
    precision highp float;
    uniform vec3 uEdgeColor;
    varying vec3 vWorldNormal;
    varying vec3 vLocalPos;
    void main() {
      vec3 N = normalize(vWorldNormal);
      vec3 L1 = normalize(vec3(0.6, 0.85, 0.9));
      vec3 L2 = normalize(vec3(-0.7, -0.4, 0.6));
      vec3 V = vec3(0.0, 0.0, 1.0);

      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0) * 0.4;
      vec3 H1 = normalize(L1 + V);
      float spec = pow(max(dot(N, H1), 0.0), 28.0) * 0.85;
      float fresnel = pow(1.0 - abs(dot(N, V)), 2.5) * 0.35;

      vec3 col = uEdgeColor * (0.28 + diff1 * 0.65 + diff2) + vec3(1.0) * (spec + fresnel);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // 5. Soft Ground/Backdrop Drop Shadow Shader
  const SHADOW_VS = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uMVP;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const SHADOW_FS = `
    precision highp float;
    varying vec2 vUv;
    void main() {
      vec2 p = abs(vUv * 2.0 - 1.0);
      vec2 q = max(p - vec2(0.56, 0.56), 0.0);
      float d = length(q);
      float alpha = smoothstep(0.44, 0.0, d) * 0.48;
      gl_FragColor = vec4(0.0, 0.0, 0.0, alpha);
    }
  `;

  // ---- Geometry Builders ----
  function buildRoundedRectPerimeter(w, h, radius, cornerSegs) {
    const hw = w / 2;
    const hh = h / 2;
    const r = Math.min(radius, hw * 0.95, hh * 0.95);
    const pts = [];
    const corners = [
      { cx:  hw - r, cy:  hh - r, a0: 0,           a1: Math.PI * 0.5 },
      { cx: -hw + r, cy:  hh - r, a0: Math.PI * 0.5, a1: Math.PI },
      { cx: -hw + r, cy: -hh + r, a0: Math.PI,     a1: Math.PI * 1.5 },
      { cx:  hw - r, cy: -hh + r, a0: Math.PI * 1.5, a1: Math.PI * 2 }
    ];
    for (let c = 0; c < 4; c++) {
      const { cx, cy, a0, a1 } = corners[c];
      for (let i = 0; i <= cornerSegs; i++) {
        const t = i / cornerSegs;
        const a = a0 + (a1 - a0) * t;
        const nx = Math.cos(a);
        const ny = Math.sin(a);
        pts.push({
          x: cx + nx * r,
          y: cy + ny * r,
          nx,
          ny
        });
      }
    }
    return pts;
  }

  function createCardGeometry(gl, w, h, radius, thickness) {
    const t = thickness / 2;
    const perimeter = buildRoundedRectPerimeter(w, h, radius, 12);
    const n = perimeter.length;

    // Front face (triangle fan converted to TRIANGLES)
    const frontVerts = [];
    for (let i = 0; i < n; i++) {
      const p0 = perimeter[i];
      const p1 = perimeter[(i + 1) % n];
      // Center
      frontVerts.push(0, 0, t, 0.5, 0.5);
      // p0
      frontVerts.push(p0.x, p0.y, t, p0.x / w + 0.5, p0.y / h + 0.5);
      // p1
      frontVerts.push(p1.x, p1.y, t, p1.x / w + 0.5, p1.y / h + 0.5);
    }

    // Back face (facing -Z, X-mirrored UVs so text reads left-to-right when flipped)
    const backVerts = [];
    for (let i = 0; i < n; i++) {
      const p0 = perimeter[i];
      const p1 = perimeter[(i + 1) % n];
      backVerts.push(0, 0, -t, 0.5, 0.5);
      backVerts.push(p1.x, p1.y, -t, 0.5 - p1.x / w, p1.y / h + 0.5);
      backVerts.push(p0.x, p0.y, -t, 0.5 - p0.x / w, p0.y / h + 0.5);
    }

    // Extruded Side Rim (pos3 + norm3)
    const edgeVerts = [];
    for (let i = 0; i < n; i++) {
      const p0 = perimeter[i];
      const p1 = perimeter[(i + 1) % n];
      // Triangle 1
      edgeVerts.push(p0.x, p0.y,  t, p0.nx, p0.ny, 0);
      edgeVerts.push(p0.x, p0.y, -t, p0.nx, p0.ny, 0);
      edgeVerts.push(p1.x, p1.y,  t, p1.nx, p1.ny, 0);
      // Triangle 2
      edgeVerts.push(p1.x, p1.y,  t, p1.nx, p1.ny, 0);
      edgeVerts.push(p0.x, p0.y, -t, p0.nx, p0.ny, 0);
      edgeVerts.push(p1.x, p1.y, -t, p1.nx, p1.ny, 0);
    }

    function makeBuf(arr) {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      return buf;
    }

    return {
      frontBuf: makeBuf(frontVerts),
      frontCount: frontVerts.length / 5,
      backBuf: makeBuf(backVerts),
      backCount: backVerts.length / 5,
      edgeBuf: makeBuf(edgeVerts),
      edgeCount: edgeVerts.length / 6
    };
  }

  function createUnitQuad(gl, overscan) {
    // overscan = 1.0 means exact [-0.5, 0.5] mapped to UV [0, 1]
    // overscan > 1.0 extends vertices & UVs linearly so UV [0,1] stays exact while outer margin handles edge clamping
    const s = 0.5 * overscan;
    const u0 = 0.5 - 0.5 * overscan;
    const u1 = 0.5 + 0.5 * overscan;
    const verts = new Float32Array([
      -s, -s, 0, u0, u0,
       s, -s, 0, u1, u0,
       s,  s, 0, u1, u1,
      -s, -s, 0, u0, u0,
       s,  s, 0, u1, u1,
      -s,  s, 0, u0, u1
    ]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    return buf;
  }

  function compileProgram(gl, vsSrc, fsSrc) {
    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const err = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error('Shader compile error: ' + err);
      }
      return sh;
    }
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
    }
    return prog;
  }

  // ---- Main Engine Class ----
  class ParallaxCardEngine {
    constructor(canvas) {
      this.canvas = canvas;
      const opts = { alpha: true, antialias: true, stencil: true, premultipliedAlpha: false, preserveDrawingBuffer: true };
      const gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
      if (!gl) {
        throw new Error('WebGL is not supported in this browser.');
      }
      this.gl = gl;

      this.programs = {
        layer: compileProgram(gl, LAYER_VS, LAYER_FS),
        coat: compileProgram(gl, COAT_VS, COAT_FS),
        embers: compileProgram(gl, EMBERS_VS, EMBERS_FS),
        back: compileProgram(gl, BACK_VS, BACK_FS),
        edge: compileProgram(gl, EDGE_VS, EDGE_FS),
        shadow: compileProgram(gl, SHADOW_VS, SHADOW_FS)
      };

      this.quadExact = createUnitQuad(gl, 1.0);
      this.quadOverscan = createUnitQuad(gl, 1.75);

      // Card visual & Cinema Reel parameters
      this.config = {
        aspect: 2.5 / 3.5,       // width / height
        cornerRadius: 0.068,     // fraction of min(W, H)
        thickness: 0.036,
        edgeColor: [0.76, 0.79, 0.84],
        depthMultiplier: 1.50,   // -3.0 .. +3.0
        contourGlow: 0.35,       // 0.0 .. 1.0
        glowStyle: 0,            // 0: holo, 1: cyan, 2: gold, 3: silver
        uiHidden: false,
        // Dual Mode & Living Motion
        viewMode: 'card',        // 'card' (3D physical card) | 'cinema' (stationary window + 2.5D camera reel)
        cinemaAutoPlay: true,    // continuous smooth pan + dolly choreography
        cinemaSpeed: 1.0,        // 0.2 .. 2.0
        cinemaPan: 1.0,          // 0.3 .. 1.8 lateral camera glide range
        cinemaDolly: 1.0,        // 0.0 .. 1.8 differential push-in/pull-out zoom
        livingMotion: false,     // per-layer shader micro-motion (cape wind, cloud drift, halo spin, breathe)
        livingStrength: 1.0,     // 0.0 .. 1.8
        ambientEmbers: true      // subtle floating dust/ember particles when livingMotion is on
      };

      this.cardH = 2.0;
      this.cardW = this.cardH * this.config.aspect;
      this.camZ = 4.6;
      this.cardGeom = null;
      this.rebuildGeometry();

      // Layers & Textures
      this.layers = []; // { id, name, tex, width, height, depth, scale, offsetX, offsetY, opacity, visible, clipToFrame, glowEnabled, autoFill, motionType, dataUrl }
      this.backTex = null;

      // Interaction & Spring Physics State (3D Card mode)
      this.rotX = 0;
      this.rotY = 0;
      this.velX = 0;
      this.velY = 0;
      this.targetRotX = 0;
      this.targetRotY = 0;
      this.flipped = false;      // false => 0, true => PI
      this.isDragging = false;
      this.dragRotX = 0;
      this.dragRotY = 0;

      // Cinema Reel Mode Smooth Blend & Camera State
      this.cinemaBlend = 0;      // 0 = pure 3D card, 1 = pure Cinema Window Reel
      this.cinemaPhase = 0;      // advances smoothly when cinemaAutoPlay is active
      this.cinemaAutoBlend = 1;  // smoothly eases auto motion in/out on pause/play
      this.cinemaUserPanX = 0;   // interactive drag offset in cinema mode
      this.cinemaUserPanY = 0;
      this.cinemaDragPanX = 0;
      this.cinemaDragPanY = 0;
      this.livingBlend = 0;      // smooth fade in/out for living shader motion

      // Gyro / Virtual motion offsets
      this.motionOffsetX = 0;
      this.motionOffsetY = 0;

      // Smooth UI-hide vertical shift & zoom
      this.stageOffsetY = 0.22;
      this.targetStageOffsetY = 0.22;
      this.stageZoom = 1.0;
      this.targetStageZoom = 1.0;

      this.startTime = performance.now();
      this.lastFrame = this.startTime;
      this._rafId = null;
      this._enabledAttrs = new Set();

      this.resize();
      this.start();
    }

    rebuildGeometry() {
      const gl = this.gl;
      if (this.cardGeom) {
        gl.deleteBuffer(this.cardGeom.frontBuf);
        gl.deleteBuffer(this.cardGeom.backBuf);
        gl.deleteBuffer(this.cardGeom.edgeBuf);
      }
      this.cardH = 2.0;
      this.cardW = this.cardH * this.config.aspect;
      const r = this.config.cornerRadius * Math.min(this.cardW, this.cardH);
      this.cardGeom = createCardGeometry(gl, this.cardW, this.cardH, r, this.config.thickness);
    }

    setConfig(patch) {
      let needGeom = false;
      if (patch.aspect !== undefined && Math.abs(patch.aspect - this.config.aspect) > 0.0005) {
        this.config.aspect = Math.max(0.35, Math.min(2.4, patch.aspect));
        needGeom = true;
      }
      if (patch.cornerRadius !== undefined && Math.abs(patch.cornerRadius - this.config.cornerRadius) > 0.0005) {
        this.config.cornerRadius = Math.max(0.0, Math.min(0.25, patch.cornerRadius));
        needGeom = true;
      }
      if (patch.thickness !== undefined && Math.abs(patch.thickness - this.config.thickness) > 0.0005) {
        this.config.thickness = Math.max(0.008, Math.min(0.12, patch.thickness));
        needGeom = true;
      }
      if (patch.edgeColor !== undefined) this.config.edgeColor = patch.edgeColor;
      if (patch.depthMultiplier !== undefined) this.config.depthMultiplier = patch.depthMultiplier;
      if (patch.contourGlow !== undefined) this.config.contourGlow = patch.contourGlow;
      if (patch.glowStyle !== undefined) this.config.glowStyle = patch.glowStyle;
      if (patch.viewMode !== undefined) {
        this.config.viewMode = patch.viewMode === 'cinema' ? 'cinema' : 'card';
        if (this.config.viewMode === 'cinema') {
          // Ensure upright front-facing window frame when entering Cinema Reel mode
          this.flipped = false;
          const nearestFull = Math.round(this.rotY / (Math.PI * 2));
          this.targetRotY = nearestFull * Math.PI * 2;
          this.targetRotX = 0;
        }
      }
      if (patch.cinemaAutoPlay !== undefined) this.config.cinemaAutoPlay = Boolean(patch.cinemaAutoPlay);
      if (patch.cinemaSpeed !== undefined) this.config.cinemaSpeed = Math.max(0.1, Math.min(2.5, patch.cinemaSpeed));
      if (patch.cinemaPan !== undefined) this.config.cinemaPan = Math.max(0.0, Math.min(2.2, patch.cinemaPan));
      if (patch.cinemaDolly !== undefined) this.config.cinemaDolly = Math.max(0.0, Math.min(2.2, patch.cinemaDolly));
      if (patch.livingMotion !== undefined) this.config.livingMotion = Boolean(patch.livingMotion);
      if (patch.livingStrength !== undefined) this.config.livingStrength = Math.max(0.0, Math.min(2.0, patch.livingStrength));
      if (patch.ambientEmbers !== undefined) this.config.ambientEmbers = Boolean(patch.ambientEmbers);
      if (patch.uiHidden !== undefined) {
        this.config.uiHidden = patch.uiHidden;
        this.updateStageFraming();
      }
      if (needGeom) {
        this.rebuildGeometry();
        this.updateStageFraming();
      }
    }

    updateStageFraming() {
      // Shift card slightly above bottom dock when UI is visible, center & enlarge when UI is hidden
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      const viewportAspect = w / Math.max(h, 1);

      // Compute responsive fit so wide or tall cards always fit gracefully inside viewport
      const fovRad = 32 * Math.PI / 180;
      const halfVisH = Math.tan(fovRad / 2) * this.camZ;
      const halfVisW = halfVisH * viewportAspect;

      const availHFrac = this.config.uiHidden ? 0.84 : 0.62;
      const availWFrac = this.config.uiHidden ? 0.86 : 0.82;

      const scaleH = (halfVisH * 2 * availHFrac) / this.cardH;
      const scaleW = (halfVisW * 2 * availWFrac) / this.cardW;
      this.targetStageZoom = Math.min(scaleH, scaleW, 1.38);

      this.targetStageOffsetY = this.config.uiHidden ? 0.0 : halfVisH * 0.24;
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.gl.viewport(0, 0, w, h);
      this.updateStageFraming();
    }

    uploadTexture(imageSource) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imageSource);
      return tex;
    }

    setBackImage(imageSource) {
      const gl = this.gl;
      if (this.backTex) gl.deleteTexture(this.backTex);
      this.backTex = this.uploadTexture(imageSource);
    }

    setLayers(layerSpecs) {
      const gl = this.gl;
      for (const l of this.layers) {
        if (l.tex) gl.deleteTexture(l.tex);
      }
      this.layers = layerSpecs.map((spec) => ({
        ...spec,
        tex: this.uploadTexture(spec.image)
      }));
    }

    updateLayerProps(id, patch) {
      const layer = this.layers.find((l) => l.id === id);
      if (layer) Object.assign(layer, patch);
    }

    // ---- Interaction Controls ----
    beginDrag() {
      this.isDragging = true;
      if (this.config.viewMode === 'cinema') {
        this.cinemaDragPanX = this.cinemaUserPanX;
        this.cinemaDragPanY = this.cinemaUserPanY;
        return;
      }
      this.dragRotX = this.rotX;
      this.dragRotY = this.rotY;
      this.velX = 0;
      this.velY = 0;
    }

    dragBy(dxPixels, dyPixels) {
      if (!this.isDragging) return;
      if (this.config.viewMode === 'cinema') {
        const panSens = 0.0055;
        this.cinemaDragPanX = Math.max(-1.35, Math.min(1.35, this.cinemaDragPanX + dxPixels * panSens));
        this.cinemaDragPanY = Math.max(-1.0, Math.min(1.0, this.cinemaDragPanY - dyPixels * panSens));
        return;
      }
      const sensitivity = 0.0085;
      this.dragRotY += dxPixels * sensitivity;
      this.dragRotX = Math.max(-0.95, Math.min(0.95, this.dragRotX + dyPixels * sensitivity));
    }

    endDrag(flickVelX = 0) {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.config.viewMode === 'cinema') {
        this.cinemaDragPanX = 0;
        this.cinemaDragPanY = 0;
        return;
      }

      // Determine whether to flip to front or back based on current angle + flick velocity
      const projectedY = this.dragRotY + flickVelX * 0.16;
      const nearestHalfTurn = Math.round(projectedY / Math.PI);
      this.flipped = (Math.abs(nearestHalfTurn) % 2) === 1;
      this.targetRotY = nearestHalfTurn * Math.PI;
      this.targetRotX = 0;
    }

    flip() {
      if (this.config.viewMode === 'cinema') return;
      this.flipped = !this.flipped;
      const currentHalf = Math.round(this.rotY / Math.PI);
      const isCurrentlyOdd = (Math.abs(currentHalf) % 2) === 1;
      const targetHalf = isCurrentlyOdd === this.flipped ? currentHalf : currentHalf + 1;
      this.targetRotY = targetHalf * Math.PI;
      this.targetRotX = 0;
    }

    recenter() {
      this.flipped = false;
      // Snap to nearest even multiple of PI (front face)
      const nearestFull = Math.round(this.rotY / (Math.PI * 2));
      this.targetRotY = nearestFull * Math.PI * 2;
      this.targetRotX = 0;
      this.motionOffsetX = 0;
      this.motionOffsetY = 0;
      this.cinemaUserPanX = 0;
      this.cinemaUserPanY = 0;
      this.cinemaDragPanX = 0;
      this.cinemaDragPanY = 0;
      if (this.config.viewMode === 'cinema') {
        this.cinemaPhase = 0;
      }
    }

    setMotionTilt(pitchRad, yawRad) {
      this.motionOffsetX = Math.max(-0.65, Math.min(0.65, pitchRad));
      this.motionOffsetY = Math.max(-0.65, Math.min(0.65, yawRad));
    }

    start() {
      const tick = (now) => {
        const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
        this.lastFrame = now;
        if (!this._exporting) {
          this.stepPhysics(dt);
          this.render((now - this.startTime) / 1000);
        }
        this._rafId = requestAnimationFrame(tick);
      };
      this._rafId = requestAnimationFrame(tick);
    }

    beginExportSession({ width, height, style = 'cinema', savedCardGlow = 0.35, fullBleed = false }) {
      const useFullBleed = Boolean(fullBleed) && style === 'cinema';
      this._savedExportState = {
        canvasW: this.canvas.width,
        canvasH: this.canvas.height,
        rotX: this.rotX,
        rotY: this.rotY,
        velX: this.velX,
        velY: this.velY,
        cinemaBlend: this.cinemaBlend,
        cinemaPhase: this.cinemaPhase,
        cinemaAutoBlend: this.cinemaAutoBlend,
        livingBlend: this.livingBlend,
        stageOffsetY: this.stageOffsetY,
        stageZoom: this.stageZoom,
        contourGlow: this.config.contourGlow,
        viewMode: this.config.viewMode,
        cornerRadius: this.config.cornerRadius
      };
      this._exporting = true;
      this._exportStyle = style;
      this._exportSavedGlow = savedCardGlow;
      this._exportFullBleed = useFullBleed;

      if (useFullBleed && this.config.cornerRadius > 0.0001) {
        this.config.cornerRadius = 0.0;
        this.rebuildGeometry();
      }

      this.canvas.width = width;
      this.canvas.height = height;
      this.gl.viewport(0, 0, width, height);

      // Compute balanced framing (or 100% cover full-bleed for Pinterest / borderless cinema export)
      const exportAspect = width / Math.max(height, 1);
      const fovRad = 32 * Math.PI / 180;
      const halfVisH = Math.tan(fovRad / 2) * this.camZ;
      const halfVisW = halfVisH * exportAspect;
      if (useFullBleed) {
        const scaleH = (halfVisH * 2) / this.cardH;
        const scaleW = (halfVisW * 2) / this.cardW;
        this.stageZoom = Math.max(scaleH, scaleW) * 1.006;
      } else {
        const marginFrac = style === 'cinema' ? 0.90 : 0.80;
        const scaleH = (halfVisH * 2 * marginFrac) / this.cardH;
        const scaleW = (halfVisW * 2 * marginFrac) / this.cardW;
        this.stageZoom = Math.min(scaleH, scaleW);
      }
      this.stageOffsetY = 0;
    }

    renderExportFrame(progress, durationSec = 4.0) {
      if (!this._exporting) return;
      const p = ((progress % 1) + 1) % 1;
      const theta = p * Math.PI * 2;
      const style = this._exportStyle || 'cinema';

      this.livingBlend = this.config.livingMotion ? 1.0 : 0.0;

      if (style === 'cinema') {
        this.cinemaBlend = 1.0;
        this.cinemaAutoBlend = 1.0;
        this.rotX = 0;
        this.rotY = 0;
        this.config.contourGlow = 0.0;
        // Exact 2*PI periodic cinema pan + dolly for 100% seamless infinite loop!
        this._exportCamera = {
          panX: (Math.sin(theta) * 0.84 + Math.sin(theta * 2) * 0.16) * this.config.cinemaPan,
          panY: Math.sin(theta + 0.85) * 0.34 * this.config.cinemaPan,
          dolly: (0.5 - 0.5 * Math.cos(theta)) * this.config.cinemaDolly
        };
      } else if (style === 'flip') {
        this.cinemaBlend = 0.0;
        this._exportCamera = null;
        this.config.contourGlow = Math.max(this._exportSavedGlow ?? 0.35, 0.25);
        // Smooth eased 360-degree showcase spin with gentle vertical pitch
        const eased = p - Math.sin(theta) / (Math.PI * 2) * 0.35;
        this.rotY = eased * Math.PI * 2;
        this.rotX = Math.sin(theta * 2) * 0.14;
      } else {
        // 'card': Smooth Lissajous figure-8 3D card sway (exact seamless loop!)
        this.cinemaBlend = 0.0;
        this._exportCamera = null;
        this.config.contourGlow = Math.max(this._exportSavedGlow ?? 0.35, 0.28);
        this.rotY = Math.sin(theta) * 0.42;
        this.rotX = Math.sin(theta * 2) * 0.17;
      }

      // Periodic shader time for smooth living motion
      this.render(p * durationSec);
    }

    endExportSession() {
      if (!this._exporting) return;
      const s = this._savedExportState;
      const hadFullBleed = this._exportFullBleed;
      this._exporting = false;
      this._exportCamera = null;
      this._exportFullBleed = false;
      if (s) {
        this.rotX = s.rotX;
        this.rotY = s.rotY;
        this.velX = s.velX;
        this.velY = s.velY;
        this.cinemaBlend = s.cinemaBlend;
        this.cinemaPhase = s.cinemaPhase;
        this.cinemaAutoBlend = s.cinemaAutoBlend;
        this.livingBlend = s.livingBlend;
        this.stageOffsetY = s.stageOffsetY;
        this.stageZoom = s.stageZoom;
        this.config.contourGlow = s.contourGlow;
        this.config.viewMode = s.viewMode;
        if (hadFullBleed && Math.abs(this.config.cornerRadius - s.cornerRadius) > 0.0001) {
          this.config.cornerRadius = s.cornerRadius;
          this.rebuildGeometry();
        }
      }
      this.resize();
    }

    stepPhysics(dt) {
      // Smooth framing & mode transitions
      const lerpUI = 1 - Math.exp(-8 * dt);
      this.stageOffsetY += (this.targetStageOffsetY - this.stageOffsetY) * lerpUI;
      this.stageZoom += (this.targetStageZoom - this.stageZoom) * lerpUI;

      const targetCinema = this.config.viewMode === 'cinema' ? 1 : 0;
      this.cinemaBlend += (targetCinema - this.cinemaBlend) * (1 - Math.exp(-7 * dt));

      const targetAuto = (this.config.viewMode === 'cinema' && this.config.cinemaAutoPlay) ? 1 : 0;
      this.cinemaAutoBlend += (targetAuto - this.cinemaAutoBlend) * (1 - Math.exp(-5 * dt));

      const targetLiving = this.config.livingMotion ? 1 : 0;
      this.livingBlend += (targetLiving - this.livingBlend) * (1 - Math.exp(-6 * dt));

      if (this.cinemaBlend > 0.005 && this.config.cinemaAutoPlay) {
        this.cinemaPhase += dt * this.config.cinemaSpeed;
      }

      // Cinema interactive drag pan spring
      if (this.isDragging && this.config.viewMode === 'cinema') {
        const panFollow = 1 - Math.exp(-18 * dt);
        this.cinemaUserPanX += (this.cinemaDragPanX - this.cinemaUserPanX) * panFollow;
        this.cinemaUserPanY += (this.cinemaDragPanY - this.cinemaUserPanY) * panFollow;
      } else {
        const panReturn = 1 - Math.exp(-5.5 * dt);
        this.cinemaUserPanX += (0 - this.cinemaUserPanX) * panReturn;
        this.cinemaUserPanY += (0 - this.cinemaUserPanY) * panReturn;
      }

      if (this.isDragging && this.config.viewMode === 'card') {
        const follow = 1 - Math.exp(-26 * dt);
        this.rotX += (this.dragRotX - this.rotX) * follow;
        this.rotY += (this.dragRotY - this.rotY) * follow;
      } else {
        // In Cinema mode, keep the outer card window rock-steady upright (0°) so the brain locks onto the window frame!
        const inCinema = this.config.viewMode === 'cinema';
        const goalX = inCinema ? (-this.cinemaUserPanY * 0.018) : (this.targetRotX + this.motionOffsetX);
        const goalY = inCinema ? (this.targetRotY + this.cinemaUserPanX * 0.022) : (this.targetRotY + (this.flipped ? -this.motionOffsetY : this.motionOffsetY));
        const stiffness = 85;
        const damping = 15.5;
        const accX = (goalX - this.rotX) * stiffness - this.velX * damping;
        const accY = (goalY - this.rotY) * stiffness - this.velY * damping;
        this.velX += accX * dt;
        this.velY += accY * dt;
        this.rotX += this.velX * dt;
        this.rotY += this.velY * dt;
      }
    }

    _resolveMotionType(layer, index, totalCount) {
      const m = layer.motionType || 'auto';
      if (m === 'none') return 0;
      if (m === 'wind') return 1;
      if (m === 'drift') return 2;
      if (m === 'rotate') return 3;
      if (m === 'breathe') return 4;
      // 'auto' heuristic for uploaded custom layers
      if (index === totalCount - 1 && layer.depth >= 0.25) return 1; // Foreground subject -> gentle breeze
      if (layer.autoFill) return 2;                                   // Cloud/sky overscan -> slow drift
      if (index === 0) return 2;                                      // Deep background -> slow drift
      return 4;                                                       // Midground hero -> monumental breathe
    }

    render(timeSec) {
      const gl = this.gl;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const aspect = w / Math.max(h, 1);

      gl.stencilMask(0xFF);
      gl.depthMask(true);
      gl.clearColor(0, 0, 0, 0);
      gl.clearStencil(0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);

      const proj = Mat4.perspective(32 * Math.PI / 180, aspect, 0.1, 30.0);
      const view = Mat4.translate(0, 0, -this.camZ);
      const vp = Mat4.multiply(proj, view);

      const modelScale = Mat4.scale(this.stageZoom, this.stageZoom, this.stageZoom);
      const modelRot = Mat4.multiply(Mat4.rotateY(this.rotY), Mat4.rotateX(this.rotX));
      const modelTrans = Mat4.translate(0, this.stageOffsetY, 0);
      const cardModel = Mat4.multiply(modelTrans, Mat4.multiply(modelRot, modelScale));
      const cardMVP = Mat4.multiply(vp, cardModel);

      // Determine exact front-facing visibility using transformed card +Z normal
      // Column 2 of modelRot is the world-space normal of the card's front face!
      const nx = modelRot[8];
      const ny = modelRot[9];
      const nz = modelRot[10];
      // Vector from card center (0, stageOffsetY, 0) to camera (0, 0, camZ)
      const vx = 0;
      const vy = -this.stageOffsetY;
      const vz = this.camZ;
      const frontFacing = (nx * vx + ny * vy + nz * vz) > 0;

      // Normalized local tilt vector for specular/contour sheen
      const tiltX = Math.sin(this.rotY);
      const tiltY = Math.sin(this.rotX);

      // Cinema Reel virtual camera pan + differential dolly state
      const cb = this.cinemaBlend;
      let cinemaPanX, cinemaPanY, cinemaDolly;
      if (this._exportCamera) {
        cinemaPanX = this._exportCamera.panX;
        cinemaPanY = this._exportCamera.panY;
        cinemaDolly = this._exportCamera.dolly;
      } else {
        const tC = this.cinemaPhase;
        const autoW = this.cinemaAutoBlend;
        const autoPanX = Math.sin(tC * 0.68) * 0.80 + Math.sin(tC * 0.29 + 0.7) * 0.20;
        const autoPanY = Math.sin(tC * 0.46 + 1.1) * 0.40 + Math.cos(tC * 0.23) * 0.14;
        const autoDolly = 0.5 + 0.5 * Math.sin(tC * 0.50 - 1.2);
        cinemaPanX = (autoPanX * autoW + this.cinemaUserPanX + this.motionOffsetY * 1.45 * cb) * this.config.cinemaPan;
        cinemaPanY = (autoPanY * autoW + this.cinemaUserPanY - this.motionOffsetX * 1.15 * cb) * this.config.cinemaPan;
        cinemaDolly = autoDolly * autoW * this.config.cinemaDolly;
      }

      // ---- Pass 1: Soft floating shadow behind card ----
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      {
        const prog = this.programs.shadow;
        gl.useProgram(prog);
        const shadowScaleX = this.cardW * 1.18 * (0.35 + 0.65 * Math.abs(Math.cos(this.rotY)));
        const shadowScaleY = this.cardH * 1.16;
        const shModel = Mat4.multiply(
          Mat4.translate(-tiltX * 0.22, this.stageOffsetY - 0.14 + tiltY * 0.14, -0.55),
          Mat4.multiply(modelScale, Mat4.scale(shadowScaleX, shadowScaleY, 1))
        );
        gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uMVP'), false, Mat4.multiply(vp, shModel));
        this._bindPosUv(prog, this.quadExact);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // ---- Pass 2: Metallic Extruded Card Side Edge (and Back Face if flipped) ----
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      if (cb < 0.98) {
        const prog = this.programs.edge;
        gl.useProgram(prog);
        gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uMVP'), false, cardMVP);
        gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uModel'), false, modelRot);
        gl.uniform3fv(gl.getUniformLocation(prog, 'uEdgeColor'), this.config.edgeColor);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.cardGeom.edgeBuf);
        const aPos = gl.getAttribLocation(prog, 'aPos');
        const aNor = gl.getAttribLocation(prog, 'aNormal');
        this._setEnabledAttrs([aPos, aNor]);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0);
        if (aNor >= 0) gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 24, 12);
        gl.drawArrays(gl.TRIANGLES, 0, this.cardGeom.edgeCount);
      }

      if (!frontFacing && this.backTex) {
        const prog = this.programs.back;
        gl.useProgram(prog);
        gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uMVP'), false, cardMVP);
        gl.uniform2f(gl.getUniformLocation(prog, 'uTilt'), tiltX, tiltY);
        gl.uniform1f(gl.getUniformLocation(prog, 'uContourGlow'), this.config.contourGlow);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.backTex);
        gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);

        this._bindPosUv(prog, this.cardGeom.backBuf);
        gl.drawArrays(gl.TRIANGLES, 0, this.cardGeom.backCount);
      }

      gl.disable(gl.CULL_FACE);

      // ---- Pass 3: Front Face Stencil Portal + Multi-Layer 3D Parallax / Cinema 2.5D Reel ----
      if (frontFacing) {
        // 3a. Write rounded-rect front window into Stencil Buffer (value = 1) + dark obsidian backing
        gl.enable(gl.STENCIL_TEST);
        gl.stencilMask(0xFF);
        gl.stencilFunc(gl.ALWAYS, 1, 0xFF);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        gl.depthMask(false); // do not write depth so recessed layers are visible through the portal!

        {
          const prog = this.programs.coat;
          gl.useProgram(prog);
          gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uMVP'), false, cardMVP);
          gl.uniform4f(gl.getUniformLocation(prog, 'uBaseColor'), 0.055, 0.065, 0.085, 1.0);
          gl.uniform1f(gl.getUniformLocation(prog, 'uMode'), 0.0);
          gl.uniform1f(gl.getUniformLocation(prog, 'uCinemaBlend'), cb);
          this._bindPosUv(prog, this.cardGeom.frontBuf);
          gl.drawArrays(gl.TRIANGLES, 0, this.cardGeom.frontCount);
        }

        // Lock stencil mask for reading
        gl.stencilMask(0x00);
        gl.disable(gl.DEPTH_TEST);

        // 3b. Sort visible layers back-to-front by effective Z depth
        const depthMul = this.config.depthMultiplier;
        const depthUnit = 0.145;
        const halfT = this.config.thickness * 0.5;
        const effCamZ = this.camZ / Math.max(this.stageZoom, 0.2);

        const sorted = this.layers
          .map((layer, index) => ({
            layer,
            index,
            zOff: layer.depth * depthMul * depthUnit
          }))
          .filter((item) => item.layer.visible && item.layer.opacity > 0.004)
          .sort((a, b) => {
            if (Math.abs(a.zOff - b.zOff) > 1e-5) return a.zOff - b.zOff;
            return a.index - b.index;
          });

        const layerProg = this.programs.layer;
        gl.useProgram(layerProg);
        const uMVP = gl.getUniformLocation(layerProg, 'uMVP');
        const uCardHalfSize = gl.getUniformLocation(layerProg, 'uCardHalfSize');
        const uTex = gl.getUniformLocation(layerProg, 'uTex');
        const uTexelSize = gl.getUniformLocation(layerProg, 'uTexelSize');
        const uOpacity = gl.getUniformLocation(layerProg, 'uOpacity');
        const uContourGlow = gl.getUniformLocation(layerProg, 'uContourGlow');
        const uGlowEnabled = gl.getUniformLocation(layerProg, 'uGlowEnabled');
        const uGlowStyle = gl.getUniformLocation(layerProg, 'uGlowStyle');
        const uTilt = gl.getUniformLocation(layerProg, 'uTilt');
        const uTime = gl.getUniformLocation(layerProg, 'uTime');
        const uAutoFill = gl.getUniformLocation(layerProg, 'uAutoFill');
        const uLayerDepth = gl.getUniformLocation(layerProg, 'uLayerDepth');
        const uMotionType = gl.getUniformLocation(layerProg, 'uMotionType');
        const uMotionStrength = gl.getUniformLocation(layerProg, 'uMotionStrength');
        const uAspect = gl.getUniformLocation(layerProg, 'uAspect');

        gl.uniform2f(uCardHalfSize, this.cardW * 0.5, this.cardH * 0.5);
        gl.uniform1f(uContourGlow, this.config.contourGlow);
        gl.uniform1i(uGlowStyle, this.config.glowStyle);
        gl.uniform2f(uTilt, tiltX + cinemaPanX * 0.35 * cb, tiltY + cinemaPanY * 0.35 * cb);
        gl.uniform1f(uTime, timeSec);
        gl.uniform1f(uMotionStrength, this.livingBlend * this.config.livingStrength);
        gl.uniform1f(uAspect, this.config.aspect);
        gl.uniform1i(uTex, 0);

        const totalLayers = this.layers.length;
        const depthFactor = Math.max(-2.5, Math.min(2.5, depthMul));

        for (let i = 0; i < sorted.length; i++) {
          const { layer, index, zOff } = sorted[i];

          // In Cinema mode, always clip cleanly to the stationary window portal
          if (layer.clipToFrame || cb > 0.5) {
            gl.enable(gl.STENCIL_TEST);
            gl.stencilFunc(gl.EQUAL, 1, 0xFF);
          } else {
            gl.disable(gl.STENCIL_TEST);
          }

          // --- 3D Card Mode Transform ---
          const cardZLocal = halfT + zOff;
          const perspComp = Math.max(0.4, (effCamZ - cardZLocal) / (effCamZ - halfT));
          const cardSx = this.cardW * layer.scale * perspComp;
          const cardSy = this.cardH * layer.scale * perspComp;
          const cardOx = layer.offsetX * this.cardW;
          const cardOy = layer.offsetY * this.cardH;

          // --- Cinema Window Reel 2.5D Transform (Off-axis Pan + Differential Dolly Zoom) ---
          const depthNorm = layer.depth;
          const fgWeight = Math.max(0.0, Math.min(1.35, (depthNorm + 1.0) / 1.6));
          const dollyScale = 1.06 + cinemaDolly * (0.045 + fgWeight * 0.145) * (Math.abs(depthFactor) / 1.5);
          const cinemaSx = this.cardW * layer.scale * dollyScale;
          const cinemaSy = this.cardH * layer.scale * dollyScale;

          // Pivot around midground-back (-0.30) so foreground sweeps boldly across mid & back layers!
          const relD = (depthNorm + 0.30) * (depthFactor / 1.5);
          const cinemaShiftX = cinemaPanX * relD * 0.105 * this.cardW;
          let cinemaShiftY = cinemaPanY * relD * 0.032 * this.cardH;

          // Keep grounded foreground cutouts (e.g. character standing on bottom rock) anchored to bottom bezel
          if (depthNorm > 0.05 && !layer.autoFill) {
            const maxShiftY = Math.max(0.0, (cinemaSy - this.cardH) * 0.5 - 0.006);
            cinemaShiftY = Math.min(cinemaShiftY, maxShiftY);
          }

          const cinemaOx = layer.offsetX * this.cardW + cinemaShiftX;
          const cinemaOy = layer.offsetY * this.cardH + cinemaShiftY;
          const cinemaZLocal = halfT + i * 0.0004;

          // Smoothly blend Card <-> Cinema transforms
          const sx = cardSx * (1 - cb) + cinemaSx * cb;
          const sy = cardSy * (1 - cb) + cinemaSy * cb;
          const ox = cardOx * (1 - cb) + cinemaOx * cb;
          const oy = cardOy * (1 - cb) + cinemaOy * cb;
          const zLocal = cardZLocal * (1 - cb) + cinemaZLocal * cb;

          const localTransform = Mat4.multiply(
            Mat4.translate(ox, oy, zLocal),
            Mat4.scale(sx, sy, 1)
          );
          const layerMVP = Mat4.multiply(cardMVP, localTransform);

          gl.uniformMatrix4fv(uMVP, false, layerMVP);
          gl.uniform2f(uTexelSize, 1.0 / Math.max(layer.width, 1), 1.0 / Math.max(layer.height, 1));
          gl.uniform1f(uOpacity, layer.opacity);
          gl.uniform1f(uGlowEnabled, layer.glowEnabled ? 1.0 : 0.0);
          gl.uniform1f(uAutoFill, layer.autoFill ? 1.0 : 0.0);
          gl.uniform1f(uLayerDepth, layer.depth * Math.sign(depthMul || 1));
          gl.uniform1i(uMotionType, this._resolveMotionType(layer, index, totalLayers));

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, layer.tex);

          this._bindPosUv(layerProg, layer.autoFill ? this.quadOverscan : this.quadExact);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }

        // ---- Pass 3c: Subtle Floating Embers / Atmospheric Dust (Living Motion) ----
        const emberStr = this.livingBlend * this.config.livingStrength * (this.config.ambientEmbers ? 1.0 : 0.0);
        if (emberStr > 0.01) {
          gl.enable(gl.STENCIL_TEST);
          gl.stencilFunc(gl.EQUAL, 1, 0xFF);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          const prog = this.programs.embers;
          gl.useProgram(prog);
          const embMVP = Mat4.multiply(cardMVP, Mat4.translate(0, 0, 0.001));
          gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uMVP'), false, embMVP);
          gl.uniform1f(gl.getUniformLocation(prog, 'uTime'), timeSec);
          gl.uniform1f(gl.getUniformLocation(prog, 'uAspect'), this.config.aspect);
          gl.uniform1f(gl.getUniformLocation(prog, 'uStrength'), emberStr);
          gl.uniform2f(gl.getUniformLocation(prog, 'uParallax'), cinemaPanX * cb + tiltX * (1 - cb), cinemaPanY * cb + tiltY * (1 - cb));
          this._bindPosUv(prog, this.cardGeom.frontBuf);
          gl.drawArrays(gl.TRIANGLES, 0, this.cardGeom.frontCount);
        }

        // ---- Pass 4: Top Glass Specular Coat (Card) / Sleek Minimalist Frame (Cinema) ----
        if (!this._exportFullBleed) {
          gl.enable(gl.STENCIL_TEST);
          gl.stencilFunc(gl.EQUAL, 1, 0xFF);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          {
            const prog = this.programs.coat;
            gl.useProgram(prog);
            const coatMVP = Mat4.multiply(cardMVP, Mat4.translate(0, 0, 0.002));
            gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uMVP'), false, coatMVP);
            gl.uniform1f(gl.getUniformLocation(prog, 'uMode'), 1.0);
            gl.uniform2f(gl.getUniformLocation(prog, 'uTilt'), tiltX, tiltY);
            gl.uniform1f(gl.getUniformLocation(prog, 'uContourGlow'), this.config.contourGlow);
            gl.uniform1i(gl.getUniformLocation(prog, 'uGlowStyle'), this.config.glowStyle);
            gl.uniform1f(gl.getUniformLocation(prog, 'uCinemaBlend'), cb);
            this._bindPosUv(prog, this.cardGeom.frontBuf);
            gl.drawArrays(gl.TRIANGLES, 0, this.cardGeom.frontCount);
          }
        }

        gl.disable(gl.STENCIL_TEST);
        gl.stencilMask(0xFF);
        gl.depthMask(true);
      }
    }

    _setEnabledAttrs(locs) {
      const gl = this.gl;
      const wanted = new Set(locs.filter((l) => l >= 0));
      for (const prev of this._enabledAttrs) {
        if (!wanted.has(prev)) {
          gl.disableVertexAttribArray(prev);
        }
      }
      for (const next of wanted) {
        if (!this._enabledAttrs.has(next)) {
          gl.enableVertexAttribArray(next);
        }
      }
      this._enabledAttrs = wanted;
    }

    _bindPosUv(prog, buf) {
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const aPos = gl.getAttribLocation(prog, 'aPos');
      const aUv = gl.getAttribLocation(prog, 'aUv');
      this._setEnabledAttrs([aPos, aUv]);
      if (aPos >= 0) gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0);
      if (aUv >= 0) gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 20, 12);
    }
  }

  global.ParallaxCardEngine = ParallaxCardEngine;
  global.__PARALLAX_ENGINE_INIT__ = initParallaxEngine;
})(window);
