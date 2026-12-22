/* Engineering component library with in-scene selection and basic transforms. */
(function () {
  "use strict";

  const CATALOG = [
    { id: "tank", name: "מכל", description: "מכל גלילי אנכי", category: "מכלים" },
    { id: "pipe", name: "צינור", description: "קטע צינור ישר", category: "צנרת" },
    { id: "valve", name: "ברז", description: "ברז סגירה בסיסי", category: "צנרת" },
    { id: "pump", name: "משאבה", description: "גוף משאבה ומנוע", category: "מכונות" }
  ];

  function createComponent(type, THREE) {
    const group = new THREE.Group();
    group.userData.componentType = type;
    group.userData.transformSpace = "local";
    group.userData.snapEnabled = true;
    group.userData.componentId = type + "-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
    const metal = new THREE.MeshStandardMaterial({ color: 0x8296a8, metalness: 0.62, roughness: 0.34 });
    const accent = new THREE.MeshStandardMaterial({ color: 0x278bd2, metalness: 0.35, roughness: 0.4 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x263746, metalness: 0.5, roughness: 0.45 });

    function part(geometry, material, x, y, z) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x || 0, y || 0, z || 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    }

    if (type === "tank") {
      // Elevated tank body with a visible support frame and two fluid outlets.
      part(new THREE.CylinderGeometry(0.62, 0.62, 1.65, 40, 1, false), metal, 0, 1.30, 0);
      part(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 40), accent, 0, 2.14, 0);
      part(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 40), dark, 0, 0.46, 0);
      // Four support legs and lower cross-braces keep clearance for a bottom pipe.
      [[-0.43,-0.43],[0.43,-0.43],[-0.43,0.43],[0.43,0.43]].forEach(function (p) {
        part(new THREE.BoxGeometry(0.09, 0.42, 0.09), dark, p[0], 0.22, p[1]);
        part(new THREE.BoxGeometry(0.13, 0.05, 0.13), metal, p[0], 0.035, p[1]);
      });
      part(new THREE.BoxGeometry(1.02, 0.07, 0.08), dark, 0, 0.12, -0.43);
      part(new THREE.BoxGeometry(1.02, 0.07, 0.08), dark, 0, 0.12, 0.43);
      part(new THREE.BoxGeometry(0.08, 0.07, 0.86), dark, -0.43, 0.12, 0);
      part(new THREE.BoxGeometry(0.08, 0.07, 0.86), dark, 0.43, 0.12, 0);
      // Four radial side outlets with visible necks, flanges and open bores.
      [
        { x: 1, z: 0, rz: Math.PI / 2 },
        { x: -1, z: 0, rz: Math.PI / 2 },
        { x: 0, z: 1, rx: Math.PI / 2 },
        { x: 0, z: -1, rx: Math.PI / 2 }
      ].forEach(function (port) {
        const direction = new THREE.Vector3(port.x, 0, port.z);
        const neck = part(new THREE.CylinderGeometry(0.105, 0.105, 0.24, 24),
          metal, direction.x * 0.70, 1.02, direction.z * 0.70);
        neck.rotation.set(port.rx || 0, 0, port.rz || 0);
        const flange = part(new THREE.CylinderGeometry(0.17, 0.17, 0.075, 24),
          accent, direction.x * 0.84, 1.02, direction.z * 0.84);
        flange.rotation.set(port.rx || 0, 0, port.rz || 0);
        const bore = part(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 24),
          dark, direction.x * 0.8715, 1.02, direction.z * 0.8715);
        bore.rotation.set(port.rx || 0, 0, port.rz || 0);
      });
      // Bottom outlet extends visibly below the tank base and support frame.
      part(new THREE.CylinderGeometry(0.105, 0.105, 0.34, 24), metal, 0, 0.25, 0);
      part(new THREE.CylinderGeometry(0.17, 0.17, 0.075, 24), accent, 0, 0.065, 0);
      part(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 24), dark, 0, 0.0335, 0);
      group.userData.dimensions = { diameter: 1.24, height: 2.18, unit: "m" };
    } else if (type === "pipe") {
      part(new THREE.CylinderGeometry(0.13, 0.13, 2, 24), metal, 0, 0.18, 0).rotation.z = Math.PI / 2;
      [-0.96, 0.96].forEach(function (x) {
        part(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24), accent, x, 0.18, 0).rotation.z = Math.PI / 2;
      });
      group.userData.dimensions = { length: 2, diameter: 0.26, unit: "m" };
    } else if (type === "valve") {
      part(new THREE.CylinderGeometry(0.16, 0.16, 0.72, 24), metal, 0, 0.18, 0).rotation.z = Math.PI / 2;
      part(new THREE.SphereGeometry(0.29, 24, 16), accent, 0, 0.18, 0);
      part(new THREE.CylinderGeometry(0.045, 0.045, 0.55, 12), metal, 0, 0.62, 0);
      part(new THREE.TorusGeometry(0.22, 0.035, 10, 28), accent, 0, 0.92, 0);
      // End flanges: outer faces at x=+-0.40, exactly where the ports sit,
      // so a snapped pipe flange meets them face-to-face (no floating gap).
      [-0.365, 0.365].forEach(function (x) {
        part(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 24), accent, x, 0.18, 0).rotation.z = Math.PI / 2;
      });
      group.userData.dimensions = { length: 0.8, nominalDiameter: 0.32, unit: "m" };
    } else if (type === "pump") {
      part(new THREE.CylinderGeometry(0.42, 0.42, 0.62, 32), accent, 0, 0.35, 0);
      part(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 24), metal, 0.48, 0.35, 0).rotation.z = Math.PI / 2;
      part(new THREE.BoxGeometry(0.72, 0.5, 0.62), dark, -0.62, 0.35, 0);
      part(new THREE.CylinderGeometry(0.12, 0.12, 0.28, 20), metal, -0.62, 0.72, 0);
      // Suction neck + flange on the motor side and a discharge flange on
      // the volute outlet; outer faces at x=-1.13 and x=0.72 = the ports.
      part(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20), metal, -1.02, 0.35, 0).rotation.z = Math.PI / 2;
      part(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 24), accent, -1.095, 0.35, 0).rotation.z = Math.PI / 2;
      part(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 24), accent, 0.685, 0.35, 0).rotation.z = Math.PI / 2;
      group.userData.dimensions = { length: 1.85, width: 0.84, height: 0.9, unit: "m" };
    }

    // Move each component geometry so its lowest point is at local Y=0.
    // This makes the component origin represent its contact with the floor.
    group.updateMatrixWorld(true);
    const localBounds = new THREE.Box3().setFromObject(group);
    const floorOffset = Number.isFinite(localBounds.min.y) ? localBounds.min.y : 0;
    if (Math.abs(floorOffset) > 0.000001) {
      group.children.forEach(function (child) { child.position.y -= floorOffset; });
      group.updateMatrixWorld(true);
    }

    // Fluid connection points are local-space positions in meters.
    const snapPoints = {
      tank: [
        // Ports sit on the outer mating face of the visible 75 mm outlet flanges.
        { x: 0.8775, y: 1.02, z: 0, dx: 1, dy: 0, dz: 0, kind: "fluid" },
        { x: -0.8775, y: 1.02, z: 0, dx: -1, dy: 0, dz: 0, kind: "fluid" },
        { x: 0, y: 1.02, z: 0.8775, dx: 0, dy: 0, dz: 1, kind: "fluid" },
        { x: 0, y: 1.02, z: -0.8775, dx: 0, dy: 0, dz: -1, kind: "fluid" },
        { x: 0, y: 0.0275, z: 0, dx: 0, dy: -1, dz: 0, kind: "fluid" }
      ],
      pipe: [{ x: -1.0, y: 0.18, z: 0, dx: -1, dy: 0, dz: 0, kind: "fluid" }, { x: 1.0, y: 0.18, z: 0, dx: 1, dy: 0, dz: 0, kind: "fluid" }],
      valve: [{ x: -0.4, y: 0.18, z: 0, dx: -1, dy: 0, dz: 0, kind: "fluid" }, { x: 0.4, y: 0.18, z: 0, dx: 1, dy: 0, dz: 0, kind: "fluid" }],
      pump: [{ x: -1.13, y: 0.35, z: 0, dx: -1, dy: 0, dz: 0, kind: "fluid" }, { x: 0.72, y: 0.35, z: 0, dx: 1, dy: 0, dz: 0, kind: "fluid" }]
    };
    group.userData.snapPoints = (snapPoints[type] || []).map(function (point) {
      return Object.assign({}, point, { y: point.y - floorOffset });
    });
    // Every component exposes the same connector-port contract to the shared solver.
    group.userData.connectorPorts = group.userData.snapPoints.map(function (point, index) {
      return {
        id: type + "-fluid-" + index,
        system: point.kind || "fluid",
        interfaceType: "generic-fluid",
        nominalDiameter: null,
        sizeVerified: false,
        gender: "neutral",
        position: [point.x, point.y, point.z],
        axis: [point.dx, point.dy, point.dz],
        engagementDepth: 0,
        visibleInterface: true
      };
    });

    group.userData.displayName = CATALOG.find(function (item) { return item.id === type; }).name;
    group.traverse(function (child) {
      if (child.isMesh) child.userData.parentComponent = group;
    });
    return group;
  }

  function initialize(sceneApi) {
    if (!sceneApi || !sceneApi.scene || !sceneApi.camera || !window.THREE) return;
    const THREE = window.THREE;
    const workspace = document.getElementById("workspace");
    const canvas = sceneApi.renderer.domElement;
    if (!workspace || !canvas || document.getElementById("component-library")) return;

    const panel = document.createElement("section");
    panel.id = "component-library";
    panel.dir = "rtl";
    panel.setAttribute("aria-label", "ספריית רכיבים הנדסיים");
    panel.hidden = true;
    panel.innerHTML =
      '<div class="component-library-header"><strong>ספריית רכיבים</strong><button type="button" id="open-component-manager">ניהול רכיבים</button><button type="button" id="open-assembly-manager">מבנה מכלולים</button><button type="button" id="close-component-library" aria-label="סגור ספרייה">✕</button></div>' +
      '<p class="component-library-hint">בחר רכיב כדי להוסיף אותו למרחב התלת־ממדי.</p>' +
      '<div class="component-library-grid">' +
      CATALOG.map(function (item) {
        return '<button type="button" class="component-card" data-component="' + item.id + '">' +
          '<span class="component-card-icon" aria-hidden="true">' + ({ tank: "▤", pipe: "━", valve: "◉", pump: "⚙" }[item.id]) + '</span>' +
          '<span><strong>' + item.name + '</strong><small>' + item.description + '</small></span></button>';
      }).join("") + '</div><p id="component-library-status" role="status">טוען את הפרויקט השמור...</p>';
    workspace.appendChild(panel);

    const manager = document.createElement("section");
    manager.id = "component-manager";
    manager.dir = "rtl";
    manager.hidden = true;
    manager.setAttribute("aria-label", "ניהול רכיבים בסצנה");
    manager.style.cssText = "position:absolute;z-index:30;top:calc(env(safe-area-inset-top) + 12px);right:12px;left:12px;max-height:65%;overflow:auto;padding:14px;border:1px solid #3b4b5d;border-radius:16px;background:rgba(14,20,28,.98);color:#e6edf3;touch-action:pan-y;";
    manager.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><strong>ניהול רכיבים</strong><button type="button" id="close-component-manager">סגור</button></div>' +
      '<p style="margin:10px 0;color:#aebdca">בחר רכיב מהרשימה כדי לסמן אותו בסצנה, או מחק אותו כאן.</p>' +
      '<div id="component-manager-list" style="display:grid;gap:8px"></div>' +
      '<button type="button" id="delete-all-components" style="width:100%;margin-top:12px;padding:12px;border:1px solid #a94444;border-radius:10px;background:#4b2025;color:white">מחק את כל הרכיבים</button>' +
      '<p id="component-manager-status" role="status" style="margin:8px 0 0"></p>';
    workspace.appendChild(manager);

    const assemblyPanel = document.createElement("section");
    assemblyPanel.id = "assembly-manager";
    assemblyPanel.dir = "rtl";
    assemblyPanel.hidden = true;
    assemblyPanel.setAttribute("aria-label", "מבנה מכלולים");
    assemblyPanel.style.cssText = "position:absolute;z-index:32;top:calc(env(safe-area-inset-top) + 12px);right:12px;left:12px;max-height:72%;overflow:auto;padding:14px;border:1px solid #46627c;border-radius:16px;background:rgba(10,17,26,.98);color:#e6edf3;touch-action:pan-y;";
    assemblyPanel.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><strong>מבנה המכלולים</strong><button type="button" id="close-assembly-manager">סגור</button></div>' +
      '<p style="margin:8px 0;color:#aebdca">סמן לפחות שני רכיבים כדי ליצור מהם תת־מכלול. הפעולה מארגנת את המבנה בלבד ואינה מזיזה את הרכיבים בסצנה.</p>' +
      '<label style="display:block;margin:10px 0 6px">שם תת־המכלול <input id="assembly-group-name" type="text" maxlength="60" placeholder="לדוגמה: מערכת קירור" style="width:100%;padding:10px;border-radius:8px;border:1px solid #40536a;background:#111b27;color:#fff"></label>' +
      '<button type="button" id="create-assembly-group" style="width:100%;padding:11px;border:1px solid #438bd4;border-radius:10px;background:#183b5a;color:#fff">צור תת־מכלול מהרכיבים המסומנים</button>' +
      '<div style="display:grid;gap:7px;margin-top:14px;padding:10px;border:1px solid #52677c;border-radius:10px"><strong>מפרק קשיח פעיל</strong><small>בחר שני רכיבים. המפרק ישמור בפועל על המרחק והכיוון היחסיים ביניהם גם בזמן הזזה או סיבוב.</small><select id="joint-part-a" style="padding:9px;background:#111b27;color:#fff;border:1px solid #40536a;border-radius:8px"><option value="">רכיב ראשון</option></select><select id="joint-part-b" style="padding:9px;background:#111b27;color:#fff;border:1px solid #40536a;border-radius:8px"><option value="">רכיב שני</option></select><button type="button" id="create-fixed-joint" style="padding:10px;border:1px solid #438bd4;border-radius:8px;background:#183b5a;color:#fff">צור מפרק קשיח</button><div id="joint-list" style="display:grid;gap:5px"></div><small>כרגע ממומש ונפתר בפועל מפרק קשיח. מפרקים סיבוביים והחלקה יתווספו רק לאחר מימוש מגבלות התנועה שלהם.</small></div>' +
      '<div id="assembly-tree" style="display:grid;gap:7px;margin-top:12px"></div>' +
      '<p id="assembly-manager-status" role="status" style="margin:10px 0 0;color:#b8c8d8"></p>';
    workspace.appendChild(assemblyPanel);

    const properties = document.createElement("section");
    properties.id = "object-properties";
    properties.dir = "rtl";
    properties.hidden = true;
    properties.setAttribute("aria-label", "מאפייני האובייקט הנבחר");
    properties.innerHTML =
      '<div class="object-properties-header"><strong>מאפייני אובייקט</strong><button type="button" id="close-object-properties" aria-label="סגור מאפיינים">✕</button></div>' +
      '<p id="selected-object-name">לא נבחר אובייקט</p>' +
      '<div class="transform-grid">' +
      '<label>מיקום X <input data-position="x" type="number" step="0.1"></label>' +
      '<label>מיקום Y <input data-position="y" type="number" step="0.1"></label>' +
      '<label>מיקום Z <input data-position="z" type="number" step="0.1"></label>' +
      '<label>סיבוב Y° <input data-rotation="y" type="number" step="5"></label>' +
      '</div><strong class="properties-section-title">עריכה ידנית בתלת־ממד</strong>' +
      '<div class="manual-transform-modes">' +
      '<button type="button" data-manual-mode="move" aria-pressed="true">↔ הזזה ידנית</button>' +
      '<button type="button" data-manual-mode="scale" aria-pressed="false">⤢ שינוי גודל ידני</button>' +
      '</div><div class="manual-axis-picker" aria-label="בחירת ציר">' +
      '<button type="button" data-manual-axis="x" aria-pressed="true">X</button>' +
      '<button type="button" data-manual-axis="y" aria-pressed="true">Y</button>' +
      '<button type="button" data-manual-axis="z" aria-pressed="true">Z</button>' +
      '</div><p id="manual-transform-status">גרור את הידית הצבעונית המתאימה על הרכיב.</p>' +
      '<strong class="properties-section-title">מידות הרכיב</strong><div id="component-dimensions" class="transform-grid"></div>' +
      '<p id="object-properties-hint">בחר רכיב בסצנה כדי לערוך את מיקומו ואת מידותיו.</p>' +
      '';
    workspace.appendChild(properties);

    const navButtons = Array.from(document.querySelectorAll("#bottom-nav button"));
    const componentsButton = navButtons.find(function (button) { return button.textContent.trim() === "רכיבים"; });
    const closeLibrary = panel.querySelector("#close-component-library");
    const status = panel.querySelector("#component-library-status");
    const nameLabel = properties.querySelector("#selected-object-name");
    const hint = properties.querySelector("#object-properties-hint");
    let deleteButton = null;
    const managerList = manager.querySelector("#component-manager-list");
    const managerStatus = manager.querySelector("#component-manager-status");
    const openManagerButton = panel.querySelector("#open-component-manager");
    const openAssemblyButton = panel.querySelector("#open-assembly-manager");
    const assemblyTree = assemblyPanel.querySelector("#assembly-tree");
    const assemblyStatus = assemblyPanel.querySelector("#assembly-manager-status");
    const assemblyGroupName = assemblyPanel.querySelector("#assembly-group-name");
    const createAssemblyGroupButton = assemblyPanel.querySelector("#create-assembly-group");
    const jointPartA = assemblyPanel.querySelector("#joint-part-a");
    const jointPartB = assemblyPanel.querySelector("#joint-part-b");
    const createFixedJointButton = assemblyPanel.querySelector("#create-fixed-joint");
    const jointList = assemblyPanel.querySelector("#joint-list");
    const checkedAssemblyComponents = new Set();
    let activeAssemblyId = null;
    properties.querySelectorAll("[data-manual-mode]").forEach(function (button) {
      button.addEventListener("click", function () {
        manualMode = button.getAttribute("data-manual-mode");
        properties.querySelectorAll("[data-manual-mode]").forEach(function (item) {
          item.setAttribute("aria-pressed", String(item === button));
        });
        manualStatus.textContent = manualMode === "move" ?
          "מצב הזזה: גרור את גוף הרכיב להזזה, או כדור צבעוני לאורך הציר הרצוי." :
          "מצב שינוי גודל: גרור קובייה צבעונית בקצה הציר.";
        updateBodyDragProxy();
        scheduleSave();
      });
    });
    properties.querySelectorAll("[data-manual-axis]").forEach(function (button) {
      button.addEventListener("click", function () {
        const axis = button.getAttribute("data-manual-axis");
        if (activeAxes.has(axis)) activeAxes.delete(axis);
        else activeAxes.add(axis);
        button.setAttribute("aria-pressed", String(activeAxes.has(axis)));
        manualStatus.textContent = activeAxes.size ?
          "צירים פעילים: " + Array.from(activeAxes).map(function (a) { return a.toUpperCase(); }).join(", ") :
          "לא נבחר ציר. בחר לפחות ציר אחד.";
        scheduleSave();
      });
    });

    let count = 0;
    let selected = null;
    let selectionBox = null;
    let pointerStart = null;
    let dragState = null;
    let manualMode = "move";
    function getTransformSpace() {
      return selected && selected.userData.transformSpace === "global" ? "global" : "local";
    }
    const STORAGE_PROJECT_ID = "simulation-lab-default-project";
    let storageReady = false;
    let storageFailed = false;
    let storageFailureReason = "";
    let saveRequestedWhileLoading = false;
    let saveTimer = null;
    let saveQueue = Promise.resolve();


    // Link the existing scene components to the assembly data model without changing the Three.js scene graph.
    let assemblyModel = window.SimulationAssembly
      ? window.SimulationAssembly.create({ name: "המכלול הראשי" })
      : null;

    function syncAssemblyWithScene() {
      if (!assemblyModel || !window.SimulationAssembly) return null;
      const objects = [];
      sceneApi.scene.traverse(function (object) {
        if (object.userData && object.userData.componentId && object.userData.componentType) objects.push(object);
      });
      const byComponentId = new Map();
      assemblyModel.getNodes().forEach(function (node) {
        if (node.componentId) byComponentId.set(node.componentId, node);
      });
      const liveIds = new Set();
      objects.forEach(function (object) {
        const data = object.userData;
        const componentId = String(data.componentId);
        liveIds.add(componentId);
        const nodeData = {
          name: data.displayName || data.componentType,
          type: data.componentType,
          componentId: componentId,
          transform: {
            position: object.position.toArray(),
            rotation: [object.rotation.x, object.rotation.y, object.rotation.z],
            scale: object.scale.toArray()
          },
          properties: { dimensions: Object.assign({}, data.dimensions || {}) },
          metadata: { displayName: data.displayName || "", source: "scene-component" }
        };
        const existing = byComponentId.get(componentId);
        if (existing) {
          assemblyModel.updateNode(existing.id, nodeData);
        } else {
          assemblyModel.addNode(Object.assign({
            id: "component:" + componentId,
            parentId: null
          }, nodeData));
        }
      });
      assemblyModel.getNodes().forEach(function (node) {
        if (!node.componentId || liveIds.has(node.componentId)) return;
        assemblyModel.getNodes().filter(function (child) {
          return child.parentId === node.id;
        }).forEach(function (child) {
          assemblyModel.reparent(child.id, node.parentId || null);
        });
        assemblyModel.removeNode(node.id);
      });
      return assemblyModel.serialize();
    }

    function collectProjectData() {
      const components = [];
      sceneApi.scene.traverse(function (object) {
        if (!object.userData || !object.userData.componentId || !object.userData.componentType) return;
        components.push({
          id: object.userData.componentId,
          type: object.userData.componentType,
          name: object.userData.displayName || "",
          position: object.position.toArray(),
          rotation: [object.rotation.x, object.rotation.y, object.rotation.z],
          scale: object.scale.toArray(),
          dimensions: Object.assign({}, object.userData.dimensions || {}),
          baseDimensions: Object.assign({}, object.userData.baseDimensions || object.userData.dimensions || {}),
          transformSpace: object.userData.transformSpace === "global" ? "global" : "local",
          snapEnabled: object.userData.snapEnabled !== false
        });
      });
      return {
        format: "simulation-lab-project",
        dataVersion: 1,
        savedAt: new Date().toISOString(),
        components: components,
        assembly: syncAssemblyWithScene(),
        connections: window.SimulationConnectors ? window.SimulationConnectors.getConnections() : [],
        view: typeof sceneApi.getViewState === "function" ? sceneApi.getViewState() : null,
        editor: {
          manualMode: manualMode,
          snapEnabled: true, // Legacy fallback for projects saved before per-component snapping.
          manualStep: manualStep,
          movementScope: movementScope,
          rotationScope: rotationScope,
          activeAxes: Array.from(activeAxes)
        }
      };
    }

    function persistNow(saveOptions) {
      if (!storageReady) {
        saveRequestedWhileLoading = true;
        return Promise.resolve(false);
      }
      if (!window.SimulationStorage) return Promise.resolve(false);
      if (saveTimer) {
        window.clearTimeout(saveTimer);
        saveTimer = null;
      }
      const snapshot = collectProjectData();
      saveQueue = saveQueue.catch(function () {}).then(function () {
        return window.SimulationStorage.saveProject({
          id: STORAGE_PROJECT_ID,
          name: "הפרויקט הראשי",
          data: snapshot,
          skipBackup: !!(saveOptions && saveOptions.skipBackup)
        });
      });
      return saveQueue.then(function () {
        status.textContent = "השמירה המקומית הושלמה.";
        if (selected) dockStatus.textContent = "השמירה המקומית הושלמה.";
        return true;
      }).catch(function (error) {
        console.error("Local project save failed:", error);
        status.textContent = "השמירה המקומית נכשלה: " + (error.message || "שגיאה");
        if (selected) dockStatus.textContent = status.textContent;
        return false;
      });
    }

    function scheduleSave() {
      if (!storageReady) {
        saveRequestedWhileLoading = true;
        return;
      }
      if (saveTimer) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(persistNow, 450);
    }

    function flushSaveRequestedWhileLoading() {
      if (!saveRequestedWhileLoading) return;
      saveRequestedWhileLoading = false;
      persistNow();
    }

    function validateProjectData(data) {
      if (!data || data.format !== "simulation-lab-project" || data.dataVersion !== 1 ||
          !Array.isArray(data.components) || data.components.length > 500) {
        return { valid: false, reason: "מבנה הפרויקט אינו תקין." };
      }
      const ids = new Set();
      for (const saved of data.components) {
        if (!saved || typeof saved !== "object" ||
            !CATALOG.some(function (item) { return item.id === saved.type; }) ||
            typeof saved.id !== "string" || !saved.id || saved.id.length > 200 || ids.has(saved.id)) {
          return { valid: false, reason: "נמצא רכיב לא תקין או מזהה כפול." };
        }
        ids.add(saved.id);
        for (const key of ["position", "scale"]) {
          const values = saved[key];
          if (!Array.isArray(values) || values.length !== 3 ||
              !values.every(function (value) { return Number.isFinite(value); })) {
            return { valid: false, reason: "נמצאו נתוני מיקום או שינוי צורה לא תקינים." };
          }
        }
        // Older saves used Euler.toArray(), which includes a fourth rotation-order value.
        const rotation = saved.rotation;
        const validRotationOrder = rotation && rotation.length === 4 &&
          ["XYZ", "YZX", "ZXY", "XZY", "YXZ", "ZYX"].includes(rotation[3]);
        if (!Array.isArray(rotation) ||
            (rotation.length !== 3 && !validRotationOrder) ||
            !rotation.slice(0, 3).every(function (value) { return Number.isFinite(value); })) {
          return { valid: false, reason: "נמצאו נתוני מיקום או שינוי צורה לא תקינים." };
        }
        if (saved.position.some(function (value) { return Math.abs(value) > 10000; }) ||
            saved.rotation.some(function (value) { return Math.abs(value) > 100000; }) ||
            saved.scale.some(function (value) { return value <= 0 || value > 100; })) {
          return { valid: false, reason: "נמצאו נתוני רכיב מחוץ לטווח בטוח." };
        }
        for (const key of ["dimensions", "baseDimensions"]) {
          const dimensions = saved[key] || {};
          if (!dimensions || typeof dimensions !== "object" || Array.isArray(dimensions)) {
            return { valid: false, reason: "נתוני מידות הרכיב אינם תקינים." };
          }
          for (const dimensionKey of Object.keys(dimensions)) {
            if (dimensionKey !== "unit" &&
                (!Number.isFinite(dimensions[dimensionKey]) || dimensions[dimensionKey] <= 0)) {
              return { valid: false, reason: "נמצאה מידת רכיב לא תקינה." };
            }
          }
        }
      }
      if (data.connections !== undefined && !Array.isArray(data.connections)) {
        return { valid: false, reason: "נתוני החיבורים אינם תקינים." };
      }
      if (data.assembly !== undefined && data.assembly !== null) {
        if (!window.SimulationAssembly || typeof window.SimulationAssembly.create !== "function") {
          return { valid: false, reason: "מודול המכלולים אינו זמין לטעינת נתוני ההרכבה." };
        }
        try {
          const candidateAssembly = window.SimulationAssembly.create({ data: data.assembly });
          const assemblyValidation = candidateAssembly.validate();
          if (!assemblyValidation.valid) {
            return { valid: false, reason: "נתוני המכלול אינם תקינים: " + assemblyValidation.errors.join(" ") };
          }
          const linkedIds = new Set();
          candidateAssembly.getNodes().forEach(function (node) {
            if (!node.componentId) return;
            if (linkedIds.has(node.componentId)) throw new Error("רכיב מקושר יותר מפעם אחת למכלול.");
            linkedIds.add(node.componentId);
            if (!ids.has(node.componentId)) throw new Error("המכלול מפנה לרכיב שאינו קיים בפרויקט.");
          });
        } catch (assemblyError) {
          return { valid: false, reason: "נתוני המכלול אינם תקינים: " + (assemblyError.message || "שגיאה") };
        }
      }
      return { valid: true };
    }

    async function restoreLocalProject() {
      if (!window.SimulationStorage) {
        storageFailed = true;
        storageFailureReason = "מערכת השמירה המקומית לא נטענה.";
        status.textContent = storageFailureReason + " היצירה נעולה כדי למנוע אובדן נתונים."
        return;
      }
      try {
        await window.SimulationStorage.open();
        if (window.SimulationStorage.requestPersistentStorage) {
          window.SimulationStorage.requestPersistentStorage().catch(function () {});
        }

        const record = await window.SimulationStorage.loadProject(STORAGE_PROJECT_ID);
        let data = record && record.data;
        let recoveredFromVersion = false;
        if (data && !validateProjectData(data).valid) {
          const backups = await window.SimulationStorage.loadVersions(STORAGE_PROJECT_ID);
          const validBackup = backups.find(function (backup) {
            return backup && validateProjectData(backup.data).valid;
          });
          if (!validBackup) {
            storageFailed = true;
            storageFailureReason = "השמירה הקיימת אינה תקינה ולא נמצאה גרסת שחזור תקינה.";
            status.textContent = storageFailureReason + " הנתונים המקוריים נשמרו ללא שינוי; היצירה נעולה כדי למנוע דריסה."
            return;
          }
          data = validBackup.data;
          recoveredFromVersion = true;
        }

        if (data && validateProjectData(data).valid) {
          if (window.SimulationAssembly) {
            assemblyModel = data.assembly
              ? window.SimulationAssembly.create({ data: data.assembly })
              : window.SimulationAssembly.create({ name: "המכלול הראשי" });
          }
          data.components.forEach(function (saved) {
            const object = createComponent(saved.type, THREE);
            object.userData.componentId = saved.id;
            object.userData.displayName = saved.name || object.userData.displayName;
            object.position.fromArray(saved.position);
            object.rotation.order = saved.rotation[3] || "XYZ";
            object.rotation.set(saved.rotation[0], saved.rotation[1], saved.rotation[2]);
            object.scale.fromArray(saved.scale);
            object.userData.dimensions = Object.assign({}, object.userData.dimensions || {}, saved.dimensions || {});
            object.userData.baseDimensions = Object.assign({}, object.userData.dimensions, saved.baseDimensions || {});
            object.userData.transformSpace = saved.transformSpace === "global" || saved.transformSpace === "local"
            ? saved.transformSpace
            : (data && data.editor && data.editor.transformSpace === "global" ? "global" : "local");
            object.userData.snapEnabled = typeof saved.snapEnabled === "boolean"
              ? saved.snapEnabled
              : (data && data.editor && typeof data.editor.snapEnabled === "boolean" ? data.editor.snapEnabled : true);
          sceneApi.scene.add(object);
            enforceFloorClearance(object);
            count += 1;
          });
        }

        if (window.SimulationConnectors) {
          window.SimulationConnectors.setConnections(data && data.connections, getSceneComponents());
        }
        // Migrate older saved projects and ensure every live component has an assembly node.
        syncAssemblyWithScene();
        if (data && data.view && typeof sceneApi.setViewState === "function") {
          sceneApi.setViewState(data.view);
        }
        if (data && data.editor) {
          if (data.editor.manualMode === "move" || data.editor.manualMode === "scale") {
            manualMode = data.editor.manualMode;
            properties.querySelectorAll("[data-manual-mode]").forEach(function (button) {
              button.setAttribute("aria-pressed", String(button.getAttribute("data-manual-mode") === manualMode));
            });
          }
          if (["single", "direct", "all"].includes(data.editor.movementScope)) {
            movementScope = data.editor.movementScope;
            movementScopeSelect.value = movementScope;
          }
          if (["single", "direct", "all"].includes(data.editor.rotationScope)) {
            rotationScope = data.editor.rotationScope;
            rotationScopeSelect.value = rotationScope;
          }
          if (Number.isFinite(data.editor.manualStep) && data.editor.manualStep > 0) {
            manualStep = Math.min(1, Math.max(0.01, data.editor.manualStep));
            controlDock.querySelectorAll("[data-step]").forEach(function (button) {
              button.setAttribute("aria-pressed", String(Number(button.dataset.step) === manualStep));
            });
          }
          if (Array.isArray(data.editor.activeAxes)) {
            activeAxes.clear();
            data.editor.activeAxes.forEach(function (axis) {
              if (axis === "x" || axis === "y" || axis === "z") activeAxes.add(axis);
            });
            properties.querySelectorAll("[data-manual-axis]").forEach(function (button) {
              button.setAttribute("aria-pressed", String(activeAxes.has(button.getAttribute("data-manual-axis"))));
            });
          }
        }

        storageReady = true;
        if (recoveredFromVersion) {
          status.textContent = "השמירה הראשית לא הייתה תקינה. נטענה גרסת שחזור קודמת.";
          const restored = await persistNow({ skipBackup: true });
          if (!restored) status.textContent = "גרסת השחזור נטענה, אך לא הצלחנו לשמור אותה כפרויקט הראשי. השאר את האפליקציה פתוחה ונסה שוב.";
        } else {
          status.textContent = data ? "הפרויקט המקומי נטען בהצלחה." : "השמירה המקומית מוכנה.";
        }
        flushSaveRequestedWhileLoading();
      } catch (error) {
        storageFailed = true;
        storageFailureReason = error && error.message ? error.message : String(error || "שגיאה לא מזוהה");
        status.textContent = "לא ניתן לטעון את הפרויקט השמור: " + storageFailureReason + ". היצירה נעולה כדי למנוע דריסת נתונים."
        console.error("Local project restore failed:", error);
        // Never save an empty scene after a failed restore; preserve the existing database record.
      }
    }

    canvas.addEventListener("simulation:viewchange", scheduleSave);
    window.addEventListener("pagehide", persistNow);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") persistNow();
    });
    function isSnapEnabled(object) {
      return !!object && object.userData.snapEnabled !== false;
    }
    // Magnet radius: releasing within this distance of a free port pulls
    // the component into exact face-to-face alignment automatically.
    const SNAP_DISTANCE = 1.1;
    const activeAxes = new Set(["x", "y", "z"]);
    const manualStatus = properties.querySelector("#manual-transform-status");
    let gizmo = null;
    let assemblyBoundsBox = null;
    const gizmoHandles = [];
    // Fault 2 touch manipulation state.
    const pipeEndHandles = [];
    let bodyDragProxy = null;
    let selectedGhost = null;
    let selectedGhostEntries = [];
    let lastSelectionTap = null;
    let isolationOn = false;
    const isolationSavedMaterials = new Map();
    let radialMenu = null;
    let radialOpenedAt = 0;
    let longPressTimer = null;
    let longPressStart = null;
    // Ideas 2-5 are selectable test options: user toggles each on/off,
    // tries them, and later decides what becomes permanent. Default all on.
    const touchOptions = { sliders: true, pipeEnd: true, radial: true, isolation: true };
    try {
      const savedTouchOptions = JSON.parse(window.localStorage.getItem("simulation-lab-touch-options") || "null");
      if (savedTouchOptions && typeof savedTouchOptions === "object") {
        Object.keys(touchOptions).forEach(function (key) {
          if (typeof savedTouchOptions[key] === "boolean") touchOptions[key] = savedTouchOptions[key];
        });
      }
    } catch (error) { /* storage unavailable: keep defaults */ }
    function saveTouchOptions() {
      try {
        window.localStorage.setItem("simulation-lab-touch-options", JSON.stringify(touchOptions));
      } catch (error) { /* storage unavailable: options still apply now */ }
    }
    const activeCanvasPointers = new Set();
    // Independent manual-control dock. Component-specific layouts can be added later.
    const controlDock = document.createElement("section");
    controlDock.id = "manual-control-dock";
    controlDock.dir = "rtl";
    controlDock.hidden = true;
    controlDock.setAttribute("aria-label", "לוח שליטה ידנית");
    controlDock.innerHTML =
      '<div class="manual-dock-header">' +
        '<button type="button" id="manual-dock-toggle" aria-expanded="false" aria-controls="manual-dock-content" aria-label="פתח או צמצם את לוח השליטה">' +
          '<span class="manual-dock-grip" aria-hidden="true"></span>' +
          '<span class="manual-dock-heading"><strong>שליטה ידנית</strong><span id="manual-selected-name">רכיב נבחר</span></span>' +
          '<span class="manual-dock-chevron" aria-hidden="true">⌃</span>' +
        '</button>' +
        '<button type="button" class="manual-dock-quick" data-dock-quick="move">הזזה</button>' +
        '<button type="button" class="manual-dock-quick" data-dock-quick="rotate">סיבוב</button>' +
      '</div>' +
      '<div id="manual-dock-content">' +
        '<div class="manual-dock-tabs" role="tablist" aria-label="מדורי שליטה">' +
          '<button type="button" role="tab" data-dock-tab="move" aria-selected="true">הזזה</button>' +
          '<button type="button" role="tab" data-dock-tab="rotate" aria-selected="false">סיבוב</button>' +
          '<button type="button" role="tab" data-dock-tab="size" aria-selected="false">גודל</button>' +
          '<button type="button" role="tab" data-dock-tab="connections" aria-selected="false">חיבורים</button>' +
          '<button type="button" role="tab" data-dock-tab="options" aria-selected="false">אפשרויות</button>' +
        '</div>' +
        '<div class="manual-dock-panels">' +
          '<section class="manual-dock-panel" data-dock-panel="move" role="tabpanel">' +
            '<div class="manual-dpad">' +
              '<button type="button" data-move="z-" aria-label="קדימה">▲</button>' +
              '<button type="button" data-move="x-" aria-label="שמאלה">◀</button>' +
              '<button type="button" data-move="x+" aria-label="ימינה">▶</button>' +
              '<button type="button" data-move="z+" aria-label="אחורה">▼</button>' +
            '</div>' +
            '<small id="body-drag-hint">אפשר גם לגרור את גוף הרכיב להזזה</small>' +
            '<div class="manual-control-group"><strong>דיוק תנועה</strong><div class="manual-button-row manual-precision"><button type="button" data-step="0.01">1 ס"מ</button><button type="button" data-step="0.05" aria-pressed="true">5 ס"מ</button><button type="button" data-step="0.1">10 ס"מ</button><button type="button" data-step="0.25">25 ס"מ</button><button type="button" data-step="0.5">50 ס"מ</button><button type="button" data-step="1">1 מטר</button></div></div>' +
            '<label class="manual-scope-label">היקף הזזה<select id="movement-scope"><option value="single">רכיב בודד</option><option value="direct">מחוברים ישירות</option><option value="all">כל המערכת</option></select></label>' +
          '</section>' +
          '<section class="manual-dock-panel" data-dock-panel="rotate" role="tabpanel" hidden>' +
            '<div class="manual-control-group" id="rotation-controls"><strong>סיבוב ובחירת זווית</strong>' +
              '<div class="manual-button-row rotation-step-row"><button type="button" data-rotate="-15" aria-label="סובב מינוס 15 מעלות">↶ 15°−</button><button type="button" data-rotate="-5" aria-label="סובב מינוס 5 מעלות">5°−</button><button type="button" data-rotate="5" aria-label="סובב פלוס 5 מעלות">5°+</button><button type="button" data-rotate="15" aria-label="סובב פלוס 15 מעלות">15°+ ↷</button></div>' +
              '<div class="pipe-control-row rotation-angle-row"><label for="rotation-angle-range">זווית</label><button type="button" data-rotate="-5" aria-label="הקטן זווית">−</button><input id="rotation-angle-range" type="range" min="-180" max="180" step="5" value="0"><button type="button" data-rotate="5" aria-label="הגדל זווית">+</button><output id="rotation-angle-value">0°</output></div>' +
              '<div class="manual-button-row rotation-preset-row"><button type="button" data-rotate-preset="0">0°</button><button type="button" data-rotate-preset="45">45°</button><button type="button" data-rotate-preset="90">90°</button><button type="button" data-rotate-preset="180">180°</button></div>' +
              '<small id="rotation-note"></small></div>' +
            '<label class="manual-scope-label">היקף סיבוב<select id="rotation-scope"><option value="single">רכיב בודד</option><option value="direct">מחוברים ישירות</option><option value="all">כל המערכת</option></select></label>' +
            '<div class="manual-control-group"><strong>מערכת צירים</strong><div class="manual-transform-space" aria-label="מערכת צירים"><button type="button" data-transform-space="local" aria-pressed="true">מקומי</button><button type="button" data-transform-space="global" aria-pressed="false">גלובלי</button></div></div>' +
          '</section>' +
          '<section class="manual-dock-panel" data-dock-panel="size" role="tabpanel" hidden>' +
            '<div id="pipe-controls" hidden>' +
              '<strong>בקרת צינור</strong>' +
              '<div class="pipe-control-row"><label for="pipe-length-range">אורך</label><button type="button" data-pipe-step="length:-0.1" aria-label="קצר">−</button><input id="pipe-length-range" type="range" min="0.4" max="6" step="0.05" value="2"><button type="button" data-pipe-step="length:0.1" aria-label="הארך">+</button><output id="pipe-length-value">2.00 מ׳</output></div>' +
              '<div class="pipe-control-row"><label for="pipe-diameter-range">קוטר</label><button type="button" data-pipe-step="diameter:-0.02" aria-label="הקטן קוטר">−</button><input id="pipe-diameter-range" type="range" min="0.1" max="0.8" step="0.01" value="0.26"><button type="button" data-pipe-step="diameter:0.02" aria-label="הגדל קוטר">+</button><output id="pipe-diameter-value">0.26 מ׳</output></div>' +
              '<small id="pipe-controls-note">אפשר גם לגרור את קצה הצינור עצמו. בחיבור לנקודה קטנה או גדולה יותר, זווית וקוטר הצינור יותאמו — בלי רכיב מתאם.</small>' +
            '</div>' +
            '<div class="manual-scale"><strong>גודל כללי</strong><button type="button" data-scale="down" aria-label="הקטן">−</button><input id="manual-scale-range" type="range" min="25" max="300" value="100"><button type="button" data-scale="up" aria-label="הגדל">+</button><output id="manual-scale-value">100%</output></div>' +
            '<div class="manual-control-group"><strong>הרמה / הנמכה של כל הרכיב</strong><div class="manual-button-row"><button type="button" data-lift="1">⬆ הרם</button><button type="button" data-lift="-1">⬇ הורד</button></div></div>' +
            '<div class="manual-control-group"><strong>ממד הגובה (מידע בלבד)</strong><div class="manual-button-row"><output id="manual-height-value">0.00</output><span>לשינוי ממד השתמש במאפייני הרכיב</span></div></div>' +
          '</section>' +
          '<section class="manual-dock-panel" data-dock-panel="connections" role="tabpanel" hidden></section>' +
          '<section class="manual-dock-panel" data-dock-panel="options" role="tabpanel" hidden>' +
            '<div class="manual-options-actions">' +
              '<button type="button" id="snap-toggle" aria-pressed="true">הצמדה פעילה</button>' +
              '<button type="button" id="isolation-toggle" aria-pressed="false">מצב בידוד</button>' +
              '<button type="button" id="duplicate-selected-component">שכפל רכיב</button>' +
              '<button type="button" id="delete-selected-component" class="manual-delete-button">מחק רכיב נבחר</button>' +
            '</div>' +
            '<div id="touch-options">' +
              '<strong>אפשרויות מגע (לבדיקה)</strong>' +
              '<small>הפעל או כבה כל אפשרות, נסה אותה, ובהמשך תחליט מה נשאר קבוע. הבחירה נשמרת במכשיר.</small>' +
              '<div class="touch-options-grid">' +
                '<button type="button" data-touch-option="sliders" aria-pressed="true"><span class="touch-option-name">2 · מחווני זווית/אורך/קוטר</span><span class="touch-option-state">פעיל</span></button>' +
                '<button type="button" data-touch-option="pipeEnd" aria-pressed="true"><span class="touch-option-name">3 · גרירת קצה הצינור</span><span class="touch-option-state">פעיל</span></button>' +
                '<button type="button" data-touch-option="radial" aria-pressed="true"><span class="touch-option-name">4 · תפריט רדיאלי בלחיצה ארוכה</span><span class="touch-option-state">פעיל</span></button>' +
                '<button type="button" data-touch-option="isolation" aria-pressed="true"><span class="touch-option-name">5 · מצב בידוד</span><span class="touch-option-state">פעיל</span></button>' +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>' +
        '<p id="manual-dock-status" role="status">בחר רכיב כדי להתחיל לערוך.</p>' +
      '</div>';
    // Bottom-sheet state: collapsed slim bar by default; open/tab remembered
    // for this session only, so a fresh visit starts unobstructed.
    const manualDockToggle = controlDock.querySelector("#manual-dock-toggle");
    const dockTabButtons = Array.from(controlDock.querySelectorAll("[data-dock-tab]"));
    const dockPanels = Array.from(controlDock.querySelectorAll("[data-dock-panel]"));
    let dockTab = "move";
    function saveDockState() {
      try {
        window.sessionStorage.setItem("simulation-lab-dock", JSON.stringify({
          open: !controlDock.classList.contains("is-collapsed"), tab: dockTab
        }));
      } catch (error) { /* session storage unavailable */ }
    }
    function setDockOpen(open) {
      controlDock.classList.toggle("is-collapsed", !open);
      manualDockToggle.setAttribute("aria-expanded", String(open));
      saveDockState();
    }
    function setDockTab(tab, open) {
      if (!dockPanels.some(function (panel) { return panel.getAttribute("data-dock-panel") === tab; })) tab = "move";
      dockTab = tab;
      dockTabButtons.forEach(function (button) {
        button.setAttribute("aria-selected", String(button.getAttribute("data-dock-tab") === tab));
      });
      dockPanels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-dock-panel") !== tab;
      });
      if (open) setDockOpen(true); else saveDockState();
    }
    controlDock.classList.add("is-collapsed");
    try {
      const savedDock = JSON.parse(window.sessionStorage.getItem("simulation-lab-dock") || "null");
      if (savedDock && typeof savedDock === "object") {
        setDockTab(savedDock.tab || "move", false);
        if (savedDock.open) setDockOpen(true);
      }
    } catch (error) { /* keep collapsed default */ }
    let dockSwipeHandledAt = 0;
    manualDockToggle.addEventListener("click", function () {
      if (Date.now() - dockSwipeHandledAt < 350) return; // swipe already handled it
      setDockOpen(controlDock.classList.contains("is-collapsed"));
    });
    dockTabButtons.forEach(function (button) {
      button.addEventListener("click", function () { setDockTab(button.getAttribute("data-dock-tab"), true); });
    });
    controlDock.querySelectorAll("[data-dock-quick]").forEach(function (button) {
      button.addEventListener("click", function () { setDockTab(button.getAttribute("data-dock-quick"), true); });
    });
    // Swipe up on the header opens, swipe down collapses.
    let dockSwipeStartY = null;
    const dockHeader = controlDock.querySelector(".manual-dock-header");
    dockHeader.addEventListener("pointerdown", function (event) { dockSwipeStartY = event.clientY; });
    dockHeader.addEventListener("pointerup", function (event) {
      if (dockSwipeStartY === null) return;
      const delta = event.clientY - dockSwipeStartY;
      dockSwipeStartY = null;
      if (delta > 32) { dockSwipeHandledAt = Date.now(); setDockOpen(false); }
      else if (delta < -32) { dockSwipeHandledAt = Date.now(); setDockOpen(true); }
    });
    workspace.appendChild(controlDock);
    const connectionManager = document.createElement("section");
    connectionManager.id = "selected-component-connections";
    connectionManager.dir = "rtl";
    connectionManager.innerHTML = '<strong>חיבורים של הרכיב</strong><button type="button" id="reconnect-selected-component">חבר לנקודה פנויה</button><div id="reconnect-options"></div><div id="selected-connections-list"></div><small>בחיבור מחדש של קצה בודד, הרכיב אינו זז והחיבור הקיים נשמר.</small>';
    controlDock.querySelector('[data-dock-panel="connections"]').appendChild(connectionManager);
    const selectedConnectionsList = connectionManager.querySelector("#selected-connections-list");
    const reconnectOptions = connectionManager.querySelector("#reconnect-options");
    const reconnectButton = connectionManager.querySelector("#reconnect-selected-component");
    deleteButton = controlDock.querySelector("#delete-selected-component");
    let manualStep = 0.05;
    let movementScope = "single";
    let rotationScope = "single";
    const movementScopeSelect = controlDock.querySelector("#movement-scope");
    const rotationScopeSelect = controlDock.querySelector("#rotation-scope");
    movementScopeSelect.addEventListener("change", function () {
      movementScope = ["single", "direct", "all"].includes(movementScopeSelect.value) ? movementScopeSelect.value : "single";
      dockStatus.textContent = "היקף ההזזה עודכן.";
      scheduleSave();
    });
    rotationScopeSelect.addEventListener("change", function () {
      rotationScope = ["single", "direct", "all"].includes(rotationScopeSelect.value) ? rotationScopeSelect.value : "single";
      dockStatus.textContent = "היקף הסיבוב עודכן.";
      refreshManualDock();
      scheduleSave();
    });
    const selectedName = controlDock.querySelector("#manual-selected-name");
    const heightValue = controlDock.querySelector("#manual-height-value");
    const scaleRange = controlDock.querySelector("#manual-scale-range");
    const scaleValue = controlDock.querySelector("#manual-scale-value");
    const dockStatus = controlDock.querySelector("#manual-dock-status");
    const isolationToggle = controlDock.querySelector("#isolation-toggle");
    const pipeControls = controlDock.querySelector("#pipe-controls");
    const rotationAngleRange = controlDock.querySelector("#rotation-angle-range");
    const rotationAngleValue = controlDock.querySelector("#rotation-angle-value");
    const rotationNote = controlDock.querySelector("#rotation-note");
    const pipeLengthRange = controlDock.querySelector("#pipe-length-range");
    const pipeDiameterRange = controlDock.querySelector("#pipe-diameter-range");
    const pipeLengthValue = controlDock.querySelector("#pipe-length-value");
    const pipeDiameterValue = controlDock.querySelector("#pipe-diameter-value");
    const pipeControlsNote = controlDock.querySelector("#pipe-controls-note");
    const touchOptionButtons = Array.from(controlDock.querySelectorAll("[data-touch-option]"));
    const snapToggle = controlDock.querySelector("#snap-toggle");
    controlDock.querySelectorAll("[data-transform-space]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!selected) return;
        selected.userData.transformSpace = button.getAttribute("data-transform-space");
        controlDock.querySelectorAll("[data-transform-space]").forEach(function (item) {
          item.setAttribute("aria-pressed", String(item.getAttribute("data-transform-space") === getTransformSpace()));
        });
        updateGizmo();
        dockStatus.textContent = getTransformSpace() === "local" ? "מצב מקומי: הצירים מסתובבים יחד עם הרכיב." : "מצב גלובלי: הצירים נשארים בכיווני העולם.";
        scheduleSave();
      });
    });

    snapToggle.addEventListener("click", function () {
      if (!selected) return;
      selected.userData.snapEnabled = !isSnapEnabled(selected);
      const enabled = isSnapEnabled(selected);
      snapToggle.setAttribute("aria-pressed", String(enabled));
      snapToggle.textContent = enabled ? "הצמדה פעילה" : "הצמדה כבויה";
      dockStatus.textContent = enabled ? "הצמדה לנקודות חיבור הופעלה לרכיב הנבחר." : "הצמדה כבויה לרכיב הנבחר; תנועה חופשית.";
      scheduleSave();
    });

    reconnectButton.addEventListener("click", function () {
      if (!selected || !window.SimulationConnectors) return;
      if (isComponentConnected(selected)) {
        renderReconnectOptions();
        return;
      }
      const match = window.SimulationConnectors.findBestMatch(selected, sceneApi.scene, THREE, SNAP_DISTANCE);
      if (!match) {
        dockStatus.textContent = "לא נמצאה נקודת חיבור פנויה ותואמת בקרבת הרכיב. קרב אותו לנקודה ונסה שוב.";
        return;
      }
      const targetName = match.candidate.userData.displayName || "רכיב";
      if (!window.confirm("לחבר את " + (selected.userData.displayName || "הרכיב") + " אל " + targetName + "?")) return;
      const initialTransform = captureComponentTransform(selected);
      if (!alignFaceToFace(match, true)) {
        restoreComponentTransform(selected, initialTransform);
        dockStatus.textContent = "לא ניתן ליצור חיבור אמיתי פנים־אל־פנים בנקודה זו (ייתכן שהרכיב ירד מתחת לרצפה). לא נוצר חיבור.";
        return;
      }
      if (hasExternalComponentCollision(selected, match.candidate)) {
        restoreComponentTransform(selected, initialTransform);
        dockStatus.textContent = "החיבור בוטל: המסלול יוצר התנגשות ברכיב אחר.";
        return;
      }
      if (!window.SimulationConnectors.registerConnection(selected, match)) {
        restoreComponentTransform(selected, initialTransform);
        dockStatus.textContent = "החיבור לא נוצר. ייתכן שנקודת החיבור כבר תפוסה.";
        return;
      }
      dockStatus.textContent = "החיבור נוצר ונשמר.";
      updateProperties();
      if (selectionBox) selectionBox.update();
      updateGizmo();
      refreshManualDock();
      persistNow();
    });

    function renderReconnectOptions() {
      if (!selected || !reconnectOptions || !window.SimulationConnectors) return;
      reconnectOptions.innerHTML = "";
      const connections = window.SimulationConnectors.getConnections();
      const componentId = String(selected.userData.componentId || "");
      const ports = selected.userData.connectorPorts || [];
      const freePorts = ports.filter(function (port) {
        return !connections.some(function (connection) {
          return (connection.a.componentId === componentId && connection.a.portId === port.id) ||
            (connection.b.componentId === componentId && connection.b.portId === port.id);
        });
      });
      if (!freePorts.length) {
        const note = document.createElement("small");
        note.textContent = "אין קצה פנוי ברכיב הזה.";
        reconnectOptions.appendChild(note);
        return;
      }
      const heading = document.createElement("small");
      heading.textContent = "בחר את הקצה המנותק שברצונך לחבר:";
      reconnectOptions.appendChild(heading);
      freePorts.forEach(function (sourcePort, sourceIndex) {
        const sourceButton = document.createElement("button");
        sourceButton.type = "button";
        sourceButton.textContent = "בחר קצה " + (sourceIndex + 1);
        sourceButton.style.cssText = "padding:8px;border:1px solid #438cbd;border-radius:8px;background:#18364a;color:#fff;text-align:right;";
        sourceButton.addEventListener("click", function () {
          reconnectOptions.querySelectorAll("[data-reconnect-target]").forEach(function (node) { node.remove(); });
          // The component must not move (its other end is connected), so
          // only an endpoint already touching face-to-face on the same
          // axis can be registered. Near or angled is not a connection.
          const matches = window.SimulationConnectors.findMatchesForPort(
            selected, sourcePort.id, sceneApi.scene, THREE, 0.15
          ).filter(function (match) {
            return faceToFaceState(selected, match.sourcePort, match.candidate, match.targetPort).ok;
          });
          if (!matches.length) {
            const note = document.createElement("small");
            note.dataset.reconnectTarget = "true";
            note.textContent = "לא נמצא קצה שצמוד ממש פנים־אל־פנים ובאותו ציר. קרב את הקצה עד מגע מלא של האוגנים ונסה שוב. הקצה המחובר לא יוזז.";
            reconnectOptions.appendChild(note);
            return;
          }
          matches.forEach(function (match) {
            const targetButton = document.createElement("button");
            targetButton.type = "button";
            targetButton.dataset.reconnectTarget = "true";
            const targetName = match.candidate.userData.displayName || "רכיב";
            targetButton.textContent = "חבר אל " + targetName + " – נקודה " + (match.targetPortIndex + 1);
            targetButton.style.cssText = "padding:8px;border:1px solid #438cbd;border-radius:8px;background:#18364a;color:#fff;text-align:right;";
            targetButton.addEventListener("click", function () {
              const message = "לחבר את הקצה המנותק אל " + targetName +
                "? הקצה שכבר מחובר יישאר במקומו והצינור לא יזוז.";
              if (!window.confirm(message)) return;
              if (!faceToFaceState(selected, match.sourcePort, match.candidate, match.targetPort).ok) {
                dockStatus.textContent = "הקצה כבר אינו צמוד פנים־אל־פנים, ולכן לא נוצר חיבור.";
                renderReconnectOptions();
                return;
              }
              if (!window.SimulationConnectors.registerConnection(selected, match)) {
                dockStatus.textContent = "החיבור לא נוצר. ייתכן שנקודת החיבור כבר נתפסה.";
                renderReconnectOptions();
                return;
              }
              dockStatus.textContent = "הקצה המנותק חובר. הקצה הקודם נשאר במקומו.";
              reconnectOptions.innerHTML = "";
              refreshManualDock();
              persistNow();
            });
            reconnectOptions.appendChild(targetButton);
          });
        });
        reconnectOptions.appendChild(sourceButton);
      });
    }

    function refreshConnectionManager() {
      if (!selectedConnectionsList) return;
      selectedConnectionsList.innerHTML = "";
      const selectedId = selected && selected.userData ? String(selected.userData.componentId || "") : "";
      const allConnections = window.SimulationConnectors
        ? window.SimulationConnectors.getConnections()
        : [];
      const related = allConnections.filter(function (connection) {
        return connection.a.componentId === selectedId || connection.b.componentId === selectedId;
      });
      if (!related.length) {
        const empty = document.createElement("small");
        empty.textContent = "אין חיבורים פעילים לרכיב הנבחר.";
        selectedConnectionsList.appendChild(empty);
        return;
      }
      const componentsById = new Map(getSceneComponents().map(function (object) {
        return [String(object.userData.componentId), object];
      }));
      related.forEach(function (connection) {
        const otherId = connection.a.componentId === selectedId
          ? connection.b.componentId
          : connection.a.componentId;
        const other = componentsById.get(otherId);
        const otherName = other && other.userData.displayName
          ? other.userData.displayName
          : "רכיב";
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "נתק חיבור אל " + otherName;
        button.setAttribute("aria-label", "נתק את החיבור אל " + otherName);
        button.style.cssText = "padding:9px;border:1px solid #a56b45;border-radius:8px;background:#3a2a20;color:#fff;text-align:right;";
        button.addEventListener("click", function () {
          if (!window.confirm("לנתק את החיבור אל " + otherName + "? הרכיבים והצינור לא יימחקו.")) return;
          if (!window.SimulationConnectors.removeConnection(connection.id)) {
            dockStatus.textContent = "החיבור כבר אינו קיים.";
            refreshConnectionManager();
            return;
          }
          dockStatus.textContent = "החיבור נותק. הרכיבים והצינור נשארו במקומם.";
          scheduleSave();
          refreshConnectionManager();
          refreshManualDock();
        });
        selectedConnectionsList.appendChild(button);
      });
    }

    function refreshManualDock() {
      if (!selected) { controlDock.hidden = true; return; }
      controlDock.hidden = false;
      selectedName.textContent = selected.userData.displayName || "רכיב";
      refreshConnectionManager();
      reconnectOptions.innerHTML = "";
      reconnectButton.textContent = isComponentConnected(selected) ? "בחר קצה מנותק לחיבור" : "חבר רכיב מנותק";
      deleteButton.textContent = "מחק " + (selected.userData.displayName || "רכיב");
      const snapEnabledForSelected = isSnapEnabled(selected);
      snapToggle.setAttribute("aria-pressed", String(snapEnabledForSelected));
      snapToggle.textContent = snapEnabledForSelected ? "הצמדה פעילה" : "הצמדה כבויה";
      controlDock.querySelectorAll("[data-transform-space]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.getAttribute("data-transform-space") === getTransformSpace()));
      });
      selected.updateMatrixWorld(true);
      const selectedBounds = new THREE.Box3().setFromObject(selected);
      heightValue.textContent = Math.max(0, selectedBounds.max.y - selectedBounds.min.y).toFixed(2);
      const percent = Math.round(((selected.scale.x + selected.scale.y + selected.scale.z) / 3) * 100);
      scaleRange.value = String(Math.max(25, Math.min(300, percent)));
      scaleValue.textContent = percent + "%";
      isolationToggle.hidden = !touchOptions.isolation;
      isolationToggle.setAttribute("aria-pressed", String(isolationOn));
      isolationToggle.textContent = isolationOn ? "בטל בידוד" : "מצב בידוד";
      syncTouchOptionButtons();
      syncRotationControls();
      syncPipeControls();
    }
    // Keep the complete component above the workspace floor after every transform.
    function enforceFloorClearance(object) {
      if (!object) return;
      // Lifting one side of a connection would open a gap at the flange
      // faces while the connection stays registered: never do that.
      // Group moves keep the whole assembly above the floor together.
      if (isComponentConnected(object)) return;
      object.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(object);
      if (Number.isFinite(bounds.min.y) && bounds.min.y < 0) {
        object.position.y -= bounds.min.y;
        object.updateMatrixWorld(true);
      }
    }

    // Oriented-box (OBB) collision guard. Axis-aligned boxes around rotated
    // flanges/pipes are far larger than the parts, so diagonal face-to-face
    // contact looked like centimetres of overlap and fitting was rejected.
    // OBBs follow each mesh, and flange faces that merely touch share only
    // a plane: zero overlap depth, not a collision.
    const COLLISION_OVERLAP_EPSILON = 0.002;

    function getComponentMeshObbs(component) {
      const obbs = [];
      if (!component) return obbs;
      component.updateMatrixWorld(true);
      component.traverse(function (node) {
        if (!node.isMesh || !node.visible || !node.geometry) return;
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
        const box = node.geometry.boundingBox;
        if (!box || box.isEmpty()) return;
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3()).applyMatrix4(node.matrixWorld);
        const e = node.matrixWorld.elements;
        const axes = [], half = [];
        const sizes = [size.x, size.y, size.z];
        for (let i = 0; i < 3; i += 1) {
          const axis = new THREE.Vector3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]);
          const scale = axis.length();
          if (!Number.isFinite(scale) || scale < 0.000001) return;
          axes.push(axis.multiplyScalar(1 / scale));
          half.push(sizes[i] / 2 * scale);
        }
        if (Number.isFinite(center.x) && Number.isFinite(center.y) && Number.isFinite(center.z)) {
          obbs.push({ center: center, axes: axes, half: half });
        }
      });
      return obbs;
    }

    function obbsHaveMeaningfulOverlap(a, b) {
      const delta = b.center.clone().sub(a.center);
      const candidates = a.axes.concat(b.axes);
      a.axes.forEach(function (axisA) {
        b.axes.forEach(function (axisB) {
          const cross = new THREE.Vector3().crossVectors(axisA, axisB);
          if (cross.lengthSq() > 0.000001) candidates.push(cross.normalize());
        });
      });
      for (let i = 0; i < candidates.length; i += 1) {
        const axis = candidates[i];
        let radiusA = 0, radiusB = 0;
        for (let j = 0; j < 3; j += 1) {
          radiusA += a.half[j] * Math.abs(a.axes[j].dot(axis));
          radiusB += b.half[j] * Math.abs(b.axes[j].dot(axis));
        }
        const overlap = radiusA + radiusB - Math.abs(delta.dot(axis));
        if (overlap <= COLLISION_OVERLAP_EPSILON) return false; // separated / just touching
      }
      return true;
    }

    function hasExternalComponentCollision(movingComponent, allowedMatingComponent) {
      if (!movingComponent) return true;
      sceneApi.scene.updateMatrixWorld(true);
      const movingObbs = getComponentMeshObbs(movingComponent);
      if (!movingObbs.length) return true;

      const otherComponents = getSceneComponents();
      for (let i = 0; i < otherComponents.length; i += 1) {
        const other = otherComponents[i];
        // The mating component is excluded: flange contact with its port
        // must never block the approach.
        if (other === movingComponent || other === allowedMatingComponent) continue;
        const otherObbs = getComponentMeshObbs(other);
        for (let a = 0; a < movingObbs.length; a += 1) {
          for (let b = 0; b < otherObbs.length; b += 1) {
            if (obbsHaveMeaningfulOverlap(movingObbs[a], otherObbs[b])) return true;
          }
        }
      }
      return false;
    }


    // ---- Real face-to-face connections ----
    // Every port sits exactly on the outer face of its flange, so a real
    // connection means: port points coincident (flange faces touching, no
    // gap, no penetration), axes anti-parallel and coaxial. Anything else
    // is not registered as a connection.
    const FACE_DISTANCE_TOLERANCE = 0.003; // 3 mm
    const FACE_AXIS_DOT = -0.9995; // within ~1.8 degrees of anti-parallel

    function portWorldState(object, port) {
      object.updateMatrixWorld(true);
      return {
        position: new THREE.Vector3().fromArray(port.position).applyMatrix4(object.matrixWorld),
        axis: new THREE.Vector3().fromArray(port.axis)
          .transformDirection(object.matrixWorld).normalize()
      };
    }
    function faceToFaceState(object, sourcePort, candidate, targetPort) {
      const source = portWorldState(object, sourcePort);
      const target = portWorldState(candidate, targetPort);
      const distance = source.position.distanceTo(target.position);
      const axisDot = source.axis.dot(target.axis);
      return {
        ok: distance <= FACE_DISTANCE_TOLERANCE && axisDot <= FACE_AXIS_DOT,
        distance: distance,
        axisDot: axisDot
      };
    }
    function componentBelowFloor(object) {
      object.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(object);
      return Number.isFinite(bounds.min.y) && bounds.min.y < -0.002;
    }
    // Align the selected component onto a match and prove the result is a
    // real face-to-face contact above the floor. A selected pipe also
    // adapts its diameter to the target port (never an adapter component).
    function alignFaceToFace(match, adaptDiameter) {
      if (!selected || !match || !window.SimulationConnectors) return false;
      if (adaptDiameter && selected.userData.componentType === "pipe") {
        const diameter = targetPortDiameter(match.candidate);
        selected.scale.y = diameter / 0.26;
        selected.scale.z = diameter / 0.26;
        selected.updateMatrixWorld(true);
        updateDimensionReadout();
      }
      if (!window.SimulationConnectors.alignToMatch(selected, match, THREE)) return false;
      if (componentBelowFloor(selected)) return false;
      return faceToFaceState(selected, match.sourcePort, match.candidate, match.targetPort).ok;
    }
    function captureAssemblyTransforms(objects) {
      return objects.map(function (object) {
        return { object: object, transform: captureComponentTransform(object) };
      });
    }
    function restoreAssemblyTransforms(saved) {
      (saved || []).forEach(function (item) {
        item.object.position.copy(item.transform.position);
        item.object.quaternion.copy(item.transform.quaternion);
        item.object.scale.copy(item.transform.scale);
        item.object.updateMatrixWorld(true);
      });
    }
    // Collision of a whole connected assembly against everything outside it.
    // Face-to-face flange contact shares only a plane, so it is not overlap.
    function hasAssemblyCollision(assembly) {
      const members = new Set(assembly);
      const memberBounds = assembly.map(getComponentMeshObbs);
      const others = getSceneComponents().filter(function (object) { return !members.has(object); });
      for (let i = 0; i < others.length; i += 1) {
        const otherBounds = getComponentMeshObbs(others[i]);
        for (let m = 0; m < memberBounds.length; m += 1) {
          for (let a = 0; a < memberBounds[m].length; a += 1) {
            for (let b = 0; b < otherBounds.length; b += 1) {
              if (obbsHaveMeaningfulOverlap(memberBounds[m][a], otherBounds[b])) return true;
            }
          }
        }
      }
      return false;
    }

    function captureComponentTransform(object) {
      return {
        position: object.position.clone(),
        quaternion: object.quaternion.clone(),
        scale: object.scale.clone()
      };
    }

    function restoreComponentTransform(object, snapshot) {
      if (!object || !snapshot) return;
      object.position.copy(snapshot.position);
      object.quaternion.copy(snapshot.quaternion);
      object.scale.copy(snapshot.scale);
      object.updateMatrixWorld(true);
      enforceFloorClearance(object);
    }

    function isComponentConnected(object) {
      return !!(object && window.SimulationConnectors &&
        window.SimulationConnectors.isComponentConnected(object.userData.componentId));
    }

    function rejectConnectedEdit() {
      manualStatus.textContent = "שינוי גודל של רכיב מחובר בנפרד אינו זמין כרגע.";
      dockStatus.textContent = manualStatus.textContent;
      return false;
    }

    function getTransformTargets(scope) {
      if (!selected) return [];
      if (activeAssemblyId && assemblyModel) {
        const componentIds = new Set();
        const pending = [activeAssemblyId];
        while (pending.length) {
          const parentId = pending.shift();
          assemblyModel.getNodes().filter(function (node) { return node.parentId === parentId; }).forEach(function (node) {
            if (node.componentId) componentIds.add(String(node.componentId));
            else pending.push(node.id);
          });
        }
        const members = getSceneComponents().filter(function (object) {
          return componentIds.has(String(object.userData.componentId));
        });
        return members.length ? members : [selected];
      }
      if (scope === "single" || !window.SimulationConnectors) return [selected];
      const items = getSceneComponents();
      const byId = new Map(items.map(function (item) { return [String(item.userData.componentId), item]; }));
      const start = String(selected.userData.componentId);
      const adjacency = new Map();
      window.SimulationConnectors.getConnections().forEach(function (connection) {
        const a = String(connection.a.componentId), b = String(connection.b.componentId);
        if (!adjacency.has(a)) adjacency.set(a, new Set());
        if (!adjacency.has(b)) adjacency.set(b, new Set());
        adjacency.get(a).add(b); adjacency.get(b).add(a);
      });
      if (scope === "direct") return [selected].concat(Array.from(adjacency.get(start) || []).map(function (id) { return byId.get(id); }).filter(Boolean));
      const seen = new Set([start]), queue = [start];
      while (queue.length) (adjacency.get(queue.shift()) || new Set()).forEach(function (id) {
        if (!seen.has(id)) { seen.add(id); queue.push(id); }
      });
      return Array.from(seen).map(function (id) { return byId.get(id); }).filter(Boolean);
    }

    function keepTransformGroupAboveFloor(objects) {
      sceneApi.scene.updateMatrixWorld(true);
      let lowest = Infinity;
      objects.forEach(function (object) {
        object.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(object);
        if (Number.isFinite(bounds.min.y)) lowest = Math.min(lowest, bounds.min.y);
      });
      if (Number.isFinite(lowest) && lowest < 0) objects.forEach(function (object) {
        object.position.y -= lowest;
        object.updateMatrixWorld(true);
      });
    }

    function moveTransformGroup(objects, delta) {
      objects.forEach(function (object) { object.position.add(delta); });
      keepTransformGroupAboveFloor(objects);
    }

    function rotateTransformGroup(objects, radians) {
      if (!selected || !objects.length) return;
      let pivot = selected.position.clone();
      if (activeAssemblyId) {
        const bounds = new THREE.Box3();
        bounds.makeEmpty();
        objects.forEach(function (object) {
          object.updateMatrixWorld(true);
          bounds.union(new THREE.Box3().setFromObject(object));
        });
        if (!bounds.isEmpty()) pivot = bounds.getCenter(new THREE.Vector3());
      }
      const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), radians);
      objects.forEach(function (object) {
        object.position.sub(pivot).applyQuaternion(rotation).add(pivot);
        object.quaternion.premultiply(rotation);
        object.updateMatrixWorld(true);
      });
      keepTransformGroupAboveFloor(objects);
    }

    function applyManualChange(message) {
      if (!selected) return;
      enforceFloorClearance(selected);
      updateProperties();
      if (selectionBox) selectionBox.update();
      updateGizmo();
      refreshManualDock();
      dockStatus.textContent = message;
      scheduleSave();
    }
    function tryConnectAfterNudge(initialTransform) {
      if (!selected || !isSnapEnabled(selected) || !window.SimulationConnectors ||
          isComponentConnected(selected)) return "";
      const match = window.SimulationConnectors.findBestMatch(
        selected, sceneApi.scene, THREE, SNAP_DISTANCE
      );
      if (!match) return "";
      if (!alignFaceToFace(match, true)) {
        restoreComponentTransform(selected, initialTransform);
        return "החיבור האוטומטי נדחה: לא ניתן להצמיד את האוגנים פנים־אל־פנים מעל הרצפה. לא נוצר חיבור.";
      }
      if (hasExternalComponentCollision(selected, match.candidate)) {
        restoreComponentTransform(selected, initialTransform);
        return "החיבור האוטומטי נדחה: קיימת התנגשות ברכיב אחר.";
      }
      if (!window.SimulationConnectors.registerConnection(selected, match)) {
        restoreComponentTransform(selected, initialTransform);
        return "החיבור האוטומטי לא נוצר: נקודת החיבור כבר תפוסה.";
      }
      return "הרכיב הוצמד וחובר אוטומטית לרכיב הסמוך.";
    }

    controlDock.querySelectorAll("[data-move]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!selected) return;
        const direction = button.getAttribute("data-move");
        // Arrows move straight on the grid, never diagonal ("crooked"):
        // pick, among ±X/±Z, the single world axis whose projected screen
        // best matches the arrow (right/left/forward/back on screen).
        const arrowTarget = direction === "x+" ? { x: 1, y: 0 }
          : direction === "x-" ? { x: -1, y: 0 }
          : direction === "z-" ? { x: 0, y: 1 } : { x: 0, y: -1 };
        const originScreen = selected.position.clone().project(sceneApi.camera);
        let bestAxis = null, bestScore = -Infinity;
        [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0),
         new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)].forEach(function (axis) {
          const endScreen = selected.position.clone().add(axis).project(sceneApi.camera);
          const sx = endScreen.x - originScreen.x;
          const sy = endScreen.y - originScreen.y;
          const length = Math.hypot(sx, sy) || 1;
          const score = (sx / length) * arrowTarget.x + (sy / length) * arrowTarget.y;
          if (score > bestScore) { bestScore = score; bestAxis = axis; }
        });
        const delta = bestAxis.multiplyScalar(manualStep);
        const initialTransform = captureComponentTransform(selected);
        moveTransformGroup(getTransformTargets(movementScope), delta);
        const connectionMessage = movementScope === "single"
          ? tryConnectAfterNudge(initialTransform)
          : "";
        applyManualChange(connectionMessage || (movementScope === "single"
          ? "המיקום עודכן."
          : "הרכיבים בקבוצה הוזזו יחד."));
      });
    });
    controlDock.querySelectorAll("[data-lift]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!selected) return;
        const direction = Number(button.dataset.lift);
        moveTransformGroup(getTransformTargets(movementScope), new THREE.Vector3(0, direction * manualStep, 0));
        applyManualChange(direction > 0 ? "הרכיב או הקבוצה הורמו." : "הרכיב או הקבוצה הונמכו.");
      });
    });
    controlDock.querySelectorAll("[data-height]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!selected) return;
        if (isComponentConnected(selected)) return rejectConnectedEdit();

        // Change the component's vertical size while keeping its base on the floor.
        selected.updateMatrixWorld(true);
        const beforeBounds = new THREE.Box3().setFromObject(selected);
        const currentHeight = beforeBounds.max.y - beforeBounds.min.y;
        const currentScaleY = Math.max(0.0001, Math.abs(selected.scale.y));
        const baseHeight = currentHeight / currentScaleY;
        if (!Number.isFinite(baseHeight) || baseHeight <= 0) return;

        const direction = Number(button.dataset.height);
        const nextScaleY = THREE.MathUtils.clamp(
          selected.scale.y + (direction * manualStep / baseHeight),
          0.05,
          20
        );
        selected.scale.y = nextScaleY;

        selected.updateMatrixWorld(true);
        const afterBounds = new THREE.Box3().setFromObject(selected);
        if (Number.isFinite(afterBounds.min.y)) {
          selected.position.y -= afterBounds.min.y;
        }

        applyManualChange("גובה הרכיב עודכן; הבסיס נשאר צמוד לרצפה.");
      });
    });
    // ---- Rotation / angle choice for ANY selected component ----
    function normalizeDegrees(degrees) {
      let value = degrees;
      while (value > 180) value -= 360;
      while (value <= -180) value += 360;
      return value;
    }
    function selectedYawDegrees() {
      if (!selected) return 0;
      const axis = new THREE.Vector3(1, 0, 0).applyQuaternion(selected.quaternion);
      if (Math.hypot(axis.x, axis.z) < 0.000001) {
        return normalizeDegrees(THREE.MathUtils.radToDeg(selected.rotation.y));
      }
      return normalizeDegrees(THREE.MathUtils.radToDeg(Math.atan2(-axis.z, axis.x)));
    }
    function rotationLocked() {
      return isPipeSelected() && rotationScope === "single" &&
        (isComponentConnected(selected) || !!activeAssemblyId);
    }
    function syncRotationControls() {
      if (!rotationAngleRange || !selected) return;
      const yaw = selectedYawDegrees();
      rotationAngleRange.value = String(THREE.MathUtils.clamp(Math.round(yaw / 5) * 5, -180, 180));
      rotationAngleValue.textContent = Math.round(yaw) + "°";
      const locked = rotationLocked();
      rotationAngleRange.disabled = locked;
      controlDock.querySelectorAll("[data-rotate], [data-rotate-preset]").forEach(function (button) {
        button.disabled = locked;
      });
      rotationNote.textContent = locked
        ? "הצינור מחובר: סיבוב בודד נעול כדי לא לשבור חיבור. בחר היקף סיבוב רחב יותר או נתק קודם."
        : "";
    }
    function applyRotationDelta(deltaDegrees) {
      if (!selected) return;
      if (rotationLocked()) { rejectConnectedEdit(); syncRotationControls(); return; }
      rotateTransformGroup(getTransformTargets(rotationScope),
        THREE.MathUtils.degToRad(deltaDegrees));
      applyManualChange((rotationScope === "single"
        ? "הסיבוב עודכן ל־" : "הקבוצה הסתובבה ל־") +
        Math.round(selectedYawDegrees()) + "°.");
    }
    function applyAbsoluteYaw(targetDegrees) {
      if (!selected) return;
      if (rotationLocked()) { rejectConnectedEdit(); syncRotationControls(); return; }
      const target = THREE.MathUtils.clamp(targetDegrees, -180, 180);
      const delta = normalizeDegrees(target - selectedYawDegrees());
      rotateTransformGroup(getTransformTargets(rotationScope),
        THREE.MathUtils.degToRad(delta));
      applyManualChange("זווית הסיבוב: " + Math.round(target) + "°.");
    }
    controlDock.querySelectorAll("[data-rotate]").forEach(function (button) {
      button.addEventListener("click", function () {
        applyRotationDelta(Number(button.dataset.rotate));
      });
    });
    controlDock.querySelectorAll("[data-rotate-preset]").forEach(function (button) {
      button.addEventListener("click", function () {
        applyAbsoluteYaw(Number(button.dataset.rotatePreset));
      });
    });
    rotationAngleRange.addEventListener("input", function () {
      applyAbsoluteYaw(Number(rotationAngleRange.value));
    });
    controlDock.querySelectorAll("[data-step]").forEach(function (button) {
      button.addEventListener("click", function () {
        manualStep = Number(button.dataset.step);
        controlDock.querySelectorAll("[data-step]").forEach(function (item) {
          item.setAttribute("aria-pressed", String(item === button));
        });
        dockStatus.textContent = "דיוק התנועה עודכן.";
        scheduleSave();
      });
    });
    controlDock.querySelectorAll("[data-scale]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!selected) return;
        if (isComponentConnected(selected)) return rejectConnectedEdit();
        const factor = button.dataset.scale === "up" ? 1.05 : 0.95;
        selected.scale.multiplyScalar(factor);
        updateDimensionReadout();
        applyManualChange("גודל הרכיב עודכן.");
      });
    });
    scaleRange.addEventListener("input", function () {
      if (!selected) return;
      if (isComponentConnected(selected)) return rejectConnectedEdit();
      const target = Number(scaleRange.value) / 100;
      const current = (selected.scale.x + selected.scale.y + selected.scale.z) / 3;
      const factor = target / Math.max(0.001, current);
      selected.scale.multiplyScalar(factor);
      updateDimensionReadout();
      applyManualChange("גודל הרכיב עודכן.");
    });


    // ---- Fault 2 (idea 2): pipe sliders / steppers ----
    function isPipeSelected() {
      return !!(selected && selected.userData.componentType === "pipe");
    }
    function pipeYawDegrees() {
      const axis = new THREE.Vector3(1, 0, 0).applyQuaternion(selected.quaternion);
      return THREE.MathUtils.radToDeg(Math.atan2(-axis.z, axis.x));
    }
    function pipeLengthMeters() { return 2 * selected.scale.x; }
    function pipeDiameterMeters() { return 0.26 * ((selected.scale.y + selected.scale.z) / 2); }
    function syncPipeControls() {
      if (!pipeControls) return;
      const show = isPipeSelected() && touchOptions.sliders;
      pipeControls.hidden = !show;
      if (!show) return;
      const connected = isComponentConnected(selected) || !!activeAssemblyId;
      pipeLengthRange.value = String(THREE.MathUtils.clamp(pipeLengthMeters(), 0.4, 6));
      pipeLengthValue.textContent = pipeLengthMeters().toFixed(2) + " מ׳";
      pipeDiameterRange.value = String(THREE.MathUtils.clamp(pipeDiameterMeters(), 0.1, 0.8));
      pipeDiameterValue.textContent = pipeDiameterMeters().toFixed(2) + " מ׳";
      [pipeLengthRange, pipeDiameterRange].forEach(function (input) {
        input.disabled = connected;
      });
      controlDock.querySelectorAll("[data-pipe-step]").forEach(function (button) {
        button.disabled = connected;
      });
      pipeControlsNote.textContent = connected
        ? "הצינור מחובר: המחוונים נעולים כדי לא לשבור חיבור. אפשר לגרור את הקצה הפנוי, או לנתק קודם."
        : (touchOptions.pipeEnd
          ? "אפשר גם לגרור את קצה הצינור עצמו. בחיבור לנקודה קטנה או גדולה יותר, זווית וקוטר הצינור יותאמו — בלי רכיב מתאם."
          : "גרירת קצה הצינור (אפשרות 3) כבויה כרגע.");
    }
    function applyPipeControl(kind, value) {
      if (!isPipeSelected() || !touchOptions.sliders) return;
      if (isComponentConnected(selected) || activeAssemblyId) {
        rejectConnectedEdit();
        syncPipeControls();
        return;
      }
      if (kind === "length") {
        selected.scale.x = THREE.MathUtils.clamp(value, 0.4, 6) / 2;
        updateDimensionReadout();
        applyManualChange("אורך הצינור: " + pipeLengthMeters().toFixed(2) + " מ׳.");
      } else if (kind === "diameter") {
        const scale = THREE.MathUtils.clamp(value, 0.1, 0.8) / 0.26;
        selected.scale.y = scale;
        selected.scale.z = scale;
        updateDimensionReadout();
        applyManualChange("קוטר הצינור: " + pipeDiameterMeters().toFixed(2) + " מ׳.");
      }
    }
    pipeLengthRange.addEventListener("input", function () { applyPipeControl("length", Number(pipeLengthRange.value)); });
    pipeDiameterRange.addEventListener("input", function () { applyPipeControl("diameter", Number(pipeDiameterRange.value)); });
    controlDock.querySelectorAll("[data-pipe-step]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!isPipeSelected()) return;
        const parts = button.getAttribute("data-pipe-step").split(":");
        const kind = parts[0], step = Number(parts[1]);
        const current = kind === "length" ? pipeLengthMeters() : pipeDiameterMeters();
        applyPipeControl(kind, current + step);
      });
    });

    // ---- Fault 2 (idea 3): drag a pipe end, adapt angle/diameter, no adapter ----
    function pipePortWorld(object, portIndex) {
      const port = (object.userData.connectorPorts || [])[portIndex];
      if (!port) return null;
      object.updateMatrixWorld(true);
      return new THREE.Vector3().fromArray(port.position).applyMatrix4(object.matrixWorld);
    }
    function isPortConnected(object, portIndex) {
      if (!window.SimulationConnectors) return false;
      const port = (object.userData.connectorPorts || [])[portIndex];
      if (!port) return false;
      const id = String(object.userData.componentId);
      return window.SimulationConnectors.getConnections().some(function (connection) {
        return (connection.a.componentId === id && connection.a.portId === port.id) ||
          (connection.b.componentId === id && connection.b.portId === port.id);
      });
    }
    // Place the selected pipe so one end sits at anchor and the dragged end
    // reaches target. Local +X is the pipe axis; ports are at x=+-1, y=0.20.
    function placePipeBetween(anchor, target, draggedEndIndex) {
      const direction = target.clone().sub(anchor);
      const length = THREE.MathUtils.clamp(direction.length(), 0.25, 15);
      if (direction.lengthSq() < 0.000001) direction.set(1, 0, 0);
      direction.normalize();
      const axisDirection = draggedEndIndex === 1 ? direction : direction.clone().negate();
      selected.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), axisDirection);
      selected.scale.x = length / 2;
      const center = anchor.clone().addScaledVector(direction, length / 2);
      const localCenterOffset = new THREE.Vector3(0, 0.2 * selected.scale.y, 0)
        .applyQuaternion(selected.quaternion);
      selected.position.copy(center).sub(localCenterOffset);
      selected.updateMatrixWorld(true);
      updateDimensionReadout();
      return length;
    }
    // Port bore diameter by component type (nominalDiameter is still null).
    function targetPortDiameter(candidate) {
      const base = { tank: 0.21, valve: 0.32, pump: 0.26, pipe: 0.26 };
      const type = candidate.userData.componentType;
      const value = (base[type] || 0.26) * Math.max(0.05, candidate.scale.y);
      return THREE.MathUtils.clamp(value, 0.08, 1.2);
    }
    function findPipeEndSnap(draggedEndIndex) {
      if (!window.SimulationConnectors) return null;
      const sourcePort = (selected.userData.connectorPorts || [])[draggedEndIndex];
      const endWorld = pipePortWorld(selected, draggedEndIndex);
      if (!sourcePort || !endWorld) return null;
      const occupied = new Set();
      window.SimulationConnectors.getConnections().forEach(function (connection) {
        occupied.add(connection.a.componentId + "|" + connection.a.portId);
        occupied.add(connection.b.componentId + "|" + connection.b.portId);
      });
      let best = null;
      getSceneComponents().forEach(function (candidate) {
        if (candidate === selected) return;
        (candidate.userData.connectorPorts || []).forEach(function (targetPort) {
          if (occupied.has(String(candidate.userData.componentId) + "|" + targetPort.id)) return;
          if (!window.SimulationConnectors.areCompatible(sourcePort, targetPort)) return;
          candidate.updateMatrixWorld(true);
          const targetPosition = new THREE.Vector3().fromArray(targetPort.position)
            .applyMatrix4(candidate.matrixWorld);
          const targetAxis = new THREE.Vector3().fromArray(targetPort.axis)
            .transformDirection(candidate.matrixWorld).normalize();
          const distance = endWorld.distanceTo(targetPosition);
          if (distance <= 1.5 && (!best || distance < best.distance)) {
            best = {
              distance: distance, candidate: candidate, sourcePort: sourcePort,
              targetPort: targetPort, targetPosition: targetPosition, targetAxis: targetAxis
            };
          }
        });
      });
      return best;
    }
    function finishPipeEndDrag(completedDrag) {
      const draggedEndIndex = completedDrag.endIndex;
      const anchorIndex = draggedEndIndex === 1 ? 0 : 1;
      const snap = isSnapEnabled(selected) ? findPipeEndSnap(draggedEndIndex) : null;
      if (!snap) {
        return "קצה הצינור הוזז. אורך: " + pipeLengthMeters().toFixed(2) +
          " מ׳, קוטר: " + pipeDiameterMeters().toFixed(2) + " מ׳. לא נמצאה נקודת חיבור קרובה.";
      }
      const targetName = snap.candidate.userData.displayName || "רכיב";
      const anchorConnected = isPortConnected(selected, anchorIndex);
      // Whole connected assembly on the anchor side, for exact restore.
      const assembly = anchorConnected ? getTransformTargets("all") : [selected];
      const savedAssembly = captureAssemblyTransforms(assembly);
      function rejectSnap(message) {
        restoreAssemblyTransforms(savedAssembly);
        updateDimensionReadout();
        return message;
      }
      if (assembly.indexOf(snap.candidate) !== -1) {
        return "החיבור אל " + targetName + " נדחה: הרכיב כבר מחובר לאותו מכלול. לא נוצר חיבור.";
      }
      // Adapt diameter to the target connection (smaller or larger).
      // No adapter component is ever created.
      const diameter = targetPortDiameter(snap.candidate);
      selected.scale.y = diameter / 0.26;
      selected.scale.z = diameter / 0.26;
      selected.updateMatrixWorld(true);

      if (!anchorConnected) {
        // Both ends free: align the pipe axis fully to the target port axis
        // so the flange faces meet parallel, coaxial and touching.
        const axisDirection = draggedEndIndex === 1
          ? snap.targetAxis.clone().negate() : snap.targetAxis.clone();
        const length = Math.max(0.25, pipeLengthMeters());
        const anchor = snap.targetPosition.clone()
          .addScaledVector(axisDirection, draggedEndIndex === 1 ? -length : length);
        placePipeBetween(anchor, snap.targetPosition, draggedEndIndex);
      } else {
        // Anchor end is connected. A straight pipe can only meet the target
        // face-to-face if its axis is parallel to the target axis; aiming
        // the end point at the port at an angle drives the pipe body into
        // the tank wall. So rotate the WHOLE connected assembly rigidly
        // (every existing connection inside it stays face-to-face) until
        // the pipe axis is coaxial with the target, then translate the
        // dragged flange face exactly onto the target flange face.
        const anchorWorld = pipePortWorld(selected, anchorIndex);
        const draggedWorld = pipePortWorld(selected, draggedEndIndex);
        const currentDirection = draggedWorld.clone().sub(anchorWorld).normalize();
        const desiredDirection = snap.targetAxis.clone().negate(); // anchor -> dragged
        const angle = Math.acos(THREE.MathUtils.clamp(
          currentDirection.dot(desiredDirection), -1, 1));
        const MAX_ASSEMBLY_ROTATION = Math.PI / 4; // 45 degrees
        if (angle > MAX_ASSEMBLY_ROTATION) {
          return rejectSnap("החיבור אל " + targetName + " לא נוצר: קצה הצינור אינו מול נקודת החיבור באותו ציר, " +
            "והקצה השני מחובר. הזז או סובב את הרכיב כך שהאוגנים יהיו זה מול זה, או נתק את הקצה השני ונסה שוב.");
        }
        const rotation = new THREE.Quaternion().setFromUnitVectors(currentDirection, desiredDirection);
        // Only the sideways offset moves the assembly; the along-axis part
        // is absorbed by changing the pipe length, as before.
        const delta = snap.targetPosition.clone().sub(draggedWorld);
        const translation = delta.clone()
          .addScaledVector(desiredDirection, -delta.dot(desiredDirection));
        assembly.forEach(function (object) {
          object.position.sub(draggedWorld).applyQuaternion(rotation)
            .add(draggedWorld).add(translation);
          object.quaternion.premultiply(rotation);
          object.updateMatrixWorld(true);
        });
        // Anchor face stayed coincident with its mating port through the
        // rigid move; now stretch the pipe along the shared axis so the
        // dragged flange face lands exactly on the target flange face.
        placePipeBetween(pipePortWorld(selected, anchorIndex),
          snap.targetPosition, draggedEndIndex);
        if (assembly.some(componentBelowFloor)) {
          return rejectSnap("החיבור אל " + targetName + " נדחה: היישור פנים־אל־פנים היה מוריד חלק מהמכלול מתחת לרצפה. לא נוצר חיבור.");
        }
        if (hasAssemblyCollision(assembly)) {
          return rejectSnap("החיבור אל " + targetName + " נדחה: היישור פנים־אל־פנים יוצר התנגשות ברכיב אחר. המכלול נשאר במקומו.");
        }
      }
      updateDimensionReadout();
      // Prove it before registering: faces touching, coaxial, above floor.
      const face = faceToFaceState(selected, snap.sourcePort, snap.candidate, snap.targetPort);
      if (!face.ok || componentBelowFloor(selected)) {
        return rejectSnap("החיבור אל " + targetName + " לא נוצר: האוגנים אינם צמודים פנים־אל־פנים באותו ציר. הצינור נשאר במקומו.");
      }
      if (!anchorConnected && hasExternalComponentCollision(selected, snap.candidate)) {
        return rejectSnap("החיבור אל " + targetName + " נדחה: קיימת התנגשות ברכיב אחר. הצינור נשאר במקומו.");
      }
      if (!window.SimulationConnectors.registerConnection(selected, snap)) {
        return rejectSnap("החיבור אל " + targetName + " לא נוצר: נקודת החיבור כבר תפוסה.");
      }
      return "הצינור חובר אל " + targetName + " פנים־אל־פנים: האוגנים צמודים באותו ציר והקוטר הותאם ל־" +
        diameter.toFixed(2) + " מ׳, בלי רכיב מתאם. אורך: " + pipeLengthMeters().toFixed(2) + " מ׳.";
    }

    // ---- Fault 2 (idea 5): isolation mode ----
    function restoreIsolationMaterials() {
      isolationSavedMaterials.forEach(function (original, mesh) {
        const current = mesh.material;
        mesh.material = original;
        if (current && current !== original) {
          (Array.isArray(current) ? current : [current]).forEach(function (m) {
            if (!(Array.isArray(original) ? original : [original]).includes(m)) m.dispose();
          });
        }
      });
      isolationSavedMaterials.clear();
    }
    function applyIsolation() {
      restoreIsolationMaterials();
      if (!isolationOn || !selected) return;
      getSceneComponents().forEach(function (object) {
        if (object === selected) return;
        object.traverse(function (node) {
          if (!node.isMesh || !node.material) return;
          if (!isolationSavedMaterials.has(node)) {
            isolationSavedMaterials.set(node, node.material);
          }
          const dim = function (material) {
            const clone = material.clone();
            clone.transparent = true;
            clone.opacity = 0.16;
            clone.depthWrite = false;
            return clone;
          };
          node.material = Array.isArray(node.material)
            ? node.material.map(dim) : dim(node.material);
        });
      });
    }
    function setIsolation(on) {
      if (on && !touchOptions.isolation) return;
      isolationOn = !!on;
      applyIsolation();
      isolationToggle.setAttribute("aria-pressed", String(isolationOn));
      isolationToggle.textContent = isolationOn ? "בטל בידוד" : "מצב בידוד";
      if (isolationOn && selected && typeof sceneApi.focusOn === "function") {
        sceneApi.focusOn(selected);
      }
      updateGizmo();
      dockStatus.textContent = isolationOn
        ? "מצב בידוד פעיל: שאר הרכיבים מעומעמים והמצלמה ממוקדת ברכיב הנבחר."
        : "מצב הבידוד בוטל.";
    }
    isolationToggle.addEventListener("click", function () {
      if (!selected || !touchOptions.isolation) return;
      setIsolation(!isolationOn);
    });

    // ---- Fault 2 (idea 4): long-press radial menu ----
    function openDockToControl(input, tab) {
      controlDock.hidden = false;
      if (!tab && input) {
        const panel = input.closest ? input.closest("[data-dock-panel]") : null;
        tab = panel ? panel.getAttribute("data-dock-panel") : "move";
      }
      setDockTab(tab || "move", true);
      if (input) {
        input.scrollIntoView({ block: "nearest" });
        try { input.focus({ preventScroll: true }); } catch (error) { input.focus(); }
      }
    }
    function duplicateSelectedComponent() {
      if (!selected || !storageReady) return;
      const source = selected;
      const copy = createComponent(source.userData.componentType, THREE);
      copy.position.copy(source.position).add(new THREE.Vector3(0.7, 0, 0.7));
      copy.quaternion.copy(source.quaternion);
      copy.scale.copy(source.scale);
      copy.userData.dimensions = Object.assign({}, source.userData.dimensions || {});
      copy.userData.baseDimensions = Object.assign({}, source.userData.baseDimensions || source.userData.dimensions || {});
      copy.userData.transformSpace = source.userData.transformSpace;
      copy.userData.snapEnabled = source.userData.snapEnabled;
      copy.userData.displayName = source.userData.displayName;
      sceneApi.scene.add(copy);
      count += 1;
      enforceFloorClearance(copy);
      selectObject(copy);
      dockStatus.textContent = (copy.userData.displayName || "הרכיב") + " שוכפל. החיבורים לא הועתקו.";
      persistNow();
      refreshComponentManager();
    }
    controlDock.querySelector("#duplicate-selected-component")
      .addEventListener("click", duplicateSelectedComponent);
    function closeRadialMenu() {
      if (radialMenu) radialMenu.hidden = true;
      if (!dragState) window.__simulationComponentDragging = false;
    }
    function radialAction(action) {
      closeRadialMenu();
      if (!selected) return;
      if (action === "rotate") {
        openDockToControl(rotationAngleRange, "rotate");
        dockStatus.textContent = "סיבוב: גרור את מחוון הזווית, השתמש בכפתורי הצעד או בחר זווית קבועה.";
      } else if (action === "length") {
        openDockToControl(isPipeSelected() && touchOptions.sliders ? pipeLengthRange : scaleRange, "size");
        dockStatus.textContent = isPipeSelected() && touchOptions.sliders
          ? "הארכת צינור: מחוון האורך, או גרירת קצה הצינור עצמו."
          : "שינוי גודל: השתמש במחוון הגודל בלוח השליטה.";
      } else if (action === "diameter") {
        openDockToControl(isPipeSelected() && touchOptions.sliders ? pipeDiameterRange : scaleRange, "size");
        dockStatus.textContent = isPipeSelected() && touchOptions.sliders
          ? "קוטר צינור: גרור את מחוון הקוטר."
          : "שינוי גודל: השתמש במחוון הגודל בלוח השליטה.";
      } else if (action === "duplicate") {
        duplicateSelectedComponent();
      } else if (action === "delete") {
        deleteSelectedComponent();
      }
    }
    function buildRadialMenu() {
      radialMenu = document.createElement("div");
      radialMenu.id = "radial-menu";
      radialMenu.dir = "rtl";
      radialMenu.hidden = true;
      radialMenu.setAttribute("aria-label", "תפריט פעולות מהיר");
      [["rotate", "סובב"], ["length", "הארך"], ["diameter", "קוטר"],
       ["duplicate", "שכפל"], ["delete", "מחק"]].forEach(function (item) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = item[1];
        button.setAttribute("data-radial-action", item[0]);
        button.addEventListener("click", function () {
          // Ignore the click produced by lifting the long-press finger.
          if (Date.now() - radialOpenedAt < 500) return;
          radialAction(item[0]);
        });
        radialMenu.appendChild(button);
      });
      workspace.appendChild(radialMenu);
      document.addEventListener("pointerdown", function (event) {
        if (!radialMenu || radialMenu.hidden) return;
        if (radialMenu.contains(event.target)) return;
        closeRadialMenu();
        event.preventDefault();
        event.stopPropagation();
      }, true);
    }
    buildRadialMenu();
    function openRadialMenu(clientX, clientY) {
      if (!selected || !radialMenu || !touchOptions.radial) return;
      const rect = workspace.getBoundingClientRect();
      const x = THREE.MathUtils.clamp(clientX - rect.left, 105, Math.max(105, rect.width - 105));
      const y = THREE.MathUtils.clamp(clientY - rect.top, 105, Math.max(105, rect.height - 105));
      radialMenu.style.left = x + "px";
      radialMenu.style.top = y + "px";
      radialMenu.hidden = false;
      radialOpenedAt = Date.now();
      window.__simulationComponentDragging = true;
      dockStatus.textContent = "תפריט מהיר: בחר פעולה, או גע מחוץ לתפריט כדי לסגור.";
    }
    function cancelLongPress() {
      if (longPressTimer) window.clearTimeout(longPressTimer);
      longPressTimer = null;
      longPressStart = null;
    }
    canvas.addEventListener("pointerdown", function (event) {
      activeCanvasPointers.add(event.pointerId);
      if (activeCanvasPointers.size > 1) { cancelLongPress(); return; }
      if (!selected || !touchOptions.radial || (event.button !== undefined && event.button !== 0)) return;
      if (dragState && dragState.mode !== "freeMove") return;
      const targets = [];
      selected.traverse(function (node) { if (node.isMesh) targets.push(node); });
      if (!makeRay(event).intersectObjects(targets, false).length) return;
      longPressStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
      longPressTimer = window.setTimeout(function () {
        const start = longPressStart;
        cancelLongPress();
        if (!start || !selected) return;
        if (dragState && dragState.mode !== "freeMove") return;
        if (dragState) dragState = null;
        openRadialMenu(start.x, start.y);
      }, 500);
    }, true);
    canvas.addEventListener("pointermove", function (event) {
      if (!longPressStart || event.pointerId !== longPressStart.pointerId) return;
      if (Math.hypot(event.clientX - longPressStart.x, event.clientY - longPressStart.y) > 10) {
        cancelLongPress();
      }
    }, true);
    ["pointerup", "pointercancel"].forEach(function (type) {
      canvas.addEventListener(type, function (event) {
        activeCanvasPointers.delete(event.pointerId);
        if (longPressStart && event.pointerId === longPressStart.pointerId) cancelLongPress();
      }, true);
    });

    // ---- Touch options 2-5: selectable test toggles, immediate effect ----
    const touchOptionLabels = {
      sliders: "2 · מחווני זווית/אורך/קוטר",
      pipeEnd: "3 · גרירת קצה הצינור",
      radial: "4 · תפריט רדיאלי בלחיצה ארוכה",
      isolation: "5 · מצב בידוד"
    };
    function syncTouchOptionButtons() {
      touchOptionButtons.forEach(function (button) {
        const key = button.getAttribute("data-touch-option");
        const on = !!touchOptions[key];
        button.setAttribute("aria-pressed", String(on));
        const state = button.querySelector(".touch-option-state");
        if (state) state.textContent = on ? "פעיל" : "כבוי";
      });
    }
    function cancelPipeEndDrag() {
      if (!dragState || dragState.mode !== "pipeEnd") return false;
      const initialTransform = dragState.initialTransform;
      dragState = null;
      window.__simulationComponentDragging = false;
      if (selected && initialTransform) restoreComponentTransform(selected, initialTransform);
      if (selected) { updateProperties(); }
      return true;
    }
    function applyTouchOption(key) {
      const on = !!touchOptions[key];
      if (key === "sliders") {
        syncPipeControls();
      } else if (key === "pipeEnd") {
        if (!on) cancelPipeEndDrag();
        if (selected) buildGizmo();
        syncPipeControls();
      } else if (key === "radial") {
        if (!on) { cancelLongPress(); closeRadialMenu(); }
      } else if (key === "isolation") {
        if (!on && isolationOn) setIsolation(false);
        isolationToggle.hidden = !on;
        if (selected) updateGizmo();
      }
      syncTouchOptionButtons();
      dockStatus.textContent = "אפשרות " + touchOptionLabels[key] + (on ? " הופעלה." : " כובתה.") +
        " הבחירה נשמרה במכשיר.";
    }
    touchOptionButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const key = button.getAttribute("data-touch-option");
        if (!Object.prototype.hasOwnProperty.call(touchOptions, key)) return;
        touchOptions[key] = !touchOptions[key];
        saveTouchOptions();
        applyTouchOption(key);
      });
    });
    isolationToggle.hidden = !touchOptions.isolation;
    syncTouchOptionButtons();

    function disposeGizmo() {
      pipeEndHandles.slice().forEach(function (handle) {
        sceneApi.scene.remove(handle);
        handle.geometry.dispose();
        handle.material.dispose();
        if (handle.userData.visibleRing) {
          sceneApi.scene.remove(handle.userData.visibleRing);
          handle.userData.visibleRing.geometry.dispose();
          handle.userData.visibleRing.material.dispose();
        }
      });
      pipeEndHandles.length = 0;
      if (bodyDragProxy) {
        sceneApi.scene.remove(bodyDragProxy);
        bodyDragProxy.geometry.dispose();
        bodyDragProxy.material.dispose();
        bodyDragProxy = null;
      }
      if (selectedGhost) {
        sceneApi.scene.remove(selectedGhost);
        // Ghost clones share the component geometry: dispose only materials.
        selectedGhost.traverse(function (node) {
          if (node.material) node.material.dispose();
        });
        selectedGhost = null;
        selectedGhostEntries = [];
      }
      if (!gizmo) return;
      sceneApi.scene.remove(gizmo);
      gizmo.traverse(function (node) {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) node.material.forEach(function (m) { m.dispose(); });
          else node.material.dispose();
        }
      });
      gizmo = null;
      gizmoHandles.length = 0;
    }
    function getActiveAssemblyObjects() {
      return activeAssemblyId ? getTransformTargets("single") : [];
    }
    function getActiveTransformBounds() {
      const objects = getActiveAssemblyObjects();
      const bounds = new THREE.Box3();
      if (!objects.length) return { bounds: bounds.setFromObject(selected), objects: [selected] };
      bounds.makeEmpty();
      objects.forEach(function (object) {
        object.updateMatrixWorld(true);
        bounds.union(new THREE.Box3().setFromObject(object));
      });
      return { bounds: bounds, objects: objects };
    }
    function updateAssemblyBoundsBox() {
      if (!activeAssemblyId || !selected) {
        if (assemblyBoundsBox) {
          sceneApi.scene.remove(assemblyBoundsBox);
          assemblyBoundsBox.geometry.dispose();
          assemblyBoundsBox.material.dispose();
          assemblyBoundsBox = null;
        }
        return;
      }
      const data = getActiveTransformBounds();
      if (!assemblyBoundsBox) {
        assemblyBoundsBox = new THREE.Box3Helper(data.bounds.clone(), 0xffd166);
        assemblyBoundsBox.material.depthTest = true;
        assemblyBoundsBox.material.transparent = true;
        assemblyBoundsBox.material.opacity = 0.35;
        assemblyBoundsBox.renderOrder = 18;
        sceneApi.scene.add(assemblyBoundsBox);
      } else {
        assemblyBoundsBox.box.copy(data.bounds);
      }
      assemblyBoundsBox.updateMatrixWorld(true);
    }
    // X-ray ghost of the selected component: fragments render only where
    // something in front occludes them (GreaterDepth), so a pipe moved
    // behind the tank stays visible as a faint shape through the tank,
    // while its visible parts look normal. Static, no animation.
    function buildSelectedGhost() {
      if (!selected) return;
      selectedGhost = new THREE.Group();
      selectedGhostEntries = [];
      const ghostMaterial = new THREE.MeshBasicMaterial({
        color: 0xffd166, transparent: true, opacity: 0.28,
        depthTest: true, depthFunc: THREE.GreaterDepth, depthWrite: false
      });
      selected.traverse(function (node) {
        if (!node.isMesh || !node.geometry) return;
        const clone = new THREE.Mesh(node.geometry, ghostMaterial);
        clone.matrixAutoUpdate = false;
        clone.renderOrder = 22;
        clone.userData = { selectedGhost: true };
        selectedGhost.add(clone);
        selectedGhostEntries.push({ source: node, clone: clone });
      });
      sceneApi.scene.add(selectedGhost);
      updateSelectedGhost();
    }
    function updateSelectedGhost() {
      if (!selectedGhost || !selected) return;
      selected.updateMatrixWorld(true);
      selectedGhostEntries.forEach(function (entry) {
        entry.clone.matrix.copy(entry.source.matrixWorld);
        entry.clone.matrixWorldNeedsUpdate = true;
      });
    }
    function updateBodyDragProxy() {
      if (!bodyDragProxy || !selected) return;
      selected.updateMatrixWorld(true);
      const inverse = new THREE.Matrix4().copy(selected.matrixWorld).invert();
      const local = new THREE.Box3();
      local.makeEmpty();
      selected.traverse(function (node) {
        if (!node.isMesh || !node.geometry) return;
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
        const bb = node.geometry.boundingBox;
        if (!bb) return;
        [bb.min.x, bb.max.x].forEach(function (x) {
          [bb.min.y, bb.max.y].forEach(function (y) {
            [bb.min.z, bb.max.z].forEach(function (z) {
              local.expandByPoint(new THREE.Vector3(x, y, z)
                .applyMatrix4(node.matrixWorld).applyMatrix4(inverse));
            });
          });
        });
      });
      if (local.isEmpty()) { bodyDragProxy.visible = false; return; }
      const center = local.getCenter(new THREE.Vector3());
      const size = local.getSize(new THREE.Vector3());
      const worldCenter = center.clone().applyMatrix4(selected.matrixWorld);
      const rect = canvas.getBoundingClientRect();
      const distance = sceneApi.camera.position.distanceTo(worldCenter);
      const worldPerPixel = (2 * Math.tan(THREE.MathUtils.degToRad(sceneApi.camera.fov / 2)) * distance) /
        Math.max(1, rect.height);
      const pad = 34 * worldPerPixel;
      bodyDragProxy.position.copy(worldCenter);
      selected.getWorldQuaternion(bodyDragProxy.quaternion);
      bodyDragProxy.scale.set(
        Math.abs(size.x * selected.scale.x) + 2 * pad,
        Math.abs(size.y * selected.scale.y) + 2 * pad,
        Math.abs(size.z * selected.scale.z) + 2 * pad);
      bodyDragProxy.visible = manualMode === "move";
    }
    function updateGizmo() {
      // No RGB axis gizmo: movement is body drag + D-pad, rotation and
      // scaling live in the dock. Only pipe-end handles, the body-drag
      // proxy and the subtle selection/assembly outlines update here.
      if (!selected) return;
      updatePipeEndHandles();
      updateBodyDragProxy();
      updateSelectedGhost();
      if (selectionBox) selectionBox.visible = !activeAssemblyId;
      updateAssemblyBoundsBox();
    }
    function updatePipeEndHandles() {
      if (!selected || !pipeEndHandles.length) return;
      const rect = canvas.getBoundingClientRect();
      pipeEndHandles.forEach(function (handle) {
        handle.visible = touchOptions.pipeEnd;
        if (handle.userData.visibleRing) handle.userData.visibleRing.visible = touchOptions.pipeEnd;
        const world = pipePortWorld(selected, handle.userData.endIndex);
        if (!world) return;
        handle.position.copy(world);
        // ~30px touch radius at any camera distance; visible part is a hollow ring.
        const distance = sceneApi.camera.position.distanceTo(world);
        const worldPerPixel = (2 * Math.tan(THREE.MathUtils.degToRad(sceneApi.camera.fov / 2)) * distance) /
          Math.max(1, rect.height);
        handle.scale.setScalar(Math.max(0.05, 30 * worldPerPixel));
        if (handle.userData.visibleRing) {
          // Hollow ring around the flange: the bore and the connection stay
          // visible through its open center. Radius hugs the flange, with a
          // minimum on-screen size; green and fainter when this end is
          // already connected, yellow when free. No animation.
          const ring = handle.userData.visibleRing;
          ring.position.copy(world);
          const axis = new THREE.Vector3(1, 0, 0).applyQuaternion(selected.quaternion).normalize();
          ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
          const flangeRadius = 0.2 * ((selected.scale.y + selected.scale.z) / 2);
          ring.scale.setScalar(Math.max(flangeRadius * 1.3, 20 * worldPerPixel));
          const connected = isPortConnected(selected, handle.userData.endIndex);
          ring.material.color.setHex(connected ? 0x51cf66 : 0xffd166);
          ring.material.opacity = connected ? 0.3 : 0.5;
        }
      });
    }
    function buildGizmo() {
      disposeGizmo();
      if (!selected) return;
      // Empty group kept for dispose/update compatibility. The red/green/
      // blue rings, axis lines, move spheres and scale cubes were removed
      // at the user's request: they hid the component and stole touches.
      gizmo = new THREE.Group();
      sceneApi.scene.add(gizmo);
      bodyDragProxy = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, depthTest: false })
      );
      bodyDragProxy.renderOrder = 18;
      bodyDragProxy.userData = { bodyDragProxy: true };
      sceneApi.scene.add(bodyDragProxy);
      buildSelectedGhost();
      // Large invisible touch spheres on both pipe ends (idea 3), each shown
      // as a hollow ring so the flange and connection remain visible.
      if (selected.userData.componentType === "pipe" && touchOptions.pipeEnd) {
        [0, 1].forEach(function (endIndex) {
          const hit = new THREE.Mesh(
            new THREE.SphereGeometry(1, 12, 10),
            new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, depthTest: false })
          );
          hit.renderOrder = 24;
          hit.userData = { pipeEndHandle: true, endIndex: endIndex };
          const visibleRing = new THREE.Mesh(
            new THREE.TorusGeometry(1, 0.03, 10, 40),
            new THREE.MeshBasicMaterial({ color: 0xffd166, depthTest: false, transparent: true, opacity: 0.5 })
          );
          visibleRing.renderOrder = 23;
          hit.userData.visibleRing = visibleRing;
          sceneApi.scene.add(hit);
          sceneApi.scene.add(visibleRing);
          pipeEndHandles.push(hit);
        });
      }
      updateGizmo();
    }
    function updateDimensionReadout() {
      if (!selected || !selected.userData.baseDimensions) return;
      const base = selected.userData.baseDimensions;
      const dims = selected.userData.dimensions || {};
      const scale = selected.scale;
      Object.keys(base).forEach(function (key) {
        if (key === "unit") return;
        let factor = 1;
        if (key === "height") factor = scale.y;
        else if (key === "width") factor = scale.z;
        else if (key === "diameter" || key === "nominalDiameter") factor = Math.max(scale.y, scale.z);
        else if (key === "length") factor = scale.x;
        dims[key] = Number((base[key] * factor).toFixed(3));
      });
      selected.userData.dimensions = dims;
    }
    function makeRay(event) {
      const rect = canvas.getBoundingClientRect();
      const point = new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(point, sceneApi.camera);
      return ray;
    }

    function snapToNearestPort() {
      if (!isSnapEnabled(selected) || !window.SimulationConnectors) return false;
      const match = window.SimulationConnectors.findBestMatch(
        selected, sceneApi.scene, THREE, SNAP_DISTANCE
      );
      if (!match) return false;
      // Preview exactly what will be registered: flange faces touching,
      // coaxial. Translating without aligning showed the pipe penetrating
      // the tank wall at an angle during the drag.
      const beforeSnap = captureComponentTransform(selected);
      if (!alignFaceToFace(match, false)) {
        restoreComponentTransform(selected, beforeSnap);
        return false;
      }
      return true;
    }

    function finalizeSnapping(initialTransform) {
      if (!isSnapEnabled(selected)) return "הגרירה הסתיימה.";
      const match = window.SimulationConnectors && window.SimulationConnectors.findBestMatch(
        selected, sceneApi.scene, THREE, SNAP_DISTANCE
      );
      if (match) {
        if (!alignFaceToFace(match, true)) {
          restoreComponentTransform(selected, initialTransform);
          return "החיבור נדחה: לא ניתן להצמיד את האוגנים פנים־אל־פנים מעל הרצפה. לא בוצע שינוי.";
        }
        if (hasExternalComponentCollision(selected, match.candidate)) {
          restoreComponentTransform(selected, initialTransform);
          return "החיבור נדחה: קיים חשש להתנגשות ברכיב אחר. לא בוצע שינוי.";
        }
        if (window.SimulationConnectors.registerConnection(selected, match)) {
          scheduleSave();
          return "החיבור נבדק מול רכיבים אחרים, נרשם ונשמר.";
        }
        restoreComponentTransform(selected, initialTransform);
        return "החיבור נדחה: נקודת החיבור כבר תפוסה.";
      }

      // No grid rounding: the component stays exactly where it was
      // released, so fine fitting near a port never jumps by centimetres.
      enforceFloorClearance(selected);
      if (hasExternalComponentCollision(selected, null)) {
        return "הרכיב נשאר במקום ששוחרר. שים לב: הוא חופף רכיב אחר — הזז אותו מעט או קרב קצה לנקודת חיבור פנויה כדי לחבר.";
      }
      return "הרכיב נשאר במקום ששוחרר. קרב קצה לנקודת חיבור פנויה והוא ייצמד אליה אוטומטית.";
    }

    // All components under a screen point, front to back. Used so a pipe
    // hidden behind the tank can still be selected: repeated taps on the
    // same spot cycle through the stack.
    function componentsAtPoint(event) {
      const targets = [];
      sceneApi.scene.traverse(function (node) {
        if (node.isMesh && node.userData.parentComponent) targets.push(node);
      });
      const ordered = [];
      makeRay(event).intersectObjects(targets, false).forEach(function (hit) {
        const object = hit.object.userData.parentComponent;
        if (!ordered.includes(object)) ordered.push(object);
      });
      return ordered;
    }
    function selectionTapHint(candidates) {
      if (candidates.length > 1) {
        dockStatus.textContent = "יש רכיב נוסף מאחור באותו מקום — לחץ שוב באותו מקום לבחירת הרכיב שמאחור.";
      }
    }
    function rememberSelectionTap(event, candidates) {
      lastSelectionTap = {
        x: event.clientX, y: event.clientY, time: Date.now(),
        ids: candidates.map(function (o) { return String(o.userData.componentId); })
      };
    }
    // Cycle to the next component behind the currently selected one at
    // this point. Returns true when selection changed.
    function cycleSelectionAtPoint(event) {
      const candidates = componentsAtPoint(event);
      if (!candidates.length || !selected) return false;
      const index = candidates.indexOf(selected);
      // Tap landed on the padded body proxy but not the mesh itself:
      // the front component under the finger is the intended selection.
      if (index < 0) {
        selectObject(candidates[0]);
        rememberSelectionTap(event, candidates);
        selectionTapHint(candidates);
        return true;
      }
      if (candidates.length < 2) return false;
      const next = candidates[(index + 1) % candidates.length];
      selectObject(next);
      rememberSelectionTap(event, candidates);
      selectionTapHint(candidates);
      return true;
    }

    function onTransformDown(event) {
      if (event.button !== undefined && event.button !== 0) return;
      const ray = makeRay(event);
      // Pipe end handles win over gizmo handles: dragging the end itself
      // anchors the other end and stretches/rotates the pipe (idea 3).
      if (selected && isPipeSelected() && touchOptions.pipeEnd && pipeEndHandles.length && !activeAssemblyId) {
        const endHit = ray.intersectObjects(pipeEndHandles, false)[0];
        if (endHit) {
          const endIndex = endHit.object.userData.endIndex;
          const anchorIndex = endIndex === 1 ? 0 : 1;
          if (isPortConnected(selected, endIndex) && isPortConnected(selected, anchorIndex)) {
            dockStatus.textContent = "שני קצות הצינור מחוברים. נתק קצה אחד לפני גרירת קצה.";
            manualStatus.textContent = dockStatus.textContent;
            return;
          }
          if (isPortConnected(selected, endIndex)) {
            dockStatus.textContent = "הקצה הזה מחובר. גרור את הקצה הפנוי, או נתק את החיבור קודם.";
            manualStatus.textContent = dockStatus.textContent;
            return;
          }
          const anchorWorld = pipePortWorld(selected, anchorIndex);
          const endWorld = pipePortWorld(selected, endIndex);
          const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -anchorWorld.y);
          const planePoint = new THREE.Vector3();
          const grabOffset = ray.ray.intersectPlane(plane, planePoint)
            ? endWorld.clone().sub(planePoint) : new THREE.Vector3();
          dragState = {
            pointerId: event.pointerId, mode: "pipeEnd", endIndex: endIndex,
            startClient: { x: event.clientX, y: event.clientY },
            anchorWorld: anchorWorld, plane: plane, grabOffset: grabOffset,
            initialTransform: captureComponentTransform(selected)
          };
          window.__simulationComponentDragging = true;
          pointerStart = null;
          try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
          dockStatus.textContent = "גורר קצה צינור: הקצה השני נשאר קבוע. שחרר ליד נקודת חיבור כדי לחבר.";
          event.preventDefault();
          event.stopPropagation();
          return;
        }
      }
      // Occlusion-proof grab: the selected component's end handles and
      // body proxy are raycast first (capture phase), so dragging its
      // screen position works even with the tank in front of it. Only
      // rays that actually intersect the proxy/handles are claimed.
      let bodyDragHit = false;
      if (selected && manualMode === "move") {
        const bodyTargets = [];
        selected.traverse(function (node) { if (node.isMesh) bodyTargets.push(node); });
        bodyDragHit = !!((bodyDragProxy && bodyDragProxy.visible &&
            ray.intersectObject(bodyDragProxy, false)[0]) ||
          ray.intersectObjects(bodyTargets, false)[0]);
      }
      // Dragging the selected component body moves it freely across the X/Z work plane.
      if (!dragState && selected && manualMode === "move" && bodyDragHit) {
        {
          const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -selected.position.y);
          const point = new THREE.Vector3();
          if (ray.ray.intersectPlane(plane, point)) {
            dragState = {
              pointerId: event.pointerId, mode: "freeMove", plane: plane,
              startClient: { x: event.clientX, y: event.clientY },
              offset: selected.position.clone().sub(point),
              startPosition: selected.position.clone(),
              groupTransforms: getTransformTargets(movementScope).map(function (object) { return { object: object, position: object.position.clone() }; })
            };
          }
        }
      }
      if (!dragState) return;
      dragState.initialTransform = captureComponentTransform(selected);
      window.__simulationComponentDragging = true;
      pointerStart = null;
      try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
      event.preventDefault();
      event.stopPropagation();
    }
    function onTransformMove(event) {
      if (!dragState || dragState.pointerId !== event.pointerId || !selected) return;
      if (dragState.mode === "pipeEnd") {
        const point = new THREE.Vector3();
        if (makeRay(event).ray.intersectPlane(dragState.plane, point)) {
          const target = point.add(dragState.grabOffset);
          target.x = THREE.MathUtils.clamp(target.x, -50, 50);
          target.z = THREE.MathUtils.clamp(target.z, -50, 50);
          target.y = dragState.anchorWorld.y;
          placePipeBetween(dragState.anchorWorld, target, dragState.endIndex);
          dockStatus.textContent = "אורך הצינור: " + pipeLengthMeters().toFixed(2) +
            " מ׳ · קוטר: " + pipeDiameterMeters().toFixed(2) + " מ׳";
        }
      } else if (dragState.mode === "freeMove") {
        const point = new THREE.Vector3();
        if (makeRay(event).ray.intersectPlane(dragState.plane, point)) {
          const targetPosition = new THREE.Vector3(
            THREE.MathUtils.clamp(point.x + dragState.offset.x, -50, 50),
            dragState.startPosition.y,
            THREE.MathUtils.clamp(point.z + dragState.offset.z, -50, 50)
          );
          const delta = targetPosition.sub(dragState.startPosition);
          dragState.groupTransforms.forEach(function (item) { item.object.position.copy(item.position).add(delta); });
          keepTransformGroupAboveFloor(dragState.groupTransforms.map(function (item) { return item.object; }));
        }
      }
      if (dragState.mode !== "pipeEnd") enforceFloorClearance(selected);
      if (dragState.mode === "freeMove" &&
          movementScope === "single" && !activeAssemblyId && !isComponentConnected(selected)) snapToNearestPort();
      updateProperties();
      if (selectionBox) selectionBox.update();
      updateGizmo();
      refreshManualDock();
      event.preventDefault();
      event.stopPropagation();
    }
    function onTransformUp(event) {
      if (!dragState || dragState.pointerId !== event.pointerId) return;
      const completedDrag = dragState;
      const completedMode = completedDrag.mode;
      dragState = null;
      // A tap without dragging is selection, not a move: never snap or
      // connect on a plain tap. If another component is stacked behind
      // the selected one at this spot (pipe behind tank), cycle to it.
      const tapMoved = completedDrag.startClient
        ? Math.hypot(event.clientX - completedDrag.startClient.x,
            event.clientY - completedDrag.startClient.y)
        : 99;
      if (tapMoved <= 7) {
        window.__simulationComponentDragging = false;
        if (completedDrag.initialTransform && selected) {
          restoreComponentTransform(selected, completedDrag.initialTransform);
        }
        if (completedMode === "freeMove" && cycleSelectionAtPoint(event)) return;
        const candidates = componentsAtPoint(event);
        rememberSelectionTap(event, candidates);
        selectionTapHint(candidates);
        updateProperties();
        refreshManualDock();
        return;
      }
      const snapMessage = completedMode === "pipeEnd"
        ? finishPipeEndDrag(completedDrag)
        : (movementScope === "single" && !activeAssemblyId && !isComponentConnected(selected)
          ? finalizeSnapping(completedDrag.initialTransform)
          : "ההזזה הסתיימה. הקשרים הקיימים נשמרו.");
      if (completedMode !== "pipeEnd") enforceFloorClearance(selected);
      window.__simulationComponentDragging = false;
      manualStatus.textContent = snapMessage;
      dockStatus.textContent = snapMessage;
      updateProperties();
      refreshManualDock();
      scheduleSave();
    }
    canvas.addEventListener("pointerdown", onTransformDown, true);
    canvas.addEventListener("pointermove", onTransformMove, true);
    canvas.addEventListener("pointerup", onTransformUp, true);
    canvas.addEventListener("pointercancel", onTransformUp, true);

    function showLibrary(show) {
      if (show) {
        manager.hidden = true;
        assemblyPanel.hidden = true;
      }
      panel.hidden = !show;
      if (componentsButton) componentsButton.setAttribute("aria-pressed", String(show));
    }
    function showProperties(show) { properties.hidden = true; }
    function updateProperties() {
      if (!selected) return;
      nameLabel.textContent = selected.userData.displayName || "רכיב";
      deleteButton.textContent = "מחק " + (selected.userData.displayName || "רכיב");
      properties.querySelector('[data-position="x"]').value = selected.position.x.toFixed(2);
      properties.querySelector('[data-position="y"]').value = selected.position.y.toFixed(2);
      properties.querySelector('[data-position="z"]').value = selected.position.z.toFixed(2);
      properties.querySelector('[data-rotation="y"]').value = THREE.MathUtils.radToDeg(selected.rotation.y).toFixed(0);
      updateDimensionReadout();
      const dims = selected.userData.dimensions || {};
      const dimensionBox = properties.querySelector("#component-dimensions");
      dimensionBox.innerHTML = "";
      Object.keys(dims).filter(function (key) { return key !== "unit"; }).forEach(function (key) {
        const label = document.createElement("label");
        label.textContent = ({ height: "גובה", width: "רוחב", diameter: "קוטר", nominalDiameter: "קוטר נומינלי", length: "אורך" }[key] || key);
        const input = document.createElement("input");
        input.type = "number";
        input.step = "0.01";
        input.min = "0.01";
        input.value = Number(dims[key]).toFixed(2);
        input.setAttribute("data-dimension", key);
        label.appendChild(input);
        dimensionBox.appendChild(label);
      });
      const detail = Object.keys(dims).filter(function (key) { return key !== "unit"; })
        .map(function (key) { return key + ": " + dims[key] + " " + (dims.unit || ""); }).join(" · ");
      hint.textContent = detail ? "ניתן לערוך מידות כאן או לגרור את ידיות הרכיב." : "ניתן לשנות מיקום וסיבוב.";
    }
    function disposeComponent(object) {
      object.traverse(function (node) {
        if (!node.isMesh) return;
        if (node.geometry) node.geometry.dispose();
        if (Array.isArray(node.material)) {
          node.material.forEach(function (material) { material.dispose(); });
        } else if (node.material) {
          node.material.dispose();
        }
      });
    }

    function deleteSelectedComponent() {
      if (!selected || !selected.userData.componentId) return;
      const object = selected;
      const objectName = object.userData.displayName || "הרכיב";
      if (!window.confirm("האם למחוק את " + objectName + " מהסצנה?")) return;
      selectObject(null);
      if (window.SimulationConnectors) {
        window.SimulationConnectors.removeComponentConnections(object.userData.componentId);
      }
      sceneApi.scene.remove(object);
      disposeComponent(object);
      status.textContent = objectName + " נמחק מהסצנה.";
      showLibrary(true);
      scheduleSave();
    }

    deleteButton.addEventListener("click", deleteSelectedComponent);

    function getSceneComponents() {
      const items = [];
      sceneApi.scene.traverse(function (object) {
        if (object.userData && object.userData.componentId && object.userData.componentType) items.push(object);
      });
      return items;
    }

    function refreshComponentManager() {
      if (!managerList) return;
      const items = getSceneComponents();
      managerList.innerHTML = "";
      if (!items.length) {
        const empty = document.createElement("p");
        empty.textContent = "אין רכיבים בסצנה כרגע.";
        managerList.appendChild(empty);
      }
      items.forEach(function (object, index) {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;align-items:center;gap:8px;padding:8px;border:1px solid #344454;border-radius:10px;background:#18232e;";
        const choose = document.createElement("button");
        choose.type = "button";
        choose.textContent = (index + 1) + ". " + (object.userData.displayName || "רכיב");
        choose.style.cssText = "flex:1;min-width:0;padding:10px;text-align:right;border:0;border-radius:8px;background:#263747;color:#fff;";
        choose.addEventListener("click", function () {
          activeAssemblyId = null;
          selectObject(object);
          manager.hidden = true;
          managerStatus.textContent = "הרכיב נבחר בסצנה.";
        });
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "מחק";
        remove.setAttribute("aria-label", "מחק " + (object.userData.displayName || "רכיב"));
        remove.style.cssText = "padding:10px;border:1px solid #a94444;border-radius:8px;background:#4b2025;color:white;";
        remove.addEventListener("click", function () {
          if (!window.confirm("למחוק את " + (object.userData.displayName || "הרכיב") + "?")) return;
          if (selected === object) selectObject(null);
          if (window.SimulationConnectors) {
            window.SimulationConnectors.removeComponentConnections(object.userData.componentId);
          }
          sceneApi.scene.remove(object);
          disposeComponent(object);
          scheduleSave();
          refreshComponentManager();
          managerStatus.textContent = "הרכיב נמחק.";
        });
        row.appendChild(choose);
        row.appendChild(remove);
        managerList.appendChild(row);
      });
      managerStatus.textContent = items.length + " רכיבים בסצנה.";
    }

    function refreshAssemblyManager() {
      if (!assemblyTree || !assemblyModel) return;
      syncAssemblyWithScene();
      const nodes = assemblyModel.getNodes();
      const componentObjects = new Map(getSceneComponents().map(function (object) {
        return [String(object.userData.componentId), object];
      }));
      const nodesByParent = new Map();
      nodes.forEach(function (node) {
        const key = node.parentId || "";
        if (!nodesByParent.has(key)) nodesByParent.set(key, []);
        nodesByParent.get(key).push(node);
      });
      assemblyTree.innerHTML = "";
      function renderBranch(parentId, depth) {
        (nodesByParent.get(parentId || "") || []).forEach(function (node) {
          const row = document.createElement("div");
          row.style.cssText = "display:flex;align-items:center;gap:7px;padding:8px;border:1px solid #344454;border-radius:10px;background:" + (node.type === "assembly" ? "#202f40" : "#17232f") + ";margin-right:" + Math.min(depth * 14, 42) + "px;";
          if (node.type === "assembly") {
            const selectGroup = document.createElement("button");
            selectGroup.type = "button";
            selectGroup.textContent = (activeAssemblyId === node.id ? "✓ " : "▣ ") + node.name;
            selectGroup.style.cssText = "flex:1;min-width:0;padding:7px;text-align:right;border:0;border-radius:7px;background:transparent;color:#fff;font-weight:700;";
            selectGroup.addEventListener("click", function () {
              const descendants = [];
              const pending = [node.id];
              while (pending.length) {
                const parentId = pending.shift();
                assemblyModel.getNodes().filter(function (child) { return child.parentId === parentId; }).forEach(function (child) {
                  if (child.componentId) descendants.push(child);
                  else pending.push(child.id);
                });
              }
              const representative = descendants.map(function (child) { return componentObjects.get(child.componentId); }).find(Boolean);
              if (!representative) {
                assemblyStatus.textContent = "בתת־המכלול אין כרגע רכיבים זמינים בסצנה.";
                return;
              }
              activeAssemblyId = node.id;
              selectObject(representative);
              activeAssemblyId = node.id;
              assemblyStatus.textContent = "נבחר המכלול " + node.name + ". הזזה וסיבוב יחולו על כל " + descendants.length + " הרכיבים שבתוכו. גרור טבעת צבעונית לסיבוב סביב הציר המתאים.";
              refreshAssemblyManager();
            });
            row.appendChild(selectGroup);
            const dismantle = document.createElement("button");
            dismantle.type = "button";
            dismantle.textContent = "פירוק קבוצה";
            dismantle.style.cssText = "padding:7px;border:1px solid #8a7046;border-radius:8px;background:#3b3020;color:#fff;";
            dismantle.addEventListener("click", function () {
              if (activeAssemblyId === node.id) activeAssemblyId = null;
              const children = assemblyModel.getNodes().filter(function (child) { return child.parentId === node.id; });
              children.forEach(function (child) { assemblyModel.reparent(child.id, node.parentId || null); });
              assemblyModel.removeNode(node.id);
              scheduleSave();
              refreshAssemblyManager();
              assemblyStatus.textContent = "תת־המכלול פורק; הרכיבים נשארו בסצנה.";
            });
            row.appendChild(dismantle);
          } else if (node.componentId) {
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.dataset.componentId = String(node.componentId);
            checkbox.checked = checkedAssemblyComponents.has(node.componentId);
            checkbox.setAttribute("aria-label", "סמן " + node.name);
            function syncCheckedAssemblyComponents() {
              checkedAssemblyComponents.clear();
              assemblyTree.querySelectorAll('input[type="checkbox"][data-component-id]:checked').forEach(function (input) {
                checkedAssemblyComponents.add(input.dataset.componentId);
              });
              createAssemblyGroupButton.disabled = checkedAssemblyComponents.size < 2;
              createAssemblyGroupButton.textContent = checkedAssemblyComponents.size < 2 ?
                "סמן שני רכיבים כדי ליצור תת־מכלול" :
                "צור תת־מכלול (" + checkedAssemblyComponents.size + " רכיבים מסומנים)";
              assemblyStatus.textContent = checkedAssemblyComponents.size +
                " רכיבים מסומנים. ניתן ליצור מהם תת־מכלול.";
            }
            checkbox.addEventListener("click", syncCheckedAssemblyComponents);
            checkbox.addEventListener("change", syncCheckedAssemblyComponents);
            const choose = document.createElement("button");
            choose.type = "button";
            choose.textContent = node.name;
            choose.style.cssText = "flex:1;min-width:0;padding:7px;text-align:right;border:0;border-radius:7px;background:transparent;color:#fff;";
            choose.addEventListener("click", function () {
              const object = componentObjects.get(node.componentId);
              if (object) {
                activeAssemblyId = null;
                selectObject(object);
                assemblyStatus.textContent = "נבחר רכיב בודד. פעולות שינוי יחולו עליו בהתאם להיקף שנבחר.";
                refreshAssemblyManager();
              }
            });
            row.appendChild(checkbox);
            row.appendChild(choose);
          } else {
            const label = document.createElement("span");
            label.textContent = node.name;
            row.appendChild(label);
          }
          assemblyTree.appendChild(row);
          renderBranch(node.id, depth + 1);
        });
      }
      renderBranch(null, 0);
      if (!nodes.length) {
        const empty = document.createElement("p");
        empty.textContent = "עדיין אין רכיבים במבנה. הוסף רכיבים דרך ספריית הרכיבים.";
        assemblyTree.appendChild(empty);
      }
      createAssemblyGroupButton.disabled = checkedAssemblyComponents.size < 2;
      assemblyStatus.textContent = nodes.length + " פריטים במבנה; " +
        nodes.filter(function (node) { return node.type === "assembly"; }).length + " תתי־מכלולים.";
    }

    openAssemblyButton.addEventListener("click", function () {
      showLibrary(false);
      manager.hidden = true;
      assemblyPanel.hidden = false;
      refreshAssemblyManager();
      refreshJointEditor();
    });
    assemblyPanel.querySelector("#close-assembly-manager").addEventListener("click", function () {
      assemblyPanel.hidden = true;
    });
    function refreshJointEditor() {
      if (!assemblyModel || !jointPartA || !jointPartB || !jointList) return;
      const objects = getSceneComponents();
      [jointPartA, jointPartB].forEach(function (select) {
        const previous = select.value;
        select.innerHTML = '<option value="">בחר רכיב</option>';
        objects.forEach(function (object) {
          const option = document.createElement("option");
          option.value = String(object.userData.componentId);
          option.textContent = (object.userData.displayName || object.userData.componentType) +
            " · " + String(object.userData.componentId).slice(-8);
          select.appendChild(option);
        });
        if (objects.some(function (object) { return String(object.userData.componentId) === previous; })) {
          select.value = previous;
        }
      });
      jointList.innerHTML = "";
      assemblyModel.getJoints().forEach(function (joint) {
        const aNode = assemblyModel.getNode(joint.a);
        const bNode = assemblyModel.getNode(joint.b);
        const aObject = objects.find(function (object) { return aNode && object.userData.componentId === aNode.componentId; });
        const bObject = objects.find(function (object) { return bNode && object.userData.componentId === bNode.componentId; });
        const row = document.createElement("div");
        row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px;border:1px solid #344454;border-radius:8px";
        const label = document.createElement("span");
        label.textContent = (aObject ? aObject.userData.displayName : "רכיב") + " ↔ " +
          (bObject ? bObject.userData.displayName : "רכיב") + " · קשיח";
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "הסר";
        remove.addEventListener("click", function () {
          if (!window.confirm("להסיר את המפרק? הרכיבים יישארו במקומם ויוכלו לנוע בנפרד.")) return;
          assemblyModel.removeJoint(joint.id);
          scheduleSave();
          refreshJointEditor();
          assemblyStatus.textContent = "המפרק הוסר.";
        });
        row.appendChild(label);
        row.appendChild(remove);
        jointList.appendChild(row);
      });
    }

    createFixedJointButton.addEventListener("click", function () {
      if (!assemblyModel) return;
      const idA = jointPartA.value, idB = jointPartB.value;
      if (!idA || !idB || idA === idB) {
        assemblyStatus.textContent = "בחר שני רכיבים שונים.";
        return;
      }
      const objects = getSceneComponents();
      const objectA = objects.find(function (object) { return String(object.userData.componentId) === idA; });
      const objectB = objects.find(function (object) { return String(object.userData.componentId) === idB; });
      if (!objectA || !objectB) {
        assemblyStatus.textContent = "אחד הרכיבים כבר אינו קיים בסצנה.";
        refreshJointEditor();
        return;
      }
      const nodeA = assemblyModel.getNodes().find(function (node) { return node.componentId === idA; });
      const nodeB = assemblyModel.getNodes().find(function (node) { return node.componentId === idB; });
      if (!nodeA || !nodeB) {
        assemblyStatus.textContent = "לא ניתן לקשר את הרכיבים למבנה המכלול.";
        return;
      }
      const alreadyJoined = assemblyModel.getJoints().some(function (joint) {
        return joint.type === "fixed" &&
          ((joint.a === nodeA.id && joint.b === nodeB.id) || (joint.a === nodeB.id && joint.b === nodeA.id));
      });
      if (alreadyJoined) {
        assemblyStatus.textContent = "כבר קיים מפרק קשיח בין הרכיבים האלה.";
        return;
      }
      sceneApi.scene.updateMatrixWorld(true);
      const relative = new THREE.Matrix4().copy(objectA.matrixWorld).invert().multiply(objectB.matrixWorld);
      assemblyModel.addJoint({
        name: "מפרק קשיח",
        type: "fixed",
        a: nodeA.id,
        b: nodeB.id,
        anchorA: [0, 0, 0],
        anchorB: [0, 0, 0],
        axis: [0, 1, 0],
        locked: true,
        properties: { solver: "fixed-rigid-v1", relativeMatrix: relative.toArray() }
      });
      scheduleSave();
      refreshJointEditor();
      assemblyStatus.textContent = "המפרק הקשיח נוצר. מעכשיו הרכיב השני יישאר מחובר בתנועה ובסיבוב.";
    });

    createAssemblyGroupButton.addEventListener("click", function () {
      checkedAssemblyComponents.clear();
      assemblyTree.querySelectorAll('input[type="checkbox"][data-component-id]:checked').forEach(function (input) {
        checkedAssemblyComponents.add(input.dataset.componentId);
      });
      if (!assemblyModel) {
        assemblyStatus.textContent = "מודל המכלולים אינו זמין.";
        return;
      }
      const selectedIds = Array.from(checkedAssemblyComponents);
      if (selectedIds.length < 2) {
        assemblyStatus.textContent = "יש לסמן לפחות שני רכיבים.";
        return;
      }
      const liveIds = new Set(getSceneComponents().map(function (object) {
        return String(object.userData.componentId);
      }));
      const validIds = selectedIds.filter(function (id) { return liveIds.has(id); });
      if (validIds.length < 2) {
        assemblyStatus.textContent = "לא נמצאו שני רכיבים תקינים לבחירה.";
        return;
      }
      activeAssemblyId = null;
      const name = assemblyGroupName.value.trim() || "תת־מכלול חדש";
      const groupId = "assembly-group-" + Date.now() + "-" + Math.floor(Math.random() * 100000);
      assemblyModel.addNode({ id: groupId, name: name, type: "assembly", parentId: null });
      validIds.forEach(function (componentId) {
        const node = assemblyModel.getNodes().find(function (item) { return item.componentId === componentId; });
        if (node) assemblyModel.reparent(node.id, groupId);
      });
      checkedAssemblyComponents.clear();
      assemblyGroupName.value = "";
      scheduleSave();
      refreshAssemblyManager();
      assemblyStatus.textContent = "נוצר תת־מכלול: " + name + ". מיקום הרכיבים בסצנה לא השתנה.";
    });

    openManagerButton.addEventListener("click", function () {
      showLibrary(false);
      assemblyPanel.hidden = true;
      manager.hidden = false;
      refreshComponentManager();
    });
    manager.querySelector("#close-component-manager").addEventListener("click", function () {
      manager.hidden = true;
    });
    manager.querySelector("#delete-all-components").addEventListener("click", function () {
      const items = getSceneComponents();
      if (!items.length) {
        managerStatus.textContent = "אין רכיבים למחיקה.";
        return;
      }
      if (!window.confirm("למחוק את כל " + items.length + " הרכיבים מהסצנה? פעולה זו תישמר ולא ניתן לבטל אותה.")) return;
      selectObject(null);
      if (window.SimulationConnectors) window.SimulationConnectors.clearConnections();
      items.forEach(function (object) {
        sceneApi.scene.remove(object);
        disposeComponent(object);
      });
      scheduleSave();
      refreshComponentManager();
      managerStatus.textContent = "כל הרכיבים נמחקו מהסצנה.";
    });

    function selectObject(object) {
      // Any ordinary component selection exits whole-assembly transform mode.
      // Assembly-row selection explicitly restores its assembly id after this call.
      activeAssemblyId = null;
      if (selectionBox) {
        sceneApi.scene.remove(selectionBox);
        selectionBox.geometry.dispose();
        selectionBox.material.dispose();
        selectionBox = null;
      }
      if (assemblyBoundsBox) {
        sceneApi.scene.remove(assemblyBoundsBox);
        assemblyBoundsBox.geometry.dispose();
        assemblyBoundsBox.material.dispose();
        assemblyBoundsBox = null;
      }
      disposeGizmo();
      closeRadialMenu();
      selected = object || null;
      if (!selected) {
        if (isolationOn) setIsolation(false);
        showProperties(false);
        refreshManualDock();
        return;
      }
      if (isolationOn) applyIsolation();
      selected.userData.baseDimensions = Object.assign({}, selected.userData.baseDimensions || selected.userData.dimensions || {});
      buildGizmo();
      selectionBox = new THREE.BoxHelper(selected, 0x75c5ff);
      // Outline stays visible through occluders (e.g. pipe behind tank).
      selectionBox.material.depthTest = false;
      selectionBox.material.transparent = true;
      selectionBox.material.opacity = 0.5;
      selectionBox.renderOrder = 21;
      sceneApi.scene.add(selectionBox);
      updateProperties();
      refreshManualDock();
      if (isComponentConnected(selected)) {
        manualStatus.textContent = "הרכיב מחובר למכלול; עריכה נפרדת נעולה כדי למנוע ניתוק.";
      }
      showProperties(true);
      showLibrary(false);
      refreshComponentManager();
    }

    if (componentsButton) componentsButton.addEventListener("click", function () { showLibrary(true); });
    closeLibrary.addEventListener("click", function () { showLibrary(false); });

    panel.querySelectorAll("[data-component]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!storageReady) {
          status.textContent = storageFailed
            ? "השמירה המקומית אינה זמינה: " + (storageFailureReason || "סיבת התקלה לא זוהתה") + ". לא ניתן ליצור רכיבים עד לפתרון התקלה."
            : "הפרויקט עדיין נטען. המתן לסיום טעינת השמירה לפני יצירת רכיבים.";
          return;
        }
        const type = button.getAttribute("data-component");
        const object = createComponent(type, window.THREE);
        count += 1;
        const viewTarget = typeof sceneApi.getViewTarget === "function"
          ? sceneApi.getViewTarget()
          : new THREE.Vector3(0, 0, 0);
        const placementIndex = Math.max(0, count - 1);
        const placementOffset = placementIndex === 0 ? 0 : 0.9 + ((placementIndex - 1) % 3) * 0.75;
        object.position.set(
          viewTarget.x + (placementIndex % 2 ? placementOffset : -placementOffset),
          0,
          viewTarget.z + (placementIndex % 2 ? -placementOffset : placementOffset)
        );
        sceneApi.scene.add(object);
        enforceFloorClearance(object);
        status.textContent = object.userData.displayName + " נוסף למרכז אזור העבודה.";
        selectObject(object);
        if (typeof sceneApi.focusOn === "function") sceneApi.focusOn(object);
        // Persist newly created components immediately instead of waiting for the debounce.
        status.textContent = "שומר את הפרויקט...";
        if (selected) dockStatus.textContent = "שומר את הפרויקט...";
        persistNow();
        refreshComponentManager();
      });
    });

    function onCanvasPointerDown(event) {
      if (dragState) return;
      pointerStart = { x: event.clientX, y: event.clientY };
    }
    function onCanvasPointerUp(event) {
      if (!pointerStart) return;
      const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
      pointerStart = null;
      if (moved > 7 || dragState) return;
      const candidates = componentsAtPoint(event);
      activeAssemblyId = null;
      if (!candidates.length) {
        lastSelectionTap = null;
        selectObject(null);
        return;
      }
      // Repeated tap on the same spot cycles front-to-back through the
      // stack, so a component hidden behind another stays selectable.
      const ids = candidates.map(function (o) { return String(o.userData.componentId); });
      const repeat = lastSelectionTap && selected &&
        Date.now() - lastSelectionTap.time < 3000 &&
        Math.hypot(event.clientX - lastSelectionTap.x, event.clientY - lastSelectionTap.y) < 40 &&
        ids.join("|") === lastSelectionTap.ids.join("|") &&
        candidates.includes(selected);
      const chosen = repeat
        ? candidates[(candidates.indexOf(selected) + 1) % candidates.length]
        : candidates[0];
      selectObject(chosen);
      rememberSelectionTap(event, candidates);
      selectionTapHint(candidates);
    }
    canvas.addEventListener("pointerdown", onCanvasPointerDown);
    canvas.addEventListener("pointerup", onCanvasPointerUp);

    properties.querySelectorAll("[data-position]").forEach(function (input) {
      input.addEventListener("change", function () {
        if (!selected) return;
        const axis = input.getAttribute("data-position");
        const value = Number(input.value);
        if (!Number.isFinite(value)) return updateProperties();
        const delta = new THREE.Vector3();
        delta[axis] = Math.max(-50, Math.min(50, value)) - selected.position[axis];
        moveTransformGroup(getTransformTargets(movementScope), delta);
        enforceFloorClearance(selected);
        if (selectionBox) selectionBox.update();
        updateGizmo();
        scheduleSave();
      });
    });
    properties.querySelector('[data-rotation="y"]').addEventListener("change", function (event) {
      if (!selected) return;
      const value = Number(event.target.value);
      if (!Number.isFinite(value)) return updateProperties();
      const targetRadians = THREE.MathUtils.degToRad(value % 360);
      rotateTransformGroup(getTransformTargets(rotationScope), targetRadians - selected.rotation.y);
      if (selectionBox) selectionBox.update();
      updateGizmo();
      scheduleSave();
    });    
    properties.addEventListener("change", function (event) {
      const input = event.target.closest("[data-dimension]");
      if (!input || !selected) return;
      if (isComponentConnected(selected)) { rejectConnectedEdit(); updateProperties(); return; }
      const key = input.getAttribute("data-dimension");
      const value = Number(input.value);
      const base = selected.userData.baseDimensions || {};
      if (!Number.isFinite(value) || value <= 0 || !base[key]) return updateProperties();
      const factor = value / base[key];
      if (key === "height") selected.scale.y = factor;
      else if (key === "width") selected.scale.z = factor;
      else if (key === "length") selected.scale.x = factor;
      else if (key === "diameter" || key === "nominalDiameter") {
        selected.scale.y = factor;
        selected.scale.z = factor;
      }
      enforceFloorClearance(selected);
      updateDimensionReadout();
      updateProperties();
      if (selectionBox) selectionBox.update();
      updateGizmo();
      scheduleSave();
    });

    function solveFixedJoints() {
      if (!assemblyModel) return;
      const objects = getSceneComponents();
      const byComponentId = new Map(objects.map(function (object) {
        return [String(object.userData.componentId), object];
      }));
      const nodes = assemblyModel.getNodes();
      const nodeById = new Map(nodes.map(function (node) { return [node.id, node]; }));
      sceneApi.scene.updateMatrixWorld(true);
      assemblyModel.getJoints().forEach(function (joint) {
        if (joint.type !== "fixed" || !joint.properties ||
            joint.properties.solver !== "fixed-rigid-v1" ||
            !Array.isArray(joint.properties.relativeMatrix) ||
            joint.properties.relativeMatrix.length !== 16) return;
        const nodeA = nodeById.get(joint.a), nodeB = nodeById.get(joint.b);
        const objectA = nodeA && byComponentId.get(String(nodeA.componentId));
        const objectB = nodeB && byComponentId.get(String(nodeB.componentId));
        if (!objectA || !objectB) return;
        objectA.updateMatrixWorld(true);
        const relative = new THREE.Matrix4().fromArray(joint.properties.relativeMatrix);
        const desiredWorld = new THREE.Matrix4().multiplyMatrices(objectA.matrixWorld, relative);
        desiredWorld.decompose(objectB.position, objectB.quaternion, objectB.scale);
        objectB.updateMatrixWorld(true);
      });
    }

    const originalRender = sceneApi.renderer.render.bind(sceneApi.renderer);
    sceneApi.renderer.render = function (scene, camera) {
      // Keep the selected component above the floor before solving its attached parts.
      if (selected) enforceFloorClearance(selected);
      // Apply rigid constraints last so floor correction cannot break a joint.
      solveFixedJoints();
      if (selectionBox) selectionBox.update();
      if (gizmo) updateGizmo();
      else updateAssemblyBoundsBox();
      return originalRender(scene, camera);
    };

    restoreLocalProject().then(function () {
      refreshJointEditor();
    });
  }

  window.SimulationComponents = { catalog: CATALOG, initialize: initialize };
})();