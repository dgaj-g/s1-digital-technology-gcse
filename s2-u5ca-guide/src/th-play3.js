/* th-play3.js: the seven new Play boxes on the Topic 3 Learn screens. th.js calls window.ThPlay3[kind](pl, box, H) with H = {el, S, fmt}.
   Every box: a job line, one thing to do at a time, a busy or locked state when it is finished, and a help button that points at the next move. */
(function (root) {
"use strict";
function mix(n, seed) { var a = [], x = 7, i, j, t; for (i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) % 2147483647; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { x = (x * 48271) % 2147483647; j = x % (i + 1); t = a[i]; a[i] = a[j]; a[j] = t; } if (n > 1 && a.every(function (v, k) { return v === k; })) a.push(a.shift()); return a; }
function kit(box, H) {
  var el = H.el, S = H.S, job = el("p.p3job", { attr: { "aria-live": "polite" } }), say = el("p.p3say.hidden", { attr: { "aria-live": "polite" } }), foot = el("div.p3foot");
  return { el: el, job: job, say: say, foot: foot,
    setJob: function (t) { job.textContent = t; },
    tell: function (t, k) { say.textContent = t || ""; say.className = "p3say" + (t ? "" : " hidden") + (k ? " " + k : ""); },
    btn: function (cls, key, fn, vals) { var b = el("button.btn" + cls, { type: "button", text: vals ? H.fmt(key, vals) : S[key], on: { click: fn } }); return b; },
    help: function (fn) { return el("button.btn.quiet.p3help", { type: "button", text: S["chart.stuck"], on: { click: fn } }); },
    pulse: function (n) { if (!n) return; n.classList.remove("p3pulse"); void n.offsetWidth; n.classList.add("p3pulse"); setTimeout(function () { n.classList.remove("p3pulse"); }, 2600); } };
}
var P = {};

/* parts: a big job, its small jobs in a mixed pile, and the parts to put them in. {big, parts:[…], items:[[text, part index, why]], done} */
P.parts = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, W = pl.words || "p3.parts.", at = {}, ok = {}, pick = null, ord = mix(pl.items.length, pl.big), pile = el("div.p3pile"), cols = el("div.p3cols"), chk = K.btn("", "p3.check", check);
  function done() { return pl.items.every(function (_, i) { return ok[i]; }); }
  function card(i) { var b = el("button.p3card" + (pick === i ? ".sel" : "") + (ok[i] ? ".ok" : ""), { type: "button", text: (ok[i] ? "✓ " : "") + pl.items[i][0], attr: { "data-i": i, "aria-pressed": pick === i ? "true" : "false" }, on: { click: function (e) { e.stopPropagation(); if (ok[i]) return; if (at[i] != null) { delete at[i]; pick = i; } else pick = pick === i ? null : i; K.tell(""); paint(); var n = box.querySelector('.p3card[data-i="' + i + '"]'); if (n) n.focus({ preventScroll: true }); } } }); if (ok[i]) b.disabled = true; return b; }
  function drop(c) { if (pick === null) { K.tell(S[W + "first"]); return; } at[pick] = c; pick = null; K.tell(""); paint(); }
  function paint() {
    pile.innerHTML = ""; cols.innerHTML = ""; ord.forEach(function (i) { if (at[i] == null) pile.appendChild(card(i)); });
    var left = pl.items.length - Object.keys(at).length; pile.classList.toggle("hidden", !left); chk.classList.toggle("hidden", !!left || done()); hb.classList.toggle("hidden", done());
    pl.parts.forEach(function (p, c) { var d = el("div.p3col.c" + c + (pick !== null ? ".aim" : ""), { on: { click: function () { drop(c); } } }, [el("button.p3colh", { type: "button", text: p, attr: { "data-c": c }, on: { click: function (e) { e.stopPropagation(); drop(c); } } })]); ord.forEach(function (i) { if (at[i] === c) d.appendChild(card(i)); }); cols.appendChild(d); });
    K.setJob(done() ? pl.done : pick !== null ? H.fmt(W + "where", { x: pl.items[pick][0] }) : left ? H.fmt(W + "pick", { n: left }) : S[W + "ready"]);
    box.classList.toggle("p3done", done());
  }
  function check() { var bad = []; pl.items.forEach(function (it, i) { if (at[i] === it[1]) ok[i] = 1; else { bad.push(i); delete at[i]; } }); pick = null; paint(); K.tell(bad.length ? H.fmt(W + "back", { n: bad.length }) + " " + pl.items[bad[0]][2] : "", bad.length ? "no" : ""); }
  var hb = K.help(function () { var i = pick; if (i === null) i = ord.filter(function (k) { return at[k] == null; })[0]; if (i === undefined) { K.pulse(chk); return; } pick = i; paint(); K.tell(pl.items[i][2]); K.pulse(cols.children[pl.items[i][1]]); });
  box.appendChild(K.job); box.appendChild(el("div.p3big", { text: pl.big })); box.appendChild(cols); box.appendChild(pile); box.appendChild(K.say); K.foot.appendChild(chk); K.foot.appendChild(hb); box.appendChild(K.foot); paint();
};

/* sift: one thing, many details, two different jobs. Tap a detail to take it out. {jobs:[{name, card, done}], items:[{t, v, need:[1,0], why:[…, …]}]} */
P.sift = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, j = 0, out = {}, won = {}, tabs = el("div.p3tabs"), list = el("div.p3facts"), prev = el("div.p3poster"), chk = K.btn("", "p3.check", check);
  function paint() {
    tabs.innerHTML = ""; pl.jobs.forEach(function (x, k) { tabs.appendChild(el("button.p3tab" + (k === j ? ".on" : ""), { type: "button", text: (won[k] ? "✓ " : "") + x.name, attr: { "aria-pressed": k === j ? "true" : "false" }, on: { click: function () { if (k === j) return; j = k; out = {}; if (won[k]) pl.items.forEach(function (it, i) { if (!it.need[k]) out[i] = 1; }); K.tell(""); paint(); } } })); });
    list.innerHTML = ""; pl.items.forEach(function (it, i) { var b = el("button.p3fact" + (out[i] ? ".cut" : ""), { type: "button", attr: { "data-i": i, "aria-pressed": out[i] ? "true" : "false" }, on: { click: function () { if (won[j]) return; if (out[i]) delete out[i]; else out[i] = 1; K.tell(""); paint(); var n = list.children[i]; if (n) n.focus({ preventScroll: true }); } } }, [el("span", { text: it.t }), el("b", { text: it.v }), el("em", { text: S[out[i] ? "p3.sift.out" : "p3.sift.in"] })]); if (won[j]) b.disabled = true; list.appendChild(b); });
    prev.innerHTML = ""; prev.appendChild(el("b", { text: pl.jobs[j].card })); pl.items.forEach(function (it, i) { if (!out[i]) prev.appendChild(el("span", { text: it.t + ": " + it.v })); });
    K.setJob(won[j] ? pl.jobs[j].done : pl.jobs[j].job); chk.classList.toggle("hidden", !!won[j]); hb.classList.toggle("hidden", !!won[j]);
    nx.classList.toggle("hidden", !(won[j] && pl.jobs.some(function (_, k) { return !won[k]; })));
  }
  function wrong() { var i, it; for (i = 0; i < pl.items.length; i++) { it = pl.items[i]; if (it.need[j] && out[i]) return i; } for (i = 0; i < pl.items.length; i++) if (!pl.items[i].need[j] && !out[i]) return i; return -1; }
  function check() { var w = wrong(); if (w < 0) { won[j] = 1; K.tell(""); paint(); K.pulse(prev); return; } K.tell(H.fmt(out[w] ? "p3.sift.missing" : "p3.sift.extra", { x: pl.items[w].t }) + " " + pl.items[w].why[j], "no"); }
  var hb = K.help(function () { var w = wrong(); if (w < 0) { K.tell(S["p3.sift.ready"]); K.pulse(chk); return; } K.tell(pl.items[w].why[j]); K.pulse(list.children[w]); }), nx = K.btn("", "p3.sift.next", function () { j = pl.jobs.findIndex(function (_, k) { return !won[k]; }); out = {}; K.tell(""); paint(); });
  box.appendChild(tabs); box.appendChild(K.job); box.appendChild(el("div.p3two", {}, [list, prev])); box.appendChild(K.say); [chk, nx, hb].forEach(function (b) { K.foot.appendChild(b); }); box.appendChild(K.foot); paint();
};

