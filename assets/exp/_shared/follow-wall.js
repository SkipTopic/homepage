/* 关注墙（喜欢 → 07 关注）
   数据：window.FOLLOW_DATA（assets/exp/_shared/follow-data.js）
   · B 站 UP 主：头像 / 名字 / 简介 / 小电视 + 微博 / 4 条热门视频（点开在新标签页看）
   · 小红书博主：头像 / 大名字 / 粉丝数 / 简介 / 2 篇图文封面
   每次进这一页都重新洗牌（2026-11-30 站主要求）。 */
(function () {
  "use strict";

  var DATA = (window.FOLLOW_DATA || []).slice();
  var script = document.currentScript;
  var BASE = script ? new URL("./", script.src).href : "../../../assets/exp/_shared/";
  var state = { kind: "全部" };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function asset(p) {
    if (!p) return "";
    if (/^https?:/.test(p)) return p;
    return BASE + "follow/" + p;
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function fansText(n) {
    var v = Number(n);
    if (!isFinite(v) || v <= 0) return "";
    if (v >= 10000) {
      var w = v / 10000;
      return (w >= 100 ? Math.round(w) : w.toFixed(1).replace(/\.0$/, "")) + " 万";
    }
    return String(v);
  }

  function crumb(onBack) {
    var box = el("div", "ial-crumb");
    var back = el("button", null, "喜欢");
    back.type = "button";
    back.addEventListener("click", function () { if (typeof onBack === "function") onBack(); });
    box.appendChild(back);
    box.appendChild(el("i", null, "/"));
    box.appendChild(el("span", null, "关注"));
    return box;
  }

  /* ---- B 站：一条视频 ----

     2026-11-30 放弃就地内嵌。在真实域名 skiptopic.github.io 上实测
     player.bilibili.com：播放器自己请求
       api.bilibili.com/x/web-interface/wbi/view/detail → 412（风控）
       bvc.bilivideo.com/pbp/data               → CORS 拒绝
     画面只剩「下载哔哩哔哩客户端 / 进入哔哩哔哩观看」。
     412 是 B 站对第三方站点嵌入的拦截，参数改不动（referrerpolicy /
     isOutside / autoplay 全试过）。所以整张卡就是一个链接，点了开新标签。 */
  function videoTile(v) {
    var href = "https://www.bilibili.com/video/" + v.bv + "/";
    var tile = el("a", "fw-vid");
    tile.href = href;
    tile.target = "_blank";
    tile.rel = "noopener";
    tile.setAttribute("aria-label", v.title + "（在新标签页打开 B 站）");

    var shot = el("span", "fw-vid-shot");
    if (v.cover) {
      var img = document.createElement("img");
      img.src = asset(v.cover);
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      shot.appendChild(img);
    }
    shot.appendChild(el("span", "fw-vid-play", "▶"));
    tile.appendChild(shot);

    tile.appendChild(el("b", "fw-vid-t", v.title));
    tile.appendChild(el("em", "fw-vid-n",
      [v.play ? v.play + " 播放" : "", v.dm ? v.dm + " 弹幕" : ""].filter(Boolean).join(" · ")));

    /* 右上角小签只是个标记：整张卡已经是 <a>，这里不能套第二个 <a> */
    tile.appendChild(el("span", "fw-vid-open", "B站 ↗"));
    return tile;
  }

  /* ---- B 站：一张人卡 ---- */
  function biliCard(p) {
    var card = el("article", "fw-card is-bili");
    if (p.mourning) card.classList.add("is-mourning");

    var head = el("header", "fw-head");
    var face = el("div", "fw-face");
    if (p.face) {
      var im = document.createElement("img");
      im.src = asset(p.face);
      im.alt = p.name + " 头像";
      im.loading = "lazy";
      face.appendChild(im);
    }
    head.appendChild(face);

    var id = el("div", "fw-id");
    var name = el("h3", "fw-name");
    if (p.mid) {
      var link = el("a", null, p.name);
      link.href = "https://space.bilibili.com/" + p.mid;
      link.target = "_blank";
      link.rel = "noopener";
      name.appendChild(link);
    } else {
      name.textContent = p.name;
    }
    id.appendChild(name);

    var meta = [fansText(p.fans) ? fansText(p.fans) + " 粉丝" : "", p.bio ? "" : ""].filter(Boolean).join(" · ");
    if (meta) id.appendChild(el("p", "fw-fans", meta));

    if (p.bio) id.appendChild(el("p", "fw-bio", p.bio));

    var links = el("div", "fw-links");
    var tv = el("a", "fw-tv", "B站小电视");
    tv.href = p.mid ? "https://space.bilibili.com/" + p.mid : "https://www.bilibili.com/";
    tv.target = "_blank";
    tv.rel = "noopener";
    links.appendChild(tv);

    /* 微博按钮只给查证过账号的人：follow-data.js 里没有 weibo 字段就不渲染。
       2026-12-01 站主指令：有账号就直链主页，没有就删按钮，不要再退回 s.weibo.com 搜索。 */
    if (p.weibo) {
      var wb = el("a", "fw-wb", "微博");
      wb.href = p.weibo;
      wb.target = "_blank";
      wb.rel = "noopener";
      links.appendChild(wb);
    }

    id.appendChild(links);
    head.appendChild(id);
    card.appendChild(head);

    var vids = el("div", "fw-vids");
    (p.videos || []).slice(0, 4).forEach(function (v) { vids.appendChild(videoTile(v)); });
    card.appendChild(vids);
    return card;
  }

  /* ---- 小红书：一张人卡 ---- */
  function xhsCard(p) {
    var card = el("article", "fw-card is-xhs");

    var head = el("header", "fw-head");
    var face = el("div", "fw-face");
    if (p.face) {
      var im = document.createElement("img");
      im.src = asset(p.face);
      im.alt = p.name + " 头像";
      im.loading = "lazy";
      face.appendChild(im);
    }
    head.appendChild(face);

    var id = el("div", "fw-id");
    var name = el("h3", "fw-name");
    if (p.url) {
      var a = el("a", null, p.name);
      a.href = p.url;
      a.target = "_blank";
      a.rel = "noopener";
      name.appendChild(a);
    } else {
      name.textContent = p.name;
    }
    id.appendChild(name);

    var bits = [];
    if (fansText(p.fans)) bits.push(fansText(p.fans) + " 粉丝");
    if (p.likes) bits.push(fansText(p.likes) + " 获赞");
    if (p.notes) bits.push("笔记 " + p.notes);
    if (bits.length) {
      var f = el("p", "fw-fans");
      bits.forEach(function (t, i) {
        if (i) f.appendChild(el("i", null, "·"));
        f.appendChild(document.createTextNode(t));
      });
      id.appendChild(f);
    }

    if (p.bio) id.appendChild(el("p", "fw-bio", p.bio));

    if (p.redid) {
      var tag = el("a", "fw-xhs-tag", "小红书号 " + p.redid);
      tag.href = p.url || ("https://www.xiaohongshu.com/user/profile/" + p.uid);
      tag.target = "_blank";
      tag.rel = "noopener";
      id.appendChild(tag);
    }

    head.appendChild(id);
    card.appendChild(head);

    var notes = el("div", "fw-notes");
    (p.posts || []).slice(0, 2).forEach(function (n) {
      var t = el("a", "fw-note");
      /* 单篇笔记的地址带 xsec_token，会过期；桌面端还可能要求登录。
         统一落到博主主页，至少不会点出一个「笔记不存在」。 */
      t.href = p.url || n.href || "#";
      t.target = "_blank";
      t.rel = "noopener";
      if (n.cover) {
        var pic = document.createElement("img");
        pic.src = asset(n.cover);
        pic.alt = n.title || "图文";
        pic.loading = "lazy";
        pic.decoding = "async";
        t.appendChild(pic);
      }
      t.appendChild(el("span", "fw-cap", n.title || "图文"));
      notes.appendChild(t);
    });
    card.appendChild(notes);
    return card;
  }

  function render(opts) {
    opts = opts || {};
    var frag = document.createDocumentFragment();
    frag.appendChild(crumb(opts.onBack));

    var nBili = DATA.filter(function (p) { return p.kind === "bili"; }).length;
    var nXhs = DATA.filter(function (p) { return p.kind === "xhs"; }).length;

    frag.appendChild(el("p", "fw-lede",
      "在看的 " + DATA.length + " 个：B 站 " + nBili + " 位、小红书 " + nXhs + " 位。" +
      "视频点哪都在新标签页打开 B 站。每次进来顺序都不一样。"));

    var wrap = el("div", "fw-wrap");
    var list = DATA.slice();
    if (state.kind !== "全部") {
      list = list.filter(function (p) { return p.kind === state.kind; });
    }
    shuffle(list).forEach(function (p) {
      wrap.appendChild(p.kind === "xhs" ? xhsCard(p) : biliCard(p));
    });
    if (!list.length) wrap.appendChild(el("div", "fw-empty", "这里暂时没有人。"));

    frag.appendChild(wrap);
    return frag;
  }

  window.FOLLOW_WALL = {
    count: DATA.length,
    render: render,
    shuffleNow: function () { return shuffle(DATA); }
  };
})();
