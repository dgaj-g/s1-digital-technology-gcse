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
/* screen 12: how far does each program get? Three programs that have nothing to do with each other, each with its own screen. What they show and where they stop comes from really running them */
const W5=[['OUTPTU "Bowls to fill"'],['OUTPUT "Sharing 600 g"','Share = 600 / 0','OUTPUT Share'],['Hours = 2','Minutes = Hours + 60','OUTPUT Minutes']];
const Q5=['Did it start?','Did it get to the end?','Was the output right?'], E5=['Syntax error','Execution error','Logic error'];
const A5=[[0,0,0],[1,0,0],[1,1,0],[1,2,0],[1,2,2],[1,2,3]]; /* how many questions have been answered for each program */
S.p5when=function(st,i){ const C=window.ThCodeCore, n=A5[i], p=i?A5[i-1]:n;
  wrap(st,'<div class="s5when">'+W5.map((code,k)=>{ const T=C.trace(code,[],99), no=T.err?0:T.bad?1:2, a=n[k], on=i>0&&a!==p[k], line=a>no?(no===2?2:no?T.bad.line:1):0, out=a>0&&!T.err?T.out:[];
    return '<div class="s5col'+(on?' on':'')+'"><b>Program '+(k+1)+'</b><pre class="s5code">'+code.map((t,q)=>'<span class="s5l'+(q+1===line?' bad':'')+'"><b>'+(q+1)+'</b>'+window.ThCode.paint(t)+'</span>').join('')+'</pre><div class="s5scr'+(on&&a===1&&out.length||on&&k===2&&a===2?' u2in':'')+'">'+(a?(out.length?esc(out[0]):'<i>Nothing is shown</i>'):'')+'</div>'
      +Q5.slice(0,no+1).map((q,z)=>'<div class="s5q"><span>'+q+'</span>'+(z<a?'<em class="'+(z<no?'y':'n')+(on&&z>=p[k]?' u2in':'')+'">'+(z<no?'Yes':'No')+'</em>':'<em class="none">?</em>')+'</div>').join('')
      +'<div class="s5err'+(a>no?(on?' u2in':''):' none')+'">'+(a>no?E5[no]:'&nbsp;')+'</div></div>'; }).join('')+'</div>','s5sc'); };
/* screen 13: a breakpoint. The values come from really running the program. Every pause adds a row, so the change can be seen */
const BP=['Total = 0','FOR Dog = 1 TO 3','    INPUT Grams','    Total = Grams','END FOR','OUTPUT "Food in grams:", Total'], BF=BP.slice(); BF[3]='    Total = Total + Grams';
const G5=[200,150,300], X5=[['Total should be 200',200],['Total should be 200 + 150 = 350',350],['Total should be 350 + 300 = 650',650]];
/* each step: fixed program, pauses so far, line marked, breakpoint shown, output shown */
const B5=[[0,0,0,0,1],[0,0,0,1,0],[0,1,5,1,0],[0,2,5,1,0],[0,2,4,1,0],[1,0,4,1,0],[1,1,5,1,0],[1,2,5,1,0],[1,3,5,1,0],[1,3,6,0,1]];
S.p5break=function(st,i){ const b=B5[i], C=window.ThCodeCore, T=C.trace(b[0]?BF:BP,G5,300), stops=T.steps.filter(s=>s.line===4), get=(s,n)=>C.show(s.vars.filter(v=>v.name===n)[0].v);
  let h='<div class="s5bp"><pre class="s5code">'+(b[0]?BF:BP).map((t,n)=>'<span class="s5l'+(n+1===b[2]&&i!==5?' hl':'')+(b[0]&&n===3?' fixed'+(i===5?' u2in':''):'')+'"><i class="s5dot'+(b[3]&&n===4?' on'+(i===1?' u2in':''):'')+'"></i><b>'+(n+1)+'</b>'+window.ThCode.paint(t)+(b[2]===5&&n===4?'<em class="s5here">paused</em>':'')+'</span>').join('')+'</pre><div class="s5vals"><table class="s5tab"><tr><th>Pause</th><th>Grams</th><th>Total</th></tr>'
    +[0,1,2].map(k=>{ if(k>=b[1]) return '<tr class="none"><td>'+(k+1)+'</td><td></td><td></td></tr>'; const t=get(stops[k],'Total'), ok=Number(t)===X5[k][1], nw=k===b[1]-1&&b[2]===5; return '<tr class="'+(ok?'ok':'no')+(nw?' u2in':'')+'"><td>'+(k+1)+'</td><td>'+get(stops[k],'Grams')+'</td><td>'+t+' '+(ok?'✓':'✗')+'</td></tr>'; }).join('')+'</table>';
  h+=b[4]?'<span class="s5v'+(i?' u2in':'')+'"><i>Output</i>'+esc(T.out[0])+'</span><span class="s5note '+(i?'ok':'no')+'">It should be 200 + 150 + 300 = 650</span>'
    :'<span class="s5note'+(b[1]&&i!==4?(Number(get(stops[b[1]-1],'Total'))===X5[b[1]-1][1]?' ok':' no'):'')+'">'+(b[1]&&i!==4?X5[b[1]-1][0]:i===4?'Line 4 puts 150 in place of 200':b[0]?'Line 4 now adds to the old total':'The red dot is the breakpoint')+'</span>';
  wrap(st,h+'</div></div>','s5sc'); };
})();
