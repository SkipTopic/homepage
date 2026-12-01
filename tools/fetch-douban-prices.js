// 一次性脚本：从豆瓣拿每本书的真实定价，写成 book/assets/js/prices-books.js
// 豆瓣反爬：浏览器 UA + Referer + 1.6~2.5 秒随机间隔 + 失败退避重试；不并发。
const https = require("https");
const fs = require("fs");
const path = require("path");

const root = "C:/Users/admin/Desktop/我的个人网站";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function collectIds() {
  const files = [
    path.join(root, "book/assets/js/manga-data.js"),
    path.join(root, "assets/exp/_shared/ia-lite.js")
  ];
  const set = new Set();
  files.forEach((f) => {
    const s = fs.readFileSync(f, "utf8");
    const re = /douban\.com\/subject\/(\d+)/g;
    let m;
    while ((m = re.exec(s))) set.add(m[1]);
  });
  return [...set];
}

function get(id) {
  return new Promise((resolve) => {
    const req = https.get(
      "https://m.douban.com/rexxar/api/v2/book/" + id,
      {
        timeout: 15000,
        headers: {
          "User-Agent": UA,
          Referer: "https://m.douban.com/",
          Accept: "application/json"
        }
      },
      (res) => {
        let buf = "";
        res.setEncoding("utf8");
        res.on("data", (d) => { buf += d; });
        res.on("end", () => {
          if (res.statusCode !== 200) return resolve({ err: res.statusCode });
          try {
            const j = JSON.parse(buf);
            const raw = Array.isArray(j.price) ? j.price[0] : j.price;
            const num = parseFloat(String(raw || "").replace(/[^\d.]/g, ""));
            if (!isFinite(num) || num <= 0) return resolve({ err: "no price" });
            resolve({ price: num, name: j.title });
          } catch (e) {
            resolve({ err: "parse" });
          }
        });
      }
    );
    req.on("error", () => resolve({ err: "net" }));
    req.on("timeout", () => { req.destroy(); resolve({ err: "timeout" }); });
  });
}

const sleep = (ms) => new Promise((s) => setTimeout(s, ms));

(async () => {
  const ids = collectIds();
  const out = {};
  let ok = 0, fail = 0;

  for (let i = 0; i < ids.length; i += 1) {
    const id = ids[i];
    let r = await get(id);
    if (r.err) {
      await sleep(4000 + Math.random() * 2000);
      r = await get(id);
    }
    if (r.err) { fail += 1; }
    else { ok += 1; out[id] = Math.round(r.price * 100) / 100; }
    process.stdout.write("[" + (i + 1) + "/" + ids.length + "] " + id + " -> " +
      (r.err ? "FAIL " + r.err : "¥" + out[id]) + "\n");
    await sleep(1600 + Math.random() * 900);
  }

  const body = "/* 书籍定价：豆瓣条目「定价」字段，2026-12-01 抓取。\n" +
    "   键是豆瓣 subject id，值是人民币元；查不到的走 prices.js 里的类别档位。\n" +
    "   重抓：node tools/fetch-douban-prices.js（有随机延时，约三分钟）。 */\n" +
    "window.BOOK_PRICES = " + JSON.stringify(out) + ";\n";
  fs.writeFileSync(path.join(root, "book/assets/js/prices-books.js"), body, "utf8");
  console.log("\n完成：拿到 " + ok + " 本 / 失败 " + fail + " 本 / 共 " + ids.length);
})();
