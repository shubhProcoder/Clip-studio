/* studio-monitor.js — Interactive 5-Lane Multi-Signal Walkthrough (illustrative sample data).
 * Demonstrates how Clip Studio combines audio, chat velocity, shipped HUD checks,
 * FFmpeg static-screen filtering (YAVG < 0.4), and renormalized scoring.
 * Strictly DOM-safe: textContent, classList, and setAttribute only. */
"use strict";

function initStudioMonitor() {
  var wrapper = document.getElementById("lanes-wrapper");
  if (!wrapper) return;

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
  var candidateBox = document.getElementById("candidate-range-box");

  var SCENARIOS = {
    clutch: {
      timeBase: "00:42:18",
      audioData: [18, 22, 20, 26, 32, 28, 45, 68, 88, 96, 90, 72, 54, 38, 26, 22, 24, 20],
      chatData: [12, 14, 16, 20, 35, 48, 70, 92, 95, 82, 60, 40, 28, 22, 18, 16, 14, 12],
      qualityData: [80, 82, 84, 81, 86, 84, 88, 90, 86, 88, 84, 82, 80, 82, 84, 86, 82, 80],
      audioPeakText: "PEAK: +18 dB",
      chatPeakText: "UNIQUE SPIKE",
      qualityText: "DYNAMIC · PASS",
      hudEvent: "WASTED on screen (gta5)",
      reject: false,
      score: "SAMPLE 84",
      rangeLeft: "26%",
      rangeWidth: "56%",
      telemetryAt: function (p) {
        if (p < 0.28) {
          return {
            audio: "-16 dB (setup talk)",
            chat: "Baseline chat rate",
            hud: "No event triggered",
            quality: "PASS · Above 0.4 YAVG",
            decision: "SCANNING WINDOW",
            decClass: "tb-neutral"
          };
        }
        if (p < 0.74) {
          return {
            audio: "+18 dB above baseline",
            chat: "Active unique-viewer spike",
            hud: "WASTED on screen (gta5)",
            quality: "PASS · Above 0.4 YAVG",
            decision: "CANDIDATE · SAMPLE 84",
            decClass: "tb-accept"
          };
        }
        return {
          audio: "+6 dB (reaction tail)",
          chat: "Hype words elevated",
          hud: "Cooldown active (15 s)",
          quality: "PASS · Above 0.4 YAVG",
          decision: "REACTION KEPT",
          decClass: "tb-accept"
        };
      }
    },
    reaction: {
      timeBase: "01:14:05",
      audioData: [14, 18, 22, 20, 24, 30, 58, 94, 100, 88, 66, 42, 28, 24, 20, 18, 16, 14],
      chatData: [10, 12, 14, 18, 24, 42, 68, 86, 90, 78, 56, 36, 24, 18, 16, 14, 12, 10],
      qualityData: [72, 74, 78, 74, 79, 77, 82, 84, 79, 81, 78, 75, 74, 76, 78, 79, 76, 74],
      audioPeakText: "SCREAM: +25 dB",
      chatPeakText: "CHAT SURGE",
      qualityText: "DYNAMIC · PASS",
      hudEvent: "Big text burst (generic)",
      reject: false,
      score: "SAMPLE 79",
      rangeLeft: "32%",
      rangeWidth: "52%",
      telemetryAt: function (p) {
        if (p < 0.32) {
          return {
            audio: "-18 dB (quiet build)",
            chat: "Baseline chat rate",
            hud: "No event triggered",
            quality: "PASS · Above 0.4 YAVG",
            decision: "SCANNING WINDOW",
            decClass: "tb-neutral"
          };
        }
        return {
          audio: "+25 dB (scream cue)",
          chat: "Elevated unique users",
          hud: "Big text burst (generic)",
          quality: "PASS · Above 0.4 YAVG",
          decision: "CANDIDATE · SAMPLE 79",
          decClass: "tb-accept"
        };
      }
    },
    false_alarm: {
      timeBase: "01:58:30",
      audioData: [70, 72, 74, 70, 72, 74, 75, 77, 75, 73, 71, 70, 72, 74, 75, 73, 72, 70],
      chatData: [8, 10, 8, 10, 11, 10, 8, 10, 8, 9, 8, 10, 11, 10, 8, 9, 8, 10],
      qualityData: [10, 9, 12, 8, 10, 11, 9, 8, 10, 11, 8, 9, 10, 9, 8, 10, 9, 8],
      audioPeakText: "MUSIC: +14 dB",
      chatPeakText: "FLAT CHAT",
      qualityText: "STATIC · REJECT",
      hudEvent: "No HUD event detected",
      reject: true,
      score: "REJECTED",
      rangeLeft: "20%",
      rangeWidth: "60%",
      telemetryAt: function () {
        return {
          audio: "+14 dB (lobby music)",
          chat: "Flat unique activity",
          hud: "No event triggered",
          quality: "FAIL · >= 75% static (< 0.4)",
          decision: "REJECTED BY FILTER",
          decClass: "tb-reject"
        };
      }
    }
  };

  var activeScenario = SCENARIOS.clutch;

  function buildPath(data, w, h, isArea) {
    var step = w / (data.length - 1);
    var pts = data.map(function (val, idx) {
      return { x: idx * step, y: h - (val / 100) * (h * 0.86) };
    });
    var d = "M " + pts[0].x + " " + pts[0].y;
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1];
      var curr = pts[i];
      var cx1 = prev.x + (curr.x - prev.x) * 0.4;
      var cx2 = prev.x + (curr.x - prev.x) * 0.6;
      d += " C " + cx1 + " " + prev.y + ", " + cx2 + " " + curr.y + ", " + curr.x + " " + curr.y;
    }
    if (isArea) d += " L " + w + " " + h + " L 0 " + h + " Z";
    return d;
  }

  function updateAt(p) {
    var clamped = Math.max(0.02, Math.min(0.98, p));
    var pct = (clamped * 100).toFixed(2) + "%";
    if (playhead) playhead.style.left = pct;

    var secFrac = Math.round(clamped * 99);
    var fracStr = secFrac < 10 ? "0" + secFrac : String(secFrac);
    if (telTc) telTc.textContent = activeScenario.timeBase + "." + fracStr;
    if (playheadBadge) playheadBadge.textContent = activeScenario.timeBase;

    var snap = activeScenario.telemetryAt(clamped);
    if (telAudio) telAudio.textContent = snap.audio;
    if (telChat) telChat.textContent = snap.chat;
    if (telHud) telHud.textContent = snap.hud;
    if (telQuality) telQuality.textContent = snap.quality;
    if (telDecision) {
      telDecision.textContent = snap.decision;
      telDecision.className = "tb-val " + snap.decClass;
    }
  }

  function selectScenario(key) {
    var sc = SCENARIOS[key];
    if (!sc) return;
    activeScenario = sc;

    if (svgAudioArea) svgAudioArea.setAttribute("d", buildPath(sc.audioData, 1000, 70, true));
    if (svgAudioStroke) svgAudioStroke.setAttribute("d", buildPath(sc.audioData, 1000, 70, false));
    if (svgChatArea) svgChatArea.setAttribute("d", buildPath(sc.chatData, 1000, 70, true));
    if (svgChatStroke) svgChatStroke.setAttribute("d", buildPath(sc.chatData, 1000, 70, false));
    if (svgQualityArea) svgQualityArea.setAttribute("d", buildPath(sc.qualityData, 1000, 70, true));
    if (svgQualityStroke) svgQualityStroke.setAttribute("d", buildPath(sc.qualityData, 1000, 70, false));

    if (audioMarker) audioMarker.textContent = sc.audioPeakText;
    if (chatMarker) chatMarker.textContent = sc.chatPeakText;
    if (qualityMarker) qualityMarker.textContent = sc.qualityText;
    if (hudPillName) hudPillName.textContent = sc.hudEvent;
    if (hudPill) hudPill.classList.toggle("is-reject", sc.reject);
    if (crScoreBadge) crScoreBadge.textContent = sc.score;
    if (candidateBox) {
      candidateBox.style.left = sc.rangeLeft;
      candidateBox.style.width = sc.rangeWidth;
      candidateBox.classList.toggle("is-reject", sc.reject);
    }

    updateAt(0.55);
  }

  var buttons = [].slice.call(document.querySelectorAll(".sc-btn[data-scenario]"));
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) { b.classList.toggle("on", b === btn); });
      selectScenario(btn.dataset.scenario);
    });
  });

  var dragging = false;
  function scrub(ev) {
    var rect = wrapper.getBoundingClientRect();
    if (!rect.width) return;
    var clientX = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
    updateAt((clientX - rect.left) / rect.width);
  }

  wrapper.addEventListener("pointerdown", function (ev) {
    dragging = true;
    scrub(ev);
  });
  window.addEventListener("pointermove", function (ev) {
    if (dragging) scrub(ev);
  }, { passive: true });
  window.addEventListener("pointerup", function () { dragging = false; });

  selectScenario("clutch");
}
