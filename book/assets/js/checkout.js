/* ============================================================
   结账台 · checkout.js
   ------------------------------------------------------------
   站主 2026-12-02：购物车「去结算」跳到这一页，照 Steam 结账页的
   排版假装收款；五种支付方式最后都付不出去，失败原因是「不希望
   这样」，动画放完 6 秒自动回书页。

   三条约束：
     1. 订单数据只从网址 #order= 里读，不写 localStorage / sessionStorage。
        刷新还在（网址没丢），换标签页就没了——和购物车「只在内存」是一路的。
     2. 支付方式可以随便填，不拦；只有「痛苦支付」的按钮是真 disabled。
     3. 失败页不给「重试」，只留「现在回去」，6 秒后 location.replace 回书页。
   ============================================================ */

(function () {
  "use strict";

  var METHODS = {
    dream: {
      name: "梦想支付",
      mid: "正在称量梦想的重量"
    },
    memory: {
      name: "记忆支付",
      mid: "正在读取海马体里的那一段"
    },
    time: {
      name: "时间支付",
      mid: "正在把时间折成零钱"
    },
    joy: {
      name: "快乐支付",
      mid: "正在数你笑过几次"
    },
    pain: {
      name: "痛苦支付",
      mid: "正在翻找痛苦账户"
    }
  };

  var BACK_MS = 6000;

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function money(n) {
    var v = Math.max(0, Math.round(Number(n) || 0));
    if (!v) return "免费";
    return "¥" + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function totalText(n) {
    var v = Math.max(0, Math.round(Number(n) || 0));
    return "¥" + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /* ---------- 网址里的订单 ---------- */

  function b64ToString(s) {
    var str = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (str.length % 4) str += "=";
    var bin = window.atob(str);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    if (window.TextDecoder) return new TextDecoder("utf-8").decode(bytes);
    return decodeURIComponent(escape(bin));
  }

  function safeCover(src) {
    var c = String(src || "");
    if (!c) return "";
    if (/^\s*(javascript|vbscript):/i.test(c)) return "";
    if (/^data:/i.test(c) && !/^data:image\//i.test(c)) return "";
    return c;
  }

  function readItems() {
    var m = String(location.hash || "").match(/order=([^&]+)/);
    if (!m) return [];

    var list;
    try {
      list = JSON.parse(b64ToString(decodeURIComponent(m[1])));
    } catch (e) {
      return [];
    }
    if (!list || !list.length) return [];

    return list.map(function (x) {
      return {
        t: String(x.t || "物品").slice(0, 24),
        n: String(x.n || "未命名").slice(0, 120),
        s: String(x.s || "").slice(0, 90),
        c: safeCover(x.c),
        p: Math.max(0, Math.round(Number(x.p) || 0)),
        w: Math.max(0, Math.round(Number(x.w) || 0)),
        e: !!x.e
      };
    });
  }

  var items = readItems();
  var total = items.reduce(function (sum, it) {
    return sum + it.p;
  }, 0);

  var select = $("#method");
  var pay = $("#pay");
  var payLabel = $("#pay-label");
  var payNote = $("#pay-note");
  var layer = $("#layer");
  var box = $("#paybox");
  var result = $("#result");

  var method = "dream";
  var paying = false;
  var leaving = false;
  var countTimer = null;
  var returnTimer = null;

  /* ---------- 小票 ---------- */

  function orderNo() {
    var d = new Date();
    var pad = function (n) {
      return (n < 10 ? "0" : "") + n;
    };
    var ymd = "" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    var seed = ymd + "|" + items.map(function (it) {
      return it.t + ":" + it.n + ":" + it.p;
    }).join("|");

    var h = 5381;
    for (var i = 0; i < seed.length; i += 1) {
      h = ((h << 5) + h + seed.charCodeAt(i)) >>> 0;
    }
    return "NO. " + ymd + "-" + ("0000" + h.toString(36).toUpperCase()).slice(-4);
  }

  function itemRow(it) {
    var li = document.createElement("li");
    li.className = "co-item";

    var thumb = document.createElement("div");
    thumb.className = "co-thumb";
    if (it.c) {
      var img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.src = it.c;
      /* 封面没了就退成首字，不留一个碎图标 */
      img.addEventListener("error", function () {
        if (img.parentNode) img.parentNode.removeChild(img);
        thumb.classList.add("is-blank");
        thumb.textContent = (it.n || "?").slice(0, 1);
      });
      thumb.appendChild(img);
    } else {
      thumb.textContent = (it.n || "?").slice(0, 1);
      thumb.classList.add("is-blank");
    }
    li.appendChild(thumb);

    var info = document.createElement("div");
    info.className = "co-info";
    var title = document.createElement("b");
    title.textContent = it.n;
    title.title = it.n;
    info.appendChild(title);
    if (it.s) {
      var sub = document.createElement("span");
      sub.textContent = it.s;
      sub.title = it.s;
      info.appendChild(sub);
    }
    li.appendChild(info);

    var price = document.createElement("div");
    price.className = "co-price";
    var now = document.createElement("b");
    now.textContent = money(it.p);
    price.appendChild(now);
    if (it.w > it.p) {
      var was = document.createElement("s");
      was.textContent = money(it.w);
      price.appendChild(was);
    }
    if (it.e) {
      var est = document.createElement("em");
      est.className = "co-est";
      est.textContent = "估价";
      price.appendChild(est);
    }
    li.appendChild(price);

    return li;
  }

  function paintReceipt() {
    var listBox = $("#co-items");
    listBox.textContent = "";

    if (!items.length) {
      var empty = document.createElement("li");
      empty.className = "co-empty";
      empty.appendChild(document.createTextNode("购物车是空的。"));
      var back = document.createElement("a");
      back.href = "./index.html";
      back.textContent = "回去挑点东西";
      empty.appendChild(back);
      empty.appendChild(document.createTextNode("，或者空手也可以。"));
      listBox.appendChild(empty);
    } else {
      items.forEach(function (it) {
        listBox.appendChild(itemRow(it));
      });
    }

    $("#order-no").textContent = orderNo();
    $("#order-mini").textContent = items.length
      ? "订单 " + items.length + " 件 · " + totalText(total)
      : "订单 · 空";

    $("#pay-amount").textContent = totalText(total);
    $("#sum-sub").textContent = totalText(total);
    $("#sum-total").textContent = totalText(total);
    $("#dream-value").textContent = totalText(total);
    $("#paybox-amount").textContent = totalText(total);
  }

  /* ---------- 支付方式切换 ---------- */

  function syncPay() {
    var pain = method === "pain";
    var empty = !items.length;

    pay.disabled = pain || empty || paying;
    pay.classList.toggle("is-dead", pain);

    if (pain) {
      payNote.textContent = "换一种方式吧，结局大概也一样。";
      pay.setAttribute("aria-label", "支付不可用：你似乎没有痛苦的事情");
    } else if (empty) {
      payNote.textContent = "购物车是空的，先回书页挑点东西。";
      pay.setAttribute("aria-label", "没有可支付的，购物车是空的");
    } else {
      payNote.textContent = "按下支付，账单会送到一个不太愿意收的地方。";
      pay.removeAttribute("aria-label");
    }

    payLabel.textContent = empty ? "没有可支付的" : "支付";
  }

  function setMethod(next) {
    method = next in METHODS ? next : "dream";
    $$(".co-panel").forEach(function (panel) {
      panel.classList.toggle("is-on", panel.getAttribute("data-panel") === method);
    });
    syncPay();
  }

  select.addEventListener("change", function () {
    setMethod(select.value);
  });

  /* ---------- 时间支付的折算 ---------- */

  function inputNum(id) {
    var el = $(id);
    var v = parseInt(el.value, 10);
    return isFinite(v) && v > 0 ? Math.min(v, 999) : 0;
  }

  function updateTime() {
    var y = inputNum("#time-y");
    var mo = inputNum("#time-mo");
    var d = inputNum("#time-d");
    var h = inputNum("#time-h");
    var mi = inputNum("#time-mi");

    var mins = (((y * 365 + mo * 30 + d) * 24 + h) * 60) + mi;
    var out = $("#time-readout");

    if (!mins) {
      out.textContent = "还什么都没付";
      return;
    }

    var days = Math.floor(mins / 1440);
    var hours = Math.floor((mins % 1440) / 60);
    var minutes = mins % 60;
    var parts = [];
    if (days) parts.push(days + " 天");
    if (hours) parts.push(hours + " 小时");
    if (minutes) parts.push(minutes + " 分钟");
    out.textContent = parts.join(" ");
  }

  ["#time-y", "#time-mo", "#time-d", "#time-h", "#time-mi"].forEach(function (id) {
    $(id).addEventListener("input", updateTime);
  });

  /* ---------- 记忆卡卡号：跟着两个时间走 ---------- */

  function digitsOf(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function updateMemNo() {
    var a = digitsOf($("#mem-start").value);
    var b = digitsOf($("#mem-end").value);
    var seq =
      (a.slice(0, 8) || "00000000") +
      (a.slice(8, 12) || "0000") +
      (b.slice(8, 12) || "0000");
    $("#mem-no").textContent = seq.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  $("#mem-start").addEventListener("input", updateMemNo);
  $("#mem-end").addEventListener("input", updateMemNo);
  updateMemNo();

  /* ---------- 支付动画 ---------- */

  function buildTrace(steps) {
    var trace = $("#trace");
    trace.textContent = "";
    steps.forEach(function (text) {
      var li = document.createElement("li");
      var span = document.createElement("span");
      span.textContent = text;
      li.appendChild(span);
      trace.appendChild(li);
    });
    return $$("#trace li");
  }

  function startPayment() {
    if (paying || pay.disabled || !items.length) return;
    paying = true;

    var conf = METHODS[method] || METHODS.dream;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gap = reduce ? 0 : 560;
    var barMs = reduce ? 0 : 2800;
    var code = $("#order-no").textContent.replace("NO. ", "");

    box.classList.remove("is-declined", "is-shaking");
    result.classList.remove("is-on");
    result.hidden = true;

    $("#paybox-kicker").textContent = "PAYMENT IN PROGRESS";
    $("#paybox-title").textContent = "正在支付";
    $("#paybox-via").textContent = conf.name + " · " + items.length + " 件";

    var steps = [
      "正在核对订单 " + code,
      "正在确认你还醒着",
      conf.mid,
      "正在把账单递给撒旦",
      "等待一个摇头"
    ];
    var lis = buildTrace(steps);

    layer.hidden = false;
    document.body.classList.add("is-paying");
    /* 背后那两片纸先收起来：视觉上有遮罩，键盘 / 读屏也不该再走进去 */
    var backdropMain = $(".co-main");
    var backdropTop = $(".co-top");
    if (backdropMain) backdropMain.setAttribute("inert", "");
    if (backdropTop) backdropTop.setAttribute("inert", "");
    try {
      box.focus({ preventScroll: true });
    } catch (e) {
      box.focus();
    }

    window.requestAnimationFrame(function () {
      layer.classList.add("is-open");
    });

    var bar = $("#bar");
    bar.style.transition = "none";
    bar.style.width = "0%";
    void bar.offsetWidth;
    bar.style.transition = "width " + barMs + "ms linear";
    window.requestAnimationFrame(function () {
      bar.style.width = "100%";
    });

    lis.forEach(function (li, i) {
      window.setTimeout(function () {
        li.classList.add("is-on");
      }, reduce ? 0 : 220 + i * gap);
    });

    window.setTimeout(showDecline, reduce ? 700 : barMs + 160);
  }

  function startCountdown() {
    var left = Math.round(BACK_MS / 1000);
    var count = $("#count");
    count.textContent = String(left);

    countTimer = window.setInterval(function () {
      left -= 1;
      if (left <= 0) {
        count.textContent = "0";
        window.clearInterval(countTimer);
        goHome();
        return;
      }
      count.textContent = String(left);
    }, 1000);

    /* 定时器只是兜底；正常由上面的 interval 走完 */
    returnTimer = window.setTimeout(goHome, BACK_MS + 200);
  }

  function showDecline() {
    if (leaving) return;

    $("#paybox-kicker").textContent = "DECLINED · 未扣款";
    $("#paybox-title").textContent = "支付失败";

    result.hidden = false;
    void result.offsetWidth;
    result.classList.add("is-on");

    box.classList.add("is-declined");
    void box.offsetWidth;
    box.classList.add("is-shaking");
    window.setTimeout(function () {
      box.classList.remove("is-shaking");
    }, 500);

    var goBack = $("#return");
    try {
      goBack.focus({ preventScroll: true });
    } catch (e) {
      goBack.focus();
    }

    startCountdown();
  }

  function goHome() {
    if (leaving) return;
    leaving = true;
    window.clearInterval(countTimer);
    window.clearTimeout(returnTimer);
    /* replace 不留结账页在历史里，返回时不会又落回一张空单 */
    window.location.replace("./index.html");
  }

  pay.addEventListener("click", startPayment);
  $("#return").addEventListener("click", goHome);

  /* 「看看账单」只滚过去，不动地址栏 —— 地址里的 #order 是这张单子唯一的存根，
     点一下链接就把它冲掉的话，刷新就成空单了。 */
  var jump = $(".co-check a");
  if (jump) {
    jump.addEventListener("click", function (e) {
      var receipt = document.getElementById("receipt");
      if (!receipt) return;
      e.preventDefault();
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      receipt.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }

  /* ---------- 开张 ---------- */

  paintReceipt();
  setMethod(select.value || "dream");
  updateTime();
})();
