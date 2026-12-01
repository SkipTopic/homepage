/* ============================================================
   股票墙 · Stocks
   ------------------------------------------------------------
   纯静态站，没有服务器。数据直接从东方财富的公开接口拿：
     · 它们返回 Access-Control-Allow-Origin: *，浏览器可以直连
     · 实时：push2.eastmoney.com/api/qt/stock/get
     · 日K ：push2his.eastmoney.com/api/qt/stock/kline/get

   五只票：阿里 / 腾讯 / 英伟达 / 智谱 / Anthropic
   区间：5日 / 1月 / 3月 / 1年
   ============================================================ */

(function () {
  "use strict";

  /* secid 是东方财富的，tx 是腾讯的 —— 两个源互为备份 */
  var LIST = [
    { secid: "116.09988", tx: "hk09988", td: "9988.HK", name: "阿里巴巴", code: "09988.HK", cat: "电商 · 云", cur: "HKD" },
    { secid: "116.00700", tx: "hk00700", td: "0700.HK", name: "腾讯控股", code: "00700.HK", cat: "社交 · 游戏", cur: "HKD" },
    { secid: "105.NVDA", tx: "usNVDA", td: "NVDA", name: "英伟达", code: "NVDA", cat: "GPU · AI 算力", cur: "USD" },
    { secid: "116.02513", tx: "hk02513", td: "2513.HK", name: "智谱", code: "02513.HK", cat: "GLM · 大模型", cur: "HKD" },
    { secid: "105.ANT", tx: "usANT", td: "ANT", name: "Anthropic", code: "ANT", cat: "Claude · 大模型", cur: "USD" }
  ];

  /* 别人公开说过的仓位 —— 2026-12-01 站主要求单列一类。
     这里只有记录，不接行情：一是有些标的没代码（板块 / 港股未核实），
     二是这些是别人几个月前的仓位和逻辑，配上今天的价格会误导。 */
  var OTHERS = [
    { name: "掌阅科技", code: "603533.SH", secid: "1.603533", tx: "sh603533", kind: "重仓",
      note: "1:1 分仓一半、跌停加仓、满仓 300 手；目标 50，「50 之前不下车」；逻辑是字节关联交易 + 短剧 + AI 漫剧",
      src: "雪球 2026-01-16 ~ 02-25；B站 2026-03-29；知乎 2026-10-19" },
    { name: "中兴通讯", code: "000063.SZ", secid: "0.000063", tx: "sz000063", kind: "重仓",
      note: "1:1 分仓一半，偏中长线；走字节概念而不是 AI 硬件；目标春节 50、半年到一年 80",
      src: "雪球 2026-01-16 ~ 02-02" },
    { name: "上海电力", code: "600021.SH", secid: "1.600021", tx: "sh600021", kind: "重仓",
      note: "持股 60 天以上、成本 23、利空加三成仓；国家电投海外资产注入，看到 2028 翻倍",
      src: "雪球 2026-01-02 / 01-20 / 01-23" },
    { name: "人工智能板块", code: "BK0800", secid: "90.BK0800", kind: "全仓交易",
      note: "2025 年 3 月入市即全仓，两会行情赚 5% 后亏光",
      src: "B站 2025-04-12", proxy: "东财人工智能指数（BK0800）" },
    { name: "机器人板块", code: "BK1408", secid: "90.BK1408", kind: "全仓交易",
      note: "与 AI 并列全仓；4 月 7 日关税战跌停前割掉",
      src: "B站 2025-04-12", proxy: "东财机器人指数（BK1408）" },
    { name: "北大荒", code: "600598.SH", secid: "1.600598", tx: "sh600598", kind: "短线交易",
      note: "关税反制逻辑下追连板，拿 3 天、第三天跌停，亏损扩大",
      src: "B站 2025-04-12" },
    { name: "豆粕相关「中军」", code: "159985.SZ", secid: "0.159985", tx: "sz159985", kind: "短线交易",
      note: "与北大荒同期转入的农业方向，未点名具体标的",
      src: "B站 2025-04-12", proxy: "豆粕 ETF 华夏（159985）" },
    { name: "智谱", code: "02513.HK", secid: "116.02513", tx: "hk02513", kind: "提及",
      note: "「看了视频去买智谱的，3 倍了，今天又涨 42%」；未明确本人持仓。港股代码原表写「未核实」，已查实为 02513.HK",
      src: "B站 2026-02-20；新京报 2026-02" },
    { name: "东方电气", code: "600875.SH", secid: "1.600875", tx: "sh600875", kind: "板块对比",
      note: "电网设备供应商，与上海电力做形态对比，未称持有",
      src: "雪球 2026-02-12" },
    { name: "特变电工", code: "600089.SH", secid: "1.600089", tx: "sh600089", kind: "板块对比",
      note: "特高压 + 核聚变逻辑，与上海电力分属不同行情（原表与「中国西电」并作一行，已拆开）",
      src: "雪球 2026-02-12" },
    { name: "中国西电", code: "601179.SH", secid: "1.601179", tx: "sh601179", kind: "板块对比",
      note: "特高压 + 核聚变逻辑，与上海电力分属不同行情（原表与「特变电工」并作一行，已拆开）",
      src: "雪球 2026-02-12" },
    { name: "隆基绿能", code: "601012.SH", secid: "1.601012", tx: "sh601012", kind: "明确回避",
      note: "网友力荐，本人明确「不会考虑自选任何光伏板块公司」",
      src: "雪球 2026-02-13" },
    { name: "瑞幸（美股）", code: "LKNCY", secid: "153.LKNCY", kind: "仅感叹",
      note: "「瑞幸的美股今天涨了 40%」，无持仓证据。东财的代码是粉单 153.LKNCY，105.LKNCY 是空的",
      src: "B站 2020-05-27" }
  ];

  /* 性质 -> 标签样式 */
  function tagClass(kind) {
    return {
      "重仓": "is-heavy",
      "全仓交易": "is-all",
      "短线交易": "is-short",
      "提及": "is-mention",
      "板块对比": "is-compare",
      "明确回避": "is-avoid",
      "仅感叹": "is-sigh"
    }[kind] || "is-mention";
  }

  /* 同一次会话里不重复拉，10 分钟内直接用缓存 —— 少请求，也不容易被限流 */
  var CACHE_KEY = "stk.c1";
  var CACHE_TTL = 10 * 60 * 1000;

  /* 第三级兜底：Twelve Data（官方 API，有文档，免费额度约 800 次/天）
     去 https://twelvedata.com/pricing 免费注册，把 key 填在下面引号里即可生效。
     留空 = 跳过这一级，前两级照常工作。 */
  var TD_KEY = "";

  /* 1 年用周 K（klt=102，一年约 52 根），日 K 244 根塞进半个卡片会糊成一片 */
  var RANGES = [
    { k: "5d", label: "5日", n: 5, klt: 101 },
    { k: "1m", label: "1月", n: 22, klt: 101 },
    { k: "3m", label: "3月", n: 66, klt: 101 },
    { k: "1y", label: "1年", n: 52, klt: 102 }
  ];

  var range = "1m";
  var cards = {}; /* secid -> DOM 引用 */
  /* 涨红跌绿。系统深色时换成亮一档的，否则深红压在纯黑底上会发闷 */
  var DARK = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  var upColor = DARK ? "#ff5f6d" : "#c8102e";
  var downColor = DARK ? "#3ecf8e" : "#1a7f4b";
  var upFill = DARK ? "rgba(255, 95, 109, 0.12)" : "rgba(200, 16, 46, 0.07)";

  var SVGNS = "http://www.w3.org/2000/svg";

  function el(t, c, x) {
    var n = document.createElement(t);
    if (c) n.className = c;
    if (x != null) n.textContent = x;
    return n;
  }

  function svgEl(t) {
    return document.createElementNS(SVGNS, t);
  }

  /* f43 这类价格是整数，除以 10^f59 才是真价 */
  function price(v, dec) {
    if (v == null || v === "-") return null;
    var d = typeof dec === "number" ? dec : 3;
    return v / Math.pow(10, d);
  }

  function fmt(v, dec) {
    if (v == null) return "—";
    return v.toFixed(dec == null ? 2 : dec);
  }

  function pct(v) {
    if (v == null) return "—";
    var s = (v / 100).toFixed(2);
    return (v > 0 ? "+" : "") + s + "%";
  }

  /* ---------- 接口 ---------- */

  function quoteUrl(secid) {
    return "https://push2.eastmoney.com/api/qt/stock/get?secid=" + secid +
      "&fields=f43,f57,f58,f59,f60,f169,f170";
  }

  function klineUrl(secid, n, klt) {
    return "https://push2his.eastmoney.com/api/qt/stock/kline/get?secid=" + secid +
      "&fields1=f1,f2,f3,f4,f5&fields2=f51,f52,f53,f54,f55,f56,f57" +
      "&klt=" + (klt || 101) + "&fqt=1&end=20500101&lmt=" + n;
  }

  /* 请求排队：最多同时 3 个，一个完了隔 120ms 再发下一个。
     2026-12-01 加了第二类之后一次要拉 30+ 个接口，连着发会把东财惹毛
     （实测直接被掐成 ERR_EMPTY_RESPONSE，只能靠腾讯兜底）。
     排队之后峰值并发降下来，正常访问不会触发限流。 */
  var Q = [];
  var qRunning = 0;
  var Q_MAX = 3;

  /* 熔断：东财连续失败 3 次就判它「暂时不可用」，2 分钟内直接走腾讯，
     不再让每个请求都先等一次超时。否则源一挂，整页要等好几分钟才画完。 */
  var emFails = 0;
  var emDownUntil = 0;

  function emOK() {
    return Date.now() > emDownUntil;
  }

  function emResult(ok) {
    if (ok) {
      emFails = 0;
      return;
    }
    emFails += 1;
    if (emFails >= 3) {
      emDownUntil = Date.now() + 2 * 60 * 1000;
      emFails = 0;
    }
  }

  function qNext() {
    if (qRunning >= Q_MAX || !Q.length) return;
    var job = Q.shift();
    qRunning += 1;

    /* 6 秒还没回来就当它挂了，直接走兜底。被限流时东财有时不 reset，
       连接就那么吊着，不设超时整个队列会卡死。 */
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = window.setTimeout(function () {
      if (ctrl) ctrl.abort();
    }, 4000);

    fetch(job.url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        window.clearTimeout(timer);
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(
        function (d) {
          emResult(true);
          qRunning -= 1;
          window.setTimeout(qNext, 120);
          job.resolve(d);
        },
        function (e) {
          window.clearTimeout(timer);
          emResult(false);
          qRunning -= 1;
          window.setTimeout(qNext, 120);
          job.reject(e);
        }
      );
  }

  function getJSON(url) {
    return new Promise(function (resolve, reject) {
      Q.push({ url: url, resolve: resolve, reject: reject });
      qNext();
    });
  }

  /* ---------- 会话缓存：10 分钟内同一只票不重复拉 ---------- */

  function cacheGet(key) {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var one = JSON.parse(raw)[key];
      if (!one || Date.now() - one.t > CACHE_TTL) return null;
      return one.v;
    } catch (err) {
      return null;
    }
  }

  function cacheSet(key, val) {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      var box = raw ? JSON.parse(raw) : {};
      var now = Date.now();
      box[key] = { t: now, v: val };
      Object.keys(box).forEach(function (k) {
        if (now - box[k].t > CACHE_TTL * 3) delete box[k];
      });
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(box));
    } catch (err) {}
  }

  /* ---------- 备用源：腾讯财经 ----------
     东财挂了就切这边。腾讯行情是 GBK，要按 ArrayBuffer 收再解码；
     它返回的是 `v_hk00700="100~腾讯控股~00700~352.000~..."` 这种 JS 赋值。
     这里把字段换算成东财那套（f43/f59/f169/f170），上层就不用分两套逻辑。 */

  function txQuote(item) {
    if (!item.tx) return Promise.reject(new Error("no tx code"));
    return fetch("https://qt.gtimg.cn/q=" + item.tx)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      })
      .then(function (buf) {
        var text = "";
        try {
          text = new TextDecoder("gbk").decode(buf);
        } catch (err) {
          text = "";
        }
        if (!text) throw new Error("decode failed");
        var m = text.match(/="([^"]+)"/);
        if (!m) throw new Error("no payload");
        var f = m[1].split("~");
        var now = parseFloat(f[3]);
        if (!isFinite(now) || now <= 0) throw new Error("bad price");
        return {
          f43: Math.round(now * 1000),
          f59: 3,
          f169: Math.round(parseFloat(f[31]) * 1000) || 0,
          f170: Math.round(parseFloat(f[32]) * 100) || 0
        };
      });
  }

  function txKline(item, r) {
    if (!item.tx) return Promise.reject(new Error("no tx code"));
    var period = r.klt === 102 ? "week" : "day";
    /* 2026-12-01：以前用 web.ifzq.gtimg.cn，那个域名会被腾讯 WAF 拦（501）且没有 CORS 头，
       去掉 web. 前缀的 ifzq.gtimg.cn 既带 Access-Control-Allow-Origin: *，数据格式也一模一样。 */
    var url = "https://ifzq.gtimg.cn/appstock/app/fqkline/get?param=" +
      item.tx + "," + period + ",,," + r.n + ",qfq";

    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (d) {
        var node = d && d.data && d.data[item.tx];
        if (!node) throw new Error("no node");
        var rows = node.qfqday || node.day || node.qfqweek || node.week || [];
        if (!rows.length) throw new Error("empty");
        /* 腾讯顺序也是 日期,开,收,高,低,量，补两列凑成东财的 7 列 */
        return rows.map(function (x) {
          return [x[0], x[1], x[2], x[3], x[4], x[5] || "0", "0"];
        });
      });
  }

  /* ---------- 第三级兜底：Twelve Data（官方 API） ----------
     TD_KEY 为空时直接 reject，等于跳过这一级。
     它的字段跟东财完全不同，这里统一换算成 f43/f59/f169/f170 那套。 */

  function tdQuote(item) {
    if (!TD_KEY) return Promise.reject(new Error("no key"));

    var url = "https://api.twelvedata.com/quote?symbol=" + encodeURIComponent(item.td) +
      "&apikey=" + encodeURIComponent(TD_KEY);

    return fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || d.status === "error" || d.close == null) {
          throw new Error((d && d.message) || "empty");
        }
        var close = parseFloat(d.close);
        if (!isFinite(close)) throw new Error("bad close");
        return {
          f43: Math.round(close * 1000),
          f59: 3,
          f169: Math.round((parseFloat(d.change) || 0) * 1000),
          f170: Math.round((parseFloat(d.percent_change) || 0) * 100)
        };
      });
  }

  function tdKline(item, r) {
    if (!TD_KEY) return Promise.reject(new Error("no key"));

    var interval = r.klt === 102 ? "1week" : "1day";
    var url = "https://api.twelvedata.com/time_series?symbol=" + encodeURIComponent(item.td) +
      "&interval=" + interval + "&outputsize=" + r.n +
      "&apikey=" + encodeURIComponent(TD_KEY);

    return fetch(url)
      .then(function (res) { return res.json(); })
      .then(function (d) {
        if (!d || d.status === "error" || !d.values || !d.values.length) {
          throw new Error((d && d.message) || "empty");
        }
        /* Twelve Data 是新的在前，要倒过来，再拼成东财那种 7 列 */
        return d.values.slice().reverse().map(function (v) {
          return [v.datetime, v.open, v.close, v.high, v.low, v.volume || "0", "0"];
        });
      });
  }

  /* ---------- 迷你走势图 ---------- */

  function sparkline(closes, up, lo, hi, w, h) {
    /* 1 单位 = 1 像素，viewBox 跟容器同尺寸，所以不会被拉伸 */
    w = w || 380;
    h = h || 195;
    var pad = 6;
    var max = hi == null ? Math.max.apply(null, closes) : hi;
    var min = lo == null ? Math.min.apply(null, closes) : lo;
    var span = (max - min) || 1;
    var n = closes.length;

    var pts = closes.map(function (c, i) {
      var x = n <= 1 ? w / 2 : (i / (n - 1)) * w;
      var y = pad + (1 - (c - min) / span) * (h - pad * 2);
      return x.toFixed(1) + " " + y.toFixed(1);
    });

    var line = "M" + pts.join(" L");
    var area = line + " L" + w + " " + h + " L0 " + h + " Z";
    var color = up ? upColor : downColor;

    var svg = svgEl("svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("class", "stk-spark");
    svg.setAttribute("aria-hidden", "true");

    var a = svgEl("path");
    a.setAttribute("d", area);
    a.setAttribute("fill", color);
    a.setAttribute("opacity", "0.09");

    var p = svgEl("path");
    p.setAttribute("d", line);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", color);
    p.setAttribute("stroke-width", "1.6");
    p.setAttribute("stroke-linejoin", "round");
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("vector-effect", "non-scaling-stroke");

    svg.appendChild(a);
    svg.appendChild(p);
    return svg;
  }

  /* 蜡烛图：影线连最高最低，实体是开收。
     阳线（收≥开）红框空心，阴线绿实心 —— 东方财富那套配色 */
  function candleChart(rows, lo, hi, w, h) {
    /* 同样按真实像素画，蜡烛宽度由「每根占多少像素」算出来 */
    w = w || 380;
    h = h || 195;
    var pad = 6;
    var span = (hi - lo) || 1;
    var n = rows.length;
    var slot = w / n;
    var bw = Math.max(2, Math.min(slot * 0.7, 16));

    var svg = svgEl("svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("class", "stk-spark");
    svg.setAttribute("aria-hidden", "true");

    function yOf(v) {
      return pad + (1 - (v - lo) / span) * (h - pad * 2);
    }

    for (var i = 0; i < n; i += 1) {
      var o = parseFloat(rows[i][1]);
      var c = parseFloat(rows[i][2]);
      var hh = parseFloat(rows[i][3]);
      var ll = parseFloat(rows[i][4]);
      if (isNaN(o) || isNaN(c) || isNaN(hh) || isNaN(ll)) continue;

      var x = slot * (i + 0.5);
      var up = c >= o;
      var color = up ? upColor : downColor;

      var wick = svgEl("line");
      wick.setAttribute("x1", x.toFixed(1));
      wick.setAttribute("x2", x.toFixed(1));
      wick.setAttribute("y1", yOf(hh).toFixed(1));
      wick.setAttribute("y2", yOf(ll).toFixed(1));
      wick.setAttribute("stroke", color);
      wick.setAttribute("stroke-width", "1.2");
      wick.setAttribute("vector-effect", "non-scaling-stroke");
      svg.appendChild(wick);

      var yO = yOf(o);
      var yC = yOf(c);
      var body = svgEl("rect");
      body.setAttribute("x", (x - bw / 2).toFixed(1));
      body.setAttribute("y", Math.min(yO, yC).toFixed(1));
      body.setAttribute("width", bw.toFixed(1));
      body.setAttribute("height", Math.max(1.2, Math.abs(yC - yO)).toFixed(1));
      body.setAttribute("stroke", color);
      body.setAttribute("stroke-width", "1.3");
      body.setAttribute("vector-effect", "non-scaling-stroke");
      body.setAttribute("fill", up ? upFill : color);
      svg.appendChild(body);
    }

    return svg;
  }

  /* ---------- 卡片 ---------- */

  /* 图表块：两类卡片共用 —— 左边收盘价折线，右边 K 线蜡烛 */
  function chartBlock() {
    var charts = el("div", "stk-charts");
    var chartLine = el("div", "stk-chart stk-chart-line");
    chartLine.setAttribute("data-label", "收盘价折线");
    var chartCandle = el("div", "stk-chart stk-chart-candle");
    chartCandle.setAttribute("data-label", "K 线");
    charts.appendChild(chartLine);
    charts.appendChild(chartCandle);
    return {
      charts: charts,
      chartLine: chartLine,
      chartCandle: chartCandle,
      foot: el("p", "stk-foot", "")
    };
  }

  function makeCard(item) {
    item.key = item.secid;

    var box = el("article", "stk-card");
    box.setAttribute("data-secid", item.secid);

    var head = el("header", "stk-head");
    var left = el("div", "stk-id");
    left.appendChild(el("b", "stk-name", item.name));
    left.appendChild(el("span", "stk-code", item.code));
    head.appendChild(left);
    head.appendChild(el("em", "stk-cat", item.cat));

    var priceRow = el("div", "stk-price");
    var now = el("strong", "stk-now", "—");
    var chg = el("span", "stk-chg", "载入中");
    priceRow.appendChild(now);
    priceRow.appendChild(chg);

    var blk = chartBlock();

    box.appendChild(head);
    box.appendChild(priceRow);
    box.appendChild(blk.charts);
    box.appendChild(blk.foot);

    cards[item.key] = {
      box: box,
      now: now,
      chg: chg,
      chartLine: blk.chartLine,
      chartCandle: blk.chartCandle,
      foot: blk.foot,
      item: item
    };
    return box;
  }

  /* 别人看好的：卡片和自己那类长得一样，头上换成标签，记录写在图上面 */
  function ownCard(o) {
    o.key = o.secid + "@o";

    var box = el("article", "stk-card is-own");
    box.setAttribute("data-secid", o.secid + "@o");

    var head = el("header", "stk-head");
    var left = el("div", "stk-id");
    left.appendChild(el("b", "stk-name", o.name));
    if (o.code) left.appendChild(el("span", "stk-code", o.code));
    head.appendChild(left);
    head.appendChild(el("span", "stk-tag " + tagClass(o.kind), o.kind));

    var priceRow = el("div", "stk-price");
    var now = el("strong", "stk-now", "—");
    var chg = el("span", "stk-chg", "载入中");
    priceRow.appendChild(now);
    priceRow.appendChild(chg);

    var note = el("p", "stk-own-note", o.note);
    var blk = chartBlock();
    var src = el("p", "stk-own-src", o.src);
    var proxy = o.proxy ? el("p", "stk-proxy", "图上是" + o.proxy + "，不是某只个股。") : null;

    box.appendChild(head);
    box.appendChild(priceRow);
    box.appendChild(note);
    box.appendChild(blk.charts);
    box.appendChild(blk.foot);
    if (proxy) box.appendChild(proxy);
    box.appendChild(src);

    cards[o.key] = {
      box: box,
      now: now,
      chg: chg,
      chartLine: blk.chartLine,
      chartCandle: blk.chartCandle,
      foot: blk.foot,
      item: o
    };
    return box;
  }

  /* ---------- 填充 ---------- */

  function paintQuote(refs, data) {
    if (!data) return;
    var dec = data.f59;
    var p = price(data.f43, dec);
    var d = data.f169 == null ? null : data.f169 / Math.pow(10, typeof dec === "number" ? dec : 3);
    var r = data.f170 == null ? null : data.f170 / 100;

    refs.now.textContent = p == null ? "—" : fmt(p, dec >= 2 ? 2 : 0);

    var up = (d == null || d >= 0);
    refs.chg.textContent = (d == null ? "—" : (d > 0 ? "+" : "") + fmt(d, 2)) +
      "  " + pct(data.f170);
    refs.chg.className = "stk-chg " + (up ? "is-up" : "is-down");
  }

  function paintKline(refs, klines, rangeLabel) {
    refs.chartLine.textContent = "";
    refs.chartCandle.textContent = "";
    if (!klines || !klines.length) {
      refs.chartLine.appendChild(el("p", "stk-empty", "暂无走势数据"));
      refs.foot.textContent = "";
      return;
    }

    /* 每行：日期,开,收,高,低,量,额 */
    var rows = klines.map(function (s) { return s.split(","); });
    var closes = rows.map(function (r) { return parseFloat(r[2]); }).filter(function (v) { return !isNaN(v); });
    var highs = rows.map(function (r) { return parseFloat(r[3]); }).filter(function (v) { return !isNaN(v); });
    var lows = rows.map(function (r) { return parseFloat(r[4]); }).filter(function (v) { return !isNaN(v); });
    if (closes.length < 2) {
      refs.chartLine.appendChild(el("p", "stk-empty", "数据太少，画不出线"));
      return;
    }

    /* 两张图共用同一个纵向范围，曲线和蜡烛的高低才对齐 */
    var hi = Math.max.apply(null, highs);
    var lo = Math.min.apply(null, lows);

    /* 量容器真实尺寸（aspect-ratio 已经锁好比例），按像素画 */
    var cw = refs.chartLine.clientWidth || 380;
    var ch = refs.chartLine.clientHeight || Math.round(cw / 1.95);

    var up = closes[closes.length - 1] >= closes[0];
    refs.chartLine.appendChild(sparkline(closes, up, lo, hi, cw, ch));
    refs.chartCandle.appendChild(candleChart(rows, lo, hi, cw, ch));

    var first = closes[0];
    var last = closes[closes.length - 1];
    var chg = ((last - first) / first) * 100;

    refs.foot.textContent = rangeLabel + " · 高 " + fmt(hi, 2) + " · 低 " + fmt(lo, 2) +
      " · 区间 " + (chg >= 0 ? "+" : "") + chg.toFixed(2) + "%";
    refs.foot.className = "stk-foot " + (chg >= 0 ? "is-up" : "is-down");
  }

  /* ---------- 加载 ---------- */

  function loadQuote(item) {
    var refs = cards[item.key];
    var key = "q:" + item.secid;

    var hit = cacheGet(key);
    if (hit) {
      paintQuote(refs, hit);
      return;
    }

    function ok(data) {
      cacheSet(key, data);
      paintQuote(refs, data);
    }

    /* 三级：东方财富 → 腾讯 → Twelve Data。
       东财被判挂了就别再试，直接腾讯。 */
    var first = emOK()
      ? getJSON(quoteUrl(item.secid))
      : Promise.reject(new Error("eastmoney skipped"));

    first
      .then(function (d) {
        var data = d && d.data;
        if (!data || data.f43 == null) throw new Error("empty");
        ok(data);
      })
      .catch(function () {
        return txQuote(item).then(ok);
      })
      .catch(function () {
        return tdQuote(item).then(ok);
      })
      .catch(function () {
        refs.chg.textContent = "数据源暂时取不到";
        refs.chg.className = "stk-chg";
      });
  }

  function loadKlines(item, label) {
    var refs = cards[item.key];
    var r = RANGES.filter(function (x) { return x.k === range; })[0] || RANGES[1];
    var key = "k:" + item.secid + ":" + range;

    var hit = cacheGet(key);
    if (hit) {
      paintKline(refs, hit, label || r.label);
      return;
    }

    function ok(kl) {
      cacheSet(key, kl);
      paintKline(refs, kl, label || r.label);
    }

    function fromRows(rows) {
      /* 腾讯/Twelve Data 给的是数组，拼成东财那种逗号串，paintKline 才认 */
      ok(rows.map(function (x) { return x.join(","); }));
    }

    var first = emOK()
      ? getJSON(klineUrl(item.secid, r.n, r.klt))
      : Promise.reject(new Error("eastmoney skipped"));

    first
      .then(function (d) {
        var kl = d && d.data && d.data.klines;
        if (!kl || !kl.length) throw new Error("empty");
        ok(kl);
      })
      .catch(function () {
        return txKline(item, r).then(fromRows);
      })
      .catch(function () {
        return tdKline(item, r).then(fromRows);
      })
      .catch(function () {
        refs.chartLine.textContent = "";
        refs.chartCandle.textContent = "";
        refs.chartLine.appendChild(el("p", "stk-empty", "三个数据源都没取到，稍后再试"));
      });
  }

  /* ---------- 视图 ---------- */

  /* ---------- 区间条：两类共用一份状态 ---------- */

  var rangeBars = [];
  var othersLoaded = false;

  function applyRange(r) {
    range = r.k;
    rangeBars.forEach(function (bar) {
      Array.prototype.forEach.call(bar.children, function (x, i) {
        x.classList.toggle("is-on", RANGES[i].k === r.k);
      });
    });
    LIST.forEach(function (item) { loadKlines(item, r.label); });
    OTHERS.forEach(function (item) { loadKlines(item, r.label); });
  }

  function buildRangeBar() {
    var bar = el("div", "stk-ranges");
    RANGES.forEach(function (r) {
      var b = el("button", "stk-range" + (r.k === range ? " is-on" : ""), r.label);
      b.type = "button";
      b.addEventListener("click", function () { applyRange(r); });
      bar.appendChild(b);
    });
    rangeBars.push(bar);
    return bar;
  }

  /* 别人那 13 条不跟着首屏一起拉：26 个请求砸在同一秒不礼貌，
     而且大多数访客可能根本不点这个分类。切过来才发，还错开 90ms。 */
  function loadOthers() {
    if (othersLoaded) return;
    othersLoaded = true;
    OTHERS.forEach(function (o, i) {
      window.setTimeout(function () {
        loadQuote(o);
        loadKlines(o);
      }, i * 40);
    });
  }

  function node() {
    var frag = document.createDocumentFragment();

    /* 两个分类：我自己看好的（接行情） / 别人看好的（也有行情，另加记录） */
    var tabs = el("div", "stk-tabs");
    var mine = el("div", "stk-pane");
    var other = el("div", "stk-pane");
    other.hidden = true;

    [
      { label: "我自己看好的", pane: mine },
      { label: "别人看好的", pane: other }
    ].forEach(function (d, i) {
      var b = el("button", "stk-tab" + (i === 0 ? " is-on" : ""), d.label);
      b.type = "button";
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(tabs.children, function (x, k) {
          x.classList.toggle("is-on", k === i);
        });
        mine.hidden = i !== 0;
        other.hidden = i !== 1;
        /* 先把面板亮出来再拉数据，不然容器宽度是 0，图画不出来 */
        if (i === 1) loadOthers();
      });
      tabs.appendChild(b);
    });
    frag.appendChild(tabs);

    /* ---- 一、我自己看好的 ---- */
    mine.appendChild(el("p", "ial-lede",
      "五只票，左折线右 K 线，五个区间随手切。数据来自东方财富公开接口，打开时现拉，不存任何东西。"));
    mine.appendChild(buildRangeBar());

    var list = el("div", "stk-list");
    LIST.forEach(function (item) {
      list.appendChild(makeCard(item));
    });
    mine.appendChild(list);

    /* ---- 二、别人看好的 ---- */
    other.appendChild(el("p", "ial-lede",
      "别人在公开场合说过的仓位和逻辑，按第一次提到的时点记下来。不是我筛的——图是现在的价，话是当时的判断，别混着看。"));

    other.appendChild(buildRangeBar());

    var list2 = el("div", "stk-list");
    OTHERS.forEach(function (o) {
      list2.appendChild(ownCard(o));
    });
    other.appendChild(list2);

    var legend = el("div", "stk-legend");
    [
      ["重仓", "真金白银压上去，且说了仓位比例"],
      ["全仓交易", "一把梭，没有分仓"],
      ["短线交易", "追连板 / 做情绪，持有几天"],
      ["提及", "只是提到，没说自己买了"],
      ["板块对比", "拿来作参照，不等于持有"],
      ["明确回避", "明确说不碰"],
      ["仅感叹", "只感叹涨跌，无持仓证据"]
    ].forEach(function (pair) {
      var span = el("span", "stk-legend-item");
      span.appendChild(el("i", "stk-tag " + tagClass(pair[0]), pair[0]));
      span.appendChild(el("em", null, pair[1]));
      legend.appendChild(span);
    });
    other.appendChild(legend);

    frag.appendChild(mine);
    frag.appendChild(other);

    /* 首屏只拉第一类 */
    LIST.forEach(function (item) {
      loadQuote(item);
      loadKlines(item);
    });

    return frag;
  }

  window.STOCKS = { node: node };
})();
