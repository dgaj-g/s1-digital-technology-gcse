/* Activity 1: Name Detective. The parts of the CPU (textbook p22 to p23, past papers 2018 to 2026).
   Idea: the clue is in the name. The pupil finds the clue word in each name, then names the part from its job. */
const ND_LOST=['The case is not solved yet','Read the lessons about the CPU again, then have another go.'];
const ND_CASES=[
 {job:'Counts which instruction is next.',words:['Program','counter'],clue:1,why:'a <b>counter</b> counts. The program counter counts which instruction is next.'},
 {job:'Holds where to look in memory.',words:['Memory','address','register'],clue:1,why:'an <b>address</b> tells you where to look. This register holds the address in memory.'},
 {job:'Holds data going to or coming from memory.',words:['Memory','data','register'],clue:1,why:'<b>data</b> goes to memory and comes back from it, and this register holds it.'},
 {job:'Does sums and compares values.',words:['Arithmetic','logic','unit'],clue:0,also:1,why:'<b>arithmetic</b> means sums and <b>logic</b> means comparing values.'},
 {job:'Is in charge of fetch, decode and execute.',words:['Control','unit'],clue:0,why:'to <b>control</b> something is to be in charge of it.'}
];
const ND_NAMES=['Program counter','Memory address register','Memory data register','Instruction address register','Arithmetic logic unit','Control unit'];
const ND_WHO=[
 {q:'I hold the instruction that is being carried out now.',a:3,why:'the instruction address register holds the current instruction. Be careful: the clue here is the word instruction, not the word address.'},
 {q:'I hold the address of the next instruction to be fetched.',a:0,why:'the program counter keeps track of which instruction is next.'},
 {q:'I work out 7 + 5.',a:4,why:'7 + 5 is arithmetic, so the arithmetic logic unit does it.'},
 {q:'I hold data that has just come from memory.',a:2,why:'the memory data register holds data going to or from memory.'},
 {q:'I fetch and decode each instruction.',a:5,why:'the control unit is in charge of fetch, decode and execute.'}
];
function ndOpts(a){return gmShuffle([a,...gmShuffle(ND_NAMES.map((_,i)=>i).filter(i=>i!==a&&!(a===0&&(i===1||i===3)))).slice(0,3)]).map(i=>({label:ND_NAMES[i],ok:i===a}));}
function sim_detective(area,finish){
  gmOpen(area,{title:'Name Detective',icon:'🔎',stages:['Find the clue word','Name the part'],lives:3,finish,bot:'🔎'});
  gmBanner('Five names, five clues','Each part of the CPU has a clue to its job in its name. Read the job, then click the word in the name that gives it away. A wrong answer costs a life.','🔎 Start',()=>ndClue(0));
}
function ndClue(i){
  if(i>=ND_CASES.length)return gmBanner('Now name the part','This time you get the job and you choose the name. Look for the clue word in each name.','Start →',ndWho);
  const c=ND_CASES[i];gmStage(0);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Name ${i+1} of ${ND_CASES.length}</span>This part has one job: <b>${c.job}</b><br>Click the word in its name that is the clue.</div><div class="hw-name">${c.words.map((w,k)=>`<button class="hw-word" data-k="${k}">${w}</button>`).join('')}</div>`;
  const bs=[...document.querySelectorAll('.hw-word')];
  bs.forEach(b=>b.onclick=()=>{
    if(GM.state!=='play')return;GM.state='fb';
    const k=+b.dataset.k,ok=k===c.clue||k===c.also;
    bs.forEach((x,n)=>{x.disabled=true;if(n===c.clue||n===c.also)x.classList.add('clue');});
    if(ok){sfx('good');say('Yes! ✅');gmMsg('Right: '+c.why,'correct');}
    else{b.classList.add('no');const out=gmLose();say('Look again at the job.');gmMsg('Not that word. '+hwCap(c.why),'wrong');if(out)return gmGo('See what happened →',()=>gmEnd(0,ND_LOST[0],ND_LOST[1]));}
    gmGo('Next →',()=>ndClue(i+1));
  });
}
function ndWho(){
  gmStage(1);
  ddRun(gmShuffle(ND_WHO).map((w,i)=>nx=>ddAsk({q:`<span class="dd-count">Job ${i+1} of ${ND_WHO.length}</span>“${w.q}” Which part of the CPU is speaking?`,panel:'',opts:ndOpts(w.a),why:w.why,next:nx,lost:ND_LOST})),
    ()=>gmEnd(gmStars(GM.lives,3),'Case solved','You have been through every name and every job in the CPU.'));
}
/* second mini-game: the pupil is the control unit for the sum 7 + 5 */
const CY_LOST=['The calculator stopped','Read the lesson about fetch, decode and execute again, then have another go.'];
const CY=[
 {q:'You typed 7 + 5 on a phone calculator and pressed equals. The program is waiting in memory. What does the CPU do first?',a:'Fetch',why:'the CPU has to get the instruction from memory before it can do anything with it.'},
 {q:'The CPU now has the instruction “Add 7 and 5”. What does it do next?',a:'Decode',why:'the CPU works out what the instruction means.'},
 {q:'The CPU knows that it has to add 7 and 5. What does it do next?',a:'Execute',why:'execute means do it. The arithmetic logic unit adds 7 and 5 and gets 12.'},
 {q:'The sum is done. The next instruction is “Show the answer”. What does the CPU do now?',a:'Fetch',why:'the cycle starts again. The CPU fetches the next instruction from memory.'},
 {q:'The CPU has fetched “Show the answer” and has worked out what it means. What does it do now?',a:'Execute',why:'it has been fetched and decoded, so now the CPU does it. The screen shows 12.'}
];
function sim_cycle(area,finish){
  gmOpen(area,{title:'Run the calculator',icon:'🧮',stages:['Fetch, decode, execute'],lives:3,finish,bot:'🧮'});
  gmBanner('You are the control unit','A phone calculator is about to work out 7 + 5. Tell the CPU what to do at each point: fetch, decode or execute. A wrong answer costs a life.','🧮 Start',()=>{
    gmStage(0);
    ddRun(CY.map((c,i)=>nx=>ddAsk({q:`<span class="dd-count">${i+1} of ${CY.length}</span>${c.q}`,panel:`<div class="hw-calc"><div class="hw-screen">7 + 5 =</div><div class="hw-cap">The calculator screen</div></div>`,opts:['Fetch','Decode','Execute'].map(o=>({label:o,ok:o===c.a})),why:c.why,next:nx,lost:CY_LOST})),
      ()=>gmEnd(gmStars(GM.lives,3),'The screen shows 12','You ran the fetch-execute cycle: fetch, decode, execute, then back to fetch.'));
  });
}
const ACT={
title:'Name Detective',icon:'🔎',
intro:'Every part of the CPU has a clue to its job in its name. Your mission: find the clues, run a calculator and match each part to its job.',
topics:'What the CPU does; fetch, decode and execute; the control unit, ALU and immediate access store; the registers',
ranks:['Chief Detective','Detective','Trainee Detective','New Starter — revise and retry'],
next:{href:'activity2.html',label:'Next: Speed Lab'},
teach:[
{teaches:['cpu','cycle'],html:`<div class="teach-card"><h3>🧠 The CPU</h3><p><span class="term">CPU</span> stands for <b>Central Processing Unit</b>. It is often called the brain of the computer. It processes data and instructions, and it manages what the computer does.</p><p>A program is a sequence of instructions. The CPU does the same three things with each one:</p><table class="gm-tbl"><tr><th>Step</th><th>What happens</th></tr><tr><td><b>Fetch</b></td><td>Get the next instruction from memory.</td></tr><tr><td><b>Decode</b></td><td>Work out what it means.</td></tr><tr><td><b>Execute</b></td><td>Do it.</td></tr></table><p>Then it goes back to fetch. This is the <span class="term">fetch-execute cycle</span>.</p></div>`},
{teaches:['cu','alu','ias'],html:`<div class="teach-card"><h3>🏢 Three main parts of the CPU</h3><table class="gm-tbl"><tr><th>Part</th><th>Its job</th></tr><tr><td><b>Control unit</b></td><td>Is in charge of fetch, decode and execute.</td></tr><tr><td><b>Arithmetic logic unit (ALU)</b></td><td>Does sums (arithmetic) and compares values (logic), for example “is 7 greater than 5?”</td></tr><tr><td><b>Immediate access store (IAS)</b></td><td>Stores programs and data temporarily while they are being used. The CPU can get into it immediately.</td></tr></table><div class="tip-box">Exam focus: write “Immediate Access Store”. The word “Storage” was not accepted.</div></div>`},
{teaches:['register','pc','mar','mdr','iar','clock-given','cache-given'],html:`<div class="teach-card"><h3>🔎 The registers</h3><p>A <span class="term">register</span> is a tiny, very fast store inside the CPU. It holds one thing for a short time.</p><table class="gm-tbl"><tr><th>Register</th><th>What it holds</th></tr><tr><td>Program <b>counter</b></td><td>The address of the next instruction. It counts which one is next.</td></tr><tr><td>Memory <b>address</b> register</td><td>Where to look in memory.</td></tr><tr><td>Memory <b>data</b> register</td><td>Data going to memory or coming from it.</td></tr><tr><td><b>Instruction</b> address register</td><td>The instruction being carried out now.</td></tr></table><p>Two more words appear beside these in exam questions. <b>Clock speed</b> is how fast the CPU works, in gigahertz. <b>Cache</b> is a small amount of very fast memory close to the CPU. You will use both in Speed Lab.</p><div class="tip-box">Exam focus: the clue is in the name. The one to be careful with is the instruction address register. It holds an instruction, not an address.</div></div>`}
],
rounds:[
{title:'Find the clue',teachAt:[0,1,2],mode:'sim',sim:'detective',heading:'What does each name tell you?',tip:'Look for the word that matches the job.',tasks:[]},
{title:'Run the calculator',teachAt:[],mode:'sim',sim:'cycle',heading:'Fetch, decode or execute?',tip:'Fetch gets it, decode works out what it means, execute does it.',tasks:[]},
{title:'Which part?',teachAt:[],variant:'fall',heading:'Which part of the CPU is it?',tip:'Control is in charge, arithmetic logic does sums and compares, and the store holds things.',
 choices:[{key:'cu',label:'Control unit'},{key:'alu',label:'Arithmetic logic unit'},{key:'ias',label:'Immediate access store'}],tasks:[
 {type:'classify',text:'Works out 7 + 5',answer:'alu',src:'Practice, TB p22',feedback:'Adding is arithmetic.'},
 {type:'classify',text:'Checks if 7 is greater than 5',answer:'alu',src:'PP 2022 Q4',feedback:'Comparing two values is logic.'},
 {type:'classify',text:'Takes 3 away from 10',answer:'alu',src:'Practice, TB p22',feedback:'Subtracting is arithmetic.'},
 {type:'classify',text:'Checks if two passwords are equal',answer:'alu',src:'Practice, PP 2022 Q4',feedback:'Comparing two values is logic.'},
 {type:'classify',text:'Carries out calculations and comparisons',answer:'alu',src:'PP 2024 Q5(a)',feedback:'Calculations are arithmetic and comparisons are logic.'},
 {type:'classify',text:'Fetches the next instruction',answer:'cu',src:'PP 2019 Q5(c)(ii)',feedback:'The control unit is in charge of fetching.'},
 {type:'classify',text:'Decodes an instruction',answer:'cu',src:'PP 2024 Q5(a)',feedback:'The control unit is in charge of decoding.'},
 {type:'classify',text:'Manages how instructions are carried out',answer:'cu',src:'PP 2019 Q5(c)(ii)',feedback:'To manage is to be in charge.'},
 {type:'classify',text:'Is in charge of the fetch-execute cycle',answer:'cu',src:'PP 2025 Q13',feedback:'To control is to be in charge.'},
 {type:'classify',text:'Decides which instruction to carry out next',answer:'cu',src:'PP 2019 Q5(c)(ii)',feedback:'The control unit is in charge, so it decides what happens next.'},
 {type:'classify',text:'Holds a program while it is being used',answer:'ias',src:'PP 2022 Q4',feedback:'The immediate access store holds programs and data while they are being used.'},
 {type:'classify',text:'Holds data temporarily while it is being used',answer:'ias',src:'PP 2022 Q4',feedback:'The immediate access store holds programs and data while they are being used.'},
 {type:'classify',text:'A store that the CPU can get into immediately',answer:'ias',src:'TB p22',feedback:'Immediate access means it can be used straight away.'},
 {type:'classify',text:'Where instructions wait to be fetched',answer:'ias',src:'Practice, TB p22',feedback:'Instructions are fetched from the store.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🕵️',name:'The Name Thief'},tip:'Find the clue in the name before you answer.',
 pool:[[[PP.cp2019ci,PP.cp2021a,PP.cp2024d,PP.cp2019cii,PP.cp2019d,PP.cp2021b,PP.cp2018q12,PP.cp2022alu,PP.cp2022ias,PP.cp2024a,PP.cp2024b,PP.cp2025a,PP.cp2025b,PP.cp2025cu,PP.cp2026c,PP.cp2026a,PP.cp2026reg],7]],tasks:[]}
]};
