/* ============================================================
   阅读层 · Reader
   ------------------------------------------------------------
   站内文章（/pages/*.html）不再整页跳走 —— 那样会把 <audio> 一起销毁。
   改成盖一层全屏 iframe：父文档活着，音乐和歌词一路不断。

   只碰这一处：book 页里的文章链接。文章页本身一个字都不改。
   ============================================================ */

(function () {
  "use strict";

  var layer = null;
  var frame = null;
  var barEl = null;
  var prevTitle = "";

  /* 只在书页里接管：文章页自己打开时不重复套娃 */
  function inBook() {
    return /\/book\/(index\.html)?$/i.test(location.pathname) || /\/book\/$/i.test(location.pathname);
  }

  /* 站内文章：pages 目录下的 html */
  function isArticle(href) {
    return /(^|\/)pages\/[^?#]+\.html?($|[?#])/i.test(href);
  }

  /* ---------- 打开 ---------- */

  function openReader(href, label) {
    if (layer) return;

    var abs;
    try {
      abs = new URL(href, location.href).href;
    } catch (err) {
      window.location.href = href;
      return;
    }

    prevTitle = document.title;

    /* 阅读层 */
    layer = document.createElement("div");
    layer.className = "rd-layer";
    layer.setAttribute("data-rd", "1");

    /* 文章 */
    frame = document.createElement("iframe");
    frame.className = "rd-frame";
    frame.title = label || "文章";
    frame.setAttribute("loading", "eager");
    frame.setAttribute("allow", "same-origin");
    frame.src = abs;

    frame.addEventListener("load", function () {
      try {
        var doc = frame && frame.contentDocument;
        if (!doc) return;

        /* 文章页自带的「← 返回」带内联 onclick，在 iframe 里会 history.back()，
           变成在框里后退。把 onclick 摘掉，换成关闭阅读层。 */
        var backs = doc.querySelectorAll(".art-back");
        for (var i = 0; i < backs.length; i += 1) {
          backs[i].removeAttribute("onclick");
          backs[i].href = "javascript:void(0)";
          backs[i].addEventListener("click", function (e) {
            e.preventDefault();
            closeReader();
          });
          backs[i].textContent = "← 回到书页";
        }

        /* iOS 上框内滚动要显式开惯性 */
        doc.documentElement.style.webkitOverflowScrolling = "touch";

        var t = doc.querySelector("h1, .art-title");
        if (t && t.textContent) document.title = t.textContent.trim() + " · 跳过话题";
      } catch (err) {
        /* 跨域或结构变了都不影响主流程 */
      }
    });

    layer.appendChild(frame);

    /* 关闭条：单独挂 body，层级压在播放器之上 */
    barEl = document.createElement("div");
    barEl.className = "rd-bar";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rd-close";
    btn.textContent = "← 回到书页";
    btn.setAttribute("aria-label", "关闭文章，回到书页");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      closeReader();
    });
    barEl.appendChild(btn);

    document.body.appendChild(layer);
    document.body.appendChild(barEl);
    document.documentElement.classList.add("rd-open");

    window.requestAnimationFrame(function () {
      if (layer) layer.classList.add("is-on");
    });

    /* URL：后退能回书页，刷新就是独立文章页 */
    try {
      history.pushState({ rd: abs }, "", abs);
    } catch (err) {}

    /* 焦点给关闭按钮，键盘用户 Esc 也顺手 */
    window.setTimeout(function () {
      try { btn.focus({ preventScroll: true }); } catch (err) {}
    }, 60);
  }

  /* ---------- 关闭 ---------- */

  function closeReader() {
    if (!layer) return;

    var el = layer;
    var bar = barEl;

    layer = null;
    frame = null;
    barEl = null;

    el.classList.remove("is-on");
    document.documentElement.classList.remove("rd-open");
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);

    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 220);

    if (prevTitle) document.title = prevTitle;

    /* 我们自己 push 的那一条，退回去 */
    if (history.state && history.state.rd) {
      history.back();
    }
  }

  /* ---------- 事件 ---------- */

  document.addEventListener(
    "click",
    function (e) {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!inBook()) return;

      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      if (a.target && a.target !== "_self") return;

      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^javascript:/i.test(href)) return;
      if (!isArticle(href)) return;

      e.preventDefault();
      openReader(href, (a.textContent || "").trim());
    },
    false
  );

  document.addEventListener("keydown", function (e) {
    if (layer && e.key === "Escape") {
      e.preventDefault();
      closeReader();
    }
  });

  /* 浏览器后退：如果退掉的是我们 push 的那条，把层收掉 */
  window.addEventListener("popstate", function () {
    if (!layer) return;
    if (history.state && history.state.rd) return; // 还在文章上
    closeReader();
  });
})();
