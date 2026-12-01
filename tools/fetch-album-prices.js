// 一次性脚本：用 iTunes 公开搜索接口查专辑价（美元），按汇率折成人民币整数，
// 写成 book/assets/js/prices-albums.js
// 说明：中国区 iTunes 是订阅制、不卖数字专辑（搜出来是 0 条），所以统一查美国区。
//      没查到的（中日韩专辑居多）留给 prices.js 按介质/曲目数估。
const https = require("https");
const fs = require("fs");
const path = require("path");

const root = "C:/Users/admin/Desktop/我的个人网站";
const RATE = 6.6525; // USD -> CNY，2026-11-30 的中间价
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// 从 albums-data.js 里取条目（文件本身就是 window.ALBUM_DATA = [...]）
function loadAlbums() {
  const s = fs.readFileSync(path.join(root, "assets/exp/_shared/albums-data.js"), "utf8");
  const start = s.indexOf("[");
  const end = s.lastIndexOf("]");
  return JSON.parse(s.slice(start, end + 1));
}

function norm(x) {
  return String(x || "").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5\u3040-\u30ff]/g, "");
}

function get(url) {
  return new Promise((resolve) => {
    const req = https.get(url, { timeout: 20000, headers: { "User-Agent": UA } }, (res) => {
      let buf = "";
      res.setEncoding("utf8");
      res.on("data", (d) => { buf += d; });
      res.on("end", () => {
        if (res.statusCode !== 200) return resolve({ err: res.statusCode });
        try { resolve({ json: JSON.parse(buf) }); } catch (e) { resolve({ err: "parse" }); }
      });
    });
    req.on("error", () => resolve({ err: "net" }));
    req.on("timeout", () => { req.destroy(); resolve({ err: "timeout" }); });
  });
}

const sleep = (ms) => new Promise((s) => setTimeout(s, ms));

function pick(album, results) {
  const q = norm(album.title);
  const ar = norm((album.artists || [])[0]);
  if (q.length < 2) return null;
  let best = null;
  let bestScore = 0;
  results.forEach((r) => {
    const t = norm(r.collectionName);
    const ra = norm(r.artistName);
    let score = 0;
    if (t === q) score = 3;
    else if (q.length >= 4 && (t.indexOf(q) >= 0 || q.indexOf(t) >= 0)) score = 2;
    if (ar && ra && (ra.indexOf(ar) >= 0 || ar.indexOf(ra) >= 0)) score += 1;
    if (score > bestScore) { bestScore = score; best = r; }
  });
  return bestScore >= 2 ? best : null;
}

(async () => {
  const albums = loadAlbums();
  const out = {};
  let hit = 0, miss = 0, fail = 0;

  for (let i = 0; i < albums.length; i += 1) {
    const a = albums[i];
    const term = ((a.artists || [])[0] || "") + " " + a.title;
    const url = "https://itunes.apple.com/search?term=" + encodeURIComponent(term) +
      "&entity=album&country=us&limit=5";

    let r = await get(url);
    if (r.err) {
      await sleep(12000);
      r = await get(url);
    }

    if (r.err) {
      fail += 1;
    } else {
      const best = pick(a, r.json.results || []);
      if (best && best.collectionPrice > 0) {
        out[a.no] = Math.round(best.collectionPrice * RATE);
        hit += 1;
      } else {
        miss += 1;
      }
    }
    process.stdout.write("[" + (i + 1) + "/" + albums.length + "] " + a.no + " " +
      a.title.slice(0, 18) + " -> " + (out[a.no] ? "¥" + out[a.no] : (r.err ? "FAIL " + r.err : "-")) + "\n");
    await sleep(1300 + Math.random() * 700);
  }

  const body = "/* 专辑价：iTunes 美国区 collectionPrice（USD）× " + RATE + " 折人民币取整，" +
    "2026-12-01 抓取。\n   键是专辑的 no；没查到的走 prices.js 的估价。重抓：node tools/fetch-album-prices.js */\n" +
    "window.ALBUM_PRICES = " + JSON.stringify(out) + ";\n";
  fs.writeFileSync(path.join(root, "book/assets/js/prices-albums.js"), body, "utf8");
  console.log("\n完成：查到 " + hit + " / 没查到 " + miss + " / 失败 " + fail + " / 共 " + albums.length);
})();
