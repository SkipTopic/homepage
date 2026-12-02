/* ============================================================
   电影 / 动漫 · 逐部蓝光实价（2026-12-02 核查）
   ------------------------------------------------------------
   站主要求：电影和动漫的价格要查 eBay / Amazon / Yahoo 的真实碟价，
   不准确的不要硬编。这里只收「标准蓝光版」的实价：
     · 优先全新；全新绝版/买不到时用二手（condition: "used"）；
     · 只算商品价，不含国际运费 / 税费；
     · 外币按 2026-12-02 汇率折人民币：USD 6.67、EUR 7.75、GBP 8.85、
       HKD 0.856、AUD 4.45、JPY 0.0415；页面直接标人民币的按原价。
     · 个别作品只有限量 / 收藏版（如《我不是药神》《让子弹飞》
       《宇宙探索编辑部》），在 edition 里注明，不冒充普通版。
   没有出现在这张表里的条目，prices.js 仍走旧档位，但会带
   estimated: true，详情页标「估价」——不是冒充实价。

   键名：`movie:001` / `anime:动 08`（跟数据里的 no 一致）。
   字段：price（人民币整数）、condition（new/used）、edition、
        src（真实来源 URL）、note（哪家、什么版本、全新/二手）、
        checked（核查日期）。
   由 DSH的工作区域/merge-media-prices.js 从研究 JSON 生成。
   ============================================================ */

