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
  var logicalH = 340;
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

    ctx.clearRect(0, 0, w, h);

    /* Base obsidian interior tint */
    ctx.fillStyle = "#080A14";
    ctx.fillRect(0, 0, w, h);

    /* 1. Fluid Cobalt-to-Violet Silk Topography (bottom 62%) */
    var bgGrad = ctx.createLinearGradient(0, h * 0.28, w, h);
    bgGrad.addColorStop(0.0, "#182B9E");
    bgGrad.addColorStop(0.42, "#2B4AE8");
    bgGrad.addColorStop(0.76, "#5C43E6");
    bgGrad.addColorStop(1.0, "#7B3FE4");

    var layers = [
      { baseY: h * 0.44, amp: 24, freq: 0.0046, speed: 0.55, alpha: 0.42, col: "#3D62FF" },
      { baseY: h * 0.54, amp: 32, freq: 0.0058, speed: 0.80, alpha: 0.65, col: bgGrad },
      { baseY: h * 0.67, amp: 26, freq: 0.0072, speed: -0.60, alpha: 0.78, col: "#2B4AE8" },
      { baseY: h * 0.79, amp: 18, freq: 0.0090, speed: 0.45, alpha: 0.85, col: "#7B3FE4" },
    ];

    for (var li = 0; li < layers.length; li++) {
      var L = layers[li];
      ctx.save();
      ctx.globalAlpha = L.alpha;
      ctx.fillStyle = L.col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (var x = 0; x <= w; x += 20) {
        var normX = x / w;
        var ptrDist = Math.abs(normX - pointerX);
        var ptrLift = Math.max(0, 1 - ptrDist * 3.5) * pointerVel * 14;
        var wave =
          Math.sin(x * L.freq + phase * L.speed + li * 1.4) * L.amp +
          Math.cos(x * (L.freq * 1.7) - phase * (L.speed * 0.65)) * (L.amp * 0.45);
        var y = L.baseY + wave - ptrLift;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    /* 2. Acoustic Frequency Spectrum Bars (upper/mid aperture) */
    var axisY = h * 0.34;
    var barSpacing = 8;
    var barWidth = 3;
    var count = Math.floor(w / barSpacing);

    for (var i = 0; i < count; i++) {
      var bx = i * barSpacing;
      var u = i / count;
      /* Stronger harmonic energy in right/mid regions (CLIP STUDIO silhouette) */
      var energyEnvelope = 0.25 + 0.75 * Math.pow(Math.sin(u * Math.PI * 0.85 + 0.15), 1.3);
      var ptrProx = Math.max(0, 1 - Math.abs(u - pointerX) * 4.2);
      var n1 = Math.sin(i * 0.34 + phase * 1.4) * 0.5 + 0.5;
      var n2 = hash(i * 0.73 + Math.floor(phase * 0.25) * 0.05);
      var amp = (14 + 78 * n1 * (0.45 + 0.55 * n2)) * energyEnvelope + ptrProx * (18 + pointerVel * 22);

      var r = Math.round(43 + (123 - 43) * u);
      var g = Math.round(74 + (63 - 74) * u);
      var b = Math.round(232 + (228 - 232) * u);

      ctx.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (0.45 + 0.45 * energyEnvelope).toFixed(2) + ")";
      ctx.fillRect(bx, axisY - amp * 0.68, barWidth, amp);
    }

    /* 3. Dual Harmonic Oscilloscope Curves */
    var traces = [
      { stroke: "#7FA0FF", amp: 18, freq: 0.015, speed: 1.15, alpha: 0.85 },
      { stroke: "#B185FF", amp: 14, freq: 0.022, speed: -0.95, alpha: 0.70 },
    ];

    for (var ti = 0; ti < traces.length; ti++) {
      var tr = traces[ti];
      ctx.save();
      ctx.globalAlpha = tr.alpha;
      ctx.strokeStyle = tr.stroke;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (var tx = 0; tx <= w; tx += 12) {
        var tu = tx / w;
        var mod = 0.4 + 0.6 * Math.sin(tu * Math.PI);
        var ty =
          axisY +
          Math.sin(tx * tr.freq + phase * tr.speed) * tr.amp * mod +
          Math.cos(tx * 0.041 - phase * 0.7) * 6;
        if (tx === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
      ctx.restore();
    }

    /* 4. Center Luminance Scrim inside letters behind H1 (>15:1 text contrast) */
    var centerVignette = ctx.createRadialGradient(w * 0.5, h * 0.52, 40, w * 0.5, h * 0.52, w * 0.36);
    centerVignette.addColorStop(0, "rgba(5, 5, 7, 0.58)");
    centerVignette.addColorStop(0.65, "rgba(5, 5, 7, 0.22)");
    centerVignette.addColorStop(1, "rgba(5, 5, 7, 0)");
    ctx.fillStyle = centerVignette;
    ctx.fillRect(0, 0, w, h);
  }

  function loop() {
    if (!running || !heroVisible || document.hidden) return;
    t += 0.016; /* ~0.25x idle pace */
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
