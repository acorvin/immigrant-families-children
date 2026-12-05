import { select } from "d3-selection";
import { randomLcg } from "d3-random";
import { shuffler } from "d3-array";
import { interpolateNumber } from "d3-interpolate";
import { roomMarkup, figures } from "./room.js";
import { el } from "./svg.js";
import { SEP, NATIONAL, NONCITIZEN, UNINS_CIT, UNINS_NONCIT_PARENT, ramp } from "./story.js";

// buildings are columns x rows of windows; together they hold exactly 100
const BUILDINGS = [[3,4],[4,6],[2,3],[5,4],[3,3],[3,5],[4,3],[2,1]];
const W = 22, H = 30, GX = 12, GY = 16, PAD = 16, GAP = 26, ROOF = 20, DOOR = 24, SKY = 110;
const FILLS = ["#ecd9c2", "#d3dfea", "#f1d2d8", "#dfe7d3", "#f4e3b8", "#e4d7ee"];
const ROOFS = ["#d9a59a", "#9fb4cc", "#c9b08a", "#a9c0ae"];

export function createTown(svg) {
  var closeL, closeR, nightglow, askRows = [], town = null, windows = [], dWins = [], dText = null, ranks = [], ring = null, roomG = null;
  var last = {};

  /* ---------- layout and drawing ---------- */
  function layout(limit) {
    var rows = [], cur = [], curW = 0;
    BUILDINGS.forEach(function (b, idx) {
      var w = b[0] * W + (b[0] - 1) * GX + 2 * PAD;
      var h = b[1] * H + (b[1] - 1) * GY + 2 * PAD + ROOF + DOOR;
      if (cur.length && curW + GAP + w > limit) { rows.push(cur); cur = []; curW = 0; }
      cur.push({ cols: b[0], rows: b[1], w: w, h: h, idx: idx });
      curW += (cur.length > 1 ? GAP : 0) + w;
    });
    rows.push(cur);
    var maxW = 0;
    rows.forEach(function (r) { var s = r.reduce(function (a, b, i) { return a + b.w + (i ? GAP : 0); }, 0); if (s > maxW) maxW = s; });
    return { rows: rows, width: maxW };
  }

  function wobble(x, y, w, h, r, rnd) {
    function j() { return (rnd() - .5) * 1.4; }
    return "M" + (x + r) + "," + (y + j()) + " L" + (x + w - r) + "," + (y + j()) +
      " Q" + (x + w + j()) + "," + y + " " + (x + w + j()) + "," + (y + r) +
      " L" + (x + w + j()) + "," + (y + h) + " L" + (x + j()) + "," + (y + h) +
      " L" + (x + j()) + "," + (y + r) + " Q" + (x + j()) + "," + y + " " + (x + r) + "," + (y + j()) + "Z";
  }

  function build(narrow) {
    var L = layout(narrow ? 620 : 940);
    var margin = 44, vw = L.width + margin * 2, rnd = randomLcg(.11), order = [];
    select(svg).selectAll("*").remove();
    var defs = el("defs", {}, svg);
    var g1 = el("radialGradient", { id: "lampglow" }, defs);
    el("stop", { offset: "0", "stop-color": "#ffe9a8", "stop-opacity": ".9" }, g1);
    el("stop", { offset: "1", "stop-color": "#ffe9a8", "stop-opacity": "0" }, g1);
    var g2 = el("radialGradient", { id: "halo" }, defs);
    el("stop", { offset: "0", "stop-color": "#fff0b0", "stop-opacity": ".95" }, g2);
    el("stop", { offset: "1", "stop-color": "#fff0b0", "stop-opacity": "0" }, g2);
    var cp = el("clipPath", { id: "roomclip" }, defs);
    el("rect", { width: 220, height: 300, rx: 11 }, cp);

    var sky = el("g", {}, svg);
    for (var s = 0; s < 46; s++) {
      el("circle", { cx: (rnd() * vw).toFixed(1), cy: (rnd() * (SKY + 40)).toFixed(1), r: (rnd() * 1 + .6).toFixed(2), "class": "twinkle", style: "--d:" + (rnd() * 3).toFixed(2) + "s" }, sky);
    }
    // friendly moon
    var mx = vw - 96, my = 62;
    el("circle", { cx: mx, cy: my, r: 22, fill: "#fff7dc", stroke: SEP, "stroke-width": .7 }, sky);
    el("path", { d: "M" + (mx - 10) + " " + (my - 2) + "q4 4 8 0M" + (mx + 2) + " " + (my - 2) + "q4 4 8 0M" + (mx - 5) + " " + (my + 8) + "q5 4 10 0", "class": "line" }, sky);
    // dusk clouds: long, soft streaks, lit warm from below, never solid white
    var soft = el("filter", { id: "softcloud", x: "-20%", y: "-80%", width: "140%", height: "260%" }, defs);
    el("feGaussianBlur", { stdDeviation: "2.2" }, soft);
    [[vw * .16, 58, 1.2, 70, 0], [vw * .5, 92, .9, 90, 1], [vw * .78, 44, 1.05, 80, 2], [vw * .34, 24, .7, 110, 3]].forEach(function (c) {
      // the position sits on an outer group, because the drift animation replaces a group's own transform
      var pos = el("g", { transform: "translate(" + c[0].toFixed(1) + "," + c[1] + ") scale(" + c[2] + ")" }, sky);
      var g = el("g", { "class": "cloud", filter: "url(#softcloud)", style: "--dur:" + c[3] + "s;animation-delay:-" + (c[4] * 17) + "s" }, pos);
      [[0, 0, 46, 5, "#f0bfb8", .55], [-16, -5, 30, 4, "#f7d3c4", .5], [20, -4, 26, 3.4, "#f7d3c4", .45], [8, 5, 38, 3, "#a58cb4", .4], [-4, -9, 16, 2.6, "#fde6d2", .4]].forEach(function (s) {
        el("ellipse", { cx: s[0], cy: s[1], rx: s[2], ry: s[3], fill: s[4], opacity: s[5] }, g);
      });
    });

    var y = SKY, total = 0, lastGround = 0;
    L.rows.forEach(function (r, ri) {
      var rowH = Math.max.apply(null, r.map(function (b) { return b.h; }));
      var rowW = r.reduce(function (a, b, i) { return a + b.w + (i ? GAP : 0); }, 0);
      var x = (vw - rowW) / 2, ground = y + rowH;
      el("path", { d: "M10 " + ground + "H" + (vw - 10), "class": "line" }, svg);
      r.forEach(function (b, bi) {
        var top = ground - b.h, bodyTop = top + ROOF;
        var pitched = b.idx % 2 === 0;
        var fill = FILLS[(b.idx * 2 + ri) % FILLS.length];
        if (pitched) {
          var chx = x + b.w * .7;
          el("rect", { x: chx, y: top - 4, width: 9, height: 16, fill: "#cdb79c", "class": "bld" }, svg);
          for (var sm = 0; sm < 2; sm++) el("circle", { cx: chx + 4.5, cy: top - 8, r: 4 + sm, "class": "smoke", style: "animation-delay:" + (sm * 2.4) + "s" }, svg);
          el("path", { d: "M" + (x - 5) + "," + bodyTop + " Q" + (x + b.w / 2) + "," + (top - 6) + " " + (x + b.w + 5) + "," + bodyTop + "Z", fill: ROOFS[b.idx % ROOFS.length], "class": "bld" }, svg);
          el("path", { d: wobble(x, bodyTop, b.w, b.h - ROOF, 3, rnd), fill: fill, "class": "bld" }, svg);
        } else {
          el("path", { d: wobble(x, top + 6, b.w, b.h - 6, 16, rnd), fill: fill, "class": "bld" }, svg);
          el("path", { d: "M" + (x + 8) + " " + (top + 20) + "H" + (x + b.w - 8), "class": "line", "stroke-opacity": .5 }, svg);
        }
        // door
        var dw = 16, dx = x + b.w / 2 - dw / 2;
        el("path", { d: "M" + dx + "," + ground + "V" + (ground - DOOR + 12) + "Q" + dx + "," + (ground - DOOR + 2) + " " + (dx + dw / 2) + "," + (ground - DOOR + 2) + "Q" + (dx + dw) + "," + (ground - DOOR + 2) + " " + (dx + dw) + "," + (ground - DOOR + 12) + "V" + ground + "Z", fill: ROOFS[(b.idx + 1) % ROOFS.length], "class": "bld" }, svg);
        for (var rr = 0; rr < b.rows; rr++) for (var c = 0; c < b.cols; c++) {
          order.push({ x: x + PAD + c * (W + GX), y: bodyTop + PAD + rr * (H + GY) });
        }
        x += b.w;
        if (bi < r.length - 1) {
          var gx = x + GAP / 2;
          if ((b.idx + ri) % 2 === 0) {
            el("rect", { x: gx - 1.5, y: ground - 16, width: 3, height: 16, fill: "#b99a74", "class": "bld" }, svg);
            el("circle", { cx: gx, cy: ground - 22, r: 11, fill: "#bcd3c2", "class": "bld" }, svg);
          } else {
            el("path", { d: "M" + gx + " " + ground + "V" + (ground - 38), "class": "line", "stroke-width": 1.2 }, svg);
            el("circle", { cx: gx, cy: ground - 41, r: 4, fill: "#ffe39a", "class": "bld" }, svg);
          }
          x += GAP;
        }
      });
      y = ground + 46; total = y; lastGround = ground;
    });
    town = { w: vw, h: total - 20 };

    // a fixed shuffle ranks every window, so the rose ones never form a visible pattern
    var ids = shuffler(randomLcg(.21))(order.map(function (_, i) { return i; }));
    var FOLLOW = 20;
    ids.splice(ids.indexOf(FOLLOW), 1); ids.unshift(FOLLOW);
    ranks = []; ids.forEach(function (idx, rank) { ranks[idx] = rank; });

    var f = order[FOLLOW];
    town.fx = f.x; town.fy = f.y;
    el("circle", { cx: f.x + W / 2, cy: f.y + H / 2, r: 34, fill: "url(#halo)", "class": "glow" }, svg);
    windows = [];
    order.forEach(function (o, i) {
      var rect = el("rect", { x: o.x, y: o.y, width: W, height: H, rx: 3, "class": "win", style: "--d:" + ((o.x / vw) * 1.6 + rnd() * .5).toFixed(2) + "s;--td:" + (ranks[i] * .05).toFixed(2) + "s" }, svg);
      rect.rank = ranks[i]; windows.push(rect);
    });
    ring = el("rect", { x: f.x - 4, y: f.y - 4, width: W + 8, height: H + 8, rx: 5, "class": "ring" }, svg);


    // two blocks of one hundred windows each, down the street from the town (used for the coverage beat)
    var BW = 10 * W + 9 * GX + 2 * PAD, BH = 10 * H + 9 * GY + 2 * PAD + ROOF + DOOR, DX = vw + 120, DGAP = 100;
    el("path", { d: "M" + (vw - 10) + "," + lastGround + "H" + (DX + 2 * BW + DGAP + 60), "class": "line" }, svg);
    var dTop = lastGround - BH;
    dText = el("g", { opacity: 0 }, svg);
    dWins = [];
    [[0, "citizen parents", UNINS_CIT], [1, "a noncitizen parent", UNINS_NONCIT_PARENT]].forEach(function (blk) {
      var bx = DX + blk[0] * (BW + DGAP);
      el("path", { d: wobble(bx, dTop + 6, BW, BH - 6, 20, rnd), fill: FILLS[blk[0] === 0 ? 1 : 2], "class": "bld" }, svg);
      var dwx = bx + BW / 2 - 9;
      el("path", { d: "M" + dwx + "," + lastGround + "V" + (lastGround - DOOR + 12) + "Q" + dwx + "," + (lastGround - DOOR + 2) + " " + (dwx + 9) + "," + (lastGround - DOOR + 2) + "Q" + (dwx + 18) + "," + (lastGround - DOOR + 2) + " " + (dwx + 18) + "," + (lastGround - DOOR + 12) + "V" + lastGround + "Z", fill: ROOFS[blk[0]], "class": "bld" }, svg);
      for (var j2 = 0; j2 < 100; j2++) {
        var rect = el("rect", { x: bx + PAD + (j2 % 10) * (W + GX), y: dTop + ROOF + PAD + Math.floor(j2 / 10) * (H + GY), width: W, height: H, rx: 3, "class": "win" }, svg);
        rect.rank = ranks[j2]; rect.limit = blk[2]; rect.style.setProperty("--td", (ranks[j2] * .05).toFixed(2) + "s"); dWins.push(rect);
      }
      var t1 = el("text", { x: bx + BW / 2, y: dTop - 108, "font-size": 60, "text-anchor": "middle", "class": "svgtext" }, dText); t1.textContent = blk[2] + " in 100";
      var t2 = el("text", { x: bx + BW / 2, y: dTop - 66, "font-size": 30, "text-anchor": "middle", "class": "svgtext" }, dText); t2.textContent = "citizen children with";
      var t3 = el("text", { x: bx + BW / 2, y: dTop - 30, "font-size": 30, "text-anchor": "middle", "class": "svgtext" }, dText); t3.textContent = blk[1];
    });
    town.dist = { x0: DX - 30, x1: DX + 2 * BW + DGAP + 30, y0: dTop - 170, y1: lastGround + 24 };

    // the room, scaled so its 220 x 300 sheet fills exactly one window
    roomG = el("g", { transform: "translate(" + f.x + "," + f.y + ") scale(" + (W / 220) + ")", opacity: 0 }, svg);
    var clipped = el("g", { "clip-path": "url(#roomclip)" }, roomG);
    clipped.innerHTML = roomMarkup();
    el("rect", { x: -2.5, y: -2.5, width: 225, height: 305, rx: 13, fill: "none", stroke: SEP, "stroke-width": 5 }, roomG);
    el("rect", { x: -9, y: 298, width: 238, height: 9, rx: 3, fill: "#e2d2b4", stroke: SEP, "stroke-width": .8 }, roomG);
    askRows = [].slice.call(clipped.querySelectorAll(".askRow")); closeL = clipped.querySelector("#closeL"); closeR = clipped.querySelector("#closeR"); nightglow = clipped.querySelector("#nightglow");
    figures(clipped);
    Array.prototype.forEach.call(svg.querySelectorAll('.line:not([fill])'), function (e) { e.setAttribute('fill', 'none'); });
    last = {};
  }


  /* ---------- camera ---------- */
  // every camera is described by what must be visible, and fitted to the frame's real shape
  function box(b, aspect, pad) { var h = Math.max(b.y1 - b.y0, (b.x1 - b.x0) / aspect) * (pad || 1.05); return { cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, h: h }; }
  function cams(aspect) {
    var fx = town.fx, fy = town.fy, wx = fx + W / 2, wy = fy + H / 2;
    var fit = box({ x0: 0, x1: town.w, y0: 60, y1: town.h }, aspect, 1.02);
    var follow = box({ x0: wx - 80, x1: wx + 80, y0: wy - 95, y1: wy + 95 }, aspect, 1);
    var room = box({ x0: fx - 3, x1: fx + W + 3, y0: fy - 3, y1: fy + H + 3.5 }, aspect, 1.04);
    var curtains = box({ x0: fx - 4, x1: fx + W + 4, y0: fy - 3, y1: fy + H + 3.5 }, aspect, 1.06);
    var dist = box(town.dist, aspect, 1.03);
    return [fit, follow, room, fit, fit, dist, fit, curtains, fit];
  }

  // u is the story position (0 to 8); shown is how many windows glow rose in the state view
  function draw(u, aspect, stateCount) {
    var i = Math.min(Math.floor(u), 7), f = u - i;
    var C = cams(aspect), a = C[i], b = C[i + 1];
    var h = Math.exp(interpolateNumber(Math.log(a.h), Math.log(b.h))(f));
    var cx = interpolateNumber(a.cx, b.cx)(f), cy = interpolateNumber(a.cy, b.cy)(f), w = h * aspect;
    svg.setAttribute("viewBox", (cx - w / 2).toFixed(2) + " " + (cy - h / 2).toFixed(2) + " " + w.toFixed(2) + " " + h.toFixed(2));

    roomG.setAttribute("opacity", (1 - ramp((h - 44) / 70)).toFixed(3));
    var close = ramp((u - 6.45) / .5);
    closeL.setAttribute("transform", "translate(" + (112 * close).toFixed(1) + ",0)");
    closeR.setAttribute("transform", "translate(" + (-112 * close).toFixed(1) + ",0)");
    askRows.forEach(function (r, k) { r.setAttribute("opacity", ramp((u - 1.45 - .13 * k) / .18).toFixed(3)); });
    nightglow.setAttribute("opacity", (.28 * close).toFixed(3));
    dText.setAttribute("opacity", ramp((u - 4.3) / .5).toFixed(3));

    var shown = u > 5.5 ? stateCount : (u > 2.55 ? NATIONAL : 0);
    var dotted = u > 3.7 && u < 5.5;
    var pale = u > 4.75 && u < 5.6;
    var showRing = u > .6 && !(u > 1.6 && u < 2.5) && !(u > 6.5 && u < 7.5);
    if (last.shown !== shown || last.dotted !== dotted) {
      windows.forEach(function (w2) { w2.setAttribute("class", "win" + (w2.rank < shown ? " imm" : "") + (dotted && w2.rank >= NATIONAL - NONCITIZEN && w2.rank < NATIONAL ? " nc" : "")); });
      last.shown = shown; last.dotted = dotted;
    }
    if (last.pale !== pale) {
      dWins.forEach(function (w2) { w2.setAttribute("class", "win" + (pale && w2.rank < w2.limit ? " pale" : "")); });
      last.pale = pale;
    }
    if (last.ring !== showRing) { ring.setAttribute("class", "ring" + (showRing ? " on" : "")); last.ring = showRing; }
    return shown;
  }

  return { build: build, draw: draw };
}
