(function () {
  'use strict';

  // ---- DOM References ----
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('gl-canvas');
  const statusPill = document.getElementById('status-pill');

  const btnOpenStudio = document.getElementById('btn-open-studio');
  const btnCloseStudio = document.getElementById('btn-close-studio');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const studioDrawer = document.getElementById('studio-drawer');
  const layerCountBadge = document.getElementById('layer-count-badge');

  const btnFlipTop = document.getElementById('btn-flip-top');
  const btnToggleUi = document.getElementById('btn-toggle-ui');
  const eyeIconOpen = document.getElementById('eye-icon-open');
  const eyeIconClosed = document.getElementById('eye-icon-closed');

  const btnModeCard = document.getElementById('btn-mode-card');
  const btnModeCinema = document.getElementById('btn-mode-cinema');
  const btnLivingMotion = document.getElementById('btn-living-motion');

  const sliderDepth = document.getElementById('slider-depth');
  const depthFill = document.getElementById('depth-fill');
  const valDepth = document.getElementById('val-depth');

  const sliderGlow = document.getElementById('slider-glow');
  const glowFill = document.getElementById('glow-fill');
  const valGlow = document.getElementById('val-glow');

  const dockActions = document.getElementById('dock-actions');
  const btnCinemaPlay = document.getElementById('btn-cinema-play');
  const btnCinemaPlayText = document.getElementById('btn-cinema-play-text');
  const btnMotion = document.getElementById('btn-motion');
  const btnMotionText = document.getElementById('btn-motion-text');
  const btnRecenter = document.getElementById('btn-recenter');

  const inputCinemaPan = document.getElementById('input-cinema-pan');
  const valCinemaPan = document.getElementById('val-cinema-pan');
  const inputCinemaDolly = document.getElementById('input-cinema-dolly');
  const valCinemaDolly = document.getElementById('val-cinema-dolly');
  const inputCinemaSpeed = document.getElementById('input-cinema-speed');
  const valCinemaSpeed = document.getElementById('val-cinema-speed');
  const inputLivingStrength = document.getElementById('input-living-strength');
  const valLivingStrength = document.getElementById('val-living-strength');
  const inputAmbientEmbers = document.getElementById('input-ambient-embers');
  const chipAmbientEmbers = document.getElementById('chip-ambient-embers');

  const dropzone = document.getElementById('upload-dropzone');
  const inputLayersReplace = document.getElementById('input-layers-replace');
  const inputLayersAdd = document.getElementById('input-layers-add');
  const btnAddLayers = document.getElementById('btn-add-layers');
  const btnAutoDepth = document.getElementById('btn-auto-depth');
  const btnClearLayers = document.getElementById('btn-clear-layers');
  const layerListEl = document.getElementById('layer-list');

  const aspectChips = document.getElementById('aspect-chips');
  const glowStyleChips = document.getElementById('glow-style-chips');
  const edgeColorChips = document.getElementById('edge-color-chips');
  const inputRadius = document.getElementById('input-radius');
  const valRadius = document.getElementById('val-radius');
  const inputThickness = document.getElementById('input-thickness');
  const valThickness = document.getElementById('val-thickness');

  const backPreviewImg = document.getElementById('back-preview-img');
  const btnUploadBack = document.getElementById('btn-upload-back');
  const btnResetBack = document.getElementById('btn-reset-back');
  const inputCardBack = document.getElementById('input-card-back');

  const btnDemoXiaoba = document.getElementById('btn-demo-xiaoba');
  const btnDemoWukong = document.getElementById('btn-demo-wukong');
  const btnDemoPikachu = document.getElementById('btn-demo-pikachu');
  const btnDemoCranes = document.getElementById('btn-demo-cranes');
  const btnDemoChongqing = document.getElementById('btn-demo-chongqing');
  const btnDemoDog = document.getElementById('btn-demo-dog');
  const btnDemoKitsune = document.getElementById('btn-demo-kitsune');
  const btnDemoAstral = document.getElementById('btn-demo-astral');
  const quickSceneSelect = document.getElementById('quick-scene-select');

  const exportMediaStyle = document.getElementById('export-media-style');
  const exportMediaRatio = document.getElementById('export-media-ratio');
  const exportMediaDuration = document.getElementById('export-media-duration');
  const exportMediaFullBleed = document.getElementById('export-media-fullbleed');
  const chipExportFullBleed = document.getElementById('chip-export-fullbleed');
  const btnExportVideo = document.getElementById('btn-export-video');
  const btnExportGif = document.getElementById('btn-export-gif');
  const exportProgressWrap = document.getElementById('export-progress-wrap');
  const exportProgressText = document.getElementById('export-progress-text');
  const exportProgressFill = document.getElementById('export-progress-fill');
  const btnExportCancel = document.getElementById('btn-export-cancel');

  const btnExportHtml = document.getElementById('btn-export-html');
  const btnExportJson = document.getElementById('btn-export-json');
  const btnImportJson = document.getElementById('btn-import-json');
  const inputImportJson = document.getElementById('input-import-json');

  // ---- Toast Helper ----
  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    statusPill.textContent = msg;
    statusPill.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      statusPill.classList.remove('visible');
    }, duration);
  }

  // ---- Initialize WebGL Engine ----
  let engine;
  try {
    engine = new ParallaxCardEngine(canvas);
  } catch (err) {
    showToast('当前浏览器不支持 WebGL，无法渲染 3D 效果', 6000);
    console.error(err);
    return;
  }

  window.addEventListener('resize', () => engine.resize());

  // ---- Application State ----
  let nextLayerId = 1;
  const state = {
    layers: [],       // ordered bottom (background, index 0) -> top (foreground, last index)
    expandedLayerId: null,
    aspectMode: 'auto', // 'auto' or numeric string
    backSource: null,
    backDataUrl: null,
    uiHidden: false,
    viewMode: 'card',       // 'card' | 'cinema'
    cinemaAutoPlay: true,
    livingMotion: false,
    livingUserTouched: false,
    savedCardGlow: 0.32,
    motionEnabled: false,
    motionMode: 'none', // 'gyro' | 'pointer' | 'none'
    gyroBaseBeta: null,
    gyroBaseGamma: null,
    lastBeta: 0,
    lastGamma: 0
  };

  // ---- Image / Canvas Helpers ----
  function imageSourceToDataUrl(src) {
    if (src instanceof HTMLCanvasElement) {
      return src.toDataURL('image/png');
    }
    const c = document.createElement('canvas');
    c.width = src.naturalWidth || src.width;
    c.height = src.naturalHeight || src.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(src, 0, 0);
    return c.toDataURL('image/png');
  }

  function loadImageFromDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = dataUrl;
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ---- Card Back Management ----
  function setCardBack(imageSource, dataUrl) {
    state.backSource = imageSource;
    state.backDataUrl = dataUrl || imageSourceToDataUrl(imageSource);
    engine.setBackImage(imageSource);
    backPreviewImg.src = state.backDataUrl;
  }

  function resetCardBack() {
    const c = DemoAssets.createDefaultCardBack();
    setCardBack(c);
  }

  // ---- Layer Sync & Auto-Aspect ----
  function applyAutoAspectIfNeeded() {
    if (state.aspectMode === 'auto' && state.layers.length > 0) {
      const base = state.layers[0];
      if (base.width > 0 && base.height > 0) {
        engine.setConfig({ aspect: base.width / base.height });
      }
    }
  }

  function syncLayersToEngine() {
    applyAutoAspectIfNeeded();
    engine.setLayers(state.layers);
    layerCountBadge.textContent = String(state.layers.length);
    renderLayerList();
  }

  function distributeDepthsEvenly() {
    const n = state.layers.length;
    if (n === 0) return;
    if (n === 1) {
      state.layers[0].depth = 0;
    } else {
      const minD = -1.0;
      const maxD = 0.62;
      state.layers.forEach((l, idx) => {
        const t = idx / (n - 1);
        l.depth = Math.round((minD + (maxD - minD) * t) * 100) / 100;
        l.autoFill = idx === 0;
      });
    }
    state.layers.forEach((l) => {
      engine.updateLayerProps(l.id, { depth: l.depth, autoFill: l.autoFill });
    });
    renderLayerList();
  }

  // ---- Load Built-in Demo ----
  function loadDemo(demoBuilder) {
    const demo = demoBuilder();
    state.layers = demo.layers.map((spec) => ({
      id: nextLayerId++,
      name: spec.name,
      image: spec.image,
      dataUrl: imageSourceToDataUrl(spec.image),
      width: spec.image.width,
      height: spec.image.height,
      depth: spec.depth,
      scale: spec.scale,
      offsetX: spec.offsetX,
      offsetY: spec.offsetY,
      opacity: spec.opacity,
      visible: spec.visible,
      clipToFrame: spec.clipToFrame,
      glowEnabled: spec.glowEnabled,
      autoFill: spec.autoFill,
      motionType: spec.motionType || 'auto'
    }));
    state.expandedLayerId = null;
    syncLayersToEngine();
    engine.recenter();
    showToast('已加载示例：' + demo.name);
  }

  // ---- Bottom Dock Sliders ----
  function updateDepthSliderUI() {
    const v = parseFloat(sliderDepth.value);
    const min = parseFloat(sliderDepth.min);
    const max = parseFloat(sliderDepth.max);
    const pct = ((v - min) / (max - min)) * 100;
    const zeroPct = ((0 - min) / (max - min)) * 100;

    if (v >= 0) {
      depthFill.style.left = zeroPct + '%';
      depthFill.style.width = (pct - zeroPct) + '%';
    } else {
      depthFill.style.left = pct + '%';
      depthFill.style.width = (zeroPct - pct) + '%';
    }

    const sign = v > 0.001 ? '+' : '';
    valDepth.textContent = sign + v.toFixed(2) + 'x';
    engine.setConfig({ depthMultiplier: v });
  }

  function updateGlowSliderUI() {
    const v = parseFloat(sliderGlow.value);
    const pct = v * 100;
    glowFill.style.left = '0%';
    glowFill.style.width = pct + '%';
    valGlow.textContent = v.toFixed(2) + 'x';
    if (state.viewMode === 'card') {
      state.savedCardGlow = v;
    }
    engine.setConfig({ contourGlow: v });
  }

  sliderDepth.addEventListener('input', updateDepthSliderUI);
  sliderGlow.addEventListener('input', updateGlowSliderUI);

  // Double-click sliders to reset
  sliderDepth.addEventListener('dblclick', () => {
    sliderDepth.value = '0';
    updateDepthSliderUI();
  });
  sliderGlow.addEventListener('dblclick', () => {
    sliderGlow.value = state.viewMode === 'cinema' ? '0' : '0.35';
    updateGlowSliderUI();
  });

  // ---- View Mode (3D Card vs Cinema Reel) & Living Motion Controls ----
  function setLivingMotion(enabled, silent = false) {
    state.livingMotion = Boolean(enabled);
    btnLivingMotion.classList.toggle('active', state.livingMotion);
    engine.setConfig({ livingMotion: state.livingMotion });
    if (!silent) {
      showToast(state.livingMotion
        ? '活体微动已开启：披风微风 · 云海漂移 · 佛光微转 · 飘浮火星'
        : '已关闭活体微动');
    }
  }

  function setCinemaAutoPlay(enabled, silent = false) {
    state.cinemaAutoPlay = Boolean(enabled);
    btnCinemaPlay.classList.toggle('active', state.cinemaAutoPlay);
    btnCinemaPlayText.textContent = state.cinemaAutoPlay ? '自动运镜' : '已暂停';
    engine.setConfig({ cinemaAutoPlay: state.cinemaAutoPlay });
    if (!silent) {
      showToast(state.cinemaAutoPlay ? '已恢复自动电影运镜' : '已暂停自动运镜（仍可拖拽或开启体感微调视角）');
    }
  }

  function setViewMode(mode, silent = false) {
    const nextMode = mode === 'cinema' ? 'cinema' : 'card';
    const prevMode = state.viewMode;
    state.viewMode = nextMode;

    const isCinema = nextMode === 'cinema';
    btnModeCard.classList.toggle('active', !isCinema);
    btnModeCard.setAttribute('aria-selected', String(!isCinema));
    btnModeCinema.classList.toggle('active', isCinema);
    btnModeCinema.setAttribute('aria-selected', String(isCinema));

    btnCinemaPlay.style.display = isCinema ? 'inline-flex' : 'none';
    dockActions.classList.toggle('three-col', isCinema);
    btnFlipTop.style.display = isCinema ? 'none' : 'inline-flex';

    if (isCinema && prevMode !== 'cinema') {
      // Save card mode glow & switch to pure matte illustration frame (like reference video)
      state.savedCardGlow = parseFloat(sliderGlow.value);
      sliderGlow.value = '0';
      updateGlowSliderUI();
      if (!state.livingUserTouched) {
        setLivingMotion(true, true);
      }
      setCinemaAutoPlay(true, true);
    } else if (!isCinema && prevMode === 'cinema') {
      // Restore 3D card glow seamlessly
      sliderGlow.value = String(state.savedCardGlow ?? 0.32);
      updateGlowSliderUI();
    }

    engine.setConfig({ viewMode: nextMode });
    if (exportMediaStyle && !isExportingMedia) {
      exportMediaStyle.value = isCinema ? 'cinema' : 'card';
    }

    if (!silent) {
      showToast(isCinema
        ? '已切换：窗景运镜模式（静止画框 + 2.5D 相机巡航与推拉景深）'
        : '已切换：3D 实体卡片模式（支持 3D 倾斜、玻璃高光与翻转卡背）');
    }
  }

  btnModeCard.addEventListener('click', () => setViewMode('card', false));
  btnModeCinema.addEventListener('click', () => setViewMode('cinema', false));
  btnLivingMotion.addEventListener('click', () => {
    state.livingUserTouched = true;
    setLivingMotion(!state.livingMotion, false);
  });
  btnCinemaPlay.addEventListener('click', () => setCinemaAutoPlay(!state.cinemaAutoPlay, false));

  // ---- 3D Stage Pointer / Touch Interaction + Flick-to-Flip + Double-Tap Flip ----
  let activePointerId = null;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let lastPtrTime = 0;
  let flickVelX = 0;
  let totalDragDist = 0;
  let lastTapTime = 0;

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerId = e.pointerId;
    stage.setPointerCapture(e.pointerId);
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    lastPtrTime = performance.now();
    flickVelX = 0;
    totalDragDist = 0;
    engine.beginDrag();
  });

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activePointerId) return;
    const now = performance.now();
    const dx = e.clientX - lastPtrX;
    const dy = e.clientY - lastPtrY;
    const dt = Math.max(8, now - lastPtrTime) / 1000;

    totalDragDist += Math.hypot(dx, dy);
    flickVelX = flickVelX * 0.65 + (dx * 0.0085 / dt) * 0.35;

    engine.dragBy(dx, dy);
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    lastPtrTime = now;
  });

  function finishPointerDrag(e) {
    if (e.pointerId !== activePointerId) return;
    activePointerId = null;
    if (stage.hasPointerCapture(e.pointerId)) {
      stage.releasePointerCapture(e.pointerId);
    }

    // Detect clean double-tap / double-click
    const now = performance.now();
    if (totalDragDist < 8) {
      if (now - lastTapTime < 320) {
        engine.isDragging = false;
        if (state.viewMode === 'cinema') {
          setCinemaAutoPlay(!state.cinemaAutoPlay, false);
        } else {
          engine.flip();
        }
        lastTapTime = 0;
        return;
      }
      lastTapTime = now;
    }

    engine.endDrag(flickVelX);
  }

  stage.addEventListener('pointerup', finishPointerDrag);
  stage.addEventListener('pointercancel', finishPointerDrag);

  // ---- Gyroscope (Mobile) + Smooth Virtual Pointer Gyro (Desktop Fallback) ----
  let gyroProbeTimer = null;
  let receivedRealGyro = false;

  function onDeviceOrientation(e) {
    if (e.beta === null && e.gamma === null) return;
    const beta = e.beta || 0;   // front-back tilt (-180..180)
    const gamma = e.gamma || 0; // left-right tilt (-90..90)

    if (!receivedRealGyro) {
      receivedRealGyro = true;
      state.motionMode = 'gyro';
      clearTimeout(gyroProbeTimer);
      showToast('真机陀螺仪已开启，倾斜手机体验 3D 视差');
    }

    state.lastBeta = beta;
    state.lastGamma = gamma;

    if (state.gyroBaseBeta === null) {
      state.gyroBaseBeta = beta;
      state.gyroBaseGamma = gamma;
    }

    let dBeta = beta - state.gyroBaseBeta;
    let dGamma = gamma - state.gyroBaseGamma;
    // Wrap delta cleanly
    if (dBeta > 180) dBeta -= 360;
    if (dBeta < -180) dBeta += 360;
    if (dGamma > 90) dGamma -= 180;
    if (dGamma < -90) dGamma += 180;

    // Handle landscape vs portrait screen orientation
    const orient = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    let pitchDeg = dBeta;
    let yawDeg = dGamma;
    if (orient === 90) {
      pitchDeg = -dGamma;
      yawDeg = dBeta;
    } else if (orient === -90 || orient === 270) {
      pitchDeg = dGamma;
      yawDeg = -dBeta;
    }

    const pitchRad = Math.max(-0.55, Math.min(0.55, pitchDeg * (Math.PI / 180) * 1.15));
    const yawRad = Math.max(-0.62, Math.min(0.62, yawDeg * (Math.PI / 180) * 1.25));
    engine.setMotionTilt(pitchRad, yawRad);
  }

  function onVirtualPointerMotion(e) {
    if (state.motionMode !== 'pointer' || activePointerId !== null) return;
    if (studioDrawer.classList.contains('open')) return;
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;  // -1..1
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1; // -1..1
    engine.setMotionTilt(ny * 0.42, nx * 0.48);
  }

  function disableMotion() {
    state.motionEnabled = false;
    state.motionMode = 'none';
    receivedRealGyro = false;
    state.gyroBaseBeta = null;
    state.gyroBaseGamma = null;
    clearTimeout(gyroProbeTimer);
    window.removeEventListener('deviceorientation', onDeviceOrientation);
    window.removeEventListener('pointermove', onVirtualPointerMotion);
    engine.setMotionTilt(0, 0);
    btnMotion.classList.remove('active');
    btnMotionText.textContent = 'Enable motion';
  }

  async function enableMotion() {
    // Request iOS 13+ permission explicitly inside click handler
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm !== 'granted') {
          showToast('未获得陀螺仪权限，请在系统浏览器设置中允许访问动作与方向', 3600);
          return;
        }
      } catch (err) {
        showToast('陀螺仪权限请求失败（需在 HTTPS 网址下打开）', 3600);
        return;
      }
    }

    state.motionEnabled = true;
    receivedRealGyro = false;
    state.gyroBaseBeta = null;
    state.gyroBaseGamma = null;
    btnMotion.classList.add('active');
    btnMotionText.textContent = 'Motion on';

    window.addEventListener('deviceorientation', onDeviceOrientation);

    // If no real gyro event arrives within 750ms (e.g. desktop Mac/PC), enable smooth mouse-hover virtual gyro
    clearTimeout(gyroProbeTimer);
    gyroProbeTimer = setTimeout(() => {
      if (state.motionEnabled && !receivedRealGyro) {
        state.motionMode = 'pointer';
        window.addEventListener('pointermove', onVirtualPointerMotion);
        showToast('桌面端已启用鼠标模拟陀螺仪（手机 HTTPS 访问将自动使用真机陀螺仪）', 3400);
      }
    }, 750);
  }

  btnMotion.addEventListener('click', () => {
    if (state.motionEnabled) {
      disableMotion();
      showToast('已关闭陀螺仪感应');
    } else {
      enableMotion();
    }
  });

  btnRecenter.addEventListener('click', () => {
    if (state.motionMode === 'gyro') {
      state.gyroBaseBeta = state.lastBeta;
      state.gyroBaseGamma = state.lastGamma;
    }
    engine.recenter();
    showToast('视角已回正');
  });

  // ---- Top Actions: Flip, Hide UI, Open/Close Studio Drawer ----
  btnFlipTop.addEventListener('click', () => engine.flip());

  btnToggleUi.addEventListener('click', () => {
    state.uiHidden = !state.uiHidden;
    document.body.classList.toggle('ui-hidden', state.uiHidden);
    eyeIconOpen.style.display = state.uiHidden ? 'none' : 'block';
    eyeIconClosed.style.display = state.uiHidden ? 'block' : 'none';
    engine.setConfig({ uiHidden: state.uiHidden });
    if (state.uiHidden) closeDrawer();
  });

  function openDrawer() {
    studioDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
  }
  function closeDrawer() {
    studioDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
  }

  btnOpenStudio.addEventListener('click', openDrawer);
  btnCloseStudio.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);

  // ---- Drawer Tabs ----
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('pane-' + btn.dataset.tab).classList.add('active');
    });
  });

  // ---- Multi-Layer Upload Handler ----
  async function handleLayerFiles(fileList, mode = 'replace') {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('请选择图片文件（PNG / WebP / JPG / SVG）');
      return;
    }

    // Natural sort by filename (01_bg.png -> 02_mid.png -> 03_fg.png)
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

    const loaded = [];
    for (const file of files) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const img = await loadImageFromDataUrl(dataUrl);
        loaded.push({
          id: nextLayerId++,
          name: file.name.replace(/\.[^.]+$/, ''),
          image: img,
          dataUrl,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          depth: 0,
          scale: 1.0,
          offsetX: 0,
          offsetY: 0,
          opacity: 1.0,
          visible: true,
          clipToFrame: true,
          glowEnabled: true,
          autoFill: false,
          motionType: 'auto'
        });
      } catch (err) {
        console.error('Failed to load image:', file.name, err);
      }
    }

    if (loaded.length === 0) {
      showToast('图片读取失败，请检查文件格式');
      return;
    }

    if (mode === 'replace') {
      state.layers = loaded;
      distributeDepthsEvenly();
    } else {
      const topDepth = state.layers.length > 0
        ? Math.min(1.2, state.layers[state.layers.length - 1].depth + 0.25)
        : 0;
      loaded.forEach((l, i) => {
        l.depth = Math.round(Math.min(1.4, topDepth + i * 0.22) * 100) / 100;
        if (state.layers.length === 0 && i === 0) l.autoFill = true;
      });
      state.layers.push(...loaded);
    }

    state.expandedLayerId = state.layers[state.layers.length - 1].id;
    syncLayersToEngine();
    showToast(`已${mode === 'replace' ? '替换并加载' : '追加'} ${loaded.length} 个图层`);
  }

  dropzone.addEventListener('click', () => inputLayersReplace.click());
  inputLayersReplace.addEventListener('change', (e) => {
    if (e.target.files.length) handleLayerFiles(e.target.files, 'replace');
    e.target.value = '';
  });

  btnAddLayers.addEventListener('click', () => inputLayersAdd.click());
  inputLayersAdd.addEventListener('change', (e) => {
    if (e.target.files.length) handleLayerFiles(e.target.files, 'add');
    e.target.value = '';
  });

  btnAutoDepth.addEventListener('click', () => {
    distributeDepthsEvenly();
    showToast('已按图层顺序重新均匀分配景深');
  });

  btnClearLayers.addEventListener('click', () => {
    state.layers = [];
    state.expandedLayerId = null;
    syncLayersToEngine();
    showToast('已清空全部图层');
  });

  // Drag & Drop onto Dropzone or anywhere on page
  ['dragenter', 'dragover'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add('dragover');
    });
    window.addEventListener(ev, (e) => {
      e.preventDefault();
    });
  });

  ['dragleave', 'drop'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove('dragover');
    });
  });

  dropzone.addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files.length) {
      handleLayerFiles(e.dataTransfer.files, 'replace');
    }
  });

  window.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files.length && !dropzone.contains(e.target)) {
      handleLayerFiles(e.dataTransfer.files, 'replace');
    }
  });

  // ---- Layer List UI Rendering (Photoshop-style: Foreground on top, Background at bottom) ----
  function renderLayerList() {
    layerListEl.innerHTML = '';
    if (state.layers.length === 0) {
      layerListEl.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:12px;padding:24px 10px;">暂无图层，点击上方区域上传你的透明 PNG 图层</div>';
      return;
    }

    // Iterate top-most layer first
    for (let i = state.layers.length - 1; i >= 0; i--) {
      const layer = state.layers[i];
      const isExpanded = state.expandedLayerId === layer.id;

      const card = document.createElement('div');
      card.className = 'layer-item' + (isExpanded ? ' expanded' : '') + (layer.visible ? '' : ' hidden-layer');

      const depthSign = layer.depth > 0 ? '+' : '';
      const roleTag = layer.depth < -0.15 ? '背景' : (layer.depth > 0.15 ? '前景' : '中景');

      card.innerHTML = `
        <div class="layer-header">
          <div class="layer-thumb"><img src="${layer.dataUrl}" alt="" /></div>
          <div class="layer-meta">
            <div class="layer-name" title="${escapeHtml(layer.name)}">${escapeHtml(layer.name)}</div>
            <div class="layer-sub">${roleTag} · Z ${depthSign}${layer.depth.toFixed(2)} · ${Math.round(layer.scale * 100)}%</div>
          </div>
          <div class="layer-actions">
            <button class="mini-icon-btn btn-up" title="上移一层（更靠前）" ${i === state.layers.length - 1 ? 'disabled style="opacity:0.3"' : ''}>↑</button>
            <button class="mini-icon-btn btn-down" title="下移一层（更靠后）" ${i === 0 ? 'disabled style="opacity:0.3"' : ''}>↓</button>
            <button class="mini-icon-btn btn-vis" title="显示 / 隐藏">${layer.visible ? '👁' : '🚫'}</button>
            <button class="mini-icon-btn danger btn-del" title="删除图层">✕</button>
          </div>
        </div>
        <div class="layer-details">
          <div class="prop-row">
            <label>景深 (Z)</label>
            <input type="range" class="in-depth" min="-1.5" max="1.5" step="0.02" value="${layer.depth}" />
            <span class="out-depth">${depthSign}${layer.depth.toFixed(2)}</span>
          </div>
          <div class="prop-row">
            <label>缩放</label>
            <input type="range" class="in-scale" min="0.5" max="1.8" step="0.01" value="${layer.scale}" />
            <span class="out-scale">${Math.round(layer.scale * 100)}%</span>
          </div>
          <div class="prop-row">
            <label>水平偏移</label>
            <input type="range" class="in-ox" min="-0.5" max="0.5" step="0.005" value="${layer.offsetX}" />
            <span class="out-ox">${Math.round(layer.offsetX * 100)}%</span>
          </div>
          <div class="prop-row">
            <label>垂直偏移</label>
            <input type="range" class="in-oy" min="-0.5" max="0.5" step="0.005" value="${layer.offsetY}" />
            <span class="out-oy">${Math.round(layer.offsetY * 100)}%</span>
          </div>
          <div class="prop-row">
            <label>不透明度</label>
            <input type="range" class="in-op" min="0" max="1" step="0.01" value="${layer.opacity}" />
            <span class="out-op">${Math.round(layer.opacity * 100)}%</span>
          </div>
          <div class="prop-row">
            <label>活体微动</label>
            <select class="prop-select in-motion">
              <option value="auto" ${(layer.motionType || 'auto') === 'auto' ? 'selected' : ''}>自动匹配 (Auto)</option>
              <option value="none" ${layer.motionType === 'none' ? 'selected' : ''}>静止 (None)</option>
              <option value="wind" ${layer.motionType === 'wind' ? 'selected' : ''}>披风 / 发丝微风 (Wind)</option>
              <option value="drift" ${layer.motionType === 'drift' ? 'selected' : ''}>云海 / 雾气漂移 (Drift)</option>
              <option value="rotate" ${layer.motionType === 'rotate' ? 'selected' : ''}>佛光法轮旋转 (Halo)</option>
              <option value="breathe" ${layer.motionType === 'breathe' ? 'selected' : ''}>庄严呼吸浮沉 (Breathe)</option>
            </select>
          </div>
          <div class="prop-toggles">
            <label class="toggle-chip ${layer.clipToFrame ? 'checked' : ''}">
              <input type="checkbox" class="in-clip" ${layer.clipToFrame ? 'checked' : ''} /> 卡框内裁切
            </label>
            <label class="toggle-chip ${layer.glowEnabled ? 'checked' : ''}">
              <input type="checkbox" class="in-glow" ${layer.glowEnabled ? 'checked' : ''} /> 轮廓光效
            </label>
            <label class="toggle-chip ${layer.autoFill ? 'checked' : ''}" title="大幅倾斜时自动补全背景边缘，防止露黑边">
              <input type="checkbox" class="in-fill" ${layer.autoFill ? 'checked' : ''} /> 背景边缘补全
            </label>
          </div>
        </div>
      `;

      // Header click -> toggle expand
      const header = card.querySelector('.layer-header');
      header.addEventListener('click', (e) => {
        if (e.target.closest('.layer-actions')) return;
        state.expandedLayerId = isExpanded ? null : layer.id;
        renderLayerList();
      });

      // Layer order & visibility buttons
      card.querySelector('.btn-up').addEventListener('click', () => {
        if (i >= state.layers.length - 1) return;
        const tmp = state.layers[i];
        state.layers[i] = state.layers[i + 1];
        state.layers[i + 1] = tmp;
        syncLayersToEngine();
      });

      card.querySelector('.btn-down').addEventListener('click', () => {
        if (i <= 0) return;
        const tmp = state.layers[i];
        state.layers[i] = state.layers[i - 1];
        state.layers[i - 1] = tmp;
        syncLayersToEngine();
      });

      card.querySelector('.btn-vis').addEventListener('click', () => {
        layer.visible = !layer.visible;
        engine.updateLayerProps(layer.id, { visible: layer.visible });
        renderLayerList();
      });

      card.querySelector('.btn-del').addEventListener('click', () => {
        state.layers.splice(i, 1);
        if (state.expandedLayerId === layer.id) state.expandedLayerId = null;
        syncLayersToEngine();
      });

      // Live fine-tuning sliders
      const subEl = card.querySelector('.layer-sub');
      const refreshSub = () => {
        const s = layer.depth > 0 ? '+' : '';
        const rt = layer.depth < -0.15 ? '背景' : (layer.depth > 0.15 ? '前景' : '中景');
        subEl.textContent = `${rt} · Z ${s}${layer.depth.toFixed(2)} · ${Math.round(layer.scale * 100)}%`;
      };

      const inDepth = card.querySelector('.in-depth');
      const outDepth = card.querySelector('.out-depth');
      inDepth.addEventListener('input', () => {
        layer.depth = parseFloat(inDepth.value);
        outDepth.textContent = (layer.depth > 0 ? '+' : '') + layer.depth.toFixed(2);
        engine.updateLayerProps(layer.id, { depth: layer.depth });
        refreshSub();
      });

      const inScale = card.querySelector('.in-scale');
      const outScale = card.querySelector('.out-scale');
      inScale.addEventListener('input', () => {
        layer.scale = parseFloat(inScale.value);
        outScale.textContent = Math.round(layer.scale * 100) + '%';
        engine.updateLayerProps(layer.id, { scale: layer.scale });
        refreshSub();
      });

      const inOx = card.querySelector('.in-ox');
      const outOx = card.querySelector('.out-ox');
      inOx.addEventListener('input', () => {
        layer.offsetX = parseFloat(inOx.value);
        outOx.textContent = Math.round(layer.offsetX * 100) + '%';
        engine.updateLayerProps(layer.id, { offsetX: layer.offsetX });
      });

      const inOy = card.querySelector('.in-oy');
      const outOy = card.querySelector('.out-oy');
      inOy.addEventListener('input', () => {
        layer.offsetY = parseFloat(inOy.value);
        outOy.textContent = Math.round(layer.offsetY * 100) + '%';
        engine.updateLayerProps(layer.id, { offsetY: layer.offsetY });
      });

      const inOp = card.querySelector('.in-op');
      const outOp = card.querySelector('.out-op');
      inOp.addEventListener('input', () => {
        layer.opacity = parseFloat(inOp.value);
        outOp.textContent = Math.round(layer.opacity * 100) + '%';
        engine.updateLayerProps(layer.id, { opacity: layer.opacity });
      });

      const inMotion = card.querySelector('.in-motion');
      if (inMotion) {
        inMotion.addEventListener('change', () => {
          layer.motionType = inMotion.value;
          engine.updateLayerProps(layer.id, { motionType: layer.motionType });
        });
      }

      const inClip = card.querySelector('.in-clip');
      inClip.addEventListener('change', () => {
        layer.clipToFrame = inClip.checked;
        inClip.parentElement.classList.toggle('checked', layer.clipToFrame);
        engine.updateLayerProps(layer.id, { clipToFrame: layer.clipToFrame });
      });

      const inGlow = card.querySelector('.in-glow');
      inGlow.addEventListener('change', () => {
        layer.glowEnabled = inGlow.checked;
        inGlow.parentElement.classList.toggle('checked', layer.glowEnabled);
        engine.updateLayerProps(layer.id, { glowEnabled: layer.glowEnabled });
      });

      const inFill = card.querySelector('.in-fill');
      inFill.addEventListener('change', () => {
        layer.autoFill = inFill.checked;
        inFill.parentElement.classList.toggle('checked', layer.autoFill);
        engine.updateLayerProps(layer.id, { autoFill: layer.autoFill });
      });

      layerListEl.appendChild(card);
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // ---- Cinema & Living Tuning Controls ----
  inputCinemaPan.addEventListener('input', () => {
    const v = parseFloat(inputCinemaPan.value);
    valCinemaPan.textContent = v.toFixed(2) + 'x';
    engine.setConfig({ cinemaPan: v });
  });

  inputCinemaDolly.addEventListener('input', () => {
    const v = parseFloat(inputCinemaDolly.value);
    valCinemaDolly.textContent = v.toFixed(2) + 'x';
    engine.setConfig({ cinemaDolly: v });
  });

  inputCinemaSpeed.addEventListener('input', () => {
    const v = parseFloat(inputCinemaSpeed.value);
    valCinemaSpeed.textContent = v.toFixed(2) + 'x';
    engine.setConfig({ cinemaSpeed: v });
  });

  inputLivingStrength.addEventListener('input', () => {
    const v = parseFloat(inputLivingStrength.value);
    valLivingStrength.textContent = v.toFixed(2) + 'x';
    engine.setConfig({ livingStrength: v });
  });

  inputAmbientEmbers.addEventListener('change', () => {
    const on = inputAmbientEmbers.checked;
    chipAmbientEmbers.classList.toggle('checked', on);
    engine.setConfig({ ambientEmbers: on });
  });

  // ---- Card Appearance Controls ----
  aspectChips.addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-chip');
    if (!btn) return;
    aspectChips.querySelectorAll('.choice-chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.aspectMode = btn.dataset.aspect;
    if (state.aspectMode === 'auto') {
      applyAutoAspectIfNeeded();
    } else {
      engine.setConfig({ aspect: parseFloat(state.aspectMode) });
    }
  });

  glowStyleChips.addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-chip');
    if (!btn) return;
    glowStyleChips.querySelectorAll('.choice-chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    engine.setConfig({ glowStyle: parseInt(btn.dataset.glowStyle, 10) });
  });

  edgeColorChips.addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-chip');
    if (!btn) return;
    edgeColorChips.querySelectorAll('.choice-chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const rgb = btn.dataset.edge.split(',').map(Number);
    engine.setConfig({ edgeColor: rgb });
  });

  inputRadius.addEventListener('input', () => {
    const v = parseFloat(inputRadius.value);
    valRadius.textContent = (v * 100).toFixed(1) + '%';
    engine.setConfig({ cornerRadius: v });
  });

  inputThickness.addEventListener('input', () => {
    const v = parseFloat(inputThickness.value);
    valThickness.textContent = (v * 100).toFixed(1);
    engine.setConfig({ thickness: v });
  });

  btnUploadBack.addEventListener('click', () => inputCardBack.click());
  inputCardBack.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const img = await loadImageFromDataUrl(dataUrl);
      setCardBack(img, dataUrl);
      showToast('已更新自定义卡背，双击或横向滑动卡牌可翻转查看');
    } catch (err) {
      showToast('卡背图片读取失败');
    }
    e.target.value = '';
  });

  btnResetBack.addEventListener('click', () => {
    resetCardBack();
    showToast('已恢复默认卡背');
  });

  // ---- Built-in Multi-Layer Preset Instances (HD Split Artworks + Procedural Demos) ----
  const HD_PRESETS = {
    xiaoba: {
      title: '奔跑的小八 · 阳光走廊（4 层纵深）',
      cornerRadius: 0.052,
      glowStyle: 3,
      edgeColor: [0.88, 0.84, 0.76],
      depthMultiplier: 1.60,
      savedCardGlow: 0.24,
      layers: [
        { url: 'xiaoba-layers/01_bg_sky_mountain.png', name: '01_bg_蓝天远山与建筑', depth: -1.00, clipToFrame: true, glowEnabled: false, autoFill: true, motionType: 'drift' },
        { url: 'xiaoba-layers/02_mid_corridor_railing.png', name: '02_mid_栏杆藤灯与光影走廊', depth: -0.25, clipToFrame: true, glowEnabled: false, autoFill: true, motionType: 'none' },
        { url: 'xiaoba-layers/03_hero_xiaoba.png', name: '03_hero_奔跑的小八', depth: 0.25, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'breathe' },
        { url: 'xiaoba-layers/04_fg_wall_eave.png', name: '04_fg_近景镂空砖墙与檐口', depth: 0.65, clipToFrame: true, glowEnabled: false, autoFill: false, motionType: 'none' }
      ]
    },
    cranes: {
      title: '丹顶仙鹤 · 牡丹祥云（4 层织锦）',
      cornerRadius: 0.046,
      glowStyle: 2,
      edgeColor: [0.92, 0.78, 0.44],
      depthMultiplier: 1.60,
      savedCardGlow: 0.36,
      layers: [
        { url: 'cranes-layers/01_bg_crimson_silk.png', name: '01_背景_朱红祥云暗锦', depth: -1.00, clipToFrame: true, glowEnabled: false, autoFill: true, motionType: 'drift' },
        { url: 'cranes-layers/02_mid_auspicious_clouds.png', name: '02_中景_青金祥云', depth: -0.35, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'drift' },
        { url: 'cranes-layers/03_mid_flying_cranes.png', name: '03_中前景_双飞丹顶鹤', depth: 0.22, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'breathe' },
        { url: 'cranes-layers/04_fg_peonies.png', name: '04_前景_盛放红金牡丹', depth: 0.64, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'wind' }
      ]
    },
    wukong: {
      title: '悟空 · 巨佛（4 层视差）',
      cornerRadius: 0.055,
      glowStyle: 3,
      edgeColor: [0.82, 0.78, 0.72],
      depthMultiplier: 1.65,
      savedCardGlow: 0.32,
      layers: [
        { url: 'wukong-layers/01_bg_sky_halo.png', name: '01_背景_佛光轮与云天', depth: -1.00, clipToFrame: true, glowEnabled: true, autoFill: true, motionType: 'rotate' },
        { url: 'wukong-layers/02_mid_buddha.png', name: '02_远景_巨佛石像', depth: -0.42, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'breathe' },
        { url: 'wukong-layers/03_mid_clouds_pagodas.png', name: '03_中景_云海与山亭', depth: 0.08, clipToFrame: true, glowEnabled: true, autoFill: true, motionType: 'drift' },
        { url: 'wukong-layers/04_fg_wukong_rock.png', name: '04_前景_悟空与山岩', depth: 0.58, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'wind' }
      ]
    },
    pikachu: {
      title: '皮卡丘 V · 雷电（4 层全息卡）',
      cornerRadius: 0.048,
      glowStyle: 0,
      edgeColor: [0.85, 0.88, 0.94],
      depthMultiplier: 1.45,
      savedCardGlow: 0.42,
      layers: [
        { url: 'pikachu-layers/01_bg_sky_field.png', name: '01_背景_晴空与草地', depth: -1.00, clipToFrame: true, glowEnabled: false, autoFill: true, motionType: 'drift' },
        { url: 'pikachu-layers/02_mid_lightning_ring.png', name: '02_中景_雷电光环', depth: -0.28, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'breathe' },
        { url: 'pikachu-layers/03_fg_pikachu.png', name: '03_前景_皮卡丘主体', depth: 0.34, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'breathe' },
        { url: 'pikachu-layers/04_top_card_frame_ui.png', name: '04_顶层_V卡框与技能字', depth: 0.62, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'none' }
      ]
    },
    chongqing: {
      title: '重庆 · 洪崖洞夜景（4 层赛博山城）',
      cornerRadius: 0.048,
      glowStyle: 2,
      edgeColor: [0.92, 0.72, 0.42],
      depthMultiplier: 1.65,
      savedCardGlow: 0.38,
      layers: [
        { url: 'chongqing-layers/01_bg_sky_skyline.png', name: '01_背景_晚霞与来福士天际线', depth: -1.00, clipToFrame: true, glowEnabled: false, autoFill: true, motionType: 'drift' },
        { url: 'chongqing-layers/02_mid_bridge_river.png', name: '02_中景_千厮门大桥与江船', depth: -0.34, clipToFrame: true, glowEnabled: true, autoFill: true, motionType: 'none' },
        { url: 'chongqing-layers/03_mid_hongyadong.png', name: '03_中前景_洪崖洞吊脚楼', depth: 0.22, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'none' },
        { url: 'chongqing-layers/04_fg_road_railing.png', name: '04_前景_滨江路护栏与车轨', depth: 0.68, clipToFrame: true, glowEnabled: true, autoFill: true, motionType: 'none' }
      ]
    },
    dog: {
      title: '草地奔跑小狗（4 层横图实拍）',
      cornerRadius: 0.052,
      glowStyle: 3,
      edgeColor: [0.86, 0.90, 0.95],
      depthMultiplier: 1.55,
      savedCardGlow: 0.24,
      layers: [
        { url: 'dog-layers/01_bg_sky_hill.png', name: '01_背景_晴朗蓝天与远坡', depth: -1.00, clipToFrame: true, glowEnabled: false, autoFill: true, motionType: 'drift' },
        { url: 'dog-layers/02_mid_meadow_grass.png', name: '02_中景_日光草地', depth: -0.24, clipToFrame: true, glowEnabled: false, autoFill: true, motionType: 'drift' },
        { url: 'dog-layers/03_fg_running_dog.png', name: '03_前景_奔跑小狗', depth: 0.34, clipToFrame: true, glowEnabled: true, autoFill: false, motionType: 'breathe' },
        { url: 'dog-layers/04_top_fg_grass_blades.png', name: '04_顶层_前景微风草叶', depth: 0.68, clipToFrame: true, glowEnabled: false, autoFill: true, motionType: 'drift' }
      ]
    }
  };

  function markActivePreset(key) {
    if (quickSceneSelect) quickSceneSelect.value = key;
    document.querySelectorAll('.demo-card-btn[data-preset]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === key);
    });
  }

  async function loadHdPreset(key, silentFallback = false) {
    const preset = HD_PRESETS[key];
    if (!preset) return false;
    try {
      const loaded = [];
      for (const s of preset.layers) {
        const img = await loadImageFromDataUrl(s.url);
        loaded.push({
          id: nextLayerId++,
          name: s.name,
          image: img,
          dataUrl: s.url,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          depth: s.depth,
          scale: 1.0,
          offsetX: 0,
          offsetY: 0,
          opacity: 1.0,
          visible: true,
          clipToFrame: s.clipToFrame,
          glowEnabled: s.glowEnabled,
          autoFill: s.autoFill,
          motionType: s.motionType
        });
      }
      state.layers = loaded;
      state.expandedLayerId = null;
      state.aspectMode = 'auto';
      state.savedCardGlow = preset.savedCardGlow;
      engine.setConfig({
        cornerRadius: preset.cornerRadius,
        glowStyle: preset.glowStyle,
        edgeColor: preset.edgeColor
      });
      inputRadius.value = String(preset.cornerRadius);
      valRadius.textContent = (preset.cornerRadius * 100).toFixed(1) + '%';
      sliderDepth.value = String(preset.depthMultiplier);
      sliderGlow.value = state.viewMode === 'cinema' ? '0' : String(preset.savedCardGlow);
      updateDepthSliderUI();
      updateGlowSliderUI();
      syncLayersToEngine();
      engine.recenter();
      markActivePreset(key);
      if (!silentFallback) showToast('已加载示例：' + preset.title);
      return true;
    } catch (err) {
      if (!silentFallback) showToast('未能读取图层目录，请确认通过本地服务打开');
      return false;
    }
  }

  async function selectPresetScene(key, silent = false) {
    if (HD_PRESETS[key]) {
      return loadHdPreset(key, silent);
    }
    if (key === 'kitsune') {
      loadDemo(DemoAssets.buildNeonKitsuneDemo);
      markActivePreset('kitsune');
      return true;
    }
    if (key === 'astral') {
      loadDemo(DemoAssets.buildAstralSanctuaryDemo);
      markActivePreset('astral');
      return true;
    }
    return false;
  }

  if (btnDemoXiaoba) btnDemoXiaoba.addEventListener('click', () => selectPresetScene('xiaoba', false));
  if (btnDemoWukong) btnDemoWukong.addEventListener('click', () => selectPresetScene('wukong', false));
  if (btnDemoPikachu) btnDemoPikachu.addEventListener('click', () => selectPresetScene('pikachu', false));
  if (btnDemoCranes) btnDemoCranes.addEventListener('click', () => selectPresetScene('cranes', false));
  if (btnDemoChongqing) btnDemoChongqing.addEventListener('click', () => selectPresetScene('chongqing', false));
  if (btnDemoDog) btnDemoDog.addEventListener('click', () => selectPresetScene('dog', false));
  btnDemoKitsune.addEventListener('click', () => selectPresetScene('kitsune', false));
  btnDemoAstral.addEventListener('click', () => selectPresetScene('astral', false));
  if (quickSceneSelect) {
    quickSceneSelect.addEventListener('change', () => selectPresetScene(quickSceneSelect.value, false));
  }

  // ---- Social Media Video (MP4/WebM) & Web Animated GIF Export ----
  let activeExportCancel = false;
  let isExportingMedia = false;

  async function runMediaExport(kind) {
    if (isExportingMedia) return;
    if (!window.ParallaxMediaExporter) {
      showToast('导出模块未加载，请刷新页面重试');
      return;
    }
    if (state.layers.length === 0) {
      showToast('请先加载或上传至少一个图层');
      return;
    }

    isExportingMedia = true;
    activeExportCancel = false;
    btnExportVideo.disabled = true;
    btnExportGif.disabled = true;
    exportProgressWrap.style.display = 'block';
    exportProgressFill.style.width = '2%';
    exportProgressText.textContent = kind === 'video' ? '正在初始化高清视频录制...' : '正在准备逐帧渲染 GIF...';

    const style = exportMediaStyle ? exportMediaStyle.value : state.viewMode;
    const ratio = exportMediaRatio ? exportMediaRatio.value : 'auto';
    const durationSec = exportMediaDuration ? parseFloat(exportMediaDuration.value) : 4;
    const fullBleed = Boolean(exportMediaFullBleed && exportMediaFullBleed.checked);
    const sceneKey = (quickSceneSelect && quickSceneSelect.value) || 'parallax';

    try {
      const fn = kind === 'video'
        ? window.ParallaxMediaExporter.exportLoopVideo
        : window.ParallaxMediaExporter.exportLoopGif;

      const res = await fn(engine, {
        style,
        ratio,
        durationSec,
        fullBleed,
        savedCardGlow: state.savedCardGlow,
        filenamePrefix: sceneKey,
        onProgress: (frac, msg) => {
          exportProgressFill.style.width = Math.max(2, Math.round(frac * 100)) + '%';
          exportProgressText.textContent = msg;
        },
        shouldCancel: () => activeExportCancel
      });

      const kb = (res.size / 1024).toFixed(0);
      const mb = (res.size / (1024 * 1024)).toFixed(2);
      const sizeStr = res.size > 1024 * 1024 ? `${mb} MB` : `${kb} KB`;
      showToast(`导出成功：${res.filename}（${res.width}×${res.height}，${sizeStr}）`, 4200);
    } catch (err) {
      if (err && err.message === 'EXPORT_CANCELLED') {
        showToast('已取消导出');
      } else {
        console.error('Media export error:', err);
        showToast((err && err.message) || '导出失败，请稍后重试', 4000);
      }
    } finally {
      isExportingMedia = false;
      btnExportVideo.disabled = false;
      btnExportGif.disabled = false;
      setTimeout(() => {
        if (!isExportingMedia) exportProgressWrap.style.display = 'none';
      }, 900);
    }
  }

  function syncExportFullBleedUI() {
    if (!exportMediaFullBleed || !chipExportFullBleed) return;
    const isCinema = !exportMediaStyle || exportMediaStyle.value === 'cinema';
    chipExportFullBleed.classList.toggle('checked', exportMediaFullBleed.checked && isCinema);
    chipExportFullBleed.style.opacity = isCinema ? '1' : '0.45';
  }
  if (exportMediaFullBleed) {
    exportMediaFullBleed.addEventListener('change', syncExportFullBleedUI);
  }
  if (exportMediaStyle) {
    exportMediaStyle.addEventListener('change', syncExportFullBleedUI);
  }
  if (exportMediaRatio) {
    exportMediaRatio.addEventListener('change', () => {
      if (exportMediaRatio.value === '2:3' && exportMediaFullBleed) {
        exportMediaFullBleed.checked = true;
        if (exportMediaStyle) exportMediaStyle.value = 'cinema';
        syncExportFullBleedUI();
        showToast('已切换 Pinterest 2:3（1000×1500）满铺无黑边模式', 2600);
      }
    });
  }
  syncExportFullBleedUI();

  if (btnExportVideo) btnExportVideo.addEventListener('click', () => runMediaExport('video'));
  if (btnExportGif) btnExportGif.addEventListener('click', () => runMediaExport('gif'));
  if (btnExportCancel) {
    btnExportCancel.addEventListener('click', () => {
      activeExportCancel = true;
      exportProgressText.textContent = '正在取消...';
    });
  }

  function buildProjectPayload() {
    return {
      version: 2,
      config: {
        aspectMode: state.aspectMode,
        aspect: engine.config.aspect,
        cornerRadius: engine.config.cornerRadius,
        thickness: engine.config.thickness,
        edgeColor: engine.config.edgeColor,
        depthMultiplier: engine.config.depthMultiplier,
        contourGlow: engine.config.contourGlow,
        savedCardGlow: state.savedCardGlow,
        glowStyle: engine.config.glowStyle,
        viewMode: engine.config.viewMode,
        cinemaAutoPlay: engine.config.cinemaAutoPlay,
        cinemaSpeed: engine.config.cinemaSpeed,
        cinemaPan: engine.config.cinemaPan,
        cinemaDolly: engine.config.cinemaDolly,
        livingMotion: engine.config.livingMotion,
        livingStrength: engine.config.livingStrength,
        ambientEmbers: engine.config.ambientEmbers
      },
      backDataUrl: state.backDataUrl,
      layers: state.layers.map((l) => ({
        name: l.name,
        dataUrl: (l.dataUrl && l.dataUrl.startsWith('data:')) ? l.dataUrl : imageSourceToDataUrl(l.image),
        depth: l.depth,
        scale: l.scale,
        offsetX: l.offsetX,
        offsetY: l.offsetY,
        opacity: l.opacity,
        visible: l.visible,
        clipToFrame: l.clipToFrame,
        glowEnabled: l.glowEnabled,
        autoFill: l.autoFill,
        motionType: l.motionType || 'auto'
      }))
    };
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  btnExportJson.addEventListener('click', () => {
    const payload = buildProjectPayload();
    downloadFile('parallax-card-project.json', JSON.stringify(payload), 'application/json');
    showToast('已导出图层配置包 (.json)');
  });

  btnImportJson.addEventListener('click', () => inputImportJson.click());
  inputImportJson.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data.layers || !Array.isArray(data.layers)) throw new Error('Invalid project file');

      const loadedLayers = [];
      for (const item of data.layers) {
        const img = await loadImageFromDataUrl(item.dataUrl);
        loadedLayers.push({
          id: nextLayerId++,
          name: item.name || 'Layer',
          image: img,
          dataUrl: item.dataUrl,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          depth: Number(item.depth ?? 0),
          scale: Number(item.scale ?? 1),
          offsetX: Number(item.offsetX ?? 0),
          offsetY: Number(item.offsetY ?? 0),
          opacity: Number(item.opacity ?? 1),
          visible: item.visible !== false,
          clipToFrame: item.clipToFrame !== false,
          glowEnabled: item.glowEnabled !== false,
          autoFill: Boolean(item.autoFill),
          motionType: item.motionType || 'auto'
        });
      }

      state.layers = loadedLayers;
      if (data.backDataUrl) {
        const backImg = await loadImageFromDataUrl(data.backDataUrl);
        setCardBack(backImg, data.backDataUrl);
      }
      if (data.config) {
        state.aspectMode = data.config.aspectMode || 'auto';
        if (data.config.savedCardGlow !== undefined) state.savedCardGlow = data.config.savedCardGlow;
        engine.setConfig(data.config);
        sliderDepth.value = String(data.config.depthMultiplier ?? 1.5);
        sliderGlow.value = String(data.config.contourGlow ?? 0.35);
        updateDepthSliderUI();
        updateGlowSliderUI();
        if (data.config.viewMode) setViewMode(data.config.viewMode, true);
        if (data.config.livingMotion !== undefined) setLivingMotion(data.config.livingMotion, true);
        if (data.config.cinemaAutoPlay !== undefined) setCinemaAutoPlay(data.config.cinemaAutoPlay, true);
      }
      syncLayersToEngine();
      showToast('已导入工程配置包');
    } catch (err) {
      console.error(err);
      showToast('配置包解析失败，请确认文件格式');
    }
    e.target.value = '';
  });

  btnExportHtml.addEventListener('click', () => {
    const payload = buildProjectPayload();
    const engineFnSource = window.__PARALLAX_ENGINE_INIT__
      ? '(' + window.__PARALLAX_ENGINE_INIT__.toString() + ')(window);'
      : '';

    const standaloneHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover" />
<title>3D Parallax &amp; Cinema Viewer</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:radial-gradient(circle at 50% 40%,#151820 0%,#080a0e 78%);color:#f2f4f8;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;user-select:none}
#stage{position:fixed;inset:0;touch-action:none;cursor:grab}#stage:active{cursor:grabbing}
#gl-canvas{width:100%;height:100%;display:block}
#top{position:fixed;top:18px;left:50%;transform:translateX(-50%);display:flex;gap:8px;z-index:20;transition:opacity .3s}
body.ui-hidden #top{opacity:0;pointer-events:none}
.seg{display:inline-flex;padding:3px;height:38px;border-radius:999px;background:rgba(22,25,32,.78);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(16px);gap:2px}
.seg button,.pill{height:30px;padding:0 12px;border-radius:999px;border:1px solid transparent;background:transparent;color:#98a1b3;font-size:12px;cursor:pointer;white-space:nowrap}
.seg button.on{background:rgba(228,238,135,.18);border-color:rgba(228,238,135,.45);color:#e4ee87;font-weight:600}
.pill{height:38px;background:rgba(22,25,32,.78);border-color:rgba(255,255,255,.1);backdrop-filter:blur(16px)}
.pill.on{background:rgba(122,226,255,.15);border-color:rgba(122,226,255,.45);color:#7ae2ff}
#eye{position:fixed;top:18px;right:18px;width:40px;height:40px;border-radius:50%;background:rgba(22,25,32,.78);border:1px solid rgba(255,255,255,.1);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(16px);z-index:20}
#dock{position:fixed;bottom:max(22px,env(safe-area-inset-bottom,22px));left:50%;transform:translateX(-50%);width:min(410px,calc(100vw - 28px));padding:18px 20px 16px;border-radius:18px;background:rgba(22,25,32,.78);border:1px solid rgba(255,255,255,.09);backdrop-filter:blur(24px);box-shadow:0 22px 50px rgba(0,0,0,.55);transition:opacity .3s,transform .3s;z-index:15}
body.ui-hidden #dock{opacity:0;pointer-events:none;transform:translateX(-50%) translateY(28px)}
.row{display:grid;grid-template-columns:96px 1fr 56px;align-items:center;gap:12px;margin-bottom:13px;font-size:13px}
.val{font-family:ui-monospace,Menlo,monospace;text-align:right;font-size:12.5px}
input[type=range]{width:100%;accent-color:#e4ee87;cursor:pointer}
.btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
button.act{height:38px;border-radius:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);color:#f2f4f8;font-size:13px;cursor:pointer}
button.act.on{background:rgba(228,238,135,.18);border-color:rgba(228,238,135,.48);color:#e4ee87}
</style>
</head>
<body>
<div id="stage"><canvas id="gl-canvas"></canvas></div>
<div id="top">
  <div class="seg"><button id="mc">3D 卡片</button><button id="mr">窗景运镜</button></div>
  <button id="lv" class="pill">活体微动</button>
</div>
<button id="eye" title="隐藏 / 显示控制栏">👁</button>
<div id="dock">
  <div class="row"><span>Depth</span><input id="d" type="range" min="-3" max="3" step="0.05" value="${payload.config.depthMultiplier}" /><span id="dv" class="val">${payload.config.depthMultiplier >= 0 ? '+' : ''}${payload.config.depthMultiplier.toFixed(2)}x</span></div>
  <div class="row"><span>Contour glow</span><input id="g" type="range" min="0" max="1" step="0.01" value="${payload.config.contourGlow}" /><span id="gv" class="val">${payload.config.contourGlow.toFixed(2)}x</span></div>
  <div class="btns"><button id="m" class="act">Enable motion</button><button id="r" class="act">Recenter</button></div>
</div>
<script>
${engineFnSource}
(async function(){
  const DATA = ${JSON.stringify(payload)};
  const canvas = document.getElementById('gl-canvas');
  const stage = document.getElementById('stage');
  const engine = new ParallaxCardEngine(canvas);
  engine.setConfig(DATA.config);
  window.addEventListener('resize', () => engine.resize());
  const loadImg = (src) => new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
  if (DATA.backDataUrl) engine.setBackImage(await loadImg(DATA.backDataUrl));
  const layers = [];
  for (let i=0; i<DATA.layers.length; i++) {
    const l = DATA.layers[i];
    const img = await loadImg(l.dataUrl);
    layers.push({ ...l, id: i+1, image: img, width: img.naturalWidth||img.width, height: img.naturalHeight||img.height });
  }
  engine.setLayers(layers);

  const dIn=document.getElementById('d'), dv=document.getElementById('dv');
  const gIn=document.getElementById('g'), gv=document.getElementById('gv');
  const mc=document.getElementById('mc'), mr=document.getElementById('mr'), lv=document.getElementById('lv');
  let mode = DATA.config.viewMode || 'cinema';
  let living = Boolean(DATA.config.livingMotion);
  let savedGlow = DATA.config.savedCardGlow ?? 0.32;

  function syncModeUI(){
    mc.classList.toggle('on', mode==='card');
    mr.classList.toggle('on', mode==='cinema');
    lv.classList.toggle('on', living);
  }
  mc.onclick=()=>{ mode='card'; gIn.value=String(savedGlow); gv.textContent=savedGlow.toFixed(2)+'x'; engine.setConfig({viewMode:'card',contourGlow:savedGlow}); syncModeUI(); };
  mr.onclick=()=>{ if(mode==='card') savedGlow=parseFloat(gIn.value); mode='cinema'; gIn.value='0'; gv.textContent='0.00x'; engine.setConfig({viewMode:'cinema',contourGlow:0,cinemaAutoPlay:true}); syncModeUI(); };
  lv.onclick=()=>{ living=!living; engine.setConfig({livingMotion:living}); syncModeUI(); };
  syncModeUI();

  dIn.oninput=()=>{ const v=parseFloat(dIn.value); dv.textContent=(v>0?'+':'')+v.toFixed(2)+'x'; engine.setConfig({depthMultiplier:v}); };
  gIn.oninput=()=>{ const v=parseFloat(gIn.value); gv.textContent=v.toFixed(2)+'x'; if(mode==='card') savedGlow=v; engine.setConfig({contourGlow:v}); };

  let uiHidden=false;
  document.getElementById('eye').onclick=()=>{ uiHidden=!uiHidden; document.body.classList.toggle('ui-hidden', uiHidden); engine.setConfig({uiHidden}); };

  let pid=null, lx=0, ly=0, lt=0, fv=0, dist=0, tap=0;
  stage.onpointerdown=(e)=>{ pid=e.pointerId; stage.setPointerCapture(pid); lx=e.clientX; ly=e.clientY; lt=performance.now(); fv=0; dist=0; engine.beginDrag(); };
  stage.onpointermove=(e)=>{ if(e.pointerId!==pid) return; const n=performance.now(), dx=e.clientX-lx, dy=e.clientY-ly, dt=Math.max(8,n-lt)/1000; dist+=Math.hypot(dx,dy); fv=fv*0.65+(dx*0.0085/dt)*0.35; engine.dragBy(dx,dy); lx=e.clientX; ly=e.clientY; lt=n; };
  const up=(e)=>{ if(e.pointerId!==pid) return; pid=null; const n=performance.now(); if(dist<8 && n-tap<320){ engine.isDragging=false; if(mode==='cinema'){ engine.setConfig({cinemaAutoPlay:!engine.config.cinemaAutoPlay}); } else { engine.flip(); } tap=0; return; } if(dist<8) tap=n; engine.endDrag(fv); };
  stage.onpointerup=up; stage.onpointercancel=up;

  let mOn=false, baseB=null, baseG=null, lastB=0, lastG=0, realGyro=false, mBtn=document.getElementById('m');
  const onOri=(e)=>{ if(e.beta===null&&e.gamma===null) return; realGyro=true; lastB=e.beta||0; lastG=e.gamma||0; if(baseB===null){baseB=lastB;baseG=lastG;} engine.setMotionTilt((lastB-baseB)*0.02, (lastG-baseG)*0.022); };
  const onPtr=(e)=>{ if(!mOn||realGyro||pid!==null) return; engine.setMotionTilt(((e.clientY/innerHeight)*2-1)*0.42, ((e.clientX/innerWidth)*2-1)*0.48); };
  mBtn.onclick=async()=>{
    if(mOn){ mOn=false; mBtn.classList.remove('on'); mBtn.textContent='Enable motion'; window.removeEventListener('deviceorientation',onOri); window.removeEventListener('pointermove',onPtr); engine.setMotionTilt(0,0); return; }
    if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){ try{ if(await DeviceOrientationEvent.requestPermission()!=='granted') return; }catch(_){ return; } }
    mOn=true; baseB=null; baseG=null; realGyro=false; mBtn.classList.add('on'); mBtn.textContent='Motion on';
    window.addEventListener('deviceorientation',onOri);
    setTimeout(()=>{ if(mOn&&!realGyro) window.addEventListener('pointermove',onPtr); }, 700);
  };
  document.getElementById('r').onclick=()=>{ baseB=lastB; baseG=lastG; engine.recenter(); };
})();
</script>
</body>
</html>`;

    downloadFile('parallax-card-showcase.html', standaloneHtml, 'text/html;charset=utf-8');
    showToast('已导出单文件独立网页 (.html)，内含 3D 卡片 & 窗景运镜双模式');
  });

  async function checkAssetExists(url) {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      try {
        const res = await fetch(url, { method: 'HEAD' });
        return res.ok;
      } catch (_) {
        return false;
      }
    }
    try {
      await loadImageFromDataUrl(url);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function detectAvailableHdPresets() {
    const keys = Object.keys(HD_PRESETS);
    const available = [];
    await Promise.all(keys.map(async (key) => {
      const firstUrl = HD_PRESETS[key].layers[0].url;
      const exists = await checkAssetExists(firstUrl);
      if (exists) {
        available.push(key);
      } else {
        // Gracefully hide local-only artwork presets when deployed publicly (e.g. GitHub Pages)
        const btn = document.querySelector(`.demo-card-btn[data-preset="${key}"]`);
        if (btn) btn.style.display = 'none';
        if (quickSceneSelect) {
          const opt = quickSceneSelect.querySelector(`option[value="${key}"]`);
          if (opt) opt.remove();
        }
      }
    }));
    // Preserve original display order
    return keys.filter((k) => available.includes(k));
  }

  // ---- Boot Application ----
  resetCardBack();
  updateDepthSliderUI();
  updateGlowSliderUI();
  detectAvailableHdPresets().then(async (availKeys) => {
    const initialKey = availKeys.length > 0 ? availKeys[0] : 'kitsune';
    await selectPresetScene(initialKey, true);
    if (availKeys.length > 0) {
      setViewMode('cinema', true);
      setLivingMotion(true, true);
      showToast(`已就绪：共 ${availKeys.length} 套高清拆层实例，支持导出社媒视频与 GIF 动图`, 3800);
    } else {
      // Open-source / GitHub Pages deployment: start cleanly in 3D Card showcase with procedural demo
      setViewMode('card', true);
      setLivingMotion(true, true);
      showToast('欢迎使用 3D Parallax Card Studio · 点击左上角「图层工作室」上传你的透明 PNG 图层', 4200);
    }
  });
})();
