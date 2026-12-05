import { easeCubicInOut } from "d3-ease";
import { interpolateNumber } from "d3-interpolate";
import { SEP } from "./story.js";
import { el } from "./svg.js";

/* ---------- the room behind the followed window (drawn on a 220 x 300 sheet) ---------- */
export function roomMarkup() {
  var s = "";
  s += '<rect width="220" height="300" fill="#f7e0c4"/>';
  for (var i = 0; i < 10; i++) s += '<path d="M' + (i * 22 + 11) + ' 0V238" stroke="#a8793a" stroke-opacity=".1" stroke-width="6"/>';
  s += '<rect y="238" width="220" height="62" fill="#dfb78f"/><path class="line" stroke-opacity=".45" d="M0 238H220M0 254H220M0 270H220M0 286H220"/>';
  s += '<ellipse cx="68" cy="262" rx="54" ry="9" fill="#e9a6b3" opacity=".8"/>';
  // lamp
  s += '<circle class="glow" cx="24" cy="146" r="50" fill="url(#lampglow)"/>';
  s += '<path class="line" d="M24 150V236"/><ellipse class="line" cx="24" cy="237" rx="12" ry="3" fill="#cfc2a8"/>';
  s += '<path class="line" d="M8 150L16 124H32L40 150Z" fill="#ffe7ae"/>';
  // a drawing pinned to the wall
  s += '<g transform="rotate(-4 23 57)"><rect class="line" x="6" y="40" width="34" height="34" fill="#fff"/><path class="line" d="M12 67V55L23 47L34 55V67Z" fill="#f1a0b0"/><circle class="line" cx="32" cy="48" r="4" fill="#ffd36b"/><rect x="17" y="37" width="12" height="5" fill="#c9d8c9" opacity=".8"/></g>';
  // shelf with jars
  s += '<rect class="line" x="178" y="186" width="40" height="4" fill="#c9925f"/><rect class="line" x="182" y="172" width="10" height="14" rx="2" fill="#bcd0dc"/><rect class="line" x="196" y="166" width="10" height="20" rx="2" fill="#f1c6cf"/>';
  // wall clock and a shelf with a plant
  s += '<circle class="line" cx="110" cy="62" r="19" fill="#fffdf8" stroke-width="1.4"/>';
  for (var h12 = 0; h12 < 12; h12++) { var ang = h12 * Math.PI / 6; s += '<path class="line" d="M' + (110 + 15.5 * Math.sin(ang)).toFixed(1) + ' ' + (62 - 15.5 * Math.cos(ang)).toFixed(1) + 'L' + (110 + 17 * Math.sin(ang)).toFixed(1) + ' ' + (62 - 17 * Math.cos(ang)).toFixed(1) + '"/>'; }
  s += '<path class="line" d="M110 62L106 74" stroke-width="1.6"/><path class="line" d="M110 62L121 56" stroke-width="1"/><g id="secondhand"><path d="M110 62V46" stroke="#c06a85" stroke-width=".6" fill="none"/></g><circle cx="110" cy="62" r="1.4" fill="' + SEP + '"/>';
  s += '<rect class="line" x="146" y="104" width="40" height="4" fill="#c9925f"/><rect class="line" x="150" y="92" width="9" height="12" rx="1" fill="#bcd0dc"/><rect class="line" x="160" y="90" width="8" height="14" rx="1" fill="#f1c6cf"/>';
  s += '<path class="line" d="M172 104V98H184V104Z" fill="#e7a3ad"/><path class="line" d="M178 98Q172 88 176 82Q180 90 178 98ZM178 98Q184 88 182 80Q177 90 178 98Z" fill="#9fb9a6"/>';
  // a survey form pinned to the wall: three blank rows, revealed one at a time as the camera arrives
  s += '<g transform="rotate(3 158 51)"><rect class="line" x="139" y="29" width="38" height="46" fill="#fffdf8"/><path class="line" d="M144 37H168" stroke-width="1.1"/>';
  for (var q = 0; q < 3; q++) {
    var qy = 45 + q * 9;
    s += '<g class="askRow"><rect class="line" x="144" y="' + qy + '" width="5" height="5" fill="#fff"/><path class="line" d="M152 ' + (qy + 2.5) + 'H170" stroke-opacity=".6"/></g>';
  }
  s += '<circle cx="158" cy="31.5" r="1.7" fill="#c06a85" stroke="' + SEP + '" stroke-width=".4"/></g>';
  // table, child and paper (the child's arm, head and drawing are animated in figures())
  s += '<path class="line" d="M54 190Q54 178 68 178Q82 178 82 190V208H54Z" fill="#9fb9a6"/>';
  s += '<path d="M57 186L55 198" stroke="#9fb9a6" stroke-width="5" stroke-linecap="round" fill="none"/>';
  s += '<g id="childHead"><circle class="line" cx="68" cy="167" r="10" fill="#c98f68"/><path d="M57 166Q58 153 68 155Q79 153 79 166Q72 160 57 166Z" fill="#3a2a22" stroke="' + SEP + '" stroke-width=".7"/>' +
       '<circle cx="64" cy="169" r=".9" fill="#3a2a22"/><circle cx="72" cy="169" r=".9" fill="#3a2a22"/><path class="line" d="M65 173Q68 176 71 173"/></g>';
  s += '<rect class="line" x="28" y="200" width="84" height="8" rx="3" fill="#cf9a66"/><rect class="line" x="32" y="208" width="5" height="30" fill="#cf9a66"/><rect class="line" x="103" y="208" width="5" height="30" fill="#cf9a66"/>';
  s += '<path class="line" d="M40 200L98 200L92 191L46 191Z" fill="#fff"/><g id="paperArt"></g><g id="childArm"></g>';
  // cat
  s += '<g class="breathe"><ellipse class="line" cx="104" cy="248" rx="15" ry="8" fill="#f4b97e"/><circle class="line" cx="89" cy="245" r="7" fill="#f4b97e"/><path class="line" d="M84 240L85 234L89 238M91 238L94 234L94 241" fill="#f4b97e"/></g><path class="tail line" d="M118 250Q130 248 128 240"/>';
  // stove and the back of the pot
  s += '<rect class="line" x="152" y="206" width="58" height="32" rx="3" fill="#ece6dc"/><circle class="line" cx="166" cy="214" r="2" fill="#fff"/><circle class="line" cx="196" cy="214" r="2" fill="#fff"/>';
  s += '<ellipse class="line" cx="178" cy="192" rx="14" ry="3" fill="#6f7886"/>';
  // parent: body, apron, head (arm and spoon are animated in figures())
  s += '<rect class="line" x="128" y="160" width="28" height="68" rx="12" fill="#86a6c4"/><rect class="line" x="132" y="224" width="8" height="14" fill="#5b6f86"/><rect class="line" x="144" y="224" width="8" height="14" fill="#5b6f86"/>';
  s += '<path class="line" d="M131 186H153V224H131Z" fill="#f6e7d4"/>';
  s += '<g id="parentHead"><circle class="line" cx="142" cy="148" r="11" fill="#a9714f"/><circle class="line" cx="142" cy="134" r="6" fill="#3a2a22"/><path d="M131 146Q132 136 142 137Q153 136 153 146Q146 141 131 146Z" fill="#3a2a22"/>' +
       '<circle cx="138" cy="149" r=".9" fill="#3a2a22"/><circle cx="146" cy="149" r=".9" fill="#3a2a22"/><path class="line" d="M138 153Q142 157 146 153"/></g>';
  s += '<g id="parentArm"></g>';
  // the front of the pot hides the part of the spoon that is inside it
  s += '<path class="line" d="M164 206V192Q178 198 192 192V206Z" fill="#b9c1cc"/>';
  s += '<path class="steam" style="--d:0s" d="M171 188Q167 180 171 172"/><path class="steam" style="--d:1.1s" d="M178 189Q174 180 178 170"/><path class="steam" style="--d:2.2s" d="M185 188Q181 180 185 173"/>';
  // curtains and rod
  s += '<path class="curtainL line" d="M0 6H30Q22 70 28 130Q14 165 0 175Z" fill="#bcd0dc"/><path class="curtainR line" d="M220 6H190Q198 70 192 130Q206 165 220 175Z" fill="#f1c6cf"/>';
  s += '<defs><linearGradient id="pleat" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="28" y2="0" spreadMethod="repeat"><stop offset="0" stop-color="#3b2a1a" stop-opacity=".22"/><stop offset=".32" stop-color="#fff" stop-opacity=".30"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset=".82" stop-color="#3b2a1a" stop-opacity=".2"/><stop offset="1" stop-color="#3b2a1a" stop-opacity=".22"/></linearGradient>';
  s += '<linearGradient id="lightflow" x1="0" x2="1"><stop offset="0" stop-color="#fff2c8" stop-opacity="0"/><stop offset=".5" stop-color="#fff2c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></linearGradient>';
  s += '<linearGradient id="hemshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a1a" stop-opacity=".16"/><stop offset=".12" stop-color="#3b2a1a" stop-opacity="0"/><stop offset=".85" stop-color="#3b2a1a" stop-opacity="0"/><stop offset="1" stop-color="#3b2a1a" stop-opacity=".18"/></linearGradient></defs>';
  var wave = "q-7 8 -14 0" + " t-14 0".repeat(7), waveR = "q7 8 14 0" + " t14 0".repeat(7);
  var dl = "M-120 6H0V294" + wave + "H-120Z",     dr = "M220 6H340V294H332" + wave + "Z";
  function panel(id, d, fill, x0, x1) {
    var p = '<clipPath id="clip' + id + '"><path d="' + d + '"/></clipPath>';
    p += '<g id="' + id + '"><g class="drape"><path d="' + d + '" fill="' + fill + '" class="line"/>';
    p += '<g clip-path="url(#clip' + id + ')"><rect class="fold" x="' + (x0 - 30) + '" y="6" width="200" height="300" fill="url(#pleat)"/>';
    p += '<rect x="' + x0 + '" y="6" width="112" height="300" fill="url(#hemshade)"/>';
    p += '<rect class="flow" x="' + x0 + '" y="6" width="44" height="300" fill="url(#lightflow)"/></g>';
    for (var r = x0 + 7; r < x1; r += 14) p += '<circle cx="' + r + '" cy="6" r="2.2" fill="#b98a58" class="line"/>';
    return p + '</g></g>';
  }
  s += panel("closeL", dl, "#bcd0dc", -112, 0);
  s += panel("closeR", dr, "#f1c6cf", 220, 332);
  s += '<rect id="nightglow" width="220" height="300" fill="#ffe7ae" opacity="0"/>';
  s += '<path class="line" d="M0 7H220" stroke-width="2"/>';
  return s;
}


