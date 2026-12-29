/* th-play5.js: the Play boxes on the Topic 5 Learn screens. th.js calls window.ThPlay5[kind](pl, box, H), H = {el, S, fmt, clear, order}.
   Every result on the screen is worked out here or by th-code-core.js, never typed into the content. */
(function (root) {
"use strict";
var Core = root.ThCodeCore, P = {};
function kit(box, H) { return root.__p4kit.kit(box, H); }
function still() { return document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion:reduce)").matches; }
function badge(el, ok, text) { return el("span.p5badge" + (ok ? ".ok" : ".no"), {}, [el("b", { text: ok ? "✓" : "✗", attr: { "aria-hidden": "true" } }), el("span", { text: text })]); }
function listing(H, code, mk) { var el = H.el, box = el("div.codebox"), pre = el("pre"), rows = code.map(function (t, n) { var r = (mk || function () { return el("span.ln"); })(n, t); r.appendChild(el("span.n", { text: String(n + 1) })); r.appendChild(el("span", { html: root.ThCode.paint(t) })); pre.appendChild(r); return r; }); box.appendChild(pre); return { el: box, rows: rows }; }

/* ---- the rules a form can check ---- */
var RULE = {
  presence: function (v) { return v !== ""; },
  length: function (v, r) { return v.length >= r.lo && v.length <= r.hi; },
  type: function (v) { return /^-?\d+$/.test(v); },
  format: function (v, r) { return v.length === r.pat.length && r.pat.split("").every(function (p, i) { return p === "L" ? /[A-Za-z]/.test(v[i]) : /[DMY9]/.test(p) ? /\d/.test(v[i]) : v[i] === p; }); },
  range: function (v, r) { return /^-?\d+(\.\d+)?$/.test(v) && +v >= r.lo && +v <= r.hi; } };
function checkField(rules, v) { v = String(v).trim(); if (v === "" && rules.some(function (r) { return r.k === "presence"; })) return rules.map(function (r) { return r.k === "presence" ? false : null; }); var num = RULE.type(v), typed = rules.some(function (r) { return r.k === "type"; }); return rules.map(function (r) { return r.k === "range" && typed && !num ? null : !!RULE[r.k](v, r); }); }   // words cannot be compared with the limits

/* form: type into a form, hand it in, see each check and the stamp */
P.form = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, f = H.fmt, g = 0, asked = 0, over = false;
  var paper = el("div.p5paper"), side = el("div.p5checks"), wrap = el("div.p5desk", {}, [paper, side]), inp, stamp, hand;
  K.body.appendChild(wrap);
  function goal() { return pl.goals[g]; }
  function draw() { var G = goal(), fd = pl.fields[G.field || 0]; asked = 0; H.clear(paper); H.clear(side); K.tell("");
    K.setJob(f("p5.job", { i: g + 1, N: pl.goals.length }) + " " + G.ask);
    paper.appendChild(el("p.p5head", { text: pl.head })); (pl.known || []).forEach(function (x) { paper.appendChild(el("p.p5known", {}, [el("span", { text: x[0] }), el("b", { text: x[1] })])); });
    inp = el("input", { type: "text", attr: { autocomplete: "off", spellcheck: "false", maxlength: "24" } }); inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); hand0(); } }); inp.addEventListener("input", function () { if (!over) { fresh(); K.tell(""); } });
    paper.appendChild(el("label.p5field", {}, [el("span", { text: fd.label }), inp])); hand = K.btn(S["p5.hand"], hand0); paper.appendChild(hand); stamp = el("div.p5stamp", { attr: { "aria-live": "polite" } }); paper.appendChild(stamp);
    fresh(); K.foots([K.helpB(help)]); }
  function fresh() { var fd = pl.fields[goal().field || 0]; stamp.className = "p5stamp"; H.clear(stamp); H.clear(side); side.appendChild(el("p.p5sh", { text: S["p5.checks"] })); fd.rules.forEach(function (r) { side.appendChild(el("div.p5rule", {}, [el("b", { text: r.n }), el("span", { text: r.t }), el("i", { text: S["p5.waiting"] })])); }); }
  function hand0() { var G = goal(), fd = pl.fields[G.field || 0], v = inp.value.trim(), res = checkField(fd.rules, v), bad = [], ok; if (over) return;
    fresh(); res.forEach(function (r, n) { var row = side.children[n + 1], i = row.querySelector("i"); if (r === false) bad.push(n); row.classList.add(r === null ? "skip" : r ? "ok" : "no"); row.replaceChild(r === null ? el("i", { text: S["p5.skipped"] }) : badge(el, r, S[r ? "p5.pass" : "p5.fail"]), i); });
    ok = !bad.length; stamp.className = "p5stamp " + (ok ? "ok" : "no"); stamp.appendChild(el("b", { text: S[ok ? "p5.accepted" : "p5.sentback"] })); if (!ok) stamp.appendChild(el("span", { text: fd.rules[bad[0]].msg }));
    var want = (G.fail || []).join(), met = want === bad.join() && !(G.not && v === G.not) && !(G.re && !new RegExp(G.re).test(v));
    if (!met) { K.tell(want === "" && bad.length ? S["p5.miss.back"] : want !== "" && ok ? S["p5.miss.ok"] : want === bad.join() ? G.notSay : f("p5.miss.other", { x: bad.map(function (n) { return fd.rules[n].n.toLowerCase(); }).join(" + ") }), "no"); return; }
    K.tell(G.why, "yes"); over = true; inp.readOnly = true; hand.disabled = true;
    if (g + 1 < pl.goals.length) K.foots([K.btn(S["p5.nextjob"], function () { g++; over = false; draw(); inp.focus({ preventScroll: true }); })]); else { K.finish(pl.done); K.foots([K.btn(S["p4.again"], function () { box.classList.remove("p3done"); g = 0; over = false; draw(); }, ".quiet")]); } }
  function help() { var G = goal(); if (!asked++) { K.tell(G.hint); K.pulse(inp); return; } inp.value = G.show; fresh(); K.tell(f("p5.showed", { x: G.show === "" ? S["p5.blank"] : "“" + G.show + "”" })); K.pulse(hand); }
  draw();
};

