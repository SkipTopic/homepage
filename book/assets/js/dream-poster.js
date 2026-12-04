/*
 * dream-poster.js — 《下一层梦境》海报（2026-12-04）
 * ------------------------------------------------------------
 * 「劣作 · 梦」原来是一块空白占位（点了只提示）。站主给了游戏地址，
 * 让画一张符合主题的 SVG 海报放进去，点海报进游戏。
 *
 * 海报是印刷品语言：暖纸、蓝墨、荧光粉、硬偏移；内容是一张「梦的剖面」——
 * 四层楼，床上的人把梦走成一根粉线，一直落到最底下的门。
 * SVG 内联进页面，才能用站内的霞鹜文楷和 Space Mono。
 * 依赖：works.css 里的 .dp-* 规则；由 works.js 取用。
 */
(function () {
  "use strict";

  var URL = "https://skiptopic.github.io/NextLevelDream/";

  var SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <title id="dp-title">《下一层梦境》海报：四层梦境的剖面，一根粉线从床上一直落到最底下的门。</title>
  <defs>
    <pattern id="dp-dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2.5" cy="2.5" r="1.15" fill="#14110f" opacity="0.09"/>
    </pattern>
    <pattern id="dp-dots-night" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="2.5" cy="2.5" r="1.25" fill="#faf7f0" opacity="0.10"/>
    </pattern>
    <clipPath id="dp-panel-clip">
      <rect x="0" y="340" width="900" height="660"/>
    </clipPath>
  </defs>

  <!-- 纸 -->
  <rect width="900" height="1200" fill="#faf7f0"/>
  <rect width="900" height="1200" fill="url(#dp-dots)"/>

  <!-- 报头 -->
  <g class="dp-mono" font-size="15" letter-spacing="3.4" fill="#14110f">
    <text x="54" y="56">POSTER / DREAM</text>
    <text x="846" y="56" text-anchor="end">WORKS · NO.05</text>
  </g>
  <rect x="54" y="76" width="792" height="2" fill="#14110f"/>
  <rect x="54" y="82" width="212" height="2" fill="#ff48b0"/>

  <!-- 题 -->
  <text x="54" y="116" class="dp-cn" font-size="18" fill="#142e78">《梦》· 睡梦探索 × 多层坠落</text>
  <text x="846" y="116" text-anchor="end" class="dp-mono" font-size="10" letter-spacing="2.6" fill="#6e6657">A FOUR-LAYER DREAM</text>

  <text x="60" y="274" class="dp-title" font-size="150" fill="#ff48b0">下一层梦境</text>
  <text x="54" y="268" class="dp-title" font-size="150" fill="#1d3fa0">下一层梦境</text>

  <text x="56" y="314" class="dp-mono" font-size="16" letter-spacing="6.4" fill="#14110f">NEXT LEVEL DREAM</text>
  <text x="846" y="314" text-anchor="end" class="dp-cn" font-size="16" letter-spacing="1" fill="#14110f">四层 · 坠落 · 不想醒来</text>

  <!-- 夜：梦的剖面 -->
  <g clip-path="url(#dp-panel-clip)">
    <rect x="0" y="340" width="900" height="660" fill="#1d3fa0"/>
    <rect x="0" y="340" width="900" height="660" fill="url(#dp-dots-night)"/>

    <!-- 画幅注记 -->
    <text x="54" y="374" class="dp-mono" font-size="10.5" letter-spacing="2.2" fill="#faf7f0" opacity="0.78">FIG. 04 — 梦的剖面</text>
    <text x="846" y="374" text-anchor="end" class="dp-mono" font-size="10.5" letter-spacing="2.2" fill="#faf7f0" opacity="0.78">SECTION A—A · NOT TO SCALE</text>

    <!-- 楼影：硬偏移，像套印错位 -->
    <rect x="210" y="398" width="500" height="560" fill="#0a1533"/>

    <!-- 楼层编号 / 剖面标尺 -->
    <g class="dp-mono" fill="#faf7f0" opacity="0.62">
      <text x="152" y="470" text-anchor="end" font-size="30">04</text>
      <text x="152" y="610" text-anchor="end" font-size="30">03</text>
      <text x="152" y="750" text-anchor="end" font-size="30">02</text>
      <text x="152" y="890" text-anchor="end" font-size="30">01</text>
    </g>
    <g stroke="#faf7f0" opacity="0.40" stroke-width="1.4">
      <line x1="172" y1="388" x2="172" y2="948"/>
      <line x1="160" y1="388" x2="184" y2="388"/>
      <line x1="160" y1="528" x2="184" y2="528"/>
      <line x1="160" y1="668" x2="184" y2="668"/>
      <line x1="160" y1="808" x2="184" y2="808"/>
      <line x1="160" y1="948" x2="184" y2="948"/>
    </g>

    <!-- 右侧竖排 -->
    <text transform="translate(786 668) rotate(90)" text-anchor="middle" class="dp-mono" font-size="10.5" letter-spacing="4.2" fill="#faf7f0" opacity="0.55">NEXT LEVEL DREAM — FOUR LAYERS</text>

    <!-- 楼：剖面，纸色房间，蓝墨家具 -->
    <g id="dp-building">
      <rect x="200" y="388" width="500" height="560" fill="#faf7f0" stroke="#142e78" stroke-width="5"/>
      <rect x="203" y="391" width="494" height="554" fill="url(#dp-dots)"/>

      <!-- 最底层是黑的：下一层不在纸上 -->
      <rect x="203" y="811" width="494" height="134" fill="#101f4d"/>

      <!-- 四层的地板（留出竖井口） -->
      <g stroke="#142e78" stroke-width="4">
        <line x1="200" y1="528" x2="452" y2="528"/>
        <line x1="488" y1="528" x2="700" y2="528"/>
        <line x1="200" y1="668" x2="452" y2="668"/>
        <line x1="488" y1="668" x2="700" y2="668"/>
        <line x1="200" y1="808" x2="452" y2="808"/>
        <line x1="488" y1="808" x2="700" y2="808"/>
      </g>
      <g stroke="#142e78" stroke-width="3">
        <line x1="452" y1="528" x2="452" y2="536"/>
        <line x1="488" y1="528" x2="488" y2="536"/>
        <line x1="452" y1="668" x2="452" y2="676"/>
        <line x1="488" y1="668" x2="488" y2="676"/>
        <line x1="452" y1="808" x2="452" y2="816"/>
        <line x1="488" y1="808" x2="488" y2="816"/>
      </g>

      <!-- 04 / 卧室 -->
      <g>
        <!-- 窗：夜空、粉月、星 -->
        <rect x="574" y="414" width="86" height="82" fill="#1d3fa0" stroke="#142e78" stroke-width="4"/>
        <line x1="617" y1="414" x2="617" y2="496" stroke="#142e78" stroke-width="2.4"/>
        <line x1="574" y1="455" x2="660" y2="455" stroke="#142e78" stroke-width="2.4"/>
        <circle cx="641" cy="441" r="12.5" fill="#ff48b0"/>
        <circle cx="635" cy="436" r="11.5" fill="#1d3fa0"/>
        <g stroke="#faf7f0" stroke-width="1.5" stroke-linecap="round">
          <path d="M592 429 v8 M588 433 h8"/>
          <path d="M648 474 v6 M645 477 h6"/>
        </g>
        <rect x="566" y="496" width="102" height="6" fill="#faf7f0" stroke="#142e78" stroke-width="3"/>

        <!-- 床头的小画：一只眼 -->
        <rect x="520" y="424" width="36" height="46" fill="#faf7f0" stroke="#142e78" stroke-width="3"/>
        <path d="M528 447 Q538 436 548 447 Q538 458 528 447 Z" fill="none" stroke="#142e78" stroke-width="2.4"/>
        <circle cx="538" cy="447" r="2.6" fill="#142e78"/>

        <!-- 床、枕头、毯子下的人 -->
        <rect x="236" y="456" width="9" height="70" fill="#142e78"/>
        <rect x="245" y="488" width="143" height="18" fill="#d9def2" stroke="#142e78" stroke-width="3"/>
        <line x1="253" y1="506" x2="253" y2="526" stroke="#142e78" stroke-width="3"/>
        <line x1="380" y1="506" x2="380" y2="526" stroke="#142e78" stroke-width="3"/>
        <rect x="254" y="474" width="40" height="14" rx="5" fill="#faf7f0" stroke="#142e78" stroke-width="3"/>
        <circle cx="300" cy="477" r="9" fill="#faf7f0" stroke="#142e78" stroke-width="3"/>
        <path d="M291 475 a9 9 0 0 1 18 0" fill="#142e78"/>
        <path d="M309 488 C312 470 352 468 370 488 L388 488 L388 506 L309 506 Z" fill="#d9def2" stroke="#142e78" stroke-width="3"/>

        <!-- 床头柜、4:44 -->
        <rect x="400" y="492" width="38" height="34" fill="#faf7f0" stroke="#142e78" stroke-width="3"/>
        <circle cx="419" cy="484" r="8" fill="#faf7f0" stroke="#142e78" stroke-width="2.6"/>
        <g stroke="#142e78" stroke-width="1.8" stroke-linecap="round">
          <line x1="419" y1="484" x2="419" y2="479"/>
          <line x1="419" y1="484" x2="415" y2="486"/>
        </g>
      </g>

      <!-- 03 / 走廊 -->
      <g>
        <line x1="200" y1="620" x2="700" y2="620" stroke="#142e78" stroke-width="2" opacity="0.28"/>

        <!-- 关着的门 A -->
        <rect x="248" y="562" width="66" height="106" fill="#faf7f0" stroke="#142e78" stroke-width="4"/>
        <rect x="256" y="570" width="50" height="78" fill="none" stroke="#142e78" stroke-width="2" opacity="0.6"/>
        <circle cx="306" cy="608" r="3.2" fill="#142e78"/>

        <!-- 开着的门 B：粉光 -->
        <rect x="372" y="552" width="72" height="116" fill="#ff48b0" stroke="#142e78" stroke-width="4"/>
        <path d="M372 552 L340 562 L340 668 L372 668 Z" fill="#faf7f0" stroke="#142e78" stroke-width="4" stroke-linejoin="miter"/>
        <circle cx="350" cy="608" r="3.2" fill="#142e78"/>
        <line x1="372" y1="668" x2="470" y2="668" stroke="#ff48b0" stroke-width="2.5" opacity="0.8"/>

        <!-- 关着的门 C -->
        <rect x="520" y="562" width="66" height="106" fill="#faf7f0" stroke="#142e78" stroke-width="4"/>
        <rect x="528" y="570" width="50" height="78" fill="none" stroke="#142e78" stroke-width="2" opacity="0.6"/>
        <circle cx="553" cy="582" r="8" fill="#1d3fa0" stroke="#142e78" stroke-width="2.4"/>
        <circle cx="578" cy="608" r="3.2" fill="#142e78"/>

        <!-- 吊灯 -->
        <line x1="640" y1="528" x2="640" y2="554" stroke="#142e78" stroke-width="2"/>
        <path d="M626 554 H654 L660 572 H620 Z" fill="none" stroke="#142e78" stroke-width="3"/>
        <circle cx="640" cy="578" r="4" fill="#ff48b0"/>
        <g stroke="#faf7f0" stroke-width="1.6" stroke-linecap="round" opacity="0.8">
          <line x1="632" y1="588" x2="626" y2="596"/>
          <line x1="640" y1="590" x2="640" y2="600"/>
          <line x1="648" y1="588" x2="654" y2="596"/>
        </g>
      </g>

      <!-- 02 / 楼梯 -->
      <g>
        <!-- 拱窗：另一片夜 -->
        <path d="M560 776 V726 A47 47 0 0 1 654 726 V776 Z" fill="#1d3fa0" stroke="#142e78" stroke-width="4"/>
        <line x1="607" y1="679" x2="607" y2="776" stroke="#142e78" stroke-width="2.4"/>
        <line x1="560" y1="726" x2="654" y2="726" stroke="#142e78" stroke-width="2.4"/>
        <circle cx="622" cy="731" r="7" fill="#ff48b0"/>
        <g stroke="#faf7f0" stroke-width="1.5" stroke-linecap="round">
          <path d="M584 710 v7 M580.5 713.5 h7"/>
          <path d="M636 752 v6 M633 755 h6"/>
        </g>

        <!-- 楼梯：实心踏步 -->
        <path d="M232 700 H258 V711 H284 V722 H310 V733 H336 V744 H362 V755 H388 V766 H414 V777 H440 V788 H440 V808 H232 Z" fill="#d9def2" stroke="#142e78" stroke-width="3.4" stroke-linejoin="miter"/>
        <line x1="232" y1="676" x2="440" y2="764" stroke="#142e78" stroke-width="3.4" stroke-linecap="round"/>
        <line x1="232" y1="676" x2="232" y2="700" stroke="#142e78" stroke-width="2.6"/>
        <line x1="336" y1="721" x2="336" y2="733" stroke="#142e78" stroke-width="2.6"/>
        <line x1="440" y1="764" x2="440" y2="788" stroke="#142e78" stroke-width="2.6"/>

        <!-- 楼梯下的小盆栽 -->
        <path d="M524 782 H548 L544 806 H528 Z" fill="#faf7f0" stroke="#142e78" stroke-width="2.6"/>
        <path d="M536 782 C530 766 526 762 522 756 M536 782 C536 764 540 758 544 750 M536 782 C542 770 550 766 554 762" fill="none" stroke="#142e78" stroke-width="2.4" stroke-linecap="round"/>
      </g>

      <!-- 01 / 门：这一层没有纸，只有门里的光 -->
      <g>
        <rect x="422" y="818" width="96" height="118" fill="#ff48b0" stroke="#faf7f0" stroke-width="4"/>
        <path d="M422 818 L396 828 L396 936 L422 936 Z" fill="#faf7f0" stroke="#142e78" stroke-width="4" stroke-linejoin="miter"/>
        <circle cx="408" cy="880" r="3.4" fill="#142e78"/>
        <rect x="410" y="936" width="120" height="10" fill="#d9def2" stroke="#142e78" stroke-width="2.6"/>
        <path d="M422 936 H518 L552 948 H388 Z" fill="#ff48b0" opacity="0.30"/>
        <path d="M470 883 L472.5 889.5 L479 892 L472.5 894.5 L470 901 L467.5 894.5 L461 892 L467.5 889.5 Z" fill="#faf7f0"/>
        <g fill="#faf7f0" opacity="0.9">
          <path d="M320 846 L322 851 L327 853 L322 855 L320 860 L318 855 L313 853 L318 851 Z"/>
          <path d="M610 866 L612 871 L617 873 L612 875 L610 880 L608 875 L603 873 L608 871 Z"/>
          <path d="M352 910 L353.5 914 L357.5 915.5 L353.5 917 L352 921 L350.5 917 L346.5 915.5 L350.5 914 Z"/>
        </g>
      </g>

      <!-- 粉线：从梦里出来，穿过四层 -->
      <g class="dp-thread" fill="none" stroke="#ff48b0" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="3 12">
        <path d="M300 468 C326 438 420 436 452 464 C470 480 470 504 470 528 C470 556 464 584 470 612 C476 640 470 668 470 694 C470 720 474 748 470 776 C466 796 470 812 470 822"/>
      </g>
      <circle cx="300" cy="468" r="3" fill="none" stroke="#ff48b0" stroke-width="2"/>

      <!-- 门里那一小截，换成纸色才看得见 -->
      <line class="dp-thread-light" x1="470" y1="822" x2="470" y2="888" stroke="#faf7f0" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="2 9"/>

      <!-- 坠落的人：蓝影印粉错位 -->
      <g transform="translate(4 4)" stroke="#ff48b0" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.9">
        <path d="M470 700 V722 M470 706 L452 716 M470 706 L488 698 M470 722 L460 744 M470 722 L482 742"/>
      </g>
      <g transform="translate(470 0)" fill="none" stroke="#142e78" stroke-width="6" stroke-linecap="round">
        <path d="M0 700 V722 M0 706 L-18 716 M0 706 L18 698 M0 722 L-10 744 M0 722 L12 742"/>
      </g>
      <circle cx="470" cy="691" r="7.5" fill="#142e78"/>
      <g fill="none" stroke="#142e78" stroke-width="2" stroke-linecap="round" opacity="0.45">
        <path d="M438 700 q-8 18 2 34"/>
        <path d="M446 690 q-10 22 0 42"/>
      </g>

      <!-- 边角星子 -->
      <g fill="#faf7f0" opacity="0.5">
        <circle cx="96" cy="616" r="1.6"/>
        <circle cx="82" cy="877" r="1.4"/>
        <circle cx="806" cy="515" r="1.4"/>
      </g>
    </g>

    <!-- 画幅下注 -->
    <text x="54" y="984" class="dp-cn" font-size="12.5" letter-spacing="1.4" fill="#faf7f0" opacity="0.82">四层梦境 · 一直往下</text>
    <text x="846" y="984" text-anchor="end" class="dp-mono" font-size="10" letter-spacing="2.4" fill="#ff48b0">DON'T WAKE UP</text>
  </g>

  <!-- 页脚 -->
  <rect x="0" y="1000" width="900" height="200" fill="#faf7f0"/>
  <rect x="0" y="1000" width="900" height="200" fill="url(#dp-dots)"/>
  <rect x="0" y="998" width="900" height="3" fill="#14110f"/>
  <rect x="0" y="1003" width="250" height="2" fill="#ff48b0"/>

  <!-- 条形码 -->
  <g fill="#14110f" shape-rendering="crispEdges">
    <rect x="54" y="1032" width="4" height="58"/>
    <rect x="61" y="1032" width="2" height="58"/>
    <rect x="66" y="1032" width="3" height="58"/>
    <rect x="72" y="1032" width="5" height="58"/>
    <rect x="80" y="1032" width="2" height="58"/>
    <rect x="85" y="1032" width="3" height="58"/>
    <rect x="91" y="1032" width="6" height="58"/>
    <rect x="100" y="1032" width="2" height="58"/>
    <rect x="105" y="1032" width="4" height="58"/>
    <rect x="112" y="1032" width="2" height="58"/>
    <rect x="117" y="1032" width="5" height="58"/>
    <rect x="125" y="1032" width="3" height="58"/>
    <rect x="131" y="1032" width="2" height="58"/>
    <rect x="136" y="1032" width="6" height="58"/>
    <rect x="145" y="1032" width="3" height="58"/>
  </g>
  <text x="54" y="1104" class="dp-mono" font-size="8.5" letter-spacing="1.8" fill="#6e6657">NLD—2026—004</text>

  <!-- 片名 / 版本 -->
  <text x="190" y="1048" class="dp-cn" font-size="22" font-weight="700" fill="#14110f">《梦》Next Level Dream</text>
  <text x="190" y="1074" class="dp-cn" font-size="12.5" fill="#6e6657">四层梦境探索原型 · Godot 4.7</text>
  <text x="190" y="1100" class="dp-mono" font-size="12" letter-spacing="0.6" fill="#1d3fa0">skiptopic.github.io/NextLevelDream</text>

  <!-- 进游戏的粉按钮 -->
  <g class="dp-cta">
    <rect x="637" y="1033" width="214" height="68" fill="#14110f"/>
    <rect class="dp-cta-bg" x="632" y="1028" width="214" height="68" fill="#ff48b0" stroke="#14110f" stroke-width="3"/>
    <text class="dp-cta-text dp-cn" x="739" y="1058" text-anchor="middle" font-size="21" font-weight="700" fill="#14110f">进入梦境 ↗</text>
    <text class="dp-cta-text dp-mono" x="739" y="1080" text-anchor="middle" font-size="8.5" letter-spacing="2" fill="#14110f">PLAY IN BROWSER</text>
  </g>

  <line x1="54" y1="1124" x2="846" y2="1124" stroke="#14110f" stroke-width="1" opacity="0.3"/>
  <text x="54" y="1150" class="dp-mono" font-size="9" letter-spacing="1.8" fill="#6e6657">A GAME BY SKIPTOPIC</text>
  <text x="450" y="1150" text-anchor="middle" class="dp-mono" font-size="9" letter-spacing="1.8" fill="#6e6657">2026</text>
  <text x="846" y="1150" text-anchor="end" class="dp-mono" font-size="9" letter-spacing="1.8" fill="#6e6657">POSTER NO.05 · 900 × 1200</text>
</svg>`;

  window.DREAM_POSTER = {
    url: URL,
    svg: SVG,
    alt: "《下一层梦境》海报：四层梦境的剖面"
  };
})();