/* robot: write the steps, press Go, and the robot does exactly those steps. {levels:[{job, w, h, at:[x,y,d], goal:[x,y], walls:[[x,y]], max, times, sol:"FFRF", done}]}  d: 0 up 1 right 2 down 3 left */
var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
P.robot = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, lv = 0, best = 0, prog = [], run = null, turn = 0, grid = el("div.p3grid", { attr: { role: "img" } }), bot = el("div.p3bot", { attr: { "aria-hidden": "true" } }), stepsEl = el("ol.p3prog"), pad = el("div.p3pad"), go = K.btn("", "p3.robot.go", start), lvEl = el("span.p3lv"), won = false;
  bot.innerHTML = '<svg viewBox="0 0 60 60"><path class="nose" d="M30 3L41 18H19Z"/><rect class="bd" x="9" y="16" width="42" height="36" rx="10"/><circle class="ey" cx="22" cy="30" r="5"/><circle class="ey" cx="38" cy="30" r="5"/></svg>';
  function L() { return pl.levels[lv]; }
  function place(p) { bot.style.left = (p[0] + .5) * 100 / L().w + "%"; bot.style.top = (p[1] + .5) * 100 / L().h + "%"; bot.style.width = 84 / L().w + "%"; bot.style.transform = "translate(-50%,-50%) rotate(" + turn + "deg)"; }
  function draw() { var l = L(); grid.innerHTML = ""; grid.style.gridTemplateColumns = "repeat(" + l.w + ",1fr)"; grid.style.gridTemplateRows = "repeat(" + l.h + ",minmax(0,1fr))"; grid.style.aspectRatio = l.w + "/" + l.h; for (var y = 0; y < l.h; y++) for (var x = 0; x < l.w; x++) { var w = l.walls.some(function (q) { return q[0] === x && q[1] === y; }), g = l.goal[0] === x && l.goal[1] === y; grid.appendChild(el("i" + (w ? ".wall" : g ? ".goal" : ""), { text: g ? "★" : "" })); } grid.appendChild(bot); grid.setAttribute("aria-label", l.job); turn = l.at[2] * 90; place(l.at); }
  function paint(hot) {
    stepsEl.innerHTML = ""; prog.forEach(function (c, i) { stepsEl.appendChild(el("li" + (hot === i ? ".on" : ""), {}, [el("button", { type: "button", text: (i + 1) + ". " + S["p3.robot." + c], attr: { "aria-label": H.fmt("p3.robot.take", { n: i + 1, x: S["p3.robot." + c] }) }, on: { click: function () { if (run || won) return; prog.splice(i, 1); K.tell(""); home(); paint(); } } })])); });
    if (!prog.length) stepsEl.appendChild(el("li.none", { text: S["p3.robot.none"] }));
    if (hot != null && stepsEl.children[hot]) { var a = stepsEl.children[hot], t = a.offsetTop - stepsEl.offsetTop; if (t < stepsEl.scrollTop || t + a.offsetHeight > stepsEl.scrollTop + stepsEl.clientHeight) stepsEl.scrollTop = t - 20; }
    [].forEach.call(pad.children, function (b) { b.disabled = !!run || won || prog.length >= L().max; }); go.disabled = !!run || !prog.length; go.textContent = S[run ? "p3.robot.going" : L().times ? "p3.robot.go3" : "p3.robot.go"]; go.classList.toggle("hidden", won); hb.classList.toggle("hidden", won); nx.classList.toggle("hidden", !(won && lv < pl.levels.length - 1)); clr.classList.toggle("hidden", won || !!run || !prog.length); ag.classList.toggle("hidden", !(won && lv === pl.levels.length - 1));
    K.setJob(won ? L().done : L().job); lvEl.textContent = H.fmt("p3.robot.level", { i: lv + 1, n: pl.levels.length });
  }
  function home() { turn = L().at[2] * 90; bot.classList.remove("bump"); place(L().at); }
  function start() {
    var l = L(), p = l.at.slice(), n = 0, all = [], k; for (k = 0; k < (l.times || 1); k++) all = all.concat(prog.map(function (c, i) { return [c, i]; })); K.tell(""); home(); var quick = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
    function there() { return p[0] === l.goal[0] && p[1] === l.goal[1]; }
    function end(msg, good) { run = null; won = !!good; if (good) best = Math.max(best, lv + 1); paint(); K.tell(msg, good ? "" : "no"); }
    function tick() { if (!box.isConnected) return; if (n >= all.length) return end(there() ? "" : S["p3.robot.short"], there()); var c = all[n][0], i = all[n][1]; paint(i); n++;
      if (c === "F") { var x = p[0] + DX[p[2]], y = p[1] + DY[p[2]]; if (x < 0 || y < 0 || x >= l.w || y >= l.h || l.walls.some(function (q) { return q[0] === x && q[1] === y; })) { bot.classList.add("bump"); return end(H.fmt("p3.robot.crash", { n: i + 1 }), false); } p[0] = x; p[1] = y; }
      else { p[2] = (p[2] + (c === "R" ? 1 : 3)) % 4; turn += c === "R" ? 90 : -90; }
      place(p); run = setTimeout(tick, quick ? 60 : 480); }
    run = 1; paint(); run = setTimeout(tick, quick ? 60 : 350);
  }
  ["F", "L", "R"].forEach(function (c) { pad.appendChild(el("button.p3mv", { type: "button", text: S["p3.robot." + c], attr: { "data-c": c }, on: { click: function () { if (run || won) return; prog.push(c); K.tell(prog.length >= L().max ? H.fmt("p3.robot.full", { n: L().max }) : ""); home(); paint(); stepsEl.scrollTop = 9999; } } })); });
  var hb = K.help(function () { if (run) return; var s = L().sol, i = 0; while (i < prog.length && prog[i] === s[i]) i++; home(); if (i < prog.length) { K.tell(H.fmt("p3.robot.wrongstep", { n: i + 1 })); K.pulse(stepsEl.children[i]); } else if (i >= s.length) { K.tell(S["p3.robot.press"]); K.pulse(go); } else { K.tell(H.fmt("p3.robot.nextstep", { x: S["p3.robot." + s[i]] })); K.pulse(pad.querySelector('[data-c="' + s[i] + '"]')); } }),
    clr = K.btn(".sec", "p3.robot.clear", function () { if (run) return; prog = []; K.tell(""); home(); paint(); }), nx = K.btn("", "p3.robot.next", function () { lv++; prog = []; won = false; K.tell(""); draw(); paint(); }), ag = K.btn(".sec", "p3.robot.again", function () { lv = 0; prog = []; won = false; K.tell(""); draw(); paint(); });
  box.appendChild(lvEl); box.appendChild(K.job); box.appendChild(el("div.p3two.rob", {}, [grid, el("div.p3right", {}, [pad, stepsEl])])); box.appendChild(K.say); [go, nx, ag, clr, hb].forEach(function (b) { K.foot.appendChild(b); }); box.appendChild(K.foot); draw(); paint();
};

