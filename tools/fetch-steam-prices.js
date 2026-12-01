// 一次性脚本：抓 83 款游戏的 Steam 国区价格，写成 book/assets/js/prices-games.js
// 不是站点运行时代码，跑完就可以不管它。
const https = require("https");
const fs = require("fs");
const path = require("path");

const root = "C:/Users/admin/Desktop/我的个人网站";
const src = fs.readFileSync(path.join(root, "assets/exp/_shared/games-data.js"), "utf8");
const ids = [];
const re = /"id":(\d+)/g;
let m;
while ((m = re.exec(src))) ids.push(m[1]);

function get(id) {
  return new Promise((resolve) => {
    const url = "https://store.steampowered.com/api/appdetails?appids=" + id +
      "&cc=cn&filters=price_overview&l=schinese";
    const req = https.get(url, { timeout: 15000 }, (res) => {
      let buf = "";
      res.setEncoding("utf8");
      res.on("data", (d) => { buf += d; });
      res.on("end", () => {
        try {
          const j = JSON.parse(buf);
          const node = j[id];
          if (!node || !node.success) return resolve(null);
          const p = node.data && node.data.price_overview;
          if (!p) return resolve({ free: true });
          resolve({
            cur: p.final / 100,
            was: p.initial / 100,
            off: p.discount_percent || 0
          });
        } catch (e) {
          resolve(null);
        }
      });
    });
    req.on("error", () => resolve(null));
    req.on("timeout", () => { req.destroy(); resolve(null); });
  });
}

(async () => {
  const out = {};
  let ok = 0, free = 0, fail = 0;
  for (let i = 0; i < ids.length; i += 1) {
    const id = ids[i];
    let r = await get(id);
    if (r === null) {
      await new Promise((s) => setTimeout(s, 2500));
      r = await get(id);
    }
    if (r === null) { fail += 1; }
    else if (r.free) { free += 1; out[id] = { free: 1 }; }
    else { ok += 1; out[id] = { p: r.cur, w: r.was, o: r.off }; }
    process.stdout.write("[" + (i + 1) + "/" + ids.length + "] " + id + " -> " + JSON.stringify(out[id] || "FAIL") + "\n");
    await new Promise((s) => setTimeout(s, 1100));
  }

  const body = "/* 游戏价格快照：Steam 国区，2026-12-01 抓取。\n" +
    "   p = 现价、w = 原价、o = 折扣百分比；free = 免费游戏。\n" +
    "   重抓方法见 prices.js 顶部注释。 */\n" +
    "window.GAME_PRICES = " + JSON.stringify(out) + ";\n";
  fs.writeFileSync(path.join(root, "book/assets/js/prices-games.js"), body, "utf8");
  console.log("\n完成：有价 " + ok + " / 免费 " + free + " / 失败 " + fail + " / 共 " + ids.length);
})();
