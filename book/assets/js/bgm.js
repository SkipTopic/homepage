/* ============================================================
   背景音乐播放器 · BGM
   ------------------------------------------------------------
   推门进到书页后自动起播；随机挑一首，放完接着随机下一首。

   音频：网易云官方外链 302 → CDN，不落地、不占仓库
         https://music.163.com/song/media/outer/url?id={id}.mp3
   歌词：assets/bgm/lyrics.json（预抓好的 LRC，169 KB，懒加载）
   数据：assets/bgm/songs.json（124 首，已逐首验过可播）

   降级链：
     · 自动播放被拦 → 等用户第一次交互再起播，圆盘呼吸提示
     · 某首放不出来 → 自动跳下一首（连挂 5 次才认输）
     · 没有歌词     → 字幕改成「歌名 / 歌手」，仍可拖、可点开面板
   ============================================================ */

(function () {
  "use strict";

  /* 这里必须是绝对地址：阅读层会 pushState 把 URL 改成 /pages/...，
     相对路径会跟着基准变成文章目录，换歌时歌词就 404 了。
     在文件加载时算一次（那时还在 book/index.html），之后不受 pushState 影响。 */
  var BASE = (function () {
    try {
      return new URL("./assets/bgm/", location.href).href;
    } catch (err) {
      return "./assets/bgm/";
    }
  })();
  var AUDIO_URL = "https://music.163.com/song/media/outer/url?id=";
  var LS_POS = "bgm.lyr.pos";
  var LS_VOL = "bgm.vol";
  var LS_COLOR = "bgm.color";
  var LS_FS = "bgm.fs";
  var LS_FONT = "bgm.font";     // 歌词字体
  var LS_CTX = "bgm.ctx";       // 是否显示上下句
  var LS_TRMODE = "bgm.trmode"; // both | original | translated
  var LS_LYROFF = "bgm.lyroff"; // 字幕是否整个关掉

  /* 歌词显示选项（站主 2026-11-29 下午要求可自定义） */
  var ctxOn = true;        // 上下句
  var trMode = "both";     // 译文显示策略
  var lyrOff = false;      // 字幕总开关（关掉后靠点唱片叫回来）

  /* 歌词颜色档：印刷红 / 蓝墨 / 墨绿 / 琥珀 / 紫（对齐手机播放器那排色点） */
  var COLORS = ["#c8102e", "#0078bf", "#006a70", "#b8860b", "#6a4c93"];
  /* 字号档：1 是默认，0.8 ~ 1.5 之间五档 */
  var FS_STEPS = [0.8, 0.9, 1, 1.15, 1.3];
  var fsIndex = 2;

  /* 歌词字体。前四个靠系统 + 站内已加载的字体，秒出；
     后三个是外挂的大字体（像素 4.7MB / 快乐 1.5MB / 毛笔 5.9MB），
     只有真的被选中时才去拉，不拖首屏。
     授权：文楷 OFL、Zpix 免费商用、站酷快乐体免费商用、马善政 OFL。 */
  var FONTS = [
    { k: "wenkai", label: "文楷", css: '"LXGW WenKai", "Noto Serif SC", serif', note: "OFL" },
    { k: "hei", label: "黑体", css: '"HarmonyOS Sans SC", "MiSans", "PingFang SC", "Microsoft YaHei", sans-serif', note: "系统" },
    { k: "song", label: "宋体", css: '"Songti SC", "SimSun", "Noto Serif SC", serif', note: "系统" },
    { k: "kai", label: "楷体", css: '"Kaiti SC", "KaiTi", "STKaiti", serif', note: "系统" },
    {
      /* Zpix 的 OS/2 表不标准，Chrome 的 OTS 会直接拒收（实测报
         "Failed to decode downloaded font / OTS parsing error"）。
         换成 Google 的 DotGothic16：同样是点阵，日文覆盖满，中文会回退系统字体。 */
      k: "pixel", label: "像素", note: "点阵 · 日文覆盖好", fam: "DotGothic16",
      css: '"DotGothic16", monospace',
      url: "https://fonts.gstatic.font.im/s/dotgothic16/v22/v6-QGYjBJFKgyw5nSoDAGE7L.ttf"
    },
    {
      k: "kuaile", label: "快乐", note: "免费商用", fam: "ZCOOL KuaiLe",
      css: '"ZCOOL KuaiLe", "PingFang SC", sans-serif',
      url: "https://fonts.gstatic.font.im/s/zcoolkuaile/v22/tssqApdaRQokwFjFJjvM6h2Wpg.ttf"
    },
    {
      k: "brush", label: "毛笔", note: "OFL", fam: "Ma Shan Zheng",
      css: '"Ma Shan Zheng", "Kaiti SC", serif',
      url: "https://fonts.gstatic.font.im/s/mashanzheng/v18/NaPecZTRCLxvwo41b4gvzkXaRMQ.ttf"
    }
  ];
  var fontKey = "wenkai";
  var fontLoading = {};

  /* 每行歌词可能带这些前缀，是曲目信息不是歌词。
     实际数据里常写成「制作人 Producer : 王可鑫」——中文后面还挂个英文，
     所以标签和冒号之间允许夹一段拉丁字母。 */
  var META_RE = /^(作词|作曲|编曲|制作人?|混音|母带|录音|和声|合声|人声|吉他|贝斯|鼓|弦乐|键盘|钢琴|合成器|打击乐|主唱|监制|出品|发行|策划|统筹|企划|宣传|OP|SP|词|曲|演唱|原唱|翻唱|后期|封面|设计|录音室|配唱|制作|艺人|统筹)(\s*[A-Za-z][A-Za-z0-9\s.\/&'’-]*)?\s*[:：]/i;

  /* 白名单永远补不全（实测还有「混音师」「录音棚」「弦乐编写」「业务联系」
     「飓风计划合作邮箱」几十种，而且不少藏在歌词中后段，不是只在开头）。
     再加一条结构判断：冒号前是个短标签、含制作类词、整行没有句末标点。
     很多署名是中英并排（「人声录音师 Vocal Recording Engineer：xxx」），
     所以长度上限放到 30，不放宽就会整片漏过去。 */
  var META_WORDS = /(师|棚|室|团|总监|监制|助理|编辑|编写|统筹|策划|企划|宣发|推广|制作|录音|混音|缩混|母带|乐队|公司|管理|联系|邮箱|工程|出品|发行|演奏|和声|和音|伴唱|合唱|配唱|主唱|演唱|电吉他|木吉他|架子鼓|贝斯|键盘|弦乐|提琴|合成器|采样|填词|翻译|设计|合作|绘|影像|本家|remix|music|drums|guitar|piano|vocal)/i;
  var TS_RE = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  /* ---------------- 状态 ---------------- */
  var songs = [];
  var lyrics = null;
  var lyricLoading = false;

  var audio = null;
  var cur = -1;
  var hist = [];
  var playing = false;
  var started = false; // 是否成功起播过一次
  var wantPlay = true; // 用户意图：想听
  var promptMode = false; // 字幕此刻是不是「还没起播」的提示态
  var failStreak = 0;

  var lines = []; // [{t, s}]
  var lineIdx = -1;
  var rafId = 0;

  /* ---------------- DOM ---------------- */
  var disc, discSpin, discFace, discTip;
  var lyr, flow, mark;
  var track, plainWrap, plainLine, plainSub;
  var items = [];
  var panel, pTitle, pArtist, bar, barFill, barKnob, tNow, tAll, btnPrev, btnMain, btnNext, vol;
  var dotWrap, fsBtnMinus, fsBtnPlus;
  var optCtx, optLyr, segTr = [];
  var fontWrap, fontBtn, fontCur, fontMenu;

  /* ============================================================
     1 · 建 DOM
     ============================================================ */

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  var ICON = {
    play: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5 L12 7 L3 12.5 Z" fill="currentColor"/></svg>',
    pause:
      '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="1.5" width="3" height="11" fill="currentColor"/><rect x="8" y="1.5" width="3" height="11" fill="currentColor"/></svg>',
    prev: '<svg width="15" height="14" viewBox="0 0 15 14" aria-hidden="true"><rect x="1.5" y="1.5" width="2.4" height="11" fill="currentColor"/><path d="M13.5 1.5 L5 7 L13.5 12.5 Z" fill="currentColor"/></svg>',
    next: '<svg width="15" height="14" viewBox="0 0 15 14" aria-hidden="true"><rect x="11.1" y="1.5" width="2.4" height="11" fill="currentColor"/><path d="M1.5 1.5 L10 7 L1.5 12.5 Z" fill="currentColor"/></svg>'
  };

  function buildUI() {
    /* ---- 唱片 ---- */
    disc = el("button", "bgm-disc is-idle");
    disc.type = "button";
    disc.setAttribute("aria-label", "背景音乐：点击暂停或继续");
    disc.title = "背景音乐";

    discSpin = el("span", "bgm-disc-spin");
    discFace = el("img", "bgm-disc-face");
    discFace.alt = "";
    discFace.decoding = "async";
    var grooves = el("span", "bgm-disc-grooves");
    discSpin.appendChild(discFace);
    discSpin.appendChild(grooves);

    discTip = el("span", "bgm-disc-tip", "暂停");
    disc.appendChild(discSpin);
    disc.appendChild(el("span", "bgm-disc-hole"));
    disc.appendChild(discTip);

    /* ---- 字幕 ---- */
    lyr = el("div", "bgm-lyr");
    lyr.setAttribute("role", "button");
    lyr.setAttribute("tabindex", "0");
    lyr.setAttribute("aria-label", "歌词字幕：可拖动，点一下展开控制面板");

    flow = el("div", "bgm-lyr-flow");

    /* 滚动轨道：所有歌词行都塞进来，靠 translateY 平移 */
    track = el("div", "bgm-lyr-track");

    /* 无歌词 / 未起播时的静态两行 */
    plainWrap = el("div", "bgm-lyr-plain");
    plainLine = el("p", "bgm-lyr-line");
    plainSub = el("p", "bgm-lyr-sub");
    plainWrap.appendChild(plainLine);
    plainWrap.appendChild(plainSub);

    flow.appendChild(track);
    flow.appendChild(plainWrap);
    mark = el("span", "bgm-lyr-mark", "DRAG");
    lyr.appendChild(flow);
    lyr.appendChild(mark);

    /* ---- 面板 ---- */
    panel = el("div", "bgm-panel");
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "播放控制");

    var head = el("div", "bgm-panel-head");
    pTitle = el("span", "bgm-panel-title", "");
    pArtist = el("span", "bgm-panel-artist", "");
    head.appendChild(pTitle);
    head.appendChild(pArtist);

    bar = el("div", "bgm-bar");
    bar.setAttribute("role", "slider");
    bar.setAttribute("aria-label", "播放进度");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.appendChild(el("div", "bgm-bar-track"));
    barFill = el("div", "bgm-bar-fill");
    barKnob = el("div", "bgm-bar-knob");
    bar.appendChild(barFill);
    bar.appendChild(barKnob);

    var timeRow = el("div", "bgm-time");
    tNow = el("span", "", "0:00");
    tAll = el("span", "", "0:00");
    timeRow.appendChild(tNow);
    timeRow.appendChild(tAll);

    var ctrl = el("div", "bgm-ctrl");
    btnPrev = el("button", "bgm-btn", ICON.prev);
    btnPrev.type = "button";
    btnPrev.setAttribute("aria-label", "上一首");
    btnPrev.title = "上一首";

    btnMain = el("button", "bgm-btn is-main", ICON.play);
    btnMain.type = "button";
    btnMain.setAttribute("aria-label", "播放或暂停");
    btnMain.title = "播放 / 暂停";

    btnNext = el("button", "bgm-btn", ICON.next);
    btnNext.type = "button";
    btnNext.setAttribute("aria-label", "下一首");
    btnNext.title = "下一首";

    ctrl.appendChild(btnPrev);
    ctrl.appendChild(btnMain);
    ctrl.appendChild(btnNext);

    var volRow = el("div", "bgm-vol");
    volRow.appendChild(el("span", "bgm-vol-label", "VOL"));
    vol = el("input", "");
    vol.type = "range";
    vol.min = "0";
    vol.max = "100";
    vol.value = String(Math.round(loadVol() * 100));
    vol.setAttribute("aria-label", "音量");
    volRow.appendChild(vol);

    /* ---- 歌词颜色 / 字号 ---- */
    var tools = el("div", "bgm-tools");

    dotWrap = el("div", "bgm-dots");
    COLORS.forEach(function (c) {
      var d = el("button", "bgm-dot");
      d.type = "button";
      d.style.setProperty("--c", c);
      d.setAttribute("data-color", c);
      d.setAttribute("aria-label", "歌词颜色 " + c);
      d.title = "歌词颜色";
      dotWrap.appendChild(d);
    });

    var fsWrap = el("div", "bgm-fs");
    fsBtnMinus = el("button", "", "A-");
    fsBtnMinus.type = "button";
    fsBtnMinus.setAttribute("aria-label", "歌词字号减小");
    fsBtnMinus.title = "字号减小";
    fsBtnPlus = el("button", "", "A+");
    fsBtnPlus.type = "button";
    fsBtnPlus.setAttribute("aria-label", "歌词字号增大");
    fsBtnPlus.title = "字号增大";
    fsWrap.appendChild(fsBtnMinus);
    fsWrap.appendChild(fsBtnPlus);

    tools.appendChild(dotWrap);
    tools.appendChild(fsWrap);

    /* ---- 显示选项：上下句 / 字幕开关 / 翻译策略 ---- */
    var opts = el("div", "bgm-opts");

    var row1 = el("div", "bgm-opt-row");
    optCtx = el("button", "bgm-toggle is-on", "上下句");
    optCtx.type = "button";
    optCtx.title = "显示或隐藏上一句、下一句";
    optCtx.setAttribute("aria-pressed", "true");

    optLyr = el("button", "bgm-toggle is-on", "字幕");
    optLyr.type = "button";
    optLyr.title = "关掉字幕（之后再点右上角唱片可以叫回来）";
    optLyr.setAttribute("aria-pressed", "true");

    row1.appendChild(optCtx);
    row1.appendChild(optLyr);

    var row2 = el("div", "bgm-opt-row");
    row2.appendChild(el("span", "bgm-opt-label", "翻译"));
    [
      ["both", "都显示"],
      ["original", "原文"],
      ["translated", "译文"]
    ].forEach(function (pair) {
      var b = el("button", "bgm-seg" + (pair[0] === "both" ? " is-on" : ""), pair[1]);
      b.type = "button";
      b.setAttribute("data-trmode", pair[0]);
      b.title = pair[0] === "both" ? "原文和翻译都显示"
        : pair[0] === "original" ? "只显示原文，不显示翻译"
        : "只显示翻译后的歌词";
      row2.appendChild(b);
      segTr.push(b);
    });

    opts.appendChild(row1);
    opts.appendChild(row2);

    /* ---- 字体选择：收成一个下拉，点开才列选项 ----
       2026-11-30 站主：不要再把七八个按钮摊在面板上。 */
    fontWrap = el("div", "bgm-fonts");
    fontWrap.appendChild(el("span", "bgm-font-label", "字体"));

    fontBtn = el("button", "bgm-font-btn");
    fontBtn.type = "button";
    fontBtn.setAttribute("aria-haspopup", "listbox");
    fontBtn.setAttribute("aria-expanded", "false");
    fontCur = el("span", "bgm-font-cur", FONTS[0].label);
    fontBtn.appendChild(fontCur);
    fontBtn.appendChild(el("span", "bgm-font-caret", "▾"));

    fontMenu = el("div", "bgm-font-menu");
    fontMenu.setAttribute("role", "listbox");
    FONTS.forEach(function (f) {
      var b = el("button", "bgm-font" + (f.k === "wenkai" ? " is-on" : ""), f.label);
      b.type = "button";
      b.setAttribute("role", "option");
      b.setAttribute("data-font", f.k);
      b.title = f.label + "（" + (f.note || "") + "）";
      if (f.note) b.appendChild(el("em", "bgm-font-note", f.note));
      fontMenu.appendChild(b);
    });

    fontWrap.appendChild(fontBtn);
    fontWrap.appendChild(fontMenu);

    panel.appendChild(head);
    panel.appendChild(fontWrap);
    panel.appendChild(tools);
    panel.appendChild(opts);
    panel.appendChild(bar);
    panel.appendChild(timeRow);
    panel.appendChild(ctrl);
    panel.appendChild(volRow);

    panel.appendChild(el("p", "bgm-tip", "拖动歌词右下角的小箭头，可以改大小"));

    lyr.appendChild(panel);

    document.body.appendChild(disc);
    document.body.appendChild(lyr);

    paintPlain("还没有开始播放", "点右上角唱片，或任意处轻点");
  }

  /* ============================================================
     2 · 音频
     ============================================================ */

  function initAudio() {
    audio = new Audio();
    audio.preload = "auto";
    audio.volume = loadVol();
    audio.crossOrigin = null;

    audio.addEventListener("play", function () {
      playing = true;
      started = true;
      disc.classList.remove("is-idle");
      disc.classList.remove("is-paused");
      btnMain.innerHTML = ICON.pause;
      listenTip("暂停");
      /* 之前停在「点唱片开始」的提示态，一响就换回歌名；
         歌词是异步拉的（245KB，首次要几秒），到了再换成歌词，
         别让字幕一直挂着「点唱片开始」跟音乐打架 */
      if (promptMode && cur >= 0) {
        promptMode = false;
        var s = songs[cur];
        paintPlain(s.name || "", s.artists || "");
        loadLyric(s.id);
      }
      tickStart();
    });

    audio.addEventListener("pause", function () {
      playing = false;
      disc.classList.add("is-paused");
      btnMain.innerHTML = ICON.play;
      listenTip("播放");
      tickStop();
    });

    audio.addEventListener("ended", function () {
      go(0, true);
    });

    audio.addEventListener("loadedmetadata", function () {
      tAll.textContent = fmt(audio.duration);
      tNow.textContent = "0:00";
    });

    audio.addEventListener("error", function () {
      /* 放不出来就跳过，别停在那儿 */
      failStreak += 1;
      if (failStreak <= 4) {
        window.setTimeout(function () {
          go(0, true);
        }, 400);
      } else {
        paintPlain("这一首放不出来", "稍后再试，或换一首");
      }
    });

    audio.addEventListener("stalled", function () {
      /* 网络卡住不算错误，等它自己恢复 */
    });
  }

  function listenTip(text) {
    if (discTip) discTip.textContent = text;
  }

  /* 选下一首：随机，避开最近 5 首，避免刚听过又重来 */
  function pickIndex() {
    if (songs.length <= 1) return 0;
    var recent = hist.slice(-5);
    var pool = [];
    for (var i = 0; i < songs.length; i += 1) {
      if (recent.indexOf(i) === -1) pool.push(i);
    }
    if (!pool.length) pool = songs.map(function (_, i) { return i; });
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* dir: 0 = 随机下一首，-1 = 上一首 */
  function go(dir, autoplay) {
    var idx;
    if (dir === -1) {
      /* 历史栈里当前这首和要回去的那首都弹掉，交给 load 重新压栈，避免越堆越乱 */
      if (hist.length) hist.pop();
      idx = hist.length ? hist[hist.length - 1] : pickIndex();
      if (hist.length) hist.pop();
    } else {
      idx = pickIndex();
    }
    load(idx, autoplay !== false);
  }

  function load(idx, autoplay) {
    if (idx < 0 || idx >= songs.length) return;
    cur = idx;
    var s = songs[idx];

    if (hist[hist.length - 1] !== idx) hist.push(idx);
    if (hist.length > 60) hist.shift();

    audio.src = AUDIO_URL + s.id + ".mp3";
    tAll.textContent = fmt(s.duration || 0);
    tNow.textContent = "0:00";
    setBar(0);

    pTitle.textContent = s.name || "未知曲目";
    pArtist.textContent = s.artists || "";
    discFace.src = s.cover || "";
    discFace.alt = (s.name || "") + " 封面";

    lines = [];
    lineIdx = -1;
    promptMode = false;

    if (autoplay) {
      loadLyric(s.id);
      var p = audio.play();
      if (p && p.catch) {
        p.then(function () {
          failStreak = 0;
        }).catch(onBlocked);
      }
    } else {
      /* 默认静音进站：唱片停着等你去点，字幕先报歌名，不加载歌词 */
      promptMode = true;
      paintPlain(s.name || "", "点右上角唱片开始");
    }
  }

  function onBlocked() {
    /* 浏览器不让自动响：等第一次交互 */
    promptMode = true;
    paintPlain("轻点任意处，音乐开始", "浏览器不让网页自己出声");
    disc.classList.add("is-idle");
    listenTip("点击播放");

    var once = function (e) {
      /* 唱片和面板自己会处理点击，别抢 —— 否则 pointerdown 刚播上、click 又给暂停了 */
      if (e && e.target && e.target.closest && e.target.closest(".bgm-disc, .bgm-panel")) return;
      document.removeEventListener("pointerdown", once, true);
      document.removeEventListener("keydown", once, true);
      document.removeEventListener("wheel", once, true);
      if (!wantPlay) return;
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    };
    document.addEventListener("pointerdown", once, true);
    document.addEventListener("keydown", once, true);
    document.addEventListener("wheel", once, { capture: true, passive: true });
  }

  function toggle() {
    if (!audio) return;
    if (cur < 0) {
      load(pickIndex(), true);
      return;
    }
    if (audio.paused) {
      wantPlay = true;
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      wantPlay = false;
      audio.pause();
    }
  }

  /* ============================================================
     3 · 歌词
     ============================================================ */

  function loadLyric(id) {
    if (lyrics) {
      applyLyric(id);
      return;
    }
    /* songs.js 是同源 script，lyrics 走动态注入：file:// 下 fetch 会被拦，script 不会 */
    if (window.BGM_LYRICS) {
      lyrics = window.BGM_LYRICS;
      applyLyric(id);
      return;
    }
    if (lyricLoading) return;
    lyricLoading = true;

    var s = document.createElement("script");
    s.src = BASE + "lyrics.js";
    s.async = true;
    s.onload = function () {
      lyrics = window.BGM_LYRICS || {};
      lyricLoading = false;
      if (cur >= 0 && songs[cur]) applyLyric(songs[cur].id);
    };
    s.onerror = function () {
      lyrics = {};
      lyricLoading = false;
    };
    document.head.appendChild(s);
  }

  function applyLyric(id) {
    var entry = (lyrics && lyrics[String(id)]) || null;
    var rawLrc = "";
    var rawTr = "";
    if (typeof entry === "string") {
      rawLrc = entry; /* 老格式兜底 */
    } else if (entry) {
      rawLrc = entry.l || "";
      rawTr = entry.t || "";
    }

    if (!rawLrc.replace(/\s/g, "")) {
      lines = [];
      lineIdx = -1;
      paintPlain(songs[cur].name || "", songs[cur].artists || "");
      return;
    }

    lines = parseLrcWithTr(rawLrc, rawTr);
    lineIdx = -1;
    if (!lines.length) {
      paintPlain(songs[cur].name || "", songs[cur].artists || "");
      return;
    }
    flow.classList.remove("is-plain");
    buildTrack();
    lineIdx = -1;
    scrollToLine(-1, false);
  }

  /* 原文 + 翻译按时间戳合并（容差到 0.01 秒），配不上的就没有翻译 */
  function parseLrcWithTr(lrcText, trText) {
    var main = parseLrc(lrcText);
    if (!trText || !main.length) return main;
    var map = {};
    var tr = parseLrc(trText);
    for (var i = 0; i < tr.length; i += 1) {
      map[Math.round(tr[i].t * 100)] = tr[i].s;
    }
    for (var j = 0; j < main.length; j += 1) {
      main[j].tr = map[Math.round(main[j].t * 100)] || "";
    }
    return main;
  }

  /* 判断这一行是不是署名/制作信息（或纯角色标记） */
  function isMeta(content, t) {
    /* 【呆】：这种只有标记没有内容的行，不是歌词 */
    if (/^【[^】]*】\s*[:：]?\s*$/.test(content)) return true;
    /* 版权编码：ISRC CN-D14-14-00063 这种没有冒号，前面的规则拦不住 */
    if (/^(ISRC|UPC|EAN|ISMN)/i.test(content)) return true;
    if (META_RE.test(content)) return true;
    if (!/[:：]/.test(content)) return false;
    var head = content.split(/[:：]/)[0].trim();
    if (!head || head.length > 40) return false;
    if (/[。？！?!…~～]/.test(content)) return false;
    return META_WORDS.test(head);
  }

  function parseLrc(text) {
    var out = [];
    var rows = String(text).split(/\r?\n/);
    for (var i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      TS_RE.lastIndex = 0;
      var times = [];
      var m;
      while ((m = TS_RE.exec(row)) !== null) {
        var min = parseInt(m[1], 10);
        var sec = parseInt(m[2], 10);
        var frac = 0;
        if (m[3]) frac = parseInt(m[3], 10) / Math.pow(10, m[3].length);
        times.push(min * 60 + sec + frac);
      }
      if (!times.length) continue;
      var content = row.replace(/\[[^\]]*\]/g, "").trim();
      if (!content) continue;
      if (isMeta(content, times[0])) continue;
      for (var k = 0; k < times.length; k += 1) out.push({ t: times[k], s: content });
    }
    out.sort(function (a, b) { return a.t - b.t; });
    return out;
  }

  /* 三行窗口：上一句 / 当前 / （翻译） / 下一句
     上下句和翻译策略都是可选项，见面板里的 bgm-opts */
  /* 把整首歌的歌词行一次性铺进轨道。
     一首歌最多百来行，一次性建完，后面只动 transform，不增删节点。 */
  function buildTrack() {
    track.textContent = "";
    items = [];

    for (var i = 0; i < lines.length; i += 1) {
      var item = el("div", "bgm-lyr-item");
      var mainText = lines[i].s;
      var trText = lines[i].tr || "";

      var p = el("p", "bgm-lyr-line");
      /* 只显示译文时，主位置直接放译文；这行没译文就退回原文 */
      p.textContent = trMode === "translated" ? (trText || mainText) : mainText;
      item.appendChild(p);

      if (trMode === "both" && trText) {
        var t = el("p", "bgm-lyr-tr");
        t.textContent = trText;
        item.appendChild(t);
      }

      track.appendChild(item);
      items.push(item);
    }

    /* 上下各留半屏，第一句和最后一句才滚得到正中。
       框被拖高/拖矮后这个值要跟着变，所以每次建轨道都重算。 */
    var pad = Math.round(flow.clientHeight * 0.42);
    track.style.paddingTop = pad + "px";
    track.style.paddingBottom = pad + "px";
  }

  /* 滚到第 i 句：算出这句中心与视窗中心的差，整条轨平移过去。
     i < 0（前奏还没到第一句）时不点亮任何一行。 */
  function scrollToLine(i, animate) {
    if (!items.length) return;

    var idx = i;
    if (idx >= items.length) idx = items.length - 1;

    var item = idx >= 0 ? items[idx] : items[0];
    if (!item) return;

    var vh = flow.clientHeight;
    var y = item.offsetTop + item.offsetHeight / 2 - vh / 2;

    if (!animate) track.style.transition = "none";
    track.style.transform = "translateY(" + (-y) + "px)";
    if (!animate) {
      void track.offsetHeight; /* 强制回流，再加回过渡 */
      track.style.transition = "";
    }

    for (var k = 0; k < items.length; k += 1) {
      items[k].classList.toggle("is-cur", k === idx);
    }
  }

  /* 每帧只管一件事：现在该高亮哪一行 */
  function renderWindow(i) {
    if (i === lineIdx) return;
    lineIdx = i;
    scrollToLine(i, true);
  }

  function setLine(n, text) {
    if (n.textContent !== text) n.textContent = text;
  }

  /* 无歌词 / 提示态：两行静态，不参与滚动 */
  function paintPlain(main, sub) {
    flow.classList.add("is-plain");
    plainLine.textContent = main || "";
    plainSub.textContent = sub || "";
    lineIdx = -1;
  }

  /* ============================================================
     4 · 逐帧同步
     ============================================================ */

  var lastPaint = 0;

  function tickStart() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(tick);
  }

  function tickStop() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function tick(ts) {
    rafId = window.requestAnimationFrame(tick);
    if (ts - lastPaint < 80) return;
    lastPaint = ts;

    var d = audio.duration || 0;
    var t = audio.currentTime || 0;

    if (d > 0) {
      setBar(t / d);
      tNow.textContent = fmt(t);
      if (tAll.textContent === "0:00") tAll.textContent = fmt(d);
    }

    if (!lines.length) return;
    /* 找到最后一个 t <= 当前时间 的行 */
    var i = lineIdx;
    if (i < 0) i = 0;
    while (i + 1 < lines.length && lines[i + 1].t <= t) i += 1;
    while (i > 0 && lines[i].t > t) i -= 1;
    if (lines[i] && lines[i].t <= t) renderWindow(i);
    else renderWindow(-1);
  }

  function setBar(p) {
    var v = Math.max(0, Math.min(1, p || 0));
    barFill.style.width = v * 100 + "%";
    barKnob.style.left = v * 100 + "%";
    bar.setAttribute("aria-valuenow", String(Math.round(v * 100)));
  }

  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  /* ============================================================
     5 · 交互
     ============================================================ */

  function openPanel(open) {
    var willOpen = open == null ? !panel.classList.contains("is-open") : !!open;
    if (willOpen) positionPanel();
    panel.classList.toggle("is-open", willOpen);
  }

  /* 面板固定挂在字幕上方；字幕被拖到上面就翻到下面，靠边就往里推 */
  function positionPanel() {
    var r = lyr.getBoundingClientRect();
    var ph = panel.offsetHeight || 180;
    var pw = panel.offsetWidth || 320;

    panel.classList.toggle("is-below", r.top < ph + 24);

    var cx = r.left + r.width / 2;
    var shift = 0;
    var overRight = cx + pw / 2 + 8 - window.innerWidth;
    var overLeft = 8 - (cx - pw / 2);
    if (overRight > 0) shift = -overRight;
    else if (overLeft > 0) shift = overLeft;
    panel.style.marginLeft = shift + "px";
  }

  function bindDisc() {
    disc.addEventListener("click", function (e) {
      e.preventDefault();
      /* 字幕被关掉了：点唱片先把它叫回来，不动播放状态 */
      if (lyrOff) {
        setLyricOff(false);
        return;
      }
      toggle();
    });
  }

  function bindPanel() {
    btnMain.addEventListener("click", function (e) {
      e.stopPropagation();
      toggle();
    });

    btnNext.addEventListener("click", function (e) {
      e.stopPropagation();
      wantPlay = true;
      go(0, true);
    });

    btnPrev.addEventListener("click", function (e) {
      e.stopPropagation();
      wantPlay = true;
      go(-1, true);
    });

    panel.addEventListener("click", function (e) {
      e.stopPropagation(); // 别把点击冒泡成「收面板」
    });

    /* 进度条：点 / 拖 */
    var scrub = false;

    function seekFrom(clientX) {
      var r = bar.getBoundingClientRect();
      if (!r.width || !audio.duration) return;
      var p = (clientX - r.left) / r.width;
      p = Math.max(0, Math.min(1, p));
      audio.currentTime = p * audio.duration;
      setBar(p);
      tNow.textContent = fmt(audio.currentTime);
    }

    bar.addEventListener("pointerdown", function (e) {
      scrub = true;
      bar.classList.add("is-scrubbing");
      try { bar.setPointerCapture(e.pointerId); } catch (err) {}
      seekFrom(e.clientX);
      e.preventDefault();
    });

    bar.addEventListener("pointermove", function (e) {
      if (!scrub) return;
      seekFrom(e.clientX);
    });

    function endScrub() {
      scrub = false;
      bar.classList.remove("is-scrubbing");
    }
    bar.addEventListener("pointerup", endScrub);
    bar.addEventListener("pointercancel", endScrub);

    /* 音量 */
    vol.addEventListener("input", function () {
      var v = Number(vol.value) / 100;
      audio.volume = v;
      try { localStorage.setItem(LS_VOL, String(v)); } catch (err) {}
    });
  }

  /* 拖动字幕；没拖动就算一次点击 → 开合面板 */
  function bindDrag() {
    var dragging = false;
    var moved = false;
    var sx = 0;
    var sy = 0;
    var ox = 0;
    var oy = 0;

    lyr.addEventListener("pointerdown", function (e) {
      if (e.target.closest && e.target.closest(".bgm-panel")) return;
      if (e.button != null && e.button !== 0) return;

      dragging = true;
      moved = false;
      sx = e.clientX;
      sy = e.clientY;

      var r = lyr.getBoundingClientRect();
      ox = r.left;
      oy = r.top;
      /* 先把「居中 + 底部」换算成绝对坐标，之后只改 left/top */
      lyr.style.transform = "none";
      lyr.style.bottom = "auto";
      lyr.style.left = ox + "px";
      lyr.style.top = oy + "px";

      try { lyr.setPointerCapture(e.pointerId); } catch (err) {}
    });

    lyr.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx;
      var dy = e.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;

      moved = true;
      lyr.classList.add("is-dragging");

      var w = lyr.offsetWidth;
      var h = lyr.offsetHeight;
      var x = clamp(ox + dx, 6, window.innerWidth - w - 6);
      var y = clamp(oy + dy, 6, window.innerHeight - h - 6);
      lyr.style.left = x + "px";
      lyr.style.top = y + "px";
      e.preventDefault();
    });

    function finish(e) {
      if (!dragging) return;
      dragging = false;
      lyr.classList.remove("is-dragging");

      if (moved) {
        savePos();
        if (panel.classList.contains("is-open")) positionPanel();
      } else {
        openPanel();
      }
    }

    lyr.addEventListener("pointerup", finish);
    lyr.addEventListener("pointercancel", function () {
      dragging = false;
      lyr.classList.remove("is-dragging");
    });

    /* 键盘也能开面板 */
    lyr.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPanel();
      }
    });

    /* 点别处收面板 */
    document.addEventListener("pointerdown", function (e) {
      if (!panel.classList.contains("is-open")) return;
      if (lyr.contains(e.target)) return;
      openPanel(false);
    });
  }

  /* ============================================================
     5.4 · 拖边缘改大小（像 Windows 窗口）
     ============================================================ */

  function bindResize() {
    ["r", "b", "rb"].forEach(function (dir) {
      var h = el("span", "bgm-rs bgm-rs-" + dir);
      h.setAttribute("aria-hidden", "true");

      h.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation(); /* 别让它变成「拖动字幕」或「开面板」 */

        var r = lyr.getBoundingClientRect();
        var start = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, left: r.left, top: r.top };

        try { h.setPointerCapture(e.pointerId); } catch (err) {}
        lyr.classList.add("is-resizing");

        function move(ev) {
          var dx = ev.clientX - start.x;
          var dy = ev.clientY - start.y;
          var w = start.w;
          var hh = start.h;

          if (dir.indexOf("r") > -1) w = Math.max(240, Math.min(window.innerWidth - 24, start.w + dx));
          if (dir.indexOf("b") > -1) hh = Math.max(100, Math.min(window.innerHeight - 24, start.h + dy));

          /* 一改尺寸就转成绝对定位，别还挂在居中态 */
          lyr.style.transform = "none";
          lyr.style.bottom = "auto";
          lyr.style.left = start.left + "px";
          lyr.style.top = start.top + "px";
          lyr.style.width = w + "px";
          lyr.style.height = hh + "px";
        }

        function up() {
          h.removeEventListener("pointermove", move);
          h.removeEventListener("pointerup", up);
          h.removeEventListener("pointercancel", up);
          lyr.classList.remove("is-resizing");
          saveSize();
          relayoutTrack();
        }

        h.addEventListener("pointermove", move);
        h.addEventListener("pointerup", up);
        h.addEventListener("pointercancel", up);
      });

      lyr.appendChild(h);
    });
  }

  /* 高度变了，轨道的上下留白和当前句位置要重算，否则滚不到正中 */
  function relayoutTrack() {
    if (!items.length) return;
    var pad = Math.round(flow.clientHeight * 0.42);
    track.style.paddingTop = pad + "px";
    track.style.paddingBottom = pad + "px";
    var keep = lineIdx;
    lineIdx = -99;
    scrollToLine(keep < 0 ? -1 : keep, false);
    lineIdx = keep;
  }

  function saveSize() {
    try {
      localStorage.setItem("bgm.size", JSON.stringify({ w: lyr.offsetWidth, h: lyr.offsetHeight }));
    } catch (err) {}
  }

  function restoreSize() {
    var raw = null;
    try { raw = localStorage.getItem("bgm.size"); } catch (err) {}
    if (!raw) return;
    var box = null;
    try { box = JSON.parse(raw); } catch (err) { return; }
    if (!box || !box.w || !box.h) return;
    lyr.style.width = Math.max(240, Math.min(window.innerWidth - 24, box.w)) + "px";
    lyr.style.height = Math.max(100, box.h) + "px";
  }

  /* ============================================================
     5.5 · 歌词外观（颜色 / 字号）
     ============================================================ */

  function applyColor(c) {
    var use = COLORS.indexOf(c) >= 0 ? c : COLORS[0];
    lyr.style.setProperty("--bgm-cur-color", use);
    var dots = dotWrap.querySelectorAll(".bgm-dot");
    for (var i = 0; i < dots.length; i += 1) {
      dots[i].classList.toggle("is-on", dots[i].getAttribute("data-color") === use);
    }
  }

  function applyFs(idx) {
    fsIndex = Math.max(0, Math.min(FS_STEPS.length - 1, idx));
    lyr.style.setProperty("--bgm-fs", String(FS_STEPS[fsIndex]));
  }

  function bindStyle() {
    dotWrap.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".bgm-dot") : null;
      if (!b) return;
      var c = b.getAttribute("data-color");
      applyColor(c);
      try { localStorage.setItem(LS_COLOR, c); } catch (err) {}
    });

    fsBtnMinus.addEventListener("click", function (e) {
      e.stopPropagation();
      applyFs(fsIndex - 1);
      try { localStorage.setItem(LS_FS, String(FS_STEPS[fsIndex])); } catch (err) {}
    });

    fsBtnPlus.addEventListener("click", function (e) {
      e.stopPropagation();
      applyFs(fsIndex + 1);
      try { localStorage.setItem(LS_FS, String(FS_STEPS[fsIndex])); } catch (err) {}
    });
  }

  function restoreStyle() {
    var c = null;
    var f = null;
    try {
      c = localStorage.getItem(LS_COLOR);
      f = localStorage.getItem(LS_FS);
    } catch (err) {}

    applyColor(c || COLORS[0]);

    if (f != null) {
      var v = Number(f);
      var found = -1;
      for (var i = 0; i < FS_STEPS.length; i += 1) {
        if (Math.abs(FS_STEPS[i] - v) < 0.001) { found = i; break; }
      }
      applyFs(found >= 0 ? found : 2);
    } else {
      applyFs(2);
    }
  }

  /* ============================================================
     5.6 · 显示选项（上下句 / 字幕开关 / 翻译策略）
     ============================================================ */

  /* 改完设置立刻重画当前这句，别等下一句 */
  function refreshLyric() {
    if (!lines.length) return;
    var keep = lineIdx;
    buildTrack();          /* 翻译策略变了要重建轨道 */
    lineIdx = -99;
    scrollToLine(keep < 0 ? -1 : keep, false);
    lineIdx = keep;
  }

  /* 字幕总开关：关掉整个容器（面板也跟着藏），之后点唱片叫回来 */
  function setLyricOff(off) {
    lyrOff = !!off;
    lyr.classList.toggle("is-off", lyrOff);
    optLyr.classList.toggle("is-on", !lyrOff);
    optLyr.setAttribute("aria-pressed", String(!lyrOff));
    try { localStorage.setItem(LS_LYROFF, lyrOff ? "1" : "0"); } catch (err) {}
    if (lyrOff) openPanel(false);
  }

  /* 大字体按需拉。FontFace 加载完浏览器会自动用上，不用重设 font-family */
  function ensureFont(f) {
    if (!f.url || !f.fam) return;
    if (!window.__bgmFontReady) window.__bgmFontReady = {};
    if (window.__bgmFontReady[f.k] || fontLoading[f.k]) return;

    fontLoading[f.k] = true;
    try {
      var face = new FontFace(f.fam, "url(" + f.url + ")");
      face.load().then(function (ff) {
        document.fonts.add(ff);
        window.__bgmFontReady[f.k] = true;
        fontLoading[f.k] = false;
      }).catch(function () {
        fontLoading[f.k] = false;
      });
    } catch (err) {
      fontLoading[f.k] = false;
    }
  }

  function applyFont(key) {
    var f = null;
    for (var i = 0; i < FONTS.length; i += 1) {
      if (FONTS[i].k === key) { f = FONTS[i]; break; }
    }
    if (!f) f = FONTS[0];
    fontKey = f.k;

    lyr.style.setProperty("--bgm-font", f.css);
    ensureFont(f);

    if (fontCur) fontCur.textContent = f.label;

    var btns = fontWrap.querySelectorAll(".bgm-font");
    for (var j = 0; j < btns.length; j += 1) {
      btns[j].classList.toggle("is-on", btns[j].getAttribute("data-font") === f.k);
    }

    try { localStorage.setItem(LS_FONT, f.k); } catch (err) {}
  }

  function bindFonts() {
    function close() {
      fontWrap.classList.remove("is-open");
      if (fontBtn) fontBtn.setAttribute("aria-expanded", "false");
    }

    fontBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation(); /* 别让点击冒泡去开合面板 */
      var on = !fontWrap.classList.contains("is-open");
      fontWrap.classList.toggle("is-open", on);
      fontBtn.setAttribute("aria-expanded", String(on));
      if (on) {
        /* 打开时把当前项滚到可见处 */
        var curBtn = fontMenu.querySelector(".bgm-font.is-on");
        if (curBtn && curBtn.scrollIntoView) curBtn.scrollIntoView({ block: "nearest" });
      }
    });

    fontMenu.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".bgm-font") : null;
      if (!b) return;
      e.stopPropagation();
      applyFont(b.getAttribute("data-font"));
      close();
    });

    /* 点面板别处 / 点页面空白，都收起来 */
    document.addEventListener("click", function (e) {
      if (!fontWrap.contains(e.target)) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  function restoreFont() {
    var k = null;
    try { k = localStorage.getItem(LS_FONT); } catch (err) {}
    var ok = false;
    for (var i = 0; i < FONTS.length; i += 1) {
      if (FONTS[i].k === k) { ok = true; break; }
    }
    applyFont(ok ? k : "wenkai");
  }

  function bindOpts() {
    /* 上下句 */
    optCtx.addEventListener("click", function (e) {
      e.stopPropagation();
      ctxOn = !ctxOn;
      optCtx.classList.toggle("is-on", ctxOn);
      optCtx.setAttribute("aria-pressed", String(ctxOn));
      /* 滚动模式下不重建轨道，只切一个 class，CSS 把非当前行 opacity 归零 */
      flow.classList.toggle("is-noctx", !ctxOn);
      try { localStorage.setItem(LS_CTX, ctxOn ? "1" : "0"); } catch (err) {}
    });

    /* 字幕开关 */
    optLyr.addEventListener("click", function (e) {
      e.stopPropagation();
      setLyricOff(!lyrOff);
    });

    /* 翻译：三选一 */
    segTr.forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        trMode = b.getAttribute("data-trmode");
        segTr.forEach(function (x) {
          x.classList.toggle("is-on", x === b);
        });
        try { localStorage.setItem(LS_TRMODE, trMode); } catch (err) {}
        refreshLyric();
      });
    });
  }

  function restoreOpts() {
    var c = null;
    var t = null;
    var l = null;
    try {
      c = localStorage.getItem(LS_CTX);
      t = localStorage.getItem(LS_TRMODE);
      l = localStorage.getItem(LS_LYROFF);
    } catch (err) {}

    ctxOn = c !== "0";
    optCtx.classList.toggle("is-on", ctxOn);
    optCtx.setAttribute("aria-pressed", String(ctxOn));
    flow.classList.toggle("is-noctx", !ctxOn);

    if (t === "original" || t === "translated" || t === "both") trMode = t;
    segTr.forEach(function (x) {
      x.classList.toggle("is-on", x.getAttribute("data-trmode") === trMode);
    });

    lyrOff = l === "1";
    lyr.classList.toggle("is-off", lyrOff);
    optLyr.classList.toggle("is-on", !lyrOff);
    optLyr.setAttribute("aria-pressed", String(!lyrOff));
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function savePos() {
    try {
      localStorage.setItem(
        LS_POS,
        JSON.stringify({ x: parseInt(lyr.style.left, 10), y: parseInt(lyr.style.top, 10) })
      );
    } catch (err) {}
  }

  function restorePos() {
    var raw = null;
    try { raw = localStorage.getItem(LS_POS); } catch (err) {}
    if (!raw) return;

    var p;
    try { p = JSON.parse(raw); } catch (err) { return; }
    if (!p || typeof p.x !== "number" || typeof p.y !== "number") return;

    /* 窗口变小后旧坐标可能跑到外面，夹回来 */
    var r = lyr.getBoundingClientRect();
    var w = r.width || 320;
    var h = r.height || 100;
    var x = clamp(p.x, 6, Math.max(6, window.innerWidth - w - 6));
    var y = clamp(p.y, 6, Math.max(6, window.innerHeight - h - 6));

    lyr.style.transform = "none";
    lyr.style.bottom = "auto";
    lyr.style.left = x + "px";
    lyr.style.top = y + "px";
  }

  function loadVol() {
    try {
      var v = localStorage.getItem(LS_VOL);
      if (v != null) {
        var n = Number(v);
        if (isFinite(n)) return Math.max(0, Math.min(1, n));
      }
    } catch (err) {}
    return 0.55;
  }

  /* ============================================================
     6 · 数据 + 启动
     ============================================================ */

  /* 曲库由 songs.js 以 window.BGM_SONGS 提供（script 标签，不是 fetch）。
     以前用 fetch('songs.json')，直接双击 html（file://）会被同源策略拦掉，
     页面就只显示「曲库没加载上」。 */
  function fetchSongs(cb) {
    if (!window.BGM_SONGS || !window.BGM_SONGS.length) {
      paintPlain("曲库没加载上", "assets/bgm/songs.js 没引进来");
      return;
    }
    songs = window.BGM_SONGS.filter(function (s) {
      return s && typeof s.id === "number";
    });
    cb();
  }

  function boot() {
    buildUI();
    bindDisc();
    bindPanel();
    bindDrag();
    bindStyle();
    bindOpts();
    bindFonts();
    bindResize();

    window.addEventListener("resize", function () {
      /* 没拖过就让它自己回到默认居中位置，拖过就夹回视口 */
      if (lyr.style.left) {
        var w = lyr.offsetWidth;
        var h = lyr.offsetHeight;
        var x = clamp(parseInt(lyr.style.left, 10) || 0, 6, Math.max(6, window.innerWidth - w - 6));
        var y = clamp(parseInt(lyr.style.top, 10) || 0, 6, Math.max(6, window.innerHeight - h - 6));
        lyr.style.left = x + "px";
        lyr.style.top = y + "px";
      }
      if (panel.classList.contains("is-open")) positionPanel();
    });

    initAudio();
    restorePos();
    restoreStyle();
    restoreOpts();
    restoreSize();
    restoreFont();

    fetchSongs(function () {
      if (!songs.length) return;
      /* 进来先不响：只挑好一首，等站主点右上角那张唱片 */
      load(pickIndex(), false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
