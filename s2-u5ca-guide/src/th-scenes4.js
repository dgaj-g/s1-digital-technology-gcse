/* th-scenes4.js: the drawings for the Topic 4 Learn screens (programming constructs). Most Topic 4 screens step through real code (th-code.js), so only some need a drawing.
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

/* screen 1: the fee changes. Left: the number 3 is typed in two lines. Right: it is kept in a constant. The totals come from really running each program */
const KA=(a,b)=>['Bakers = 4','Total = Bakers * '+a,'OUTPUT Total','Bakers = 5','Total = Bakers * '+b,'OUTPUT Total'], KB=f=>['CONSTANT EntryFee = '+f,'Bakers = 4','Total = Bakers * EntryFee','OUTPUT Total','Bakers = 5','Total = Bakers * EntryFee','OUTPUT Total'];
/* each step: the two numbers on the left and how many totals to show, lines to mark, line that is wrong; the fee on the right, totals to show, marks, does the fee travel */
const KS=[[3,3,2,[],0, 3,2,[],0],[3,3,0,[2,5],0, 3,2,[],0],[4,3,1,[2],0, 3,2,[],0],[4,3,2,[5],6, 3,2,[],0],[4,3,2,[],6, 4,0,[1],0],[4,3,2,[],6, 4,2,[3,6],1]];
S.p4const=function(st,i){ const k=KS[i], C=window.ThCodeCore;
  const col=(head,code,outN,marks,bad,fee,cls,on)=>{ const o=C.trace(code,[],99).out; let seen=0; return '<div class="s4prog '+cls+(on?'':' rest')+'"><b>'+head+'</b><pre class="s5code">'+code.map((t,n)=>{ const out=/^OUTPUT/.test(t), x=out?seen++:0, mk=marks.includes(n+1); return '<span class="s5l'+(mk?' hl':'')+'"><b>'+(n+1)+'</b>'+window.ThCode.paint(fee&&!n?t.replace(/\d+$/,''):t)+(fee&&/EntryFee/.test(t)&&(!n||i===5)?'<em class="s4fee'+(n?'':' at')+(!n&&i===4?' u2in':'')+'" data-fl="fee'+n+'"'+(n?' data-from="fee0" data-up="0"':'')+'>'+fee+'</em>':'')+(out?'<em class="s4out'+(x<outN?(bad===n+1?' no':' ok')+(i&&outN!==(KS[i-1][cls==='a'?2:6])&&x>=KS[i-1][cls==='a'?2:6]?' u2in':''):' none')+'">'+(x<outN?o[x]:'…')+'</em>':'')+'</span>'; }).join('')+'</pre><p>'+(bad&&outN===2?'5 * 4 = 20, so 15 is wrong':'')+'</p></div>'; };
  wrap(st,'<div class="s4two">'+col('The fee is typed in two lines',KA(k[0],k[1]),k[2],k[3],k[4],0,'a',i<4)+col('The fee is kept in a constant',KB(k[5]),k[6],k[7],0,i>3?k[5]:0,'b',i===0||i>3)+'</div>','s4cst'); };
/* screen 2: the same sum without and with brackets. Each press works out one part; the part done next is framed and its answer drops out of the frame */
const BR=[['Wrong = Mark1 + Mark2 + Mark3 / 3',['9 + 6 + |6 / 3|','|9 + 6 + 2|','17']],['Right = (Mark1 + Mark2 + Mark3) / 3',['|(9 + 6 + 6)| / 3','|21 / 3|','7']]], BN=[[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3]];
S.p4sum=function(st,i){ const n=BN[i], p=i?BN[i-1]:n;
  wrap(st,'<div class="s4two">'+BR.map((b,q)=>{ const on=i===0||n[q]!==p[q]; return '<div class="s4prog'+(on?'':' rest')+'"><b>'+(q?'With brackets':'No brackets')+'</b><code class="s4ln">'+window.ThCode.paint(b[0])+'</code><div class="s4work">'+[0,1,2].map(r=>{ if(r>=n[q]) return '<span class="s4sum none"></span>';
    const fresh=r===n[q]-1&&on&&i>0, end=r===2, bits=b[1][r].split('|'); return '<span class="s4sum'+(end?(q?' ok':' no'):'')+(fresh&&r===0?' u2in':'')+'">'+(end?'<b data-fl="r'+q+r+'"'+(fresh?' data-from="f'+q+(r-1)+'" data-up="0"':'')+'>'+b[1][r]+'</b><em>'+(q?'This is right':'This is wrong')+'</em>':bits.map((t,z)=>z%2?'<u data-fl="f'+q+r+'"'+(r&&fresh?' data-from="f'+q+(r-1)+'" data-up="0"':'')+'>'+t+'</u>':t?'<i>'+t+'</i>':'').join('')+(r===n[q]-1?'<em>'+(z9(bits[1]))+'</em>':''))+'</span>'; }).join('')+'</div></div>'; }).join('')+'</div>','s4br'); };
