/* pipeline-scrub.js — Interactive 5-stage pipeline highlight & lightweight scroll progress bar.
 * Zero scroll-jacking, zero pin: true, zero external GSAP dependency required. */
"use strict";

function initPipelineScrub() {
  var section = document.getElementById("workflow");
  var fill = document.getElementById("pipeline-playhead-fill");
  var items = [].slice.call(document.querySelectorAll(".pipe-card[data-stage]"));
  if (!section || !items.length) return;

  function setActive(index) {
    items.forEach(function (el, i) {
      el.classList.toggle("is-active", i === index);
    });
    if (fill) {
      var ratio = (index + 1) / items.length;
      fill.style.transform = "scaleY(" + ratio.toFixed(3) + ")";
    }
  }

  items.forEach(function (item, idx) {
    item.addEventListener("mouseenter", function () { setActive(idx); });
    item.addEventListener("click", function () { setActive(idx); });
  });

  setActive(0);
}
