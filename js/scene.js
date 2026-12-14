/* Three.js scene setup with lightweight, dependency-free orbit controls. */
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
    const target = new THREE.Vector3(0, 0, 0);
    let cameraRadius = 4;
    let cameraTheta = 0;
    let cameraPhi = Math.PI / 2;

    function updateCamera() {
      cameraPhi = Math.max(0.15, Math.min(Math.PI - 0.15, cameraPhi));
      cameraRadius = Math.max(1.8, Math.min(12, cameraRadius));
      camera.position.set(
        target.x + cameraRadius * Math.sin(cameraPhi) * Math.sin(cameraTheta),
        target.y + cameraRadius * Math.cos(cameraPhi),
        target.z + cameraRadius * Math.sin(cameraPhi) * Math.cos(cameraTheta)
      );
      camera.lookAt(target);
    }
    updateCamera();

    const canvas = document.createElement("canvas");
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
    function toggleRotation() {
      rotationEnabled = !rotationEnabled;
      rotationButton.textContent = rotationEnabled ? "עצור סיבוב" : "הפעל סיבוב";
      rotationButton.setAttribute(
        "aria-label",
        rotationEnabled ? "עצור את סיבוב הקובייה" : "הפעל את סיבוב הקובייה"
      );
      rotationButton.setAttribute("aria-pressed", String(!rotationEnabled));
    }
    rotationButton.addEventListener("click", toggleRotation);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    const light = new THREE.DirectionalLight(0xffffff, 0.8);
    light.position.set(3, 4, 5);
    scene.add(light);

    // Subtle ground grid gives the 3D workspace a stable spatial reference.
    const grid = new THREE.GridHelper(20, 40, 0x36516b, 0x1d2a38);
    grid.position.y = -0.8;
    grid.material.transparent = true;
    grid.material.opacity = 0.38;
    scene.add(grid);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x3a8eef })
    );
    scene.add(cube);

    // Drag with one finger/mouse to orbit; pinch or wheel to zoom.
    const activePointers = new Map();
    let lastPointer = null;
    let lastPinchDistance = 0;

    function pointerDown(event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      lastPointer = { x: event.clientX, y: event.clientY };
      if (activePointers.size === 2) {
        const points = Array.from(activePointers.values());
        lastPinchDistance = Math.hypot(
          points[0].x - points[1].x,
          points[0].y - points[1].y
        );
      }
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    }

    function pointerMove(event) {
      if (!activePointers.has(event.pointerId)) return;
      const previous = activePointers.get(event.pointerId);
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (activePointers.size >= 2) {
        const points = Array.from(activePointers.values());
        const distance = Math.hypot(
          points[0].x - points[1].x,
          points[0].y - points[1].y
        );
        if (lastPinchDistance > 0 && distance > 0) {
          cameraRadius *= lastPinchDistance / distance;
          updateCamera();
        }
        lastPinchDistance = distance;
        lastPointer = null;
        return;
      }

      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;
      cameraTheta -= dx * 0.008;
      cameraPhi -= dy * 0.008;
      updateCamera();
      lastPointer = { x: event.clientX, y: event.clientY };
    }

    function pointerUp(event) {
      activePointers.delete(event.pointerId);
      lastPinchDistance = 0;
      lastPointer = null;
      if (activePointers.size === 1) {
        const remaining = Array.from(activePointers.values())[0];
        lastPointer = { x: remaining.x, y: remaining.y };
      }
    }

    function wheelZoom(event) {
      event.preventDefault();
      cameraRadius *= Math.exp(event.deltaY * 0.001);
      updateCamera();
    }

    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);
    canvas.addEventListener("wheel", wheelZoom, { passive: false });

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
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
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
        canvas.removeEventListener("pointerdown", pointerDown);
        canvas.removeEventListener("pointermove", pointerMove);
        canvas.removeEventListener("pointerup", pointerUp);
        canvas.removeEventListener("pointercancel", pointerUp);
        canvas.removeEventListener("wheel", wheelZoom);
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
