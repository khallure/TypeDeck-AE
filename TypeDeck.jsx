/*
 * TypeDeck.jsx (v1.1.0)
 * Dockable Kinetic Typography, Apple-Style Reveal & Seamless Loop Preset Deck for After Effects
 * Repository: https://github.com/khallure/TypeDeck-AE
 *
 * Architecture & Compatibility:
 *  - Strict ES3 ExtendScript (runs as Window palette or ScriptUI Panel)
 *  - Expressions run identically in AE JavaScript & Legacy ExtendScript engines
 *  - Stackable 3-slot non-destructive system: [TD-IN], [TD-LOOP], [TD-OUT]
 *  - Universal adaptive timing & wavelength for 1-char headlines to multi-line paragraphs
 *  - Built-in 1-click GitHub Auto-Updater (via version.json manifest)
 */

(function (thisObj) {
    var SCRIPT_NAME = "TypeDeck";
    var SCRIPT_VERSION = "1.1.0";
    var REPO_RAW_BASE = "https://raw.githubusercontent.com/khallure/TypeDeck-AE/main/";
    var VERSION_URL = REPO_RAW_BASE + "version.json";
    var DEFAULT_DOWNLOAD_URL = REPO_RAW_BASE + "TypeDeck.jsx";
    var SETTINGS_SECTION = "TypeDeck";
    var CHECK_INTERVAL_MS = 86400000;
    var TRANSFORM_MARKER = "// [TYPEDECK_TRANSFORM]";
    var MATTE_MARKER = "// [TYPEDECK_MATTE]";
    var MATTE_PREFIX = "[TD-MATTE] ";

    var SLOT_CFG = {
        IN: {
            animPrefix: "[TD-IN] ",
            effectPrefix: "TD IN - ",
            markerTag: "IN"
        },
        LOOP: {
            animPrefix: "[TD-LOOP] ",
            effectPrefix: "TD LOOP - ",
            markerTag: "LOOP"
        },
        OUT: {
            animPrefix: "[TD-OUT] ",
            effectPrefix: "TD OUT - ",
            markerTag: "OUT"
        }
    };

    var UNIT_OPTIONS = [
        "Auto (Smart)",
        "Chars (excl. spaces)",
        "Chars (all)",
        "Words",
        "Lines"
    ];

    var DIR_OPTIONS = [
        "1. Forward",
        "2. Reverse",
        "3. Center Out",
        "4. Edges In",
        "5. Random",
        "6. All Together"
    ];

    var EASE_OPTIONS = [
        "1. Apple Spring",
        "2. Apple Expo Out",
        "3. Smooth Cubic",
        "4. Silky In-Out",
        "5. Overshoot (Back)",
        "6. Elastic Pop",
        "7. Linear"
    ];

    var APPLE_PRESETS = [
        {
            id: 1,
            name: "Keynote Blur & Focus",
            desc: "Signature Apple reveal: blur halus + tracking rapat + scale settle",
            slot: "INOUT",
            dur: 0.85,
            stagger: 55,
            ease: 2,
            dir: 1,
            unitHint: "auto",
            blur: 20,
            track: 22,
            sc: 106,
            op: 0
        },
        {
            id: 2,
            name: "Apple Spring Rise",
            desc: "Naik elastis pakai kurva spring kalibrasi Apple motion + blur ringan",
            slot: "INOUT",
            dur: 0.75,
            stagger: 50,
            ease: 1,
            dir: 1,
            unitHint: "auto",
            py: 42,
            blur: 8,
            op: 0
        },
        {
            id: 3,
            name: "Masked Line Slide (Auto Matte)",
            desc: "Geser bersih keluar dari batas kotak Alpha Matte otomatis per baris",
            slot: "INOUT",
            dur: 0.80,
            stagger: 60,
            ease: 2,
            dir: 1,
            unitHint: "line",
            pyFontMult: 1.25,
            py: 75,
            op: 0,
            autoMatte: true
        },
        {
            id: 4,
            name: "Pro Product Slam",
            desc: "Hentakan cepat scale-down + motion blur ala judul hardware Pro",
            slot: "INOUT",
            dur: 0.45,
            stagger: 25,
            ease: 2,
            dir: 1,
            unitHint: "word",
            sc: 148,
            blur: 22,
            op: 0
        },
        {
            id: 5,
            name: "Center Split Reveal",
            desc: "Muncul simetris dari tengah ke luar dengan tracking & blur elegan",
            slot: "INOUT",
            dur: 0.85,
            stagger: 65,
            ease: 2,
            dir: 3,
            unitHint: "auto",
            track: 26,
            sc: 92,
            blur: 14,
            op: 0
        },
        {
            id: 6,
            name: "Don't Blink Kinetic Pop",
            desc: "Pop super cepat & snappy untuk cut berirama musik ala iklan Don't Blink",
            slot: "INOUT",
            dur: 0.30,
            stagger: 20,
            ease: 1,
            dir: 1,
            unitHint: "word",
            sc: 86,
            py: 18,
            op: 0
        },
        {
            id: 7,
            name: "Keynote Subtle Drift [LOOP]",
            desc: "Napas ambient sangat halus (scale + tracking + float) untuk layer statis",
            slot: "LOOP",
            loopId: 7,
            cycles: 1,
            spread: 0.45,
            dir: 1,
            unitHint: "auto",
            height: 4,
            tilt: 0,
            scale: 3,
            track: 4,
            hasPulse: false,
            pulseWidth: 0.35,
            alignY: -30
        }
    ];

    var INOUT_PRESETS = [
        {
            id: 8,
            name: "Slide Up & Fade",
            desc: "Klasik bersih: meluncur naik dari bawah dengan fade smooth",
            slot: "INOUT",
            dur: 0.70,
            stagger: 55,
            ease: 3,
            dir: 1,
            unitHint: "auto",
            py: 50,
            op: 0
        },
        {
            id: 9,
            name: "Overshoot Pop",
            desc: "Pop-in membesar melewati 100% lalu memantul pas di posisi akhir",
            slot: "INOUT",
            dur: 0.75,
            stagger: 55,
            ease: 5,
            dir: 1,
            unitHint: "auto",
            sc: 0,
            py: 24,
            op: 0
        },
        {
            id: 10,
            name: "Elastic Drop & Tilt",
            desc: "Jatuh dari atas dengan ayunan rotasi kenyal & pantulan elastis",
            slot: "INOUT",
            dur: 0.95,
            stagger: 55,
            ease: 6,
            dir: 1,
            unitHint: "auto",
            py: -70,
            rot: 14,
            op: 0
        },
        {
            id: 11,
            name: "Tracking Expand & Blur",
            desc: "Spasi huruf lebar merapat perlahan sambil fokus (cinematic title)",
            slot: "INOUT",
            dur: 1.00,
            stagger: 45,
            ease: 4,
            dir: 1,
            unitHint: "auto",
            track: 35,
            blur: 18,
            op: 0
        },
        {
            id: 12,
            name: "3D Flip Cascade",
            desc: "Mengaktifkan Per-Character 3D dan memutar huruf pada sumbu X",
            slot: "INOUT",
            dur: 0.85,
            stagger: 60,
            ease: 1,
            dir: 1,
            unitHint: "auto",
            is3D: true,
            rotX: -95,
            py: 22,
            op: 0
        },
        {
            id: 13,
            name: "Decode / Scramble Matrix",
            desc: "Huruf mengacak karakter secara random lalu terkunci jadi teks asli",
            slot: "INOUT",
            dur: 0.90,
            stagger: 70,
            ease: 7,
            dir: 5,
            unitHint: "char",
            charOff: 14,
            track: 8,
            op: 0
        },
        {
            id: 14,
            name: "Typewriter Crisp",
            desc: "Muncul ketik tajam satu per satu tanpa fade (termasuk spasi)",
            slot: "INOUT",
            dur: 1.10,
            stagger: 92,
            ease: 7,
            dir: 1,
            unitHint: "charAll",
            isTypewriter: true,
            op: 0
        },
        {
            id: 15,
            name: "Scale & Skew Whip",
            desc: "Whip cepat dari samping dengan skew miring + directional blur",
            slot: "INOUT",
            dur: 0.60,
            stagger: 45,
            ease: 2,
            dir: 1,
            unitHint: "auto",
            px: -90,
            skew: 22,
            blur: 14,
            op: 0
        }
    ];

    var LOOP_PRESETS = [
        {
            id: 16,
            name: "Golden Wave Float",
            desc: "Ombak sinus lembut + tilt mengikuti lereng kurva + squash tipis",
            slot: "LOOP",
            loopId: 16,
            cycles: 4,
            spread: 0.45,
            dir: 1,
            unitHint: "auto",
            height: 16,
            tilt: 6,
            scale: 3,
            hasPulse: false,
            pulseWidth: 0.35,
            alignY: -30
        },
        {
            id: 17,
            name: "Bouncy Squash & Stretch",
            desc: "Lompatan elastis dari baseline dengan squash-stretch + jeda diam",
            slot: "LOOP",
            loopId: 17,
            cycles: 4,
            spread: 0.45,
            dir: 1,
            unitHint: "auto",
            height: 24,
            tilt: 8,
            scale: 14,
            hasPulse: true,
            pulseWidth: 0.30,
            alignY: 0
        },
        {
            id: 18,
            name: "Rhythm Pulse",
            desc: "Denyut rapi bergantian per kata/unit (paling jelas terbaca)",
            slot: "LOOP",
            loopId: 18,
            cycles: 4,
            spread: 0.65,
            dir: 1,
            unitHint: "word",
            height: 14,
            tilt: 3.5,
            scale: 9,
            hasPulse: true,
            pulseWidth: 0.38,
            alignY: -30
        },
        {
            id: 19,
            name: "Luxury Shimmer & Breath",
            desc: "Napas hangat per baris + sapuan kilau cahaya brightness per huruf",
            slot: "LOOP",
            loopId: 19,
            cycles: 3,
            spread: 0.55,
            dir: 1,
            unitHint: "auto",
            height: 8,
            tilt: 2,
            scale: 5,
            bright: 35,
            hasPulse: true,
            pulseWidth: 0.35,
            alignY: -30
        },
        {
            id: 20,
            name: "Retro Rubber Sway",
            desc: "Goyang kenyal orbital (Skew + Rotation + Bob 90 deg) gaya retro",
            slot: "LOOP",
            loopId: 20,
            cycles: 4,
            spread: 0.38,
            dir: 1,
            unitHint: "auto",
            height: 14,
            tilt: 11,
            scale: 5,
            hasPulse: false,
            pulseWidth: 0.35,
            alignY: -15
        },
        {
            id: 21,
            name: "Organic Wiggle Drift",
            desc: "Wiggle multi-harmonik acak organik yang tetap 100% seamless loop",
            slot: "LOOP",
            loopId: 21,
            cycles: 2,
            spread: 0.60,
            dir: 1,
            unitHint: "auto",
            height: 10,
            tilt: 5,
            scale: 4,
            hasPulse: false,
            pulseWidth: 0.35,
            alignY: -30
        }
    ];

    function trimStr(str) {
        return String(str).replace(/^\s+|\s+$/g, "");
    }

    function parseNum(str, fallbackVal) {
        var n = parseFloat(trimStr(str));
        if (isNaN(n)) {
            return fallbackVal;
        }
        return n;
    }

    function round2(n) {
        return Math.round(n * 100) / 100;
    }

    function findPresetById(id) {
        var lists = [APPLE_PRESETS, INOUT_PRESETS, LOOP_PRESETS];
        var a, b;
        for (a = 0; a < lists.length; a++) {
            for (b = 0; b < lists[a].length; b++) {
                if (lists[a][b].id === id) {
                    return lists[a][b];
                }
            }
        }
        return null;
    }

    function getTextStats(textLayer) {
        var stats = {
            lines: 1,
            words: 1,
            nonSpaceChars: 1,
            fontSize: 60
        };
        try {
            var doc = textLayer.property("ADBE Text Properties").property("ADBE Text Document").value;
            var raw = String(doc.text || "");
            var splitLines = raw.split(/\r\n|\r|\n/);
            var nonEmptyLines = 0;
            var i;
            for (i = 0; i < splitLines.length; i++) {
                if (trimStr(splitLines[i]).length > 0) {
                    nonEmptyLines++;
                }
            }
            stats.lines = Math.max(1, nonEmptyLines);

            var cleanWs = trimStr(raw).replace(/\s+/g, " ");
            stats.words = (cleanWs.length > 0) ? cleanWs.split(" ").length : 1;
            stats.nonSpaceChars = Math.max(1, raw.replace(/\s+/g, "").length);
            if (doc.fontSize && doc.fontSize > 0) {
                stats.fontSize = doc.fontSize;
            }
        } catch (err) {
            // Keep defaults if unreadable
        }
        return stats;
    }

    function resolveBasedOn(textLayer, unitDropdownIdx, unitHint) {
        if (unitDropdownIdx === 1) {
            return 2; // Chars excl spaces
        } else if (unitDropdownIdx === 2) {
            return 1; // Chars all
        } else if (unitDropdownIdx === 3) {
            return 3; // Words
        } else if (unitDropdownIdx === 4) {
            return 4; // Lines
        }

        // Auto (Smart)
        var stats = getTextStats(textLayer);
        if (unitHint === "charAll") {
            return 1;
        }
        if (unitHint === "line") {
            if (stats.lines >= 2) {
                return 4;
            }
            if (stats.words >= 2) {
                return 3;
            }
            return 2;
        }
        if (unitHint === "word") {
            if (stats.lines > 4) {
                return 4;
            }
            if (stats.words >= 2) {
                return 3;
            }
            return 2;
        }
        if (unitHint === "char") {
            if (stats.nonSpaceChars <= 80) {
                return 2;
            }
            return 3;
        }
        // Generic auto
        if (stats.nonSpaceChars <= 26 && stats.lines <= 2) {
            return 2;
        }
        if (stats.nonSpaceChars <= 85 && stats.lines <= 4) {
            return 3;
        }
        return 4;
    }

    function basedOnToAnchorOpt(basedOnVal) {
        if (basedOnVal === 3) {
            return 2; // Word
        }
        if (basedOnVal === 4) {
            return 3; // Line
        }
        return 1; // Character
    }

    function setTextMoreOptions(textLayer, anchorOption, alignArr) {
        try {
            var textProps = textLayer.property("ADBE Text Properties");
            if (textProps === null) {
                return;
            }
            var moreOpts = textProps.property("ADBE Text More Options");
            if (moreOpts !== null) {
                var anchorOptProp = moreOpts.property("ADBE Text Anchor Point Option");
                if (anchorOptProp !== null) {
                    anchorOptProp.setValue(anchorOption);
                }
                var alignProp = moreOpts.property("ADBE Text Anchor Point Align");
                if (alignProp !== null) {
                    alignProp.setValue(alignArr);
                }
            }
        } catch (err) {
            // Safe ignore
        }
    }

    function addControl(effectsGroup, matchName, ctrlName, val) {
        var ctrl = effectsGroup.addProperty(matchName);
        ctrl.name = ctrlName;
        ctrl.property(1).setValue(val);
    }

    function addExprAnimator(animatorsGroup, animName, basedOnVal, exprString) {
        var animator = animatorsGroup.addProperty("ADBE Text Animator");
        animator.name = animName;

        var selectors = animator.property("ADBE Text Selectors");
        var s;
        for (s = selectors.numProperties; s >= 1; s--) {
            selectors.property(s).remove();
        }

        var exprSel = selectors.addProperty("ADBE Text Expressible Selector");
        var basedOnProp = exprSel.property("ADBE Text Range Type2");
        if (basedOnProp !== null) {
            basedOnProp.setValue(basedOnVal);
        }

        var amountProp = exprSel.property("ADBE Text Expressible Amount");
        if (amountProp !== null) {
            amountProp.expression = exprString;
        }

        return animator.property("ADBE Text Animator Properties");
    }

    function setPropValOrExpr(propsGroup, matchName, exprOrVal, isExpr) {
        var prop = propsGroup.addProperty(matchName);
        if (prop !== null) {
            if (isExpr) {
                prop.expression = exprOrVal;
            } else {
                prop.setValue(exprOrVal);
            }
        }
        return prop;
    }

    // -------------------------------------------------------------------------
    // Shared Expression Builders (Strict ES3, Both AE Engines)
    // -------------------------------------------------------------------------

    function exprDirectionBlock() {
        return (
            "var n = Math.max(1, textTotal);\n" +
            "var norm = (n <= 1) ? 0 : (textIndex - 1) / (n - 1);\n" +
            "var ord = norm;\n" +
            "if (dirMode == 2) {\n" +
            "    ord = 1 - norm;\n" +
            "} else if (dirMode == 3) {\n" +
            "    ord = (n <= 1) ? 0 : Math.abs(norm - 0.5) * 2;\n" +
            "} else if (dirMode == 4) {\n" +
            "    ord = (n <= 1) ? 0 : (1 - Math.abs(norm - 0.5) * 2);\n" +
            "} else if (dirMode == 5) {\n" +
            "    var rHash = Math.sin(textIndex * 12.9898 + seed * 78.233) * 43758.5453;\n" +
            "    ord = (n <= 1) ? 0 : (rHash - Math.floor(rHash));\n" +
            "} else if (dirMode == 6) {\n" +
            "    ord = 0;\n" +
            "}\n"
        );
    }

    function exprEaseFuncSnippet() {
        return (
            "function evalEase(tv, mode) {\n" +
            "    var r = tv;\n" +
            "    if (tv <= 0) {\n" +
            "        return 0;\n" +
            "    }\n" +
            "    if (tv >= 1) {\n" +
            "        return 1;\n" +
            "    }\n" +
            "    if (mode == 1) {\n" +
            "        var sp = tv * 0.95;\n" +
            "        var raw = 1 - Math.exp(-7.675 * sp) * (Math.cos(7.4907 * sp) + 1.0247 * Math.sin(7.4907 * sp));\n" +
            "        var rawEnd = 1 - Math.exp(-7.675 * 0.95) * (Math.cos(7.4907 * 0.95) + 1.0247 * Math.sin(7.4907 * 0.95));\n" +
            "        r = raw + (1 - rawEnd) * tv * tv;\n" +
            "    } else if (mode == 2) {\n" +
            "        r = (1 - Math.pow(2, -10 * tv)) / 0.9990234375;\n" +
            "    } else if (mode == 3) {\n" +
            "        r = 1 - Math.pow(1 - tv, 3);\n" +
            "    } else if (mode == 4) {\n" +
            "        r = (tv < 0.5) ? (4 * tv * tv * tv) : (1 - Math.pow(-2 * tv + 2, 3) / 2);\n" +
            "    } else if (mode == 5) {\n" +
            "        r = 1 + 2.70158 * Math.pow(tv - 1, 3) + 1.70158 * Math.pow(tv - 1, 2);\n" +
            "    } else if (mode == 6) {\n" +
            "        r = 1 - Math.exp(-6.5 * tv) * Math.cos(tv * Math.PI * 3.5) * (1 - tv);\n" +
            "    }\n" +
            "    return r;\n" +
            "}\n"
        );
    }

    function exprMarkerStartBlock(isOut, durVarName) {
        if (!isOut) {
            return (
                "var startT = inPoint;\n" +
                "if (marker.numKeys > 0) {\n" +
                "    var mk;\n" +
                "    for (mk = 1; mk <= marker.numKeys; mk++) {\n" +
                "        var mKey = marker.key(mk);\n" +
                "        var mTxt = String(mKey.comment).replace(/^\\s+|\\s+$/g, \"\").toUpperCase();\n" +
                "        if (mTxt == \"IN\" || mTxt.indexOf(\"IN \") == 0) {\n" +
                "            startT = mKey.time;\n" +
                "            break;\n" +
                "        }\n" +
                "    }\n" +
                "}\n"
            );
        }
        return (
            "var startT = Math.max(inPoint, outPoint - " + durVarName + ");\n" +
            "if (marker.numKeys > 0) {\n" +
            "    var mk;\n" +
            "    for (mk = 1; mk <= marker.numKeys; mk++) {\n" +
            "        var mKey = marker.key(mk);\n" +
            "        var mTxt = String(mKey.comment).replace(/^\\s+|\\s+$/g, \"\").toUpperCase();\n" +
            "        if (mTxt == \"OUT\" || mTxt.indexOf(\"OUT \") == 0) {\n" +
            "            startT = mKey.time;\n" +
            "            break;\n" +
            "        }\n" +
            "    }\n" +
            "}\n"
        );
    }

    function buildInOutAmountExpr(slotKey, isClampedVisual, isTypewriter) {
        var prefix = (slotKey === "OUT") ? "TD OUT - " : "TD IN - ";
        var isOut = (slotKey === "OUT");
        var preamble =
            "var dur = Math.max(0.05, effect(\"" + prefix + "Duration (s)\")(1).value);\n" +
            "var staggerFrac = Math.min(0.95, Math.max(0, effect(\"" + prefix + "Stagger (%)\")(1).value / 100));\n" +
            "var dirMode = Math.round(effect(\"" + prefix + "Direction\")(1).value);\n" +
            "var easeMode = Math.round(effect(\"" + prefix + "Ease Mode\")(1).value);\n" +
            "var seed = effect(\"" + prefix + "Random Seed\")(1).value;\n" +
            exprMarkerStartBlock(isOut, "dur") +
            exprDirectionBlock() +
            "var effStag = (n <= 1) ? 0 : (staggerFrac * Math.min(1, (n - 1) / 3));\n" +
            "var minUnit = Math.min(0.04, dur * 0.25);\n" +
            "var maxSpan = Math.max(0, dur - minUnit);\n" +
            "var span = Math.min(maxSpan, dur * effStag);\n" +
            "var unitDur = Math.max(0.001, dur - span);\n" +
            "var localT = (time - (startT + ord * span)) / unitDur;\n" +
            "var t = Math.max(0, Math.min(1, localT));\n";

        if (isTypewriter) {
            if (isOut) {
                return preamble + "var e = (t > 0.99) ? 1 : 0;\ne * 100;";
            }
            return preamble + "var e = (t > 0.01) ? 1 : 0;\n(1 - e) * 100;";
        }

        var calc = exprEaseFuncSnippet();
        if (isOut) {
            calc += "var e = 1 - evalEase(1 - t, easeMode);\n";
            if (isClampedVisual) {
                calc += "e = Math.max(0, Math.min(1, e));\n";
            }
            calc += "e * 100;";
        } else {
            calc += "var e = evalEase(t, easeMode);\n";
            if (isClampedVisual) {
                calc += "e = Math.max(0, Math.min(1, e));\n";
            }
            calc += "(1 - e) * 100;";
        }
        return preamble + calc;
    }

    function buildLoopPreamble() {
        return (
            "var sync = effect(\"TD LOOP - Sync to Comp\")(1).value;\n" +
            "var cyc = Math.max(1, Math.round(effect(\"TD LOOP - Cycles per Loop\")(1).value));\n" +
            "var mDur = Math.max(0.2, effect(\"TD LOOP - Manual Dur (s)\")(1).value);\n" +
            "var dur = (sync == 1 && thisComp.duration > 0) ? thisComp.duration : mDur;\n" +
            "var phOff = effect(\"TD LOOP - Phase Offset\")(1).value * Math.PI / 180;\n" +
            "var dirMode = Math.round(effect(\"TD LOOP - Direction\")(1).value);\n" +
            "var seed = effect(\"TD LOOP - Random Seed\")(1).value;\n" +
            "var spread = Math.max(0, effect(\"TD LOOP - Wave Spread\")(1).value);\n" +
            "var u = (time / dur) * cyc;\n" +
            "var basePhase = u * Math.PI * 2 + phOff;\n" +
            exprDirectionBlock() +
            "var denom = Math.max(5, Math.min(n, 28));\n" +
            "var unitPhase = ord * (Math.max(1, n - 1)) * (spread * Math.PI * 2 / denom);\n"
        );
    }

    function buildLoopPulsePreamble() {
        return (
            buildLoopPreamble() +
            "var w = Math.min(0.95, Math.max(0.05, effect(\"TD LOOP - Pulse Width\")(1).value));\n" +
            "var pSpan = Math.max(0.05, spread);\n" +
            "var d = (u + phOff / (Math.PI * 2)) - ord * pSpan;\n" +
            "d = d - Math.floor(d);\n"
        );
    }

    function buildLoopPosExpr() {
        return (
            "var h = effect(\"TD LOOP - Height / Move\")(1).value * (effect(\"TD LOOP - Power (%)\")(1).value / 100);\n" +
            "(value.length == 3) ? [0, -h, 0] : [0, -h];"
        );
    }

    function buildLoopScaleExpr(xSign, ySign) {
        var xExpr = (xSign < 0) ? "100 - s" : "100 + s";
        var yExpr = (ySign < 0) ? "100 - s" : "100 + s";
        return (
            "var s = effect(\"TD LOOP - Scale / Squash\")(1).value * (effect(\"TD LOOP - Power (%)\")(1).value / 100);\n" +
            "(value.length == 3) ? [" + xExpr + ", " + yExpr + ", value[2]] : [" + xExpr + ", " + yExpr + "];"
        );
    }

    function buildLoopTiltExpr(mult) {
        var multStr = (mult !== 1) ? (" * " + mult) : "";
        return "effect(\"TD LOOP - Tilt / Twist\")(1).value * (effect(\"TD LOOP - Power (%)\")(1).value / 100)" + multStr + ";";
    }

    // -------------------------------------------------------------------------
    // Auto Matte Engine
    // -------------------------------------------------------------------------

    function findAttachedMatteLayer(comp, targetLayer) {
        try {
            if (typeof targetLayer.trackMatteLayer !== "undefined" && targetLayer.trackMatteLayer !== null) {
                if (targetLayer.trackMatteLayer.name.indexOf(MATTE_PREFIX) === 0) {
                    return targetLayer.trackMatteLayer;
                }
            }
        } catch (e1) {}

        if (targetLayer.index > 1) {
            var above = comp.layer(targetLayer.index - 1);
            if (above !== null && above.name.indexOf(MATTE_PREFIX) === 0) {
                return above;
            }
        }
        return null;
    }

    function removeAutoMatte(comp, targetLayer) {
        var matte = findAttachedMatteLayer(comp, targetLayer);
        try {
            if (typeof targetLayer.removeTrackMatte === "function") {
                targetLayer.removeTrackMatte();
            } else {
                targetLayer.trackMatteType = TrackMatteType.NO_TRACK_MATTE;
            }
        } catch (e1) {
            try {
                targetLayer.trackMatteType = TrackMatteType.NO_TRACK_MATTE;
            } catch (e2) {}
        }
        if (matte !== null) {
            matte.remove();
            return true;
        }
        return false;
    }

    function addAutoMatte(comp, targetLayer) {
        var existing = findAttachedMatteLayer(comp, targetLayer);
        if (existing !== null) {
            return existing;
        }

        var matte = comp.layers.addShape();
        var rawName = MATTE_PREFIX + targetLayer.name;
        matte.name = (rawName.length > 48) ? rawName.substring(0, 48) : rawName;
        matte.moveBefore(targetLayer);
        matte.inPoint = targetLayer.inPoint;
        matte.outPoint = targetLayer.outPoint;

        try {
            if (targetLayer.threeDLayer) {
                matte.threeDLayer = true;
            }
        } catch (e3d) {}

        var effects = matte.property("ADBE Effect Parade");
        var padCtrl = effects.addProperty("ADBE Slider Control");
        padCtrl.name = "TD Matte Padding";
        padCtrl.property(1).setValue(12);

        var rootVec = matte.property("ADBE Root Vectors Group");
        var grp = rootVec.addProperty("ADBE Vector Group");
        grp.name = "Matte Box";
        var vecs = grp.property("ADBE Vectors Group");

        var rect = vecs.addProperty("ADBE Vector Shape - Rect");
        var sizeProp = rect.property("ADBE Vector Rect Size");
        var posProp = rect.property("ADBE Vector Rect Position");
        sizeProp.expression =
            MATTE_MARKER + "\n" +
            "var t = thisComp.layer(index + 1);\n" +
            "var r = t.sourceRectAtTime(time, false);\n" +
            "var pad = effect(\"TD Matte Padding\")(1).value;\n" +
            "[Math.max(4, r.width + pad * 2), Math.max(4, r.height + pad * 2)];";
        posProp.expression =
            MATTE_MARKER + "\n" +
            "var t = thisComp.layer(index + 1);\n" +
            "var r = t.sourceRectAtTime(time, false);\n" +
            "[r.left + r.width * 0.5, r.top + r.height * 0.5];";

        var fill = vecs.addProperty("ADBE Vector Graphic - Fill");
        var colorProp = fill.property("ADBE Vector Fill Color");
        if (colorProp !== null) {
            colorProp.setValue([1, 1, 1, 1]);
        }

        matte.parent = targetLayer;
        var mTransform = matte.property("ADBE Transform Group");
        if (mTransform !== null) {
            try {
                mTransform.property("ADBE Anchor Point").setValue(targetLayer.threeDLayer ? [0, 0, 0] : [0, 0]);
                mTransform.property("ADBE Position").setValue(targetLayer.threeDLayer ? [0, 0, 0] : [0, 0]);
                mTransform.property("ADBE Scale").setValue(targetLayer.threeDLayer ? [100, 100, 100] : [100, 100]);
                mTransform.property("ADBE Rotate Z").setValue(0);
            } catch (eTr) {}
        }

        try {
            if (typeof targetLayer.setTrackMatte === "function") {
                targetLayer.setTrackMatte(matte, TrackMatteType.ALPHA);
            } else {
                targetLayer.trackMatteType = TrackMatteType.ALPHA;
                matte.enabled = false;
            }
        } catch (eSet) {
            try {
                targetLayer.trackMatteType = TrackMatteType.ALPHA;
                matte.enabled = false;
            } catch (eSet2) {}
        }

        return matte;
    }

    // -------------------------------------------------------------------------
    // Slot Cleaning & Non-Text Stackable Fallback
    // -------------------------------------------------------------------------

    function cleanSlot(layer, slotKey) {
        var keys = (slotKey === "ALL") ? ["IN", "LOOP", "OUT"] : [slotKey];
        var i, k, cfg;

        if (layer instanceof TextLayer) {
            var textProps = layer.property("ADBE Text Properties");
            if (textProps !== null) {
                var animators = textProps.property("ADBE Text Animators");
                if (animators !== null) {
                    for (i = animators.numProperties; i >= 1; i--) {
                        var anim = animators.property(i);
                        for (k = 0; k < keys.length; k++) {
                            cfg = SLOT_CFG[keys[k]];
                            if (anim.name.indexOf(cfg.animPrefix) === 0) {
                                anim.remove();
                                break;
                            }
                        }
                    }
                }
                if (slotKey === "ALL") {
                    setTextMoreOptions(layer, 1, [0, 0]);
                }
            }
        }

        var effects = layer.property("ADBE Effect Parade");
        if (effects !== null) {
            for (i = effects.numProperties; i >= 1; i--) {
                var eff = effects.property(i);
                for (k = 0; k < keys.length; k++) {
                    cfg = SLOT_CFG[keys[k]];
                    if (eff.name.indexOf(cfg.effectPrefix) === 0) {
                        eff.remove();
                        break;
                    }
                }
            }
        }

        if (!(layer instanceof TextLayer)) {
            rebuildNonTextTransform(layer);
        } else if (slotKey === "ALL") {
            clearTransformExpressions(layer);
        }
    }

    function clearTransformExpressions(layer) {
        var transform = layer.property("ADBE Transform Group");
        if (transform === null) {
            return;
        }
        var names = ["ADBE Position", "ADBE Position_0", "ADBE Position_1", "ADBE Scale", "ADBE Rotate Z", "ADBE Opacity"];
        var i;
        for (i = 0; i < names.length; i++) {
            var p = transform.property(names[i]);
            if (p !== null && p.expression && p.expression.indexOf(TRANSFORM_MARKER) === 0) {
                p.expression = "";
            }
        }
    }

    function buildSlotNonTextSnippet(slotKey, presetId) {
        var isOut = (slotKey === "OUT");
        var prefix = isOut ? "TD OUT - " : "TD IN - ";
        var pwrExpr = "var pwr = effect(\"" + prefix + "Power (%)\")(1).value / 100;\n";
        var base =
            "var dur = Math.max(0.05, effect(\"" + prefix + "Duration (s)\")(1).value);\n" +
            "var easeMode = Math.round(effect(\"" + prefix + "Ease Mode\")(1).value);\n" +
            exprMarkerStartBlock(isOut, "dur") +
            "var t = Math.max(0, Math.min(1, (time - startT) / dur));\n" +
            (isOut
                ? "var e = 1 - evalEase(1 - t, easeMode);\nvar fac = e;\n"
                : "var e = evalEase(t, easeMode);\nvar fac = 1 - e;\n") +
            "var facClamp = Math.max(0, Math.min(1, fac));\n" +
            pwrExpr;

        var preset = findPresetById(presetId);
        var sign = isOut ? -1 : 1;
        var snip = base;
        if (preset !== null && preset.isTypewriter) {
            snip =
                "var dur = Math.max(0.05, effect(\"" + prefix + "Duration (s)\")(1).value);\n" +
                exprMarkerStartBlock(isOut, "dur") +
                "var t = Math.max(0, Math.min(1, (time - startT) / dur));\n" +
                (isOut ? "var facClamp = (t > 0.99) ? 1 : 0;\n" : "var facClamp = (t > 0.01) ? 0 : 1;\n") +
                "var fac = facClamp;\nvar pwr = 1;\n";
        }

        if (preset !== null) {
            if (preset.px) {
                snip += "dx += (" + (preset.px * sign) + ") * fac * pwr;\n";
            }
            if (preset.py) {
                snip += "dy += (" + (preset.py * sign) + ") * fac * pwr;\n";
            }
            if (preset.rot || preset.rotX || preset.skew) {
                var rVal = preset.rot ? preset.rot : (preset.skew ? preset.skew * 0.4 : preset.rotX * 0.12);
                snip += "rot += (" + (rVal * sign) + ") * fac * pwr;\n";
            }
            if (typeof preset.sc === "number") {
                snip += "var sDelta = (" + (preset.sc - 100) + ") * fac * pwr;\nsx += sDelta;\nsy += sDelta;\n";
            }
            if (typeof preset.op === "number") {
                snip += "opFac *= (1 - facClamp);\n";
            }
        }
        return snip;
    }

    function buildLoopNonTextSnippet(presetId) {
        var base =
            "var sync = effect(\"TD LOOP - Sync to Comp\")(1).value;\n" +
            "var cyc = Math.max(1, Math.round(effect(\"TD LOOP - Cycles per Loop\")(1).value));\n" +
            "var mDur = Math.max(0.2, effect(\"TD LOOP - Manual Dur (s)\")(1).value);\n" +
            "var dur = (sync == 1 && thisComp.duration > 0) ? thisComp.duration : mDur;\n" +
            "var phOff = effect(\"TD LOOP - Phase Offset\")(1).value * Math.PI / 180;\n" +
            "var lpPwr = effect(\"TD LOOP - Power (%)\")(1).value / 100;\n" +
            "var lh = effect(\"TD LOOP - Height / Move\")(1).value * lpPwr;\n" +
            "var lt = effect(\"TD LOOP - Tilt / Twist\")(1).value * lpPwr;\n" +
            "var lsc = effect(\"TD LOOP - Scale / Squash\")(1).value * lpPwr;\n" +
            "var bp = (time / dur) * cyc * Math.PI * 2 + phOff;\n";

        if (presetId === 17) {
            return base +
                "var pop = Math.pow((1 - Math.cos(bp)) * 0.5, 1.5);\n" +
                "dy += -pop * lh;\n" +
                "rot += Math.sin(bp) * lt * 0.5;\n" +
                "sx += Math.sin(bp) * lsc * 0.6;\n" +
                "sy += -Math.sin(bp) * lsc * 0.6;\n";
        } else if (presetId === 18) {
            return base +
                "var pls = Math.pow((1 - Math.cos(bp)) * 0.5, 2.0);\n" +
                "dy += -pls * lh;\n" +
                "rot += Math.sin(bp) * lt;\n" +
                "sx += pls * lsc;\n" +
                "sy += pls * lsc;\n";
        } else if (presetId === 19 || presetId === 7) {
            return base +
                "var br = Math.sin(bp);\n" +
                "dy += -br * lh;\n" +
                "rot += Math.cos(bp) * lt * 0.5;\n" +
                "sx += br * lsc * 0.6;\n" +
                "sy += br * lsc * 0.6;\n";
        } else if (presetId === 20) {
            return base +
                "dy += -Math.cos(bp) * lh;\n" +
                "rot += Math.sin(bp) * lt * 0.6;\n" +
                "sx += Math.cos(bp) * lsc * 0.6;\n" +
                "sy += -Math.cos(bp) * lsc * 0.6;\n";
        } else if (presetId === 21) {
            return base +
                "dy += -(Math.sin(bp) * 0.55 + Math.sin(bp * 2 + 1.1) * 0.30 + Math.cos(bp * 3 + 2.3) * 0.15) * lh;\n" +
                "rot += (Math.cos(bp + 0.7) * 0.60 + Math.sin(bp * 2 + 1.9) * 0.40) * lt;\n" +
                "var ws = (Math.sin(bp + 1.3) * 0.65 + Math.cos(bp * 2 + 0.5) * 0.35) * lsc;\n" +
                "sx += ws;\nsy += ws;\n";
        }
        return base +
            "dy += -Math.sin(bp) * lh;\n" +
            "rot += Math.cos(bp) * lt;\n" +
            "sx += -Math.sin(bp) * lsc * 0.5;\n" +
            "sy += Math.sin(bp) * lsc * 0.5;\n";
    }

    function rebuildNonTextTransform(layer) {
        var effects = layer.property("ADBE Effect Parade");
        var inIdProp = (effects !== null) ? effects.property("TD IN - Preset ID") : null;
        var loopIdProp = (effects !== null) ? effects.property("TD LOOP - Preset ID") : null;
        var outIdProp = (effects !== null) ? effects.property("TD OUT - Preset ID") : null;

        if (inIdProp === null && loopIdProp === null && outIdProp === null) {
            clearTransformExpressions(layer);
            return;
        }

        var transform = layer.property("ADBE Transform Group");
        if (transform === null) {
            return;
        }

        var header =
            TRANSFORM_MARKER + "\n" +
            ((inIdProp !== null || outIdProp !== null) ? exprEaseFuncSnippet() : "") +
            "var dx = 0;\nvar dy = 0;\nvar rot = 0;\nvar sx = 0;\nvar sy = 0;\nvar opFac = 1;\n";

        if (inIdProp !== null) {
            header += "{\n" + buildSlotNonTextSnippet("IN", inIdProp.property(1).value) + "}\n";
        }
        if (loopIdProp !== null) {
            header += "{\n" + buildLoopNonTextSnippet(loopIdProp.property(1).value) + "}\n";
        }
        if (outIdProp !== null) {
            header += "{\n" + buildSlotNonTextSnippet("OUT", outIdProp.property(1).value) + "}\n";
        }

        var posProp = transform.property("ADBE Position");
        if (posProp !== null && posProp.dimensionsSeparated) {
            var pxProp = transform.property("ADBE Position_0");
            var pyProp = transform.property("ADBE Position_1");
            if (pxProp !== null && pxProp.canSetExpression) {
                pxProp.expression = header + "value + dx;";
            }
            if (pyProp !== null && pyProp.canSetExpression) {
                pyProp.expression = header + "value + dy;";
            }
        } else if (posProp !== null && posProp.canSetExpression) {
            posProp.expression = header + "(value.length == 3) ? [value[0] + dx, value[1] + dy, value[2]] : [value[0] + dx, value[1] + dy];";
        }

        var scaleProp = transform.property("ADBE Scale");
        if (scaleProp !== null && scaleProp.canSetExpression) {
            scaleProp.expression = header + "(value.length == 3) ? [value[0] + sx, value[1] + sy, value[2]] : [value[0] + sx, value[1] + sy];";
        }

        var rotProp = transform.property("ADBE Rotate Z");
        if (rotProp !== null && rotProp.canSetExpression) {
            rotProp.expression = header + "value + rot;";
        }

        var opProp = transform.property("ADBE Opacity");
        if (opProp !== null && opProp.canSetExpression) {
            opProp.expression = header + "value * opFac;";
        }
    }

    // -------------------------------------------------------------------------
    // Apply Presets (IN, OUT, LOOP)
    // -------------------------------------------------------------------------

    function applyInOutPreset(comp, layer, preset, slotKey, opts) {
        cleanSlot(layer, slotKey);
        var prefix = (slotKey === "OUT") ? "TD OUT - " : "TD IN - ";
        var animPrefix = (slotKey === "OUT") ? "[TD-OUT] " : "[TD-IN] ";
        var isOut = (slotKey === "OUT");
        var isText = (layer instanceof TextLayer);

        var durVal = Math.max(0.05, opts.dur);
        var stagVal = Math.min(95, Math.max(0, opts.stagger));
        var dirVal = opts.dir;
        var easeVal = opts.ease;
        var pwrVal = Math.max(0, opts.power);

        var effects = layer.property("ADBE Effect Parade");
        if (!isText) {
            addControl(effects, "ADBE Slider Control", prefix + "Preset ID", preset.id);
        }
        addControl(effects, "ADBE Slider Control", prefix + "Duration (s)", durVal);
        addControl(effects, "ADBE Slider Control", prefix + "Stagger (%)", stagVal);
        addControl(effects, "ADBE Slider Control", prefix + "Direction", dirVal);
        addControl(effects, "ADBE Slider Control", prefix + "Ease Mode", easeVal);
        addControl(effects, "ADBE Slider Control", prefix + "Power (%)", pwrVal);
        addControl(effects, "ADBE Slider Control", prefix + "Random Seed", 1);

        if (!isText) {
            rebuildNonTextTransform(layer);
            return false;
        }

        var basedOn = resolveBasedOn(layer, opts.unitIdx, preset.unitHint);
        var hasLoop = (effects.property("TD LOOP - Sync to Comp") !== null);
        if (!hasLoop) {
            setTextMoreOptions(layer, basedOnToAnchorOpt(basedOn), [0, -30]);
        }

        if (preset.is3D) {
            try {
                layer.perCharacter3D = true;
            } catch (e3d) {}
        }

        var animatorsGroup = layer.property("ADBE Text Properties").property("ADBE Text Animators");
        var pwrFactorExpr = "(effect(\"" + prefix + "Power (%)\")(1).value / 100)";
        var sign = isOut ? -1 : 1;

        var pyVal = preset.py ? preset.py : 0;
        if (preset.pyFontMult) {
            var stats = getTextStats(layer);
            pyVal = Math.round(stats.fontSize * preset.pyFontMult);
        }

        var hasMotionProps = (
            preset.px || pyVal || typeof preset.sc === "number" ||
            preset.rot || preset.rotX || preset.skew || preset.track
        );

        if (hasMotionProps) {
            var motionAmt = buildInOutAmountExpr(slotKey, false, !!preset.isTypewriter);
            var mProps = addExprAnimator(animatorsGroup, animPrefix + "Motion", basedOn, motionAmt);

            if (preset.px || pyVal) {
                var dx = (preset.px ? preset.px : 0) * sign;
                var dy = pyVal * sign;
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Position 3D",
                    "var p = " + pwrFactorExpr + ";\n(value.length == 3) ? [" + dx + " * p, " + dy + " * p, value[2]] : [" + dx + " * p, " + dy + " * p];",
                    true
                );
            }
            if (typeof preset.sc === "number") {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Scale 3D",
                    "var p = " + pwrFactorExpr + ";\nvar s = 100 + (" + (preset.sc - 100) + ") * p;\n(value.length == 3) ? [s, s, value[2]] : [s, s];",
                    true
                );
            }
            if (preset.rot) {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Rotation",
                    "(" + (preset.rot * sign) + ") * " + pwrFactorExpr + ";",
                    true
                );
            }
            if (preset.rotX) {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Rotation X",
                    "(" + (preset.rotX * sign) + ") * " + pwrFactorExpr + ";",
                    true
                );
            }
            if (preset.skew) {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Skew",
                    "(" + (preset.skew * sign) + ") * " + pwrFactorExpr + ";",
                    true
                );
            }
            if (preset.track) {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Tracking Amount",
                    preset.track + " * " + pwrFactorExpr + ";",
                    true
                );
            }
        }

        var hasVisualProps = (typeof preset.op === "number" || preset.blur || preset.charOff);
        if (hasVisualProps) {
            var visAmt = buildInOutAmountExpr(slotKey, true, !!preset.isTypewriter);
            var vProps = addExprAnimator(animatorsGroup, animPrefix + "Reveal", basedOn, visAmt);

            if (typeof preset.op === "number") {
                setPropValOrExpr(vProps, "ADBE Text Opacity", preset.op, false);
            }
            if (preset.blur) {
                setPropValOrExpr(
                    vProps,
                    "ADBE Text Blur",
                    "var b = Math.max(0, " + preset.blur + " * " + pwrFactorExpr + ");\n[b, b];",
                    true
                );
            }
            if (preset.charOff) {
                setPropValOrExpr(
                    vProps,
                    "ADBE Text Character Offset",
                    "Math.round(" + preset.charOff + " * " + pwrFactorExpr + ");",
                    true
                );
            }
        }

        if (preset.autoMatte) {
            addAutoMatte(comp, layer);
        }

        return true;
    }

    function applyLoopPreset(layer, preset, opts) {
        cleanSlot(layer, "LOOP");
        var isText = (layer instanceof TextLayer);
        var effects = layer.property("ADBE Effect Parade");
        var pwrFactor = Math.max(0, opts.power) / 100;
        var loopId = preset.loopId ? preset.loopId : preset.id;

        if (!isText) {
            addControl(effects, "ADBE Slider Control", "TD LOOP - Preset ID", loopId);
        }
        addControl(effects, "ADBE Checkbox Control", "TD LOOP - Sync to Comp", opts.sync ? 1 : 0);
        addControl(effects, "ADBE Slider Control", "TD LOOP - Cycles per Loop", Math.max(1, Math.round(opts.cycles)));
        addControl(effects, "ADBE Slider Control", "TD LOOP - Manual Dur (s)", 3);
        addControl(effects, "ADBE Slider Control", "TD LOOP - Power (%)", Math.max(0, opts.power));
        addControl(effects, "ADBE Slider Control", "TD LOOP - Height / Move", round2(preset.height * pwrFactor));
        addControl(effects, "ADBE Slider Control", "TD LOOP - Tilt / Twist", round2(preset.tilt * pwrFactor));
        addControl(effects, "ADBE Slider Control", "TD LOOP - Scale / Squash", round2(preset.scale * pwrFactor));
        if (isText) {
            addControl(effects, "ADBE Slider Control", "TD LOOP - Direction", opts.dir);
            addControl(effects, "ADBE Slider Control", "TD LOOP - Wave Spread", opts.spread);
            addControl(effects, "ADBE Slider Control", "TD LOOP - Random Seed", 1);
        }
        addControl(effects, "ADBE Slider Control", "TD LOOP - Phase Offset", 0);
        if (isText && preset.hasPulse) {
            addControl(effects, "ADBE Slider Control", "TD LOOP - Pulse Width", preset.pulseWidth);
        }

        if (!isText) {
            rebuildNonTextTransform(layer);
            return false;
        }

        var basedOn = resolveBasedOn(layer, opts.unitIdx, preset.unitHint);
        var alignY = (typeof preset.alignY === "number") ? preset.alignY : -30;
        setTextMoreOptions(layer, basedOnToAnchorOpt(basedOn), [0, alignY]);

        var animatorsGroup = layer.property("ADBE Text Properties").property("ADBE Text Animators");
        var pre = buildLoopPreamble();
        var pulsePre = buildLoopPulsePreamble();
        var props;

        if (loopId === 7) {
            // Keynote Subtle Drift [LOOP]
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Ambient Drift",
                basedOn,
                pre + "Math.sin(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, 1), true);
            setPropValOrExpr(
                props,
                "ADBE Text Tracking Amount",
                (preset.track ? preset.track : 4) + " * (effect(\"TD LOOP - Power (%)\")(1).value / 100);",
                true
            );

        } else if (loopId === 16) {
            // Golden Wave Float
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wave Y",
                basedOn,
                pre + "Math.sin(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wave Tilt",
                basedOn,
                pre + "Math.cos(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Soft Squash",
                basedOn,
                pre + "Math.sin(basePhase - unitPhase - 0.5) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(-1, 1), true);

        } else if (loopId === 17) {
            // Bouncy Squash & Stretch
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Bounce Jump",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = Math.pow(Math.sin((d / w) * Math.PI), 0.85) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Squash Stretch",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    var tv = d / w;\n" +
                "    out = Math.cos(tv * Math.PI * 2) * Math.sin(tv * Math.PI) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, -1), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Pop Tilt",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = ((textIndex % 2 == 0) ? 1 : -1) * Math.sin((d / w) * Math.PI) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

        } else if (loopId === 18) {
            // Rhythm Pulse
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Unit Pulse",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = Math.pow(Math.sin((d / w) * Math.PI), 1.5) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, 1), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Pulse Tilt",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = ((textIndex % 2 == 0) ? -1 : 1) * Math.pow(Math.sin((d / w) * Math.PI), 1.5) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

        } else if (loopId === 19) {
            // Luxury Shimmer & Breath
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Warm Breath",
                4,
                pre + "Math.sin(basePhase - (textIndex - 1) * 0.6) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);
            setPropValOrExpr(
                props,
                "ADBE Text Tracking Amount",
                "effect(\"TD LOOP - Scale / Squash\")(1).value * 1.2 * (effect(\"TD LOOP - Power (%)\")(1).value / 100);",
                true
            );

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Luxury Shimmer",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = Math.pow(Math.sin((d / w) * Math.PI), 2) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Fill Brightness", preset.bright ? preset.bright : 35, false);
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, 1), true);
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

        } else if (loopId === 20) {
            // Retro Rubber Sway
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Rubber Skew",
                basedOn,
                pre + "Math.sin(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Skew", buildLoopTiltExpr(1), true);
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(0.35), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Orbital Bob",
                basedOn,
                pre + "Math.cos(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, -1), true);

        } else if (loopId === 21) {
            // Organic Wiggle Drift (100% seamless multi-harmonic)
            var seedPhase = "var ph = textIndex * 2.39996 + seed * 1.7;\n";
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wiggle Pos",
                basedOn,
                pre + seedPhase +
                "(Math.sin(basePhase + ph) * 0.55 + Math.sin(basePhase * 2 + ph * 1.7) * 0.30 + Math.cos(basePhase * 3 + ph * 2.3) * 0.15) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wiggle Rot",
                basedOn,
                pre + seedPhase +
                "(Math.cos(basePhase + ph * 1.3) * 0.60 + Math.sin(basePhase * 2 + ph * 2.1) * 0.40) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wiggle Scale",
                basedOn,
                pre + seedPhase +
                "(Math.sin(basePhase + ph * 0.8 + 1.2) * 0.65 + Math.cos(basePhase * 2 + ph * 1.5) * 0.35) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, 1), true);
        }

        return true;
    }

    // -------------------------------------------------------------------------
    // Motion Utilities (Tab 4: Tools)
    // -------------------------------------------------------------------------

    function centerLayerAnchor(comp, layer) {
        if (typeof layer.sourceRectAtTime !== "function") {
            return false;
        }
        var rect = layer.sourceRectAtTime(comp.time, false);
        if (!rect || (rect.width === 0 && rect.height === 0)) {
            return false;
        }
        var tr = layer.property("ADBE Transform Group");
        var ancProp = tr.property("ADBE Anchor Point");
        var posProp = tr.property("ADBE Position");
        var scProp = tr.property("ADBE Scale");
        var rotProp = tr.property("ADBE Rotate Z");

        var oldAnc = ancProp.value;
        var newX = rect.left + rect.width * 0.5;
        var newY = rect.top + rect.height * 0.5;
        var dx = newX - oldAnc[0];
        var dy = newY - oldAnc[1];

        var sc = scProp.value;
        var sx = sc[0] / 100;
        var sy = sc[1] / 100;
        var rad = (rotProp.value * Math.PI) / 180;
        var cosR = Math.cos(rad);
        var sinR = Math.sin(rad);

        var wx = dx * sx * cosR - dy * sy * sinR;
        var wy = dx * sx * sinR + dy * sy * cosR;

        ancProp.setValue((oldAnc.length === 3) ? [newX, newY, oldAnc[2]] : [newX, newY]);

        if (posProp.dimensionsSeparated) {
            var px = tr.property("ADBE Position_0");
            var py = tr.property("ADBE Position_1");
            px.setValue(px.value + wx);
            py.setValue(py.value + wy);
        } else {
            var oldPos = posProp.value;
            posProp.setValue((oldPos.length === 3) ? [oldPos[0] + wx, oldPos[1] + wy, oldPos[2]] : [oldPos[0] + wx, oldPos[1] + wy]);
        }
        return true;
    }

    function offsetLayerPosition(layer, wx, wy) {
        var tr = layer.property("ADBE Transform Group");
        var posProp = tr.property("ADBE Position");
        if (posProp.dimensionsSeparated) {
            var px = tr.property("ADBE Position_0");
            var py = tr.property("ADBE Position_1");
            px.setValue(px.value + wx);
            py.setValue(py.value + wy);
        } else {
            var oldPos = posProp.value;
            posProp.setValue((oldPos.length === 3) ? [oldPos[0] + wx, oldPos[1] + wy, oldPos[2]] : [oldPos[0] + wx, oldPos[1] + wy]);
        }
    }

    function splitTextToLines(comp, layer) {
        if (!(layer instanceof TextLayer)) {
            return 0;
        }
        var docProp = layer.property("ADBE Text Properties").property("ADBE Text Document");
        var origDoc = docProp.value;
        var rawLines = String(origDoc.text || "").split(/\r\n|\r|\n/);

        var validLines = [];
        var i;
        for (i = 0; i < rawLines.length; i++) {
            if (trimStr(rawLines[i]).length > 0) {
                validLines.push({ idx: i, text: rawLines[i] });
            }
        }
        if (validLines.length <= 1) {
            return 0;
        }

        var fontSize = (origDoc.fontSize && origDoc.fontSize > 0) ? origDoc.fontSize : 60;
        var lead = fontSize * 1.2;
        try {
            if (!origDoc.autoLeading && origDoc.leading > 0) {
                lead = origDoc.leading;
            }
        } catch (eLead) {}

        var tr = layer.property("ADBE Transform Group");
        var sc = tr.property("ADBE Scale").value;
        var sy = sc[1] / 100;
        var rad = (tr.property("ADBE Rotate Z").value * Math.PI) / 180;
        var sinR = Math.sin(rad);
        var cosR = Math.cos(rad);

        var created = 0;
        for (i = validLines.length - 1; i >= 0; i--) {
            var item = validLines[i];
            var dup = layer.duplicate();
            dup.name = layer.name + " [L" + (i + 1) + "]";
            var dupDocProp = dup.property("ADBE Text Properties").property("ADBE Text Document");
            var dupDoc = dupDocProp.value;
            dupDoc.text = item.text;
            dupDocProp.setValue(dupDoc);

            var dyLocal = item.idx * lead;
            var wx = -dyLocal * sy * sinR;
            var wy = dyLocal * sy * cosR;
            offsetLayerPosition(dup, wx, wy);
            created++;
        }

        layer.enabled = false;
        return created;
    }

    function splitTextToWords(comp, layer) {
        if (!(layer instanceof TextLayer)) {
            return 0;
        }
        var docProp = layer.property("ADBE Text Properties").property("ADBE Text Document");
        var origDoc = docProp.value;
        var rawLines = String(origDoc.text || "").split(/\r\n|\r|\n/);

        var wordItems = [];
        var lIdx, m;
        for (lIdx = 0; lIdx < rawLines.length; lIdx++) {
            var lineStr = rawLines[lIdx];
            var re = /\S+/g;
            var match;
            while ((match = re.exec(lineStr)) !== null) {
                wordItems.push({
                    lineIdx: lIdx,
                    lineStr: lineStr,
                    prefix: lineStr.substring(0, match.index),
                    word: match[0]
                });
            }
        }

        if (wordItems.length <= 1) {
            return 0;
        }

        var fontSize = (origDoc.fontSize && origDoc.fontSize > 0) ? origDoc.fontSize : 60;
        var lead = fontSize * 1.2;
        try {
            if (!origDoc.autoLeading && origDoc.leading > 0) {
                lead = origDoc.leading;
            }
        } catch (eLead) {}

        var tr = layer.property("ADBE Transform Group");
        var sc = tr.property("ADBE Scale").value;
        var sx = sc[0] / 100;
        var sy = sc[1] / 100;
        var rad = (tr.property("ADBE Rotate Z").value * Math.PI) / 180;
        var sinR = Math.sin(rad);
        var cosR = Math.cos(rad);
        var tNow = comp.time;

        // Temporary measurement copy
        var measLayer = layer.duplicate();
        var measDocProp = measLayer.property("ADBE Text Properties").property("ADBE Text Document");
        var lineRects = {};

        var created = 0;
        for (m = wordItems.length - 1; m >= 0; m--) {
            var wItem = wordItems[m];
            var lKey = String(wItem.lineIdx);
            if (!lineRects[lKey]) {
                var mDocFull = measDocProp.value;
                mDocFull.text = wItem.lineStr;
                measDocProp.setValue(mDocFull);
                lineRects[lKey] = measLayer.sourceRectAtTime(tNow, false);
            }
            var rFull = lineRects[lKey];

            var mDocComb = measDocProp.value;
            mDocComb.text = wItem.prefix + wItem.word;
            measDocProp.setValue(mDocComb);
            var rComb = measLayer.sourceRectAtTime(tNow, false);

            var mDocWord = measDocProp.value;
            mDocWord.text = wItem.word;
            measDocProp.setValue(mDocWord);
            var rWord = measLayer.sourceRectAtTime(tNow, false);

            var dxLocal = (rFull.left + rComb.width - rWord.width) - rWord.left;
            var dyLocal = wItem.lineIdx * lead;

            var dup = layer.duplicate();
            dup.name = layer.name + " [W" + (m + 1) + ": " + wItem.word + "]";
            var dDocProp = dup.property("ADBE Text Properties").property("ADBE Text Document");
            var dDoc = dDocProp.value;
            dDoc.text = wItem.word;
            dDocProp.setValue(dDoc);

            var wx = dxLocal * sx * cosR - dyLocal * sy * sinR;
            var wy = dxLocal * sx * sinR + dyLocal * sy * cosR;
            offsetLayerPosition(dup, wx, wy);
            created++;
        }

        measLayer.remove();
        layer.enabled = false;
        return created;
    }

    function upsertMarker(markerProp, commentTag, targetTime) {
        var i;
        var foundIdx = -1;
        for (i = 1; i <= markerProp.numKeys; i++) {
            var c = trimStr(markerProp.keyValue(i).comment).toUpperCase();
            if (c === commentTag || c.indexOf(commentTag + " ") === 0) {
                foundIdx = i;
                break;
            }
        }
        if (foundIdx > 0) {
            markerProp.removeKey(foundIdx);
        }
        markerProp.setValueAtTime(targetTime, new MarkerValue(commentTag));
    }

    function addInOutMarkers(layer) {
        var markerProp = layer.property("ADBE Marker");
        if (markerProp === null) {
            return false;
        }
        var inTime = layer.inPoint;
        var outTime = Math.max(inTime + 0.5, layer.outPoint - 0.8);
        upsertMarker(markerProp, "IN", inTime);
        upsertMarker(markerProp, "OUT", outTime);
        return true;
    }

    // -------------------------------------------------------------------------
    // Self-Updater & Settings Helpers (Strict ES3, Zero Dependencies)
    // -------------------------------------------------------------------------

    function extractJsonString(jsonText, key) {
        var re = new RegExp("\"" + key + "\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"");
        var m = re.exec(String(jsonText));
        if (!m || m.length < 2) {
            return "";
        }
        var raw = m[1];
        var out = "";
        var i;
        for (i = 0; i < raw.length; i++) {
            var ch = raw.charAt(i);
            if (ch === "\\" && i + 1 < raw.length) {
                var nx = raw.charAt(i + 1);
                i++;
                if (nx === "n") { out += "\n"; }
                else if (nx === "r") { out += "\r"; }
                else if (nx === "t") { out += "\t"; }
                else { out += nx; }
            } else {
                out += ch;
            }
        }
        return out;
    }

    function compareSemver(a, b) {
        var pa = String(a).replace(/^v/i, "").split(".");
        var pb = String(b).replace(/^v/i, "").split(".");
        var len = Math.max(pa.length, pb.length);
        var i;
        for (i = 0; i < len; i++) {
            var na = (i < pa.length) ? parseInt(pa[i], 10) : 0;
            var nb = (i < pb.length) ? parseInt(pb[i], 10) : 0;
            if (isNaN(na)) { na = 0; }
            if (isNaN(nb)) { nb = 0; }
            if (na > nb) { return 1; }
            if (na < nb) { return -1; }
        }
        return 0;
    }

    function hasNetworkPermission() {
        try {
            return app.preferences.getPrefAsLong("Main Pref Section", "Pref_SCRIPTING_FILE_NETWORK_SECURITY") === 1;
        } catch (err) {
            return false;
        }
    }

    function getSetting(key, defaultVal) {
        try {
            if (app.settings.haveSetting(SETTINGS_SECTION, key)) {
                return String(app.settings.getSetting(SETTINGS_SECTION, key));
            }
        } catch (err) {}
        return defaultVal;
    }

    function saveSetting(key, val) {
        try {
            app.settings.saveSetting(SETTINGS_SECTION, key, String(val));
        } catch (err) {}
    }

    function readUtf8File(fileObj) {
        if (!fileObj || !fileObj.exists) {
            return "";
        }
        var content = "";
        try {
            fileObj.encoding = "UTF-8";
            if (fileObj.open("r")) {
                content = fileObj.read();
                fileObj.close();
            }
        } catch (err) {
            try { fileObj.close(); } catch (e2) {}
            return "";
        }
        return content;
    }

    function hasUnsafeShellChars(str) {
        return /["\x60$;|&\r\n]/.test(String(str));
    }

    function downloadToFile(url, destFile) {
        if (String(url).indexOf(REPO_RAW_BASE) !== 0) {
            return false;
        }
        if (hasUnsafeShellChars(url) || hasUnsafeShellChars(destFile.fsName)) {
            return false;
        }
        var sep = (url.indexOf("?") < 0) ? "?" : "&";
        var cacheBusted = url + sep + "t=" + (new Date()).getTime();
        try {
            if (destFile.exists) {
                destFile.remove();
            }
        } catch (eRm) {}

        var isWin = (typeof $ !== "undefined" && $.os && $.os.indexOf("Windows") >= 0);
        try {
            if (isWin) {
                var curlWin = new File("C:/Windows/System32/curl.exe");
                if (curlWin.exists) {
                    system.callSystem("\"" + curlWin.fsName + "\" -fsSL --connect-timeout 4 --max-time 10 \"" + cacheBusted + "\" -o \"" + destFile.fsName + "\"");
                } else {
                    var psUrl = cacheBusted.replace(/'/g, "''");
                    var psDest = destFile.fsName.replace(/'/g, "''");
                    system.callSystem("powershell -NoProfile -WindowStyle Hidden -Command \"Invoke-WebRequest -UseBasicParsing -TimeoutSec 10 -Uri '" + psUrl + "' -OutFile '" + psDest + "'\"");
                }
            } else {
                system.callSystem("/usr/bin/curl -fsSL --connect-timeout 4 --max-time 10 \"" + cacheBusted + "\" -o \"" + destFile.fsName + "\"");
            }
        } catch (err) {
            return false;
        }
        return (destFile.exists && destFile.length > 0);
    }

    function checkForUpdate(silentMode) {
        if (!hasNetworkPermission()) {
            return {
                ok: false,
                noPerm: true,
                message: silentMode
                    ? ""
                    : "Aktifkan izin AE dulu: Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network."
            };
        }

        var tmpJson = new File(Folder.temp.fsName + "/TypeDeck_version.json");
        var fetched = downloadToFile(VERSION_URL, tmpJson);
        if (!fetched) {
            try { if (tmpJson.exists) { tmpJson.remove(); } } catch (eRm1) {}
            return {
                ok: false,
                noPerm: false,
                message: "Gagal cek update ke GitHub (cek koneksi internet)."
            };
        }

        var raw = readUtf8File(tmpJson);
        try { if (tmpJson.exists) { tmpJson.remove(); } } catch (eRm2) {}

        var remoteVer = extractJsonString(raw, "version");
        var dlUrl = extractJsonString(raw, "downloadUrl");
        var changelog = extractJsonString(raw, "changelog");
        if (!dlUrl) {
            dlUrl = DEFAULT_DOWNLOAD_URL;
        }

        if (!remoteVer) {
            return {
                ok: false,
                noPerm: false,
                message: "Format version.json dari GitHub tidak valid."
            };
        }

        saveSetting("lastUpdateCheckMs", String((new Date()).getTime()));
        var hasUpd = compareSemver(remoteVer, SCRIPT_VERSION) > 0;
        return {
            ok: true,
            hasUpdate: hasUpd,
            remoteVersion: remoteVer,
            downloadUrl: dlUrl,
            changelog: changelog,
            message: hasUpd
                ? ("Update v" + remoteVer + " tersedia!")
                : ("Sudah versi terbaru (v" + SCRIPT_VERSION + ").")
        };
    }

    function isValidTypeDeckPayload(content) {
        return (
            typeof content === "string" &&
            content.length > 5000 &&
            content.indexOf("var SCRIPT_NAME = \"TypeDeck\";") >= 0 &&
            content.indexOf("function buildUI(") >= 0 &&
            content.indexOf("buildUI(thisObj);") >= 0
        );
    }

    function installUpdate(downloadUrl, remoteVersion) {
        if (!hasNetworkPermission()) {
            return {
                ok: false,
                message: "Aktifkan izin AE dulu: Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network."
            };
        }
        var targetUrl = downloadUrl ? downloadUrl : DEFAULT_DOWNLOAD_URL;
        if (targetUrl.indexOf(REPO_RAW_BASE) !== 0) {
            return {
                ok: false,
                message: "URL update ditolak (harus berasal dari repo resmi khallure/TypeDeck-AE)."
            };
        }

        var tmpJsx = new File(Folder.temp.fsName + "/TypeDeck_update.jsx");
        var fetched = downloadToFile(targetUrl, tmpJsx);
        if (!fetched) {
            try { if (tmpJsx.exists) { tmpJsx.remove(); } } catch (eRm1) {}
            return {
                ok: false,
                message: "Gagal mengunduh TypeDeck.jsx terbaru dari GitHub."
            };
        }

        var newContent = readUtf8File(tmpJsx);
        try { if (tmpJsx.exists) { tmpJsx.remove(); } } catch (eRm2) {}

        if (!isValidTypeDeckPayload(newContent)) {
            return {
                ok: false,
                message: "Download korup atau tidak valid. File TypeDeck.jsx lokal tetap aman (tidak ditimpa)."
            };
        }

        var selfPath = (typeof $ !== "undefined" && $.fileName) ? String($.fileName) : "";
        if (!selfPath) {
            return {
                ok: false,
                message: "Lokasi file script tidak terdeteksi. Jalankan installer ulang dari repo."
            };
        }
        var selfFile = new File(selfPath);
        if (!selfFile.exists) {
            return {
                ok: false,
                message: "File script aktif tidak ditemukan di: " + selfPath
            };
        }

        try {
            var bakFile = new File(selfFile.fsName + ".bak");
            selfFile.copy(bakFile);
        } catch (eBak) {}

        try {
            selfFile.encoding = "UTF-8";
            if (!selfFile.open("w")) {
                return {
                    ok: false,
                    readOnly: true,
                    message: "Tidak punya izin tulis ke " + selfFile.fsName + " (mungkin di Program Files). Install 1x pakai install-windows.bat (User Scope) agar auto-update jalan tanpa Admin."
                };
            }
            selfFile.write(newContent);
            selfFile.close();
        } catch (err) {
            try { selfFile.close(); } catch (eClose) {}
            return {
                ok: false,
                message: "Gagal menyimpan update ke disk: " + err.toString()
            };
        }

        return {
            ok: true,
            version: remoteVersion
        };
    }

    // -------------------------------------------------------------------------
    // ScriptUI Dockable Panel
    // -------------------------------------------------------------------------

    function buildUI(obj) {
        var win = (obj instanceof Panel)
            ? obj
            : new Window("palette", SCRIPT_NAME + " v" + SCRIPT_VERSION, undefined, { resizeable: true });

        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.spacing = 6;
        win.margins = 10;

        // Header
        var hdr = win.add("group");
        hdr.orientation = "row";
        hdr.alignChildren = ["left", "center"];
        hdr.spacing = 6;
        var titleTxt = hdr.add("statictext", undefined, SCRIPT_NAME + " v" + SCRIPT_VERSION);
        try {
            titleTxt.graphics.font = ScriptUI.newFont(titleTxt.graphics.font.name, "BOLD", 13);
        } catch (eFont) {}
        var subTxt = hdr.add("statictext", undefined, "— Kinetic & Loop Preset Deck");
        try {
            subTxt.graphics.font = ScriptUI.newFont(subTxt.graphics.font.name, "REGULAR", 10);
        } catch (eFont2) {}

        // Tabbed Panel
        var tabs = win.add("tabbedpanel");
        tabs.alignChildren = ["fill", "fill"];

        function buildAnimTab(tabTitle, presets, isAppleTab) {
            var tab = tabs.add("tab", undefined, tabTitle);
            tab.orientation = "column";
            tab.alignChildren = ["fill", "top"];
            tab.spacing = 6;
            tab.margins = 8;

            var labels = [];
            var i;
            for (i = 0; i < presets.length; i++) {
                labels.push((i + 1) + ". " + presets[i].name);
            }
            var lb = tab.add("listbox", undefined, labels);
            lb.preferredSize = [300, isAppleTab ? 128 : 142];
            lb.selection = 0;

            var descTxt = tab.add("statictext", undefined, presets[0].desc, { multiline: true });
            descTxt.preferredSize = [300, 28];
            try {
                descTxt.graphics.font = ScriptUI.newFont(descTxt.graphics.font.name, "REGULAR", 10);
            } catch (eF) {}

            var autoDefChk = tab.add("checkbox", undefined, "Auto-isi parameter default saat pilih preset");
            autoDefChk.value = true;

            var r1 = tab.add("group");
            r1.orientation = "row";
            r1.alignChildren = ["left", "center"];
            r1.spacing = 6;
            r1.add("statictext", undefined, "By:");
            var unitDd = r1.add("dropdownlist", undefined, UNIT_OPTIONS);
            unitDd.selection = 0;
            unitDd.preferredSize = [132, 22];
            r1.add("statictext", undefined, "Dir:");
            var dirDd = r1.add("dropdownlist", undefined, DIR_OPTIONS);
            dirDd.selection = 0;
            dirDd.preferredSize = [110, 22];

            var r2 = tab.add("group");
            r2.orientation = "row";
            r2.alignChildren = ["left", "center"];
            r2.spacing = 6;
            r2.add("statictext", undefined, "Ease:");
            var easeDd = r2.add("dropdownlist", undefined, EASE_OPTIONS);
            easeDd.selection = presets[0].ease ? (presets[0].ease - 1) : 0;
            easeDd.preferredSize = [148, 22];
            r2.add("statictext", undefined, "Dur(s):");
            var durEdit = r2.add("edittext", undefined, String(presets[0].dur ? presets[0].dur : 0.8));
            durEdit.characters = 4;

            var r3 = tab.add("group");
            r3.orientation = "row";
            r3.alignChildren = ["left", "center"];
            r3.spacing = 6;
            r3.add("statictext", undefined, "Stagger (%):");
            var stagEdit = r3.add("edittext", undefined, String(presets[0].stagger ? presets[0].stagger : 55));
            stagEdit.characters = 4;
            r3.add("statictext", undefined, "Power (%):");
            var pwrEdit = r3.add("edittext", undefined, "100");
            pwrEdit.characters = 4;

            var btnRow = tab.add("group");
            btnRow.orientation = "row";
            btnRow.alignChildren = ["fill", "center"];
            btnRow.spacing = 6;
            var btnIn = btnRow.add("button", undefined, "Apply IN");
            var btnOut = btnRow.add("button", undefined, "Apply OUT");
            var btnBoth = btnRow.add("button", undefined, "IN + OUT");

            function syncDefaultsFromPreset(p) {
                descTxt.text = p.desc;
                if (!autoDefChk.value) {
                    return;
                }
                if (p.slot === "LOOP") {
                    unitDd.selection = 0;
                    dirDd.selection = (p.dir ? p.dir - 1 : 0);
                    return;
                }
                unitDd.selection = 0;
                dirDd.selection = (p.dir ? p.dir - 1 : 0);
                easeDd.selection = (p.ease ? p.ease - 1 : 0);
                durEdit.text = String(p.dur);
                stagEdit.text = String(p.stagger);
                pwrEdit.text = "100";
            }

            lb.onChange = function () {
                if (lb.selection !== null) {
                    syncDefaultsFromPreset(presets[lb.selection.index]);
                }
            };

            function getOpts() {
                var d = Math.max(0.05, parseNum(durEdit.text, 0.8));
                var st = Math.min(95, Math.max(0, parseNum(stagEdit.text, 55)));
                var pw = Math.max(0, parseNum(pwrEdit.text, 100));
                durEdit.text = String(d);
                stagEdit.text = String(st);
                pwrEdit.text = String(pw);
                return {
                    unitIdx: (unitDd.selection !== null) ? unitDd.selection.index : 0,
                    dir: (dirDd.selection !== null) ? (dirDd.selection.index + 1) : 1,
                    ease: (easeDd.selection !== null) ? (easeDd.selection.index + 1) : 1,
                    dur: d,
                    stagger: st,
                    power: pw
                };
            }

            function executePreset(mode) {
                var comp = app.project.activeItem;
                if (!comp || !(comp instanceof CompItem)) {
                    alert("Buka Composition dulu sebelum Apply preset.", SCRIPT_NAME);
                    return;
                }
                if (comp.selectedLayers.length === 0) {
                    alert("Pilih minimal 1 layer di Timeline.", SCRIPT_NAME);
                    return;
                }
                var idx = (lb.selection !== null) ? lb.selection.index : 0;
                var preset = presets[idx];
                var opts = getOpts();

                app.beginUndoGroup(SCRIPT_NAME + ": Apply " + preset.name);
                var textCnt = 0;
                var fbCnt = 0;
                var k;
                try {
                    for (k = 0; k < comp.selectedLayers.length; k++) {
                        var lyr = comp.selectedLayers[k];
                        var isTxt = (lyr instanceof TextLayer);

                        if (preset.slot === "LOOP") {
                            var loopOpts = {
                                sync: true,
                                cycles: preset.cycles ? preset.cycles : 1,
                                power: opts.power,
                                unitIdx: opts.unitIdx,
                                dir: opts.dir,
                                spread: preset.spread ? preset.spread : 0.45
                            };
                            applyLoopPreset(lyr, preset, loopOpts);
                        } else if (mode === "IN" || mode === "OUT") {
                            applyInOutPreset(comp, lyr, preset, mode, opts);
                        } else {
                            applyInOutPreset(comp, lyr, preset, "IN", opts);
                            applyInOutPreset(comp, lyr, preset, "OUT", opts);
                        }

                        if (isTxt) {
                            textCnt++;
                        } else {
                            fbCnt++;
                        }
                    }
                } catch (err) {
                    alert("Error saat apply preset: " + err.toString(), SCRIPT_NAME);
                } finally {
                    app.endUndoGroup();
                }

                var targetTag = (preset.slot === "LOOP") ? "LOOP" : mode;
                var layerInfo = (textCnt > 0 && fbCnt > 0)
                    ? (textCnt + " Text + " + fbCnt + " Non-Text")
                    : ((textCnt > 0) ? (textCnt + " Text layer") : (fbCnt + " Non-Text fallback"));
                statusTxt.text = "Applied [" + targetTag + "]: " + preset.name + " -> " + layerInfo + ".";
            }

            btnIn.onClick = function () { executePreset("IN"); };
            btnOut.onClick = function () { executePreset("OUT"); };
            btnBoth.onClick = function () { executePreset("INOUT"); };
        }

        // Tab 1: Apple & Tab 2: IN / OUT
        buildAnimTab("Apple", APPLE_PRESETS, true);
        buildAnimTab("IN / OUT", INOUT_PRESETS, false);

        // Tab 3: LOOP
        var loopTab = tabs.add("tab", undefined, "LOOP");
        loopTab.orientation = "column";
        loopTab.alignChildren = ["fill", "top"];
        loopTab.spacing = 6;
        loopTab.margins = 8;

        var loopLabels = [];
        var li;
        for (li = 0; li < LOOP_PRESETS.length; li++) {
            loopLabels.push((li + 1) + ". " + LOOP_PRESETS[li].name);
        }
        var loopLb = loopTab.add("listbox", undefined, loopLabels);
        loopLb.preferredSize = [300, 128];
        loopLb.selection = 0;

        var loopDescTxt = loopTab.add("statictext", undefined, LOOP_PRESETS[0].desc, { multiline: true });
        loopDescTxt.preferredSize = [300, 28];
        try {
            loopDescTxt.graphics.font = ScriptUI.newFont(loopDescTxt.graphics.font.name, "REGULAR", 10);
        } catch (eLF) {}

        var syncChk = loopTab.add("checkbox", undefined, "Seamless Sync ke Comp Duration");
        syncChk.value = true;

        var lr1 = loopTab.add("group");
        lr1.orientation = "row";
        lr1.alignChildren = ["left", "center"];
        lr1.spacing = 6;
        lr1.add("statictext", undefined, "By:");
        var loopUnitDd = lr1.add("dropdownlist", undefined, UNIT_OPTIONS);
        loopUnitDd.selection = 0;
        loopUnitDd.preferredSize = [132, 22];
        lr1.add("statictext", undefined, "Dir:");
        var loopDirDd = lr1.add("dropdownlist", undefined, DIR_OPTIONS);
        loopDirDd.selection = 0;
        loopDirDd.preferredSize = [110, 22];

        var lr2 = loopTab.add("group");
        lr2.orientation = "row";
        lr2.alignChildren = ["left", "center"];
        lr2.spacing = 6;
        lr2.add("statictext", undefined, "Cycles:");
        var cycEdit = lr2.add("edittext", undefined, String(LOOP_PRESETS[0].cycles));
        cycEdit.characters = 4;
        lr2.add("statictext", undefined, "Power(%):");
        var lpPwrEdit = lr2.add("edittext", undefined, "100");
        lpPwrEdit.characters = 4;
        lr2.add("statictext", undefined, "Spread:");
        var spreadEdit = lr2.add("edittext", undefined, String(LOOP_PRESETS[0].spread));
        spreadEdit.characters = 4;

        var lBtnRow = loopTab.add("group");
        lBtnRow.orientation = "row";
        lBtnRow.alignChildren = ["fill", "center"];
        lBtnRow.spacing = 6;
        var applyLoopBtn = lBtnRow.add("button", undefined, "Apply LOOP");
        var remLoopBtn = lBtnRow.add("button", undefined, "Hapus LOOP");

        loopLb.onChange = function () {
            if (loopLb.selection !== null) {
                var p = LOOP_PRESETS[loopLb.selection.index];
                loopDescTxt.text = p.desc;
                cycEdit.text = String(p.cycles);
                spreadEdit.text = String(p.spread);
            }
        };

        applyLoopBtn.onClick = function () {
            var comp = app.project.activeItem;
            if (!comp || !(comp instanceof CompItem)) {
                alert("Buka Composition dulu sebelum Apply LOOP.", SCRIPT_NAME);
                return;
            }
            if (comp.selectedLayers.length === 0) {
                alert("Pilih minimal 1 layer di Timeline.", SCRIPT_NAME);
                return;
            }
            var idx = (loopLb.selection !== null) ? loopLb.selection.index : 0;
            var preset = LOOP_PRESETS[idx];
            var cyc = Math.max(1, Math.round(parseNum(cycEdit.text, 4)));
            var pw = Math.max(0, parseNum(lpPwrEdit.text, 100));
            var spr = Math.max(0, parseNum(spreadEdit.text, 0.45));
            cycEdit.text = String(cyc);
            lpPwrEdit.text = String(pw);
            spreadEdit.text = String(spr);

            var loopOpts = {
                sync: syncChk.value,
                cycles: cyc,
                power: pw,
                unitIdx: (loopUnitDd.selection !== null) ? loopUnitDd.selection.index : 0,
                dir: (loopDirDd.selection !== null) ? (loopDirDd.selection.index + 1) : 1,
                spread: spr
            };

            app.beginUndoGroup(SCRIPT_NAME + ": Apply LOOP " + preset.name);
            var textCnt = 0;
            var fbCnt = 0;
            var k;
            try {
                for (k = 0; k < comp.selectedLayers.length; k++) {
                    var lyr = comp.selectedLayers[k];
                    if (applyLoopPreset(lyr, preset, loopOpts)) {
                        textCnt++;
                    } else {
                        fbCnt++;
                    }
                }
            } catch (err) {
                alert("Error saat apply LOOP: " + err.toString(), SCRIPT_NAME);
            } finally {
                app.endUndoGroup();
            }

            var syncNote = loopOpts.sync
                ? ("Sync " + round2(comp.duration) + "s (" + cyc + "x = " + round2(comp.duration / cyc) + "s/cyc)")
                : ("Manual (" + cyc + " cycles)");
            statusTxt.text = "Applied [LOOP]: " + preset.name + " (" + (textCnt + fbCnt) + " layer). " + syncNote;
        };

        remLoopBtn.onClick = function () {
            var comp = app.project.activeItem;
            if (!comp || !(comp instanceof CompItem) || comp.selectedLayers.length === 0) {
                alert("Pilih layer di Timeline dulu.", SCRIPT_NAME);
                return;
            }
            app.beginUndoGroup(SCRIPT_NAME + ": Remove LOOP");
            var k;
            try {
                for (k = 0; k < comp.selectedLayers.length; k++) {
                    cleanSlot(comp.selectedLayers[k], "LOOP");
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Slot [LOOP] dibersihkan dari " + comp.selectedLayers.length + " layer.";
        };

        // Tab 4: Tools
        var toolsTab = tabs.add("tab", undefined, "Tools");
        toolsTab.orientation = "column";
        toolsTab.alignChildren = ["fill", "top"];
        toolsTab.spacing = 6;
        toolsTab.margins = 8;

        var utilPnl = toolsTab.add("panel", undefined, "Motion & Text Utilities");
        utilPnl.orientation = "column";
        utilPnl.alignChildren = ["fill", "top"];
        utilPnl.spacing = 5;
        utilPnl.margins = [8, 12, 8, 8];

        var uRow1 = utilPnl.add("group");
        uRow1.orientation = "row";
        uRow1.alignChildren = ["fill", "center"];
        var btnCenter = uRow1.add("button", undefined, "Center Anchor Point");
        var btnMBlur = uRow1.add("button", undefined, "Toggle Motion Blur");

        var uRow2 = utilPnl.add("group");
        uRow2.orientation = "row";
        uRow2.alignChildren = ["fill", "center"];
        var btnSplitLines = uRow2.add("button", undefined, "Split Text -> Lines");
        var btnSplitWords = uRow2.add("button", undefined, "Split Text -> Words");

        var uRow3 = utilPnl.add("group");
        uRow3.orientation = "row";
        uRow3.alignChildren = ["fill", "center"];
        var btnMatte = uRow3.add("button", undefined, "Add / Remove Auto Matte");
        var btnMarkers = uRow3.add("button", undefined, "Add IN / OUT Markers");

        var rstPnl = toolsTab.add("panel", undefined, "Reset Animasi");
        rstPnl.orientation = "row";
        rstPnl.alignChildren = ["fill", "center"];
        rstPnl.spacing = 5;
        rstPnl.margins = [8, 12, 8, 8];

        var btnRstIn = rstPnl.add("button", undefined, "Reset IN");
        var btnRstLoop = rstPnl.add("button", undefined, "Reset LOOP");
        var btnRstOut = rstPnl.add("button", undefined, "Reset OUT");
        var btnRstAll = rstPnl.add("button", undefined, "Reset ALL");

        function requireSelected() {
            var comp = app.project.activeItem;
            if (!comp || !(comp instanceof CompItem)) {
                alert("Buka Composition dulu.", SCRIPT_NAME);
                return null;
            }
            if (comp.selectedLayers.length === 0) {
                alert("Pilih minimal 1 layer di Timeline.", SCRIPT_NAME);
                return null;
            }
            return comp;
        }

        function snapshotSelection(comp) {
            var arr = [];
            var i;
            for (i = 0; i < comp.selectedLayers.length; i++) {
                arr.push(comp.selectedLayers[i]);
            }
            return arr;
        }

        btnCenter.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Center Anchor Point");
            var cnt = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    if (centerLayerAnchor(comp, sel[i])) {
                        cnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Center Anchor selesai pada " + cnt + " layer.";
        };

        btnMBlur.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Toggle Motion Blur");
            comp.motionBlur = true;
            var onCnt = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    sel[i].motionBlur = !sel[i].motionBlur;
                    if (sel[i].motionBlur) {
                        onCnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Comp Motion Blur ON. Selected layer aktif: " + onCnt + "/" + sel.length + ".";
        };

        btnSplitLines.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Split Text to Lines");
            var total = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    total += splitTextToLines(comp, sel[i]);
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = (total > 0)
                ? ("Split Lines berhasil: " + total + " layer baru dibuat.")
                : "Tidak ada teks multi-baris untuk di-split.";
        };

        btnSplitWords.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Split Text to Words");
            var total = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    total += splitTextToWords(comp, sel[i]);
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = (total > 0)
                ? ("Split Words berhasil: " + total + " layer baru dibuat.")
                : "Tidak ada teks multi-kata untuk di-split.";
        };

        btnMatte.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Toggle Auto Matte");
            var added = 0;
            var removed = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    var lyr = sel[i];
                    if (lyr.name.indexOf(MATTE_PREFIX) === 0) {
                        continue;
                    }
                    if (findAttachedMatteLayer(comp, lyr) !== null) {
                        removeAutoMatte(comp, lyr);
                        removed++;
                    } else {
                        addAutoMatte(comp, lyr);
                        added++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Auto Matte: +" + added + " dibuat, -" + removed + " dihapus.";
        };

        btnMarkers.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Add IN/OUT Markers");
            var cnt = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    if (addInOutMarkers(sel[i])) {
                        cnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Marker IN & OUT ditambahkan ke " + cnt + " layer (geser marker untuk re-time).";
        };

        function runReset(slotKey) {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Reset " + slotKey);
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    cleanSlot(sel[i], slotKey);
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Reset [" + slotKey + "] selesai pada " + sel.length + " layer.";
        }

        btnRstIn.onClick = function () { runReset("IN"); };
        btnRstLoop.onClick = function () { runReset("LOOP"); };
        btnRstOut.onClick = function () { runReset("OUT"); };
        btnRstAll.onClick = function () { runReset("ALL"); };

        var updPnl = toolsTab.add("panel", undefined, "Updates (GitHub Auto-Updater)");
        updPnl.orientation = "column";
        updPnl.alignChildren = ["fill", "top"];
        updPnl.spacing = 4;
        updPnl.margins = [8, 12, 8, 8];

        var updStateTxt = updPnl.add("statictext", undefined, "Versi terpasang: v" + SCRIPT_VERSION, { multiline: true });
        updStateTxt.preferredSize = [290, 26];
        try {
            updStateTxt.graphics.font = ScriptUI.newFont(updStateTxt.graphics.font.name, "REGULAR", 10);
        } catch (eUF) {}

        var autoUpdChk = updPnl.add("checkbox", undefined, "Auto-check update saat panel dibuka (1x / 24 jam)");
        autoUpdChk.value = (getSetting("autoCheck", "1") === "1");
        autoUpdChk.onClick = function () {
            saveSetting("autoCheck", autoUpdChk.value ? "1" : "0");
        };

        var updBtnRow = updPnl.add("group");
        updBtnRow.orientation = "row";
        updBtnRow.alignChildren = ["fill", "center"];
        updBtnRow.spacing = 6;
        var btnCheckUpd = updBtnRow.add("button", undefined, "Check Update");
        var btnInstallUpd = updBtnRow.add("button", undefined, "Update Now");
        btnInstallUpd.enabled = false;

        var pendingUpdate = null;

        function handleUpdateCheckResult(res, silentMode) {
            if (!res.ok) {
                pendingUpdate = null;
                btnInstallUpd.enabled = false;
                if (!silentMode && res.message) {
                    updStateTxt.text = res.message;
                    statusTxt.text = res.message;
                }
                return;
            }
            if (res.hasUpdate) {
                pendingUpdate = res;
                btnInstallUpd.enabled = true;
                var infoStr = "Update v" + res.remoteVersion + " tersedia!" + (res.changelog ? (" " + res.changelog) : "");
                updStateTxt.text = infoStr;
                statusTxt.text = "Update TypeDeck v" + res.remoteVersion + " tersedia! Buka tab Tools -> Update Now.";
            } else {
                pendingUpdate = null;
                btnInstallUpd.enabled = false;
                updStateTxt.text = "Sudah versi terbaru (v" + SCRIPT_VERSION + ").";
                if (!silentMode) {
                    statusTxt.text = "TypeDeck v" + SCRIPT_VERSION + " sudah versi terbaru.";
                }
            }
        }

        btnCheckUpd.onClick = function () {
            updStateTxt.text = "Mengecek update ke GitHub...";
            var res = checkForUpdate(false);
            handleUpdateCheckResult(res, false);
        };

        btnInstallUpd.onClick = function () {
            if (!pendingUpdate || !pendingUpdate.hasUpdate) {
                var recheck = checkForUpdate(false);
                handleUpdateCheckResult(recheck, false);
                if (!pendingUpdate || !pendingUpdate.hasUpdate) {
                    return;
                }
            }
            var inst = installUpdate(pendingUpdate.downloadUrl, pendingUpdate.remoteVersion);
            if (inst.ok) {
                btnInstallUpd.enabled = false;
                pendingUpdate = null;
                var okMsg = "Berhasil update ke v" + inst.version + "! Tutup & buka ulang Window > TypeDeck.jsx.";
                updStateTxt.text = okMsg;
                statusTxt.text = okMsg;
                alert(okMsg, SCRIPT_NAME);
            } else {
                updStateTxt.text = inst.message;
                statusTxt.text = inst.message;
                alert(inst.message, SCRIPT_NAME);
            }
        };

        // Status Footer
        var statusPnl = win.add("panel", undefined, "Status");
        statusPnl.orientation = "column";
        statusPnl.alignChildren = ["fill", "top"];
        statusPnl.margins = [8, 12, 8, 8];
        var statusTxt = statusPnl.add("statictext", undefined, "Pilih layer di Timeline lalu pilih preset.", { multiline: true });
        statusTxt.preferredSize = [300, 32];

        win.layout.layout(true);
        win.onResizing = win.onResize = function () {
            this.layout.resize();
        };

        if (win instanceof Window) {
            win.center();
            win.show();
        }

        // Silent startup update check (at most once per 24h, only when permission is granted)
        try {
            if (autoUpdChk.value && hasNetworkPermission()) {
                var lastMs = parseNum(getSetting("lastUpdateCheckMs", "0"), 0);
                var nowMs = (new Date()).getTime();
                if ((nowMs - lastMs) >= CHECK_INTERVAL_MS) {
                    var silentRes = checkForUpdate(true);
                    if (silentRes.ok) {
                        handleUpdateCheckResult(silentRes, true);
                    }
                }
            }
        } catch (eAuto) {}

        return win;
    }

    buildUI(thisObj);
})(this);
