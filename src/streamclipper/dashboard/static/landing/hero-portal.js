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
    mctx.scale(1.04, 2.58);
    mctx.font = '600 198px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    mctx.textAlign = "center";
    mctx.textBaseline = "middle";
    mctx.fillStyle = "#FFFFFF";
    mctx.strokeStyle = "#FFFFFF";
    mctx.lineWidth = 17;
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
    /* Saturated deep navy -> cobalt -> electric blue -> deep purple -> violet base */
    var bg = sctx.createLinearGradient(0, 0, SW, SH * 0.9);
    bg.addColorStop(0.0, "#17234F");
    bg.addColorStop(0.24, "#2454D8");
    bg.addColorStop(0.50, "#3A37C8");
    bg.addColorStop(0.76, "#5C2BC4");
    bg.addColorStop(1.0, "#6534D8");
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, SW, SH);

    /* Dimensional top-edge shadow inside upper stems */
    var topShade = sctx.createLinearGradient(0, 0, 0, SH * 0.44);
    topShade.addColorStop(0, "rgba(18, 24, 68, 0.72)");
    topShade.addColorStop(1, "rgba(18, 24, 68, 0)");
    sctx.fillStyle = topShade;
    sctx.fillRect(0, 0, SW, SH * 0.46);

    /* Saturated cobalt & royal-purple sweeping aurora ribbons (zero milky white wash) */
    var baseRibbons = [
      { y: SH * 0.50, tilt: 0.14, amp: 14, freq: 0.032, sp: 0.52, r: 22, col: "rgba(36, 84, 216, 0.88)" },
      { y: SH * 0.62, tilt: -0.10, amp: 15, freq: 0.036, sp: -0.62, r: 20, col: "rgba(73, 33, 165, 0.92)" },
      { y: SH * 0.54, tilt: -0.06, amp: 13, freq: 0.039, sp: 0.48, r: 14, col: "rgba(101, 52, 216, 0.84)" },
    ];
    for (var bi = 0; bi < baseRibbons.length; bi++) {
      var br = baseRibbons[bi];
      sctx.strokeStyle = br.col;
      sctx.lineWidth = br.r;
      sctx.lineCap = "round";
      sctx.lineJoin = "round";
      sctx.beginPath();
      for (var bx = -8; bx <= SW + 8; bx += 5) {
        var bnx = bx / SW;
        var blift = Math.max(0, 1 - Math.abs(bnx - pointerX) * 2.5) * pointerVel * 5;
        var by =
          br.y + (bnx - 0.5) * SH * br.tilt +
          Math.sin(bx * br.freq + phase * br.sp + bi * 1.4) * br.amp +
          Math.cos(bx * br.freq * 1.45 - phase * br.sp * 0.6) * (br.amp * 0.30) - blift;
        if (bx === -8) sctx.moveTo(bx, by);
        else sctx.lineTo(bx, by);
      }
      sctx.stroke();
    }

    /* Controlled lavender / electric-blue crest highlights */
    var crests = [
      { y: SH * 0.56, tilt: -0.10, amp: 14, freq: 0.036, sp: -0.62, r: 8, col: "rgba(49, 92, 235, 0.78)" },
      { y: SH * 0.53, tilt: -0.07, amp: 13, freq: 0.039, sp: 0.48, r: 5.5, col: "rgba(165, 138, 255, 0.66)" },
      { y: SH * 0.51, tilt: -0.05, amp: 12, freq: 0.041, sp: 0.50, r: 2.8, col: "rgba(220, 212, 255, 0.56)" },
    ];
    sctx.save();
    sctx.globalCompositeOperation = "screen";
    for (var fi = 0; fi < crests.length; fi++) {
      var fd = crests[fi];
      sctx.strokeStyle = fd.col;
      sctx.lineWidth = fd.r;
      sctx.lineCap = "round";
      sctx.lineJoin = "round";
      sctx.beginPath();
      for (var sx = -8; sx <= SW + 8; sx += 5) {
        var nx = sx / SW;
        var lift = Math.max(0, 1 - Math.abs(nx - pointerX) * 2.5) * pointerVel * 5;
        var sy =
          fd.y + (nx - 0.5) * SH * fd.tilt +
          Math.sin(sx * fd.freq + phase * fd.sp + fi * 1.1) * fd.amp +
          Math.cos(sx * fd.freq * 1.45 - phase * fd.sp * 0.6) * (fd.amp * 0.30) - lift;
        if (sx === -8) sctx.moveTo(sx, sy);
        else sctx.lineTo(sx, sy);
      }
      sctx.stroke();
    }
    sctx.restore();

    /* Rich saturated purple atmosphere on right stems (D-I-O) */
    var purpleGlow = sctx.createRadialGradient(SW * 0.84, SH * 0.58, 4, SW * 0.84, SH * 0.58, SW * 0.36);
    purpleGlow.addColorStop(0, "rgba(124, 58, 237, 0.58)");
    purpleGlow.addColorStop(1, "rgba(101, 52, 216, 0)");
    sctx.fillStyle = purpleGlow;
    sctx.fillRect(0, 0, SW, SH);

    /* Deep cobalt intensity on left stems (C-L-I-P) */
    var cobaltGlow = sctx.createRadialGradient(SW * 0.16, SH * 0.62, 4, SW * 0.16, SH * 0.62, SW * 0.32);
    cobaltGlow.addColorStop(0, "rgba(49, 92, 235, 0.52)");
    cobaltGlow.addColorStop(1, "rgba(36, 84, 216, 0)");
    sctx.fillStyle = cobaltGlow;
    sctx.fillRect(0, 0, SW, SH);
  }

  function drawFrame(phase) {
    if (!ctx) return;
    renderSilkBuffer(phase);

    ctx.clearRect(0, 0, W, H);
    ctx.save();

    /* 1. Draw deep silky aurora buffer scaled up smoothly */
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(silkCanvas, 0, 0, SW, SH, 0, 0, W, H);

    /* 2. Subtle high-frequency background audio ticks inside letterforms */
    var axisY = H * 0.60 + Math.sin(phase * 0.45) * 3;
    for (var f = 0; f < W; f += 6) {
      var fu = f / W;
      var fAmp = 14 + 46 * Math.abs(Math.sin(f * 0.017 + phase * 1.1)) * (0.4 + 0.6 * hash(f * 0.13));
      var fEnv = (fu < 0.34 || fu > 0.66) ? 0.22 : 0.08;
      ctx.fillStyle = "rgba(169, 201, 255, " + fEnv.toFixed(2) + ")";
      ctx.fillRect(f, axisY - fAmp * 0.5, 1.5, fAmp);
    }

    /* 3. Crisp center-mirrored equalizer bars bursting across CL & DIO */
    var step = 9;
    var count = Math.floor(W / step);
    for (var i = 0; i < count; i++) {
      var u = i / count;
      var g1 = Math.exp(-Math.pow((u - 0.19) / 0.075, 2));
      var g2 = Math.exp(-Math.pow((u - 0.81) / 0.075, 2));
      var g3 = Math.exp(-Math.pow((u - 0.085) / 0.048, 2));
      var g4 = Math.exp(-Math.pow((u - 0.915) / 0.048, 2));
      var env = Math.min(1, g1 + g2 + g3 * 0.62 + g4 * 0.62);
      if (env < 0.06) continue;
      var n1 = 0.28 + 0.72 * Math.abs(Math.sin(i * 0.60 + phase * 1.9));
      var n2 = 0.44 + 0.56 * hash(i * 0.71 + Math.floor(phase * 1.1) * 0.09);
      var prox = Math.max(0, 1 - Math.abs(u - pointerX) * 3.4);
      var h = (28 + 206 * n1 * n2) * env + prox * (22 + pointerVel * 32);
      var x = i * step;
      var yTop = axisY - h * 0.5;
      var yBot = axisY + h * 0.5;

      var barGrad = ctx.createLinearGradient(x, yTop, x, yBot);
      barGrad.addColorStop(0.0, "rgba(165, 138, 255, 0)");
      barGrad.addColorStop(0.28, "rgba(186, 206, 255, " + (0.64 * env).toFixed(2) + ")");
      barGrad.addColorStop(0.50, "rgba(255, 255, 255, " + (0.86 * env).toFixed(2) + ")");
      barGrad.addColorStop(0.72, "rgba(196, 176, 255, " + (0.62 * env).toFixed(2) + ")");
      barGrad.addColorStop(1.0, "rgba(165, 138, 255, 0)");

      ctx.strokeStyle = barGrad;
      ctx.lineWidth = 3.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, yTop);
      ctx.lineTo(x, yBot);
      ctx.stroke();
    }

    /* 4. Delicate flowing signal lines */
    var traces = [
      { y: H * 0.28, col: "rgba(169, 201, 255, 0.52)", amp: 24, freq: 0.013, sp: 1.3, lw: 1.5 },
      { y: H * 0.72, col: "rgba(205, 184, 255, 0.56)", amp: 28, freq: 0.015, sp: -1.1, lw: 1.5 },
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

    /* 5. Mask cleanly to monumental solid filled "CLIP STUDIO" letterforms */
    if (!maskBuilt) buildMask();
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(maskCanvas, 0, 0);

    /* 6. Restrained edge definition matching Image 1 */
    ctx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(1.04, 2.58);
    ctx.font = '600 198px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(169, 201, 255, 0.30)";
    ctx.lineWidth = 1.2;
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
