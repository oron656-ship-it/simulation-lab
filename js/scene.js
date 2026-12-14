/* Reliable 3D viewport controls for touch and pointer devices. */
(function () {
  "use strict";

  function createScene(workspace) {
    if (!window.THREE) {
      console.error("Three.js לא נטען. בדוק חיבור לאינטרנט ונסה לרענן.");
      return null;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f14);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 250);
    const target = new THREE.Vector3(0, 0, 0);
    let radius = 7;
    let azimuth = Math.PI / 4;
    let elevation = Math.PI / 3;

    function updateCamera() {
      elevation = Math.max(0.12, Math.min(Math.PI - 0.12, elevation));
      camera.position.set(
        target.x + radius * Math.sin(elevation) * Math.sin(azimuth),
        target.y + radius * Math.cos(elevation),
        target.z + radius * Math.sin(elevation) * Math.cos(azimuth)
      );
      camera.lookAt(target);
      canvas.dataset.cameraRadius = radius.toFixed(3);
      canvas.dataset.cameraAzimuth = azimuth.toFixed(3);
      canvas.dataset.cameraElevation = elevation.toFixed(3);
    }

    const canvas = document.createElement("canvas");
    canvas.id = "simulation-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "תצוגה תלת ממדית. גרירה באצבע מסובבת את המבט; צביטה משנה גודל.");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    workspace.prepend(canvas);
    canvas.dataset.sceneReady = "true";

    scene.add(new THREE.HemisphereLight(0xdcecff, 0x253344, 1.15));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const grid = new THREE.GridHelper(20, 40, 0x9bcfff, 0x607f9d);
    grid.position.y = -0.76;
    grid.material.transparent = true;
    grid.material.opacity = 0.92;
    canvas.dataset.gridVisible = "true";
    scene.add(grid);

    const axes = new THREE.AxesHelper(2.2);
    scene.add(axes);
    canvas.dataset.axesVisible = "true";

    const materials = [
      0x3988d8, 0x3988d8, 0x65b5ff,
      0x245b91, 0x3988d8, 0x3988d8
    ].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.08 }));
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), materials);
    scene.add(cube);
    updateCamera();

    const rotationButton = workspace.querySelector("#rotation-toggle");
    const zoomIn = workspace.querySelector("#zoom-in");
    const zoomOut = workspace.querySelector("#zoom-out");
    let rotationEnabled = true;

    function setRotation(enabled) {
      rotationEnabled = Boolean(enabled);
      if (!rotationButton) return;
      rotationButton.textContent = rotationEnabled ? "עצור סיבוב" : "הפעל סיבוב";
      rotationButton.setAttribute("aria-label", rotationEnabled ? "עצור את סיבוב הקובייה" : "הפעל את סיבוב הקובייה");
      rotationButton.setAttribute("aria-pressed", String(!rotationEnabled));
    }
    if (rotationButton) {
      rotationButton.addEventListener("click", () => setRotation(!rotationEnabled));
      setRotation(true);
    }

    function zoom(factor) {
      radius = Math.max(2.5, Math.min(24, radius * factor));
      updateCamera();
    }
    if (zoomIn) zoomIn.addEventListener("click", () => zoom(0.82));
    if (zoomOut) zoomOut.addEventListener("click", () => zoom(1.22));

    const activePointers = new Map();
    let previousPinchDistance = 0;

    function distanceBetweenTwoPointers() {
      const points = Array.from(activePointers.values());
      return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
    }

    canvas.addEventListener("pointerdown", event => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
      if (activePointers.size === 2) previousPinchDistance = distanceBetweenTwoPointers();
    }, { passive: false });

    canvas.addEventListener("pointermove", event => {
      if (!activePointers.has(event.pointerId)) return;
      event.preventDefault();
      const previous = activePointers.get(event.pointerId);
      const current = { x: event.clientX, y: event.clientY };
      activePointers.set(event.pointerId, current);

      if (activePointers.size === 1) {
        azimuth -= (current.x - previous.x) * 0.009;
        elevation -= (current.y - previous.y) * 0.009;
        updateCamera();
      } else if (activePointers.size >= 2) {
        const nextDistance = distanceBetweenTwoPointers();
        if (previousPinchDistance > 0 && nextDistance > 0) {
          zoom(previousPinchDistance / nextDistance);
        }
        previousPinchDistance = nextDistance;
      }
    }, { passive: false });

    function releasePointer(event) {
      activePointers.delete(event.pointerId);
      previousPinchDistance = activePointers.size === 2 ? distanceBetweenTwoPointers() : 0;
    }
    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("lostpointercapture", releasePointer);

    canvas.addEventListener("wheel", event => {
      event.preventDefault();
      zoom(event.deltaY > 0 ? 1.08 : 0.92);
    }, { passive: false });

    function resize() {
      const width = Math.max(workspace.clientWidth, 1);
      const height = Math.max(workspace.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
    resize();

    let animationFrame = 0;
    function animate() {
      animationFrame = window.requestAnimationFrame(animate);
      if (rotationEnabled && activePointers.size === 0) {
        cube.rotation.x += 0.005;
        cube.rotation.y += 0.007;
      }
      renderer.render(scene, camera);
    }
    animate();

    return {
      scene, camera, renderer,
      dispose() {
        window.cancelAnimationFrame(animationFrame);
        window.removeEventListener("resize", resize);
        window.removeEventListener("orientationchange", resize);
        if (window.visualViewport) window.visualViewport.removeEventListener("resize", resize);
        cube.geometry.dispose();
        materials.forEach(material => material.dispose());
        grid.geometry.dispose();
        if (Array.isArray(grid.material)) grid.material.forEach(m => m.dispose());
        else grid.material.dispose();
        axes.geometry.dispose();
        renderer.dispose();
        canvas.remove();
      }
    };
  }

  window.SimulationScene = { create: createScene };
})();