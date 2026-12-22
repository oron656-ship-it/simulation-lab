/* Dynamic 3D sleeves and short pipe runs for logical component connections. */
(function () {
  "use strict";

  function create(sceneApi) {
    if (!sceneApi || !sceneApi.scene || !sceneApi.addUpdater || !window.THREE ||
        !window.SimulationConnectors) return null;

    const THREE = window.THREE;
    const meshes = new Map();
    const material = new THREE.MeshStandardMaterial({
      color: 0x71899b,
      metalness: 0.72,
      roughness: 0.28
    });
    let disposed = false;

    function findComponents() {
      const byId = new Map();
      sceneApi.scene.traverse(function (object) {
        const id = object.userData && object.userData.componentId;
        if (id) byId.set(String(id), object);
      });
      return byId;
    }

    function worldPort(object, port) {
      object.updateMatrixWorld(true);
      const position = new THREE.Vector3().fromArray(port.position);
      object.localToWorld(position);
      const axis = new THREE.Vector3().fromArray(port.axis)
        .transformDirection(object.matrixWorld).normalize();
      return { position: position, axis: axis };
    }

    function disposeMesh(mesh) {
      if (!mesh) return;
      sceneApi.scene.remove(mesh);
      if (mesh.geometry) mesh.geometry.dispose();
    }

    function buildGeometry(a, b) {
      const distance = a.position.distanceTo(b.position);
      let points;

      if (distance < 0.22) {
        // Existing snap connections meet at one point; show a short visible coupling.
        const axis = a.axis.lengthSq() > 0.0001
          ? a.axis.clone().normalize()
          : new THREE.Vector3(1, 0, 0);
        const center = a.position.clone().add(b.position).multiplyScalar(0.5);
        points = [
          center.clone().addScaledVector(axis, -0.14),
          center.clone().addScaledVector(axis, 0.14)
        ];
      } else {
        const middle = a.position.clone().add(b.position).multiplyScalar(0.5);
        const horizontalDistance = Math.hypot(
          b.position.x - a.position.x,
          b.position.z - a.position.z
        );
        middle.y += Math.min(0.45, Math.max(0.08, horizontalDistance * 0.08));
        points = [a.position.clone(), middle, b.position.clone()];
      }

      const curve = new THREE.CatmullRomCurve3(points);
      const length = Math.max(0.28, distance);
      return new THREE.TubeGeometry(curve, Math.max(8, Math.ceil(length * 8)), 0.065, 8, false);
    }

    function update() {
      if (disposed) return;
      const connections = window.SimulationConnectors.getConnections();
      const components = findComponents();
      const activeIds = new Set();

      connections.forEach(function (connection) {
        const id = String(connection.id);
        activeIds.add(id);
        const objectA = components.get(String(connection.a.componentId));
        const objectB = components.get(String(connection.b.componentId));
        if (!objectA || !objectB) {
          if (meshes.has(id)) {
            disposeMesh(meshes.get(id).mesh);
            meshes.delete(id);
          }
          return;
        }

        const portA = (objectA.userData.connectorPorts || []).find(function (port) {
          return port.id === connection.a.portId;
        });
        const portB = (objectB.userData.connectorPorts || []).find(function (port) {
          return port.id === connection.b.portId;
        });
        if (!portA || !portB) return;

        const worldA = worldPort(objectA, portA);
        const worldB = worldPort(objectB, portB);
        if (worldA.position.distanceTo(worldB.position) < 0.05) {
          // Real flange-to-flange connection: the flanges themselves are the
          // connection. Draw no sleeve/coupling over them (no adapter look).
          if (meshes.has(id)) {
            disposeMesh(meshes.get(id).mesh);
            meshes.delete(id);
          }
          return;
        }
        const signature = [
          worldA.position.x, worldA.position.y, worldA.position.z,
          worldA.axis.x, worldA.axis.y, worldA.axis.z,
          worldB.position.x, worldB.position.y, worldB.position.z,
          worldB.axis.x, worldB.axis.y, worldB.axis.z
        ].map(function (value) { return value.toFixed(3); }).join("|");

        const current = meshes.get(id);
        if (current && current.signature === signature) return;

        if (current) disposeMesh(current.mesh);
        const mesh = new THREE.Mesh(buildGeometry(worldA, worldB), material);
        mesh.name = "connection-visual-" + id;
        mesh.userData.connectionVisual = true;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        sceneApi.scene.add(mesh);
        meshes.set(id, { mesh: mesh, signature: signature });
      });

      meshes.forEach(function (entry, id) {
        if (!activeIds.has(id)) {
          disposeMesh(entry.mesh);
          meshes.delete(id);
        }
      });
    }

    const removeUpdater = sceneApi.addUpdater(update);
    const removeDisposer = sceneApi.addDisposer(function () {
      disposed = true;
      removeUpdater();
      meshes.forEach(function (entry) { disposeMesh(entry.mesh); });
      meshes.clear();
      material.dispose();
      removeDisposer();
    });

    update();
    return { update: update, dispose: function () {
      if (disposed) return;
      disposed = true;
      removeUpdater();
      removeDisposer();
      meshes.forEach(function (entry) { disposeMesh(entry.mesh); });
      meshes.clear();
      material.dispose();
    } };
  }

  window.SimulationConnectionVisuals = { create: create };
})();
