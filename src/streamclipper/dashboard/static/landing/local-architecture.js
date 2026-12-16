/* local-architecture.js — Animate the Local Privacy Architecture diagram:
 * Node-to-node data flow pulse (Source → Pipeline → Output). DOM-safe. */
"use strict";

function initLocalArchitecture() {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  var nodes = document.querySelectorAll(".ld-node");
  var arrows = document.querySelectorAll(".ld-arrow");
  if (!nodes.length) return;

  var step = 0;
  var intervalId = 0;

  function tick() {
    var totalSteps = nodes.length + arrows.length;
    var current = step % totalSteps;
    nodes.forEach(function (n, i) {
      n.classList.toggle("ld-pulse", current === i * 2);
    });
    arrows.forEach(function (a, i) {
      a.classList.toggle("ld-pulse", current === i * 2 + 1);
    });
    step++;
  }

  function start() {
    if (intervalId) return;
    intervalId = setInterval(tick, 600);
  }

  function stop() {
    if (!intervalId) return;
    clearInterval(intervalId);
    intervalId = 0;
  }

  /* Pause when off-screen */
  if ("IntersectionObserver" in window) {
    var section = document.getElementById("architecture");
    if (section) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            start();
          } else {
            stop();
          }
        });
      }, { threshold: 0.1 });
      io.observe(section);
      return;
    }
  }
  start();
}
