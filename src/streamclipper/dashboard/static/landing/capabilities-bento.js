/* capabilities-bento.js — Interactive bento grid:
 * 1. Caption style pills (Bold Pop / Comic Burst / Clean Mono) live-update preview
 * 2. Reframe mode chips (Split / Full / Speaker) live-morph the layout wireframe
 * DOM-safe: all updates use classList and dataset. */
"use strict";

function initCapabilitiesBento() {
  /* ── Caption Style Switcher ──────────────────────────────────────── */
  var capStage = document.getElementById("bento-cap-stage");
  var styleBtns = document.querySelectorAll(".style-pill[data-cap-style]");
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

  /* ── Reframe Mode Switcher ───────────────────────────────────────── */
  var reframeWire = document.getElementById("bento-reframe-wire");
  var reframeChips = document.querySelectorAll(".br-chip[data-reframe-mode]");
  if (reframeWire && reframeChips.length) {
    reframeChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        reframeChips.forEach(function (c) {
          c.classList.toggle("on", c === chip);
        });
        reframeWire.dataset.mode = chip.dataset.reframeMode;
      });
    });
  }

  /* ── Beat-synced caption word cycle (bento preview) ──────────────── */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && capStage) {
    var words = capStage.querySelectorAll(".bc-word");
    if (words.length) {
      var idx = 1;
      setInterval(function () {
        idx = (idx + 1) % words.length;
        words.forEach(function (w, i) {
          w.classList.toggle("on", i === idx);
        });
      }, 620);
    }
  }
}

