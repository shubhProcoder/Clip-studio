/* hero-portal.js — Live Kinetic CLIP STUDIO Waveform Canvas + Adaptive Pill Navbar
 * Renders smooth 60fps cobalt-to-violet fluid silk waves, acoustic hairline bars,
 * and oscilloscope traces masked cleanly inside tall "CLIP STUDIO" display type via
 * Canvas globalCompositeOperation = "destination-in" (zero <foreignObject>, zero ctx.filter).
 * Auto-pauses via IntersectionObserver when scrolled out of view or tab hidden,
 * and renders a single crisp static frame under prefers-reduced-motion: reduce. */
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
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var W = 1440;
  var H = 540;
  var t = 0.8;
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

  function drawFrame(phase) {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    /* 1. Rich cobalt-to-orchid base fill inside the letterforms */
    var base = ctx.createLinearGradient(0, 0, W, H);
    base.addColorStop(0.0, "rgba(28, 52, 168, 0.88)");
    base.addColorStop(0.32, "rgba(56, 78, 224, 0.86)");
    base.addColorStop(0.68, "rgba(110, 66, 236, 0.86)");
    base.addColorStop(1.0, "rgba(154, 92, 248, 0.84)");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    /* 2. Luminous flowing silk wave ribbons with bright specular crests */
    var waves = [
      { y: H * 0.28, amp: 54, freq: 0.0038, sp: 0.85, c0: "rgba(92, 166, 255, 0.56)", c1: "rgba(152, 108, 255, 0.52)", crest: "rgba(218, 236, 255, 0.72)" },
      { y: H * 0.48, amp: 66, freq: 0.0048, sp: -1.05, c0: "rgba(68, 118, 255, 0.62)", c1: "rgba(182, 120, 255, 0.60)", crest: "rgba(255, 255, 255, 0.78)" },
      { y: H * 0.66, amp: 50, freq: 0.0062, sp: 0.75, c0: "rgba(38, 76, 238, 0.68)", c1: "rgba(132, 74, 246, 0.64)", crest: "rgba(196, 180, 255, 0.55)" },
    ];
    for (var wi = 0; wi < waves.length; wi++) {
      var wv = waves[wi];
      var wg = ctx.createLinearGradient(0, 0, W, 0);
      wg.addColorStop(0, wv.c0);
      wg.addColorStop(1, wv.c1);
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 16) {
        var nx = x / W;
        var lift = Math.max(0, 1 - Math.abs(nx - pointerX) * 2.8) * pointerVel * 28;
        var dy =
          Math.sin(x * wv.freq + phase * wv.sp + wi * 1.9) * wv.amp +
          Math.cos(x * (wv.freq * 1.55) - phase * wv.sp * 0.65) * (wv.amp * 0.42);
        ctx.lineTo(x, wv.y + dy - lift);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      /* Soft luminous crest ribbon tracing each silk wave */
      ctx.strokeStyle = wv.crest;
      ctx.lineWidth = wi === 1 ? 2.6 : 1.8;
      ctx.beginPath();
      for (var cx = 0; cx <= W; cx += 16) {
        var cnx = cx / W;
        var clift = Math.max(0, 1 - Math.abs(cnx - pointerX) * 2.8) * pointerVel * 28;
        var cdy =
          Math.sin(cx * wv.freq + phase * wv.sp + wi * 1.9) * wv.amp +
          Math.cos(cx * (wv.freq * 1.55) - phase * wv.sp * 0.65) * (wv.amp * 0.42);
        if (cx === 0) ctx.moveTo(cx, wv.y + cdy - clift);
        else ctx.lineTo(cx, wv.y + cdy - clift);
      }
      ctx.stroke();
    }

    /* 3. Center-mirrored acoustic spectrum bursts across the full wordmark */
    var axisY = H * 0.50 + Math.sin(phase * 0.55) * 4;
    var step = 6;
    var count = Math.floor(W / step);
    for (var i = 0; i < count; i++) {
      var u = i / count;
      var burstL = Math.exp(-Math.pow((u - 0.22) / 0.10, 2));
      var burstC = Math.exp(-Math.pow((u - 0.50) / 0.14, 2));
      var burstR = Math.exp(-Math.pow((u - 0.78) / 0.10, 2));
      var env = 0.22 + 0.78 * Math.min(1, burstL * 0.95 + burstC * 0.8 + burstR * 0.95 + 0.18);
      var n1 = Math.sin(i * 0.46 + phase * 2.6) * 0.5 + 0.5;
      var n2 = hash(i * 0.71 + Math.floor(phase * 1.3) * 0.09);
      var prox = Math.max(0, 1 - Math.abs(u - pointerX) * 3.4);
      var amp = (24 + 215 * n1 * (0.42 + 0.58 * n2)) * env + prox * (28 + pointerVel * 42);
      var alpha = 0.26 + 0.54 * env;
      ctx.fillStyle = i % 2 === 0
        ? "rgba(232, 242, 255, " + alpha.toFixed(2) + ")"
        : "rgba(214, 198, 255, " + (alpha * 0.82).toFixed(2) + ")";
      ctx.fillRect(i * step, axisY - amp * 0.5, 2.4, amp);
    }

    /* 4. Crisp dual oscilloscope traces */
    var traces = [
      { col: "rgba(255, 255, 255, 0.84)", amp: 34, freq: 0.012, sp: 1.85, lw: 2.2 },
      { col: "rgba(182, 218, 255, 0.62)", amp: 20, freq: 0.020, sp: -1.45, lw: 1.5 },
    ];
    for (var ti = 0; ti < traces.length; ti++) {
      var tr = traces[ti];
      ctx.strokeStyle = tr.col;
      ctx.lineWidth = tr.lw;
      ctx.beginPath();
      for (var tx = 0; tx <= W; tx += 12) {
        var tu = tx / W;
        var mod = 0.38 + 0.62 * Math.sin(tu * Math.PI);
        var ty = axisY + Math.sin(tx * tr.freq + phase * tr.sp) * tr.amp * mod;
        if (tx === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
    }

    /* 5. Mask cleanly to edge-to-edge tall "CLIP STUDIO" letterforms */
    ctx.globalCompositeOperation = "destination-in";
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(1.06, 2.08);
    ctx.font = '600 198px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("CLIP STUDIO", 0, 0);
    ctx.restore();

    /* 6. Razor-thin luminous rim stroke on top */
    ctx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(1.06, 2.08);
    ctx.font = '600 198px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 1.2;
    ctx.strokeText("CLIP STUDIO", 0, 0);
    ctx.restore();

    ctx.restore();
  }

  function loop() {
    if (!running || !heroVisible || document.hidden) return;
    t += 0.024;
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
