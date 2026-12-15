/* Twin Lanterns — the three hand-drawn SVG scenes.
   Each level draws the same picture twice: variant "A" (the original) and
   variant "B" (with exactly seven changes toggled). A difference lists the
   spot(s) a player may click; moved objects accept both their old and new
   home, and carry a separate marker position for each board. */

(function () {
  'use strict';

  /* ---------- small shared drawing helpers ---------- */

  function cloud(x, y, scale, fill, opacity) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')" fill="' + fill + '" opacity="' + opacity + '">' +
      '<ellipse cx="0" cy="0" rx="52" ry="20"/><ellipse cx="-34" cy="7" rx="34" ry="15"/>' +
      '<ellipse cx="36" cy="7" rx="38" ry="16"/><ellipse cx="2" cy="-13" rx="34" ry="18"/></g>';
  }

  function gull(x, y, scale, stroke) {
    return '<path d="M-24 0 Q-12 -13 0 -1 Q12 -13 24 0" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')" ' +
      'fill="none" stroke="' + stroke + '" stroke-width="4.5" stroke-linecap="round"/>';
  }

  function waveRow(y, x0, x1, gap, stroke, opacity) {
    var d = '';
    for (var x = x0; x < x1; x += gap) {
      d += 'M' + x + ' ' + y + ' q14 -8 28 0 q14 8 28 0 ';
    }
    return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="3.5" stroke-linecap="round" opacity="' + opacity + '"/>';
  }

  function sparkle(x, y, r, fill) {
    return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + r * 0.28) + ' ' + (y - r * 0.28) + ' L' + (x + r) + ' ' + y +
      ' L' + (x + r * 0.28) + ' ' + (y + r * 0.28) + ' L' + x + ' ' + (y + r) + ' L' + (x - r * 0.28) + ' ' + (y + r * 0.28) +
      ' L' + (x - r) + ' ' + y + ' L' + (x - r * 0.28) + ' ' + (y - r * 0.28) + ' Z" fill="' + fill + '"/>';
  }

  function pineTree(x, y, scale, dark, light) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
      '<rect x="-5" y="-16" width="10" height="20" fill="#5b3a29"/>' +
      '<polygon points="0,-118 -34,-52 34,-52" fill="' + dark + '"/>' +
      '<polygon points="0,-92 -42,-18 42,-18" fill="' + light + '"/>' +
      '<polygon points="0,-58 -48,6 48,6" fill="' + dark + '"/></g>';
  }

  function paperLantern(x, y, color, rib) {
    var ribs = '';
    [-22, -11, 0, 11, 22].forEach(function (dx) {
      ribs += '<path d="M' + (x + dx) + ' ' + (y - 26) + ' Q' + (x + dx * 1.25) + ' ' + y + ' ' + (x + dx) + ' ' + (y + 26) +
        '" fill="none" stroke="' + rib + '" stroke-width="2" opacity="0.55"/>';
    });
    return '<line x1="' + x + '" y1="' + (y - 52) + '" x2="' + x + '" y2="' + (y - 30) + '" stroke="#5b4632" stroke-width="2.5"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="42" fill="' + color + '" opacity="0.20"/>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="30" ry="28" fill="' + color + '"/>' + ribs +
      '<rect x="' + (x - 11) + '" y="' + (y - 34) + '" width="22" height="8" rx="2" fill="#8a5a2b"/>' +
      '<rect x="' + (x - 11) + '" y="' + (y + 26) + '" width="22" height="8" rx="2" fill="#8a5a2b"/>' +
      '<path d="M' + x + ' ' + (y + 34) + ' l-4 18 M' + x + ' ' + (y + 34) + ' l0 20 M' + x + ' ' + (y + 34) + ' l4 18" stroke="#d99a26" stroke-width="2.5" stroke-linecap="round"/>';
  }

  function woodenCrate(x, y, size) {
    var s = size, h = size / 2;
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<rect x="' + (-h) + '" y="' + (-h) + '" width="' + s + '" height="' + s + '" rx="4" fill="#b07a45" stroke="#7c4f26" stroke-width="3"/>' +
      '<path d="M' + (-h) + ' ' + (-h) + ' L' + h + ' ' + h + ' M' + h + ' ' + (-h) + ' L' + (-h) + ' ' + h + '" stroke="#7c4f26" stroke-width="4"/>' +
      '<rect x="' + (-h) + '" y="' + (-h) + '" width="' + s + '" height="10" fill="#c98d52"/></g>';
  }

  function barrel(x, y, scale) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
      '<path d="M-20 -30 Q-27 0 -20 30 L20 30 Q27 0 20 -30 Z" fill="#96613a" stroke="#6e4423" stroke-width="3"/>' +
      '<path d="M-24 -14 L24 -14 M-25 12 L25 12" stroke="#4c4c55" stroke-width="5"/>' +
      '<ellipse cx="0" cy="-30" rx="20" ry="5" fill="#b07a45"/></g>';
  }

  /* ---------- Level 1: Harbor Dawn ---------- */

  function drawHarbor(isB, uid) {
    var stripe = isB ? '#14919b' : '#d64541';
    var sail = isB ? '#7c3aed' : '#fff3d6';
    var windowFill = isB ? '#2f3e50' : '#ffd166';
    var buoy = isB ? '#2563eb' : '#e63946';

    var stripes = '';
    for (var i = 0; i < 5; i++) {
      stripes += '<rect x="100" y="' + (196 + i * 50) + '" width="84" height="25" fill="' + (i % 2 ? '#fdf6e3' : stripe) + '"/>';
    }

    return '<svg class="scene" viewBox="0 0 800 600" role="img" aria-label="Harbor at dawn with a lighthouse and sailboat">' +
      '<defs>' +
      '<linearGradient id="sky' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#7fb6d9"/><stop offset="0.5" stop-color="#f6c177"/><stop offset="1" stop-color="#fde9c8"/></linearGradient>' +
      '<linearGradient id="sea' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2a9d8f"/><stop offset="1" stop-color="#0f4c5c"/></linearGradient>' +
      '<radialGradient id="glow' + uid + '"><stop offset="0" stop-color="#fff3b0" stop-opacity="0.95"/>' +
      '<stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="tower' + uid + '"><polygon points="112,442 124,192 160,192 172,442"/></clipPath>' +
      '</defs>' +

      '<rect width="800" height="345" fill="url(#sky' + uid + ')"/>' +
      '<circle cx="405" cy="318" r="118" fill="url(#glow' + uid + ')"/>' +
      '<circle cx="405" cy="318" r="44" fill="#fff3b0" stroke="#f4b63f" stroke-width="3"/>' +
      cloud(150, 78, 1, '#ffffff', 0.85) + cloud(640, 62, 0.8, '#ffffff', 0.75) +
      cloud(430, 130, 0.62, '#ffe8d6', 0.8) + cloud(90, 168, 0.55, '#ffe8d6', 0.7) +
      gull(482, 112, 0.9, '#33566b') + gull(618, 192, 0.75, '#33566b') +
      (isB ? '' : gull(545, 140, 1.05, '#264653')) +
      gull(255, 92, 0.6, '#4a6b7c') +

      '<path d="M0 345 L0 300 Q90 262 190 300 Q260 326 330 345 Z" fill="#5b7d6e" opacity="0.75"/>' +
      '<path d="M800 345 L800 288 Q705 252 620 296 Q555 328 500 345 Z" fill="#52796a" opacity="0.8"/>' +
      '<rect y="338" width="800" height="262" fill="url(#sea' + uid + ')"/>' +
      '<g stroke="#ffe9a8" stroke-width="5" stroke-linecap="round" opacity="0.75">' +
      '<path d="M368 362 h74 M352 388 h106 M376 416 h60 M340 448 h128 M384 482 h46"/></g>' +
      waveRow(372, 16, 300, 84, '#ffffff', 0.4) + waveRow(408, 470, 780, 84, '#ffffff', 0.35) +
      waveRow(462, 30, 250, 84, '#bfe8e2', 0.45) + waveRow(508, 500, 790, 84, '#bfe8e2', 0.4) +

      /* lighthouse on its rocks */
      '<polygon points="142,206 470,150 470,238" fill="#ffe9a8" opacity="0.16"/>' +
      '<path d="M52 452 Q90 408 142 420 Q205 408 232 452 Q200 476 140 474 Q78 476 52 452Z" fill="#6b705c"/>' +
      '<path d="M78 446 Q112 420 150 430" fill="none" stroke="#8a8f7a" stroke-width="6" stroke-linecap="round"/>' +
      '<g clip-path="url(#tower' + uid + ')"><rect x="100" y="190" width="84" height="255" fill="#fdf6e3"/>' + stripes + '</g>' +
      '<polygon points="112,442 124,192 160,192 172,442" fill="none" stroke="#8a5a44" stroke-width="3"/>' +
      '<rect x="116" y="176" width="52" height="10" rx="3" fill="#264653"/>' +
      '<rect x="126" y="140" width="32" height="38" fill="#ffd166" stroke="#264653" stroke-width="4"/>' +
      '<path d="M142 140 v38 M126 159 h32" stroke="#264653" stroke-width="3"/>' +
      '<polygon points="118,140 166,140 142,106" fill="#b3402e"/>' +
      '<circle cx="142" cy="102" r="5" fill="#264653"/>' +
      '<rect x="132" y="398" width="20" height="40" rx="9" fill="#5b3a29"/>' +
      '<rect x="133" y="316" width="18" height="24" rx="3" fill="#264653"/>' +

      /* cottage on the right shore */
      '<path d="M540 470 Q640 428 800 452 L800 520 L560 520 Q530 496 540 470Z" fill="#7d9b76"/>' +
      '<rect x="602" y="356" width="132" height="96" fill="#fff7e0" stroke="#c9a86a" stroke-width="3"/>' +
      '<polygon points="590,360 746,360 668,302" fill="#b3402e"/>' +
      '<polygon points="590,360 746,360 728,342 608,342" fill="#93331f"/>' +
      '<rect x="698" y="306" width="20" height="38" fill="#9c6644"/>' +
      '<circle cx="712" cy="292" r="9" fill="#ffffff" opacity="0.8"/><circle cx="726" cy="272" r="12" fill="#ffffff" opacity="0.6"/>' +
      '<rect x="618" y="392" width="34" height="60" rx="4" fill="#6f4e37"/>' +
      '<circle cx="645" cy="424" r="3.5" fill="#ffd166"/>' +
      (isB ? '' : '<circle cx="688" cy="398" r="34" fill="url(#glow' + uid + ')"/>') +
      '<rect x="668" y="376" width="40" height="44" rx="3" fill="' + windowFill + '" stroke="#6f4e37" stroke-width="4"/>' +
      '<path d="M688 376 v44 M668 398 h40" stroke="#6f4e37" stroke-width="3"/>' +
      '<rect x="662" y="422" width="52" height="12" rx="3" fill="#7c4f26"/>' +
      '<g fill="#e56b8c"><circle cx="672" cy="420" r="6"/><circle cx="688" cy="416" r="6"/><circle cx="704" cy="420" r="6"/></g>' +
      '<g stroke="#8a6a45" stroke-width="5" stroke-linecap="round"><path d="M566 470 v-34 M596 474 v-34 M740 470 v-34 M768 466 v-34"/>' +
      '<path d="M556 452 h52 M730 452 h48" stroke-width="4"/></g>' +

      /* the sailboat */
      '<ellipse cx="385" cy="502" rx="118" ry="12" fill="#0b3b4a" opacity="0.35"/>' +
      '<path d="M368 252 L292 466 M368 252 L492 466" stroke="#5b4632" stroke-width="2.5" opacity="0.7"/>' +
      '<polygon points="378,266 378,460 484,460" fill="' + sail + '" stroke="#c9a86a" stroke-width="3"/>' +
      '<path d="M378 320 Q430 392 484 460 M378 392 Q422 428 452 460" fill="none" stroke="#00000022" stroke-width="4"/>' +
      '<polygon points="358,288 358,460 288,460" fill="#ffffff" stroke="#c9a86a" stroke-width="3"/>' +
      '<rect x="363" y="238" width="8" height="242" rx="3" fill="#6f4e37"/>' +
      (isB ? '' : '<polygon points="371,240 410,251 371,264" fill="#e63946"/>') +
      '<path d="M278 466 L500 466 L462 506 L316 506 Z" fill="#8a4b2a"/>' +
      '<path d="M278 466 L500 466 L490 482 L290 482 Z" fill="#b3402e"/>' +
      '<circle cx="356" cy="492" r="8" fill="#ffd166" stroke="#6f4e37" stroke-width="3"/>' +
      '<circle cx="404" cy="492" r="8" fill="#ffd166" stroke="#6f4e37" stroke-width="3"/>' +

      /* little rowboat + buoy */
      '<path d="M168 500 L282 500 L256 526 L194 526 Z" fill="#2a7f8f"/>' +
      '<rect x="206" y="488" width="42" height="12" rx="4" fill="#b07a45"/>' +
      '<path d="M244 492 L292 462" stroke="#6f4e37" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="565" cy="522" rx="42" ry="9" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.55"/>' +
      '<polygon points="540,520 590,520 578,478 552,478" fill="' + buoy + '"/>' +
      '<rect x="548" y="492" width="34" height="10" fill="#ffffff" opacity="0.9"/>' +
      '<rect x="560" y="452" width="9" height="28" fill="#5b4632"/>' +
      '<polygon points="552,452 578,452 565,430" fill="' + buoy + '"/>' +

      /* foreground dock */
      '<polygon points="0,600 0,548 800,528 800,600" fill="#8a5a33"/>' +
      '<g stroke="#6e4423" stroke-width="4"><path d="M0 566 L800 546 M0 586 L800 568"/>' +
      '<path d="M110 545 L104 600 M250 542 L246 600 M400 539 L398 600 M550 535 L550 600 M690 531 L694 600"/></g>' +
      '<rect x="44" y="470" width="9" height="86" fill="#5b3a29"/>' +
      '<circle cx="48" cy="458" r="30" fill="url(#glow' + uid + ')"/>' +
      '<rect x="34" y="442" width="28" height="34" rx="5" fill="#ffd166" stroke="#5b3a29" stroke-width="4"/>' +
      '<polygon points="30,442 66,442 48,424" fill="#264653"/>' +
      barrel(112, 552, 0.95) + barrel(688, 548, 0.9) +
      (isB ? '' : woodenCrate(238, 548, 58)) +
      woodenCrate(640, 556, 44) +
      '<ellipse cx="452" cy="566" rx="34" ry="12" fill="none" stroke="#d9b380" stroke-width="6"/>' +
      '<ellipse cx="452" cy="566" rx="18" ry="6" fill="none" stroke="#c9a86a" stroke-width="5"/>' +
      '</svg>';
  }

  /* ---------- Level 2: Market Noon ---------- */

  function stallAwning(x, color) {
    var stripes = '';
    for (var i = 0; i < 7; i++) {
      var x0 = x - 12 + i * 34;
      stripes += '<polygon points="' + x0 + ',302 ' + (x0 + 17) + ',302 ' + (x0 + 26) + ',216 ' + (x0 + 9) + ',216" fill="' +
        (i % 2 ? '#fff7e0' : color) + '"/>';
    }
    var scallops = '';
    for (var j = 0; j < 7; j++) {
      scallops += '<circle cx="' + (x + 5 + j * 34) + '" cy="302" r="17" fill="' + (j % 2 ? '#fff7e0' : color) + '"/>';
    }
    return stripes + scallops +
      '<path d="M' + (x - 12) + ' 302 L' + (x + 226) + ' 302" stroke="#00000018" stroke-width="6"/>';
  }

  function stallFrame(x) {
    return '<rect x="' + (x + 6) + '" y="300" width="10" height="150" fill="#6f4e37"/>' +
      '<rect x="' + (x + 198) + '" y="300" width="10" height="150" fill="#6f4e37"/>' +
      '<rect x="' + x + '" y="404" width="214" height="20" rx="4" fill="#96613a"/>' +
      '<rect x="' + (x + 8) + '" y="424" width="198" height="96" fill="#7c4f26"/>' +
      '<g stroke="#5f3a1a" stroke-width="4"><path d="M' + (x + 58) + ' 424 v96 M' + (x + 107) + ' 424 v96 M' + (x + 156) + ' 424 v96"/></g>' +
      '<rect x="' + (x + 8) + '" y="424" width="198" height="12" fill="#8a5a33"/>';
  }

  function sittingCat(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M22 30 Q52 26 48 -6" fill="none" stroke="#2b2b30" stroke-width="10" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="14" rx="27" ry="30" fill="#2b2b30"/>' +
      '<ellipse cx="0" cy="24" rx="15" ry="19" fill="#45454e"/>' +
      '<circle cx="0" cy="-24" r="21" fill="#2b2b30"/>' +
      '<polygon points="-19,-36 -15,-56 -4,-42" fill="#2b2b30"/><polygon points="19,-36 15,-56 4,-42" fill="#2b2b30"/>' +
      '<polygon points="-16,-40 -14,-50 -7,-42" fill="#e56b8c"/><polygon points="16,-40 14,-50 7,-42" fill="#e56b8c"/>' +
      '<circle cx="-8" cy="-26" r="3.4" fill="#ffd166"/><circle cx="8" cy="-26" r="3.4" fill="#ffd166"/>' +
      '<path d="M-3 -17 q3 3 6 0" fill="none" stroke="#e56b8c" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g stroke="#cfd2d8" stroke-width="1.8" stroke-linecap="round"><path d="M-12 -18 l-13 -3 M-12 -14 l-13 2 M12 -18 l13 -3 M12 -14 l13 2"/></g>' +
      '<ellipse cx="-14" cy="42" rx="11" ry="6" fill="#2b2b30"/><ellipse cx="14" cy="42" rx="11" ry="6" fill="#2b2b30"/></g>';
  }

  function jamJar(x, y, fill) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<rect x="-15" y="-30" width="30" height="42" rx="7" fill="' + fill + '" stroke="#ffffff88" stroke-width="2"/>' +
      '<rect x="-16" y="-40" width="32" height="12" rx="4" fill="#d99a26"/>' +
      '<rect x="-9" y="-16" width="18" height="16" rx="3" fill="#fff7e0" opacity="0.92"/>' +
      '<circle cx="0" cy="-8" r="4.5" fill="' + fill + '"/></g>';
  }

  function drawMarket(isB, uid) {
    var awning = isB ? '#14919b' : '#d64541';
    var apple = isB ? '#57a639' : '#d62828';
    var sign = isB ? 'TEA' : 'PIE';

    var apples = '';
    [[-34, 0], [-12, 2], [12, 2], [34, 0], [-23, -18], [0, -20], [23, -18], [-11, -36], [12, -36]].forEach(function (p) {
      apples += '<circle cx="' + (355 + p[0]) + '" cy="' + (398 + p[1]) + '" r="14" fill="' + apple + '"/>' +
        '<path d="M' + (355 + p[0]) + ' ' + (384 + p[1]) + ' q3 -8 10 -9" fill="none" stroke="#4a7c2f" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="' + (350 + p[0]) + '" cy="' + (392 + p[1]) + '" r="4" fill="#ffffff" opacity="0.5"/>';
    });

    var windows = '';
    [70, 130, 330, 390, 590, 650].forEach(function (x) {
      windows += '<rect x="' + x + '" y="150" width="34" height="46" rx="14" fill="#eaf6fb" stroke="#b08968" stroke-width="3"/>' +
        '<path d="M' + (x + 17) + ' 150 v46" stroke="#b08968" stroke-width="2.5"/>';
    });

    var cobbles = '';
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 9; c++) {
        cobbles += '<ellipse cx="' + (48 + c * 88 + (r % 2) * 40) + '" cy="' + (540 + r * 26) + '" rx="34" ry="10" fill="#e8d5ae" opacity="0.8"/>';
      }
    }

    return '<svg class="scene" viewBox="0 0 800 600" role="img" aria-label="A sunny market square with three stalls">' +
      '<defs><linearGradient id="msky' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#a8ddf0"/><stop offset="1" stop-color="#fef3d8"/></linearGradient></defs>' +
      '<rect width="800" height="600" fill="url(#msky' + uid + ')"/>' +
      '<circle cx="88" cy="70" r="34" fill="#ffd93b" stroke="#f4b63f" stroke-width="4"/>' +
      cloud(300, 58, 0.7, '#ffffff', 0.9) + cloud(560, 44, 0.55, '#ffffff', 0.85) +
      gull(452, 84, 0.55, '#5b7d8a') +

      /* townhouses behind the stalls */
      '<rect x="18" y="118" width="210" height="210" fill="#f6d8b8"/><rect x="278" y="96" width="240" height="232" fill="#f3c6a5"/>' +
      '<rect x="548" y="118" width="234" height="210" fill="#eed9a4"/>' +
      '<polygon points="8,122 238,122 123,66" fill="#b3603f"/><polygon points="268,100 528,100 398,38" fill="#a35238"/>' +
      '<polygon points="538,122 792,122 665,66" fill="#b3603f"/>' + windows +
      '<rect x="170" y="70" width="24" height="44" fill="#9c6644"/><rect x="690" y="70" width="24" height="44" fill="#9c6644"/>' +

      /* bunting + hanging lanterns */
      '<path d="M0 96 Q400 190 800 88" fill="none" stroke="#8a6a45" stroke-width="3"/>' +
      '<g><polygon points="60,112 86,120 70,142" fill="#e56b8c"/><polygon points="180,132 206,138 192,162" fill="#2a9d8f"/>' +
      '<polygon points="300,144 326,146 314,172" fill="#f4b63f"/><polygon points="474,146 500,144 488,170" fill="#e56b8c"/>' +
      '<polygon points="594,134 620,128 608,154" fill="#2a9d8f"/><polygon points="706,112 732,104 722,130" fill="#f4b63f"/></g>' +
      paperLantern(140, 168, '#e76f51', '#b34a2e') +
      (isB ? '' : paperLantern(400, 182, '#e63946', '#a4133c')) +
      paperLantern(660, 168, '#f4a261', '#c46a2b') +

      /* the runaway purple balloon */
      (isB ? '' :
        '<path d="M725 168 Q712 205 726 238" fill="none" stroke="#7a6448" stroke-width="2.5"/>' +
        '<ellipse cx="725" cy="122" rx="34" ry="42" fill="#8b5cf6"/>' +
        '<ellipse cx="712" cy="104" rx="11" ry="18" fill="#c4b5fd" opacity="0.8"/>' +
        '<polygon points="718,164 732,164 725,176" fill="#6d28d9"/>') +

      '<rect y="512" width="800" height="88" fill="#dcc398"/>' + cobbles +

      /* left stall: bread and cheese */
      stallFrame(55) + stallAwning(55, awning) +
      '<g fill="#e0a458"><ellipse cx="150" cy="392" rx="30" ry="15"/><ellipse cx="205" cy="394" rx="27" ry="14"/><ellipse cx="178" cy="374" rx="28" ry="14"/></g>' +
      '<g stroke="#b97e35" stroke-width="3" stroke-linecap="round"><path d="M136 384 l10 8 M164 384 l10 8 M192 386 l10 8 M164 366 l10 8"/></g>' +
      '<path d="M96 404 L96 372 Q140 356 158 386 L158 404 Z" fill="#f6c453"/>' +
      '<g fill="#e0a92e"><circle cx="118" cy="388" r="7"/><circle cx="140" cy="396" r="5"/><circle cx="128" cy="376" r="4"/></g>' +
      (isB ? '' : sittingCat(105, 362)) +

      /* middle stall: apples and jam */
      stallFrame(295) + stallAwning(295, '#e9a13b') +
      '<path d="M306 404 L404 404 L394 434 L316 434 Z" fill="#96613a"/>' + apples +
      '<rect x="420" y="402" width="86" height="10" rx="3" fill="#6f4e37"/>' +
      jamJar(436, 392, '#c9184a') + (isB ? '' : jamJar(464, 392, '#7b2d8b')) + jamJar(492, 392, '#e76f51') +
      '<g fill="#f4842c"><circle cx="330" cy="452" r="15"/><circle cx="362" cy="452" r="15"/><circle cx="346" cy="430" r="15"/></g>' +
      '<g fill="#57a639"><circle cx="452" cy="452" r="15"/><circle cx="484" cy="452" r="15"/><circle cx="468" cy="430" r="15"/></g>' +

      /* right stall: flowers and the sign */
      stallFrame(535) + stallAwning(535, '#7c4d9e') +
      '<g><path d="M566 404 l7 -44 h26 l7 44Z" fill="#2a7f8f"/><path d="M620 404 l7 -44 h26 l7 44Z" fill="#b3402e"/>' +
      '<g stroke="#4a7c2f" stroke-width="3.5"><path d="M586 362 v-24 M574 362 l-10 -20 M598 362 l10 -20 M640 362 v-24 M628 362 l-10 -20 M652 362 l10 -20"/></g>' +
      '<g fill="#e56b8c"><circle cx="586" cy="332" r="11"/><circle cx="562" cy="338" r="10"/><circle cx="610" cy="338" r="10"/></g>' +
      '<g fill="#f6c453"><circle cx="640" cy="332" r="11"/><circle cx="616" cy="338" r="10"/><circle cx="664" cy="338" r="10"/></g></g>' +
      '<path d="M612 318 v14 M668 318 v14" stroke="#5b4632" stroke-width="3.5"/>' +
      '<rect x="592" y="332" width="96" height="46" rx="8" fill="#fff7e0" stroke="#8a5a2b" stroke-width="4"/>' +
      '<text x="640" y="367" text-anchor="middle" font-family="Georgia, serif" font-size="32" font-weight="bold" fill="#7c4f26" letter-spacing="4">' + sign + '</text>' +
      (isB ? sittingCat(705, 362) : '') +

      /* foreground clutter */
      woodenCrate(38, 552, 52) + woodenCrate(756, 556, 48) +
      '<g><circle cx="258" cy="556" r="24" fill="#f4842c"/><path d="M258 534 q2 -12 12 -14" fill="none" stroke="#4a7c2f" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M244 538 q-6 18 0 36 M272 538 q6 18 0 36" fill="none" stroke="#d96c1e" stroke-width="3.5"/></g>' +
      '<g><path d="M512 576 l6 -30 h30 l6 30Z" fill="#b3603f"/><circle cx="533" cy="532" r="17" fill="#4a7c2f"/>' +
      '<circle cx="518" cy="542" r="12" fill="#57a639"/><circle cx="548" cy="542" r="12" fill="#57a639"/></g>' +
      barrel(300, 560, 0.8) +
      '</svg>';
  }

  /* ---------- Level 3: Observatory Night ---------- */

  function lampPost(x, y, lit, uid) {
    return (lit ? '<circle cx="' + x + '" cy="' + (y - 58) + '" r="46" fill="url(#nglow' + uid + ')"/>' : '') +
      '<rect x="' + (x - 4) + '" y="' + (y - 44) + '" width="8" height="52" fill="#1f2937"/>' +
      '<rect x="' + (x - 14) + '" y="' + (y - 82) + '" width="28" height="40" rx="6" fill="' + (lit ? '#ffd166' : '#334155') + '" stroke="#111827" stroke-width="4"/>' +
      '<path d="M' + x + ' ' + (y - 82) + ' v40" stroke="#111827" stroke-width="3"/>' +
      '<polygon points="' + (x - 19) + ',' + (y - 82) + ' ' + (x + 19) + ',' + (y - 82) + ' ' + x + ',' + (y - 102) + '" fill="#111827"/>' +
      '<ellipse cx="' + x + '" cy="' + (y + 10) + '" rx="18" ry="5" fill="#0b1026" opacity="0.4"/>';
  }

  function drawObservatory(isB, uid) {
    var windowFill = isB ? '#1e293b' : '#ffd166';
    var tubeAngle = isB ? -14 : -40;

    var stars = '';
    for (var i = 0; i < 110; i++) {
      var sx = (i * 173 + 41) % 800;
      var sy = (i * 97 + 23) % 330;
      var sr = 1 + ((i * 7) % 3) * 0.8;
      stars += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="#ffffff" opacity="' + (0.35 + ((i * 13) % 60) / 100) + '"/>';
    }

    var constellationPts = [[352, 92], [398, 132], [446, 104], [488, 150], [532, 118]];
    var constellation = '<path d="M352 92 L398 132 L446 104 L488 150 L532 118" fill="none" stroke="#93c5fd" stroke-width="2" stroke-dasharray="5 6" opacity="0.65"/>';
    constellationPts.forEach(function (p, idx) {
      if (isB && idx === 2) return;
      constellation += sparkle(p[0], p[1], 13, '#dbeafe') + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#ffffff"/>';
    });

    var pines = pineTree(60, 478, 1.15, '#12291f', '#1b3a2a') + pineTree(128, 500, 0.85, '#12291f', '#1b3a2a') +
      pineTree(512, 470, 0.95, '#12291f', '#1b3a2a') + pineTree(580, 496, 0.7, '#12291f', '#1b3a2a') +
      pineTree(756, 512, 1.05, '#0e2119', '#173325') + pineTree(452, 492, 0.6, '#12291f', '#1b3a2a');

    var fireflies = '';
    [[150, 540], [240, 566], [620, 548], [700, 520], [420, 560], [90, 560]].forEach(function (p) {
      fireflies += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#fde68a" opacity="0.25"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#fde68a"/>';
    });

    return '<svg class="scene" viewBox="0 0 800 600" role="img" aria-label="An observatory under a starry night sky">' +
      '<defs>' +
      '<linearGradient id="nsky' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#0b1026"/><stop offset="0.65" stop-color="#1d3557"/><stop offset="1" stop-color="#355070"/></linearGradient>' +
      '<radialGradient id="nglow' + uid + '"><stop offset="0" stop-color="#ffd166" stop-opacity="0.85"/>' +
      '<stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>' +
      '<mask id="moonmask' + uid + '"><rect width="800" height="600" fill="white"/>' +
      (isB ? '<circle cx="700" cy="94" r="38" fill="black"/>' : '') + '</mask>' +
      '</defs>' +
      '<rect width="800" height="600" fill="url(#nsky' + uid + ')"/>' +
      '<ellipse cx="330" cy="150" rx="330" ry="52" fill="#ffffff" opacity="0.06" transform="rotate(-18 330 150)"/>' +
      stars + constellation +

      /* comet */
      (isB ? '' :
        '<polygon points="196,96 84,40 104,66 206,116" fill="#bae6fd" opacity="0.55"/>' +
        '<polygon points="198,102 118,58 128,74 204,114" fill="#e0f2fe" opacity="0.8"/>' +
        '<circle cx="202" cy="106" r="26" fill="url(#nglow' + uid + ')" opacity="0.7"/>' +
        '<circle cx="202" cy="106" r="11" fill="#f0f9ff"/>') +

      /* moon: full, or a crescent */
      '<circle cx="672" cy="108" r="66" fill="#fef9c3" opacity="0.14"/>' +
      '<g mask="url(#moonmask' + uid + ')"><circle cx="672" cy="108" r="42" fill="#fef3c7"/>' +
      '<circle cx="656" cy="94" r="8" fill="#fde68a"/><circle cx="686" cy="124" r="6" fill="#fde68a"/>' +
      '<circle cx="668" cy="128" r="4.5" fill="#fde68a"/></g>' +

      /* mountains and ground */
      '<path d="M0 430 L120 322 L215 402 L330 306 L445 408 L560 330 L680 416 L800 348 L800 470 L0 470Z" fill="#22344d"/>' +
      '<g fill="#e2e8f0"><polygon points="330,306 356,332 338,340 322,328 306,338"/><polygon points="120,322 142,344 126,350 112,340 100,348"/>' +
      '<polygon points="560,330 582,352 566,358 552,348 540,356"/></g>' +
      '<path d="M0 600 L0 452 Q260 408 520 442 Q690 462 800 440 L800 600Z" fill="#173325"/>' +
      '<path d="M0 600 L0 500 Q300 462 800 492 L800 600Z" fill="#12291f" opacity="0.65"/>' +

      /* winding path to the door */
      '<path d="M368 528 Q330 560 380 600 L470 600 Q420 556 404 528Z" fill="#c9b18c" opacity="0.85"/>' +
      '<g fill="#a98f66"><ellipse cx="388" cy="548" rx="17" ry="6"/><ellipse cx="402" cy="574" rx="20" ry="7"/></g>' +

      pines +

      /* the observatory */
      '<rect x="212" y="372" width="216" height="152" fill="#8d99ae"/>' +
      '<g stroke="#75839a" stroke-width="3"><path d="M212 408 h216 M212 444 h216 M212 480 h216"/>' +
      '<path d="M262 372 v36 M332 372 v36 M392 372 v36 M292 408 v36 M362 408 v36 M262 444 v36 M332 444 v36"/></g>' +
      '<rect x="200" y="360" width="240" height="16" rx="5" fill="#5b6b82"/>' +
      '<path d="M216 362 A104 104 0 0 1 424 362 Z" fill="#cbd5e1"/>' +
      '<path d="M320 258 A104 104 0 0 1 424 362 L396 362 A76 76 0 0 0 320 286Z" fill="#aebdd0"/>' +
      '<path d="M252 300 A88 88 0 0 1 320 258 M232 336 A96 96 0 0 1 286 268" fill="none" stroke="#94a7bd" stroke-width="4"/>' +
      '<polygon points="320,258 352,266 344,362 312,362" fill="#1e293b"/>' +
      /* telescope, swung to a different angle in B */
      '<g transform="rotate(' + tubeAngle + ' 330 330)">' +
      '<rect x="330" y="312" width="168" height="34" rx="14" fill="#b45309"/>' +
      '<rect x="330" y="312" width="168" height="12" rx="6" fill="#d97706"/>' +
      '<rect x="486" y="306" width="26" height="46" rx="8" fill="#92400e"/>' +
      '<circle cx="505" cy="329" r="10" fill="#bae6fd"/>' +
      '<rect x="356" y="300" width="52" height="12" rx="6" fill="#78350f"/></g>' +
      '<circle cx="330" cy="330" r="17" fill="#475569" stroke="#1e293b" stroke-width="4"/>' +
      '<path d="M330 347 L306 396 M330 347 L356 396" stroke="#334155" stroke-width="8" stroke-linecap="round"/>' +

      (isB ? '' : '<circle cx="268" cy="436" r="40" fill="url(#nglow' + uid + ')"/>') +
      '<rect x="246" y="414" width="44" height="46" rx="4" fill="' + windowFill + '" stroke="#334155" stroke-width="4"/>' +
      '<path d="M268 414 v46 M246 437 h44" stroke="#334155" stroke-width="3"/>' +
      '<circle cx="392" cy="404" r="15" fill="#ffd166" stroke="#334155" stroke-width="4"/>' +
      '<path d="M352 524 v-58 a24 24 0 0 1 48 0 v58Z" fill="#5b3a29"/>' +
      '<circle cx="390" cy="486" r="4" fill="#ffd166"/>' +
      '<rect x="344" y="524" width="64" height="10" rx="3" fill="#75839a"/>' +

      /* owl on its branch */
      '<path d="M800 300 Q730 318 668 306" fill="none" stroke="#3f2d20" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M742 310 Q724 282 700 274" fill="none" stroke="#3f2d20" stroke-width="8" stroke-linecap="round"/>' +
      '<g fill="#1b3a2a"><ellipse cx="706" cy="268" rx="26" ry="13" transform="rotate(-24 706 268)"/>' +
      '<ellipse cx="772" cy="282" rx="30" ry="14" transform="rotate(16 772 282)"/></g>' +
      '<g transform="translate(688 250)">' +
      '<ellipse cx="0" cy="34" rx="34" ry="44" fill="#8a5a33"/>' +
      '<ellipse cx="0" cy="48" rx="21" ry="30" fill="#e8cfa8"/>' +
      '<path d="M-14 34 q7 7 14 0 q7 7 14 0 M-14 52 q7 7 14 0 q7 7 14 0" fill="none" stroke="#b08968" stroke-width="3"/>' +
      '<polygon points="-30,-16 -22,-40 -8,-22" fill="#8a5a33"/><polygon points="30,-16 22,-40 8,-22" fill="#8a5a33"/>' +
      '<circle cx="0" cy="-8" r="29" fill="#a06a3b"/>' +
      '<circle cx="-13" cy="-10" r="13" fill="#f3e2c2"/><circle cx="13" cy="-10" r="13" fill="#f3e2c2"/>' +
      (isB
        ? '<path d="M-21 -10 q8 7 16 0 M5 -10 q8 7 16 0" fill="none" stroke="#3f2d20" stroke-width="3.5" stroke-linecap="round"/>'
        : '<circle cx="-13" cy="-10" r="6" fill="#1f2937"/><circle cx="13" cy="-10" r="6" fill="#1f2937"/>' +
          '<circle cx="-15" cy="-12" r="2" fill="#ffffff"/><circle cx="11" cy="-12" r="2" fill="#ffffff"/>') +
      '<polygon points="-5,2 5,2 0,11" fill="#e9a13b"/>' +
      '<path d="M-34 22 Q-44 52 -30 72 M34 22 Q44 52 30 72" fill="none" stroke="#6f4525" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M-14 78 v8 M-20 86 h12 M14 78 v8 M8 86 h12" stroke="#e9a13b" stroke-width="4" stroke-linecap="round"/></g>' +

      /* path lamps: the left one has gone out in B */
      lampPost(175, 540, !isB, uid) +
      lampPost(552, 556, true, uid) +
      fireflies +
      '<g stroke="#2d5a3d" stroke-width="3.5" stroke-linecap="round">' +
      '<path d="M96 578 l-5 -16 M104 578 l2 -18 M112 578 l7 -15 M648 584 l-5 -16 M656 584 l2 -18 M664 584 l7 -15"/></g>' +
      '</svg>';
  }

  /* ---------- the level catalogue ---------- */

  window.TWIN_LANTERNS_LEVELS = [
    {
      id: 'harbor',
      name: 'Harbor Dawn',
      par: 150,
      draw: drawHarbor,
      differences: [
        { id: 'stripes', label: 'The lighthouse stripes changed colour', spots: [[142, 300]] },
        { id: 'sail', label: 'The big sail turned purple', spots: [[420, 390]] },
        { id: 'pennant', label: 'The red pennant is gone', spots: [[388, 250]] },
        { id: 'window', label: 'The cottage window went dark', spots: [[688, 398]] },
        { id: 'gull', label: 'One gull flew away', spots: [[545, 140]] },
        { id: 'crate', label: 'A dock crate vanished', spots: [[238, 548]] },
        { id: 'buoy', label: 'The buoy turned blue', spots: [[565, 492]] }
      ]
    },
    {
      id: 'market',
      name: 'Market Noon',
      par: 150,
      draw: drawMarket,
      differences: [
        { id: 'awning', label: 'The left awning changed colour', spots: [[160, 258]] },
        { id: 'lantern', label: 'The middle lantern is missing', spots: [[400, 182]] },
        { id: 'apples', label: 'The apples turned green', spots: [[355, 382]] },
        { id: 'cat', label: 'The cat moved to the other stall', spots: [[105, 362], [705, 362]], markerA: [105, 362], markerB: [705, 362] },
        { id: 'sign', label: 'The sign now says TEA', spots: [[640, 355]] },
        { id: 'balloon', label: 'The purple balloon floated away', spots: [[725, 122]] },
        { id: 'jar', label: 'One jam jar is gone', spots: [[464, 380]] }
      ]
    },
    {
      id: 'observatory',
      name: 'Observatory Night',
      par: 165,
      draw: drawObservatory,
      differences: [
        { id: 'moon', label: 'The full moon became a crescent', spots: [[672, 108]] },
        { id: 'comet', label: 'The comet has passed', spots: [[196, 104]] },
        { id: 'star', label: 'A constellation star went out', spots: [[446, 104]] },
        { id: 'owl', label: 'The owl closed its eyes', spots: [[688, 240]] },
        { id: 'lamp', label: 'The left path lamp went out', spots: [[175, 478]] },
        { id: 'telescope', label: 'The telescope swung to a new angle', spots: [[448, 238], [478, 292]], markerA: [448, 238], markerB: [478, 292] },
        { id: 'window', label: 'The observatory window went dark', spots: [[268, 437]] }
      ]
    }
  ];
})();
