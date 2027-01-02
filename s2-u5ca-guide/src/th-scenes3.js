/* th-scenes3.js: the drawings for the Topic 3 Learn screens (digital design principles).
   Motion law as in Topic 2: step 0 carries no motion class. Only what is new at step i gets u2in or chg.
   Every flowchart here is drawn by fc(), with the same four shapes and colours as the flowcharts pupils build (th-chart.js). */
(function(){
'use strict';
const S=window.SCENES;
window.SCENES_FREE=Object.keys(S); // the Topic 1 and 2 drawings grow as they always did; every drawing added from here on keeps one height
const {esc,vb,tg,note}=window.__scenelib;
function u2in(on,d){ return on?' u2in" style="animation-delay:'+(d||0)+'s':''; }
function wrap(st,h,cls){ st.innerHTML='<div class="sc numsc t3sc'+(cls?' '+cls:'')+'">'+h+'</div>'; }
function line(t,on){ return '<div class="sline'+(on?' chg':'')+'">'+t+'</div>'; }
function tick(t,ok,on,d){ return '<div class="u2v '+(ok?'ok':'no')+(on?u2in(true,d):'')+'"><b>'+(ok?'✓':'✗')+'</b><span>'+t+'</span></div>'; }

/* ---------- the flowchart drawing ----------
   nodes {id,c,r,k,t}: column, row, shape (start io process decision), words (a string, or two lines in a list).
   edges [from,to,label,route]: route 'back' goes up the left side, 'over' leaves the top of a right-hand box and goes left into the target, 'under' goes down from a right-hand box and left into the target.
   st {on, via, upto, dim}: the glowing shape, the arrow just followed ("from>to"), how many shapes are drawn, shapes not used yet. */
const NW=172,NH=46,DH=74,GX=62,GY=30,LEFT=30;
function fc(nodes,edges,st){
  st=st||{};
  const rows=1+Math.max.apply(null,nodes.map(n=>n.r)), cols=1+Math.max.apply(null,nodes.map(n=>n.c));
  const hasBack=st.back||edges.some(e=>e[3]==='back'), L=hasBack?LEFT:4;
  const rh=[]; for(let r=0;r<rows;r++) rh[r]=nodes.some(n=>n.r===r&&n.k==='decision')?DH:NH;
  const ry=[]; let y=4; for(let r=0;r<rows;r++){ ry[r]=y+rh[r]/2; y+=rh[r]+GY; }
  const W=L+cols*NW+(cols-1)*GX+4, H=y-GY+4, P={};
  nodes.forEach(n=>{ const h=n.k==='decision'?DH:NH; P[n.id]={x:L+n.c*(NW+GX)+NW/2,y:ry[n.r],h:h,w:NW,n:n}; });
  const shown=st.upto?nodes.slice(0,st.upto).map(n=>n.id):nodes.map(n=>n.id), isNew=id=>st.fresh&&st.fresh.indexOf(id)>=0;
  let out='';
  edges.forEach(e=>{
    if(shown.indexOf(e[0])<0||shown.indexOf(e[1])<0) return;
    const a=P[e[0]],b=P[e[1]],via=[].concat(st.via||[]).indexOf(e[0]+'>'+e[1]),lit=via>=0; let p,lx,ly,anchor='start';
    if(e[3]==='back'){ p=[[a.x-a.w/2,a.y],[10,a.y],[10,b.y],[b.x-b.w/2,b.y]]; }
    else if(e[3]==='over'){ p=[[a.x,a.y-a.h/2],[a.x,b.y],[b.x+b.w/2,b.y]]; }
    else if(e[3]==='under'){ p=[[a.x,a.y+a.h/2],[a.x,b.y],[b.x+b.w/2,b.y]]; }
    else if(a.n.r===b.n.r){ p=[[a.x+a.w/2,a.y],[b.x-b.w/2,b.y]]; lx=(p[0][0]+p[1][0])/2-3; ly=a.y-8; anchor='middle'; }
    else { p=[[a.x,a.y+a.h/2],[b.x,b.y-b.h/2]]; lx=a.x+9; ly=a.y+a.h/2+18; }
    const z=p[p.length-1],q=p[p.length-2],ang=Math.atan2(z[1]-q[1],z[0]-q[0])*180/Math.PI;
    out+='<g class="fce'+(lit?' lit':'')+(isNew(e[0])||isNew(e[1])||isNew(e[0]+'>'+e[1])?' u2in':'')+'"><path d="'+p.map((v,i)=>(i?'L':'M')+v[0]+' '+v[1]).join('')+'"/><path class="hd" d="M0 0L-10 -5.5L-10 5.5Z" transform="translate('+z[0]+' '+z[1]+') rotate('+ang+')"/>'+(lit?'<path class="go'+(via?' then':'')+'" pathLength="1" d="'+p.map((v,i)=>(i?'L':'M')+v[0]+' '+v[1]).join('')+'"/>':'')
      +(e[2]?'<text x="'+lx+'" y="'+ly+'" text-anchor="'+anchor+'">'+esc(e[2])+'</text>':'')+'</g>';
  });
  nodes.forEach(n=>{
    if(shown.indexOf(n.id)<0) return;
    const p=P[n.id],x=p.x-p.w/2,y0=p.y-p.h/2,w=p.w,h=p.h; let s;
    if(n.k==='start') s='<rect x="'+x+'" y="'+y0+'" width="'+w+'" height="'+h+'" rx="'+h/2+'"/>';
    else if(n.k==='process') s='<rect x="'+x+'" y="'+y0+'" width="'+w+'" height="'+h+'"/>';
    else if(n.k==='io') s='<path d="M'+(x+16)+' '+y0+'H'+(x+w)+'L'+(x+w-16)+' '+(y0+h)+'H'+x+'Z"/>';
    else s='<path d="M'+p.x+' '+y0+'L'+(x+w)+' '+p.y+'L'+p.x+' '+(y0+h)+'L'+x+' '+p.y+'Z"/>';
    const t=Array.isArray(n.t)?n.t:[n.t];
    out+='<g class="fcn k-'+n.k+(st.on===n.id?' on':'')+(st.dim&&st.dim.indexOf(n.id)>=0?' dim':'')+(isNew(n.id)?' u2in':'')+'">'+s
      +t.map((v,i)=>'<text x="'+p.x+'" y="'+(p.y+5+(i-(t.length-1)/2)*18)+'" text-anchor="middle">'+esc(v)+'</text>').join('')+'</g>';
  });
  return '<svg class="fc" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true">'+out+'</svg>';
}
function side(chart,h){ return '<div class="fcrow"><div class="fcbox">'+chart+'</div><div class="fcside">'+h+'</div></div>'; }
function vars(list){ return '<div class="fcvars"><div class="vgt">Variables</div>'+list.map(v=>vb(v[0],v[1]===''?'?':v[1],v[2])).join('')+'</div>'; }
function screen(lines,chg){ return '<div class="fcout'+(chg?' chg':'')+'"><div class="vgt">Output on the screen</div>'+(lines.length?lines.map(l=>'<div>'+esc(l)+'</div>').join(''):'<div class="none">Nothing yet</div>')+'</div>'; }
function table(heads,rows,o){ o=o||{};
  return '<table class="t3tab'+(o.cls?' '+o.cls:'')+'"><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(o.on===i?'on':'')+(o.fresh===i||(o.from!=null&&i>=o.from)?' u2in':'')+'">'+r.map((x,j)=>'<td'+(o.hot&&o.hot.indexOf(i+':'+j)>=0?' class="hot"':'')+(o.cls==='dq'?' data-h="'+esc(heads[j])+'"':'')+'>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'; }
function lines(list,on,o){ o=o||{}; const a=[].concat(on==null?[]:on);
  return '<ol class="t3code'+(o.cls?' '+o.cls:'')+'">'+list.map((l,i)=>'<li class="'+(a.indexOf(i+1)>=0?'on':'')+(o.skip&&o.skip.indexOf(i+1)>=0?' skip':'')+'">'+(o.nonum?'':'<i>'+(i+1)+'</i>')+'<span>'+esc(l)+'</span>'+(o.now&&a.length&&a[a.length-1]===i+1?'<u class="t3now" data-fl="now"></u>':'')+'</li>').join('')+(o.back?'<li class="t3back'+(o.back===2?' lit':'')+'" aria-hidden="true"></li>':'')+'</ol>'; }
window.__t3lib={fc:fc,table:table,lines:lines};

/* ---------- Screen 1: decomposition ---------- */
function tree(root,parts,i,open){
  let h='<div class="t3tree"><div class="t3root">'+root+'</div>';
  if(i>=1) h+='<div class="t3parts" style="--n:'+parts.length+'">'+parts.map((p,k)=>'<div class="t3part p'+k+(i===1?u2in(true,.15*k):'')+'"><b>'+p[0]+'</b>'
    +(open>k||open===99?'<ul>'+p[1].map((x,j)=>'<li class="'+((open===k+1&&i===2)||(open===99&&i===3&&k>0)?u2in(true,.12*j+(open===99?.15*k:0)):'')+'">'+x+'</li>').join('')+'</ul>':'')+'</div>').join('')+'</div>';
  return h+'</div>';
}
S.splittrip=function(st,i){
  const P=[['Transport',['Count the pupils','Choose a bus','Book the bus']],['Money',['Add up the cost','Set the price','Collect the money']],['Food',['Ask about allergies','Order the lunches']],['Safety',['Find a first aider','Send letters home']]];
  let h=tree('Plan the school trip',P,Math.min(i,3),i<2?0:i===2?1:99);
  if(i===0) h+='<div class="t3q">Where would you even start?</div>';
  if(i===4) h+=line('1 big problem → <b>4 sub-problems</b> → 10 small jobs',true);
  wrap(st,h);
};
S.splitapp=function(st,i){
  const P=[['Log in',['Ask for the name and password','Check them both']],['Ask the questions',['Show a question','Read the answer','Check the answer']],['Show the score',['Add up the marks','Show the total']]];
  let h=tree('Make a quiz app',P,Math.min(i,3),i<2?0:i===2?1:99);
  if(i===4) h+='<div class="t3why">'+tick('Each part is small enough to understand.',true,true,0)+tick('Different people can work on different parts at the same time.',true,true,.25)+tick('Each part can be tested on its own.',true,true,.5)+'</div>';
  wrap(st,h);
};

/* ---------- Screen 2: abstraction ---------- */
S.busapp=function(st,i){
  const D=[['Which bus it is','4',1],['Where the bus is now','Main Street',1],['Minutes until it comes','6',1],['The colour of the seats','blue',0],["The driver's name",'Sam',0],['The number of wheels','6',0]];
  let h='<div class="t3job"><b>The job:</b> tell people when their bus will come.</div><div class="t3facts">';
  D.forEach((d,k)=>{ const out=!d[2]; const judged=i===1?!d[2]?false:true:i>=2; if(i>=3&&out) return;
    h+='<div class="t3fact'+(judged?(out?' cut':' keep'):'')+((i===1&&!out)||(i===2&&out)?' chg':'')+'"><span>'+d[0]+'</span><b>'+d[1]+'</b>'+(judged?'<em>'+(out?'✗ not needed':'✓ needed')+'</em>':'')+'</div>'; });
  h+='</div>';
  if(i===3) h+='<div class="t3phone chg"><div>Bus <b>4</b></div><div>Now at <b>Main Street</b></div><div class="big">6 minutes</div></div>';
  wrap(st,h);
};

/* ---------- Screen 3: algorithms, patterns, computational thinking ---------- */
/* the kitchen: every thing in it moves from where it was to where the step puts it */
const SL='<path d="M8 20C-2 6 14 0 27 0S56 6 46 20V50H8Z"/>';
function kitchen(o){
  const at=(c,x,y,w,h,svg,fl,up)=>'<div class="kt '+c+'" data-fl="'+(fl||c)+'"'+(up?' data-up="'+up+'"':'')+' style="left:'+x/4.4+'%;top:'+y/2.2+'%;width:'+w/4.4+'%"><svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+svg+'</svg></div>';
  const bag=o.bag==='in'?[246,14]:[108,102], sl={table:[176,142],slot:[251,64],down:[251,112],up:[251,46],plate:[368,120]}[o.slice];
  let h='<div class="t3kit"><div class="ktop"></div><div class="kt krob'+(o.sad?' sad':'')+' t3robot" style="left:0;top:27%;width:24%">'+robot()+'</div>';
  h+=at('kbag',bag[0],bag[1],62,92,'<path class="bg" d="M6 24H56V90H6Z"/><path class="bg" d="M14 24L6 4H56L48 24Z"/><path class="bt" d="M10 24H52"/><text x="31" y="62" text-anchor="middle">BREAD</text>','kbag',20);
  if(sl) h+='<div class="kt ksl'+(o.toast?' brown':'')+'" data-fl="ksl"'+(o.fresh?' data-from="kbag"':'')+' data-up="40" style="left:'+sl[0]/4.4+'%;top:'+sl[1]/2.2+'%;width:12.3%"><svg viewBox="0 0 54 50" aria-hidden="true">'+SL+(o.butter?'<rect class="bu" x="17" y="17" width="20" height="16" rx="3"/>':'')+'</svg></div>';
  h+='<div class="kt ktoa'+(o.hot?' hot':'')+'" style="left:'+232/4.4+'%;top:'+104/2.2+'%;width:'+92/4.4+'%"><svg viewBox="0 0 92 90" aria-hidden="true"><rect class="tb" x="2" y="6" width="88" height="76" rx="14"/><path class="ts" d="M14 15H78"/><path class="tf" d="M12 82V90M80 82V90"/></svg></div>';
  h+='<div class="kt klev" data-fl="klev" style="left:'+322/4.4+'%;top:'+(o.lever?164:122)/2.2+'%;width:'+18/4.4+'%"><svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="1" width="17" height="10" rx="4"/></svg></div>';
  h+='<div class="kt kpla" style="left:'+356/4.4+'%;top:'+176/2.2+'%;width:'+80/4.4+'%"><svg viewBox="0 0 80 18" aria-hidden="true"><path d="M2 2H78L62 16H18Z"/></svg></div>';
  return h+'</div>';
}
S.robottoast=function(st,i){
  const A=['Put the bread in the toaster','Push the lever down','Wait for the toast to pop up','Take the toast out','Put butter on the toast'], B=['Take a slice of bread out of the bag'].concat(A), X=[B[0],B[2],B[1]].concat(B.slice(3));
  const list=i<3?A:i===4?X:B, on=[null,1,1,1,2,2,3,4,[5,6]][i];
  const K=[{},{bag:'in'},{bag:'in',sad:1},{slice:'table',fresh:1},{slice:'table',lever:1,hot:1,sad:1},{slice:'slot'},{slice:'down',lever:1,hot:1},{slice:'up',toast:1},{slice:'plate',toast:1,butter:1}][i];
  const t=[null,['The whole bag is in the toaster.',0],['No step said to take a slice out of the bag.',0],['One slice is out of the bag.',1],['The toaster is hot, but there is no bread in it.',0],['The slice is in the toaster.',1],['The lever is down. The bread is getting hot.',1],['The toast has popped up.',1],['Every step is there, in the right order. The robot makes toast.',1]][i];
  wrap(st,'<div class="fcrow t3toast">'+kitchen(K)+'<div class="fcside wide">'+lines(list,on,{cls:i===3?'grow':'',now:true})+'<div class="t3said">'+(t?tick(t[0],!!t[1],true):'')+'</div></div></div>');
};
function robot(){ return '<svg viewBox="0 0 120 130" width="120" height="130" aria-hidden="true"><path class="rl" d="M60 22V8"/><circle class="ra" cx="60" cy="8" r="6"/><rect class="rb" x="22" y="22" width="76" height="54" rx="12"/><circle class="re" cx="45" cy="46" r="8"/><circle class="re" cx="75" cy="46" r="8"/><path class="rm" d="M45 64H75"/><rect class="rb" x="32" y="82" width="56" height="38" rx="8"/><path class="rl" d="M32 92H14V108M88 92H106V108"/></svg>'; }
S.patterns=function(st,i){
  const D=['Mon','Tue','Wed','Thu','Fri'],V=[[40,45,42,44,90],[38,46,41,45,88],[42,43,44,46,92]],n=Math.min(3,i+1);
  let h='<div class="t3weeks">';
  for(let w=0;w<n;w++) h+='<div class="t3week'+(i===w&&i>0?u2in(true,0):'')+'"><h5>Week '+(w+1)+'</h5><div class="bars">'+V[w].map((v,k)=>'<div class="'+(i>=3&&k===4?'hot':'')+'"><b>'+v+'</b><i style="height:'+v+'px"></i><span>'+D[k]+'</span></div>').join('')+'</div></div>';
  h+='</div>';
  if(i===3) h+=line('The pattern: every <b>Friday</b> the canteen sells about twice as many chips.',true);
  if(i===4) h+=line('So cook about <b>90</b> portions on a Friday and about <b>45</b> on other days.',true);
  wrap(st,h);
};
S.ctfour=function(st,i){
  const F=[['Decomposition','Break a big problem into smaller problems.'],['Abstraction','Remove details that are not needed.'],['Pattern recognition','Look for patterns and trends in the data.'],['Algorithms','Write the step-by-step instructions.']];
  let h='<div class="t3four">'+F.map((f,k)=>i>k?'<div class="t3f f'+k+(i===k+1?u2in(true,0):'')+'"><b>'+f[0]+'</b><span>'+f[1]+'</span></div>':'').join('')+'</div>';
  h='<div class="t3ct'+(i===5?' chg':'')+'">Computational thinking</div>'+h;
  wrap(st,h);
};

/* ---------- Screen 4: the four symbols ---------- */
function sym(k,t,x){ const g=fc([{id:'a',c:0,r:0,k:k,t:t}],[],{on:x?'a':null}); if(k!=='decision') return g;
  // the two answers leave a diamond by two arrows, one from each side corner
  const arm=(x,w)=>'<g class="fce"><path d="M'+x+' 41V106"/><path class="hd" d="M0 0L-10 -5.5L-10 5.5Z" transform="translate('+x+' 112) rotate(90)"/><text x="'+(w==='Yes'?x+10:x-10)+'" y="98" text-anchor="'+(w==='Yes'?'start':'end')+'">'+w+'</text></g>';
  return g.replace(/viewBox="0 0 (\d+) \d+" width="\d+" height="\d+"/,(m,w)=>'viewBox="-2 0 '+(+w+4)+' 116" width="'+(+w+4)+'" height="116"').replace('</svg>',arm(4,'Yes')+arm(176,'No')+'</svg>'); }
S.symbols=function(st,i){
  const F=[['start','Start','Start/End','A box with round ends. It shows where the flowchart starts or ends.'],['io','INPUT price','Input/Output','A slanted box. It shows a value coming in, or a result going out.'],['process','total = price + 2','Process','A rectangle. It shows an action or a calculation.'],['decision','price > 10?','Decision','A diamond. It asks a question, and the answer picks the arrow to follow.']];
  let h='<div class="t3syms">'+F.map((f,k)=>i>=k?'<div class="t3sym'+(i===k&&i>0?u2in(true,0):'')+'">'+sym(f[0],f[1],i===k)+'<div><b>'+f[2]+'</b><span>'+f[3]+'</span></div></div>':'').join('')+'</div>';
  if(i===4) h+='<div class="t3flowl'+u2in(true,0)+'"><svg viewBox="0 0 120 20" width="120" height="20" aria-hidden="true"><g class="fce"><path d="M4 10H108"/><path class="hd" d="M0 0L-12 -6L-12 6Z" transform="translate(116 10)"/></g></svg><div><b>Flow line</b> An arrow. It shows which step comes next.</div></div>';
  wrap(st,h);
};

/* ---------- Screen 5: reading a flowchart ---------- */
const TK={n:[{id:'a',c:0,r:0,k:'start',t:'Start'},{id:'b',c:0,r:1,k:'io',t:'INPUT price'},{id:'c',c:0,r:2,k:'process',t:'total = price + 2'},{id:'d',c:0,r:3,k:'io',t:'OUTPUT total'},{id:'e',c:0,r:4,k:'start',t:'End'}],e:[['a','b'],['b','c'],['c','d'],['d','e']]};
S.readchart=function(st,i){
  const on=[null,'a','b','c','d','e'][i],via=[null,null,'a>b','b>c','c>d','d>e'][i];
  wrap(st,side(fc(TK.n,TK.e,{on:on,via:via}),vars([['price',i>=2?'8':'',i===2],['total',i>=3?'10':'',i===3]])+screen(i>=4?['10']:[],i===4)+'<div class="t3said">'+(i===3?line('8 + 2 = <b>10</b>',true):'')+'</div>'));
};

/* ---------- Screen 6: decisions ---------- */
const RD={n:[{id:'a',c:0,r:0,k:'start',t:'Start'},{id:'b',c:0,r:1,k:'io',t:'INPUT height'},{id:'c',c:0,r:2,k:'decision',t:'height >= 140?'},{id:'d',c:0,r:3,k:'io',t:'OUTPUT "Go on"'},{id:'x',c:1,r:2,k:'io',t:'OUTPUT "Too small"'},{id:'e',c:0,r:4,k:'start',t:'End'}],e:[['a','b'],['b','c'],['c','d','Yes'],['c','x','No'],['d','e'],['x','e','','under']]};
/* a person beside a post with the 140 mark on it: 1 centimetre is drawn as 0.9 */
function post(h,fresh){ const g=150,y=v=>g-v*.9,k=h/152;
  return '<svg class="t3post" viewBox="0 0 150 166" width="150" height="166" aria-hidden="true"><path class="gr" d="M4 '+g+'H146"/><path class="po" d="M20 '+g+'V4"/>'
    +(h?'<g class="pe'+(fresh?' u2in':'')+'"><circle cx="76" cy="'+(y(h)+14*k)+'" r="'+14*k+'"/><path d="M'+(76-17*k)+' '+(y(h)+32*k)+'H'+(76+17*k)+'V'+(y(h)+84*k)+'H'+(76+11*k)+'V'+g+'H'+(76+2)+'V'+(y(h)+92*k)+'H'+(76-2)+'V'+g+'H'+(76-11*k)+'V'+(y(h)+84*k)+'H'+(76-17*k)+'Z"/></g>':'')
    +'<path class="mk" d="M14 '+y(140)+'H112"/><text x="116" y="'+(y(140)+5)+'">140</text></svg>'; }
S.ride=function(st,i){
  const P=i<1?'':i<4?152:i<7?131:140,k=i<1?-1:(i-1)%3; // for each person: 0 input, 1 question, 2 output
  const no=P===131,A=i<1?[null,null]:[['b','a>b'],['c','b>c'],no?['x','c>x']:['d','c>d']][k];
  const q=k===1?'Is '+P+' at least 140? <b>'+(no?'No':'Yes')+'</b>':'';
  wrap(st,side(fc(RD.n,RD.e,{on:A[0],via:A[1]}),'<div class="t3who">'+post(P,k===0)+vars([['height',String(P),k===0]])+'</div><div class="t3said">'+(q?line(q,true):'')+'</div>'+screen(k===2?[no?'Too small':'Go on']:[],k===2)));
};
const BG={n:[{id:'a',c:0,r:0,k:'start',t:'Start'},{id:'b',c:0,r:1,k:'io',t:'INPUT score1'},{id:'c',c:0,r:2,k:'io',t:'INPUT score2'},{id:'d',c:0,r:3,k:'decision',t:'score1 > score2?'},{id:'f',c:0,r:4,k:'io',t:'OUTPUT score1'},{id:'x',c:1,r:3,k:'io',t:'OUTPUT score2'},{id:'g',c:0,r:5,k:'start',t:'End'}],e:[['a','b'],['b','c'],['c','d'],['d','f','True'],['d','x','False'],['f','g'],['x','g','','under']]};
S.biggest=function(st,i){
  const up=[1,3,4,7,7,7][i],fresh=[[],['b','c'],['d'],['f','x','g'],[],[]][i];
  const A=[['','',null,null,[]],['','',null,null,[]],['','',null,null,[]],['','',null,null,[]],['7','4','f','d>f',['7']],['3','9','x','d>x',['9']]][i];
  const q=i===4?'7 > 4 is <b>True</b>':i===5?'3 > 9 is <b>False</b>':'';
  wrap(st,side(fc(BG.n,BG.e,{on:A[2],via:A[3],upto:up,fresh:fresh}),i<4?'<div class="t3job"><b>The job:</b> input two scores and output the bigger one.</div>':vars([['score1',A[0],true],['score2',A[1],true]])+line(q,true)+screen(A[4],true)));
};

/* ---------- Screen 7: loops ---------- */
const LT={n:[{id:'a',c:0,r:0,k:'start',t:'Start'},{id:'b',c:0,r:1,k:'io',t:'INPUT light'},{id:'c',c:0,r:2,k:'decision',t:'light < 30?'},{id:'x',c:1,r:2,k:'process',t:'Switch lamp off'},{id:'d',c:0,r:3,k:'process',t:'Switch lamp on'}],e:[['a','b'],['b','c'],['c','d','Yes'],['c','x','No'],['x','b','','over'],['d','b','','back']]};
function lamp(on,v){ return '<div class="t3lamp'+(on?' on':'')+'"><svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true"><path class="lg" d="M62 34L20 112H112Z"/><path class="lp" d="M100 114V22H64"/><rect class="lh" x="46" y="20" width="32" height="13" rx="5"/></svg><b>The lamp is '+(on?'on':'off')+'</b><span>Light reading: '+(v==='—'?'none yet':v)+'</span></div>'; }
S.streetlight=function(st,i){
  const A=[[null,null,'—',0],['b','a>b','80',0],['c','b>c','80',0],['x','c>x','80',0],['b','x>b','25',0],['c','b>c','25',0],['d','c>d','25',1],['b','d>b','20',1]][i];
  const E=i<4?LT.e.filter(e=>i>=3||e[3]!=='over').filter(e=>e[3]!=='back'):i<6?LT.e.filter(e=>e[3]!=='back'):LT.e;
  const q={2:'Is 80 less than 30? <b>No</b>',5:'Is 25 less than 30? <b>Yes</b>'}[i];
  wrap(st,side(fc(LT.n,E.concat([]),{back:true,on:A[0],via:A[1],fresh:i===3?['x>b']:i===6?['d>b']:[]}),lamp(A[3],A[2])+(q?line(q,true):'')));
};

/* ---------- Screen 8: a list, a counter, a total ---------- */
const SC4=[6,8,7,9];
S.listboxes=function(st,i){
  let h='<div class="t3list"><b>scores</b>'+SC4.map((v,k)=>'<span class="'+(i===2&&k===0||i===3&&k===2?'on':'')+'"><i>'+(i>=1?k:'')+'</i><b>'+v+'</b></span>').join('')+'</div>';
  if(i===2) h+=line('scores[0] is <b>6</b>',true);
  if(i===3) h+=line('counter = 2, so scores[counter] is scores[2], which is <b>7</b>',true);
  wrap(st,h);
};
const AV={n:[{id:'a',c:0,r:0,k:'start',t:'Start'},{id:'i',c:0,r:1,k:'process',t:['total = 0','counter = 0']},{id:'d',c:0,r:2,k:'decision',t:'counter < 4?'},{id:'t',c:0,r:3,k:'process',t:['total = total +','scores[counter]']},{id:'n',c:0,r:4,k:'process',t:['counter =','counter + 1']},{id:'v',c:1,r:2,k:'process',t:'average = total / 4'},{id:'o',c:1,r:3,k:'io',t:'OUTPUT average'},{id:'e',c:1,r:4,k:'start',t:'End'}],
  e:[['a','i'],['i','d'],['d','t','Yes'],['t','n'],['n','d','','back'],['d','v','No'],['v','o'],['o','e']]};
S.average=function(st,i){
  // building (0-3), then running: round 1 is the question, the adding, the counting; later rounds ask and add in one
  const up=[2,3,5,8][Math.min(i,3)],fresh=[[],['d'],['t','n'],['v','o','e']][i]||[];
  const SUM=[0,6,14,21,30],ask=c=>'Is '+c+' &lt; 4? <b>'+(c<4?'Yes':'No')+'</b>',add=c=>SUM[c]+' + <b class="t3pk" data-fl="pk'+c+'" data-from="s'+c+'">'+SC4[c]+'</b> = <b>'+SUM[c+1]+'</b>',cnt=c=>c+' + 1 = <b>'+(c+1)+'</b>';
  // [shape, arrow, total, counter, average, working, what changed, box in use]
  const R={4:['i','a>i',0,0,'','','tc'],5:['d','i>d',0,0,'',ask(0),''],6:['t','d>t',6,0,'',add(0),'t',0],7:['n',['t>n','n>d'],6,1,'',cnt(0),'c'],
    8:['t','d>t',14,1,'',ask(1)+'. '+add(1),'t',1],9:['n',['t>n','n>d'],14,2,'',cnt(1),'c'],10:['t','d>t',21,2,'',ask(2)+'. '+add(2),'t',2],11:['n',['t>n','n>d'],21,3,'',cnt(2),'c'],12:['t','d>t',30,3,'',ask(3)+'. '+add(3),'t',3],13:['n',['t>n','n>d'],30,4,'',cnt(3),'c'],
    14:['d',null,30,4,'',ask(4),''],15:['v','d>v',30,4,'7.5','30 ÷ 4 = <b>7.5</b>','a'],16:['o','v>o',30,4,'7.5','','']}[i];
  const ptr=k=>'<em>'+(R&&R[3]===k?'<u data-fl="ptr">counter</u>':'')+'</em>';
  const lst='<div class="t3list sm ptrs"><b>scores</b>'+SC4.map((v,k)=>'<span class="'+(R&&R[7]===k?'on':'')+'">'+ptr(k)+'<i>'+k+'</i><b data-fl="s'+k+'">'+v+'</b></span>').join('')+'<span class="nobox">'+ptr(4)+'<i></i>'+(R&&R[3]===4?'<small>no box 4</small>':'')+'</span></div>';
  const ch=x=>!!R&&R[6].indexOf(x)>=0;
  wrap(st,side(fc(AV.n,AV.e,{on:R?R[0]:null,via:R?R[1]:null,upto:up,fresh:fresh}),lst+(R?vars([['total',String(R[2]),ch('t')],['counter',String(R[3]),ch('c')],['average',R[4],ch('a')]])+'<div class="t3said">'+(R[5]?line(R[5],true):'')+'</div>'+screen(i===16?['7.5']:[],i===16):'')));
};

/* ---------- Screen 9: pseudo-code beside its flowchart ---------- */
S.pseudo=function(st,i){
  const P=['START','INPUT height','IF height >= 140 THEN','    OUTPUT "Go on"','ELSE','    OUTPUT "Too small"','END IF','STOP'];
  const on=[null,'a','b','c','d','x','e'][i],ln=[[],[1],[2],[3],[4],[5,6],[7,8]][i],n=[8,1,2,3,4,6,8][i];
  const shown=i===0?[]:P.slice(0,n);
  wrap(st,side(fc(RD.n,RD.e,{on:on}),(i===0?'<div class="t3job">The same steps can be written in words. Watch each shape become a line.</div>':lines(shown,ln,{nonum:true,cls:'psd'}))));
};

/* ---------- Screens 10 and 11: dry runs ---------- */
const D1=['INPUT Hours','Pay = Hours * 10','IF Hours > 8 THEN','    Pay = Pay + 20','END IF','OUTPUT Pay'];
S.dryrun=function(st,i){
  const R=[['1','9','–','–'],['2','9','90','–'],['3','9','90','–'],['4','9','110','–'],['5','9','110','–'],['6','9','110','110']];
  const n=i<2?0:i-1,rows=R.slice(0,n);
  const q={3:'9 × 10 = <b>90</b>',4:'9 > 8 is <b>true</b>, so line 4 runs',5:'90 + 20 = <b>110</b>'}[i];
  let r=lines(D1,i>=2?i-1:null);
  if(i>=1) r+=table(['Line','Hours','Pay','Output'],rows,{on:rows.length-1,fresh:i>1?rows.length-1:null,hot:{2:['0:1'],3:['1:2'],5:['3:2'],7:['5:3']}[i],cls:i===1?'u2in':''});
  wrap(st,'<div class="t3dry">'+r+'</div>'+(q?line(q,true):''));
};
const D3=['IF X > 5 AND Y < 4 THEN','    OUTPUT X','ELSE','    IF X = 2 OR Z > 9 THEN','        OUTPUT X + Y','    ELSE','        OUTPUT Z','    END IF','END IF'];
S.andor=function(st,i){
  const on=[null,1,3,4,5,null][i], ans=(t,v,k)=>'<div class="t3ck'+(k?u2in(true,k):'')+'"><span>'+t+'</span><b class="'+(v?'yes':'no')+'">'+(v?'true':'false')+'</b></div>';
  let h=vars([['X',2],['Y',3],['Z',4]]);
  if(i===1) h+=ans('2 > 5',0,.05)+ans('3 < 4',1,.25)+line('AND needs both. So the answer is <b>false</b>.',true);
  if(i===2) h+=line('False, so skip line 2 and go to <b>ELSE</b>.',true);
  if(i===3) h+=ans('2 = 2',1,.05)+ans('4 > 9',0,.25)+line('OR needs only one. So the answer is <b>true</b>.',true);
  if(i===4) h+=line('2 + 3 = <b>5</b>',true)+screen(['5'],true);
  if(i===5) h+=screen(['5'])+line('Lines 6 and 7 are skipped.',true);
  wrap(st,'<div class="t3dry">'+lines(D3,on,{skip:i<2?[]:i<5?[2]:[2,6,7]})+'<div class="fcside wide">'+h+'</div></div>');
};
const D2=['A = 1, B = 10','WHILE (A < B)','    IF (A * 3 > 10) THEN','        OUTPUT A','    END IF','    A = A + 3','END WHILE'];
/* Rounds of the loop: the table shows every line of the round being checked, as the exam paper's table does. A finished round folds to one line. */
S.dryloop=function(st,i){
  const RD=[
    [['2','1','10','–'],['3','1','10','–'],['5','1','10','–'],['6','4','10','–'],['7','4','10','–']],
    [['2','4','10','–'],['3','4','10','–'],['4','4','10','4'],['5','4','10','–'],['6','7','10','–'],['7','7','10','–']],
    [['2','7','10','–'],['3','7','10','–'],['4','7','10','7'],['5','7','10','–'],['6','10','10','–'],['7','10','10','–']]];
  const FOLD=['Round 1: A went from 1 to 4. No output.','Round 2: output 4. A went from 4 to 7.','Round 3: output 7. A went from 7 to 10.'];
  // [round (0 = line 1), rows shown, lines lit, how many rows are new, hot cells]
  const Z=[null,[0,1,1,1,['0:1','0:2']],[1,1,2,1],[1,2,3,1],[1,4,[5,6],2,['3:1']],[1,5,7,1],[2,2,[2,3],2],[2,3,4,1,['2:3']],[2,6,[5,6,7],3,['4:1']],[3,2,[2,3],2],[3,3,4,1,['2:3']],[3,6,[5,6,7],3,['4:1']],[4,1,2,1]][i];
  const q=['','A starts at <b>1</b>. B starts at <b>10</b>.','1 < 10 is <b>true</b>. Go into the loop.','1 × 3 = 3. 3 > 10 is <b>false</b>. Skip line 4.','1 + 3 = <b>4</b>.','Go back up to <b>line 2</b>.','4 < 10 is <b>true</b>. 4 × 3 = 12, and 12 > 10 is <b>true</b>.','Output <b>4</b>.','4 + 3 = <b>7</b>. Back up to line 2.','7 < 10 is <b>true</b>. 7 × 3 = 21, and 21 > 10 is <b>true</b>.','Output <b>7</b>.','7 + 3 = <b>10</b>. Back up to line 2.','10 < 10 is <b>false</b>. The loop ends and A is <b>10</b>.'][i];
  let t='';
  if(Z){
    const k=Z[0],rows=k===0?[['1','1','10','–']]:k===4?[['2','10','10','–']]:RD[k-1].slice(0,Z[1]),n=rows.length;
    const folds=FOLD.slice(0,Math.max(0,k-1)).map((f,j)=>'<div class="t3fold'+(j===k-2&&Z[1]===Z[3]?' chg':'')+'">'+f+'</div>').join('');
    t='<div class="t3dryside">'+folds+'<div class="t3rd">'+(k===0?'Before the loop':k===4?'The last check':'Round '+k)+'</div>'+table(['Line','A','B','Output'],rows,{on:n-1,from:n-Z[3],hot:Z[4]})+'</div>';
  }
  wrap(st,'<div class="t3dry loop"><div>'+lines(D2,Z?Z[2]:null,{skip:i>=3&&i<=5?[4]:[],now:true,back:i===5||i===8||i===11?2:1})+'<div class="t3said">'+(q?line(q,true):'')+'</div></div>'+(t||'<div class="t3dryside"></div>')+'</div>');
};

/* ---------- Screen 12: data requirements, refining ---------- */
S.datatable=function(st,i){
  const R=[['petName','String','Rex','Stores the name of the pet'],['nights','Integer','4','Stores how many nights the pet stays'],['costPerNight','Real','12.50','Stores the price for one night'],['needsWalk','Boolean','True','Stores if the pet needs a daily walk'],['totalCost','Real','50.00','Stores nights times the cost per night']];
  const F=[['Pet name','Rex'],['Nights','4'],['Cost per night','£12.50'],['Daily walk?','Yes'],['Total cost','£50.00']];
  let h='<div class="fcrow"><div class="t3form"><b>Book a kennel</b>'+F.map((f,k)=>'<div class="'+(i===k+1||(i===6)?'on':'')+'"><span>'+f[0]+'</span><i>'+f[1]+'</i></div>').join('')+'</div>';
  if(i>=1) h+='<div class="fcside wide">'+table(['Data item','Data type','Sample valid data','Function of data item'],R.slice(0,Math.min(i,5)),{on:i<6?i-1:null,fresh:i>1&&i<6?i-1:null,cls:'dq'})+'</div>';
  wrap(st,h+'</div>');
};
S.refine=function(st,i){
  const V=[['Design 1',['Type the date','Pay'],[]],['Design 2',['Pick the date','Pay'],['A calendar, so every date is real']],['Design 3',['Pick the date','Check the booking','Pay'],['A calendar, so every date is real','A screen to check before paying']]];
  const n=[1,1,2,2,3][i];
  let h='<div class="t3refs">'+V.slice(0,n).map((v,k)=>'<div class="t3ref'+(k===n-1&&i>1&&i%2===0?u2in(true,0):'')+'"><b>'+v[0]+'</b>'+v[1].map(x=>'<span>'+x+'</span>').join('')+v[2].map(x=>'<em>✓ '+x+'</em>').join('')+'</div>').join('')+'</div>';
  if(i===1) h+='<div class="t3say chg"><b>User:</b> “I typed the 31st of June. That day does not exist.”</div>';
  if(i===3) h+='<div class="t3say chg"><b>User:</b> “I paid for the wrong week. I never got to check it.”</div>';
  wrap(st,h);
};
})();
