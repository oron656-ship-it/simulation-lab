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

    // ---- Touch input (step 1: detection only, no movement yet) ----
    const title = workspace.querySelector("h1");
    const originalTitle = title ? title.textContent : "";
    const activePointers = new Map();
    // Camera orbit state: starts from the current camera position
    const orbitTarget = new THREE.Vector3(0, 0, 0);
    const startOffset = camera.position.clone().sub(orbitTarget);
    const orbitRadius = startOffset.length();
    let orbitYaw = Math.atan2(startOffset.x, startOffset.z);
    let orbitPitch = Math.asin(startOffset.y / orbitRadius);
    const ORBIT_SPEED = 0.005;
    const MAX_PITCH = Math.PI / 2 - 0.05;

    // Places the camera on a sphere around the target, using yaw and pitch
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
    });

        canvas.addEventListener("pointermove", function (event) {
      const previous = activePointers.get(event.pointerId);
      if (!previous) return;

      // One finger rotates the camera. Two fingers will zoom in a later step.
      if (activePointers.size === 1) {
        const dx = event.clientX - previous.x;
        const dy = event.clientY - previous.y;
        orbitYaw -= dx * ORBIT_SPEED;
        orbitPitch += dy * ORBIT_SPEED;
        orbitPitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, orbitPitch));
        updateCamera();
      }

      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    });

    function endPointer(event) {
      activePointers.delete(event.pointerId);
      showTouchStatus();
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);

    const rotationButton = workspace.querySelector("#rotation-toggle");
    if (!rotationButton) {
      console.error("לא נמצא כפתור עצירת הסיבוב.");
      return null;
    }

    let rotationEnabled = true;
    rotationButton.addEventListener("click", function () {
      rotationEnabled = !rotationEnabled;
      rotationButton.textContent = rotationEnabled ? "עצור סיבוב" : "הפעל סיבוב";
      rotationButton.setAttribute(
        "aria-label",
        rotationEnabled ? "עצור את סיבוב הקובייה" : "הפעל את סיבוב הקובייה"
      );
      rotationButton.setAttribute("aria-pressed", String(!rotationEnabled));
    });

    // Grid on the floor (XZ plane): 10 x 10 units, one line per unit
    const grid = new THREE.GridHelper(10, 10, 0x3a4a5c, 0x243140);
    scene.add(grid);

    // XYZ axes as thin solid bars (red = X, green = Y, blue = Z), length 3 units
    const axes = new THREE.Group();
    const axisLength = 3;
    const axisThickness = 0.03;
    const axisMaterials = [
      new THREE.MeshBasicMaterial({ color: 0xff4d4d }), // X - red
      new THREE.MeshBasicMaterial({ color: 0x4dff4d }), // Y - green
      new THREE.MeshBasicMaterial({ color: 0x4d9dff })  // Z - blue
    ];

    const xBar = new THREE.Mesh(
      new THREE.BoxGeometry(axisLength, axisThickness, axisThickness),
      axisMaterials[0]
    );
    xBar.position.x = axisLength / 2;

    const yBar = new THREE.Mesh(
      new THREE.BoxGeometry(axisThickness, axisLength, axisThickness),
      axisMaterials[1]
    );
    yBar.position.y = axisLength / 2;

    const zBar = new THREE.Mesh(
      new THREE.BoxGeometry(axisThickness, axisThickness, axisLength),
      axisMaterials[2]
    );
    zBar.position.z = axisLength / 2;

    axes.add(xBar, yBar, zBar);
    scene.add(axes);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    const light = new THREE.DirectionalLight(0xffffff, 0.8);
    light.position.set(3, 4, 5);
    scene.add(light);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x3a8eef })
    );
    cube.position.y = 0.5;
    scene.add(cube);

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
        grid.geometry.dispose();
        grid.material.dispose();
        axes.traverse(function (child) {
          if (child.geometry) child.geometry.dispose();
        });
        axisMaterials.forEach(function (material) {
          material.dispose();
        });
        cube.geometry.dispose();
        cube.material.dispose();
        renderer.dispose();
        rotationButton.remove();
      }
    };
  }

  window.SimulationScene = { create: createScene };
})();