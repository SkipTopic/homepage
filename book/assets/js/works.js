/*
 * works.js — 「劣作」章 + 简谱大全 / 钢琴小应用的外壳（2026-12-03）
 * ------------------------------------------------------------
 * 书页里的三块作品墙：弹 / 译 / 梦。弹里的「简谱」「雨后的钢琴」能进应用，
 * 译 还是空白海报；梦 换成了真海报（2026-12-04），点了去游戏。
 *
 * 应用是一层全屏纸：简谱大全 → 谱面 → 选手机/电脑 → 钢琴 → 设置。
 * 琴键和声音在 piano.js；这里只负责页面、数据和导航。
 * 依赖：window.LAYOUT.el / showToast、window.PIANO。
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------
     数据
     ------------------------------------------------------------ */

  var SONGS = [
    {
      id: "meili",
      title: "美丽之物",
      artist: "Sound Horizon",
      cat: "music",
      keyName: "D",
      tonic: 2,
      thumb: "./assets/img/jianpu/thumb-meili.webp",
      pages: [
        "./assets/img/jianpu/meili-zhiwu-1.webp",
        "./assets/img/jianpu/meili-zhiwu-2.webp"
      ],
      note: "兰语神韵 记谱",
      credit: "简谱来源：ktvc8",
      sourceName: "ktvc8",
      sourceUrl: "https://www.ktvc8.com/mobile/779781_1.html?mobile=1"
    },
    {
      id: "danny",
      title: "Danny",
      artist: "C418 · Minecraft",
      cat: "game",
      keyName: "C",
      tonic: 0,
      thumb: "./assets/img/jianpu/thumb-danny.webp",
      pages: ["./assets/img/jianpu/danny.webp"],
      note: "EveryonePiano 谱",
      credit: "简谱来源：jianpudq",
      sourceName: "简谱之家",
      sourceUrl: "https://www.jianpujia.com/jianpu/112879.html"
    },
    /* 2026-12-03 站主：找几首「喜欢」里的歌的简谱，照着跟弹。
       下面两首都是简谱之家（岭南印象 制谱）的谱，跟弹只录了主歌 / 副歌。 */
    {
      id: "yinxing",
      title: "隐形的翅膀",
      artist: "张韶涵",
      cat: "music",
      keyName: "C",
      tonic: 0,
      thumb: "./assets/img/jianpu/thumb-yinxing.webp",
      pages: ["./assets/img/jianpu/yinxing-de-chibang.webp"],
      note: "岭南印象 制谱 · 跟弹录主歌 + 副歌",
      credit: "简谱来源：简谱之家",
      sourceName: "简谱之家",
      sourceUrl: "https://www.jianpujia.com/jianpu/9572.html"
    },
    {
      id: "shuishou",
      title: "水手",
      artist: "郑智化",
      cat: "music",
      keyName: "D",
      tonic: 2,
      thumb: "./assets/img/jianpu/thumb-shuishou.webp",
      pages: ["./assets/img/jianpu/shuishou.webp"],
      note: "岭南印象 制谱 · 跟弹录主歌 + 副歌",
      credit: "简谱来源：简谱之家",
      sourceName: "简谱之家",
      sourceUrl: "https://www.jianpujia.com/jianpu/9623.html"
    },
    {
      id: "ai",
      title: "爱",
      artist: "小虎队",
      cat: "music",
      keyName: "F",
      tonic: 5,
      thumb: "./assets/img/jianpu/thumb-ai.webp",
      pages: ["./assets/img/jianpu/ai.webp"],
      note: "酷狗繁星V 记谱 · 跟弹录主歌 + 副歌",
      credit: "简谱来源：简谱之家",
      sourceName: "简谱之家",
      sourceUrl: "https://www.jianpujia.com/jianpu/236930.html"
    },
    {
      id: "daojian",
      title: "刀剑如梦",
      artist: "周华健",
      cat: "music",
      keyName: "F",
      tonic: 5,
      thumb: "./assets/img/jianpu/thumb-daojian.webp",
      pages: ["./assets/img/jianpu/daojian-rumeng.webp"],
      note: "简谱大全 制谱 · 跟弹录主歌 + 副歌",
      credit: "简谱来源：简谱之家",
      sourceName: "简谱之家",
      sourceUrl: "https://www.jianpujia.com/jianpu/26577.html"
    },
    /* 2026-12-03 手工跟弹批次 1：女儿情（1=F，4/4，♩=70）
       谱用简谱之家 9886 页（1200px，岭南印象 制谱），比自动抓到的 650px 清楚。 */
    {
      id: "nverqing",
      title: "女儿情",
      artist: "吴静",
      cat: "music",
      keyName: "F",
      tonic: 5,
      thumb: "./assets/img/jianpu/thumb-nverqing.webp",
      pages: ["./assets/img/jianpu/nverqing.webp"],
      note: "岭南印象 制谱 · 跟弹录主歌 + 副歌",
      credit: "简谱来源：简谱之家",
      sourceName: "简谱之家",
      sourceUrl: "https://www.jianpujia.com/jianpu/9886.html"
    }
  ];

  /* 2026-12-03 站主：把「喜欢」里的歌在简谱之家能搜到的谱全部挂进来。
     数据在 jianpu-auto.js（构建脚本生成），这里只做合并；
     这类谱没有 1 = X 的信息，也没有跟弹，界面会少显示这两样。 */
  if (window.JIANPU_AUTO && window.JIANPU_AUTO.length) {
    SONGS = SONGS.concat(window.JIANPU_AUTO);
  }

  var CATS = [
    { id: "all", label: "全部" },
    { id: "follow", label: "跟弹" },
    { id: "game", label: "游戏" },
    { id: "music", label: "音乐" }
  ];

  var FREE_TITLE = "雨后的钢琴";

  /* ------------------------------------------------------------
     小工具
     ------------------------------------------------------------ */

  var toast = function (msg) {
    if (window.LAYOUT && typeof window.LAYOUT.showToast === "function") {
      window.LAYOUT.showToast(msg);
    }
  };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function songById(id) {
    for (var i = 0; i < SONGS.length; i += 1) {
      if (SONGS[i].id === id) return SONGS[i];
    }
    return null;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  /* ------------------------------------------------------------
     一 · 书页里的作品墙
     ------------------------------------------------------------ */

  var pageHost = null;

  function mountPage(host) {
    pageHost = host;
    host.textContent = "";

    var page = el("div", "wo-page");

    var head = el("header");
    head.appendChild(el("p", "wo-kicker", "WORKS · 最近在长"));
    head.appendChild(
      el(
        "p",
        "wo-lede",
        "自己做的游戏和琴。钢琴能弹，梦能进去，译还空着——位置先占住，比硬填满诚实。"
      )
    );
    page.appendChild(head);

    var grid = el("div", "wo-grid");

    /* 弹 */
    var play = el("section", "wo-work");
    play.appendChild(
      makeWorkHead("弹", "与我何干？伯牙已无弦", "PLAY")
    );
    var playBody = el("div", "wo-body");

    var list = el("ul", "wo-list");
    list.appendChild(
      makeEntry("简谱", "简谱大全，随心所欲的弹", function () {
        openApp("home");
      })
    );
    list.appendChild(
      makeEntry("雨后的钢琴", "没有谱子的默认钢琴", function () {
        openApp("choose", null);
      })
    );
    playBody.appendChild(list);

    var fig = el("figure", "wo-photo");
    var img = document.createElement("img");
    img.src = "./assets/img/piano-keys.jpg";
    img.alt = "钢琴琴键";
    img.loading = "lazy";
    img.width = 1040;
    img.height = 780;
    fig.appendChild(img);
    var cap = el("figcaption");
    cap.appendChild(el("span", "", "琴键 · STEINWAY"));
    cap.appendChild(el("span", "", "图源 Unsplash"));
    fig.appendChild(cap);
    playBody.appendChild(fig);
    play.appendChild(playBody);
    grid.appendChild(play);

    /* 译 */
    grid.appendChild(
      makePosterWork(
        "译",
        "我也不想听",
        "TRANSLATE",
        "译",
        "游戏海报",
        "先空白",
        "《译》还在做。海报先空着。"
      )
    );

    /* 梦 · 2026-12-04：海报画好了，整张就是去游戏的入口 */
    if (window.DREAM_POSTER) {
      grid.appendChild(makeDreamPoster());
    } else {
      grid.appendChild(
        makePosterWork(
          "梦",
          "我不想醒来",
          "DREAM",
          "梦",
          "下一层梦境的海报",
          "先空白",
          "《梦》下一层还没画。"
        )
      );
    }

    page.appendChild(grid);
    host.appendChild(page);
  }

  function makeWorkHead(zh, tag, en) {
    var head = el("header", "wo-head");
    var glyph = el("span", "wo-zh", zh);
    glyph.setAttribute("data-misreg", zh);
    head.appendChild(glyph);
    var right = el("div");
    right.appendChild(el("p", "wo-tag", tag));
    right.appendChild(el("span", "wo-en", en));
    head.appendChild(right);
    return head;
  }

  function makeEntry(title, note, onClick) {
    var li = el("li");
    var btn = el("button", "wo-entry");
    btn.type = "button";
    btn.appendChild(el("strong", "", title));
    btn.appendChild(el("em", "", note));
    btn.addEventListener("click", onClick);
    li.appendChild(btn);
    return li;
  }

  function makePosterWork(zh, tag, en, ghost, line1, line2, msg) {
    var work = el("section", "wo-work");
    work.appendChild(makeWorkHead(zh, tag, en));
    var btn = el("button", "wo-poster");
    btn.type = "button";
    btn.setAttribute("data-ghost", ghost);
    btn.setAttribute("aria-label", zh + "：游戏海报，先空白，占位");
    btn.appendChild(el("small", "", "POSTER / " + en));
    btn.appendChild(el("strong", "", line1));
    btn.appendChild(el("span", "", line2));
    btn.addEventListener("click", function () {
      toast(msg);
    });
    work.appendChild(btn);
    return work;
  }

  /* 梦 · 内联 SVG 海报，整块可点；新标签页打开游戏，站不丢 */
  function makeDreamPoster() {
    var work = el("section", "wo-work");
    work.appendChild(makeWorkHead("梦", "我不想醒来", "DREAM"));
    var link = document.createElement("a");
    link.className = "wo-poster wo-poster--dream";
    link.href = window.DREAM_POSTER.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.title = "打开《下一层梦境》— 四层梦境探索原型";
    link.setAttribute("aria-label", "打开《下一层梦境》游戏，在新标签页里玩");
    link.innerHTML = window.DREAM_POSTER.svg;
    work.appendChild(link);
    return work;
  }

  /* ------------------------------------------------------------
     二 · 应用外壳
     ------------------------------------------------------------ */

  var app = null;
  var screens = {};
  var state = {
    screen: "home",
    songId: null,
    cat: "all",
    q: "",
    layout: document.documentElement.classList.contains("is-touch") ? "mobile" : "desktop",
    followSong: null,
    followOn: false,
    followSpeed: readFollowSpeed(),
    kbLayout: readKbLayout(),
    demoOn: readDemoOn(),
    from: null
  };
  var lastFocus = null;

  function readFollowSpeed() {
    var v = 1;
    try {
      var raw = window.localStorage.getItem("skip.piano.followSpeed");
      if (raw) v = parseFloat(raw);
    } catch (e) {}
    if (!isFinite(v) || v < 0.01 || v > 2) v = 1;
    return Math.round(v * 100) / 100;
  }

  function saveFollowSpeed(v) {
    try {
      window.localStorage.setItem("skip.piano.followSpeed", String(v));
    } catch (e) {}
  }

  function readKbLayout() {
    var v = "vrchat";
    try {
      var raw = window.localStorage.getItem("skip.piano.kbLayout");
      if (raw === "piano" || raw === "vrchat") v = raw;
    } catch (e) {}
    return v;
  }

  function saveKbLayout(v) {
    try {
      window.localStorage.setItem("skip.piano.kbLayout", v);
    } catch (e) {}
  }

  function readDemoOn() {
    try {
      return window.localStorage.getItem("skip.piano.demo") === "1";
    } catch (e) {
      return false;
    }
  }

  function saveDemoOn(v) {
    try {
      window.localStorage.setItem("skip.piano.demo", v ? "1" : "0");
    } catch (e) {}
  }

  function fmtSpeed(v) {
    return (Math.round(Number(v) * 100) / 100).toString() + "×";
  }

  function buildApp() {
    app = el("div", "wp-app");
    app.setAttribute("aria-hidden", "true");
    app.setAttribute("role", "dialog");
    app.setAttribute("aria-modal", "true");
    app.setAttribute("aria-label", "简谱大全");

    var shell = el("div", "wp-shell");
    app.appendChild(shell);

    /* 首页 */
    var home = el("section", "wp-screen");
    home.setAttribute("data-screen", "home");
    home.innerHTML =
      '<div class="wp-bar">' +
      '  <button type="button" class="wp-back" data-act="close"><span class="wp-arrow">←</span>返回</button>' +
      '  <div class="wp-title"><strong>简谱大全</strong><span>JIANPU · 先看谱，再弹</span></div>' +
      '  <div class="wp-bar-right"><span class="wp-side-note" id="wp-song-count">—</span></div>' +
      "</div>" +
      '<div class="wp-stage">' +
      '  <header class="wp-hero">' +
      '    <div class="wp-glyph" data-misreg="简">简</div>' +
      "    <div>" +
      '      <p class="wp-kicker">JIANPU · 随心所欲的弹</p>' +
      "      <h2>简谱大全，随心所欲的弹</h2>" +
      "      <p>「喜欢」里的歌，简谱之家能搜到的都收在这儿了；标了「跟弹」的才能跟着弹。</p>" +
      "    </div>" +
      "  </header>" +
      '  <div class="wp-home-grid">' +
      '    <aside class="wp-filters">' +
      '      <label class="wp-search">' +
      '        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="7" cy="7" r="5"></circle><path d="M11 11l4 4"></path></svg>' +
      '        <input id="wp-q" type="search" placeholder="搜曲名 / 作者" autocomplete="off" aria-label="搜曲名或作者">' +
      "      </label>" +
      '      <div class="wp-cats" id="wp-cats" role="group" aria-label="分区"></div>' +
      '      <p class="wp-side-note">挑一张谱 → 用钢琴弹 → 选手机或电脑。<br>跟弹要逐音录，标了「跟弹」的谱才有进度条和亮键。</p>' +
      "    </aside>" +
      '    <div class="wp-songs" id="wp-songs"></div>' +
      "  </div>" +
      "</div>";
    shell.appendChild(home);

    /* 谱面 */
    var sheet = el("section", "wp-screen");
    sheet.setAttribute("data-screen", "sheet");
    sheet.innerHTML =
      '<div class="wp-bar">' +
      '  <button type="button" class="wp-back" data-act="sheet-back"><span class="wp-arrow">←</span>返回</button>' +
      '  <div class="wp-title"><strong id="wp-sheet-title">谱面</strong><span id="wp-sheet-sub"></span></div>' +
      '  <div class="wp-bar-right"><button type="button" class="wp-btn is-primary" data-act="sheet-play">用钢琴弹</button></div>' +
      "</div>" +
      '<div class="wp-stage">' +
      '  <div class="wp-sheet-head"><div><h2 id="wp-sheet-h">谱面</h2><p id="wp-sheet-meta"></p><p class="wp-sheet-src" id="wp-sheet-src"></p></div></div>' +
      '  <p class="wp-sheet-tip" id="wp-sheet-tip"></p>' +
      '  <div class="wp-pages" id="wp-pages"></div>' +
      "</div>";
    shell.appendChild(sheet);

    /* 选版本 */
    var choose = el("section", "wp-screen");
    choose.setAttribute("data-screen", "choose");
    choose.innerHTML =
      '<div class="wp-bar">' +
      '  <button type="button" class="wp-back" data-act="choose-back"><span class="wp-arrow">←</span>返回</button>' +
      '  <div class="wp-title"><strong>选版本</strong><span>LAYOUT · 手机还是电脑</span></div>' +
      "</div>" +
      '<div class="wp-stage">' +
      '  <div class="wp-choose">' +
      '    <p class="wp-kicker">LAYOUT</p>' +
      "    <h2>手机版，还是电脑版？</h2>" +
      '    <p id="wp-choose-sub">手机版 21 个白键；电脑版用键盘弹 5 个八度，含半音。</p>' +
      '    <div class="wp-choices" id="wp-choice-main">' +
      '      <button type="button" class="wp-choice" data-layout="mobile">' +
      '        <span class="wp-mini wp-mini-mobile" aria-hidden="true"></span>' +
      "        <strong>手机版</strong>" +
      "        <em>3 行 × 7 个白键</em>" +
      "        <small>点按琴键，上排高音。</small>" +
      "      </button>" +
      '      <button type="button" class="wp-choice" data-layout="desktop">' +
      '        <span class="wp-mini wp-mini-desktop" aria-hidden="true"></span>' +
      "        <strong>电脑版</strong>" +
      "        <em>5 个八度 · 含半音</em>" +
      "        <small>选一种键盘布局 →</small>" +
      "      </button>" +
      "    </div>" +
      '    <div class="wp-choices wp-choices-sub" id="wp-choice-desk" hidden>' +
      '      <button type="button" class="wp-choice" data-layout="desktop" data-kb="vrchat">' +
      '        <span class="wp-mini wp-mini-desktop" aria-hidden="true"></span>' +
      "        <strong>VRChat 键盘布局</strong>" +
      "        <em>默认 · 和以前一样</em>" +
      "        <small>每排 1–7 加 #1 #2 #4，R / Y / V 不响。</small>" +
      "      </button>" +
      '      <button type="button" class="wp-choice" data-layout="desktop" data-kb="piano">' +
      '        <span class="wp-mini wp-mini-desktop" aria-hidden="true"></span>' +
      "        <strong>钢琴键盘布局</strong>" +
      "        <em>每排 10 个音连续</em>" +
      "        <small>Q=1 … P=#4、Z=1 … /=#4，R / Y / V 也发声。</small>" +
      "      </button>" +
      "    </div>" +
      '    <button type="button" class="wp-choose-back" id="wp-choice-back" hidden>← 换个版本</button>' +
      "  </div>" +
      "</div>";
    shell.appendChild(choose);

    /* 钢琴 */
    var piano = el("section", "wp-screen");
    piano.setAttribute("data-screen", "piano");
    piano.innerHTML =
      '<div class="wp-bar">' +
      '  <button type="button" class="wp-back" data-act="piano-back"><span class="wp-arrow">←</span>返回</button>' +
      '  <div class="wp-title"><strong id="wp-piano-title">雨后的钢琴</strong><span id="wp-piano-sub"></span></div>' +
      '  <div class="wp-bar-right">' +
      '    <span class="wp-side-note wp-tune" id="wp-tune">调音中</span>' +
      '    <button type="button" class="wp-icobtn" data-act="follow" id="wp-follow-btn" hidden>跟弹</button>' +
      '    <button type="button" class="wp-icobtn" data-act="fullscreen" id="wp-fullscreen-btn" hidden>全屏</button>' +
      '    <button type="button" class="wp-icobtn" data-act="settings">设置</button>' +
      "  </div>" +
      "</div>" +
      '<div class="wp-piano">' +
      '  <div class="wp-stage wp-piano-stage" id="wp-kb-host"></div>' +
      "</div>";
    shell.appendChild(piano);

    /* 设置 */
    var settings = el("section", "wp-screen");
    settings.setAttribute("data-screen", "settings");
    settings.innerHTML =
      '<div class="wp-bar">' +
      '  <button type="button" class="wp-back" data-act="settings-back"><span class="wp-arrow">←</span>返回</button>' +
      '  <div class="wp-title"><strong>设置</strong><span>SETTINGS · v0.1</span></div>' +
      "</div>" +
      '<div class="wp-stage">' +
      '  <div class="wp-settings">' +
      '    <div class="wp-set-row">' +
      '      <label class="wp-set-label" for="wp-delay">音频延迟</label>' +
      '      <input class="wp-range" id="wp-delay" type="range" min="0" max="300" step="10" value="0">' +
      '      <output class="wp-set-val" id="wp-delay-val">0 ms</output>' +
      "    </div>" +
      '    <div class="wp-set-row">' +
      '      <label class="wp-set-label" for="wp-vol">音频大小</label>' +
      '      <input class="wp-range" id="wp-vol" type="range" min="0" max="100" step="1" value="80">' +
      '      <output class="wp-set-val" id="wp-vol-val">80%</output>' +
      "    </div>" +
      '    <div class="wp-set-row">' +
      '      <label class="wp-set-label" for="wp-speed">跟弹速度</label>' +
      '      <input class="wp-range" id="wp-speed" type="range" min="0.01" max="2" step="0.01" value="1">' +
      '      <output class="wp-set-val" id="wp-speed-val">1×</output>' +
      "    </div>" +
      '    <div class="wp-speed-presets" id="wp-speed-presets">' +
      '      <button type="button" data-speed="0.01">0.01×</button>' +
      '      <button type="button" data-speed="0.5">0.5×</button>' +
      '      <button type="button" data-speed="0.7">0.7×</button>' +
      '      <button type="button" data-speed="1">1×</button>' +
      '      <button type="button" data-speed="2">2×</button>' +
      "    </div>" +
      '    <div class="wp-set-row wp-set-toggle">' +
      '      <span class="wp-set-label" id="wp-demo-label">跟弹演示</span>' +
      '      <button type="button" class="wp-switch" id="wp-demo" role="switch" aria-checked="false" aria-labelledby="wp-demo-label"><span class="wp-switch-dot"></span></button>' +
      '      <output class="wp-set-val" id="wp-demo-val">关</output>' +
      "    </div>" +
      '    <p class="wp-set-hint">打开后按跟弹 ▶ 会自动弹奏（有声音、亮键），不用自己按；默认关。</p>' +
      '    <p class="wp-set-version"><b>版本 v0.1</b><span>· 还在调</span></p>' +
      '    <p class="wp-credit">音色：Salamander Grand Piano · Alexander Holm · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a><br>谱面只作对照；琴键按谱首的 1 = 调弹。</p>' +
      "  </div>" +
      "</div>";
    shell.appendChild(settings);

    screens = {
      home: home,
      sheet: sheet,
      choose: choose,
      piano: piano,
      settings: settings
    };

    app.addEventListener("click", onAppClick);
    document.addEventListener("keydown", onAppKey, true);
    document.addEventListener("fullscreenchange", function () {
      var b = app.querySelector("#wp-fullscreen-btn");
      if (b) b.textContent = document.fullscreenElement ? "退出" : "全屏";
    });
    document.body.appendChild(app);

    /* 首页的下拉/输入 */
    var q = app.querySelector("#wp-q");
    q.addEventListener("input", function () {
      state.q = this.value.trim();
      renderSongs();
    });
    var cats = app.querySelector("#wp-cats");
    CATS.forEach(function (cat) {
      var b = el("button", "wp-cat");
      b.type = "button";
      b.setAttribute("data-cat", cat.id);
      b.appendChild(el("span", "wp-cat-label", cat.label));
      b.appendChild(el("span", "wp-cat-num", "0"));
      b.addEventListener("click", function () {
        state.cat = cat.id;
        syncCats();
        renderSongs();
      });
      cats.appendChild(b);
    });
    syncCats();
    renderSongs();

    /* 选版本 */
    app.querySelectorAll(".wp-choice").forEach(function (b) {
      b.addEventListener("click", function () {
        var layout = this.getAttribute("data-layout");
        var kb = this.getAttribute("data-kb");
        if (layout === "desktop" && !kb) {
          showDeskChoices(true);
          return;
        }
        startPiano(layout, kb || state.kbLayout);
      });
    });
    var chooseBack = app.querySelector("#wp-choice-back");
    if (chooseBack) {
      chooseBack.addEventListener("click", function () {
        showDeskChoices(false);
      });
    }

    /* 设置滑杆 */
    var delay = app.querySelector("#wp-delay");
    var vol = app.querySelector("#wp-vol");
    var delayVal = app.querySelector("#wp-delay-val");
    var volVal = app.querySelector("#wp-vol-val");
    var s = window.PIANO ? window.PIANO.getSettings() : { delay: 0, volume: 80 };
    delay.value = s.delay;
    vol.value = s.volume;
    delayVal.textContent = s.delay + " ms";
    volVal.textContent = s.volume + "%";
    delay.addEventListener("input", function () {
      delayVal.textContent = this.value + " ms";
      if (window.PIANO) window.PIANO.setDelay(Number(this.value));
    });
    vol.addEventListener("input", function () {
      volVal.textContent = this.value + "%";
      if (window.PIANO) window.PIANO.setVolume(Number(this.value));
    });

    /* 跟弹速度 0.01×–2×，存本地；预设就是手写的那几个点 */
    var speed = app.querySelector("#wp-speed");
    var speedVal = app.querySelector("#wp-speed-val");
    var speedPresets = app.querySelector("#wp-speed-presets");
    speed.value = String(state.followSpeed);
    speedVal.textContent = fmtSpeed(state.followSpeed);
    var speedBtns = [];
    Array.prototype.forEach.call(speedPresets.querySelectorAll("button"), function (b) {
      speedBtns.push(b);
      b.addEventListener("click", function () {
        var v = Number(this.getAttribute("data-speed"));
        speed.value = String(v);
        speed.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });
    function syncSpeedPresets() {
      speedBtns.forEach(function (b) {
        var v = Number(b.getAttribute("data-speed"));
        b.classList.toggle("is-on", Math.abs(v - state.followSpeed) < 0.005);
      });
    }
    speed.addEventListener("input", function () {
      var v = Number(this.value);
      if (!isFinite(v)) return;
      v = Math.max(0.01, Math.min(2, v));
      state.followSpeed = Math.round(v * 100) / 100;
      speedVal.textContent = fmtSpeed(state.followSpeed);
      saveFollowSpeed(state.followSpeed);
      syncSpeedPresets();
    });
    syncSpeedPresets();

    /* 跟弹演示：默认关，存本地 */
    var demoBtn = app.querySelector("#wp-demo");
    var demoVal = app.querySelector("#wp-demo-val");
    function syncDemo() {
      if (!demoBtn) return;
      demoBtn.setAttribute("aria-checked", state.demoOn ? "true" : "false");
      demoBtn.classList.toggle("is-on", !!state.demoOn);
      if (demoVal) demoVal.textContent = state.demoOn ? "开" : "关";
    }
    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        state.demoOn = !state.demoOn;
        saveDemoOn(state.demoOn);
        syncDemo();
        if (!state.demoOn && window.PIANO && window.PIANO.allNotesOff) {
          window.PIANO.allNotesOff();
        }
      });
    }
    syncDemo();
  }

  /* ---- 首页列表 ---- */

  function syncCats() {
    if (!app) return;
    app.querySelectorAll(".wp-cat").forEach(function (b) {
      var id = b.getAttribute("data-cat");
      b.classList.toggle("is-on", id === state.cat);
      var n = b.querySelector(".wp-cat-num");
      var count;
      if (id === "all") {
        count = SONGS.length;
      } else if (id === "follow") {
        count = SONGS.filter(function (s) {
          return !!(window.SCORE_DATA && window.SCORE_DATA[s.id]);
        }).length;
      } else {
        count = SONGS.filter(function (s) {
          return s.cat === id;
        }).length;
      }
      if (n) n.textContent = pad2(count);
    });
    var total = app.querySelector("#wp-song-count");
    if (total) total.textContent = SONGS.length + " 张谱";
  }

  function filteredSongs() {
    var q = state.q.toLowerCase();
    return SONGS.filter(function (s) {
      if (state.cat === "follow") {
        if (!(window.SCORE_DATA && window.SCORE_DATA[s.id])) return false;
      } else if (state.cat !== "all" && s.cat !== state.cat) {
        return false;
      }
      if (!q) return true;
      return (
        s.title.toLowerCase().indexOf(q) > -1 ||
        s.artist.toLowerCase().indexOf(q) > -1
      );
    });
  }

  function renderSongs() {
    if (!app) return;
    var box = app.querySelector("#wp-songs");
    box.textContent = "";
    var list = filteredSongs();
    if (!list.length) {
      box.appendChild(
        el("p", "wp-empty", "没搜到。换个歌名或作者试试。")
      );
      return;
    }
    list.forEach(function (s) {
      var b = el("button", "wp-song");
      b.type = "button";
      b.setAttribute("data-song", s.id);
      b.setAttribute("aria-label", s.title + " · " + s.artist);
      var thumb = el("span", "wp-song-thumb");
      var im = document.createElement("img");
      im.src = s.thumb || s.pages[0];
      im.alt = s.title + " 简谱";
      im.loading = "lazy";
      thumb.appendChild(im);
      b.appendChild(thumb);
      var info = el("span", "wp-song-info");
      info.appendChild(el("strong", "", s.title));
      info.appendChild(el("em", "", s.artist));
      var bits = [s.pages.length + " 页"];
      if (s.keyName) bits.push("1 = " + s.keyName);
      bits.push("来源 " + (s.sourceName || "简谱之家"));
      info.appendChild(el("span", "", bits.join(" · ")));
      if (window.SCORE_DATA && window.SCORE_DATA[s.id]) {
        info.appendChild(el("span", "wp-song-tag", "跟弹"));
      }
      b.appendChild(info);
      b.addEventListener("click", function () {
        openSheet(s.id);
      });
      box.appendChild(b);
    });
  }

  /* ---- 谱面 ---- */

  function renderSheet() {
    var s = songById(state.songId);
    if (!s) return;
    app.querySelector("#wp-sheet-title").textContent = s.title;
    app.querySelector("#wp-sheet-sub").textContent =
      s.artist + " · " + s.pages.length + " 页";
    app.querySelector("#wp-sheet-h").textContent = s.title;
    /* 2026-12-03：自动导入的谱没有 keyName，跟弹补录后「1 = X」只在 SCORE_DATA 的
       label 里（如「主歌 + 副歌 · 1=A」），而卡片上的 note 还留着旧的「跟弹待录」。
       两处都从跟弹数据里捞，免得同一张谱面页自己跟自己打架。 */
    var sc = window.SCORE_DATA && window.SCORE_DATA[s.id];
    var scKey = "";
    if (sc && sc.label) {
      var mk = String(sc.label).match(/1\s*=\s*([A-G][#b♯♭]?)/);
      if (mk) scKey = mk[1];
    }
    var keyName = s.keyName || scKey;
    var meta = [s.artist, s.pages.length + " 页"];
    if (keyName) meta.push("1 = " + keyName);
    if (s.note && !(sc && /跟弹待录/.test(s.note))) meta.push(s.note);
    if (s.credit) meta.push("谱源 " + s.credit.replace("简谱来源：", ""));
    app.querySelector("#wp-sheet-meta").textContent = meta.join(" · ");
    app.querySelector("#wp-sheet-tip").textContent = keyName
      ? "谱面只作对照 · 进琴后按 1 = " + keyName + " 弹"
      : "谱面只作对照 · 进琴后自由弹";

    var srcEl = app.querySelector("#wp-sheet-src");
    srcEl.textContent = "";
    srcEl.appendChild(document.createTextNode("谱面来源："));
    if (s.sourceUrl) {
      var a = el("a", "", (s.sourceName || "原站") + " ↗");
      a.href = s.sourceUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      srcEl.appendChild(a);
    } else {
      srcEl.appendChild(document.createTextNode(s.sourceName || "原站"));
    }
    var hasFollow = !!sc;
    srcEl.appendChild(
      document.createTextNode(
        hasFollow ? " · 原网页的谱，跟弹按这份录入" : " · 原网页的谱；这首的跟弹还没录"
      )
    );

    var pages = app.querySelector("#wp-pages");
    pages.textContent = "";
    s.pages.forEach(function (src, i) {
      var fig = el("figure", "wp-pageimg");
      var im = document.createElement("img");
      im.src = src;
      im.alt = s.title + " 简谱 第 " + (i + 1) + " 页";
      im.loading = i === 0 ? "eager" : "lazy";
      fig.appendChild(im);
      fig.appendChild(
        el("figcaption", "", "第 " + (i + 1) + " / " + s.pages.length + " 页")
      );
      pages.appendChild(fig);
    });
  }

  /* ---- 选版本 ---- */

  function showDeskChoices(on) {
    if (!app) return;
    var main = app.querySelector("#wp-choice-main");
    var desk = app.querySelector("#wp-choice-desk");
    var back = app.querySelector("#wp-choice-back");
    var sub = app.querySelector("#wp-choose-sub");
    if (main) main.hidden = !!on;
    if (desk) desk.hidden = !on;
    if (back) back.hidden = !on;
    if (sub && on) {
      sub.textContent =
        "电脑版有两种键盘布局：VRChat 键盘（默认）或钢琴键盘。选好直接进琴，设置里能看按键说明。";
    }
    if (!on) renderChoose();
  }

  function renderChoose() {
    if (app) {
      var desk = app.querySelector("#wp-choice-desk");
      var back = app.querySelector("#wp-choice-back");
      var main = app.querySelector("#wp-choice-main");
      if (desk) desk.hidden = true;
      if (back) back.hidden = true;
      if (main) main.hidden = false;
    }
    var s = state.songId ? songById(state.songId) : null;
    app.querySelector("#wp-choose-sub").textContent = s
      ? "《" + s.title + "》" +
        (s.keyName ? "按 1 = " + s.keyName + " 弹。" : "照着谱弹。") +
        "手机版 21 个白键；电脑版用键盘弹 5 个八度，含半音。"
      : "手机版 21 个白键；电脑版用键盘弹 5 个八度，含半音。";
    app.querySelectorAll(".wp-choice").forEach(function (b) {
      var layout = b.getAttribute("data-layout");
      var kb = b.getAttribute("data-kb");
      var recent = kb ? state.kbLayout === kb : layout === state.layout;
      b.classList.toggle("is-recent", recent);
    });
    app.querySelectorAll(".wp-choice").forEach(function (b) {
      var layout = b.getAttribute("data-layout");
      var kb = b.getAttribute("data-kb");
      var note = b.querySelector("small");
      var tail = s && s.keyName ? " 1 = " + s.keyName + "。" : "";
      if (layout === "mobile") {
        note.textContent = "点按琴键，上排高音。" + tail;
      } else if (kb === "piano") {
        note.textContent = "每排 10 个音连续，R / Y / V 也发声。" + tail;
      } else if (kb === "vrchat") {
        note.textContent = "用键盘弹，R / Y / V 不响。" + tail;
      } else {
        note.textContent = "选一种键盘布局 →" + tail;
      }
    });
  }

  /* ---- 钢琴 / 跟弹 ---- */

  var follow = {
    data: null,
    steps: [],
    total: 0,
    elapsed: 0,
    playing: false,
    raf: 0,
    idx: 0,
    startAt: 0,
    note: "",
    on: false,
    speed: 1,
    skipped: 0
  };

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60);
    var ss = sec % 60;
    return m + ":" + (ss < 10 ? "0" : "") + ss;
  }

  function parseFollowToken(tok) {
    var d = String(tok);
    var o = 4;
    if (d === "i") {
      o = 5;
      d = "1";
    } else if (d.charAt(0) === "^") {
      o = 5;
      d = d.slice(1);
    } else if (d.charAt(0) === "_") {
      o = 3;
      d = d.slice(1);
    }
    d = d.replace(/\.+$/, "");
    d = d.replace(/^b3$/, "#2").replace(/^b7$/, "#6").replace(/^b5$/, "#4");
    if (!/^(?:[1-7]|#1|#2|#4|#5|#6)$/.test(d)) return null;
    return { o: o, d: d, text: d };
  }

  function buildFollowSteps(data, layout) {
    var beatSec = 60 / (data.bpm || 88);
    var steps = [];
    var barBeat = 0;
    (data.bars || []).forEach(function (bar) {
      var toks = String(bar.s || "").trim().split(/\s+/);
      if (!toks.length) toks = ["0"];
      var slot = 4 / toks.length;
      toks.forEach(function (tok, i) {
        if (tok === "0" || tok === "-") return;
        var notes = [];
        tok.split("+").forEach(function (part) {
          var n = parseFollowToken(part);
          if (n) notes.push({ o: n.o, d: n.d, text: n.text });
        });
        if (!notes.length) return;
        /* 同一个音被上下两行重复写时只留一次 */
        notes = notes.filter(function (n, idx) {
          return notes.findIndex(function (m) {
            return m.o === n.o && m.d === n.d;
          }) === idx;
        });
        if (layout === "mobile") {
          notes = notes.filter(function (n) {
            return n.o >= 3 && n.o <= 5 && /^[1-7]$/.test(n.d);
          });
        }
        var step = {
          time: (barBeat + i * slot) * beatSec,
          dur: slot * beatSec,
          t: typeof bar.t === "number" ? bar.t : 0,
          k: bar.k || "C",
          notes: notes,
          text: notes.map(function (n) { return n.text; }).join(" ")
        };
        if (!notes.length) step.skip = true;
        steps.push(step);
      });
      barBeat += 4;
    });
    return {
      steps: steps,
      total: barBeat * beatSec,
      skipped: steps.filter(function (x) { return x.skip; }).length
    };
  }

  /* 跟弹演示：把当前这一拍的音真的弹出来（st.dur 是谱面时长，实际按速度换算） */
  function followDemoStep(i) {
    if (!state.demoOn || !window.PIANO || !window.PIANO.hit) return;
    var st = follow.steps[i];
    if (!st || st.skip || !st.notes || !st.notes.length) return;
    var sec = Math.min(1.6, st.dur / (follow.speed || 1));
    st.notes.forEach(function (n) {
      window.PIANO.hit(n.o, n.d, sec);
    });
  }

  function followSetStep(i) {
    var st = follow.steps[i];
    if (!st || !window.PIANO) return;
    window.PIANO.setTonic(st.t, st.k);
    if (st.skip || !st.notes || !st.notes.length) {
      window.PIANO.setTargets([]);
      follow.note = "—";
    } else {
      window.PIANO.setTargets(st.notes);
      follow.note = st.text;
    }
  }

  function followPaint() {
    if (!window.PIANO) return;
    var pct = follow.total ? (follow.elapsed / follow.total) * 100 : 0;
    window.PIANO.updateFollowUI({
      percent: Math.max(0, Math.min(100, pct)),
      label:
        (follow.data && follow.data.short ? follow.data.short + " " : "") +
        (follow.speed && Math.abs(follow.speed - 1) > 0.001
          ? fmtSpeed(follow.speed) + " "
          : "") +
        fmtTime(follow.elapsed) + " / " + fmtTime(follow.total) +
        (state.demoOn ? " · 演示" : ""),
      playing: follow.playing,
      note: follow.note
    });
  }

  function followTick() {
    if (!follow.playing) return;
    follow.elapsed =
      ((performance.now() - follow.startAt) / 1000) * (follow.speed || 1);
    if (follow.elapsed >= follow.total) {
      follow.playing = false;
      follow.elapsed = follow.total;
      if (window.PIANO) window.PIANO.clearTargets();
      follow.note = "完";
      followPaint();
      return;
    }
    while (
      follow.idx + 1 < follow.steps.length &&
      follow.steps[follow.idx + 1].time <= follow.elapsed + 0.18
    ) {
      follow.idx += 1;
      followSetStep(follow.idx);
      followDemoStep(follow.idx);
    }
    followPaint();
    follow.raf = requestAnimationFrame(followTick);
  }

  function followPlay() {
    if (!follow.steps.length || follow.playing) return;
    if (follow.elapsed >= follow.total) follow.elapsed = 0;
    follow.playing = true;
    follow.startAt =
      performance.now() - (follow.elapsed / (follow.speed || 1)) * 1000;
    follow.raf = requestAnimationFrame(followTick);
    followDemoStep(follow.idx);
    followPaint();
  }

  function followPause() {
    if (!follow.playing) return;
    follow.elapsed = Math.min(
      follow.total,
      ((performance.now() - follow.startAt) / 1000) * (follow.speed || 1)
    );
    follow.playing = false;
    cancelAnimationFrame(follow.raf);
    if (window.PIANO && window.PIANO.allNotesOff) window.PIANO.allNotesOff();
    followPaint();
  }

  function followSeek(pct, resume) {
    followPause();
    follow.playing = false;
    follow.elapsed = Math.max(0, Math.min(1, pct)) * follow.total;
    if (follow.elapsed >= follow.total) {
      follow.note = "完";
      if (window.PIANO) window.PIANO.clearTargets();
      followPaint();
      return;
    }
    var i = 0;
    while (i + 1 < follow.steps.length && follow.steps[i + 1].time <= follow.elapsed) {
      i += 1;
    }
    follow.idx = i;
    if (window.PIANO && window.PIANO.allNotesOff) window.PIANO.allNotesOff();
    if (follow.steps.length) followSetStep(i);
    followPaint();
    if (resume) followPlay();
  }

  function followReset(autoplay) {
    followPause();
    follow.elapsed = 0;
    follow.idx = 0;
    follow.note = "";
    if (follow.steps.length) followSetStep(0);
    followPaint();
    if (autoplay) followPlay();
  }

  function followEnable(on) {
    follow.on = !!on && !!follow.data && follow.steps.length > 0;
    state.followOn = follow.on;
    if (!follow.on) {
      followPause();
      if (window.PIANO) {
        if (window.PIANO.allNotesOff) window.PIANO.allNotesOff();
        window.PIANO.clearTargets();
        window.PIANO.updateFollowUI(null);
      }
    } else {
      follow.elapsed = 0;
      follow.idx = 0;
      follow.playing = false;
      if (window.PIANO) {
        window.PIANO.updateFollowUI({
          percent: 0,
          label:
            (follow.data && follow.data.short ? follow.data.short + " " : "") +
            (follow.speed && Math.abs(follow.speed - 1) > 0.001
              ? fmtSpeed(follow.speed) + " "
              : "") +
            "0:00 / " + fmtTime(follow.total),
          playing: false,
          note: follow.steps[0] ? follow.steps[0].text : ""
        });
      }
      followSetStep(0);
      followPaint();
    }
    if (app) {
      var fbtn = app.querySelector("#wp-follow-btn");
      if (fbtn) {
        fbtn.textContent = follow.on ? "跟弹 开" : "跟弹 关";
        fbtn.classList.toggle("is-on", follow.on);
        fbtn.setAttribute("aria-pressed", follow.on ? "true" : "false");
      }
    }
  }

  function toggleFullscreen() {
    var el = document.documentElement;
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) {
        el.requestFullscreen()
          .then(function () {
            if (window.screen && window.screen.orientation && window.screen.orientation.lock) {
              try {
                window.screen.orientation.lock("landscape").catch(function () {});
              } catch (e) {}
            }
          })
          .catch(function () {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  function startPiano(layout, kbLayout) {
    state.layout = layout;
    if (layout !== "mobile") {
      state.kbLayout = kbLayout === "piano" ? "piano" : "vrchat";
      saveKbLayout(state.kbLayout);
    }
    var layoutLabel =
      layout === "mobile"
        ? "手机版"
        : state.kbLayout === "piano"
        ? "电脑版 · 钢琴键盘"
        : "电脑版 · VRChat 键盘";
    var s = state.songId ? songById(state.songId) : null;
    var kN = (s && s.keyName) || "C";
    var fd = s && window.SCORE_DATA ? window.SCORE_DATA[s.id] : null;

    if (state.followSong !== (s ? s.id : "free")) {
      state.followSong = s ? s.id : "free";
      state.followOn = !!fd;
    }

    if (app) {
      app.querySelector("#wp-piano-title").textContent = s ? s.title : FREE_TITLE;
      app.querySelector("#wp-piano-sub").textContent = "1 = " + kN + " · " + layoutLabel;
      var tune = app.querySelector("#wp-tune");
      tune.textContent = "调音中";
      tune.classList.remove("is-ready");

      var fbtn = app.querySelector("#wp-follow-btn");
      fbtn.hidden = !fd;
      fbtn.textContent = state.followOn ? "跟弹 开" : "跟弹 关";
      fbtn.classList.toggle("is-on", !!state.followOn && !!fd);
      fbtn.setAttribute("aria-pressed", state.followOn ? "true" : "false");
      if (fd) fbtn.title = fd.label + " · " + fd.note;

      var fsBtn = app.querySelector("#wp-fullscreen-btn");
      fsBtn.hidden = layout !== "mobile" || !document.documentElement.requestFullscreen;
      fsBtn.textContent = document.fullscreenElement ? "退出" : "全屏";
    }

    show("piano");
    /* 钢琴页不要停在按钮上：空格/回车会把「返回」按掉 */
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    var host = app.querySelector("#wp-kb-host");
    host.textContent = "";

    follow.data = fd || null;
    follow.speed = state.followSpeed;
    follow.steps = [];
    follow.total = 0;
    follow.skipped = 0;
    follow.on = false;
    if (fd) {
      var built = buildFollowSteps(fd, layout);
      follow.steps = built.steps;
      follow.total = built.total;
      follow.skipped = built.skipped;
    }

    if (window.PIANO) {
      window.PIANO.mount(host, {
        layout: layout,
        layoutMode: layout === "mobile" ? "vrchat" : state.kbLayout,
        tonic: s ? s.tonic : 0,
        keyName: kN,
        title: s ? s.title : FREE_TITLE,
        onStatus: function (status) {
          var t = app.querySelector("#wp-tune");
          if (!t) return;
          if (status === "ready") {
            t.textContent = "可以弹了";
            t.classList.add("is-ready");
          } else if (status === "error") {
            t.textContent = "这台设备没有声音";
            t.classList.remove("is-ready");
          } else {
            t.textContent = "调音中";
            t.classList.remove("is-ready");
          }
        },
        onTonic: function (t, k) {
          var sub = app.querySelector("#wp-piano-sub");
          if (sub) {
            sub.textContent = "1 = " + k + " · " + layoutLabel;
          }
        }
      });

      window.PIANO.bindFollowButtons(followTogglePlay, function () {
        followReset(true);
      });
      var seekWasPlaying = false;
      window.PIANO.bindFollowSeek(
        function (pct) {
          seekWasPlaying = follow.playing;
          followSeek(pct, false);
        },
        function (pct) {
          followSeek(pct, seekWasPlaying);
        }
      );
    }

    if (fd && state.followOn) followEnable(true);
    else followEnable(false);
  }

  function followTogglePlay() {
    if (follow.playing) followPause();
    else followPlay();
  }

  function stopPiano() {
    followPause();
    follow.playing = false;
    follow.on = false;
    cancelAnimationFrame(follow.raf);
    if (window.PIANO) {
      if (window.PIANO.allNotesOff) window.PIANO.allNotesOff();
      window.PIANO.clearTargets();
      window.PIANO.unmount();
    }
    var host = app ? app.querySelector("#wp-kb-host") : null;
    if (host) host.textContent = "";
  }

  /* ---- 导航 ---- */

  function show(name) {
    state.screen = name;
    Object.keys(screens).forEach(function (k) {
      screens[k].classList.toggle("is-on", k === name);
    });
    var stage = screens[name].querySelector(".wp-stage");
    if (stage) stage.scrollTop = 0;
    var focusable = screens[name].querySelector(".wp-back, .wp-btn, .wp-choice, .wp-song");
    if (focusable && focusable.focus) {
      try {
        focusable.focus({ preventScroll: true });
      } catch (e) {}
    }
  }

  function openApp(mode, songId) {
    if (!app) buildApp();
    lastFocus = document.activeElement;
    state.songId = songId || null;
    document.body.classList.add("wo-app-open");
    app.classList.add("is-open");
    app.setAttribute("aria-hidden", "false");
    if (mode === "choose") {
      renderChoose();
      show("choose");
    } else {
      /* 每次从「简谱」进来都回到全部、清掉上次的搜索 */
      state.q = "";
      state.cat = "all";
      var q = app.querySelector("#wp-q");
      if (q) q.value = "";
      syncCats();
      renderSongs();
      show("home");
    }
  }

  function closeApp() {
    if (!app) return;
    stopPiano();
    state.screen = "home";
    app.classList.remove("is-open");
    app.setAttribute("aria-hidden", "true");
    document.body.classList.remove("wo-app-open");
    if (lastFocus && lastFocus.focus) {
      try {
        lastFocus.focus({ preventScroll: true });
      } catch (e) {}
    }
  }

  function goBack() {
    switch (state.screen) {
      case "sheet":
        show("home");
        break;
      case "choose":
        if (state.songId) {
          renderSheet();
          show("sheet");
        } else {
          closeApp();
        }
        break;
      case "piano":
        stopPiano();
        renderChoose();
        show("choose");
        break;
      case "settings":
        startPiano(state.layout);
        break;
      default:
        closeApp();
    }
  }

  function onAppClick(e) {
    var t = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!t) return;
    var act = t.getAttribute("data-act");
    if (act === "close") closeApp();
    else if (act === "sheet-back") show("home");
    else if (act === "sheet-play") {
      if (state.songId) {
        renderChoose();
        show("choose");
      }
    } else if (act === "choose-back") {
      if (state.songId) {
        renderSheet();
        show("sheet");
      } else {
        closeApp();
      }
    } else if (act === "piano-back") {
      stopPiano();
      renderChoose();
      show("choose");
    } else if (act === "follow") {
      followEnable(!follow.on);
    } else if (act === "fullscreen") {
      toggleFullscreen();
    } else if (act === "settings") {
      stopPiano();
      show("settings");
    } else if (act === "settings-back") {
      startPiano(state.layout);
    }
  }

  function onAppKey(e) {
    if (!app || !app.classList.contains("is-open")) return;
    if (e.key !== "Escape") return;
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
    e.preventDefault();
    e.stopPropagation();
    goBack();
  }

  function openSheet(id) {
    state.songId = id;
    renderSheet();
    show("sheet");
  }

  /* ------------------------------------------------------------
     三 · 对外
     ------------------------------------------------------------ */

  window.WORKS = {
    mount: mountPage,
    open: openApp,
    closeApp: closeApp
  };

  /* 书页没挂上时也能用（例如直接从控制台调） */
  window.WORKS_DATA = { songs: SONGS };
})();