/* line: choose the signs and the joining word, then try the condition on every number */
P.line = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, f = H.fmt, g = 0, pick = [], asked = 0, row, strip;
  function cond(L, p) { return L.v + " " + p[0] + " " + L.a + " " + p[1] + " " + L.v + " " + p[2] + " " + L.b; }
  function hit(L, p, n) { return Core.trace(["INPUT " + L.v, "IF " + cond(L, p) + " THEN", 'OUTPUT "y"', "END IF"], [n], 20).out.length > 0; }
  function draw() { var L = pl.levels[g]; pick = L.start.slice(); asked = 0; K.tell(""); H.clear(K.body); K.setJob(f("p5.job", { i: g + 1, N: pl.levels.length }) + " " + L.ask);
    row = el("div.p5cond"); [0, 1, 2].forEach(function (k) { if (k === 0) row.appendChild(el("code", { html: root.ThCode.paint("IF " + L.v) })); if (k === 1) row.appendChild(el("code", { text: String(L.a) })); if (k === 2) row.appendChild(el("code", { text: L.v }));
      var gp = el("span.p5pick", { attr: { role: "group", "aria-label": S[k === 1 ? "p5.aria.join" : "p5.aria.sign"] } }); L.opts[k].forEach(function (o) { gp.appendChild(el("button", { type: "button", text: o, attr: { "aria-pressed": o === pick[k] ? "true" : "false" }, on: { click: function (e) { pick[k] = o; Array.prototype.forEach.call(gp.children, function (b) { b.setAttribute("aria-pressed", b === e.currentTarget ? "true" : "false"); }); paint(null); K.tell(""); } } })); }); row.appendChild(gp); });
    row.appendChild(el("code", { html: root.ThCode.paint(L.b + " THEN") })); K.body.appendChild(row);
    strip = el("div.p5strip"); K.body.appendChild(strip); paint(null);
    K.foots([K.btn(S["p5.tryline"], test), K.helpB(help)]); }
  function paint(hits) { var L = pl.levels[g]; H.clear(strip); for (var n = L.lo; n <= L.hi; n++) { var on = hits && hits.indexOf(n) >= 0; strip.appendChild(el("span.p5tick" + (hits ? on ? ".on" : ".off" : ""), {}, [el("b", { text: String(n) }), el("i", { text: hits ? S[on ? "p5.true" : "p5.false"] : "" })])); } }
  function test() { var L = pl.levels[g], all = [], hits, want = [], n; for (n = L.lo; n <= L.hi; n++) { all.push(n); if (hit(L, L.ans, n)) want.push(n); } hits = all.filter(function (x) { return hit(L, pick, x); }); paint(hits);
    if (hits.join() === want.join()) { K.tell(L.why, "yes"); if (g + 1 < pl.levels.length) K.foots([K.btn(S["p5.nextjob"], function () { g++; draw(); })]); else { K.finish(pl.done); K.foots([K.btn(S["p4.again"], function () { box.classList.remove("p3done"); g = 0; draw(); }, ".quiet")]); } return; }
    if (!hits.length) return K.tell(f("p5.line.none", { v: L.v }), "no"); if (hits.length === all.length) return K.tell(S["p5.line.all"], "no");
    var x = want.filter(function (q) { return hits.indexOf(q) < 0; })[0], y = hits.filter(function (q) { return want.indexOf(q) < 0; })[0]; K.tell(x != null ? f("p5.line.miss", { n: x }) : f("p5.line.extra", { n: y }), "no"); }
  function help() { var L = pl.levels[g]; if (!asked++) return K.tell(L.hint); var k = [1, 0, 2].filter(function (j) { return pick[j] !== L.ans[j]; })[0]; if (k == null) return K.pulse(K.foot.firstChild);
    var gp = row.querySelectorAll(".p5pick")[k], b = Array.prototype.filter.call(gp.children, function (q) { return q.textContent === L.ans[k]; })[0]; b.click(); K.tell(f("p5.showsign", { x: L.ans[k] })); K.pulse(b); }
  draw();
};

