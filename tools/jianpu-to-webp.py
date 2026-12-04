# -*- coding: utf-8 -*-
"""简谱图片转 WebP：谱面用无损（像素完全一致），缩略图用 q88。
用法（在仓库根目录）：
  <venv>/python _to_webp.py --check     # 只算体积，不写文件
  <venv>/python _to_webp.py             # 真正转换 + 逐张核对
"""
import os
import sys
import io
import glob
from PIL import Image, ImageChops

ROOT = os.path.dirname(os.path.abspath(__file__))
PAGE_DIRS = ["book/assets/img/jianpu/auto"]
PAGE_EXTRA = glob.glob(os.path.join(ROOT, "book/assets/img/jianpu/*.png"))
THUMB_DIRS = ["book/assets/img/jianpu/auto/thumbs"]
THUMB_EXTRA = glob.glob(os.path.join(ROOT, "book/assets/img/jianpu/thumb-*.jpg"))

CHECK = "--check" in sys.argv


def human(n):
    return "%.1fMB" % (n / 1e6)


def convert_pages(paths):
    before = after = 0
    bad = []
    for p in paths:
        im = Image.open(p)
        out = os.path.splitext(p)[0] + ".webp"
        before += os.path.getsize(p)
        if CHECK:
            b = io.BytesIO()
            im.save(b, "WEBP", lossless=True, method=6)
            after += b.tell()
            continue
        im.save(out, "WEBP", lossless=True, method=6)
        after += os.path.getsize(out)
        # 逐张核对：解码回来必须和原图每个像素一样
        back = Image.open(out).convert("RGB")
        orig = im.convert("RGB")
        if back.size != orig.size or ImageChops.difference(back, orig).getbbox() is not None:
            bad.append(p)
    return before, after, bad


def convert_thumbs(paths, q=88):
    before = after = 0
    for p in paths:
        im = Image.open(p).convert("RGB")
        out = os.path.splitext(p)[0] + ".webp"
        before += os.path.getsize(p)
        if CHECK:
            b = io.BytesIO()
            im.save(b, "WEBP", quality=q, method=6)
            after += b.tell()
            continue
        im.save(out, "WEBP", quality=q, method=6)
        after += os.path.getsize(out)
    return before, after


def main():
    pages = []
    for d in PAGE_DIRS:
        pages += sorted(glob.glob(os.path.join(ROOT, d, "*.png")))
    pages += PAGE_EXTRA
    thumbs = []
    for d in THUMB_DIRS:
        thumbs += sorted(glob.glob(os.path.join(ROOT, d, "*.jpg")))
    thumbs += THUMB_EXTRA

    print("谱面 %d 张，缩略图 %d 张%s" % (len(pages), len(thumbs), "（只算体积）" if CHECK else ""))
    pb, pa, bad = convert_pages(pages)
    tb, ta = convert_thumbs(thumbs)
    print("谱面   %s -> %s（-%.0f%%）" % (human(pb), human(pa), (1 - pa / pb) * 100))
    print("缩略图 %s -> %s（-%.0f%%）" % (human(tb), human(ta), (1 - ta / tb) * 100))
    print("合计   %s -> %s（-%.0f%%）" % (human(pb + tb), human(pa + ta), (1 - (pa + ta) / (pb + tb)) * 100))
    if bad:
        print("像素不一致 %d 张：" % len(bad))
        for p in bad[:10]:
            print("  ", p)
        sys.exit(1)
    if not CHECK:
        print("像素核对：全部一致")


if __name__ == "__main__":
    main()
