/* Engineering component library — first offline-ready primitive set. */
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
      part(new THREE.CylinderGeometry(0.62, 0.62, 1.65, 40, 1, false), metal, 0, 0.95, 0);
      part(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 40), accent, 0, 1.79, 0);
      part(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 40), dark, 0, 0.11, 0);
      part(new THREE.CylinderGeometry(0.09, 0.09, 0.38, 16), accent, 0, -0.12, 0);
      group.userData.dimensions = { diameter: 1.24, height: 1.9, unit: "m" };
    } else if (type === "pipe") {
      part(new THREE.CylinderGeometry(0.13, 0.13, 2, 24), metal, 0, 0.18, 0).rotation.z = Math.PI / 2;
      [-0.88, 0.88].forEach(function (x) {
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

    group.userData.displayName = CATALOG.find(function (item) { return item.id === type; }).name;
    group.traverse(function (child) {
      if (child.isMesh) child.userData.parentComponent = group;
    });
    return group;
  }

  function initialize(sceneApi) {
    if (!sceneApi || !sceneApi.scene || !window.THREE) return;
    const workspace = document.getElementById("workspace");
    if (!workspace || document.getElementById("component-library")) return;

    const panel = document.createElement("section");
    panel.id = "component-library";
    panel.dir = "rtl";
    panel.setAttribute("aria-label", "ספריית רכיבים הנדסיים");
    panel.hidden = true;
    panel.innerHTML =
      '<div class="component-library-header"><strong>ספריית רכיבים</strong><button type="button" id="close-component-library" aria-label="סגור ספרייה">✕</button></div>' +
      '<p class="component-library-hint">בחר רכיב כדי להוסיף אותו למרחב התלת־ממדי.</p>' +
      '<div class="component-library-grid">' +
      CATALOG.map(function (item) {
        return '<button type="button" class="component-card" data-component="' + item.id + '">' +
          '<span class="component-card-icon" aria-hidden="true">' + ({ tank: "▤", pipe: "━", valve: "◉", pump: "⚙" }[item.id]) + '</span>' +
          '<span><strong>' + item.name + '</strong><small>' + item.description + '</small></span></button>';
      }).join("") + '</div><p id="component-library-status" role="status">עדיין לא נוספו רכיבים.</p>';
    workspace.appendChild(panel);

    const navButtons = Array.from(document.querySelectorAll("#bottom-nav button"));
    const componentsButton = navButtons.find(function (button) { return button.textContent.trim() === "רכיבים"; });
    const closeButton = panel.querySelector("#close-component-library");
    const status = panel.querySelector("#component-library-status");
    let count = 0;

    function showPanel(show) {
      panel.hidden = !show;
      if (componentsButton) componentsButton.setAttribute("aria-pressed", String(show));
    }
    if (componentsButton) componentsButton.addEventListener("click", function () { showPanel(panel.hidden); });
    closeButton.addEventListener("click", function () { showPanel(false); });

    panel.querySelectorAll("[data-component]").forEach(function (button) {
      button.addEventListener("click", function () {
        const type = button.getAttribute("data-component");
        const object = createComponent(type, window.THREE);
        count += 1;
        object.position.set(((count - 1) % 3) * 1.9 - 1.9, 0, Math.floor((count - 1) / 3) * 1.9 - 1.9);
        sceneApi.scene.add(object);
        status.textContent = object.userData.displayName + " נוסף לסצנה. מידות התחלתיות במטרים; ניתן יהיה לערוך אותן בשלב הבא.";
        showPanel(true);
      });
    });
  }

  window.SimulationComponents = { catalog: CATALOG, initialize: initialize };
})();