import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const extRoot = path.join(repoRoot, "extension");

const hostPath = path.join(extRoot, "host", "typedeck_host.jsx");
const manifestXmlPath = path.join(extRoot, "CSXS", "manifest.xml");
const debugXmlPath = path.join(extRoot, ".debug");
const indexHtmlPath = path.join(extRoot, "client", "index.html");
const styleCssPath = path.join(extRoot, "client", "style.css");
const presetsJsPath = path.join(extRoot, "client", "presets.js");
const appJsPath = path.join(extRoot, "client", "app.js");
const versionJsonPath = path.join(repoRoot, "version.json");

const hostCode = fs.readFileSync(hostPath, "utf8");
const manifestXml = fs.readFileSync(manifestXmlPath, "utf8");
const debugXml = fs.readFileSync(debugXmlPath, "utf8");
const indexHtml = fs.readFileSync(indexHtmlPath, "utf8");
const styleCss = fs.readFileSync(styleCssPath, "utf8");
const presetsCode = fs.readFileSync(presetsJsPath, "utf8");
const appJs = fs.readFileSync(appJsPath, "utf8");
const versionManifest = JSON.parse(fs.readFileSync(versionJsonPath, "utf8"));

const TD_DATA = require(presetsJsPath);

// ---------------------------------------------------------------------------
// 1. Validate CEP Manifest, .debug & version.json completeness
// ---------------------------------------------------------------------------
new vm.Script(hostCode, { filename: "typedeck_host.jsx" });
new vm.Script(presetsCode, { filename: "presets.js" });
new vm.Script(appJs, { filename: "app.js" });

const requiredManifestSnippets = [
  'ExtensionManifest Version="7.0"',
  'ExtensionBundleId="com.khallure.typedeck"',
  'ExtensionBundleVersion="1.2.0"',
  'Id="com.khallure.typedeck.panel"',
  'Host Name="AEFT"',
  'RequiredRuntime Name="CSXS" Version="9.0"',
  '<MainPath>./client/index.html</MainPath>',
  '<ScriptPath>./host/typedeck_host.jsx</ScriptPath>',
  '<Parameter>--enable-nodejs</Parameter>',
  '<Parameter>--mixed-context</Parameter>',
  '<Menu>TypeDeck</Menu>',
];
for (const snip of requiredManifestSnippets) {
  if (!manifestXml.includes(snip)) {
    throw new Error(`manifest.xml missing required configuration: ${snip}`);
  }
}
if (!debugXml.includes("com.khallure.typedeck.panel") || !debugXml.includes("8088")) {
  throw new Error(".debug file missing AEFT debug configuration");
}

const hostVerMatch = hostCode.match(/var\s+SCRIPT_VERSION\s*=\s*"([^"]+)"/);
if (!hostVerMatch || hostVerMatch[1] !== versionManifest.version || TD_DATA.APP_VERSION !== versionManifest.version || versionManifest.version !== "1.2.0") {
  throw new Error(`Version mismatch: version.json=${versionManifest.version}, host=${hostVerMatch?.[1]}, client=${TD_DATA.APP_VERSION}`);
}
if (!Array.isArray(versionManifest.cepFiles) || versionManifest.cepFiles.length < 6) {
  throw new Error("version.json cepFiles array missing or incomplete");
}
for (const rel of versionManifest.cepFiles) {
  const full = path.join(extRoot, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`version.json references missing extension file: ${rel}`);
  }
}
console.log(`[PASS] CEP manifest, .debug, and version.json v${versionManifest.version} verified (${versionManifest.cepFiles.length} cepFiles)`);

