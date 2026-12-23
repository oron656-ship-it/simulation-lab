/* Stage 1: home screen + separate engineering creation environment.
   The user builds everything himself from an empty scene; this module only
   provides tools and never touches a part without his tap. */
(function () {
  "use strict";
  var LS_KEY = "simulation-lab-creation-v1";
  var GROUPS = [
    { name: "גופים", shapes: ["cube","box","roundedBox","plate","wedge","pyramid","prism3","prism6","cylinder","hollowCylinder","cone","frustum","sphere","hemisphere","dome","ellipsoid","capsule","torus","halfTorus"] },
    { name: "צינור וחיבורים", shapes: ["pipe","elbow45","elbow90","tee","cross","reducer","neck","flange","blindFlange","ring","disc","cap","flex"] },
    { name: "חלקים הנדסיים", shapes: ["bolt","nut","washer","shaft","bearing","spring","gear","pulley","handle","handwheel","support","leg","base","profileL","profileU","profileI","squareTube"] }
  ];
  var LABELS = {cube:"קובייה",box:"קופסה",roundedBox:"קופסה מעוגלת",plate:"לוחית",wedge:"טריז",pyramid:"פירמידה",prism3:"מנסרה משולשת",prism6:"מנסרה משושה",cylinder:"גליל",hollowCylinder:"גליל חלול",cone:"חרוט",frustum:"חרוט קטום",sphere:"כדור",hemisphere:"חצי כדור",dome:"כיפה",ellipsoid:"אליפסואיד",capsule:"קפסולה",torus:"טורוס",halfTorus:"חצי טורוס",pipe:"צינור ישר",elbow45:"קשת 45°",elbow90:"קשת 90°",tee:"טי",cross:"צלב",reducer:"מעבר קוטר",neck:"צוואר",flange:"אוגן",blindFlange:"אוגן עיוור",ring:"טבעת",disc:"דיסקה",cap:"פקק",flex:"מחבר גמיש",bolt:"בורג",nut:"אום משושה",washer:"שייבה",shaft:"ציר",bearing:"מיסב",spring:"קפיץ",gear:"גלגל שיניים",pulley:"גלגלת",handle:"ידית",handwheel:"גלגל יד",support:"תומך",leg:"רגל",base:"בסיס",profileL:"פרופיל L",profileU:"פרופיל U",profileI:"פרופיל I",squareTube:"צינור מרובע",boolean:"גוף Boolean"};
  var MAT = null, MAT2 = null;
  function mats() {
    if (!MAT) { MAT = new THREE.MeshStandardMaterial({ color: 0x8fb6d9, roughness: .45, metalness: .35 });
      MAT2 = new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: .5, metalness: .3 }); }
  }
  function mesh(geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat || MAT); m.position.set(x||0, y||0, z||0);
    m.rotation.set(rx||0, ry||0, rz||0); return m;
  }
  function cyl(r1, r2, h, seg) { return new THREE.CylinderGeometry(r1, r2, h, seg || 40); }
  function buildShape(kind) {
    mats(); var g = new THREE.Group(); var P = Math.PI;
    switch (kind) {
      case "cube": g.add(mesh(new THREE.BoxGeometry(.6,.6,.6), MAT, 0,.3,0)); break;
      case "box": g.add(mesh(new THREE.BoxGeometry(.9,.5,.6), MAT, 0,.25,0)); break;
      case "roundedBox": { var s = mesh(new THREE.SphereGeometry(.32,28,20), MAT, 0,.3,0); s.scale.set(1.4,.95,1); g.add(s); break; }
      case "plate": g.add(mesh(new THREE.BoxGeometry(.9,.08,.6), MAT, 0,.04,0)); break;
      case "wedge": { var w = mesh(cyl(.001,.45,.6,4), MAT, 0,.3,0, 0,P/4,0); w.scale.set(1.2,1,.8); g.add(w); break; }
      case "pyramid": g.add(mesh(cyl(.001,.45,.7,4), MAT, 0,.35,0, 0,P/4,0)); break;
      case "prism3": g.add(mesh(cyl(.35,.35,.8,3), MAT, 0,.35,0, 0,0,P/2)); break;
      case "prism6": g.add(mesh(cyl(.32,.32,.7,6), MAT, 0,.35,0)); break;
      case "cylinder": g.add(mesh(cyl(.3,.3,.8), MAT, 0,.4,0)); break;
      case "hollowCylinder": g.add(mesh(new THREE.CylinderGeometry(.32,.32,.8,40,1,true), MAT, 0,.4,0));
        g.add(mesh(new THREE.TorusGeometry(.32,.025,10,40), MAT2, 0,.8,0, P/2)); g.add(mesh(new THREE.TorusGeometry(.32,.025,10,40), MAT2, 0,0,0, P/2)); break;
      case "cone": g.add(mesh(cyl(.001,.35,.8), MAT, 0,.4,0)); break;
      case "frustum": g.add(mesh(cyl(.18,.35,.7), MAT, 0,.35,0)); break;
      case "sphere": g.add(mesh(new THREE.SphereGeometry(.35,32,24), MAT, 0,.35,0)); break;
      case "hemisphere": g.add(mesh(new THREE.SphereGeometry(.38,32,16,0,P*2,0,P/2), MAT, 0,0,0)); break;
      case "dome": { var d = mesh(new THREE.SphereGeometry(.42,32,16,0,P*2,0,P/2), MAT, 0,0,0); d.scale.y = .65; g.add(d); break; }
      case "ellipsoid": { var e = mesh(new THREE.SphereGeometry(.35,32,24), MAT, 0,.3,0); e.scale.set(1.35,.85,1); g.add(e); break; }
      case "capsule": g.add(mesh(new THREE.CapsuleGeometry(.24,.45,6,20), MAT, 0,.48,0)); break;
      case "torus": g.add(mesh(new THREE.TorusGeometry(.34,.13,18,44), MAT, 0,.47,0)); break;
      case "halfTorus": g.add(mesh(new THREE.TorusGeometry(.36,.13,18,36,P), MAT, 0,.13,0)); break;
      case "pipe": g.add(mesh(cyl(.17,.17,1.1), MAT, 0,.17,0, 0,0,P/2)); break;
      case "elbow45": g.add(mesh(new THREE.TorusGeometry(.42,.16,18,24,P/4), MAT, 0,.16,0, 0,0,P)); break;
      case "elbow90": g.add(mesh(new THREE.TorusGeometry(.42,.16,18,28,P/2), MAT, 0,.16,0, 0,0,P)); break;
      case "tee": g.add(mesh(cyl(.16,.16,1.1), MAT, 0,.16,0, 0,0,P/2)); g.add(mesh(cyl(.16,.16,.55), MAT, 0,.42,0)); break;
      case "cross": g.add(mesh(cyl(.16,.16,1.1), MAT, 0,.16,0, 0,0,P/2)); g.add(mesh(cyl(.16,.16,1.1), MAT, 0,.16,0, P/2)); break;
      case "reducer": g.add(mesh(cyl(.13,.24,.65), MAT, 0,.24,0, 0,0,P/2)); break;
      case "neck": g.add(mesh(cyl(.18,.18,.4), MAT, 0,.2,0)); g.add(mesh(cyl(.27,.27,.07), MAT2, 0,.44,0)); break;
      case "flange": g.add(mesh(cyl(.34,.34,.09), MAT, 0,.045,0)); g.add(mesh(cyl(.19,.19,.12), MAT2, 0,.1,0)); break;
      case "blindFlange": g.add(mesh(cyl(.34,.34,.1), MAT, 0,.05,0)); break;
      case "ring": g.add(mesh(new THREE.TorusGeometry(.3,.07,14,44), MAT, 0,.37,0)); break;
      case "disc": g.add(mesh(cyl(.36,.36,.06), MAT, 0,.03,0)); break;
      case "cap": g.add(mesh(new THREE.SphereGeometry(.24,28,14,0,P*2,0,P/2), MAT, 0,.14,0)); g.add(mesh(cyl(.24,.24,.14,28), MAT, 0,.07,0)); break;
      case "flex": for (var i=0;i<6;i++) g.add(mesh(new THREE.TorusGeometry(.2,.055,12,36), i%2?MAT2:MAT, -.4+i*.16,.26,0, 0,P/2,0)); break;
      case "bolt": g.add(mesh(cyl(.09,.09,.55,24), MAT, 0,.28,0)); g.add(mesh(cyl(.17,.17,.14,6), MAT2, 0,.62,0)); break;
      case "nut": g.add(mesh(cyl(.24,.24,.2,6), MAT, 0,.1,0)); break;
      case "washer": g.add(mesh(cyl(.3,.3,.05,40), MAT, 0,.025,0)); break;
      case "shaft": g.add(mesh(cyl(.1,.1,1.2,28), MAT, 0,.1,0, 0,0,P/2)); break;
      case "bearing": g.add(mesh(new THREE.TorusGeometry(.3,.11,16,44), MAT, 0,.41,0)); g.add(mesh(new THREE.TorusGeometry(.17,.06,14,36), MAT2, 0,.41,0)); break;
      case "spring": for (var j=0;j<7;j++) g.add(mesh(new THREE.TorusGeometry(.24,.04,10,36), MAT, 0,.08+j*.11,0, P/2)); break;
      case "gear": g.add(mesh(cyl(.32,.32,.16,36), MAT, 0,.08,0));
        for (var k=0;k<10;k++){ var a=k/10*P*2; g.add(mesh(new THREE.BoxGeometry(.13,.16,.13), MAT2, Math.cos(a)*.37,.08,Math.sin(a)*.37, 0,-a,0)); } break;
      case "pulley": g.add(mesh(cyl(.36,.36,.14,44), MAT, 0,.07,0)); g.add(mesh(new THREE.TorusGeometry(.36,.045,12,44), MAT2, 0,.07,0, P/2)); break;
      case "handle": g.add(mesh(new THREE.TorusGeometry(.3,.05,12,32,P), MAT, 0,.05,0)); break;
      case "handwheel": g.add(mesh(new THREE.TorusGeometry(.36,.05,12,44), MAT, 0,.41,0));
        g.add(mesh(cyl(.035,.035,.68,12), MAT2, 0,.41,0, 0,0,P/2)); g.add(mesh(cyl(.035,.035,.68,12), MAT2, 0,.41,0)); break;
      case "support": g.add(mesh(new THREE.BoxGeometry(.12,.7,.12), MAT, 0,.35,0)); g.add(mesh(new THREE.BoxGeometry(.5,.08,.34), MAT2, 0,.74,0)); g.add(mesh(new THREE.BoxGeometry(.44,.06,.44), MAT, 0,.03,0)); break;
      case "leg": g.add(mesh(cyl(.07,.09,.75,20), MAT, 0,.38,0)); g.add(mesh(cyl(.16,.18,.06,24), MAT2, 0,.03,0)); break;
      case "base": g.add(mesh(new THREE.BoxGeometry(.9,.12,.7), MAT, 0,.06,0)); g.add(mesh(new THREE.BoxGeometry(.6,.1,.45), MAT2, 0,.17,0)); break;
      case "profileL": g.add(mesh(new THREE.BoxGeometry(.55,.08,.9), MAT, 0,.04,0)); g.add(mesh(new THREE.BoxGeometry(.08,.55,.9), MAT, -.24,.28,0)); break;
      case "profileU": g.add(mesh(new THREE.BoxGeometry(.6,.08,.9), MAT, 0,.04,0)); g.add(mesh(new THREE.BoxGeometry(.08,.5,.9), MAT, -.26,.25,0)); g.add(mesh(new THREE.BoxGeometry(.08,.5,.9), MAT, .26,.25,0)); break;
      case "profileI": g.add(mesh(new THREE.BoxGeometry(.6,.08,.9), MAT, 0,.04,0)); g.add(mesh(new THREE.BoxGeometry(.6,.08,.9), MAT, 0,.56,0)); g.add(mesh(new THREE.BoxGeometry(.09,.46,.9), MAT2, 0,.3,0)); break;
      case "squareTube": g.add(mesh(new THREE.BoxGeometry(.34,.34,1.1), MAT, 0,.17,0)); break;
      default: throw new Error("unknown shape " + kind);
    }
    return g;
  }

  /* ---------- storage ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch (e) { return {}; } }
  function saveStore(s) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }

  /* ---------- state ---------- */
  var parts = [], selected = null, counter = 0, undoStack = [], redoStack = [];
  var current = null; /* {type:'project'|'model', id, name} */
  var renderer = null, scene = null, camera = null, raf = 0;
  var cam = { az: .7, pol: 1.05, dist: 6, tx: 0, ty: .4, tz: 0 };
  var els = {};
  var dirty = false, lastSavedAt = 0;
  /* Screen -> ground mapping. Camera sits at target + dist*(sinPol*sinAz, ., sinPol*cosAz)
     and looks at target, so screen-right on the ground is (cosAz, -sinAz) and
     screen-forward (drag up) is (-sinAz, -cosAz). Hence:
       dx right  -> ( dx*cosAz, -dx*sinAz)
       dy down   -> ( dy*sinAz,  dy*cosAz)   [drag down = toward viewer]
     The old code had the dy terms negated, so vertical dragging was inverted. */
  function screenDelta(dx, dy, az) {
    var sin = Math.sin(az), cos = Math.cos(az);
    return { x: dx * cos + dy * sin, z: -dx * sin + dy * cos };
  }
  /* 1:1 finger tracking: world metres per screen pixel at the camera-target
     depth, from the vertical field of view. Zoomed out = faster, zoomed in =
     finer, and the part stays under the finger either way. */
  var CAM_FOV = 50;
  function dragScale(dist, viewHeightPx) {
    return 2 * dist * Math.tan(CAM_FOV * Math.PI / 360) / Math.max(1, viewHeightPx);
  }
  var moveStep = .10; /* metres; chosen in the move tab: 1/5/10/25 cm */
  function setSaveStatus() {
    if (!els.saveStatus) return;
    if (dirty) { els.saveStatus.textContent = "יש שינויים שלא נשמרו"; els.saveStatus.className = "dirty"; }
    else if (lastSavedAt) { els.saveStatus.textContent = "נשמר ✓ " + new Date(lastSavedAt).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit", second: "2-digit" }); els.saveStatus.className = "saved"; }
    else { els.saveStatus.textContent = "טרם נשמר"; els.saveStatus.className = ""; }
  }
  function markDirty() { dirty = true; setSaveStatus(); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function btn(text, fn) { var b = el("button", "", text); b.type = "button"; b.addEventListener("click", fn); return b; }
  /* Press = one step; keep holding = repeats. fn(first) so undo is pushed once. */
  function holdBtn(text, fn) {
    var b = el("button", "", text); b.type = "button";
    var timer = 0, repeater = 0;
    function stop() { clearTimeout(timer); clearInterval(repeater); timer = repeater = 0; }
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); fn(true);
      timer = setTimeout(function () { repeater = setInterval(function () { fn(false); }, 90); }, 350); });
    ["pointerup","pointerleave","pointercancel"].forEach(function (ev) { b.addEventListener(ev, stop); });
    b.addEventListener("click", function (e) { if (e.detail === 0) fn(true); }); /* keyboard */
    return b;
  }

  /* --- three-axis rotation / flipping --- */
  function normalizeDeg(deg) { return Math.round(((deg % 360) + 360) % 360) % 360; }
  function axisAngles(obj) { var e = new THREE.Euler().setFromQuaternion(obj.quaternion, "XYZ");
    return { x: normalizeDeg(e.x * 180 / Math.PI), y: normalizeDeg(e.y * 180 / Math.PI), z: normalizeDeg(e.z * 180 / Math.PI) }; }
  function applyAxisRotation(obj, axis, deg) {
    var v = axis === "x" ? new THREE.Vector3(1,0,0) : axis === "z" ? new THREE.Vector3(0,0,1) : new THREE.Vector3(0,1,0);
    var q = new THREE.Quaternion().setFromAxisAngle(v, deg * Math.PI / 180);
    obj.quaternion.premultiply(q).normalize(); /* world axis: floor / tilt / roll stay meaningful */
    groundPart(obj);
  }
  /* Keep the part resting on the floor (bbox bottom at y=0) and inside the
     20x20 grid after a flip, so it never sinks or floats. */
  function groundPart(obj) {
    obj.updateMatrixWorld(true);
    var box = new THREE.Box3().setFromObject(obj);
    if (!isFinite(box.min.y)) return obj;
    obj.position.y -= box.min.y;
    obj.updateMatrixWorld(true); box.setFromObject(obj);
    if (box.min.x < -10) obj.position.x += -10 - box.min.x;
    if (box.max.x > 10) obj.position.x -= box.max.x - 10;
    if (box.min.z < -10) obj.position.z += -10 - box.min.z;
    if (box.max.z > 10) obj.position.z -= box.max.z - 10;
    obj.updateMatrixWorld(true);
    return obj;
  }
  function buildBooleanObject(data) {
    mats(); var g = new THREE.Group();
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(data.mesh.positions, 3));
    geo.setIndex(data.mesh.indices); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, MAT)); return g;
  }
  function serializePart(p) { var d = { kind: p.kind, name: p.name, pos: p.obj.position.toArray(),
    rot: [p.obj.rotation.x, p.obj.rotation.y, p.obj.rotation.z],
    quat: p.obj.quaternion.toArray(), scale: p.obj.scale.x };
    if (p.boolData) { d.mesh = p.boolData.mesh; d.opTree = p.boolData.opTree; }
    return d; }
  function applyPartData(obj, data) {
    obj.position.fromArray(data.pos || [0,0,0]);
    if (data.quat && data.quat.length === 4) obj.quaternion.fromArray(data.quat).normalize();
    else if (data.rot) obj.rotation.set(data.rot[0] || 0, data.rot[1] || 0, data.rot[2] || 0);
    obj.scale.setScalar(data.scale || 1);
    return obj;
  }
  function snapshot() { return JSON.stringify(parts.map(serializePart)); }
  function pushUndo() { undoStack.push(snapshot()); if (undoStack.length > 50) undoStack.shift(); redoStack = []; }
  function restore(json) {
    clearPreview();
    parts.forEach(function (p) { scene.remove(p.obj); }); parts = []; selected = null;
    JSON.parse(json).forEach(function (d) { addPart(d.kind, d, true); });
    refreshMenu();
  }
  function addPart(kind, data, silent) {
    if (!silent) { pushUndo(); markDirty(); }
    counter++;
    var obj = kind === "boolean" ? buildBooleanObject(data) : buildShape(kind);
    var part = { kind: kind, name: (data && data.name) || (LABELS[kind] + " " + counter), obj: obj };
    if (kind === "boolean") part.boolData = { mesh: data.mesh, opTree: data.opTree };
    if (data) applyPartData(obj, data);
    else obj.position.set((parts.length % 5 - 2) * .35, 0, Math.floor(parts.length / 5) * .35);
    obj.traverse(function (o) { o.userData.part = part; });
    scene.add(obj); parts.push(part); select(part);
    if (!silent) refreshMenu();
    return part;
  }
  function select(part) {
    selected = part;
    parts.forEach(function (p) { p.obj.traverse(function (o) { if (o.isMesh) o.material = (p === part) ? MAT2 : MAT; }); });
    if (els.partName) els.partName.textContent = part ? part.name : "אין חלק נבחר";
    if (els.hint) els.hint.style.display = parts.length ? "none" : "block";
  }

  /* ---------- Boolean tools (Manifold, lazy) ---------- */
  var pendingOp = null;   /* {op, first} waiting for the second part tap */
  var preview = null;     /* {meshObj, result, op, inputs, wallMm} awaiting אישור */
  var sectionOn = false, sectionPlane = null;
  var OP_LABELS = { union: "חיבור", subtract: "חיתוך", intersect: "חיתוך משותף", hollow: "גוף חלול" };
  function showBanner(text) {
    if (!els.banner) return;
    els.banner.textContent = text || "";
    els.banner.style.display = text ? "block" : "none";
  }
  function collectMeshes(part) {
    part.obj.updateMatrixWorld(true);
    var meshes = [], v = new THREE.Vector3();
    part.obj.traverse(function (o) {
      if (!o.isMesh) return;
      var pos = o.geometry.attributes.position, idx = o.geometry.index, positions = [], indices = [];
      for (var i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        positions.push(v.x, v.y, v.z); }
      if (idx) for (var j = 0; j < idx.count; j++) indices.push(idx.getX(j));
      else for (var k = 0; k < pos.count; k++) indices.push(k);
      meshes.push({ positions: positions, indices: indices });
    });
    return meshes;
  }
  function clearPreview() {
    if (preview && preview.meshObj) scene.remove(preview.meshObj);
    preview = null; pendingOp = null; showBanner("");
  }
  function showPreview(result, op, inputs, wallMm) {
    clearPreview();
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(result.positions, 3));
    geo.setIndex(result.indices); geo.computeVertexNormals();
    var mat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: .35, metalness: .2,
      transparent: true, opacity: .85, side: THREE.DoubleSide });
    var obj = new THREE.Mesh(geo, mat); obj.position.fromArray(result.offset);
    scene.add(obj);
    preview = { meshObj: obj, result: result, op: op, inputs: inputs, wallMm: wallMm || 0 };
    openTab = null; showTab("tools"); /* force-render the tools panel with אישור/ביטול */
  }
  function confirmPreview() {
    if (!preview) return;
    var pv = preview; clearPreview();
    pushUndo(); markDirty();
    pv.inputs.forEach(function (part) { scene.remove(part.obj);
      parts = parts.filter(function (p) { return p !== part; }); });
    var name = OP_LABELS[pv.op] + " " + (counter + 1);
    var data = { name: name, pos: pv.result.offset, quat: [0,0,0,1], scale: 1,
      mesh: { positions: pv.result.positions, indices: pv.result.indices },
      opTree: { op: pv.op, wallMm: pv.wallMm,
        inputs: pv.inputs.map(function (part) { return serializePart(part); }) } };
    addPart("boolean", data, true); refreshMenu();
    showBanner("נוצר: " + name + " — אפשר להזיז, לסובב ולשמור");
  }
  function booleanError(err, partName) {
    var msg = String(err && err.message || err);
    if (msg.indexOf("not-a-solid") === 0)
      showBanner("אי אפשר: " + (partName || "החלק") + " אינו גוף סגור תקין לפעולה זו");
    else if (msg === "boolean-empty")
      showBanner("אין תוצאה: החלקים לא חופפים מספיק לפעולה זו");
    else if (msg === "wall-too-thick")
      showBanner("עובי הדופן גדול מדי לגוף הזה — הקטן את העובי");
    else showBanner("הפעולה נכשלה: " + msg);
  }
  function runBoolean(op, first, second) {
    showBanner("מחשב…");
    CreationBoolean.loadEngine().then(function (Manifold) {
      var a, b, r;
      try { a = CreationBoolean.partToManifold(Manifold, collectMeshes(first)); }
      catch (e) { booleanError(e, first.name); pendingOp = null; return; }
      try { b = CreationBoolean.partToManifold(Manifold, collectMeshes(second)); }
      catch (e) { booleanError(e, second.name); pendingOp = null; return; }
      try { r = CreationBoolean.booleanOp(Manifold, op, a, b); }
      catch (e) { booleanError(e); pendingOp = null; return; }
      var result = CreationBoolean.manifoldToMesh(r);
      [a, b, r].forEach(function (m) { try { m.delete(); } catch (e) {} });
      pendingOp = null;
      showPreview(result, op, [first, second]);
    }).catch(function (e) { showBanner("מנוע הגאומטריה לא נטען: " + e.message); pendingOp = null; });
  }
  function runHollow(part, wallMm) {
    showBanner("מחשב חלל…");
    CreationBoolean.loadEngine().then(function (Manifold) {
      var solid, shell;
      try { solid = CreationBoolean.partToManifold(Manifold, collectMeshes(part)); }
      catch (e) { booleanError(e, part.name); return; }
      try { shell = CreationBoolean.hollowManifold(Manifold, solid, wallMm / 1000); }
      catch (e) { booleanError(e); return; }
      var result = CreationBoolean.manifoldToMesh(shell);
      [solid, shell].forEach(function (m) { try { m.delete(); } catch (e) {} });
      showPreview(result, "hollow", [part], wallMm);
    }).catch(function (e) { showBanner("מנוע הגאומטריה לא נטען: " + e.message); });
  }
  function setSection(on) {
    sectionOn = on;
    if (!renderer) return;
    renderer.localClippingEnabled = on;
    if (on && selected) {
      var box = new THREE.Box3().setFromObject(selected.obj);
      sectionPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), (box.min.x + box.max.x) / 2);
    }
    mats();
    [MAT, MAT2].forEach(function (m) { m.clippingPlanes = on && sectionPlane ? [sectionPlane] : null;
      m.side = on ? THREE.DoubleSide : THREE.FrontSide; m.needsUpdate = true; });
    if (preview) { preview.meshObj.material.clippingPlanes = on && sectionPlane ? [sectionPlane] : null;
      preview.meshObj.material.needsUpdate = true; }
  }

  /* ---------- creation scene ---------- */
  function initScene() {
    if (renderer) return;
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    els.view.appendChild(renderer.domElement);
    scene = new THREE.Scene(); scene.background = new THREE.Color(0x020617);
    camera = new THREE.PerspectiveCamera(CAM_FOV, 1, .1, 100);
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.1));
    var sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(4, 7, 3); scene.add(sun);
    var grid = new THREE.GridHelper(20, 40, 0x3b82f6, 0x1e3a5f); scene.add(grid);
    resize(); bindTouch();
    (function loop() { raf = requestAnimationFrame(loop); if (!els.env.classList.contains("open")) return;
      camera.position.set(cam.tx + cam.dist * Math.sin(cam.pol) * Math.sin(cam.az), cam.ty + cam.dist * Math.cos(cam.pol), cam.tz + cam.dist * Math.sin(cam.pol) * Math.cos(cam.az));
      camera.lookAt(cam.tx, cam.ty, cam.tz); renderer.render(scene, camera); })();
  }
  function resize() { if (!renderer) return; var w = els.view.clientWidth || innerWidth, h = els.view.clientHeight || innerHeight;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  window.addEventListener("resize", resize);

  function bindTouch() {
    var pointers = new Map(), dragPart = null, last = null, pinch = 0, moved = 0;
    var dragHit = null, dragPos = null; /* ray/ground-plane anchor for 1:1 finger tracking */
    var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function pick(x, y) { var r = els.view.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var hits = ray.intersectObjects(parts.map(function (p) { return p.obj; }), true);
      return hits.length ? hits[0].object.userData.part : null; }
    function groundHit(x, y, planeY) { var r = els.view.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var o = ray.ray.origin, d = ray.ray.direction;
      if (Math.abs(d.y) < 1e-6) return null;
      var t = (planeY - o.y) / d.y; if (t < 0) return null;
      return { x: o.x + d.x * t, z: o.z + d.z * t }; }
    els.view.addEventListener("pointerdown", function (e) {
      els.view.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0; last = { x: e.clientX, y: e.clientY };
      if (pointers.size === 1) { var p = pick(e.clientX, e.clientY);
        if (pendingOp && p && p !== pendingOp.first) { var op = pendingOp.op, first = pendingOp.first;
          dragPart = null; runBoolean(op, first, p); return; }
        dragPart = p; if (p) { select(p); refreshMenu(); } }
      if (pointers.size === 2) { var a = Array.from(pointers.values()); pinch = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); dragPart = null; }
    });
    els.view.addEventListener("pointermove", function (e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) { var a = Array.from(pointers.values()); var d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        if (pinch > 0) cam.dist = Math.max(2, Math.min(24, cam.dist * pinch / d)); pinch = d; return; }
      if (!last) return;
      var dx = e.clientX - last.x, dy = e.clientY - last.y; last = { x: e.clientX, y: e.clientY };
      moved += Math.abs(dx) + Math.abs(dy);
      if (dragPart && moved > 6) { /* move only: rotation/scale locked */
        if (!dragPart._dragRecorded) { dragPart._dragRecorded = true; pushUndo(); markDirty();
          dragHit = groundHit(e.clientX, e.clientY, dragPart.obj.position.y);
          dragPos = { x: dragPart.obj.position.x, z: dragPart.obj.position.z }; }
        var hit = groundHit(e.clientX, e.clientY, dragPart.obj.position.y);
        if (hit && dragHit) { /* part stays exactly under the finger, any zoom */
          dragPart.obj.position.x = dragPos.x + (hit.x - dragHit.x);
          dragPart.obj.position.z = dragPos.z + (hit.z - dragHit.z);
        } else { var s = dragScale(cam.dist, els.view.clientHeight || innerHeight), d = screenDelta(dx, dy, cam.az);
          dragPart.obj.position.x += d.x * s; dragPart.obj.position.z += d.z * s; }
        dragPart.obj.position.x = Math.max(-9.5, Math.min(9.5, dragPart.obj.position.x));
        dragPart.obj.position.z = Math.max(-9.5, Math.min(9.5, dragPart.obj.position.z));
      } else if (!dragPart) { /* empty area: orbit camera */ cam.az -= dx * .01; cam.pol = Math.max(.15, Math.min(1.45, cam.pol - dy * .01)); }
    });
    function up(e) { if (dragPart) dragPart._dragRecorded = false; dragHit = dragPos = null;
      pointers.delete(e.pointerId); dragPart = null; last = null; }
    els.view.addEventListener("pointerup", up); els.view.addEventListener("pointercancel", up);
  }

  /* ---------- menu ---------- */
  var openTab = null;
  function refreshMenu() { if (openTab) showTab(openTab); select(selected); }
  function showTab(tab) {
    openTab = (openTab === tab && els.action.classList.contains("open")) ? null : tab;
    Array.from(els.bar.querySelectorAll("button[data-tab]")).forEach(function (b) { b.classList.toggle("on", b.dataset.tab === openTab); });
    els.action.innerHTML = ""; els.action.classList.toggle("open", !!openTab);
    if (!openTab) return;
    if (openTab === "shapes") {
      GROUPS.forEach(function (g) { var box = el("div", "shape-group"); box.appendChild(el("h3", "", g.name));
        var grid = el("div", "shape-grid");
        g.shapes.forEach(function (k) { grid.appendChild(btn(LABELS[k], function () { addPart(k); })); });
        box.appendChild(grid); els.action.appendChild(box); });
    } else if (openTab === "move") {
      var steps = el("div", "act-row step-row");
      [[.01,"1 ס״מ"],[.05,"5 ס״מ"],[.10,"10 ס״מ"],[.25,"25 ס״מ"]].forEach(function (a) {
        var chip = btn(a[1], function () { moveStep = a[0];
          Array.from(steps.children).forEach(function (c) { c.classList.toggle("on", c === chip); }); });
        if (moveStep === a[0]) chip.className = "on";
        steps.appendChild(chip); });
      els.action.appendChild(steps);
      var row = el("div", "act-row"); row.dir = "ltr"; row.style.marginTop = "8px";
      [["◀",-1,0],["▶",1,0],["▲",0,-1],["▼",0,1],["למעלה ↑",0,0,1],["למטה ↓",0,0,-1]].forEach(function (a) {
        row.appendChild(holdBtn(a[0], function (first) { if (!selected) return;
          if (first) { pushUndo(); markDirty(); }
          var d = screenDelta(a[1], a[2], cam.az);
          selected.obj.position.x = Math.max(-9.5, Math.min(9.5, selected.obj.position.x + d.x * moveStep));
          selected.obj.position.z = Math.max(-9.5, Math.min(9.5, selected.obj.position.z + d.z * moveStep));
          if (a[3]) selected.obj.position.y = Math.max(0, selected.obj.position.y + a[3] * moveStep); })); });
      els.action.appendChild(row);
    } else if (openTab === "rotate") {
      var angleEls = {};
      function refreshAngles() { if (!selected) return; var a = axisAngles(selected.obj);
        ["x","y","z"].forEach(function (k) { if (angleEls[k]) angleEls[k].textContent = a[k] + "°"; }); }
      function rotateBy(axis, deg, first) { if (!selected) return;
        if (first) { pushUndo(); markDirty(); }
        applyAxisRotation(selected.obj, axis, deg); refreshAngles(); }
      /* quick flips */
      var quick = el("div", "act-row flip-row");
      [["הפוך על הצד ⟳", function () { rotateBy("z", 90, true); }],
       ["הפוך על הראש ⤵", function () { rotateBy("x", 180, true); }],
       ["העמד ישר ↑", function () { if (!selected) return; pushUndo(); markDirty();
          selected.obj.quaternion.identity(); groundPart(selected.obj); refreshAngles(); }]]
      .forEach(function (a) { quick.appendChild(btn(a[0], a[1])); });
      els.action.appendChild(quick);
      /* three axes, one compact scrollable row each */
      [["y", "↻ על הרצפה"], ["x", "⤵ הטיה קדימה/אחורה"], ["z", "⟳ גלגול לצד"]].forEach(function (ax) {
        var row = el("div", "axis-row"); row.dir = "ltr";
        var lab = el("div", "axis-label"); lab.dir = "rtl";
        lab.appendChild(el("span", "", ax[1] + " "));
        angleEls[ax[0]] = el("b", "axis-angle", "0°"); lab.appendChild(angleEls[ax[0]]);
        row.appendChild(lab);
        [-90,-15,-1,1,15,90].forEach(function (deg) {
          var label = (deg > 0 ? "+" : "") + deg + "°";
          if (Math.abs(deg) === 90) row.appendChild(btn(label, function () { rotateBy(ax[0], deg, true); }));
          else row.appendChild(holdBtn(label, function (first) { rotateBy(ax[0], deg, first); })); });
        els.action.appendChild(row);
      });
      /* floor-angle presets, as before */
      var presets = el("div", "axis-row preset-row"); presets.dir = "ltr";
      var plab = el("div", "axis-label", "זווית רצפה:"); plab.dir = "rtl"; presets.appendChild(plab);
      [0,45,90,135,180,225,270,315].forEach(function (deg) {
        presets.appendChild(btn(deg + "°", function () { if (!selected) return;
          var cur = axisAngles(selected.obj).y; rotateBy("y", deg - cur, true); })); });
      els.action.appendChild(presets);
      refreshAngles();
    } else if (openTab === "size") {
      var s = el("div", "act-row");
      [["− גדול",.8],["−",.92],["+",1.08],["+ גדול",1.25]].forEach(function (a) {
        s.appendChild(btn(a[0], function () { if (!selected) return; pushUndo(); markDirty();
          var v = Math.max(.15, Math.min(4, selected.obj.scale.x * a[1])); selected.obj.scale.setScalar(v); groundPart(selected.obj); })); });
      els.action.appendChild(s);
    } else if (openTab === "tools") {
      if (preview) {
        var info = el("div", "bool-info",
          "תצוגה מקדימה: " + OP_LABELS[preview.op] +
          (preview.wallMm ? " · דופן " + preview.wallMm + " מ״מ" : "") +
          " · נפח " + (preview.result.volume * 1000).toFixed(2) + " ליטר" +
          " · " + preview.result.triangles + " משולשים · גוף סגור תקין ✓");
        els.action.appendChild(info);
        var prow = el("div", "act-row");
        prow.appendChild(btn("אשר ✓", confirmPreview));
        prow.appendChild(btn("בטל ✕", function () { clearPreview(); openTab = null; showTab("tools"); }));
        prow.appendChild(btn(sectionOn ? "חתך: פעיל" : "חתך לראות בפנים", function () {
          setSection(!sectionOn); refreshMenu(); }));
        els.action.appendChild(prow);
        if (preview.op === "hollow") { /* adjust wall and re-preview without cancelling */
          var wallMm2 = preview.wallMm, srcPart = preview.inputs[0];
          var wrow = el("div", "act-row"); wrow.style.marginTop = "8px";
          var wlabel = el("div", "bool-info", "עובי דופן: " + wallMm2 + " מ״מ");
          var wslider = document.createElement("input");
          wslider.type = "range"; wslider.min = "2"; wslider.max = "60"; wslider.value = wallMm2;
          wslider.className = "wall-slider";
          wslider.addEventListener("input", function () { wallMm2 = +wslider.value;
            wlabel.textContent = "עובי דופן: " + wallMm2 + " מ״מ"; });
          wrow.appendChild(wslider);
          wrow.appendChild(btn("עדכן תצוגה", function () { runHollow(srcPart, wallMm2); }));
          els.action.appendChild(wlabel); els.action.appendChild(wrow);
        }
      } else if (pendingOp) {
        els.action.appendChild(el("div", "bool-info",
          OP_LABELS[pendingOp.op] + ": בחר עכשיו במגע את החלק השני"));
        var crow = el("div", "act-row");
        crow.appendChild(btn("בטל ✕", function () { pendingOp = null; showBanner(""); refreshMenu(); }));
        els.action.appendChild(crow);
      } else {
        var trow = el("div", "act-row");
        [["union","חבר"],["subtract","חתוך"],["intersect","חיתוך משותף"]].forEach(function (a) {
          trow.appendChild(btn(a[1], function () { if (!selected) { showBanner("בחר קודם חלק אחד"); return; }
            clearPreview(); pendingOp = { op: a[0], first: selected };
            showBanner(OP_LABELS[a[0]] + ": בחר במגע את החלק השני"); refreshMenu(); })); });
        els.action.appendChild(trow);
        /* hollow with wall slider */
        var wallMm = 10;
        var hrow = el("div", "act-row"); hrow.style.marginTop = "8px";
        var wallLabel = el("div", "bool-info", "עובי דופן: 10 מ״מ");
        var slider = document.createElement("input");
        slider.type = "range"; slider.min = "2"; slider.max = "60"; slider.value = "10";
        slider.className = "wall-slider";
        slider.addEventListener("input", function () { wallMm = +slider.value;
          wallLabel.textContent = "עובי דופן: " + wallMm + " מ״מ"; });
        hrow.appendChild(btn("−", function () { wallMm = Math.max(2, wallMm - 1); slider.value = wallMm;
          wallLabel.textContent = "עובי דופן: " + wallMm + " מ״מ"; }));
        hrow.appendChild(slider);
        hrow.appendChild(btn("+", function () { wallMm = Math.min(60, wallMm + 1); slider.value = wallMm;
          wallLabel.textContent = "עובי דופן: " + wallMm + " מ״מ"; }));
        els.action.appendChild(wallLabel); els.action.appendChild(hrow);
        var hrow2 = el("div", "act-row"); hrow2.style.marginTop = "8px";
        hrow2.appendChild(btn("הפוך לחלול", function () { if (!selected) { showBanner("בחר קודם חלק אחד"); return; }
          runHollow(selected, wallMm); }));
        hrow2.appendChild(btn(sectionOn ? "חתך: פעיל" : "חתך לראות בפנים", function () {
          setSection(!sectionOn); refreshMenu(); }));
        els.action.appendChild(hrow2);
        els.action.appendChild(el("div", "bool-info",
          "חבר/חתוך: בחר חלק, לחץ פעולה, ואז גע בחלק השני. שום דבר לא משתנה בלי אישור שלך."));
      }
    } else if (openTab === "options") {
      var o = el("div", "act-row");
      o.appendChild(btn("שכפל", function () { if (!selected) return; var d = JSON.parse(snapshot())[parts.indexOf(selected)];
        d.name = selected.name + " עותק"; d.pos = [d.pos[0] + .5, d.pos[1], d.pos[2]]; pushUndo(); markDirty(); addPart(selected.kind, d, true); refreshMenu(); }));
      o.appendChild(btn("מחק", function () { if (!selected) return; pushUndo(); markDirty(); scene.remove(selected.obj);
        parts = parts.filter(function (p) { return p !== selected; }); selected = null; refreshMenu(); }));
      o.appendChild(btn("ביטול ↩", function () { if (!undoStack.length) return; markDirty(); redoStack.push(snapshot()); restore(undoStack.pop()); }));
      o.appendChild(btn("חזרה ↪", function () { if (!redoStack.length) return; markDirty(); undoStack.push(snapshot()); restore(redoStack.pop()); }));
      o.appendChild(btn("שמור", saveCurrent));
      els.action.appendChild(o);
      var list = el("div", "parts-list"); list.style.marginTop = "10px";
      parts.forEach(function (p) { var b = btn(p.name, function () { select(p); refreshMenu(); }); if (p === selected) b.className = "sel"; list.appendChild(b); });
      els.action.appendChild(list);
    }
  }
  function saveCurrent() {
    if (!current) return false;
    var when = Date.now();
    var store = loadStore(); store[current.type + "s"] = store[current.type + "s"] || {};
    store[current.type + "s"][current.id] = { id: current.id, name: current.name, type: current.type, parts: JSON.parse(snapshot()), savedAt: when };
    var ok = saveStore(store);
    if (ok) { /* read back and verify it really persisted */
      var back = loadStore()[current.type + "s"];
      ok = !!(back && back[current.id] && back[current.id].savedAt === when &&
              back[current.id].parts.length === parts.length);
    }
    if (ok) { dirty = false; lastSavedAt = when; }
    else if (els.saveStatus) { els.saveStatus.textContent = "השמירה נכשלה ✕"; els.saveStatus.className = "dirty"; }
    if (ok) setSaveStatus();
    els.title.textContent = current.name;
    return ok;
  }

  /* ---------- screens ---------- */
  function openCreation(type, item) {
    current = item || { type: type, id: type + "-" + Date.now(), name: (type === "project" ? "פרויקט " : "מודל ") + new Date().toLocaleDateString("he-IL") };
    els.home.style.display = "none"; els.env.classList.add("open");
    els.title.textContent = current.name;
    dirty = false; lastSavedAt = (item && item.savedAt) || 0; setSaveStatus();
    initScene(); resize();
    parts.forEach(function (p) { scene.remove(p.obj); }); parts = []; selected = null; undoStack = []; redoStack = [];
    if (item && item.parts) item.parts.forEach(function (d) { addPart(d.kind, d, true); });
    select(parts[parts.length - 1] || null); openTab = null; els.action.classList.remove("open");
  }
  function goHome() { clearPreview(); setSection(false); if (current && parts.length) saveCurrent();
    els.env.classList.remove("open"); els.home.style.display = "block"; renderHome(); }
  function enterSimulation() { els.home.style.display = "none"; els.simHome.style.display = "block"; }
  function renderHome() {
    var store = loadStore();
    [["project", els.projectList], ["model", els.modelList]].forEach(function (pair) {
      var items = Object.values(store[pair[0] + "s"] || {}).sort(function (a, b) { return b.savedAt - a.savedAt; });
      pair[1].innerHTML = "";
      if (!items.length) pair[1].appendChild(el("div", "home-empty", "אין עדיין — צור חדש"));
      items.forEach(function (it) { pair[1].appendChild(btn(it.name, function () { openCreation(it.type, it); })); });
    });
  }
  function build() {
    var home = el("section"); home.id = "home-screen";
    home.appendChild(el("h1", "", "Simulation Lab"));
    home.appendChild(el("p", "", "בחר סביבת עבודה"));
    var sim = el("div", "home-card"); sim.appendChild(el("h2", "", "סביבת סימולציה"));
    var sg = el("div", "home-grid");
    sg.appendChild(btn("סימולציה חדשה", enterSimulation));
    sg.appendChild(btn("פתיחת סימולציה קיימת", enterSimulation));
    sim.appendChild(sg); home.appendChild(sim);
    var cre = el("div", "home-card"); cre.appendChild(el("h2", "", "סביבת יצירה הנדסית"));
    var cg = el("div", "home-grid");
    cg.appendChild(btn("פרויקט חדש", function () { openCreation("project"); }));
    cg.appendChild(btn("מודל חדש", function () { openCreation("model"); }));
    cre.appendChild(cg);
    cre.appendChild(el("h3", "", "פתיחת פרויקט קיים")); els.projectList = el("div", "home-list"); cre.appendChild(els.projectList);
    cre.appendChild(el("h3", "", "פתיחת מודל קיים")); els.modelList = el("div", "home-list"); cre.appendChild(els.modelList);
    home.appendChild(cre);
    document.body.appendChild(home); els.home = home;

    els.simHome = btn("⌂ בית", function () { els.simHome.style.display = "none"; home.style.display = "block"; renderHome(); });
    els.simHome.id = "sim-home-btn"; els.simHome.style.display = "none";
    document.body.appendChild(els.simHome);

    var env = el("section"); env.id = "creation-env";
    els.view = el("div"); els.view.id = "creation-view"; env.appendChild(els.view);
    var top = el("div"); top.id = "creation-top";
    top.appendChild(btn("⌂ בית", goHome));
    els.title = el("div", "", ""); els.title.id = "creation-title"; top.appendChild(els.title);
    els.saveStatus = el("div", "", "טרם נשמר"); els.saveStatus.id = "creation-save-status"; top.appendChild(els.saveStatus);
    top.appendChild(btn("שמור", saveCurrent));
    env.appendChild(top);
    els.hint = el("div", "", "סצנה ריקה — הוסף צורה מהתפריט ובנה בעצמך"); els.hint.id = "creation-hint"; env.appendChild(els.hint);
    els.banner = el("div", "", ""); els.banner.id = "creation-banner"; els.banner.style.display = "none"; env.appendChild(els.banner);
    var joy = el("div"); joy.id = "creation-joystick";
    joy.setAttribute("aria-label", "ג׳ויסטיק מצלמה");
    var joyThumb = el("div"); joyThumb.id = "creation-joystick-thumb"; joy.appendChild(joyThumb);
    joy.appendChild(el("div", "joy-label", "מצלמה"));
    env.appendChild(joy); els.joystick = joy;
    (function bindJoystick() {
      var pid = null, vx = 0, vy = 0, frame = 0, lastT = 0;
      function step(t) { if (pid === null) return;
        var dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t;
        var speed = cam.dist * .8, d = screenDelta(vx, vy, cam.az);
        cam.tx = Math.max(-9.5, Math.min(9.5, cam.tx + d.x * speed * dt));
        cam.tz = Math.max(-9.5, Math.min(9.5, cam.tz + d.z * speed * dt));
        frame = requestAnimationFrame(step); }
      function move(e) { var r = joy.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        var len = Math.hypot(dx, dy), max = 36;
        if (len > max) { dx *= max / len; dy *= max / len; }
        vx = dx / max; vy = dy / max;
        joyThumb.style.transform = "translate(" + dx + "px," + dy + "px)"; }
      joy.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation();
        pid = e.pointerId; joy.setPointerCapture(pid); move(e); lastT = performance.now();
        cancelAnimationFrame(frame); frame = requestAnimationFrame(step); });
      joy.addEventListener("pointermove", function (e) { if (e.pointerId === pid) { e.stopPropagation(); move(e); } });
      function end(e) { if (e.pointerId !== pid) return; pid = null; vx = vy = 0;
        cancelAnimationFrame(frame); joyThumb.style.transform = ""; }
      joy.addEventListener("pointerup", end); joy.addEventListener("pointercancel", end);
    })();
    var menu = el("div"); menu.id = "creation-menu";
    els.action = el("div"); els.action.id = "creation-action"; menu.appendChild(els.action);
    els.bar = el("div"); els.bar.id = "creation-bar";
    els.partName = el("div", "", "אין חלק נבחר"); els.partName.id = "creation-part-name"; els.bar.appendChild(els.partName);
    [["shapes","צורות"],["move","הזזה"],["rotate","סיבוב"],["size","גודל"],["tools","כלים"],["options","אפשרויות"]].forEach(function (t) {
      var b = btn(t[1], function () { showTab(t[0]); }); b.dataset.tab = t[0]; els.bar.appendChild(b); });
    els.bar.appendChild(btn("✕", function () { menu.style.display = "none"; els.reopen.style.display = "block"; }));
    menu.appendChild(els.bar); env.appendChild(menu); els.menu = menu;
    els.reopen = btn("תפריט", function () { menu.style.display = "block"; els.reopen.style.display = "none"; });
    els.reopen.id = "creation-menu-reopen"; env.appendChild(els.reopen);
    [menu, top, joy].forEach(function (n) { ["pointerdown","pointermove","pointerup","touchstart","touchmove"].forEach(function (ev) {
      n.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); }); });
    document.body.appendChild(env); els.env = env;
    renderHome();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  window.SimulationCreation = { buildShape: buildShape, labels: LABELS, groups: GROUPS, screenDelta: screenDelta, dragScale: dragScale,
    normalizeDeg: normalizeDeg, axisAngles: axisAngles, applyAxisRotation: applyAxisRotation, groundPart: groundPart,
    serializePart: serializePart, applyPartData: applyPartData };
})();
