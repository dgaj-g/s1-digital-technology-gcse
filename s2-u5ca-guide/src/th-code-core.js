/* Topic 4 · the pseudo-code machine. It runs the CCEA style of pseudo-code one line at a time and keeps every state,
   so a screen can go forwards and backwards. Nothing on a screen is typed by hand: every value comes from here.
   window.ThCodeCore = { compile(lines), trace(lines, inputs, max), show(v) }. No page work in this file. */
(function (root) {
  "use strict";
  var KEY = /^(START|BEGIN|STOP|END|INPUT|OUTPUT|IF|THEN|ELSE|ELSEIF|ENDIF|FOR|TO|ENDFOR|NEXT|WHILE|ENDWHILE|DO|FUNCTION|ENDFUNCTION|RETURN|CONSTANT|AND|OR|NOT|TRUE|FALSE|MOD|DIV|TRY|CATCH|ENDTRY)$/i;
  function clean(s) { return String(s).replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/≠|!=/g, "<>").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\t/g, "   "); }
  function indentOf(s) { return /^\s*/.exec(s)[0].length; }
  function Fault(k, d) { this.k = k; this.d = d || {}; }
  function show(v) { if (Array.isArray(v)) return "[" + v.map(function (x) { return typeof x === "string" ? '"' + x + '"' : show(x); }).join(", ") + "]";
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE"; if (typeof v === "number") return String(Math.round(v * 100) / 100); return String(v); }
  function lit(v) { return typeof v === "string" ? '"' + v + '"' : show(v); }

  /* ---------- expressions ---------- */
  function lex(src) {
    var out = [], re = /\s*(?:("[^"]*"|'[^']*')|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(<>|<=|>=|==|[-+*\/&=<>()\[\],.]))/y, at = 0, m; src = src.replace(/\s+$/, "");
    while (at < src.length) { re.lastIndex = at; m = re.exec(src); if (!m) throw new Fault("read", { text: src });
      if (m[1] != null) out.push({ t: "str", v: m[1].slice(1, -1) }); else if (m[2] != null) out.push({ t: "num", v: parseFloat(m[2]) });
      else if (m[3] != null) out.push(KEY.test(m[3]) ? { t: "op", v: m[3].toUpperCase() } : { t: "name", v: m[3] }); else out.push({ t: "op", v: m[4] === "==" ? "=" : m[4] });
      at = re.lastIndex; }
    return out; }
  function parse(src) {
    var q = lex(src), i = 0;
    function is(v) { return q[i] && q[i].t === "op" && q[i].v === v; }
    function need(v) { if (!is(v)) throw new Fault("read", { text: src }); i++; }
    function bin(next, ops) { return function () { var a = next(), o; while (q[i] && q[i].t === "op" && ops.indexOf(q[i].v) >= 0) { o = q[i++].v; a = { k: "bin", o: o, a: a, b: next() }; } return a; }; }
    var mul = bin(unary, ["*", "/", "MOD", "DIV"]), add = bin(mul, ["+", "-", "&"]), cmp = bin(add, ["=", "<>", "<", ">", "<=", ">="]);
    function not() { if (is("NOT")) { i++; return { k: "not", a: not() }; } return cmp(); }
    var and = bin(not, ["AND"]), or = bin(and, ["OR"]);
    function unary() { if (is("-")) { i++; return { k: "neg", a: unary() }; } return post(); }
    function args(end) { var a = []; if (!is(end)) { a.push(or()); while (is(",")) { i++; a.push(or()); } } need(end); return a; }
    function post() { var a = atom();
      while (true) { if (is("[")) { i++; var x = or(); need("]"); a = { k: "at", a: a, x: x }; }
        else if (is(".") && q[i + 1] && /^length$/i.test(q[i + 1].v)) { i += 2; a = { k: "call", n: "LENGTH", as: [a] }; } else return a; } }
    function atom() { var t = q[i++]; if (!t) throw new Fault("read", { text: src });
      if (t.t === "str" || t.t === "num") return { k: "lit", v: t.v };
      if (t.t === "name") { if (is("(")) { i++; return { k: "call", n: t.v, as: args(")") }; } return { k: "name", n: t.v }; }
      if (t.v === "TRUE" || t.v === "FALSE") return { k: "lit", v: t.v === "TRUE" };
      if (t.v === "(") { var e = or(); need(")"); return { k: "par", a: e }; }
      if (t.v === "[") return { k: "list", as: args("]") };
      throw new Fault("read", { text: src }); }
    var top = or(), more = [top]; while (is(",")) { i++; more.push(or()); }
    if (i < q.length) throw new Fault("read", { text: src });
    return more.length > 1 ? { k: "many", as: more } : top; }

  /* ---------- lines to instructions ---------- */
  function compile(lines) {
    var ops = [], open = [], fns = {}, i;
    var src = lines.map(clean);
    function top() { return open[open.length - 1]; }
    function close(what, n) { var b = top(); if (!b || b.what !== what) throw new Fault("noopen", { what: what, line: n }); return open.pop(); }
    try {
      for (i = 0; i < src.length; i++) {
        var raw = src[i], s = raw.trim(), n = i + 1, m, op = { line: n, k: "skip", quiet: 1 }; ops.push(op);
        try {
          if (!s || /^(\/\/|#)/.test(s) || /^(START|BEGIN)$/i.test(s)) { /* nothing happens */ }
          else if (/^(STOP|END)$/i.test(s)) { op.k = "stop"; }
          // Topic 5: TRY … CATCH … END TRY. A line that cannot be done inside TRY sends the program to CATCH
          else if (/^TRY$/i.test(s)) { op.k = "try"; op.at = i; open.push({ what: "TRY", at: i }); }
          else if (/^CATCH$/i.test(s)) { if (!top() || top().what !== "TRY" || ops[top().at].no != null) throw new Fault("noopen", { what: "CATCH", line: n }); op.k = "catch"; ops[top().at].no = i; op.of = top().at; }
          else if (/^END\s*TRY$/i.test(s)) { var bt = close("TRY", n), ot = ops[bt.at]; if (ot.no == null) throw new Fault("noend", { what: "TRY", line: bt.at + 1 }); ops[ot.no].out = i; ot.end = i; }
          else if ((m = /^INPUT\s*\(?\s*([A-Za-z_]\w*(?:\s*\[.+\])?)\s*\)?$/i.exec(s))) { op.k = "input"; op.to = parse(m[1]); op.quiet = 0; }
          else if ((m = /^OUTPUT\s*(.*)$/i.exec(s))) { op.k = "output"; op.e = parse(m[1] || '""'); op.quiet = 0; }
          else if ((m = /^ELSE\s*IF\s+(.+?)(?:\s+THEN)?$/i.exec(s))) { if (!top() || top().what !== "IF") throw new Fault("noopen", { what: "ELSE IF", line: n }); var b1 = top(); b1.legs[b1.legs.length - 1].no = i; op.k = "if"; op.elif = 1; op.e = parse(m[1]); op.quiet = 0; b1.legs.push(op); b1.jumps.push(i); op.before = 1; }
          else if ((m = /^IF\s+(.+?)(?:\s+THEN)?$/i.exec(s))) { op.k = "if"; op.e = parse(m[1]); op.quiet = 0; open.push({ what: "IF", at: i, legs: [op], jumps: [] }); }
          else if (/^ELSE$/i.test(s)) { if (!top() || top().what !== "IF") throw new Fault("noopen", { what: "ELSE", line: n }); var b2 = top(); b2.legs[b2.legs.length - 1].no = i; b2.legs[b2.legs.length - 1].noElse = 1; op.k = "else"; b2.jumps.push(i); b2.legs.push(op); }
          else if (/^END\s*IF$/i.test(s)) { var b3 = close("IF", n), last = b3.legs[b3.legs.length - 1]; if (last.no == null) last.no = i; b3.jumps.forEach(function (j) { ops[j].out = i; }); }
          else if ((m = /^FOR\s+([A-Za-z_]\w*)\s*=\s*(.+?)\s+TO\s+(.+?)(?:\s+DO)?$/i.exec(s))) { op.k = "for"; op.v = m[1]; op.a = parse(m[2]); op.b = parse(m[3]); op.quiet = 0; open.push({ what: "FOR", at: i }); }
          else if (/^(END\s*FOR|NEXT(\s+\w+)?)$/i.test(s)) { var b4 = close("FOR", n); op.k = "next"; op.back = b4.at; ops[b4.at].end = i; }
          else if ((m = /^WHILE\s+(.+?)(?:\s+DO)?$/i.exec(s))) {
            if (top() && top().what === "DO" && indentOf(raw) <= top().ind) { var b5 = open.pop(); op.k = "again"; op.e = parse(m[1]); op.back = b5.at; op.quiet = 0; }
            else { op.k = "while"; op.e = parse(m[1]); op.quiet = 0; open.push({ what: "WHILE", at: i }); } }
          else if (/^END\s*WHILE$/i.test(s)) { var b6 = close("WHILE", n); op.k = "loop"; op.back = b6.at; ops[b6.at].end = i; }
          else if (/^DO$/i.test(s)) { op.k = "do"; open.push({ what: "DO", at: i, ind: indentOf(raw) }); }
          else if ((m = /^FUNCTION\s+([A-Za-z_]\w*)\s*\(([^)]*)\)$/i.exec(s))) { op.k = "fn"; var f = { name: m[1], at: i, ps: m[2].split(",").map(function (x) { return x.trim(); }).filter(Boolean) }; fns[m[1].toLowerCase()] = f; op.f = f; open.push({ what: "FUNCTION", at: i }); }
          else if (/^END\s*FUNCTION$/i.test(s)) { var b7 = close("FUNCTION", n); op.k = "return"; op.quiet = 1; ops[b7.at].end = i; }
          else if ((m = /^RETURN\s*(.*)$/i.exec(s))) { op.k = "return"; op.e = m[1] ? parse(m[1]) : null; op.quiet = 0; }
          else if ((m = /^(CONSTANT\s+)?([A-Za-z_]\w*(?:\s*\[.+?\])?)\s*=\s*(.+)$/i.exec(s)) && !KEY.test(m[2])) { op.k = "set"; op.con = m[1] ? 1 : 0; op.to = parse(m[2]); op.e = parse(m[3]); op.quiet = 0; }
          else if ((m = /^[A-Za-z_]\w*\s*\(.*\)$/.exec(s))) { op.k = "do1"; op.e = parse(s); op.quiet = 0; }
          else throw new Fault("read", { text: s });
        } catch (e) { if (e instanceof Fault) { if (e.d.line == null) e.d.line = n; } throw e; }
      }
      if (open.length) throw new Fault("noend", { what: top().what, line: top().at + 1 });
    } catch (e) { if (e instanceof Fault) return { err: { k: e.k, d: e.d } }; throw e; }
    return { ops: ops, fns: fns }; }

  /* ---------- running ---------- */
  function num(v, name) { if (typeof v !== "number") throw new Fault("notnum", { v: lit(v), name: name || "" }); return v; }
  var LIB = {
    LENGTH: function (a) { return a[0].length; }, CONCATENATE: function (a) { return a.map(show).join(""); },
    SUBSTRING: function (a) { return String(a[0]).substr(a[1], a[2] == null ? undefined : a[2]); }, UPPER: function (a) { return String(a[0]).toUpperCase(); }, LOWER: function (a) { return String(a[0]).toLowerCase(); },
    FIND: function (a) { return String(a[0]).indexOf(a[1]); }, CONTAINS: function (a) { return String(a[0]).indexOf(a[1]) >= 0; }, SPLIT: function (a) { return String(a[0]).split(a[1]); }, ROUND: function (a) { return Math.round(a[0]); } };

  // Runs the whole program and returns every state. inputs: a list, used in order. max: the step limit.
  function trace(lines, inputs, max) {
    var P = compile(lines); if (P.err) return { err: P.err, steps: [] };
    var NE = /!=/.test(lines.join("\n")) ? "!=" : "<>";   // the step words show the sign the program was written with
    var LIM = max || 400, ins = (inputs || []).slice(), vars = {}, order = [], cons = {}, out = [], steps = [], ip = 0, frames = [], loops = {}, from = null, bad = null;
    var hot = null;
    function find(n) { var k = n.toLowerCase(), i; for (i = 0; i < order.length; i++) if (order[i].toLowerCase() === k) return order[i]; return null; }
    function get(n) { var k = find(n); if (k == null) throw new Fault("noval", { name: n }); return vars[k]; }
    function put(n, v) { var k = find(n); if (k == null) { k = n; order.push(n); } else if (cons[k]) throw new Fault("constant", { name: k }); vars[k] = v; hot = { name: k }; return k; }
    function idx(arr, x, n) { if (!Array.isArray(arr)) throw new Fault("notlist", { name: n }); if (typeof x !== "number" || x !== Math.floor(x) || x < 0 || x >= arr.length) throw new Fault("range", { name: n, i: show(x), last: arr.length - 1 }); return x; }
    // value, and the same sum with the values written in ("total + 3" becomes "8 + 3")
    // seen keeps what every part of the line was worth, so the screen can write each value under its name
    var seen = new Map();
    function ev(e) { var r = ev0(e); seen.set(e, r); return r; }
    function ev0(e) { var a, b, r;
      switch (e.k) {
        case "lit": return { v: e.v, w: lit(e.v), flat: 1 };
        case "name": r = get(e.n); return { v: r, w: lit(r) };
        case "par": a = ev(e.a); return { v: a.v, w: "(" + a.w + ")" };
        case "neg": a = ev(e.a); return { v: -num(a.v), w: "-" + a.w, flat: a.flat };
        case "not": a = ev(e.a); return { v: !a.v, w: "NOT " + a.w };
        case "list": a = e.as.map(function (x) { return ev(x).v; }); return { v: a, w: show(a), flat: 1 };
        case "many": a = e.as.map(function (x) { return show(ev(x).v); }); return { v: a.join(" "), w: a.join(" ") };
        case "at": var nm = e.a.n || "list"; a = ev(e.a); b = ev(e.x); r = a.v[idx(a.v, b.v, nm)]; return { v: r, w: lit(r), at: { name: find(nm), i: b.v } };
        case "call": return call(e);
        case "bin": a = ev(e.a); var o = e.o;
          if ((o === "AND" && !a.v) || (o === "OR" && a.v)) { try { b = ev(e.b); } catch (er) { if (!(er instanceof Fault)) throw er; return { v: !!a.v, w: a.w }; } }   // the first part already settles it
          else b = ev(e.b); var x = a.v, y = b.v;
          if (o === "AND") r = !!x && !!y; else if (o === "OR") r = !!x || !!y; else if (o === "=") r = x === y || (String(x) === String(y)); else if (o === "<>") r = String(x) !== String(y);
          else if (o === "&" || (o === "+" && (typeof x === "string" || typeof y === "string"))) r = show(x) + show(y);
          else if (o === "<" || o === ">" || o === "<=" || o === ">=") { if (typeof x !== typeof y) throw new Fault("notnum", { v: lit(typeof x === "string" ? x : y), name: "" }); r = o === "<" ? x < y : o === ">" ? x > y : o === "<=" ? x <= y : x >= y; }
          else { num(x); num(y); if ((o === "/" || o === "MOD" || o === "DIV") && y === 0) throw new Fault("zero", {}); r = o === "+" ? x + y : o === "-" ? x - y : o === "*" ? x * y : o === "/" ? x / y : o === "MOD" ? x % y : Math.floor(x / y); }
          return { v: r, w: a.w + " " + (o === "<>" ? NE : o) + " " + b.w };
      } }
    function call(e) { var as = e.as.map(function (x) { return ev(x).v; }), f = P.fns[e.n.toLowerCase()];
      if (!f) { var g = LIB[e.n.toUpperCase()]; if (!g) throw new Fault("nofn", { name: e.n }); return { v: g(as), w: e.n + "(" + as.map(lit).join(", ") + ")", lib: e.n.toUpperCase() }; }
      // a function of her own: its own boxes while it runs, then back to the line that called it
      if (frames.length > 20) throw new Fault("deep", {});
      var keep = { vars: vars, order: order, cons: cons, ip: ip, loops: loops, line: cur.line }, ret, was = seen; frames.push({ name: f.name, order: order, vars: vars, line: cur.line });
      snap({ k: "call", name: f.name, args: as.map(lit), to: f.at + 1 }, cur.line);
      seen = new Map(); vars = {}; order = []; cons = {}; loops = {}; f.ps.forEach(function (p, i) { put(p, as[i]); });
      snap({ k: "enter", name: f.name, ps: f.ps, args: as.map(lit) }, f.at + 1);
      ret = run(f.at + 1, P.ops[f.at].end); vars = keep.vars; order = keep.order; cons = keep.cons; loops = keep.loops; ip = keep.ip; seen = was; frames.pop(); cur = P.ops[keep.line - 1];
      return { v: ret, w: ret == null ? "" : lit(ret), own: 1 }; }
    /* the sum on this line, piece by piece: {t:"v", s: as written, v: its value, n: the box it came from, i: which element, x: the index worked out},
       {t:"o", s: a sign}, {t:"g", par, of:[...], v: what this part came to}. A part that is worked out before the rest (brackets, or * and / before + and -) is a g. */
    var RANK = { "OR": 1, "AND": 2, "=": 4, "<>": 4, "<": 4, ">": 4, "<=": 4, ">=": 4, "+": 5, "-": 5, "&": 5, "*": 6, "/": 6, "MOD": 6, "DIV": 6 };
    function val(e) { var r = seen.get(e); return r ? lit(r.v) : null; }
    function pieces(e, rank) { var l;
      if (e.k === "lit" || e.k === "list") return [{ t: "v", s: e.k === "lit" ? lit(e.v) : val(e), v: val(e), flat: 1 }];
      if (e.k === "name") return [{ t: "v", s: e.n, v: val(e), n: find(e.n) }];
      if (e.k === "at") return [{ t: "v", s: srcText(e), v: val(e), n: e.a.k === "name" ? find(e.a.n) : null, i: seen.get(e.x) ? seen.get(e.x).v : null, x: e.x.k === "lit" ? "" : e.a.n + "[" + val(e.x) + "]" }];
      if (e.k === "call") return [{ t: "v", s: srcText(e), v: val(e), call: e.n, own: !!P.fns[e.n.toLowerCase()], args: e.as.map(val), from: e.as.map(function (x) { return x.k === "name" ? find(x.n) : null; }) }];
      if (e.k === "par") { l = pieces(e.a, 0); return [{ t: "g", par: 1, of: l, v: val(e) }]; }
      if (e.k === "not") return [{ t: "o", s: "NOT" }].concat(pieces(e.a, 9));
      if (e.k === "neg") return [{ t: "o", s: "-" }].concat(pieces(e.a, 9));
      if (e.k === "many") { l = []; e.as.forEach(function (x, n) { if (n) l.push({ t: "o", s: "," }); l = l.concat(pieces(x, 0)); }); return l; }
      var k = RANK[e.o]; l = pieces(e.a, k).concat([{ t: "o", s: e.o === "<>" ? NE : e.o }], pieces(e.b, k));
      return rank && k > rank && rank >= 5 ? [{ t: "g", of: l, v: val(e) }] : l; }
    function bare(e) { while (e.k === "par") e = e.a; return e; }
    function chain(e, o) { return e.k === "bin" && e.o === o ? chain(e.a, o).concat(chain(e.b, o)) : [e]; }
    function work(e) { var b = bare(e), d = { toks: pieces(e, 0) };
      if (b.k === "bin" && (b.o === "AND" || b.o === "OR")) { d.join = b.o; d.halves = chain(b, b.o).map(function (x) { var r = seen.get(x); return { toks: pieces(bare(x), 0), yes: r ? !!r.v : null }; }); }
      return d; }
    function copy(v) { return Array.isArray(v) ? v.slice() : v; }
    function boxes(o, v) { return o.map(function (n) { return { name: n, v: copy(v[n]), con: !!cons[n] }; }); }
    function snap(evn, line) { if (steps.length >= LIM) throw new Fault("long", { n: LIM });
      steps.push({ line: line, ev: evn, vars: boxes(order, vars), outer: frames.map(function (f) { return { name: f.name, line: f.line, vars: boxes(f.order, f.vars) }; }), out: out.slice(), hot: hot }); hot = null; }
    var cur = null, CAUGHT = /^(zero|range|notnum|notlist)$/;
    function next(i) { while (i < P.ops.length && P.ops[i].quiet) { var o = P.ops[i]; if (o.k === "stop") return P.ops.length; if (o.k === "else" || o.k === "catch") i = o.out; else if (o.k === "next" || o.k === "loop") return i; else if (o.k === "fn") i = o.end; else if (o.k === "return") return i; i++; } return i; }
    function run(at, stop) {
      ip = at; var spins = 0, here = at, mine = { vars: vars, order: order, cons: cons, loops: loops, deep: frames.length };
      while (ip < stop) { if (++spins > 5000) throw new Fault("long", { n: LIM });
        here = ip; try { step(); } catch (e) { var h = e instanceof Fault && CAUGHT.test(e.k) ? handler(here, at) : null; if (!h) throw e;
          vars = mine.vars; order = mine.order; cons = mine.cons; loops = mine.loops; frames.length = mine.deep; cur = P.ops[here]; from = null; jumped = -1;
          Object.keys(loops).forEach(function (k) { if (+k > h.at && +k < h.no) delete loops[k]; });
          snap({ k: "caught", why: e.k, d: e.d, to: h.no + 1 }, cur.line); ip = h.no + 1; }
        if (done) { done = 0; return back; } }
      function step() {
        var o = cur = P.ops[ip], r, t, x;
        switch (o.k) {
          case "stop": ip = P.ops.length; done = 1; back = undefined; return;
          case "input": if (!ins.length) throw new Fault("noinput", {}); var iv = ins.shift(); if (typeof iv === "string" && /^-?\d+(\.\d+)?$/.test(iv.trim()) && !/^0\d/.test(iv.trim())) iv = parseFloat(iv);
            store(o.to, iv); snap({ k: "input", name: dest, v: lit(iv) }, o.line); ip++; break;
          case "output": r = ev(o.e); out.push(show(r.v)); hot = { out: 1 }; snap({ k: "output", v: show(r.v), w: r.w, work: work(o.e) }, o.line); ip++; break;
          case "set": if (o.to.k === "name" && cons[find(o.to.n)]) throw new Fault("constant", { name: find(o.to.n) }); r = ev(o.e); var work0 = work(o.e); store(o.to, copy(r.v)); if (o.con) cons[find(o.to.n)] = 1;
            snap({ k: o.con ? "constant" : "set", name: dest, v: lit(r.v), w: r.w, sum: !r.flat && r.w !== lit(r.v), into: o.to.k === "at" ? srcText(o.to) : "", copied: o.e.k === "name" || o.e.k === "at" ? srcText(o.e) : "", list: Array.isArray(r.v) ? r.v.length : 0, work: work0 }, o.line); ip++; break;
          case "do1": ev(o.e); ip++; break;
          case "return": if (!frames.length) throw new Fault("read", { text: "RETURN" }); if (o.e) { r = ev(o.e); snap({ k: "return", v: lit(r.v), w: r.w, sum: !r.flat && r.w !== lit(r.v), name: frames[frames.length - 1].name, to: frames[frames.length - 1].line, work: work(o.e) }, o.line); done = 1; back = r.v; return; } done = 1; back = null; return;
          case "if": if (o.before && jumped !== ip) { ip = o.out; break; }
            r = ev(o.e); t = !!r.v; x = t ? ip + 1 : o.no; snap({ k: "if", w: r.w, yes: t, els: !t && P.ops[o.no].k === "else", elif: !t && P.ops[o.no].k === "if", to: lineOf(x), work: work(o.e) }, o.line);
            if (t) ip++; else if (P.ops[o.no].k === "if") { jumped = o.no; ip = o.no; } else if (P.ops[o.no].k === "else") ip = o.no + 1; else ip = o.no; break;
          case "else": case "catch": ip = o.out; break;
          case "for": var L = loops[ip];
            if (!L) { var eb = ev(o.b), a = num(ev(o.a).v), b = num(eb.v), sumb = !eb.flat && eb.w !== lit(eb.v), wb = sumb ? work(o.b) : null; loops[ip] = L = { i: a, end: b }; if (a <= b) put(o.v, a); snap(sumb ? { k: "forstart", name: o.v, v: a, end: b, over: a > b, sum: true, w: eb.w, work: wb } : { k: "forstart", name: o.v, v: a, end: b, over: a > b }, o.line); }
            else { L.i = num(get(o.v)) + 1; if (L.i <= L.end) put(o.v, L.i); snap({ k: L.i <= L.end ? "forgo" : "forend", name: o.v, v: Math.min(L.i, L.end), end: L.end }, o.line); }
            if (L.i > L.end) { delete loops[ip]; ip = o.end + 1; } else ip++; break;
          case "next": case "loop": from = ip; ip = o.back; break;
          case "while": r = ev(o.e); t = !!r.v; snap({ k: "while", w: r.w, yes: t, back: from === o.end, work: work(o.e) }, o.line); from = null; ip = t ? ip + 1 : o.end + 1; break;
          case "again": r = ev(o.e); t = !!r.v; snap({ k: "again", w: r.w, yes: t, to: lineOf(o.back + 1), work: work(o.e) }, o.line); ip = t ? o.back + 1 : ip + 1; break;
          case "fn": ip = o.end + 1; break;
          default: ip++; } } }
    var jumped = -1, dest = "", done = 0, back;
    // the nearest TRY round this line, inside the same function
    function handler(i, lo) { var j, o; for (j = i - 1; j >= lo; j--) { o = P.ops[j]; if (o.k === "try" && o.no > i) return o; } return null; }
    function lineOf(i) { var j = next(i); return j < P.ops.length ? P.ops[j].line : 0; }
    function srcText(e) { return e.k === "name" ? e.n : e.k === "at" ? srcText(e.a) + "[" + srcText(e.x) + "]" : e.k === "lit" ? lit(e.v) : e.k === "bin" ? srcText(e.a) + " " + e.o + " " + srcText(e.b) : e.k === "call" ? e.n + "(" + e.as.map(srcText).join(", ") + ")" : e.k === "par" ? "(" + srcText(e.a) + ")" : "…"; }
    function store(to, v) { if (to.k === "name") { dest = put(to.n, v); return; } if (to.k !== "at") throw new Fault("read", { text: "" });
      var k = find(to.a.n); if (k == null) throw new Fault("noval", { name: to.a.n }); var i = idx(vars[k], ev(to.x).v, k); vars[k] = vars[k].slice(); vars[k][i] = v; hot = { name: k, i: i }; dest = k + "[" + i + "]"; }
    try { run(0, P.ops.length); } catch (e) { if (!(e instanceof Fault)) throw e; bad = { k: e.k, d: e.d, line: cur ? cur.line : 0 }; }
    return { steps: steps, out: out, bad: bad, vars: boxes(order, vars) }; }

  var API = { compile: compile, trace: trace, show: show };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.ThCodeCore = API;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
