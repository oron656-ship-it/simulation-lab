/* Application entry point. */
(function () {
  "use strict";

  function startApplication() {
    const workspace = document.getElementById("workspace");
    if (!workspace) {
      console.error("לא נמצא אזור העבודה.");
      return;
    }

    if (window.SimulationUI) {
      window.SimulationUI.initialize();
    }

    if (window.SimulationScene) {
      window.simulationScene = window.SimulationScene.create(workspace);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApplication, { once: true });
  } else {
    startApplication();
  }
})();
