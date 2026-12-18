/* Simulation Lab - Scene Engine
   Restored complete scene module. Includes a temporary on-screen camera readout for debugging. */
(function () {
  "use strict";

  function createScene(workspace) {
    const THREE = window.THREE;
    if (!THREE) throw new Error("Three.js לא נטען");
    if (!workspace) throw new Error("אזור העבודה לא נמצא");
    if (!window.SimulationAxes || typeof window.SimulationAxes.create !== "function") {
      throw new Error("js/axes.js לא נטען לפני js/scene.js");
    }

    // Camera limits: stay above the floor and never flip over the top.
    const MIN_PHI = 0.25;                    // closest to the top view
    const MAX_PHI = Math.PI / 2 - 0.05;      // just above the horizon, never below the floor
    const MIN_RADIUS = 2;
    const MAX_RADIUS = 14;
    const MIN_CAMERA_HEIGHT = 0.3;           // minimum camera height above the floor

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xc7d0d7);
    scene.fog = new THREE.Fog(0xc7d0d7, 18, 42);

    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    const initialCamera = new THREE.Vector3(3, 3, 5);
    camera.position.copy(initialCamera);
    camera.lookAt(0, 0, 0);

    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    workspace.prepend(canvas);

    // ---- TEMPORARY DEBUG READOUT (remove after the bug is found) ----
    const debugLabel = document.createElement("div");
    debugLabel.id = "camera-debug";
    debugLabel.style.cssText =
      "position:absolute;top:8px;left:8px;z-index:2000;pointer-events:none;" +
      "font:12px/1.4 monospace;color:#7CFC00;background:rgba(0,0,0,.55);padding:4px 6px;border-radius:6px;";
    workspace.appendChild(debugLabel);

    const hemisphere = new THREE.HemisphereLight(0xffffff, 0x9aa7b2, 1.65);
    scene.add(hemisphere);
    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambient);
    const light = new THREE.DirectionalLight(0xffffff, 2.4);
    light.position.set(5, 9, 6);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.camera.near = 0.5;
    light.shadow.camera.far = 30;
    light.shadow.bias = -0.0002;
    scene.add(light);
    const fillLight = new THREE.DirectionalLight(0xd7e9ff, 0.8);
    fillLight.position.set(-6, 4, -4);
    scene.add(fillLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: 0xd5dce1, roughness: 0.96, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.015;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(20, 40, 0x7e8d98, 0xb2bdc5);
    grid.position.y = 0.006;
    scene.add(grid);

    const axes = window.SimulationAxes.create(THREE);
    scene.add(axes);

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const cubeMaterial = new THREE.MeshStandardMaterial({
      color: 0x3a8eef,
      metalness: 0.2,
      roughness: 0.3
    });
    const cube = new THREE.Mesh(geometry, cubeMaterial);
    cube.castShadow = true;
    cube.receiveShadow = true;
    cube.position.y = 0.5;
    scene.add(cube);

    const target = new THREE.Vector3(0, 0, 0);
    let radius = initialCamera.length();
    let theta = Math.atan2(initialCamera.x, initialCamera.z);
    let phi = Math.acos(initialCamera.y / radius);
    let rotating = true;
    let running = true;
    let lastTime = 0;

    // Gesture state. "pinch" locks rotation until every finger is lifted.
    const pointers = new Map();
    let gestureMode = "none";                // "none" | "rotate" | "pinch" | "locked"
    let previousX = 0;
    let previousY = 0;
    let previousDistance = 0;

    function updateCamera() {
      phi = Math.max(MIN_PHI, Math.min(MAX_PHI, phi));
      radius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, radius));

      const x = target.x + radius * Math.sin(phi) * Math.sin(theta);
      let y = target.y + radius * Math.cos(phi);
      const z = target.z + radius * Math.sin(phi) * Math.cos(theta);

      // Final safety net: never let the camera drop below the floor.
      if (y < MIN_CAMERA_HEIGHT) y = MIN_CAMERA_HEIGHT;

      camera.position.set(x, y, z);
      camera.lookAt(target);
    }

    function resize() {
      const width = Math.max(1, workspace.clientWidth);
      const height = Math.max(1, workspace.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    function twoPointerDistance() {
      const p = Array.from(pointers.values());
      return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    }

    function onPointerDown(event) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size === 1) {
        gestureMode = "rotate";
        previousX = event.clientX;
        previousY = event.clientY;
      } else if (pointers.size === 2) {
        gestureMode = "pinch";
        previousDistance = twoPointerDistance();
      } else {
        gestureMode = "locked";
      }
      try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
    }

    function onPointerMove(event) {
      if (window.__simulationComponentDragging) return;
      if (window.SimulationComponents && window.SimulationComponents.isDragging && window.SimulationComponents.isDragging()) return;
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (gestureMode === "rotate" && pointers.size === 1) {
        theta -= (event.clientX - previousX) * 0.008;
        phi -= (event.clientY - previousY) * 0.008;
        previousX = event.clientX;
        previousY = event.clientY;
        updateCamera();
      } else if (gestureMode === "pinch" && pointers.size === 2) {
        const distance = twoPointerDistance();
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

      if (pointers.size === 0) {
        gestureMode = "none";
      } else if (gestureMode === "pinch" || gestureMode === "locked") {
        gestureMode = "locked";
      } else if (pointers.size === 1) {
        gestureMode = "rotate";
        const remaining = Array.from(pointers.values())[0];
        previousX = remaining.x;
        previousY = remaining.y;
      }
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
    // Balance affects only the cube. The camera is not moved.
    function onBalanceClick() {
      cube.rotation.set(0, 0, 0);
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
      }

      // Debug readout: angle from vertical (0 = straight down, 90 = horizon), radius, camera height, gesture mode.
      debugLabel.textContent =
        "phi " + (phi * 180 / Math.PI).toFixed(1) + "°  " +
        "r " + radius.toFixed(2) + "  " +
        "y " + camera.position.y.toFixed(2) + "  " +
        "mode " + gestureMode + "  " +
        "fingers " + pointers.size;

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
        cubeMaterial.dispose();
        axes.userData.dispose();
        renderer.dispose();
        if (canvas.parentNode === workspace) workspace.removeChild(canvas);
        if (debugLabel.parentNode === workspace) workspace.removeChild(debugLabel);
      }
    };
  }

  window.SimulationScene = { create: createScene };
})();