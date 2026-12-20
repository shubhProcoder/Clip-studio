/* hero-portal.js — Volumetric Optical Silk CLIP STUDIO Wordmark + Adaptive Pill Navbar
 * Uses a low-res offscreen aurora buffer upscaled smoothly (zero ctx.filter, zero external images)
 * to create true 3D silky cobalt-violet-white folds inside fat condensed CLIP STUDIO letterforms,
 * topped with soft gradient-faded equalizer bursts and crisp sine traces. */
"use strict";

function initHeroHeader() {
  var hero = document.getElementById("top");
  var navPill = document.getElementById("nav-pill");
  var navWrap = document.getElementById("site-header");
  var canvas = document.getElementById("hero-portal-canvas");
  var brandHome = document.querySelector("[data-brand-home]");
  var isLocalStudio = document.body.dataset.studio === "local";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setNavLight(isLight) {
    if (navPill) navPill.classList.toggle("nav-light", isLight);
    if (navWrap) navWrap.classList.toggle("nav-light", isLight);
  }

  if (brandHome && !isLocalStudio) {
    brandHome.addEventListener("click", function (ev) {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  var ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
  var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  var W = 1440;
  var H = 640;

  /* Low-res offscreen buffer for butter-smooth silky optical aurora blur without ctx.filter */
  var SW = 180;
  var SH = 80;
  var silkCanvas = document.createElement("canvas");
  silkCanvas.width = SW;
  silkCanvas.height = SH;
  var sctx = silkCanvas.getContext("2d");

  /* Dedicated solid text mask canvas (avoids destination-in double-draw erasing letter interiors!) */
  var maskCanvas = document.createElement("canvas");
  maskCanvas.width = W;
  maskCanvas.height = H;
  var mctx = maskCanvas.getContext("2d");
  var maskBuilt = false;

  function buildMask() {
    if (!mctx) return;
    mctx.clearRect(0, 0, W, H);
    mctx.save();
    mctx.translate(W * 0.5, H * 0.5);
    mctx.scale(1.06, 2.52);
    mctx.font = '600 198px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    mctx.textAlign = "center";
    mctx.textBaseline = "middle";
    mctx.fillStyle = "#FFFFFF";
    mctx.strokeStyle = "#FFFFFF";
    mctx.lineWidth = 10;
    mctx.lineJoin = "round";
    mctx.strokeText("CLIP STUDIO", 0, 0);
    mctx.fillText("CLIP STUDIO", 0, 0);
    mctx.restore();
    maskBuilt = true;
  }

  var t = 1.25;
  var heroVisible = true;
  var running = false;
  var rafId = 0;
  var pointerX = 0.5;
  var pointerVel = 0;
  var lastMouseX = -1;

  function sizeCanvas() {
    if (!canvas || !ctx) return;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function renderSilkBuffer(phase) {
    if (!sctx) return;
    /* Deep indigo-cobalt to royal-orchid backdrop */
    var bg = sctx.createLinearGradient(0, 0, SW, SH);
    bg.addColorStop(0.0, "#1A2B72");
    bg.addColorStop(0.28, "#2946C8");
    bg.addColorStop(0.55, "#5A3FD6");
    bg.addColorStop(0.82, "#874FE8");
    bg.addColorStop(1.0, "#7654E0");
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, SW, SH);

    /* Dark atmospheric trough at upper-left & upper-right for high 3D contrast */
    var darkTop = sctx.createLinearGradient(0, 0, 0, SH * 0.52);
    darkTop.addColorStop(0, "rgba(18, 28, 76, 0.86)");
    darkTop.addColorStop(1, "rgba(18, 28, 76, 0)");
    sctx.fillStyle = darkTop;
    sctx.fillRect(0, 0, SW, SH * 0.55);

    /* Sweeping silky volumetric folds (low-res upscaling yields silky natural blur!) */
    var folds = [
      { y: SH * 0.44, tilt: 0.14, amp: 13, freq: 0.032, sp: 0.55, r: 24, col: "rgba(38, 92, 255, 0.90)" },
      { y: SH * 0.56, tilt: -0.10, amp: 15, freq: 0.038, sp: -0.68, r: 21, col: "rgba(156, 98, 255, 0.88)" },
      { y: SH * 0.62, tilt: 0.08, amp: 12, freq: 0.042, sp: 0.48, r: 16, col: "rgba(116, 178, 255, 0.82)" },
      { y: SH * 0.52, tilt: -0.06, amp: 14, freq: 0.036, sp: -0.62, r: 11, col: "rgba(232, 212, 255, 0.84)" },
      { y: SH * 0.48, tilt: 0.09, amp: 11, freq: 0.040, sp: 0.52, r: 7, col: "rgba(255, 255, 255, 0.72)" },
    ];

    sctx.save();
    sctx.globalCompositeOperation = "screen";
    for (var fi = 0; fi < folds.length; fi++) {
      var fd = folds[fi];
      sctx.strokeStyle = fd.col;
      sctx.lineWidth = fd.r;
      sctx.lineCap = "round";
      sctx.lineJoin = "round";
      sctx.beginPath();
      for (var sx = -8; sx <= SW + 8; sx += 5) {
        var nx = sx / SW;
        var lift = Math.max(0, 1 - Math.abs(nx - pointerX) * 2.5) * pointerVel * 6;
        var sy =
          fd.y +
          (nx - 0.5) * SH * fd.tilt +
          Math.sin(sx * fd.freq + phase * fd.sp + fi * 1.35) * fd.amp +
          Math.cos(sx * fd.freq * 1.5 - phase * fd.sp * 0.6) * (fd.amp * 0.35) -
          lift;
        if (sx === -8) sctx.moveTo(sx, sy);
        else sctx.lineTo(sx, sy);
      }
      sctx.stroke();
    }
    sctx.restore();

    /* Warm lavender bloom along bottom right letterforms */
    var bloomR = sctx.createRadialGradient(SW * 0.86, SH * 0.62, 2, SW * 0.86, SH * 0.62, SW * 0.36);
    bloomR.addColorStop(0, "rgba(216, 164, 255, 0.55)");
    bloomR.addColorStop(1, "rgba(216, 164, 255, 0)");
    sctx.fillStyle = bloomR;
    sctx.fillRect(0, 0, SW, SH);

    /* Deep cobalt bloom along bottom left letterforms */
    var bloomL = sctx.createRadialGradient(SW * 0.14, SH * 0.64, 2, SW * 0.14, SH * 0.64, SW * 0.32);
    bloomL.addColorStop(0, "rgba(74, 134, 255, 0.52)");
    bloomL.addColorStop(1, "rgba(74, 134, 255, 0)");
    sctx.fillStyle = bloomL;
    sctx.fillRect(0, 0, SW, SH);
  }

  function drawFrame(phase) {
    if (!ctx) return;
    renderSilkBuffer(phase);

    ctx.clearRect(0, 0, W, H);
    ctx.save();

    /* 1. Draw silky aurora buffer scaled up with high smoothing */
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(silkCanvas, 0, 0, SW, SH, 0, 0, W, H);

    /* 2. Soft luminous center-mirrored equalizer bars on Left (CL) & Right (DIO) */
    var axisY = H * 0.60 + Math.sin(phase * 0.5) * 3;
    var step = 10;
    var count = Math.floor(W / step);
    for (var i = 0; i < count; i++) {
      var u = i / count;
      var g1 = Math.exp(-Math.pow((u - 0.19) / 0.08, 2));
      var g2 = Math.exp(-Math.pow((u - 0.81) / 0.08, 2));
      var g3 = Math.exp(-Math.pow((u - 0.09) / 0.055, 2));
      var g4 = Math.exp(-Math.pow((u - 0.91) / 0.055, 2));
      var env = Math.min(1, g1 + g2 + g3 * 0.6 + g4 * 0.6);
      if (env < 0.06) continue;
      var n1 = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.58 + phase * 1.9));
      var n2 = 0.42 + 0.58 * hash(i * 0.71 + Math.floor(phase * 1.1) * 0.09);
      var prox = Math.max(0, 1 - Math.abs(u - pointerX) * 3.4);
      var h = (26 + 198 * n1 * n2) * env + prox * (24 + pointerVel * 36);
      var x = i * step;
      var yTop = axisY - h * 0.5;
      var yBot = axisY + h * 0.5;

      var barGrad = ctx.createLinearGradient(x, yTop, x, yBot);
      barGrad.addColorStop(0.0, "rgba(255, 255, 255, 0)");
      barGrad.addColorStop(0.30, "rgba(226, 236, 255, " + (0.68 * env).toFixed(2) + ")");
      barGrad.addColorStop(0.50, "rgba(255, 255, 255, " + (0.86 * env).toFixed(2) + ")");
      barGrad.addColorStop(0.70, "rgba(232, 222, 255, " + (0.64 * env).toFixed(2) + ")");
      barGrad.addColorStop(1.0, "rgba(255, 255, 255, 0)");

      ctx.strokeStyle = barGrad;
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, yTop);
      ctx.lineTo(x, yBot);
      ctx.stroke();

      /* Soft glow halo */
      ctx.strokeStyle = "rgba(182, 206, 255, " + (0.14 * env).toFixed(2) + ")";
      ctx.lineWidth = 9.0;
      ctx.beginPath();
      ctx.moveTo(x, yTop + h * 0.14);
      ctx.lineTo(x, yBot - h * 0.14);
      ctx.stroke();
    }

    /* 3. Delicate sweeping horizontal sine oscilloscope lines */
    var traces = [
      { y: H * 0.28, col: "rgba(220, 232, 255, 0.42)", amp: 24, freq: 0.014, sp: 1.3, lw: 1.6 },
      { y: H * 0.72, col: "rgba(244, 228, 255, 0.46)", amp: 28, freq: 0.016, sp: -1.1, lw: 1.6 },
    ];
    for (var ti = 0; ti < traces.length; ti++) {
      var tr = traces[ti];
      ctx.strokeStyle = tr.col;
      ctx.lineWidth = tr.lw;
      ctx.beginPath();
      for (var tx = 0; tx <= W; tx += 12) {
        var tu = tx / W;
        var mod = 0.40 + 0.60 * Math.sin(tu * Math.PI * 1.1);
        var ty = tr.y + Math.sin(tx * tr.freq + phase * tr.sp) * tr.amp * mod;
        if (tx === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
    }

    /* 4. Mask cleanly to solid bold condensed "CLIP STUDIO" letterforms via pre-built maskCanvas */
    if (!maskBuilt) buildMask();
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(maskCanvas, 0, 0);

    /* 5. Crisp translucent rim edge highlight */
    ctx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(1.06, 2.52);
    ctx.font = '600 198px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.26)";
    ctx.lineWidth = 1.4;
    ctx.lineJoin = "round";
    ctx.strokeText("CLIP STUDIO", 0, 0);
    ctx.restore();

    ctx.restore();
  }

  function loop() {
    if (!running || !heroVisible || document.hidden) return;
    t += 0.020;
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
    var ready = document.fonts ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      buildMask();
      drawFrame(t);
      if (!reduced) start();
    });
  }

  if (hero && !reduced) {
    hero.addEventListener("pointermove", function (ev) {
      var rect = hero.getBoundingClientRect();
      if (!rect.width) return;
      pointerX = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      if (lastMouseX >= 0) {
        pointerVel = Math.min(1, pointerVel + Math.abs(ev.clientX - lastMouseX) * 0.014);
      }
      lastMouseX = ev.clientX;
    }, { passive: true });
    hero.addEventListener("pointerleave", function () { lastMouseX = -1; });
  }

  if (hero && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          heroVisible = entry.isIntersecting;
          if (heroVisible) start();
          else stop();
        });
      },
      { threshold: 0.05 }
    );
    io.observe(hero);

    var heroCopy = document.querySelector(".hero-copy");
    if (heroCopy) {
      var navIo = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            setNavLight(!entry.isIntersecting);
          });
        },
        { threshold: 0.1 }
      );
      navIo.observe(heroCopy);
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (heroVisible) start();
  });
}
