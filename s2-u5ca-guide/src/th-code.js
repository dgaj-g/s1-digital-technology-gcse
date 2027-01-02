/* Topic 4 on the screen: a program that runs one line at a time (runner), and a program she builds from lines (surface).
   Every value comes from th-code-core.js. Nothing here marks anything: ThProgCore only places the lines. */
(function (root) {
"use strict";
var Core = root.ThCodeCore;
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
var WORDS = /("[^"]*(?:"|$)|“[^”]*(?:”|$))|\b(START|STOP|INPUT|OUTPUT|IF|THEN|ELSE|END|ENDIF|ELSEIF|FOR|TO|NEXT|WHILE|DO|FUNCTION|RETURN|CONSTANT|AND|OR|NOT|TRUE|FALSE|TRY|CATCH)\b/gi;
function paint(t) { var out = "", at = 0; String(t).replace(WORDS, function (m, s, k, i) { out += esc(t.slice(at, i)) + '<span class="' + (s ? "s" : "k") + '">' + esc(m) + "</span>"; at = i + m.length; return m; }); return out + esc(t.slice(at)); }
function still() { return document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion:reduce)").matches; }

/* the question as a pupil would ask it. A name checked against TRUE or FALSE keeps its name, because "Is FALSE = FALSE?" says nothing */
function asks(e) { var l = e.work && e.work.toks; if (!l || e.work.halves) return e.w; if (l.length === 1 && l[0].t === "v" && !l[0].flat) return l[0].s + " TRUE"; return l.some(function (t) { return t.flat && /^(TRUE|FALSE)$/.test(t.s); }) ? l.map(function (t) { return t.s; }).join(" ") : e.w; }
/* "i is 1, so buns[i] is buns[1]": said whenever a line uses one element through a variable, unless the line before has just said it */
function where(st) { var l = [], e = st && st.ev, t; if (!e) return null; (function dig(a) { (a || []).forEach(function (t) { if (t.t === "g") dig(t.of); else if (t.i != null && t.x) l.push(t); }); })(e.work && e.work.toks);
  if (e.into && e.into !== e.name) l.push({ s: e.into, x: e.name }); if (l.length !== 1) return null; t = l[0]; var a = /\[(.+)\]$/.exec(t.s), b = /\[(.+)\]$/.exec(t.x); return a && b ? { ix: a[1], i: b[1], s: t.s, x: t.x } : null; }
function placed(st, prev, H) { var w = where(st), p = where(prev); return w && !(p && p.x === w.x && p.s === w.s) ? H.fmt("run.at", w) + " " : ""; }
function both(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]; }
/* one plain sentence for what this line just did */
function say(st, H) { var e = st.ev, f = H.fmt, k = e.k, d = Object.assign({}, e, { end: e.end, v: e.v, w: asks(e) }), pre = "";
  if (k === "set") k = e.list ? "list" : e.sum ? "sum" : e.copied ? "copy" : "set";
  else if (k === "if") k = e.yes ? "if.yes" : e.elif ? "if.next" : e.els ? "if.else" : "if.no";
  else if (k === "while") { if (e.back) pre = f("run.back") + " "; k = e.yes ? "while.yes" : "while.no"; } else if (k === "again") k = e.yes ? "again.yes" : "again.no";
  else if (k === "forstart" && e.over) k = "for.none"; else if (k === "forstart" && e.sum) k = "forstart.sum"; else if (k === "return" && e.sum) k = "return.sum";
  if (/^(if|while|again)$/.test(e.k) && e.work && e.work.halves) return pre + f("run." + (e.work.join === "AND" ? "and." : "or.") + (e.yes ? "yes" : "no")) + " " + f("run.then." + k);
  if (e.k === "enter") { d.ps = both(e.ps.map(function (p, i) { return f("run.goes", { v: e.args[i], p: p }); })); if (!e.ps.length) k = "enter.none"; }
  if (e.k === "call") { d.args = both(e.args); if (!e.args.length) k = "call.none"; } if (e.copied) d.src = e.copied;
  if (k === "output" && !/^-?[\d.]+$/.test(String(d.v))) d.v = "“" + d.v + "”";   // text on the screen is quoted, so the sentence reads
  if (k === "caught") d.why = f("run.why." + e.why, Object.assign({}, e.d));
  return pre + f("run." + k, d); }
function fault(b, H) { return H.fmt("run.bad." + b.k, Object.assign({}, b.d)); }

function boxOf(v, hots, el, reads, old) { var hit = (hots || []).filter(function (h) { return h && h.name === v.name; }), on = hit.length > 0, mine = (reads || []).filter(function (t) { return t.n === v.name; }), list = Array.isArray(v.v), b = el("div.rvar" + (list ? ".list" : "") + (v.con ? ".con" : "") + (on ? ".hot" : "") + (mine.length && !list ? ".read" : ""), { attr: { "data-v": v.name } }); b.appendChild(el("span.rname", { text: v.name }));
  if (list) { var row = el("div.rcells"), o = old && Array.isArray(old.v) ? old.v : null; v.v.forEach(function (x, i) { var h = hit.some(function (t) { return t.i === i || t.i == null; }), one = hit.some(function (t) { return t.i === i; }), rd = mine.some(function (t) { return t.i === i || t.i == null; }), ch = one && o && Core.show(o[i]) !== Core.show(x);
      row.appendChild(el("span.rcell" + (h ? ".hot" : "") + (rd ? ".read" : ""), {}, [ch ? el("s", { text: Core.show(o[i]) }) : null, el("b", { text: Core.show(x) }), el("i", { text: String(i) })].filter(Boolean))); }); b.appendChild(row); }
  else { var ln = el("div.rline"); if (on && old && !Array.isArray(old.v) && Core.show(old.v) !== Core.show(v.v)) ln.appendChild(el("s", { text: Core.show(old.v) })); ln.appendChild(el("b.rval", { text: Core.show(v.v) })); b.appendChild(ln); } return b; }

/* spec: {code:[…], inputs:[…], ask:[{label, start, opts?}], notes:{"line":"text" or {yes,no}}, max, stage:{k:"…"}} */
/* ---------- a program that runs one line at a time ----------
   What a newcomer sees at every step: the line (yellow), what the line works out (the work strip, with each value under its name),
   the answer, and where the answer goes. Values travel from their box to the strip and on to a box or the screen.
   Every step also stands on its own with motion switched off: arrows, old values, dimmed lines and rounds are all drawn, never only moved. */
function plan(code) { var c = Core.compile(code), P = c.ops || [], out = { ops: P, jumps: false };
  P.forEach(function (o, n) { if (/^(if|for|while|again|call|try|fn)$/.test(o.k)) out.jumps = true; if (o.k === "if") { var j = o.no; while (P[j] && (P[j].k === "if" && P[j].elif)) j = P[j].no; o.fin = P[j] && P[j].k === "else" ? P[j].out : j; } });
  return out; }
/* which lines were passed over, after n steps: index -> 1 */
function passed(P, steps, n, ended) { var off = {}, tries = [];
  function set(a, b, v) { for (var x = a; x <= b; x++) if (v) off[x] = 1; else delete off[x]; }
  steps.slice(0, n).forEach(function (s) { var L = s.line - 1, o = P[L], k = s.ev.k; if (!o) return;
    if (k === "if") { if (!o.elif) set(L + 1, o.fin, 0); if (s.ev.yes) set(o.no, o.fin - 1, 1); else set(L + 1, o.no - 1, 1); }
    else if (k === "forstart") set(L + 1, o.end - 1, s.ev.over); else if (k === "forgo") set(L + 1, o.end - 1, 0);
    else if (k === "while") { if (s.ev.yes) set(L + 1, o.end - 1, 0); else if (!s.ev.back) set(L + 1, o.end - 1, 1); }
    else if (k === "again" && s.ev.yes) set(o.back + 1, L - 1, 0); else if (k === "enter") set(L + 1, o.end - 1, 0);
    else if (k === "caught") { var c = s.ev.to - 1; set(L + 1, c - 1, 1); tries.push(c); } });
  var at = ended ? 1e9 : n ? steps[n - 1].line - 1 : -1; P.forEach(function (o, i) { if (o.k === "catch" && o.out < at && tries.indexOf(i) < 0) set(i, o.out - 1, 1); });
  return off; }
/* what one press of Next shows. Usually one line. join = [[5, 6, 7]] shows those lines as one step when they run one after the other */
function views(steps, join) { var v = [{ n: 0, g: [] }], k = 0, g; while (k < steps.length) { g = [steps[k]]; (join || []).forEach(function (l) { if (g.length === 1 && !(steps[k].ev.k === "forstart" && steps[k].ev.sum) && l.every(function (x, q) { return steps[k + q] && steps[k + q].line === x; })) g = steps.slice(k, k + l.length); }); k += g.length; v.push({ n: k, g: g }); } return v; }
function sets(g) { return g.length > 1 && g.every(function (s) { return s.ev.k === "set"; }); }
/* how many times each loop has gone round so far: index of its last line -> {n, over} */
function rounds(P, steps, n) { var r = {}; steps.slice(0, n).forEach(function (s) { var L = s.line - 1, o = P[L], k = s.ev.k, e; if (!o) return;
    if (k === "forstart" || k === "while" && !s.ev.back) r[o.end] = { n: (k === "forstart" ? !s.ev.over : s.ev.yes) ? 1 : 0, over: k === "forstart" ? s.ev.over : !s.ev.yes };
    else if (k === "forgo" || k === "forend" || k === "while") { e = r[o.end]; if (!e) return; if (k === "forgo" || s.ev.yes) e.n++; else e.over = 1; }
    else if (k === "again") { e = r[L] && !r[L].over ? r[L] : (r[L] = { n: 1 }); if (s.ev.yes) e.n++; else e.over = 1; } });
  P.forEach(function (o, L) { if (o.k === "again" && n) { var s = steps[n - 1].line - 1; if (s > o.back && s < L && (!r[L] || r[L].over)) r[L] = { n: 1 }; } }); return r; }
/* the arrow for this step: where the program jumps from and to */
function leap(P, st) { var o = P[st.line - 1], e = st.ev, k = e.k, to, last = P.length;
  if (!o) return null;
  if (k === "forgo" || k === "while" && e.back && e.yes) return [o.end + 1, st.line];
  if (k === "forend" || k === "for.none" || k === "forstart" && e.over || k === "while" && !e.yes) return [st.line, Math.min(last, o.end + 2)];
  if (k === "again") return e.yes ? [st.line, o.back + 1] : null;
  if (k === "if" && !e.yes) { to = P[o.no].k === "else" ? o.no + 1 : e.elif ? o.no + 1 : Math.min(last, o.no + 1); return to > st.line + 1 ? [st.line, to] : null; }
  if (k === "call" || k === "return" || k === "caught") return e.to ? [st.line, e.to] : null; return null; }

function runner(spec, H) {
  var el = H.el, S = H.S, fmt = H.fmt, clear = H.clear, ins = (spec.ask ? spec.ask.map(function (q) { return q.start; }) : spec.inputs || []).slice(), T, i = 0, timer = 0, flying = [];
  var P = plan(spec.code), stageFn = spec.stage && root.ThStage && root.ThStage[spec.stage.k];
  var box = el("div.runner"), top = el("div.runtop"), code = el("div.codebox" + (P.jumps ? ".jumps" : "")), pre = el("pre"), rows = [], side = el("div.runside"), vars = el("div.rvars"), out = el("div.rout"), work = el("div.rwork"), dock = el("div.rdock"), V = [], cap = el("p.cap", { attr: { "aria-live": "polite" } });
  spec.code.forEach(function (t, n) { var r = el("span.ln", {}, [el("span.n", { text: String(n + 1) }), el("span.lntxt", { html: paint(t) || " " })]); r.style.setProperty("--in", /^ */.exec(t)[0].length + 4); rows.push(r); pre.appendChild(r); }); code.appendChild(pre);
  side.appendChild(el("p.rhead", { text: S["run.head.vars"] })); side.appendChild(vars); var screen = P.ops.some(function (o) { return o.k === "output"; }) ? [el("p.rhead", { text: S["run.head.out"] }), out] : [];   // a program that shows nothing has no screen to look at
  if (spec.ask) { var askRow = el("div.rask"); spec.ask.forEach(function (q, n) { var l = el("label", {}, [el("span", { text: q.label })]), c;
    if (q.opts) { c = el("select"); q.opts.forEach(function (o) { var x = el("option", { text: String(o) }); x.value = String(o); if (o === q.start) x.selected = true; c.appendChild(x); }); } else { c = el("input", { type: "text", attr: { maxlength: "8", autocomplete: "off", spellcheck: "false" } }); c.value = String(q.start); }
    c.addEventListener(q.opts ? "change" : "input", function () { ins[n] = c.value.trim() || String(q.start); again(); }); l.appendChild(c); askRow.appendChild(l); }); box.appendChild(askRow); }
  var pict = stageFn ? el("div.rstage.scn", { attr: { "data-stage": spec.stage.k, role: "img" } }) : null; var beside = pict && spec.stage.k !== "letters";   // the picture sits beside the code, so both are in view; a row of letters needs the full width
  if (pict && !beside) box.appendChild(pict);
  var left = beside ? el("div.rleft", {}, [code]) : code; if (beside) { side.insertBefore(pict, side.firstChild); top.classList.add("withpic"); } screen.forEach(function (n) { (beside ? left : side).appendChild(n); }); top.appendChild(left); top.appendChild(side); box.appendChild(top); dock.appendChild(work); dock.appendChild(cap); box.appendChild(dock);   // the sentence and the buttons stay in view while the program is on the page
  var back = el("button.btn.sec.back", { type: "button", text: S["learn.anim.back"], on: { click: function () { halt(); go(i - 1); } } }), next = el("button.btn.next", { type: "button", text: S["learn.anim.next"], on: { click: function () { halt(); go(i + 1); } } });
  var replay = el("button.btn.quiet.replay", { type: "button", text: S["learn.anim.replay"], on: { click: function () { halt(); go(0); next.focus(); } } }), stepn = el("span.stepn");
  var auto = el("button.btn.quiet.auto", { type: "button", text: S["run.play"], on: { click: function () { if (timer) halt(); else { if (i === last()) go(0); auto.textContent = S["run.pause"]; auto.classList.add("on"); go(i + 1); timer = setInterval(beat, 2600); } } } });
  dock.appendChild(el("div.ctl", { on: { keydown: function (e) { if (e.target.tagName === "INPUT") return; if (e.key === "ArrowRight") { halt(); go(i + 1); e.preventDefault(); } else if (e.key === "ArrowLeft") { halt(); go(i - 1); e.preventDefault(); } } } }, [back, stepn, next, auto, replay]));
  function beat() { if (!box.isConnected || i >= last()) return halt(); go(i + 1); if (i >= last()) halt(); }
  function halt() { if (timer) clearInterval(timer); timer = 0; auto.textContent = S["run.play"]; auto.classList.remove("on"); }
  function closing() { var e = spec.end, o = T.out || [], k; if (e && typeof e === "object") { k = Object.keys(e).filter(function (x) { return o.indexOf(x) >= 0; })[0]; e = k && e[k]; } return e ? " " + e : ""; }   // what this program has just shown; it can depend on what was printed
  function last() { return V.length; }   // step 0 = before it starts; one more at the end to say it has finished, or why it stopped
  function again() { halt(); T = Core.trace(spec.code, ins, spec.max || 300); V = views(T.steps, spec.join); i = 0; draw(); steady(); }
  // the box keeps one height from the first step to the last, so Next never moves under the mouse: every step is drawn once out of sight and the tallest is kept
  var wide = 0, sizing = false; function steady() { var w = box.clientWidth; if (!w || sizing) return; wide = w; if (beside) { home(left); fit_(); if (root.innerWidth > 900) { var ht = top.offsetHeight; home(side); fit_(); if (top.offsetHeight > ht) { home(left); fit_(); } } } else fit_(); }
  function home(h) { screen.forEach(function (n) { h.appendChild(n); }); }   // with a picture, the screen goes on the side that keeps the whole box shorter
  function fit_() { var parts = [pict, vars, out, work, cap].filter(Boolean), top = parts.map(function () { return 0; }), keep = i, n, N = Math.min(last(), 90); parts.forEach(function (p) { p.style.minHeight = ""; }); sizing = true;
    for (n = 0; n <= N; n++) { i = n; draw(); parts.forEach(function (p, q) { top[q] = Math.max(top[q], p.offsetHeight); }); } i = keep; draw(); sizing = false; parts.forEach(function (p, q) { p.style.minHeight = top[q] + "px"; }); }
  // on a short window the page moves just far enough for the whole program to be clear of the bar at the foot. If it cannot all fit, the line being run and what has just changed stay in sight
  function clearView(line) { var m = box.closest("main"), r = rows[line - 1] || out.lastElementChild; if (!m || root.innerWidth <= 900) return; var at = m.getBoundingClientRect().top, foot = dock.getBoundingClientRect().top, t = top.getBoundingClientRect(), a, b;
    if (t.bottom - foot <= t.top - at) { if (t.bottom - foot > 1) m.scrollTop += t.bottom - foot; return; } if (!r) return;
    a = b = r.getBoundingClientRect(); [out.querySelector(".hot"), vars.querySelector(".hot")].forEach(function (x) { if (!x) return; x = x.getBoundingClientRect(); var lo = Math.min(a.top, x.top), hi = Math.max(b.bottom, x.bottom); if (hi - lo < foot - at - 12) { a = { top: lo }; b = { bottom: hi }; } });
    if (b.bottom + 6 > foot) m.scrollTop += b.bottom + 6 - foot; else if (a.top - 6 < at) m.scrollTop += a.top - 6 - at; }
  function go(n) { n = Math.max(0, Math.min(last(), n)); if (n === i) return; var on = n === i + 1; i = n; draw(on); }

  /* ---- the work strip: what this line works out ---- */
  function tok(t) { var b; if (t.t === "o") return el("span.wo", { text: t.s });
    if (t.t === "g") return el("span.wg", {}, [el("span.wrow", {}, (t.par ? [el("span.wo", { text: "(" })] : []).concat(t.of.map(tok), t.par ? [el("span.wo", { text: ")" })] : [])), el("b.wgv", { text: t.v })]);
    b = el("b", { text: t.v == null ? "?" : t.v }); var c = el("span.wt" + (t.flat ? ".flat" : ""), {}, [el("i", { text: t.flat ? "" : t.s + (t.x && t.x !== t.s ? " is " + t.x : "") }), b]); if (t.n && t.v != null) c.__from = t; c.__b = b; return c; }
  function dest(t) { return el("span.wto", {}, [el("i", { attr: { "aria-hidden": "true" }, text: "→" }), el("b", { text: t })]); }
  function result(t, cls) { return el("b.wr" + (cls || ""), { text: t }); }
  function strip(st, g) { clear(work); if (!st) return; if (sets(g)) { g.forEach(function (s) { work.appendChild(el("span.wset", {}, [result(s.ev.v), dest(s.ev.name)])); }); return; }
    var e = st.ev, k = e.k, w = e.work, a = [], tk = w && w.toks, lone = tk && tk.length === 1 && tk[0].t === "v";
    if (/^(if|while|again)$/.test(k)) {
      if (w.halves) w.halves.forEach(function (h, n) { if (n) a.push(el("span.wjoin", { text: w.join })); a.push(el("span.whalf" + (h.yes ? ".y" : ".n"), {}, h.toks.map(tok).concat([el("em", { text: S[h.yes ? "run.true" : "run.false"] })]))); });
      else a = tk.map(tok); a.push(result(S[e.yes ? "run.yes" : "run.no"], e.yes ? ".y" : ".n")); }
    else if (/^for(start|go|end)$/.test(k)) { if (e.sum) a = [el("span.wsay", { text: S["run.for.last"] })].concat(tk.map(tok), [el("span.weq", { text: "=" }), result(Core.show(e.end)), el("span.wbar")]); a.push(el("span.wname", { text: e.name })); var lo = startOf(st), N = e.end - lo + 1, x;
      if (!e.over && N <= 12) for (x = lo; x <= e.end; x++) a.push(el("span.wc" + (k === "forend" || x < e.v ? ".done" : x === e.v ? ".on" : ""), { text: String(x) })); else a.push(result(Core.show(e.v)));
      if (k === "forend" || e.over) a.push(result(S["run.stop"], ".n")); }
    else if (k === "input") a = [el("span.wsay", { text: S["run.types"] }), result(e.v), dest(e.name)];
    else if (k === "output") { a = lone ? [] : tk.map(tok); if (lone && tk[0].call) a.push(tok(tk[0])); else a.push(el("span.weq", { text: lone ? "" : tk.some(function (t) { return t.s === ","; }) ? "→" : "=" }), result(e.v)); a.push(dest(S["run.head.out"])); }
    else if (k === "set" || k === "constant") { if (e.list && lone && !tk[0].call) a = [result(e.v)]; else { a = lone && !tk[0].call ? [] : tk.map(tok); if (!lone) a.push(el("span.weq", { text: "=" })); if (!(lone && tk[0].call)) a.push(result(e.v)); } a.push(dest(e.name)); }
    else if (k === "return") { a = lone ? [] : tk.map(tok); if (!lone && tk.length) a.push(el("span.weq", { text: "=" })); a.push(result(e.v), dest(fmt("run.line", { n: e.to }))); }
    else if (k === "call") { a = e.args.map(function (x) { return result(x); }); a.push(dest(e.name)); }
    else if (k === "enter") e.ps.forEach(function (p, n) { a.push(result(e.args[n]), dest(p)); });
    else if (k === "caught") a = [el("span.wsay", { text: S["run.cannot"] }), dest("CATCH")];
    a.forEach(function (x) { if (x) work.appendChild(x); }); }
  function startOf(st) { var n, s, v = st.ev.v; for (n = T.steps.indexOf(st); n >= 0; n--) { s = T.steps[n]; if (s.line === st.line && s.ev.k === "forstart") return s.ev.v; } return v; }

  /* ---- values that travel ---- */
  function ground() { flying.forEach(function (a) { a.cancel(); }); flying = []; Array.prototype.slice.call(box.querySelectorAll(":scope > .fly")).forEach(function (g) { g.remove(); }); }
  function fly(from, to, text, t0, ms) { if (!from || !to) return; var z = box.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width || !b.width) return;
    var g = el("b.fly", { text: text, attr: { "aria-hidden": "true" } }); box.appendChild(g); var w = g.offsetWidth, h = g.offsetHeight, x0 = a.left - z.left + (Math.min(a.width, 260) - w) / 2, y0 = a.top - z.top + (a.height - h) / 2, x1 = b.left - z.left + (Math.min(b.width, 260) - w) / 2, y1 = b.top - z.top + (b.height - h) / 2, lift = Math.min(40, Math.abs(x1 - x0) / 8);
    function at(x, y, s) { return "translate(" + x + "px," + y + "px) scale(" + s + ")"; }
    var an = g.animate([{ transform: at(x0, y0, 1), opacity: 1 }, { transform: at((x0 + x1) / 2, (y0 + y1) / 2 - lift, 1.15), opacity: 1, offset: .5 }, { transform: at(x1, y1, 1), opacity: 1 }], { duration: ms, delay: t0, easing: "ease-in-out", fill: "backwards" }); an.onfinish = function () { g.remove(); }; flying.push(an); }
  function show_(n, t0) { if (!n || !n.animate) return; flying.push(n.animate([{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }], { duration: Math.max(1, t0), fill: "none" })); }
  function ink(n, t0) { if (n && n.animate) flying.push(n.animate([{ color: "transparent" }, { color: "transparent", offset: .99 }, {}], { duration: Math.max(1, t0) })); }   // the empty box waits for its value
  function slot(name, ix, frame) { var q = (frame || vars).querySelectorAll(".rvar"), n; for (n = q.length - 1; n >= 0; n--) if (q[n].getAttribute("data-v") === name) { var c = q[n].querySelectorAll(".rcell > b"); return ix != null && c[ix] ? c[ix] : q[n].querySelector(".rval") || q[n].querySelector(".rcells"); } return null; }
  function travel(st, was, g, j) { if (still() || !box.animate || !box.isConnected || document.hidden) return; var t = 0, e = st.ev, k = e.k, res = work.querySelector(".wr"), row = rows[g[0].line - 1];
    // the yellow bar slides to the line, and up the arrow when the program jumps back
    if (row && was && was !== row) { var z = pre.getBoundingClientRect(), a = was.getBoundingClientRect(), b = row.getBoundingClientRect(), via = (k === "forgo" || k === "forend" || k === "while" && e.back) && rows[P.ops[st.line - 1].end], bar = el("i.glide", { attr: { "aria-hidden": "true" } }), f = [a]; if (via) f.push(via.getBoundingClientRect()); f.push(b); pre.insertBefore(bar, pre.firstChild);
      var ga = bar.animate(f.map(function (r) { return { transform: "translateY(" + (r.top - z.top) + "px)", height: r.height + "px" }; }), { duration: via ? 620 : 260, easing: "ease-in-out" }); ga.onfinish = ga.oncancel = function () { bar.remove(); }; flying.push(ga); show_hl(row, via ? 620 : 260); t = via ? 560 : 200; }
    if (sets(g)) return;
    var some = 0; Array.prototype.forEach.call(work.querySelectorAll(".wt"), function (c) { var s = c.__from; if (!s) return; var src = slot(s.n, s.i); if (src) { some = 1; fly(src, c.__b, s.v, t, 560); ink(c.__b, t + 540); } });
    if (some) t += 600;
    Array.prototype.forEach.call(work.querySelectorAll(".wgv"), function (g) { show_(g, t + 150); }); if (work.querySelector(".wgv")) t += 450;
    Array.prototype.forEach.call(work.querySelectorAll(".whalf em"), function (g, n) { show_(g, t + 150 + n * 380); t += n ? 380 : 150; });
    if (some && res && /^(if|while|again)$/.test(k)) show_(res, t + 120);
    var lone = e.work && e.work.toks.length === 1 && e.work.toks[0], src = res || work.querySelector(".wt b"), to = null;
    if (lone && lone.n && !res) src = slot(lone.n, lone.i);
    if (k === "set" || k === "constant" || k === "input") to = st.hot ? slot(st.hot.name, st.hot.i) : null; else if (k === "output") to = out.lastElementChild; else if (k === "return") to = vars.querySelectorAll(".rframe.out").length ? vars.querySelectorAll(".rframe.out")[vars.querySelectorAll(".rframe.out").length - 1] : null;
    if (lone && lone.n && res) { fly(slot(lone.n, lone.i), res, e.v, t, 480); show_(res, t + 470); t += 500; }
    if (to && src && !Array.isArray((st.vars.filter(function (v) { return st.hot && v.name === st.hot.name && st.hot.i == null; })[0] || {}).v)) { if (res && !lone) show_(res, t); fly(src, to, src.textContent, t + 60, 560); show_(k === "return" ? null : to, t + 600); }
    if (k === "enter") Array.prototype.forEach.call(work.querySelectorAll(".wr"), function (r, n) { var d = slot(e.ps[n]); fly(r, d, r.textContent, t + n * 300, 560); show_(d, t + n * 300 + 550); });
    if (k === "forgo" || k === "forstart" && !e.over) { var on = work.querySelector(".wc.on") || res, d = slot(e.name); fly(on, d, Core.show(e.v), t, 460); show_(d, t + 450); } }
  function show_hl(row, ms) { flying.push(row.animate([{ backgroundColor: "transparent" }, { backgroundColor: "transparent", offset: .98 }, {}], { duration: ms })); }

  function draw(fwd) { ground(); var end = i >= V.length, g = end ? [] : V[i].g, n = end ? T.steps.length : V[i].n, st = g[g.length - 1] || null, prev = T.steps[n - 1], before = st ? T.steps[n - g.length - 1] : null, lines = g.map(function (s) { return s.line; }), from = pict && fwd && !still() && root.ThFlip ? root.ThFlip.grab(pict) : null, line = st ? st.line : end && T.bad ? T.bad.line : end && T.err ? T.err.d.line : 0, was = null;
    rows.forEach(function (r) { if (r.classList.contains("hl")) was = r; });
    var off = T.err ? {} : passed(P.ops, T.steps, n, end && !T.bad), rd = T.err ? {} : rounds(P.ops, T.steps, n), all = T.err ? {} : rounds(P.ops, T.steps, T.steps.length), j = null; g.forEach(function (s) { j = j || leap(P.ops, s); }); var hi = j ? Math.min(j[0], j[1]) : 0, lo = j ? Math.max(j[0], j[1]) : 0;
    rows.forEach(function (r, n) { var c = r.classList; var here = n + 1 === line || lines.indexOf(n + 1) >= 0; c.toggle("hl", here); c.toggle("bad", end && n + 1 === line); c.toggle("off", !!off[n] && !here); c.toggle("rnd", !!all[n]);
      ["jt", "jm", "jb", "up", "dn"].forEach(function (x) { c.remove(x); }); if (j && n + 1 >= hi && n + 1 <= lo) { c.add(n + 1 === hi ? "jt" : n + 1 === lo ? "jb" : "jm"); c.add(j[1] < j[0] ? "up" : "dn"); }
      var b = r.querySelector(".wround"); if (b) b.remove(); if (rd[n] && rd[n].n) r.appendChild(el("span.wround" + (rd[n].over ? ".over" : ""), { text: fmt(rd[n].over ? rd[n].n === 1 ? "run.rounds.one" : "run.rounds" : "run.round", { n: rd[n].n }) })); });
    if (line && rows[line - 1]) { var r = rows[line - 1]; if (r.offsetTop < code.scrollTop || r.offsetTop + r.offsetHeight > code.scrollTop + code.clientHeight) code.scrollTop = Math.max(0, r.offsetTop - code.clientHeight / 2); }
    clear(vars); var show = st || (end ? prev : null), reads = []; (function dig(l) { (l || []).forEach(function (t) { if (t.t === "g") dig(t.of); else if (t.n) reads.push(t); else if (t.from) t.from.forEach(function (n) { if (n) reads.push({ n: n }); }); }); })(st && st.ev.work && (st.ev.work.halves ? [].concat.apply([], st.ev.work.halves.map(function (h) { return h.toks; })) : st.ev.work.toks));
    var hots = g.map(function (s) { return s.hot; }).filter(Boolean), same = before && show && (before.outer || []).length === (show.outer || []).length ? before.vars : [];
    function put(host, list, live) { list.forEach(function (v) { var old = live && hots.some(function (h) { return h.name === v.name; }) ? same.filter(function (x) { return x.name === v.name; })[0] : null; host.appendChild(boxOf(v, live ? hots : [], el, live && !sets(g) ? reads : [], old)); }); }
    if (show) { (show.outer || []).forEach(function (f) { vars.appendChild(el("div.rframe.out", {}, [el("p.small", { text: fmt("run.outer", { n: f.line }) })])); put(vars.lastChild, f.vars, false); });
      if (show.outer && show.outer.length) { var fr = el("div.rframe", {}, [el("p.small", { text: fmt("run.inside", { name: show.outer[show.outer.length - 1].name }) })]); put(fr, show.vars, true); vars.appendChild(fr); }
      else put(vars, show.vars, true); }
    if (!vars.children.length) vars.appendChild(el("p.small", { text: S["run.novars"] }));
    clear(out); var o = show ? show.out : []; o.forEach(function (x, n) { out.appendChild(el("div" + (st && st.hot && st.hot.out && n === o.length - 1 ? ".hot" : ""), { text: x || " " })); }); if (!o.length) out.appendChild(el("div.none", { text: S["run.noout"] }));
    out.scrollTop = 1e5; strip(st, g); if (pict) { clear(pict); stageFn(pict, { T: T, i: n, st: st, g: g, end: end, spec: spec.stage, el: el, S: S, fmt: fmt, show: Core.show }); if (from) root.ThFlip.play(pict, from, flying); }
    var note = st && (spec.notes || {})[st.line]; if (note && typeof note === "object") note = note[st.ev.yes ? "yes" : "no"]; if (note) { note = note.replace("{w}", asks(st.ev)).replace("{v}", Core.show(st.ev.v)); g.forEach(function (s, q) { note = note.split("{v" + (q + 1) + "}").join(Core.show(s.ev.v)); }); }
    var lead = !st ? "" : g.length > 1 && /^for/.test(g[0].ev.k) ? fmt("run.is", { name: g[0].ev.name, v: g[0].ev.v }) + " " : sets(g) ? "" : placed(st, before, H);
    cap.textContent = i === 0 ? (T.err ? S["run.start.err"] : P.ops[0] && P.ops[0].k === "fn" && T.steps[0] ? fmt("run.start.fn", { n: T.steps[0].line }) : S["run.start"]) : st ? lead + (note || say(st, H)) : T.err ? fmt("run.err", { n: T.err.d.line }) + " " + ((spec.notes || {})[T.err.d.line] || fault(T.err, H).replace(S["run.bad.stops"], "")) : T.bad ? fault(T.bad, H) + (spec.crash ? " " + spec.crash : "") : S["run.end"] + closing(); cap.classList.toggle("bad", !!(end && (T.bad || T.err)));
    stepn.textContent = fmt("learn.anim.step", { i: i, N: last() }); if (sizing) return; if (fwd) clearView(line); var foc = document.activeElement; back.disabled = i === 0; next.disabled = i === last(); if (foc === next && next.disabled) replay.focus(); if (foc === back && back.disabled) next.focus();
    if (fwd && st) travel(st, was, g, j); }
  again(); if (root.ResizeObserver) new root.ResizeObserver(function () { if (Math.abs(box.clientWidth - wide) > 1 && !flying.length) steady(); }).observe(box);
  return { el: box, go: go, last: last, trace: function () { return T; }, at: function () { return i; } };
}

/* the build-a-program surface. spec: {kind:"prog", lines:[{id,t}], need, run:{inputs|ask, before:[…]}, hints:[…]}. Her answer is "id,id,id". */
function surface(spec, o, H) {
  var el = H.el, S = H.S, fmt = H.fmt, clear = H.clear, P = root.ThProgCore, by = {}, prog = [], at = null, locked = false, marks = null, helpN = 0; spec.lines.forEach(function (l) { by[l.id] = l; });
  var order = H.order(spec.lines.length, o.seed || "prog:" + spec.lines.map(function (l) { return l.id; }).join());
  var wrap = el("div.prog"), tray = el("div.ptray"), pad = el("div.ppad"), foot = el("div.pfoot"), msg = el("p.pmsg", { attr: { "aria-live": "polite" } }), runBox = el("div.prun");
  var given = spec.given && spec.given.length ? el("div.pgiven", {}, [el("p.small", { text: S["prog.given"] })].concat(spec.given.map(function (t) { return el("code.ptext", { html: paint(t) }); }))) : null;   // lines the question has already written
  wrap.appendChild(el("div.pcols", {}, [el("div.pside", {}, [el("p.phead", { text: S["prog.tray"] }), tray]), el("div.pmain", {}, [el("p.phead", { text: S["prog.pad"] }), given, pad])])); wrap.appendChild(foot); wrap.appendChild(msg); wrap.appendChild(runBox);
  function changed() { marks = null; clear(runBox); draw(); (o.onChange || function () {})(); }
  function put(id, pos) { if (locked) return; var was = prog.indexOf(id); if (was >= 0) { prog.splice(was, 1); if (pos > was) pos--; } prog.splice(pos, 0, id); at = pos + 1; msg.textContent = ""; changed(); }
  function away(id) { if (locked) return; var n = prog.indexOf(id); if (n < 0) return; prog.splice(n, 1); at = n; changed(); }
  function where() { return at == null || at > prog.length ? prog.length : at; }
  var dragged = false;
  function drag(ev, id) { if (locked || ev.button > 0) return; var x0 = ev.clientX, y0 = ev.clientY, g = null, pos = null, src = ev.currentTarget, bar = el("div.pbar", { attr: { "aria-hidden": "true" } });
    function spot(e) { var b = pad.getBoundingClientRect(); if (e.clientX < b.left - 30 || e.clientX > b.right + 30 || e.clientY < b.top - 30 || e.clientY > b.bottom + 30) return null; var n = 0; Array.prototype.forEach.call(pad.querySelectorAll(".pline"), function (r) { var q = r.getBoundingClientRect(); if (e.clientY > q.top + q.height / 2) n++; }); return n; }
    function mv(e) { if (!g) { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 7) return; dragged = true; g = el("div.pghost", { html: paint(by[id].t), attr: { "aria-hidden": "true" } }); document.body.appendChild(g); src.classList.add("lift"); }
      e.preventDefault(); g.style.transform = "translate(" + (e.clientX + 8) + "px," + (e.clientY - 18) + "px)"; pos = spot(e); pad.classList.toggle("hot", pos != null); if (pos == null) bar.remove(); else pad.insertBefore(bar, pad.querySelectorAll(".pline")[pos] || null); }
    function up(e) { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); src.classList.remove("lift"); pad.classList.remove("hot"); bar.remove(); if (!g) return; g.remove(); setTimeout(function () { dragged = false; }, 0);
      if (e.type === "pointerup" && pos != null) put(id, pos); else if (e.type === "pointerup" && prog.indexOf(id) >= 0) away(id); }
    document.addEventListener("pointermove", mv, { passive: false }); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); }
  function lk(a) { if (locked) a.disabled = ""; return a; }   // el() writes any attribute it is given, even null
  function draw() { var pl = P.progPlace(spec, prog), foc = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute("data-k"); clear(tray); clear(pad); clear(foot);
    order.forEach(function (n) { var l = spec.lines[n]; if (prog.indexOf(l.id) >= 0) return; tray.appendChild(el("button.ptile", { type: "button", html: paint(l.t), attr: lk({ "data-k": "t:" + l.id }), on: { click: function () { if (!dragged) { put(l.id, where()); focusOn("t:"); } }, pointerdown: function (e) { drag(e, l.id); } } })); });
    if (!tray.children.length) tray.appendChild(el("p.small", { text: S["prog.empty.tray"] }));
    if (!prog.length) pad.appendChild(el("p.pnone", { text: S["prog.empty.pad"] }));
    pl.rows.forEach(function (r, n) { var row = el("div.pline" + (at === n + 1 && !locked ? ".at" : ""), { attr: { style: "--d:" + r.depth } });
      row.appendChild(el("span.n", { text: String(n + 1) })); row.appendChild(el("button.ptext", { type: "button", html: paint(r.t), attr: lk({ "data-k": "p:" + r.id, "aria-label": fmt("prog.aria.line", { n: n + 1, t: r.t }) }), on: { click: function () { if (!dragged) { at = at === n + 1 ? null : n + 1; draw(); } }, pointerdown: function (e) { drag(e, r.id); },
        keydown: function (e) { var to = e.key === "ArrowUp" ? n - 1 : e.key === "ArrowDown" ? n + 2 : -9; if (e.key === "Delete" || e.key === "Backspace") { away(r.id); e.preventDefault(); } else if (e.altKey && to >= 0 && to <= prog.length) { put(r.id, to); focusOn("p:" + r.id); e.preventDefault(); } } } }));
      if (!locked) row.appendChild(el("button.px", { type: "button", text: "×", attr: { "aria-label": fmt("prog.aria.remove", { t: r.t }) }, on: { click: function () { away(r.id); } } })); pad.appendChild(row); });
    if (!locked) { foot.appendChild(el("button.chstuck", { type: "button", text: S["prog.stuck"], on: { click: help } })); if (prog.length && spec.run && o.runFree) foot.appendChild(runBtn(S["prog.run"], prog)); }
    if (foc) focusOn(foc); }
  function focusOn(k) { var b = wrap.querySelector('[data-k^="' + k + '"]'); if (b && !b.disabled) b.focus({ preventScroll: true }); }
  function help() { var H1 = spec.hints || [], open = P.progPlace(spec, prog).open, t = !prog.length ? S["prog.help.first"] : H1.length ? H1[helpN++ % H1.length] : open ? S["prog.help.open"] : S["prog.help.any"]; msg.textContent = t;
    var from = tray.querySelector(".ptile"); if (!from || still() || !from.animate || prog.length) return; var a = from.getBoundingClientRect(), b = pad.getBoundingClientRect(), g = el("div.pghost", { text: from.textContent, attr: { "aria-hidden": "true" } }); document.body.appendChild(g);
    function tr(x, y) { return "translate(" + x + "px," + y + "px)"; } g.animate([{ transform: tr(a.left, a.top), opacity: 0 }, { transform: tr(a.left, a.top), opacity: 1, offset: .15 }, { transform: tr(b.left + 12, b.top + 8), opacity: 1, offset: .8 }, { transform: tr(b.left + 12, b.top + 8), opacity: 0 }], { duration: 1600, easing: "ease-in-out", fill: "both" }).onfinish = function () { g.remove(); }; }
  function textOf(ids, shown) { var run = spec.run || {}; return (shown && run.quiet ? [] : run.before || []).concat(P.progPlace(spec, ids).rows.map(function (r) { return new Array(r.depth + 1).join("    ") + r.t; })); }
  function runBtn(label, ids) { return el("button.btn.sec.prunb", { type: "button", text: label, on: { click: function () { showRun(ids); } } }); }
  function showRun(ids) { clear(runBox); var code = textOf(ids), cfg = Object.assign({}, spec.run, { code: code });
    if (cfg.or) { var t0 = window.ThCodeCore.trace(code, cfg.inputs, 400); if (t0.err || t0.bad) { t0 = window.ThCodeCore.trace(code, cfg.or, 400); if (!t0.err && !t0.bad) cfg.inputs = cfg.or; } }   // the name and the score may be asked for in either order
    var R = runner(cfg, H); runBox.appendChild(R.el); if (runBox.scrollIntoView) runBox.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" }); }
  draw();
  return { el: wrap,
    get: function () { return prog.join(","); }, complete: function () { return prog.length >= (spec.need || 3); }, get emptyMsg() { return prog.length ? fmt("prog.incomplete", { need: spec.need || 3, have: prog.length }) : S["prog.none"]; },
    set: function (v) { prog = P.progRead(v).filter(function (id) { return by[id]; }); at = null; draw(); },
    clearMarks: function () { marks = null; clear(runBox); draw(); }, disable: function (b) { locked = !!b; draw(); },
    words: function (rv) { return rv && rv.ansKey ? textOf(P.progRead(rv.ansKey), 1).join("\n") : ""; },
    verdict: function (res, rv) { marks = res; clear(runBox); var pts = (rv && rv.points) || [];
      if (pts.length) { var ul = el("ul.ppts"); pts.forEach(function (t, n) { var ok = !!((res.cells || [])[n]); ul.appendChild(el("li" + (ok ? ".right" : ".wrong"), {}, [el("b", { text: ok ? "✓" : "✗", attr: { "aria-hidden": "true" } }), el("span.sr", { text: S[ok ? "prog.got" : "prog.missed"] }), el("span", { text: t })])); }); if (res.held) ul.appendChild(el("li.wrong", {}, [el("b", { text: "✗", attr: { "aria-hidden": "true" } }), el("span.sr", { text: S["prog.missed"] }), el("span", { text: S["prog.held"] })])); runBox.appendChild(el("p.phead", { text: S["prog.points"] })); runBox.appendChild(ul); }
      if (rv && rv.ansKey) { var full = el("div.codebox"), pre = el("pre"); textOf(P.progRead(rv.ansKey), 1).forEach(function (t, n) { pre.appendChild(el("span.ln", {}, [el("span.n", { text: String(n + 1) }), el("span", { html: paint(t) })])); }); full.appendChild(pre); if ((res.held || (res.cells || []).some(function (c) { return !c; }))) { runBox.appendChild(el("p.phead", { text: S["prog.full"] })); runBox.appendChild(full); } }
      if (spec.run) { var row = el("div.acts"), holder = el("div"); [["prog.run.mine", prog], ["prog.run.full", rv && rv.ansKey ? P.progRead(rv.ansKey) : null]].forEach(function (x) { if (!x[1] || !x[1].length) return; row.appendChild(el("button.btn.sec", { type: "button", text: S[x[0]], on: { click: function () { clear(holder); holder.appendChild(runner(Object.assign({}, spec.run, { code: textOf(x[1]) }), H).el); } } })); }); runBox.appendChild(row); runBox.appendChild(holder); } } };
}
root.ThCode = { runner: runner, surface: surface, paint: paint, say: say };
})(window);
