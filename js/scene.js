/* Interactive 3D viewport: drag to orbit, pinch or use +/- to zoom. */
(function () {
  "use strict";

  function createScene(workspace) {
    if (!window.THREE) {
      console.error("Three.js לא נטען. בדוק את חיבור האינטרנט.");
      return null;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f14);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    const target = new THREE.Vector3(0, 0, 0);
    let radius = 6;
    let azimuth = Math.PI / 4;
    let elevation = Math.PI / 3.2;

    function updateCamera() {
      elevation = Math.max(0.12, Math.min(Math.PI - 0.12, elevation));
      camera.position.set(
        target.x + radius * Math.sin(elevation) * Math.sin(azimuth),
        target.y + radius * Math.cos(elevation),
        target.z + radius * Math.sin(elevation) * Math.cos(azimuth)
      );
      camera.lookAt(target);
    }

    const canvas = document.createElement("canvas");
    canvas.id = "simulation-canvas";
    canvas.setAttribute("aria-label", "אזור תצוגה תלת ממדי. גרור לסיבוב וצבוט להגדלה.");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    workspace.prepend(canvas);

    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambient);
    const light = new THREE.DirectionalLight(0xffffff, 1.0);
    light.position.set(4, 7, 5);
    scene.add(light);

    const grid = new THREE.GridHelper(12, 24, 0x47749b, 0x263746);
    grid.position.y = -0.85;
    scene.add(grid);

    const axes = new THREE.AxesHelper(1.8);
    scene.add(axes);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.4, 1.4),
      [
        new THREE.MeshStandardMaterial({ color: 0x3988d8, roughness: 0.42 }),
        new THREE.MeshStandardMaterial({ color: 0x3988d8, roughness: 0.42 }),
        new THREE.MeshStandardMaterial({ color: 0x56a5ef, roughness: 0.42 }),
        new THREE.MeshStandardMaterial({ color: 0x245b91, roughness: 0.42 }),
        new THREE.MeshStandardMaterial({ color: 0x3988d8, roughness: 0.42 }),
        new THREE.MeshStandardMaterial({ color: 0x3988d8, roughness: 0.42 })
      ]
    );
    scene.add(cube);
    updateCamera();

    const rotationButton = workspace.querySelector("#rotation-toggle");
    const zoomIn = workspace.querySelector("#zoom-in");
    const zoomOut = workspace.querySelector("#zoom-out");
    let rotationEnabled = true;

    function setRotation(enabled) {
      rotationEnabled = enabled;
      if (!rotationButton) return;
      rotationButton.textContent = enabled ? "עצור סיבוב" : "הפעל סיבוב";
      rotationButton.setAttribute("aria-label", enabled ? "עצור את סיבוב הקובייה" : "הפעל את סיבוב הקובייה");
      rotationButton.setAttribute("aria-pressed", String(!enabled));
    }
    if (rotationButton) rotationButton.addEventListener("click", () => setRotation(!rotationEnabled));

    function zoom(factor) {
      radius = Math.max(2.4, Math.min(18, radius * factor));
      updateCamera();
    }
    if (zoomIn) zoomIn.addEventListener("click", () => zoom(0.82));
    if (zoomOut) zoomOut.addEventListener("click", () => zoom(1.22));

    const pointers = new Map();
    let lastX = 0, lastY = 0, lastPinch = 0;
    canvas.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      canvas.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        lastX = event.clientX;
        lastY = event.clientY;
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        lastPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!pointers.has(event.pointerId)) return;
      event.preventDefault();
      const previous = pointers.get(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        azimuth -= (event.clientX - previous.x) * 0.008;
        elevation -= (event.clientY - previous.y) * 0.008;
        updateCamera();
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinch > 0 && distance > 0) zoom(lastPinch / distance);
        lastPinch = distance;
      }
    });
    function endPointer(event) {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) lastPinch = 0;
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("lostpointercapture", endPointer);
    canvas.addEventListener("wheel", (event) => {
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
    resize();

    let animationFrame = 0;
    function animate() {
      animationFrame = window.requestAnimationFrame(animate);
      if (rotationEnabled && pointers.size === 0) {
        cube.rotation.x += 0.006;
        cube.rotation.y += 0.008;
      }
      renderer.render(scene, camera);
    }
    animate();

    return {
      scene, camera, renderer,
      dispose() {
        window.cancelAnimationFrame(animationFrame);
        window.removeEventListener("resize", resize);
        cube.geometry.dispose();
        cube.material.forEach(material => material.dispose());
        grid.geometry.dispose();
        grid.material.dispose();
        axes.geometry.dispose();
        renderer.dispose();
        canvas.remove();
      }
    };
  }

  window.SimulationScene = { create: createScene };
})();
