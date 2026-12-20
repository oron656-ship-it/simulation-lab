/* Simulation Lab camera and WebGL scene. */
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
    scene.background = new THREE.Color(0xc7d0d7);
    scene.fog = new THREE.Fog(0xc7d0d7, 45, 110);
    const initialCamera = new THREE.Vector3(5.1, 5.4, 5.1);
    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    workspace.prepend(canvas);

    if (!window.SimulationCamera || typeof window.SimulationCamera.create !== "function") {
      throw new Error("js/camera.js לא נטען לפני js/scene.js");
    }
    const cameraController = window.SimulationCamera.create({
      THREE: THREE,
      canvas: canvas,
      workspace: workspace,
      renderer: renderer,
      initialPosition: initialCamera
    });
    const camera = cameraController.camera;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa7b2, 1.65));
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const light = new THREE.DirectionalLight(0xffffff, 2.1);
    light.position.set(5, 9, 6);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.camera.near = 0.5;
    light.shadow.camera.far = 45;
    scene.add(light);
    const fill = new THREE.DirectionalLight(0xd7e9ff, 0.8);
    fill.position.set(-6, 4, -4);
    scene.add(fill);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240),
      new THREE.MeshStandardMaterial({ color: 0xd5dce1, roughness: 0.96 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.015;
    floor.receiveShadow = true;
    scene.add(floor);
    const grid = new THREE.GridHelper(100, 200, 0x7e8d98, 0xb2bdc5);
    grid.position.y = 0.006;
    scene.add(grid);
    const axes = window.SimulationAxes.create(THREE);
    scene.add(axes);

    const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
    const cubeMaterial = new THREE.MeshStandardMaterial({
      color: 0x3a8eef,
      metalness: 0.2,
      roughness: 0.3
    });
    const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
    cube.castShadow = true;
    cube.receiveShadow = true;
    cube.position.y = 0.5;
    scene.add(cube);

    let rotating = true;
    let lastTime = 0;
    const rotationButton = document.getElementById("rotation-toggle");
    const balanceButton = document.getElementById("balance-toggle");
    function onRotationClick() {
      rotating = !rotating;
      if (rotationButton) {
        rotationButton.textContent = rotating ? "עצור סיבוב" : "המשך סיבוב";
        rotationButton.setAttribute("aria-pressed", String(!rotating));
      }
    }
    function onBalanceClick() {
      cube.rotation.set(0, 0, 0);
      cameraController.reset();
      if (balanceButton) {
        balanceButton.textContent = "הקובייה מאוזנת";
        window.setTimeout(function () { balanceButton.textContent = "איזון הקובייה"; }, 1200);
      }
    }
    if (rotationButton) rotationButton.addEventListener("click", onRotationClick);
    if (balanceButton) balanceButton.addEventListener("click", onBalanceClick);

    // Camera gestures and the draggable directional joystick are managed by js/camera.js.

    function animate(time) {
      if (!running) return;
      const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      if (rotating) cube.rotation.y += delta * 0.55;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    let running = true;
    cameraController.resize();
    requestAnimationFrame(animate);

    return {
      scene, camera, renderer, axes, cube,
      dispose: function () {
        running = false;
        cameraController.dispose();
        if (rotationButton) rotationButton.removeEventListener("click", onRotationClick);
        if (balanceButton) balanceButton.removeEventListener("click", onBalanceClick);
        cubeGeometry.dispose();
        cubeMaterial.dispose();
        floor.geometry.dispose(); floor.material.dispose();
        grid.geometry.dispose();
        if (Array.isArray(grid.material)) grid.material.forEach(function (m) { m.dispose(); });
        else grid.material.dispose();
        axes.userData.dispose();
        renderer.dispose();
        if (canvas.parentNode === workspace) workspace.removeChild(canvas);
      }
    };
  }
  window.SimulationScene = { create: createScene };
})();