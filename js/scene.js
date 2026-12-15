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

    // ---- Camera orbit and pinch zoom for iPhone ----
    const orbitTarget = new THREE.Vector3(0, 0, 0);
    let cameraRadius = camera.position.distanceTo(orbitTarget);
    let cameraTheta = Math.atan2(camera.position.x, camera.position.z);
    let cameraPhi = Math.acos(camera.position.y / cameraRadius);

    function updateCamera() {
      cameraPhi = Math.max(0.15, Math.min(Math.PI - 0.15, cameraPhi));
      cameraRadius = Math.max(2.0, Math.min(14, cameraRadius));
      camera.position.set(
        orbitTarget.x + cameraRadius * Math.sin(cameraPhi) * Math.sin(cameraTheta),
        orbitTarget.y + cameraRadius * Math.cos(cameraPhi),
        orbitTarget.z + cameraRadius * Math.sin(cameraPhi) * Math.cos(cameraTheta)
      );
      camera.lookAt(orbitTarget);
    }
    updateCamera();

    const activePointers = new Map();
    let previousPinchDistance = 0;

    function getPinchDistance() {
      const points = Array.from(activePointers.values());
      return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
    }

    function onPointerDown(event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
      if (activePointers.size === 2) previousPinchDistance = getPinchDistance();
    }

    function onPointerMove(event) {
      if (!activePointers.has(event.pointerId)) return;
      event.preventDefault();
      const previous = activePointers.get(event.pointerId);
      const current = { x: event.clientX, y: event.clientY };
      activePointers.set(event.pointerId, current);

      if (activePointers.size === 1) {
        cameraTheta -= (current.x - previous.x) * 0.009;
        cameraPhi -= (current.y - previous.y) * 0.009;
        updateCamera();
      } else if (activePointers.size >= 2) {
        const nextDistance = getPinchDistance();
        if (previousPinchDistance > 0 && nextDistance > 0) {
          cameraRadius *= previousPinchDistance / nextDistance;
          updateCamera();
        }
        previousPinchDistance = nextDistance;
      }
    }

    function onPointerUp(event) {
      activePointers.delete(event.pointerId);
      previousPinchDistance = activePointers.size === 2 ? getPinchDistance() : 0;
    }

    function onWheel(event) {
      event.preventDefault();
      cameraRadius *= Math.exp(event.deltaY * 0.001);
      updateCamera();
    }

    canvas.style.touchAction = "none";
    canvas.style.pointerEvents = "auto";
    canvas.addEventListener("pointerdown", onPointerDown, { passive: false });
    canvas.addEventListener("pointermove", onPointerMove, { passive: false });
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("lostpointercapture", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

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

    const balanceButton = workspace.querySelector("#balance-toggle");
    let balancing = false;

    if (balanceButton) {
      balanceButton.addEventListener("click", function () {
        rotationEnabled = false;
        rotationButton.textContent = "הפעל סיבוב";
        rotationButton.setAttribute("aria-label", "הפעל את סיבוב הקובייה");
        rotationButton.setAttribute("aria-pressed", "true");
        balancing = true;
        balanceButton.disabled = true;
        balanceButton.textContent = "מאזן...";
      });
    }

    // Grid on the floor (XZ plane)
    const grid = new THREE.GridHelper(10, 10, 0x3a4a5c, 0x243140);
    scene.add(grid);

    // Positive world axes only: X = width, Y = height, Z = depth.
    // Each axis starts exactly at the world origin and ends at +3 units.
    const axes = new THREE.Group();
    const axisLength = 3;
    const axisThickness = 0.025;
    const arrowLength = 0.18;
    const arrowRadius = 0.085;
    const axisMaterials = [
      new THREE.MeshBasicMaterial({ color: 0xff4d4d }),
      new THREE.MeshBasicMaterial({ color: 0x4dff4d }),
      new THREE.MeshBasicMaterial({ color: 0x4d9dff })
    ];

    function addAxisLabel(letter, color, position) {
      const labelCanvas = document.createElement("canvas");
      labelCanvas.width = 128;
      labelCanvas.height = 128;
      const context = labelCanvas.getContext("2d");
      context.clearRect(0, 0, 128, 128);
      context.font = "bold 88px Arial";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = color;
      context.shadowColor = "#000000";
      context.shadowBlur = 8;
      context.fillText(letter, 64, 66);
      const texture = new THREE.CanvasTexture(labelCanvas);
      const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false
      });
      const sprite = new THREE.Sprite(material);
      sprite.position.copy(position);
      sprite.scale.set(0.42, 0.42, 1);
      sprite.renderOrder = 10;
      axes.add(sprite);
    }

    function addPositiveAxis(direction, material, letter, cssColor) {
      const barGeometry = new THREE.BoxGeometry(
        direction === "x" ? axisLength - arrowLength : axisThickness,
        direction === "y" ? axisLength - arrowLength : axisThickness,
        direction === "z" ? axisLength - arrowLength : axisThickness
      );
      const bar = new THREE.Mesh(barGeometry, material);
      if (direction === "x") bar.position.x = (axisLength - arrowLength) / 2;
      if (direction === "y") bar.position.y = (axisLength - arrowLength) / 2;
      if (direction === "z") bar.position.z = (axisLength - arrowLength) / 2;

      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(arrowRadius, arrowLength, 16),
        material
      );
      if (direction === "x") {
        arrow.rotation.z = -Math.PI / 2;
        arrow.position.x = axisLength - arrowLength / 2;
      } else if (direction === "y") {
        arrow.position.y = axisLength - arrowLength / 2;
      } else {
        arrow.rotation.x = Math.PI / 2;
        arrow.position.z = axisLength - arrowLength / 2;
      }

      axes.add(bar, arrow);
      const labelPosition = new THREE.Vector3(
        direction === "x" ? axisLength + 0.28 : 0,
        direction === "y" ? axisLength + 0.28 : 0,
        direction === "z" ? axisLength + 0.28 : 0
      );
      addAxisLabel(letter, cssColor, labelPosition);
    }

    addPositiveAxis("x", axisMaterials[0], "X", "#ff4d4d");
    addPositiveAxis("y", axisMaterials[1], "Y", "#4dff4d");
    addPositiveAxis("z", axisMaterials[2], "Z", "#4d9dff");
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

      if (balancing) {
        const deltaX = Math.atan2(Math.sin(-cube.rotation.x), Math.cos(-cube.rotation.x));
        const deltaY = Math.atan2(Math.sin(-cube.rotation.y), Math.cos(-cube.rotation.y));
        cube.rotation.x += deltaX * 0.12;
        cube.rotation.y += deltaY * 0.12;

        if (Math.abs(deltaX) < 0.001 && Math.abs(deltaY) < 0.001) {
          cube.rotation.set(0, 0, 0);
          balancing = false;
          if (balanceButton) {
            balanceButton.disabled = false;
            balanceButton.textContent = "איזון הקובייה";
          }
        }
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
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        canvas.removeEventListener("lostpointercapture", onPointerUp);
        canvas.removeEventListener("wheel", onWheel);
        grid.geometry.dispose();
        grid.material.dispose();
        axes.traverse(function (child) {
          if (child.geometry) child.geometry.dispose();
          if (child.material && !axisMaterials.includes(child.material)) {
            if (child.material.map) child.material.map.dispose();
            child.material.dispose();
          }
        });
        axisMaterials.forEach(function (material) {
          material.dispose();
        });
        cube.geometry.dispose();
        cube.material.dispose();
        renderer.dispose();

      }
    };
  }

  window.SimulationScene = { create: createScene };
})();