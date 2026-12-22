/* ============================================================
   价格 · Prices
   ------------------------------------------------------------
   站主 2026-12-01：详情页要标价，购物车里要合计。
   价格从哪来（谁能查就查，查不到就按档位编 —— 站主原话「搜不到就编一个」）：

     · 游戏  Steam 国区真实价格（prices-games.js，2026-12-01 抓的快照），
             免费游戏标「免费」，没抓到的按档位估。
     · 书    按类别（漫画 / 文学 / 小说）给一组档位价，用主键做稳定哈希，
             同一本每次刷新都是同一个价，不会跳。
     · 电影  蓝光 / 数字版档位。
     · 动漫  按集数折成蓝光卷（约 4 话一卷，单卷 ¥398），剧场版单张 ¥498，
             封顶 ¥2,998 —— 这是**旧的估价**，只在 prices-media.js 没有该条目的
             蓝光实价时兜底，页面上会标「估价」。

   重抓游戏价：`node tools/fetch-steam-prices.js`（读 games-data.js 里的 appid，
   逐个请求 Steam 国区，约两分钟，会重写 prices-games.js）。
   ============================================================ */

(function () {
  "use strict";

  var GAME_PRICES = window.GAME_PRICES || {};
  var BOOK_PRICES = window.BOOK_PRICES || {};
  var ALBUM_PRICES = window.ALBUM_PRICES || {};
  /* 电影 / 动漫：2026-12-02 起逐部查过蓝光实价的，走 prices-media.js；
     没查到的仍退回下面的旧档位，但会带 estimated: true（详情页标「估价」）。 */
  var MEDIA_PRICES = window.MEDIA_PRICES || {};

  function mediaPrice(type, item) {
    var hit = MEDIA_PRICES[type + ":" + (item.no || "")];
    if (!hit || !(hit.price > 0)) return null;
    return {
      price: Math.round(hit.price),
      was: null,
      free: false,
      verified: true,
      estimated: false,
      condition: hit.condition || "new",
      edition: hit.edition || (type === "anime" ? "蓝光套装" : "蓝光普通版"),
      src: hit.src || "",
      note: hit.note || "",
      checked: hit.checked || ""
    };
  }

  /* 专辑的网易云 id：价格表和购物车主键都用它 */
  function albumId(url) {
    var m = String(url || "").match(/[?&]id=(\d+)/);
    return m ? m[1] : "";
  }

  /* ---- Steam 四季特卖（太平洋时间，日期取自 Steamworks 官方文档）----
     2026：春 3/19–3/26、夏 6/25–7/9、秋 10/1–10/8、冬 12/17–2027/1/4。
     2027 春季官方写着「待定」，公布后在这里补一条就行。

     站主要的规则：访客打开页面的那天落在某个特卖里 → 显示促销价并划掉原价；
     不在特卖里 → 一律显示原价。特卖价用的是 2026-12-01 抓的那份快照，
     所以严格说不是「那一场特卖」的价，是同一次折扣的价，别当成实时行情。 */
  var STEAM_SALES = [
    { name: "春季特卖", from: "2026-03-19", to: "2026-03-26" },
    { name: "夏季特卖", from: "2026-06-25", to: "2026-07-09" },
    { name: "秋季特卖", from: "2026-10-01", to: "2026-10-08" },
    { name: "冬季特卖", from: "2026-12-17", to: "2027-01-04" }
  ];

  function dayStr(d) {
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (day < 10 ? "0" + day : day);
  }

  /* 今天在不在一场特卖里？在的话把那一场返回出去，给页面标名字用 */
  function activeSale(now) {
    var today = dayStr(now || new Date());
    for (var i = 0; i < STEAM_SALES.length; i += 1) {
      var s = STEAM_SALES[i];
      if (today >= s.from && today <= s.to) return s;
    }
    return null;
  }

  /* 下一场特卖是哪一场（给游戏墙写提示用） */
  function nextSale(now) {
    var today = dayStr(now || new Date());
    for (var i = 0; i < STEAM_SALES.length; i += 1) {
      if (STEAM_SALES[i].from > today) return STEAM_SALES[i];
    }
    return null;
  }

  /* 稳定哈希：同样的字符串永远落到 0~1 的同一个位置 */
  function hash(s) {
    var h = 5381;
    var str = String(s || "");
    for (var i = 0; i < str.length; i += 1) {
      h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    }
    return (h % 1000) / 1000;
  }

  function pick(list, seed) {
    return list[Math.floor(hash(seed) * list.length) % list.length];
  }

  var LADDER = {
    漫画: [26, 28, 32, 35, 38, 42, 45, 48],
    文学: [39, 45, 49, 52, 58, 62, 68, 72, 78],
    小说: [45, 52, 58, 62, 69, 75, 82, 88],
    movie: [79, 88, 99, 108, 128, 148, 168, 198],
    game: [48, 68, 88, 98, 128, 158, 198, 248],
    album: [45, 58, 68, 78, 88, 98, 118, 138, 158]
  };

  /* 动漫：集数 -> 蓝光卷数 */
  function animePrice(m) {
    var raw = String(m.episodes || "");
    if (raw.indexOf("剧场版") > -1) return 498;
    var ep = parseInt(raw.replace(/[^\d]/g, ""), 10);
    if (!isFinite(ep) || ep <= 0) {
      /* 只写「剧集 / 国漫 / 短片」的，按一套两卷算 */
      return pick([780, 860, 980], "anime:" + m.title);
    }
    var vols = Math.max(1, Math.ceil(ep / 4));
    var yuan = Math.min(2998, vols * 398);
    /* 收成 8 结尾，像真的定价 */
    return Math.round(yuan / 10) * 10 - 2;
  }

  function of(type, item, cat) {
    var seed = type + ":" + (item.title || item.zh || "") + ":" + (item.year || "");

    if (type === "game") {
      var g = GAME_PRICES[item.id];
      var sale = activeSale();
      if (g && g.free) return { price: 0, was: 0, free: true, sale: sale ? sale.name : null };
      if (g) {
        /* 在特卖期：有折扣就显示折扣价 + 划线原价；没折扣照原价。
           不在特卖期：一律原价 —— 站主要的「平时不打折」。 */
        if (sale && g.w > g.p) {
          return { price: Math.round(g.p), was: Math.round(g.w), free: false, sale: sale.name };
        }
        return { price: Math.round(g.w || g.p), was: null, free: false, sale: null };
      }
      var gp = pick(LADDER.game, seed);
      return { price: gp, was: null, free: false, sale: sale ? sale.name : null };
    }

    if (type === "book") {
      /* 有豆瓣条目的，用那本书真实的「定价」；解析不到 id 或是没抓到的，退档位价 */
      var hit = String(item.douban || "").match(/subject\/(\d+)/);
      var real = hit ? BOOK_PRICES[hit[1]] : null;
      if (real) return { price: real, was: null, free: false, sale: null, real: true };
      var ladder = LADDER[cat] || LADDER["文学"];
      return { price: pick(ladder, seed), was: null, free: false, sale: null, real: false };
    }

    if (type === "movie") {
      var mv = mediaPrice("movie", item);
      if (mv) return mv;
      return {
        price: pick(LADDER.movie, seed),
        was: null,
        free: false,
        sale: null,
        estimated: true,
        edition: "蓝光普通版"
      };
    }

    if (type === "anime") {
      var av = mediaPrice("anime", item);
      if (av) return av;
      return {
        price: animePrice(item),
        was: null,
        free: false,
        sale: null,
        estimated: true,
        edition: "蓝光套装"
      };
    }

    if (type === "album") {
      /* 专辑：iTunes 美国区价 × 汇率折成人民币整数（prices-albums.js）。
         中日韩专辑大多查不到，退到按曲目数给的档位价。 */
      var ap = ALBUM_PRICES[item.no];
      if (ap) return { price: Math.round(ap), was: null, free: false, sale: null, real: true };
      var tracks = parseInt(item.trackCount, 10) || 0;
      var guess = pick(LADDER.album, seed);
      if (tracks >= 20) guess += 20;      /* 双张 / 精选集贵一点 */
      return { price: Math.round(guess), was: null, free: false, sale: null, real: false };
    }

    return { price: 0, was: null, free: false, sale: null };
  }

  function fmt(n) {
    if (!n) return "免费";
    return "¥" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function total(items) {
    var sum = 0;
    (items || []).forEach(function (it) {
      sum += Number(it.price) || 0;
    });
    return sum;
  }

  window.PRICES = {
    of: of,
    fmt: fmt,
    total: total,
    albumId: albumId,
    sale: activeSale,
    nextSale: nextSale,
    sales: STEAM_SALES
  };
})();
