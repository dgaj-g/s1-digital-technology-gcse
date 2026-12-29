/* Topic 4 on the screen: a program that runs one line at a time (runner), and a program she builds from lines (surface).
   Every value comes from th-code-core.js. Nothing here marks anything: ThProgCore only places the lines. */
(function (root) {
"use strict";
var Core = root.ThCodeCore;
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
var WORDS = /("[^"]*(?:"|$)|“[^”]*(?:”|$))|\b(START|STOP|INPUT|OUTPUT|IF|THEN|ELSE|END|ENDIF|ELSEIF|FOR|TO|NEXT|WHILE|DO|FUNCTION|RETURN|CONSTANT|AND|OR|NOT|TRUE|FALSE|TRY|CATCH)\b/gi;
function paint(t) { var out = "", at = 0; String(t).replace(WORDS, function (m, s, k, i) { out += esc(t.slice(at, i)) + '<span class="' + (s ? "s" : "k") + '">' + esc(m) + "</span>"; at = i + m.length; return m; }); return out + esc(t.slice(at)); }
function still() { return document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion:reduce)").matches; }

/* one plain sentence for what this line just did */
function say(st, H) { var e = st.ev, f = H.fmt, k = e.k, d = Object.assign({}, e, { end: e.end, v: e.v, w: e.w });
  if (k === "set") k = e.list ? "list" : e.sum ? "sum" : e.copied ? "copy" : "set";
  else if (k === "if") k = e.yes ? "if.yes" : e.elif ? "if.next" : e.els ? "if.else" : "if.no";
  else if (k === "while") k = e.yes ? "while.yes" : "while.no"; else if (k === "again") k = e.yes ? "again.yes" : "again.no";
  else if (k === "forstart" && e.over) k = "for.none"; else if (k === "return" && e.sum) k = "return.sum";
  if (e.k === "enter") { d.ps = e.ps.map(function (p, i) { return p + " = " + e.args[i]; }).join(", "); if (!e.ps.length) k = "enter.none"; }
  if (e.k === "call") { d.args = e.args.join(", "); if (!e.args.length) k = "call.none"; } if (e.copied) d.src = e.copied;
  if (k === "output" && !/^-?[\d.]+$/.test(String(d.v))) d.v = "“" + d.v + "”";   // text on the screen is quoted, so the sentence reads
  if (k === "caught") d.why = f("run.why." + e.why, Object.assign({}, e.d));
  return f("run." + k, d); }
function fault(b, H) { return H.fmt("run.bad." + b.k, Object.assign({}, b.d)); }

function boxOf(v, hot, el) { var on = hot && hot.name === v.name, b = el("div.rvar" + (Array.isArray(v.v) ? ".list" : "") + (v.con ? ".con" : "") + (on ? ".hot" : "")); b.appendChild(el("span.rname", { text: v.name }));
  if (Array.isArray(v.v)) { var row = el("div.rcells"); v.v.forEach(function (x, i) { row.appendChild(el("span.rcell" + (on && (hot.i === i || hot.i == null) ? ".hot" : ""), {}, [el("b", { text: Core.show(x) }), el("i", { text: String(i) })])); }); b.appendChild(row); }
  else b.appendChild(el("b.rval", { text: Core.show(v.v) })); return b; }

/* spec: {code:[…], inputs:[…], ask:[{label, start, opts?}], notes:{"line":"text"}, max} */
function runner(spec, H) {
  var el = H.el, S = H.S, fmt = H.fmt, clear = H.clear, ins = (spec.ask ? spec.ask.map(function (q) { return q.start; }) : spec.inputs || []).slice(), T, i = 0;
  var box = el("div.runner"), top = el("div.runtop"), code = el("div.codebox"), pre = el("pre"), rows = [], side = el("div.runside"), vars = el("div.rvars"), out = el("div.rout"), cap = el("p.cap", { attr: { "aria-live": "polite" } });
  spec.code.forEach(function (t, n) { var r = el("span.ln", {}, [el("span.n", { text: String(n + 1) }), el("span", { html: paint(t) || " " })]); rows.push(r); pre.appendChild(r); }); code.appendChild(pre);
  side.appendChild(el("p.rhead", { text: S["run.head.vars"] })); side.appendChild(vars); side.appendChild(el("p.rhead", { text: S["run.head.out"] })); side.appendChild(out);
  if (spec.ask) { var askRow = el("div.rask"); spec.ask.forEach(function (q, n) { var l = el("label", {}, [el("span", { text: q.label })]), c;
    if (q.opts) { c = el("select"); q.opts.forEach(function (o) { var x = el("option", { text: String(o) }); x.value = String(o); if (o === q.start) x.selected = true; c.appendChild(x); }); } else { c = el("input", { type: "text", attr: { maxlength: "8", autocomplete: "off", spellcheck: "false" } }); c.value = String(q.start); }
    c.addEventListener(q.opts ? "change" : "input", function () { ins[n] = c.value.trim() || String(q.start); again(); }); l.appendChild(c); askRow.appendChild(l); }); box.appendChild(askRow); }
  top.appendChild(code); top.appendChild(side); box.appendChild(top); box.appendChild(cap);
  var back = el("button.btn.sec.back", { type: "button", text: S["learn.anim.back"], on: { click: function () { go(i - 1); } } }), next = el("button.btn.next", { type: "button", text: S["learn.anim.next"], on: { click: function () { go(i + 1); } } });
  var replay = el("button.btn.quiet.replay", { type: "button", text: S["learn.anim.replay"], on: { click: function () { go(0); next.focus(); } } }), stepn = el("span.stepn");
  box.appendChild(el("div.ctl", { on: { keydown: function (e) { if (e.target.tagName === "INPUT") return; if (e.key === "ArrowRight") { go(i + 1); e.preventDefault(); } else if (e.key === "ArrowLeft") { go(i - 1); e.preventDefault(); } } } }, [back, stepn, next, replay]));
  function last() { return T.steps.length + (T.bad || T.err ? 1 : 0) + (T.bad || T.err ? 0 : 1); }   // step 0 = before it starts; one more at the end to say it has finished, or why it stopped
  function again() { T = Core.trace(spec.code, ins, spec.max || 300); i = 0; draw(); }
  function go(n) { n = Math.max(0, Math.min(last(), n)); if (n === i) return; i = n; draw(); }
  function draw() { var st = i > 0 && i <= T.steps.length ? T.steps[i - 1] : null, end = i > T.steps.length, prev = T.steps[Math.min(i, T.steps.length) - 1], line = st ? st.line : end && T.bad ? T.bad.line : end && T.err ? T.err.d.line : 0;
    rows.forEach(function (r, n) { r.classList.toggle("hl", n + 1 === line); r.classList.toggle("bad", end && n + 1 === line); });
    if (line && rows[line - 1]) { var r = rows[line - 1]; if (r.offsetTop < code.scrollTop || r.offsetTop + r.offsetHeight > code.scrollTop + code.clientHeight) code.scrollTop = Math.max(0, r.offsetTop - code.clientHeight / 2); }
    clear(vars); var show = st || (end ? prev : null);
    if (show) { (show.outer || []).forEach(function (f) { vars.appendChild(el("div.rframe.out", {}, [el("p.small", { text: S["run.outer"] })].concat(f.vars.map(function (v) { return boxOf(v, null, el); })))); });
      if (show.outer && show.outer.length) { var fr = el("div.rframe", {}, [el("p.small", { text: fmt("run.inside", { name: show.outer[show.outer.length - 1].name }) })]); show.vars.forEach(function (v) { fr.appendChild(boxOf(v, st && st.hot, el)); }); vars.appendChild(fr); }
      else show.vars.forEach(function (v) { vars.appendChild(boxOf(v, st && st.hot, el)); }); }
    if (!vars.children.length) vars.appendChild(el("p.small", { text: S["run.novars"] }));
    clear(out); var o = show ? show.out : []; o.forEach(function (x, n) { out.appendChild(el("div" + (st && st.hot && st.hot.out && n === o.length - 1 ? ".hot" : ""), { text: x || " " })); }); if (!o.length) out.appendChild(el("div.none", { text: S["run.noout"] }));
    out.scrollTop = 1e5;
    var note = st && (spec.notes || {})[st.line]; cap.textContent = i === 0 ? S[T.err ? "run.start.err" : "run.start"] : st ? note || say(st, H) : T.err ? fmt("run.err", { n: T.err.d.line }) + " " + ((spec.notes || {})[T.err.d.line] || fault(T.err, H).replace(S["run.bad.stops"], "")) : T.bad ? fault(T.bad, H) + (spec.crash ? " " + spec.crash : "") : S["run.end"]; cap.classList.toggle("bad", !!(end && (T.bad || T.err)));
    stepn.textContent = fmt("learn.anim.step", { i: i, N: last() }); var was = document.activeElement; back.disabled = i === 0; next.disabled = i === last(); if (was === next && next.disabled) replay.focus(); if (was === back && back.disabled) next.focus(); }
  again(); return { el: box, go: go, last: last, trace: function () { return T; }, at: function () { return i; } };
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