window.MEDIA_PRICES = {
  "movie:001": {
    "price": 111,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B004EJ2QEQ",
    "note": "Amazon US (ASIN B004EJ2QEQ)，单碟标准版蓝光，全新，有货；页面人民币价 CNY 110.96，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:002": {
    "price": 113,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B074121MFR",
    "note": "Amazon US (ASIN B074121MFR)，Blu-ray + DVD 标准版（非收藏版），全新，原价 US$29.95 折后 16.98，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:003": {
    "price": 80,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/Inception-Two-Disc-Blu-ray-Leonardo-DiCaprio/dp/B002ZG981E",
    "note": "Amazon US (ASIN B002ZG981E)，双碟 Blu-ray 标准版，全新，标价 US$11.98（90 天中位价 US$13.64），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:004": {
    "price": 52,
    "condition": "new",
    "edition": "英版",
    "src": "https://www.amazon.co.uk/dp/B001S3GDVS",
    "note": "Amazon UK (ASIN B001S3GDVS)，标准版蓝光，全新有货，页面以美元显示 US$7.76（同页新片最低价 US$9.32、二手 US$6.97），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:005": {
    "price": 277,
    "condition": "new",
    "edition": "日版",
    "src": "https://www.yesasia.com/global/rajkumar-hirani/0-aid658491-0-bpt.47-en/list.html",
    "note": "YesAsia，3 Idiots (Blu-ray) Japan Version 标准版（Region A），全新，Our Price US$41.49，7–14 天发货；美版无在售新盘，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:006": {
    "price": 126,
    "condition": "new",
    "edition": "英版",
    "src": "https://www.amazon.com/dp/B0083SABK0",
    "note": "Amazon US 在售的 2012 英版单碟标准蓝光（Region B 锁区，M+L 卖家），全新 US$18.83；美版单行本仅见二手成色 good US$14.50，故取全新，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:007": {
    "price": 127,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B07885CY3T",
    "note": "Amazon US (ASIN B07885CY3T)，迪士尼单碟标准蓝光，全新 US$18.99（28% off），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:008": {
    "price": 172,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B00UGPH2PA",
    "note": "Amazon US (ASIN B00UGPH2PA)，华纳单碟标准蓝光，全新 US$25.79（Typical price US$27.94），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:009": {
    "price": 70,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B000N6U0EC",
    "note": "Amazon US (ASIN B000N6U0EC)，索尼标准版蓝光，全新 US$10.50（List US$14.99，新片最低 US$8.49），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:010": {
    "price": 1847,
    "condition": "new",
    "edition": "限量版",
    "src": "https://buyoyo.com/buyoyo/gb/ProductDisplay.do?prrfnbr=11625137",
    "note": "buyoyo 寰购（香港正规零售），Disk Kino #2001《我不是药神》限量特别版 BD-50——该片唯一蓝光发行，无标准版；全新 HK$2158（约 US$278.4），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:011": {
    "price": 112,
    "condition": "new",
    "edition": "收藏版",
    "src": "https://www.amazon.com/Let-The-Bullets-Fly-Blu-ray/dp/B006UTDI0Y",
    "note": "Amazon US (ASIN B006UTDI0Y)，Well Go USA 双碟 Collector's Edition（含 DVD）——该片美版唯一蓝光，无单独标准版；全新 US$16.80（二手 US$6.00），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:012": {
    "price": 63,
    "condition": "used",
    "edition": "蓝光普通版",
    "src": "https://www.alibris.com/search/movies/upc/097361474342",
    "note": "Alibris 二手市场（卖家 HPB-Movies，Dallas TX），2012 年派拉蒙标准版蓝光，成色 very good，HK$73.50；该版全新已绝版，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:013": {
    "price": 90,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B015Z1IF1Y",
    "note": "Amazon US (ASIN B015Z1IF1Y)，Region Free 标准版蓝光，全新 US$13.53（标价 US$18.15，25% off），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:014": {
    "price": 60,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B007FO5PYK",
    "note": "Amazon US (ASIN B007FO5PYK)，环球 2012 标准版蓝光，全新最低价页面直接显示 CNY 60.07（二手 CNY 37.35），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:015": {
    "price": 79,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B00319ECGK",
    "note": "Amazon US (ASIN B00319ECGK)，华纳单碟标准蓝光（非三部曲/非4K），全新 US$11.89，In Stock，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:016": {
    "price": 75,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B003VD2QAU",
    "note": "Amazon US (ASIN B003VD2QAU)，单碟标准版蓝光（非加长版合集），全新 US$11.25，仅剩 1 件，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:017": {
    "price": 63,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B0033AI41G",
    "note": "Amazon US (ASIN B0033AI41G)，环球标准版蓝光，全新 US$9.39（市场价 US$14.98，37% off），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:018": {
    "price": 123,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.ebay.com/p/24046027260?iid=147301202342",
    "note": "eBay 在售单件（item 147301202342），2004 标准版蓝光，Brand New，US$18.50（不含 US$19.62 运费）；Amazon 全新仅见 US$182.99 的第三方高价，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:019": {
    "price": 87,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.ebay.com/p/12046024784?iid=186379677324",
    "note": "eBay 在售单件（item 186379677324），UPC 0794043157851 标准版蓝光（New Line/Warner），Brand New，US$13.07，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:020": {
    "price": 133,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B08T7RRPMN",
    "note": "Amazon US (ASIN B08T7RRPMN)，Criterion Collection 单碟标准版（美版标准发行，非限量），全新 US$19.98（List US$39.95，50% off），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:021": {
    "price": 93,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B00F6SHCYS",
    "note": "Amazon US (ASIN B00F6SHCYS)，Magnolia 标准版蓝光，全新 US$13.99（市场价 US$16.98，18% off），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:022": {
    "price": 116,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B07CB9BVW2",
    "note": "Amazon US (ASIN B07CB9BVW2)，Blu-ray + DVD + Digital 标准版（非 4K），全新 US$17.35，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:023": {
    "price": 95,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B00RY86HSU",
    "note": "Amazon US (ASIN B00RY86HSU)，Blu-ray + Ultraviolet 标准版，全新 US$14.18（Typical price US$15.10），2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:024": {
    "price": 133,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://store.gkids.com/products/your-name",
    "note": "GKIDS 官方商店，Your Name. [Blu-ray] 标准版（非 Steelbook/非4K），全新，原价 US$26.98 现价 US$19.99，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:025": {
    "price": 410,
    "condition": "new",
    "edition": "限量版",
    "src": "https://www.amazon.co.uk/dp/B00G5M2S0C",
    "note": "Amazon UK (ASIN B00G5M2S0C)，英版标准 Blu-ray（Import/PAL），全新有货，页面以港币显示 HKD 478.83；美版仅见限量版 HKD 330.94 及全新最低 HKD 1,392.21，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:026": {
    "price": 83,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B000Q66J1M",
    "note": "Amazon US 标准蓝光，全新；页面标价 US$12.48；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:027": {
    "price": 126,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B088B4MVZ1",
    "note": "Amazon US（GKIDS 2020 版）标准蓝光，全新，Amazon.com 自营，In Stock；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:028": {
    "price": 120,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B0041KKYEW",
    "note": "Amazon US 标准蓝光，全新；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:029": {
    "price": 87,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B004FECNIO",
    "note": "Amazon US 标准蓝光，全新，In Stock；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:030": {
    "price": 107,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B000W7GFG4",
    "note": "Amazon US 2007 标准蓝光，全新（二手最低 US$1.99）；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:031": {
    "price": 80,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B01N0Q18P0",
    "note": "Amazon US 2017 Remastered 标准蓝光，全新，第三方 RAREWAVES-IMPORTS 发货；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:032": {
    "price": 96,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B002T9H2ME",
    "note": "Amazon US 2009 标准蓝光（非 4K），全新；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:033": {
    "price": 94,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B000VS20M2",
    "note": "Amazon US The Final Cut 单碟标准蓝光，全新最低价 US$14.13；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:034": {
    "price": 169,
    "condition": "new",
    "edition": "Criterion 版",
    "src": "https://www.amazon.com/dp/B019I74IGW",
    "note": "Amazon US Criterion Collection 标准蓝光（该片美国主要蓝光版），全新，In Stock；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:035": {
    "price": 300,
    "condition": "new",
    "edition": "进口版",
    "src": "https://www.amazon.com/dp/B001BHTN90",
    "note": "Amazon US 2009 全区域进口版标准蓝光，全新；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:036": {
    "price": 95,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B0CKY22BD6",
    "note": "Amazon US Well Go USA 标准蓝光，全新最低价 US$14.27（第三方）；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:037": {
    "price": 90,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B00133KHBK",
    "note": "Amazon US 标准蓝光，全新；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:038": {
    "price": 53,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B00466H3DG",
    "note": "Amazon US 标准蓝光，全新，Amazon.com 自营，In Stock；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:039": {
    "price": 187,
    "condition": "new",
    "edition": "限量版",
    "src": "https://www.orbitdvd.com/products/journey-to-the-west-2021-w-slip",
    "note": "Orbit DVD 独家 Vinegar Syndrome 限量滑套版（未再见普通版），全新，补货中；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:040": {
    "price": 53,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B07KLCVVV9",
    "note": "Amazon US 标准蓝光，全新，In Stock（页面以 HKD 标价）；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:041": {
    "price": 715,
    "condition": "new",
    "edition": "日版",
    "src": "https://www.amazon.co.jp/dp/B07H9BKPKL",
    "note": "Amazon.co.jp STANDARD EDITION 8 枚组蓝光，全新（页面以 USD 显示）；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:042": {
    "price": 67,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B005DZ35RC",
    "note": "Amazon US 标准蓝光，全新，In Stock；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:043": {
    "price": 81,
    "condition": "new",
    "edition": "英版",
    "src": "https://www.amazon.co.uk/dp/B0DDQ7CMNL",
    "note": "Amazon UK 标准蓝光，全新，Amazon 自营，In Stock；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:044": {
    "price": 115,
    "condition": "new",
    "edition": "德国版",
    "src": "https://www.amazon.it/dp/B00NW8C1GS",
    "note": "Amazon IT 德国原版标准蓝光，全新（仅德语，无英文字幕）；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:045": {
    "price": 60,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B00AEFY9MG",
    "note": "Amazon US 标准蓝光，全新；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:046": {
    "price": 193,
    "condition": "new",
    "edition": "港版",
    "src": "https://www.yesasia.com/us/nahuel-perez-biscayart/0-aid3692586-0-bpt.47-en/list.html",
    "note": "YesAsia 港版标准蓝光，全新标价 US$28.99；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:047": {
    "price": 83,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B01LTHZVKG",
    "note": "Amazon US (ASIN B01LTHZVKG)，Blu-ray + DVD + Digital 标准版，全新 US$12.41，2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:048": {
    "price": 60,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B07WMM8J8K",
    "note": "Amazon US 标准蓝光，全新最低价 US$8.99；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:049": {
    "price": 87,
    "condition": "new",
    "edition": "蓝光普通版",
    "src": "https://www.amazon.com/dp/B014JE72Y4",
    "note": "Amazon US 2015 标准版蓝光，全新最低价 US$12.97；2026-12-02",
    "checked": "2026-12-02"
  },
  "movie:050": {
    "price": 310,
    "condition": "new",
    "edition": "英版",
    "src": "https://www.amazon.co.uk/dp/B00B3DH24U",
    "note": "Amazon UK 意大利 Uncut 版标准蓝光，全新，仅剩 4 件；2026-12-02",
    "checked": "2026-12-02"
  },
  "anime:动 02": {
    "price": 411,
    "condition": "used",
    "edition": "日版",
    "src": "https://netmall.hardoff.co.jp/product/6698764/",
    "note": "ハードオフ官方网店二手 B 级（日版 Blu-ray BOX，4 碟，第 1 季 12 集），外盒/碟有使用痕迹；全新日版为 US$201.99",
    "checked": "2026-12-02"
  },
  "anime:动 03": {
    "price": 767,
    "condition": "used",
    "edition": "蓝光套装",
    "src": "https://www.ebay.com/p/28046033288?iid=178317735382",
    "note": "eBay 二手 Very Good（物品状况「很好」；两张 DVD 有轻微划痕、两张 BD 状态良好），Funimation「Classic」标准版 4 碟完整系列；Funimation 版已绝版",
    "checked": "2026-12-02"
  },
  "anime:动 04": {
    "price": 462,
    "condition": "new",
    "edition": "英版",
    "src": "https://www.amazon.co.uk/dp/B0DLBMPJ5J",
    "note": "Part 1 £24.62（Amazon UK 全新，New from 价） + Part 2 US$36.57（Amazon UK 标准版页面显示美元价），合计约 ¥462；全 28 集",
    "checked": "2026-12-02"
  },
  "anime:动 08": {
    "price": 263,
    "condition": "new",
    "edition": "英版",
    "src": "https://www.amazon.co.uk/ODDTAXI-The-Complete-Season-Blu-ray/dp/B0FJS9Y1CW",
    "note": "Amazon UK 标准版完整季，全新，页面直接显示 CNY 262.85，仅剩 3 件",
    "checked": "2026-12-02"
  },
  "anime:动 09": {
    "price": 107,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.ebay.com/p/7046039060?iid=256939444784",
    "note": "eBay 25 周年纪念版标准蓝光（1995 剧场版），全新",
    "checked": "2026-12-02"
  },
  "anime:动 10": {
    "price": 442,
    "condition": "new",
    "edition": "英版",
    "src": "https://www.amazon.co.uk/Erased-Complete-Collection-Blu-ray/dp/B08P636NKF",
    "note": "Amazon UK 完整版（Region B），全新，仅剩 6 件",
    "checked": "2026-12-02"
  },
  "anime:动 11": {
    "price": 180,
    "condition": "used",
    "edition": "日版",
    "src": "https://www.ebay.ca/itm/123712560073",
    "note": "eBay 二手日版全 8 卷 Blu-ray 套装（ANIPLEX，vol.1-8 含全 12 集）；未找到在售的美版 Funimation 二手，故用日版完整套装实价",
    "checked": "2026-12-02"
  },
  "anime:动 12": {
    "price": 311,
    "condition": "new",
    "edition": "澳版",
    "src": "https://www.ebay.com.au/p/20051093305?iid=256348707400",
    "note": "eBay 澳版 Madman 完整系列（Region B），全新",
    "checked": "2026-12-02"
  },
  "anime:动 13": {
    "price": 233,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.amazon.com/dp/B07GQ8VXZ5",
    "note": "Amazon.com GKIDS 标准版 5 碟（TV 26 集），全新，In Stock，Amazon 自营",
    "checked": "2026-12-02"
  },
  "anime:动 14": {
    "price": 175,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.ebay.com/p/4046025740?iid=318480696766",
    "note": "eBay 剧场版 Blu-ray+DVD 组合（Funimation），全新",
    "checked": "2026-12-02"
  },
  "anime:动 15": {
    "price": 558,
    "condition": "used",
    "edition": "蓝光套装",
    "src": "https://www.ebay.com.au/p/27053063651?iid=398098502622",
    "note": "eBay 二手 Like New 标准版（非限定）完整季；限定版全新/二手约 US$90",
    "checked": "2026-12-02"
  },
  "anime:动 16": {
    "price": 167,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://store.gkids.com/collections/gkids-collection/spoken-language_english?page=2&grid_list",
    "note": "GKIDS 官方商店 Blu-ray+DVD，全新（原价 $26.98，现价 $24.99）",
    "checked": "2026-12-02"
  },
  "anime:动 17": {
    "price": 707,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://crstore-production.mobify-storefront.com/products/vivy-fluorite-eyes-song-blu-ray-816546026646.html",
    "note": "Crunchyroll Store 美版 Complete Blu-ray Set（13 集 3 碟），全新",
    "checked": "2026-12-02"
  },
  "anime:动 18": {
    "price": 200,
    "condition": "used",
    "edition": "收藏版",
    "src": "https://www.cashconverters.com.au/shop/music-tv-video/cds-dvds-blu-rays-vinyl/movies-tv-shows/blu-ray-disc/036000490465",
    "note": "澳洲 Cash Converters 二手 Collector's Edition 完整系列（Region B，原价 A$55、现价 A$45），碟面有轻微划痕、无附件；非 Aniplex 高价收藏盒",
    "checked": "2026-12-02"
  },
  "anime:动 20": {
    "price": 127,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://store.gkids.com/collections/blu-rays-and-dvds/spoken-language_english+spoken-language_japanese",
    "note": "GKIDS 官方商店 Blu-ray，全新（原价 $22.98，现价 $18.98）",
    "checked": "2026-12-02"
  },
  "anime:动 21": {
    "price": 187,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.amazon.com/gp/product/B015GKSXAC",
    "note": "Amazon.com VIZ 标准版完整系列（37 集），全新，现价 $27.99（市场价 $54.97）",
    "checked": "2026-12-02"
  },
  "anime:动 24": {
    "price": 629,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.walmart.com/c/kp/jobless-reincarnation-blu-ray",
    "note": "Part 1 US$48.74 + Part 2 US$45.49（Walmart 全新标准版），合计约 ¥629；第 1 季全 23 集",
    "checked": "2026-12-02"
  },
  "anime:动 25": {
    "price": 453,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.amazon.com/SPY-FAMILY-Season-Part-Blu-ray/dp/B0BYT48V6S",
    "note": "Part 1 US$30.99（Amazon）+ Part 2 US$37.00（Amazon），全新标准版，合计约 ¥453；第 1 季 25 集",
    "checked": "2026-12-02"
  },
  "anime:动 26": {
    "price": 387,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.ebay.com/p/23071209337?iid=298702904867",
    "note": "eBay 美版完整季 Blu-ray，全新",
    "checked": "2026-12-02"
  },
  "anime:动 27": {
    "price": 158,
    "condition": "new",
    "edition": "英版",
    "src": "https://www.amazon.co.uk/dp/B00I5I1R74",
    "note": "Amazon UK Manga UK 标准完整系列，全新 £17.80（New from £16.91），仅剩 2 件；二手 very good €135（约 ¥1046）更贵，故用全新",
    "checked": "2026-12-02"
  },
  "anime:动 28": {
    "price": 340,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://m.blu-ray.com/movies/Toradora-The-Complete-Series-Blu-ray/418018/",
    "note": "Discotek 2026 年新版完整系列（含 OVA，2 碟），Amazon US$50.99，In Stock；官方标价 $59.95",
    "checked": "2026-12-02"
  },
  "anime:动 29": {
    "price": 754,
    "condition": "new",
    "edition": "收藏版",
    "src": "https://www.ebay.com/itm/355435570550",
    "note": "eBay Sentai 美版完整收藏版（13 集+OVA），全新 US$112.99；二手 very good 报价 €135（约 ¥1046）更贵，故保留全新；Sentai 版已绝版",
    "checked": "2026-12-02"
  },
  "anime:动 30": {
    "price": 1643,
    "condition": "new",
    "edition": "日版",
    "src": "https://bushiroad.com/media/79bf9e5a14272f05",
    "note": "日版 TV Blu-ray 上巻 ¥19,800 + 下巻 ¥19,800，全新，合计 ¥39,600（约 ¥1,643）",
    "checked": "2026-12-02"
  },
  "anime:动 31": {
    "price": 307,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.ebay.com/p/22046032100",
    "note": "eBay Funimation「Season One Classic」标准版 Blu-ray，全新",
    "checked": "2026-12-02"
  },
  "anime:动 32": {
    "price": 133,
    "condition": "new",
    "edition": "蓝光套装",
    "src": "https://www.poplifeshop.com/product/invincible-the-complete-first-season-blu-ray-2021-amazon-studios-region-free-brand-new/",
    "note": "Pop Life 美版完整第一季 2 碟（Region Free），全新；非大型连锁零售商",
    "checked": "2026-12-02"
  }
};
