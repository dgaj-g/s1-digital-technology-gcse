/* th-play4.js: the Play boxes on the Topic 4 Learn screens. th.js calls window.ThPlay4[kind](pl, box, H), H = {el, S, fmt, clear, order}.
   Every box: a job line, one thing to do at a time, a help button that shows the next move, and a clear finish. Programs are run by th-code-core.js. */
(function (root) {
"use strict";
var Core = root.ThCodeCore, P = {};
function kit(box, H) {
  var el = H.el, S = H.S, job = el("p.p3job", { attr: { "aria-live": "polite" } }), say = el("p.p3say.hidden", { attr: { "aria-live": "polite" } }), foot = el("div.p3foot"), body = el("div.p4body");
  box.appendChild(job); box.appendChild(body); box.appendChild(say); box.appendChild(foot);
  var K = { el: el, job: job, say: say, foot: foot, body: body, S: S, f: H.fmt,
    setJob: function (t) { job.textContent = t; },
    tell: function (t, k) { say.textContent = t || ""; say.className = "p3say" + (t ? "" : " hidden") + (k ? " " + k : ""); },
    btn: function (t, fn, cls) { return el("button.btn" + (cls || ""), { type: "button", text: t, on: { click: fn } }); },
    foots: function (list) { H.clear(foot); list.forEach(function (b) { if (b) foot.appendChild(b); }); },
    helpB: function (fn) { return K.btn(S["prog.stuck"], fn, ".quiet.p3help"); },
    pulse: function (n) { if (!n) return; n.classList.remove("p3pulse"); void n.offsetWidth; n.classList.add("p3pulse"); setTimeout(function () { n.classList.remove("p3pulse"); }, 2600); },
    finish: function (t) { box.classList.add("p3done"); K.setJob(t); } };
  return K;
}
function bun(cls, top, under) { return '<span class="p4bun ' + (cls || "") + '"><b>' + (top == null ? "" : top) + "</b></span>" + (under == null ? "" : "<i>" + under + "</i>"); }
function outOf(code, ins) { var T = Core.trace(code, ins || [], 400); return { T: T, out: T.out || [], bad: T.err || T.bad }; }

/* build: make a program from lines; it is run on every test */
P.build = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, okAll = false, table = el("div.p4tests");
  var sf = root.ThCode.surface({ kind: "prog", lines: pl.lines, need: pl.need, hints: pl.hints, given: pl.before, run: { before: pl.before, inputs: (pl.tests[0] || {}).in } }, { seed: "play:" + pl.title, runFree: true, onChange: function () { H.clear(table); K.tell(""); } }, H);
  K.body.appendChild(sf.el); K.body.appendChild(table); K.setJob(pl.job);
  K.foots([K.btn(S["p4.test"], test)]);
  function test() { if (!sf.complete()) return K.tell(sf.emptyMsg, "no");
    var pr = root.ThProgCore.progPlace({ lines: pl.lines }, sf.get()), code = (pl.before || []).concat(pr.rows.map(function (r) { return new Array(r.depth + 1).join("    ") + r.t; })), n = 0; H.clear(table);
    var c = Core.compile(code); if (pr.open || c.err) { K.tell(S["prog.help.open"], "no"); return; }
    var t = el("table.trace"), hr = el("tr"); [pl.inHead, S["p4.want"], S["p4.got"]].forEach(function (h) { if (h) hr.appendChild(el("th", { text: h })); }); t.appendChild(hr);
    pl.tests.forEach(function (x) { var r = outOf(code, x.in), got = r.bad ? S["p4.stopped"] : r.out.join(", ") || S["p4.nothing"], ok = !r.bad && r.out.join(", ") === x.out; if (ok) n++;
      var tr = el("tr" + (ok ? ".ok" : ".no")); if (pl.inHead) tr.appendChild(el("td", { text: (x.in || []).join(", ") })); tr.appendChild(el("td", { text: x.out })); tr.appendChild(el("td", { text: (ok ? "✓ " : "✗ ") + got })); t.appendChild(tr); });
    table.appendChild(el("div.tracewrap", {}, [t])); okAll = n === pl.tests.length;
    if (okAll) { K.finish(pl.done); K.tell(S["p4.allok"], "yes"); } else K.tell(H.fmt("p4.someok", { n: n, N: pl.tests.length }), "no"); }
};

/* guess: read a short program, say what will happen, then watch it happen */
P.guess = function (pl, box, H) {
  var K = kit(box, H), el = H.el, i = 0, won = 0;
  function round() { var r = pl.rounds[i], code = r.code || pl.code, a = r.a != null ? r.a : outOf(code, r.in).out.join(", "), tried = false; H.clear(K.body); K.tell(""); K.setJob(H.fmt("p4.round", { i: i + 1, N: pl.rounds.length }) + " " + r.q);
    var listing = el("div.codebox"), pre = el("pre"); code.forEach(function (t, n) { pre.appendChild(el("span.ln", {}, [el("span.n", { text: String(n + 1) }), el("span", { html: root.ThCode.paint(t) })])); }); listing.appendChild(pre); var hold = el("div.prun", {}, [listing]), opts = el("div.p4opts");
    r.opts.forEach(function (o) { opts.appendChild(el("button.p3card", { type: "button", text: o, on: { click: function (e) { var ok = o === a; if (!ok) { tried = true; e.currentTarget.classList.add("cut"); e.currentTarget.disabled = true; K.tell(r.hint || H.S["p4.lookagain"], "no"); return; } if (!tried) won++; e.currentTarget.classList.add("ok"); Array.prototype.forEach.call(opts.children, function (b) { b.disabled = true; }); K.tell(r.why, "yes");
      H.clear(hold); hold.appendChild(root.ThCode.runner({ code: code, inputs: r.in }, H).el); K.foots([i + 1 < pl.rounds.length ? K.btn(H.S["p4.next"], function () { i++; round(); }) : null]); if (i + 1 === pl.rounds.length) K.finish(pl.done); } } })); });
    K.body.appendChild(opts); K.body.appendChild(hold); K.foots([K.helpB(function () { K.tell(r.hint || H.S["p4.lookagain"]); })]); }
  round();
};

/* number picker used by ice and trays */
function dial(H, label, v, lo, hi, fn) { var el = H.el, o = el("output", { text: String(v) }); function set(d) { v = Math.max(lo, Math.min(hi, v + d)); o.textContent = String(v); fn(v); }
  return el("span.p4dial", {}, [el("span", { html: root.ThCode.paint(label) }), el("button", { type: "button", text: "−", attr: { "aria-label": H.fmt("p4.less", { x: label }) }, on: { click: function () { set(-1); } } }), o, el("button", { type: "button", text: "+", attr: { "aria-label": H.fmt("p4.more", { x: label }) }, on: { click: function () { set(1); } } })]); }

/* ice: choose where a FOR loop starts and stops; the buns it visits are iced. {n, levels:[{ask, from, to, hint}], done} */
P.ice = function (pl, box, H) {
  var K = kit(box, H), el = H.el, lv = 0, a, b, tm;
  function level() { var L = pl.levels[lv]; a = 1; b = 1; clearInterval(tm); H.clear(K.body); K.tell(""); K.setJob(H.fmt("p4.round", { i: lv + 1, N: pl.levels.length }) + " " + L.ask);
    var row = el("div.p4row"); for (var i = 1; i <= pl.n; i++) row.appendChild(el("span.p4sp" + (i >= L.from && i <= L.to ? ".want" : ""), { html: bun("", "", i) }));
    var line = el("div.p4line", {}, [dial(H, "FOR i =", a, 1, pl.n, function (v) { a = v; }), dial(H, "TO", b, 1, pl.n, function (v) { b = v; })]), go = K.btn(H.S["prog.run"], run);
    K.body.appendChild(row); K.body.appendChild(line); K.body.appendChild(el("div.p4line.in", { html: root.ThCode.paint(H.S["p4.ice.body"]) })); K.body.appendChild(el("div.p4line", { html: root.ThCode.paint("END FOR") })); K.foots([go, K.helpB(function () { K.tell(L.hint); K.pulse(line); })]);
    function run() { var i = a, n = 0; if (a > b) return K.tell(H.fmt("p4.ice.none", { a: a, b: b }), "no"); go.disabled = true; Array.prototype.forEach.call(row.children, function (s) { s.classList.remove("iced"); }); K.tell("");
      tm = setInterval(function () { if (!row.isConnected) return clearInterval(tm); if (i <= b) { row.children[i - 1].classList.add("iced"); n++; K.tell(H.fmt("p4.ice.now", { i: i })); i++; return; } clearInterval(tm); go.disabled = false;
        if (a === L.from && b === L.to) { K.tell(H.fmt("p4.ice.yes", { n: n, a: a, b: b }), "yes"); if (++lv < pl.levels.length) K.foots([K.btn(H.S["p4.next"], level)]); else { K.foots([]); K.finish(pl.done); } } else K.tell(H.fmt("p4.ice.no", { n: n, a: a, b: b }), "no"); }, 330); } }
  level();
};

/* oven: pick the condition that keeps a WHILE loop going for just long enough. {start, step, levels:[{ask, target, opts:[["Temp < 180", why]], a, hint}], done} */
P.oven = function (pl, box, H) {
  var K = kit(box, H), el = H.el, lv = 0, tm;
  function level() { var L = pl.levels[lv], start = L.start, step = L.step, pick = null; clearInterval(tm); H.clear(K.body); K.tell(""); K.setJob(H.fmt("p4.round", { i: lv + 1, N: pl.levels.length }) + " " + L.ask);
    var temp = el("b", { text: start + "°" }), fill = el("i"), oven = el("div.p4oven", {}, [el("span.win"), temp, el("span.bar", {}, [fill])]), code = el("div.p4code"), slot = el("b.p4slot", { text: "?" }), opts = el("div.p4opts");
    code.appendChild(el("div", { html: root.ThCode.paint("Temp = " + start) })); code.appendChild(el("div", {}, [el("span", { html: root.ThCode.paint("WHILE ") }), slot])); code.appendChild(el("div.in", { text: "Temp = Temp " + (step < 0 ? "- " + -step : "+ " + step) })); code.appendChild(el("div", { html: root.ThCode.paint("END WHILE") }));
    L.opts.forEach(function (o, n) { opts.appendChild(el("button.p3card", { type: "button", text: o[0], on: { click: function (e) { pick = n; slot.textContent = o[0]; Array.prototype.forEach.call(opts.children, function (b, k) { b.classList.toggle("sel", k === n); }); K.tell(""); go.disabled = false; } } })); });
    var go = K.btn(H.S["prog.run"], run); go.disabled = true; K.body.appendChild(el("div.p4two", {}, [el("div", {}, [code, opts]), oven])); K.foots([go, K.helpB(function () { K.tell(L.hint); K.pulse(slot); })]); paint(start);
    function paint(v) { temp.textContent = v + "°"; fill.style.width = Math.max(0, Math.min(100, v / 2.6)) + "%"; oven.classList.toggle("hot", v > L.target && step > 0); oven.classList.toggle("ready", v === L.target); }
    function run() { var T = Core.trace(["Temp = " + start, "WHILE " + L.opts[pick][0], "Temp = Temp + " + step, "END WHILE"], [], 60), vals = [start], k = 0; T.steps.forEach(function (s) { if (s.line === 3) vals.push(s.ev.v); }); vals = vals.slice(0, 14); go.disabled = true; paint(start); K.tell("");
      tm = setInterval(function () { if (!oven.isConnected) return clearInterval(tm); if (++k < vals.length) return paint(vals[k]); clearInterval(tm); go.disabled = false; var win = pick === L.a; K.tell(L.opts[pick][1], win ? "yes" : "no"); if (win) { if (++lv < pl.levels.length) K.foots([K.btn(H.S["p4.next"], level)]); else { K.foots([]); K.finish(pl.done); } } }, 280); } }
  level();
};

/* trays: the two numbers of a loop inside a loop make rows and columns. {levels:[{ask, rows, cols, hint}], done} */
P.trays = function (pl, box, H) {
  var K = kit(box, H), el = H.el, lv = 0, tm;
  function level() { var L = pl.levels[lv], r = 1, c = 1; clearInterval(tm); H.clear(K.body); K.tell(""); K.setJob(H.fmt("p4.round", { i: lv + 1, N: pl.levels.length }) + " " + L.ask);
    var grid = el("div.p4trays"), code = el("div.p4code", {}, [dial(H, "FOR tray = 1 TO", 1, 1, 5, function (v) { r = v; }), el("div.in", {}, [dial(H, "FOR bun = 1 TO", 1, 1, 6, function (v) { c = v; }), el("div.in", { html: root.ThCode.paint(H.S["p4.trays.body"]) }), el("div", { html: root.ThCode.paint("END FOR") })]), el("div", { html: root.ThCode.paint("END FOR") })]), go = K.btn(H.S["prog.run"], run), count = el("p.p4count");
    K.body.appendChild(el("div.p4two", {}, [code, el("div", {}, [count, grid])])); K.foots([go, K.helpB(function () { K.tell(L.hint); K.pulse(code); })]);
    function run() { var i = 1, j = 0, row; go.disabled = true; H.clear(grid); K.tell("");
      tm = setInterval(function () { if (!grid.isConnected) return clearInterval(tm); if (j >= c) { i++; j = 0; } if (i > r) { clearInterval(tm); go.disabled = false; var win = r === L.rows && c === L.cols; K.tell(H.fmt(win ? "p4.trays.yes" : "p4.trays.no", { r: r, c: c, n: r * c }), win ? "yes" : "no"); if (win) { if (++lv < pl.levels.length) K.foots([K.btn(H.S["p4.next"], level)]); else { K.foots([]); K.finish(pl.done); } } return; }
        if (!j) { row = el("div.p4tray"); grid.appendChild(row); } j++; row.appendChild(el("span", { html: bun("") })); count.textContent = H.fmt("p4.trays.count", { r: i, c: j }); }, 170); } }
  level();
};

/* a set of small rounds: each round draws itself and calls win(why) once */
function rounds(pl, box, H, list, draw) { var K = kit(box, H), i = 0;
  function next() { H.clear(K.body); K.tell(""); K.foots([]); K.setJob(H.fmt("p4.round", { i: i + 1, N: list.length }) + " " + list[i].ask);
    draw(K, list[i], function (why) { K.tell(why, "yes"); i++; if (i < list.length) K.foots([K.btn(H.S["p4.next"], next)]); else { K.foots([]); K.finish(pl.done); } }); }
  next(); }

/* index: click the space a line of code is talking about. {values:[…], rounds:[{ask, code, at, why, hint}], done} */
P.index = function (pl, box, H) { rounds(pl, box, H, pl.rounds, function (K, r, win) {
  var el = H.el, tray = el("div.p4row"), over = false; if (r.code) K.body.appendChild(el("div.p4line", { html: root.ThCode.paint(r.code) }));
  pl.values.forEach(function (v, n) { tray.appendChild(el("button.p4sp.hit", { type: "button", html: bun("", v, n), attr: { "aria-label": H.fmt("p4.space", { n: n, v: v }) }, on: { click: function (e) { if (over) return; if (n === r.at) { over = true; e.currentTarget.classList.add("iced"); win(r.why); } else { K.tell(H.fmt("p4.index.no", { n: n, v: v }), "no"); } } } })); });
  K.body.appendChild(tray); K.foots([K.helpB(function () { K.tell(r.hint); K.pulse(tray.children[0]); })]); }); };

/* cards in a row */
function cardRow(H, vals, cls) { var row = H.el("div.p4cards"); vals.forEach(function (v, n) { row.appendChild(H.el("span.p4card" + (cls ? cls(n) : ""), { text: String(v) })); }); return row; }

/* champ: walk along a list and decide each time whether the best so far changes. {rounds:[{ask, values, low, name}], done} */
P.champ = function (pl, box, H) { rounds(pl, box, H, pl.rounds, function (K, r, win) {
  var el = H.el, best = r.values[0], i = 1; draw();
  function draw() { H.clear(K.body); K.body.appendChild(cardRow(H, r.values, function (n) { return n === i ? ".on" : n < i ? ".seen" : ""; })); K.body.appendChild(el("div.p4best", {}, [el("span", { text: r.name }), el("b", { text: String(best) })]));
    if (i >= r.values.length) return win(H.fmt("p4.champ.end", { name: r.name, v: best }));
    var v = r.values[i], yes = r.low ? v < best : v > best;
    function pick(p) { if (p === yes) { K.tell(H.fmt(yes ? "p4.champ.new" : "p4.champ.keep", { v: v, b: best, sign: r.low ? "<" : ">" }), "yes"); if (yes) best = v; i++; draw(); } else K.tell(H.fmt(r.low ? "p4.champ.nolow" : "p4.champ.no", { v: v, b: best }), "no"); }
    var ask = el("div.p4opts", {}, [el("span.p4q", { text: H.fmt(r.low ? "p4.champ.qlow" : "p4.champ.q", { v: v, b: best }) }), el("button.p3card", { type: "button", text: H.S["p4.champ.yes"], on: { click: function () { pick(true); } } }), el("button.p3card", { type: "button", text: H.S["p4.champ.nob"], on: { click: function () { pick(false); } } })]); K.body.appendChild(ask);
    K.foots([K.helpB(function () { K.tell(H.fmt("p4.champ.hint", { v: v, b: best })); K.pulse(K.body.firstChild.children[i]); })]); } }); };

/* bubble: swap or leave each neighbouring pair, pass by pass, until a pass has no swaps. {rounds:[{ask, values, desc}], done} */
P.bubble = function (pl, box, H) { rounds(pl, box, H, pl.rounds, function (K, r, win) {
  var el = H.el, a = r.values.slice(), j = 0, pass = 1, end = a.length - 1, swaps = 0; draw();
  function draw() { H.clear(K.body); K.body.appendChild(el("p.p4count", { text: H.fmt("p4.bubble.pass", { p: pass }) })); K.body.appendChild(cardRow(H, a, function (n) { return n === j || n === j + 1 ? ".on" : n > end ? ".lock" : ""; }));
    var L = a[j], R = a[j + 1], yes = r.desc ? L < R : L > R;
    function pick(p) { if (p !== yes) return K.tell(H.fmt(yes ? "p4.bubble.must" : "p4.bubble.leave", { l: L, r: R }), "no");
      if (yes) { a[j] = R; a[j + 1] = L; swaps++; } K.tell(H.fmt(yes ? "p4.bubble.did" : "p4.bubble.ok", { l: L, r: R }), "yes"); j++;
      if (j >= end) { if (!swaps || end === 1) { H.clear(K.body); K.body.appendChild(cardRow(H, a, function () { return ".lock"; })); return win(H.fmt(swaps ? "p4.bubble.endlast" : "p4.bubble.endnone", { p: pass })); } K.tell(H.fmt(yes ? "p4.bubble.did" : "p4.bubble.ok", { l: L, r: R }) + " " + H.fmt("p4.bubble.locked", { v: a[end], p: pass }), "yes"); end--; pass++; j = 0; swaps = 0; } draw(); }
    K.body.appendChild(el("div.p4opts", {}, [el("button.p3card", { type: "button", text: H.S["p4.bubble.swap"], on: { click: function () { pick(true); } } }), el("button.p3card", { type: "button", text: H.S["p4.bubble.keep"], on: { click: function () { pick(false); } } })]));
    K.foots([K.helpB(function () { K.tell(H.fmt(r.desc ? "p4.bubble.hintd" : "p4.bubble.hint", { l: L, r: R })); K.pulse(K.body.children[1].children[j]); })]); } }); };

/* plates: swap what is on two plates, one move at a time. Moving onto a full plate loses what was there. {names:[a,b,temp], values:[x,y], lines:{"0>2":"Temp = A",…}, done} */
P.plates = function (pl, box, H) { var K = kit(box, H), el = H.el, v, from, log;
  function start(msg) { v = [pl.values[0], pl.values[1], null]; from = null; log = []; K.setJob(pl.ask); K.tell(msg || "", msg ? "no" : ""); draw(); }
  function draw() { H.clear(K.body); var row = el("div.p4plates"); v.forEach(function (x, n) { row.appendChild(el("button.p4plate" + (from === n ? ".sel" : "") + (n === 2 ? ".spare" : ""), { type: "button", on: { click: function () { tap(n); } } }, [el("span", { text: pl.names[n] }), el("b", { text: x == null ? H.S["p4.plates.empty"] : x })])); });
    K.body.appendChild(row); var c = el("div.p4code"); log.forEach(function (t) { c.appendChild(el("div", { html: root.ThCode.paint(t) })); }); if (!log.length) c.appendChild(el("div.none", { text: H.S["p4.plates.none"] })); K.body.appendChild(c);
    K.foots([K.btn(H.S["p4.again"], function () { start(); }, ".sec"), K.helpB(function () { K.tell(H.S[log.length === 0 ? "p4.plates.h0" : log.length === 1 ? "p4.plates.h1" : "p4.plates.h2"]); K.pulse(row.children[log.length === 0 ? (from == null ? 0 : 2) : log.length === 1 ? (from == null ? 1 : 0) : (from == null ? 2 : 1)]); })]); }
  function tap(n) { if (box.classList.contains("p3done")) return; if (from == null) { if (v[n] == null) return K.tell(H.S["p4.plates.nothing"], "no"); from = n; K.tell(H.fmt("p4.plates.where", { x: v[n].toLowerCase() })); return draw(); }
    if (from === n) { from = null; K.tell(""); return draw(); }
    var lost = v[n], f = from; v[n] = v[f]; log.push(pl.names[n] + " = " + pl.names[f]); from = null;
    if (v.indexOf(pl.values[0]) < 0 || v.indexOf(pl.values[1]) < 0) { draw(); return K.tell(H.fmt("p4.plates.lost", { x: lost.toLowerCase(), p: pl.names[n] }), "no"); }
    K.tell(H.fmt("p4.plates.copied", { x: v[n].toLowerCase(), p: pl.names[n] })); draw(); if (v[0] === pl.values[1] && v[1] === pl.values[0]) { K.foots([]); K.tell(pl.why, "yes"); K.finish(pl.done); } }
  start(); };

/* insert: slide the next card into the sorted part. Click a gap. {rounds:[{ask, values}], done} */
P.insert = function (pl, box, H) { rounds(pl, box, H, pl.rounds, function (K, r, win) {
  var el = H.el, a = r.values.slice(), i = 1; draw();
  function draw() { H.clear(K.body); if (i >= a.length) { K.body.appendChild(cardRow(H, a, function () { return ".lock"; })); return win(H.S["p4.insert.end"]); }
    var v = a[i], want = 0; while (want < i && a[want] <= v) want++; var row = el("div.p4cards");
    function gap(g) { row.appendChild(el("button.p4gap", { type: "button", attr: { "aria-label": g === 0 ? H.fmt("p4.insert.first", { v: a[0] }) : H.fmt("p4.insert.gap", { v: a[g - 1] }) }, on: { click: function () { if (g !== want) return K.tell(g < want ? H.fmt("p4.insert.left", { v: v, x: a[g] }) : H.fmt("p4.insert.right", { v: v, x: a[g - 1] }), "no"); a.splice(i, 1); a.splice(g, 0, v); i++; K.tell(H.fmt("p4.insert.yes", { v: v }), "yes"); draw(); } } })); }
    for (var n = 0; n < i; n++) { gap(n); row.appendChild(el("span.p4card.lock", { text: String(a[n]) })); } gap(i); row.appendChild(el("span.p4card.on", { text: String(v) })); for (n = i + 1; n < a.length; n++) row.appendChild(el("span.p4card", { text: String(a[n]) })); K.body.appendChild(row);
    K.foots([K.helpB(function () { K.tell(H.fmt("p4.insert.hint", { v: v })); K.pulse(row.children[want * 2]); })]); } }); };

/* search: turn cards over to find one. mode "line" = from the left, one by one; mode "half" = always the middle of what is left. {rounds:[{ask, values, find, mode, why}], done} */
P.search = function (pl, box, H) { rounds(pl, box, H, pl.rounds, function (K, r, win) {
  var el = H.el, lo = 0, hi = r.values.length - 1, looks = 0, open = {}; draw();
  function aim() { return r.mode === "half" ? Math.floor((lo + hi) / 2) : lo; }
  function draw() { H.clear(K.body); var row = el("div.p4cards"); K.body.appendChild(el("p.p4count", { text: H.fmt("p4.search.looks", { n: looks }) }));
    r.values.forEach(function (v, n) { var out = n < lo || n > hi; row.appendChild(el("button.p4card" + (open[n] ? "" : ".back") + (out ? ".gone" : ""), { type: "button", text: open[n] ? String(v) : "?", attr: { "aria-label": H.fmt("p4.search.card", { n: n + 1 }) }, on: { click: function () { tap(n); } } })); if (out) row.lastChild.disabled = true; }); K.body.appendChild(row);
    K.foots([K.helpB(function () { K.tell(H.S[r.mode === "half" ? "p4.search.hinth" : "p4.search.hintl"]); K.pulse(row.children[aim()]); })]); }
  function tap(n) { var m = aim(), ok = n === m || (r.mode === "half" && (hi - lo) % 2 === 1 && n === m + 1); if (!ok) return K.tell(H.S[r.mode === "half" ? "p4.search.mid" : "p4.search.next"], "no");
    open[n] = 1; looks++; var v = r.values[n]; if (v === r.find) { lo = hi = n; draw(); K.body.querySelectorAll(".p4card")[n].classList.add("on"); return win(H.fmt("p4.search.found", { v: v, n: looks }) + " " + r.why); }
    if (r.mode !== "half") { lo = n + 1; K.tell(H.fmt("p4.search.not", { v: v })); } else if (v < r.find) { lo = n + 1; K.tell(H.fmt("p4.search.low", { v: v, f: r.find })); } else { hi = n - 1; K.tell(H.fmt("p4.search.high", { v: v, f: r.find })); } draw(); } }); };

/* text: pick the function that turns one piece of text into another. {rounds:[{ask, from, to, opts, a, why, hint}], done} */
P.text = function (pl, box, H) { rounds(pl, box, H, pl.rounds, function (K, r, win) {
  var el = H.el, to = el("b.p4label", { text: "?" }), opts = el("div.p4opts"), over = false; K.body.appendChild(el("div.p4change", {}, [el("b.p4label", { text: r.from }), el("span", { text: "→" }), to]));
  r.opts.forEach(function (o) { opts.appendChild(el("button.p3card", { type: "button", text: o, on: { click: function (e) { if (over) return; if (o !== r.a) { e.currentTarget.classList.add("cut"); e.currentTarget.disabled = true; return K.tell((r.no || {})[o] || H.S["p4.text.no"], "no"); } over = true; e.currentTarget.classList.add("ok"); to.textContent = r.to; win(r.why); } } })); });
  K.body.appendChild(opts); K.foots([K.helpB(function () { K.tell(r.hint); })]); }); };

root.ThPlay4 = P; root.__p4kit = { kit: kit, bun: bun };
})(window);
