import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const jsxPath = path.join(repoRoot, "TypeDeck.jsx");
const code = fs.readFileSync(jsxPath, "utf8");

// 1. Parse TypeDeck.jsx syntax
new vm.Script(code, { filename: "TypeDeck.jsx" });
console.log("[PASS] TypeDeck.jsx parsed cleanly with vm.Script");

// 2. Strict ES3 scan
const forbidden = [
  { name: "let/const", re: /\b(let|const)\b/g },
  { name: "arrow =>", re: /=>/g },
  { name: "template literal", re: /`/g },
  { name: "#target directive", re: /#target/gi },
  { name: ".forEach/.map", re: /\.(forEach|map)\s*\(/g },
  { name: "trailing comma", re: /,\s*[}\]]/g },
  { name: "JSON.parse (unsupported in ES3)", re: /\bJSON\.parse\b/g },
];

for (const chk of forbidden) {
  const m = code.match(chk.re);
  if (m && m.length > 0) {
    throw new Error(`Forbidden ES6+ pattern (${chk.name}): ${m.join(", ")}`);
  }
}
console.log("[PASS] Zero forbidden ES6+ / #target / trailing-comma constructs");

// 3. Scan entire repo for any accidental "monde" reference
function walkFiles(dir) {
  let out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "node_modules") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out = out.concat(walkFiles(full));
    else out.push(full);
  }
  return out;
}

for (const f of walkFiles(repoRoot)) {
  if (path.resolve(f) === path.resolve(fileURLToPath(import.meta.url))) continue;
  const content = fs.readFileSync(f, "utf8");
  if (/monde/i.test(content) || /monde/i.test(path.basename(f))) {
    throw new Error(`Found forbidden brand reference in ${f}`);
  }
}
console.log("[PASS] Zero 'monde' references across repository files");

// 3b. Validate version.json manifest matches TypeDeck.jsx SCRIPT_VERSION
const manifestPath = path.join(repoRoot, "version.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const verMatch = code.match(/var\s+SCRIPT_VERSION\s*=\s*"([^"]+)"/);
if (!verMatch || verMatch[1] !== manifest.version) {
  throw new Error(`version.json (${manifest.version}) does not match SCRIPT_VERSION (${verMatch ? verMatch[1] : "missing"})`);
}
console.log(`[PASS] version.json matches SCRIPT_VERSION (${manifest.version})`);

// 4. Mock AE ExtendScript environment
class MockProp {
  constructor(name, matchName, defaultVal = 0) {
    this.name = name;
    this.matchName = matchName;
    this._val = defaultVal;
    this.expression = "";
    this.canSetExpression = true;
    this.dimensionsSeparated = false;
    this.props = [];
    this.keys = [];
    this._parent = null;
  }
  get numProperties() {
    return this.props.length;
  }
  get numKeys() {
    return this.keys.length;
  }
  property(key) {
    if (typeof key === "number") return this.props[key - 1] || null;
    for (const p of this.props) {
      if (p.matchName === key || p.name === key) return p;
    }
    return null;
  }
  addProperty(matchName) {
    let prop;
    if (matchName === "ADBE Text Animator") {
      prop = new MockProp("Animator", matchName);
      const selGroup = new MockProp("Selectors", "ADBE Text Selectors");
      const defRange = new MockProp("Range Selector 1", "ADBE Text Selector");
      defRange._parent = selGroup;
      selGroup.props.push(defRange);
      selGroup._parent = prop;
      prop.props.push(selGroup);
      const propsGroup = new MockProp("Properties", "ADBE Text Animator Properties");
      propsGroup._parent = prop;
      prop.props.push(propsGroup);
    } else if (matchName === "ADBE Text Expressible Selector") {
      prop = new MockProp("Expression Selector 1", matchName);
      for (const sub of [
        new MockProp("Based On", "ADBE Text Range Type2", 1),
        new MockProp("Amount", "ADBE Text Expressible Amount", 100),
      ]) {
        sub._parent = prop;
        prop.props.push(sub);
      }
    } else if (matchName === "ADBE Slider Control" || matchName === "ADBE Checkbox Control") {
      prop = new MockProp(matchName, matchName);
      const sub = new MockProp("Value", matchName + "-0001", 0);
      sub._parent = prop;
      prop.props.push(sub);
    } else if (matchName === "ADBE Vector Group") {
      prop = new MockProp("Group", matchName);
      const vg = new MockProp("Contents", "ADBE Vectors Group");
      vg._parent = prop;
      prop.props.push(vg);
    } else if (matchName === "ADBE Vector Shape - Rect") {
      prop = new MockProp("Rectangle Path 1", matchName);
      for (const sub of [
        new MockProp("Size", "ADBE Vector Rect Size", [100, 100]),
        new MockProp("Position", "ADBE Vector Rect Position", [0, 0]),
      ]) {
        sub._parent = prop;
        prop.props.push(sub);
      }
    } else if (matchName === "ADBE Vector Graphic - Fill") {
      prop = new MockProp("Fill 1", matchName);
      const c = new MockProp("Color", "ADBE Vector Fill Color", [1, 1, 1, 1]);
      c._parent = prop;
      prop.props.push(c);
    } else {
      prop = new MockProp(matchName, matchName, 0);
    }
    prop._parent = this;
    this.props.push(prop);
    return prop;
  }
  remove() {
    if (!this._parent) return;
    const i = this._parent.props.indexOf(this);
    if (i >= 0) this._parent.props.splice(i, 1);
  }
  setValue(v) {
    this._val = v;
  }
  get value() {
    return this._val;
  }
  setValueAtTime(t, val) {
    this.keys.push({ time: t, val });
    this.keys.sort((a, b) => a.time - b.time);
  }
  keyValue(idx) {
    return this.keys[idx - 1].val;
  }
  keyTime(idx) {
    return this.keys[idx - 1].time;
  }
  removeKey(idx) {
    this.keys.splice(idx - 1, 1);
  }
}

class MockMarkerValue {
  constructor(comment) {
    this.comment = comment;
  }
}

const MockTrackMatteType = {
  NO_TRACK_MATTE: 0,
  ALPHA: 1,
};

class MockLayer {
  constructor(comp, name) {
    this._comp = comp;
    this.name = name;
    this.inPoint = 0;
    this.outPoint = 21;
    this.enabled = true;
    this.motionBlur = false;
    this.threeDLayer = false;
    this.parent = null;
    this.trackMatteLayer = null;
    this.trackMatteType = MockTrackMatteType.NO_TRACK_MATTE;

    this.props = [];
    this.effects = new MockProp("Effects", "ADBE Effect Parade");
    this.transform = new MockProp("Transform", "ADBE Transform Group");
    this.transform.props.push(new MockProp("Anchor Point", "ADBE Anchor Point", [0, 0]));
    this.transform.props.push(new MockProp("Position", "ADBE Position", [540, 960]));
    this.transform.props.push(new MockProp("X Position", "ADBE Position_0", 540));
    this.transform.props.push(new MockProp("Y Position", "ADBE Position_1", 960));
    this.transform.props.push(new MockProp("Scale", "ADBE Scale", [100, 100]));
    this.transform.props.push(new MockProp("Rotation", "ADBE Rotate Z", 0));
    this.transform.props.push(new MockProp("Opacity", "ADBE Opacity", 100));
    this.marker = new MockProp("Marker", "ADBE Marker");
    this.props.push(this.effects, this.transform, this.marker);
  }
  get index() {
    return this._comp._layers.indexOf(this) + 1;
  }
  property(key) {
    for (const p of this.props) {
      if (p.matchName === key || p.name === key) return p;
    }
    return null;
  }
  moveBefore(other) {
    const arr = this._comp._layers;
    const from = arr.indexOf(this);
    if (from >= 0) arr.splice(from, 1);
    const to = arr.indexOf(other);
    arr.splice(to >= 0 ? to : 0, 0, this);
  }
  remove() {
    const arr = this._comp._layers;
    const idx = arr.indexOf(this);
    if (idx >= 0) arr.splice(idx, 1);
  }
  setTrackMatte(matte, type) {
    this.trackMatteLayer = matte;
    this.trackMatteType = type;
  }
  removeTrackMatte() {
    this.trackMatteLayer = null;
    this.trackMatteType = MockTrackMatteType.NO_TRACK_MATTE;
  }
  sourceRectAtTime() {
    return { left: -120, top: -60, width: 240, height: 120 };
  }
}

class MockShapeLayer extends MockLayer {
  constructor(comp, name) {
    super(comp, name);
    this.rootVec = new MockProp("Contents", "ADBE Root Vectors Group");
    this.props.push(this.rootVec);
  }
}

class MockTextLayer extends MockLayer {
  constructor(comp, name, textStr = "Hello World\nSecond Line") {
    super(comp, name);
    this.perCharacter3D = false;
    this.textProps = new MockProp("Text", "ADBE Text Properties");
    this.docProp = new MockProp("Source Text", "ADBE Text Document", {
      text: textStr,
      fontSize: 60,
      autoLeading: true,
      leading: 72,
    });
    this.animators = new MockProp("Animators", "ADBE Text Animators");
    this.moreOpts = new MockProp("More Options", "ADBE Text More Options");
    this.moreOpts.props.push(new MockProp("Anchor Point Grouping", "ADBE Text Anchor Point Option", 1));
    this.moreOpts.props.push(new MockProp("Grouping Alignment", "ADBE Text Anchor Point Align", [0, 0]));
    this.textProps.props.push(this.docProp, this.animators, this.moreOpts);
    this.props.push(this.textProps);
  }
  sourceRectAtTime() {
    const txt = String(this.docProp.value.text || "");
    const lines = txt.split(/\r\n|\r|\n/);
    const maxLen = Math.max(1, ...lines.map((l) => l.length));
    const width = maxLen * 24;
    const height = lines.length * 70;
    return { left: -width * 0.5, top: -60, width, height };
  }
  duplicate() {
    const doc = this.docProp.value;
    const copy = new MockTextLayer(this._comp, this.name + " copy", doc.text);
    copy.docProp.setValue({ ...doc });
    copy.inPoint = this.inPoint;
    copy.outPoint = this.outPoint;
    const idx = this._comp._layers.indexOf(this);
    this._comp._layers.splice(idx, 0, copy);
    return copy;
  }
}

class MockCompItem {
  constructor(duration = 21) {
    this.duration = duration;
    this.time = 1;
    this.motionBlur = false;
    this._layers = [];
    this.selectedLayers = [];
    this.layers = {
      addShape: () => {
        const s = new MockShapeLayer(this, "Shape Layer");
        this._layers.unshift(s);
        return s;
      },
    };
  }
  layer(idx) {
    return this._layers[idx - 1] || null;
  }
}

function makeControl() {
  const ctrl = {
    children: [],
    text: "",
    value: false,
    enabled: true,
    selection: null,
    items: [],
    preferredSize: [0, 0],
    graphics: { font: { name: "Arial" } },
    add(type, bounds, textOrItems) {
      const c = makeControl();
      c.type = type;
      if (Array.isArray(textOrItems)) {
        c.items = textOrItems.map((t, idx) => ({ text: t, index: idx }));
        c.selection = c.items[0] || null;
      } else {
        c.text = textOrItems || "";
      }
      // Make setting selection by integer work like ScriptUI
      let _sel = c.selection;
      Object.defineProperty(c, "selection", {
        get() {
          return _sel;
        },
        set(v) {
          if (typeof v === "number") _sel = c.items[v] || null;
          else _sel = v;
        },
      });
      this.children.push(c);
      return c;
    },
    layout: { layout() {}, resize() {} },
    center() {},
    show() {},
  };
  return ctrl;
}

const uiRoot = makeControl();
const comp = new MockCompItem(21);
const textLayer = new MockTextLayer(comp, "Sample Text", "Nikmatnya terus\nberulang selalu");
const nonTextLayer = new MockLayer(comp, "Graphic Precomp");
comp._layers.push(textLayer, nonTextLayer);
comp.selectedLayers = [textLayer, nonTextLayer];

const alerts = [];
const virtualFs = new Map();
const activeScriptPath = "C:/Users/video/AppData/Roaming/Adobe/After Effects/2025/Scripts/ScriptUI Panels/TypeDeck.jsx";
virtualFs.set(activeScriptPath, code);
virtualFs.set("C:/Windows/System32/curl.exe", "binary");

let mockNetworkPerm = 0; // Start disabled so init doesn't auto-hit network
let mockRemoteJson = JSON.stringify({
  version: "1.1.0",
  downloadUrl: "https://raw.githubusercontent.com/khallure/TypeDeck-AE/main/TypeDeck.jsx",
  changelog: "Initial release",
});
let mockRemoteJsx = code.replace('var SCRIPT_VERSION = "1.1.0";', 'var SCRIPT_VERSION = "1.2.0";');

class MockFile {
  constructor(p) {
    this.fsName = String(p).replace(/\\/g, "/");
    this.encoding = "UTF-8";
    this._mode = null;
    this._buf = "";
  }
  get exists() {
    return virtualFs.has(this.fsName);
  }
  get length() {
    const val = virtualFs.get(this.fsName);
    return val ? val.length : 0;
  }
  open(mode) {
    this._mode = mode;
    if (mode === "r") {
      this._buf = virtualFs.get(this.fsName) || "";
      return true;
    }
    if (mode === "w") {
      this._buf = "";
      return true;
    }
    return false;
  }
  read() {
    return this._buf;
  }
  write(str) {
    this._buf += String(str);
  }
  close() {
    if (this._mode === "w") {
      virtualFs.set(this.fsName, this._buf);
    }
    this._mode = null;
  }
  remove() {
    virtualFs.delete(this.fsName);
    return true;
  }
  copy(destFile) {
    if (!this.exists) return false;
    virtualFs.set(destFile.fsName, virtualFs.get(this.fsName));
    return true;
  }
}

const mockSettingsStore = new Map();
const sandbox = {
  app: {
    project: { activeItem: comp },
    beginUndoGroup() {},
    endUndoGroup() {},
    preferences: {
      getPrefAsLong(sec, key) {
        if (sec === "Main Pref Section" && key === "Pref_SCRIPTING_FILE_NETWORK_SECURITY") {
          return mockNetworkPerm;
        }
        return 0;
      },
    },
    settings: {
      haveSetting(sec, key) {
        return mockSettingsStore.has(`${sec}:${key}`);
      },
      getSetting(sec, key) {
        return mockSettingsStore.get(`${sec}:${key}`);
      },
      saveSetting(sec, key, val) {
        mockSettingsStore.set(`${sec}:${key}`, String(val));
      },
    },
  },
  $: {
    os: "Windows 11",
    fileName: activeScriptPath,
  },
  File: MockFile,
  Folder: { temp: { fsName: "C:/Temp" } },
  system: {
    callSystem(cmd) {
      const mOut = cmd.match(/-o\s+"([^"]+)"/);
      const mUrl = cmd.match(/"(https:\/\/[^"]+)"/);
      if (mOut && mUrl) {
        const dest = mOut[1].replace(/\\/g, "/");
        if (mUrl[1].indexOf("version.json") >= 0) {
          virtualFs.set(dest, mockRemoteJson);
        } else if (mUrl[1].indexOf("TypeDeck.jsx") >= 0) {
          virtualFs.set(dest, mockRemoteJsx);
        }
      }
      return "";
    },
  },
  CompItem: MockCompItem,
  TextLayer: MockTextLayer,
  MarkerValue: MockMarkerValue,
  TrackMatteType: MockTrackMatteType,
  Panel: function Panel() {},
  Window: function Window() {
    return uiRoot;
  },
  ScriptUI: { newFont: () => ({}) },
  alert: (msg) => alerts.push(msg),
  Math,
  String,
  Date,
  RegExp,
  parseFloat,
  parseInt,
  isNaN,
};

vm.runInNewContext(code, sandbox);
if (alerts.length > 0) throw new Error(`Init alerts: ${alerts.join("; ")}`);

// Locate tabs & controls
const tabs = [];
function collectByType(node, type, arr = []) {
  if (node.type === type) arr.push(node);
  for (const ch of node.children) collectByType(ch, type, arr);
  return arr;
}
const tabNodes = collectByType(uiRoot, "tab");
if (tabNodes.length !== 4) throw new Error(`Expected 4 tabs, got ${tabNodes.length}`);
console.log("[PASS] UI built with 4 tabs (Apple, IN / OUT, LOOP, Tools)");

function evalExpr(exprStr, effectsMap, ctx) {
  const effectFn = (name) => () => ({
    value: effectsMap.get(name),
  });
  const markerObj = {
    numKeys: ctx.markers ? ctx.markers.length : 0,
    key: (k) => ctx.markers[k - 1],
  };
  const fnBody = `
    var effect = __effect;
    var thisComp = __thisComp;
    var time = __time;
    var value = __value;
    var textIndex = __textIndex;
    var textTotal = __textTotal;
    var inPoint = __inPoint;
    var outPoint = __outPoint;
    var marker = __marker;
    ${exprStr}
  `;
  const res = vm.runInNewContext(fnBody, {
    __effect: effectFn,
    __thisComp: { duration: ctx.duration },
    __time: ctx.time,
    __value: ctx.value,
    __textIndex: ctx.textIndex,
    __textTotal: ctx.textTotal,
    __inPoint: ctx.inPoint,
    __outPoint: ctx.outPoint,
    __marker: markerObj,
    Math,
    String,
  });
  return res;
}

function assertValidNumberOrArray(v, label) {
  const arr = Array.isArray(v) ? v : [v];
  for (const x of arr) {
    if (typeof x !== "number" || Number.isNaN(x) || !Number.isFinite(x)) {
      throw new Error(`Invalid numeric value in ${label}: ${JSON.stringify(v)}`);
    }
  }
}

function maxDiff(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) {
    let m = 0;
    for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i]));
    return m;
  }
  return Math.abs(a - b);
}

function getEffectsMap(layer) {
  const m = new Map();
  for (const eff of layer.effects.props) {
    m.set(eff.name, eff.props[0].value);
  }
  return m;
}

function findBtn(node, text) {
  return collectByType(node, "button").find((b) => b.text === text);
}

const appleTab = tabNodes[0];
const inoutTab = tabNodes[1];
const loopTab = tabNodes[2];
const toolsTab = tabNodes[3];

let totalEvaluations = 0;

// 5. Test all Apple (7) & IN/OUT (8) presets
for (const [tabName, tab] of [
  ["Apple", appleTab],
  ["IN / OUT", inoutTab],
]) {
  const lb = collectByType(tab, "listbox")[0];
  const btnIn = findBtn(tab, "Apply IN");
  const btnOut = findBtn(tab, "Apply OUT");
  const btnBoth = findBtn(tab, "IN + OUT");

  for (let i = 0; i < lb.items.length; i++) {
    lb.selection = i;
    lb.onChange();

    // Remove any existing auto matte before each preset test
    const oldMatte = comp._layers.find((l) => l.name.indexOf("[TD-MATTE]") === 0);
    if (oldMatte) oldMatte.remove();
    textLayer.removeTrackMatte();

    // Test IN+OUT apply
    comp.selectedLayers = [textLayer, nonTextLayer];
    btnBoth.onClick();
    if (alerts.length > 0) throw new Error(`Alert in ${tabName} #${i + 1}: ${alerts.join("; ")}`);

    // Preset-specific assertions
    if (tabName === "Apple" && i === 2) {
      const matte = comp._layers.find((l) => l.name.indexOf("[TD-MATTE]") === 0);
      if (!matte) throw new Error("Masked Line Slide did not create Auto Matte shape layer");
    }
    if (tabName === "IN / OUT" && i === 4) {
      if (!textLayer.perCharacter3D) throw new Error("3D Flip Cascade did not enable perCharacter3D");
    }
    if (tabName === "IN / OUT" && i === 5) {
      const revealAnim = textLayer.animators.props.find((a) => a.name === "[TD-IN] Reveal");
      const hasCharOff = revealAnim.property("ADBE Text Animator Properties").property("ADBE Text Character Offset");
      if (!hasCharOff) throw new Error("Decode preset missing ADBE Text Character Offset");
    }

    const effMap = getEffectsMap(textLayer);
    const nonTextMap = getEffectsMap(nonTextLayer);

    // Check IN / OUT / LOOP expressions across text lengths, easings, directions, markers, 2D/3D
    const isLoopItem = tabName === "Apple" && i === 6;
    if (isLoopItem) {
      for (const anim of textLayer.animators.props.filter((a) => a.name.indexOf("[TD-LOOP]") === 0)) {
        const amt = anim.property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount");
        for (const nTot of [1, 3, 22, 120]) {
          for (const tIdx of [1, Math.max(1, Math.ceil(nTot / 2)), nTot]) {
            const v0 = evalExpr(amt.expression, effMap, { duration: 21, time: 0, value: 100, textIndex: tIdx, textTotal: nTot, inPoint: 0, outPoint: 21 });
            const vEnd = evalExpr(amt.expression, effMap, { duration: 21, time: 21, value: 100, textIndex: tIdx, textTotal: nTot, inPoint: 0, outPoint: 21 });
            assertValidNumberOrArray(v0, anim.name);
            if (maxDiff(v0, vEnd) >= 1e-9) {
              throw new Error(`Apple Drift seam mismatch: v0=${v0}, vEnd=${vEnd}`);
            }
            totalEvaluations++;
          }
        }
      }
      continue;
    }

    // Verify all 7 easings, all 6 directions, all 4 textTotal sizes for Reveal (clamped) & Motion
    const inDur = effMap.get("TD IN - Duration (s)");
    const outDur = effMap.get("TD OUT - Duration (s)");
    for (const anim of textLayer.animators.props) {
      const isIn = anim.name.indexOf("[TD-IN]") === 0;
      const isOut = anim.name.indexOf("[TD-OUT]") === 0;
      if (!isIn && !isOut) continue;

      const amtExpr = anim.property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount").expression;
      const isReveal = anim.name.indexOf("Reveal") >= 0;
      const isTypewriter = tabName === "IN / OUT" && i === 6;

      // Test prop expressions in 2D and 3D
      for (const pr of anim.property("ADBE Text Animator Properties").props) {
        if (!pr.expression) continue;
        const vecSamples =
          pr.matchName === "ADBE Text Position 3D" || pr.matchName === "ADBE Text Scale 3D"
            ? [
                [100, 100],
                [100, 100, 100],
              ]
            : [0];
        for (const vs of vecSamples) {
          const pv = evalExpr(pr.expression, effMap, { duration: 21, time: 0.5, value: vs, textIndex: 1, textTotal: 10, inPoint: 0, outPoint: 21 });
          assertValidNumberOrArray(pv, `${anim.name}.${pr.matchName}`);
          if (Array.isArray(vs) && pv.length !== vs.length) {
            throw new Error(`Dimension mismatch on ${anim.name}.${pr.matchName}`);
          }
          totalEvaluations++;
        }
      }

      if (isReveal) {
        for (const easeMode of [1, 2, 3, 4, 5, 6, 7]) {
          effMap.set(isIn ? "TD IN - Ease Mode" : "TD OUT - Ease Mode", easeMode);
          for (const dirMode of [1, 2, 3, 4, 5, 6]) {
            effMap.set(isIn ? "TD IN - Direction" : "TD OUT - Direction", dirMode);
            for (const nTot of [1, 3, 22, 120]) {
              const tIdxSamples = nTot === 1 ? [1] : [1, Math.ceil(nTot / 2), nTot];
              for (const tIdx of tIdxSamples) {
                const startT = isIn ? 0 : 21 - outDur;
                const d = isIn ? inDur : outDur;
                const vStart = evalExpr(amtExpr, effMap, { duration: 21, time: startT, value: 100, textIndex: tIdx, textTotal: nTot, inPoint: 0, outPoint: 21 });
                const vEnd = evalExpr(amtExpr, effMap, { duration: 21, time: startT + d, value: 100, textIndex: tIdx, textTotal: nTot, inPoint: 0, outPoint: 21 });
                assertValidNumberOrArray(vStart, anim.name);
                assertValidNumberOrArray(vEnd, anim.name);

                const expStart = isIn ? 100 : 0;
                const expEnd = isIn ? 0 : 100;
                if (Math.abs(vStart - expStart) >= 1e-9 || Math.abs(vEnd - expEnd) >= 1e-9) {
                  throw new Error(
                    `Boundary mismatch ${tabName} #${i + 1} (${anim.name}, ease=${easeMode}, dir=${dirMode}, n=${nTot}, idx=${tIdx}): start=${vStart} (exp ${expStart}), end=${vEnd} (exp ${expEnd})`
                  );
                }
                totalEvaluations += 2;
              }
            }
          }
        }
      }

      // Verify marker override shifts start time
      const markers = [
        { time: 2.0, comment: "IN" },
        { time: 17.5, comment: "OUT" },
      ];
      const mkStart = isIn ? 2.0 : 17.5;
      const d = isIn ? inDur : outDur;
      const vm0 = evalExpr(amtExpr, effMap, { duration: 21, time: mkStart, value: 100, textIndex: 1, textTotal: 10, inPoint: 0, outPoint: 21, markers });
      const vm1 = evalExpr(amtExpr, effMap, { duration: 21, time: mkStart + d, value: 100, textIndex: 1, textTotal: 10, inPoint: 0, outPoint: 21, markers });
      assertValidNumberOrArray(vm0, "marker start");
      assertValidNumberOrArray(vm1, "marker end");
      if (isReveal) {
        const expStart = isIn ? 100 : 0;
        const expEnd = isIn ? 0 : 100;
        if (Math.abs(vm0 - expStart) >= 1e-9 || Math.abs(vm1 - expEnd) >= 1e-9) {
          throw new Error(`Marker override mismatch on ${anim.name}: vm0=${vm0}, vm1=${vm1}`);
        }
      }
      if (isTypewriter) {
        const vMid = evalExpr(amtExpr, effMap, { duration: 21, time: 0.5, value: 100, textIndex: 1, textTotal: 10, inPoint: 0, outPoint: 21 });
        if (vMid !== 0 && vMid !== 100) throw new Error(`Typewriter not crisp step: ${vMid}`);
      }
    }

    // Verify Non-Text fallback expressions (2D, 3D, separated)
    for (const pr of nonTextLayer.transform.props) {
      if (!pr.expression) continue;
      const vs = pr.matchName === "ADBE Position" || pr.matchName === "ADBE Scale" ? [100, 100] : 100;
      const nv = evalExpr(pr.expression, nonTextMap, { duration: 21, time: 0.4, value: vs, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
      assertValidNumberOrArray(nv, `NonText.${pr.matchName}`);
      totalEvaluations++;
    }
  }
}
console.log("[PASS] All 7 Apple + 8 IN/OUT presets verified (easings, directions, lengths 1..120, markers, 2D/3D, Auto Matte, 3D Flip, Decode, Typewriter)");

// 6. Test all 6 LOOP presets + stacking IN + LOOP + OUT simultaneously!
const loopLb = collectByType(loopTab, "listbox")[0];
const applyLoopBtn = findBtn(loopTab, "Apply LOOP");

// Apply Keynote Blur & Focus (IN + OUT) first so we verify stacking IN + LOOP + OUT together
collectByType(appleTab, "listbox")[0].selection = 0;
collectByType(appleTab, "listbox")[0].onChange();
findBtn(appleTab, "IN + OUT").onClick();

for (let li = 0; li < loopLb.items.length; li++) {
  loopLb.selection = li;
  loopLb.onChange();
  comp.selectedLayers = [textLayer, nonTextLayer];
  applyLoopBtn.onClick();
  if (alerts.length > 0) throw new Error(`Alert in LOOP #${li + 1}: ${alerts.join("; ")}`);

  // Ensure IN and OUT animators were NOT clobbered!
  const hasIn = textLayer.animators.props.some((a) => a.name.indexOf("[TD-IN]") === 0);
  const hasLoop = textLayer.animators.props.some((a) => a.name.indexOf("[TD-LOOP]") === 0);
  const hasOut = textLayer.animators.props.some((a) => a.name.indexOf("[TD-OUT]") === 0);
  if (!hasIn || !hasLoop || !hasOut) {
    throw new Error(`Stacking failed on LOOP #${li + 1}: IN=${hasIn}, LOOP=${hasLoop}, OUT=${hasOut}`);
  }

  const effMap = getEffectsMap(textLayer);
  const nonTextMap = getEffectsMap(nonTextLayer);

  for (const phTest of [0, 45]) {
    effMap.set("TD LOOP - Phase Offset", phTest);
    nonTextMap.set("TD LOOP - Phase Offset", phTest);

    for (const anim of textLayer.animators.props.filter((a) => a.name.indexOf("[TD-LOOP]") === 0)) {
      const amtExpr = anim.property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount").expression;
      for (const dirMode of [1, 2, 3, 4, 5, 6]) {
        effMap.set("TD LOOP - Direction", dirMode);
        for (const nTot of [1, 3, 22, 120]) {
          const idxs = nTot === 1 ? [1] : [1, Math.ceil(nTot / 2), nTot];
          for (const tIdx of idxs) {
            const v0 = evalExpr(amtExpr, effMap, { duration: 21, time: 0, value: 100, textIndex: tIdx, textTotal: nTot, inPoint: 0, outPoint: 21 });
            const vEnd = evalExpr(amtExpr, effMap, { duration: 21, time: 21, value: 100, textIndex: tIdx, textTotal: nTot, inPoint: 0, outPoint: 21 });
            assertValidNumberOrArray(v0, `${anim.name}`);
            if (maxDiff(v0, vEnd) >= 1e-9) {
              throw new Error(`LOOP seam mismatch #${li + 1} (${anim.name}, dir=${dirMode}, ph=${phTest}, n=${nTot}, idx=${tIdx}): v0=${v0}, vEnd=${vEnd}`);
            }
            totalEvaluations += 2;
          }
        }
      }
      for (const pr of anim.property("ADBE Text Animator Properties").props) {
        if (!pr.expression) continue;
        const vecSamples = pr.matchName === "ADBE Text Position 3D" || pr.matchName === "ADBE Text Scale 3D" ? [[100, 100], [100, 100, 100]] : [0];
        for (const vs of vecSamples) {
          const pv = evalExpr(pr.expression, effMap, { duration: 21, time: 0.5, value: vs, textIndex: 1, textTotal: 10, inPoint: 0, outPoint: 21 });
          assertValidNumberOrArray(pv, `${anim.name}.${pr.matchName}`);
          totalEvaluations++;
        }
      }
    }

    // Verify stacked Non-Text LOOP + IN + OUT seam during middle-hold vs boundaries
    for (const pr of nonTextLayer.transform.props) {
      if (!pr.expression) continue;
      const vs = pr.matchName === "ADBE Position" || pr.matchName === "ADBE Scale" ? [100, 100] : 100;
      const nt0 = evalExpr(pr.expression, nonTextMap, { duration: 21, time: 0, value: vs, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
      const ntEnd = evalExpr(pr.expression, nonTextMap, { duration: 21, time: 21, value: vs, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
      assertValidNumberOrArray(nt0, `NonTextStacked.${pr.matchName}`);
      assertValidNumberOrArray(ntEnd, `NonTextStacked.${pr.matchName}`);
      totalEvaluations += 2;
    }
  }
}
console.log("[PASS] All 6 LOOP presets + stacked IN+LOOP+OUT verified (max seam diff < 1e-9)");

// Test Non-Text separated dimensions + pure LOOP seam (t=0 vs t=21)
const sepLayer = new MockLayer(comp, "Separated Layer");
sepLayer.transform.property("ADBE Position").dimensionsSeparated = true;
comp._layers.push(sepLayer);
comp.selectedLayers = [sepLayer];
applyLoopBtn.onClick();
const sepMap = getEffectsMap(sepLayer);
for (const pName of ["ADBE Position_0", "ADBE Position_1", "ADBE Scale", "ADBE Rotate Z", "ADBE Opacity"]) {
  const pr = sepLayer.transform.property(pName);
  if (!pr.expression) continue;
  const vs = pName === "ADBE Scale" ? [100, 100] : 100;
  const s0 = evalExpr(pr.expression, sepMap, { duration: 21, time: 0, value: vs, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
  const sEnd = evalExpr(pr.expression, sepMap, { duration: 21, time: 21, value: vs, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
  assertValidNumberOrArray(s0, `Separated.${pName}`);
  if (maxDiff(s0, sEnd) >= 1e-9) {
    throw new Error(`Separated non-text LOOP seam mismatch (${pName}): s0=${s0}, sEnd=${sEnd}`);
  }
  totalEvaluations += 2;
}
console.log("[PASS] Separated-dimensions non-text LOOP seam verified");

// 7. Test Tools Tab & Granular Resets
const btnCenter = findBtn(toolsTab, "Center Anchor Point");
const btnMBlur = findBtn(toolsTab, "Toggle Motion Blur");
const btnSplitLines = findBtn(toolsTab, "Split Text -> Lines");
const btnSplitWords = findBtn(toolsTab, "Split Text -> Words");
const btnMatte = findBtn(toolsTab, "Add / Remove Auto Matte");
const btnMarkers = findBtn(toolsTab, "Add IN / OUT Markers");
const btnRstIn = findBtn(toolsTab, "Reset IN");
const btnRstLoop = findBtn(toolsTab, "Reset LOOP");
const btnRstOut = findBtn(toolsTab, "Reset OUT");
const btnRstAll = findBtn(toolsTab, "Reset ALL");

comp.selectedLayers = [textLayer];
btnCenter.onClick();
btnMBlur.onClick();
if (!comp.motionBlur || !textLayer.motionBlur) throw new Error("Toggle Motion Blur failed");
btnMarkers.onClick();
if (textLayer.marker.numKeys !== 2) throw new Error("Add IN/OUT Markers failed");

// Auto Matte toggle on/off
btnMatte.onClick();
if (!comp._layers.some((l) => l.name.indexOf("[TD-MATTE]") === 0)) throw new Error("Auto Matte add failed");
btnMatte.onClick();
if (comp._layers.some((l) => l.name.indexOf("[TD-MATTE]") === 0)) throw new Error("Auto Matte remove failed");

// Split Lines & Split Words
const splitSrc = new MockTextLayer(comp, "Multi", "Line One Here\nLine Two");
comp._layers.push(splitSrc);
comp.selectedLayers = [splitSrc];
const countBeforeLines = comp._layers.length;
btnSplitLines.onClick();
if (comp._layers.length !== countBeforeLines + 2 || splitSrc.enabled !== false) {
  throw new Error("Split Text -> Lines failed");
}

const wordSrc = new MockTextLayer(comp, "WordTest", "One Two Three");
comp._layers.push(wordSrc);
comp.selectedLayers = [wordSrc];
const countBeforeWords = comp._layers.length;
btnSplitWords.onClick();
if (comp._layers.length !== countBeforeWords + 3 || wordSrc.enabled !== false) {
  throw new Error("Split Text -> Words failed");
}

// Granular resets on stacked textLayer + nonTextLayer
comp.selectedLayers = [textLayer, nonTextLayer];
btnRstIn.onClick();
if (textLayer.animators.props.some((a) => a.name.indexOf("[TD-IN]") === 0)) throw new Error("Reset IN failed");
if (!textLayer.animators.props.some((a) => a.name.indexOf("[TD-LOOP]") === 0)) throw new Error("Reset IN removed LOOP!");
btnRstLoop.onClick();
if (textLayer.animators.props.some((a) => a.name.indexOf("[TD-LOOP]") === 0)) throw new Error("Reset LOOP failed");
if (!textLayer.animators.props.some((a) => a.name.indexOf("[TD-OUT]") === 0)) throw new Error("Reset LOOP removed OUT!");
btnRstOut.onClick();
if (textLayer.animators.numProperties !== 0) throw new Error("Reset OUT did not leave 0 animators");

// Re-apply all 3 slots and test Reset ALL
findBtn(appleTab, "IN + OUT").onClick();
applyLoopBtn.onClick();
btnRstAll.onClick();
if (textLayer.animators.numProperties !== 0 || textLayer.effects.numProperties !== 0) {
  throw new Error("Reset ALL failed on TextLayer");
}
if (nonTextLayer.effects.numProperties !== 0) {
  throw new Error("Reset ALL failed on NonTextLayer");
}
for (const pr of nonTextLayer.transform.props) {
  if (pr.expression !== "") throw new Error(`Reset ALL left expression on ${pr.matchName}`);
}

console.log(`[PASS] Tools + Granular Resets verified. Total expression evaluations: ${totalEvaluations}`);

// 8. Test Auto-Updater UI & edge cases
const btnCheckUpd = findBtn(toolsTab, "Check Update");
const btnInstallUpd = findBtn(toolsTab, "Update Now");
if (!btnCheckUpd || !btnInstallUpd) throw new Error("Missing Auto-Updater buttons in Tools tab");

// Case A: Permission disabled
mockNetworkPerm = 0;
btnCheckUpd.onClick();
if (btnInstallUpd.enabled) throw new Error("Update Now must stay disabled when permission is off");

// Case B: Up to date (1.1.0 == 1.1.0)
mockNetworkPerm = 1;
btnCheckUpd.onClick();
if (btnInstallUpd.enabled) throw new Error("Update Now must stay disabled when already on latest version");

// Case C: Untrusted URL rejected
mockRemoteJson = JSON.stringify({
  version: "1.2.0",
  downloadUrl: "https://evil.example.com/TypeDeck.jsx",
  changelog: "Bad URL test",
});
btnCheckUpd.onClick();
if (!btnInstallUpd.enabled) throw new Error("Check Update should detect 1.2.0");
alerts.length = 0;
btnInstallUpd.onClick();
if (virtualFs.get(activeScriptPath) !== code) throw new Error("Untrusted URL should NOT overwrite active script!");

// Case D: Corrupt download rejected
mockRemoteJson = JSON.stringify({
  version: "1.2.0",
  downloadUrl: "https://raw.githubusercontent.com/khallure/TypeDeck-AE/main/TypeDeck.jsx",
  changelog: "Corrupt test",
});
mockRemoteJsx = "corrupt short html error";
btnCheckUpd.onClick();
btnInstallUpd.onClick();
if (virtualFs.get(activeScriptPath) !== code) throw new Error("Corrupt payload should NOT overwrite active script!");

// Case E: Valid update 1.2.0 installs cleanly + creates .bak backup
mockRemoteJsx = code.replace('var SCRIPT_VERSION = "1.1.0";', 'var SCRIPT_VERSION = "1.2.0";');
alerts.length = 0;
btnCheckUpd.onClick();
if (!btnInstallUpd.enabled) throw new Error("Update Now should be enabled for v1.2.0");
btnInstallUpd.onClick();
if (virtualFs.get(activeScriptPath + ".bak") !== code) {
  throw new Error("Backup .bak file does not match original script!");
}
if (!virtualFs.get(activeScriptPath).includes('var SCRIPT_VERSION = "1.2.0";')) {
  throw new Error("Active script was not updated to v1.2.0!");
}
console.log("[PASS] Auto-Updater verified (permission check, up-to-date, untrusted URL rejection, corrupt rejection, .bak backup + v1.2.0 install)");