/* ---------- the two people in the room: jointed arms, driven by sampled motion ---------- */
const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const lerp = (a, b, t) => interpolateNumber(a, b)(t);
const ease = (x) => easeCubicInOut(Math.min(1, Math.max(0, x)));
function saw(s) { return Math.abs(2 * (s - Math.floor(s)) - 1); }
function ik(S, H, l1, l2, prev) {
  var dx = H.x - S.x, dy = H.y - S.y, d = Math.sqrt(dx * dx + dy * dy) || .001, reach = (l1 + l2) * .985;
  if (d > reach) { H = { x: S.x + dx / d * reach, y: S.y + dy / d * reach }; d = reach; dx = H.x - S.x; dy = H.y - S.y; }
  var ux = dx / d, uy = dy / d, a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  var c1 = { x: S.x + ux * a - uy * hh, y: S.y + uy * a + ux * hh }, c2 = { x: S.x + ux * a + uy * hh, y: S.y + uy * a - ux * hh };
  var E;
  if (prev) E = (Math.hypot(c1.x - prev.x, c1.y - prev.y) <= Math.hypot(c2.x - prev.x, c2.y - prev.y)) ? c1 : c2;   // stay on the same side as the last frame
  else E = c1.y >= c2.y ? c1 : c2;                                                                                 // first frame: elbow hangs down
  return { E: E, H: H };
}
function sample(T, dt, fn) { var out = []; for (var t = 0; t <= T + 1e-6; t += dt) out.push(fn(t)); return out; }
function anim(parent, attr, vals, T, extra) {
  if (reduce) return;
  var a = { attributeName: attr, values: vals.join(";"), dur: T + "s", repeatCount: "indefinite" };
  for (var k in extra) a[k] = extra[k];
  el(extra && extra.type ? "animateTransform" : "animate", a, parent);
}
function limb(root, id, S, l1, l2, pose, T, dt, sleeve, skin, w1, w2) {
  var g = root.querySelector(id), P = sample(T, dt, pose), prevE = null, I = P.map(function (p) { var r = ik(S, p.H, l1, l2, prevE); prevE = r.E; return r; });
  function pt(o) { return o.x.toFixed(2) + " " + o.y.toFixed(2); }
  var up = el("path", { d: "M" + pt(S) + "L" + pt(I[0].E), stroke: sleeve, "stroke-width": w1, "stroke-linecap": "round", fill: "none" }, g);
  var fo = el("path", { d: "M" + pt(I[0].E) + "L" + pt(I[0].H), stroke: skin, "stroke-width": w2, "stroke-linecap": "round", fill: "none" }, g);
  var hd = el("circle", { cx: I[0].H.x, cy: I[0].H.y, r: w2 * .62, fill: skin }, g);
  anim(up, "d", I.map(function (o) { return "M" + pt(S) + "L" + pt(o.E); }), T);
  anim(fo, "d", I.map(function (o) { return "M" + pt(o.E) + "L" + pt(o.H); }), T);
  anim(hd, "cx", I.map(function (o) { return o.H.x.toFixed(2); }), T);
  anim(hd, "cy", I.map(function (o) { return o.H.y.toFixed(2); }), T);
  return { g: g, P: P, I: I, pt: pt };
}

