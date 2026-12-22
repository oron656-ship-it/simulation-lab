/* Parametric component builder UI (stage 1: flanged spool).
   Compact RTL panel, live real-3D preview (own Three.js renderer,
   rendered on demand - no animation loop, Reduce Motion safe),
   personal library backed by IndexedDB via SimulationStorage. */
(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function initialize() {
    const workspace = document.getElementById("workspace");
    const library = document.getElementById("component-library");
    const custom = window.SimulationCustomComponents;
    if (!workspace || !library || !custom || document.getElementById("component-builder")) return;
    const THREE = window.THREE;

    // ---- "הרכיבים שלי" group inside the existing library ----
    const group = document.createElement("div");
    group.id = "my-components-group";
    group.innerHTML =
      '<h3 class="component-library-group">הרכיבים שלי</h3>' +
      '<button type="button" id="open-component-builder" class="builder-open-button">＋ צור רכיב</button>' +
      '<div id="my-components-list" class="component-library-grid"></div>' +
      '<p id="my-components-empty" class="builder-hint">עדיין לא יצרת רכיבים. לחץ "צור רכיב" כדי לבנות קטע צינור עם אוגנים לפי מידות.</p>';
    const libraryStatus = library.querySelector("#component-library-status");
    library.insertBefore(group, libraryStatus || null);

    // ---- Builder panel ----
    const panel = document.createElement("section");
    panel.id = "component-builder";
    panel.dir = "rtl";
    panel.hidden = true;
    panel.setAttribute("aria-label", "יצירת רכיב פרמטרי");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("data-no-camera-gesture", "");
    panel.innerHTML =
      '<div class="builder-header"><strong>צור רכיב · קטע צינור עם אוגנים</strong>' +
      '<button type="button" id="close-component-builder" class="builder-close-button" aria-label="סגור בונה רכיבים בלי לשמור">✕ סגור</button></div>' +
      '<div id="builder-preview-wrap"><canvas id="builder-preview" aria-label="תצוגה מקדימה תלת־ממדית"></canvas>' +
      '<small>גרור על התצוגה כדי לסובב את המודל</small></div>' +
      '<div class="builder-fields">' +
      '<label>שם הרכיב <input id="builder-name" type="text" maxlength="80" placeholder="לדוגמה: קטע DN250 באורך 1.2"></label>' +
      '<label>קטגוריה <input id="builder-category" type="text" maxlength="60" value="הרכיבים שלי"></label>' +
      '<label>אורך פנים־אל־פנים (מ׳) <input id="builder-length" type="number" inputmode="decimal" min="0.3" max="6" step="0.1" value="1.2"></label>' +
      '<label>קוטר נומינלי <select id="builder-dn">' +
      custom.DN_OPTIONS.map(function (dn) {
        return '<option value="' + dn + '"' + (dn === 250 ? " selected" : "") + '>DN' + dn + '</option>';
      }).join("") + '</select></label>' +
      '<label>עובי דופן (מ״מ) <input id="builder-wall" type="number" inputmode="decimal" min="2" max="40" step="1" value="8"></label>' +
      '<label>תיאור קצר <input id="builder-description" type="text" maxlength="240" placeholder="אופציונלי"></label>' +
      '</div>' +
      '<p id="builder-summary" role="status"></p>' +
      '<div class="builder-actions">' +
      '<button type="button" id="builder-save">שמור בספרייה שלי</button>' +
      '<button type="button" id="builder-save-add">שמור והוסף לסצנה</button>' +
      '<button type="button" id="builder-cancel" class="builder-cancel-button">ביטול — סגור בלי לשמור</button>' +
      '</div>' +
      '<p id="builder-status" role="status"></p>';
    workspace.appendChild(panel);
    // Full touch isolation: nothing inside the builder (preview drag,
    // panel scroll, fields, pinch, wheel) may reach the scene/camera.
    // Camera handlers listen on #workspace in the capture phase, so the
    // panel is also marked role=dialog/aria-modal/data-no-camera-gesture
    // and camera.js excludes #component-builder explicitly; these bubble
    // listeners are the second barrier for every other scene handler.
    ["pointerdown", "pointermove", "pointerup", "pointercancel",
     "touchstart", "touchmove", "touchend", "touchcancel",
     "mousedown", "mousemove", "mouseup", "wheel", "dblclick",
     "contextmenu", "gesturestart", "gesturechange", "gestureend"]
      .forEach(function (type) {
        const options = { passive: true };
        panel.addEventListener(type, function (event) { event.stopPropagation(); }, options);
        group.addEventListener(type, function (event) { event.stopPropagation(); }, options);
      });

    // Opening the builder freezes scene camera + component dragging
    // (camera.js / components.js check this flag); closing restores
    // exactly the previous state - the camera is never moved here.
    function openBuilder() {
      window.__simulationBuilderOpen = true;
      panel.hidden = false;
      panel.scrollTop = 0;
    }
    function closeBuilder() {
      // Simple, explicit exit: closes without saving anything.
      if (document.activeElement && panel.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      panel.hidden = true;
      window.__simulationBuilderOpen = false;
    }

    const fields = {
      name: panel.querySelector("#builder-name"),
      category: panel.querySelector("#builder-category"),
      length: panel.querySelector("#builder-length"),
      dn: panel.querySelector("#builder-dn"),
      wall: panel.querySelector("#builder-wall"),
      description: panel.querySelector("#builder-description")
    };
    const summary = panel.querySelector("#builder-summary");
    const builderStatus = panel.querySelector("#builder-status");
    const listElement = group.querySelector("#my-components-list");
    const emptyElement = group.querySelector("#my-components-empty");
    let savedDefinitions = [];
    let editingDefinition = null; // saved component being edited as a new version

    // ---- Live 3D preview (rendered only when parameters change) ----
    let preview = null;
    function ensurePreview() {
      if (preview || !THREE) return preview;
      const canvas = panel.querySelector("#builder-preview");
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xdfeaf5, 0x24303c, 1.15));
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(2.5, 3.5, 2.5);
      scene.add(key);
      const camera = new THREE.PerspectiveCamera(42, 1.6, 0.01, 100);
      preview = {
        canvas: canvas, renderer: renderer, scene: scene, camera: camera,
        object: null, yaw: -0.65, pitch: 0.42, distance: 2.6
      };
      let dragging = null;
      canvas.addEventListener("pointerdown", function (event) {
        event.preventDefault();
        event.stopPropagation();
        dragging = { x: event.clientX, y: event.clientY };
        try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
      });
      canvas.addEventListener("pointermove", function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (!dragging) return;
        preview.yaw -= (event.clientX - dragging.x) * 0.01;
        preview.pitch = Math.max(-1.2, Math.min(1.2,
          preview.pitch + (event.clientY - dragging.y) * 0.01));
        dragging = { x: event.clientX, y: event.clientY };
        renderPreview();
      });
      ["pointerup", "pointercancel"].forEach(function (type) {
        canvas.addEventListener(type, function (event) {
          event.preventDefault();
          event.stopPropagation();
          dragging = null;
        });
      });
      ["touchstart", "touchmove", "touchend", "touchcancel", "wheel"]
        .forEach(function (type) {
          canvas.addEventListener(type, function (event) {
            event.preventDefault();
            event.stopPropagation();
          }, { passive: false });
        });
      return preview;
    }
    function renderPreview() {
      if (!preview) return;
      const width = preview.canvas.clientWidth || 320;
      const height = preview.canvas.clientHeight || 180;
      preview.renderer.setSize(width, height, false);
      preview.camera.aspect = width / height;
      preview.camera.updateProjectionMatrix();
      const targetY = preview.object
        ? preview.object.userData.connectorPorts[0].position[1] : 0.2;
      preview.camera.position.set(
        Math.sin(preview.yaw) * Math.cos(preview.pitch) * preview.distance,
        targetY + Math.sin(preview.pitch) * preview.distance,
        Math.cos(preview.yaw) * Math.cos(preview.pitch) * preview.distance);
      preview.camera.lookAt(0, targetY, 0);
      preview.renderer.render(preview.scene, preview.camera);
    }
    function disposeObject(object) {
      object.traverse(function (node) {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          (Array.isArray(node.material) ? node.material : [node.material])
            .forEach(function (material) { material.dispose(); });
        }
      });
    }
    function refreshPreview() {
      const parameters = readParameters();
      const validation = custom.validateParameters(parameters);
      if (!validation.valid) {
        summary.textContent = validation.errors.join(" ");
        return;
      }
      const d = custom.derived(parameters);
      summary.textContent = "DN" + d.nominalDiameter +
        " · אורך " + parameters.lengthM + " מ׳" +
        " · קוטר אוגן " + Math.round(d.flangeOuterDiameter * 1000) + " מ״מ" +
        " · מסה בקירוב " + (Math.round(d.massKg * 10) / 10) + " ק״ג" +
        " · נפח פנימי " + Math.round(d.fluidVolumeM3 * 1000) + " ליטר";
      if (!ensurePreview()) return;
      if (preview.object) {
        preview.scene.remove(preview.object);
        disposeObject(preview.object);
      }
      preview.object = custom.build(custom.createDefinition(Object.assign({
        name: fields.name.value.trim() || "תצוגה מקדימה"
      }, parameters)), THREE);
      preview.scene.add(preview.object);
      preview.distance = Math.max(1.1, parameters.lengthM * 1.35);
      renderPreview();
    }

    function readParameters() {
      return {
        lengthM: Number(fields.length.value),
        nominalDiameter: Number(fields.dn.value),
        wallThicknessMm: Number(fields.wall.value)
      };
    }
    function readDefinition() {
      // Editing a saved component saves a NEW version under the same
      // id; scene instances keep their embedded definition copy, so
      // they never change when the library component is edited.
      const identity = editingDefinition ? {
        id: editingDefinition.id,
        version: (editingDefinition.version || 1) + 1,
        createdAt: editingDefinition.createdAt
      } : {};
      return custom.createDefinition(Object.assign(identity, {
        name: fields.name.value,
        category: fields.category.value,
        description: fields.description.value
      }, readParameters()));
    }

    async function refreshLibrary() {
      if (!window.SimulationStorage || !window.SimulationStorage.listCustomComponents) return;
      try {
        savedDefinitions = await window.SimulationStorage.listCustomComponents();
      } catch (error) {
        savedDefinitions = [];
      }
      listElement.innerHTML = savedDefinitions.map(function (definition) {
        const p = definition.parameters || {};
        return '<div class="my-component-row">' +
          '<button type="button" class="component-card" data-custom-add="' + escapeHtml(definition.id) + '">' +
          '<span class="component-card-icon" aria-hidden="true">━</span>' +
          '<span><strong>' + escapeHtml(definition.name) + '</strong><small>' +
          escapeHtml(definition.category || "הרכיבים שלי") + ' · DN' + escapeHtml(p.nominalDiameter) +
          ' · ' + escapeHtml(p.lengthM) + ' מ׳ · גרסה ' + escapeHtml(definition.version || 1) + '</small></span></button>' +
          '<button type="button" class="my-component-edit" data-custom-edit="' +
          escapeHtml(definition.id) + '" aria-label="ערוך רכיב">✎</button>' +
          '<button type="button" class="my-component-delete" data-custom-delete="' +
          escapeHtml(definition.id) + '" aria-label="מחק מהספרייה">✕</button></div>';
      }).join("");
      emptyElement.hidden = savedDefinitions.length > 0;
    }

    listElement.addEventListener("click", async function (event) {
      const addButton = event.target.closest("[data-custom-add]");
      const editButton = event.target.closest("[data-custom-edit]");
      const deleteButton = event.target.closest("[data-custom-delete]");
      if (editButton) {
        const definition = savedDefinitions.find(function (item) {
          return item.id === editButton.getAttribute("data-custom-edit");
        });
        if (!definition) return;
        editingDefinition = JSON.parse(JSON.stringify(definition));
        fields.name.value = definition.name || "";
        fields.category.value = definition.category || "הרכיבים שלי";
        fields.description.value = definition.description || "";
        fields.length.value = definition.parameters.lengthM;
        fields.dn.value = String(definition.parameters.nominalDiameter);
        fields.wall.value = definition.parameters.wallThicknessMm;
        openBuilder();
        builderStatus.textContent = "עריכת \"" + definition.name + "\" (גרסה " +
          (definition.version || 1) + "). שמירה תיצור גרסה " +
          ((definition.version || 1) + 1) + "; מופעים שכבר בסצנה לא ישתנו.";
        refreshPreview();
        return;
      }
      if (deleteButton) {
        const definition = savedDefinitions.find(function (item) {
          return item.id === deleteButton.getAttribute("data-custom-delete");
        });
        if (!definition || !window.confirm("למחוק את \"" + definition.name +
            "\" מהספרייה שלי? מופעים שכבר בסצנה יישארו.")) return;
        await window.SimulationStorage.deleteCustomComponent(definition.id);
        await refreshLibrary();
        return;
      }
      if (!addButton) return;
      const definition = savedDefinitions.find(function (item) {
        return item.id === addButton.getAttribute("data-custom-add");
      });
      const hook = window.SimulationComponentsBuilderHook;
      if (!definition || !hook || !hook.isReady()) {
        window.alert("הפרויקט עדיין נטען. המתן רגע ונסה שוב.");
        return;
      }
      hook.addCustom(definition);
    });

    async function saveDefinition() {
      const definition = readDefinition();
      await window.SimulationStorage.saveCustomComponent(definition);
      await refreshLibrary();
      return definition;
    }

    panel.querySelector("#builder-save").addEventListener("click", async function () {
      try {
        const definition = await saveDefinition();
        builderStatus.textContent = "\"" + definition.name + "\" נשמר בספרייה שלי במכשיר (גרסה " +
          definition.version + "). מופעים קיימים בסצנה לא השתנו.";
        editingDefinition = JSON.parse(JSON.stringify(definition));
      } catch (error) {
        builderStatus.textContent = error.message || "השמירה נכשלה.";
      }
    });
    panel.querySelector("#builder-save-add").addEventListener("click", async function () {
      try {
        const hook = window.SimulationComponentsBuilderHook;
        if (!hook || !hook.isReady()) {
          builderStatus.textContent = "הפרויקט עדיין נטען. המתן רגע ונסה שוב.";
          return;
        }
        const definition = await saveDefinition();
        closeBuilder();
        hook.addCustom(definition);
      } catch (error) {
        builderStatus.textContent = error.message || "השמירה נכשלה.";
      }
    });

    group.querySelector("#open-component-builder").addEventListener("click", function () {
      editingDefinition = null;
      openBuilder();
      builderStatus.textContent = "";
      refreshPreview();
    });
    panel.querySelector("#close-component-builder").addEventListener("click", closeBuilder);
    panel.querySelector("#builder-cancel").addEventListener("click", closeBuilder);
    [fields.length, fields.dn, fields.wall].forEach(function (field) {
      field.addEventListener("input", refreshPreview);
      field.addEventListener("change", refreshPreview);
    });

    refreshLibrary();
    // The library may open before IndexedDB is ready; refresh on open too.
    const componentsButton = Array.from(document.querySelectorAll("#bottom-nav button"))
      .find(function (button) { return button.textContent.trim() === "רכיבים"; });
    if (componentsButton) componentsButton.addEventListener("click", refreshLibrary);
  }

  window.SimulationBuilder = { initialize: initialize };
})();
