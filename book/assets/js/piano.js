/*
 * piano.js — 网页钢琴（2026-12-03）
 * ------------------------------------------------------------
 * 电脑版：按真实键盘布局画（Tab/Caps/Shift 错位、宽键、空格、小键盘），
 *         每个发声键上同时写物理键名和简谱音；R / Y / V 不响。
 * 手机版：3 行 × 7 个白键（低 / 中 / 高），只有自然音。
 * 跟弹：由 works.js 驱动，这里提供 setTonic / setTargets / clearTargets。
 * 音色：Salamander Grand Piano 采样内嵌在 piano-samples.js，按最近采样移调，
 *       第一次进琴才注入，不联网也能响。
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------
     一 · 音高与键位
     ------------------------------------------------------------ */

  var NOTE_OFFSET = {
    "1": 0, "2": 2, "3": 4, "4": 5, "5": 7, "6": 9, "7": 11,
    "#1": 1, "#2": 3, "#4": 6, "#5": 8, "#6": 10
  };

  /* 电脑键盘：按真实键盘的六行画；t: n=发声键 / s=结构键 / g=空档 / d=红键 */
  var KB_FN = [
    { t: "s", legend: "Esc", w: 1 },
    { t: "g", w: 0.25 },
    { t: "n", code: "F1", o: 6, d: "1", legend: "F1" },
    { t: "n", code: "F2", o: 6, d: "2", legend: "F2" },
    { t: "n", code: "F3", o: 6, d: "3", legend: "F3" },
    { t: "n", code: "F4", o: 6, d: "4", legend: "F4" },
    { t: "g", w: 0.5 },
    { t: "n", code: "F5", o: 6, d: "5", legend: "F5" },
    { t: "n", code: "F6", o: 6, d: "6", legend: "F6" },
    { t: "n", code: "F7", o: 6, d: "7", legend: "F7" },
    { t: "n", code: "F8", o: 6, d: "#1", legend: "F8" },
    { t: "g", w: 0.5 },
    { t: "n", code: "F9", o: 6, d: "#2", legend: "F9" },
    { t: "n", code: "F10", o: 6, d: "#4", legend: "F10" },
    { t: "s", legend: "F11", w: 1 },
    { t: "s", legend: "F12", w: 1 }
  ];

  var KB_MAIN = [
    /* 数字行：高 1（八度 5） */
    [
      { t: "s", legend: "`", w: 1 },
      { t: "n", code: "Digit1", o: 5, d: "1", legend: "1" },
      { t: "n", code: "Digit2", o: 5, d: "2", legend: "2" },
      { t: "n", code: "Digit3", o: 5, d: "3", legend: "3" },
      { t: "n", code: "Digit4", o: 5, d: "4", legend: "4" },
      { t: "n", code: "Digit5", o: 5, d: "5", legend: "5" },
      { t: "n", code: "Digit6", o: 5, d: "6", legend: "6" },
      { t: "n", code: "Digit7", o: 5, d: "7", legend: "7" },
      { t: "n", code: "Digit8", o: 5, d: "#1", legend: "8" },
      { t: "n", code: "Digit9", o: 5, d: "#2", legend: "9" },
      { t: "n", code: "Digit0", o: 5, d: "#4", legend: "0" },
      { t: "s", legend: "-", w: 1 },
      { t: "s", legend: "=", w: 1 },
      { t: "s", legend: "Backspace", w: 2 }
    ],
    /* Tab / QWERTY 行：中音（八度 4） */
    [
      { t: "s", legend: "Tab", w: 1.5 },
      { t: "n", code: "KeyQ", o: 4, d: "1", legend: "Q" },
      { t: "n", code: "KeyW", o: 4, d: "2", legend: "W" },
      { t: "n", code: "KeyE", o: 4, d: "3", legend: "E" },
      { t: "d", dead: "R", legend: "R" },
      { t: "n", code: "KeyT", o: 4, d: "4", legend: "T" },
      { t: "d", dead: "Y", legend: "Y" },
      { t: "n", code: "KeyU", o: 4, d: "5", legend: "U" },
      { t: "n", code: "KeyI", o: 4, d: "6", legend: "I" },
      { t: "n", code: "KeyO", o: 4, d: "7", legend: "O" },
      { t: "n", code: "KeyP", o: 4, d: "#1", legend: "P" },
      { t: "n", code: "BracketLeft", o: 4, d: "#2", legend: "[" },
      { t: "n", code: "BracketRight", o: 4, d: "#4", legend: "]" },
      { t: "s", legend: "\\", w: 1.5 }
    ],
    /* Caps / ASDF 行：低 1（八度 3） */
    [
      { t: "s", legend: "Caps", w: 1.75 },
      { t: "n", code: "KeyA", o: 3, d: "1", legend: "A" },
      { t: "n", code: "KeyS", o: 3, d: "2", legend: "S" },
      { t: "n", code: "KeyD", o: 3, d: "3", legend: "D" },
      { t: "n", code: "KeyF", o: 3, d: "4", legend: "F" },
      { t: "n", code: "KeyG", o: 3, d: "5", legend: "G" },
      { t: "n", code: "KeyH", o: 3, d: "6", legend: "H" },
      { t: "n", code: "KeyJ", o: 3, d: "7", legend: "J" },
      { t: "n", code: "KeyK", o: 3, d: "#1", legend: "K" },
      { t: "n", code: "KeyL", o: 3, d: "#2", legend: "L" },
      { t: "n", code: "Semicolon", o: 3, d: "#4", legend: ";" },
      { t: "s", legend: "'", w: 1 },
      { t: "s", legend: "Enter", w: 2.25 }
    ],
    /* Shift / ZXCV 行：最低（八度 2） */
    [
      { t: "s", legend: "Shift", w: 2.25 },
      { t: "n", code: "KeyZ", o: 2, d: "1", legend: "Z" },
      { t: "n", code: "KeyX", o: 2, d: "2", legend: "X" },
      { t: "n", code: "KeyC", o: 2, d: "3", legend: "C" },
      { t: "d", dead: "V", legend: "V" },
      { t: "n", code: "KeyB", o: 2, d: "4", legend: "B" },
      { t: "n", code: "KeyN", o: 2, d: "5", legend: "N" },
      { t: "n", code: "KeyM", o: 2, d: "6", legend: "M" },
      { t: "n", code: "Comma", o: 2, d: "7", legend: "," },
      { t: "n", code: "Period", o: 2, d: "#1", legend: "." },
      { t: "n", code: "Slash", o: 2, d: "#2", legend: "/" },
      { t: "n", code: "ShiftRight", o: 2, d: "#4", legend: "Shift", w: 2.75 }
    ],
    /* 底行：结构键 */
    [
      { t: "s", legend: "Ctrl", w: 1.25 },
      { t: "s", legend: "Win", w: 1.25 },
      { t: "s", legend: "Alt", w: 1.25 },
      { t: "s", legend: "Space", w: 6.25 },
      { t: "s", legend: "Alt", w: 1.25 },
      { t: "s", legend: "Win", w: 1.25 },
      { t: "s", legend: "Menu", w: 1.25 },
      { t: "s", legend: "Ctrl", w: 1.25 }
    ]
  ];

  /* 钢琴键盘布局（站主 2026-12-04 指定，对照「键盘分布图2」）：
     每一排 10 个键连续排 1 2 3 4 5 6 7 #1 #2 #4，R / Y / V 不再是空键：
       Q=1 W=2 E=3 R=4 T=5 Y=6 U=7 I=#1 O=#2 P=#4（[ ] 是结构键）
       Z=1 X=2 C=3 V=4 B=5 N=6 M=7 ,=#1 .=#2 /=#4（右 Shift 是结构键）
     数字行、F1–F10、A 排、小键盘两套布局一样。 */
  var KB_MAIN_PIANO = [
    KB_MAIN[0],
    [
      { t: "s", legend: "Tab", w: 1.5 },
      { t: "n", code: "KeyQ", o: 4, d: "1", legend: "Q" },
      { t: "n", code: "KeyW", o: 4, d: "2", legend: "W" },
      { t: "n", code: "KeyE", o: 4, d: "3", legend: "E" },
      { t: "n", code: "KeyR", o: 4, d: "4", legend: "R" },
      { t: "n", code: "KeyT", o: 4, d: "5", legend: "T" },
      { t: "n", code: "KeyY", o: 4, d: "6", legend: "Y" },
      { t: "n", code: "KeyU", o: 4, d: "7", legend: "U" },
      { t: "n", code: "KeyI", o: 4, d: "#1", legend: "I" },
      { t: "n", code: "KeyO", o: 4, d: "#2", legend: "O" },
      { t: "n", code: "KeyP", o: 4, d: "#4", legend: "P" },
      { t: "s", legend: "[", w: 1 },
      { t: "s", legend: "]", w: 1 },
      { t: "s", legend: "\\", w: 1.5 }
    ],
    KB_MAIN[2],
    [
      { t: "s", legend: "Shift", w: 2.25 },
      { t: "n", code: "KeyZ", o: 2, d: "1", legend: "Z" },
      { t: "n", code: "KeyX", o: 2, d: "2", legend: "X" },
      { t: "n", code: "KeyC", o: 2, d: "3", legend: "C" },
      { t: "n", code: "KeyV", o: 2, d: "4", legend: "V" },
      { t: "n", code: "KeyB", o: 2, d: "5", legend: "B" },
      { t: "n", code: "KeyN", o: 2, d: "6", legend: "N" },
      { t: "n", code: "KeyM", o: 2, d: "7", legend: "M" },
      { t: "n", code: "Comma", o: 2, d: "#1", legend: "," },
      { t: "n", code: "Period", o: 2, d: "#2", legend: "." },
      { t: "n", code: "Slash", o: 2, d: "#4", legend: "/" },
      { t: "s", legend: "Shift", w: 2.75 }
    ],
    KB_MAIN[4]
  ];

  /* 小键盘：4 列 × 5 行；#5 / #6 挂在 7/8、4/5、1/2、0/.、+/⏎ 上 */
  var KB_PAD = [
    [
      { t: "s", legend: "Num" },
      { t: "s", legend: "/" },
      { t: "s", legend: "*" },
      { t: "s", legend: "-" }
    ],
    [
      { t: "n", code: "Numpad7", o: 6, d: "#5", legend: "7" },
      { t: "n", code: "Numpad8", o: 6, d: "#6", legend: "8" },
      { t: "s", legend: "9" },
      { t: "n", code: "NumpadAdd", o: 2, d: "#5", legend: "+", rowspan: 2 }
    ],
    [
      { t: "n", code: "Numpad4", o: 5, d: "#5", legend: "4" },
      { t: "n", code: "Numpad5", o: 5, d: "#6", legend: "5" },
      { t: "s", legend: "6" }
    ],
    [
      { t: "n", code: "Numpad1", o: 4, d: "#5", legend: "1" },
      { t: "n", code: "Numpad2", o: 4, d: "#6", legend: "2" },
      { t: "s", legend: "3" },
      { t: "n", code: "NumpadEnter", o: 2, d: "#6", legend: "⏎", rowspan: 2 }
    ],
    [
      { t: "n", code: "Numpad0", o: 3, d: "#5", legend: "0", colspan: 2 },
      { t: "n", code: "NumpadDecimal", o: 3, d: "#6", legend: "." }
    ]
  ];

  var MOBILE_ROWS = [5, 4, 3];

  /* ------------------------------------------------------------
     二 · 状态
     ------------------------------------------------------------ */

  var settings = readSettings();
  var ctx = null;
  var master = null;
  var compressor = null;
  var buffers = [];
  var ready = false;
  var loading = null;
  var samplesPromise = null;

  var mounted = false;
  var layout = "desktop";
  var layoutMode = "vrchat";
  var tonic = 0;
  var keyName = "C";
  var statusCb = null;
  var tonicCb = null;

  var active = {};          /* midi -> { src, gain, el, startAt } */
  var held = {};            /* code -> midi */
  var codeKey = {};         /* code -> { o, d, el } */
  var keyById = {};         /* "4-1" -> el */
  var pointerKey = {};      /* pointerId -> { midi, el } */
  var targets = [];         /* 跟弹目标元素 */

  function readSettings() {
    var out = { volume: 80, delay: 0 };
    try {
      var raw = window.localStorage.getItem("skip.piano.settings");
      if (raw) {
        var o = JSON.parse(raw);
        if (typeof o.volume === "number") out.volume = Math.max(0, Math.min(100, o.volume));
        if (typeof o.delay === "number") out.delay = Math.max(0, Math.min(300, o.delay));
      }
    } catch (e) {}
    return out;
  }

  function saveSettings() {
    try {
      window.localStorage.setItem("skip.piano.settings", JSON.stringify(settings));
    } catch (e) {}
  }

  function setStatus(s) {
    if (typeof statusCb === "function") {
      try { statusCb(s); } catch (e) {}
    }
  }

  function reportTonic() {
    if (typeof tonicCb === "function") {
      try { tonicCb(tonic, keyName); } catch (e) {}
    }
  }

  /* ------------------------------------------------------------
     三 · 小工具
     ------------------------------------------------------------ */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function midiFor(o, d) {
    return 12 * (o + 1) + NOTE_OFFSET[d] + tonic;
  }

  function isSharp(d) {
    return d.charAt(0) === "#";
  }

  function keyId(o, d) {
    return o + "-" + d;
  }

  function noteName(d, o) {
    var names = { "1": "C", "2": "D", "3": "E", "4": "F", "5": "G", "6": "A", "7": "B" };
    var base = names[String(d).replace("#", "")] || "";
    var sharp = isSharp(d) ? "升" : "";
    var zone = o > 4 ? "高音" : o < 4 ? "低音" : "中音";
    return sharp + base + o + "，" + zone;
  }

  function dotsEl(o) {
    var diff = o - 4;
    var n = Math.abs(diff);
    if (!n) return null;
    var wrap = el("span", "kb-dots " + (diff > 0 ? "is-up" : "is-down"));
    for (var i = 0; i < n; i += 1) wrap.appendChild(el("i"));
    return { el: wrap, up: diff > 0 };
  }

  function noteEl(d) {
    var span = el("span", "kb-note");
    if (isSharp(d)) {
      span.appendChild(el("span", "kb-sharp", "#"));
      span.appendChild(document.createTextNode(d.slice(1)));
    } else {
      span.textContent = d;
    }
    return span;
  }

  function lyric(legend) {
    return el("span", "kb-legend", legend);
  }

  function setDown(midi, on) {
    var a = active[midi];
    if (a && a.el) a.el.classList.toggle("is-down", !!on);
  }

  /* ------------------------------------------------------------
     四 · 声音
     ------------------------------------------------------------ */

  function ensureAudio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        setStatus("error");
        return Promise.resolve(false);
      }
      try {
        ctx = new AC();
      } catch (e) {
        setStatus("error");
        return Promise.resolve(false);
      }
      master = ctx.createGain();
      master.gain.value = settings.volume / 100;
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 14;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;
      master.connect(compressor);
      compressor.connect(ctx.destination);
    }

    if (ctx.state === "suspended" && ctx.resume) {
      try { ctx.resume(); } catch (e) {}
    }

    if (!loading) loading = loadSamples();
    return loading;
  }

  function ensureSamples() {
    if (window.PIANO_SAMPLES && window.PIANO_SAMPLES.notes) return Promise.resolve(true);
    if (samplesPromise) return samplesPromise;
    samplesPromise = new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "./assets/js/piano-samples.js?v=20261203w2";
      s.async = true;
      s.onload = function () {
        resolve(!!(window.PIANO_SAMPLES && window.PIANO_SAMPLES.notes));
      };
      s.onerror = function () {
        resolve(false);
      };
      document.head.appendChild(s);
    });
    return samplesPromise;
  }

  function b64ToBuffer(b64) {
    var bin = window.atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function decodeOne(b64) {
    return new Promise(function (resolve, reject) {
      var buf = b64ToBuffer(b64);
      try {
        ctx.decodeAudioData(buf, resolve, reject);
      } catch (e) {
        reject(e);
      }
    });
  }

  function loadSamples() {
    setStatus("loading");
    return ensureSamples().then(function (ok) {
      if (!ok) {
        setStatus("error");
        loading = null;
        samplesPromise = null;
        return false;
      }
      return decodeAll(window.PIANO_SAMPLES.notes);
    });
  }

  function decodeAll(list) {
    var chain = Promise.resolve();
    list.forEach(function (n) {
      chain = chain
        .then(function () {
          return decodeOne(n.b64).then(function (buf) {
            buffers.push({ midi: n.midi, buffer: buf });
          });
        })
        .catch(function () {});
    });
    return chain.then(function () {
      buffers.sort(function (a, b) { return a.midi - b.midi; });
      ready = buffers.length > 0;
      setStatus(ready ? "ready" : "error");
      return ready;
    });
  }

  function nearest(midi) {
    var best = buffers[0];
    var bestD = Infinity;
    for (var i = 0; i < buffers.length; i += 1) {
      var d = Math.abs(buffers[i].midi - midi);
      if (d < bestD) { bestD = d; best = buffers[i]; }
    }
    return best;
  }

  function noteOn(midi, targetEl) {
    if (!ready || !ctx) return;
    if (active[midi]) stopNote(midi, true);

    var now = ctx.currentTime + Math.max(0, settings.delay) / 1000;
    var s = nearest(midi);
    var src = ctx.createBufferSource();
    src.buffer = s.buffer;
    src.playbackRate.value = Math.pow(2, (midi - s.midi) / 12);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.9, now + 0.008);
    src.connect(g);
    g.connect(master);
    try { src.start(now); } catch (e) { return; }

    active[midi] = { src: src, gain: g, startAt: now, el: targetEl || null };
    if (targetEl) {
      targetEl.classList.add("is-down");
      if (targetEl.classList.contains("is-target")) {
        targetEl.classList.add("is-hit");
        window.setTimeout(function () {
          targetEl.classList.remove("is-hit");
        }, 180);
      }
    }
  }

  function stopNote(midi, silent) {
    var a = active[midi];
    if (!a) return;
    delete active[midi];
    var t = ctx ? ctx.currentTime : 0;
    if (a.startAt > t + 0.03) {
      try { a.src.stop(); } catch (e) {}
      if (!silent && a.el) a.el.classList.remove("is-down");
      return;
    }
    try {
      a.gain.cancelScheduledValues(t);
      a.gain.setTargetAtTime(0.0001, t, 0.07);
      a.src.stop(t + 0.4);
    } catch (e) {}
    if (!silent && a.el) a.el.classList.remove("is-down");
  }

  /* 跟弹演示：按谱自动发声。给一个音、一个时长（秒），键盘上同时亮起。 */
  var demoTimers = {};

  function hit(o, d, dur) {
    if (!ready || !ctx) return;
    var el = keyById[keyId(o, d)] || null;
    var midi = midiFor(o, d);
    noteOn(midi, el);
    var ms = Math.max(120, Math.min(4000, (Number(dur) || 0.6) * 1000));
    if (demoTimers[midi]) window.clearTimeout(demoTimers[midi]);
    demoTimers[midi] = window.setTimeout(function () {
      delete demoTimers[midi];
      stopNote(midi, false);
    }, ms);
  }

  function allNotesOff() {
    Object.keys(demoTimers).forEach(function (m) {
      window.clearTimeout(demoTimers[m]);
      delete demoTimers[m];
    });
    releaseAll();
  }

  function releaseAll() {
    Object.keys(active).forEach(function (m) { stopNote(Number(m), true); });
    Object.keys(pointerKey).forEach(function (p) {
      var rec = pointerKey[p];
      if (rec && rec.el) rec.el.classList.remove("is-down");
      delete pointerKey[p];
    });
    held = {};
    Object.keys(keyById).forEach(function (id) {
      keyById[id].classList.remove("is-down");
    });
  }

  /* ------------------------------------------------------------
     五 · 键盘事件
     ------------------------------------------------------------ */

  function isTyping(e) {
    var t = e.target;
    if (!t) return false;
    var tag = (t.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable;
  }

  function onKeyDown(e) {
    if (!mounted) return;
    if (e.defaultPrevented || e.isComposing) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTyping(e)) return;
    var k = codeKey[e.code];
    if (!k) return;
    e.preventDefault();
    if (e.repeat || held[e.code]) return;
    var midi = midiFor(k.o, k.d);
    held[e.code] = midi;
    noteOn(midi, k.el);
  }

  function onKeyUp(e) {
    if (!mounted) return;
    if (held[e.code] === undefined) return;
    var midi = held[e.code];
    delete held[e.code];
    stopNote(midi, false);
  }

  /* ------------------------------------------------------------
     六 · 键位渲染
     ------------------------------------------------------------ */

  function bindPointer(btn, o, d) {
    btn.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      if (btn.setPointerCapture) {
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      }
      var midi = midiFor(o, d);
      pointerKey[e.pointerId] = { midi: midi, el: btn };
      noteOn(midi, btn);
    });

    function release(e) {
      var rec = pointerKey[e.pointerId];
      if (!rec) return;
      delete pointerKey[e.pointerId];
      if (rec.el) rec.el.classList.remove("is-down");
      stopNote(rec.midi, false);
    }

    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("lostpointercapture", release);
    btn.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }

  function makeNoteKey(code, legend, o, d, cls) {
    var btn = el("button", "kb-key is-note" + (isSharp(d) ? " is-black" : "") + (cls ? " " + cls : ""));
    btn.type = "button";
    btn.setAttribute("tabindex", "-1");
    btn.setAttribute("data-o", String(o));
    btn.setAttribute("data-d", d);
    btn.setAttribute("data-key", keyId(o, d));
    btn.setAttribute("aria-label", (legend ? legend + "，" : "") + noteName(d, o));
    btn.appendChild(lyric(legend));
    var dots = dotsEl(o);
    if (dots && dots.up) btn.appendChild(dots.el);
    btn.appendChild(noteEl(d));
    if (dots && !dots.up) btn.appendChild(dots.el);

    keyById[keyId(o, d)] = btn;
    if (code) codeKey[code] = { o: o, d: d, el: btn };
    bindPointer(btn, o, d);
    return btn;
  }

  function makeDeadKey(letter, legend) {
    var btn = el("button", "kb-key is-dead");
    btn.type = "button";
    btn.setAttribute("tabindex", "-1");
    btn.setAttribute("aria-label", letter + " 键，不发声");
    btn.appendChild(lyric(legend));
    btn.appendChild(el("span", "kb-dead-letter", letter));
    btn.appendChild(el("span", "kb-dead-x", "×"));
    return btn;
  }

  function makeStruct(legend, w) {
    var k = el("span", "kb-key is-struct");
    k.setAttribute("aria-hidden", "true");
    k.appendChild(lyric(legend));
    if (w) k.style.flex = "0 0 calc(var(--u) * " + w + " - var(--kg))";
    return k;
  }

  function makeSpec(spec) {
    if (spec.t === "g") {
      var g = el("span", "kb-gap");
      g.style.flex = "0 0 calc(var(--u) * " + spec.w + ")";
      return g;
    }
    if (spec.t === "d") return makeDeadKey(spec.dead, spec.legend);
    if (spec.t === "n") {
      var k = makeNoteKey(spec.code, spec.legend, spec.o, spec.d);
      if (spec.w) k.style.flex = "0 0 calc(var(--u) * " + spec.w + " - var(--kg))";
      return k;
    }
    return makeStruct(spec.legend, spec.w);
  }

  function buildDesktop(host, mode) {
    host.classList.remove("is-mobile");
    var piano = mode === "piano";
    var deck = el("div", "kb-deck");
    var head = el("div", "kb-deck-head");
    head.appendChild(el("span", "", piano ? "钢琴键盘 · 5 个八度" : "电脑键盘 · 5 个八度"));
    head.appendChild(
      el("span", "", piano ? "每排 10 个音连续排 1 2 3 4 5 6 7 #1 #2 #4" : "带数字的键才发声 · R / Y / V 不响")
    );
    deck.appendChild(head);

    var wrap = el("div", "kb-wrap");
    var kb = el("div", "kb");

    /* 功能键行 */
    var fn = el("div", "kb-fn");
    KB_FN.forEach(function (spec) { fn.appendChild(makeSpec(spec)); });
    kb.appendChild(fn);

    var body = el("div", "kb-body");

    /* 主键盘 */
    var main = el("div", "kb-main");
    (piano ? KB_MAIN_PIANO : KB_MAIN).forEach(function (row) {
      var line = el("div", "kb-row");
      row.forEach(function (spec) { line.appendChild(makeSpec(spec)); });
      main.appendChild(line);
    });
    body.appendChild(main);

    /* 小键盘 */
    var pad = el("div", "kb-pad");
    KB_PAD.forEach(function (row) {
      row.forEach(function (spec) {
        if (spec.t === "g") return;
        var k = makeSpec(spec);
        if (spec.rowspan) k.style.gridRow = "span " + spec.rowspan;
        if (spec.colspan) k.style.gridColumn = "span " + spec.colspan;
        pad.appendChild(k);
      });
    });
    body.appendChild(pad);
    kb.appendChild(body);

    wrap.appendChild(kb);
    deck.appendChild(wrap);
    deck.appendChild(buildFollowBar(false));
    host.appendChild(deck);

    var hint = el("p", "kb-hint");
    hint.innerHTML = piano
      ? "<b>钢琴键盘</b> 每一排 10 个音连续排：1 2 3 4 5 6 7 #1 #2 #4，五排 = 五个八度。" +
        "R / Y / V 也发声，空白键和小键盘照旧。F1–F12 可能被浏览器抢，优先用下面四行。"
      : "<b>键盘</b> 网页就是按你的电脑键盘排的：Tab / Caps / Shift 的错位、空格、小键盘都在。" +
        "带数字的键才发声，<b>R / Y / V 不响</b>。F1–F12 可能被浏览器抢，优先用下面四行。";
    host.appendChild(hint);
  }

  function buildMobile(host) {
    host.classList.add("is-mobile");
    var kb = el("div", "kb-mobile");
    kb.setAttribute("role", "group");
    kb.setAttribute("aria-label", "手机版 3 行 21 键钢琴键盘");

    MOBILE_ROWS.forEach(function (o) {
      var line = el("div", "kb-mobile-row");
      for (var i = 1; i <= 7; i += 1) {
        var d = String(i);
        var btn = el("button", "kb-key is-note is-mobile");
        btn.type = "button";
        btn.setAttribute("tabindex", "-1");
        btn.setAttribute("data-o", String(o));
        btn.setAttribute("data-d", d);
        btn.setAttribute("data-key", keyId(o, d));
        btn.setAttribute("aria-label", noteName(d, o));
        var dots = dotsEl(o);
        if (dots && dots.up) btn.appendChild(dots.el);
        btn.appendChild(noteEl(d));
        if (dots && !dots.up) btn.appendChild(dots.el);
        keyById[keyId(o, d)] = btn;
        bindPointer(btn, o, d);
        line.appendChild(btn);
      }
      kb.appendChild(line);
    });

    host.appendChild(kb);
    host.appendChild(buildFollowBar(true));

    var hint = el("p", "kb-hint");
    hint.innerHTML =
      "<b>点按琴键</b> 上排高音、下排低音 · 21 个白键，只弹 1–7 · 1 = " + keyName +
      '<span class="kb-rotate">手机横过来更舒服</span>';
    host.appendChild(hint);
  }

  /* ------------------------------------------------------------
     七 · 跟弹 UI（时间轴由 works.js 驱动）
     ------------------------------------------------------------ */

  var followEls = null;

  function buildFollowBar(isMobile) {
    var bar = el("div", "kb-follow" + (isMobile ? " is-mobile" : ""));
    bar.hidden = true;

    var play = el("button", "kb-fbtn kb-play");
    play.type = "button";
    play.setAttribute("aria-label", "开始 / 暂停跟弹");
    play.textContent = "▶";

    var restart = el("button", "kb-fbtn");
    restart.type = "button";
    restart.setAttribute("aria-label", "从头跟弹");
    restart.textContent = "↺";

    var seek = document.createElement("input");
    seek.type = "range";
    seek.className = "kb-seek";
    seek.min = "0";
    seek.max = "1000";
    seek.step = "1";
    seek.value = "0";
    seek.setAttribute("aria-label", "跟弹进度，可拖动");

    var label = el("span", "kb-flabel", "跟弹");
    var note = el("span", "kb-fnote", "");

    bar.appendChild(play);
    bar.appendChild(restart);
    bar.appendChild(label);
    bar.appendChild(seek);
    bar.appendChild(note);

    followEls = { bar: bar, play: play, restart: restart, seek: seek, label: label, note: note };
    return bar;
  }

  function updateFollowUI(data) {
    if (!followEls) return;
    if (!data) {
      followEls.bar.hidden = true;
      return;
    }
    followEls.bar.hidden = false;
    var pct = Math.max(0, Math.min(100, data.percent));
    followEls.seek.value = String(Math.round(pct * 10));
    followEls.seek.style.setProperty("--pct", pct.toFixed(2) + "%");
    followEls.label.textContent = data.label || "跟弹";
    followEls.play.textContent = data.playing ? "Ⅱ" : "▶";
    if (data.note !== undefined) followEls.note.textContent = data.note || "";
  }

  function bindFollowButtons(onPlay, onRestart) {
    if (!followEls) return;
    followEls.play.onclick = function () { onPlay(); };
    followEls.restart.onclick = function () { onRestart(); };
  }

  function bindFollowSeek(onInput, onChange) {
    if (!followEls) return;
    followEls.seek.oninput = function () {
      onInput(Number(this.value) / 1000);
    };
    followEls.seek.onchange = function () {
      onChange(Number(this.value) / 1000);
    };
  }

  function setTargets(list) {
    clearTargets();
    (list || []).forEach(function (n) {
      var k = keyById[keyId(n.o, n.d)];
      if (k) {
        k.classList.add("is-target");
        targets.push(k);
      }
    });
  }

  function clearTargets() {
    targets.forEach(function (k) {
      k.classList.remove("is-target");
      k.classList.remove("is-hit");
    });
    targets = [];
  }

  function setTonic(t, name) {
    t = Number(t) || 0;
    if (t === tonic && (!name || name === keyName)) return;
    releaseAll();
    tonic = t;
    if (name) keyName = name;
    reportTonic();
  }

  /* ------------------------------------------------------------
     八 · 挂载 / 卸载
     ------------------------------------------------------------ */

  var mountOpts = null;

  function mount(host, opts) {
    unmount();
    opts = opts || {};
    mountOpts = opts;
    layout = opts.layout === "mobile" ? "mobile" : "desktop";
    layoutMode = opts.layoutMode === "piano" ? "piano" : "vrchat";
    tonic = Number(opts.tonic) || 0;
    keyName = opts.keyName || "C";
    statusCb = typeof opts.onStatus === "function" ? opts.onStatus : null;
    tonicCb = typeof opts.onTonic === "function" ? opts.onTonic : null;
    mounted = true;
    keyById = {};
    codeKey = {};
    followEls = null;

    if (layout === "mobile") buildMobile(host);
    else buildDesktop(host, layoutMode);

    if (typeof opts.onFollowReady === "function") {
      opts.onFollowReady({
        update: updateFollowUI,
        bind: bindFollowButtons
      });
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", releaseAll);

    if (ready) setStatus("ready");
    else {
      setStatus("loading");
      ensureAudio().then(function (ok) {
        if (!mounted) return;
        setStatus(ok ? "ready" : "error");
      });
    }
  }

  function unmount() {
    mounted = false;
    releaseAll();
    clearTargets();
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", releaseAll);
    keyById = {};
    codeKey = {};
    statusCb = null;
    tonicCb = null;
    mountOpts = null;
    followEls = null;
  }

  /* ------------------------------------------------------------
     九 · 设置
     ------------------------------------------------------------ */

  function setVolume(v) {
    v = Number(v);
    if (!isFinite(v)) return;
    settings.volume = Math.max(0, Math.min(100, v));
    if (master) master.gain.value = settings.volume / 100;
    saveSettings();
  }

  function setDelay(v) {
    v = Number(v);
    if (!isFinite(v)) return;
    settings.delay = Math.max(0, Math.min(300, v));
    saveSettings();
  }

  function getSettings() {
    return { volume: settings.volume, delay: settings.delay };
  }

  window.PIANO = {
    mount: mount,
    unmount: unmount,
    setVolume: setVolume,
    setDelay: setDelay,
    getSettings: getSettings,
    setTonic: setTonic,
    setTargets: setTargets,
    clearTargets: clearTargets,
    updateFollowUI: updateFollowUI,
    bindFollowButtons: bindFollowButtons,
    bindFollowSeek: bindFollowSeek,
    hit: hit,
    allNotesOff: allNotesOff,
    keyElement: function (o, d) { return keyById[keyId(o, d)] || null; },
    debug: function () {
      return {
        ready: ready,
        buffers: buffers.length,
        ctx: ctx ? ctx.state : null,
        active: Object.keys(active).length,
        tonic: tonic,
        targets: targets.length,
        layout: layout,
        layoutMode: layoutMode
      };
    }
  };
})();
