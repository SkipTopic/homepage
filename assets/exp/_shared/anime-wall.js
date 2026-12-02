/* 动漫墙（喜欢 → 06 动漫）
   数据：window.ANIME_DATA（assets/exp/_shared/anime-data.js）
   海报：assets/exp/_shared/anime/NN.jpg（竖版，统一压到 640 宽）
   和电影墙分开一套类名，免得两边互相踩样式。 */
(function () {
  "use strict";

  var DATA = (window.ANIME_DATA || []).slice();
  var script = document.currentScript;
  var BASE = script ? new URL("./", script.src).href : "../../../assets/exp/_shared/";
  var state = { q: "", region: "全部", decade: "全部" };
  var ORDER = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function src(p) { return p ? BASE + p : ""; }

  function ratingText(m) {
    var r = Number(m.rating);
    return isFinite(r) && r > 0 ? r.toFixed(1) : "—";
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function regions() {
    var m = {};
    DATA.forEach(function (x) { if (x.region) m[x.region] = (m[x.region] || 0) + 1; });
    return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; })
      .map(function (k) { return { name: k, count: m[k] }; });
  }

  function decades() {
    var m = {};
    DATA.forEach(function (x) {
      var y = parseInt(x.year, 10);
      if (!y) return;
      var d = Math.floor(y / 10) * 10;
      m[d] = (m[d] || 0) + 1;
    });
    return Object.keys(m).map(Number).sort(function (a, b) { return b - a; })
      .map(function (k) { return { name: k + "s", key: String(k), count: m[k] }; });
  }

  function crumb(onBack) {
    var box = el("div", "ial-crumb");
    var back = el("button", null, "喜欢");
    back.type = "button";
    back.addEventListener("click", function () { if (typeof onBack === "function") onBack(); });
    box.appendChild(back);
    box.appendChild(el("i", null, "/"));
    box.appendChild(el("span", null, "动漫"));
    return box;
  }

  function key(m) {
    return [m.title, m.original, m.year, m.region, (m.genres || []).join(" ")]
      .join(" ").toLowerCase();
  }

  function render(opts) {
    opts = opts || {};
    ORDER = shuffle(DATA);
    var frag = document.createDocumentFragment();
    frag.appendChild(crumb(opts.onBack));
    frag.appendChild(el("p", "afl-lede",
      "看完还想再看一遍的 " + DATA.length + " 部。国漫、日漫、美漫混在一面墙上，点一张看简介和豆瓣条目。"));

    var shelf = el("div", "afl-shelf");
    var rail = el("div", "afl-rail");

    rail.appendChild(el("h4", null, "搜索"));
    var search = document.createElement("input");
    search.className = "afl-search";
    search.type = "search";
    search.placeholder = "片名 / 原名 / 类型";
    search.value = state.q;
    rail.appendChild(search);

    rail.appendChild(el("h4", null, "地区"));
    function filterBtn(group, label, value, count) {
      var b = el("button", "afl-filter", label);
      b.type = "button";
      b.dataset.g = group;
      b.dataset.v = value;
      b.appendChild(el("em", null, String(count)));
      b.addEventListener("click", function () {
        if (group === "region") state.region = value;
        if (group === "decade") state.decade = value;
        repaint();
      });
      rail.appendChild(b);
      return b;
    }
    filterBtn("region", "全部", "全部", DATA.length);
    regions().forEach(function (r) { filterBtn("region", r.name, r.name, r.count); });

    rail.appendChild(el("h4", null, "年代"));
    filterBtn("decade", "全部", "全部", DATA.length);
    decades().forEach(function (d) { filterBtn("decade", d.name, d.key, d.count); });

    shelf.appendChild(rail);
    var wall = el("div", "afl-grid");
    shelf.appendChild(wall);
    frag.appendChild(shelf);

    function repaint() {
      Array.prototype.forEach.call(rail.querySelectorAll(".afl-filter"), function (b) {
        var on = b.dataset.g === "region" ? state.region === b.dataset.v
          : state.decade === b.dataset.v;
        b.classList.toggle("is-on", on);
      });
      paint(wall);
    }

    search.addEventListener("input", function () {
      state.q = search.value.trim();
      paint(wall);
    });

    repaint();
    paintCounts(rail);
    return frag;
  }

  /* 进了购物车的从墙上撤掉，左栏的地区 / 年代计数也要跟着减 */
  function inCartAnime(m) {
    return !!(window.CART && window.CART.has(window.CART.key.anime(m)));
  }

  function paintCounts(rail) {
    if (!rail) return;
    Array.prototype.forEach.call(rail.querySelectorAll(".afl-filter"), function (b) {
      var em = b.querySelector("em");
      if (!em) return;
      var group = b.dataset.g;
      var v = b.dataset.v;
      em.textContent = String(DATA.filter(function (m) {
        if (inCartAnime(m)) return false;
        if (group === "region") return v === "全部" || m.region === v;
        var dec = String(Math.floor(parseInt(m.year, 10) / 10) * 10);
        return v === "全部" || dec === v;
      }).length);
    });
  }

  function paint(wall) {
    if (!wall) return;
    /* 加/减购物车会重画，别让墙跳回顶部 */
    var keepTop = wall.scrollTop;    wall.textContent = "";
    var q = state.q.toLowerCase();
    var n = 0;
    (ORDER || DATA).forEach(function (m) {
      /* 已经放进购物车的，从墙上撤掉 */
      if (window.CART && window.CART.has(window.CART.key.anime(m))) return;
      if (state.region !== "全部" && m.region !== state.region) return;
      if (state.decade !== "全部" && String(Math.floor(parseInt(m.year, 10) / 10) * 10) !== state.decade) return;
      if (q && key(m).indexOf(q) < 0) return;
      n++;
      var card = el("button", "afl-card");
      card.type = "button";
      card.title = m.title + (m.original ? " · " + m.original : "");

      var img;
      if (m.poster) {
        img = document.createElement("img");
        img.src = src(m.poster);
        img.alt = m.title + " 海报";
        img.loading = "lazy";
        img.decoding = "async";
      } else {
        /* 没有海报：竖排字封面，别留一个空框 */
        img = el("span", "afl-noimg");
        img.appendChild(el("span", "afl-noimg-title", m.title));
        img.appendChild(el("span", "afl-noimg-foot", [m.year, m.region].filter(Boolean).join(" · ")));
      }
      card.appendChild(img);

      card.appendChild(el("span", "afl-score", ratingText(m)));
      card.appendChild(el("b", "afl-name", m.title));
      card.appendChild(el("span", "afl-sub",
        [m.year, m.region].filter(Boolean).join(" · ")));

      card.addEventListener("click", function () { open(m); });
      wall.appendChild(card);
    });
    if (!n) wall.appendChild(el("div", "afl-empty", "这格空的，换个筛子试试。"));
    wall.scrollTop = keepTop;
  }

  function open(m) {
    var old = document.querySelector(".afl-modal");
    if (old) old.remove();

    var modal = el("div", "afl-modal");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    var bg = el("div", "afl-bg");
    modal.appendChild(bg);

    var sheet = el("div", "afl-sheet");
    var fig = el("div", "afl-fig");
    if (m.poster) {
      var p = document.createElement("img");
      p.src = src(m.poster);
      p.alt = m.title + " 海报";
      fig.appendChild(p);
      sheet.appendChild(fig);
    } else {
      /* 没海报就别留一栏空白，整张卡改成单栏 */
      sheet.classList.add("is-noposter");
    }

    var body = el("div", "afl-body");
    body.appendChild(el("p", "afl-kick", "ANIMATION · " + (m.no || "—")));
    body.appendChild(el("h3", null, m.title));
    if (window.PRICES) {
      var pr = window.PRICES.of("anime", m);
      var priceLine = el("p", "price-tag");
      priceLine.appendChild(el("b", null, window.PRICES.fmt(pr.price)));
      var tag = pr.estimated
        ? "蓝光套装参考价 · 估价"
        : (pr.edition || "蓝光套装") +
          (/绝版|OOP/i.test(pr.note || "") && !/限量/.test(pr.edition || "") ? " · 绝版" : "") +
          " · " +
          (pr.condition === "used" ? "二手" : "全新");
      var tagEl = el("em", null, tag);
      if (pr.estimated) {
        priceLine.classList.add("is-est");
        tagEl.title = "没查到可靠的全新蓝光价，沿用的是旧参考价。";
      } else if (pr.note) {
        tagEl.title = pr.note + (pr.src ? " · " + pr.src : "");
      }
      priceLine.appendChild(tagEl);
      body.appendChild(priceLine);
    }
    if (m.original && m.original !== m.title) body.appendChild(el("p", "afl-orig", m.original));
    body.appendChild(el("p", "afl-meta",
      [m.year, m.region, (m.genres || []).join(" / "), m.episodes].filter(Boolean).join(" · ")));

    if (m.rating) {
      body.appendChild(el("p", "afl-orig", "豆瓣 " + ratingText(m) +
        (m.votes ? " · " + Number(m.votes).toLocaleString("zh-CN") + " 人评价" : "")));
    }

    body.appendChild(el("p", "afl-desc", m.summary || "简介还没写完，先去豆瓣条目看看。"));

    var actions = el("div", "afl-actions");
    if (m.douban) {
      var d = el("a", "afl-btn is-solid", "豆瓣条目 ↗");
      d.href = m.douban; d.target = "_blank"; d.rel = "noopener";
      actions.appendChild(d);
    }
    if (m.baike) {
      var bk = el("a", "afl-btn", "百度百科 ↗");
      bk.href = m.baike; bk.target = "_blank"; bk.rel = "noopener";
      actions.appendChild(bk);
    }
    /* 2026-12-01 站主：原来的「放回墙上」改成「加入购物车」。
       加了之后这张从墙上消失，刷新页面购物车清空、它自己回来。 */
    if (window.CART) {
      var ak = window.CART.key.anime(m);
      if (window.CART.has(ak)) {
        var got = el("button", "afl-btn", "已在购物车");
        got.type = "button";
        got.disabled = true;
        actions.appendChild(got);
      } else {
        var put = el("button", "afl-btn is-cart", "加入购物车");
        put.type = "button";
        put.addEventListener("click", function () {
          window.CART.add({
            key: ak,
            type: "动漫",
            title: m.title,
            sub: ["动漫", m.year, m.region].filter(Boolean).join(" · "),
            cover: m.poster ? src(m.poster) : "",
            price: pr ? pr.price : 0,
            est: pr ? !!pr.estimated : false,
            was: pr ? pr.was : null
          }, fig.querySelector("img"));
          close();
        });
        actions.appendChild(put);
      }
    } else {
      var back = el("button", "afl-btn", "放回墙上");
      back.type = "button";
      back.addEventListener("click", close);
      actions.appendChild(back);
    }
    body.appendChild(actions);
    sheet.appendChild(body);

    var closeBtn = el("button", "afl-close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "关闭");
    closeBtn.addEventListener("click", close);
    sheet.appendChild(closeBtn);

    modal.appendChild(sheet);
    document.body.appendChild(modal);

    bg.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    closeBtn.focus();

    function onKey(e) { if (e.key === "Escape") close(); }
    function close() {
      document.removeEventListener("keydown", onKey);
      modal.remove();
    }
  }

  /* 购物车增删之后，墙还开着就重画一遍 */
  document.addEventListener("cart:change", function () {
    var wall = document.querySelector(".afl-grid");
    if (wall) {
      paint(wall);
      paintCounts(document.querySelector(".afl-rail"));
    }
  });

  window.ANIME_WALL = { count: DATA.length, render: render, open: open };
})();
