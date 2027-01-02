/* The picture above a running program (Topics 4 and 5). It is drawn again at every step from what the program has really done so far,
   so it can never disagree with the lines under it. spec.stage = {k:"buns", ...}; every word in a picture comes from spec.stage.
   Only what is new at this step moves (.new, .chg). Nothing here keeps any state of its own. */
(function (root) {
"use strict";
function done(c) { return c.T.steps.slice(0, Math.min(c.i, c.T.steps.length)); }
function last(c) { var d = done(c); return d[d.length - 1] || null; }
function value(c, n) { var s = last(c), v = s && s.vars.filter(function (x) { return x.name === n; })[0]; return v ? v.v : null; }
function outs(c, test) { return done(c).filter(function (s) { return s.ev.k === "output" && test(String(s.ev.v)); }).length; }
function now(c, k) { return !!(c.st && c.st.ev.k === k); }
function aria(host, t) { host.setAttribute("aria-label", t); }
function row(host, el, cls) { var r = el("div.stg" + (cls || "")); host.appendChild(r); return r; }

/* FOR i = 1 TO 4: one bun is iced each time round */
function buns(host, c) { var el = c.el, n = outs(c, function (v) { return v.indexOf("Ice bun") === 0; }), i = value(c, "i"), r = row(host, el), x;
  for (x = 1; x <= 4; x++) r.appendChild(el("span.stbun" + (x <= n ? ".iced" : "") + (x === n && now(c, "output") ? ".new" : "") + (i === x && !(c.st && c.st.ev.k === "forend") && !c.end ? ".at" : ""), {}, [el("b", { text: String(x) })]));
  aria(host, n + " / 4"); }
/* WHILE Temp < 180: the bar climbs to the mark, then the cake goes in */
function oven(host, c) { var el = c.el, t = Number(value(c, "Temp")) || 0, r = row(host, el, ".oven"), g = el("span.stbar"), tube = el("span.sttube"), marks = el("span.stmarks"), f = el("i"), m = el("em", { text: "180" }), inn = outs(c, function () { return true; }) > 0, max = 200, before = c.i > 1 ? c.T.steps[Math.min(c.i, c.T.steps.length) - 2].vars.filter(function (x) { return x.name === "Temp"; })[0] : null;
  f.style.width = t / max * 100 + "%"; if (now(c, "set")) { f.style.setProperty("--was", (before ? before.v : 0) / max * 100 + "%"); f.className = "grow"; } m.style.left = 180 / max * 100 + "%"; tube.appendChild(f); marks.appendChild(m); marks.appendChild(el("b", { text: t ? String(t) : "" })); g.appendChild(tube); g.appendChild(marks);
  r.appendChild(g); r.appendChild(el("span.stdoor" + (inn ? ".in" : "") + (inn && now(c, "output") ? ".new" : ""), { text: inn ? c.spec.inside : t >= 180 && c.spec.ready ? c.spec.ready : c.spec.waiting })); aria(host, t + " / 180"); }
/* DO ... WHILE Stirs < 3: one stroke for each stir */
function stirs(host, c) { var el = c.el, n = Number(value(c, "Stirs")) || 0, r = row(host, el), x; r.appendChild(el("span.stbowl" + (now(c, "set") && n ? ".turn" : ""), {}, [el("i")]));
  for (x = 1; x <= 3; x++) r.appendChild(el("span.stdot" + (x <= n ? ".on" : "") + (x === n && now(c, "set") ? ".new" : ""), { text: x <= n ? "✓" : "" })); aria(host, n + " / 3"); }
/* a loop inside a loop: the buns go on tray 1, then on tray 2 */
function trays(host, c) { var el = c.el, n = outs(c, function (v) { return v.indexOf("Bun") > 0; }), full = outs(c, function (v) { return v === "Tray full"; }), at = value(c, "Tray"), r = row(host, el, ".wide"), t, b, tr;
  for (t = 1; t <= 2; t++) { tr = el("span.sttray" + (at === t && !c.end ? ".at" : ""), {}, [el("em", { text: c.spec.tray + " " + t })]); for (b = 1; b <= 3; b++) { var k = (t - 1) * 3 + b; tr.appendChild(el("span.stbun.small" + (k <= n ? ".iced" : "") + (k === n && now(c, "output") && c.st.ev.v !== "Tray full" ? ".new" : ""), {}, [el("b", { text: String(b) })])); } tr.appendChild(el("i.stfull" + (full < t ? ".none" : "") + (full === t && now(c, "output") && c.st.ev.v === "Tray full" ? ".new" : ""), { text: "✓" })); r.appendChild(tr); }
  aria(host, n + " / 6"); }
/* Total = Total + Money: each stall's money lands on top of what is already there */
function money(host, c) { var el = c.el, r = row(host, el, ".wide"), sign = c.spec.list ? "" : "£", got = c.spec.list ? value(c, c.spec.list) || [] : done(c).filter(function (s) { return s.ev.k === "input"; }).map(function (s) { return Number(s.ev.v); }), at = c.spec.list ? value(c, "i") : got.length - 1, added = done(c).filter(function (s) { return s.ev.k === "set" && s.ev.name === "Total"; }).length - 1, bar = el("span.stsum"), tot = 0;
  c.spec.stalls.forEach(function (m, n) { r.appendChild(el("span.ststall" + (n < added ? ".gone" : n === at && n < got.length && !c.end ? ".at" : ""), {}, [el("em", { text: c.spec.list ? c.spec.list + "[" + n + "]" : c.spec.stall + " " + (n + 1) }), el("b", { text: n < got.length ? sign + m : sign + " ?", attr: n >= added ? { "data-fl": "m" + n } : {} })])); });
  c.spec.stalls.forEach(function (m, n) { if (n < added) { tot += m; var p = el("i.p" + n, { text: sign + m, attr: { "data-fl": "m" + n } }); p.style.flexGrow = String(m); bar.appendChild(p); } }); var rest = el("i.rest"); rest.style.flexGrow = String(c.spec.stalls.reduce(function (a, b) { return a + b; }, 0) - tot); bar.appendChild(rest);
  r.appendChild(el("span.stmoney", {}, [el("em", { text: "Total" + (added >= 0 ? " = " + tot : "") }), bar])); aria(host, "Total " + tot); }
/* counting: each value is checked once. A Yes gets a tick and the counter goes up by 1, a No leaves the counter alone */
function tally(host, c) { var el = c.el, r = row(host, el, ".wide"), list = c.spec.list ? value(c, c.spec.list) || [] : done(c).filter(function (s) { return s.ev.k === "input"; }).map(function (s) { return s.ev.v; }), ifs = done(c).filter(function (s) { return s.ev.k === "if"; }), n = value(c, c.spec.count), x, at = c.spec.list ? value(c, "i") : list.length - 1;
  for (x = 0; x < c.spec.n; x++) r.appendChild(el("span.ststall" + (ifs[x] ? ifs[x].ev.yes ? ".yes" : ".not" : "") + (x === at && !c.end && !now(c, "forend") ? ".at" : ""), {}, [el("em", { text: c.spec.list ? c.spec.list + "[" + x + "]" : c.spec.label + " " + (x + 1) }), el("b", { text: x < list.length ? (c.spec.sign || "") + list[x] : "?" }), el("u" + (ifs[x] && now(c, "if") && x === ifs.length - 1 ? ".new" : ""), { text: ifs[x] ? ifs[x].ev.yes ? "✓" : "✗" : "" })]));
  r.appendChild(el("span.stcount", {}, [el("em", { text: c.spec.count }), el("b" + (now(c, "set") && n ? ".new" : ""), { text: n == null ? "" : String(n) })])); aria(host, c.spec.count + " " + n); }
/* the best so far: a crown that only moves when a better score is found */
function crown(host, c) { var el = c.el, r = row(host, el, ".bars"), list = value(c, c.spec.list) || [], best = value(c, c.spec.best), x = value(c, c.spec.at), looking = c.st && c.st.ev.k !== "forend" && !c.end, mx = Math.max.apply(null, list.concat([1]));
  var held = -1; done(c).forEach(function (s) { if (s.ev.k === "set" && s.ev.name === c.spec.best && s.ev.work) { var t = s.ev.work.toks[0]; held = t && t.i != null ? t.i : -1; } });
  list.forEach(function (v, n) { var b = el("i"); b.style.height = Math.round(14 + v / mx * 62) + "px"; r.appendChild(el("span.stcol" + (looking && x === n ? ".at" : "") + (held === n ? ".best" : ""), {}, [el("u", { text: held === n ? "★" : "", attr: held === n ? { "data-fl": "star" } : {} }), b, el("b", { text: String(v) })])); });
  r.appendChild(el("span.stnote.side", { text: best == null ? "" : c.spec.best + " = " + best })); aria(host, c.spec.best + " " + best); }
/* a bubble sort: the pair being compared stands out, and a finished value turns green */
function sort(host, c) { var el = c.el, r = row(host, el, ".bars"), list = value(c, "numbers") || [], y = value(c, "Y"), pass = value(c, "Pass") || 0, inpair = false, fin = 0, mx = Math.max.apply(null, list.concat([1]));
  done(c).forEach(function (s) { var k = s.ev.k; if (k === "forend" && s.ev.name === "Y") { fin++; inpair = false; } else if ((k === "forstart" || k === "forgo") && s.ev.name === "Y") inpair = true; else if (k === "forend" && s.ev.name === "Pass") fin = list.length; });
  list.forEach(function (v, n) { var b = el("i"), ok = n >= list.length - fin; b.style.height = Math.round(14 + v / mx * 62) + "px"; r.appendChild(el("span.stcol" + (inpair && !c.end && (n === y || n === y + 1) ? ".at" : "") + (ok ? ".ok" : "") + "", { attr: { "data-fl": "n" + v, "data-up": "22" } }, [b, el("b", { text: String(v) })])); });
  r.appendChild(el("span.stnote.side", { text: pass ? "Pass " + pass : "" })); aria(host, list.join(", ")); }
/* text functions: the string in squares, its positions under them, and the part that the function uses */
function letters(host, c) { var el = c.el, r = row(host, el, ".letters"), e = c.st && c.st.ev, call = null; function un(x) { return String(x).replace(/^"([\s\S]*)"$/, "$1"); }   // the quote marks are not part of the string, so they get no position
  (function dig(l) { (l || []).forEach(function (t) { if (t.call) call = t; else if (t.t === "g") dig(t.of); }); })(e && e.work && e.work.toks);
  function put(text, lit, mark, split) { un(text).split("").forEach(function (ch, n) { r.appendChild(el("span.stlet" + (split && ch === " " ? ".cut" : ""), {}, [el("b" + (lit(n) ? ".on" : ""), { text: ch === " " ? "␣" : ch }), el("i", { text: mark === "count" ? String(n + 1) : String(n) })])); }); }
  function label(t) { if (t) r.appendChild(el("span.stlab", { text: t })); }
  if (!call) { var s = last(c), v = s && s.vars.filter(function (x) { return typeof x.v === "string"; }); if (v && v.length) label(c.spec.pos); if (v && v.length) put(s.hot && typeof value(c, s.hot.name) === "string" ? value(c, s.hot.name) : v[0].v, function () { return false; }); else r.appendChild(el("span.stnote", { text: c.spec.idle })); return aria(host, ""); }
  var a = call.args.map(un), n = call.call.toUpperCase(), from = Number(a[1]), len = Number(a[2]); label(n === "LENGTH" ? c.spec.count : c.spec.pos);
  if (n === "SUBSTRING") put(a[0], function (i) { return i >= from && i < from + len; }); else if (n === "LENGTH") put(a[0], function () { return true; }, "count"); else if (n === "FIND") put(a[0], function (i) { return i >= Number(call.v) && i < Number(call.v) + a[1].length; });
  else if (n === "SPLIT") put(a[0], function (i) { return String(a[0])[i] !== a[1]; }, "", 1); else if (n === "CONCATENATE") a.forEach(function (x, q) { if (q) r.appendChild(el("span.stplus", { text: "+" })); put(x, function () { return true; }); }); else { put(a[0], function () { return false; }); r.appendChild(el("span.stplus", { text: "→" })); put(call.v, function () { return true; }); }
  aria(host, call.s + " = " + call.v); }
/* a function: values go in on the left, one answer comes out on the right */
function machine(host, c) { var el = c.el, r = row(host, el, ".machine"), e = c.st && c.st.ev, call = null, ret = null, k = e && e.k; done(c).forEach(function (s) { if (s.ev.k === "call") { call = s.ev; ret = null; } if (s.ev.k === "return") ret = s.ev; });
  var inside = call && !ret, ps = null; done(c).forEach(function (s) { if (s.ev.k === "enter") ps = s.ev; if (s.ev.k === "call") ps = null; }); var held = call && inside && ps; r.appendChild(el("span.stin" + (k === "call" ? ".new" : ""), { text: call && !held ? call.args.join(", ") : "", attr: call && !held ? { "data-fl": "arg" } : {} })); r.appendChild(el("span.stplus", { text: "→" })); r.appendChild(el("span.stbox" + (inside ? ".at" : ""), {}, [el("em", { text: c.spec.name }), el("b", { text: held ? ps.ps.map(function (p, q) { return p + " " + ps.args[q]; }).join(", ") : "", attr: held ? { "data-fl": "arg" } : {} })])); r.appendChild(el("span.stplus", { text: "→" })); r.appendChild(el("span.stin.ans" + (k === "return" ? ".new" : ""), { text: ret ? String(ret.v) : "" })); aria(host, c.spec.name); }
/* a range check: where the typed number lands on the number line */
function range(host, c) { var el = c.el, r = row(host, el, ".range"), v = value(c, c.spec.name), x, lo = c.spec.lo, hi = c.spec.hi, a = c.spec.from, b = c.spec.to, num = v == null ? null : Number(v);
  for (x = a; x <= b; x++) r.appendChild(el("span.sttick" + (x >= lo && x <= hi ? ".in" : "") + (x === num ? ".at" : "") + (x === num && now(c, "input") ? ".new" : ""), { text: String(x) })); if (num != null && (num < a || num > b || num !== Math.floor(num))) r.appendChild(el("span.sttick.at", { text: String(v) }));
  r.appendChild(el("span.stnote", { text: c.spec.note })); aria(host, c.spec.note); }
/* a logic error: what should appear, beside what did appear */
function expect(host, c) { var el = c.el, r = row(host, el, ".wide"), got = done(c).filter(function (s) { return s.ev.k === "output"; })[0];
  r.appendChild(el("span.stexp.y", {}, [el("em", { text: c.spec.should }), el("b", { text: c.spec.want })])); r.appendChild(el("span.stexp" + (got ? ".n" : ""), {}, [el("em", { text: c.spec.did }), el("b" + (now(c, "output") && got === c.st ? ".new" : ""), { text: got ? String(got.ev.v) : "…" })])); aria(host, c.spec.should + " " + c.spec.want); }
/* IF inside IF: two doors, one after the other. AND: one door with two locks. The person only gets past a door that says Yes */
function gates(host, c) { var el = c.el, r = row(host, el, ".gates"), s = c.spec, got = [], at; done(c).forEach(function (x) { if (x.ev.k !== "if") return; if (x.ev.work && x.ev.work.halves) got = x.ev.work.halves.map(function (h) { return h.yes; }); else got.push(x.ev.yes); });
  var fresh = now(c, "if"), shut = got.indexOf(false), who = function () { return el("b.stwho", { text: s.who, attr: { "data-fl": "who" } }); }, mark = function (n, skip) { return el("span.stans" + (got[n] == null ? "" : got[n] ? ".y" : ".n") + (fresh && got[n] != null && (s.locks || n === got.length - 1) ? ".new" : ""), { text: got[n] == null ? (skip ? s.skip : "?") : got[n] ? s.yes : s.no }); }, slot = function (n, t) { return el("span.stslot" + (t ? ".goal" : ""), {}, [t ? el("em", { text: t }) : null, at === n ? who() : null].filter(Boolean)); };
  at = s.locks ? (got.length && shut < 0 ? 1 : 0) : shut < 0 ? got.length : shut; r.appendChild(slot(0));
  if (s.locks) { r.appendChild(el("span.stgate.two" + (got.length ? (shut < 0 ? ".open" : ".shut") : ""), {}, s.doors.map(function (d, n) { return el("span.stlock", {}, [el("em", { text: d }), mark(n)]); }))); r.appendChild(slot(1, s.goal)); }
  else s.doors.forEach(function (d, n) { r.appendChild(el("span.stgate" + (got[n] == null ? "" : got[n] ? ".open" : ".shut"), {}, [el("em", { text: d }), mark(n, shut >= 0)])); r.appendChild(slot(n + 1, n === s.doors.length - 1 ? s.goal : "")); });
  aria(host, s.doors.map(function (d, n) { return d + " " + (got[n] == null ? "?" : got[n] ? s.yes : s.no); }).join(", ")); }
/* a login: what was typed, under what is saved, one character at a time */
function chars(host, c) { var el = c.el, s = c.spec, r = row(host, el, ".chars"), tested = done(c).some(function (x) { return x.ev.k === "if"; });
  s.rows.forEach(function (w) { var v = value(c, w.name), t = v == null ? "" : String(v), n = Math.max(w.want.length, t.length), x, a = el("span.stcmp"), b = el("span.stcmp"), same = t === w.want; a.appendChild(el("em", { text: s.saved })); b.appendChild(el("em", { text: s.typed }));
    for (x = 0; x < n; x++) { var bad = tested && w.want[x] !== t[x]; a.appendChild(el("i", { text: w.want[x] || " " })); b.appendChild(el("i" + (!t ? ".none" : bad ? ".no" : tested ? ".ok" : "") + (bad && now(c, "if") ? ".new" : ""), { text: t[x] || " " })); }
    r.appendChild(el("div.stword", {}, [el("b", { text: w.label }), a, b, el("span.stans" + (tested ? same ? ".y" : ".n" : ""), { text: tested ? same ? s.yes : s.no : "?" })])); }); aria(host, s.rows.map(function (w) { var v = value(c, w.name); return w.label + " " + (v == null ? "?" : v === w.want ? s.yes : s.no); }).join(", ")); }

/* things that change place really move there: take the places before a redraw, then slide each one from its old place to its new one */
root.ThFlip = {
  grab: function (host) { var m = {}; Array.prototype.forEach.call(host.querySelectorAll("[data-fl]"), function (n) { m[n.getAttribute("data-fl")] = n.getBoundingClientRect(); }); return m; },
  play: function (host, m, list) { Array.prototype.forEach.call(host.querySelectorAll("[data-fl]"), function (n) { var a = m[n.getAttribute("data-from")] || m[n.getAttribute("data-fl")], b = n.getBoundingClientRect(); if (!a || !n.animate || !a.width || !b.width) return; var x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top - b.top; if (Math.abs(x) < 2 && Math.abs(y) < 2) return;
    var up = x < 0 || n.hasAttribute("data-from") ? -Number(n.getAttribute("data-up") || 0) : 0; n.style.zIndex = up ? 2 : 1; list.push(n.animate([{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "translate(" + x / 2 + "px," + (y / 2 + up) + "px)", offset: .5 }, { transform: "none" }], { duration: 900, easing: "ease-in-out" })); }); } };
root.ThStage = { buns: buns, oven: oven, stirs: stirs, trays: trays, money: money, tally: tally, crown: crown, sort: sort, letters: letters, machine: machine, range: range, expect: expect, gates: gates, chars: chars };
})(window);
