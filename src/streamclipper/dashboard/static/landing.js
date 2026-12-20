/* Clip Studio landing controller — zero external libraries, no HTML string injection, strict CSP. */
"use strict";

document.addEventListener("DOMContentLoaded", function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isLocalStudio = document.body.dataset.studio === "local";

  /* ── Local vs. Static Host CTA Behaviour ───────────────────────────── */
  if (isLocalStudio) {
    document.querySelectorAll("[data-primary-cta]").forEach(function (el) {
      el.setAttribute("href", "/#/home");
      var lbl = el.querySelector("[data-cta-label]");
      if (lbl) lbl.textContent = "Open Studio";
      el.addEventListener("click", function () {
        try {
          sessionStorage.setItem("sc_entered", "1");
        } catch (e) {
          /* ignore private storage errors */
        }
      });
    });
    document.querySelectorAll("[data-local-link]").forEach(function (el) {
      el.hidden = false;
    });
  } else {
    document.querySelectorAll("[data-primary-cta]").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        var target = document.getElementById("start");
        if (!target) return;
        ev.preventDefault();
        target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        var box = target.querySelector(".install-box");
        if (box) {
          box.classList.add("is-highlighted");
          setTimeout(function () { box.classList.remove("is-highlighted"); }, 1400);
        }
      });
    });
  }

  /* ── Mobile Navigation Drawer ─────────────────────────────────────── */
  var navToggle = document.getElementById("nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var open = mobileNav.hidden;
      mobileNav.hidden = !open;
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.hidden = true;
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ── Accessible Outputs Explorer Tabs ─────────────────────────────── */
  var outTabs = [].slice.call(document.querySelectorAll("[data-out-tab]"));
  var outPanels = [].slice.call(document.querySelectorAll("[data-out-panel]"));

  function activateOutTab(key, focusTab) {
    outTabs.forEach(function (tab) {
      var active = tab.dataset.outTab === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    outPanels.forEach(function (panel) {
      var active = panel.dataset.outPanel === key;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
  }

  if (outTabs.length) {
    outTabs.forEach(function (tab, idx) {
      tab.tabIndex = idx === 0 ? 0 : -1;
      tab.addEventListener("click", function () {
        activateOutTab(tab.dataset.outTab, false);
      });
      tab.addEventListener("keydown", function (ev) {
        var next = -1;
        if (ev.key === "ArrowDown" || ev.key === "ArrowRight") next = (idx + 1) % outTabs.length;
        else if (ev.key === "ArrowUp" || ev.key === "ArrowLeft") next = (idx - 1 + outTabs.length) % outTabs.length;
        else if (ev.key === "Home") next = 0;
        else if (ev.key === "End") next = outTabs.length - 1;
        if (next >= 0) {
          ev.preventDefault();
          activateOutTab(outTabs[next].dataset.outTab, true);
        }
      });
    });
  }

  /* ── Copy Install Command ─────────────────────────────────────────── */
  var copyBtn = document.getElementById("copy-cmd-btn");
  var copyLabel = document.getElementById("copy-cmd-label");
  var installCmd = document.getElementById("install-cmd");
  if (copyBtn && copyLabel && installCmd) {
    copyBtn.addEventListener("click", function () {
      var text = installCmd.textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyLabel.textContent = "Copied";
          setTimeout(function () { copyLabel.textContent = "Copy"; }, 1800);
        }).catch(function () {
          copyLabel.textContent = "Select text";
          setTimeout(function () { copyLabel.textContent = "Copy"; }, 1800);
        });
      }
    });
  }

  /* ── Initialize Modular Landing Controllers ───────────────────────── */
  if (typeof initHeroHeader === "function") initHeroHeader();
  if (typeof initStudioMonitor === "function") initStudioMonitor();
  if (typeof initPipelineScrub === "function") initPipelineScrub();
  if (typeof initCapabilitiesBento === "function") initCapabilitiesBento();
  if (typeof initLocalArchitecture === "function") initLocalArchitecture();
});
