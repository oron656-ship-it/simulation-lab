/* Simulation Lab — interactive 3D workspace */
(function () {
  "use strict";

  function createScene(workspace) {
    if (!window.THREE) {
      console.error("Three.js לא נטען. בדוק את חיבור האינטרנט.");
      return null;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f14);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    let cameraDistance = 6;
    camera.position.set(0, 3.2, cameraDistance);
    camera.lookAt(0, 0, 0);

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", "משטח תלת־ממדי. גרור כדי לסובב את הקובייה וצבוט כדי לשנות זום.");
    canvas.style.touchAction = "none";
    canvas.style.pointerEvents = "auto";

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    workspace.prepend(canvas);

    const rotationButton = workspace.querySelector("#rotation-toggle");
    if (!rotationButton) {
      console.error("לא נמצא כפתור עצירת הסיבוב.");
      renderer.dispose();
      return null;
    }

    let rotationEnabled = true;
    function updateRotationButton() {
      rotationButton.textContent = rotationEnabled ? "עצור סיבוב" : "הפעל סיבוב";
      rotationButton.setAttribute("aria-label", rotationEnabled ? "עצור את סיבוב הקובייה" : "הפעל את סיבוב הקובייה");
      rotationButton.setAttribute("aria-pressed", String(!rotationEnabled));
    }
    function toggleRotation() {
      rotationEnabled = !rotationEnabled;
      updateRotationButton();
    }
    updateRotationButton();
    rotationButton.addEventListener("click", toggleRotation);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const light = new THREE.DirectionalLight(0xffffff, 1.0);
    light.position.set(4, 6, 5);
    scene.add(light);

    // Visible ground grid, viewed from an elevated camera angle.
    const grid = new THREE.GridHelper(20, 40, 0x527da3, 0x30465d);
    grid.position.y = -0.85;
    grid.material.transparent = true;
    grid.material.opacity = 0.8;
    scene.add(grid);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x3a8eef, roughness: 0.55, metalness: 0.08 })
    );
    scene.add(cube);

    // One-finger drag rotates the model; two-finger pinch zooms the camera.
    const pointers = new Map();
    let previousPoint = null;
    let previousPinchDistance = 0;

    function distanceBetween(a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    function onPointerDown(event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      previousPoint = { x: event.clientX, y: event.clientY };
      if (pointers.size === 2) {
        const pair = Array.from(pointers.values());
        previousPinchDistance = distanceBetween(pair[0], pair[1]);
      }
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
      }
    }

    function onPointerMove(event) {
      if (!pointers.has(event.pointerId)) return;
      event.preventDefault();
      const oldPoint = pointers.get(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size >= 2) {
        const pair = Array.from(pointers.values());
        const nextDistance = distanceBetween(pair[0], pair[1]);
        if (previousPinchDistance > 0 && nextDistance > 0) {
          cameraDistance *= previousPinchDistance / nextDistance;
          cameraDistance = Math.max(2.5, Math.min(14, cameraDistance));
          camera.position.set(0, cameraDistance * 0.48, cameraDistance);
          camera.lookAt(0, 0, 0);
        }
        previousPinchDistance = nextDistance;
        previousPoint = null;
        return;
      }

      if (oldPoint) {
        const dx = event.clientX - oldPoint.x;
        const dy = event.clientY - oldPoint.y;
        cube.rotation.y += dx * 0.012;
        cube.rotation.x += dy * 0.012;
      }
      previousPoint = { x: event.clientX, y: event.clientY };
    }

    function onPointerUp(event) {
      pointers.delete(event.pointerId);
      previousPinchDistance = 0;
      previousPoint = null;
    }

    function onWheel(event) {
      event.preventDefault();
      cameraDistance *= Math.exp(event.deltaY * 0.001);
      cameraDistance = Math.max(2.5, Math.min(14, cameraDistance));
      camera.position.set(0, cameraDistance * 0.48, cameraDistance);
      camera.lookAt(0, 0, 0);
    }

    canvas.addEventListener("pointerdown", onPointerDown, { passive: false });
    canvas.addEventListener("pointermove", onPointerMove, { passive: false });
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    function resize() {
      const width = Math.max(workspace.clientWidth, 1);
      const height = Math.max(workspace.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    resize();

    let animationFrame = 0;
    function animate() {
      animationFrame = window.requestAnimationFrame(animate);
      if (rotationEnabled) {
        cube.rotation.x += 0.008;
        cube.rotation.y += 0.012;
      }
      renderer.render(scene, camera);
    }
    animate();

    return {
      scene: scene,
      camera: camera,
      renderer: renderer,
      dispose: function () {
        window.cancelAnimationFrame(animationFrame);
        window.removeEventListener("resize", resize);
        rotationButton.removeEventListener("click", toggleRotation);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        canvas.removeEventListener("wheel", onWheel);
        cube.geometry.dispose();
        cube.material.dispose();
        grid.geometry.dispose();
        grid.material.dispose();
        renderer.dispose();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
  }

  window.SimulationScene = { create: createScene };
})();