/* snap: a step appears, she taps its symbol. A wrong one comes round again. {items:[[step, shape, why]], done} */
P.snap = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, q = mix(pl.items.length, "snap" + pl.items.length), got = 0, lock = false, card = el("div.p3step"), row = el("div.p3syms"), bar = el("div.p3bar", {}, [el("i")]);
  function paint() { bar.firstChild.style.width = 100 * got / pl.items.length + "%"; var end = !q.length; card.textContent = end ? "✓" : pl.items[q[0]][0]; row.classList.toggle("hidden", end); hb.classList.toggle("hidden", end); ag.classList.toggle("hidden", !end); K.setJob(end ? pl.done : H.fmt("p3.snap.job", { n: q.length })); }
  ["start", "io", "process", "decision"].forEach(function (k) { row.appendChild(el("button.p3sym.sh-" + k, { type: "button", attr: { "data-v": k }, on: { click: function () { if (lock || !q.length) return; var i = q.shift(), it = pl.items[i], b = this; if (it[1] === k) { got++; b.classList.add("yes"); lock = true; K.tell(H.fmt("p3.snap.yes", { x: it[0] }) + " " + it[2], "yes"); setTimeout(function () { b.classList.remove("yes"); lock = false; paint(); }, 650); } else { q.unshift(i); if (q.length > 1) q.splice(3, 0, q.shift()); K.tell(H.fmt("p3.snap.no", { x: it[0] }) + " " + it[2], "no"); paint(); } } } }, [root.ThChart.shapePic(k), el("span", { text: S["p3.sym." + k] })])); });
  var hb = K.help(function () { var it = pl.items[q[0]]; K.tell(it[2]); K.pulse(row.querySelector('[data-v="' + it[1] + '"]')); }), ag = K.btn(".sec", "p3.again", function () { q = mix(pl.items.length, "again" + got); got = 0; K.tell(""); paint(); });
  box.appendChild(bar); box.appendChild(K.job); box.appendChild(card); box.appendChild(row); box.appendChild(K.say); K.foot.appendChild(ag); K.foot.appendChild(hb); box.appendChild(K.foot); paint();
};

