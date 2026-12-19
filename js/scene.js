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
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 250);
    const target = new THREE.Vector3(0, 0, 0);
    let radius = 9;
    let theta = Math.PI / 4;
    let phi = 0.92;
    const MIN_RADIUS = 1.25, MAX_RADIUS = 80;
    const MIN_PHI = 0.12, MAX_PHI = Math.PI / 2 - 0.025;

    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    workspace.prepend(canvas);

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

    function updateCamera() {
      phi = THREE.MathUtils.clamp(phi, MIN_PHI, MAX_PHI);
      radius = THREE.MathUtils.clamp(radius, MIN_RADIUS, MAX_RADIUS);
      camera.position.set(
        target.x + radius * Math.sin(phi) * Math.sin(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(target);
    }
    function resize() {
      const w = Math.max(1, workspace.clientWidth), h = Math.max(1, workspace.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    // Canvas gestures: one finger orbits; two fingers zoom.
    const pointers = new Map();
    let gesture = "none", prevX = 0, prevY = 0, prevDistance = 0;
    function distance() {
      const p = Array.from(pointers.values());
      return p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    }
    function pointerDown(e) {
      if (e.target !== canvas || e.button !== undefined && e.button !== 0) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        gesture = "orbit"; prevX = e.clientX; prevY = e.clientY;
      } else if (pointers.size === 2) {
        gesture = "pinch"; prevDistance = distance();
      } else gesture = "locked";
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
    function pointerMove(e) {
      if (!pointers.has(e.pointerId) || window.__simulationComponentDragging) return;
      if (window.SimulationComponents && window.SimulationComponents.isDragging && window.SimulationComponents.isDragging()) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (gesture === "orbit" && pointers.size === 1) {
        theta -= (e.clientX - prevX) * 0.007;
        phi -= (e.clientY - prevY) * 0.007;
        prevX = e.clientX; prevY = e.clientY; updateCamera();
      } else if (gesture === "pinch" && pointers.size === 2) {
        const d = distance();
        if (d > 0 && prevDistance > 0) radius *= prevDistance / d;
        prevDistance = d; updateCamera();
      }
    }
    function pointerUp(e) {
      pointers.delete(e.pointerId);
      if (!pointers.size) { gesture = "none"; prevDistance = 0; }
      else if (gesture === "pinch" || gesture === "locked") gesture = "locked";
    }
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);

    // Movable pan joystick. Its position and visibility are saved locally.
    const joystick = document.createElement("section");
    joystick.id = "camera-joystick";
    joystick.dir = "rtl";
    joystick.innerHTML =
      '<div class="camera-joystick-head"><strong>מצלמה</strong><button type="button" id="camera-joystick-move" aria-label="הזזת הג׳ויסטיק">⠿</button><button type="button" id="camera-joystick-hide">הסתר</button></div>' +
      '<div class="camera-stick-area"><div class="camera-stick-ring"><div class="camera-stick-knob"></div></div></div>' +
      '<div class="camera-joystick-footer"><label>רגישות <input id="camera-sensitivity" type="range" min="1" max="10" value="5"></label><button type="button" id="camera-home">איפוס מבט</button><button type="button" id="camera-fit">הצג גריד</button></div>';
    workspace.appendChild(joystick);
    const ring = joystick.querySelector(".camera-stick-ring");
    const knob = joystick.querySelector(".camera-stick-knob");
    const stickArea = joystick.querySelector(".camera-stick-area");
    const sensitivity = joystick.querySelector("#camera-sensitivity");
    const STORAGE_KEY = "simulation-lab-camera-controls-v1";
    let prefs = { visible: true, left: null, top: null, sensitivity: 5 };
    try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")); } catch (_) {}
    sensitivity.value = String(THREE.MathUtils.clamp(Number(prefs.sensitivity) || 5, 1, 10));
    function savePrefs() {
      try {
        const r = joystick.getBoundingClientRect();
        const left = parseFloat(joystick.style.left);
        const top = parseFloat(joystick.style.top);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          visible: !joystick.hidden,
          left: Number.isFinite(left) ? Math.round(left) : Math.round(r.left || 12),
          top: Number.isFinite(top) ? Math.round(top) : Math.round(r.top || 12),
          sensitivity: Number(sensitivity.value)
        }));
      } catch (_) {}
    }
    function placeJoystick() {
      if (Number.isFinite(prefs.left) && Number.isFinite(prefs.top)) {
        const maxLeft = Math.max(8, workspace.clientWidth - joystick.offsetWidth - 8);
        const maxTop = Math.max(8, workspace.clientHeight - joystick.offsetHeight - 90);
        joystick.style.left = THREE.MathUtils.clamp(prefs.left, 8, maxLeft) + "px";
        joystick.style.top = THREE.MathUtils.clamp(prefs.top, 8, maxTop) + "px";
        joystick.style.right = "auto"; joystick.style.bottom = "auto";
      }
      joystick.hidden = prefs.visible === false;
    }
    requestAnimationFrame(placeJoystick);
    const moveHandle = joystick.querySelector("#camera-joystick-move");
    let reposition = null;
    moveHandle.addEventListener("pointerdown", e => {
      e.preventDefault(); e.stopPropagation();
      const r = joystick.getBoundingClientRect();
      reposition = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top };
      moveHandle.setPointerCapture(e.pointerId);
    });
    moveHandle.addEventListener("pointermove", e => {
      if (!reposition || reposition.id !== e.pointerId) return;
      const left = THREE.MathUtils.clamp(reposition.left + e.clientX - reposition.x, 4, workspace.clientWidth - joystick.offsetWidth - 4);
      const top = THREE.MathUtils.clamp(reposition.top + e.clientY - reposition.y, 4, workspace.clientHeight - joystick.offsetHeight - 80);
      joystick.style.left = left + "px"; joystick.style.top = top + "px";
      joystick.style.right = "auto"; joystick.style.bottom = "auto";
    });
    function finishReposition(e) {
      if (!reposition || reposition.id !== e.pointerId) return;
      reposition = null; savePrefs();
    }
    moveHandle.addEventListener("pointerup", finishReposition);
    moveHandle.addEventListener("pointercancel", finishReposition);

    let stickPointer = null, stickCenter = null, previousStick = { x: 0, y: 0 };
    function resetStick() {
      knob.style.transform = "translate(0px, 0px)";
      stickPointer = null;
      previousStick = { x: 0, y: 0 };
    }
    stickArea.addEventListener("pointerdown", e => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();
      const r = ring.getBoundingClientRect();
      stickCenter = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      stickPointer = e.pointerId;
      try { stickArea.setPointerCapture(e.pointerId); } catch (_) {}
    });
    stickArea.addEventListener("pointermove", e => {
      if (stickPointer !== e.pointerId) return;
      const r = ring.getBoundingClientRect();
      const max = r.width * 0.34;
      let dx = e.clientX - stickCenter.x, dy = e.clientY - stickCenter.y;
      const len = Math.hypot(dx, dy);
      if (len > max) { dx *= max / len; dy *= max / len; }
      knob.style.transform = "translate(" + dx + "px," + dy + "px)";
      camera.updateMatrixWorld(true);
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
      const strength = Number(sensitivity.value) * 0.00085 * radius;
      target.addScaledVector(right, -(dx - previousStick.x) * strength);
      target.addScaledVector(up, (dy - previousStick.y) * strength);
      previousStick = { x: dx, y: dy };
      updateCamera();
    });
    stickArea.addEventListener("pointerup", e => { if (stickPointer === e.pointerId) resetStick(); });
    stickArea.addEventListener("pointercancel", e => { if (stickPointer === e.pointerId) resetStick(); });

    joystick.querySelector("#camera-joystick-hide").addEventListener("click", () => {
      joystick.hidden = true; savePrefs(); showCameraButton.hidden = false;
    });
    const showCameraButton = document.createElement("button");
    showCameraButton.id = "camera-joystick-show";
    showCameraButton.type = "button";
    showCameraButton.textContent = "מצלמה";
    showCameraButton.hidden = prefs.visible !== false;
    workspace.appendChild(showCameraButton);
    showCameraButton.addEventListener("click", () => {
      joystick.hidden = false; showCameraButton.hidden = true; savePrefs();
    });
    sensitivity.addEventListener("change", savePrefs);
    joystick.querySelector("#camera-home").addEventListener("click", () => {
      target.set(0, 0, 0); theta = Math.PI / 4; phi = 0.92; radius = 9; updateCamera();
    });
    joystick.querySelector("#camera-fit").addEventListener("click", () => {
      target.set(0, 0, 0); theta = Math.PI / 4; phi = 0.92; radius = 24; updateCamera();
    });

    function animate() {
      if (!running) return;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    let running = true;
    resize(); updateCamera();
    window.addEventListener("resize", resize);
    requestAnimationFrame(animate);

    return {
      scene, camera, renderer, axes,
      dispose: function () {
        running = false;
        window.removeEventListener("resize", resize);
        canvas.removeEventListener("pointerdown", pointerDown);
        canvas.removeEventListener("pointermove", pointerMove);
        canvas.removeEventListener("pointerup", pointerUp);
        canvas.removeEventListener("pointercancel", pointerUp);
        if (joystick.parentNode) joystick.parentNode.removeChild(joystick);
        if (showCameraButton.parentNode) showCameraButton.parentNode.removeChild(showCameraButton);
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