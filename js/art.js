/* Inline SVG artwork: scenes, props, theme cards, stickers, choice icons. No external images. */
(function () {
  "use strict";

  function svg(inner, vb) {
    return '<svg viewBox="' + (vb || "0 0 400 250") + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }

  /* ---------- characters ---------- */
  // mood: happy, neutral, tired, stuffed, worried, excited, annoyed, sad, wink
  function face(mood, skin) {
    var eyes = '<circle cx="-8" cy="-4" r="2.6" fill="#222"/><circle cx="8" cy="-4" r="2.6" fill="#222"/>';
    var brows = "";
    var mouth = '<path d="M-6 7 Q0 12 6 7" stroke="#7a2e2e" stroke-width="2" fill="none" stroke-linecap="round"/>';
    if (mood === "happy" || mood === "excited") {
      mouth = '<path d="M-8 5 Q0 15 8 5 Z" fill="#7a2e2e"/>';
    } else if (mood === "tired") {
      eyes = '<path d="M-11 -4 Q-8 -1 -5 -4" stroke="#222" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M5 -4 Q8 -1 11 -4" stroke="#222" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      mouth = '<ellipse cx="0" cy="9" rx="4" ry="5" fill="#7a2e2e"/>';
    } else if (mood === "stuffed") {
      eyes = '<path d="M-11 -5 Q-8 -8 -5 -5" stroke="#222" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M5 -5 Q8 -8 11 -5" stroke="#222" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M-6 8 Q0 5 6 8" stroke="#7a2e2e" stroke-width="2" fill="none" stroke-linecap="round"/>';
      return eyes + mouth + '<ellipse cx="-13" cy="4" rx="4" ry="2.5" fill="#ff8a80" opacity=".7"/><ellipse cx="13" cy="4" rx="4" ry="2.5" fill="#ff8a80" opacity=".7"/><ellipse cx="0" cy="12" rx="7" ry="5" fill="' + skin + '" stroke="#0002" />';
    } else if (mood === "worried") {
      brows = '<path d="M-12 -10 L-5 -8" stroke="#3b2a1a" stroke-width="2" stroke-linecap="round"/><path d="M12 -10 L5 -8" stroke="#3b2a1a" stroke-width="2" stroke-linecap="round"/>';
      mouth = '<path d="M-6 9 Q0 5 6 9" stroke="#7a2e2e" stroke-width="2" fill="none" stroke-linecap="round"/>';
    } else if (mood === "annoyed") {
      brows = '<path d="M-12 -11 L-5 -8" stroke="#3b2a1a" stroke-width="2" stroke-linecap="round"/><path d="M12 -11 L5 -8" stroke="#3b2a1a" stroke-width="2" stroke-linecap="round"/>';
      mouth = '<path d="M-6 8 L6 8" stroke="#7a2e2e" stroke-width="2" stroke-linecap="round"/>';
    } else if (mood === "sad") {
      mouth = '<path d="M-6 10 Q0 5 6 10" stroke="#7a2e2e" stroke-width="2" fill="none" stroke-linecap="round"/>';
    } else if (mood === "neutral") {
      mouth = '<path d="M-5 8 L5 8" stroke="#7a2e2e" stroke-width="2" stroke-linecap="round"/>';
    } else if (mood === "wink") {
      eyes = '<circle cx="-8" cy="-4" r="2.6" fill="#222"/><path d="M5 -4 Q8 -1 11 -4" stroke="#222" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M-7 6 Q0 13 7 6" stroke="#7a2e2e" stroke-width="2" fill="none" stroke-linecap="round"/>';
    }
    return brows + eyes + mouth;
  }

  function hairShape(style, color) {
    if (style === "long") return '<path d="M-24 -4 Q-26 -30 0 -30 Q26 -30 24 -4 L26 26 L16 26 L17 -12 Q0 -22 -17 -12 L-16 26 L-26 26 Z" fill="' + color + '"/>';
    if (style === "curly") return '<g fill="' + color + '"><circle cx="-16" cy="-18" r="10"/><circle cx="-5" cy="-25" r="11"/><circle cx="8" cy="-24" r="10"/><circle cx="17" cy="-16" r="9"/><circle cx="-22" cy="-8" r="8"/><circle cx="22" cy="-7" r="8"/></g>';
    if (style === "bun") return '<circle cx="0" cy="-30" r="8" fill="' + color + '"/><path d="M-23 -2 Q-24 -28 0 -28 Q24 -28 23 -2 Q14 -18 0 -18 Q-14 -18 -23 -2Z" fill="' + color + '"/>';
    if (style === "cap") return "";
    if (style === "helmet") return "";
    return '<path d="M-23 -3 Q-25 -28 0 -28 Q25 -28 23 -3 Q18 -14 10 -16 Q4 -8 -8 -12 Q-16 -10 -23 -3Z" fill="' + color + '"/>';
  }

  // Bust of a person. o: {skin, hair, style, shirt, mood, extra}
  function person(x, y, s, o) {
    o = o || {};
    var skin = o.skin || "#f1c27d";
    var hair = o.hair || "#3b2a1a";
    var style = o.style || "short";
    var shirt = o.shirt || "#3f7cff";
    var out = '<g transform="translate(' + x + " " + y + ") scale(" + (s || 1) + ')">';
    out += '<path d="M-40 70 Q-38 30 0 28 Q38 30 40 70 Z" fill="' + shirt + '"/>';
    if (style === "long") out += hairShape("long", hair);
    out += '<rect x="-7" y="14" width="14" height="18" fill="' + skin + '"/>';
    out += '<circle cx="-23" cy="0" r="5" fill="' + skin + '"/><circle cx="23" cy="0" r="5" fill="' + skin + '"/>';
    out += '<ellipse cx="0" cy="0" rx="23" ry="25" fill="' + skin + '"/>';
    if (style !== "long") out += hairShape(style, hair);
    if (style === "cap") {
      var cc = o.capColor || shirt;
      out += '<path d="M-24 -4 Q-24 -30 0 -30 Q24 -30 24 -4 Z" fill="' + cc + '"/><path d="M-2 -8 L34 -6 Q36 -1 30 0 L-2 0 Z" fill="' + cc + '"/><path d="M-24 -4 Q0 -10 24 -4" stroke="#0003" stroke-width="2" fill="none"/>';
    }
    if (style === "helmet") {
      var hc = o.capColor || shirt;
      out += '<path d="M-26 4 Q-28 -32 0 -32 Q28 -32 26 4 L22 4 Q22 -8 0 -8 Q-22 -8 -22 4 Z" fill="' + hc + '"/><rect x="-3" y="-32" width="6" height="22" fill="#fff" opacity=".8"/><path d="M-22 2 L22 2" stroke="#ddd" stroke-width="3"/>';
    }
    out += face(o.mood || "happy", skin);
    if (o.glasses) out += '<g fill="none" stroke="#222" stroke-width="1.8"><circle cx="-8" cy="-4" r="6.5"/><circle cx="8" cy="-4" r="6.5"/><path d="M-1.5 -4 L1.5 -4"/></g>';
    if (o.extra) out += o.extra;
    out += "</g>";
    return out;
  }

  function bubble(x, y, w, h, text, tail) {
    var lines = Array.isArray(text) ? text : [text];
    var out = '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14" fill="#fff" stroke="#2b2b3a" stroke-width="2.5"/>';
    if (tail === "left") out += '<path d="M' + (x + 22) + " " + (y + h - 1) + " L" + (x + 8) + " " + (y + h + 20) + " L" + (x + 44) + " " + (y + h - 1) + ' Z" fill="#fff" stroke="#2b2b3a" stroke-width="2.5"/><path d="M' + (x + 23) + " " + (y + h - 2) + " L" + (x + 42) + " " + (y + h - 2) + '" stroke="#fff" stroke-width="3"/>';
    else if (tail === "right") out += '<path d="M' + (x + w - 22) + " " + (y + h - 1) + " L" + (x + w - 8) + " " + (y + h + 20) + " L" + (x + w - 44) + " " + (y + h - 1) + ' Z" fill="#fff" stroke="#2b2b3a" stroke-width="2.5"/><path d="M' + (x + w - 23) + " " + (y + h - 2) + " L" + (x + w - 42) + " " + (y + h - 2) + '" stroke="#fff" stroke-width="3"/>';
    else if (tail === "down") out += '<path d="M' + (x + w / 2 - 10) + " " + (y + h - 1) + " L" + (x + w / 2) + " " + (y + h + 18) + " L" + (x + w / 2 + 10) + " " + (y + h - 1) + ' Z" fill="#fff" stroke="#2b2b3a" stroke-width="2.5"/><path d="M' + (x + w / 2 - 9) + " " + (y + h - 2) + " L" + (x + w / 2 + 9) + " " + (y + h - 2) + '" stroke="#fff" stroke-width="3"/>';
    var fs = lines.length > 2 ? 15 : 17;
    var startY = y + h / 2 - ((lines.length - 1) * (fs + 3)) / 2 + fs / 3;
    for (var i = 0; i < lines.length; i++) {
      out += '<text x="' + (x + w / 2) + '" y="' + (startY + i * (fs + 3)) + '" text-anchor="middle" font-family="Nunito, Segoe UI, Arial, sans-serif" font-weight="800" font-size="' + fs + '" fill="#22223a">' + esc(lines[i]) + "</text>";
    }
    return out + "</g>";
  }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function clock(x, y, r, h, m) {
    var ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    function hand(a, len, w, c) {
      var rad = (a - 90) * Math.PI / 180;
      return '<line x1="' + x + '" y1="' + y + '" x2="' + (x + Math.cos(rad) * len).toFixed(1) + '" y2="' + (y + Math.sin(rad) * len).toFixed(1) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    }
    var ticks = "";
    for (var i = 0; i < 12; i++) {
      var a = (i * 30 - 90) * Math.PI / 180;
      ticks += '<circle cx="' + (x + Math.cos(a) * (r - 5)).toFixed(1) + '" cy="' + (y + Math.sin(a) * (r - 5)).toFixed(1) + '" r="1.5" fill="#555"/>';
    }
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 3) + '" fill="#3b3b55"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/>' + ticks + hand(ha, r * 0.5, 3.5, "#222") + hand(ma, r * 0.75, 2.5, "#e53935") + '<circle cx="' + x + '" cy="' + y + '" r="2.5" fill="#222"/>';
  }

  /* ---------- props ---------- */
  var P = {};
  P.pancakes = function () { return '<ellipse cx="0" cy="8" rx="34" ry="9" fill="#fff" stroke="#ccc"/><g><ellipse cx="0" cy="4" rx="26" ry="7" fill="#d99a4e"/><rect x="-26" y="-3" width="52" height="7" fill="#e8ad60"/><ellipse cx="0" cy="-3" rx="26" ry="7" fill="#f0bd74"/><rect x="-26" y="-10" width="52" height="7" fill="#e0a156"/><ellipse cx="0" cy="-10" rx="26" ry="7" fill="#f3c480"/><rect x="-7" y="-18" width="14" height="7" rx="2" fill="#ffe082"/><path d="M-12 -12 Q-6 0 0 -8 Q8 2 14 -10" stroke="#b06a1e" stroke-width="3" fill="none" opacity=".6"/></g>'; };
  P.waffle = function () { var g = '<g transform="rotate(-8)">'; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) g += '<rect x="' + (-26 + i * 13) + '" y="' + (-26 + j * 13) + '" width="11" height="11" rx="2" fill="' + ((i + j) % 2 ? "#e0a040" : "#f2c063") + '"/>'; return g + '<rect x="-28" y="-28" width="56" height="56" rx="8" fill="none" stroke="#c98a2e" stroke-width="4"/></g><rect x="-6" y="-12" width="12" height="8" rx="2" fill="#ffe082"/>'; };
  P.pizza = function () { return '<path d="M0 -34 L26 30 Q0 40 -26 30 Z" fill="#f6c453" stroke="#d18b2c" stroke-width="3"/><path d="M-26 30 Q0 40 26 30" stroke="#b5701d" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-6" cy="0" r="5" fill="#d8432f"/><circle cx="8" cy="12" r="5" fill="#d8432f"/><circle cx="2" cy="22" r="4.5" fill="#d8432f"/><circle cx="6" cy="-14" r="4" fill="#d8432f"/>'; };
  P.pasta = function () { return '<ellipse cx="0" cy="6" rx="36" ry="12" fill="#fff" stroke="#ccc"/><ellipse cx="0" cy="0" rx="28" ry="9" fill="#f3d27a"/><path d="M-22 -2 Q-10 -10 0 -2 Q10 -10 22 -2" stroke="#e8bd55" stroke-width="3" fill="none"/><circle cx="0" cy="-4" r="12" fill="#d8432f"/><circle cx="-4" cy="-6" r="2" fill="#fff" opacity=".7"/><path d="M4 -14 Q8 -20 2 -24" stroke="#6fbf4a" stroke-width="3" fill="none"/>'; };
  P.salad = function () { return '<path d="M-32 -4 Q0 30 32 -4 Z" fill="#e8f5e9" stroke="#66bb6a" stroke-width="3"/><circle cx="-14" cy="-8" r="9" fill="#66bb6a"/><circle cx="0" cy="-12" r="10" fill="#81c784"/><circle cx="14" cy="-8" r="9" fill="#4caf50"/><circle cx="-4" cy="-6" r="4" fill="#ef5350"/><circle cx="9" cy="-4" r="4" fill="#ef5350"/>'; };
  P.burger = function () { return '<path d="M-30 -6 Q-30 -28 0 -28 Q30 -28 30 -6 Z" fill="#e8a852"/><circle cx="-12" cy="-16" r="1.8" fill="#fff3d0"/><circle cx="0" cy="-20" r="1.8" fill="#fff3d0"/><circle cx="12" cy="-15" r="1.8" fill="#fff3d0"/><rect x="-32" y="-7" width="64" height="6" rx="3" fill="#66bb6a"/><rect x="-31" y="-1" width="62" height="8" rx="3" fill="#6d3b1f"/><rect x="-32" y="7" width="64" height="5" rx="2" fill="#ffca28"/><path d="M-30 12 L30 12 Q30 26 0 26 Q-30 26 -30 12Z" fill="#e0a050"/>'; };
  P.fries = function () { return '<g fill="#ffd54f" stroke="#e0a800" stroke-width="1.5"><rect x="-16" y="-34" width="7" height="30" rx="2"/><rect x="-7" y="-40" width="7" height="36" rx="2"/><rect x="2" y="-36" width="7" height="32" rx="2"/><rect x="10" y="-32" width="7" height="28" rx="2"/></g><path d="M-22 -14 L22 -14 L17 22 L-17 22 Z" fill="#e53935"/><path d="M-12 -14 L-9 22 M0 -14 L0 22 M12 -14 L9 22" stroke="#ffcdd2" stroke-width="3"/>'; };
  P.soda = function () { return '<path d="M-16 -22 L16 -22 L12 28 L-12 28 Z" fill="#e3f2fd" stroke="#90caf9" stroke-width="2"/><path d="M-14 -8 L14 -8 L12 26 L-12 26 Z" fill="#8d4b2a" opacity=".85"/><rect x="-18" y="-26" width="36" height="6" rx="2" fill="#ef5350"/><line x1="4" y1="-24" x2="12" y2="-46" stroke="#ef5350" stroke-width="4" stroke-linecap="round"/><rect x="-11" y="2" width="8" height="8" rx="1" fill="#fff" opacity=".6"/>'; };
  P.coffee = function () { return '<path d="M-20 -16 L20 -16 L16 22 Q0 28 -16 22 Z" fill="#fff" stroke="#bbb" stroke-width="2"/><path d="M20 -10 Q34 -8 30 4 Q27 12 17 10" fill="none" stroke="#bbb" stroke-width="4"/><ellipse cx="0" cy="-16" rx="20" ry="5" fill="#6d4c41"/><path d="M-6 -26 Q-10 -34 -4 -40 M6 -26 Q2 -34 8 -40" stroke="#bbb" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; };
  P.eggs = function () { return '<ellipse cx="0" cy="4" rx="36" ry="12" fill="#fff" stroke="#ccc"/><ellipse cx="-12" cy="0" rx="13" ry="8" fill="#fffdf5" stroke="#eee"/><ellipse cx="12" cy="2" rx="13" ry="8" fill="#fffdf5" stroke="#eee"/><circle cx="-12" cy="0" r="5" fill="#ffb300"/><circle cx="12" cy="2" r="5" fill="#ffb300"/><rect x="-4" y="6" width="22" height="5" rx="2" fill="#b5651d" transform="rotate(-10)"/>'; };
  P.icecream = function () { return '<path d="M-16 0 L16 0 L0 40 Z" fill="#e0a860"/><circle cx="0" cy="-10" r="17" fill="#f8bbd0"/><circle cx="-10" cy="-2" r="10" fill="#f48fb1"/><circle cx="10" cy="-2" r="10" fill="#f48fb1"/><circle cx="3" cy="-26" r="4" fill="#e53935"/>'; };
  P.cash = function (label) { return '<g transform="rotate(-6)"><rect x="-40" y="-20" width="80" height="40" rx="4" fill="#7cb342" stroke="#33691e" stroke-width="2.5"/><rect x="-34" y="-14" width="68" height="28" rx="2" fill="none" stroke="#dcedc8" stroke-width="2"/><circle cx="0" cy="0" r="11" fill="#aed581"/><text x="0" y="6" text-anchor="middle" font-family="Arial" font-weight="900" font-size="16" fill="#1b5e20">' + esc(label || "$") + "</text></g>"; };
  P.wallet = function () { return '<rect x="-36" y="-24" width="72" height="48" rx="7" fill="#795548" stroke="#4e342e" stroke-width="2.5"/><path d="M-36 -8 L36 -8" stroke="#5d4037" stroke-width="2"/><rect x="14" y="-4" width="24" height="16" rx="4" fill="#6d4c41" stroke="#4e342e" stroke-width="2"/><circle cx="26" cy="4" r="3" fill="#ffd54f"/>'; };
  P.controller = function () { return '<path d="M-40 -6 Q-44 22 -30 26 Q-20 28 -14 12 L14 12 Q20 28 30 26 Q44 22 40 -6 Q36 -24 18 -20 L-18 -20 Q-36 -24 -40 -6Z" fill="#5c6bc0" stroke="#303f9f" stroke-width="2.5"/><path d="M-28 -6 h16 M-20 -14 v16" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="20" cy="-9" r="4" fill="#ffca28"/><circle cx="28" cy="-1" r="4" fill="#ef5350"/><circle cx="12" cy="-1" r="4" fill="#66bb6a"/><circle cx="20" cy="7" r="4" fill="#42a5f5"/>'; };
  P.star = function () { return '<path d="M0 -26 L7.6 -8.4 L26.6 -8 L11.8 4 L17.6 22.4 L0 12 L-17.6 22.4 L-11.8 4 L-26.6 -8 L-7.6 -8.4 Z" fill="#ffca28" stroke="#f9a825" stroke-width="2.5" stroke-linejoin="round"/>'; };
  P.key = function (c) { c = c || "#ffca28"; return '<g transform="rotate(-30)"><circle cx="-18" cy="0" r="12" fill="none" stroke="' + c + '" stroke-width="7"/><rect x="-8" y="-4" width="44" height="8" fill="' + c + '"/><rect x="24" y="4" width="7" height="10" fill="' + c + '"/><rect x="12" y="4" width="7" height="7" fill="' + c + '"/></g>'; };
  P.gem = function () { return '<path d="M-22 -10 L-12 -24 L12 -24 L22 -10 L0 26 Z" fill="#ab47bc" stroke="#6a1b9a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-22 -10 L22 -10 M-12 -24 L-6 -10 L0 26 L6 -10 L12 -24" stroke="#e1bee7" stroke-width="2" fill="none"/>'; };
  P.coin = function () { return '<circle cx="0" cy="0" r="22" fill="#ffca28" stroke="#f9a825" stroke-width="3"/><circle cx="0" cy="0" r="15" fill="none" stroke="#ffe082" stroke-width="2"/><text x="0" y="7" text-anchor="middle" font-family="Arial" font-weight="900" font-size="20" fill="#b7791f">★</text>'; };
  P.heart = function () { return '<path d="M0 22 C-30 2 -24 -22 -10 -22 C-3 -22 0 -16 0 -14 C0 -16 3 -22 10 -22 C24 -22 30 2 0 22Z" fill="#ef5350" stroke="#c62828" stroke-width="2"/>'; };
  P.shield = function () { return '<path d="M0 -28 L24 -18 Q24 10 0 28 Q-24 10 -24 -18 Z" fill="#42a5f5" stroke="#1565c0" stroke-width="3" stroke-linejoin="round"/><path d="M0 -20 L16 -13 Q16 6 0 19 Z" fill="#64b5f6"/><path d="M-10 0 L-3 8 L11 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; };
  P.potion = function () { return '<rect x="-6" y="-30" width="12" height="10" fill="#8d6e63"/><path d="M-7 -20 L7 -20 L7 -10 Q22 0 18 16 Q14 28 0 28 Q-14 28 -18 16 Q-22 0 -7 -10 Z" fill="#e1f5fe" stroke="#4fc3f7" stroke-width="2.5"/><path d="M-17 4 Q0 0 17 4 Q17 26 0 26 Q-17 26 -17 4Z" fill="#ec407a"/><circle cx="-6" cy="12" r="2.5" fill="#fff" opacity=".7"/>'; };
  P.sword = function () { return '<g transform="rotate(40)"><path d="M-5 -40 L0 -50 L5 -40 L5 14 L-5 14 Z" fill="#cfd8dc" stroke="#78909c" stroke-width="2"/><rect x="-16" y="14" width="32" height="6" rx="2" fill="#ffb300"/><rect x="-4" y="20" width="8" height="20" rx="2" fill="#6d4c41"/><circle cx="0" cy="43" r="5" fill="#ffb300"/></g>'; };
  P.football = function () { return '<g transform="rotate(-25)"><ellipse cx="0" cy="0" rx="34" ry="20" fill="#8d5524" stroke="#5d3413" stroke-width="2.5"/><path d="M-34 0 Q-30 -4 -26 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M26 0 Q30 -4 34 0" stroke="#fff" stroke-width="3" fill="none"/><line x1="-12" y1="0" x2="12" y2="0" stroke="#fff" stroke-width="2.5"/><path d="M-8 -5 v10 M-3 -5 v10 M3 -5 v10 M8 -5 v10" stroke="#fff" stroke-width="2"/></g>'; };
  P.trophy = function () { return '<path d="M-20 -28 L20 -28 L18 -6 Q14 10 0 10 Q-14 10 -18 -6 Z" fill="#ffca28" stroke="#f9a825" stroke-width="2.5"/><path d="M-20 -24 Q-36 -22 -30 -8 Q-26 -2 -18 -4" fill="none" stroke="#f9a825" stroke-width="4"/><path d="M20 -24 Q36 -22 30 -8 Q26 -2 18 -4" fill="none" stroke="#f9a825" stroke-width="4"/><rect x="-5" y="10" width="10" height="12" fill="#f9a825"/><rect x="-18" y="22" width="36" height="8" rx="2" fill="#8d6e63"/><path d="M0 -22 L3 -14 L11 -14 L5 -9 L7 -1 L0 -6 L-7 -1 L-5 -9 L-11 -14 L-3 -14Z" fill="#fff8e1"/>'; };
  P.umbrella = function () { return '<path d="M-40 0 Q-40 -36 0 -36 Q40 -36 40 0 Q30 -8 20 0 Q10 -8 0 0 Q-10 -8 -20 0 Q-30 -8 -40 0Z" fill="#ef5350" stroke="#b71c1c" stroke-width="2"/><path d="M0 -36 Q-14 -20 -20 0 M0 -36 Q14 -20 20 0" stroke="#ffcdd2" stroke-width="2" fill="none"/><path d="M0 -36 L0 30 Q0 40 -9 38" stroke="#5d4037" stroke-width="3.5" fill="none" stroke-linecap="round"/>'; };
  P.book = function () { return '<path d="M-34 -22 L-2 -16 L-2 24 L-34 18 Z" fill="#fff" stroke="#5c6bc0" stroke-width="2.5"/><path d="M34 -22 L2 -16 L2 24 L34 18 Z" fill="#fff" stroke="#5c6bc0" stroke-width="2.5"/><path d="M-28 -12 L-8 -8 M-28 -4 L-8 0 M-28 4 L-8 8 M8 -8 L28 -12 M8 0 L28 -4 M8 8 L28 4" stroke="#9fa8da" stroke-width="2"/>'; };
  P.pencil = function () { return '<g transform="rotate(45)"><rect x="-6" y="-30" width="12" height="46" fill="#ffca28" stroke="#f9a825" stroke-width="1.5"/><path d="M-6 16 L6 16 L0 30 Z" fill="#ffe0b2" stroke="#d7a86e" stroke-width="1.5"/><path d="M-2.5 25 L2.5 25 L0 30 Z" fill="#333"/><rect x="-6" y="-38" width="12" height="8" fill="#f48fb1"/><rect x="-6" y="-31" width="12" height="3" fill="#b0bec5"/></g>'; };
  P.backpack = function () { return '<path d="M-12 -24 Q0 -36 12 -24" fill="none" stroke="#37474f" stroke-width="4"/><rect x="-28" y="-24" width="56" height="52" rx="14" fill="#7e57c2" stroke="#4527a0" stroke-width="2.5"/><rect x="-18" y="0" width="36" height="22" rx="6" fill="#9575cd" stroke="#4527a0" stroke-width="2"/><rect x="-4" y="-6" width="8" height="10" rx="2" fill="#ffd54f"/>'; };
  P.phone = function () { return '<rect x="-18" y="-34" width="36" height="68" rx="7" fill="#263238"/><rect x="-14" y="-28" width="28" height="54" rx="3" fill="#e3f2fd"/><rect x="-11" y="-22" width="22" height="10" rx="3" fill="#90caf9"/><rect x="-11" y="-8" width="18" height="8" rx="3" fill="#a5d6a7"/><rect x="-11" y="4" width="22" height="8" rx="3" fill="#90caf9"/>'; };
  P.bus = function () { return '<rect x="-50" y="-30" width="100" height="52" rx="8" fill="#ffca28" stroke="#f9a825" stroke-width="2.5"/><rect x="-44" y="-24" width="24" height="18" rx="3" fill="#b3e5fc"/><rect x="-15" y="-24" width="24" height="18" rx="3" fill="#b3e5fc"/><rect x="14" y="-24" width="30" height="18" rx="3" fill="#b3e5fc"/><rect x="-50" y="4" width="100" height="5" fill="#333"/><circle cx="-30" cy="24" r="9" fill="#333"/><circle cx="30" cy="24" r="9" fill="#333"/><circle cx="-30" cy="24" r="4" fill="#bbb"/><circle cx="30" cy="24" r="4" fill="#bbb"/>'; };
  P.apple = function () { return '<path d="M0 -14 Q-8 -24 -22 -18 Q-34 -10 -28 8 Q-22 26 -8 24 Q0 22 0 22 Q0 22 8 24 Q22 26 28 8 Q34 -10 22 -18 Q8 -24 0 -14Z" fill="#e53935" stroke="#b71c1c" stroke-width="2"/><path d="M0 -16 Q2 -28 10 -30" stroke="#5d4037" stroke-width="3" fill="none"/><path d="M4 -24 Q14 -30 18 -22 Q10 -18 4 -24Z" fill="#66bb6a"/>'; };
  P.sandwich = function () { return '<path d="M-32 18 L0 -26 L32 18 Z" fill="#f5d79e" stroke="#d7a86e" stroke-width="2.5"/><path d="M-22 12 L22 12" stroke="#66bb6a" stroke-width="5"/><path d="M-18 6 L18 6" stroke="#ef5350" stroke-width="4"/><path d="M-14 0 L14 0" stroke="#ffca28" stroke-width="4"/>'; };
  P.door = function (c, label) { return '<rect x="-30" y="-55" width="60" height="110" rx="6" fill="' + c + '" stroke="#0004" stroke-width="3"/><rect x="-22" y="-47" width="44" height="42" rx="3" fill="#fff3" /><rect x="-22" y="2" width="44" height="45" rx="3" fill="#fff3"/><circle cx="18" cy="0" r="4" fill="#ffd54f"/>' + (label ? '<text x="0" y="-18" text-anchor="middle" font-family="Arial" font-weight="900" font-size="18" fill="#fff">' + esc(label) + "</text>" : ""); };

  function prop(name, x, y, s, arg) {
    var f = P[name];
    if (!f) return "";
    return '<g transform="translate(' + x + " " + y + ") scale(" + (s || 1) + ')">' + f(arg) + "</g>";
  }

  /* ---------- backgrounds ---------- */
  function dinerBg() {
    var tiles = "";
    for (var i = 0; i < 20; i++) for (var j = 0; j < 3; j++) if ((i + j) % 2 === 0) tiles += '<rect x="' + i * 20 + '" y="' + (70 + j * 20) + '" width="20" height="20" fill="#ffd7d7"/>';
    return '<rect width="400" height="250" fill="#fff1e6"/>' + tiles + '<rect y="0" width="400" height="70" fill="#ff7043"/><rect y="62" width="400" height="10" fill="#ffffff" opacity=".6"/><text x="200" y="42" text-anchor="middle" font-family="Arial" font-weight="900" font-size="26" fill="#fff6d5" letter-spacing="3">DINER</text><rect y="190" width="400" height="60" fill="#b0bec5"/><rect y="186" width="400" height="8" fill="#eceff1"/><g fill="#455a64"><rect x="40" y="200" width="10" height="50"/><rect x="350" y="200" width="10" height="50"/></g><ellipse cx="45" cy="198" rx="26" ry="7" fill="#e53935"/><ellipse cx="355" cy="198" rx="26" ry="7" fill="#e53935"/>';
  }
  function italianBg() {
    return '<rect width="400" height="250" fill="#fff8e1"/><rect width="400" height="40" fill="#c62828"/><rect y="40" width="400" height="14" fill="#fff"/><rect y="54" width="400" height="14" fill="#2e7d32"/>' +
      '<rect x="300" y="80" width="80" height="80" rx="4" fill="#90caf9" stroke="#6d4c41" stroke-width="5"/><path d="M340 80 v80 M300 120 h80" stroke="#6d4c41" stroke-width="4"/>' +
      '<rect y="195" width="400" height="55" fill="#d7ccc8"/><ellipse cx="200" cy="205" rx="150" ry="22" fill="#fff" stroke="#e53935" stroke-width="4"/>';
  }
  function arcadeBg() {
    var stars = "";
    var pts = [[20, 30], [70, 60], [120, 20], [200, 50], [260, 18], [330, 40], [380, 70], [40, 120], [360, 130], [150, 90], [300, 100]];
    for (var i = 0; i < pts.length; i++) stars += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="' + (i % 3 === 0 ? 2.5 : 1.5) + '" fill="#fff" opacity=".8"/>';
    return '<defs><linearGradient id="arc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1b5e"/><stop offset="1" stop-color="#6a3fb5"/></linearGradient></defs><rect width="400" height="250" fill="url(#arc)"/>' + stars + '<rect y="205" width="400" height="45" fill="#1d1240"/><path d="M0 205 H400" stroke="#00e5ff" stroke-width="3" opacity=".7"/>';
  }
  function castleBg() {
    var bricks = "";
    for (var j = 0; j < 8; j++) for (var i = -1; i < 8; i++) bricks += '<rect x="' + (i * 60 + (j % 2) * 30) + '" y="' + j * 30 + '" width="56" height="26" rx="2" fill="#3a3a5c"/>';
    return '<rect width="400" height="250" fill="#2a2a45"/>' + bricks + '<rect y="225" width="400" height="25" fill="#1c1c30"/>';
  }
  function stadiumBg(night) {
    var sky = night ? "#1a237e" : "#64b5f6";
    var seats = "";
    for (var j = 0; j < 3; j++) for (var i = 0; i < 26; i++) seats += '<circle cx="' + (8 + i * 16) + '" cy="' + (95 + j * 16) + '" r="5" fill="' + ["#ef5350", "#ffca28", "#42a5f5", "#fff", "#66bb6a"][(i + j) % 5] + '" opacity=".9"/>';
    return '<rect width="400" height="250" fill="' + sky + '"/>' + (night ? "" : '<circle cx="350" cy="35" r="18" fill="#fff59d"/>') + '<rect y="80" width="400" height="70" fill="#37474f"/>' + seats + '<rect y="150" width="400" height="100" fill="#43a047"/><path d="M0 200 H400 M120 150 L80 250 M280 150 L320 250" stroke="#fff" stroke-width="3" opacity=".7"/>';
  }
  function schoolBg() {
    var lockers = "";
    for (var i = 0; i < 6; i++) lockers += '<rect x="' + (i * 68 + 2) + '" y="20" width="64" height="180" rx="3" fill="' + (i % 2 ? "#5c6bc0" : "#7986cb") + '" stroke="#3949ab" stroke-width="2"/><rect x="' + (i * 68 + 12) + '" y="34" width="44" height="6" rx="2" fill="#c5cae9"/><rect x="' + (i * 68 + 12) + '" y="46" width="44" height="6" rx="2" fill="#c5cae9"/><circle cx="' + (i * 68 + 52) + '" cy="110" r="4" fill="#ffd54f"/>';
    return '<rect width="400" height="250" fill="#fff3c4"/>' + lockers + '<rect y="200" width="400" height="50" fill="#d7ccc8"/><path d="M0 200 H400" stroke="#8d6e63" stroke-width="3"/>';
  }
  function lunchBg() {
    return '<rect width="400" height="250" fill="#e8f5e9"/><rect y="0" width="400" height="30" fill="#26a69a"/><rect x="20" y="40" width="90" height="60" rx="4" fill="#fff" stroke="#ff8a65" stroke-width="4"/><text x="65" y="76" text-anchor="middle" font-family="Arial" font-weight="900" font-size="16" fill="#ff7043">LUNCH</text><rect y="200" width="400" height="50" fill="#bcaaa4"/>';
  }
  function classroomBg() {
    return '<rect width="400" height="250" fill="#fffde7"/><rect x="230" y="25" width="150" height="90" rx="4" fill="#2e7d32" stroke="#8d6e63" stroke-width="6"/><path d="M250 60 h60 M250 80 h90" stroke="#fff" stroke-width="3" opacity=".7"/>' + clock(40, 60, 24, 10, 10) + '<rect y="200" width="400" height="50" fill="#d7ccc8"/>';
  }

  /* ---------- scenes (implied meaning) ---------- */
  var S = {};

  S["food-waffles"] = function () {
    return svg(dinerBg() +
      person(110, 150, 1.25, { skin: "#f1c27d", hair: "#5d3a1a", style: "long", shirt: "#ec407a", mood: "happy" }) +
      '<g transform="translate(175 188)">' + P.coffee() + "</g>" +
      person(320, 150, 1.1, { skin: "#8d5524", hair: "#1b1b1b", style: "bun", shirt: "#fff", mood: "happy", extra: '<path d="M-26 36 h52 v34 h-52z" fill="#ffccbc" opacity=".0"/>' }) +
      '<rect x="300" y="182" width="40" height="14" rx="2" fill="#fff" stroke="#999"/><path d="M312 182 v-6 h16 v6" stroke="#999" fill="none"/>' +
      bubble(150, 12, 235, 76, ["I keep thinking about", "those waffles from", "last Saturday."], "left"));
  };

  S["food-check"] = function () {
    return svg(italianBg() +
      '<g transform="translate(150 200)">' + P.pasta() + '</g><g transform="translate(240 202) scale(.8)">' + P.pizza() + "</g>" +
      person(80, 150, 1.2, { skin: "#f1c27d", hair: "#2b2b2b", style: "short", shirt: "#42a5f5", mood: "happy" }) +
      person(330, 140, 1.15, { skin: "#c68642", hair: "#1b1b1b", style: "short", shirt: "#212121", mood: "happy", extra: '<path d="M-12 30 L0 44 L12 30" fill="#fff"/><path d="M-3 36 L3 36 L5 60 L0 66 L-5 60Z" fill="#c62828"/>' }) +
      '<g transform="translate(290 172) rotate(-12)"><rect x="-16" y="-22" width="32" height="44" rx="2" fill="#fff" stroke="#555" stroke-width="2"/><path d="M-10 -12 h20 M-10 -4 h20 M-10 4 h14 M-10 12 h10" stroke="#888" stroke-width="2"/></g>' +
      bubble(140, 14, 230, 56, ["Can I get you", "anything else?"], "right"));
  };

  S["food-cold"] = function () {
    var rain = "";
    for (var i = 0; i < 14; i++) rain += '<line x1="' + (290 + (i % 5) * 20) + '" y1="' + (20 + Math.floor(i / 5) * 40 + (i % 2) * 12) + '" x2="' + (284 + (i % 5) * 20) + '" y2="' + (38 + Math.floor(i / 5) * 40 + (i % 2) * 12) + '" stroke="#90caf9" stroke-width="3" stroke-linecap="round"/>';
    return svg('<rect width="400" height="250" fill="#fff3e0"/><rect x="280" y="10" width="110" height="150" rx="6" fill="#b0bec5" stroke="#6d4c41" stroke-width="6"/><rect x="286" y="16" width="98" height="138" fill="#78909c"/>' + rain + '<path d="M335 16 v138 M286 85 h98" stroke="#6d4c41" stroke-width="5"/><rect y="200" width="400" height="50" fill="#a1887f"/>' +
      '<rect x="40" y="180" width="220" height="14" rx="3" fill="#8d6e63"/>' +
      person(120, 140, 1.25, { skin: "#f1c27d", hair: "#6d4c41", style: "curly", shirt: "#7e57c2", mood: "annoyed" }) +
      '<g transform="translate(210 172)">' + P.soda() + "</g>" +
      '<g stroke="#42a5f5" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M70 110 l-6 -4 M70 122 l-8 0 M72 134 l-6 4"/></g>' +
      bubble(30, 12, 240, 56, ["It is freezing", "in here!"], "down"));
  };

  S["game-lobby"] = function () {
    return svg(arcadeBg() +
      person(100, 160, 1.3, { skin: "#f1c27d", hair: "#222", style: "short", shirt: "#00bcd4", mood: "worried", extra: '<path d="M-24 -6 Q-30 -30 0 -32 Q30 -30 24 -6" fill="none" stroke="#ff4081" stroke-width="6"/><rect x="-30" y="-10" width="10" height="18" rx="4" fill="#ff4081"/><rect x="20" y="-10" width="10" height="18" rx="4" fill="#ff4081"/>' }) +
      '<g transform="translate(110 222) scale(.8)">' + P.controller() + "</g>" +
      '<g transform="translate(320 150)"><rect x="-50" y="-40" width="100" height="70" rx="8" fill="#111" stroke="#00e5ff" stroke-width="3"/><text x="0" y="-8" text-anchor="middle" font-family="Arial" font-weight="900" font-size="16" fill="#00e5ff">LOBBY</text><text x="0" y="16" text-anchor="middle" font-family="Arial" font-weight="900" font-size="20" fill="#ffeb3b">5 MIN</text></g>' +
      bubble(150, 14, 230, 76, ["The lobby closes", "in 5 minutes.", "Are you ready?"], "left"));
  };

  S["game-rematch"] = function () {
    return svg(arcadeBg() +
      person(95, 160, 1.25, { skin: "#8d5524", hair: "#111", style: "curly", shirt: "#ff7043", mood: "happy" }) +
      '<g transform="translate(300 140)"><rect x="-60" y="-45" width="120" height="90" rx="8" fill="#111" stroke="#ffeb3b" stroke-width="3"/><text x="0" y="-18" text-anchor="middle" font-family="Arial" font-weight="900" font-size="14" fill="#bbb">FINAL</text><text x="-28" y="18" text-anchor="middle" font-family="Arial" font-weight="900" font-size="30" fill="#ef5350">2</text><text x="0" y="16" text-anchor="middle" font-family="Arial" font-weight="900" font-size="22" fill="#fff">-</text><text x="28" y="18" text-anchor="middle" font-family="Arial" font-weight="900" font-size="30" fill="#66bb6a">5</text></g>' +
      bubble(140, 16, 230, 76, ["Good game!", "Want to play", "one more round?"], "left"));
  };

  S["game-bridge"] = function () {
    return svg('<rect width="400" height="250" fill="#81d4fa"/><circle cx="50" cy="40" r="20" fill="#fff59d"/><ellipse cx="150" cy="50" rx="40" ry="14" fill="#fff"/><ellipse cx="320" cy="35" rx="34" ry="12" fill="#fff"/>' +
      '<path d="M0 190 L90 170 L130 250 L0 250Z" fill="#66bb6a"/><path d="M400 190 L310 170 L270 250 L400 250Z" fill="#66bb6a"/>' +
      '<path d="M130 250 L130 190 L270 190 L270 250Z" fill="#29b6f6"/>' +
      '<rect x="122" y="186" width="156" height="10" fill="#8d6e63"/><path d="M160 186 L185 215 L215 205 L240 186" fill="#5d4037"/>' +
      '<g stroke="#5d4037" stroke-width="4"><path d="M124 186 v-30 M276 186 v-30"/></g><path d="M124 160 Q200 175 276 160" stroke="#5d4037" stroke-width="3" fill="none"/>' +
      person(70, 140, 1.0, { skin: "#f1c27d", hair: "#3e2723", style: "cap", capColor: "#e53935", shirt: "#43a047", mood: "worried" }) +
      bubble(120, 16, 260, 56, ["I do not think that", "bridge is safe."], "left"));
  };

  S["sports-lead"] = function () {
    return svg(stadiumBg(false) +
      '<g transform="translate(200 40)"><rect x="-90" y="-26" width="180" height="52" rx="8" fill="#111" stroke="#ffeb3b" stroke-width="3"/><text x="-60" y="-4" text-anchor="middle" font-family="Arial" font-weight="900" font-size="13" fill="#90caf9">HOME</text><text x="60" y="-4" text-anchor="middle" font-family="Arial" font-weight="900" font-size="13" fill="#ef9a9a">AWAY</text><text x="-60" y="20" text-anchor="middle" font-family="Arial" font-weight="900" font-size="22" fill="#fff">21</text><text x="60" y="20" text-anchor="middle" font-family="Arial" font-weight="900" font-size="22" fill="#fff">20</text><text x="0" y="10" text-anchor="middle" font-family="Arial" font-weight="900" font-size="13" fill="#ffeb3b">0:30</text></g>' +
      person(110, 175, 1.35, { skin: "#c68642", hair: "#111", style: "cap", capColor: "#1565c0", shirt: "#1565c0", mood: "excited" }) +
      '<g transform="translate(160 205) rotate(-20)">' + P.football() + "</g>" +
      person(310, 190, 1.1, { skin: "#f1c27d", hair: "#5d4037", style: "short", shirt: "#c62828", mood: "worried" }) +
      bubble(150, 80, 235, 76, ["We are up by one.", "Run the clock.", "No risky throws!"], "left"));
  };

  S["sports-bench"] = function () {
    return svg(stadiumBg(false) +
      '<rect x="230" y="190" width="160" height="12" fill="#8d6e63"/><rect x="240" y="202" width="8" height="40" fill="#6d4c41"/><rect x="372" y="202" width="8" height="40" fill="#6d4c41"/>' +
      person(305, 170, 1.25, { skin: "#8d5524", hair: "#111", style: "helmet", capColor: "#2e7d32", shirt: "#2e7d32", mood: "tired" }) +
      '<g stroke="#42a5f5" stroke-width="2.5" fill="none"><path d="M262 140 q-6 8 0 14 M352 140 q6 8 0 14"/></g>' +
      person(110, 165, 1.4, { skin: "#f1c27d", hair: "#4e342e", style: "cap", capColor: "#f9a825", shirt: "#f9a825", mood: "worried" }) +
      '<rect x="140" y="180" width="26" height="34" rx="2" fill="#fff" stroke="#555" stroke-width="2"/><path d="M146 190 h14 M146 198 h14 M146 206 h10" stroke="#999" stroke-width="2"/>' +
      bubble(20, 12, 230, 56, ["Coach, can I get", "some water?"], "down"));
  };

  S["sports-practice"] = function () {
    var rain = "";
    for (var i = 0; i < 30; i++) rain += '<line x1="' + (i * 14 + 5) + '" y1="' + ((i * 37) % 200) + '" x2="' + (i * 14 - 1) + '" y2="' + ((i * 37) % 200 + 16) + '" stroke="#e3f2fd" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>';
    return svg('<rect width="400" height="250" fill="#607d8b"/><ellipse cx="90" cy="30" rx="70" ry="22" fill="#455a64"/><ellipse cx="300" cy="25" rx="80" ry="24" fill="#455a64"/><rect y="170" width="400" height="80" fill="#558b2f"/>' +
      '<rect x="30" y="70" width="120" height="130" rx="4" fill="#90a4ae" stroke="#455a64" stroke-width="4"/><rect x="70" y="130" width="40" height="70" fill="#546e7a"/><text x="90" y="100" text-anchor="middle" font-family="Arial" font-weight="900" font-size="14" fill="#263238">GYM</text>' +
      rain +
      person(270, 160, 1.3, { skin: "#c68642", hair: "#111", style: "cap", capColor: "#d32f2f", shirt: "#d32f2f", mood: "neutral" }) +
      '<g stroke="#fff59d" stroke-width="4" stroke-linecap="round"><path d="M330 40 l14 14 M344 40 l-14 14"/></g><path d="M322 30 h30 v10 h-30z" fill="#ffeb3b" opacity="0"/>' +
      bubble(150, 30, 170, 76, ["Lightning!", "Practice moves", "inside today."], "down"));
  };

  S["school-party"] = function () {
    return svg(schoolBg() +
      person(110, 150, 1.25, { skin: "#f1c27d", hair: "#f9a825", style: "long", shirt: "#ec407a", mood: "happy", glasses: true }) +
      '<g transform="translate(165 170) rotate(-8)"><rect x="-22" y="-28" width="44" height="56" rx="3" fill="#fff59d" stroke="#fbc02d" stroke-width="2"/><path d="M-14 -14 h28 M-14 -4 h28 M-14 6 h20" stroke="#f9a825" stroke-width="2"/><text x="0" y="22" text-anchor="middle" font-family="Arial" font-weight="900" font-size="9" fill="#e65100">PARTY!</text></g>' +
      person(300, 150, 1.25, { skin: "#8d5524", hair: "#1b1b1b", style: "curly", shirt: "#29b6f6", mood: "wink" }) +
      bubble(160, 8, 230, 76, ["Are you doing", "anything on", "Saturday?"], "left"));
  };

  S["school-notes"] = function () {
    return svg(classroomBg() +
      person(110, 160, 1.25, { skin: "#c68642", hair: "#212121", style: "short", shirt: "#ff7043", mood: "worried" }) +
      '<rect x="150" y="190" width="150" height="12" rx="3" fill="#a1887f"/>' +
      '<g transform="translate(215 184)"><rect x="-30" y="-12" width="60" height="14" rx="2" fill="#fff" stroke="#999"/></g>' +
      person(320, 160, 1.25, { skin: "#f1c27d", hair: "#6d4c41", style: "bun", shirt: "#66bb6a", mood: "neutral" }) +
      bubble(140, 14, 240, 76, ["Could I see your", "notes from", "yesterday?"], "left"));
  };

  S["school-project"] = function () {
    return svg(classroomBg() +
      '<rect x="30" y="40" width="80" height="50" rx="4" fill="#fff" stroke="#ef5350" stroke-width="4"/><text x="70" y="62" text-anchor="middle" font-family="Arial" font-weight="900" font-size="13" fill="#c62828">PROJECT</text><text x="70" y="80" text-anchor="middle" font-family="Arial" font-weight="900" font-size="13" fill="#c62828">DUE FRI</text>' +
      person(130, 160, 1.25, { skin: "#f1c27d", hair: "#3e2723", style: "short", shirt: "#5c6bc0", mood: "tired" }) +
      '<g transform="translate(200 200)">' + P.backpack() + "</g>" +
      person(320, 160, 1.25, { skin: "#8d5524", hair: "#111", style: "curly", shirt: "#ffa726", mood: "worried" }) +
      bubble(160, 16, 230, 76, ["I have not even", "started my project,", "and it is due Friday."], "left"));
  };

  /* ---------- theme card art ---------- */
  var T = {};
  T.food = function () {
    return svg('<defs><linearGradient id="tf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a50"/><stop offset="1" stop-color="#ffca28"/></linearGradient></defs><rect width="400" height="250" fill="url(#tf)"/>' +
      '<g fill="#fff" opacity=".9">' + [0,1,2,3,4,5,6,7].map(function (i) { return '<path d="M' + i * 50 + ' 0 h50 v26 q-12.5 18 -25 0 q-12.5 18 -25 0Z"/>'; }).join("") + "</g>" +
      '<g fill="#e53935" opacity=".85">' + [0,2,4,6].map(function (i) { return '<path d="M' + i * 50 + ' 0 h50 v26 q-12.5 18 -25 0 q-12.5 18 -25 0Z"/>'; }).join("") + "</g>" +
      '<rect y="190" width="400" height="60" fill="#8d6e63"/>' +
      '<g transform="translate(110 160) scale(1.5)">' + P.waffle() + '</g><g transform="translate(240 165) scale(1.4)">' + P.pizza() + '</g><g transform="translate(335 170) scale(1.1)">' + P.soda() + "</g>" +
      '<circle cx="40" cy="120" r="28" fill="#fff3e0" stroke="#d84315" stroke-width="4"/><text x="40" y="128" text-anchor="middle" font-family="Arial" font-weight="900" font-size="18" fill="#d84315">24h</text>', "0 0 400 250");
  };
  T.game = function () {
    return svg('<defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5e35b1"/><stop offset="1" stop-color="#00acc1"/></linearGradient></defs><rect width="400" height="250" fill="url(#tg)"/>' +
      '<g fill="#fff" opacity=".7"><circle cx="30" cy="50" r="2"/><circle cx="80" cy="30" r="3"/><circle cx="350" cy="40" r="2.5"/><circle cx="370" cy="120" r="2"/><circle cx="20" cy="170" r="2.5"/></g>' +
      '<rect x="250" y="60" width="110" height="150" rx="8" fill="#311b92" stroke="#ff4081" stroke-width="4"/><rect x="262" y="74" width="86" height="60" rx="4" fill="#0d0d2b"/><text x="305" y="112" text-anchor="middle" font-family="Arial" font-weight="900" font-size="18" fill="#00e5ff">PLAY</text><circle cx="285" cy="160" r="8" fill="#ffeb3b"/><circle cx="320" cy="160" r="8" fill="#ff4081"/><rect x="275" y="180" width="60" height="8" rx="3" fill="#7c4dff"/>' +
      '<circle cx="130" cy="130" r="62" fill="#ff8fbf"/><ellipse cx="108" cy="122" rx="12" ry="18" fill="#1a237e"/><ellipse cx="152" cy="122" rx="12" ry="18" fill="#1a237e"/><circle cx="111" cy="116" r="4" fill="#fff"/><circle cx="155" cy="116" r="4" fill="#fff"/><ellipse cx="98" cy="146" rx="10" ry="6" fill="#f06292"/><ellipse cx="162" cy="146" rx="10" ry="6" fill="#f06292"/><path d="M118 150 Q130 160 142 150" stroke="#880e4f" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="190" rx="16" ry="9" fill="#e91e63"/><ellipse cx="160" cy="190" rx="16" ry="9" fill="#e91e63"/>' +
      '<g transform="translate(215 60) scale(.9)">' + P.star() + "</g>", "0 0 400 250");
  };
  T.sports = function () {
    return svg(stadiumBg(true).replace('fill="#1a237e"', 'fill="#0d47a1"') +
      '<g fill="#fffde7" opacity=".9"><path d="M30 10 L10 120 L70 120Z"/><path d="M370 10 L330 120 L390 120Z"/></g><rect x="22" y="0" width="16" height="14" fill="#cfd8dc"/><rect x="362" y="0" width="16" height="14" fill="#cfd8dc"/>' +
      '<g transform="translate(200 150)"><path d="M0 -70 L60 -50 Q60 30 0 70 Q-60 30 -60 -50 Z" fill="#ffca28" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M0 -56 L46 -40 Q46 22 0 54 Q-46 22 -46 -40 Z" fill="#1565c0"/><path d="M0 -34 L8 -12 L31 -12 L13 2 L20 25 L0 11 L-20 25 L-13 2 L-31 -12 L-8 -12Z" fill="#ffca28"/></g>' +
      '<g transform="translate(320 195) scale(1.1)">' + P.football() + '</g><g transform="translate(75 190) scale(.9)">' + P.trophy() + "</g>", "0 0 400 250");
  };
  T.school = function () {
    var dots = "";
    for (var i = 0; i < 20; i++) for (var j = 0; j < 13; j++) dots += '<circle cx="' + (i * 20 + 10) + '" cy="' + (j * 20 + 10) + '" r="3" fill="#f8bbd0" opacity=".7"/>';
    return svg('<rect width="400" height="250" fill="#fff8fb"/>' + dots +
      '<path d="M0 0 h30 v250 h-30z" fill="#ef5350" opacity=".25"/>' +
      person(110, 150, 1.6, { skin: "#f1c27d", hair: "#f9a825", style: "long", shirt: "#ec407a", mood: "happy", glasses: true }) +
      person(290, 150, 1.6, { skin: "#8d5524", hair: "#1b1b1b", style: "curly", shirt: "#29b6f6", mood: "excited" }) +
      '<g transform="translate(200 70)"><rect x="-50" y="-34" width="100" height="60" rx="16" fill="#fff" stroke="#7b1fa2" stroke-width="4"/><text x="0" y="4" text-anchor="middle" font-family="Arial" font-weight="900" font-size="22" fill="#7b1fa2">HEY!</text><path d="M-10 25 L-20 44 L12 25Z" fill="#fff" stroke="#7b1fa2" stroke-width="4"/><path d="M-8 24 L10 24" stroke="#fff" stroke-width="5"/></g>' +
      '<g transform="translate(50 210) scale(.8)">' + P.backpack() + '</g><g transform="translate(350 205) scale(.8)">' + P.book() + "</g>", "0 0 400 250");
  };

  /* ---------- stickers ---------- */
  function badge(bg, ring, inner, shape) {
    var base;
    if (shape === "shield") base = '<path d="M50 6 L90 20 Q90 66 50 94 Q10 66 10 20 Z" fill="' + bg + '" stroke="' + ring + '" stroke-width="5" stroke-linejoin="round"/>';
    else if (shape === "star") base = '<path d="M50 4 L61 34 L94 35 L68 55 L77 88 L50 69 L23 88 L32 55 L6 35 L39 34 Z" fill="' + bg + '" stroke="' + ring + '" stroke-width="4" stroke-linejoin="round"/>';
    else if (shape === "hex") base = '<path d="M50 5 L90 27 L90 73 L50 95 L10 73 L10 27 Z" fill="' + bg + '" stroke="' + ring + '" stroke-width="5" stroke-linejoin="round"/>';
    else base = '<circle cx="50" cy="50" r="44" fill="' + bg + '" stroke="' + ring + '" stroke-width="5"/><circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" opacity=".8"/>';
    return svg(base + '<g transform="translate(50 50)">' + inner + "</g>", "0 0 100 100");
  }
  var K = {};
  K["food-1"] = function () { return badge("#ff7043", "#fff3e0", '<g transform="scale(.62)">' + P.waffle() + "</g>", "circle"); };
  K["food-2"] = function () { return badge("#c62828", "#ffe082", '<g transform="scale(.62) translate(0 4)">' + P.pizza() + "</g>", "circle"); };
  K["food-3"] = function () { return badge("#ffb300", "#fff8e1", '<g transform="scale(.6) translate(0 -4)">' + P.icecream() + "</g>", "star"); };
  K["game-1"] = function () { return badge("#7e57c2", "#b388ff", '<g transform="scale(.55)">' + P.controller() + "</g>", "hex"); };
  K["game-2"] = function () { return badge("#00897b", "#80cbc4", '<g transform="scale(.5)">' + P.key("#ffd54f") + "</g>", "hex"); };
  K["game-3"] = function () { return badge("#ec407a", "#f8bbd0", '<circle r="24" fill="#ff8fbf"/><ellipse cx="-8" cy="-3" rx="4" ry="7" fill="#1a237e"/><ellipse cx="8" cy="-3" rx="4" ry="7" fill="#1a237e"/><ellipse cx="-14" cy="7" rx="4" ry="2.5" fill="#f06292"/><ellipse cx="14" cy="7" rx="4" ry="2.5" fill="#f06292"/><path d="M-5 7 Q0 12 5 7" stroke="#880e4f" stroke-width="2" fill="none"/>', "circle"); };
  K["sports-1"] = function () { return badge("#1565c0", "#ffca28", '<g transform="scale(.6)">' + P.football() + "</g>", "shield"); };
  K["sports-2"] = function () { return badge("#2e7d32", "#c8e6c9", '<g transform="scale(.6) translate(0 -2)">' + P.trophy() + "</g>", "shield"); };
  K["sports-3"] = function () { return badge("#d84315", "#ffe0b2", '<path d="M0 -26 L6 -8 L25 -8 L10 3 L16 22 L0 11 L-16 22 L-10 3 L-25 -8 L-6 -8Z" fill="#fff59d"/><text y="6" text-anchor="middle" font-family="Arial" font-weight="900" font-size="12" fill="#bf360c">MVP</text>', "shield"); };
  K["school-1"] = function () { return badge("#ab47bc", "#e1bee7", '<g transform="scale(.55)">' + P.book() + "</g>", "star"); };
  K["school-2"] = function () { return badge("#f06292", "#fce4ec", '<g transform="scale(.62)">' + P.pencil() + "</g>", "circle"); };
  K["school-3"] = function () { return badge("#26a69a", "#b2dfdb", '<g transform="scale(.58)">' + P.backpack() + "</g>", "hex"); };
  K["master"] = function () { return badge("#ffd600", "#ff6f00", '<path d="M-24 -6 L-16 14 L16 14 L24 -6 L12 4 L0 -14 L-12 4Z" fill="#fff8e1" stroke="#ff6f00" stroke-width="2" stroke-linejoin="round"/><circle cx="-24" cy="-9" r="3" fill="#e53935"/><circle cx="24" cy="-9" r="3" fill="#1e88e5"/><circle cx="0" cy="-17" r="3" fill="#43a047"/>', "star"); };

  /* ---------- small icons for choices ---------- */
  var I = {};
  I.check = '<path d="M-18 0 L-6 12 L18 -12" stroke="#2e7d32" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  I.no = '<path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#c62828" stroke-width="7" stroke-linecap="round"/>';
  I.question = '<text y="14" text-anchor="middle" font-family="Arial" font-weight="900" font-size="44" fill="#5c6bc0">?</text>';
  I.clock = '<circle r="20" fill="#fff" stroke="#37474f" stroke-width="4"/><path d="M0 -12 V0 L9 5" stroke="#37474f" stroke-width="4" fill="none" stroke-linecap="round"/>';
  I.chat = '<path d="M-22 -16 h44 v28 h-26 l-12 10 v-10 h-6z" fill="#90caf9" stroke="#1565c0" stroke-width="3" stroke-linejoin="round"/>';
  I.sleep = '<text y="12" text-anchor="middle" font-family="Arial" font-weight="900" font-size="34" fill="#5c6bc0">z z</text>';
  I.home = '<path d="M-22 0 L0 -20 L22 0 V20 H-22Z" fill="#ffcc80" stroke="#e65100" stroke-width="3" stroke-linejoin="round"/><rect x="-6" y="6" width="12" height="14" fill="#8d6e63"/>';
  I.run = '<circle cx="4" cy="-18" r="6" fill="#37474f"/><path d="M2 -10 L-6 4 L6 8 L10 22 M-6 4 L-18 10 M0 -4 L14 -8 M-2 0 L-14 -6" stroke="#37474f" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
  I.wait = '<circle r="20" fill="#fff3e0" stroke="#ef6c00" stroke-width="4"/><path d="M-8 -12 H8 L0 0 L8 12 H-8 L0 0Z" fill="#ef6c00"/>';
  I.cold = '<path d="M0 -22 V22 M-19 -11 L19 11 M-19 11 L19 -11" stroke="#29b6f6" stroke-width="4" stroke-linecap="round"/>';
  I.warm = '<circle r="12" fill="#ffb300"/><g stroke="#ffb300" stroke-width="4" stroke-linecap="round"><path d="M0 -24 V-18 M0 18 V24 M-24 0 H-18 M18 0 H24 M-17 -17 L-13 -13 M13 13 L17 17 M-17 17 L-13 13 M13 -13 L17 -17"/></g>';
  I.rain = '<path d="M-20 0 Q-22 -14 -8 -14 Q-4 -24 8 -18 Q22 -20 20 -6 Q26 4 14 6 H-12 Q-24 6 -20 0Z" fill="#90a4ae"/><path d="M-10 12 l-3 8 M0 12 l-3 8 M10 12 l-3 8" stroke="#42a5f5" stroke-width="3" stroke-linecap="round"/>';
  I.water = '<path d="M0 -24 Q16 -2 16 8 A16 16 0 0 1 -16 8 Q-16 -2 0 -24Z" fill="#42a5f5" stroke="#1565c0" stroke-width="2"/>';
  I.music = '<path d="M-4 14 V-18 L18 -22 V8" stroke="#6a1b9a" stroke-width="4" fill="none"/><ellipse cx="-10" cy="15" rx="7" ry="5" fill="#6a1b9a"/><ellipse cx="12" cy="9" rx="7" ry="5" fill="#6a1b9a"/>';
  I.tie = '<rect x="-22" y="-14" width="44" height="28" rx="6" fill="#eceff1" stroke="#607d8b" stroke-width="3"/><text y="7" text-anchor="middle" font-family="Arial" font-weight="900" font-size="18" fill="#455a64">=</text>';
  I.movie = '<rect x="-24" y="-14" width="48" height="30" rx="4" fill="#37474f"/><path d="M-24 -14 L-18 -24 H30 L24 -14Z" fill="#fff"/><path d="M-16 -24 l-4 10 M-4 -24 l-4 10 M8 -24 l-4 10 M20 -24 l-4 10" stroke="#37474f" stroke-width="3"/><path d="M-5 -6 L8 1 L-5 8Z" fill="#fff"/>';
  I.door = '<rect x="-15" y="-24" width="30" height="48" rx="3" fill="#8d6e63" stroke="#4e342e" stroke-width="3"/><circle cx="8" cy="0" r="3" fill="#ffd54f"/>';
  I.golddoor = '<rect x="-15" y="-24" width="30" height="48" rx="3" fill="#ffca28" stroke="#f57f17" stroke-width="3"/><circle cx="8" cy="0" r="3" fill="#fff"/>';
  I.reddoor = '<rect x="-15" y="-24" width="30" height="48" rx="3" fill="#e53935" stroke="#8e0000" stroke-width="3"/><circle cx="8" cy="0" r="3" fill="#fff"/>';
  I.bluedoor = '<rect x="-15" y="-24" width="30" height="48" rx="3" fill="#42a5f5" stroke="#0d47a1" stroke-width="3"/><circle cx="8" cy="0" r="3" fill="#fff"/>';
  I.stairs = '<path d="M-24 22 V10 H-12 V-2 H0 V-14 H12 V-24 H24" stroke="#5d4037" stroke-width="5" fill="none" stroke-linejoin="round"/>';
  I.left = '<path d="M20 0 H-18 M-6 -12 L-18 0 L-6 12" stroke="#1565c0" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  I.right = '<path d="M-20 0 H18 M6 -12 L18 0 L6 12" stroke="#1565c0" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  I.up = '<path d="M0 20 V-18 M-12 -6 L0 -18 L12 -6" stroke="#1565c0" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  I.gift = '<rect x="-20" y="-8" width="40" height="28" rx="3" fill="#ef5350"/><rect x="-23" y="-16" width="46" height="10" rx="2" fill="#e53935"/><rect x="-4" y="-16" width="8" height="36" fill="#ffee58"/><path d="M0 -16 Q-14 -30 -16 -18 Q-10 -14 0 -16 Q14 -30 16 -18 Q10 -14 0 -16Z" fill="#ffee58"/>';
  I.broken = '<path d="M-22 -20 L22 20" stroke="#fbc02d" stroke-width="7" stroke-linecap="round"/><path d="M-4 -2 L2 -6 L-2 4 L4 0" stroke="#fff" stroke-width="2"/>';
  I.shirt = '<path d="M-10 -20 L-24 -12 L-18 0 L-14 -3 V22 H14 V-3 L18 0 L24 -12 L10 -20 Q0 -12 -10 -20Z" fill="#42a5f5" stroke="#0d47a1" stroke-width="2.5" stroke-linejoin="round"/>';
  I.shorts = '<path d="M-20 -18 H20 L22 18 H6 L0 0 L-6 18 H-22Z" fill="#ff7043" stroke="#bf360c" stroke-width="2.5" stroke-linejoin="round"/>';
  I.jacket = '<path d="M-10 -22 L-24 -12 L-20 20 H-12 V22 H12 V20 H20 L24 -12 L10 -22 L0 -8 Z" fill="#5c6bc0" stroke="#1a237e" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 -8 V22" stroke="#1a237e" stroke-width="2"/>';
  I.both = '<text y="12" text-anchor="middle" font-family="Arial" font-weight="900" font-size="38" fill="#00897b">+</text>';
  I.help = '<path d="M-20 10 Q-24 -6 -10 -8 L-6 4 Q-12 4 -10 12 Q-4 20 6 14 L18 4 Q24 0 20 -6 L8 4 L4 -8 Q0 -16 -8 -10" fill="#ffcc80" stroke="#e65100" stroke-width="2.5" stroke-linejoin="round"/>';
  I.calendar = '<rect x="-22" y="-18" width="44" height="40" rx="4" fill="#fff" stroke="#c62828" stroke-width="3"/><rect x="-22" y="-18" width="44" height="12" fill="#c62828"/><text y="16" text-anchor="middle" font-family="Arial" font-weight="900" font-size="16" fill="#333">SAT</text>';
  I.alone = '<circle cy="-12" r="8" fill="#546e7a"/><path d="M-14 22 Q-14 0 0 0 Q14 0 14 22Z" fill="#546e7a"/>';
  I.snack = null;

  function icon(name) {
    var inner;
    if (P[name]) inner = '<g transform="scale(.82)">' + P[name]() + "</g>";
    else if (I[name]) inner = I[name];
    else inner = I.question;
    return svg('<g transform="translate(32 32)">' + inner + "</g>", "0 0 64 64");
  }

  /* ---------- clue card pictures ---------- */
  function money(x, y, label, color) {
    return '<g transform="translate(' + x + " " + y + ')">' + P.cash().replace("#7cb342", color || "#7cb342") + '<text x="0" y="36" text-anchor="middle" font-family="Arial" font-weight="900" font-size="18" fill="#1b5e20">' + "" + "</text></g>";
  }

  window.Art = {
    svg: svg, person: person, bubble: bubble, clock: clock, prop: prop, esc: esc,
    scene: function (id) { return S[id] ? S[id]() : svg('<rect width="400" height="250" fill="#eee"/>'); },
    theme: function (id) { return T[id] ? T[id]() : ""; },
    sticker: function (id) { return K[id] ? K[id]() : badge("#ccc", "#999", "", "circle"); },
    icon: icon,
    hasScene: function (id) { return !!S[id]; }
  };
})();
