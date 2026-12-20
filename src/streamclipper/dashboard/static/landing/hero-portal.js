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
  var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  var W = 1440;
  var H = 600;
  var t = 1.1;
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
    /* 1. Deep sapphire-cobalt to luminous royal-violet base fill */
    var base = ctx.createLinearGradient(0, 0, W, H * 0.85);
    base.addColorStop(0.0, "rgba(26, 46, 152, 0.90)");
    base.addColorStop(0.28, "rgba(44, 68, 224, 0.88)");
    base.addColorStop(0.55, "rgba(92, 62, 232, 0.86)");
    base.addColorStop(0.82, "rgba(136, 78, 244, 0.84)");
    base.addColorStop(1.0, "rgba(164, 108, 250, 0.82)");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    /* 2. Diagonal billowing silk aurora ribbons (exact mockup feel!) */
    var ribbons = [
      { y: H * 0.34, tilt: 0.10, amp: 58, freq: 0.0034, sp: 0.65, thick: 170, c0: "rgba(32, 74, 242, 0.64)", c1: "rgba(146, 94, 252, 0.56)", rim: "rgba(176, 210, 255, 0.66)" },
      { y: H * 0.48, tilt: -0.08, amp: 68, freq: 0.0040, sp: -0.80, thick: 145, c0: "rgba(96, 148, 255, 0.58)", c1: "rgba(196, 130, 255, 0.66)", rim: "rgba(255, 255, 255, 0.72)" },
      { y: H * 0.62, tilt: 0.06, amp: 46, freq: 0.0049, sp: 0.55, thick: 130, c0: "rgba(54, 72, 238, 0.62)", c1: "rgba(154, 88, 248, 0.58)", rim: "rgba(220, 198, 255, 0.62)" },
    ];
    for (var wi = 0; wi < ribbons.length; wi++) {
      var rb = ribbons[wi];
      var rg = ctx.createLinearGradient(0, 0, W, H * 0.6);
      rg.addColorStop(0.0, rb.c0);
      rg.addColorStop(0.55, rb.c1);
      rg.addColorStop(1.0, rb.c0);
      ctx.fillStyle = rg;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 16) {
        var nx = x / W;
        var lift = Math.max(0, 1 - Math.abs(nx - pointerX) * 2.8) * pointerVel * 26;
        var wy =
          rb.y + (nx - 0.5) * H * rb.tilt +
          Math.sin(x * rb.freq + phase * rb.sp + wi * 2.1) * rb.amp +
          Math.cos(x * (rb.freq * 1.45) - phase * rb.sp * 0.6) * (rb.amp * 0.36) - lift;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      for (var bx = W; bx >= 0; bx -= 16) {
        var bnx = bx / W;
        var blift = Math.max(0, 1 - Math.abs(bnx - pointerX) * 2.8) * pointerVel * 26;
        var bwy =
          rb.y + rb.thick + (bnx - 0.5) * H * rb.tilt +
          Math.sin(bx * rb.freq + phase * rb.sp + wi * 2.1 + 0.9) * (rb.amp * 0.85) - blift;
        ctx.lineTo(bx, bwy);
      }
      ctx.closePath();
      ctx.fill();

      /* Soft luminous crest line */
      ctx.strokeStyle = rb.rim;
      ctx.lineWidth = wi === 1 ? 3.2 : 2.0;
      ctx.beginPath();
      for (var cx = 0; cx <= W; cx += 16) {
        var cnx = cx / W;
        var clift = Math.max(0, 1 - Math.abs(cnx - pointerX) * 2.8) * pointerVel * 26;
        var cwy =
          rb.y + (cnx - 0.5) * H * rb.tilt +
          Math.sin(cx * rb.freq + phase * rb.sp + wi * 2.1) * rb.amp +
          Math.cos(cx * (rb.freq * 1.45) - phase * rb.sp * 0.6) * (rb.amp * 0.36) - clift;
        if (cx === 0) ctx.moveTo(cx, cwy);
        else ctx.lineTo(cx, cwy);
      }
      ctx.stroke();
    }

    /* 3. Center-mirrored equalizer bursts on Left (CL) & Right (DIO) */
    var axisY = H * 0.56 + Math.sin(phase * 0.5) * 4;
    var step = 7;
    var count = Math.floor(W / step);
    for (var i = 0; i < count; i++) {
      var u = i / count;
      var g1 = Math.exp(-Math.pow((u - 0.19) / 0.085, 2));
      var g2 = Math.exp(-Math.pow((u - 0.80) / 0.085, 2));
      var g3 = Math.exp(-Math.pow((u - 0.09) / 0.06, 2));
      var g4 = Math.exp(-Math.pow((u - 0.90) / 0.06, 2));
      var env = 0.08 + 0.92 * Math.min(1, g1 + g2 + g3 * 0.65 + g4 * 0.65);
      var n1 = Math.abs(Math.sin(i * 0.55 + phase * 2.2));
      var n2 = 0.45 + 0.55 * hash(i * 0.71 + Math.floor(phase * 1.2) * 0.09);
      var prox = Math.max(0, 1 - Math.abs(u - pointerX) * 3.4);
      var amp = (18 + 205 * n1 * n2) * env + prox * (22 + pointerVel * 36);
      var alpha = 0.22 + 0.56 * env;
      ctx.fillStyle = "rgba(232, 240, 255, " + alpha.toFixed(2) + ")";
      ctx.fillRect(i * step, axisY - amp * 0.5, 2.8, amp);
    }

    /* 4. Fine horizontal sine oscilloscope traces */
    var traces = [
      { y: H * 0.22, col: "rgba(220, 232, 255, 0.48)", amp: 24, freq: 0.014, sp: 1.5, lw: 1.4 },
      { y: H * 0.74, col: "rgba(240, 224, 255, 0.52)", amp: 30, freq: 0.016, sp: -1.3, lw: 1.6 },
    ];
    for (var ti = 0; ti < traces.length; ti++) {
      var tr = traces[ti];
      ctx.strokeStyle = tr.col;
      ctx.lineWidth = tr.lw;
      ctx.beginPath();
      for (var tx = 0; tx <= W; tx += 12) {
        var tu = tx / W;
        var mod = 0.45 + 0.55 * Math.sin(tu * Math.PI * 1.2);
        var ty = tr.y + Math.sin(tx * tr.freq + phase * tr.sp) * tr.amp * mod;
        if (tx === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
    }

    /* 5. Mask cleanly to edge-to-edge tall condensed "CLIP STUDIO" letterforms */
    ctx.globalCompositeOperation = "destination-in";
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(1.06, 2.38);
    ctx.font = '600 198px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("CLIP STUDIO", 0, 0);
    ctx.restore();

    /* 6. Crisp translucent glass rim outline */
    ctx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(1.06, 2.38);
    ctx.font = '600 198px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.30)";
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
