/* Activity 2: Speed Lab. Clock speed, cache and cores (textbook p23, past papers 2018 to 2026).
   The pupil reads a real kind of specification, then upgrades slow computers and watches the test run. */
const SL_LOST=['The lab closed early','Read the lessons about clock speed, cache and cores again, then have another go.'];
const SL_SPECS=[
 {n:'Laptop A',rows:[['Processor','Quad-core, 3.2 GHz, 6 MB cache'],['RAM','8 GB'],['Storage','256 GB SSD']],
  ask:[{q:'What is the clock speed?',a:'3.2 GHz',o:['3.2 GHz','6 MB','8 GB','256 GB'],why:'clock speed is measured in gigahertz (GHz).'},{q:'How many cores does the processor have? The question asks for a number.',a:'4',o:['4','Quad','6','8'],why:'quad means four, and the answer has to be a number: 4.'}]},
 {n:'Laptop B',rows:[['Processor','Dual-core, 2.4 GHz, 3 MB cache'],['RAM','4 GB'],['Storage','1 TB hard disk drive']],
  ask:[{q:'What is the cache size?',a:'3 MB',o:['3 MB','4 GB','1 TB','2.4 GHz'],why:'the cache is small, so it is measured in megabytes. 4 GB is the RAM.'},{q:'Which laptop has the faster clock speed: Laptop A at 3.2 GHz or Laptop B at 2.4 GHz?',a:'Laptop A',o:['Laptop A','Laptop B'],why:'3.2 GHz is higher than 2.4 GHz, so Laptop A does more cycles every second.'}]}
];
const SL_UP=[{k:'clock',label:'A higher clock speed'},{k:'cache',label:'A bigger cache'},{k:'cores',label:'More cores'},{k:'store',label:'A bigger hard disk drive'}];
const SL_FIX=[
 {k:'clock',q:'This CPU works on one long list of instructions. It needs to do more cycles every second. Which upgrade helps most?',why:'a higher clock speed means more cycles every second, so more instructions are carried out every second.',t:'Instructions finished',a:45,b:92},
 {k:'cache',q:'This CPU uses the same few instructions again and again. It goes back to the RAM for them every time. Which upgrade helps most?',why:'a bigger cache holds more of the instructions that are used often, so there are fewer trips to the RAM.',t:'Instructions finished',a:50,b:86},
 {k:'cores',q:'A game, a video call and a music program are all running at the same time, and one core has to do the work for all three. Which upgrade helps most?',why:'each core is a processor. With more cores, the CPU can work on more than one program at the same time.',t:'Work finished',a:34,b:95},
 {k:'store',q:'This computer runs well, but there is no room left to save this year’s photos. Which upgrade helps?',why:'photos are kept in storage. A faster CPU does not give you more room to save files.',t:'Photos saved',a:12,b:90}
];
function slBar(name,cls,val){return `<div class="hw-lane"><b>${name}</b><div class="hw-track"><div class="hw-fill ${cls}" data-w="${val}"></div></div><span>${val}%</span></div>`;}
function sim_lab(area,finish){
  gmOpen(area,{title:'Speed Lab',icon:'⚡',stages:['Read the specification','Upgrade the computer'],lives:3,finish,bot:'⚡'});
  gmBanner('Open the Speed Lab','First read two laptop specifications. Then fix four computers by choosing one upgrade for each and testing it. A wrong answer costs a life.','⚡ Start',()=>{
    gmStage(0);
    const qs=SL_SPECS.flatMap(s=>s.ask.map(x=>({s,x})));
    ddRun(qs.map(({s,x},i)=>nx=>ddAsk({q:`<span class="dd-count">Question ${i+1} of ${qs.length}</span>${x.q}`,panel:`<b>${s.n}</b><table class="hw-spec">${s.rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`,opts:gmShuffle(x.o).map(o=>({label:o,ok:o===x.a})),why:x.why,next:nx,lost:SL_LOST})),()=>slFix(0));
  });
}
function slFix(i){
  if(i>=SL_FIX.length)return gmEnd(gmStars(GM.lives,3),'Every computer is fixed','You read the specifications, and each computer now has the upgrade that solves its problem.');
  const f=SL_FIX[i];gmStage(1);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Computer ${i+1} of ${SL_FIX.length}</span>${f.q}</div><div class="mcq-list dd-opts" id="slOpts">${gmShuffle(SL_UP).map(u=>`<button class="mcq-btn" data-k="${u.k}">${u.label}</button>`).join('')}</div><div class="gm-panel" id="slTest"><b>Test bench</b><p>Choose one upgrade. The test runs when you click it.</p></div>`;
  const bs=[...$('slOpts').querySelectorAll('button')];
  bs.forEach(b=>b.onclick=()=>{
    if(GM.state!=='play')return;GM.state='fb';const ok=b.dataset.k===f.k;
    bs.forEach(x=>{x.disabled=true;if(!ok&&x.dataset.k===f.k)x.classList.add('missed');});b.classList.add(ok?'correct':'wrong');
    $('slTest').innerHTML=`<b>${f.t} in the same time</b><div class="hw-race">${slBar('Before','',f.a)}${slBar('After','gold',ok?f.b:f.a+2)}</div>`;
    ddSee($('slTest'));setTimeout(()=>document.querySelectorAll('.hw-fill').forEach(x=>{x.style.width=x.dataset.w+'%';}),30);
    if(ok){sfx('good');say('Much better! ✅');gmMsg('Right: '+f.why,'correct');}
    else{const out=gmLose();say('The test hardly changed.');gmMsg('That was not the best upgrade for this problem. '+hwCap(f.why),'wrong');if(out)return gmGo('See what happened →',()=>gmEnd(0,SL_LOST[0],SL_LOST[1]));}
    gmGo('Next →',()=>slFix(i+1));
  });
}
const ACT={
title:'Speed Lab',icon:'⚡',
intro:'Three things decide how fast a CPU works. Your mission: read the specifications, choose the upgrade that fixes each slow computer.',
topics:'Clock speed in gigahertz; cache; cores; reading a specification',
ranks:['Lab Director','Senior Tester','Lab Trainee','New Starter — revise and retry'],
next:{href:'activity3.html',label:'Next: Power Cut'},
teach:[
{teaches:['clock'],html:`<div class="teach-card"><h3>⏱️ Clock speed</h3><p><span class="term">Clock speed</span> is how many cycles the CPU does every second. It is measured in <b>gigahertz (GHz)</b>.</p><table class="gm-tbl"><tr><th>Clock speed</th><th>Cycles every second</th></tr><tr><td>1 GHz</td><td>1 billion (one thousand million)</td></tr><tr><td>4 GHz</td><td>4 billion</td></tr></table><p>A higher clock speed means that the CPU carries out more instructions every second, so programs run faster.</p><div class="tip-box">Exam focus: do not just write “it is faster”. Write what is faster: “the CPU carries out more instructions every second”.</div></div>`},
{teaches:['cache','cores'],html:`<div class="teach-card"><h3>📦 Cache and cores</h3><p><span class="term">Cache</span> is a small amount of very fast memory close to the CPU. It stores instructions and data that are used often. It is quicker to search than RAM (the computer’s main memory). A bigger cache holds more, so the CPU makes fewer trips to the RAM.</p><p>A <span class="term">core</span> is a single processor. A CPU with more than one core can work on more than one program at the same time.</p><table class="gm-tbl"><tr><th>Name</th><th>Number of cores</th></tr><tr><td>Dual-core</td><td>2</td></tr><tr><td>Quad-core</td><td>4</td></tr></table><div class="tip-box">Exam focus: when a question asks for the number of cores, write the number. “Dual” got no mark in 2018. The answer was 2.</div></div>`}
],
rounds:[
{title:'Speed Lab',teachAt:[0,1],mode:'sim',sim:'lab',heading:'Read it, then fix it',tip:'Find out what is slowing the computer down before you choose.',tasks:[]},
{title:'Clock, cache or cores?',teachAt:[],variant:'belt',heading:'Which one is it about?',tip:'Clock speed is cycles every second, cache is fast memory, a core is a processor.',
 choices:[{key:'clock',label:'Clock speed'},{key:'cache',label:'Cache'},{key:'cores',label:'Cores'}],tasks:[
 {type:'classify',text:'Measured in gigahertz',answer:'clock',src:'PP 2019 Q5(d)',feedback:'Gigahertz (GHz) measures speed.'},
 {type:'classify',text:'How many cycles the CPU does in one second',answer:'clock',src:'PP 2025 Q13',feedback:'Cycles in one second is a speed.'},
 {type:'classify',text:'3.5 GHz',answer:'clock',src:'Practice, PP 2018 Q5(a)(i)',feedback:'GHz tells you that this is the clock speed.'},
 {type:'classify',text:'4 billion cycles every second',answer:'clock',src:'PP 2021 Q5(c)',feedback:'That is 4 GHz.'},
 {type:'classify',text:'A higher one means more instructions every second',answer:'clock',src:'PP 2021 Q5(d)',feedback:'More cycles every second means more instructions.'},
 {type:'classify',text:'Very fast memory close to the CPU',answer:'cache',src:'PP 2025 Q13',feedback:'Cache is a type of memory.'},
 {type:'classify',text:'Stores instructions that are used often',answer:'cache',src:'PP 2026 Q10',feedback:'The CPU keeps what it uses often close by.'},
 {type:'classify',text:'Quicker to search than RAM',answer:'cache',src:'TB p23',feedback:'Cache is small and close to the CPU.'},
 {type:'classify',text:'6 MB on a laptop’s label, beside the processor',answer:'cache',src:'Practice, PP 2018 Q5(a)(i)',feedback:'Cache is small, so it is measured in megabytes.'},
 {type:'classify',text:'A bigger one means fewer trips to the RAM',answer:'cache',src:'Practice, TB p23',feedback:'It can hold more of what is used often.'},
 {type:'classify',text:'A single processor',answer:'cores',src:'TB p23',feedback:'A core is a processor.'},
 {type:'classify',text:'Quad means that there are four',answer:'cores',src:'TB p23',feedback:'A quad-core CPU has four processors.'},
 {type:'classify',text:'Dual means that there are two',answer:'cores',src:'PP 2018 Q5(a)(i)',feedback:'A dual-core CPU has two processors.'},
 {type:'classify',text:'More of them means the CPU can work on more programs at the same time',answer:'cores',src:'TB p23',feedback:'Each processor can do its own work.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🐌',name:'The Slow Machine'},tip:'Say what is faster.',
 pool:[[[PP.sp2018ai,PP.sp2018aii,PP.sp2021c,PP.sp2021d,PP.sp2022c,PP.sp2025clk,PP.sp2025cache,PP.sp2026b,PP.sp2026cache],6]],tasks:[]}
]};
