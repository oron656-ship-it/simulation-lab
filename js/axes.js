/* World axes: X (red), Y (green), Z (blue).
   Positive side only, 3 m long, origin at grid center (0, 0, 0).
   Exposes window.SimulationAxes.create(THREE), which returns a THREE.Group.
   Call group.userData.dispose() before removing the group from the scene. */
(function () {
  "use strict";

  function createAxes(THREE) {
    const axes = new THREE.Group();
    const axisLength = 3;
    const axisThickness = 0.03;

    const geometries = [];
    const materials = [];
    const textures = [];

    function track(list, item) {
      list.push(item);
      return item;
    }

    // Bars: BoxGeometry is centered on its own origin, so shift it by half its length.
    const barDefs = [
      { color: 0xff4d4d, size: [axisLength, axisThickness, axisThickness], pos: [axisLength / 2, 0, 0] },
      { color: 0x4dff4d, size: [axisThickness, axisLength, axisThickness], pos: [0, axisLength / 2, 0] },
      { color: 0x4d9dff, size: [axisThickness, axisThickness, axisLength], pos: [0, 0, axisLength / 2] }
    ];

    barDefs.forEach(function (def) {
      const bar = new THREE.Mesh(
        track(geometries, new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2])),
        track(materials, new THREE.MeshBasicMaterial({ color: def.color }))
      );
      bar.position.set(def.pos[0], def.pos[1], def.pos[2]);
      axes.add(bar);
    });

    // Arrowheads and letter labels at the positive end of each axis.
    const axisDefs = [
      { name: "X", color: 0xff4d4d, direction: new THREE.Vector3(1, 0, 0) },
      { name: "Y", color: 0x4dff4d, direction: new THREE.Vector3(0, 1, 0) },
      { name: "Z", color: 0x4d9dff, direction: new THREE.Vector3(0, 0, 1) }
    ];

    function makeAxisLabel(letter, color) {
      const labelCanvas = document.createElement("canvas");
      labelCanvas.width = 128;
      labelCanvas.height = 128;
      const context = labelCanvas.getContext("2d");
      context.clearRect(0, 0, 128, 128);
      context.font = "bold 88px Arial";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "#" + color.toString(16).padStart(6, "0");
      context.shadowColor = "#000000";
      context.shadowBlur = 8;
      context.fillText(letter, 64, 66);

      const texture = track(textures, new THREE.CanvasTexture(labelCanvas));
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = track(materials, new THREE.SpriteMaterial({
        map: texture, transparent: true, depthTest: false
      }));
      const sprite = new THREE.Sprite(material);
      sprite.scale.set(0.55, 0.55, 1);
      return sprite;
    }

    axisDefs.forEach(function (axis) {
      const arrow = new THREE.Mesh(
        track(geometries, new THREE.ConeGeometry(0.11, 0.28, 20)),
        track(materials, new THREE.MeshBasicMaterial({ color: axis.color }))
      );
      arrow.position.copy(axis.direction).multiplyScalar(axisLength + 0.08);
      arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.direction);
      axes.add(arrow);

      const label = makeAxisLabel(axis.name, axis.color);
      label.position.copy(axis.direction).multiplyScalar(axisLength + 0.48);
      axes.add(label);
    });

    // White marker at the origin.
    const originMarker = new THREE.Mesh(
      track(geometries, new THREE.SphereGeometry(0.075, 20, 16)),
      track(materials, new THREE.MeshBasicMaterial({ color: 0xffffff }))
    );
    axes.add(originMarker);

    // Explicit cleanup, so the GPU memory is released when the axes are removed.
    axes.userData.dispose = function () {
      geometries.forEach(function (geometry) { geometry.dispose(); });
      materials.forEach(function (material) { material.dispose(); });
      textures.forEach(function (texture) { texture.dispose(); });
    };

    return axes;
  }

  window.SimulationAxes = { create: createAxes };
  })(); 
  