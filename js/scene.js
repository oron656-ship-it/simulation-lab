/* Simulation Lab - Scene Engine
   Restored complete scene module. */
(function () {
  "use strict";

  function createScene(workspace) {
    const THREE = window.THREE;
    if (!THREE) throw new Error("Three.js לא נטען");
    if (!workspace) throw new Error("אזור העבודה לא נמצא");
    if (!window.SimulationAxes || typeof window.SimulationAxes.create !== "function") {
      throw new Error("js/axes.js לא נטען לפני js/scene.js");
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f14);

    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    const initialCamera = new THREE.Vector3(3, 3, 5);
    camera.position.copy(initialCamera);
    camera.lookAt(0, 0, 0);

    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    workspace.prepend(canvas);

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const light = new THREE.DirectionalLight(0xffffff, 1.4);
    light.position.set(5, 8, 6);
    scene.add(light);

    const grid = new THREE.GridHelper(20, 20, 0x526477, 0x263746);
    scene.add(grid);

    const axes = window.SimulationAxes.create(THREE);
    scene.add(axes);

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const materials = [0xff5555, 0x55cc77, 0x5599ff, 0xffcc55, 0xbb77ff, 0x55cccc]
      .map(function (color) {
        return new THREE.MeshStandardMaterial({ color, metalness: 0.2, roughness: 0.42 });
      });
    const cube = new THREE.Mesh(geometry, materials);
    cube.position.y = 0.5;
    scene.add(cube);

    const target = new THREE.Vector3(0, 0, 0);
    let radius = initialCamera.length();
    let theta = Math.atan2(initialCamera.x, initialCamera.z);
    let phi = Math.acos(initialCamera.y / radius);
    let rotating = true;
    let running = true;
    let lastTime = 0;
    const pointers = new Map();
    let previousX = 0;
    let previousY = 0;
    let previousDistance = 0;

    function updateCamera() {
      phi = Math.max(0.15, Math.min(Math.PI - 0.15, phi));
      radius = Math.max(2, Math.min(14, radius));
      camera.position.set(
        target.x + radius * Math.sin(phi) * Math.sin(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(target);
    }

    function resize() {
      const width = Math.max(1, workspace.clientWidth);
      const height = Math.max(1, workspace.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    function onPointerDown(event) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        previousX = event.clientX;
        previousY = event.clientY;
      } else if (pointers.size === 2) {
        const p = Array.from(pointers.values());
        previousDistance = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      }
      try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
    }

    function onPointerMove(event) {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size === 1) {
        theta -= (event.clientX - previousX) * 0.008;
        phi -= (event.clientY - previousY) * 0.008;
        previousX = event.clientX;
        previousY = event.clientY;
        updateCamera();
      } else if (pointers.size === 2) {
        const p = Array.from(pointers.values());
        const distance = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        if (previousDistance > 0 && distance > 0) {
          radius *= previousDistance / distance;
          updateCamera();
        }
        previousDistance = distance;
      }
    }

    function onPointerUp(event) {
      pointers.delete(event.pointerId);
      previousDistance = 0;
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const rotationButton = document.getElementById("rotation-toggle");
    function onRotationClick() {
      rotating = !rotating;
      if (rotationButton) {
        rotationButton.textContent = rotating ? "עצור סיבוב" : "המשך סיבוב";
        rotationButton.setAttribute("aria-pressed", String(!rotating));
      }
    }
    if (rotationButton) rotationButton.addEventListener("click", onRotationClick);

    const balanceButton = document.getElementById("balance-toggle");
    function onBalanceClick() {
      cube.rotation.set(0, 0, 0);
      theta = Math.atan2(initialCamera.x, initialCamera.z);
      phi = Math.acos(initialCamera.y / initialCamera.length());
      radius = initialCamera.length();
      updateCamera();
      if (balanceButton) {
        balanceButton.textContent = "הקובייה מאוזנת";
        window.setTimeout(function () {
          balanceButton.textContent = "איזון הקובייה";
        }, 1200);
      }
    }
    if (balanceButton) balanceButton.addEventListener("click", onBalanceClick);

    function animate(time) {
      if (!running) return;
      window.requestAnimationFrame(animate);
      const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      if (rotating) {
        cube.rotation.y += delta * 0.55;
        cube.rotation.x += delta * 0.18;
      }
      renderer.render(scene, camera);
    }

    resize();
    updateCamera();
    window.addEventListener("resize", resize);
    window.requestAnimationFrame(animate);

    return {
      scene: scene,
      camera: camera,
      renderer: renderer,
      cube: cube,
      axes: axes,
      dispose: function () {
        running = false;
        window.removeEventListener("resize", resize);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        if (rotationButton) rotationButton.removeEventListener("click", onRotationClick);
        if (balanceButton) balanceButton.removeEventListener("click", onBalanceClick);
        geometry.dispose();
        materials.forEach(function (material) { material.dispose(); });
        axes.userData.dispose();
        renderer.dispose();
        if (canvas.parentNode === workspace) workspace.removeChild(canvas);
      }
    };
  }

  window.SimulationScene = { create: createScene };
})();
