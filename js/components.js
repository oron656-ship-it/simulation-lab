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
          dark, direction.x * 0.882, 1.02, direction.z * 0.882);
        bore.rotation.set(port.rx || 0, 0, port.rz || 0);
      });
      // Bottom outlet extends visibly below the tank base and support frame.
      part(new THREE.CylinderGeometry(0.105, 0.105, 0.34, 24), metal, 0, 0.25, 0);
      part(new THREE.CylinderGeometry(0.17, 0.17, 0.075, 24), accent, 0, 0.065, 0);
      part(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 24), dark, 0, 0.022, 0);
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
      group.userData.dimensions = { length: 0.72, nominalDiameter: 0.32, unit: "m" };
    } else if (type === "pump") {
      part(new THREE.CylinderGeometry(0.42, 0.42, 0.62, 32), accent, 0, 0.35, 0);
      part(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 24), metal, 0.48, 0.35, 0).rotation.z = Math.PI / 2;
      part(new THREE.BoxGeometry(0.72, 0.5, 0.62), dark, -0.62, 0.35, 0);
      part(new THREE.CylinderGeometry(0.12, 0.12, 0.28, 20), metal, -0.62, 0.72, 0);
      group.userData.dimensions = { length: 1.55, width: 0.84, height: 0.9, unit: "m" };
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
        { x: 0, y: 0.022, z: 0, dx: 0, dy: -1, dz: 0, kind: "fluid" }
      ],
      pipe: [{ x: -1.0, y: 0.18, z: 0, dx: -1, dy: 0, dz: 0, kind: "fluid" }, { x: 1.0, y: 0.18, z: 0, dx: 1, dy: 0, dz: 0, kind: "fluid" }],
      valve: [{ x: -0.4, y: 0.18, z: 0, dx: -1, dy: 0, dz: 0, kind: "fluid" }, { x: 0.4, y: 0.18, z: 0, dx: 1, dy: 0, dz: 0, kind: "fluid" }],
      pump: [{ x: -1.05, y: 0.35, z: 0, dx: -1, dy: 0, dz: 0, kind: "fluid" }, { x: 0.82, y: 0.35, z: 0, dx: 1, dy: 0, dz: 0, kind: "fluid" }]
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
          "מצב הזזה: גרור כדור צבעוני לאורך הציר הרצוי." :
          "מצב שינוי גודל: גרור קובייה צבעונית בקצה הציר.";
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
            manualStep = Math.max(0.25, data.editor.manualStep);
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
    const SNAP_GRID = 0.25;
    function isSnapEnabled(object) {
      return !!object && object.userData.snapEnabled !== false;
    }
    const SNAP_DISTANCE = 0.85;
    const activeAxes = new Set(["x", "y", "z"]);
    const manualStatus = properties.querySelector("#manual-transform-status");
    let gizmo = null;
    let assemblyBoundsBox = null;
    const gizmoHandles = [];
    const axisColors = { x: 0xff5555, y: 0x55dd88, z: 0x5599ff };
    // Independent manual-control dock. Component-specific layouts can be added later.
    const controlDock = document.createElement("section");
    controlDock.id = "manual-control-dock";
    controlDock.dir = "rtl";
    controlDock.hidden = true;
    controlDock.setAttribute("aria-label", "לוח שליטה ידנית");
    controlDock.innerHTML =
      '<div class="manual-dock-title"><strong>שליטה ידנית</strong><span id="manual-selected-name">רכיב נבחר</span><button type="button" id="manual-dock-toggle" aria-expanded="false" aria-controls="manual-dock-content">פתח שליטה</button><button type="button" id="snap-toggle" aria-pressed="true">הצמדה פעילה</button></div><div id="manual-dock-content">' +
      '<div class="manual-dock-actions"><button type="button" id="delete-selected-component" class="manual-delete-button">מחק רכיב נבחר</button><div class="manual-transform-space" aria-label="מערכת צירים"><button type="button" data-transform-space="local" aria-pressed="true">מקומי</button><button type="button" data-transform-space="global" aria-pressed="false">גלובלי</button></div></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0">' +
        '<label style="display:grid;gap:4px">היקף הזזה<select id="movement-scope"><option value="single">רכיב בודד</option><option value="direct">מחוברים ישירות</option><option value="all">כל המערכת</option></select></label>' +
        '<label style="display:grid;gap:4px">היקף סיבוב<select id="rotation-scope"><option value="single">רכיב בודד</option><option value="direct">מחוברים ישירות</option><option value="all">כל המערכת</option></select></label>' +
      '</div>' +
      '<div class="manual-dock-layout">' +
        '<div class="manual-dock-left">' +
          '<strong>הזזה</strong><div class="manual-dpad">' +
            '<button type="button" data-move="z-" aria-label="קדימה">▲</button>' +
            '<button type="button" data-move="x-" aria-label="שמאלה">◀</button>' +
            '' +
            '<button type="button" data-move="x+" aria-label="ימינה">▶</button>' +
            '<button type="button" data-move="z+" aria-label="אחורה">▼</button>' +
          '</div>' +
          '<div class="manual-scale"><strong>גודל</strong><button type="button" data-scale="down" aria-label="הקטן">−</button><input id="manual-scale-range" type="range" min="25" max="300" value="100"><button type="button" data-scale="up" aria-label="הגדל">+</button><output id="manual-scale-value">100%</output></div>' +
        '</div>' +
        '<div class="manual-dock-right">' +
          '<div class="manual-control-group"><strong>סיבוב</strong><div class="manual-button-row"><button type="button" data-rotate="-15">↶</button><button type="button" data-rotate="15">↷</button></div></div>' +
          '<div class="manual-control-group"><strong>הרמה / הנמכה של כל הרכיב</strong><div class="manual-button-row"><button type="button" data-lift="1">⬆ הרם</button><button type="button" data-lift="-1">⬇ הורד</button></div></div>' +
          '<div class="manual-control-group"><strong>ממד הגובה (מידע בלבד)</strong><div class="manual-button-row"><output id="manual-height-value">0.00</output><span>לשינוי ממד השתמש במאפייני הרכיב</span></div></div>' +
          '<div class="manual-control-group"><strong>דיוק תנועה</strong><div class="manual-button-row manual-precision"><button type="button" data-step="0.25" aria-pressed="true">25 ס"מ</button><button type="button" data-step="0.5">50 ס"מ</button><button type="button" data-step="1">1 מטר</button></div></div>' +
          '<p id="manual-dock-status" role="status">בחר רכיב כדי להתחיל לערוך.</p>' +
        '</div>' +
      '</div>';
    controlDock.classList.add("is-collapsed");
    const manualDockToggle = controlDock.querySelector("#manual-dock-toggle");
    manualDockToggle.addEventListener("click", function () {
      const collapsed = controlDock.classList.toggle("is-collapsed");
      manualDockToggle.textContent = collapsed ? "פתח שליטה" : "צמצם";
      manualDockToggle.setAttribute("aria-expanded", String(!collapsed));
    });
    workspace.appendChild(controlDock);
    const connectionManager = document.createElement("section");
    connectionManager.id = "selected-component-connections";
    connectionManager.dir = "rtl";
    connectionManager.style.cssText = "display:grid;gap:6px;margin-top:8px;padding:9px;border:1px solid #3b4b5d;border-radius:10px;background:rgba(20,30,40,.82);";
    connectionManager.innerHTML = '<strong>חיבורים של הרכיב</strong><button type="button" id="reconnect-selected-component" style="padding:9px;border:1px solid #438cbd;border-radius:8px;background:#18364a;color:#fff">חבר לנקודה פנויה</button><div id="reconnect-options" style="display:grid;gap:6px"></div><div id="selected-connections-list" style="display:grid;gap:6px"></div><small>בחיבור מחדש של קצה בודד, הרכיב אינו זז והחיבור הקיים נשמר.</small>';
    controlDock.appendChild(connectionManager);
    controlDock.querySelector('#manual-dock-content').appendChild(controlDock.querySelector('.manual-dock-actions'));
    controlDock.querySelector('#manual-dock-content').appendChild(controlDock.querySelector('#movement-scope').parentElement.parentElement);
    controlDock.querySelector('#manual-dock-content').appendChild(controlDock.querySelector('.manual-dock-layout'));
    controlDock.querySelector('#manual-dock-content').appendChild(connectionManager);
    const selectedConnectionsList = connectionManager.querySelector("#selected-connections-list");
    const reconnectOptions = connectionManager.querySelector("#reconnect-options");
    const reconnectButton = connectionManager.querySelector("#reconnect-selected-component");
    deleteButton = controlDock.querySelector("#delete-selected-component");
    let manualStep = 0.25;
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
      scheduleSave();
    });
    const selectedName = controlDock.querySelector("#manual-selected-name");
    const heightValue = controlDock.querySelector("#manual-height-value");
    const scaleRange = controlDock.querySelector("#manual-scale-range");
    const scaleValue = controlDock.querySelector("#manual-scale-value");
    const dockStatus = controlDock.querySelector("#manual-dock-status");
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
      dockStatus.textContent = enabled ? "הצמדה לרשת ולנקודות חיבור הופעלה לרכיב הנבחר." : "הצמדה כבויה לרכיב הנבחר; תנועה חופשית.";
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
      if (!window.SimulationConnectors.alignToMatch(selected, match, THREE)) {
        dockStatus.textContent = "לא ניתן ליישר את הרכיב לנקודת החיבור.";
        return;
      }
      enforceFloorClearance(selected);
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
          const matches = window.SimulationConnectors.findMatchesForPort(
            selected, sourcePort.id, sceneApi.scene, THREE, 0.15
          );
          if (!matches.length) {
            const note = document.createElement("small");
            note.dataset.reconnectTarget = "true";
            note.textContent = "לא נמצאה נקודת חיבור תואמת במרחק 15 ס״מ ובכיוון מתאים. הקצה המחובר לא יוזז.";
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
    }
    // Keep the complete component above the workspace floor after every transform.
    function enforceFloorClearance(object) {
      if (!object) return;
      object.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(object);
      if (Number.isFinite(bounds.min.y) && bounds.min.y < 0) {
        object.position.y -= bounds.min.y;
        object.updateMatrixWorld(true);
      }
    }

    // Conservative broad-phase collision guard. It may reject some clear arrangements,
    // but it never reshapes components or silently forces an uncertain connection.
    const COLLISION_OVERLAP_EPSILON = 0.002;

    function getComponentMeshBounds(component) {
      const bounds = [];
      if (!component) return bounds;
      component.updateMatrixWorld(true);
      component.traverse(function (node) {
        if (!node.isMesh || !node.visible || !node.geometry) return;
        const box = new THREE.Box3().setFromObject(node);
        if (!box.isEmpty() &&
            Number.isFinite(box.min.x) && Number.isFinite(box.min.y) && Number.isFinite(box.min.z) &&
            Number.isFinite(box.max.x) && Number.isFinite(box.max.y) && Number.isFinite(box.max.z)) {
          bounds.push(box);
        }
      });
      return bounds;
    }

    function boxesHaveMeaningfulOverlap(a, b) {
      const overlapX = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x);
      const overlapY = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y);
      const overlapZ = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z);
      return overlapX > COLLISION_OVERLAP_EPSILON &&
        overlapY > COLLISION_OVERLAP_EPSILON &&
        overlapZ > COLLISION_OVERLAP_EPSILON;
    }

    function hasExternalComponentCollision(movingComponent, allowedMatingComponent) {
      if (!movingComponent) return true;
      sceneApi.scene.updateMatrixWorld(true);
      const movingBounds = getComponentMeshBounds(movingComponent);
      if (!movingBounds.length) return true;

      const otherComponents = getSceneComponents();
      for (let i = 0; i < otherComponents.length; i += 1) {
        const other = otherComponents[i];
        if (other === movingComponent || other === allowedMatingComponent) continue;
        const otherBounds = getComponentMeshBounds(other);
        for (let a = 0; a < movingBounds.length; a += 1) {
          for (let b = 0; b < otherBounds.length; b += 1) {
            if (boxesHaveMeaningfulOverlap(movingBounds[a], otherBounds[b])) return true;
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
      if (!window.SimulationConnectors.alignToMatch(selected, match, THREE)) return "";
      enforceFloorClearance(selected);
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
        // Arrows are screen-relative: right/left follow the camera's right
        // vector and forward/back follow where the camera is looking, both
        // projected onto the ground plane. This keeps ▲ forward, ▼ back,
        // ◀ left and ▶ right on screen at any camera angle.
        const cameraForward = new THREE.Vector3();
        sceneApi.camera.getWorldDirection(cameraForward);
        cameraForward.y = 0;
        if (cameraForward.lengthSq() < 0.000001) cameraForward.set(0, 0, -1);
        cameraForward.normalize();
        const cameraRight = new THREE.Vector3()
          .crossVectors(cameraForward, new THREE.Vector3(0, 1, 0))
          .normalize();
        const delta = new THREE.Vector3();
        if (direction === "x+") delta.copy(cameraRight);
        else if (direction === "x-") delta.copy(cameraRight).negate();
        else if (direction === "z-") delta.copy(cameraForward);
        else if (direction === "z+") delta.copy(cameraForward).negate();
        delta.multiplyScalar(manualStep);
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
    controlDock.querySelectorAll("[data-rotate]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!selected) return;
        rotateTransformGroup(getTransformTargets(rotationScope), THREE.MathUtils.degToRad(Number(button.dataset.rotate)));
        applyManualChange(rotationScope === "single" ? "הסיבוב עודכן." : "הקבוצה הסתובבה סביב הרכיב הנבחר.");
      });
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


    function disposeGizmo() {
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
        assemblyBoundsBox.material.depthTest = false;
        assemblyBoundsBox.material.transparent = true;
        assemblyBoundsBox.material.opacity = 0.95;
        assemblyBoundsBox.renderOrder = 18;
        sceneApi.scene.add(assemblyBoundsBox);
      } else {
        assemblyBoundsBox.box.copy(data.bounds);
      }
      assemblyBoundsBox.updateMatrixWorld(true);
    }
    function updateGizmo() {
      if (!gizmo || !selected) return;
      const data = getActiveTransformBounds();
      gizmo.quaternion.copy(getTransformSpace() === "local" ? selected.quaternion : new THREE.Quaternion());
      const size = data.bounds.getSize(new THREE.Vector3());
      const reach = Math.max(size.x, size.y, size.z) * 0.5 + 0.35;
      gizmo.position.copy(activeAssemblyId ? data.bounds.getCenter(new THREE.Vector3()) : selected.position);
      // The group gizmo is placed at the real world-space center of its members.
      if (!activeAssemblyId) gizmo.position.y += 0.18;
      gizmo.scale.setScalar(Math.max(0.7, Math.min(2.5, reach / 1.48)));
      if (selectionBox) selectionBox.visible = !activeAssemblyId;
      updateAssemblyBoundsBox();
    }
    function buildGizmo() {
      disposeGizmo();
      if (!selected) return;
      gizmo = new THREE.Group();
      ["x", "y", "z"].forEach(function (axis) {
        const direction = new THREE.Vector3(axis === "x" ? 1 : 0, axis === "y" ? 1 : 0, axis === "z" ? -1 : 0);
        const color = axisColors[axis];
        const line = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), new THREE.MeshBasicMaterial({ color: color, depthTest: false }));
        line.position.copy(direction).multiplyScalar(0.52);
        line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
        line.renderOrder = 20;
        gizmo.add(line);
        const move = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), new THREE.MeshBasicMaterial({ color: color, depthTest: false }));
        move.position.copy(direction).multiplyScalar(1.12);
        move.renderOrder = 21;
        move.userData = { transformHandle: true, mode: "move", axis: axis };
        gizmo.add(move);
        gizmoHandles.push(move);
        const scale = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: color, depthTest: false }));
        scale.position.copy(direction).multiplyScalar(1.48);
        scale.renderOrder = 21;
        scale.userData = { transformHandle: true, mode: "scale", axis: axis };
        gizmo.add(scale);
        gizmoHandles.push(scale);

        const rotate = new THREE.Mesh(
          new THREE.TorusGeometry(1.12, 0.025, 8, 64),
          new THREE.MeshBasicMaterial({ color: color, depthTest: false, transparent: true, opacity: 0.9 })
        );
        if (axis === "x") rotate.rotation.y = Math.PI / 2;
        else if (axis === "y") rotate.rotation.x = Math.PI / 2;
        rotate.renderOrder = 22;
        rotate.userData = { transformHandle: true, mode: "rotate", axis: axis };
        gizmo.add(rotate);
        gizmoHandles.push(rotate);
      });
      sceneApi.scene.add(gizmo);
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
    function projectedAxis(axis) {
      const start = selected.position.clone().project(sceneApi.camera);
      const end = selected.position.clone().add(axis).project(sceneApi.camera);
      const rect = canvas.getBoundingClientRect();
      const dx = (end.x - start.x) * rect.width / 2;
      const dy = -(end.y - start.y) * rect.height / 2;
      const length = Math.hypot(dx, dy) || 1;
      return { x: dx / length, y: dy / length };
    }

    function snapToNearestPort(alignOrientation) {
      if (!isSnapEnabled(selected) || !window.SimulationConnectors) return false;
      const match = window.SimulationConnectors.findBestMatch(
        selected, sceneApi.scene, THREE, SNAP_DISTANCE
      );
      if (!match) return false;

      if (alignOrientation) {
        window.SimulationConnectors.alignToMatch(selected, match, THREE);
      } else {
        const sourceWorld = new THREE.Vector3().fromArray(match.sourcePort.position);
        selected.localToWorld(sourceWorld);
        selected.position.add(match.targetPosition.clone().sub(sourceWorld));
      }
      enforceFloorClearance(selected);
      return true;
    }

    function finalizeSnapping(initialTransform) {
      if (!isSnapEnabled(selected)) return "הגרירה הסתיימה.";
      const match = window.SimulationConnectors && window.SimulationConnectors.findBestMatch(
        selected, sceneApi.scene, THREE, SNAP_DISTANCE
      );
      if (match && window.SimulationConnectors.alignToMatch(selected, match, THREE)) {
        enforceFloorClearance(selected);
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

      selected.position.x = Math.round(selected.position.x / SNAP_GRID) * SNAP_GRID;
      selected.position.z = Math.round(selected.position.z / SNAP_GRID) * SNAP_GRID;
      enforceFloorClearance(selected);
      if (hasExternalComponentCollision(selected, null)) {
        restoreComponentTransform(selected, initialTransform);
        return "ההצמדה נדחתה: קיים חשש להתנגשות ברכיב אחר. הרכיב הוחזר למיקומו.";
      }
      return "הרכיב הוצמד לרשת במרווח 25 ס״מ.";
    }

    function onTransformDown(event) {
      if (event.button !== undefined && event.button !== 0) return;
      const ray = makeRay(event);
      if (selected && gizmo) {
        const handleHit = ray.intersectObjects(gizmoHandles, false).find(function (item) {
          return activeAxes.has(item.object.userData.axis);
        });
        if (handleHit) {
          const data = handleHit.object.userData;
          const axisVector = new THREE.Vector3(data.axis === "x" ? 1 : 0, data.axis === "y" ? 1 : 0, data.axis === "z" ? -1 : 0);
          if (getTransformSpace() === "local") axisVector.applyQuaternion(selected.quaternion).normalize();
          if (data.mode === "scale" && (isComponentConnected(selected) || activeAssemblyId)) return rejectConnectedEdit();
          const transformTargets = data.mode === "rotate"
            ? (activeAssemblyId ? getTransformTargets("single") : getTransformTargets(rotationScope))
            : (data.mode === "move" ? getTransformTargets(movementScope) : [selected]);
          const groupTransforms = transformTargets.map(function (object) {
            return { object: object, position: object.position.clone(), quaternion: object.quaternion.clone(), scale: object.scale.clone() };
          });
          if (data.mode === "rotate") {
            const bounds = new THREE.Box3();
            bounds.makeEmpty();
            transformTargets.forEach(function (object) {
              object.updateMatrixWorld(true);
              bounds.union(new THREE.Box3().setFromObject(object));
            });
            const pivot = activeAssemblyId ? bounds.getCenter(new THREE.Vector3()) : selected.position.clone();
            const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(axisVector, pivot);
            const startPoint = new THREE.Vector3();
            if (!ray.ray.intersectPlane(plane, startPoint)) return;
            const startVector = startPoint.sub(pivot).normalize();
            if (startVector.lengthSq() < 0.5) return;
            dragState = {
              pointerId: event.pointerId, mode: "rotate", axis: data.axis,
              axisWorld: axisVector, pivot: pivot, rotationPlane: plane,
              startVector: startVector, groupTransforms: groupTransforms
            };
          } else {
            dragState = {
              pointerId: event.pointerId, mode: data.mode, axis: data.axis,
              startX: event.clientX, startY: event.clientY,
              startPosition: selected.position.clone(), startValue: selected.scale[data.axis],
              axisWorld: axisVector, screenAxis: projectedAxis(axisVector),
              groupTransforms: groupTransforms
            };
          }
        }
      }
      // Dragging the selected component body moves it freely across the X/Z work plane.
      if (!dragState && selected && manualMode === "move") {
        const targets = [];
        selected.traverse(function (node) { if (node.isMesh) targets.push(node); });
        const bodyHit = ray.intersectObjects(targets, false)[0];
        if (bodyHit) {
          const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -selected.position.y);
          const point = new THREE.Vector3();
          if (ray.ray.intersectPlane(plane, point)) {
            dragState = {
              pointerId: event.pointerId, mode: "freeMove", plane: plane,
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
      if (dragState.mode === "rotate") {
        const point = new THREE.Vector3();
        if (makeRay(event).ray.intersectPlane(dragState.rotationPlane, point)) {
          const currentVector = point.sub(dragState.pivot).normalize();
          if (currentVector.lengthSq() > 0.5) {
            const angle = Math.atan2(
              dragState.axisWorld.dot(dragState.startVector.clone().cross(currentVector)),
              THREE.MathUtils.clamp(dragState.startVector.dot(currentVector), -1, 1)
            );
            const rotation = new THREE.Quaternion().setFromAxisAngle(dragState.axisWorld, angle);
            dragState.groupTransforms.forEach(function (item) {
              item.object.position.copy(item.position).sub(dragState.pivot).applyQuaternion(rotation).add(dragState.pivot);
              item.object.quaternion.copy(rotation).multiply(item.quaternion);
              item.object.updateMatrixWorld(true);
            });
            keepTransformGroupAboveFloor(dragState.groupTransforms.map(function (item) { return item.object; }));
          }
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
      } else {
        const rect = canvas.getBoundingClientRect();
        const pixels = (event.clientX - dragState.startX) * dragState.screenAxis.x +
          (event.clientY - dragState.startY) * dragState.screenAxis.y;
        const distance = sceneApi.camera.position.distanceTo(selected.position);
        const worldPerPixel = (2 * Math.tan(THREE.MathUtils.degToRad(sceneApi.camera.fov / 2)) * distance) / Math.max(1, rect.height);
        if (dragState.mode === "move") {
          const delta = dragState.axisWorld.clone().multiplyScalar(pixels * worldPerPixel);
          dragState.groupTransforms.forEach(function (item) {
            item.object.position.copy(item.position).add(delta).clamp(new THREE.Vector3(-50, -50, -50), new THREE.Vector3(50, 50, 50));
          });
          keepTransformGroupAboveFloor(dragState.groupTransforms.map(function (item) { return item.object; }));
        } else {
          selected.scale[dragState.axis] = THREE.MathUtils.clamp(dragState.startValue + pixels * worldPerPixel, 0.08, 20);
          updateDimensionReadout();
        }
      }
      if (dragState.mode !== "rotate" || !activeAssemblyId) enforceFloorClearance(selected);
      if ((dragState.mode === "freeMove" || dragState.mode === "move") &&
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
      const snapMessage = completedMode === "rotate"
        ? "הסיבוב התלת־ממדי הסתיים."
        : (completedMode === "freeMove" || completedMode === "move"
          ? (movementScope === "single" && !activeAssemblyId && !isComponentConnected(selected)
            ? finalizeSnapping(completedDrag.initialTransform)
            : "ההזזה הסתיימה. הקשרים הקיימים נשמרו.")
          : "שינוי הגודל הסתיים.");
      enforceFloorClearance(selected);
      window.__simulationComponentDragging = false;
      manualStatus.textContent = snapMessage;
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
      selected = object || null;
      if (!selected) {
        showProperties(false);
        refreshManualDock();
        return;
      }
      selected.userData.baseDimensions = Object.assign({}, selected.userData.baseDimensions || selected.userData.dimensions || {});
      buildGizmo();
      selectionBox = new THREE.BoxHelper(selected, 0x75c5ff);
      selectionBox.material.depthTest = false;
      selectionBox.material.transparent = true;
      selectionBox.material.opacity = 0.95;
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
      const rect = canvas.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(pointer, sceneApi.camera);
      const targets = [];
      sceneApi.scene.traverse(function (node) {
        if (node.isMesh && node.userData.parentComponent) targets.push(node);
      });
      const hit = raycaster.intersectObjects(targets, false)[0];
      activeAssemblyId = null;
      selectObject(hit ? hit.object.userData.parentComponent : null);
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