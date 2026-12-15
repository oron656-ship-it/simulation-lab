/* World axes: X red, Y green, Z blue. Positive side only, 3 m, origin at (0,0,0). */
(function () {
  "use strict";

  function createAxes(THREE) {
    const axes = new THREE.Group();
    const L = 3;
    const T = 0.03;
    const geos = [];
    const mats = [];
    const texs = [];

    const defs = [
      { name: "X", color: 0xff4d4d, dir: [1, 0, 0] },
      { name: "Y", color: 0x4dff4d, dir: [0, 1, 0] },
      { name: "Z", color: 0x4d9dff, dir: [0, 0, 1] }
    ];

    defs.forEach(function (a) {
      const d = new THREE.Vector3(a.dir[0], a.dir[1], a.dir[2]);
      const size = [T, T, T];
      size[a.dir.indexOf(1)] = L;

      // Bar: BoxGeometry is centered, so move it by half its length.
      const barGeo = new THREE.BoxGeometry(size[0], size[1], size[2]);
      const barMat = new THREE.MeshBasicMaterial({ color: a.color });
      geos.push(barGeo);
      mats.push(barMat);
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.copy(d).multiplyScalar(L / 2);
      axes.add(bar);

      // Arrowhead at the positive end.
      const coneGeo = new THREE.ConeGeometry(0.11, 0.28, 20);
      const coneMat = new THREE.MeshBasicMaterial({ color: a.color });
      geos.push(coneGeo);
      mats.push(coneMat);
      const arrow = new THREE.Mesh(coneGeo, coneMat);
      arrow.position.copy(d).multiplyScalar(L + 0.08);
      arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      axes.add(arrow);

      // Letter label drawn on a canvas.
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      ctx.font = "bold 88px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#" + a.color.toString(16).padStart(6, "0");
      ctx.fillText(a.name, 64, 66);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      texs.push(tex);
      const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      mats.push(spriteMat);
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(0.55, 0.55, 1);
      sprite.position.copy(d).multiplyScalar(L + 0.48);
      axes.add(sprite);
    });

    // White marker at the origin.
    const originGeo = new THREE.SphereGeometry(0.075, 20, 16);
    const originMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    geos.push(originGeo);
    mats.push(originMat);
    axes.add(new THREE.Mesh(originGeo, originMat));

    // Cleanup, called from scene.js before the group is removed.
    axes.userData.dispose = function () {
      geos.forEach(function (g) { g.dispose(); });
      mats.forEach(function (m) { m.dispose(); });
      texs.forEach(function (t) { t.dispose(); });
    };

    return axes;
  }

  window.SimulationAxes = { create: createAxes };
})();