function z9(t){ return t[0]==='('?'Brackets first':/\/ 3/.test(t)&&t[0]==='6'?'Divide first':/\+/.test(t)?'Now add':'Now divide'; }

/* screen 19: a variable forgets, a file remembers */
const FL=[ /* program open, Best, the file, what is happening, which way a value travels */
  [1,'47','','The program is open'],[0,'','','The program is closed'],[1,'','','The program is open again'],[1,'47','','The player scores 47 again'],[1,'47','47','The program writes to the file','w'],[0,'','47','The program is closed'],[1,'','47','The program is open again'],[1,'47','47','The program reads from the file','r']];
S.p4file=function(st,i){
  const f=FL[i], p=i?FL[i-1]:f, gone=i&&p[1]&&!f[1], fly=f[4];
  const val=(v,key,from,pop)=>'<span class="s4val'+(v?'':' none')+(pop?' chg':'')+'"'+(v?' data-fl="'+key+'"'+(from?' data-from="'+from+'" data-up="46"':''):'')+'>'+(v||'nothing')+'</span>';
  const box=(head,name,v,cls,on)=>'<div class="s4box '+cls+(on?'':' off')+'"><b>'+head+'</b><div class="s4cell"><i>'+name+'</i>'+v+'</div><em>'+(cls==='s4m'?(f[0]?'The program is open':gone?'Closed, so memory is emptied':'The program is closed'):'Kept when the program closes')+'</em></div>';
  const ar=fly==='w'?'<div class="s4ar">write &#8594;</div>':fly==='r'?'<div class="s4ar">&#8592; read</div>':'<div class="s4ar"></div>';
  wrap(st,line(f[3],i>0)+'<div class="s4pair">'+box('Memory','Best',val(f[1],'mem',fly==='r'?'file':'',i&&f[1]&&!p[1]&&!fly),'s4m',f[0])+ar+box('File on the disk','best.txt',val(f[2],'file',fly==='w'?'mem':''),'s4f',1)+'</div>','s4file');
};

/* rows of cards for sorting and searching. Each step: v = values, on = looked at now, ok = in final place, out = ruled out, hid = face down, lift = just moved */
function cards(v,o){ o=o||{}; const has=(k,n)=>(o[k]||[]).includes(n);
  return '<div class="s4row">'+v.map((x,n)=>'<span class="s4card'+(has('on',n)?' on':'')+(has('ok',n)?' ok':'')+(has('out',n)?' s4gone':'')+(has('hid',n)?' hid':'')+(has('lift',n)?' u2in':'')+'">'+(has('hid',n)?'?':x)+'</span>').join('')+'</div>'; }
/* sorting: the question being asked, then the cards in their places, then what each group of cards is. Cards carry data-fl, so learnAnim slides them from place to place. */
function ask(q,a,on){ return '<div class="s4ask'+(on?' chg':'')+'"><b>'+esc(q)+'</b>'+(a?'<span class="'+(a[0]==='Y'?'y':'n')+'">'+esc(a)+'</span>':'')+'</div>'; }
function spot(x,c,r,cls){ return '<span class="s4card '+(cls||'')+'" data-fl="c'+x+'" data-up="'+(r?0:74)+'" style="grid-column:'+(c+1)+';grid-row:'+(r||2)+'">'+x+'</span>'; }
function under(from,n,t,cls){ return '<span class="s4under '+cls+'" style="grid-column:'+(from+1)+'/span '+n+'">'+t+'</span>'; }
/* screen 13: a whole bubble sort of 6 2 9 4. Each step: pass, words, answer, list, left card of the pair, how many are in place, just swapped */
const PS=[[0,'The list to sort','',[6,2,9,4],-1,0],
  [1,'Is 6 > 2?','Yes, swap',[6,2,9,4],0,0],[1,'6 and 2 swap','',[2,6,9,4],0,0,1],[1,'Is 6 > 9?','No, leave them',[2,6,9,4],1,0],[1,'Is 9 > 4?','Yes, swap',[2,6,9,4],2,0],[1,'9 and 4 swap','',[2,6,4,9],2,0,1],[1,'Pass 1 is finished','',[2,6,4,9],-1,1],
  [2,'Is 2 > 6?','No, leave them',[2,6,4,9],0,1],[2,'Is 6 > 4?','Yes, swap',[2,6,4,9],1,1],[2,'6 and 4 swap','',[2,4,6,9],1,1,1],[2,'Pass 2 is finished','',[2,4,6,9],-1,2],
  [3,'Is 2 > 4?','No, leave them',[2,4,6,9],0,2],[3,'The list is sorted','',[2,4,6,9],-1,4]];
