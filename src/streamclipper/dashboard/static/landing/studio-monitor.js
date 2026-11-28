/* studio-monitor.js — Interactive Studio Monitor & Multi-Signal Intelligence Engine.
   Coordinates:
   1. Multi-signal 5-lane synchronized timeline with interactive scrubber playhead
   2. Real-time telemetry HUD readout (Loudness, Chat velocity, HUD OCR, Motion Quality)
   3. Scenario switches (1v4 Clutch, Reaction Scream, False Alarm Rejected)
   4. Caustic monitor reflection angle drift.
   DOM-safe: all updates use textContent, classList, and setAttribute. */
"use strict";

function initStudioMonitor() {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── 1. Caustic refraction on monitor frame ──────────────────────── */
  var monFrame = document.querySelector(".monitor-frame");
  if (monFrame && !reduced) {
    var angle = 0;
    var rafId = 0;
    var visible = true;

    var animateCaustic = function () {
      if (!visible) return;
      angle = (angle + 0.08) % 360;
      monFrame.style.setProperty("--caustic-angle", angle + "deg");
      rafId = requestAnimationFrame(animateCaustic);
    };

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            visible = true;
            animateCaustic();
          } else {
            visible = false;
            cancelAnimationFrame(rafId);
          }
        });
      }, { threshold: 0.05 });
      io.observe(monFrame);
    } else {
      animateCaustic();
    }
  }

  /* ── 2. Multi-Signal Intelligence Timeline Engine ───────────────── */
  var timelineWrapper = document.getElementById("lanes-wrapper");
  var playhead = document.getElementById("timeline-playhead");
  var playheadBadge = document.getElementById("playhead-badge");
  var telTc = document.getElementById("tel-tc");
  var telAudio = document.getElementById("tel-audio");
  var telChat = document.getElementById("tel-chat");
  var telHud = document.getElementById("tel-hud");
  var telQuality = document.getElementById("tel-quality");
  var telDecision = document.getElementById("tel-decision");

  var svgAudioArea = document.getElementById("svg-audio-area");
  var svgAudioStroke = document.getElementById("svg-audio-stroke");
  var svgChatArea = document.getElementById("svg-chat-area");
  var svgChatStroke = document.getElementById("svg-chat-stroke");
  var svgQualityArea = document.getElementById("svg-quality-area");
  var svgQualityStroke = document.getElementById("svg-quality-stroke");

  var audioMarker = document.getElementById("audio-marker-tag");
  var chatMarker = document.getElementById("chat-marker-tag");
  var qualityMarker = document.getElementById("quality-marker-tag");
  var hudPill = document.getElementById("hud-pill-active");
  var hudPillName = document.getElementById("hud-pill-name");
  var crScoreBadge = document.getElementById("cr-score-badge");
  var candidateRangeBox = document.getElementById("candidate-range-box");

  if (!timelineWrapper) return;

  /* Scenario telemetry dataset */
  var SCENARIOS = {
    clutch: {
      timeBase: "00:42:18",
      audioData: [18, 22, 20, 26, 32, 28, 45, 68, 88, 98, 92, 74, 55, 38, 26, 22, 25, 20],
      chatData:  [12, 14, 16, 20, 35, 48, 72, 94, 98, 86, 64, 42, 28, 22, 18, 16, 14, 12],
      qualityData: [84, 86, 88, 85, 90, 88, 92, 94, 90, 92, 88, 85, 84, 86, 88, 90, 85, 84],
      audioPeakText: "PAYOFF PEAK: +18.4 dB",
      chatPeakText: "VELOCITY: 84 MSGS/S (92% UNIQUE)",
      qualityText: "HIGH DYNAMICS: PASS (Δ 0.82)",
      hudEvent: "ELIMINATED · 1v4 CLUTCH",
      score: "SCORE 94",
      decisionText: "CANDIDATE ACCEPTED · 94",
      decisionClass: "tb-accept",
      rangeLeft: "28%",
      rangeWidth: "56%",
      telemetryAt: function (p) {
        if (p < 0.25) {
          return {
            audio: "-18.2 dB (Voice Setup)",
            chat: "18 msgs/s · Normal Activity",
            hud: "GAMEPLAY · IN_COMBAT",
            quality: "PASS · High Dynamics (Δ 0.84)",
            decision: "ANALYZING STREAM",
            decClass: "tb-neutral"
          };
        } else if (p < 0.75) {
          return {
            audio: "+18.4 dB (CLUTCH PAYOFF PEAK)",
            chat: "84 msgs/s · 92% Unique Viewers",
            hud: "ELIMINATED · 1v4 CLUTCH (Conf 0.98)",
            quality: "PASS · High Dynamics (Δ 0.92)",
            decision: "CANDIDATE ACCEPTED · 94",
            decClass: "tb-accept"
          };
        } else {
          return {
            audio: "-12.0 dB (Voice Reaction)",
            chat: "54 msgs/s · Hype Words Active",
            hud: "ROUND_WON · DEFUSE_COMPLETE",
            quality: "PASS · High Dynamics (Δ 0.85)",
            decision: "REACTION ARCHIVED",
            decClass: "tb-accept"
          };
        }
      }
    },
    reaction: {
      timeBase: "01:14:05",
      audioData: [14, 18, 22, 20, 24, 30, 60, 96, 100, 90, 68, 44, 30, 24, 20, 18, 16, 14],
      chatData:  [10, 12, 14, 18, 24, 40, 65, 88, 92, 80, 58, 36, 24, 18, 16, 14, 12, 10],
      qualityData: [75, 78, 80, 76, 82, 80, 84, 86, 82, 84, 80, 78, 76, 78, 80, 82, 78, 76],
      audioPeakText: "SCREAM TRIGGER: +24.8 dB",
      chatPeakText: "VELOCITY: 68 MSGS/S (HYPE EXPLOSION)",
      qualityText: "MOTION DYNAMICS: PASS (Δ 0.76)",
      hudEvent: "HEADSHOT · TRIPLE KILL",
      score: "SCORE 88",
      decisionText: "CANDIDATE ACCEPTED · 88",
      decisionClass: "tb-accept",
      rangeLeft: "35%",
      rangeWidth: "50%",
      telemetryAt: function (p) {
        if (p < 0.35) {
          return {
            audio: "-20.4 dB (Tension Setup)",
            chat: "14 msgs/s · Ambient Chat",
            hud: "GAMEPLAY · IN_SIGHT",
            quality: "PASS · Dynamic (Δ 0.78)",
            decision: "ANALYZING STREAM",
            decClass: "tb-neutral"
          };
        } else if (p < 0.70) {
          return {
            audio: "+24.8 dB (SCREAM PAYOFF PEAK)",
            chat: "68 msgs/s · 'lmfao', 'dead', 'no way'",
            hud: "HEADSHOT · TRIPLE KILL",
            quality: "PASS · Face Movement Shift (Δ 0.84)",
            decision: "CANDIDATE ACCEPTED · 88",
            decClass: "tb-accept"
          };
        } else {
          return {
            audio: "-14.6 dB (Laugh Reaction)",
            chat: "42 msgs/s · Emote Spam",
            hud: "REACTION_WINDOW",
            quality: "PASS · Dynamic (Δ 0.76)",
            decision: "CANDIDATE ARCHIVED",
            decClass: "tb-accept"
          };
        }
      }
    },
    false_alarm: {
      timeBase: "01:58:30",
      audioData: [70, 72, 74, 70, 72, 74, 76, 78, 76, 74, 72, 70, 72, 74, 76, 74, 72, 70],
      chatData:  [8, 10, 8, 10, 12, 10, 8, 10, 8, 10, 8, 10, 12, 10, 8, 10, 8, 10],
      qualityData: [12, 10, 14, 8, 10, 12, 10, 8, 10, 12, 8, 10, 12, 10, 8, 10, 12, 10],
      audioPeakText: "LOUD LOBBY MUSIC: +14.2 dB",
      chatPeakText: "VELOCITY: 10 MSGS/S (IDLE CHAT)",
      qualityText: "STATIC SCREEN DETECTED: FAIL (Δ 0.08)",
      hudEvent: "MENU_INVENTORY_LOBBY",
      score: "SCORE 24 (REJECTED)",
      decisionText: "REJECTED BY QUALITY FILTER · 24",
      decisionClass: "tb-reject",
      rangeLeft: "20%",
      rangeWidth: "60%",
      telemetryAt: function () {
        return {
          audio: "+14.2 dB (Lobby Soundtrack)",
          chat: "10 msgs/s · Flat Activity",
          hud: "STATIC_MENU · NO IN-GAME EVENT",
          quality: "FAIL · 86% Static Screen (Δ 0.08 < 0.40)",
          decision: "REJECTED BY QUALITY FILTER · 24",
          decClass: "tb-reject"
        };
      }
    }
  };

  var activeScenarioKey = "clutch";
  var activeScenario = SCENARIOS.clutch;

  function generateSvgPath(data, w, h, isArea) {
    var step = w / (data.length - 1);
    var points = data.map(function (val, idx) {
      var x = idx * step;
      var y = h - (val / 100) * (h * 0.88);
      return { x: x, y: y };
    });

    var d = "M " + points[0].x + " " + points[0].y;
    for (var i = 1; i < points.length; i++) {
      var prev = points[i - 1];
      var curr = points[i];
      var cp1x = prev.x + (curr.x - prev.x) * 0.4;
      var cp1y = prev.y;
      var cp2x = prev.x + (curr.x - prev.x) * 0.6;
      var cp2y = curr.y;
      d += " C " + cp1x + " " + cp1y + ", " + cp2x + " " + cp2y + ", " + curr.x + " " + curr.y;
    }

    if (isArea) {
      d += " L " + w + " " + h + " L 0 " + h + " Z";
    }
    return d;
  }

  function renderScenario(key) {
    var sc = SCENARIOS[key];
    if (!sc) return;
    activeScenarioKey = key;
    activeScenario = sc;

    var w = 1000;
    var h = 70;

    if (svgAudioArea) svgAudioArea.setAttribute("d", generateSvgPath(sc.audioData, w, h, true));
    if (svgAudioStroke) svgAudioStroke.setAttribute("d", generateSvgPath(sc.audioData, w, h, false));

    if (svgChatArea) svgChatArea.setAttribute("d", generateSvgPath(sc.chatData, w, h, true));
    if (svgChatStroke) svgChatStroke.setAttribute("d", generateSvgPath(sc.chatData, w, h, false));

    if (svgQualityArea) svgQualityArea.setAttribute("d", generateSvgPath(sc.qualityData, w, h, true));
    if (svgQualityStroke) svgQualityStroke.setAttribute("d", generateSvgPath(sc.qualityData, w, h, false));

    if (audioMarker) audioMarker.textContent = sc.audioPeakText;
    if (chatMarker) chatMarker.textContent = sc.chatPeakText;
    if (qualityMarker) qualityMarker.textContent = sc.qualityText;
    if (hudPillName) hudPillName.textContent = sc.hudEvent;
    if (crScoreBadge) crScoreBadge.textContent = sc.score;

    if (candidateRangeBox) {
      candidateRangeBox.style.left = sc.rangeLeft;
      candidateRangeBox.style.width = sc.rangeWidth;
    }

    updateTelemetry(0.55);
  }

  function updateTelemetry(progress) {
    var p = Math.max(0, Math.min(1, progress));
    var telem = activeScenario.telemetryAt(p);

    var seconds = Math.floor(p * 20);
    var subSec = Math.floor((p * 20 - seconds) * 60);
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };

    if (telTc) telTc.textContent = activeScenario.timeBase + "." + pad(seconds);
    if (playheadBadge) playheadBadge.textContent = activeScenario.timeBase + "." + pad(seconds);
    if (telAudio) telAudio.textContent = telem.audio;
    if (telChat) telChat.textContent = telem.chat;
    if (telHud) telHud.textContent = telem.hud;
    if (telQuality) telQuality.textContent = telem.quality;

    if (telDecision) {
      telDecision.textContent = telem.decision;
      telDecision.className = "tb-val " + (telem.decClass || "tb-accept");
    }

    if (playhead) {
      playhead.style.left = (p * 100) + "%";
    }
  }

  /* Scrubber mouse / touch events */
  function onPointerMove(e) {
    var rect = timelineWrapper.getBoundingClientRect();
    var clientX = e.clientX;
    if (e.touches && e.touches.length) {
      clientX = e.touches[0].clientX;
    }
    var p = (clientX - rect.left) / rect.width;
    updateTelemetry(p);
  }

  timelineWrapper.addEventListener("mousemove", onPointerMove);
  timelineWrapper.addEventListener("touchmove", onPointerMove);

  /* Scenario switch buttons */
  var scenarioBtns = document.querySelectorAll(".sc-btn[data-scenario]");
  scenarioBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      scenarioBtns.forEach(function (b) { b.classList.toggle("on", b === btn); });
      renderScenario(btn.dataset.scenario);
    });
  });

  /* Initial render */
  renderScenario("clutch");

  /* ── 3. CLI Command Pill Click to Copy ───────────────────────────── */
  var cliPill = document.getElementById("hero-cli-pill");
  var copiedBadge = document.getElementById("cli-copied-badge");
  if (cliPill) {
    cliPill.addEventListener("click", function () {
      var cmd = "streamclipper clip-stream --url <stream>";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).catch(function () {});
      }
      if (copiedBadge) {
        copiedBadge.classList.add("show");
        setTimeout(function () {
          copiedBadge.classList.remove("show");
        }, 2000);
      }
    });
  }
}
