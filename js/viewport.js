/* Keep Safari browser mode aligned with the actually visible viewport. */
(function () {
  "use strict";

  const standaloneMedia = window.matchMedia &&
    window.matchMedia("(display-mode: standalone)").matches;
  const isStandalone = standaloneMedia || window.navigator.standalone === true;

  if (isStandalone) return;

  const root = document.documentElement;
  const viewport = window.visualViewport;

  root.classList.add("safari-browser-mode");

  function updateVisibleViewport() {
    const height = viewport ? viewport.height : window.innerHeight;
    const top = viewport ? viewport.offsetTop : 0;

    root.style.setProperty("--safari-visible-height", Math.max(1, height) + "px");
    root.style.setProperty("--safari-visible-top", Math.max(0, top) + "px");
  }

  updateVisibleViewport();

  if (viewport) {
    viewport.addEventListener("resize", updateVisibleViewport, { passive: true });
    viewport.addEventListener("scroll", updateVisibleViewport, { passive: true });
  }
  window.addEventListener("resize", updateVisibleViewport, { passive: true });
  window.addEventListener("orientationchange", updateVisibleViewport, { passive: true });
})();