/* order: lines of pseudo-code in a mixed pile, to put in order. {lines:[[text, indent, hint]], same:[[i,j]] lines that may swap, done} */
P.order = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, ord = mix(pl.lines.length, pl.lines[0][0] + pl.lines.length), put = [], won = false, list = el("ol.p3code"), pile = el("div.p3pile.mono"), chk = K.btn("", "p3.check", check);
  function good(n, i) { return n === i || (pl.same || []).some(function (p) { return (p[0] === n && p[1] === i) || (p[1] === n && p[0] === i); }); }
  function firstBad() { for (var i = 0; i < put.length; i++) if (!good(put[i], i)) return i; return -1; }
  function paint(bad) {
    list.innerHTML = ""; pl.lines.forEach(function (_, i) { var n = put[i], li = el("li" + (n == null ? ".gap" : "") + (won ? ".ok" : "") + (bad === i ? ".no" : "")); if (n != null) { var b = el("button", { type: "button", on: { click: function () { if (won) return; put.splice(i, 1); K.tell(""); paint(); } } }, [el("span", { text: pl.lines[n][0], attr: { style: "padding-left:" + (won ? pl.lines[n][1] * 1.6 : 0) + "em" } })]); if (won) b.disabled = true; li.appendChild(b); } else li.appendChild(el("span", { text: i === put.length ? S["p3.order.next"] : "" })); list.appendChild(li); });
    pile.innerHTML = ""; ord.forEach(function (n) { if (put.indexOf(n) >= 0) return; pile.appendChild(el("button.p3card", { type: "button", text: pl.lines[n][0], attr: { "data-n": n }, on: { click: function () { put.push(n); K.tell(""); paint(); var f = pile.querySelector("button") || chk; f.focus({ preventScroll: true }); } } })); });
    var full = put.length === pl.lines.length; pile.classList.toggle("hidden", full); chk.classList.toggle("hidden", !full || won); hb.classList.toggle("hidden", won); K.setJob(won ? pl.done : full ? S["p3.order.ready"] : pl.job);
  }
  function check() { var b = firstBad(); if (b < 0) { won = true; K.tell(""); return paint(); } paint(b); K.tell(H.fmt("p3.order.no", { n: b + 1 }) + " " + pl.lines[b][2], "no"); }
  var hb = K.help(function () { var b = firstBad(); if (b >= 0) { paint(b); K.tell(H.fmt("p3.order.takeout", { n: b + 1 })); K.pulse(list.children[b]); return; } if (put.length === pl.lines.length) { K.pulse(chk); return; } K.tell(pl.lines[put.length][2]); K.pulse(pile.querySelector('[data-n="' + put.length + '"]')); });
  box.appendChild(K.job); box.appendChild(el("div.p3two", {}, [list, pile])); box.appendChild(K.say); K.foot.appendChild(chk); K.foot.appendChild(hb); box.appendChild(K.foot); paint();
};

