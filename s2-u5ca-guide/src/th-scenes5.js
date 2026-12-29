/* th-scenes5.js: the drawings for the Topic 5 Learn screens (simple error handling): paper forms, number strips and a breakpoint.
   Every pass, fail, true and false is worked out here, never typed. Motion law: step 0 carries no motion class. */
(function(){
'use strict';
const S=window.SCENES;
const {esc}=window.__scenelib;
function wrap(st,h,cls){ st.innerHTML='<div class="sc numsc t3sc'+(cls?' '+cls:'')+'">'+h+'</div>'; }
function line(t,on){ return '<div class="sline'+(on?' chg':'')+'">'+t+'</div>'; }
function form(st,i,D){ const x=D.steps[i], f=D.fields[x.f||0], res=x.v==null?null:window.__p5.checkField(f.rules,x.v), bad=res&&res.indexOf(false), m=i>0?' u2in':'';
  let h=(D.real?line(esc(D.real),false):'')+'<div class="s5desk"><div class="s5form"><b>'+esc(D.head)+'</b><span class="s5lab">'+esc(f.label)+'</span><span class="s5val'+(x.v!=null?m:'')+'">'+(x.v==null?'':x.v===''?'<i>left empty</i>':esc(x.v))+'</span>'+(res?'<span class="s5st '+(bad<0?'ok':'no')+m+'">'+(bad<0?'ACCEPTED':'SENT BACK')+'</span>':'')+'</div><div class="s5rules">';
  f.rules.forEach((r,n)=>{ const s=res?res[n]:undefined; h+='<div class="s5rule'+(s===true?' ok':s===false?' no':'')+'"><b>'+esc(r.n)+'</b><span>'+esc(r.t)+'</span><em>'+(s===true?'✓ Passed':s===false?'✗ Failed':s===null?'Not needed':'')+'</em></div>'; });
  wrap(st,h+'</div></div>','s5sc'); }
const AGE={k:'range',lo:0,hi:25,n:'Allowed values',t:'0 to 25'}, D1={head:'New arrival: Smudge the cat',real:'Smudge is really 2 years old.',fields:[{label:'Age in years',rules:[AGE]}],steps:[{v:null},{v:'200'},{v:'2'},{v:'3'}]};
S.p5age=(st,i)=>form(st,i,D1);
const PR={k:'presence',n:'Presence check',t:'The box must not be left empty'}, D2={head:'New arrival',fields:[{label:'Name of the animal',rules:[PR]},{label:'Microchip number',rules:[{k:'length',lo:15,hi:15,n:'Length check',t:'Exactly 15 characters'}]}],steps:[{v:''},{v:'Biscuit'},{f:1,v:'98102000123456'},{f:1,v:'981020001234567'}]};
S.p5chip=(st,i)=>form(st,i,D2);
const D3={head:'New arrival',fields:[{label:'Weight in kg, to the nearest kg',rules:[{k:'type',n:'Type check',t:'Must be a whole number'}]},{label:'Date found',rules:[{k:'format',pat:'DD/MM/YY',n:'Format check',t:'Pattern: DD/MM/YY'}]}],steps:[{v:'ten'},{v:'10'},{f:1,v:'5 March'},{f:1,v:'05/03/26'}]};
S.p5fmt=(st,i)=>form(st,i,D3);
const D4={head:'Weigh-in',fields:[{label:'Weight of the dog in kg',rules:[{k:'range',lo:1,hi:90,n:'Range check',t:'From 1 to 90'}]}],steps:[{v:null},{v:'0'},{v:'1'},{v:'90'},{v:'91'}]};
S.p5weigh=(st,i)=>form(st,i,D4);
/* screen 5: which numbers make a condition true? Rows are added one at a time */
const N5=[0,1,2,3,4,5,6,7,8,9,10,11,12], R5=[['Kittens < 1',n=>n<1],['Kittens > 9',n=>n>9],['Kittens < 1 OR Kittens > 9',n=>n<1||n>9],['Kittens < 1 AND Kittens > 9',n=>n<1&&n>9],['Kittens >= 1 AND Kittens <= 9',n=>n>=1&&n<=9]], V5=[[],[0],[0,1],[0,1,2],[3],[4]];
S.p5or=function(st,i){ const rows=V5[i]; let h=line(i===0?'Allowed: 1 to 9 kittens':i<4?'Looking for numbers that are not allowed':i===4?'What if AND is used by mistake?':'Looking for numbers that are allowed',i>0)+'<div class="s5strips">';
  if(!rows.length) h+='<div class="s5strip"><code>Number of kittens</code><div>'+N5.map(n=>'<span class="s5n'+(n>=1&&n<=9?' in':'')+'">'+n+'</span>').join('')+'</div></div>';
  rows.forEach((r,k)=>{ const last=k===rows.length-1; h+='<div class="s5strip'+(last?' u2in':'')+'"><code>'+esc(R5[r][0])+'</code><div role="img" aria-label="'+esc('True for '+(N5.filter(R5[r][1]).join(', ')||'no numbers'))+'">'+N5.map(n=>'<span class="s5n'+(n>=1&&n<=9?' in':'')+(R5[r][1](n)?' y':'')+'">'+n+'</span>').join('')+'</div></div>'; });
  wrap(st,h+'</div>'+(i?line('Yellow with a tick means the condition is true. A solid edge means the number is allowed.',false):line('The numbers with a solid edge are allowed.',false)),'s5sc'); };
/* screen 12: when does each error show up? */
const T5=[['Syntax error','The program does not start'],['Execution error','The program starts, then crashes'],['Logic error','The program runs to the end, but the output is wrong']];
const W5=['OUTPTU "Bowls to fill"','Share = 600 / 0','Minutes = 2 + 60'];
S.p5when=function(st,i){ const at=['Program 1','Program 2','Program 3']; wrap(st,'<div class="s5when">'+at.map((a,n)=>'<div class="s5col'+(n<i?' on':'')+'"><b>'+a+'</b><code class="s5one">'+window.ThCode.paint(W5[n])+'</code>'+(n<i?'<span class="s5err'+(n===i-1?' u2in':'')+'"><strong>'+T5[n][0]+'</strong>'+T5[n][1]+'</span>':'<span class="s5none">'+(i?'':'?')+'</span>')+'</div>').join('<i class="s5go" aria-hidden="true">→</i>')+'</div>','s5sc'); };
/* screen 13: a breakpoint. The values come from really running the program */
const BP=['Total = 0','FOR Dog = 1 TO 3','    INPUT Grams','    Total = Grams','END FOR','OUTPUT "Food in grams:", Total'], BF=BP.slice(); BF[3]='    Total = Total + Grams';
S.p5break=function(st,i){ const C=window.ThCodeCore, code=i===5?BF:BP, T=C.trace(code,[200,150,300],300), stops=T.steps.filter(s=>s.line===4), pick=i===2?0:i===3||i===4?1:null, s=pick==null?null:stops[pick], hl=i===4?4:pick!=null?5:0;
  let h='<div class="s5bp"><pre class="s5code">'+code.map((t,n)=>'<span class="s5l'+(n+1===hl?' hl':'')+(i===5&&n===3?' fixed u2in':'')+'"><i class="s5dot'+(i>=1&&i<5&&n===4?' on'+(i===1?' u2in':''):'')+'"></i><b>'+(n+1)+'</b>'+window.ThCode.paint(t)+'</span>').join('')+'</pre><div class="s5vals">';
  if(s) h+='<b>Stopped at line 5</b>'+s.vars.filter(v=>v.name!=='Dog').map(v=>'<span class="s5v u2in"><i>'+v.name+'</i>'+C.show(v.v)+'</span>').join('')+'<span class="s5note'+(pick?' no':' ok')+'">'+(pick?'Total should be 200 + 150 = 350':'Total should be 200')+'</span>';
  else if(i===1) h+='<b>Breakpoint on line 5</b><span class="s5note">The red dot marks it.</span>'; else h+='<b>Output</b><span class="s5v'+(i?' u2in':'')+'">'+esc(T.out[0])+'</span><span class="s5note '+(i?'ok':'no')+'">It should be 200 + 150 + 300 = 650</span>';
  wrap(st,h+'</div></div>','s5sc'); };
})();