/* live: the program stops at INPUT and waits for her to type */
P.live = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, f = H.fmt, ins = [], g = 0, asked = 0, tm = null, T, shown = 0, L = listing(H, pl.code), vars = el("div.rvars"), out = el("div.rout"), cap = el("p.cap", { attr: { "aria-live": "polite" } }), inp = el("input", { type: "text", attr: { autocomplete: "off", spellcheck: "false", maxlength: "12", "aria-label": pl.label } }), go = K.btn(S["p5.enter"], enter);
  var ask = el("div.p5ask", {}, [el("label", {}, [el("span", { text: pl.label }), inp]), go]), goals = el("ol.p5goals"), met = pl.goals.map(function () { return false; });
  var side = el("div.runside", {}, [el("p.rhead", { text: S["run.head.vars"] }), vars, el("p.rhead", { text: S["run.head.out"] }), out]);
  K.body.appendChild(goals); K.body.appendChild(el("div.runner", {}, [el("div.runtop", {}, [L.el, side]), cap])); K.body.appendChild(ask);
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); enter(); } });
  function list() { H.clear(goals); pl.goals.forEach(function (G, n) { goals.appendChild(el("li" + (met[n] ? ".met" : n === g ? ".now" : ""), {}, [el("b", { text: met[n] ? "✓" : String(n + 1), attr: { "aria-hidden": "true" } }), el("span", { text: G.ask }), met[n] ? el("span.sr", { text: S["chart.goals.tick"] }) : null])); }); }
  function look(n) { var st = n ? T.steps[n - 1] : null, wait = n === T.steps.length && T.bad && T.bad.k === "noinput", end = n === T.steps.length && !T.bad, ln = wait ? T.bad.line : st ? st.line : 0;
    L.rows.forEach(function (r, k) { r.classList.toggle("hl", k + 1 === ln); }); H.clear(vars); H.clear(out);
    (st ? st.vars : []).forEach(function (v) { vars.appendChild(el("div.rvar" + (st.hot && st.hot.name === v.name ? ".hot" : ""), {}, [el("span.rname", { text: v.name }), el("b.rval", { text: Core.show(v.v) })])); }); if (!vars.children.length) vars.appendChild(el("p.small", { text: S["run.novars"] }));
    (st ? st.out : []).forEach(function (x) { out.appendChild(el("div", { text: x })); }); if (!out.children.length) out.appendChild(el("div.none", { text: S["run.noout"] })); out.scrollTop = 1e5;
    cap.textContent = wait ? f("p5.live.wait", { n: ln }) : end ? S["run.end"] : st ? root.ThCode.say(st, H) : ""; ask.classList.toggle("wait", !!wait); inp.disabled = go.disabled = !wait; if (wait || end) settled(end); }
  function play() { clearTimeout(tm); if (still()) { shown = T.steps.length; look(shown); return; } if (shown >= T.steps.length) return look(shown); shown++; look(shown); if (shown < T.steps.length) tm = setTimeout(play, 850); }
  function start() { ins = []; T = Core.trace(pl.code, ins, 200); shown = T.steps.length; look(shown); }
  var fresh = false;
  function enter() { var v = inp.value.trim(); if (inp.disabled) return; if (v === "") return K.tell(S["p5.live.type"], "no"); if (pl.num && !/^-?\d+(\.\d+)?$/.test(v)) return K.tell(S["p5.live.num"], "no"); K.tell(""); ins.push(v); var was = T.steps.length; T = Core.trace(pl.code, ins, 200); shown = was; inp.value = ""; inp.disabled = go.disabled = true; fresh = true; play(); }
  function settled(end) { if (!fresh) return; fresh = false; var G = pl.goals[g], v = ins[ins.length - 1]; if (!G) { if (end) over(); return; }
    var ok = G.want === (end ? "end" : "again") && (G.only == null || String(G.only) === v) && (G.lt == null || +v < G.lt) && (G.gt == null || +v > G.gt);
    if (ok) { met[g] = true; g++; asked = 0; list(); K.tell(G.why, "yes"); if (g === pl.goals.length) { K.finish(pl.done); K.foots([K.btn(S["p4.again"], reset, ".quiet")]); ask.classList.remove("wait"); inp.disabled = go.disabled = true; return; } }
    else K.tell(end ? S["p5.live.ended"] : G.miss || S["p5.live.notyet"], "no");
    if (end) over(); else inp.focus({ preventScroll: true }); }
  function over() { K.foots([K.btn(S["p5.live.again"], function () { K.foots([K.helpB(help)]); K.tell(""); start(); inp.focus({ preventScroll: true }); }), K.helpB(help)]); }
  function help() { var G = pl.goals[g]; if (!G) return; if (inp.disabled) return K.pulse(K.foot.firstChild); if (!asked++) { K.tell(G.hint); return K.pulse(inp); } inp.value = G.show; K.tell(f("p5.showed", { x: G.show })); K.pulse(go); }
  function reset() { clearTimeout(tm); box.classList.remove("p3done"); met = met.map(function () { return false; }); g = 0; asked = 0; K.tell(""); list(); K.setJob(pl.job); K.foots([K.helpB(help)]); start(); }
  reset();
};

