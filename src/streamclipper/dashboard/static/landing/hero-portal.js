/* hero-portal.js — Kinetic Typography Aperture & Adaptive Navbar Controller
 * Renders a smooth, low-CPU Canvas 2D cobalt-to-violet audio waveform and fluid
 * light field inside the CLIP STUDIO SVG mask element.
 * - Adaptive Floating Pill Navbar: toggles .nav-light via IntersectionObserver (threshold: 0.12)
 * - Automatic GPU Pause: caps DPR at 1.75; pauses rAF when #hero exits view or tab hides
 * - Accessibility: renders a crisp static frame under prefers-reduced-motion: reduce
 * - Strict CSP: no string injection, no inline style attributes, no external requests */
"use strict";

document.addEventListener("DOMContentLoaded", function () {
  var hero = document.getElementById("hero");
  var navPill = document.getElementById("nav-pill");
  var navWrap = document.getElementById("nav-wrap");
  var canvas = document.getElementById("hero-portal-canvas");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var heroVisible = true;
  var rafId = 0;
  var running = false;

  /* ── Layer A: Adaptive Floating Pill Navbar (.nav-light toggle) ──────── */
  function setNavLight(isLight) {
    if (navPill) navPill.classList.toggle("nav-light", isLight);
    if (navWrap) navWrap.classList.toggle("nav-light", isLight);
  }

  /* ── Layer B/C: Masked Canvas 2D Fluid Light Field & Acoustic Waveform ─ */
  var ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
  var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  var logicalW = 1440;
  var logicalH = 470;
  var t = 0;
  var pointerX = 0.5;
  var pointerVel = 0;
  var lastMouseX = -1;

  function sizeCanvas() {
    if (!canvas || !ctx) return;
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function drawFrame(phase) {
    if (!ctx) return;
    var w = logicalW;
    var h = logicalH;
    var drift = Math.sin(phase * 0.22) * 30;

    ctx.clearRect(0, 0, w, h);

    /* Pointer parallax: the whole field slides a few pixels against the pointer
       so the aperture feels attached to the cursor, not painted on the page. */
    ctx.save();
    ctx.translate((pointerX - 0.5) * 36, 0);

    /* 1. Base plasma — cobalt at the left, violet at the right, so the word
       reads as a single light source rather than one flat blue slab. */
    var base = ctx.createLinearGradient(0, 0, w, h * 0.9);
    base.addColorStop(0.0, "#1233E4");
    base.addColorStop(0.30, "#2242F2");
    base.addColorStop(0.60, "#4B33EF");
    base.addColorStop(0.82, "#7C34F6");
    base.addColorStop(1.0, "#9E49FF");
    ctx.fillStyle = base;
    ctx.fillRect(-40, 0, w + 80, h);

    /* 2. Depth ramp — light above, ink below, so glyphs sit in space. */
    var depth = ctx.createLinearGradient(0, 0, 0, h);
    depth.addColorStop(0.0, "rgba(190, 206, 255, 0.16)");
    depth.addColorStop(0.38, "rgba(190, 206, 255, 0.02)");
    depth.addColorStop(0.78, "rgba(18, 10, 52, 0.16)");
    depth.addColorStop(1.0, "rgba(14, 8, 44, 0.30)");
    ctx.fillStyle = depth;
    ctx.fillRect(0, 0, w, h);

    /* 3. Luminous shelves — three elliptical light banks at slightly different
       heights, so the glow is per-letter rather than one flat glare stripe. */
    var shelves = [
      { x: 0.16, y: 0.30, r: 0.32, a: 0.62, sp: 0.55 },
      { x: 0.47, y: 0.33, r: 0.28, a: 0.52, sp: -0.40 },
      { x: 0.78, y: 0.29, r: 0.34, a: 0.64, sp: 0.65 },
    ];
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var si = 0; si < shelves.length; si++) {
      var S = shelves[si];
      var sx = (S.x + Math.sin(phase * S.sp + si * 1.3) * 0.02) * w;
      var sy = (S.y + Math.cos(phase * S.sp * 0.7 + si) * 0.018) * h;
      var sr = S.r * w;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(1, 0.34);
      var shelf = ctx.createRadialGradient(0, 0, 0, 0, 0, sr);
      shelf.addColorStop(0.0, "rgba(240, 244, 255, " + (S.a * 0.9).toFixed(2) + ")");
      shelf.addColorStop(0.42, "rgba(186, 200, 255, " + (S.a * 0.55).toFixed(2) + ")");
      shelf.addColorStop(0.78, "rgba(150, 140, 255, " + (S.a * 0.18).toFixed(2) + ")");
      shelf.addColorStop(1.0, "rgba(120, 120, 255, 0)");
      ctx.fillStyle = shelf;
      ctx.fillRect(-sr, -sr, sr * 2, sr * 2);
      ctx.restore();
    }

    /* Baseline shelf: guarantees every frame reads lit, even between pulses. */
    var floorBand = ctx.createLinearGradient(0, h * 0.10, 0, h * 0.62);
    floorBand.addColorStop(0.0, "rgba(176, 196, 255, 0)");
    floorBand.addColorStop(0.34, "rgba(198, 212, 255, 0.22)");
    floorBand.addColorStop(0.50, "rgba(232, 238, 255, 0.30)");
    floorBand.addColorStop(0.74, "rgba(178, 160, 255, 0.16)");
    floorBand.addColorStop(1.0, "rgba(150, 140, 255, 0)");
    ctx.fillStyle = floorBand;
    ctx.fillRect(0, h * 0.06, w, h * 0.66);
    ctx.restore();

    /* 4. Vertical silk seams — flowing plasma columns through the counters. */
    var columns = 9;
    for (var c = 0; c < columns; c++) {
      var cw = 88 + 40 * Math.sin(c * 2.1 + phase * 0.5);
      var cx =
        (c + 0.5) * (w / columns) +
        Math.sin(phase * 0.6 + c * 1.7) * 58 +
        drift * 0.5 -
        cw / 2;
      var lit = 0.20 + 0.14 * Math.sin(c * 1.3 + phase * 1.1) + 0.10;
      var colGrad = ctx.createLinearGradient(cx, 0, cx + cw, h);
      colGrad.addColorStop(0.0, "rgba(120, 148, 255, 0)");
      colGrad.addColorStop(0.22, "rgba(186, 202, 255, " + (lit * 0.9).toFixed(3) + ")");
      colGrad.addColorStop(0.46, "rgba(216, 210, 255, " + lit.toFixed(3) + ")");
      colGrad.addColorStop(0.72, "rgba(150, 120, 255, " + (lit * 0.7).toFixed(3) + ")");
      colGrad.addColorStop(1.0, "rgba(120, 90, 255, 0)");
      ctx.fillStyle = colGrad;
      ctx.fillRect(cx, 0, cw, h);
    }

    /* 5. Fluid silk banks — the fabric that drifts across the letterforms. */
    var silk = [
      { baseY: h * 0.34, amp: 26, freq: 0.0040, speed: 1.25, alpha: 0.30, col: "#3F63FF" },
      { baseY: h * 0.46, amp: 34, freq: 0.0052, speed: 1.75, alpha: 0.40, col: "#3450FA" },
      { baseY: h * 0.58, amp: 38, freq: 0.0066, speed: -1.35, alpha: 0.44, col: "#2B3AEC" },
      { baseY: h * 0.71, amp: 30, freq: 0.0080, speed: 1.05, alpha: 0.42, col: "#6B3BEE" },
      { baseY: h * 0.84, amp: 22, freq: 0.0100, speed: -0.90, alpha: 0.38, col: "#8B30FF" },
    ];

    for (var li = 0; li < silk.length; li++) {
      var L = silk[li];
      ctx.save();
      ctx.globalAlpha = L.alpha;
      ctx.filter = "blur(10px)";
      ctx.fillStyle = L.col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (var x = 0; x <= w; x += 14) {
        var normX = x / w;
        var ptrLift = Math.max(0, 1 - Math.abs(normX - pointerX) * 3.2) * pointerVel * 22;
        var wave =
          Math.sin((x + drift) * L.freq + phase * L.speed + li * 1.4) * L.amp +
          Math.cos((x - drift) * (L.freq * 1.7) - phase * (L.speed * 0.65)) * (L.amp * 0.5);
        ctx.lineTo(x, L.baseY + wave - ptrLift);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.filter = "none";

    /* 6. Plasma blooms — soft colour swells that give the field volume. */
    var blooms = [
      { x: 0.16, y: 0.40, r: 0.30, col: "rgba(86, 120, 255, 0.50)", sp: 0.5 },
      { x: 0.48, y: 0.62, r: 0.34, col: "rgba(30, 61, 245, 0.44)", sp: -0.4 },
      { x: 0.78, y: 0.36, r: 0.32, col: "rgba(139, 48, 255, 0.52)", sp: 0.7 },
      { x: 0.94, y: 0.80, r: 0.26, col: "rgba(196, 120, 255, 0.38)", sp: -0.6 },
    ];
    for (var bi = 0; bi < blooms.length; bi++) {
      var B = blooms[bi];
      var bx = (B.x + Math.sin(phase * B.sp + bi) * 0.045) * w;
      var by = (B.y + Math.cos(phase * B.sp * 0.8 + bi) * 0.07) * h;
      var br = B.r * w;
      var bloom = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bloom.addColorStop(0, B.col);
      bloom.addColorStop(1, "rgba(10, 12, 60, 0)");
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = bloom;
      ctx.fillRect(bx - br, by - br, br * 2, br * 2);
      ctx.restore();
    }

    /* 7. Acoustic spectrum — spikes above and below the luminous shelf. */
    var axisY = h * 0.32 + Math.sin(phase * 0.5) * 5;
    var step = 3;
    var bars = Math.floor(w / step);
    for (var i = 0; i < bars; i++) {
      var u = i / bars;
      var envelope = 0.30 + 0.70 * Math.pow(Math.sin(u * Math.PI * 0.9 + 0.12), 1.2);
      var n1 = Math.sin(i * 0.31 + phase * 3.1) * 0.5 + 0.5;
      var n2 = hash(i * 0.71 + Math.floor(phase * 0.9) * 0.07);
      var prox = Math.max(0, 1 - Math.abs(u - pointerX) * 4.0);
      var amp = (16 + 132 * n1 * (0.38 + 0.62 * n2)) * envelope + prox * (26 + pointerVel * 40);

      var sr = Math.round(168 + 80 * u);
      var sg = Math.round(184 + 10 * u);
      var sb = 255;
      ctx.fillStyle = "rgba(" + sr + "," + sg + "," + sb + "," + (0.38 + 0.52 * envelope).toFixed(2) + ")";
      ctx.fillRect(i * step, axisY - amp * 0.62, 1.6, amp);
      ctx.fillRect(i * step, axisY + 2, 1.4, amp * 0.42);
    }

    /* 8. Oscilloscope traces with a white core, riding the shelf. */
    var traces = [
      { stroke: "#FBFCFF", amp: 30, freq: 0.013, speed: 2.2, alpha: 0.98, width: 2.2 },
      { stroke: "#CBAEFF", amp: 22, freq: 0.020, speed: -1.9, alpha: 0.90, width: 3.0 },
      { stroke: "#93B0FF", amp: 12, freq: 0.030, speed: 2.8, alpha: 0.70, width: 1.2 },
    ];

    for (var ti = 0; ti < traces.length; ti++) {
      var tr = traces[ti];
      ctx.save();
      ctx.globalAlpha = tr.alpha;
      ctx.strokeStyle = tr.stroke;
      ctx.lineWidth = tr.width;
      ctx.beginPath();
      for (var tx = 0; tx <= w; tx += 8) {
        var tu = tx / w;
        var mod = 0.38 + 0.62 * Math.sin(tu * Math.PI);
        var ty =
          axisY +
          Math.sin((tx + drift * 2) * tr.freq + phase * tr.speed) * tr.amp * mod +
          Math.cos(tx * 0.043 - phase * 1.4) * 6;
        if (tx === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
      ctx.restore();
    }

    /* 9. Light sweep — a slow specular pass that keeps the field alive. */
    var sweepX = ((phase * 90) % (w + 900)) - 450;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var sweep = ctx.createLinearGradient(sweepX - 260, 0, sweepX + 260, h * 0.6);
    sweep.addColorStop(0.0, "rgba(210, 222, 255, 0)");
    sweep.addColorStop(0.5, "rgba(214, 226, 255, 0.14)");
    sweep.addColorStop(1.0, "rgba(210, 222, 255, 0)");
    ctx.fillStyle = sweep;
    ctx.fillRect(sweepX - 260, 0, 520, h);
    ctx.restore();

    ctx.restore(); /* end parallax: the scrim stays locked to the type */

    /* 10. Scrim behind the headline. */
    var scrim = ctx.createRadialGradient(w * 0.5, h * 0.52, 30, w * 0.5, h * 0.52, w * 0.30);
    scrim.addColorStop(0, "rgba(5, 5, 7, 0.14)");
    scrim.addColorStop(0.62, "rgba(5, 5, 7, 0.06)");
    scrim.addColorStop(1, "rgba(5, 5, 7, 0)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, w, h);
  }

  function loop() {
    if (!running || !heroVisible || document.hidden) return;
    t += 0.030; /* live signal pace */
    pointerVel *= 0.92;
    drawFrame(t);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (reduced || running || !heroVisible || document.hidden || !ctx) return;
    running = true;
    loop();
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  if (canvas && ctx) {
    sizeCanvas();
    drawFrame(0.8);
  }

  /* Gentle pointer velocity responsiveness across #hero */
  if (hero && !reduced) {
    hero.addEventListener(
      "pointermove",
      function (e) {
        var rect = hero.getBoundingClientRect();
        if (!rect.width) return;
        pointerX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (lastMouseX >= 0) {
          var delta = Math.abs(e.clientX - lastMouseX);
          pointerVel = Math.min(1, pointerVel + delta * 0.015);
        }
        lastMouseX = e.clientX;
      },
      { passive: true }
    );
    hero.addEventListener("pointerleave", function () {
      lastMouseX = -1;
    });
  }

  /* Single IntersectionObserver (threshold: 0.12) handles both navbar switch & GPU pause */
  if (hero && "IntersectionObserver" in window) {
    var heroObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var isHeroInView = entry.isIntersecting;
          heroVisible = isHeroInView;
          setNavLight(!isHeroInView);
          if (isHeroInView) {
            start();
          } else {
            stop();
          }
        });
      },
      { threshold: 0.12 }
    );
    heroObserver.observe(hero);
  } else {
    start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stop();
    } else if (heroVisible) {
      start();
    }
  });

  if (!reduced) {
    start();
  }
});
