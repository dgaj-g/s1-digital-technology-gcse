/* Activity 4: The Tech Shop. Input and output devices (textbook p23 and p24, past papers 2021 to 2026).
   Each customer has a budget and two jobs. The pupil buys two devices, sees what happens when they are used,
   then defends one choice and is honest about the other. */
const TS_LOST=['The shop has closed early','Too many customers went home unhappy. Read the lessons again, then open the shop again.'];
const TS_DEV={
 mouse:{n:'Mouse',img:'mouse',p:15,does:'A mouse moves a pointer on the screen and selects things.'},
 speakers:{n:'Speakers',img:'speakers',p:25,does:'Speakers play sound.'},
 mic:{n:'Microphone',img:'mic',p:40,does:'A microphone puts sound into the computer.'},
 laser:{n:'Laser printer',img:'laser',p:160,does:'A laser printer prints pages.'},
 digi:{n:'Graphics digitiser',img:'tablet',p:180,does:'A graphics digitiser puts drawings into the computer.'},
 touch:{n:'Touch screen',img:'kiosk',p:220,does:'A touch screen lets people choose by touching what they see.'},
 p3d:{n:'3D printer',img:'printer3d',p:400,does:'A 3D printer builds a solid object.'}
};
const TS_CUST=[
 {n:'Bridie, who is starting a podcast',b:220,
  jobs:[{t:'Put her voice into the computer',ok:'mic',bad:'Bridie’s voice did not get into the computer, so there is no podcast.'},
        {t:'Print 500 copies of a leaflet, quickly',ok:'laser',bad:'Bridie has no leaflets to give out.'}],
  good:{d:'laser',opts:[['It prints large numbers of pages faster than an ink jet printer.',1],['It is faster.',0,'Say what is faster, and faster than what.'],['It can print a solid object, one thin layer at a time.',0,'that is a 3D printer.']],why:'a laser printer is faster in bulk than an ink jet printer, and the quality is high.'},
  honest:{d:'mic',opts:[['Background noise is picked up and can spoil the recording.',1],['She has to type every word before the computer can hear it.',0],['It only works when it is moved around on a flat surface.',0,'that is a mouse.']],why:'a microphone picks up every sound in the room. Sound files also need more storage than text files.'}},
 {n:'Frank, who is using a computer for the first time',b:50,
  jobs:[{t:'Choose menus and icons on the screen',ok:'mouse',bad:'Frank still cannot choose anything on the screen.'},
        {t:'Hear his granddaughter on a video call',ok:'speakers',bad:'Frank can see his granddaughter but he cannot hear her.'}],
  good:{d:'mouse',opts:[['It is easy to use and needs little or no training.',1],['It is the best device that the shop has for a person like him.',0,'Say what makes it good for a beginner.'],['It lets the computer accept the sound of his voice.',0,'that is a microphone.']],why:'a mouse is easy to use and needs little or no training, so it suits a beginner.'},
  honest:{d:'speakers',opts:[['The sound can distract other people in the room.',1],['They only work in the dark.',0],['They get dirty quickly because people touch them.',0,'that is a touch screen.']],why:'everybody in the room hears speakers. They also take up more desk space than headphones.'}},
 {n:'Rosa, who designs toys',b:600,
  jobs:[{t:'Draw detailed designs by hand on the computer',ok:'digi',bad:'Rosa cannot draw the fine detail in her designs.'},
        {t:'Make a plastic model of a new toy to test',ok:'p3d',bad:'Rosa has no model to hold and test.'}],
  good:{d:'digi',opts:[['It is more natural to draw with a stylus than with a mouse.',1],['It is good for drawing all sorts of pictures on a computer.',0,'Say why it is better than a mouse for drawing.'],['It costs less to buy than a mouse, so she saves some money.',0,'a graphics digitiser costs more than a mouse.']],why:'drawing with a stylus is more natural than drawing with a mouse, and it is more accurate.'},
  honest:{d:'p3d',opts:[['It is not a cheap way to make thousands of toys.',1],['It can only print on paper.',0],['It cannot use plastic.',0,'it can use plastic, metal and ceramic.']],why:'a 3D printer is good for one prototype, but it is not economical for large-scale manufacturing.'}},
 {n:'The town museum',b:260,
  jobs:[{t:'Let visitors choose an exhibit by touching its picture',ok:'touch',bad:'Visitors touch the picture and nothing happens.'},
        {t:'Tell a blind visitor about the exhibit',ok:'speakers',bad:'The blind visitor cannot find out about the exhibit.'}],
  good:{d:'touch',opts:[['Visitors need very little computer skill to use it.',1],['It is a modern device that looks good in a museum.',0,'Say how it helps the visitors.'],['It never needs to be cleaned, even with many visitors.',0,'a touch screen gets dirty quickly.']],why:'people need very little computer skill to touch a picture, and it is quicker than typing on a keyboard.'},
  honest:{d:'touch',opts:[['The screen gets dirty quickly.',1],['Visitors have to learn hot keys (keyboard shortcuts).',0],['It needs a stylus and a flat pad.',0,'that is a graphics digitiser.']],why:'many people touch the screen, so it gets dirty quickly. There is also a limited number of options on the screen.'}}
];
function sim_techshop(area,finish){
  gmOpen(area,{title:'The Tech Shop',icon:'🛒',stages:['Bridie','Frank','Rosa','The museum'],lives:4,finish,bot:'🛒'});
  gmBanner('The shop is open','Four customers are coming in. Each one has two jobs to do and a budget. Sell them the right two devices without going over the budget. Then explain your choice. A wrong device or a weak reason costs a life.','🛒 Open the shop',()=>tsShop(0));
}
function tsShop(i){
  if(i>=TS_CUST.length)return gmEnd(gmStars(GM.lives,GM.maxLives),'All four customers are happy','They can do both of their jobs, and you were honest about the disadvantages.');
  gmStage(i);GM.state='play';gmMsg('');
  const c=TS_CUST[i],buy=[null,null],done=[false,false],order=gmShuffle(Object.keys(TS_DEV));let on=0;
  const draw=()=>{
    const sum=buy.reduce((a,k)=>a+(k?TS_DEV[k].p:0),0),over=sum>c.b;
    $('gmMain').innerHTML=`<div class="gm-q"><b>${c.n}</b>. Budget: £${c.b}. Click a job, then click the device that does it. Do both jobs, then click Sell these two devices.</div>
<div class="hw-jobs">${c.jobs.map((j,k)=>`<button class="hw-job${on===k&&!done[k]?' on':''}" data-j="${k}"${done[k]?' disabled':''}><b>Job ${k+1}: ${j.t}</b><span>${buy[k]?`${done[k]?'✅ ':''}${TS_DEV[buy[k]].n}, £${TS_DEV[buy[k]].p}`:'No device yet'}</span></button>`).join('')}</div>
<div class="hw-shop">${order.map(k=>`<button class="hw-dev${buy.includes(k)?' sel':''}" data-d="${k}"><img src="img/${TS_DEV[k].img}.jpg" alt=""><b>${TS_DEV[k].n}</b><span>£${TS_DEV[k].p}</span></button>`).join('')}</div>
<div class="hw-money${over?' over':''}">Total: £${sum} of £${c.b}${over?`. That is £${sum-c.b} over the budget, so choose something else.`:''}</div>
<div class="btn-row-sm"><button class="btn btn-success" id="tsBuy"${over||buy.includes(null)?' disabled':''}>Sell these two devices</button></div>`;
    document.querySelectorAll('.hw-job').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;on=+b.dataset.j;draw();});
    document.querySelectorAll('.hw-dev').forEach(b=>b.onclick=()=>{
      if(GM.state!=='play')return;const k=b.dataset.d;gmMsg('');sfx('tick');
      if(buy[on]===k)buy[on]=null;
      else{const o=1-on;if(buy[o]===k){if(done[o])return gmMsg(`You have already used the ${hwLow(TS_DEV[k].n)} for the other job. Choose a different device.`,'part');buy[o]=null;}
        buy[on]=k;if(!buy[o]&&!done[o])on=o;}
      draw();});
    $('tsBuy').onclick=()=>{
      if(GM.state!=='play')return;
      const bad=[0,1].filter(k=>buy[k]!==c.jobs[k].ok);[0,1].forEach(k=>{done[k]=!bad.includes(k);});
      if(!bad.length){draw();GM.state='fb';$('tsBuy').remove();sfx('good');say('Sold! ✅');gmMsg(`Right: both jobs are done, for £${sum}.`,'correct');return gmGo('Explain your choice →',()=>tsWhy(i));}
      const txt=bad.map(k=>`<b>${c.jobs[k].bad}</b> ${TS_DEV[buy[k]].does}`).join('<br>');
      const out=gmLose();bad.forEach(k=>{buy[k]=null;});on=bad[0];say('That did not work.');draw();
      gmMsg(txt+(out?'':'<br>Choose again.'),'wrong');
      if(out){GM.state='fb';$('tsBuy').remove();gmGo('See what happened →',()=>gmEnd(0,TS_LOST[0],TS_LOST[1]));}
    };
  };
  draw();
}
function tsWhy(i){
  const c=TS_CUST[i],who=c.n.split(',')[0].replace(/^The /,'the ');
  const q=(o,ask,n)=>nx=>ddAsk({q:`<span class="dd-count">${n} of 2</span>${ask}`,panel:`<img class="hw-pic" src="img/${TS_DEV[o.d].img}.jpg" alt="${TS_DEV[o.d].n}">`,row:false,
    opts:gmShuffle(o.opts.map(x=>({label:x[0],ok:!!x[1],why:x[2]}))),why:o.why,next:nx,nextLabel:n===2?(i<TS_CUST.length-1?'Next customer →':'Finish →'):'Next →',lost:TS_LOST});
  const nm=k=>hwLow(TS_DEV[k].n),are=k=>k==='speakers'?'are':'is';
  ddRun([q(c.good,`Why ${are(c.good.d)} the <b>${nm(c.good.d)}</b> a good choice for ${who}?`,1),
         q(c.honest,`Be honest with ${who}. What is a disadvantage of the <b>${nm(c.honest.d)}</b>?`,2)],()=>tsShop(i+1));
}
const ACT={
title:'The Tech Shop',icon:'🛒',
intro:'You are in charge of a shop that sells input and output devices. Your mission: sell each customer the right two devices, stay inside the budget and give a good reason.',
topics:'Microphone; mouse; graphics digitiser; touch screen; speakers; laser printer; 3D printer',
ranks:['Shop Owner','Shop Manager','Shop Assistant','New Starter — revise and retry'],
next:{href:'activity5.html',label:'Next: Storage Rescue'},
teach:[
{teaches:['in-out','mic','mouse','digitiser','touch'],html:`<div class="teach-card"><h3>⌨️ Input devices put data into the computer</h3><table class="gm-tbl"><tr><th>Device</th><th>Advantage</th><th>Disadvantage</th></tr><tr><td><b>Microphone</b>: accepts sound</td><td>Speaking is faster than typing, and your hands are free</td><td>Background noise makes it hard to recognise words</td></tr><tr><td><b>Mouse</b>: moves a pointer and selects</td><td>Easy to use, with little or no training</td><td>Slower than hot keys (keyboard shortcuts) for an experienced user</td></tr><tr><td><b>Graphics digitiser</b>: a flat pad and a stylus for drawing</td><td>More natural and more accurate to draw with than a mouse</td><td>Costs more than a mouse</td></tr><tr><td><b>Touch screen</b>: choose by touching</td><td>Very little computer skill needed</td><td>Gets dirty quickly</td></tr></table></div>`},
{teaches:['speaker','laser','3d'],html:`<div class="teach-card"><h3>🖨️ Output devices get information out of the computer</h3><table class="gm-tbl"><tr><th>Device</th><th>Advantage</th><th>Disadvantage</th></tr><tr><td><b>Speakers</b>: play sound</td><td>Useful for people who are visually impaired</td><td>Can distract other people</td></tr><tr><td><b>Laser printer</b>: uses a laser and toner (powdered ink) to print pages</td><td>Faster than an ink jet for a large number of pages, and high quality</td><td>Colour laser printers are expensive</td></tr><tr><td><b>3D printer</b>: builds a solid object one layer at a time</td><td>Makes a prototype much faster than other methods, and can use different materials</td><td>Not economical for making thousands</td></tr></table><div class="tip-box">Exam focus: a microphone is an input device and speakers are an output device. A touch screen can do both: it shows information, and you choose by touching it.</div></div>`}
],
rounds:[
{title:'The Tech Shop',teachAt:[0,1],mode:'sim',sim:'techshop',heading:'Four customers, four budgets',tip:'Read the job first. Does it put something in, or get something out?',tasks:[]},
{title:'Input or output?',teachAt:[],variant:'fall',heading:'Does it put data in, or get information out?',tip:'Input goes into the computer. Output comes out of the computer.',
 choices:[{key:'in',label:'Input'},{key:'out',label:'Output'}],tasks:[
 {type:'classify',text:'Microphone',answer:'in',src:'PP 2023 Q5(e)',feedback:'A microphone puts sound into the computer.'},
 {type:'classify',text:'Mouse',answer:'in',src:'PP 2024 Q9(a)',feedback:'A mouse tells the computer what you want to select.'},
 {type:'classify',text:'Keyboard',answer:'in',src:'PP 2024 Q9(a)',feedback:'A keyboard puts text into the computer.'},
 {type:'classify',text:'Graphics digitiser',answer:'in',src:'TB p24',feedback:'It puts drawings into the computer.'},
 {type:'classify',text:'Touching a picture on a touch screen',answer:'in',src:'TB p24',feedback:'Your touch tells the computer what you have chosen.'},
 {type:'classify',text:'Joystick for a game',answer:'in',src:'Practice, TB p23',feedback:'It tells the game how you want to move.'},
 {type:'classify',text:'Speaking so that the computer types your words',answer:'in',src:'TB p23',feedback:'Your voice goes into the computer.'},
 {type:'classify',text:'Speakers',answer:'out',src:'TB p24',feedback:'Sound comes out of speakers.'},
 {type:'classify',text:'Laser printer',answer:'out',src:'PP 2021 Q7(a)',feedback:'Printed pages come out.'},
 {type:'classify',text:'3D printer',answer:'out',src:'PP 2022 Q5(a)(i)',feedback:'A solid object comes out.'},
 {type:'classify',text:'Monitor',answer:'out',src:'PP 2024 Q1(h)',feedback:'A monitor shows information to you.'},
 {type:'classify',text:'Headphones',answer:'out',src:'Practice, TB p24',feedback:'Sound comes out of headphones.'},
 {type:'classify',text:'A plastic model made from a computer design',answer:'out',src:'TB p24',feedback:'The model comes out of a 3D printer.'},
 {type:'classify',text:'A printed school report',answer:'out',src:'Practice, TB p24',feedback:'The report comes out on paper.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🕵️',name:'The Mystery Shopper'},tip:'Give a reason that fits this device, not one that fits any device.',
 pool:[[[PP.io2021a,PP.io2022ai,PP.io2022aii,PP.io2022c,PP.io2023e,PP.io2024h,PP.io2024g,PP.io2025c,PP.io2026laser],7]],tasks:[]}
]};
