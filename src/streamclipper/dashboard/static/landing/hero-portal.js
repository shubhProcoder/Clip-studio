/* hero-portal.js — Solid Extra-Heavy Condensed CLIP STUDIO Wordmark + Flowing Audio Waveforms
 * Builds geometric heavy condensed grotesque Path2D glyphs (weight ~850-900 equivalent)
 * filled with solid deep indigo -> cobalt -> controlled violet gradients, layered with a smooth
 * flowing audio waveform ribbon, restrained equalizer bar clusters, and fine signal lines. */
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

  /* Low-res offscreen buffer for silky smooth wave illumination inside solid glyphs */
  var SW = 180;
  var SH = 80;
  var silkCanvas = document.createElement("canvas");
  silkCanvas.width = SW;
  silkCanvas.height = SH;
  var sctx = silkCanvas.getContext("2d");

  /* Condensed Extra-Heavy Grotesque SVG subpaths on 360-unit height grid (chunky ~900 weight) */
  var GLYPHS = {
    C: {
      w: 98,
      d: "M 98 130 L 60 130 L 60 58 C 60 47 55 43 49 43 C 43 43 38 47 38 58 L 38 302 C 38 313 43 317 49 317 C 55 317 60 313 60 302 L 60 230 L 98 230 L 98 314 C 98 346 78 360 49 360 C 20 360 0 346 0 314 L 0 46 C 0 14 20 0 49 0 C 78 0 98 14 98 46 Z"
    },
    L: {
      w: 90,
      d: "M 0 0 L 38 0 L 38 316 L 90 316 L 90 360 L 0 360 Z"
    },
    I: {
      w: 40,
      d: "M 0 0 L 40 0 L 40 360 L 0 360 Z"
    },
    P: {
      w: 98,
      d: "M 0 0 L 56 0 C 82 0 98 14 98 46 L 98 164 C 98 196 82 210 56 210 L 38 210 L 38 360 L 0 360 Z M 38 43 L 38 167 L 50 167 C 57 167 61 162 61 152 L 61 58 C 61 48 57 43 50 43 Z"
    },
    S: {
      w: 98,
      d: "M 97 108 L 60 108 L 60 56 C 60 46 55 42 49 42 C 42 42 38 46 38 56 L 38 118 C 38 136 46 144 65 156 C 89 170 98 188 98 220 L 98 314 C 98 346 78 360 49 360 C 20 360 0 346 0 314 L 0 250 L 37 250 L 37 304 C 37 314 42 318 49 318 C 56 318 61 314 61 304 L 61 232 C 61 213 52 204 33 192 C 9 178 0 160 0 128 L 0 46 C 0 14 20 0 49 0 C 78 0 97 14 97 46 Z"
    },
    T: {
      w: 98,
      d: "M 0 0 L 98 0 L 98 44 L 68 44 L 68 360 L 30 360 L 30 44 L 0 44 Z"
    },
    U: {
      w: 100,
      d: "M 0 0 L 38 0 L 38 302 C 38 313 43 317 50 317 C 57 317 62 313 62 302 L 62 0 L 100 0 L 100 314 C 100 346 80 360 50 360 C 20 360 0 346 0 314 Z"
    },
    D: {
      w: 100,
      d: "M 0 0 L 52 0 C 81 0 100 16 100 48 L 100 312 C 100 344 81 360 52 360 L 0 360 Z M 38 43 L 38 317 L 50 317 C 58 317 63 311 63 300 L 63 60 C 63 49 58 43 50 43 Z"
    },
    O: {
      w: 100,
      d: "M 50 0 C 80 0 100 16 100 48 L 100 312 C 100 344 80 360 50 360 C 20 360 0 344 0 312 L 0 48 C 0 16 20 0 50 0 Z M 50 43 C 42 43 37 49 37 60 L 37 300 C 37 311 42 317 50 317 C 58 317 63 311 63 300 L 63 60 C 63 49 58 43 50 43 Z"
    }
  };

  var wordmarkPath = null;
  var wordmarkStrokePath = null;
  var maskCanvas = document.createElement("canvas");
  maskCanvas.width = W;
  maskCanvas.height = H;
  var mctx = maskCanvas.getContext("2d");
  var maskBuilt = false;

  function buildWordmark() {
    var tokens = ["C", "L", "I", "P", " ", "S", "T", "U", "D", "I", "O"];
    var gap = 13;
    var spaceW = 36;
    var rawW = 0;
    for (var i = 0; i < tokens.length; i++) {
      var ch = tokens[i];
      if (ch === " ") rawW += spaceW;
      else rawW += GLYPHS[ch].w + (i < tokens.length - 1 && tokens[i + 1] !== " " ? gap : 0);
    }
    var targetW = W * 0.91;
    var scale = targetW / rawW;
    var scaleY = scale * 1.05;
    var glyphH = 360 * scaleY;
    var originX = (W - targetW) * 0.5;
    var originY = (H - glyphH) * 0.5;

    var combined = new Path2D();
    var cursorX = 0;
    for (var j = 0; j < tokens.length; j++) {
      var c = tokens[j];
      if (c === " ") {
        cursorX += spaceW;
        continue;
      }
      var g = GLYPHS[c];
      var p = new Path2D(g.d);
      var mat = new DOMMatrix();
      mat.translateSelf(originX + cursorX * scale, originY);
      mat.scaleSelf(scale, scaleY);
      combined.addPath(p, mat);
      cursorX += g.w + (j < tokens.length - 1 && tokens[j + 1] !== " " ? gap : 0);
    }
    wordmarkPath = combined;
    wordmarkStrokePath = combined;

    if (mctx) {
      mctx.clearRect(0, 0, W, H);
      mctx.fillStyle = "#FFFFFF";
      mctx.fill(wordmarkPath, "evenodd");
      maskBuilt = true;
    }
  }

  var t = 1.15;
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
    /* Solid deep indigo upper base transitioning seamlessly into cobalt (left) and controlled violet (right/lower) */
    var bg = sctx.createLinearGradient(0, 0, SW * 0.90, SH);
    bg.addColorStop(0.0, "#23306A");
    bg.addColorStop(0.32, "#2B3D8C");
    bg.addColorStop(0.66, "#3C53BE");
    bg.addColorStop(1.0, "#7560EA");
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, SW, SH);

    /* Smooth top-to-mid indigo anchor (full-rect fill prevents horizontal edge seam) */
    var topIndigo = sctx.createLinearGradient(0, 0, SW * 0.3, SH * 0.62);
    topIndigo.addColorStop(0.0, "rgba(32, 43, 94, 0.96)");
    topIndigo.addColorStop(0.45, "rgba(40, 55, 118, 0.78)");
    topIndigo.addColorStop(0.82, "rgba(52, 70, 148, 0.18)");
    topIndigo.addColorStop(1.0, "rgba(52, 70, 148, 0)");
    sctx.fillStyle = topIndigo;
    sctx.fillRect(0, 0, SW, SH);

    /* Smooth flowing cobalt & violet horizontal wave ribbons inside the letters */
    var baseRibbons = [
      { y: SH * 0.56, tilt: 0.08, amp: 10, freq: 0.030, sp: 0.42, r: 22, col: "rgba(44, 74, 214, 0.76)" },
      { y: SH * 0.63, tilt: -0.07, amp: 11, freq: 0.034, sp: -0.48, r: 19, col: "rgba(108, 74, 234, 0.70)" },
      { y: SH * 0.59, tilt: -0.04, amp: 9.5, freq: 0.037, sp: 0.38, r: 13, col: "rgba(92, 122, 245, 0.58)" }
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
        var blift = Math.max(0, 1 - Math.abs(bnx - pointerX) * 2.4) * pointerVel * 4;
        var by =
          br.y + (bnx - 0.5) * SH * br.tilt +
          Math.sin(bx * br.freq + phase * br.sp + bi * 1.3) * br.amp +
          Math.cos(bx * br.freq * 1.4 - phase * br.sp * 0.55) * (br.amp * 0.28) - blift;
        if (bx === -8) sctx.moveTo(bx, by);
        else sctx.lineTo(bx, by);
      }
      sctx.stroke();
    }

    /* Soft translucent blue-to-lavender wave crest */
    var crests = [
      { y: SH * 0.58, tilt: -0.06, amp: 9.5, freq: 0.034, sp: -0.48, r: 7.5, col: "rgba(136, 170, 255, 0.36)" },
      { y: SH * 0.56, tilt: -0.04, amp: 9.0, freq: 0.038, sp: 0.40, r: 4.0, col: "rgba(212, 206, 255, 0.28)" }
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
        var lift = Math.max(0, 1 - Math.abs(nx - pointerX) * 2.4) * pointerVel * 4;
        var sy =
          fd.y + (nx - 0.5) * SH * fd.tilt +
          Math.sin(sx * fd.freq + phase * fd.sp + fi * 1.1) * fd.amp +
          Math.cos(sx * fd.freq * 1.4 - phase * fd.sp * 0.55) * (fd.amp * 0.28) - lift;
        if (sx === -8) sctx.moveTo(sx, sy);
        else sctx.lineTo(sx, sy);
      }
      sctx.stroke();
    }
    sctx.restore();

    /* Subtle cobalt left-lower anchor & controlled violet right-lower gradient */
    var leftCobalt = sctx.createRadialGradient(SW * 0.18, SH * 0.72, 4, SW * 0.18, SH * 0.72, SW * 0.32);
    leftCobalt.addColorStop(0, "rgba(62, 92, 224, 0.44)");
    leftCobalt.addColorStop(1, "rgba(52, 73, 165, 0)");
    sctx.fillStyle = leftCobalt;
    sctx.fillRect(0, 0, SW, SH);

    var rightViolet = sctx.createRadialGradient(SW * 0.80, SH * 0.74, 4, SW * 0.80, SH * 0.74, SW * 0.34);
    rightViolet.addColorStop(0, "rgba(134, 102, 242, 0.48)");
    rightViolet.addColorStop(1, "rgba(107, 74, 232, 0)");
    sctx.fillStyle = rightViolet;
    sctx.fillRect(0, 0, SW, SH);

    /* Smooth upper-35% deep indigo veil (full rect, zero seam) */
    var calmTop = sctx.createLinearGradient(0, 0, 0, SH * 0.46);
    calmTop.addColorStop(0.0, "rgba(33, 46, 102, 0.78)");
    calmTop.addColorStop(0.65, "rgba(35, 48, 106, 0.32)");
    calmTop.addColorStop(1.0, "rgba(35, 48, 106, 0)");
    sctx.fillStyle = calmTop;
    sctx.fillRect(0, 0, SW, SH);
  }

  function drawFrame(phase) {
    if (!ctx) return;
    if (!maskBuilt) buildWordmark();
    renderSilkBuffer(phase);

    ctx.clearRect(0, 0, W, H);
    ctx.save();

    /* 1. Paint solid indigo-cobalt-violet silk interior */
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(silkCanvas, 0, 0, SW, SH, 0, 0, W, H);

    /* 2. Fine subtle high-density audio signal ticks */
    var axisY = H * 0.61 + Math.sin(phase * 0.4) * 2.5;
    for (var f = 0; f < W; f += 6) {
      var fu = f / W;
      var fAmp = 14 + 42 * Math.abs(Math.sin(f * 0.017 + phase * 0.9)) * (0.4 + 0.6 * hash(f * 0.13));
      var fEnv = (fu < 0.32 || fu > 0.68) ? 0.14 : 0.03;
      ctx.fillStyle = "rgba(208, 224, 255, " + fEnv.toFixed(2) + ")";
      ctx.fillRect(f, axisY - fAmp * 0.5, 1.3, fAmp);
    }

    /* 3. Subtle centerline thread connecting the bar clusters */
    var axisGrad = ctx.createLinearGradient(0, axisY, W, axisY);
    axisGrad.addColorStop(0.0, "rgba(210, 226, 255, 0.20)");
    axisGrad.addColorStop(0.32, "rgba(210, 226, 255, 0.28)");
    axisGrad.addColorStop(0.45, "rgba(210, 226, 255, 0.04)");
    axisGrad.addColorStop(0.55, "rgba(210, 226, 255, 0.04)");
    axisGrad.addColorStop(0.68, "rgba(218, 214, 255, 0.28)");
    axisGrad.addColorStop(1.0, "rgba(218, 214, 255, 0.20)");
    ctx.strokeStyle = axisGrad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, axisY);
    ctx.lineTo(W, axisY);
    ctx.stroke();

    /* 4. Controlled white & pale-blue vertical equalizer bar clusters */
    var step = 8.5;
    var count = Math.floor(W / step);
    for (var i = 0; i < count; i++) {
      var u = i / count;
      var g0 = Math.exp(-Math.pow((u - 0.085) / 0.034, 2)) * 0.78;
      var g1 = Math.exp(-Math.pow((u - 0.185) / 0.052, 2));
      var g2 = Math.exp(-Math.pow((u - 0.275) / 0.032, 2)) * 0.62;
      var g3 = Math.exp(-Math.pow((u - 0.725) / 0.032, 2)) * 0.62;
      var g4 = Math.exp(-Math.pow((u - 0.815) / 0.052, 2));
      var g5 = Math.exp(-Math.pow((u - 0.910) / 0.034, 2)) * 0.78;
      var env = Math.min(1, g0 + g1 + g2 + g3 + g4 + g5);
      if (env < 0.08) continue;
      var n1 = 0.28 + 0.72 * Math.abs(Math.sin(i * 0.64 + phase * 1.55));
      var n2 = 0.46 + 0.54 * hash(i * 0.71 + Math.floor(phase * 0.9) * 0.09);
      var prox = Math.max(0, 1 - Math.abs(u - pointerX) * 3.2);
      var h = (26 + 186 * n1 * n2) * env + prox * (16 + pointerVel * 24);
      var x = i * step;
      var yTop = axisY - h * 0.5;
      var yBot = axisY + h * 0.5;

      var barGrad = ctx.createLinearGradient(x, yTop, x, yBot);
      barGrad.addColorStop(0.0, "rgba(210, 224, 255, 0)");
      barGrad.addColorStop(0.24, "rgba(220, 232, 255, " + (0.52 * env).toFixed(2) + ")");
      barGrad.addColorStop(0.50, "rgba(250, 252, 255, " + (0.82 * env).toFixed(2) + ")");
      barGrad.addColorStop(0.76, "rgba(218, 214, 255, " + (0.50 * env).toFixed(2) + ")");
      barGrad.addColorStop(1.0, "rgba(210, 224, 255, 0)");

      ctx.strokeStyle = barGrad;
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, yTop);
      ctx.lineTo(x, yBot);
      ctx.stroke();
    }

    /* 5. Fine audio signal sine lines */
    var traces = [
      { y: H * 0.27, col: "rgba(210, 226, 255, 0.34)", amp: 24, freq: 0.013, sp: 1.0, lw: 1.2 },
      { y: H * 0.74, col: "rgba(222, 210, 255, 0.34)", amp: 22, freq: 0.015, sp: -0.9, lw: 1.2 }
    ];
    for (var ti = 0; ti < traces.length; ti++) {
      var tr = traces[ti];
      ctx.strokeStyle = tr.col;
      ctx.lineWidth = tr.lw;
      ctx.beginPath();
      for (var tx = 0; tx <= W; tx += 12) {
        var tu = tx / W;
        var mod = 0.35 + 0.65 * Math.sin(tu * Math.PI * 1.1);
        var ty = tr.y + Math.sin(tx * tr.freq + phase * tr.sp) * tr.amp * mod;
        if (tx === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
    }

    /* 6. Mask strictly to solid heavy condensed CLIP STUDIO glyphs */
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(maskCanvas, 0, 0);

    /* 7. Crisp subtle outer rim edge highlight (exact Path2D contour) */
    if (wordmarkStrokePath) {
      ctx.globalCompositeOperation = "source-over";
      var rimGrad = ctx.createLinearGradient(0, H * 0.12, 0, H * 0.88);
      rimGrad.addColorStop(0.0, "rgba(220, 232, 255, 0.34)");
      rimGrad.addColorStop(0.55, "rgba(202, 216, 255, 0.22)");
      rimGrad.addColorStop(1.0, "rgba(228, 224, 255, 0.16)");
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 1.4;
      ctx.lineJoin = "round";
      ctx.stroke(wordmarkStrokePath);
    }

    ctx.restore();
  }

  function loop() {
    if (!running || !heroVisible || document.hidden) return;
    t += 0.018;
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
    buildWordmark();
    drawFrame(t);
    if (!reduced) start();
  }

  if (hero && !reduced) {
    hero.addEventListener("pointermove", function (ev) {
      var rect = hero.getBoundingClientRect();
      if (!rect.width) return;
      pointerX = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      if (lastMouseX >= 0) {
        pointerVel = Math.min(1, pointerVel + Math.abs(ev.clientX - lastMouseX) * 0.012);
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