/* bug: run a faulty program, find the line, name the error, choose the corrected line, run it again */
P.bug = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, f = H.fmt, g = 0, R, stage, asked, side, L, bpBox;
  function run(code) { var T = Core.trace(code, (R.in || []).slice(), 400); T.out = T.out || []; return T; }   // a program that cannot start has no output at all
  function result(code, head) { var T = run(code), p = el("div.p5res"), o = el("div.rout"); p.appendChild(el("p.rhead", { text: head })); T.out.slice(-6).forEach(function (x) { o.appendChild(el("div", { text: x })); }); if (!T.out.length) o.appendChild(el("div.none", { text: S["p5.bug.none"] })); p.appendChild(o);
    p.appendChild(el("p.p5state." + (T.err || T.bad ? "no" : "ok"), { text: T.err ? S["p5.bug.cannot"] : T.bad ? f("p5.bug.stopped", { n: T.bad.line }) + " " + f("run.why." + T.bad.k, Object.assign({}, T.bad.d)) + "." : S["p5.bug.ended"] })); return p; }
  function code() { var c = R.code.slice(); if (stage > 3) c[R.line - 1] = /^\s*/.exec(R.code[R.line - 1])[0] + R.fixes[R.good][0].trim(); return c; }
  function draw() { R = pl.rounds[g]; asked = 0; H.clear(K.body); K.tell("");
    var c = code(); L = listing(H, c, function (n) { var b = el("button.ln.p5ln" + (stage > 1 && n + 1 === R.line ? stage > 3 ? ".good" : ".badln" : ""), { type: "button", attr: { "aria-label": f("prog.aria.line", { n: n + 1, t: c[n].trim() }) }, on: { click: function () { line(n + 1); } } }); if (stage !== 1) b.disabled = true; return b; });
    side = el("div.runside"); side.appendChild(el("p.p5want", {}, [el("b", { text: S["p5.bug.should"] }), el("span", { text: R.should })])); if (R.in && R.in.length) side.appendChild(el("p.p5want", {}, [el("b", { text: S[stage > 0 && stage < 4 && run(c).err ? "p5.bug.would" : "p5.bug.typed"] }), el("span", { text: R.in.join(", ") })]));
    if (stage) side.appendChild(result(c, S["run.head.out"])); K.body.appendChild(el("div.runtop.p5bug", {}, [L.el, side])); bpBox = el("div.p5step"); K.body.appendChild(bpBox);
    K.setJob(f("p4.round", { i: g + 1, N: pl.rounds.length }) + " " + (stage === 0 ? S["p5.bug.run"] : stage === 1 ? S["p5.bug.find"] : stage === 2 ? S["p5.bug.type"] : stage === 3 ? f("p5.bug.fix", { n: R.line }) : S["p5.bug.works"]));
    if (stage === 0) K.foots([K.btn(S["prog.run"], function () { stage = 1; draw(); })]);
    else if (stage === 1) { K.foots([R.watch ? K.btn(S["p5.bug.step"], step, ".sec") : null, K.helpB(help)]); }
    else if (stage === 2) choose(pl.types.map(function (t) { return [t[1], t[0] === R.type, t[0] === R.type ? R.typeWhy : R.typeNo || S["p5.bug.typeno"]]; }), false);
    else if (stage === 3) choose(R.fixes.map(function (x, n) { return [x[0], n === R.good, x[1]]; }), true);
    else { K.tell(R.why, "yes"); if (g + 1 < pl.rounds.length) K.foots([K.btn(S["p4.next"], function () { g++; stage = 0; draw(); })]); else { K.finish(pl.done); K.foots([K.btn(S["p4.again"], function () { box.classList.remove("p3done"); g = 0; stage = 0; draw(); }, ".quiet")]); } } }
  function step() { H.clear(bpBox); bpBox.appendChild(root.ThCode.runner({ code: R.code, inputs: R.in }, H).el); }
  function line(n) { if (n === R.line) { stage = R.type && pl.types ? 2 : 3; draw(); K.tell(R.found, "yes"); return; } K.tell((R.not || {})[n] || S["p5.bug.notline"], "no"); }
  function choose(list, mono) { var opts = el("div.p4opts" + (mono ? ".p5mono" : "")); list.forEach(function (x) { opts.appendChild(el("button.p3card", { type: "button", html: mono ? root.ThCode.paint(x[0].trim()) : undefined, text: mono ? undefined : x[0], on: { click: function (e) { if (!x[1]) { e.currentTarget.classList.add("cut"); e.currentTarget.disabled = true; K.tell(x[2], "no"); return; } stage++; draw(); if (stage === 3) K.tell(x[2], "yes"); } } })); }); bpBox.appendChild(opts); K.foots([K.helpB(function () { K.tell(stage === 2 ? pl.typeHint : R.fixHint); })]); }
  function help() { if (!asked++) return K.tell(R.hint); K.tell(f("p5.bug.show", { n: R.line })); K.pulse(L.rows[R.line - 1]); }
  stage = 0; draw();
};