// ---------------------------------------------------------------------------
// 2. Strict ES3 Check on Host + Repo Brand / English UI Scan
// ---------------------------------------------------------------------------
const forbiddenEs3 = [
  { name: "let/const", re: /\b(let|const)\b/g },
  { name: "arrow =>", re: /=>/g },
  { name: "template literal", re: /`/g },
  { name: "#target directive", re: /#target/gi },
  { name: ".forEach/.map", re: /\.(forEach|map)\s*\(/g },
  { name: "trailing comma", re: /,\s*[}\]]/g },
  { name: "JSON.parse (unsupported in ES3)", re: /\bJSON\.parse\b/g },
];

for (const chk of forbiddenEs3) {
  const m = hostCode.match(chk.re);
  if (m && m.length > 0) {
    throw new Error(`Forbidden ES6+/non-ES3 construct in typedeck_host.jsx (${chk.name}): ${m.join(", ")}`);
  }
}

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

const indoTokens = [
  "Pilih layer",
  "Buka Composition dulu",
  "Versi terpasang",
  "Hapus LOOP",
  "Reset Animasi",
  "Mengecek update",
  "Sudah versi terbaru",
  "geser marker",
  "berhasil dibuat",
  "Gagal cek update",
];

for (const f of walkFiles(repoRoot)) {
  if (path.resolve(f) === path.resolve(fileURLToPath(import.meta.url))) continue;
  const content = fs.readFileSync(f, "utf8");
  if (/monde/i.test(content) || /monde/i.test(path.basename(f))) {
    throw new Error(`Found forbidden brand reference in ${f}`);
  }
  if (f.startsWith(extRoot)) {
    for (const tok of indoTokens) {
      if (content.includes(tok)) {
        throw new Error(`Found non-English UI token in ${f}: "${tok}"`);
      }
    }
  }
}
console.log("[PASS] Strict ES3 compliance on typedeck_host.jsx + zero non-English UI tokens in extension/");

// ---------------------------------------------------------------------------
// 3. DOM ID Cross-Check, Branding Tokens & Font Directives
// ---------------------------------------------------------------------------
const dynamicDomIds = new Set(["sgPlayLine", "sgPlayDot", "td-local-fonts"]);
const idMatches = [...appJs.matchAll(/document\.getElementById\("([^"]+)"\)/g)].map((m) => m[1]);
const uniqueIds = [...new Set(idMatches)];
for (const domId of uniqueIds) {
  if (dynamicDomIds.has(domId)) continue;
  if (!indexHtml.includes(`id="${domId}"`)) {
    throw new Error(`app.js references missing HTML element ID: #${domId}`);
  }
}
if (!indexHtml.includes("by khallure studios") || !indexHtml.includes("Reset Animation") || !indexHtml.includes("Auto-Reset ALL on Apply")) {
  throw new Error("index.html missing required watermark or pinned Reset Animation bar controls");
}
if (!styleCss.includes("Poppins") || !TD_DATA.PREVIEW_SAMPLE_TEXT.includes("Rakha Ganteng")) {
  throw new Error("Missing Poppins font directive or 'Rakha Ganteng' sample text");
}

// CEP --mixed-context UMD regression test: both `window` AND `module.exports` exist simultaneously
const mixedCtx = vm.createContext({
  window: {},
  module: { exports: {} },
  globalThis: undefined,
});
mixedCtx.globalThis = mixedCtx.window;
vm.runInContext(presetsCode, mixedCtx);
if (!mixedCtx.window.TD_DATA || !Array.isArray(mixedCtx.window.TD_DATA.APPLE_PRESETS) || mixedCtx.window.TD_DATA.APPLE_PRESETS.length !== 10) {
  throw new Error("CEP --mixed-context UMD regression: window.TD_DATA was not attached when module.exports exists!");
}
if (mixedCtx.module.exports !== mixedCtx.window.TD_DATA) {
  throw new Error("CEP --mixed-context UMD regression: module.exports and window.TD_DATA should point to same export");
}
if (!appJs.includes('replace(",", ".")') || !appJs.includes("data:font/ttf;base64")) {
  throw new Error("app.js missing comma-decimal normalization or base64 Poppins font loader");
}
console.log(`[PASS] All ${uniqueIds.length} HTML/JS DOM IDs cross-checked + CEP --mixed-context UMD, Poppins & 'by khallure studios' verified`);