S.p4pass=function(st,i){ const p=PS[i], L=p[4], k=p[5];
  wrap(st,'<div class="s4passes">'+[1,2,3].map(n=>'<span class="'+(n===p[0]?'on':n<p[0]?'was':'')+'">Pass '+n+'</span>').join('')+'</div>'+ask(p[1],p[2],i>0)+'<div class="s4slots">'+p[3].map((x,n)=>spot(x,n,0,n>3-k?'ok':L>=0&&(n===L||n===L+1)?'on':'')).join('')+(L>=0?under(L,2,p[6]?'swapped':'this pair','pair'):'')+(k?under(4-k,k,k===4?'all in order':'final place','done'):'')+'</div>','s4cards'); };
/* screen 15: an insertion sort of 6 3 8 5. Each step: words, answer, the row (0 is the gap), the card held above it, the place it is held over, how many places are in the sorted part, the card it is compared with */
const NS=[['The list to sort','',[6,3,8,5],0,0,0],['The sorted part is 6','',[6,3,8,5],0,0,1],
  ['Lift out the next value, 3','',[6,0,8,5],3,1,1],['Is 6 > 3?','Yes, 6 moves right',[0,6,8,5],3,0,2,6],['3 drops into the gap','',[3,6,8,5],0,0,2],
  ['Lift out the next value, 8','',[3,6,0,5],8,2,2],['Is 6 > 8?','No, 6 stays',[3,6,0,5],8,2,2,6],['8 drops into the gap','',[3,6,8,5],0,0,3],
  ['Lift out the last value, 5','',[3,6,8,0],5,3,3],['Is 8 > 5?','Yes, 8 moves right',[3,6,0,8],5,2,4,8],['Is 6 > 5?','Yes, 6 moves right',[3,0,6,8],5,1,4,6],['Is 3 > 5?','No, 3 stays',[3,0,6,8],5,1,4,3],['5 drops into the gap','',[3,5,6,8],0,0,4]];
S.p4ins=function(st,i){ const p=NS[i], k=p[5];
  wrap(st,ask(p[0],p[1],i>0)+'<div class="s4slots ins">'+(p[3]?spot(p[3],p[4],1,'on'):'')+p[2].map((x,n)=>x?spot(x,n,2,(n<k?'ok':'')+(x===p[6]?' s4cmp':'')):'<span class="s4gap" style="grid-column:'+(n+1)+';grid-row:2">gap</span>').join('')+(k?under(0,k,i===NS.length-1?'all in order':'sorted part','done'):'')+'</div>','s4cards'); };
const LV=[14,3,9,27,40,11,31], HV=[3,9,11,14,27,31,40];
S.p4line=function(st,i){ const hid=LV.map((_,n)=>n).filter(n=>n>=i); wrap(st,line('Looking for 27. Cards looked at: '+i,i>0)+cards(LV,{hid:hid,on:i&&i<4?[i-1]:[],ok:i===4?[3]:[],out:LV.map((_,n)=>n).filter(n=>n<i-1),lift:i?[i-1]:[]}),'s4cards'); };
const HS=[[0,{}],[1,{on:[3],lift:[3]}],[1,{out:[0,1,2,3]}],[2,{out:[0,1,2,3],on:[5],lift:[5]}],[2,{out:[0,1,2,3,5,6]}],[3,{out:[0,1,2,3,5,6],ok:[4],lift:[4]}]];
S.p4half=function(st,i){ const h=HS[i], seen=[3,5,4].slice(0,h[0]); wrap(st,line('Looking for 27. Cards looked at: '+h[0],i>0)+cards(HV,Object.assign({hid:HV.map((_,n)=>n).filter(n=>!seen.includes(n))},h[1])),'s4cards'); };
})();
