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

    const rotationButton = workspace.querySelector("#rotation-toggle");    
    // ---- Touch input (step 1: detection only, no movement yet) ----
    const title = workspace.querySelector("h1");
    const originalTitle = title ? title.textContent : "";
    const activePointers = new Map();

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
      if (!activePointers.has(event.pointerId)) return;
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    });

    function endPointer(event) {
      activePointers.delete(event.pointerId);
      showTouchStatus();
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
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
        cube.geometry.dispose();
        cube.material.dispose();
                grid.geometry.dispose();
        grid.material.dispose();
                axes.traverse(function (child) {
          if (child.geometry) child.geometry.dispose();
        });
        axisMaterials.forEach(function (material) {
          material.dispose();
        });
        
        renderer.dispose();
        rotationButton.remove();
      }
    };
  }

  window.SimulationScene = { create: createScene };
})();
