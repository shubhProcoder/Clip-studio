/* capabilities-bento.js — Interactive reframe layout preview & caption style highlight.
 * Uses accurate preset names matching src/streamclipper/captions/styles.py:
 *   bold-pop, comic-burst, minimal-clean
 * Pauses word-cycle interval automatically when off-screen, tab hidden, or reduced-motion. */
"use strict";

function initCapabilitiesBento() {
  var capStage = document.getElementById("bento-cap-stage");
  var styleBtns = [].slice.call(document.querySelectorAll(".style-pill[data-cap-style]"));
  if (capStage && styleBtns.length) {
    styleBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        styleBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("on", active);
          b.setAttribute("aria-selected", String(active));
        });
        capStage.dataset.style = btn.dataset.capStyle;
      });
    });
  }

  var reframeWire = document.getElementById("bento-reframe-wire");
  var reframeTitle = document.getElementById("reframe-title");
  var reframeDesc = document.getElementById("reframe-desc");
  var reframeChips = [].slice.call(document.querySelectorAll(".br-chip[data-reframe-mode]"));

  var MODE_COPY = {
    split: {
      title: "Split 9:16 (facecam top, game bottom)",
      desc: "MediaPipe + Haar cascade detection fused with persistent border geometry. Falls back cleanly to full gameplay when no facecam is found."
    },
    face: {
      title: "Face focus (full-frame speaker crop)",
      desc: "Centres tightly on the detected streamer webcam for reactions, talking moments, and --content talk interviews."
    },
    gameplay: {
      title: "Gameplay only (full 9:16 centre crop)",
      desc: "Uses the full vertical frame for gameplay whenever no facecam is present or when you choose gameplay-first framing."
    }
  };

  if (reframeWire && reframeChips.length) {
    reframeChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var mode = chip.dataset.reframeMode;
        reframeChips.forEach(function (c) { c.classList.toggle("on", c === chip); });
        reframeWire.dataset.mode = mode;
        var info = MODE_COPY[mode];
        if (info && reframeTitle) reframeTitle.textContent = info.title;
        if (info && reframeDesc) reframeDesc.textContent = info.desc;
      });
    });
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !capStage) return;

  var words = [].slice.call(capStage.querySelectorAll(".bc-word"));
  if (!words.length) return;

  var idx = 1;
  var timerId = 0;
  var inView = false;

  function tick() {
    idx = (idx + 1) % words.length;
    words.forEach(function (w, i) {
      w.classList.toggle("on", i === idx);
    });
  }

  function start() {
    if (timerId || !inView || document.hidden) return;
    timerId = setInterval(tick, 680);
  }

  function stop() {
    if (!timerId) return;
    clearInterval(timerId);
    timerId = 0;
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      });
    }, { threshold: 0.2 });
    io.observe(capStage);
  } else {
    inView = true;
    start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (inView) start();
  });
}
