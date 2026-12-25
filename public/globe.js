
    (function () {
      'use strict';

      // Hemat data (run 19:59): pengguna yang menyalakan Data Saver
      // (Save-Data / prefers-reduced-data) meminta situs lebih ringan.
      // Bola dunia ini murni dekorasi latar, jadi jangan buat canvas
      // dan jangan jalankan animasinya sama sekali — isi, tombol, dan
      // panggilan tetap sama persis, hanya beban CPU/baterai hilang.
      try {
        if ((navigator.connection && navigator.connection.saveData) ||
            window.matchMedia('(prefers-reduced-data: reduce)').matches ||
            window.matchMedia('(update: slow)').matches) return;
      } catch (e) { /* browser lama: lanjut seperti biasa */ }

      const canvas=document.createElement('canvas');canvas.id='bg3d';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);
      const ctx = canvas.getContext('2d', { alpha: false });
      const isLight=()=>document.documentElement.dataset.theme==='light';
      const ink=a=>isLight()?`rgba(82,66,50,${Math.min(1,a*1.35).toFixed(3)})`:`rgba(255,255,255,${a})`;

      // Core defaults: punchy aggressive sides + serene calm center + rich dot bounce light
      const DEFAULTS = {
        sideAggression: 1.55,
        centerCalm: 0.55,
        dotReflection: 1.25,
        rotSpeed: 0.35
      };

      const state = {
        sideAggression: DEFAULTS.sideAggression,
        centerCalm: DEFAULTS.centerCalm,
        dotReflection: DEFAULTS.dotReflection,
        rotSpeed: DEFAULTS.rotSpeed,
        paused: false,
        time: 0,
        rotY: 0,
        rotX: 0.06,
        velY: 0, // rad/sec, applied only after release (inertia)
        velX: 0,
        dragging: false,
        ringAngleCW: 0,
        ringAngleCCW: 0,
        targetParallaxX: 0,
        targetParallaxY: 0,
        parallaxX: 0,
        parallaxY: 0,
        lastPointerTime: performance.now(),
        // Asymmetric attack/decay burst envelopes for Left & Right sides
        leftEnv: 0.25,
        rightEnv: 0.25,
        leftBurstTimer: 0.12,
        rightBurstTimer: 0.28,
        leftNeedleBias: 0.5,
        rightNeedleBias: 0.5
      };

      let width = window.innerWidth;
      let height = window.innerHeight;
      const maxDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      let dpr = Math.min(maxDpr, window.innerWidth < 640 ? 1.25 : 1.5);
      let quality = 0; // 0 full, 1 no halos, 2 also sparser back dots
      let frameEma = 16, frameCount = 0;

      function updateCanvasSize(forceDpr) {
        const w = window.innerWidth, h = window.innerHeight;
        const d = forceDpr || Math.min(maxDpr, w < 640 ? 1.25 : 1.5);
        // Guard: ResizeObserver(documentElement) fires when page height
        // changes (e.g. FAQ opens). Re-setting canvas.width clears it to
        // black (alpha:false) for a frame = the black flash on tap.
        if (w === width && h === height && d === dpr && canvas.width) return;
        width = w; height = h; dpr = d;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Paint theme background immediately so a real resize never
        // shows a black frame before the next animation tick.
        ctx.fillStyle = isLight() ? '#faf5ec' : '#070708';
        ctx.fillRect(0, 0, width, height);
      }

      // No ResizeObserver on documentElement: it fires on every content
      // height change (FAQ open, chat message, caption, icebreaker) on
      // every screen, and resetting the canvas flashed black. Viewport
      // resizes (rotate, URL bar, keyboard) come through window resize.
      window.addEventListener('resize', () => updateCanvasSize());
      window.addEventListener('orientationchange', () => updateCanvasSize());
      updateCanvasSize();

      // Physical half-pixel snap helper for DPR-crisp hairline strokes
      function snap(v) {
        return (Math.round(v * dpr) + 0.5) / dpr;
      }

      function clamp(v, min, max) {
        return v < min ? min : (v > max ? max : v);
      }

      // Pre-rendered subtle monochrome film grain tile (2.5% alpha tactile obsidian surface)
      function createFilmGrainPattern() {
        const size = 128;
        const gCanvas = document.createElement('canvas');
        gCanvas.width = size;
        gCanvas.height = size;
        const gCtx = gCanvas.getContext('2d');
        const img = gCtx.createImageData(size, size);
        const data = img.data;
        for (let i = 0; i < data.length; i += 4) {
          const val = Math.floor(Math.random() * 255);
          data[i] = val;
          data[i + 1] = val;
          data[i + 2] = val;
          data[i + 3] = Math.floor(4 + Math.random() * 5); // ~2-3.5% subtle grain
        }
        gCtx.putImageData(img, 0, 0);
        return ctx.createPattern(gCanvas, 'repeat');
      }
      const grainPattern = createFilmGrainPattern();

      // Tiny crisp radial glint sprites used STRICTLY on strongly lit sphere dots
      // (NEVER applied to spectrum bars, wave ribbons, or radial corona ticks!)
      function createDotGlintSprite(r, g, b) {
        const s = document.createElement('canvas');
        s.width = 32;
        s.height = 32;
        const sCtx = s.getContext('2d');
        const grad = sCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, 0.92)`);
        grad.addColorStop(0.32, `rgba(${r}, ${g}, ${b}, 0.36)`);
        grad.addColorStop(0.68, `rgba(${r}, ${g}, ${b}, 0.07)`);
        grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0)`);
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, 32, 32);
        return s;
      }
      const orangeGlintSprite = createDotGlintSprite(255, 180, 0);
      const ivoryGlintSprite = createDotGlintSprite(238, 244, 255);

      // Deterministic hash for stable per-tick identity
      function hash(n) {
        const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
        return s - Math.floor(s);
      }

      // Live sinusoidal latitude curves (shared between crisp ribbons and dot bounce lighting)
      function latOrangeWave(lon, t, calm) {
        // Serene, slow, hypnotic equatorial sine wave with graceful low-amplitude undulation
        return (
          (0.072 * Math.sin(lon * 2.0 + t * 1.15) +
           0.022 * Math.cos(lon * 3.0 - t * 0.78)) * calm
        );
      }

      function latTopWhiteWave(lon, t, calm) {
        // Poised sleek curve around +36° (+0.628 rad)
        return 0.628 + (
          0.075 * Math.sin(lon * 2.0 + t * 0.95) +
          0.024 * Math.cos(lon * 4.0 - t * 1.35)
        ) * (0.65 + 0.35 * calm);
      }

      function latBottomWhiteWave(lon, t, calm) {
        // Matching poised curve around -36° (-0.628 rad)
        return -0.628 + (
          -0.075 * Math.sin(lon * 2.0 - t * 0.92 + 0.9) +
          0.024 * Math.sin(lon * 4.0 + t * 1.3)
        ) * (0.65 + 0.35 * calm);
      }

      // High-density 3D microscopic dot matrix (~44 latitude rings, cosine-tapered ~96 equator points)
      const LAT_RINGS = 44;
      const BASE_LON = 96;
      const sphereDots = [];

      for (let i = 0; i < LAT_RINGS; i++) {
        const lat = -1.45 + (2.9 * i) / (LAT_RINGS - 1);
        const cosLat = Math.cos(lat);
        const sinLat = Math.sin(lat);
        const lonCount = Math.max(10, Math.round(BASE_LON * cosLat));
        const poleFade = Math.min(1, cosLat / 0.22);

        for (let j = 0; j < lonCount; j++) {
          const lon = (j / lonCount) * Math.PI * 2;
          sphereDots.push({
            x: cosLat * Math.cos(lon),
            y: sinLat,
            z: cosLat * Math.sin(lon),
            lat,
            lon,
            poleFade
          });
        }
      }

      function projectPoint(x, y, z, R, cx, cy, cosY, sinY, cosX, sinX, cameraZ) {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const scale = cameraZ / (cameraZ - z2 * R);
        return {
          sx: cx + x1 * R * scale,
          sy: cy - y2 * R * scale,
          nx: x1,
          ny: y2,
          nz: z2,
          scale
        };
      }

      // Draw matte architectural obsidian background + subtle film grain tile
      let bgCache = null, bgCacheKey = '';
      function drawBackground(cx, cy, R) {
        const key = width + 'x' + height + '@' + dpr + (isLight() ? 'L' : 'D');
        if (key !== bgCacheKey) {
          bgCacheKey = key;
          bgCache = document.createElement('canvas');
          bgCache.width = Math.floor(width * dpr);
          bgCache.height = Math.floor(height * dpr);
          const b = bgCache.getContext('2d');
          b.setTransform(dpr, 0, 0, dpr, 0, 0);
          const vig = b.createRadialGradient(cx, cy, R * 0.2, cx, cy, Math.max(width, height) * 0.78);
          if(isLight()){vig.addColorStop(0.0,'#fffdf8');vig.addColorStop(0.55,'#faf5ec');vig.addColorStop(1.0,'#f1e9db');}
          else{vig.addColorStop(0.0, '#0b0b0d');vig.addColorStop(0.55, '#070708');vig.addColorStop(1.0, '#040405');}
          b.fillStyle = vig;
          b.fillRect(0, 0, width, height);
          if (grainPattern) { b.fillStyle = grainPattern; b.fillRect(0, 0, width, height); }
        }
        ctx.drawImage(bgCache, 0, 0, width, height);
      }

      function drawCrosshair(x, y, arm, color, lw) {
        const sx = snap(x);
        const sy = snap(y);
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(sx - arm, sy);
        ctx.lineTo(sx + arm, sy);
        ctx.moveTo(sx, sy - arm);
        ctx.lineTo(sx, sy + arm);
        ctx.stroke();
      }

      // DPR-Snapped Architectural Blueprint Grid & Concentric Dashed Telemetry Rings
      function drawHUDGrid(cx, cy, R) {
        const hairline = Math.max(0.75, 1 / dpr);
        const innerRingR = R * 1.27;
        const outerRingR = R * 1.54;

        const left = snap(cx - outerRingR);
        const right = snap(cx + outerRingR);
        const top = snap(cy - outerRingR);
        const bottom = snap(cy + outerRingR);
        const cxSnap = snap(cx);
        const cySnap = snap(cy);

        ctx.save();
        ctx.lineWidth = hairline;
        ctx.setLineDash([]);

        // Full-bleed central axes
        ctx.strokeStyle = ink(0.068);
        ctx.beginPath();
        ctx.moveTo(0, cySnap);
        ctx.lineTo(width, cySnap);
        ctx.moveTo(cxSnap, 0);
        ctx.lineTo(cxSnap, height);
        ctx.stroke();

        // Outer square margin box extending to viewport edges
        ctx.strokeStyle = ink(0.09);
        ctx.beginPath();
        ctx.moveTo(left, 0);
        ctx.lineTo(left, height);
        ctx.moveTo(right, 0);
        ctx.lineTo(right, height);
        ctx.moveTo(0, top);
        ctx.lineTo(width, top);
        ctx.moveTo(0, bottom);
        ctx.lineTo(width, bottom);
        ctx.stroke();

        // Smaller grid cells: intermediate lines between frame and center
        ctx.strokeStyle = ink(0.05);
        ctx.beginPath();
        [cx-outerRingR/2, cx+outerRingR/2].forEach(x=>{ctx.moveTo(snap(x),0);ctx.lineTo(snap(x),height);});
        [cy-outerRingR/2, cy+outerRingR/2, cy-outerRingR*1.5, cy+outerRingR*1.5].forEach(y=>{ctx.moveTo(0,snap(y));ctx.lineTo(width,snap(y));});
        ctx.stroke();
        // Machined '+' registration crosshairs at the 4 frame intersections
        const crossCol = ink(0.28);
        drawCrosshair(left, top, 7, crossCol, hairline);
        drawCrosshair(right, top, 7, crossCol, hairline);
        drawCrosshair(left, bottom, 7, crossCol, hairline);
        drawCrosshair(right, bottom, 7, crossCol, hairline);

        // Mid-edge calibration ticks
        ctx.strokeStyle = ink(0.22);
        ctx.beginPath();
        ctx.moveTo(left - 5, cySnap);
        ctx.lineTo(left + 5, cySnap);
        ctx.moveTo(right - 5, cySnap);
        ctx.lineTo(right + 5, cySnap);
        ctx.moveTo(cxSnap, top - 5);
        ctx.lineTo(cxSnap, top + 5);
        ctx.moveTo(cxSnap, bottom - 5);
        ctx.lineTo(cxSnap, bottom + 5);
        ctx.stroke();

        // Concentric Dashed Ring 1 (Inner ~1.27R, slow clockwise drift)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(state.ringAngleCW);
        ctx.beginPath();
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = hairline;
        ctx.strokeStyle = ink(0.14);
        ctx.arc(0, 0, innerRingR, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle horological cardinal notch markers (0°, 90°, 180°, 270°) on inner ring
        ctx.setLineDash([]);
        ctx.strokeStyle = ink(0.34);
        for (let k = 0; k < 4; k++) {
          const ang = (k * Math.PI) / 2;
          const x1 = Math.cos(ang) * (innerRingR - 3);
          const y1 = Math.sin(ang) * (innerRingR - 3);
          const x2 = Math.cos(ang) * (innerRingR + 3);
          const y2 = Math.sin(ang) * (innerRingR + 3);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();

        // Concentric Dashed Ring 2 (Outer ~1.54R, ultra-slow counter-clockwise drift)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(state.ringAngleCCW);
        ctx.beginPath();
        ctx.setLineDash([5, 9]);
        ctx.lineWidth = hairline;
        ctx.strokeStyle = ink(0.09);
        ctx.arc(0, 0, outerRingR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.restore();
      }

      // Solid matte obsidian anodized core occlusion disk
      function drawOcclusionCore(cx, cy, R) {
        const coreR = R * 0.988;
        const grad = ctx.createRadialGradient(
          cx - coreR * 0.32, cy - coreR * 0.36, coreR * 0.08,
          cx, cy, coreR
        );
        if(isLight()){grad.addColorStop(0.0,'#fffefb');grad.addColorStop(0.55,'#fbf6ee');grad.addColorStop(1.0,'#f3eadc');}
        else{grad.addColorStop(0.0, '#0f0f12');grad.addColorStop(0.55, '#070708');grad.addColorStop(1.0, '#040405');}

        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.strokeStyle = ink(0.045);
        ctx.lineWidth = Math.max(0.75, 1 / dpr);
        ctx.stroke();
      }

      // Build wave ribbon bars: calm serene middle, heightened energy at edges
      function collectWaveBars(R, cx, cy, cosY, sinY, cosX, sinX, cameraZ, t) {
        const bars = [];
        const calm = state.centerCalm;
        const agg = state.sideAggression;

        function pushRibbon(count, latFn, isOrange, phaseSeed) {
          for (let i = 0; i < count; i++) {
            const lon = (i / count) * Math.PI * 2;
            const lat = latFn(lon, t, calm);
            const cosLon = Math.cos(lon);
            const sinLon = Math.sin(lon);

            // Project center anchor first to evaluate screen-space edge distance |x|/R
            const anchor = projectPoint(
              Math.cos(lat) * cosLon,
              Math.sin(lat),
              Math.cos(lat) * sinLon,
              R, cx, cy, cosY, sinY, cosX, sinX, cameraZ
            );

            const xNorm = anchor.nx; // -1 (left) to +1 (right)
            const edgeWeight = Math.pow(clamp(Math.abs(xNorm), 0, 1), 2.4);
            const sideEnv = xNorm < 0 ? state.leftEnv : state.rightEnv;

            // Calm, graceful central breathing; punchier rhythmic energy toward flanks
            const slowBreath = 0.5 + 0.5 * Math.sin(t * 1.45 + lon * 1.5 + phaseSeed);
            const fastTransient = Math.max(0, Math.sin(t * 12.5 + i * 1.7 + phaseSeed)) * 0.65 +
                                  Math.max(0, Math.cos(t * 17.8 - i * 2.3)) * 0.35;

            const baseHeight = isOrange ? 0.036 : 0.028;
            const calmMod = (0.012 * slowBreath) * calm;
            const edgeMod = edgeWeight * (0.036 * fastTransient + 0.028 * sideEnv) * agg;
            const dLat = baseHeight + calmMod + edgeMod;

            const rBase = 1.006;
            const rTip = isOrange
              ? 1.016 + edgeWeight * 0.022 * sideEnv * agg
              : 1.014 + edgeWeight * 0.012 * sideEnv * agg;

            const p1 = projectPoint(
              rBase * Math.cos(lat - dLat) * cosLon,
              rBase * Math.sin(lat - dLat),
              rBase * Math.cos(lat - dLat) * sinLon,
              R, cx, cy, cosY, sinY, cosX, sinX, cameraZ
            );
            const p2 = projectPoint(
              rTip * Math.cos(lat + dLat) * cosLon,
              rTip * Math.sin(lat + dLat),
              rTip * Math.cos(lat + dLat) * sinLon,
              R, cx, cy, cosY, sinY, cosX, sinX, cameraZ
            );

            bars.push({
              isOrange,
              nz: anchor.nz,
              x1: p1.sx,
              y1: p1.sy,
              x2: p2.sx,
              y2: p2.sy,
              scale: anchor.scale,
              edgeWeight
            });
          }
        }

        // Dense equatorial vermilion-orange ribbon (~184 total, ~92 front-facing)
        pushRibbon(184, latOrangeWave, true, 0.0);
        // Upper & lower ivory-white ribbons (~104 total each)
        pushRibbon(104, latTopWhiteWave, false, 1.9);
        pushRibbon(104, latBottomWhiteWave, false, 3.7);

        return bars;
      }

      // Render wave bars STRICTLY as razor-sharp flat-solid geometric strokes (ZERO glow/blur!)
      function drawSolidWaveBars(bars, isFront) {
        ctx.save();
        ctx.lineCap = 'butt';
        for (let i = 0; i < bars.length; i++) {
          const b = bars[i];
          if (isFront ? b.nz < 0 : b.nz >= 0) continue;

          if (b.isOrange) {
            if (isFront) {
              // Subtle 3D depth shading only (#E23E14 -> #FF5A24)
              const depth = clamp(b.nz, 0, 1);
              const r = Math.round(242 + (255 - 242) * (depth * 0.6 + b.edgeWeight * 0.4));
              const g = Math.round(120 + (196 - 120) * (depth * 0.6 + b.edgeWeight * 0.4));
              const bl = Math.round(0 + (20 - 0) * depth);
              const alpha = 0.58 + depth * 0.42;
              ctx.strokeStyle = `rgba(${r}, ${g}, ${bl}, ${alpha.toFixed(3)})`;
              ctx.lineWidth = Math.max(1.15, (1.45 + 0.55 * depth) * Math.min(1.08, b.scale));
            } else {
              ctx.strokeStyle = isLight()?'rgba(196,112,10,0.30)':'rgba(242, 140, 0, 0.14)';
              ctx.lineWidth = 0.9;
            }
          } else {
            if (isFront) {
              const depth = clamp(b.nz, 0, 1);
              const alpha = 0.52 + depth * 0.48;
              ctx.strokeStyle = depth > 0.65
                ? ink(alpha)
                : ink(alpha*0.92);
              ctx.lineWidth = Math.max(1.05, (1.25 + 0.4 * depth) * Math.min(1.06, b.scale));
            } else {
              ctx.strokeStyle = ink(0.10);
              ctx.lineWidth = 0.85;
            }
          }

          ctx.beginPath();
          ctx.moveTo(b.x1, b.y1);
          ctx.lineTo(b.x2, b.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Dual-Segment 360° Watch-Grade Radial Corona + Aggressive Left/Right Side Flares (ZERO glow/blur!)
      function drawRadialCorona(cx, cy, R, t) {
        const TICK_COUNT = 140;
        const startR = R * 1.032;
        const agg = state.sideAggression;

        ctx.save();
        ctx.lineCap = 'butt';

        for (let i = 0; i < TICK_COUNT; i++) {
          const angle = (i / TICK_COUNT) * Math.PI * 2;
          const deg = ((angle * 180) / Math.PI) % 360;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);

          // Left (180°) and Right (0°) equatorial flare zones (±28°)
          const distRight = Math.min(deg, 360 - deg);
          const distLeft = Math.abs(deg - 180);
          const isRightSide = distRight < distLeft;
          const eqDist = isRightSide ? distRight : distLeft;
          const eqFactor = Math.max(0, 1 - eqDist / 28);

          const env = isRightSide ? state.rightEnv : state.leftEnv;
          const seed = hash(i * 19.3 + 5.7);

          // Calm subtle ripple at top/bottom arcs
          const calmRipple = 0.5 + 0.5 * Math.sin(t * 2.1 + i * 0.45);
          const stemEndR = R * (1.072 + 0.012 * calmRipple);
          let capEndR = stemEndR + R * (0.022 + 0.014 * calmRipple);

          // Dual-segment machined watch-bezel finish (slim muted stem + crisp brighter cap)
          if (eqFactor > 0.04) {
            // Punchy aggressive multi-harmonic burst + outlier needle spikes
            const h1 = Math.abs(Math.sin(t * (11.5 + seed * 6.0) + i * 1.9 + (isRightSide ? 0 : 2.3)));
            const h2 = Math.abs(Math.cos(t * (16.8 + seed * 4.0) - i * 2.7));
            const spike = Math.pow(h1 * 0.6 + h2 * 0.4, 1.35);

            // Occasional crisp long outlier needle spikes (1.12R to 1.28R)
            const isNeedle = (i % 5 === 0) || (seed > 0.78);
            const needleBoost = isNeedle ? (0.06 + 0.11 * env) : 0;

            const flareLen = (Math.pow(eqFactor, 1.15) * (0.045 + 0.095 * spike + 0.075 * env) + needleBoost * eqFactor) * agg;
            capEndR = R * Math.min(1.29, 1.07 + flareLen);

            // Vermilion stem + brighter signal vermilion outer cap
            ctx.strokeStyle = isLight()?'rgba(217,119,6,0.34)':'rgba(226, 62, 20, 0.46)';
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.moveTo(cx + cosA * startR, cy + sinA * startR);
            ctx.lineTo(cx + cosA * stemEndR, cy + sinA * stemEndR);
            ctx.stroke();

            ctx.strokeStyle = isLight()?(eqFactor > 0.5 ? 'rgba(217,119,6,0.62)' : 'rgba(180,83,9,0.52)'):(eqFactor > 0.5 ? '#FF5A24' : '#E23E14');
            ctx.lineWidth = isNeedle ? 1.55 : 1.25;
            ctx.beginPath();
            ctx.moveTo(cx + cosA * stemEndR, cy + sinA * stemEndR);
            ctx.lineTo(cx + cosA * capEndR, cy + sinA * capEndR);
            ctx.stroke();
          } else {
            // Razor-sharp white oscilloscope transients on lower-left and upper/lower-right flanks
            const isWhiteTransient =
              ((deg > 198 && deg < 216) || (deg > 28 && deg < 44) || (deg > 318 && deg < 334)) &&
              (i % 4 === 0);

            if (isWhiteTransient) {
              const burst = Math.pow(0.5 + 0.5 * Math.sin(t * 9.8 + i * 1.4), 2.0) * env;
              capEndR = R * (1.11 + (0.045 + 0.06 * burst) * agg);

              ctx.strokeStyle = ink(0.34);
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(cx + cosA * startR, cy + sinA * startR);
              ctx.lineTo(cx + cosA * stemEndR, cy + sinA * stemEndR);
              ctx.stroke();

              ctx.strokeStyle = ink(0.92);
              ctx.lineWidth = 1.35;
              ctx.beginPath();
              ctx.moveTo(cx + cosA * stemEndR, cy + sinA * stemEndR);
              ctx.lineTo(cx + cosA * capEndR, cy + sinA * capEndR);
              ctx.stroke();
            } else {
              // Calm dual-segment luxury bezel tick
              ctx.strokeStyle = ink(0.28);
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(cx + cosA * startR, cy + sinA * startR);
              ctx.lineTo(cx + cosA * stemEndR, cy + sinA * stemEndR);
              ctx.stroke();

              ctx.strokeStyle = ink(0.72);
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(cx + cosA * stemEndR, cy + sinA * stemEndR);
              ctx.lineTo(cx + cosA * capEndR, cy + sinA * capEndR);
              ctx.stroke();
            }
          }
        }

        ctx.restore();
      }

      // Main animation loop
      let lastTime = performance.now();

      // prefers-reduced-motion dibaca hidup, bukan sekali saat muat:
      // pengguna yang menyalakannya di OS selagi halaman terbuka harus
      // langsung berhenti dapat animasi, tanpa reload. Parallax pointer
      // + sway idle di bawah juga gerak non-esensial, jadi ikut mati
      // saat paused (drag yang disengaja pengguna tetap jalan).
      const motionMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
      const applyMotionPref = () => { state.paused = !!(motionMq && motionMq.matches); };
      applyMotionPref();
      if (motionMq) {
        if (motionMq.addEventListener) motionMq.addEventListener('change', applyMotionPref);
        else if (motionMq.addListener) motionMq.addListener(applyMotionPref);
      }
      // Satu antrean rAF saja: jalur tab-latar di bawah menjadwalkan
      // bangun lewat setTimeout, yang diperlambat browser (bisa
      // semenit) — balik ke tab, globe membeku sampai timer itu jalan.
      // Listener visibilitychange mengantre frame seketika saat tab
      // terlihat lagi; penjaga loopQueued membuat timer lama yang
      // akhirnya jalan tidak menggandakan loop animasi.
      let loopQueued = false;
      function queueAnimate() {
        if (loopQueued) return;
        loopQueued = true;
        requestAnimationFrame((now) => { loopQueued = false; animate(now); });
      }
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) { lastTime = performance.now(); queueAnimate(); }
      });
      function animate(now) {
        // Don't burn battery rendering a background nobody can see.
        if (document.hidden) { lastTime = now; setTimeout(queueAnimate, 500); return; }
        const frameMs = now - lastTime;
        const dt = Math.min(frameMs / 1000, 0.05);
        lastTime = now;
        // Adaptive quality: if frames run long (weak phone GPU), shed
        // halos/back dots and resolution before the drag feels laggy.
        if (frameMs > 0 && frameMs < 200) {
          frameEma += (frameMs - frameEma) * 0.05;
          if (++frameCount >= 45) {
            frameCount = 0;
            if (frameEma > 27 && quality < 2) quality++;
            else if (frameEma > 27 && dpr > 1) updateCanvasSize(Math.max(1, dpr - 0.25));
            else if (frameEma < 13 && quality > 0) quality--;
          }
        }

        if (!state.paused) {
          state.time += dt;
          // Idle spin pauses while the finger is down so the globe
          // stays glued to the drag instead of fighting it.
          if (!state.dragging) state.rotY += dt * state.rotSpeed * 0.28;
          // Inertia: velocity is rad/sec and integrated with dt, so the
          // glide is identical at 60Hz and 120Hz. It is NOT applied
          // while dragging (the drag itself moves the globe), which
          // previously double-applied every move and felt rough.
          if (!state.dragging && (state.velY || state.velX)) {
            state.rotY += state.velY * dt;
            state.rotX = Math.max(-1.1, Math.min(1.1, state.rotX + state.velX * dt));
            const decay = Math.exp(-dt * 2.4);
            state.velY *= decay;
            state.velX *= decay;
            if (Math.abs(state.velY) < 0.005) state.velY = 0;
            if (Math.abs(state.velX) < 0.005) state.velX = 0;
          }
          state.ringAngleCW += dt * 0.025;
          state.ringAngleCCW -= dt * 0.014;

          // Asymmetric Left & Right burst envelopes (fast percussion attack + smooth exponential decay)
          state.leftBurstTimer -= dt;
          if (state.leftBurstTimer <= 0) {
            state.leftEnv = Math.min(1.0, state.leftEnv + 0.55 + Math.random() * 0.45);
            state.leftBurstTimer = 0.14 + Math.random() * 0.36;
          }
          state.leftEnv *= Math.exp(-dt * 4.8);

          state.rightBurstTimer -= dt;
          if (state.rightBurstTimer <= 0) {
            state.rightEnv = Math.min(1.0, state.rightEnv + 0.5 + Math.random() * 0.5);
            state.rightBurstTimer = 0.16 + Math.random() * 0.42;
          }
          state.rightEnv *= Math.exp(-dt * 4.4);
        }

        // Gentle idle breathing sway when pointer is idle
        const idleSec = (now - state.lastPointerTime) / 1000;
        let goalX = state.paused ? 0 : state.targetParallaxX;
        let goalY = state.paused ? 0 : state.targetParallaxY;
        if (!state.paused && idleSec > 2.2) {
          goalX += Math.sin(state.time * 0.45) * 0.035;
          goalY += Math.cos(state.time * 0.38) * 0.028;
        }
        if (state.paused) {
          // Berhenti seketika, bukan meluncur pelan ke nol: luncuran itu
          // sendiri gerak yang baru saja diminta pengguna untuk dihentikan.
          state.parallaxX = 0;
          state.parallaxY = 0;
        } else if (!state.dragging) {
          // Frame-rate independent smoothing (was a fixed 0.06/frame,
          // twice as fast on 120Hz screens).
          const ease = 1 - Math.exp(-dt * 5);
          state.parallaxX += (goalX - state.parallaxX) * ease;
          state.parallaxY += (goalY - state.parallaxY) * ease;
        }

        const cx = width * 0.5;
        const cy = height * 0.30;
        const R = Math.min(width, height) * 0.33;
        const t = state.time;

        const totalRotY = state.rotY + state.parallaxX;
        const totalRotX = state.rotX + state.parallaxY;
        const cosY = Math.cos(totalRotY);
        const sinY = Math.sin(totalRotY);
        const cosX = Math.cos(totalRotX);
        const sinX = Math.sin(totalRotX);
        const cameraZ = R * 4.3;

        const backDots = [];
        const frontDots = [];
        const rScale = R / 215;
        const refl = state.dotReflection;

        for (let i = 0; i < sphereDots.length; i++) {
          const d = sphereDots[i];
          const p = projectPoint(d.x, d.y, d.z, R, cx, cy, cosY, sinY, cosX, sinX, cameraZ);
          if (p.nz < 0) {
            backDots.push({ sx: p.sx, sy: p.sy, nz: p.nz, poleFade: d.poleFade });
          } else {
            frontDots.push({
              sx: p.sx,
              sy: p.sy,
              nx: p.nx,
              ny: p.ny,
              nz: p.nz,
              lat: d.lat,
              lon: d.lon,
              poleFade: d.poleFade
            });
          }
        }

        const waveBars = collectWaveBars(R, cx, cy, cosY, sinY, cosX, sinX, cameraZ, t);

        // --- LAYERED RENDER PASSES ---

        // 1. Matte Obsidian Surface + Film Grain
        drawBackground(cx, cy, R);

        // 2. DPR-Snapped Architectural Blueprint Grid & Dashed Rings
        drawHUDGrid(cx, cy, R);

        // 3. Faint Back-Hemisphere Dots & Rear Wave Ribbon Pass
        ctx.save();
        for (let i = 0; i < backDots.length; i += (quality >= 2 ? 2 : 1)) {
          const bd = backDots[i];
          const alpha = (0.04 + (1 + bd.nz) * 0.065) * bd.poleFade;
          ctx.fillStyle = isLight()?`rgba(110,92,72,${(alpha*1.5).toFixed(3)})`:`rgba(115, 115, 124, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(bd.sx, bd.sy, Math.max(0.45, 0.58 * rScale), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        drawSolidWaveBars(waveBars, false);

        // 4. Anodized Dark Core Occlusion Disk
        drawOcclusionCore(cx, cy, R);

        // 5. Front-Hemisphere Microscopic Dots WITH Real-Time Reflected Bounce Light
        const calm = state.centerCalm;
        ctx.save();
        for (let i = 0; i < frontDots.length; i++) {
          const pt = frontDots[i];

          const distOrange = Math.abs(pt.lat - latOrangeWave(pt.lon, t, calm));
          const distTop = Math.abs(pt.lat - latTopWhiteWave(pt.lon, t, calm));
          const distBottom = Math.abs(pt.lat - latBottomWhiteWave(pt.lon, t, calm));

          // Orange bounce from calm central vermilion ribbon
          const centralOrangeBounce = Math.exp(-(distOrange * distOrange) / 0.024);

          // Aggressive dynamic bounce from Left/Right side burst envelopes
          const isRight = pt.nx >= 0;
          const sideEnv = isRight ? state.rightEnv : state.leftEnv;
          const eqProx = Math.exp(-(pt.ny * pt.ny) / 0.09);
          const edgeProx = Math.pow(clamp((Math.abs(pt.nx) - 0.55) / 0.45, 0, 1), 1.6);
          const sideOrangeBounce = eqProx * edgeProx * (0.45 + 0.95 * sideEnv) * state.sideAggression;

          const orangeBounce = Math.min(1, (centralOrangeBounce * 1.05 + sideOrangeBounce * 0.92) * refl);

          // Cool pearl-ivory bounce from upper & lower white ribbons
          const ivoryRibbonBounce = Math.max(
            Math.exp(-(distTop * distTop) / 0.022),
            Math.exp(-(distBottom * distBottom) / 0.022)
          ) * 0.92 * refl;

          // Studio Fresnel rim + restrained top-left directional sheen
          const fresnel = Math.pow(Math.max(0, 1 - pt.nz), 2.4) * 0.68 * refl;
          const specDot = Math.max(0, -0.34 * pt.nx + 0.52 * pt.ny + 0.78 * pt.nz);
          const keyLight = Math.pow(specDot, 4.5) * 0.38 * refl;

          const totalIvory = Math.min(1, ivoryRibbonBounce + fresnel + keyLight);

          // Base shadowed valley dot color: cool muted slate
          let r,g,b;
          if(isLight()){r=168+(92-168)*totalIvory;g=150+(74-150)*totalIvory;b=128+(54-128)*totalIvory;}
          else{r=88+(242-88)*totalIvory;g=88+(244-88)*totalIvory;b=96+(255-96)*totalIvory;}

          // Blend warm amber-vermilion -> peach-highlight bounce light onto lit dots
          if (orangeBounce > 0.02) {
            const targetR = 255;
            const targetG = orangeBounce > 0.78 ? 212 : 160;
            const targetB = orangeBounce > 0.78 ? 60 : 10;
            r = r + (targetR - r) * orangeBounce;
            g = g + (targetG - g) * orangeBounce;
            b = b + (targetB - b) * orangeBounce;
          }

          const bounce = Math.min(1, Math.max(orangeBounce, totalIvory));
          const alpha = Math.min(1, ((isLight()?0.30:0.24) + bounce * 0.76) * pt.poleFade);
          const radius = Math.max(0.55, (0.65 + pt.nz * 0.42 + bounce * 0.38) * rScale);

          // Tight crisp micro-halo strictly on brightest lit dots (2.4x dot radius)
          if (bounce > 0.35 && refl > 0.05 && quality === 0 && !state.dragging) {
            const haloR = radius * 2.45;
            ctx.globalAlpha = Math.min(0.75, (bounce - 0.32) * 0.85 * refl * pt.poleFade);
            const sprite = orangeBounce >= totalIvory * 0.7 ? orangeGlintSprite : ivoryGlintSprite;
            ctx.drawImage(sprite, pt.sx - haloR, pt.sy - haloR, haloR * 2, haloR * 2);
            ctx.globalAlpha = 1;
          }

          ctx.fillStyle = `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 6. Front-Hemisphere Razor-Sharp Flat-Solid Wave Ribbons (ZERO glow/blur!)
        drawSolidWaveBars(waveBars, true);

        // 7. Dual-Segment 360° Precision Radial Corona + Aggressive Side Flares (ZERO glow/blur!)
        drawRadialCorona(cx, cy, R, t);

        queueAnimate();
      }

      // Pointer & Touch Parallax
      // Sign convention (projectPoint): increasing rotY moves the
      // front face LEFT, increasing rotX moves it DOWN. So to make the
      // globe follow the finger/cursor, horizontal input SUBTRACTS
      // from rotY and vertical input ADDS to rotX. (Previously both
      // added, so dragging right spun the globe left.)
      function updatePointer(clientX, clientY) {
        const nx = (clientX / width) * 2 - 1;
        const ny = (clientY / height) * 2 - 1;
        state.targetParallaxX = -nx * 0.14;
        state.targetParallaxY = ny * 0.10;
        state.lastPointerTime = performance.now();
      }

      window.addEventListener('mouseleave', () => {
        state.targetParallaxX = 0;
        state.targetParallaxY = 0;
      });

      // Drag to spin the sphere (play when bored). One pointermove
      // handler drives both parallax and drag — previously mousemove
      // and pointermove set conflicting parallax targets (opposite
      // vertical signs), which made the motion jitter.
      let drag = null;
      window.addEventListener('pointerdown', (e) => {
        if (drag) return;
        if (e.target.closest && e.target.closest('button,input,select,textarea,a,.modal,.modal-backdrop,details,summary')) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
        state.dragging = true;
        state.velY = 0;
        state.velX = 0;
        state.lastPointerTime = performance.now();
      });
      window.addEventListener('pointermove', (e) => {
        state.lastPointerTime = performance.now();
        if (!drag) { updatePointer(e.clientX, e.clientY); return; }
        if (e.pointerId !== drag.id) return;
        // Apply every coalesced sample so fast swipes track the
        // finger exactly instead of stepping at event rate.
        const samples = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        const R = Math.max(Math.min(width, height) * 0.33, 1);
        for (const s of (samples.length ? samples : [e])) {
          const now = performance.now();
          const dtMs = Math.max(now - drag.t, 1);
          // Near 1:1 grab with a touch more gain so it feels alive.
          const gain = 1.18 / R;
          const dRotY = -(s.clientX - drag.x) * gain;
          const dRotX = (s.clientY - drag.y) * gain;
          state.rotY += dRotY;
          state.rotX = Math.max(-1.1, Math.min(1.1, state.rotX + dRotX));
          const blend = 0.35;
          state.velY += ((dRotY / dtMs) * 1000 - state.velY) * blend;
          state.velX += ((dRotX / dtMs) * 1000 - state.velX) * blend;
          drag = { id: e.pointerId, x: s.clientX, y: s.clientY, t: now };
        }
      }, { passive: true });
      ['pointerup', 'pointercancel'].forEach((ev) => window.addEventListener(ev, (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        // Held still before letting go: no fling.
        if (performance.now() - drag.t > 90) { state.velY = 0; state.velX = 0; }
        const cap = 6; // rad/sec, avoids a wild spin on a fast flick
        state.velY = Math.max(-cap, Math.min(cap, state.velY));
        state.velX = Math.max(-cap, Math.min(cap, state.velX));
        drag = null;
        state.dragging = false;
        updatePointer(e.clientX, e.clientY);
      }));
      queueAnimate();
    })();