/* dry: she runs the program herself, one line at a time, and the trace table grows. {lines, heads, steps:[{on, q, opts, a, why, row, hot}], done} */
P.dry = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, i = 0, tried = {}, lib = root.__t3lib, code = el("div"), tab = el("div"), row = el("div.p3opts"), left = el("div.p3right.scn", {}, [code]), right = el("div.p3right.scn", {}, [tab]);
  function paint() {
    // one question can write several rows, such as "go in, then skip line 4": every new row is lit, and hot marks the row where that column changed
    var end = i >= pl.steps.length, s = pl.steps[i], rows = [], hot = [], from = 0;
    pl.steps.slice(0, i).forEach(function (x) { if (!x.row) return; var g = Array.isArray(x.row[0]) ? x.row : [x.row], was = rows.length ? rows[rows.length - 1][x.hot] : null, at = -1; from = rows.length; hot = []; g.forEach(function (r, k) { if (x.hot != null && at < 0 && r[x.hot] !== was) at = k; rows.push(r); }); if (x.hot != null) hot.push((from + Math.max(0, at)) + ":" + x.hot); });
    code.innerHTML = lib.lines(pl.lines, end ? null : s.on); tab.innerHTML = lib.table(pl.heads, rows, { on: end ? null : rows.length - 1, from: from, hot: end ? [] : hot }); tab.className = "p3tall" + (end ? " all" : ""); tab.scrollTop = tab.scrollHeight;
    row.innerHTML = ""; if (!end) mix(s.opts.length, s.q + i).forEach(function (k) { var b = el("button.p3card" + (tried[k] ? ".cut" : ""), { type: "button", text: s.opts[k], attr: { "data-k": k }, on: { click: function () { if (k === s.a) { K.tell(H.fmt("p3.dry.yes", { x: s.opts[k] }) + " " + s.why, "yes"); i++; tried = {}; paint(); } else { tried[k] = 1; K.tell(H.fmt("p3.dry.no", { x: s.opts[k] }) + " " + s.hint, "no"); paint(); } var f = row.querySelector("button:not(:disabled)"); if (f) f.focus({ preventScroll: true }); } } }); if (tried[k]) b.disabled = true; row.appendChild(b); });
    hb.classList.toggle("hidden", end); ag.classList.toggle("hidden", !end); K.setJob(end ? pl.done : s.q);
  }
  var hb = K.help(function () { var s = pl.steps[i]; K.tell(s.hint); K.pulse(code.querySelector("li.on")); }), ag = K.btn(".sec", "p3.again", function () { i = 0; tried = {}; K.tell(""); paint(); });
  box.appendChild(el("div.p3two.even", {}, [left, right])); box.appendChild(K.job); box.appendChild(row); box.appendChild(K.say); K.foot.appendChild(ag); K.foot.appendChild(hb); box.appendChild(K.foot); paint();
};

