/* th-chart.js — the flowchart a pupil completes, draws and runs (Topic 3). Loaded before th.js.
   tools/build-s2.js puts proto/judge.js's CHART-CORE block (chartSlots, chartRead, chartMark) in front of this file as window.ThChartCore,
   so the lesson pages mark a flowchart exactly as the server does. No answer key is ever in this file.
   ThChart.machine runs a chart one step at a time; ThChart.surface is the thing on the screen. */
(function (root) {
"use strict";
/* ---------- a tiny calculator for the words in the shapes: numbers, names, lists, + - * / and one comparison. Never eval. ---------- */
function NoVal(name) { this.noval = name; }
function calc(src, vars) {
  var tk = String(src).match(/"[^"]*"|\d+(?:\.\d+)?|[A-Za-z_]\w*|<=|>=|<>|[-+*\/<>=()\[\]]/g) || [], i = 0;
  function need(v, n) { if (v === undefined || v === null) throw new NoVal(n); return v; }
  function prim() { var t = tk[i++], v;
    if (t === "(") { v = cmp(); i++; return v; }
    if (t === "-") return -prim();
    if (t.charAt(0) === '"') return t.slice(1, -1);
    if (/^\d/.test(t)) return parseFloat(t);
    if (tk[i] === "[") { i++; var ix = cmp(); i++; return need((vars[t] || [])[ix], t + "[" + ix + "]"); }
    return need(vars[t], t); }
  function mul() { var a = prim(), o, b; while (tk[i] === "*" || tk[i] === "/") { o = tk[i++]; b = prim(); a = o === "*" ? a * b : a / b; } return a; }
  function add() { var a = mul(), o, b; while (tk[i] === "+" || tk[i] === "-") { o = tk[i++]; b = mul(); a = o === "+" ? a + b : a - b; } return a; }
  function cmp() { var a = add(), o, b; if (/^(<=|>=|<>|<|>|=)$/.test(tk[i] || "")) { o = tk[i++]; b = add(); return o === "<" ? a < b : o === ">" ? a > b : o === "<=" ? a <= b : o === ">=" ? a >= b : o === "=" ? a === b : a !== b; } return a; }
  return cmp();
}
function show(v) { return typeof v === "number" ? String(Math.round(v * 100) / 100) : String(v); }

/* ---------- the machine: walks HER chart with HER answers, one shape at a time ---------- */
function resolve(spec, ans) {   // the chart as she has made it: every shape with its words and its instruction, every arrow with where it goes
  var opt = {}, N = {}, E = []; (spec.opts || []).forEach(function (o) { opt[o.id] = o; });
  spec.nodes.forEach(function (n) { var o = n.blank ? opt[ans[n.id + ":w"]] : null; N[n.id] = { id: n.id, shape: n.pickShape ? ans[n.id + ":s"] || "" : n.shape, text: n.blank ? (o ? o.t : "") : n.text, op: n.blank ? (o ? o.op : null) : n.op }; });
  (spec.edges || []).forEach(function (e) { var to = e.pickTo ? ans[e.id + ":a"] || "" : e.to; (spec.joins || []).forEach(function (j) { if (j.id === to) to = j.to || (spec.edges.filter(function (x) { return x.id === j.edge; })[0] || {}).to; });
    E.push({ id: e.id, from: e.from, to: to, label: e.pickLabel ? ans[e.id + ":l"] || "" : e.label || "" }); });
  return { nodes: N, edges: E };
}
function machine(spec, ans, input) {   // input(varName) -> number, or undefined when there are no more
  var C = resolve(spec, ans), run = spec.run || {}, L = spec.labels || ["Yes", "No"], vars = {}, k, M;
  for (k in run.vars || {}) vars[k] = run.vars[k];
  M = { vars: vars, seen: [], out: [], n: 0, cur: null, via: null, done: null, say: null };
  function put(v, x) { vars[v] = x; if (M.seen.indexOf(v) < 0) M.seen.push(v); }
  M.step = function () {
    if (M.done) return M;
    if (M.cur === null) M.cur = spec.nodes[0].id; else { M.cur = M.next.to; M.via = M.next.id; }
    var nd = C.nodes[M.cur], outs = C.edges.filter(function (e) { return e.from === M.cur; }), op = nd.op, lab = null; M.n++; M.changed = []; M.say = null; M.next = null;
    try {
      if (op && op[0] === "in") { var x = input ? input(op[1], M) : undefined; if (x === undefined) { M.done = "feed"; M.end = {}; return M; } put(op[1], x); M.changed = [op[1]]; M.say = ["in", { v: op[1], x: show(x) }]; }
      else if (op && op[0] === "out") { var y = calc(op[1], vars); M.out.push(show(y)); M.say = ["out", { x: show(y) }]; }
      else if (op && op[0] === "set") { var bits = []; for (var i = 1; i < op.length; i += 2) { var z = calc(op[i + 1], vars); put(op[i], z); M.changed.push(op[i]); bits.push([op[i], show(z)]); } M.say = ["set", bits]; }
      else if (op && op[0] === "make") { op.slice(1).forEach(function (v) { if (M.seen.indexOf(v) < 0) M.seen.push(v); vars[v] = undefined; }); M.say = ["make", { v: op.slice(1) }]; }
      else if (op && op[0] === "if") { lab = calc(op[1], vars) ? L[0] : L[1]; M.say = ["if", { q: nd.text, x: lab }]; }
      else M.say = M.n === 1 ? ["start", {}] : ["pass", {}];
    } catch (e) { if (!e || e.noval === undefined) throw e; M.done = "noval"; M.end = { v: e.noval }; return M; }
    if (!outs.length) { M.done = nd.shape === "start" || spec.nodes[spec.nodes.length - 1].id === M.cur ? "end" : "stuck0"; M.end = {}; return M; }
    if (lab === null && outs.length > 1) { M.done = "notq"; M.end = {}; return M; }
    M.next = lab === null || (outs.length === 1 && !outs[0].label) ? outs[0] : outs.filter(function (e) { return e.label === lab; })[0];
    if (!M.next || !M.next.to || !C.nodes[M.next.to]) { M.done = lab === null ? "stuck0" : "stuck"; M.end = { x: lab }; return M; }
    if (M.n >= (run.cap || 80)) { M.done = "loop"; M.end = {}; }
    return M; };
  return M;
}

/* ---------- on the screen ---------- */
var NS = "http://www.w3.org/2000/svg";
function svg(tag, at, kids) { var n = document.createElementNS(NS, tag); Object.keys(at || {}).forEach(function (k) { n.setAttribute(k, at[k]); }); (kids || []).forEach(function (c) { n.appendChild(c); }); return n; }
var PTS = { io: "11,1.5 99,1.5 89,98.5 1,98.5", decision: "50,1 99.3,50 50,99 0.7,50" };
function shapePic(shape) {   // drawn to the size of its box, so the words always sit inside
  if (PTS[shape]) return svg("svg", { "class": "chsh", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" }, [svg("polygon", { points: PTS[shape], "vector-effect": "non-scaling-stroke" })]);
  var s = document.createElement("span"); s.className = "chsh"; s.setAttribute("aria-hidden", "true"); return s; }

function surface(spec, o, H) {
  var Core = root.ThChartCore, el = H.el, fmt = H.fmt, S = H.S, clear = H.clear, slots = Core.chartSlots(spec), ans = {}, marks = null, locked = false, act = null, R = null, showing = null;
  var opt = {}, node = {}, edge = {}, rows = 1, cols = spec.cols || 1; (spec.opts || []).forEach(function (x) { opt[x.id] = x; }); var gapN = 0; spec.nodes.forEach(function (n) { node[n.id] = n; n.i = n.blank || n.pickShape ? ++gapN : 0; rows = Math.max(rows, n.r + 1); }); (spec.edges || []).forEach(function (e) { edge[e.id] = e; });
  var dispO = H.order((spec.opts || []).length, o.seed || "chart:" + (spec.opts || []).map(function (x) { return x.id; }).join());   // always mixed: in the data they stand in answer order
  var wrap = el("div.chart"), inn = el("div.chartin" + (slots.length ? "" : ".noslots")), box = el("div.chartbox", { attr: { role: "group", "aria-label": S["chart.aria.chart"] } }), lines = svg("svg", { "class": "chlines", "aria-hidden": "true" }), side = el("div.chartside");
  box.style.gridTemplateColumns = "repeat(" + cols + ",minmax(0,1fr))"; wrap.appendChild(inn); inn.appendChild(box); inn.appendChild(side); box.appendChild(lines);
  var tray = el("div.chtray"), runBox = el("div.chrun"); if (slots.length) side.appendChild(tray); if (spec.run) side.appendChild(runBox);
  function back(e, to) { var a = node[e.from], b = node[to]; return !!(a && b && a.c === b.c && b.r <= a.r); }
  var lm = (spec.edges || []).some(function (e) { return node[e.from].c === 0 && (e.pickTo || back(e, e.to)); }), rm = (spec.edges || []).some(function (e) { return node[e.from].c === cols - 1 && (e.pickTo || back(e, e.to)) && cols > 1; });
  box.classList.toggle("lm", lm); box.classList.toggle("rm", rm);
  function A() { return showing || ans; }
  function val(id) { return A()[id] || ""; }
  function nameOf(id) { var n = node[id]; if (n) return n.blank ? (opt[val(id + ":w")] || {}).t || fmt("chart.shape.n", { n: n.i }) : n.text; var j = (spec.joins || []).filter(function (x) { return x.id === id; })[0]; return j ? j.label : ""; }
  function slotText(s, v) { return !v ? "" : s.kind === "words" ? (opt[v] || {}).t || v : s.kind === "shape" ? S["chart.shape." + v] || v : s.kind === "label" ? v : nameOf(v); }
  function get() { var p = slots.filter(function (s) { return ans[s.id]; }).map(function (s) { return s.id + "=" + ans[s.id]; }); return p.join(";"); }
  function firstEmpty(from) { var i, k = Math.max(0, from || 0); for (i = 0; i < slots.length; i++) { var s = slots[(k + i) % slots.length]; if (!ans[s.id]) return s; } return null; }
  /* in a Learn play a card of the wrong kind is sent back at once, with the reason. In partner rounds and past papers any card may go anywhere. */
  function kindOf(x) { var k = x && x.op && x.op[0]; return k === "if" ? "decision" : k === "in" || k === "out" ? "io" : "process"; }
  var kindNote = "";
  function wrongKind(s, v) { return !!o.kinds && s.kind === "words" && !s.node.pickShape && kindOf(opt[v]) !== s.node.shape; }
  function put(s, v, kb) { if (locked || !s) return; kindNote = ""; var toStart = !!o.kinds && s.kind === "arrow" && node[v] && node[v].shape === "start" && node[v].r === 0; if (toStart || wrongKind(s, v)) { kindNote = toStart ? S["chart.kind.start"] : fmt("chart.kind." + (kindOf(opt[v]) === "io" ? opt[v].op[0] : kindOf(opt[v])), { x: opt[v].t }); act = s; help = false; paint(); if (kb) { var g = tray.querySelector("button"); if (g) g.focus(); } return; } ans[s.id] = v; help = false; act = firstEmpty(slots.indexOf(s) + 1); stopRun(); paint(); (o.onChange || function () {})(); if (kb) { var f = tray.querySelector("button"); if (f) f.focus(); } if (act) keepSeen(act); }
  function tapSlot(s) { if (locked) return; if (ans[s.id] && act !== s) { delete ans[s.id]; stopRun(); act = s; paint(); (o.onChange || function () {})(); return; } act = s; paint(); }
  function keepSeen(s) { var b = s.kind === "words" || s.kind === "shape" ? nodeEl[s.node.id] : pills[s.id]; if (!b) return; var r = b.getBoundingClientRect(), t = tray.getBoundingClientRect(), floor = t.top > r.top && t.left < r.right ? Math.min(t.top, innerHeight) : innerHeight; if (r.bottom > floor - 8 || r.top < 70) b.scrollIntoView({ block: "center", behavior: document.documentElement.classList.contains("no-motion") ? "auto" : "smooth" }); }

  /* the shapes */
  var nodeEl = {}, pills = {};
  spec.nodes.forEach(function (n) {
    var mine = slots.filter(function (s) { return s.node === n; }), b = el(mine.length ? "button.chn" : "div.chn", { attr: { "data-n": n.id, style: "grid-column:" + (n.c + 1) + ";grid-row:" + (n.r + 1) } });
    if (mine.length) b.type = "button";
    b.addEventListener("click", function () { if (dragged) return; if (act && act.kind === "arrow" && act.edge.from !== n.id && !locked) return put(act, n.id); if (!mine.length) return; tapSlot(mine.filter(function (s) { return !ans[s.id]; })[0] || (act && mine.indexOf(act) >= 0 ? act : mine[mine.length - 1])); });
    if (mine.length) b.addEventListener("pointerdown", function (ev) { var w = mine.filter(function (s) { return s.kind === "words" && ans[s.id]; })[0]; if (w) drag(ev, w, ans[w.id]); });
    nodeEl[n.id] = b; box.appendChild(b); });
  slots.filter(function (s) { return s.edge; }).forEach(function (s) { var b = el("button.chpill." + s.kind, { type: "button", on: { click: function () { if (!dragged) tapSlot(s); }, pointerdown: function (ev) { if (s.kind === "arrow") drag(ev, s, null); } } }); pills[s.id] = b; box.appendChild(b); });
  (spec.edges || []).filter(function (e) { return e.label; }).forEach(function (e) { var b = el("span.chpill.fixed", { text: e.label }); pills[e.id + ":l"] = b; box.appendChild(b); });
  var joinEl = {}; (spec.joins || []).forEach(function (j) { var b = el("button.chjoin", { type: "button", attr: { "aria-label": j.label, "data-n": j.id, tabindex: "-1" }, on: { click: function () { if (act && act.kind === "arrow") put(act, j.id); } } }); joinEl[j.id] = b; box.appendChild(b); });

  /* dragging: a card onto a shape (the whole shape catches it), or the end of an arrow onto the shape it goes to */
  var dragged = false;
  function drag(ev, from, v) {
    if (locked || ev.button > 0) return; var x0 = ev.clientX, y0 = ev.clientY, g = null, arrow = from && from.kind === "arrow", hot = null, src = ev.currentTarget;
    function at(e) { var hit = document.elementsFromPoint(e.clientX, e.clientY).map(function (n) { return n.closest && n.closest("[data-n]"); }).filter(function (n) { return n && box.contains(n); })[0]; if (!hit) return null; var id = hit.getAttribute("data-n");
      return arrow ? (id !== from.edge.from ? hit : null) : (node[id] && node[id].blank ? hit : null); }
    function mv(e) { if (!g) { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 7) return; dragged = true; if (arrow) { act = from; delete ans[from.id]; stopRun(); paint(); } g = arrow ? svg("path", { "class": "chl rub" }) : el("div.chghost", { text: opt[v].t }); if (arrow) lines.appendChild(g); else document.body.appendChild(g); src.classList.add("lift"); }
      e.preventDefault(); if (arrow) { var b0 = box.getBoundingClientRect(), p0 = stub(from.edge); g.setAttribute("d", "M" + p0[0] + " " + p0[1] + "L" + (e.clientX - b0.left) + " " + (e.clientY - b0.top)); } else g.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px) translate(-50%,-60%)";
      var h = at(e); if (h !== hot) { if (hot) hot.classList.remove("hot"); hot = h; if (hot) hot.classList.add("hot"); } }
    function up(e) { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); src.classList.remove("lift"); if (hot) hot.classList.remove("hot");
      if (!g) return; g.remove(); var h = e.type === "pointerup" ? at(e) : null; setTimeout(function () { dragged = false; }, 0);
      if (arrow) { if (h) put(from, h.getAttribute("data-n")); return; }
      if (!h) { if (from) { delete ans[from.id]; act = from; stopRun(); paint(); (o.onChange || function () {})(); } return; }   // dropped off the chart: the card goes back
      var to = slots.filter(function (s) { return s.id === h.getAttribute("data-n") + ":w"; })[0], was = ans[to.id]; if (from && from !== to && !wrongKind(to, v)) { if (was) ans[from.id] = was; else delete ans[from.id]; } put(to, v); }
    document.addEventListener("pointermove", mv, { passive: false }); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  }

  /* the tray: only what the glowing gap needs */
  var help = false, demo = null;
  function hintOf(s) { return (spec.hints || {})[s.id] || S["chart.help." + (s.kind === "words" ? (s.node.pickShape ? "any" : s.node.shape) : s.kind)]; }
  function showMe() {   // the hint in words, then a hand-free show of the move: a card travels from the tray to the glowing gap and back out
    help = true; kindNote = ""; paint(); if (demo) demo.remove(); var from = tray.querySelector(".chopts button"), to = act && (act.edge ? pills[act.id] : nodeEl[act.node.id]); keepSeen(act);
    if (!from || !to || document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion:reduce)").matches || !from.animate) return;
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), g = demo = el("div.chghost", { text: S["chart.help.card"], attr: { "aria-hidden": "true" } }); document.body.appendChild(g);
    function tr(r) { return "translate(" + (r.left + r.width / 2 - g.offsetWidth / 2) + "px," + (r.top + r.height / 2 - g.offsetHeight / 2) + "px)"; }
    g.animate([{ transform: tr(a), opacity: 0 }, { transform: tr(a), opacity: 1, offset: .15 }, { transform: tr(b), opacity: 1, offset: .75 }, { transform: tr(b), opacity: 0 }], { duration: 1700, easing: "ease-in-out", fill: "both" }).onfinish = function () { g.remove(); if (demo === g) demo = null; };
  }
  function paintTray() {
    if (!slots.length) return; clear(tray); if (locked) { tray.classList.add("hidden"); return; } tray.classList.remove("hidden");
    var left = slots.filter(function (s) { return !ans[s.id]; }).length;
    tray.appendChild(el("p.chjob", { attr: { "aria-live": "polite" }, text: act ? S["chart.job." + act.kind] : S["chart.job.done"] })); if (left) tray.appendChild(el("span.chleft", { text: fmt("chart.left", { n: left }).replace(/^1 gaps/, "1 gap") }));
    if (!act) return; var row = el("div.chopts." + act.kind); tray.appendChild(row);
    if (act.kind === "words") { var used = slots.map(function (s) { return s.kind === "words" && ans[s.id]; }); dispO.forEach(function (i) { var x = spec.opts[i]; if (used.indexOf(x.id) >= 0) return; row.appendChild(el("button.chcard", { type: "button", attr: { "data-v": x.id }, on: { click: function (ev) { if (!dragged) put(act, x.id, ev.detail === 0); }, pointerdown: function (ev) { drag(ev, null, x.id); } } }, [el("span", { html: soft(x.t) })])); }); }
    else if (act.kind === "shape") ["process", "decision", "start", "io"].forEach(function (k) { var b = el("button.chsym", { type: "button", attr: { "data-v": k, "aria-label": S["chart.pic." + k] }, on: { click: function (ev) { put(act, k, ev.detail === 0); } } }); b.appendChild(el("span.pic.sh-" + k, {}, [shapePic(k)])); row.appendChild(b); });
    else if (act.kind === "label") (spec.labels || ["Yes", "No"]).forEach(function (v) { row.appendChild(el("button.chcard", { type: "button", text: v, attr: { "data-v": v }, on: { click: function (ev) { put(act, v, ev.detail === 0); } } })); });
    else spec.nodes.filter(function (n) { return n.id !== act.edge.from; }).map(function (n) { return n.id; }).concat((spec.joins || []).map(function (j) { return j.id; })).forEach(function (id) { row.appendChild(el("button.chcard", { type: "button", text: nameOf(id), attr: { "data-v": id }, on: { click: function (ev) { put(act, id, ev.detail === 0); }, mouseenter: function () { var t = nodeEl[id] || joinEl[id]; t.classList.add("hot"); }, mouseleave: function () { var t = nodeEl[id] || joinEl[id]; t.classList.remove("hot"); } } })); });
    if (kindNote) tray.appendChild(el("p.chhelp.chkind", { text: kindNote, attr: { "aria-live": "polite" } }));
    if (help) tray.appendChild(el("p.chhelp", { text: hintOf(act), attr: { "aria-live": "polite" } })); tray.appendChild(el("button.chstuck", { type: "button", text: S["chart.stuck"], on: { click: showMe } }));
  }
  function soft(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/(\[|[+*\/] )/g, "<wbr>$1"); }

  function paint() {
    var cell = {}; if (marks && !showing) slots.forEach(function (s, i) { cell[s.id] = marks.cells[i]; });
    spec.nodes.forEach(function (n) {
      var b = nodeEl[n.id], w = n.id + ":w", s = n.id + ":s", sh = n.pickShape ? val(s) : n.shape, txt = n.blank ? (opt[val(w)] || {}).t || "" : n.text, has = n.blank || n.pickShape;
      clear(b); b.className = "chn sh-" + (sh || "none") + (has ? " gap" : "") + ((n.blank && !val(w)) || (n.pickShape && !val(s)) ? " empty" : "") + (act && act.node === n && !locked ? " act" : "") + (act && act.kind === "arrow" && act.edge.from !== n.id && !locked ? " aim" : "");
      b.appendChild(shapePic(sh)); b.appendChild(el("span.cht", { html: txt ? soft(txt) : "" + (n.pickShape && !sh ? S["chart.shapeq"] : S["chart.gap"]) }));
      if (has) { b.appendChild(el("i.chno", { text: String(n.i), "aria-hidden": "true" })); b.disabled = locked; b.setAttribute("aria-label", fmt("chart.aria.words", { n: n.i, v: (txt || S["chart.aria.empty"]) + (n.pickShape && sh ? ", " + S["chart.pic." + sh] : "") })); }
      if (cell[w] !== undefined || cell[s] !== undefined) { var bad = cell[w] === 0 || cell[s] === 0; b.classList.add(bad ? "wrong" : "right");
        if (bad && marks.want) { var fx = []; if (cell[s] === 0) fx.push(fmt("chart.fix.shape", { v: S["chart.shape." + marks.want[s][0]] })); if (cell[w] === 0) fx.push("✓ " + opt[marks.want[w][0]].t); fx.forEach(function (t) { b.appendChild(el("span.chfix", { html: soft(t) })); }); } }
    });
    slots.filter(function (x) { return x.edge; }).forEach(function (x) { var p = pills[x.id], v = val(x.id), a = nameOf(x.edge.from); p.className = "chpill " + x.kind + (v ? "" : " empty") + (act === x && !locked ? " act" : ""); p.disabled = locked; clear(p);
      p.appendChild(document.createTextNode(x.kind === "label" ? v || "?" : v ? "↺" : S["chart.goes"])); p.setAttribute("aria-label", fmt("chart.aria." + x.kind, { a: a, v: slotText(x, v) || S["chart.aria.empty"] }));
      if (cell[x.id] !== undefined) { p.classList.add(cell[x.id] ? "right" : "wrong"); if (!cell[x.id] && x.kind === "label" && marks.want) p.appendChild(el("b.chfix", { text: " ✓ " + marks.want[x.id][0] })); if (x.kind === "arrow") p.firstChild.textContent = cell[x.id] ? "✓" : "✗"; } });
    Object.keys(joinEl).forEach(function (j) { joinEl[j].classList.toggle("aim", !!(act && act.kind === "arrow" && !locked)); });
    paintTray(); paintRun(); draw();
  }

  /* arrows: measured from the shapes, so they always meet them whatever the words do to the size */
  function rect(id) { var b = nodeEl[id]; if (!b) return null; var l = b.offsetLeft, t = b.offsetTop, w = b.offsetWidth, h = b.offsetHeight, sh = node[id].pickShape ? val(node[id].id + ":s") : node[id].shape, ins = sh === "io" ? w * 0.055 : 0; return { l: l + ins, r: l + w - ins, t: t, b: t + h, x: l + w / 2, y: t + h / 2, c: node[id].c, row: node[id].r }; }
  function joinPt(id) { var j = (spec.joins || []).filter(function (x) { return x.id === id; })[0]; if (!j) return null; var e = edge[j.edge], a = rect(e.from), b = rect(e.to); return [a.x, (a.b + b.t) / 2, a.c]; }
  function lastOne(e) { return !(spec.edges || []).some(function (x) { return x !== e && x.from === e.from; }) && !spec.nodes.some(function (n) { return n.c === node[e.from].c && n.r > node[e.from].r; }); }
  function stub(e) { var a = rect(e.from); return node[e.from].c === 0 ? [Math.max(14, a.l - 24), a.y] : [a.x, a.t - 18]; }
  function path(e, to) {   // [[x,y],…] from the edge of one shape to the edge of the next
    var a = rect(e.from), j = joinPt(to), b = j ? null : rect(to), W = box.clientWidth, tc = j ? j[2] : b.c, ty = j ? j[1] : b.y;
    if (!j && a.row === b.row) { var dy = e.pickTo ? 12 : 0; return a.c < b.c ? [[a.r, a.y + dy], [b.l, b.y + dy]] : [[a.l, a.y + dy], [b.r, b.y + dy]]; }
    if (tc === a.c) { if (!j && b.row === a.row + 1) return [[a.x, a.b], [b.x, b.t]];
      var x = a.c === 0 ? 14 : W - 14; return a.c === 0 ? [[a.l, a.y], [x, a.y], [x, ty], [j ? j[0] : b.l, ty]] : [[a.r, a.y], [x, a.y], [x, ty], [j ? j[0] : b.r, ty]]; }
    if (tc < a.c) { var up = ty < a.y, clearWay = !spec.nodes.some(function (n) { return n.c === a.c && (up ? n.r < a.row && nodeEl[n.id].offsetTop + nodeEl[n.id].offsetHeight > ty - 10 : n.r > a.row && nodeEl[n.id].offsetTop < ty + 10); }), ex = j ? j[0] : b.r;
      if (clearWay) return [[a.x, up ? a.t : a.b], [a.x, ty], [ex, ty]];
      return [[a.l, a.y + 12], [(rectGap(tc) || a.l - 20), a.y + 12], [(rectGap(tc) || a.l - 20), ty], [ex, ty]]; }
    var gx = rectGap(a.c) || a.r + 20; return [[a.r, a.y], [gx, a.y], [gx, ty], [j ? j[0] : b.l, ty]];
  }
  function rectGap(c) { var L = 0, Rr = 1e9; spec.nodes.forEach(function (n) { var r = nodeEl[n.id]; if (n.c === c) L = Math.max(L, r.offsetLeft + r.offsetWidth); if (n.c === c + 1) Rr = Math.min(Rr, r.offsetLeft); }); return Rr < 1e9 ? (L + Rr) / 2 : 0; }
  function dOf(p) { return p.map(function (q, i) { return (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(""); }
  function head(p, cls) { var z = p[p.length - 1], y = p[p.length - 2], a = Math.atan2(z[1] - y[1], z[0] - y[0]) * 180 / Math.PI; return svg("path", { "class": "chhead " + cls, d: "M0 0L-11 -6L-11 6Z", transform: "translate(" + z[0].toFixed(1) + " " + z[1].toFixed(1) + ") rotate(" + a.toFixed(1) + ")" }); }
  function line(p, cls, id) { var l = svg("path", { "class": "chl " + cls, d: dOf(p) }); if (id) l.setAttribute("data-e", id); lines.appendChild(l); lines.appendChild(head(p, cls)); return l; }
  var paths = {};
  function draw() {
    if (!box.isConnected || !box.clientWidth) return; while (lines.firstChild) lines.removeChild(lines.firstChild); paths = {};
    lines.setAttribute("width", box.clientWidth); lines.setAttribute("height", box.clientHeight); lines.setAttribute("viewBox", "0 0 " + box.clientWidth + " " + box.clientHeight);
    (spec.edges || []).forEach(function (e) {
      var to = e.pickTo ? val(e.id + ":a") : e.to, i = slots.findIndex(function (s) { return s.id === e.id + ":a"; }), ok = marks && !showing && i >= 0 ? marks.cells[i] : null, lit = R && R.M && R.M.via === e.id ? " lit" : "", p;
      if (to) { p = paths[e.id] = path(e, to); line(p, (ok === 0 ? "wrong" : ok === 1 ? "right" : "") + (act && act.edge === e && !locked ? " act" : "") + lit, e.id); if (ok === 0 && marks.want) line(path(e, marks.want[e.id + ":a"][0]), "want"); }
      else { var a = rect(e.from), z = stub(e); p = node[e.from].c === 0 ? [[a.l, a.y], z] : [[a.x, a.t], z]; lines.appendChild(svg("path", { "class": "chl miss" + (act && act.edge === e ? " act" : ""), d: dOf(p) })); }
      var pl = pills[e.id + ":l"]; if (pl && to) { var m = p.length === 2 ? [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2] : [(p[0][0] + p[1][0]) / 2, p[0][1]]; pl.style.left = m[0] + "px"; pl.style.top = m[1] + "px"; }
      var pa = pills[e.id + ":a"]; if (pa) { var q = to ? (p.length > 2 ? [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2] : [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]) : stub(e), hw = pa.offsetWidth / 2 + 2; pa.style.left = Math.max(hw, Math.min(box.clientWidth - hw, q[0])) + "px"; pa.style.top = q[1] + "px"; }
    });
    Object.keys(joinEl).forEach(function (j) { var q = joinPt(j); joinEl[j].style.left = q[0] + "px"; joinEl[j].style.top = q[1] + "px"; });
    if (R && R.M && R.M.cur && nodeEl[R.M.cur]) nodeEl[R.M.cur].classList.add("now");
  }
  if (root.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(box); else root.addEventListener("resize", draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);

  /* run it */
  var inputs = {}, afterOnly = !!o.runAfter; ((spec.run || {}).ask || []).forEach(function (q) { inputs[q.v] = q.start; });
  function stopRun() { if (R && R.t) clearTimeout(R.t); if (R && R.ball) R.ball.remove(); R = null; showing = null; }
  function ready() { return slots.every(function (s) { return !!ans[s.id]; }); }
  function feeder() { var f = 0, run = spec.run; return function (v) { if (inputs[v] !== undefined) return inputs[v]; if (run.feed) return run.feed[f++]; return undefined; }; }
  function begin(which) { stopRun(); showing = which === "right" && marks && marks.want ? first(marks.want) : null; R = { which: which, M: machine(spec, A(), feeder()) }; R.M.step(); paint(); follow(); told(); }
  function told() { if (o.onRun && R) o.onRun(R.M, inputs); }
  function first(w) { var x = {}; Object.keys(w).forEach(function (k) { x[k] = w[k][0]; }); return x; }
  function step(auto) { if (!R || R.M.done || R.busy) return; var from = R, M = R.M, e = M.next, p = e && paths[e.id], still = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    function land() { if (R !== from) return; R.busy = false; if (R.ball) { R.ball.remove(); R.ball = null; } M.step(); paint(); follow(); told(); if (auto && !M.done) R.t = setTimeout(function () { step(true); }, still ? 350 : 520); }
    if (!p || still) return land();
    R.busy = true; Object.keys(nodeEl).forEach(function (k) { nodeEl[k].classList.remove("now"); }); var pathEl = lines.querySelector('[data-e="' + e.id + '"]'), len = pathEl.getTotalLength(), t0 = null, dur = Math.min(700, 180 + len * 1.4), ball = svg("circle", { "class": "chball", r: 9 }); lines.appendChild(ball); R.ball = ball; pathEl.classList.add("lit");
    (function tick(t) { if (R !== from || !ball.isConnected) { if (R === from) land(); return; } if (t0 === null && t) t0 = t; var k = t0 ? Math.min(1, (t - t0) / dur) : 0, q = pathEl.getPointAtLength(len * k); ball.setAttribute("cx", q.x); ball.setAttribute("cy", q.y); if (k < 1) requestAnimationFrame(tick); else land(); })(undefined);
  }
  function follow() { if (!R || !R.M.cur) return; var b = nodeEl[R.M.cur], r = b.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 20) b.scrollIntoView({ block: "center", behavior: "smooth" }); }
  function sayOf(M) { var z = M.say, t = ""; if (z) { if (z[0] === "set") t = z[1].map(function (b) { return fmt("chart.say.set", { v: b[0], x: b[1] }); }).join(" "); else if (z[0] === "make") { var l = z[1].v; t = fmt("chart.say.make", { v: l.length > 1 ? l.slice(0, -1).join(", ") + S["list.and"] + l[l.length - 1] : l[0] }); } else t = fmt("chart.say." + z[0], z[1]); }
    if (M.done === "end") return (z && z[0] !== "pass" && z[0] !== "start" ? t + " " : "") + S["chart.end.end"]; if (M.done) return (M.done === "loop" || M.done === "stuck" ? t.replace(/ ?Follow.*$/, "") + " " : "") + fmt("chart.end." + M.done, M.end || {}); return t; }
  function paintRun() {
    if (!spec.run) return; var foc = document.activeElement && runBox.contains(document.activeElement) ? document.activeElement.getAttribute("data-b") : null; clear(runBox);
    if (afterOnly && !marks) { runBox.classList.add("hidden"); return; } runBox.classList.remove("hidden");
    runBox.appendChild(el("p.chjob", { text: S["chart.run.head"] })); var acts = el("div.chacts"); function btn(b, cls, key, fn, off) { acts.appendChild(el("button.btn" + cls, { type: "button", text: S[key], disabled: !!off, attr: { "data-b": b }, on: { click: fn } })); }
    if (!ready() && slots.length && !marks) { runBox.appendChild(el("p.chsmall", { text: S["chart.run.wait"] })); return; }
    var ask = (spec.run.ask || []), live = spec.run.live; if (ask.length && (!R || live)) { if (!live) runBox.appendChild(el("p.chsmall", { text: S["chart.run.set"] })); var ar = el("div.chask"); ask.forEach(function (q) { var lo = q.min == null ? 0 : q.min, hi = q.max == null ? 20 : q.max, out = el("output", { text: String(inputs[q.v]) }); function to(n) { inputs[q.v] = Math.max(lo, Math.min(hi, n)); out.textContent = String(inputs[q.v]); if (rg) rg.value = inputs[q.v]; }
        var rg = live ? el("input", { type: "range", attr: { min: lo, max: hi, step: 1, "aria-label": fmt("chart.run.slide", { v: q.v }) }, on: { input: function () { to(+rg.value); } } }) : null; if (rg) rg.value = inputs[q.v];
        ar.appendChild(el("div.chnum" + (live ? ".live" : ""), {}, [el("b", { text: q.v }), rg || el("button", { type: "button", text: "−", attr: { "aria-label": fmt("chart.run.less", { v: q.v }) }, on: { click: function () { to(inputs[q.v] - 1); } } }), out, rg ? null : el("button", { type: "button", text: "+", attr: { "aria-label": fmt("chart.run.more", { v: q.v }) }, on: { click: function () { to(inputs[q.v] + 1); } } })])); }); runBox.appendChild(ar); }
    if (R) { var M = R.M; runBox.appendChild(el("p.chsay" + (M.done && M.done !== "end" && M.done !== "feed" ? ".bad" : M.done ? ".good" : ""), { attr: { "aria-live": "polite" }, text: sayOf(M) }));
      var vb = el("div.chvars"); vb.appendChild(el("span.chcap", { text: S["chart.run.vars"] })); if (!M.seen.length) vb.appendChild(el("span.chnone", { text: S["chart.run.none"] })); M.seen.forEach(function (v) { vb.appendChild(el("span.chvar" + (M.changed && M.changed.indexOf(v) >= 0 ? ".new" : ""), {}, [el("i", { text: v }), el("b", { text: M.vars[v] === undefined ? S["chart.run.nov"] : show(M.vars[v]) })])); }); runBox.appendChild(vb);
      if (spec.nodes.some(function (n) { return n.op && n.op[0] === "out"; }) || (spec.opts || []).some(function (x) { return x.op && x.op[0] === "out"; })) { var ob = el("div.chout"); ob.appendChild(el("span.chcap", { text: S["chart.run.out"] })); ob.appendChild(el("pre", { text: M.out.length ? M.out.join("\n") : " " })); runBox.appendChild(ob); }
      if (spec.run.show === "fan") { var on = M.vars.fan === "on"; var fan = el("div.chfan" + (on ? ".on" : "")); fan.appendChild(svg("svg", { viewBox: "0 0 64 64", "aria-hidden": "true" }, [svg("circle", { "class": "ring", cx: 32, cy: 32, r: 29 }), svg("g", { "class": "spin" }, [0, 120, 240].map(function (d) { return svg("path", { "class": "bl", d: "M32 32C20 26 20 10 32 8C42 10 40 24 32 32Z", transform: "rotate(" + d + " 32 32)" }); })), svg("circle", { "class": "hub", cx: 32, cy: 32, r: 5 })])); fan.appendChild(el("span", { text: S[on ? "chart.fan.on" : "chart.fan.off"] })); runBox.appendChild(fan); }
      if (!M.done) { btn("next", "", "chart.run.next", function () { if (R && R.t) { clearTimeout(R.t); R.t = null; } step(false); }); if (!live) btn("all", ".sec", "chart.run.all", function () { step(true); }); }
      btn("again", ".quiet", "chart.run.again", function () { var w = R ? R.which : "mine"; stopRun(); paint(); if (!ask.length || live) begin(w); }); }
    else btn("go", "", slots.length ? "chart.run.mine" : "chart.run.go", function () { begin("mine"); });
    if (marks && marks.want && marks.cells.indexOf(0) >= 0) btn("right", ".sec", R && R.which === "right" ? "chart.run.mine" : "chart.run.right", function () { begin(R && R.which === "right" ? "mine" : "right"); });
    runBox.appendChild(acts); if (foc) { var f = runBox.querySelector('[data-b="' + foc + '"]') || runBox.querySelector("[data-b]"); if (f) f.focus({ preventScroll: true }); }
  }

  var api = { kind: "chart", el: wrap, redraw: draw, get: get, complete: ready, emptyMsg: null,
    set: function (v) { ans = Core.chartRead(v); stopRun(); marks = null; act = locked ? null : firstEmpty(0); paint(); },
    disable: function (b) { locked = !!b; wrap.classList.toggle("off", locked); act = locked ? null : firstEmpty(0); paint(); },
    // rv.ansKey holds the accepted answers, sent only after checking: the alternative that fits her own answer is the one shown
    verdict: function (res, rv) { var key = rv && rv.ansKey, m = key ? Core.chartMark(spec, key, ans) : null; marks = { cells: res.cells || (m && m.cells) || [], want: m && m.want }; stopRun(); paint(); return marks.cells.every(function (c) { return c === 1; }); },
    clearMarks: function () { marks = null; stopRun(); paint(); },
    parts: function (a) { var x = typeof a === "string" ? Core.chartRead(a) : a || {}, keep = showing, r; showing = x; r = slots.map(function (s) { var n = s.node ? s.node.i : 0; return { k: s.id, h: fmt("chart.row." + s.kind, { n: n, a: s.edge ? nameOf(s.edge.from) : "" }), v: slotText(s, x[s.id]) || "—" }; }); showing = keep; return r; },
    words: function (rv) { var m = Core.chartMark(spec, rv.ansKey, ans); return api.parts(first(m.want)).filter(function (_, i) { return !m.cells[i]; }).map(function (p) { return p.h + ": " + p.v; }).join(". "); } };
  act = firstEmpty(0); paint(); requestAnimationFrame(draw); return api;
}
root.ThChart = { calc: calc, show: show, machine: machine, surface: surface, shapePic: shapePic };
if (typeof module !== "undefined" && module.exports) module.exports = root.ThChart;
})(typeof window !== "undefined" ? window : globalThis);
