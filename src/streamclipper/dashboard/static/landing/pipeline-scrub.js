/* pipeline-scrub.js — GSAP ScrollTrigger continuous vertical cobalt playhead
 * scrubbing down the left rail of the 4-stage pipeline section,
 * plus the export ring gauge animation. DOM-safe. */
"use strict";

function initPipelineScrub() {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  if (typeof window.gsap === "undefined" || !window.ScrollTrigger) return;

  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  var playheadFill = document.getElementById("pipeline-playhead-fill");
  var ringFg = document.querySelector(".pv-ring-fg");
  var pctLabel = document.querySelector(".pv-pct");
  var pipeCards = document.querySelectorAll(".pipe-card");
  var pipeSection = document.getElementById("workflow");
  if (!pipeSection) return;

  /* Playhead fill scrub: 0% → 100% height across the pipeline section */
  if (playheadFill) {
    gsap.fromTo(playheadFill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: pipeSection,
          start: "top 80%",
          end: "bottom 20%",
          scrub: 0.4,
        },
      }
    );
  }

  /* Activate each pipeline card as it enters the viewport on scroll */
  if (pipeCards.length) {
    pipeCards.forEach(function (card) {
      window.ScrollTrigger.create({
        trigger: card,
        start: "top 70%",
        end: "bottom 35%",
        onEnter: function () { activateCard(card); },
        onEnterBack: function () { activateCard(card); },
      });
    });
  }

  function activateCard(card) {
    pipeCards.forEach(function (c) {
      c.classList.toggle("is-active", c === card);
    });
  }

  /* Export ring gauge: animate stroke-dashoffset from full → 0 */
  if (ringFg) {
    var circumference = 2 * Math.PI * 36; /* r=36, circumference ≈ 226.2 */
    ringFg.style.strokeDasharray = circumference;
    ringFg.style.strokeDashoffset = circumference;

    var exportCard = document.querySelector('[data-stage="export"]');
    if (exportCard) {
      gsap.to(ringFg, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: exportCard,
          start: "top 75%",
          end: "top 25%",
          scrub: 0.5,
          onUpdate: function (self) {
            if (pctLabel) {
              pctLabel.textContent = Math.round(self.progress * 100) + "%";
            }
          },
        },
      });
    }
  }
}

