/* StreamClipper "Tactile Editorial Studio" landing script.
 * Vendored libraries (pinned versions, exact gzipped sizes):
 *   - gsap@3.13.0 (gsap.min.js):              28,227 B gzipped (72,435 B raw)
 *   - gsap@3.13.0 (ScrollTrigger.min.js):     17,848 B gzipped (44,157 B raw)
 *   - gsap@3.13.0 (SplitText.min.js):          3,451 B gzipped ( 7,247 B raw)
 *   - lenis@1.1.20 (lenis.min.js):             3,988 B gzipped (14,242 B raw)
 *   - landing.js (this file):                   ~1.2 KB gzipped
 */
"use strict";

document.addEventListener("DOMContentLoaded", function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Mobile nav drawer ────────────────────────────────────────────── */
  var burger = document.getElementById("nav-burger");
  var drawer = document.getElementById("nav-drawer");
  if (burger && drawer) {
    burger.addEventListener("click", function () {
      var open = drawer.hidden;
      drawer.hidden = !open;
      burger.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        drawer.hidden = true;
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  var isLocalStudio = document.body.dataset.studio === "local";

  /* Mark portal entered when clicking Open Studio; on static/Vercel host route cleanly to #start */
  document.querySelectorAll("[data-open-studio]").forEach(function (el) {
    el.addEventListener("click", function (ev) {
      if (!isLocalStudio) {
        ev.preventDefault();
        var startEl = document.getElementById("start");
        if (startEl) {
          startEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
          var rail = startEl.querySelector(".cta-rail-log");
          if (rail) {
            rail.classList.add("is-highlighted");
            setTimeout(function () { rail.classList.remove("is-highlighted"); }, 1400);
          }
        }
        return;
      }
      try {
        sessionStorage.setItem("sc_entered", "1");
      } catch (e) {
        /* ignore private storage errors */
      }
    });
  });

  if (!isLocalStudio) {
    document.querySelectorAll(".nav-brand").forEach(function (brand) {
      brand.addEventListener("click", function (ev) {
        ev.preventDefault();
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      });
    });
  }

  var hasGsap = typeof window.gsap !== "undefined";
  var gsap = window.gsap;

  /* ── GSAP + Lenis setup ───────────────────────────────────────────── */
  if (!reduced && hasGsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(window.SplitText);

    /* Lenis smooth scroll synced to GSAP ticker (desktop / motion-enabled) */
    if (typeof window.Lenis !== "undefined") {
      var lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      if (window.ScrollTrigger) lenis.on("scroll", window.ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    /* Immediate masked rise on #hero-title */
    var runHeroReveal = function () {
      var title = document.getElementById("hero-title");
      if (title && window.SplitText) {
        var split = new window.SplitText(title, {
          type: "lines",
          linesClass: "line-inner",
          mask: "lines",
        });
        title.querySelectorAll(".line-inner-mask, [data-split-mask], .split-mask").forEach(function (m) {
          m.classList.add("line-mask");
        });
        gsap.from(split.lines, {
          yPercent: 105,
          duration: 0.7,
          stagger: 0.06,
          ease: "cubic-bezier(.22,1,.36,1)",
        });
      }

      gsap.from(".hero-sub, .hero-actions, .proof-chips", {
        y: 12,
        duration: 0.65,
        stagger: 0.06,
        delay: 0.08,
        ease: "power3.out",
      });
    };

    var fontsReady = Promise.race([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise(function (resolve) { setTimeout(resolve, 1000); }),
    ]);
    fontsReady.then(runHeroReveal);
  }

  /* ── Initialize modular interactive engines ───────────────────────── */
  if (typeof initHeroAcousticCanvas === "function") initHeroAcousticCanvas();
  if (typeof initStudioMonitor === "function") initStudioMonitor();
  if (typeof initPipelineScrub === "function") initPipelineScrub();
  if (typeof initCapabilitiesBento === "function") initCapabilitiesBento();
  if (typeof initLocalArchitecture === "function") initLocalArchitecture();

  /* ── Studio Monitor: clip data, switching, breakdown, and beam ──── */
  var MON_CLIPS = [
    {
      id: "clutch",
      score: 94,
      category: "Clutch",
      time: "00:42:18",
      profile: "FPS profile",
      words: ["NO", "WAY", "THAT", "HIT"],
      cam: { x: 0, y: 0 },
      game: { x: 0, y: 0 },
      peakRange: [0.33, 0.50],
      breakdown: { hook: 96, emotion: 95, pacing: 91, engagement: 94, story: 92, hud: 98 },
      bars: [22, 30, 26, 38, 45, 34, 52, 74, 88, 96, 100, 91, 82, 64, 48, 35, 28, 40, 32, 24, 29, 36, 42, 30],
      peaks: [8, 9, 10, 11],
      killFeed: "ELIMINATED · 1v4 CLUTCH",
    },
    {
      id: "reaction",
      score: 88,
      category: "Reaction",
      time: "01:14:05",
      profile: "FPS profile",
      words: ["WAIT", "DID", "YOU", "SEE"],
      cam: { x: 14, y: -8 },
      game: { x: -12, y: 6 },
      peakRange: [0.52, 0.68],
      breakdown: { hook: 88, emotion: 94, pacing: 84, engagement: 95, story: 85, hud: 82 },
      bars: [18, 22, 25, 28, 60, 84, 92, 78, 55, 42, 38, 44, 68, 90, 95, 86, 62, 40, 30, 25, 22, 26, 20, 18],
      peaks: [13, 14, 15],
      killFeed: "HEADSHOT · TRIPLE KILL",
    },
    {
      id: "comeback",
      score: 82,
      category: "Clutch",
      time: "02:03:51",
      profile: "FPS profile",
      words: ["ONE", "SHOT", "LEFT", "NOW"],
      cam: { x: 6, y: -4 },
      game: { x: -6, y: -8 },
      peakRange: [0.68, 0.84],
      breakdown: { hook: 85, emotion: 84, pacing: 88, engagement: 82, story: 91, hud: 86 },
      bars: [24, 28, 32, 36, 40, 48, 42, 38, 44, 50, 58, 66, 72, 85, 92, 88, 76, 80, 94, 82, 54, 36, 28, 22],
      peaks: [16, 17, 18, 19],
      killFeed: "ELIMINATED · FINAL CIRCLE",
    },
  ];

  var wfBars = document.getElementById("wf-bars");
  var wfTrack = document.getElementById("wf-track");
  var wfPlayhead = document.getElementById("wf-playhead");
  var monSection = document.getElementById("monitor");
  var monFrame = document.querySelector(".monitor-frame");
  var monScore = document.getElementById("mon-score");
  var monTc = document.getElementById("mon-tc");
  var monProfile = document.getElementById("mon-profile");
  var monPeakLabel = document.getElementById("wf-peak-label");
  var monCap = document.getElementById("mon-cap");
  var trackCam = document.getElementById("track-cam");
  var killFeed = document.getElementById("kill-feed");
  var killFeedText = killFeed ? killFeed.querySelector(".kf-text") : null;
  var monVideo = document.getElementById("mon-video");
  var vertVideo = document.getElementById("vert-video");
  var bdTitle = document.getElementById("bd-title");
  var bdCat = document.getElementById("bd-cat");
  var bdRows = document.getElementById("bd-rows");
  var picks = [].slice.call(document.querySelectorAll(".clip-pick"));

  var activeClip = MON_CLIPS[0];
  var wordIdx = 0;

  function renderBreakdown(clip) {
    if (bdTitle) bdTitle.textContent = "Signal breakdown";
    if (bdCat) bdCat.textContent = clip.category;
    if (!bdRows) return;
    bdRows.replaceChildren.apply(bdRows,
      Object.keys(clip.breakdown).map(function (k) {
        var val = clip.breakdown[k];
        var row = document.createElement("div");
        row.className = "bd-row";
        var lbl = document.createElement("span");
        lbl.className = "bd-label";
        lbl.textContent = k === "hud" ? "HUD event" : k;
        var bar = document.createElement("div");
        bar.className = "bd-bar";
        var fill = document.createElement("span");
        fill.className = "bd-fill";
        var norm = Math.max(0.08, Math.min(1, (val - 80) / 20));
        fill.style.transform = "scaleX(" + norm + ")";
        bar.appendChild(fill);
        var num = document.createElement("span");
        num.className = "bd-val";
        num.textContent = String(val);
        row.append(lbl, bar, num);
        return row;
      })
    );
  }

  function renderWords() {
    if (!monCap) return;
    monCap.replaceChildren.apply(monCap,
      activeClip.words.map(function (w, i) {
        var s = document.createElement("span");
        s.className = "cap-w" + (i === wordIdx % activeClip.words.length ? " active" : "");
        s.textContent = w;
        return s;
      })
    );
  }

  function selectClip(clip) {
    activeClip = clip;
    wordIdx = 0;
    picks.forEach(function (b) { b.classList.toggle("on", b.dataset.clip === clip.id); });
    if (monScore) monScore.textContent = "Score " + clip.score;
    if (monTc) monTc.textContent = clip.time + ":12";
    if (monProfile) monProfile.textContent = clip.profile;
    if (monPeakLabel) monPeakLabel.textContent = "Peak cluster \u00B7 " + clip.time;
    if (killFeedText) killFeedText.textContent = clip.killFeed;
    renderWords();
    renderBreakdown(clip);

    if (wfBars) {
      wfBars.replaceChildren.apply(wfBars,
        clip.bars.map(function (v, idx) {
          var bar = document.createElement("span");
          bar.className = "wf-bar" + (clip.peaks.indexOf(idx) >= 0 ? " peak" : "");
          bar.style.height = v + "%";
          return bar;
        })
      );
    }

    if (trackCam && !reduced && hasGsap) {
      gsap.to(trackCam, { x: clip.cam.x, y: clip.cam.y, duration: 0.45, ease: "power3.out" });
    }
  }

  picks.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var found = MON_CLIPS.filter(function (c) { return c.id === btn.dataset.clip; })[0];
      if (found) selectClip(found);
    });
  });
  if (picks.length) selectClip(MON_CLIPS[0]);

  /* Zero-404 media activation */
  var availMedia = new Set((document.body.dataset.media || "").split(",").filter(Boolean));
  function wireVideo(vid, allowVideo) {
    if (!vid) return false;
    if (availMedia.has("monitor-poster.jpg") && vid.dataset.poster) {
      vid.poster = vid.dataset.poster;
    }
    if (!allowVideo) return false;
    var wired = false;
    vid.querySelectorAll("source[data-src]").forEach(function (s) {
      var fname = (s.dataset.src || "").split("/").pop();
      if (availMedia.has(fname)) {
        s.src = s.dataset.src;
        wired = true;
      }
    });
    return wired;
  }

  var hasMainVideo = wireVideo(monVideo, true);
  var hasVertVideo = wireVideo(vertVideo, true);

  /* Video lifecycle */
  var videoLoaded = false;
  if (monVideo && hasMainVideo) {
    monVideo.addEventListener("loadedmetadata", function () {
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
    if (reduced) {
      monVideo.pause();
      if (vertVideo) vertVideo.pause();
    } else if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              if (!videoLoaded) {
                videoLoaded = true;
                monVideo.load();
                if (vertVideo && hasVertVideo) vertVideo.load();
              }
              monVideo.play().catch(function () {});
              if (vertVideo && hasVertVideo) vertVideo.play().catch(function () {});
            } else {
              monVideo.pause();
              if (vertVideo && hasVertVideo) vertVideo.pause();
            }
          });
        },
        { threshold: 0.15 }
      );
      vio.observe(monVideo);
    }
  }

  /* Refresh ScrollTrigger once fonts finish loading */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }

  if (reduced || !hasGsap) return;

  /* Beat-synced caption cycle */
  setInterval(function () {
    wordIdx = (wordIdx + 1) % activeClip.words.length;
    if (monCap) {
      [].slice.call(monCap.children).forEach(function (el, i) {
        el.classList.toggle("active", i === wordIdx);
      });
    }
  }, 540);

  /* SMPTE timecode counter (60fps) */
  if (monTc) {
    var tcBase = { h: 0, m: 42, s: 18, f: 0 };
    gsap.ticker.add(function () {
      tcBase.f++;
      if (tcBase.f >= 60) { tcBase.f = 0; tcBase.s++; }
      if (tcBase.s >= 60) { tcBase.s = 0; tcBase.m++; }
      if (tcBase.m >= 60) { tcBase.m = 0; tcBase.h++; }
      var pad = function (n) { return n < 10 ? "0" + n : String(n); };
      monTc.textContent = pad(tcBase.h) + ":" + pad(tcBase.m) + ":" + pad(tcBase.s) + ":" + pad(tcBase.f);
    });
  }

  /* Waveform playhead sweep */
  if (wfPlayhead && wfTrack) {
    var phState = { p: 0.05 };
    var fallbackTween = gsap.to(phState, {
      p: 0.95,
      duration: 6,
      repeat: -1,
      ease: "none",
    });
    window.__scPlayhead = phState;

    gsap.ticker.add(function () {
      var progress = phState.p;
      if (monVideo && monVideo.readyState >= 2 && monVideo.duration > 0) {
        if (!fallbackTween.paused()) fallbackTween.pause();
        progress = (monVideo.currentTime % monVideo.duration) / monVideo.duration;
      }
      var w = wfTrack.clientWidth || 1;
      wfPlayhead.style.transform = "translateX(" + (progress * w) + "px)";
    });
  }

  /* Desktop-only ScrollTrigger pin set piece */
  if (window.ScrollTrigger && window.innerWidth >= 768) {
    var tlPin = gsap.timeline({
      scrollTrigger: {
        trigger: "#monitor",
        start: "top 96px",
        end: "+=120%",
        pin: true,
        scrub: 0.6,
      },
    });
    tlPin
      .to("#frame-source", { scale: 0.85, duration: 1, ease: "none" }, 0)
      .to("#frame-vertical", { scale: 1.12, duration: 1, ease: "none" }, 0);
  }

  /* Pipeline cards active highlight on hover */
  var pipeCards = [].slice.call(document.querySelectorAll(".pipe-card"));
  pipeCards.forEach(function (card) {
    card.addEventListener("mouseenter", function () {
      pipeCards.forEach(function (c) { c.classList.toggle("is-active", c === card); });
    });
  });

  /* Caption visual chips step animation */
  var pvChips = [].slice.call(document.querySelectorAll(".pv-caption .pc-chip"));
  if (pvChips.length) {
    var chipStep = 1;
    setInterval(function () {
      chipStep = (chipStep + 1) % pvChips.length;
      pvChips.forEach(function (el, idx) { el.classList.toggle("active", idx === chipStep); });
    }, 520);
  }
});
