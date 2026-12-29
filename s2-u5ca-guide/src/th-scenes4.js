/* th-scenes4.js: the drawings for the Topic 4 Learn screens (programming constructs). Most Topic 4 screens step through real code (th-code.js), so only two need a drawing.
   Motion law as in Topics 2 and 3: step 0 carries no motion class. Only what is new at step i gets u2in or chg. */
(function(){
'use strict';
const S=window.SCENES;
const {esc}=window.__scenelib;
function wrap(st,h,cls){ st.innerHTML='<div class="sc numsc t3sc'+(cls?' '+cls:'')+'">'+h+'</div>'; }
function line(t,on){ return '<div class="sline'+(on?' chg':'')+'">'+t+'</div>'; }

/* screen 3: the six comparison signs on nine buns */
const SG=[['=','is equal to',n=>n===5],['!=','is not equal to',n=>n!==5],['>','is greater than',n=>n>5],['>=','is greater than or equal to',n=>n>=5],['<','is less than',n=>n<5],['<=','is less than or equal to',n=>n<=5]];
S.p4signs=function(st,i){
  const g=SG[i]; let h='<div class="s4buns" role="img" aria-label="'+esc('Bun '+g[0]+' 5 is true for buns '+[1,2,3,4,5,6,7,8,9].filter(g[2]).join(', '))+'">';
  for(let n=1;n<=9;n++){ const y=g[2](n); h+='<span class="s4bun'+(y?' y':'')+(y&&i?' u2in':'')+'">'+n+'</span>'; }
  wrap(st,line('<code>Bun '+esc(g[0])+' 5</code>',i>0)+h+'</div>'+line('Bun '+esc(g[1])+' 5',false),'s4signs');
};

/* screen 19: a variable forgets, a file remembers */
const FL=[ /* running, Best, file, what the program is doing */
  [1,'47','','The program is running'],[0,'','','The program is closed'],[1,'','','The program is running again'],[1,'47','47','The program is saving'],[0,'','47','The program is closed'],[1,'47','47','The program is running again']];
S.p4file=function(st,i){
  const f=FL[i], p=i?FL[i-1]:f, box=(head,name,v,cls,on,chg)=>'<div class="s4box '+cls+(on?'':' off')+'"><b>'+head+'</b><div class="s4cell'+(chg?' chg':'')+'"><i>'+name+'</i><span>'+(v||'nothing')+'</span></div></div>';
  const ar=i===3?'<div class="s4ar u2in">write &#8594;</div>':i===5?'<div class="s4ar u2in">&#8592; read</div>':'<div class="s4ar"></div>';
  wrap(st,line(f[3],i>0)+'<div class="s4pair">'+box('Memory','Best',f[1],'s4m',f[0],i&&f[1]!==p[1])+ar+box('File on the disk','best.txt',f[2],'s4f',1,i&&f[2]!==p[2])+'</div>','s4file');
};

/* rows of cards for sorting and searching. Each step: v = values, on = looked at now, ok = in final place, out = ruled out, hid = face down, lift = just moved */
function cards(v,o){ o=o||{}; const has=(k,n)=>(o[k]||[]).includes(n);
  return '<div class="s4row">'+v.map((x,n)=>'<span class="s4card'+(has('on',n)?' on':'')+(has('ok',n)?' ok':'')+(has('out',n)?' s4gone':'')+(has('hid',n)?' hid':'')+(has('lift',n)?' u2in':'')+'">'+(has('hid',n)?'?':x)+'</span>').join('')+'</div>'; }
const PS=[ /* screen 13: a whole bubble sort of 6 2 9 4 */
  ['The list to sort',[6,2,9,4],{}],['Pass 1: is 6 > 2?',[6,2,9,4],{on:[0,1]}],['Pass 1: swapped',[2,6,9,4],{on:[0,1],lift:[0,1]}],['Pass 1: is 6 > 9?',[2,6,9,4],{on:[1,2]}],['Pass 1: 9 > 4, so swapped',[2,6,4,9],{on:[2,3],lift:[2,3]}],['Pass 1 is finished',[2,6,4,9],{ok:[3]}],
  ['Pass 2: is 2 > 6?',[2,6,4,9],{on:[0,1],ok:[3]}],['Pass 2: 6 > 4, so swapped',[2,4,6,9],{on:[1,2],ok:[3],lift:[1,2]}],['Pass 3: is 2 > 4? No',[2,4,6,9],{on:[0,1],ok:[2,3]}]];
S.p4pass=function(st,i){ const p=PS[i]; wrap(st,line(esc(p[0]),i>0)+cards(p[1],p[2]),'s4cards'); };
const NS=[ /* screen 15: an insertion sort of 6 3 8 5 */
  ['The list to sort',[6,3,8,5],{}],['Sorted part: 6',[6,3,8,5],{ok:[0]}],['3 goes in front of 6',[3,6,8,5],{ok:[0,1],lift:[0,1]}],['8 stays where it is',[3,6,8,5],{ok:[0,1,2]}],['Where does 5 go?',[3,6,8,5],{ok:[0,1,2],on:[3]}],['5 goes between 3 and 6',[3,5,6,8],{ok:[0,1,2,3],lift:[1,2,3]}]];
S.p4ins=function(st,i){ const p=NS[i]; wrap(st,line(esc(p[0]),i>0)+cards(p[1],p[2]),'s4cards'); };
const LV=[14,3,9,27,40,11,31], HV=[3,9,11,14,27,31,40];
S.p4line=function(st,i){ const hid=LV.map((_,n)=>n).filter(n=>n>=i); wrap(st,line('Looking for 27. Cards looked at: '+i,i>0)+cards(LV,{hid:hid,on:i&&i<4?[i-1]:[],ok:i===4?[3]:[],out:LV.map((_,n)=>n).filter(n=>n<i-1),lift:i?[i-1]:[]}),'s4cards'); };
const HS=[[0,{}],[1,{on:[3],lift:[3]}],[1,{out:[0,1,2,3]}],[2,{out:[0,1,2,3],on:[5],lift:[5]}],[2,{out:[0,1,2,3,5,6]}],[3,{out:[0,1,2,3,5,6],ok:[4],lift:[4]}]];
S.p4half=function(st,i){ const h=HS[i], seen=[3,5,4].slice(0,h[0]); wrap(st,line('Looking for 27. Cards looked at: '+h[0],i>0)+cards(HV,Object.assign({hid:HV.map((_,n)=>n).filter(n=>!seen.includes(n))},h[1])),'s4cards'); };
})();
