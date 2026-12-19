/* Detect published app releases while the PWA is open. */
(function () {
  "use strict";

  const CHECK_INTERVAL_MS = 3 * 60 * 1000;
  const VERSION_META = 'meta[name="app-version"]';
  const currentVersion = document.querySelector(VERSION_META)?.content || "unknown";
  let updateAvailable = false;
  let checking = false;

  function createNotice(version) {
    if (document.getElementById("app-update-notice")) return;
    const notice = document.createElement("section");
    notice.id = "app-update-notice";
    notice.setAttribute("role", "status");
    notice.setAttribute("aria-live", "polite");
    notice.dir = "rtl";
    notice.innerHTML =
      '<div class="app-update-copy"><strong>עדכון חדש מוכן</strong><span>גרסה ' +
      String(version).replace(/[&<>"']/g, "") +
      ' זמינה להתקנה.</span></div>' +
      '<button type="button" id="app-update-reload">עדכן עכשיו</button>';
    document.body.appendChild(notice);
    notice.querySelector("#app-update-reload").addEventListener("click", function () {
      const refreshUrl = new URL(window.location.href);\n      refreshUrl.searchParams.set("app-refresh", String(Date.now()));\n      window.location.replace(refreshUrl.href);
    });
  }

  async function checkForUpdate() {
    if (checking || updateAvailable || document.visibilityState === "hidden") return;
    checking = true;
    try {
      const url = new URL("./index.html", window.location.href);
      url.searchParams.set("release-check", String(Date.now()));
      const response = await fetch(url.href, {
        cache: "no-store",
        credentials: "same-origin"
      });
      if (!response.ok) return;
      const html = await response.text();
      const parsed = new DOMParser().parseFromString(html, "text/html");
      const latestVersion = parsed.querySelector(VERSION_META)?.content;
      if (latestVersion && latestVersion !== currentVersion) {
        updateAvailable = true;
        createNotice(latestVersion);
      }
    } catch (error) {
      // Offline or temporary network errors should not interrupt the simulation.
    } finally {
      checking = false;
    }
  }

  window.setTimeout(checkForUpdate, 4000);
  window.setInterval(checkForUpdate, CHECK_INTERVAL_MS);
  window.addEventListener("focus", checkForUpdate);
  window.addEventListener("online", checkForUpdate);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") checkForUpdate();
  });
})();
