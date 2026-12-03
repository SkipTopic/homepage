/* ============================================================
   购物车 · Cart
   ------------------------------------------------------------
   站主 2026-12-01 要的：左下角一个购物车图标，点开从底下长出面板，
   里面放的是「喜欢」里挑出来的 书 / 游戏 / 电影 / 动漫。

   三条硬规矩（站主原话）：
     1. 只存在内存里，绝不落 localStorage —— 刷新页面就清空，
        消失的东西自己回到墙上。
     2. 每样一件，没有数量加减；从购物车里移除，它立刻回墙上。
     3. 2026-12-02 起「去结算」能用了：有东西时启用，订单压进
        checkout.html 的网址 hash 里带过去（仍然不写任何浏览器存储），
        支付页负责假装收款、然后一定失败。

   给四面墙用的接口：
     window.CART.has(key)   / add(item) / remove(key) / clear() / count()
     window.CART.key.book(cat, m) / game(g) / movie(m) / anime(m)
   增删之后派发 document 上的 cart:change，各面墙自己重画。
   ============================================================ */

(function () {
  "use strict";

  /* 内存里的那一份。没有 localStorage，没有 sessionStorage。 */
  var items = [];

  var fab = null;
  var badge = null;
  var money = null;
  var modal = null;
  var sheet = null;
  var listBox = null;
  var sumBox = null;
  var goBtn = null;

  function el(t, c, x) {
    var n = document.createElement(t);
    if (c) n.className = c;
    if (x != null) n.textContent = x;
    return n;
  }

  /* ---------- 去结账：订单塞进网址，不写任何浏览器存储 ----------
     站主 2026-12-02 定的：结账页是独立页面，购物车数据放 hash 里带过去。
     localStorage / sessionStorage 一个都不碰，刷新还是原来的规矩。
     封面在 DOM 里可能是 http://host/book/... 的绝对地址，这里去掉 origin
     换成站内路径，本地换端口预览时 checkout 那边的图也不会全碎。 */
  function b64url(str) {
    var bin = "";
    if (window.TextEncoder) {
      var bytes = new TextEncoder().encode(str);
      for (var i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    } else {
      bin = unescape(encodeURIComponent(str));
    }
    return window.btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function coverPath(src) {
    if (!src) return "";
    try {
      var u = new URL(src, window.location.href);
      if (u.origin === window.location.origin) return u.pathname + u.search;
      if (u.protocol === "file:" && window.location.protocol === "file:") return u.pathname;
    } catch (e) {
      /* 没有 URL 构造函数就原样带，至少不会把地址弄丢 */
    }
    return src;
  }

  function checkoutHref() {
    var payload = items.map(function (it) {
      return {
        t: it.type || "",
        n: it.title || "",
        s: it.sub || "",
        c: coverPath(it.cover),
        p: Number(it.price) || 0,
        w: Number(it.was) || 0,
        e: !!it.est
      };
    });
    return "./checkout.html#order=" + b64url(JSON.stringify(payload));
  }

  /* ---- 主键：四面墙各自拼，购物车只认字符串 ---- */
  var key = {
    book: function (cat, m) { return "book:" + cat + ":" + (m.no || m.title); },
    game: function (g) { return "game:" + g.id; },
    movie: function (m) { return "movie:" + m.title + "|" + (m.year || ""); },
    anime: function (m) { return "anime:" + (m.no || m.title); },
    album: function (a) {
      var id = window.PRICES && window.PRICES.albumId ? window.PRICES.albumId(a.url) : "";
      return "album:" + (id || a.no);
    }
  };

  function has(k) {
    for (var i = 0; i < items.length; i += 1) {
      if (items[i].key === k) return true;
    }
    return false;
  }

  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-visible");
    window.clearTimeout(toast._t);
    toast._t = window.setTimeout(function () {
      t.classList.remove("is-visible");
    }, 2200);
  }

  function changed() {
    paintBadge();
    paintList();
    document.dispatchEvent(new CustomEvent("cart:change"));
  }

  /* item: { key, type, title, sub, cover, price, was }
     srcEl 可选：详情页里那张封面，用来做「飞进购物车」的动画 */
  function add(item, srcEl) {
    if (!item || !item.key) return false;
    if (has(item.key)) {
      toast("这件已经在购物车里了");
      return false;
    }
    fly(srcEl);
    items.push(item);
    changed();
    popBadge();
    toast("已加入购物车 · " + item.title);
    return true;
  }

  /* 徽标跳一下，让人知道数字变了 */
  function popBadge() {
    if (!badge || badge.hidden) return;
    badge.classList.remove("is-pop");
    void badge.offsetWidth;
    badge.classList.add("is-pop");
  }

  /* ---------- 消失动画：封面从详情页飞向左下角 ---------- */
  function fly(srcEl) {
    if (!srcEl || !fab || !srcEl.getBoundingClientRect) return;
    var r = srcEl.getBoundingClientRect();
    if (!r.width || !r.height) return;

    var t = fab.getBoundingClientRect();
    var clone = srcEl.cloneNode(true);
    clone.className = "cart-fly";
    clone.style.left = r.left + "px";
    clone.style.top = r.top + "px";
    clone.style.width = r.width + "px";
    clone.style.height = r.height + "px";
    document.body.appendChild(clone);

    var dx = (t.left + t.width / 2) - (r.left + r.width / 2);
    var dy = (t.top + t.height / 2) - (r.top + r.height / 2);

    /* 连两帧再改 transform，否则浏览器会把起始状态一起吃掉，动画不跑 */
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        clone.style.transform = "translate(" + dx + "px," + dy + "px) scale(0.08)";
        clone.style.opacity = "0.15";
      });
    });

    window.setTimeout(function () {
      if (clone.parentNode) clone.parentNode.removeChild(clone);
    }, 660);
  }

  function remove(k) {
    var before = items.length;
    items = items.filter(function (x) { return x.key !== k; });
    if (items.length === before) return false;
    changed();
    toast("已放回原处");
    return true;
  }

  function clear() {
    if (!items.length) return;
    items = [];
    changed();
    toast("购物车已清空");
  }

  /* ---------------- 界面 ---------------- */

  function build() {
    if (document.querySelector(".cart-fab")) return;

    fab = el("button", "cart-fab");
    fab.type = "button";
    fab.id = "cart-fab";
    fab.setAttribute("aria-label", "购物车");
    fab.title = "购物车";
    fab.innerHTML =
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 4h1.9l2.2 9.5a2 2 0 0 0 1.95 1.5h7.1a2 2 0 0 0 1.94-1.45L20 7H6.2"/>' +
      '<circle cx="9.6" cy="19" r="1.35"/><circle cx="17" cy="19" r="1.35"/></svg>';
    badge = el("span", "cart-badge", "0");
    badge.hidden = true;
    fab.appendChild(badge);
    /* 圆钮右边的合计小气泡 */
    money = el("span", "cart-money");
    money.hidden = true;
    fab.appendChild(money);
    fab.addEventListener("click", function () {
      if (modal && !modal.hidden) close();
      else open();
    });
    document.body.appendChild(fab);

    modal = el("div", "cart-modal");
    modal.hidden = true;

    var bg = el("div", "cart-bg");
    bg.addEventListener("click", close);

    sheet = el("section", "cart-sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "购物车");

    var head = el("header", "cart-head");
    head.appendChild(el("h3", null, "购物车"));
    var clr = el("button", "cart-clear", "清空购物车");
    clr.type = "button";
    clr.addEventListener("click", clear);
    head.appendChild(clr);

    var body = el("div", "cart-body");
    listBox = el("div", "cart-list");
    body.appendChild(listBox);

    var foot = el("footer", "cart-foot");
    sumBox = el("div", "cart-sum");
    sumBox.appendChild(el("span", "cart-count", "共 0 件"));
    sumBox.appendChild(el("b", "cart-total", "合计 ¥0"));
    var go = el("button", "cart-go", "去结算");
    go.type = "button";
    go.disabled = true;
    go.title = "购物车是空的";
    go.addEventListener("click", function () {
      if (!items.length) return;
      close();
      window.location.href = checkoutHref();
    });
    goBtn = go;
    foot.appendChild(sumBox);
    foot.appendChild(go);

    var note = el("p", "cart-note", "游戏价取自 Steam 国区；电影 / 动漫实价为 2026-12-02 的挂牌价（不含运费），带「估价」的是没查到可靠碟价的旧参考价。");

    sheet.appendChild(head);
    sheet.appendChild(body);
    sheet.appendChild(note);
    sheet.appendChild(foot);

    modal.appendChild(bg);
    modal.appendChild(sheet);
    document.body.appendChild(modal);
  }

  function row(it) {
    var r = el("div", "cart-row");

    if (it.cover) {
      var img = document.createElement("img");
      img.className = "cart-thumb";
      img.src = it.cover;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      r.appendChild(img);
    } else {
      r.appendChild(el("span", "cart-thumb is-blank", (it.title || "?").slice(0, 1)));
    }

    var info = el("div", "cart-info");
    info.appendChild(el("b", null, it.title));
    if (it.sub) info.appendChild(el("span", null, it.sub));
    r.appendChild(info);

    /* 单价。was（原价）比现价高时，划一道横线，跟外卖那套一样 */
    var price = el("span", "cart-price");
    var P = window.PRICES;
    price.appendChild(el("b", null, P ? P.fmt(it.price) : ""));
    if (P && it.was && it.was > it.price) {
      price.appendChild(el("s", null, P.fmt(it.was)));
    }
    if (it.est) {
      var est = el("em", "cart-est", "估价");
      est.title = "没查到可靠的全新蓝光价，沿用的是旧参考价。";
      price.appendChild(est);
    }
    r.appendChild(price);

    var del = el("button", "cart-del", "移除");
    del.type = "button";
    del.setAttribute("aria-label", "移出购物车");
    del.addEventListener("click", function () { remove(it.key); });
    r.appendChild(del);

    return r;
  }

  function paintList() {
    if (!listBox) return;
    listBox.textContent = "";

    if (!items.length) {
      listBox.appendChild(el("p", "cart-empty",
        "购物车是空的。去「喜欢」里翻书、游戏、电影和动漫，详情页里能把它们放进来。"));
    } else {
      items.forEach(function (it) { listBox.appendChild(row(it)); });
    }

    if (sumBox) {
      var cnt = sumBox.querySelector(".cart-count");
      var tot = sumBox.querySelector(".cart-total");
      if (cnt) cnt.textContent = "共 " + items.length + " 件";
      if (tot) {
        var P = window.PRICES;
        var sum = P ? P.total(items) : 0;
        /* fmt(0) 会返回「免费」，合计这里要的是数字 */
        tot.textContent = "合计 " + (sum ? (P ? P.fmt(sum) : "¥" + sum) : "¥0");
      }
    }
    var clr = sheet.querySelector(".cart-clear");
    if (clr) clr.disabled = !items.length;

    if (goBtn) {
      goBtn.disabled = !items.length;
      goBtn.title = items.length ? "去结账台" : "购物车是空的";
    }
  }

  function paintBadge() {
    if (!badge) return;
    badge.textContent = String(items.length);
    badge.hidden = !items.length;
    fab.classList.toggle("has-items", !!items.length);

    if (money) {
      var P = window.PRICES;
      var sum = P ? P.total(items) : 0;
      money.hidden = !items.length;
      /* fmt(0) 是「免费」，气泡这里要数字 */
      money.textContent = sum ? (P ? P.fmt(sum) : "¥" + sum) : "¥0";
    }
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }

  function open() {
    if (!modal) return;
    paintList();
    modal.hidden = false;
    /* 先把 display 打开，再下一帧加 class，transition 才会跑 */
    window.requestAnimationFrame(function () {
      modal.classList.add("is-open");
    });
    document.addEventListener("keydown", onKey);
  }

  function close() {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-open");
    document.removeEventListener("keydown", onKey);
    window.setTimeout(function () {
      if (!modal.classList.contains("is-open")) modal.hidden = true;
    }, 260);
  }

  /* ============================================================
     详情页里那颗「加入购物车」（2026-12-03 站主）
     ------------------------------------------------------------
     五面墙（图书馆 / 电影 / 动漫 / 游戏 / 音乐）的详情页统一把它钉在
     价格行最右边：淘宝橙、圆角胶囊、带个小购物车图标。
     原来各面墙底部那颗小方钮全部删掉，只留这里一颗。
     样式在 cart.css 的 .cart-buy；各面墙只负责把返回的节点塞进价格行。
     ============================================================ */

  var BUY_CART_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M2.7 3.4h2.6l.9 3.1h13.9l-2.15 8.6a2.1 2.1 0 0 1-2 1.55H8.2a2.1 2.1 0 0 1-2-1.6L4 4.6H2.7Z" ' +
    'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="9.1" cy="20.2" r="1.55" fill="currentColor"/>' +
    '<circle cx="17.4" cy="20.2" r="1.55" fill="currentColor"/>' +
    "</svg>";

  /* item 跟 CART.add 同一份；srcEl 是详情页封面（飞进购物车用）；
     onDone 在加成功后跑一次（各面墙自己决定关不关详情页）。 */
  function buyButton(item, srcEl, onDone) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cart-buy";

    if (has(item.key)) {
      btn.className = "cart-buy is-in";
      btn.textContent = "已在购物车";
      btn.disabled = true;
      return btn;
    }

    var ico = document.createElement("span");
    ico.className = "cart-buy-ico";
    ico.innerHTML = BUY_CART_SVG;
    btn.appendChild(ico);

    var label = document.createElement("span");
    label.className = "cart-buy-label";
    label.textContent = "加入购物车";
    btn.appendChild(label);

    btn.addEventListener("click", function () {
      /* add() 返回 false 说明这件已经在车里，别把详情页关了 */
      if (!add(item, srcEl)) return;
      if (typeof onDone === "function") onDone();
    });
    return btn;
  }

  window.CART = {
    key: key,
    buyButton: buyButton,
    has: has,
    add: add,
    remove: remove,
    clear: clear,
    count: function () { return items.length; },
    list: function () { return items.slice(); },
    open: open,
    close: close,
    toast: toast
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
