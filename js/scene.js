/* Three.js scene setup. Exposes a small API for the app shell. */
(function () {
  "use strict";

  function createAxisLabel(letter, color) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, 128, 128);
    context.font = "bold 76px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = color;
    context.shadowColor = "#000000";
    context.shadowBlur = 8;
    context.fillText(letter, 64, 66);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(0.34, 0.34, 1);
    return sprite;
  }

  function createAxisSet(length, headLength, headWidth) {
    const group = new THREE.Group();
    const definitions = [
      { letter: "X", color: 0xff4545, direction: new THREE.Vector3(1, 0, 0) },
      { letter: "Y", color: 0x48df78, direction: new THREE.Vector3(0, 1, 0) },
      { letter: "Z", color: 0x489cff, direction: new THREE.Vector3(0, 0, 1) }
    ];

    definitions.forEach(function (axis) {
      const arrow = new THREE.ArrowHelper(
        axis.direction,
        new THREE.Vector3(0, 0, 0),
        length,
        axis.color,
        headLength,
        headWidth
      );
      group.add(arrow);

      const label = createAxisLabel(axis.letter, "#" + axis.color.toString(16).padStart(6, "0"));
      label.position.copy(axis.direction).multiplyScalar(length + 0.22);
      group.add(label);
    });
    return group;
  }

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

    // Camera orbit and pinch zoom for iPhone.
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

    // Ground grid lies on the XZ plane at world Y=0.
    const grid = new THREE.GridHelper(10, 10, 0x52677d, 0x293746);
    scene.add(grid);

    // World axes stay fixed at the global origin (0, 0, 0).
    const worldAxes = createAxisSet(3, 0.22, 0.11);
    worldAxes.name = "world-axes";
    scene.add(worldAxes);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const light = new THREE.DirectionalLight(0xffffff, 0.8);
    light.position.set(3, 4, 5);
    scene.add(light);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x3a8eef, roughness: 0.48, metalness: 0.08 })
    );
    cube.name = "test-cube";
    cube.position.y = 0.5;
    scene.add(cube);

    // Object-local axes are attached to the cube and rotate with it.
    const objectAxes = createAxisSet(1.15, 0.16, 0.08);
    objectAxes.name = "object-axes";
    cube.add(objectAxes);
    objectAxes.position.set(0, 0, 0);

    const worldToggle = workspace.querySelector("#world-axes-toggle");
    const objectToggle = workspace.querySelector("#object-axes-toggle");

    function connectVisibilityToggle(button, target, visibleText, hiddenText) {
      if (!button) return;
      button.addEventListener("click", function () {
        target.visible = !target.visible;
        button.textContent = target.visible ? visibleText : hiddenText;
        button.setAttribute("aria-pressed", String(target.visible));
      });
      button.setAttribute("aria-pressed", "true");
    }
    connectVisibilityToggle(worldToggle, worldAxes, "צירי עולם: מוצגים", "צירי עולם: מוסתרים");
    connectVisibilityToggle(objectToggle, objectAxes, "צירי אובייקט: מוצגים", "צירי אובייקט: מוסתרים");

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
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        canvas.removeEventListener("lostpointercapture", onPointerUp);
        canvas.removeEventListener("wheel", onWheel);
        grid.geometry.dispose();
        grid.material.dispose();
        [worldAxes, objectAxes].forEach(function (axesGroup) {
          axesGroup.traverse(function (child) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
              const materials = Array.isArray(child.material) ? child.material : [child.material];
              materials.forEach(function (material) {
                if (material.map) material.map.dispose();
                material.dispose();
              });
            }
          });
        });
        cube.geometry.dispose();
        cube.material.dispose();
        renderer.dispose();
      }
    };
  }

  window.SimulationScene = { create: createScene };
})();