/* fix: a badly designed screen. Tap what is wrong and the design changes. {title, items:[{k:"head|text|field|btn|msg", bad, good, user, ok}], done} ok = this part was fine, with its reason */
P.fix = function (pl, box, H) {
  var K = kit(box, H), el = H.el, S = H.S, got = {}, form = el("div.p3form"), need = pl.items.filter(function (x) { return !x.ok; }).length;
  function n() { return Object.keys(got).length; }
  function paint() { form.innerHTML = ""; pl.items.forEach(function (it, i) { form.appendChild(el("button.p3ui.u-" + it.k + (it.cls ? "." + it.cls : "") + (got[i] ? ".fixed" : ""), { type: "button", attr: { "data-i": i }, on: { click: function () { if (it.ok) { K.tell(it.ok); return; } if (got[i]) return; got[i] = 1; K.tell(it.user, "yes"); paint(); } } }, [el("span", { text: got[i] || it.ok ? it.good : it.bad })].concat(got[i] ? [el("em", { text: S["p3.fix.fixed"] })] : []))); });
    K.setJob(n() === need ? pl.done : H.fmt("p3.fix.job", { n: need - n() })); hb.classList.toggle("hidden", n() === need); }
  var hb = K.help(function () { var i = pl.items.findIndex(function (it, k) { return !it.ok && !got[k]; }); K.tell(pl.items[i].hint); K.pulse(form.children[i]); });
  box.appendChild(K.job); box.appendChild(form); box.appendChild(K.say); K.foot.appendChild(hb); box.appendChild(K.foot); paint();
};
root.ThPlay3 = P;
})(window);
