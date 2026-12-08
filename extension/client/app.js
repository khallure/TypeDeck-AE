/*
 * app.js (v1.2.0)
 * CEP 12 HTML5 Controller:
 *  - Local Poppins font registration (zero network requirement)
 *  - 60fps CSS/DOM preset preview ("Rakha Ganteng") + live SVG Speed Graph
 *  - Bidirectional AE ExtendScript bridge via window.__adobe_cep__
 *  - Built-in Node.js 1-Click GitHub Auto-Updater with instant live reload
 */
(function () {
    "use strict";

    var nodeReq = (typeof window.cep_node !== "undefined" && typeof window.cep_node.require === "function")
        ? window.cep_node.require
        : (typeof require === "function" ? require : null);

    var DATA = window.TD_DATA;
    if (!DATA && nodeReq) {
        try { DATA = nodeReq("./presets.js"); } catch (eLoadData) {}
    }
    if (!DATA) {
        var stBar = document.getElementById("statusBar");
        var stTxt = document.getElementById("statusText");
        if (stBar) { stBar.setAttribute("data-state", "err"); }
        if (stTxt) { stTxt.textContent = "Startup error: Failed to initialize presets data module (TD_DATA missing)."; }
        return;
    }

    var STORAGE_AUTO_RESET = "typedeck_autoResetAll";
    var STORAGE_AUTO_CHECK = "typedeck_autoCheckUpd";
    var STORAGE_LAST_CHECK = "typedeck_lastUpdCheckMs";
    var CHECK_INTERVAL_MS = 86400000;

    // -------------------------------------------------------------------------
    // Node.js & CEP Runtime Helpers
    // -------------------------------------------------------------------------

    var fsMod = null;
    var pathMod = null;
    var httpsMod = null;
    var osMod = null;

    if (nodeReq) {
        try { fsMod = nodeReq("fs"); } catch (e1) {}
        try { pathMod = nodeReq("path"); } catch (e2) {}
        try { httpsMod = nodeReq("https"); } catch (e3) {}
        try { osMod = nodeReq("os"); } catch (e4) {}
    }

    function hasCepBridge() {
        return typeof window.__adobe_cep__ !== "undefined" && typeof window.__adobe_cep__.evalScript === "function";
    }

    function getExtensionRoot() {
        if (hasCepBridge() && typeof window.__adobe_cep__.getSystemPath === "function") {
            try {
                var raw = String(window.__adobe_cep__.getSystemPath("extension") || "");
                if (raw.indexOf("file:///") === 0) {
                    raw = decodeURIComponent(raw.substring(7));
                }
                if (/^\/[A-Za-z]:/.test(raw)) {
                    raw = raw.substring(1);
                }
                if (raw && pathMod) {
                    return pathMod.normalize(raw);
                }
                if (raw) {
                    return raw;
                }
            } catch (ePath) {}
        }
        if (typeof __dirname === "string" && pathMod) {
            return pathMod.resolve(__dirname, "..");
        }
        return "";
    }

    function registerLocalPoppinsFont() {
        if (!fsMod || !pathMod) {
            return;
        }
        try {
            var homeDir = osMod ? osMod.homedir() : "";
            var localApp = (typeof process !== "undefined" && process.env && process.env.LOCALAPPDATA)
                ? process.env.LOCALAPPDATA
                : (homeDir ? pathMod.join(homeDir, "AppData", "Local") : "");
            var candidates = [
                localApp ? pathMod.join(localApp, "Microsoft", "Windows", "Fonts") : "",
                "C:\\Windows\\Fonts",
                homeDir ? pathMod.join(homeDir, "Library", "Fonts") : "",
                "/Library/Fonts"
            ];
            var styles = [
                { file: "Poppins-Bold.ttf", weight: 700, style: "normal", locals: "local('Poppins Bold'), local('Poppins-Bold')" },
                { file: "Poppins-SemiBold.ttf", weight: 600, style: "normal", locals: "local('Poppins SemiBold'), local('Poppins-SemiBold')" },
                { file: "Poppins-Regular.ttf", weight: 400, style: "normal", locals: "local('Poppins Regular'), local('Poppins')" }
            ];
            var cssRules = [];
            var ci, si;
            for (si = 0; si < styles.length; si++) {
                var st = styles[si];
                for (ci = 0; ci < candidates.length; ci++) {
                    var dir = candidates[ci];
                    if (!dir) { continue; }
                    var full = pathMod.join(dir, st.file);
                    if (fsMod.existsSync(full)) {
                        var b64 = fsMod.readFileSync(full).toString("base64");
                        cssRules.push(
                            "@font-face { font-family: 'Poppins'; src: " + st.locals + ", url('data:font/ttf;base64," + b64 + "') format('truetype'); font-weight: " + st.weight + "; font-style: " + st.style + "; }"
                        );
                        break;
                    }
                }
            }
            if (cssRules.length > 0) {
                var styleEl = document.createElement("style");
                styleEl.id = "td-local-fonts";
                styleEl.textContent = cssRules.join("\n");
                document.head.appendChild(styleEl);
            }
        } catch (eFont) {}
    }

    function evalScriptRaw(scriptStr) {
        return new Promise(function (resolve) {
            if (!hasCepBridge()) {
                resolve("");
                return;
            }
            try {
                window.__adobe_cep__.evalScript(scriptStr, function (res) {
                    resolve(String(res || ""));
                });
            } catch (err) {
                resolve("EvalScript error: " + String(err));
            }
        });
    }

    var hostReadyPromise = null;

    function ensureHostLoaded(forceReload) {
        if (!hasCepBridge()) {
            return Promise.resolve(false);
        }
        if (hostReadyPromise && !forceReload) {
            return hostReadyPromise;
        }
        hostReadyPromise = (function () {
            var verCheckExpr = "(function(){return (typeof __TD_HOST !== 'undefined' && __TD_HOST && __TD_HOST.version === '" + DATA.APP_VERSION + "') ? 'OK' : 'LOAD';})()";
            return (forceReload ? Promise.resolve("LOAD") : evalScriptRaw(verCheckExpr)).then(function (status) {
                if (status === "OK") {
                    return true;
                }
                var extRoot = getExtensionRoot();
                if (!extRoot) {
                    return false;
                }
                var hostPath = (pathMod ? pathMod.join(extRoot, "host", "typedeck_host.jsx") : (extRoot + "/host/typedeck_host.jsx")).replace(/\\/g, "/");
                var loadExpr = "(function(){try{$.evalFile(" + JSON.stringify(hostPath) + ");return (typeof __TD_HOST !== 'undefined' && __TD_HOST) ? 'OK' : 'ERR';}catch(e){return 'ERR:' + e.toString();}})()";
                return evalScriptRaw(loadExpr).then(function (loadRes) {
                    if (loadRes !== "OK") {
                        hostReadyPromise = null;
                        return false;
                    }
                    return true;
                });
            });
        })();
        return hostReadyPromise;
    }

    function sanitizeEvalArg(obj) {
        if (typeof obj === "undefined") {
            return "";
        }
        return JSON.stringify(obj)
            .replace(/\u2028/g, "\\u2028")
            .replace(/\u2029/g, "\\u2029");
    }

    function callHost(methodName, argObj) {
        if (!hasCepBridge()) {
            return Promise.resolve({
                ok: false,
                standalone: true,
                message: "Preview-only browser mode (open inside After Effects: Window > Extensions > TypeDeck)."
            });
        }
        var runInvoke = function () {
            var argExpr = (typeof argObj === "undefined") ? "" : sanitizeEvalArg(argObj);
            var expr = "__TD_HOST." + methodName + "(" + argExpr + ")";
            return evalScriptRaw(expr);
        };
        return ensureHostLoaded(false).then(function (ready) {
            if (!ready) {
                return { ok: false, message: "Failed to load TypeDeck After Effects host engine." };
            }
            return runInvoke().then(function (raw) {
                if (!raw || raw.indexOf("EvalScript error") === 0) {
                    return ensureHostLoaded(true).then(function () {
                        return runInvoke();
                    });
                }
                return raw;
            }).then(function (rawFinal) {
                if (!rawFinal || rawFinal.indexOf("EvalScript error") === 0) {
                    return { ok: false, message: "After Effects EvalScript error. Check active Composition." };
                }
                try {
                    return JSON.parse(rawFinal);
                } catch (eParse) {
                    return { ok: false, message: "Invalid host response: " + rawFinal };
                }
            });
        });
    }

    // -------------------------------------------------------------------------
    // DOM References
    // -------------------------------------------------------------------------

    var el = {
        btnVersionPill: document.getElementById("btnVersionPill"),
        versionLabel: document.getElementById("versionLabel"),
        updateBadgeDot: document.getElementById("updateBadgeDot"),

        previewStage: document.getElementById("previewStage"),
        previewBadge: document.getElementById("previewBadge"),
        previewPresetName: document.getElementById("previewPresetName"),
        previewMatteMask: document.getElementById("previewMatteMask"),
        previewText: document.getElementById("previewText"),
        previewProgressBar: document.getElementById("previewProgressBar"),

        btnPlay: document.getElementById("btnPlay"),
        btnPrevIn: document.getElementById("btnPrevIn"),
        btnPrevOut: document.getElementById("btnPrevOut"),
        previewScrub: document.getElementById("previewScrub"),
        previewTime: document.getElementById("previewTime"),

        tabBtnApple: document.getElementById("tabBtnApple"),
        tabBtnInOut: document.getElementById("tabBtnInOut"),
        tabBtnLoop: document.getElementById("tabBtnLoop"),
        tabBtnTools: document.getElementById("tabBtnTools"),

        panelAnim: document.getElementById("panelAnim"),
        panelLoop: document.getElementById("panelLoop"),
        panelTools: document.getElementById("panelTools"),

        presetList: document.getElementById("presetList"),
        presetDesc: document.getElementById("presetDesc"),
        speedGraphSvg: document.getElementById("speedGraphSvg"),

        selEase: document.getElementById("selEase"),
        sldTension: document.getElementById("sldTension"),
        numTension: document.getElementById("numTension"),
        sldDur: document.getElementById("sldDur"),
        numDur: document.getElementById("numDur"),
        sldStagger: document.getElementById("sldStagger"),
        numStagger: document.getElementById("numStagger"),
        sldPower: document.getElementById("sldPower"),
        numPower: document.getElementById("numPower"),
        selUnit: document.getElementById("selUnit"),
        selDir: document.getElementById("selDir"),

        chkAutoDefaults: document.getElementById("chkAutoDefaults"),
        btnReadLayer: document.getElementById("btnReadLayer"),
        btnUpdateSelected: document.getElementById("btnUpdateSelected"),
        animApplyRow: document.getElementById("animApplyRow"),
        btnApplyIn: document.getElementById("btnApplyIn"),
        btnApplyOut: document.getElementById("btnApplyOut"),
        btnApplyBoth: document.getElementById("btnApplyBoth"),

        loopPresetList: document.getElementById("loopPresetList"),
        loopPresetDesc: document.getElementById("loopPresetDesc"),
        chkLoopSync: document.getElementById("chkLoopSync"),
        selLoopUnit: document.getElementById("selLoopUnit"),
        selLoopDir: document.getElementById("selLoopDir"),
        sldLoopCycles: document.getElementById("sldLoopCycles"),
        numLoopCycles: document.getElementById("numLoopCycles"),
        sldLoopPower: document.getElementById("sldLoopPower"),
        numLoopPower: document.getElementById("numLoopPower"),
        sldLoopSpread: document.getElementById("sldLoopSpread"),
        numLoopSpread: document.getElementById("numLoopSpread"),
        btnReadLoop: document.getElementById("btnReadLoop"),
        btnUpdateLoop: document.getElementById("btnUpdateLoop"),
        btnApplyLoop: document.getElementById("btnApplyLoop"),

        btnToolCenterAnchor: document.getElementById("btnToolCenterAnchor"),
        btnToolMotionBlur: document.getElementById("btnToolMotionBlur"),
        btnToolSplitLines: document.getElementById("btnToolSplitLines"),
        btnToolSplitWords: document.getElementById("btnToolSplitWords"),
        btnToolToggleMatte: document.getElementById("btnToolToggleMatte"),
        btnToolAddMarkers: document.getElementById("btnToolAddMarkers"),

        updStatusText: document.getElementById("updStatusText"),
        updChangelog: document.getElementById("updChangelog"),
        chkAutoCheckUpd: document.getElementById("chkAutoCheckUpd"),
        btnCheckUpdate: document.getElementById("btnCheckUpdate"),
        btnUpdateNow: document.getElementById("btnUpdateNow"),

        chkAutoResetAll: document.getElementById("chkAutoResetAll"),
        btnResetIn: document.getElementById("btnResetIn"),
        btnResetLoop: document.getElementById("btnResetLoop"),
        btnResetOut: document.getElementById("btnResetOut"),
        btnResetAll: document.getElementById("btnResetAll"),

        statusBar: document.getElementById("statusBar"),
        statusText: document.getElementById("statusText")
    };

    // -------------------------------------------------------------------------
    // Application State
    // -------------------------------------------------------------------------

    function makeDefaultAnimTabState(preset) {
        return {
            presetId: preset.id,
            ease: preset.ease || 1,
            tension: preset.tension || 100,
            dur: preset.dur || 0.80,
            stagger: (typeof preset.stagger === "number") ? preset.stagger : 48,
            power: 100,
            unitIdx: 0,
            dir: preset.dir || 1,
            autoDefaults: true
        };
    }

    var state = {
        activeTab: "Apple",
        animTabs: {
            Apple: makeDefaultAnimTabState(DATA.APPLE_PRESETS[0]),
            INOUT: makeDefaultAnimTabState(DATA.INOUT_PRESETS[0])
        },
        loopTab: {
            presetId: DATA.LOOP_PRESETS[0].id,
            sync: true,
            unitIdx: 0,
            dir: 1,
            cycles: DATA.LOOP_PRESETS[0].cycles,
            power: 100,
            spread: DATA.LOOP_PRESETS[0].spread
        },
        preview: {
            mode: "IN",
            progress: 1.0,
            isPlaying: false,
            autoLoopsLeft: 0,
            holdTimer: 0,
            lastTimeMs: 0,
            rafId: null,
            tokensKey: "",
            tokensMeta: [],
            unitNodes: [],
            unitTotal: 1
        },
        pendingUpdate: null,
        graphPlayLine: null,
        graphPlayDot: null,
        graphMetric: null
    };

    function setStatus(stateType, msg) {
        el.statusBar.setAttribute("data-state", stateType || "idle");
        el.statusText.textContent = msg;
    }

    function getActiveAnimPresetList() {
        return (state.activeTab === "INOUT") ? DATA.INOUT_PRESETS : DATA.APPLE_PRESETS;
    }

    function getCurrentPreviewContext() {
        if (state.activeTab === "LOOP") {
            var lp = DATA.findPresetById(state.loopTab.presetId) || DATA.LOOP_PRESETS[0];
            return {
                tabLabel: "LOOP",
                preset: lp,
                isLoop: true,
                unitIdx: state.loopTab.unitIdx,
                dir: state.loopTab.dir,
                ease: 10,
                tension: 100,
                dur: 2.4,
                stagger: 45,
                power: state.loopTab.power,
                cycles: state.loopTab.cycles,
                spread: state.loopTab.spread
            };
        }
        var animTabKey = (state.activeTab === "INOUT") ? "INOUT" : "Apple";
        var st = state.animTabs[animTabKey];
        var p = DATA.findPresetById(st.presetId) || DATA.APPLE_PRESETS[0];
        var isL = (p.slot === "LOOP");
        return {
            tabLabel: (animTabKey === "INOUT") ? "IN/OUT" : "APPLE",
            preset: p,
            isLoop: isL,
            unitIdx: st.unitIdx,
            dir: st.dir,
            ease: st.ease,
            tension: st.tension,
            dur: isL ? 2.4 : Math.max(0.05, st.dur),
            stagger: st.stagger,
            power: st.power,
            cycles: isL ? (p.cycles || 1) : 1,
            spread: isL ? (p.spread || 0.50) : 0.45
        };
    }

    // -------------------------------------------------------------------------
    // UI Population & Syncing
    // -------------------------------------------------------------------------

    function populateSelect(selectEl, options) {
        selectEl.innerHTML = "";
        var i;
        for (i = 0; i < options.length; i++) {
            var opt = document.createElement("option");
            opt.value = String(i + 1);
            opt.textContent = options[i];
            selectEl.appendChild(opt);
        }
    }

    function renderPresetList(container, presets, selectedId, onPick) {
        container.innerHTML = "";
        var i;
        for (i = 0; i < presets.length; i++) {
            (function (idx, p) {
                var row = document.createElement("div");
                row.className = "preset-item" + (p.id === selectedId ? " active" : "");
                row.setAttribute("role", "option");
                row.setAttribute("aria-selected", p.id === selectedId ? "true" : "false");

                var nameSpan = document.createElement("span");
                nameSpan.className = "preset-item-name";
                nameSpan.textContent = (idx + 1) + ". " + p.name;
                row.appendChild(nameSpan);

                if (p.tags && p.tags.length > 0) {
                    var tagsWrap = document.createElement("span");
                    tagsWrap.className = "preset-tags";
                    var ti;
                    for (ti = 0; ti < p.tags.length; ti++) {
                        var tg = document.createElement("span");
                        var rawTag = p.tags[ti];
                        var tagCls = "preset-tag";
                        if (rawTag === "GLOW" || rawTag === "TINT") { tagCls += " tag-glow"; }
                        else if (rawTag === "MATTE") { tagCls += " tag-matte"; }
                        else if (rawTag === "3D") { tagCls += " tag-3d"; }
                        else if (rawTag === "LOOP" || rawTag === "SHEEN") { tagCls += " tag-loop"; }
                        tg.className = tagCls;
                        tg.textContent = rawTag;
                        tagsWrap.appendChild(tg);
                    }
                    row.appendChild(tagsWrap);
                }

                row.addEventListener("click", function () {
                    onPick(p);
                });
                container.appendChild(row);
            })(i, presets[i]);
        }
    }

    function syncAnimTabUI() {
        var animTabKey = (state.activeTab === "INOUT") ? "INOUT" : "Apple";
        var presets = (animTabKey === "INOUT") ? DATA.INOUT_PRESETS : DATA.APPLE_PRESETS;
        var st = state.animTabs[animTabKey];
        var p = DATA.findPresetById(st.presetId) || presets[0];

        renderPresetList(el.presetList, presets, p.id, function (picked) {
            st.presetId = picked.id;
            if (st.autoDefaults) {
                if (picked.slot === "LOOP") {
                    st.unitIdx = 0;
                    st.dir = picked.dir || 1;
                    st.power = 100;
                } else {
                    st.unitIdx = 0;
                    st.dir = picked.dir || 1;
                    st.ease = picked.ease || 1;
                    st.tension = picked.tension || 100;
                    st.dur = picked.dur || 0.80;
                    st.stagger = (typeof picked.stagger === "number") ? picked.stagger : 48;
                    st.power = 100;
                }
            }
            syncAnimTabUI();
            startPreviewPlayback(5);
        });

        el.presetDesc.textContent = p.desc;
        el.selEase.value = String(st.ease);
        el.sldTension.value = String(st.tension);
        el.numTension.value = String(st.tension);
        el.sldDur.value = String(DATA.clampNum(st.dur, 0.10, 2.50));
        el.numDur.value = Number(st.dur).toFixed(2);
        el.sldStagger.value = String(st.stagger);
        el.numStagger.value = String(st.stagger);
        el.sldPower.value = String(st.power);
        el.numPower.value = String(st.power);
        el.selUnit.value = String(st.unitIdx + 1);
        el.selDir.value = String(st.dir);
        el.chkAutoDefaults.checked = !!st.autoDefaults;

        if (p.slot === "LOOP") {
            el.animApplyRow.classList.add("is-loop-preset");
            el.btnApplyIn.textContent = "Apply LOOP";
            el.btnApplyIn.className = "btn-primary btn-loop";
        } else {
            el.animApplyRow.classList.remove("is-loop-preset");
            el.btnApplyIn.textContent = "Apply IN";
            el.btnApplyIn.className = "btn-primary btn-in";
        }

        renderSpeedGraphStatic(st.ease, st.tension);
        updateSpeedGraphPlayhead();
    }

    function syncLoopTabUI() {
        var st = state.loopTab;
        var p = DATA.findPresetById(st.presetId) || DATA.LOOP_PRESETS[0];

        renderPresetList(el.loopPresetList, DATA.LOOP_PRESETS, p.id, function (picked) {
            st.presetId = picked.id;
            st.cycles = picked.cycles || 4;
            st.spread = (typeof picked.spread === "number") ? picked.spread : 0.45;
            st.power = 100;
            syncLoopTabUI();
            startPreviewPlayback(0);
        });

        el.loopPresetDesc.textContent = p.desc;
        el.chkLoopSync.checked = !!st.sync;
        el.selLoopUnit.value = String(st.unitIdx + 1);
        el.selLoopDir.value = String(st.dir);
        el.sldLoopCycles.value = String(st.cycles);
        el.numLoopCycles.value = String(st.cycles);
        el.sldLoopPower.value = String(st.power);
        el.numLoopPower.value = String(st.power);
        el.sldLoopSpread.value = Number(st.spread).toFixed(2);
        el.numLoopSpread.value = Number(st.spread).toFixed(2);
    }

    // -------------------------------------------------------------------------
    // Live AE Host Theme Sync (Adobe Spectrum / Starlette Pattern)
    // -------------------------------------------------------------------------

    function grayHex(v) {
        var c = DATA.clampNum(Math.round(v), 12, 92);
        var h = c.toString(16);
        if (h.length < 2) { h = "0" + h; }
        return "#" + h + h + h;
    }

    function syncAeTheme() {
        if (!hasCepBridge() || typeof window.__adobe_cep__.getHostEnvironment !== "function") {
            return;
        }
        try {
            var env = JSON.parse(window.__adobe_cep__.getHostEnvironment());
            var c = env && env.appSkinInfo && env.appSkinInfo.panelBackgroundColor && env.appSkinInfo.panelBackgroundColor.color;
            if (!c) { return; }
            var lum = (Number(c.red) + Number(c.green) + Number(c.blue)) / 3;
            var base = DATA.clampNum(Math.round(lum), 24, 62);
            var rs = document.documentElement.style;
            rs.setProperty("--ae-bg", grayHex(base));
            rs.setProperty("--ae-bg-deep", grayHex(base - 9));
            rs.setProperty("--ae-bg-canvas", grayHex(base - 14));
            rs.setProperty("--ae-surface", grayHex(base + 9));
            rs.setProperty("--ae-surface-hover", grayHex(base + 19));
            rs.setProperty("--ae-surface-active", grayHex(base - 4));
            rs.setProperty("--ae-border", grayHex(base + 21));
            rs.setProperty("--ae-border-strong", grayHex(base + 42));
            rs.setProperty("--ae-divider", grayHex(base + 13));
        } catch (eTheme) {}
    }

    // -------------------------------------------------------------------------
    // Live SVG Speed Graph Renderer (AE Graph Editor Style)
    // -------------------------------------------------------------------------

    function renderSpeedGraphStatic(easeMode, tensionPct) {
        var svg = el.speedGraphSvg;
        if (!svg) { return; }

        var w = 130;
        var h = 132;
        var padL = 9;
        var padR = 9;
        var padT = 10;
        var padB = 22;
        var plotW = w - padL - padR;
        var plotH = h - padT - padB;

        var steps = 56;
        var speeds = [];
        var vals = [];
        var maxSp = 0.25;
        var minSp = 0;
        var i;

        for (i = 0; i <= steps; i++) {
            var u = i / steps;
            var sp = DATA.evalEaseSpeed(u, easeMode, tensionPct);
            var vl = DATA.evalEase(u, easeMode, tensionPct);
            speeds.push(sp);
            vals.push(vl);
            if (sp > maxSp) { maxSp = sp; }
            if (sp < minSp) { minSp = sp; }
        }
        var spRange = Math.max(0.5, maxSp - minSp);
        var zeroY = padT + plotH - ((0 - minSp) / spRange) * plotH * 0.90 - plotH * 0.05;

        var gridLines = "";
        for (i = 1; i <= 3; i++) {
            var gx = (padL + plotW * (i * 0.25)).toFixed(1);
            var gy = (padT + plotH * (i * 0.25)).toFixed(1);
            gridLines += "<line x1='" + gx + "' y1='" + padT + "' x2='" + gx + "' y2='" + (padT + plotH) + "' stroke='#252525' stroke-width='1' />";
            gridLines += "<line x1='" + padL + "' y1='" + gy + "' x2='" + (padL + plotW) + "' y2='" + gy + "' stroke='#252525' stroke-width='1' />";
        }

        var zeroBaseline = (minSp < -0.05)
            ? ("<line x1='" + padL + "' y1='" + zeroY.toFixed(1) + "' x2='" + (padL + plotW) + "' y2='" + zeroY.toFixed(1) + "' stroke='#3a3a3a' stroke-width='1' />")
            : "";

        var valPts = [];
        var spPts = [];
        for (i = 0; i <= steps; i++) {
            var x = padL + (i / steps) * plotW;
            var vy = padT + plotH - DATA.clampNum(vals[i], -0.18, 1.28) * plotH * 0.84 - plotH * 0.07;
            var sy = padT + plotH - ((speeds[i] - minSp) / spRange) * plotH * 0.88 - plotH * 0.06;
            valPts.push(x.toFixed(1) + "," + vy.toFixed(1));
            spPts.push(x.toFixed(1) + "," + sy.toFixed(1));
        }

        svg.innerHTML =
            "<rect x='0' y='0' width='" + w + "' height='" + h + "' fill='var(--ae-bg-canvas, #151515)' />" +
            gridLines +
            zeroBaseline +
            "<polyline points='" + valPts.join(" ") + "' fill='none' stroke='#c99a32' stroke-width='1.45' stroke-dasharray='4 3' stroke-linecap='round' opacity='0.90' />" +
            "<polyline points='" + spPts.join(" ") + "' fill='none' stroke='#2d8ceb' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round' />" +
            "<line id='sgPlayLine' x1='" + padL + "' y1='" + padT + "' x2='" + padL + "' y2='" + (padT + plotH) + "' stroke='rgba(255,255,255,0.22)' stroke-width='1' />" +
            "<circle id='sgPlayDot' cx='" + padL + "' cy='" + (padT + plotH) + "' r='2.8' fill='#e8e8e8' stroke='#2d8ceb' stroke-width='1.2' />" +
            "<text x='8' y='" + (h - 6) + "' fill='#6fb4f7' font-size='8.5' font-family='Segoe UI, sans-serif' font-weight='600'>&mdash; Speed</text>" +
            "<text x='" + (w - 8) + "' y='" + (h - 6) + "' fill='#c99a32' font-size='8.5' font-family='Segoe UI, sans-serif' font-weight='600' text-anchor='end'>-- Curve</text>";

        state.graphPlayLine = document.getElementById("sgPlayLine");
        state.graphPlayDot = document.getElementById("sgPlayDot");
        state.graphMetric = {
            padL: padL,
            padT: padT,
            plotW: plotW,
            plotH: plotH,
            minSp: minSp,
            spRange: spRange,
            easeMode: easeMode,
            tensionPct: tensionPct
        };
    }

    function updateSpeedGraphPlayhead() {
        var gm = state.graphMetric;
        if (!gm || !state.graphPlayLine || !state.graphPlayDot) {
            return;
        }
        var ctx = getCurrentPreviewContext();
        var prog = DATA.clampNum(state.preview.progress, 0, 1);
        var px = gm.padL + prog * gm.plotW;
        var sp = DATA.evalEaseSpeed(prog, ctx.ease, ctx.tension);
        var py = gm.padT + gm.plotH - ((sp - gm.minSp) / gm.spRange) * gm.plotH * 0.88 - gm.plotH * 0.06;
        state.graphPlayLine.setAttribute("x1", px.toFixed(1));
        state.graphPlayLine.setAttribute("x2", px.toFixed(1));
        state.graphPlayDot.setAttribute("cx", px.toFixed(1));
        state.graphPlayDot.setAttribute("cy", DATA.clampNum(py, 4, gm.padT + gm.plotH + 4).toFixed(1));
    }

    // -------------------------------------------------------------------------
    // Live 60fps HTML5 Preview Engine ("Rakha Ganteng" in Poppins)
    // -------------------------------------------------------------------------

    function ensurePreviewTokensBuilt(ctx) {
        var unitData = DATA.computePreviewUnits(DATA.PREVIEW_SAMPLE_TEXT, ctx.unitIdx, ctx.preset.unitHint);
        var key = ctx.preset.id + "_" + unitData.basedOn + "_" + ctx.unitIdx;
        if (state.preview.tokensKey === key && state.preview.unitNodes.length === unitData.tokens.length) {
            return;
        }
        state.preview.tokensKey = key;
        state.preview.tokensMeta = unitData.tokens;
        state.preview.unitTotal = unitData.activeTotal;
        state.preview.unitNodes = [];
        el.previewText.innerHTML = "";

        var i;
        for (i = 0; i < unitData.tokens.length; i++) {
            var tok = unitData.tokens[i];
            var span = document.createElement("span");
            span.className = "pv-unit" + (tok.isSpace ? " pv-space" : "");
            span.textContent = tok.txt;
            el.previewText.appendChild(span);
            state.preview.unitNodes.push(span);
        }
    }

    function renderPreviewFrame() {
        var ctx = getCurrentPreviewContext();
        var preset = ctx.preset;
        var isLoop = ctx.isLoop;
        var isOut = (!isLoop && state.preview.mode === "OUT");
        var prog = DATA.clampNum(state.preview.progress, 0, 1);

        ensurePreviewTokensBuilt(ctx);

        // Badge, Stage Class, Progress Bar, Readout
        el.btnPrevIn.disabled = isLoop;
        el.btnPrevOut.disabled = isLoop;
        el.btnPrevIn.classList.toggle("active", !isLoop && !isOut);
        el.btnPrevOut.classList.toggle("active", !isLoop && isOut);

        el.previewPresetName.textContent = preset.name;
        el.previewStage.classList.toggle("has-matte", !!preset.autoMatte);
        el.previewStage.classList.toggle("mode-out", isOut);
        el.previewStage.classList.toggle("mode-loop", isLoop);

        if (isLoop) {
            el.previewBadge.textContent = "LOOP";
            el.previewBadge.className = "preview-badge mode-loop";
        } else if (isOut) {
            el.previewBadge.textContent = ctx.tabLabel + "  OUT";
            el.previewBadge.className = "preview-badge mode-out";
        } else {
            el.previewBadge.textContent = ctx.tabLabel + "  IN";
            el.previewBadge.className = "preview-badge mode-in";
        }

        el.previewProgressBar.style.transform = "scaleX(" + prog.toFixed(4) + ")";
        el.previewScrub.value = String(Math.round(prog * 1000));
        el.previewTime.textContent = (prog * ctx.dur).toFixed(2) + "s";

        var nodes = state.preview.unitNodes;
        var metas = state.preview.tokensMeta;
        var n = state.preview.unitTotal;
        var pwr = DATA.clampNum(ctx.power / 100, 0, 2);
        var stagFrac = DATA.clampNum(ctx.stagger / 100, 0, 0.95);
        var effStag = (n <= 1) ? 0 : (stagFrac * Math.min(1, (n - 1) / 3));
        var dur = Math.max(0.05, ctx.dur);
        var minUnit = Math.min(0.04, dur * 0.25);
        var maxSpan = Math.max(0, dur - minUnit);
        var span = Math.min(maxSpan, dur * effStag);
        var unitDur = Math.max(0.001, dur - span);

        var trackPx = 0;
        var i;

        for (i = 0; i < nodes.length; i++) {
            var spanEl = nodes[i];
            var meta = metas[i];
            if (meta.isSpace && !meta.isCharAll) {
                continue;
            }

            var ord = DATA.computeUnitOrd(meta.uIdx, n, ctx.dir, 1);
            var dx = 0;
            var dy = 0;
            var sx = 1;
            var sy = 1;
            var rotZ = 0;
            var rotX = 0;
            var skewX = 0;
            var alpha = 1;
            var blurPx = 0;
            var colorCss = "#f5f7fc";
            var shadowCss = "none";
            var glyphTxt = meta.txt;

            if (isLoop) {
                var lpId = preset.loopId || preset.id;
                var cyc = Math.max(1, Math.round(ctx.cycles));
                var uLoop = prog * cyc;
                var basePh = uLoop * Math.PI * 2;
                var denom = Math.max(5, Math.min(n, 28));
                var uPh = ord * Math.max(1, n - 1) * (ctx.spread * Math.PI * 2 / denom);
                var lH = (preset.height || 10) * 0.65 * pwr;
                var lTilt = (preset.tilt || 4) * pwr;
                var lSc = (preset.scale || 4) * 0.01 * pwr;

                if (lpId === 10 || lpId === 22) {
                    var br = Math.sin(basePh - uPh);
                    dy = -br * lH;
                    rotZ = Math.cos(basePh - uPh) * lTilt * 0.4;
                    sx = 1 + br * lSc * 0.55;
                    sy = sx;
                    var pw = preset.pulseWidth || 0.35;
                    var dP = uLoop - ord * Math.max(0.05, ctx.spread);
                    dP = dP - Math.floor(dP);
                    if (dP < pw) {
                        var shimmer = Math.pow(Math.sin((dP / pw) * Math.PI), 2);
                        var shGlow = (shimmer * 10 * pwr).toFixed(1);
                        colorCss = "rgb(255," + Math.round(252 - shimmer * 12) + "," + Math.round(255 - shimmer * 35) + ")";
                        shadowCss = "0 0 " + shGlow + "px rgba(255,244,205," + (shimmer * 0.65).toFixed(2) + ")";
                    }
                } else if (lpId === 20) {
                    var pwB = preset.pulseWidth || 0.30;
                    var dB = uLoop - ord * Math.max(0.05, ctx.spread);
                    dB = dB - Math.floor(dB);
                    if (dB < pwB) {
                        var tvB = dB / pwB;
                        dy = -Math.pow(Math.sin(tvB * Math.PI), 0.85) * lH;
                        var sq = Math.cos(tvB * Math.PI * 2) * Math.sin(tvB * Math.PI) * lSc * 0.7;
                        sx = 1 + sq;
                        sy = 1 - sq;
                        rotZ = ((meta.uIdx % 2 === 0) ? 1 : -1) * Math.sin(tvB * Math.PI) * lTilt * 0.6;
                    }
                } else if (lpId === 21) {
                    var pwP = preset.pulseWidth || 0.38;
                    var dPl = uLoop - ord * Math.max(0.05, ctx.spread);
                    dPl = dPl - Math.floor(dPl);
                    if (dPl < pwP) {
                        var tvP = Math.pow(Math.sin((dPl / pwP) * Math.PI), 1.5);
                        dy = -tvP * lH;
                        sx = 1 + tvP * lSc * 0.85;
                        sy = sx;
                        rotZ = ((meta.uIdx % 2 === 0) ? -1 : 1) * tvP * lTilt;
                    }
                } else if (lpId === 23) {
                    skewX = Math.sin(basePh - uPh) * lTilt * 0.85;
                    rotZ = Math.sin(basePh - uPh) * lTilt * 0.30;
                    dy = -Math.cos(basePh - uPh) * lH;
                    var scR = Math.cos(basePh - uPh) * lSc * 0.6;
                    sx = 1 + scR;
                    sy = 1 - scR;
                } else if (lpId === 24) {
                    var phW = meta.uIdx * 2.39996;
                    dy = -(Math.sin(basePh + phW) * 0.55 + Math.sin(basePh * 2 + phW * 1.7) * 0.30 + Math.cos(basePh * 3 + phW * 2.3) * 0.15) * lH;
                    rotZ = (Math.cos(basePh + phW * 1.3) * 0.60 + Math.sin(basePh * 2 + phW * 2.1) * 0.40) * lTilt;
                    var scW = (Math.sin(basePh + phW * 0.8 + 1.2) * 0.65 + Math.cos(basePh * 2 + phW * 1.5) * 0.35) * lSc;
                    sx = 1 + scW;
                    sy = 1 + scW;
                } else {
                    dy = -Math.sin(basePh - uPh) * lH;
                    rotZ = Math.cos(basePh - uPh) * lTilt;
                    var scG = Math.sin(basePh - uPh - 0.5) * lSc * 0.55;
                    sx = 1 - scG;
                    sy = 1 + scG;
                }
            } else {
                var timeSec = prog * dur;
                var localT = DATA.clampNum((timeSec - ord * span) / unitDur, 0, 1);

                if (preset.isTypewriter) {
                    var eTw = isOut ? ((localT > 0.99) ? 1 : 0) : ((localT > 0.01) ? 1 : 0);
                    alpha = isOut ? (1 - eTw) : eTw;
                } else {
                    var opLead = (typeof preset.opacityLead === "number") ? preset.opacityLead : 1.0;
                    var optLead = (typeof preset.blurLead === "number") ? preset.blurLead : 1.0;
                    var tOp = isOut
                        ? DATA.clampNum((localT - (1 - opLead)) / opLead, 0, 1)
                        : DATA.clampNum(localT / opLead, 0, 1);
                    var tOpt = isOut
                        ? DATA.clampNum((localT - (1 - optLead)) / optLead, 0, 1)
                        : DATA.clampNum(localT / optLead, 0, 1);

                    var eMot = isOut
                        ? (1 - DATA.evalEase(1 - localT, ctx.ease, ctx.tension))
                        : DATA.evalEase(localT, ctx.ease, ctx.tension);
                    var eOp = isOut
                        ? (1 - DATA.evalEase(1 - tOp, ctx.ease, ctx.tension))
                        : DATA.evalEase(tOp, ctx.ease, ctx.tension);
                    var eOpt = isOut
                        ? (1 - DATA.evalEase(1 - tOpt, ctx.ease, ctx.tension))
                        : DATA.evalEase(tOpt, ctx.ease, ctx.tension);

                    var facM = isOut ? eMot : (1 - eMot);
                    var facO = isOut ? DATA.clampNum(eOp, 0, 1) : (1 - DATA.clampNum(eOp, 0, 1));
                    var facOpt = isOut ? DATA.clampNum(eOpt, 0, 1) : (1 - DATA.clampNum(eOpt, 0, 1));
                    var sign = isOut ? -1 : 1;

                    if (preset.px) {
                        dx = preset.px * 0.55 * sign * facM * pwr;
                    }
                    if (preset.py) {
                        var pyP = preset.pyFontMult ? Math.round(28 * preset.pyFontMult) : preset.py;
                        var pyScale = preset.autoMatte ? 1.05 : 0.55;
                        dy = pyP * pyScale * sign * facM * pwr;
                    }
                    if (typeof preset.sc === "number") {
                        var scUnit = 1 + ((preset.sc - 100) / 100) * facM * pwr;
                        sx = Math.max(0, scUnit);
                        sy = Math.max(0, scUnit);
                    }
                    if (preset.rot) {
                        rotZ = preset.rot * sign * facM * pwr;
                    }
                    if (preset.rotX) {
                        rotX = preset.rotX * sign * facM * pwr;
                    }
                    if (preset.skew) {
                        skewX = preset.skew * sign * facM * pwr;
                    }
                    if (preset.track && i === 0) {
                        trackPx = preset.track * 0.42 * facM * pwr;
                    }
                    if (typeof preset.op === "number") {
                        alpha = DATA.clampNum(1 - facO, 0, 1);
                    }
                    if (preset.blur) {
                        blurPx = Math.max(0, preset.blur * 0.34 * facOpt * pwr);
                    }
                    if (preset.accentColor) {
                        var ac = preset.accentColor;
                        var rC = Math.round((0.96 + (ac[0] - 0.96) * facOpt) * 255);
                        var gC = Math.round((0.97 + (ac[1] - 0.97) * facOpt) * 255);
                        var bC = Math.round((0.99 + (ac[2] - 0.99) * facOpt) * 255);
                        colorCss = "rgb(" + rC + "," + gC + "," + bC + ")";
                    }
                    if (preset.glow) {
                        var tg = prog;
                        var glowEnv = (tg <= 0 || tg >= 1) ? 0 : Math.pow(Math.sin(tg * Math.PI), 0.75);
                        if (glowEnv > 0.02) {
                            var r1 = (glowEnv * 14 * pwr).toFixed(1);
                            var r2 = (glowEnv * 28 * pwr).toFixed(1);
                            shadowCss = "0 0 " + r1 + "px rgba(56,166,255," + (glowEnv * 0.88).toFixed(2) + "), 0 0 " + r2 + "px rgba(80,185,255," + (glowEnv * 0.55).toFixed(2) + ")";
                        }
                    }
                    if (preset.charOff && facOpt > 0.04 && !meta.isSpace) {
                        var scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
                        var step = Math.floor(facOpt * preset.charOff + meta.uIdx * 3);
                        glyphTxt = scrambleChars.charAt(Math.abs(step) % scrambleChars.length);
                    }
                }
            }

            if (spanEl.textContent !== glyphTxt) {
                spanEl.textContent = glyphTxt;
            }
            spanEl.style.opacity = alpha.toFixed(3);
            spanEl.style.filter = (blurPx > 0.08) ? ("blur(" + blurPx.toFixed(2) + "px)") : "none";
            spanEl.style.color = colorCss;
            spanEl.style.textShadow = shadowCss;

            var tr = "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0px)";
            if (Math.abs(rotX) > 0.05) {
                tr += " rotateX(" + rotX.toFixed(2) + "deg)";
            }
            if (Math.abs(rotZ) > 0.05) {
                tr += " rotateZ(" + rotZ.toFixed(2) + "deg)";
            }
            if (Math.abs(skewX) > 0.05) {
                tr += " skewX(" + skewX.toFixed(2) + "deg)";
            }
            if (Math.abs(sx - 1) > 0.002 || Math.abs(sy - 1) > 0.002) {
                tr += " scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
            }
            spanEl.style.transform = tr;
        }

        el.previewText.style.letterSpacing = (Math.abs(trackPx) > 0.05) ? (trackPx.toFixed(2) + "px") : "0px";
        updateSpeedGraphPlayhead();
    }

    function stopPreviewPlayback() {
        if (state.preview.rafId !== null) {
            window.cancelAnimationFrame(state.preview.rafId);
            state.preview.rafId = null;
        }
        state.preview.isPlaying = false;
        state.preview.autoLoopsLeft = 0;
        el.btnPlay.textContent = "Play";
        el.btnPlay.classList.remove("playing");
    }

    function previewTick(nowMs) {
        if (!state.preview.isPlaying) {
            state.preview.rafId = null;
            return;
        }
        if (document.hidden) {
            state.preview.lastTimeMs = nowMs;
            state.preview.rafId = window.requestAnimationFrame(previewTick);
            return;
        }

        var dt = Math.min(0.06, Math.max(0.001, (nowMs - state.preview.lastTimeMs) / 1000));
        state.preview.lastTimeMs = nowMs;

        var ctx = getCurrentPreviewContext();
        var cycleDur = ctx.isLoop ? 2.4 : Math.max(0.16, ctx.dur);

        if (state.preview.holdTimer > 0) {
            state.preview.holdTimer -= dt;
            if (state.preview.holdTimer <= 0) {
                state.preview.progress = 0;
            }
        } else {
            state.preview.progress += dt / cycleDur;
            if (state.preview.progress >= 1.0) {
                if (state.preview.autoLoopsLeft > 0) {
                    state.preview.autoLoopsLeft--;
                    if (state.preview.autoLoopsLeft === 0) {
                        state.preview.progress = ctx.isLoop ? 0 : 1.0;
                        renderPreviewFrame();
                        stopPreviewPlayback();
                        return;
                    }
                }
                state.preview.progress = ctx.isLoop ? (state.preview.progress - 1.0) : 1.0;
                if (!ctx.isLoop) {
                    state.preview.holdTimer = 0.55;
                }
            }
        }

        renderPreviewFrame();
        state.preview.rafId = window.requestAnimationFrame(previewTick);
    }

    function startPreviewPlayback(loopsCount) {
        if (state.preview.rafId !== null) {
            window.cancelAnimationFrame(state.preview.rafId);
            state.preview.rafId = null;
        }
        state.preview.autoLoopsLeft = (typeof loopsCount === "number") ? loopsCount : 0;
        state.preview.isPlaying = true;
        state.preview.progress = 0;
        state.preview.holdTimer = 0;
        state.preview.lastTimeMs = performance.now();
        el.btnPlay.textContent = "Pause";
        el.btnPlay.classList.add("playing");
        renderPreviewFrame();
        state.preview.rafId = window.requestAnimationFrame(previewTick);
    }

    // -------------------------------------------------------------------------
    // Node.js 1-Click GitHub Auto-Updater
    // -------------------------------------------------------------------------

    function fetchHttpsText(url) {
        return new Promise(function (resolve, reject) {
            if (!httpsMod) {
                reject(new Error("Node.js HTTPS module is unavailable in this runtime."));
                return;
            }
            if (String(url).indexOf(DATA.REPO_RAW_BASE) !== 0) {
                reject(new Error("Blocked unofficial URL: " + url));
                return;
            }
            var sep = (url.indexOf("?") < 0) ? "?" : "&";
            var busted = url + sep + "t=" + Date.now();
            var req = httpsMod.get(busted, {
                timeout: 10000,
                headers: { "User-Agent": "TypeDeck-CEP/" + DATA.APP_VERSION }
            }, function (res) {
                if (res.statusCode !== 200) {
                    res.resume();
                    reject(new Error("HTTP " + res.statusCode + " fetching " + url));
                    return;
                }
                var chunks = [];
                res.setEncoding("utf8");
                res.on("data", function (c) { chunks.push(c); });
                res.on("end", function () { resolve(chunks.join("")); });
            });
            req.on("timeout", function () {
                req.destroy(new Error("Request timed out contacting GitHub."));
            });
            req.on("error", function (err) {
                reject(err);
            });
        });
    }

    function checkForUpdates(silentMode) {
        if (!httpsMod) {
            var noNodeMsg = "Node.js runtime unavailable. Open inside AE 2024+ with --enable-nodejs.";
            if (!silentMode) {
                el.updStatusText.textContent = noNodeMsg;
                setStatus("warn", noNodeMsg);
            }
            return Promise.resolve({ ok: false });
        }
        if (!silentMode) {
            el.updStatusText.textContent = "Checking GitHub for updates...";
        }

        return fetchHttpsText(DATA.VERSION_URL).then(function (rawJson) {
            var parsed;
            try {
                parsed = JSON.parse(rawJson);
            } catch (eJson) {
                throw new Error("Invalid version.json returned from GitHub.");
            }
            var valRes = DATA.validateUpdateManifest(parsed, DATA.APP_VERSION);
            if (!valRes.ok) {
                throw new Error(valRes.reason);
            }
            try {
                localStorage.setItem(STORAGE_LAST_CHECK, String(Date.now()));
            } catch (eLS) {}

            if (valRes.hasUpdate) {
                state.pendingUpdate = valRes;
                el.btnUpdateNow.disabled = false;
                el.updateBadgeDot.classList.remove("hidden");
                el.updStatusText.textContent = "Update v" + valRes.remoteVersion + " is available!";
                if (valRes.changelog) {
                    el.updChangelog.textContent = valRes.changelog;
                    el.updChangelog.classList.remove("hidden");
                }
                setStatus("ok", "TypeDeck v" + valRes.remoteVersion + " available! Open Tools -> Update Now.");
            } else {
                state.pendingUpdate = null;
                el.btnUpdateNow.disabled = true;
                el.updateBadgeDot.classList.add("hidden");
                el.updStatusText.textContent = "Up to date (v" + DATA.APP_VERSION + ").";
                el.updChangelog.classList.add("hidden");
                if (!silentMode) {
                    setStatus("ok", "TypeDeck v" + DATA.APP_VERSION + " is up to date.");
                }
            }
            return valRes;
        }).catch(function (err) {
            state.pendingUpdate = null;
            el.btnUpdateNow.disabled = true;
            if (!silentMode) {
                var msg = "Update check failed: " + (err && err.message ? err.message : String(err));
                el.updStatusText.textContent = msg;
                setStatus("err", msg);
            }
            return { ok: false };
        });
    }

    function installPendingUpdate() {
        var upd = state.pendingUpdate;
        if (!upd || !upd.hasUpdate) {
            return;
        }
        if (!fsMod || !pathMod || !httpsMod) {
            setStatus("err", "File system access unavailable for auto-update.");
            return;
        }
        var extRoot = getExtensionRoot();
        if (!extRoot) {
            setStatus("err", "Extension directory not resolved.");
            return;
        }

        el.btnUpdateNow.disabled = true;
        el.updStatusText.textContent = "Downloading v" + upd.remoteVersion + " (" + upd.files.length + " files)...";

        var payloads = {};
        var downloads = upd.files.map(function (f) {
            return fetchHttpsText(f.url).then(function (body) {
                if (!DATA.isValidDownloadedPayload(f.relPath, body)) {
                    throw new Error("Validation failed for downloaded file: " + f.relPath);
                }
                payloads[f.relPath] = body;
            });
        });

        Promise.all(downloads).then(function () {
            var i;
            for (i = 0; i < upd.files.length; i++) {
                var rel = upd.files[i].relPath;
                var dest = pathMod.join(extRoot, rel);
                var dir = pathMod.dirname(dest);
                if (!fsMod.existsSync(dir)) {
                    fsMod.mkdirSync(dir, { recursive: true });
                }
                if (fsMod.existsSync(dest)) {
                    try {
                        fsMod.copyFileSync(dest, dest + ".bak");
                    } catch (eBak) {}
                }
                fsMod.writeFileSync(dest, payloads[rel], "utf8");
            }
            return ensureHostLoaded(true);
        }).then(function () {
            setStatus("ok", "Updated to v" + upd.remoteVersion + "! Reloading panel...");
            el.updStatusText.textContent = "Updated to v" + upd.remoteVersion + "! Reloading panel...";
            window.setTimeout(function () {
                window.location.reload();
            }, 450);
        }).catch(function (err) {
            el.btnUpdateNow.disabled = false;
            var msg = "Update failed: " + (err && err.message ? err.message : String(err));
            el.updStatusText.textContent = msg;
            setStatus("err", msg);
        });
    }

    // -------------------------------------------------------------------------
    // Tab Switching & Slider Binding
    // -------------------------------------------------------------------------

    function switchTab(tabName) {
        state.activeTab = tabName;

        el.tabBtnApple.classList.toggle("active", tabName === "Apple");
        el.tabBtnInOut.classList.toggle("active", tabName === "INOUT");
        el.tabBtnLoop.classList.toggle("active", tabName === "LOOP");
        el.tabBtnTools.classList.toggle("active", tabName === "Tools");

        el.panelAnim.classList.toggle("active", tabName === "Apple" || tabName === "INOUT");
        el.panelLoop.classList.toggle("active", tabName === "LOOP");
        el.panelTools.classList.toggle("active", tabName === "Tools");

        if (tabName === "Apple" || tabName === "INOUT") {
            syncAnimTabUI();
            renderPreviewFrame();
        } else if (tabName === "LOOP") {
            syncLoopTabUI();
            renderPreviewFrame();
        }
    }

    function bindSliderPair(sldEl, numEl, opts, onChangeVal) {
        var minV = opts.min;
        var maxV = opts.max;
        var isInt = !!opts.isInt;

        function norm(raw) {
            var v = parseFloat(String(raw).replace(",", "."));
            if (isNaN(v)) { v = minV; }
            v = DATA.clampNum(v, minV, maxV);
            return isInt ? Math.round(v) : DATA.round2(v);
        }

        sldEl.addEventListener("input", function () {
            var v = norm(sldEl.value);
            numEl.value = isInt ? String(v) : v.toFixed(2);
            onChangeVal(v, false);
        });

        sldEl.addEventListener("change", function () {
            var v = norm(sldEl.value);
            numEl.value = isInt ? String(v) : v.toFixed(2);
            onChangeVal(v, true);
        });

        numEl.addEventListener("change", function () {
            var v = norm(numEl.value);
            numEl.value = isInt ? String(v) : v.toFixed(2);
            sldEl.value = String(DATA.clampNum(v, parseFloat(sldEl.min), parseFloat(sldEl.max)));
            onChangeVal(v, true);
        });
    }

    function reportHostResult(res) {
        if (!res) {
            setStatus("err", "No response from After Effects.");
            return;
        }
        if (res.standalone) {
            setStatus("warn", res.message);
            return;
        }
        setStatus(res.ok ? "ok" : "warn", res.message || (res.ok ? "Done." : "Operation did not apply."));
    }

    // -------------------------------------------------------------------------
    // Event Wiring
    // -------------------------------------------------------------------------

    function init() {
        syncAeTheme();
        if (hasCepBridge() && typeof window.__adobe_cep__.addEventListener === "function") {
            try {
                window.__adobe_cep__.addEventListener("com.adobe.csxs.events.ThemeColorChanged", syncAeTheme);
            } catch (eThemeEvt) {}
        }
        registerLocalPoppinsFont();

        populateSelect(el.selEase, DATA.EASE_OPTIONS);
        populateSelect(el.selUnit, DATA.UNIT_OPTIONS);
        populateSelect(el.selDir, DATA.DIR_OPTIONS);
        populateSelect(el.selLoopUnit, DATA.UNIT_OPTIONS);
        populateSelect(el.selLoopDir, DATA.DIR_OPTIONS);

        // Restore persistent checkboxes (Auto-Reset ALL defaults to ON)
        try {
            var savedRst = localStorage.getItem(STORAGE_AUTO_RESET);
            el.chkAutoResetAll.checked = (savedRst === null) ? true : (savedRst === "1");
            var savedChkUpd = localStorage.getItem(STORAGE_AUTO_CHECK);
            el.chkAutoCheckUpd.checked = (savedChkUpd === null) ? true : (savedChkUpd === "1");
        } catch (eLS) {
            el.chkAutoResetAll.checked = true;
            el.chkAutoCheckUpd.checked = true;
        }

        el.chkAutoResetAll.addEventListener("change", function () {
            try {
                localStorage.setItem(STORAGE_AUTO_RESET, el.chkAutoResetAll.checked ? "1" : "0");
            } catch (e) {}
        });

        el.chkAutoCheckUpd.addEventListener("change", function () {
            try {
                localStorage.setItem(STORAGE_AUTO_CHECK, el.chkAutoCheckUpd.checked ? "1" : "0");
            } catch (e) {}
        });

        el.btnVersionPill.addEventListener("click", function () {
            switchTab("Tools");
        });

        el.tabBtnApple.addEventListener("click", function () { switchTab("Apple"); });
        el.tabBtnInOut.addEventListener("click", function () { switchTab("INOUT"); });
        el.tabBtnLoop.addEventListener("click", function () { switchTab("LOOP"); });
        el.tabBtnTools.addEventListener("click", function () { switchTab("Tools"); });

        // Preview Controls
        el.btnPlay.addEventListener("click", function () {
            if (state.preview.isPlaying) {
                stopPreviewPlayback();
                renderPreviewFrame();
            } else {
                startPreviewPlayback(0);
            }
        });

        el.btnPrevIn.addEventListener("click", function () {
            state.preview.mode = "IN";
            startPreviewPlayback(4);
        });

        el.btnPrevOut.addEventListener("click", function () {
            state.preview.mode = "OUT";
            startPreviewPlayback(4);
        });

        el.previewScrub.addEventListener("input", function () {
            if (state.preview.isPlaying) {
                stopPreviewPlayback();
            }
            state.preview.progress = DATA.clampNum(parseFloat(el.previewScrub.value) / 1000, 0, 1);
            renderPreviewFrame();
        });

        // Anim Tab Controls
        function activeAnimState() {
            return state.animTabs[(state.activeTab === "INOUT") ? "INOUT" : "Apple"];
        }

        el.selEase.addEventListener("change", function () {
            var st = activeAnimState();
            st.ease = parseInt(el.selEase.value, 10) || 1;
            renderSpeedGraphStatic(st.ease, st.tension);
            startPreviewPlayback(4);
        });

        bindSliderPair(el.sldTension, el.numTension, { min: 25, max: 150, isInt: true }, function (v, fin) {
            var st = activeAnimState();
            st.tension = v;
            renderSpeedGraphStatic(st.ease, st.tension);
            if (fin) { startPreviewPlayback(4); } else { renderPreviewFrame(); }
        });

        bindSliderPair(el.sldDur, el.numDur, { min: 0.05, max: 10, isInt: false }, function (v, fin) {
            var st = activeAnimState();
            st.dur = v;
            if (fin) { startPreviewPlayback(4); } else { renderPreviewFrame(); }
        });

        bindSliderPair(el.sldStagger, el.numStagger, { min: 0, max: 95, isInt: true }, function (v, fin) {
            var st = activeAnimState();
            st.stagger = v;
            if (fin) { startPreviewPlayback(4); } else { renderPreviewFrame(); }
        });

        bindSliderPair(el.sldPower, el.numPower, { min: 0, max: 200, isInt: true }, function (v, fin) {
            var st = activeAnimState();
            st.power = v;
            if (fin) { startPreviewPlayback(4); } else { renderPreviewFrame(); }
        });

        el.selUnit.addEventListener("change", function () {
            activeAnimState().unitIdx = Math.max(0, (parseInt(el.selUnit.value, 10) || 1) - 1);
            startPreviewPlayback(4);
        });

        el.selDir.addEventListener("change", function () {
            activeAnimState().dir = parseInt(el.selDir.value, 10) || 1;
            startPreviewPlayback(4);
        });

        el.chkAutoDefaults.addEventListener("change", function () {
            activeAnimState().autoDefaults = el.chkAutoDefaults.checked;
        });

        el.btnReadLayer.addEventListener("click", function () {
            callHost("readLayer", "INOUT").then(function (res) {
                reportHostResult(res);
                if (res && res.ok && res.data) {
                    var st = activeAnimState();
                    st.dur = res.data.dur;
                    st.ease = res.data.ease;
                    st.tension = res.data.tension;
                    st.stagger = res.data.stagger;
                    st.dir = res.data.dir;
                    st.power = res.data.power;
                    syncAnimTabUI();
                    startPreviewPlayback(4);
                }
            });
        });

        el.btnUpdateSelected.addEventListener("click", function () {
            var st = activeAnimState();
            callHost("updateSelected", {
                tabGroup: "INOUT",
                dur: st.dur,
                ease: st.ease,
                tension: st.tension,
                stagger: st.stagger,
                dir: st.dir,
                power: st.power
            }).then(reportHostResult);
        });

        function applyCurrentAnimPreset(mode) {
            var st = activeAnimState();
            var p = DATA.findPresetById(st.presetId) || getActiveAnimPresetList()[0];
            callHost("applyPreset", {
                presetId: p.id,
                mode: (p.slot === "LOOP") ? "LOOP" : mode,
                dur: st.dur,
                ease: st.ease,
                tension: st.tension,
                stagger: st.stagger,
                dir: st.dir,
                power: st.power,
                unitIdx: st.unitIdx,
                autoResetAll: el.chkAutoResetAll.checked
            }).then(reportHostResult);
        }

        el.btnApplyIn.addEventListener("click", function () { applyCurrentAnimPreset("IN"); });
        el.btnApplyOut.addEventListener("click", function () { applyCurrentAnimPreset("OUT"); });
        el.btnApplyBoth.addEventListener("click", function () { applyCurrentAnimPreset("INOUT"); });

        // LOOP Tab Controls
        el.chkLoopSync.addEventListener("change", function () {
            state.loopTab.sync = el.chkLoopSync.checked;
        });
        el.selLoopUnit.addEventListener("change", function () {
            state.loopTab.unitIdx = Math.max(0, (parseInt(el.selLoopUnit.value, 10) || 1) - 1);
            startPreviewPlayback(0);
        });
        el.selLoopDir.addEventListener("change", function () {
            state.loopTab.dir = parseInt(el.selLoopDir.value, 10) || 1;
            startPreviewPlayback(0);
        });

        bindSliderPair(el.sldLoopCycles, el.numLoopCycles, { min: 1, max: 16, isInt: true }, function (v) {
            state.loopTab.cycles = v;
            renderPreviewFrame();
        });
        bindSliderPair(el.sldLoopPower, el.numLoopPower, { min: 0, max: 200, isInt: true }, function (v) {
            state.loopTab.power = v;
            renderPreviewFrame();
        });
        bindSliderPair(el.sldLoopSpread, el.numLoopSpread, { min: 0.00, max: 1.50, isInt: false }, function (v) {
            state.loopTab.spread = v;
            renderPreviewFrame();
        });

        el.btnReadLoop.addEventListener("click", function () {
            callHost("readLayer", "LOOP").then(function (res) {
                reportHostResult(res);
                if (res && res.ok && res.data) {
                    state.loopTab.sync = !!res.data.sync;
                    state.loopTab.cycles = res.data.cycles;
                    state.loopTab.power = res.data.power;
                    state.loopTab.spread = res.data.spread;
                    state.loopTab.dir = res.data.dir;
                    syncLoopTabUI();
                    startPreviewPlayback(0);
                }
            });
        });

        el.btnUpdateLoop.addEventListener("click", function () {
            var lt = state.loopTab;
            callHost("updateSelected", {
                tabGroup: "LOOP",
                sync: lt.sync,
                cycles: lt.cycles,
                power: lt.power,
                dir: lt.dir,
                spread: lt.spread
            }).then(reportHostResult);
        });

        el.btnApplyLoop.addEventListener("click", function () {
            var lt = state.loopTab;
            callHost("applyLoop", {
                presetId: lt.presetId,
                sync: lt.sync,
                cycles: lt.cycles,
                power: lt.power,
                unitIdx: lt.unitIdx,
                dir: lt.dir,
                spread: lt.spread,
                autoResetAll: el.chkAutoResetAll.checked
            }).then(reportHostResult);
        });

        // Tools Tab Controls
        el.btnToolCenterAnchor.addEventListener("click", function () { callHost("runTool", "centerAnchor").then(reportHostResult); });
        el.btnToolMotionBlur.addEventListener("click", function () { callHost("runTool", "motionBlur").then(reportHostResult); });
        el.btnToolSplitLines.addEventListener("click", function () { callHost("runTool", "splitLines").then(reportHostResult); });
        el.btnToolSplitWords.addEventListener("click", function () { callHost("runTool", "splitWords").then(reportHostResult); });
        el.btnToolToggleMatte.addEventListener("click", function () { callHost("runTool", "toggleMatte").then(reportHostResult); });
        el.btnToolAddMarkers.addEventListener("click", function () { callHost("runTool", "addMarkers").then(reportHostResult); });

        el.btnCheckUpdate.addEventListener("click", function () { checkForUpdates(false); });
        el.btnUpdateNow.addEventListener("click", installPendingUpdate);

        // Pinned Front Reset Bar
        el.btnResetIn.addEventListener("click", function () { callHost("resetSlot", "IN").then(reportHostResult); });
        el.btnResetLoop.addEventListener("click", function () { callHost("resetSlot", "LOOP").then(reportHostResult); });
        el.btnResetOut.addEventListener("click", function () { callHost("resetSlot", "OUT").then(reportHostResult); });
        el.btnResetAll.addEventListener("click", function () { callHost("resetSlot", "ALL").then(reportHostResult); });

        // Initialize UI & Start 60fps Demo Playback
        el.versionLabel.textContent = "v" + DATA.APP_VERSION;
        switchTab("Apple");
        startPreviewPlayback(4);

        // Eagerly prime host engine in AE
        if (hasCepBridge()) {
            ensureHostLoaded(false);
        }

        // Silent 24h update check
        try {
            if (el.chkAutoCheckUpd.checked && httpsMod) {
                var lastMs = parseInt(localStorage.getItem(STORAGE_LAST_CHECK) || "0", 10) || 0;
                if ((Date.now() - lastMs) >= CHECK_INTERVAL_MS) {
                    checkForUpdates(true);
                }
            }
        } catch (eAuto) {}
    }

    try {
        init();
    } catch (eInit) {
        setStatus("err", "Startup error: " + (eInit && eInit.message ? eInit.message : String(eInit)));
    }
})();
