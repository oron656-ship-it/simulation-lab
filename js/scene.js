/* Three.js scene: interactive camera, cube controls, and labeled world axes. */
(function () {
  "use strict";

  function axisLabel(letter, color) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    g.beginPath(); g.arc(128, 128, 108, 0, Math.PI * 2);
    g.fillStyle = "#101923"; g.fill();
    g.lineWidth = 12; g.strokeStyle = color; g.stroke();
    g.fillStyle = color; g.font = "bold 132px system-ui";
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letter, 128, 134);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, transparent: true, depthTest: false
    }));
    sprite.scale.set(0.44, 0.44, 1);
    sprite.renderOrder = 10;
    return sprite;
  }

  function createScene(workspace) {
    if (!window.THREE) { console.error("Three.js לא נטען."); return null; }
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f14);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.set(3, 3, 5);
    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    workspace.prepend(canvas);

    const target = new THREE.Vector3(0, 0, 0);
    let radius = camera.position.length();
    let theta = Math.atan2(camera.position.x, camera.position.z);
    let phi = Math.acos(camera.position.y / radius);
    function updateCamera() {
      phi = Math.max(0.15, Math.min(Math.PI - 0.15, phi));
      radius = Math.max(2, Math.min(14, radius));
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(target);
    }
    updateCamera();

    const pointers = new Map();
    let pinchDistance = 0;
    function distance() {
      const p = Array.from(pointers.values());
      return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    }
    function down(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      if (pointers.size === 2) pinchDistance = distance();
    }
    function move(e) {
      if (!pointers.has(e.pointerId)) return;
      e.preventDefault();
      const old = pointers.get(e.pointerId);
      const now = { x: e.clientX, y: e.clientY };
      pointers.set(e.pointerId, now);
      if (pointers.size === 1) {
        theta -= (now.x - old.x) * 0.009;
        phi -= (now.y - old.y) * 0.009;
        updateCamera();
      } else if (pointers.size >= 2) {
        const next = distance();
        if (pinchDistance > 0 && next > 0) radius *= pinchDistance / next;
        pinchDistance = next;
        updateCamera();
      }
    }
    function up(e) {
      pointers.delete(e.pointerId);
      pinchDistance = pointers.size === 2 ? distance() : 0;
    }
    function wheel(e) {
      e.preventDefault();
      radius *= Math.exp(e.deltaY * 0.001);
      updateCamera();
    }
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", down, { passive: false });
    canvas.addEventListener("pointermove", move, { passive: false });
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("lostpointercapture", up);
    canvas.addEventListener("wheel", wheel, { passive: false });

    const rotateBtn = workspace.querySelector("#rotation-toggle");
    const balanceBtn = workspace.querySelector("#balance-toggle");
    if (!rotateBtn) { console.error("כפתור הסיבוב חסר."); return null; }
    let rotating = true, balancing = false;
    rotateBtn.addEventListener("click", function () {
      rotating = !rotating;
      rotateBtn.textContent = rotating ? "עצור סיבוב" : "הפעל סיבוב";
      rotateBtn.setAttribute("aria-label", rotating ? "עצור את סיבוב הקובייה" : "הפעל את סיבוב הקובייה");
      rotateBtn.setAttribute("aria-pressed", String(!rotating));
    });
    if (balanceBtn) balanceBtn.addEventListener("click", function () {
      rotating = false;
      rotateBtn.textContent = "הפעל סיבוב";
      rotateBtn.setAttribute("aria-label", "הפעל את סיבוב הקובייה");
      rotateBtn.setAttribute("aria-pressed", "true");
      balancing = true;
      balanceBtn.disabled = true;
      balanceBtn.textContent = "מאזן...";
    });

    const grid = new THREE.GridHelper(10, 20, 0x53677d, 0x29394a);
    scene.add(grid);

    // The three world axes share one fixed origin and distinct, consistent colors.
    const axes = new THREE.Group();
    const L = 3, thick = 0.035;
    const colors = [0xff4545, 0x35d07f, 0x438dff];
    const mats = colors.map(color => new THREE.MeshBasicMaterial({ color, depthTest: false }));
    axes.add(
      new THREE.Mesh(new THREE.BoxGeometry(L * 2, thick, thick), mats[0]),
      new THREE.Mesh(new THREE.BoxGeometry(thick, L * 2, thick), mats[1]),
      new THREE.Mesh(new THREE.BoxGeometry(thick, thick, L * 2), mats[2])
    );
    const cone = new THREE.ConeGeometry(0.12, 0.32, 20);
    const ax = new THREE.Mesh(cone, mats[0]); ax.position.set(L + 0.12, 0, 0); ax.rotation.z = -Math.PI / 2;
    const ay = new THREE.Mesh(cone, mats[1]); ay.position.set(0, L + 0.12, 0);
    const az = new THREE.Mesh(cone, mats[2]); az.position.set(0, 0, L + 0.12); az.rotation.x = Math.PI / 2;
    axes.add(ax, ay, az);
    const lx = axisLabel("X", "#ff5555"); lx.position.set(L + 0.48, 0, 0);
    const ly = axisLabel("Y", "#35d07f"); ly.position.set(0, L + 0.48, 0);
    const lz = axisLabel("Z", "#5599ff"); lz.position.set(0, 0, L + 0.48);
    axes.add(lx, ly, lz);
    scene.add(axes);

    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const light = new THREE.DirectionalLight(0xffffff, 0.8);
    light.position.set(3, 4, 5); scene.add(light);
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x3a8eef, roughness: 0.48, metalness: 0.08 })
    );
    cube.position.y = 0.5; scene.add(cube);

    function resize() {
      const w = Math.max(workspace.clientWidth, 1), h = Math.max(workspace.clientHeight, 1);
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize); resize();
    let frame = 0;
    function animate() {
      frame = requestAnimationFrame(animate);
      if (rotating) { cube.rotation.x += 0.01; cube.rotation.y += 0.01; }
      if (balancing) {
        const dx = Math.atan2(Math.sin(-cube.rotation.x), Math.cos(-cube.rotation.x));
        const dy = Math.atan2(Math.sin(-cube.rotation.y), Math.cos(-cube.rotation.y));
        cube.rotation.x += dx * 0.12; cube.rotation.y += dy * 0.12;
        if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
          cube.rotation.set(0, 0, 0); balancing = false;
          if (balanceBtn) { balanceBtn.disabled = false; balanceBtn.textContent = "איזון הקובייה"; }
        }
      }
      renderer.render(scene, camera);
    }
    animate();
    return {
      scene, camera, renderer,
      dispose: function () {
        cancelAnimationFrame(frame); window.removeEventListener("resize", resize);
        canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
        canvas.removeEventListener("lostpointercapture", up); canvas.removeEventListener("wheel", wheel);
        grid.geometry.dispose(); grid.material.dispose();
        axes.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); });
        mats.forEach(m => m.dispose()); cone.dispose();
        cube.geometry.dispose(); cube.material.dispose(); renderer.dispose();
      }
    };
  }
  window.SimulationScene = { create: createScene };
})();
