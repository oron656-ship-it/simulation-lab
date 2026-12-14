/* Three.js scene setup. Exposes a small API for the app shell. */
(function () {
  "use strict";

  function createScene(workspace) {
    if (!window.THREE) {
      console.error("Three.js לא נטען. בדוק את חיבור האינטרנט.");
      return null;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f14);

    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.set(3, 3, 5);
    camera.lookAt(0, 0, 0);

    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    workspace.prepend(canvas);

    // ---- Touch input: pointer tracking ----
    const title = workspace.querySelector("h1");
    const originalTitle = title ? title.textContent : "";
    const activePointers = new Map();

    // Camera orbit state: starts from the current camera position
    const orbitTarget = new THREE.Vector3(0, 0, 0);
    const startOffset = camera.position.clone().sub(orbitTarget);
    let orbitRadius = startOffset.length();
    const MIN_RADIUS = 2;
    const MAX_RADIUS = 12;
    let orbitYaw = Math.atan2(startOffset.x, startOffset.z);
    let orbitPitch = Math.asin(startOffset.y / orbitRadius);
    const ORBIT_SPEED = 0.005;
    const MAX_PITCH = Math.PI / 2 - 0.05;

    // Places the camera on a sphere around the target, using yaw, pitch and radius
    function updateCamera() {
      const cosPitch = Math.cos(orbitPitch);
      camera.position.set(
        orbitTarget.x + orbitRadius * cosPitch * Math.sin(orbitYaw),
        orbitTarget.y + orbitRadius * Math.sin(orbitPitch),
        orbitTarget.z + orbitRadius * cosPitch * Math.cos(orbitYaw)
      );
      camera.lookAt(orbitTarget);
    }
    updateCamera();

    function showTouchStatus() {
      if (!title) return;
      if (activePointers.size === 0) {
        title.textContent = originalTitle;
      } else {
        title.textContent = "מגע: " + activePointers.size + " אצבע/אצבעות";
      }
    }

    canvas.addEventListener("pointerdown", function (event) {
      canvas.setPointerCapture(event.pointerId);
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      showTouchStatus();