// ---------------------------------------------------------------------------
// 4. Mock After Effects Host Simulation (All 24 Presets, Auto-Reset, Matte/3D)
// ---------------------------------------------------------------------------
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
    this._menuItems = null;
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
  propertyGroup(level) {
    if (level === 1) return this._parent;
    return this._parent;
  }
  setPropertyParameters(items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("setPropertyParameters requires non-empty array");
    }
    const seen = new Set();
    for (const it of items) {
      if (typeof it !== "string" || it === "" || it.includes("|") || it.includes("\\") || seen.has(it)) {
        throw new Error(`Invalid Dropdown parameter item: ${JSON.stringify(it)}`);
      }
      seen.add(it);
    }
    this._menuItems = [...items];
    if (this._parent) {
      this._parent.name = "Dropdown Menu Control";
    }
    return this;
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
    } else if (matchName === "ADBE Dropdown Control") {
      prop = new MockProp(matchName, matchName);
      const sub = new MockProp("Menu", "ADBE Dropdown Control-0001", 1);
      sub._parent = prop;
      prop.props.push(sub);
    } else if (matchName === "ADBE Color Control") {
      prop = new MockProp(matchName, matchName);
      const sub = new MockProp("Color", "ADBE Color Control-0001", [1, 1, 1, 1]);
      sub._parent = prop;
      prop.props.push(sub);
    } else if (matchName === "ADBE Glo2") {
      prop = new MockProp("Glow", matchName);
      for (let idx = 1; idx <= 13; idx++) {
        const mn = `ADBE Glo2-${String(idx).padStart(4, "0")}`;
        const sub = new MockProp(mn, mn, idx === 2 ? 153 : 0);
        if (idx === 2) sub.maxValue = 255;
        sub._parent = prop;
        prop.props.push(sub);
      }
    } else if (matchName === "ADBE Gaussian Blur 2") {
      prop = new MockProp("Gaussian Blur", matchName);
      const sub = new MockProp("Blurriness", "ADBE Gaussian Blur 2-0001", 0);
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
  constructor(comment, duration = 0) {
    this.comment = comment;
    this.duration = duration;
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
    this.comment = "";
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
  constructor(comp, name, textStr = "Rakha Ganteng\nSecond Line") {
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

const comp = new MockCompItem(21);
const textLayer = new MockTextLayer(comp, "Sample Text", "Rakha Ganteng\nSecond Line");
const nonTextLayer = new MockLayer(comp, "UI Card Precomp");
comp._layers.push(textLayer, nonTextLayer);
comp.selectedLayers = [textLayer, nonTextLayer];

const mockDollar = { os: "Windows 11", global: {} };
const sandbox = {
  app: {
    project: { activeItem: comp },
    beginUndoGroup() {},
    endUndoGroup() {},
  },
  $: mockDollar,
  CompItem: MockCompItem,
  TextLayer: MockTextLayer,
  MarkerValue: MockMarkerValue,
  TrackMatteType: MockTrackMatteType,
  Math,
  String,
  Number,
  Date,
  RegExp,
  Array,
  parseFloat,
  parseInt,
  isNaN,
  isFinite,
};

vm.runInNewContext(hostCode, sandbox);
const host = mockDollar.global.__TD_HOST;
if (!host) throw new Error("__TD_HOST was not exposed on $.global");

function callHost(fnName, arg) {
  const resStr = host[fnName](arg);
  return JSON.parse(resStr);
}

const pingRes = callHost("ping");
if (!pingRes.ok || pingRes.version !== "1.2.0") {
  throw new Error(`Host ping failed: ${JSON.stringify(pingRes)}`);
}
console.log("[PASS] Host ExtendScript engine loaded cleanly (__TD_HOST v1.2.0)");

// Expression Evaluator Cache
const scriptCache = new Map();
const sharedExprCtx = vm.createContext({
  __effect: null,
  __thisComp: null,
  __time: 0,
  __value: 0,
  __textIndex: 1,
  __textTotal: 1,
  __inPoint: 0,
  __outPoint: 21,
  __marker: null,
  Math,
  String,
});

function evalExpr(exprStr, effectsMap, ctx) {
  const effectFn = (name) => () => ({ value: effectsMap.get(name) });
  const markerObj = {
    numKeys: ctx.markers ? ctx.markers.length : 0,
    key: (k) => ctx.markers[k - 1],
  };
  let compiled = scriptCache.get(exprStr);
  if (!compiled) {
    compiled = new vm.Script(`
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
    `);
    scriptCache.set(exprStr, compiled);
  }
  sharedExprCtx.__effect = effectFn;
  sharedExprCtx.__thisComp = { duration: ctx.duration };
  sharedExprCtx.__time = ctx.time;
  sharedExprCtx.__value = ctx.value;
  sharedExprCtx.__textIndex = ctx.textIndex;
  sharedExprCtx.__textTotal = ctx.textTotal;
  sharedExprCtx.__inPoint = ctx.inPoint;
  sharedExprCtx.__outPoint = ctx.outPoint;
  sharedExprCtx.__marker = markerObj;
  return compiled.runInContext(sharedExprCtx);
}

function assertValidNumberOrArray(v, label) {
  const arr = Array.isArray(v) ? v : [v];
  for (const x of arr) {
    if (typeof x !== "number" || Number.isNaN(x) || !Number.isFinite(x)) {
      throw new Error(`Invalid numeric value in ${label}: ${JSON.stringify(v)}`);
    }
  }
}

function getEffectsMap(layer) {
  const m = new Map();
  for (const eff of layer.effects.props) {
    m.set(eff.name, eff.props[0].value);
  }
  return m;
}

let totalEvaluations = 0;

// 5. Verify all 18 IN/OUT presets (Apple 1..10 + IN/OUT 11..18) + Auto-Reset Cleanup
const allAnimPresets = [...TD_DATA.APPLE_PRESETS, ...TD_DATA.INOUT_PRESETS];
for (const p of allAnimPresets) {
  // Check client preview unit tokenization for "Rakha Ganteng"
  const uData = TD_DATA.computePreviewUnits(TD_DATA.PREVIEW_SAMPLE_TEXT, 0, p.unitHint);
  if (!uData.tokens.length || uData.activeTotal < 1) {
    throw new Error(`Preview tokenization failed on preset #${p.id}`);
  }

  comp.selectedLayers = [textLayer, nonTextLayer];
  const res = callHost("applyPreset", {
    presetId: p.id,
    mode: p.slot === "LOOP" ? "LOOP" : "INOUT",
    dur: p.dur || 0.80,
    ease: p.ease || 1,
    tension: p.tension || 100,
    stagger: typeof p.stagger === "number" ? p.stagger : 48,
    dir: p.dir || 1,
    power: 100,
    unitIdx: 0,
    autoResetAll: true,
  });
  if (!res.ok) throw new Error(`applyPreset failed on #${p.id}: ${res.message}`);

  const effMap = getEffectsMap(textLayer);
  const nonTextMap = getEffectsMap(nonTextLayer);

  if (p.id === 2) {
    // Portal Luminous Reveal
    const glowEff = textLayer.effects.props.find((e) => e.name === "TD IN - Portal Glow" && e.matchName === "ADBE Glo2");
    if (!glowEff || glowEff.property("ADBE Glo2-0002").value !== 102) {
      throw new Error("Portal Glow missing or threshold not scaled to 255");
    }
    const radExpr = glowEff.property("ADBE Glo2-0003").expression;
    const r0 = evalExpr(radExpr, effMap, { duration: 21, time: 0, value: 0, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
    const rMid = evalExpr(radExpr, effMap, { duration: 21, time: 0.45, value: 0, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
    const rEnd = evalExpr(radExpr, effMap, { duration: 21, time: 0.95, value: 0, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
    if (Math.abs(r0) > 1e-6 || Math.abs(rEnd) > 1e-6 || rMid <= 10) {
      throw new Error(`Portal Glow curve mismatch: r0=${r0}, rMid=${rMid}, rEnd=${rEnd}`);
    }
  }

  if (p.id === 5) {
    const matte = comp._layers.find((l) => l.name.indexOf("[TD-MATTE]") === 0);
    if (!matte || !matte.comment.includes("TD_MATTE_SLOTS:")) {
      throw new Error("Masked Baseline Reveal missing Auto Matte or slot tag");
    }
  } else {
    // Auto-Reset ALL on Apply MUST have removed any leftover [TD-MATTE] from #5!
    const staleMatte = comp._layers.find((l) => l.name.indexOf("[TD-MATTE]") === 0);
    if (staleMatte) {
      throw new Error(`Auto-Reset ALL failed to remove stale [TD-MATTE] before preset #${p.id}`);
    }
  }

  if (p.id === 7) {
    const blurEff = nonTextLayer.effects.props.find((e) => e.name === "TD IN - Optical Blur" && e.matchName === "ADBE Gaussian Blur 2");
    if (!blurEff) throw new Error("Liquid Glass Float missing Non-Text Gaussian Blur 2");
    const bExpr = blurEff.property("ADBE Gaussian Blur 2-0001").expression;
    const b0 = evalExpr(bExpr, nonTextMap, { duration: 21, time: 0, value: 0, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
    const bEnd = evalExpr(bExpr, nonTextMap, { duration: 21, time: 0.78, value: 0, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
    if (b0 <= 5 || Math.abs(bEnd) > 1e-6) throw new Error(`Non-Text Optical Blur boundary mismatch`);
  }

  if (p.id === 15) {
    if (!textLayer.perCharacter3D) throw new Error("3D Flip Cascade did not enable perCharacter3D");
  } else {
    // Auto-Reset ALL on Apply MUST have reset perCharacter3D back to false!
    if (textLayer.perCharacter3D) throw new Error(`Auto-Reset ALL left perCharacter3D=true on preset #${p.id}`);
  }

  if (p.slot === "LOOP") {
    for (const anim of textLayer.animators.props.filter((a) => a.name.indexOf("[TD-LOOP]") === 0)) {
      const amt = anim.property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount");
      const v0 = evalExpr(amt.expression, effMap, { duration: 21, time: 0, value: 100, textIndex: 1, textTotal: 12, inPoint: 0, outPoint: 21 });
      const vEnd = evalExpr(amt.expression, effMap, { duration: 21, time: 21, value: 100, textIndex: 1, textTotal: 12, inPoint: 0, outPoint: 21 });
      if (Math.abs(v0 - vEnd) >= 1e-9) throw new Error(`Apple LOOP #${p.id} seam diff: ${v0} vs ${vEnd}`);
      totalEvaluations += 2;
    }
    continue;
  }

  // Dropdown Control verification
  const easeDrop = textLayer.effects.props.find((e) => e.name === "TD IN - Ease Curve");
  const dirDrop = textLayer.effects.props.find((e) => e.name === "TD IN - Direction");
  if (!easeDrop || easeDrop.property(1)._menuItems.length !== 10 || !dirDrop || dirDrop.property(1)._menuItems.length !== 6) {
    throw new Error(`Dropdown controls invalid on preset #${p.id}`);
  }

  // Verify IN+OUT kept both slots
  const hasIn = textLayer.animators.props.some((a) => a.name.indexOf("[TD-IN]") === 0);
  const hasOut = textLayer.animators.props.some((a) => a.name.indexOf("[TD-OUT]") === 0);
  if (!hasIn || !hasOut) {
    throw new Error(`IN+OUT mode on preset #${p.id} dropped a slot (IN=${hasIn}, OUT=${hasOut})`);
  }

  const inDur = effMap.get("TD IN - Duration (s)");
  const outDur = effMap.get("TD OUT - Duration (s)");
  for (const anim of textLayer.animators.props) {
    const isIn = anim.name.indexOf("[TD-IN]") === 0;
    const amtExpr = anim.property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount").expression;
    const isClamped = anim.name.indexOf("Opacity") >= 0 || anim.name.indexOf("Optical") >= 0;

    for (const pr of anim.property("ADBE Text Animator Properties").props) {
      if (!pr.expression) continue;
      const vecSamples = pr.matchName === "ADBE Text Position 3D" || pr.matchName === "ADBE Text Scale 3D" ? [[100, 100], [100, 100, 100]] : [0];
      for (const vs of vecSamples) {
        const pv = evalExpr(pr.expression, effMap, { duration: 21, time: 0.35, value: vs, textIndex: 1, textTotal: 10, inPoint: 0, outPoint: 21 });
        assertValidNumberOrArray(pv, `${anim.name}.${pr.matchName}`);
        totalEvaluations++;
      }
    }

    if (isClamped) {
      for (const easeMode of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
        effMap.set(isIn ? "TD IN - Ease Curve" : "TD OUT - Ease Curve", easeMode);
        for (const tenVal of [50, 100, 135]) {
          effMap.set(isIn ? "TD IN - Ease Tension (%)" : "TD OUT - Ease Tension (%)", tenVal);
          for (const dirMode of [1, 2, 3, 4, 5, 6]) {
            effMap.set(isIn ? "TD IN - Direction" : "TD OUT - Direction", dirMode);
            for (const nTot of [1, 3, 22, 120]) {
              const idxs = nTot === 1 ? [1] : [1, Math.ceil(nTot / 2), nTot];
              for (const tIdx of idxs) {
                const startT = isIn ? 0 : 21 - outDur;
                const d = isIn ? inDur : outDur;
                const vStart = evalExpr(amtExpr, effMap, { duration: 21, time: startT, value: 100, textIndex: tIdx, textTotal: nTot, inPoint: 0, outPoint: 21 });
                const vEnd = evalExpr(amtExpr, effMap, { duration: 21, time: startT + d, value: 100, textIndex: tIdx, textTotal: nTot, inPoint: 0, outPoint: 21 });
                assertValidNumberOrArray(vStart, anim.name);
                assertValidNumberOrArray(vEnd, anim.name);
                const expS = isIn ? 100 : 0;
                const expE = isIn ? 0 : 100;
                if (Math.abs(vStart - expS) >= 1e-7 || Math.abs(vEnd - expE) >= 1e-7) {
                  throw new Error(`Boundary mismatch #${p.id} (${anim.name}, e=${easeMode}, t=${tenVal}, d=${dirMode}, n=${nTot})`);
                }
                totalEvaluations += 2;
              }
            }
          }
        }
      }
      effMap.set(isIn ? "TD IN - Ease Tension (%)" : "TD OUT - Ease Tension (%)", 100);
    }

    // Duration-aware marker test
    const durMarkers = [
      { time: 1.5, comment: "IN", duration: 1.6 },
      { time: 15.0, comment: "OUT", duration: 1.8 },
    ];
    const dmStart = isIn ? 1.5 : 15.0;
    const dmDur = isIn ? 1.6 : 1.8;
    const dm0 = evalExpr(amtExpr, effMap, { duration: 21, time: dmStart, value: 100, textIndex: 1, textTotal: 10, inPoint: 0, outPoint: 21, markers: durMarkers });
    const dm1 = evalExpr(amtExpr, effMap, { duration: 21, time: dmStart + dmDur, value: 100, textIndex: 1, textTotal: 10, inPoint: 0, outPoint: 21, markers: durMarkers });
    if (isClamped) {
      if (Math.abs(dm0 - (isIn ? 100 : 0)) >= 1e-7 || Math.abs(dm1 - (isIn ? 0 : 100)) >= 1e-7) {
        throw new Error(`Duration-aware marker mismatch on #${p.id} ${anim.name}`);
      }
    }
  }

  for (const pr of nonTextLayer.transform.props) {
    if (!pr.expression) continue;
    const vs = pr.matchName === "ADBE Position" || pr.matchName === "ADBE Scale" ? [100, 100] : 100;
    const nv = evalExpr(pr.expression, nonTextMap, { duration: 21, time: 0.4, value: vs, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
    assertValidNumberOrArray(nv, `NonText.${pr.matchName}`);
    totalEvaluations++;
  }
}
console.log("[PASS] All 18 Apple & IN/OUT presets + Auto-Reset ALL cleanup (Matte/3D) + 10 Curves x 3 Tensions verified");

// ---------------------------------------------------------------------------
// 6. Verify Client/Host Easing Curve Math Parity (< 1e-4)
// ---------------------------------------------------------------------------
comp.selectedLayers = [textLayer];
callHost("applyPreset", {
  presetId: 1,
  mode: "IN",
  dur: 1.0,
  ease: 1,
  tension: 100,
  stagger: 0,
  dir: 1,
  power: 100,
  unitIdx: 0,
  autoResetAll: true,
});
const parityEff = getEffectsMap(textLayer);
const parityMotionAmt = textLayer.animators.props.find((a) => a.name === "[TD-IN] Motion")
  .property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount").expression;

let maxParityErr = 0;
for (let mode = 1; mode <= 10; mode++) {
  parityEff.set("TD IN - Ease Curve", mode);
  for (const ten of [50, 100, 135]) {
    parityEff.set("TD IN - Ease Tension (%)", ten);
    for (const tv of [0, 0.05, 0.25, 0.5, 0.75, 0.95, 1.0]) {
      const hostAmt = evalExpr(parityMotionAmt, parityEff, { duration: 21, time: tv, value: 100, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
      const hostEaseVal = 1 - hostAmt / 100;
      const clientEaseVal = TD_DATA.evalEase(tv, mode, ten);
      const err = Math.abs(hostEaseVal - clientEaseVal);
      if (err > maxParityErr) maxParityErr = err;
      if (err >= 1e-4) {
        throw new Error(`Client/Host easing parity error >= 1e-4 (mode=${mode}, ten=${ten}, t=${tv}): host=${hostEaseVal}, client=${clientEaseVal}`);
      }
      totalEvaluations++;
    }
  }
}
console.log(`[PASS] Client presets.js vs Host typedeck_host.jsx easing math parity verified (max diff=${maxParityErr.toExponential(2)})`);

// ---------------------------------------------------------------------------
// 7. Verify Read Layer & Update Selected + Stacking & Matte/3D Selective Cleanup
// ---------------------------------------------------------------------------
const updRes = callHost("updateSelected", {
  tabGroup: "INOUT",
  dur: 1.35,
  ease: 2,
  tension: 125,
  stagger: 30,
  dir: 3,
  power: 115,
});
if (!updRes.ok) throw new Error(`updateSelected failed: ${updRes.message}`);
const readBack = callHost("readLayer", "INOUT");
if (!readBack.ok || Math.abs(readBack.data.dur - 1.35) > 1e-6 || readBack.data.ease !== 2 || readBack.data.tension !== 125) {
  throw new Error(`readLayer mismatch after updateSelected: ${JSON.stringify(readBack)}`);
}

// Selective Stacking test (autoResetAll: false): Preset #5 (Matte) on IN, Preset #15 (3D) on OUT, LOOP #19
callHost("applyPreset", { presetId: 5, mode: "IN", dur: 0.72, ease: 1, tension: 100, stagger: 50, dir: 1, power: 100, unitIdx: 0, autoResetAll: true });
callHost("applyPreset", { presetId: 15, mode: "OUT", dur: 0.85, ease: 4, tension: 100, stagger: 50, dir: 1, power: 100, unitIdx: 0, autoResetAll: false });
callHost("applyLoop", { presetId: 19, sync: true, cycles: 4, power: 100, unitIdx: 0, dir: 1, spread: 0.45, autoResetAll: false });

if (!comp._layers.some((l) => l.name.indexOf("[TD-MATTE]") === 0) || !textLayer.perCharacter3D) {
  throw new Error("Stacking failed to keep both Auto-Matte from IN and perCharacter3D from OUT");
}
if (
  !textLayer.animators.props.some((a) => a.name.indexOf("[TD-IN]") === 0) ||
  !textLayer.animators.props.some((a) => a.name.indexOf("[TD-LOOP]") === 0) ||
  !textLayer.animators.props.some((a) => a.name.indexOf("[TD-OUT]") === 0)
) {
  throw new Error("Stacking with autoResetAll=false did not keep IN + LOOP + OUT together");
}

// Reset IN should remove [TD-MATTE] (only IN needed matte) while preserving OUT's 3D & LOOP!
callHost("resetSlot", "IN");
if (comp._layers.some((l) => l.name.indexOf("[TD-MATTE]") === 0)) {
  throw new Error("resetSlot(IN) left unused [TD-MATTE] behind");
}
if (!textLayer.perCharacter3D || !textLayer.animators.props.some((a) => a.name.indexOf("[TD-OUT]") === 0)) {
  throw new Error("resetSlot(IN) accidentally broke OUT 3D slot");
}

// Reset OUT should reset perCharacter3D=false while preserving LOOP!
callHost("resetSlot", "OUT");
if (textLayer.perCharacter3D) {
  throw new Error("resetSlot(OUT) left perCharacter3D=true behind");
}
if (!textLayer.animators.props.some((a) => a.name.indexOf("[TD-LOOP]") === 0)) {
  throw new Error("resetSlot(OUT) removed LOOP slot");
}

// ---------------------------------------------------------------------------
// 8. Verify All 6 LOOP Presets & Separated Non-Text Loop Seam + Reset ALL
// ---------------------------------------------------------------------------
const sepLayer = new MockLayer(comp, "Separated Layer");
sepLayer.transform.property("ADBE Position").dimensionsSeparated = true;
comp._layers.push(sepLayer);

for (const lp of TD_DATA.LOOP_PRESETS) {
  comp.selectedLayers = [textLayer, nonTextLayer, sepLayer];
  const lRes = callHost("applyLoop", {
    presetId: lp.id,
    sync: true,
    cycles: lp.cycles,
    power: 100,
    unitIdx: 0,
    dir: 1,
    spread: lp.spread,
    autoResetAll: true,
  });
  if (!lRes.ok) throw new Error(`applyLoop failed on #${lp.id}: ${lRes.message}`);

  const effMap = getEffectsMap(textLayer);
  const sepMap = getEffectsMap(sepLayer);
  for (const anim of textLayer.animators.props.filter((a) => a.name.indexOf("[TD-LOOP]") === 0)) {
    const amtExpr = anim.property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount").expression;
    for (const dirMode of [1, 2, 3, 4, 5, 6]) {
      effMap.set("TD LOOP - Direction", dirMode);
      const v0 = evalExpr(amtExpr, effMap, { duration: 21, time: 0, value: 100, textIndex: 1, textTotal: 15, inPoint: 0, outPoint: 21 });
      const vEnd = evalExpr(amtExpr, effMap, { duration: 21, time: 21, value: 100, textIndex: 1, textTotal: 15, inPoint: 0, outPoint: 21 });
      if (Math.abs(v0 - vEnd) >= 1e-9) throw new Error(`LOOP seam mismatch on #${lp.id} dir=${dirMode}`);
      totalEvaluations += 2;
    }
  }
  for (const pName of ["ADBE Position_0", "ADBE Position_1", "ADBE Scale", "ADBE Rotate Z", "ADBE Opacity"]) {
    const pr = sepLayer.transform.property(pName);
    if (!pr.expression) continue;
    const vs = pName === "ADBE Scale" ? [100, 100] : 100;
    const s0 = evalExpr(pr.expression, sepMap, { duration: 21, time: 0, value: vs, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
    const sEnd = evalExpr(pr.expression, sepMap, { duration: 21, time: 21, value: vs, textIndex: 1, textTotal: 1, inPoint: 0, outPoint: 21 });
    if ((Array.isArray(s0) ? Math.max(Math.abs(s0[0] - sEnd[0]), Math.abs(s0[1] - sEnd[1])) : Math.abs(s0 - sEnd)) >= 1e-9) {
      throw new Error(`Separated non-text LOOP seam mismatch on #${lp.id} ${pName}`);
    }
    totalEvaluations += 2;
  }
}

comp.selectedLayers = [textLayer, nonTextLayer];
callHost("runTool", "toggleMatte");
callHost("resetSlot", "ALL");
if (
  textLayer.animators.numProperties !== 0 ||
  textLayer.effects.numProperties !== 0 ||
  nonTextLayer.effects.numProperties !== 0 ||
  comp._layers.some((l) => l.name.indexOf("[TD-MATTE]") === 0)
) {
  throw new Error("resetSlot(ALL) failed to clean everything");
}
console.log("[PASS] Stacking (IN+LOOP+OUT), Matte/3D selective cleanup, 6 LOOP presets & Reset ALL verified");

// ---------------------------------------------------------------------------
// 9. Verify All 6 Motion & Text Utilities
// ---------------------------------------------------------------------------
comp.selectedLayers = [textLayer];
if (!callHost("runTool", "centerAnchor").ok) throw new Error("centerAnchor failed");
if (!callHost("runTool", "motionBlur").ok || !comp.motionBlur || !textLayer.motionBlur) throw new Error("motionBlur failed");
if (!callHost("runTool", "addMarkers").ok || textLayer.marker.numKeys !== 2) throw new Error("addMarkers failed");
callHost("runTool", "toggleMatte");
if (!comp._layers.some((l) => l.name.indexOf("[TD-MATTE]") === 0)) throw new Error("toggleMatte add failed");
callHost("runTool", "toggleMatte");
if (comp._layers.some((l) => l.name.indexOf("[TD-MATTE]") === 0)) throw new Error("toggleMatte remove failed");

const multiTxt = new MockTextLayer(comp, "Multi", "Alpha Beta\nGamma Delta");
comp._layers.push(multiTxt);
comp.selectedLayers = [multiTxt];
const beforeLines = comp._layers.length;
if (!callHost("runTool", "splitLines").ok || comp._layers.length !== beforeLines + 2) throw new Error("splitLines failed");

const wordTxt = new MockTextLayer(comp, "Words", "One Two Three");
comp._layers.push(wordTxt);
comp.selectedLayers = [wordTxt];
const beforeWords = comp._layers.length;
if (!callHost("runTool", "splitWords").ok || comp._layers.length !== beforeWords + 3) throw new Error("splitWords failed");
console.log(`[PASS] All 6 Motion & Text Utilities verified. Total AE expressions evaluated: ${totalEvaluations}`);

// ---------------------------------------------------------------------------
// 10. Auto-Updater Manifest Security & Payload Validator Tests
// ---------------------------------------------------------------------------
const upToDate = TD_DATA.validateUpdateManifest(versionManifest, "1.2.0");
if (!upToDate.ok || upToDate.hasUpdate) throw new Error("Same-version manifest should report hasUpdate=false");

const validUpgrade = TD_DATA.validateUpdateManifest({ ...versionManifest, version: "1.3.0" }, "1.2.0");
if (!validUpgrade.ok || !validUpgrade.hasUpdate || validUpgrade.files.length !== 6) {
  throw new Error("Valid v1.3.0 upgrade manifest rejected unexpectedly");
}

const badUrls = [
  { ...versionManifest, version: "1.3.0", downloadUrl: "https://evil.example.com/TypeDeck.jsx" },
  { ...versionManifest, version: "1.3.0", cepBaseUrl: "https://evil.example.com/extension/" },
  { ...versionManifest, version: "1.3.0", cepFiles: ["../TypeDeck.jsx"] },
  { ...versionManifest, version: "1.3.0", cepFiles: ["client/../../evil.js"] },
  { ...versionManifest, version: "1.3.0", cepFiles: ["scripts/install.ps1"] },
  { ...versionManifest, version: "1.3.0", cepFiles: [] },
];
for (const bad of badUrls) {
  const res = TD_DATA.validateUpdateManifest(bad, "1.2.0");
  if (res.ok) throw new Error(`Security validator failed to reject unsafe manifest: ${JSON.stringify(bad)}`);
}
if (TD_DATA.isValidDownloadedPayload("host/typedeck_host.jsx", "corrupt error")) {
  throw new Error("Payload validator accepted corrupt host script");
}
if (!TD_DATA.isValidDownloadedPayload("host/typedeck_host.jsx", hostCode)) {
  throw new Error("Payload validator rejected real host script");
}
if (!TD_DATA.isValidDownloadedPayload("CSXS/manifest.xml", manifestXml)) {
  throw new Error("Payload validator rejected real manifest.xml");
}
console.log("[PASS] CEP Auto-Updater manifest security & payload validators verified");
