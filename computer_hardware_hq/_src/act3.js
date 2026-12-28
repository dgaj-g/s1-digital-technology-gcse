/* Activity 3: Power Cut. RAM, ROM and cache (textbook p25, past papers 2019 to 2026).
   The pupil puts everything where the computer keeps it, then the power goes off and they say what has survived. */
const PC_LOST=['The computer did not recover','Read the lessons about RAM, ROM and cache again, then have another go.'];
const PC_BINS=[{k:'ram',label:'RAM',sub:'What is being used now'},{k:'rom',label:'ROM',sub:'What starts the computer'},{k:'cache',label:'Cache',sub:'What the CPU uses again and again'},{k:'store',label:'Storage',sub:'What is saved but not being used'}];
const PC_ITEMS=[
 {t:'The boot up program',to:'rom',hint:'it runs automatically when the computer is switched on.'},
 {t:'The essay Ella is typing, not saved yet',to:'ram',hint:'Ella is using it now.'},
 {t:'The web browser that is open',to:'ram',hint:'it is a program that is running now.'},
 {t:'An instruction the CPU keeps on using',to:'cache',hint:'the CPU wants it very close because it is used often.'},
 {t:'Last summer’s photos, not open',to:'store',hint:'they are saved, and nobody is using them now.'},
 {t:'A game that is installed but not running',to:'store',hint:'it is saved, and nobody is using it now.'}
];
const PC_AFTER=[
 {t:'The boot up program in ROM',a:0,why:'ROM is non-volatile, so it keeps its contents when the power goes off.'},
 {t:'The essay Ella was typing and had not saved',a:1,why:'it was only in RAM. RAM is volatile, so it loses its contents when the power goes off.'},
 {t:'Last summer’s photos in storage',a:0,why:'storage is non-volatile, so the photos are still there.'},
 {t:'The instructions in the cache',a:1,why:'cache is volatile, just like RAM.'}
];
function sim_powercut(area,finish){
  gmOpen(area,{title:'Power Cut',icon:'🔌',stages:['Before the power cut','After the power cut','Switch it back on'],lives:3,finish,bot:'🔌'});
  gmBanner('A storm is coming','Ella’s computer is on. Put each thing where the computer keeps it. Click something in the tray, then click the place it goes. When everything is placed, press Check. A check with mistakes costs a life.','🔌 Start',()=>{
    gmStage(0);
    hwPlace({q:'Where does the computer keep each of these?',items:PC_ITEMS,bins:PC_BINS,nextLabel:'The lights flicker →',lost:PC_LOST,next:pcCut});
  });
}
function pcCut(){
  gmStage(1);sfx('bad');
  gmBanner('The power goes off','The screen is black and the computer has no electricity. Decide what has been lost and what is still there.','Look inside →',()=>
    ddRun(PC_AFTER.map((x,i)=>nx=>ddAsk({q:`<span class="dd-count">${i+1} of ${PC_AFTER.length}</span><b>${x.t}</b>. What happened when the power went off?`,panel:'',opts:[{label:'It is still there',ok:x.a===0},{label:'It has been lost',ok:x.a===1}],why:x.why,next:nx,lost:PC_LOST})),pcOn));
}
function pcOn(){
  gmStage(2);
  ddRun([
   nx=>ddAsk({q:'<span class="dd-count">1 of 2</span>The power is back and Ella presses the power button. Which type of memory holds the program that starts the computer?',panel:'',opts:gmShuffle([{label:'ROM',ok:true},{label:'RAM',ok:false},{label:'Cache',ok:false}]),why:'ROM holds the boot up program, and it runs automatically when the computer is switched on.',next:nx,lost:PC_LOST}),
   nx=>ddAsk({q:'<span class="dd-count">2 of 2</span>Ella often has many programs open at once, and the computer slows down. What would help?',panel:'',opts:gmShuffle([{label:'More RAM',ok:true},{label:'More ROM',ok:false,why:'ROM only holds what the computer needs to start.'}, {label:'A bigger screen',ok:false}]),why:'with more RAM, more programs can be open at the same time without the computer slowing down.',next:nx,lost:PC_LOST})
  ],()=>gmEnd(gmStars(GM.lives,3),'The computer is running again','You know what is lost in a power cut and what is still there.'));
}
const ACT={
title:'Power Cut',icon:'🔌',
intro:'A storm is about to cut the power to Ella’s computer. Your mission: put everything in the right place, then work out what will be lost.',
topics:'RAM; ROM; cache; volatile and non-volatile',
ranks:['Chief Engineer','Engineer','Trainee Engineer','New Starter — revise and retry'],
next:{href:'activity4.html',label:'Next: The Tech Shop'},
teach:[
{teaches:['ram','cache-volatile','cache'],html:`<div class="teach-card"><h3>💡 RAM: what you are using now</h3><p><span class="term">RAM</span> stands for Random Access Memory. It holds the programs and data that are being used now. The computer can read from RAM and write to it.</p><p>RAM is <span class="term">volatile</span>. That means it loses its contents when the power goes off.</p><p>More RAM means that more programs can be open at the same time without the computer slowing down.</p><p><b>Cache</b> is also volatile. It is a small amount of very fast memory close to the CPU, measured in MB. It holds the instructions and data that are used often, and the CPU looks there before it looks in RAM.</p></div>`},
{teaches:['rom'],html:`<div class="teach-card"><h3>🔒 ROM: what starts the computer</h3><p><span class="term">ROM</span> stands for Read Only Memory. It holds the boot up program, which runs automatically when the computer is switched on.</p><table class="gm-tbl"><tr><th></th><th>RAM</th><th>ROM</th></tr><tr><td><b>What it holds</b></td><td>Programs and data being used now</td><td>The boot up program</td></tr><tr><td><b>Can it be changed?</b></td><td>Yes: read and write</td><td>No: read only</td></tr><tr><td><b>When the power goes off</b></td><td>Volatile: contents are lost</td><td>Non-volatile: contents stay</td></tr></table><p>Storage, such as a hard disk drive, is non-volatile too. It holds files that are not being used now.</p><div class="tip-box">Exam focus: do not mix up volatile and non-volatile. <b>Volatile</b> means that the contents are lost when the power goes off.</div></div>`}
],
rounds:[
{title:'Power Cut',teachAt:[0,1],mode:'sim',sim:'powercut',heading:'What survives?',tip:'Ask: is it being used now, or only saved?',tasks:[]},
{title:'RAM, ROM or cache?',teachAt:[],variant:'pop',heading:'Which type of memory is it?',tip:'RAM is what is being used now, ROM starts the computer, cache is close to the CPU.',
 choices:[{key:'ram',label:'RAM'},{key:'rom',label:'ROM'},{key:'cache',label:'Cache'}],tasks:[
 {type:'classify',text:'Holds the programs you have open now',answer:'ram',src:'PP 2024 Q5(c)',feedback:'RAM holds what is being used now.'},
 {type:'classify',text:'Get more of this to keep more programs open',answer:'ram',src:'TB p25',feedback:'More RAM means that more programs can be open at once.'},
 {type:'classify',text:'Holds an unsaved essay',answer:'ram',src:'Practice, TB p25',feedback:'The essay is being used now and has not been saved.'},
 {type:'classify',text:'Random Access Memory',answer:'ram',src:'TB p25',feedback:'The letters RAM stand for Random Access Memory.'},
 {type:'classify',text:'Can be 8 GB or 16 GB in a laptop',answer:'ram',src:'PP 2019 Q5(a)(i)',feedback:'RAM is measured in gigabytes. Cache is much smaller.'},
 {type:'classify',text:'Holds the boot up program',answer:'rom',src:'PP 2019 Q5(a)(ii)',feedback:'ROM starts the computer.'},
 {type:'classify',text:'Read only: it cannot be changed',answer:'rom',src:'PP 2024 Q5(c)',feedback:'ROM: Read Only Memory.'},
 {type:'classify',text:'Non-volatile memory',answer:'rom',src:'PP 2026 Q7(c)(i)',feedback:'ROM keeps its contents when the power goes off.'},
 {type:'classify',text:'Used first when you switch the computer on',answer:'rom',src:'TB p25',feedback:'The boot up program in ROM runs automatically.'},
 {type:'classify',text:'Its contents are permanent',answer:'rom',src:'PP 2019 Q5(a)(ii)',feedback:'ROM is non-volatile, so its contents stay when the power is off.'},
 {type:'classify',text:'A small amount of very fast memory close to the CPU',answer:'cache',src:'PP 2024 Q5(a)',feedback:'Cache is small, fast and close.'},
 {type:'classify',text:'Stores what the CPU uses again and again',answer:'cache',src:'PP 2026 Q10',feedback:'Cache holds what is used often.'},
 {type:'classify',text:'The CPU looks here before it looks in RAM',answer:'cache',src:'Practice, TB p23',feedback:'Cache is quicker to search than RAM.'},
 {type:'classify',text:'Can be 3 MB or 12 MB in a laptop',answer:'cache',src:'PP 2018 Q5(a)(i)',feedback:'Cache is much smaller than RAM.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'⛈️',name:'The Storm'},tip:'Volatile means that the contents are lost when the power goes off.',
 pool:[[[PP.me2019ai,PP.me2019aii,PP.me2022a,PP.me2024c,PP.me2025ram,PP.me2026ci,PP.me2026cii,PP.sp2025cache],7]],tasks:[]}
]};
