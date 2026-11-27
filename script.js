(() => {
  'use strict';

  const TOTAL_NOTES = 100;
  const STORAGE_READ_KEY = 'love_100_notes_read_v3';
  const STORAGE_LAST_KEY = 'love_100_notes_last_v3';
  const STORAGE_NOTIFIED_KEY = 'love_100_notes_notified_v3';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     НАСТРОЙКИ УВЕДОМЛЕНИЯ И ВХОДА
     ========================================================= */
  const SETTINGS = {
    // Необязательно: цифровой PIN перед входом (например, '1705'). Пусто = без пароля.
    accessPin: '',
    // Бесплатный ключ с https://web3forms.com — чтобы пришло письмо при 100 / 100
    notifyAccessKey: '2ff1c530-aecd-44fc-9f3b-da532c35cde2',
    // Или ссылка формы с https://formspree.io
    formspreeUrl: ''
  };

  /* =========================================================
     2. ЭЛЕМЕНТЫ ИНТЕРФЕЙСА
     ========================================================= */
  const coverScreen = document.getElementById('cover-screen');
  const gardenScreen = document.getElementById('garden-screen');
  const enterGardenBtn = document.getElementById('enter-garden-btn');

  const pinGateEl = document.getElementById('pin-gate');
  const pinInputEl = document.getElementById('pin-input');
  const pinErrorEl = document.getElementById('pin-error');

  const progressCountEl = document.getElementById('progress-count');
  const progressBarEl = document.getElementById('progress-bar');
  const progressFillEl = document.getElementById('progress-fill');

  const noteFormEl = document.getElementById('note-form');
  const noteNumberInputEl = document.getElementById('note-number-input');
  const inputFeedbackEl = document.getElementById('input-feedback');

  const flowerResultEl = document.getElementById('flower-result');
  const noteEmblemEl = document.getElementById('note-emblem');
  const noteBadgeEl = document.getElementById('note-badge');

  const openedListDetailsEl = document.getElementById('opened-list-details');
  const openedListSummaryEl = document.getElementById('opened-list-summary');
  const openedNumbersTextEl = document.getElementById('opened-numbers-text');
  const finishBannerEl = document.getElementById('finish-banner');

  const gardenCanvas = document.getElementById('garden-canvas');
  const gCtx = gardenCanvas.getContext('2d');
  const petalsCanvas = document.getElementById('petals-fx');
  const pCtx = petalsCanvas.getContext('2d');

  const requiredPin = String(SETTINGS.accessPin || '').replace(/\D/g, '');
  if (requiredPin.length > 0) {
    pinGateEl.hidden = false;
  }

  /* =========================================================
     3. ГРАФИЧЕСКИЕ SVG-ЭМБЛЕМЫ ЦВЕТОВ ДЛЯ КАРТОЧЕК ЗАПИСОК
     ========================================================= */
  const FLOWER_EMBLEMS = [
    // 0: Графический пион
    `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="27" stroke="#b95682" stroke-width="0.9" stroke-dasharray="2 3" opacity="0.45"/>
      <path d="M32 10c7 8 7 18 0 22-7-4-7-14 0-22z" fill="#fbd1e2" stroke="#a63e6c" stroke-width="1.3"/>
      <path d="M54 32c-8 7-18 7-22 0 4-7 14-7 22 0z" fill="#fce0d6" stroke="#a63e6c" stroke-width="1.3"/>
      <path d="M32 54c-7-8-7-18 0-22 7 4 7 14 0 22z" fill="#fbd1e2" stroke="#a63e6c" stroke-width="1.3"/>
      <path d="M10 32c8-7 18-7 22 0-4 7-14 7-22 0z" fill="#fce0d6" stroke="#a63e6c" stroke-width="1.3"/>
      <path d="M17 17c8 2 13 7 15 15-8-2-13-7-15-15z" fill="#e9d8fa" stroke="#855bb8" stroke-width="1.2"/>
      <path d="M47 17c-2 8-7 13-15 15 2-8 7-13 15-15z" fill="#e9d8fa" stroke="#855bb8" stroke-width="1.2"/>
      <path d="M47 47c-8-2-13-7-15-15 8 2 13 7 15 15z" fill="#e9d8fa" stroke="#855bb8" stroke-width="1.2"/>
      <path d="M17 47c2-8 7-13 15-15-2 8-7 13-15 15z" fill="#e9d8fa" stroke="#855bb8" stroke-width="1.2"/>
      <circle cx="32" cy="32" r="5" fill="#ffe194" stroke="#b87e28" stroke-width="1.2"/>
    </svg>`,
    // 1: Сакура с жилками
    `<svg viewBox="0 0 64 64" fill="none">
      <g stroke="#a63e6c" stroke-width="1.25">
        <path d="M32 10c5 6 7 15 0 22-7-7-5-16 0-22z" fill="#ffd9e9"/>
        <path d="M53 25c-3 8-11 12-21 7 5-8 13-12 21-7z" fill="#ffe4ef"/>
        <path d="M45 50c-8-1-14-8-13-18 9 3 15 10 13 18z" fill="#ffd9e9"/>
        <path d="M19 50c-2-8 4-15 13-18 1 10-5 17-13 18z" fill="#ffe4ef"/>
        <path d="M11 25c8-5 16-1 21 7-10 5-18 1-21-7z" fill="#ffd9e9"/>
      </g>
      <circle cx="32" cy="32" r="4.2" fill="#ffd676" stroke="#b67926" stroke-width="1.2"/>
      <circle cx="28" cy="27" r="1.2" fill="#a63e6c"/>
      <circle cx="36" cy="27" r="1.2" fill="#a63e6c"/>
      <circle cx="32" cy="38" r="1.2" fill="#a63e6c"/>
    </svg>`,
    // 2: Графический тюльпан
    `<svg viewBox="0 0 64 64" fill="none">
      <path d="M32 36v18" stroke="#588269" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M32 50c-8-2-13-8-14-14 7 1 12 6 14 14z" fill="#d8ebdf" stroke="#588269" stroke-width="1.2"/>
      <path d="M32 50c8-2 13-8 14-14-7 1-12 6-14 14z" fill="#d8ebdf" stroke="#588269" stroke-width="1.2"/>
      <path d="M19 20c0 12 6 19 13 19s13-7 13-19c-4 2-8 6-13 11-5-5-9-9-13-11z" fill="#fbd2e1" stroke="#a63e6c" stroke-width="1.3"/>
      <path d="M32 12c-5 7-7 17 0 26 7-9 5-19 0-26z" fill="#ffe5d8" stroke="#a63e6c" stroke-width="1.3"/>
    </svg>`,
    // 3: Космея с тонкими лепестками
    `<svg viewBox="0 0 64 64" fill="none">
      <g stroke="#9b4c7a" stroke-width="1.15">
        <ellipse cx="32" cy="17" rx="4.5" ry="9" fill="#f9d2e4"/>
        <ellipse cx="32" cy="47" rx="4.5" ry="9" fill="#f9d2e4"/>
        <ellipse cx="17" cy="32" rx="9" ry="4.5" fill="#e9dcfa"/>
        <ellipse cx="47" cy="32" rx="9" ry="4.5" fill="#e9dcfa"/>
        <ellipse cx="21" cy="21" rx="4.5" ry="9" transform="rotate(-45 21 21)" fill="#ffe4d8"/>
        <ellipse cx="43" cy="43" rx="4.5" ry="9" transform="rotate(-45 43 43)" fill="#ffe4d8"/>
        <ellipse cx="43" cy="21" rx="4.5" ry="9" transform="rotate(45 43 21)" fill="#ffe4d8"/>
        <ellipse cx="21" cy="43" rx="4.5" ry="9" transform="rotate(45 21 43)" fill="#ffe4d8"/>
      </g>
      <circle cx="32" cy="32" r="5.5" fill="#ffdf8a" stroke="#b37829" stroke-width="1.3"/>
    </svg>`,
    // 4: Веточка лаванды
    `<svg viewBox="0 0 64 64" fill="none">
      <path d="M32 54V16" stroke="#588269" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M32 50c-7-2-10-7-11-12 6 1 9 6 11 12z" fill="#d9ece0" stroke="#588269" stroke-width="1.2"/>
      <path d="M32 50c7-2 10-7 11-12-6 1-9 6-11 12z" fill="#d9ece0" stroke="#588269" stroke-width="1.2"/>
      <g fill="#dfd0fb" stroke="#7c54b2" stroke-width="1.2">
        <ellipse cx="32" cy="14" rx="3.4" ry="5"/>
        <ellipse cx="26" cy="21" rx="3.2" ry="4.5" transform="rotate(-24 26 21)"/>
        <ellipse cx="38" cy="21" rx="3.2" ry="4.5" transform="rotate(24 38 21)"/>
        <ellipse cx="25" cy="29" rx="3.4" ry="4.6" transform="rotate(-28 25 29)"/>
        <ellipse cx="39" cy="29" rx="3.4" ry="4.6" transform="rotate(28 39 29)"/>
        <ellipse cx="26" cy="37" rx="3.2" ry="4.2" transform="rotate(-22 26 37)"/>
        <ellipse cx="38" cy="37" rx="3.2" ry="4.2" transform="rotate(22 38 37)"/>
      </g>
    </svg>`
  ];

  /* =========================================================
     4. ЖИВОЙ САД С ГРАФИЧЕСКИМИ ЦВЕТАМИ (#garden-canvas)
     ========================================================= */
  const FLOWER_PALETTES = [
    { outer: '#f8b4d0', inner: '#ffdce9', ink: '#9e3665', center: '#f7cf6a' }, // розовый пион
    { outer: '#f6c3d8', inner: '#fff0f6', ink: '#a54672', center: '#f6c862' }, // нежная сакура
    { outer: '#fbc0ab', inner: '#ffe8dc', ink: '#b34b4e', center: '#f5cb6e' }, // персиковый тюльпан
    { outer: '#d5bef7', inner: '#efe5fe', ink: '#764ea8', center: '#f6cf6e' }, // лаванда
    { outer: '#f39ec2', inner: '#fdd8e8', ink: '#982c5c', center: '#ffe082' }  // насыщенный румянец
  ];

  const MAX_GARDEN_FLOWERS = 18;
  const gardenFlowers = [];
  let gWidth = 640;
  let gHeight = 360;
  let gardenStarted = false;
  let gardenStartTime = 0;
  let gardenRafId = null;

  function addGardenFlower(xRatio, stemRatio, type, palIdx, scale, delaySec, isUserPlanted = false) {
    if (gardenFlowers.length >= MAX_GARDEN_FLOWERS) {
      const firstUserIdx = gardenFlowers.findIndex((f) => f.isUserPlanted);
      if (firstUserIdx >= 0) {
        gardenFlowers.splice(firstUserIdx, 1);
      } else {
        gardenFlowers.shift();
      }
    }

    gardenFlowers.push({
      xRatio,
      stemRatio,
      type,
      palIdx,
      scale,
      delaySec,
      plantedAt: isUserPlanted ? performance.now() * 0.001 : -1,
      swayPhase: Math.random() * Math.PI * 2,
      lean: (Math.random() - 0.5) * 0.14,
      isUserPlanted
    });
  }

  function initStarterGarden() {
    gardenFlowers.length = 0;
    const starter = [
      { x: 0.14, h: 0.56, t: 3, p: 3, s: 0.9, d: 0.05 },
      { x: 0.27, h: 0.70, t: 1, p: 1, s: 0.96, d: 0.18 },
      { x: 0.40, h: 0.62, t: 2, p: 2, s: 0.95, d: 0.30 },
      { x: 0.51, h: 0.78, t: 0, p: 0, s: 1.12, d: 0.10 },
      { x: 0.63, h: 0.65, t: 1, p: 4, s: 0.98, d: 0.38 },
      { x: 0.76, h: 0.71, t: 2, p: 2, s: 0.96, d: 0.24 },
      { x: 0.87, h: 0.55, t: 3, p: 3, s: 0.92, d: 0.46 }
    ];
    starter.forEach((f) => addGardenFlower(f.x, f.h, f.t, f.p, f.s, f.d, false));
  }

  function resizeGardenCanvas() {
    const rect = gardenCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    gWidth = rect.width;
    gHeight = rect.height;
    gardenCanvas.width = Math.round(gWidth * dpr);
    gardenCanvas.height = Math.round(gHeight * dpr);
    gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawGraphicLeaf(ctx, x, y, angle, len, grow) {
    if (grow <= 0.02) return;
    const l = len * grow;
    const w = l * 0.36;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(l * 0.45, -w, l, 0);
    ctx.quadraticCurveTo(l * 0.45, w, 0, 0);
    ctx.closePath();

    ctx.fillStyle = 'rgba(202, 232, 212, 0.86)';
    ctx.fill();
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = '#537f65';
    ctx.stroke();

    // Центральная графическая жилка листа
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(l * 0.82, 0);
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = 'rgba(83, 127, 101, 0.7)';
    ctx.stroke();

    ctx.restore();
  }

  function drawPeonyHead(ctx, r, pal) {
    // Тонкий графический ореол
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.16, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(165, 55, 102, 0.18)';
    ctx.lineWidth = 0.9;
    ctx.setLineDash([2.5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Внешние 8 лепестков
    for (let i = 0; i < 8; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r * 0.38, -r * 0.45, -r * 0.34, -r * 0.98, 0, -r);
      ctx.bezierCurveTo(r * 0.34, -r * 0.98, r * 0.38, -r * 0.45, 0, 0);
      ctx.fillStyle = pal.outer;
      ctx.fill();
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = pal.ink;
      ctx.stroke();
      ctx.restore();
    }

    // Внутренние 6 лепестков
    for (let i = 0; i < 6; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3 + 0.25);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r * 0.3, -r * 0.3, -r * 0.28, -r * 0.68, 0, -r * 0.7);
      ctx.bezierCurveTo(r * 0.28, -r * 0.68, r * 0.3, -r * 0.3, 0, 0);
      ctx.fillStyle = pal.inner;
      ctx.fill();
      ctx.lineWidth = 1.05;
      ctx.strokeStyle = pal.ink;
      ctx.stroke();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = pal.center;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#9e6820';
    ctx.stroke();
  }

  function drawCosmosHead(ctx, r, pal) {
    const petals = 6;
    for (let i = 0; i < petals; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / petals);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r * 0.34, -r * 0.45, -r * 0.38, -r * 0.92, -r * 0.08, -r);
      ctx.lineTo(0, -r * 0.88);
      ctx.lineTo(r * 0.08, -r);
      ctx.bezierCurveTo(r * 0.38, -r * 0.92, r * 0.34, -r * 0.45, 0, 0);
      ctx.closePath();

      ctx.fillStyle = i % 2 === 0 ? pal.outer : pal.inner;
      ctx.fill();
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = pal.ink;
      ctx.stroke();

      // Графические жилки на каждом лепестке
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.22);
      ctx.lineTo(0, -r * 0.72);
      ctx.moveTo(0, -r * 0.24);
      ctx.lineTo(-r * 0.12, -r * 0.66);
      ctx.moveTo(0, -r * 0.24);
      ctx.lineTo(r * 0.12, -r * 0.66);
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = 'rgba(158, 54, 101, 0.42)';
      ctx.stroke();

      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = pal.center;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#9e6820';
    ctx.stroke();
  }

  function drawTulipHead(ctx, r, pal) {
    // Боковые лепестки
    for (let side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.18);
      ctx.bezierCurveTo(side * r * 0.75, r * 0.1, side * r * 0.82, -r * 0.68, side * r * 0.42, -r * 0.95);
      ctx.bezierCurveTo(side * r * 0.15, -r * 0.68, side * r * 0.12, -r * 0.2, 0, r * 0.18);
      ctx.fillStyle = pal.outer;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = pal.ink;
      ctx.stroke();
    }

    // Центральный бутон
    ctx.beginPath();
    ctx.moveTo(0, r * 0.2);
    ctx.bezierCurveTo(-r * 0.52, -r * 0.2, -r * 0.44, -r * 0.84, 0, -r * 1.08);
    ctx.bezierCurveTo(r * 0.44, -r * 0.84, r * 0.52, -r * 0.2, 0, r * 0.2);
    ctx.fillStyle = pal.inner;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = pal.ink;
    ctx.stroke();
  }

  function drawLavenderHead(ctx, r, pal) {
    for (let i = 0; i < 6; i += 1) {
      const y = -r * 1.1 + i * (r * 0.26);
      const spread = r * (0.2 + (i % 2) * 0.08);
      for (let side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * spread * 0.55, y);
        ctx.rotate(side * 0.35);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.15, r * 0.22, 0, 0, Math.PI * 2);
        ctx.fillStyle = i < 2 ? pal.inner : pal.outer;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = pal.ink;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function renderGarden(nowMs) {
    if (!gardenStarted || document.hidden) {
      gardenRafId = null;
      return;
    }

    const timeSec = nowMs * 0.001;
    if (gardenStartTime === 0) gardenStartTime = timeSec;

    gCtx.clearRect(0, 0, gWidth, gHeight);

    // Деликатный ботанический фон (тонкие дуги и точки)
    gCtx.save();
    gCtx.strokeStyle = 'rgba(178, 108, 146, 0.14)';
    gCtx.lineWidth = 1;
    gCtx.beginPath();
    gCtx.arc(gWidth * 0.5, gHeight * 1.06, gWidth * 0.44, Math.PI, Math.PI * 2);
    gCtx.stroke();
    gCtx.restore();

    const baseR = Math.max(16, Math.min(28, gWidth * 0.044));

    for (let i = 0; i < gardenFlowers.length; i += 1) {
      const f = gardenFlowers[i];
      const age = f.isUserPlanted
        ? timeSec - f.plantedAt
        : timeSec - gardenStartTime - f.delaySec;

      if (age <= 0) continue;

      const rawProg = prefersReducedMotion ? 1 : Math.min(1, age / 1.15);
      const stemGrow = Math.min(1, rawProg / 0.65);
      const stemEase = 1 - Math.pow(1 - stemGrow, 2.4);
      const bloomGrow = Math.max(0, (rawProg - 0.38) / 0.62);
      const bloomEase =
        bloomGrow >= 1
          ? 1
          : 1 - Math.pow(1 - bloomGrow, 3) * Math.cos(bloomGrow * Math.PI * 0.6);

      const sway = prefersReducedMotion
        ? 0
        : Math.sin(timeSec * 1.15 + f.swayPhase) * 8 * f.scale;

      const baseX = f.xRatio * gWidth;
      const baseY = gHeight + 4;
      const fullH = f.stemRatio * gHeight;
      const tipX = baseX + f.lean * gWidth * 0.32 * stemEase + sway * stemEase;
      const tipY = baseY - fullH * stemEase;
      const ctrlX = baseX + (tipX - baseX) * 0.35 + sway * 0.35;
      const ctrlY = baseY - fullH * 0.52 * stemEase;

      // Стебель
      gCtx.beginPath();
      gCtx.moveTo(baseX, baseY);
      gCtx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      gCtx.lineWidth = 1.9;
      gCtx.lineCap = 'round';
      gCtx.strokeStyle = '#588269';
      gCtx.stroke();

      // Два графических листа вдоль стебля
      if (stemEase > 0.45) {
        const leafProg = Math.min(1, (stemEase - 0.45) / 0.55);
        const lx1 = baseX * 0.52 + tipX * 0.48;
        const ly1 = baseY * 0.52 + tipY * 0.48;
        drawGraphicLeaf(gCtx, lx1, ly1, -0.68 + sway * 0.01, baseR * 0.95 * f.scale, leafProg);

        const lx2 = baseX * 0.35 + tipX * 0.65;
        const ly2 = baseY * 0.35 + tipY * 0.65;
        drawGraphicLeaf(gCtx, lx2, ly2, -2.42 + sway * 0.01, baseR * 0.85 * f.scale, leafProg);
      }

      // Цветок на верхушке
      if (bloomEase > 0.02) {
        const pal = FLOWER_PALETTES[f.palIdx % FLOWER_PALETTES.length];
        const headR = baseR * f.scale * bloomEase;

        gCtx.save();
        gCtx.translate(tipX, tipY);
        gCtx.rotate((tipX - baseX) * 0.004);

        if (f.type === 0) drawPeonyHead(gCtx, headR, pal);
        else if (f.type === 1) drawCosmosHead(gCtx, headR, pal);
        else if (f.type === 2) drawTulipHead(gCtx, headR, pal);
        else drawLavenderHead(gCtx, headR, pal);

        gCtx.restore();
      }
    }

    if (!prefersReducedMotion) {
      gardenRafId = requestAnimationFrame(renderGarden);
    } else {
      gardenRafId = null;
    }
  }

  function startGarden() {
    gardenStarted = true;
    gardenStartTime = 0;
    resizeGardenCanvas();
    if (gardenRafId === null) {
      gardenRafId = requestAnimationFrame(renderGarden);
    }
  }

  gardenCanvas.addEventListener('click', (event) => {
    const rect = gardenCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xRatio = Math.max(0.06, Math.min(0.94, (event.clientX - rect.left) / rect.width));
    const yRatio = (event.clientY - rect.top) / rect.height;
    const stemRatio = Math.max(0.32, Math.min(0.84, 1 - yRatio + 0.06));
    const type = Math.floor(Math.random() * 4);
    const palIdx = Math.floor(Math.random() * FLOWER_PALETTES.length);
    const scale = 0.84 + Math.random() * 0.34;

    addGardenFlower(xRatio, stemRatio, type, palIdx, scale, 0, true);
    spawnPetalBurst(event.clientX, event.clientY, 12);
    if (prefersReducedMotion && gardenRafId === null) {
      gardenRafId = requestAnimationFrame(renderGarden);
    }
  });

  /* =========================================================
     5. ЛЁГКИЕ СПРАЙТОВЫЕ ЛЕПЕСТКИ И ВСПЫШКИ (#petals-fx)
     ========================================================= */
  const SPRITE_SIZE = 36;
  const SPRITE_COLORS = ['#f06e9f', '#f4997d', '#a97ce8', '#f5c458', '#eb84b4'];
  const SPRITE_KEYS = ['petal', '✿', '❀', '♡', '✦'];
  const spriteBank = new Map();

  function makeSprite(key, color) {
    const c = document.createElement('canvas');
    c.width = SPRITE_SIZE;
    c.height = SPRITE_SIZE;
    const ctx = c.getContext('2d');
    const h = SPRITE_SIZE / 2;
    ctx.translate(h, h);
    ctx.fillStyle = color;

    if (key === 'petal') {
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.bezierCurveTo(10, -6, 9, 7, 0, 11);
      ctx.bezierCurveTo(-9, 7, -10, -6, 0, -10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(165, 55, 102, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.font = '20px "Nunito", "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(key, 0, 1);
    }
    return c;
  }

  SPRITE_KEYS.forEach((key) => {
    spriteBank.set(key, SPRITE_COLORS.map((col) => makeSprite(key, col)));
  });

  let fxW = window.innerWidth;
  let fxH = window.innerHeight;
  let fxRafId = null;
  const ambientPetals = [];
  const burstPetals = [];

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    fxW = window.innerWidth;
    fxH = window.innerHeight;
    petalsCanvas.width = Math.round(fxW * dpr);
    petalsCanvas.height = Math.round(fxH * dpr);
    petalsCanvas.style.width = `${fxW}px`;
    petalsCanvas.style.height = `${fxH}px`;
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createAmbientPetal(fromTop) {
    const key = Math.random() < 0.6 ? 'petal' : SPRITE_KEYS[Math.floor(Math.random() * SPRITE_KEYS.length)];
    return {
      key,
      colIdx: Math.floor(Math.random() * SPRITE_COLORS.length),
      x: Math.random() * fxW,
      y: fromTop ? -20 - Math.random() * 30 : Math.random() * fxH,
      size: 14 + Math.random() * 10,
      vy: 0.42 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      alpha: 0.34 + Math.random() * 0.28
    };
  }

  function initAmbientPetals() {
    ambientPetals.length = 0;
    const count = prefersReducedMotion ? 8 : Math.min(20, Math.max(10, Math.floor(fxW / 60)));
    for (let i = 0; i < count; i += 1) {
      ambientPetals.push(createAmbientPetal(false));
    }
  }

  function spawnPetalBurst(x, y, count = 14) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      if (burstPetals.length >= 120) burstPetals.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 3.2;
      burstPetals.push({
        key: SPRITE_KEYS[Math.floor(Math.random() * SPRITE_KEYS.length)],
        colIdx: Math.floor(Math.random() * SPRITE_COLORS.length),
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.4,
        size: 16 + Math.random() * 10,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.08,
        alpha: 1,
        decay: 0.017 + Math.random() * 0.008
      });
    }
  }

  function renderPetalsFx(step = true) {
    pCtx.clearRect(0, 0, fxW, fxH);

    for (let i = 0; i < ambientPetals.length; i += 1) {
      const p = ambientPetals[i];
      if (step) {
        p.phase += 0.015;
        p.y += p.vy;
        p.x += Math.sin(p.phase) * 0.55;
        p.angle += p.spin;
        if (p.y > fxH + 24) {
          ambientPetals[i] = createAmbientPetal(true);
          continue;
        }
      }
      const sp = spriteBank.get(p.key)[p.colIdx];
      pCtx.save();
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.angle);
      pCtx.globalAlpha = p.alpha;
      pCtx.drawImage(sp, -p.size / 2, -p.size / 2, p.size, p.size);
      pCtx.restore();
    }

    for (let i = burstPetals.length - 1; i >= 0; i -= 1) {
      const b = burstPetals[i];
      b.vx *= 0.975;
      b.vy = b.vy * 0.975 + 0.055;
      b.x += b.vx;
      b.y += b.vy;
      b.angle += b.spin;
      b.alpha -= b.decay;

      if (b.alpha <= 0) {
        burstPetals.splice(i, 1);
        continue;
      }

      const sp = spriteBank.get(b.key)[b.colIdx];
      pCtx.save();
      pCtx.translate(b.x, b.y);
      pCtx.rotate(b.angle);
      pCtx.globalAlpha = Math.max(0, b.alpha);
      pCtx.drawImage(sp, -b.size / 2, -b.size / 2, b.size, b.size);
      pCtx.restore();
    }

    if (!prefersReducedMotion && !document.hidden) {
      fxRafId = requestAnimationFrame(() => renderPetalsFx(true));
    } else {
      fxRafId = null;
    }
  }

  /* =========================================================
     6. ЛОГИКА ВВОДА ЦИФР (1–100), ПРОГРЕСС И ПИСЬМО НА ПОЧТУ
     ========================================================= */
  let readSet = new Set();
  let lastOpenedIndex = null;
  let sendingEmail = false;

  function loadProgress() {
    try {
      const savedRead = JSON.parse(localStorage.getItem(STORAGE_READ_KEY) || '[]');
      if (Array.isArray(savedRead)) {
        readSet = new Set(
          savedRead.filter((n) => Number.isInteger(n) && n >= 0 && n < TOTAL_NOTES)
        );
      }
      const savedLast = localStorage.getItem(STORAGE_LAST_KEY);
      if (savedLast !== null) {
        const parsed = parseInt(savedLast, 10);
        if (Number.isInteger(parsed) && parsed >= 0 && parsed < TOTAL_NOTES) {
          lastOpenedIndex = parsed;
        }
      }
    } catch {
      readSet = new Set();
      lastOpenedIndex = null;
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_READ_KEY, JSON.stringify(Array.from(readSet)));
      if (lastOpenedIndex !== null) {
        localStorage.setItem(STORAGE_LAST_KEY, String(lastOpenedIndex));
      }
    } catch {
      // Игнорируем ограничения приватного режима браузера
    }
  }

  function hasSentEmail() {
    try {
      return localStorage.getItem(STORAGE_NOTIFIED_KEY) === '1';
    } catch {
      return false;
    }
  }

  function markEmailSent() {
    try {
      localStorage.setItem(STORAGE_NOTIFIED_KEY, '1');
    } catch {
      // Игнорируем ограничения приватного режима
    }
  }

  async function notifyOwnerFinished() {
    if (sendingEmail || hasSentEmail()) return;

    const web3Key = String(SETTINGS.notifyAccessKey || '').trim();
    const formspree = String(SETTINGS.formspreeUrl || '').trim();
    if (!web3Key && !formspree) return;

    sendingEmail = true;
    const finishedAt = new Date().toLocaleString('ru-RU');
    const subject = '💌 Она прошла все 100 записок!';
    const message = `Она отметила все 100 номеров (100 / 100)!\nВремя завершения: ${finishedAt}`;

    try {
      if (web3Key) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            access_key: web3Key,
            subject,
            from_name: 'Цветочный сад • 100',
            message
          })
        });
        if (res.ok) markEmailSent();
      } else if (formspree) {
        const res = await fetch(formspree, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            _subject: subject,
            message
          })
        });
        if (res.ok) markEmailSent();
      }
    } catch {
      // Тихо игнорируем сетевую ошибку
    } finally {
      sendingEmail = false;
    }
  }

  function updateProgressUI() {
    const count = readSet.size;
    progressCountEl.textContent = `${count} / ${TOTAL_NOTES}`;
    progressBarEl.setAttribute('aria-valuenow', String(count));
    progressFillEl.style.width = `${(count / TOTAL_NOTES) * 100}%`;

    if (count > 0) {
      openedListDetailsEl.hidden = false;
      openedListSummaryEl.textContent = `Введённые номера (${count})`;
      const sortedNumbers = Array.from(readSet)
        .map((idx) => idx + 1)
        .sort((a, b) => a - b);
      openedNumbersTextEl.textContent = sortedNumbers.join(', ');
    } else {
      openedListDetailsEl.hidden = true;
    }

    if (count >= TOTAL_NOTES) {
      finishBannerEl.hidden = false;
      notifyOwnerFinished();
    } else {
      finishBannerEl.hidden = true;
    }
  }

  function openNoteByNumber(num, animate = true) {
    const index = num - 1;
    const isNewUnlock = !readSet.has(index);
    lastOpenedIndex = index;

    const numStr = String(num).padStart(2, '0');
    flowerResultEl.hidden = false;
    noteEmblemEl.innerHTML = FLOWER_EMBLEMS[index % FLOWER_EMBLEMS.length];
    noteBadgeEl.textContent = isNewUnlock
      ? `№ ${numStr} • цветок расцвёл ✿`
      : `№ ${numStr} • уже в саду ♡`;

    readSet.add(index);
    saveProgress();
    updateProgressUI();

    if (animate) {
      flowerResultEl.classList.remove('is-animating');
      void flowerResultEl.offsetWidth;
      flowerResultEl.classList.add('is-animating');
    }

    // При первом вводе номера в саду вырастает новый графический цветок
    if (isNewUnlock && gardenStarted) {
      addGardenFlower(
        0.1 + Math.random() * 0.8,
        0.42 + Math.random() * 0.36,
        index % 4,
        index % FLOWER_PALETTES.length,
        0.85 + Math.random() * 0.3,
        0,
        true
      );
      if (prefersReducedMotion && gardenRafId === null) {
        gardenRafId = requestAnimationFrame(renderGarden);
      }
    }

    if (readSet.size >= TOTAL_NOTES && isNewUnlock) {
      spawnPetalBurst(fxW * 0.5, fxH * 0.35, 36);
    }
  }

  /* =========================================================
     7. СОБЫТИЯ И ИНИЦИАЛИЗАЦИЯ
     ========================================================= */
  function enterGarden(event) {
    if (requiredPin.length > 0) {
      const entered = pinInputEl.value.replace(/\D/g, '');
      if (entered !== requiredPin) {
        pinErrorEl.textContent = 'Неверный код ✿ Попробуй ещё раз';
        pinErrorEl.hidden = false;
        pinInputEl.value = '';
        pinInputEl.focus();
        return;
      }
      pinErrorEl.hidden = true;
    }

    const rect = enterGardenBtn.getBoundingClientRect();
    spawnPetalBurst(
      (event && event.clientX) || rect.left + rect.width / 2,
      (event && event.clientY) || rect.top + rect.height / 2,
      18
    );

    coverScreen.classList.add('is-hidden');
    window.setTimeout(() => {
      coverScreen.hidden = true;
      gardenScreen.hidden = false;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          gardenScreen.classList.remove('is-hidden');
          startGarden();
          updateProgressUI();
          if (lastOpenedIndex !== null) {
            noteNumberInputEl.value = String(lastOpenedIndex + 1);
            openNoteByNumber(lastOpenedIndex + 1, false);
          }
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
      });
    }, prefersReducedMotion ? 40 : 380);
  }

  enterGardenBtn.addEventListener('click', enterGarden);

  pinInputEl.addEventListener('input', () => {
    pinInputEl.value = pinInputEl.value.replace(/\D/g, '');
    if (!pinErrorEl.hidden) pinErrorEl.hidden = true;
  });

  pinInputEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      enterGarden(event);
    }
  });

  // Разрешаем вводить только цифры
  noteNumberInputEl.addEventListener('input', () => {
    noteNumberInputEl.value = noteNumberInputEl.value.replace(/\D/g, '');
    if (!inputFeedbackEl.hidden) inputFeedbackEl.hidden = true;
  });

  noteFormEl.addEventListener('submit', (event) => {
    event.preventDefault();
    const digits = noteNumberInputEl.value.replace(/\D/g, '');
    const num = parseInt(digits, 10);

    if (!digits || Number.isNaN(num) || num < 1 || num > TOTAL_NOTES) {
      inputFeedbackEl.textContent = 'Введи цифру от 1 до 100 ✿';
      inputFeedbackEl.hidden = false;
      noteNumberInputEl.focus();
      return;
    }

    inputFeedbackEl.hidden = true;
    noteNumberInputEl.value = String(num);
    openNoteByNumber(num, true);

    const rect = noteFormEl.getBoundingClientRect();
    spawnPetalBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (fxRafId !== null) {
        cancelAnimationFrame(fxRafId);
        fxRafId = null;
      }
      if (gardenRafId !== null) {
        cancelAnimationFrame(gardenRafId);
        gardenRafId = null;
      }
    } else {
      if (!prefersReducedMotion && fxRafId === null) {
        renderPetalsFx(true);
      }
      if (gardenStarted && !prefersReducedMotion && gardenRafId === null) {
        gardenRafId = requestAnimationFrame(renderGarden);
      }
    }
  });

  window.addEventListener('resize', () => {
    resizeFx();
    if (gardenStarted) {
      resizeGardenCanvas();
      if (prefersReducedMotion) renderGarden(performance.now());
    }
  });

  loadProgress();
  initStarterGarden();
  resizeFx();
  initAmbientPetals();
  renderPetalsFx(!prefersReducedMotion);
})();