export function figures(root) {
  /* the parent: a slow, round stir, and every ten seconds a taste from the spoon */
  var TP = 10, DT = .05, C = { x: 178, y: 184 }, M = { x: 148, y: 158 };
  function m(t) { return ease((t - 6) / 1.2) - ease((t - 8.4) / 1.2); }          // 0 stirring, 1 tasting
  var pp = limb(root, "#parentArm", { x: 152, y: 172 }, 17, 19, function (t) {
    var a = Math.PI * t, mm = m(t), stir = { x: C.x + 5.5 * Math.cos(a), y: C.y + 2.6 * Math.sin(a) };
    var Hh = { x: lerp(stir.x, M.x, mm), y: lerp(stir.y, M.y, mm) - 7 * Math.sin(Math.PI * mm) };
    if (mm > .99) Hh.y += .5 * Math.sin((t - 7.2) * 5);
    return { H: Hh, mm: mm };
  }, TP, DT, "#86a6c4", "#a9714f", 6, 4.6);
  var spoon = el("path", { d: "M0 0L1 1", stroke: "#b98a52", "stroke-width": 1.5, "stroke-linecap": "round", fill: "none" }, pp.g);
  var bowl = el("ellipse", { rx: 2.3, ry: 1.6, fill: "#c9a064", stroke: SEP, "stroke-width": .4 }, pp.g);
  var sp = pp.I.map(function (o, i) {
    var mm = pp.P[i].mm, tip = { x: o.H.x + lerp(-3, 2.5, mm), y: o.H.y + lerp(14, -8, mm) };
    return { H: o.H, T: tip };
  });
  function sd(o) { return "M" + o.H.x.toFixed(2) + " " + o.H.y.toFixed(2) + "L" + o.T.x.toFixed(2) + " " + o.T.y.toFixed(2); }
  spoon.setAttribute("d", sd(sp[0])); bowl.setAttribute("cx", sp[0].T.x); bowl.setAttribute("cy", sp[0].T.y);
  anim(spoon, "d", sp.map(sd), TP);
  anim(bowl, "cx", sp.map(function (o) { return o.T.x.toFixed(2); }), TP);
  anim(bowl, "cy", sp.map(function (o) { return o.T.y.toFixed(2); }), TP);
  var ph = root.querySelector("#parentHead");
  ph.setAttribute("transform", "rotate(3 142 158)");
  anim(ph, "transform", sample(TP, DT, function (t) { return (3 - 6 * m(t)).toFixed(2) + " 142 158"; }), TP, { type: "rotate" });

  /* the child: calm back-and-forth coloring, a pause, a glance up at the parent; the crayon draws what you see */
  var TC = 8.6, DC = .025, S2 = { x: 72, y: 180 };
  function pen(t) {
    var P, L = 0, p;
    if (t < 2.2) { P = { x: 54 + 22 * t / 2.2, y: 197.2 - 2 * saw(t / .55) }; }
    else if (t < 3.0) { p = ease((t - 2.2) / .8); P = { x: lerp(76, 86.8, p), y: 195.2 }; L = Math.sin(Math.PI * p); }
    else if (t < 5.4) { var a = 2 * Math.PI * (t - 3.0) / 1.2; P = { x: 84 + 2.8 * Math.cos(a), y: 195.2 + 2.4 * Math.sin(a) }; }
    else if (t < 6.1) { p = ease((t - 5.4) / .7); P = { x: lerp(86.8, 60, p), y: lerp(195.2, 198.4, p) }; L = 1.2 * Math.sin(Math.PI * p); }
    else if (t < 7.6) { p = (t - 6.1) / 1.5; P = { x: 60 + 14 * p, y: 198.4 - 5 * Math.sin(Math.PI * p) }; }
    else { p = ease((t - 7.6) / 1.0); P = { x: lerp(74, 54, p), y: lerp(198.4, 195.2, p) }; L = 1.6 * Math.sin(Math.PI * p); }
    return { P: P, L: L, H: { x: P.x + 1.5, y: P.y - 3.4 - 2.4 * L } };
  }
  var cp = limb(root, "#childArm", S2, 11, 12, pen, TC, DC, "#9fb9a6", "#c98f68", 5.4, 4.2);
  var cray = el("path", { d: "M0 0L1 1", stroke: "#c06a85", "stroke-width": 2.2, "stroke-linecap": "round", fill: "none" }, cp.g);
  function cd(o) { return "M" + o.H.x.toFixed(2) + " " + o.H.y.toFixed(2) + "L" + (o.H.x - 1.5).toFixed(2) + " " + (o.H.y + 3.4).toFixed(2); }
  var cs = cp.P.map(function (p, i) { return { H: cp.I[i].H }; });
  cray.setAttribute("d", cd(cs[0])); anim(cray, "d", cs.map(cd), TC);
  // strokes are traced from the crayon's own path, then revealed in step with it
  var art = root.querySelector("#paperArt"), whole = el("g", {}, art);
  function stroke(t0, t1, color) {
    var pts = sample(t1 - t0, .03, function (t) { var q = pen(t0 + t).P; return q.x.toFixed(2) + "," + q.y.toFixed(2); });
    var p = el("path", { d: "M" + pts.join("L"), stroke: color, "stroke-width": .9, "stroke-linecap": "butt", "stroke-linejoin": "round", fill: "none", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": reduce ? 0 : 1, opacity: reduce ? 1 : 0 }, whole);
    var k0 = t0 / TC, k1 = t1 / TC;
    anim(p, "stroke-dashoffset", ["1", "1", "0", "0"], TC, { keyTimes: "0;" + k0.toFixed(4) + ";" + k1.toFixed(4) + ";1" });
    anim(p, "opacity", ["0", "1", "1"], TC, { keyTimes: "0;" + (k0 + .0005).toFixed(4) + ";1", calcMode: "discrete" });
  }
  stroke(0, 2.2, "#7d9a86"); stroke(3.0, 5.4, "#e0a030"); stroke(6.1, 7.6, "#c06a85");
  anim(whole, "opacity", ["1", "1", "0", "0"], TC, { keyTimes: "0;.93;.985;1" });
  var ch = root.querySelector("#childHead");
  function win(t, t0, t1) { return ease((t - t0) / .25) * ease((t1 - t) / .25); }
  function ang(t) {
    var v = ease((t - 7.7) / .3) - ease((t - 8.3) / .3);
    var nod = .5 * win(t, 0, 2.2) * Math.sin(t * 2 * Math.PI / .55) + .4 * win(t, 6.1, 7.6) * Math.sin(t * 2 * Math.PI / .75);
    return (5 - 8 * v + nod).toFixed(2) + " 68 177";
  }
  ch.setAttribute("transform", "rotate(" + ang(0) + ")");
  anim(ch, "transform", sample(TC, DC, ang), TC, { type: "rotate" });
  // the clock's second hand
  var sh = root.querySelector("#secondhand");
  anim(sh, "transform", ["0 110 62", "360 110 62"], 60, { type: "rotate" });
}

