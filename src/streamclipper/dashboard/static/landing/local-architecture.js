/* local-architecture.js — Static boundary section hook (no continuous flashing timers).
 * Preserved as a dedicated module for dashboard test compatibility. */
"use strict";

function initLocalArchitecture() {
  var arch = document.getElementById("architecture");
  if (!arch) return;
  arch.dataset.ready = "true";
}