/* trap: choose the lines that go inside TRY, then run every test */
P.trap = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, f = H.fmt, g = 0, inn, asked, table, listBox;
  function full(V) { var on = V.code.map(function (_, n) { return n; }).filter(function (n) { return inn[n]; }); if (!on.length) return V.code.map(function (t, n) { return { t: t, n: n }; }); var a = on[0], b = on[on.length - 1], r = [];
    V.code.forEach(function (t, n) { if (n === a) r.push({ t: "TRY", x: 1 }); r.push({ t: (n >= a && n <= b ? "    " : "") + t, n: n }); if (n === b) { r.push({ t: "CATCH", x: 1 }); r.push({ t: "    " + V.say, x: 1 }); r.push({ t: "END TRY", x: 1 }); } }); return r; }
  function draw() { var V = pl.levels[g]; H.clear(listBox); var F = full(V), pre = el("pre"), bx = el("div.codebox"); F.forEach(function (o, k) { var r = el(o.x ? "span.ln.p5try" : "button.ln.p5ln" + (inn[o.n] ? ".in" : ""), o.x ? {} : { type: "button", attr: { "aria-pressed": inn[o.n] ? "true" : "false" }, on: { click: function () { flip(o.n); } } }); r.appendChild(el("span.n", { text: String(k + 1) })); r.appendChild(el("span", { html: root.ThCode.paint(o.t) })); pre.appendChild(r); }); bx.appendChild(pre); listBox.appendChild(bx); }
  function flip(n) { if (box.classList.contains("p3done")) return; var on = Object.keys(inn).filter(function (k) { return inn[k]; }).map(Number); if (inn[n]) { if (n !== Math.min.apply(0, on) && n !== Math.max.apply(0, on)) { K.tell(S["p5.trap.middle"], "no"); return; } inn[n] = false; } else { if (on.length && n < Math.min.apply(0, on) - 1 || on.length && n > Math.max.apply(0, on) + 1) { K.tell(S["p5.trap.gap"], "no"); return; } inn[n] = true; } K.tell(""); H.clear(table); draw(); }
  function level() { var V = pl.levels[g]; inn = {}; asked = 0; K.tell(""); H.clear(K.body); listBox = el("div"); table = el("div.p4tests"); K.body.appendChild(el("p.p5story", { text: V.story })); K.body.appendChild(listBox); K.body.appendChild(table); K.setJob(f("p5.job", { i: g + 1, N: pl.levels.length }) + " " + V.ask); K.foots([K.btn(S["p5.trap.run"], test), K.helpB(help)]); draw(); }
  function test() { var V = pl.levels[g], c = full(V).map(function (o) { return o.t; }), t = el("table.trace"), hr = el("tr"), n = 0, wrong = 0; H.clear(table); [V.inHead, S["p5.trap.got"]].forEach(function (h) { hr.appendChild(el("th", { text: h })); }); t.appendChild(hr);
    V.tests.forEach(function (x) { var r = Core.trace(c, [x], 200), crash = !!(r.bad || r.err), tr = el("tr" + (crash ? ".no" : ".ok")); if (crash) n++; else if (r.out.indexOf(V.say.replace(/^OUTPUT "|"$/g, "")) >= 0 && !Core.trace(V.code, [x], 200).bad) wrong++; tr.appendChild(el("td", { text: x })); tr.appendChild(el("td", { text: crash ? "✗ " + f("p5.trap.crash", { n: r.bad ? r.bad.line : "" }) : "✓ " + r.out.join(", ") })); t.appendChild(tr); });
    table.appendChild(el("div.tracewrap", {}, [t])); if (n || wrong) return K.tell(f(n === 1 ? "p5.trap.one" : "p5.trap.some", { n: n }), "no");
    if (inn[V.code.length - 1]) return K.tell(S["p5.trap.last"], "no");
    K.tell(V.why, "yes"); if (g + 1 < pl.levels.length) K.foots([K.btn(S["p5.nextjob"], function () { g++; level(); })]); else { K.finish(pl.done); K.foots([K.btn(S["p4.again"], function () { box.classList.remove("p3done"); g = 0; level(); }, ".quiet")]); } }
  function help() { var V = pl.levels[g]; if (!asked++) return K.tell(V.hint); var need = [].concat(V.risk); if (need.some(function (n) { return !inn[n]; })) { inn = {}; need.forEach(function (n) { inn[n] = true; }); H.clear(table); draw(); K.tell(f(need.length > 1 ? "p5.trap.show2" : "p5.trap.show", { x: V.code[need[0]].trim(), a: need[0] + 1, b: need[need.length - 1] + 1 })); } else K.pulse(K.foot.firstChild); }
  level();
};
root.ThPlay5 = P; root.__p5 = { checkField: checkField, RULE: RULE };
if (typeof module !== "undefined" && module.exports) module.exports = { checkField: checkField };
})(typeof window !== "undefined" ? window : {});
