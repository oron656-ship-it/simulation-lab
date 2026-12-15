/* Three.js scene setup. Exposes a small API for the app shell.
   World axes are created in js/axes.js (window.SimulationAxes). */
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

    // ---- Camera orbit and pinch zoom for iPhone ----
    const orbitTarget = new THREE.Vector3(0, 0, 0);
    let cameraRadius = camera.position.distanceTo(orbitTarget);
    let cameraTheta = Math.atan2(camera.position.x, camera.position.z);
    let cameraPhi = Math.acos(camera.position.y / cameraRadius);

    function updateCamera() {
      cameraPhi = Math.max(0.15, Math.min(Math.PI - 0.15, cameraPhi));
      cameraRadius = Math.max(2.0, Math.min(14, cameraRadius));
      camera.position.set(
        orbit