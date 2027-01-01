/* Law, Work and Health HQ, activity 5: Set the Desk.
   Sim 1: set up one desk so that it fits the worker. Sim 2: inspect a whole office. */
const IN_LOST=['The office stays closed','Read the lessons about health and safety again, then have another go.'];
const SD_LOST=['That desk still hurts','Read the lessons about health and safety again, then have another go.'];
const SD_DIALS=[
  {k:'seat',n:'Seat height',v:['Lowest','Low','Middle','High','Highest'],at:4},
  {k:'back',n:'Backrest',v:['Tipped far back','Upright','Pushed out of reach'],at:2},
  {k:'scr',n:'Screen height',v:['Lowest','Low','Middle','High','Highest'],at:1},
  {k:'lit',n:'Screen brightness',v:['Very dull','Medium','Very bright'],at:2},
  {k:'way',n:'Which way the screen faces',v:['Towards the window','Side-on to the window'],at:0}];
const SD_SAY={
  seat:s=>s.seat===2?'Her feet are flat on the floor.':s.seat>2?'Her feet hang above the floor.':'Her knees are pushed up high.',
  back:s=>['She lies back and has to stretch to reach the keys.','Her back is straight, and the chair supports it.','She leans forward, and nothing supports her back.'][s.back],
  scr:s=>s.scr===s.seat?'The screen is level with her eyes.':s.scr<s.seat?'She bends her neck down to see the screen.':'She tips her head back to see the screen.',
  lit:s=>['She has to screw up her eyes to read the words.','The screen is about as bright as the room.','The screen is much brighter than the room.'][s.lit],
  way:s=>['The sun shines on the screen and hides some of the words.','No sun shines on the screen.'][s.way]};
const SD_FIX=[
  {k:'seat',ok:s=>s.seat===2,why:'Both feet should be flat on the floor.',how:s=>s.seat>2?'Press the minus button to bring the seat down.':'Press the plus button to bring the seat up.'},
  {k:'back',ok:s=>s.back===1,why:'The backrest should support a straight back.',how:()=>'Change the backrest to Upright.'},
  {k:'scr',ok:s=>s.scr===s.seat,why:'The screen should be level with her eyes, so that her neck is not bent.',how:s=>s.scr<s.seat?'Press the plus button to bring the screen up.':'Press the minus button to bring the screen down.'},
  {k:'lit',ok:s=>s.lit===1,why:'The brightness should suit the room, so that her eyes do not get tired.',how:()=>'Change the brightness to Medium.'},
  {k:'way',ok:s=>s.way===1,why:'Light shining off the screen is glare. It makes the words hard to read.',how:()=>'Turn the screen side-on to the window.'}];
const SD_SEEN=[
  {t:'Cables lie across the floor where people walk.',bad:1,tell:'Somebody could trip over the cables.'},
  {t:'A full cup of tea stands beside a computer.',bad:1,tell:'The tea could spill on the computer. Water and electricity are dangerous together.'},
  {t:'The case of one plug is cracked open.',bad:1,tell:'A person who touches a broken plug could get an electric shock.'},
  {t:'One chair has lost its backrest.',bad:1,tell:'Nothing supports the worker’s back, so the worker could get back strain.'},
  {t:'The blinds are closed on the sunny side.',tell:'The blinds keep the sun off the screens and cut down glare.'},
  {t:'A carbon dioxide fire extinguisher hangs beside the door.',tell:'This is the right kind of extinguisher for an electrical fire.'},
  {t:'The lights are bright enough to read a letter.',tell:'Good lighting helps to prevent eye strain.'},
  {t:'Every desk has room for a worker to stretch.',tell:'Room to stretch helps workers to change position.'}];
function sim_desk(area,finish){
  gmOpen(area,{title:'Set the Desk',icon:'🪑',stages:['The desk','The pain','The keyboard','The breaks'],lives:4,finish,bot:'👩'});
  const one=()=>{gmStage(0);gmMsg('');GM.state='play';let slip=false;const s={};SD_DIALS.forEach(d=>s[d.k]=d.at);
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Job 1 of 4</span> Change all five settings so that the desk fits Colette. Read what happens to her each time.</div>
<div class="sd-wrap"><div class="sd-dials">${SD_DIALS.map(d=>`<div class="sd-dial" data-k="${d.k}"><b>${d.n}</b><div class="sd-set"><button data-d="-1" aria-label="${d.n}: back one">−</button><span class="sd-val"></span><button data-d="1" aria-label="${d.n}: on one">+</button></div><p class="sd-say" aria-live="polite"></p></div>`).join('')}</div>
<div class="sd-side"><img src="img/chair.jpg" alt="An office chair with levers under the seat"><div class="btn-row-sm" id="sdRow"><button class="btn btn-success" id="sdGo">Check</button><button class="btn btn-ghost" id="sdHelp">Stuck? Show me</button></div></div></div>`;
    const el=k=>document.querySelector(`.sd-dial[data-k="${k}"]`),clear=()=>document.querySelectorAll('.sd-dial').forEach(x=>x.classList.remove('fd-look','bad'));
    const paint=()=>SD_DIALS.forEach(d=>{const e=el(d.k);e.querySelector('.sd-val').textContent=d.v[s[d.k]];e.querySelector('.sd-say').textContent=SD_SAY[d.k](s);e.querySelector('[data-d="-1"]').disabled=s[d.k]===0;e.querySelector('[data-d="1"]').disabled=s[d.k]===d.v.length-1;});
    document.querySelectorAll('.sd-set button').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;clear();s[b.closest('.sd-dial').dataset.k]+=+b.dataset.d;sfx('tick');paint();});
    paint();
    $('sdGo').onclick=()=>{if(GM.state!=='play')return;clear();const f=SD_FIX.find(x=>!x.ok(s));
      if(!f){GM.state='fb';sfx('good');$('sdRow').remove();document.querySelectorAll('.sd-dial').forEach(x=>{x.classList.add('ok');x.querySelectorAll('button').forEach(b=>b.disabled=true);});
        gmMsg('Right. Colette’s feet are flat, her back is straight and the screen is at eye level. This is <b>good posture</b>, and it helps to prevent back strain. The changes to the screen help to prevent eye strain.','correct');
        return gmGo('Next: the pain →',two);}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      el(f.k).classList.add('bad');gmMsg(`Look at the red box. ${SD_SAY[f.k](s)} ${f.why}`,'wrong');
      if(out){GM.state='fb';$('sdRow').remove();return gmGo('See what happened →',()=>gmEnd(0,SD_LOST[0],SD_LOST[1]));}};
    $('sdHelp').onclick=()=>{if(GM.state!=='play')return;clear();const f=SD_FIX.find(x=>!x.ok(s));
      if(!f)return gmMsg('All five settings suit Colette. Press Check.','part');
      el(f.k).classList.add('fd-look');ddSee(el(f.k));gmMsg(`Look at the gold outline. ${f.why} ${f.how(s)}`,'part');};};
  const two=()=>{gmStage(1);hwPlace({
    q:'<span class="dd-count">Job 2 of 4</span> Six people in other offices did not set up their desks. Which problem does each person have?',
    items:[
      {t:'Packie’s wrists hurt after typing all day',to:'rsi',hint:'Typing makes the same small movement again and again.'},
      {t:'Dervla’s thumb aches from clicking a mouse for hours',to:'rsi',hint:'Clicking is the same small movement again and again.'},
      {t:'Lorna has sore eyes and blurred vision',to:'eye',hint:'Which part of the body is sore?'},
      {t:'Ronan gets a headache when the sun hits his screen',to:'eye',hint:'Sun on a screen is glare. Which part of the body has to work harder?'},
      {t:'Tina sits bent over a low desk, and now it hurts to stand up straight',to:'back',hint:'Tina sits in a bad position. What does poor posture cause?'},
      {t:'Hugh’s seat has no backrest, and he aches above the hips',to:'back',hint:'Nothing supports Hugh when he sits.'}],
    bins:[{k:'rsi',label:'RSI',sub:'Repetitive strain injury'},{k:'eye',label:'Eye strain',sub:'Tired, sore eyes'},{k:'back',label:'Back strain',sub:'Pain in the back'}],
    lost:SD_LOST,done:'the same movement again and again causes RSI, glare can cause eye strain, and poor posture causes back strain.',nextLabel:'Next: the keyboard →',next:three});};
  const three=()=>{gmStage(2);ddAsk({
    q:'<span class="dd-count">Job 3 of 4</span> Colette types orders all day. The shop buys her this <b>ergonomic</b> keyboard. Why does it help her?',
    panel:'<img class="sd-key" src="img/ergokey.jpg" alt="A curved keyboard, split into two halves">',
    opts:gmShuffle([
      {label:'It is shaped to fit her hands, so it helps to prevent RSI.',ok:1},
      {label:'It is brighter than other keyboards, so it helps to prevent eye strain.',ok:0,why:'Ergonomic means shaped to fit the body. This keyboard is no brighter than other keyboards.'},
      {label:'It types the orders by itself, so she does not need breaks.',ok:0,why:'Colette still types every order, so she still needs regular breaks.'},
      {label:'It lifts the screen to eye level, so it helps to prevent back strain.',ok:0,why:'A keyboard does not move the screen. Look at the shape of the keyboard.'}]),
    why:'ergonomic means shaped to fit the body. This keyboard lets her hands rest in a natural position.',lost:SD_LOST,nextLabel:'Next: the breaks →',next:four});};
  const four=()=>{gmStage(3);gmMsg('');GM.state='play';let slip=false;const on=new Set();
    const jobs=['Block 1','Block 2','Block 3','Block 4','Block 5','Block 6'];
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Job 4 of 4</span> Colette types for three hours. The shop’s rule is: nobody types for more than <b>1 hour</b> without a break. Click two gaps to put in two breaks.</div>
<div class="sd-day">${jobs.map((j,i)=>`<div class="sd-blk"><b>${j}</b><span>30 minutes of typing</span></div>${i<5?`<button class="sd-gap" data-i="${i+1}" aria-pressed="false" aria-label="Gap after ${j}">+</button>`:''}`).join('')}</div>
<div class="btn-row-sm" id="sdRow"><button class="btn btn-success" id="sdGo">Check</button><button class="btn btn-ghost" id="sdHelp">Stuck? Show me</button></div>`;
    const gap=i=>document.querySelector(`.sd-gap[data-i="${i}"]`),clear=()=>document.querySelectorAll('.sd-gap').forEach(x=>x.classList.remove('fd-look','bad'));
    const set=(i,y)=>{y?on.add(i):on.delete(i);const g=gap(i);g.classList.toggle('on',y);g.textContent=y?'☕ Break':'+';g.setAttribute('aria-pressed',y);};
    document.querySelectorAll('.sd-gap').forEach(g=>g.onclick=()=>{if(GM.state!=='play')return;clear();const i=+g.dataset.i;
      if(!on.has(i)&&on.size===2)return gmMsg('You have used both breaks. Click one of them to take it away first.','part');
      set(i,!on.has(i));gmMsg('');sfx('tick');});
    $('sdGo').onclick=()=>{if(GM.state!=='play')return;clear();
      if(on.size<2)return gmMsg('Put in two breaks first. Then press Check.','part');
      if(on.has(2)&&on.has(4)){GM.state='fb';sfx('good');$('sdRow').remove();gmMsg('Right. Colette never types for more than 1 hour. Regular breaks give her muscles and her eyes time to rest.','correct');return gmGo('Next: a good break →',five);}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      const c=[0,...[...on].sort(),6];let at=0;for(let n=1;n<c.length;n++)if(c[n]-c[n-1]>2){at=n;break;}
      const len=(c[at]-c[at-1])/2;gmMsg(`Look at the typing that starts with ${jobs[c[at-1]]}. Colette types for ${len===1.5?'1½':len} hours without a break. Move a break.`,'wrong');
      if(out){GM.state='fb';$('sdRow').remove();return gmGo('See what happened →',()=>gmEnd(0,SD_LOST[0],SD_LOST[1]));}};
    $('sdHelp').onclick=()=>{if(GM.state!=='play')return;clear();
      const no=[...on].find(i=>i!==2&&i!==4),yes=[2,4].find(i=>!on.has(i));
      if(no){gap(no).classList.add('fd-look');ddSee(gap(no));return gmMsg('Look at the gold outline. This break is in the wrong place. Click it to take it away.','part');}
      if(yes){gap(yes).classList.add('fd-look');ddSee(gap(yes));return gmMsg('Look at the gold outline. Two blocks of 30 minutes make 1 hour, so Colette needs a break here. Click it.','part');}
      gmMsg('Both breaks are in the right place. Press Check.','part');};};
  const five=()=>ddAsk({
    q:'<span class="dd-count">Job 4 of 4</span> It is 10 o’clock, and Colette’s break starts. What is the best thing for her to do?',
    opts:gmShuffle([
      {label:'Stand up, stretch and walk about',ok:1},
      {label:'Play a game on her phone',ok:0,why:'Her eyes still look at a screen and her thumbs still move, so they do not rest.'},
      {label:'Stay in the chair and read messages on the computer',ok:0,why:'Her back stays in the same position, and her eyes still look at the screen.'},
      {label:'Type more slowly',ok:0,why:'Typing slowly is still the same movement again and again.'}]),
    why:'when Colette stands up and walks about, her back moves, her hands rest and her eyes look away from the screen.',lost:SD_LOST,nextLabel:'Finish the desk →',
    next:()=>gmEnd(gmStars(GM.lives,4),'Colette’s desk is ready 🎉','The chair, the screen, the keyboard and the breaks all suit her now.')});
  gmBanner('Set the Desk','Colette starts work today in the office of a wedding dress shop in Larne. Somebody else used this desk before her, and after ten minutes her <b>back, neck and eyes</b> are sore. Can you make the desk fit her?','Look at the desk →',one);}
function sim_inspect(area,finish){
  gmOpen(area,{title:'The Inspection',icon:'🔎',stages:['Look round','Put it right','Whose job?','One last desk'],lives:4,finish,bot:'👩'});
  const one=()=>{gmStage(0);gmMsg('');GM.state='play';let slip=false;const on=new Set();const list=gmShuffle(SD_SEEN);
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Job 1 of 4</span> You see eight things in the office. Click the <b>four</b> things that could hurt somebody.</div>
<div class="sd-seen">${list.map((x,i)=>`<button class="sd-c" data-i="${i}" aria-pressed="false">${x.t}</button>`).join('')}</div>
<div class="btn-row-sm" id="sdRow"><button class="btn btn-success" id="sdGo">Check</button><button class="btn btn-ghost" id="sdHelp">Stuck? Show me</button><span class="sd-n" id="sdN" aria-live="polite">0 of 4 chosen</span></div>`;
    const el=i=>document.querySelector(`.sd-c[data-i="${i}"]`),clear=()=>document.querySelectorAll('.sd-c').forEach(x=>x.classList.remove('fd-look','bad'));
    document.querySelectorAll('.sd-c').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;clear();const i=+b.dataset.i;
      if(!on.has(i)&&on.size===4)return gmMsg('You have chosen four already. Click one of them to take it off first.','part');
      on.has(i)?on.delete(i):on.add(i);b.classList.toggle('on',on.has(i));b.setAttribute('aria-pressed',on.has(i));$('sdN').textContent=on.size+' of 4 chosen';gmMsg('');sfx('tick');});
    $('sdGo').onclick=()=>{if(GM.state!=='play')return;clear();
      if(on.size<4)return gmMsg(`You have chosen ${on.size} of the 4 dangers. Choose four, then press Check.`,'part');
      const no=[...on].find(i=>!list[i].bad);
      if(no===undefined){GM.state='fb';sfx('good');$('sdRow').remove();gmMsg('Right. The cables, the tea, the plug and the chair could all hurt somebody. By law, an employer must keep workers safe.','correct');return gmGo('Next: put it right →',two);}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      el(no).classList.add('bad');gmMsg('Look at the red box. '+list[no].tell+' So this is safe.','wrong');
      if(out){GM.state='fb';$('sdRow').remove();return gmGo('See what happened →',()=>gmEnd(0,IN_LOST[0],IN_LOST[1]));}};
    $('sdHelp').onclick=()=>{if(GM.state!=='play')return;clear();const no=[...on].find(i=>!list[i].bad),yes=list.findIndex((x,i)=>x.bad&&!on.has(i));
      if(no!==undefined){el(no).classList.add('fd-look');ddSee(el(no));return gmMsg('Look at the gold outline. '+list[no].tell+' This is safe, so click it to take it off.','part');}
      if(yes>=0){el(yes).classList.add('fd-look');ddSee(el(yes));return gmMsg('Look at the gold outline. '+list[yes].tell+' Click it.','part');}
      gmMsg('You have found all four dangers. Press Check.','part');};};
  const two=()=>{gmStage(1);hwPlace({
    q:'<span class="dd-count">Job 2 of 4</span> Put each danger right. Which action goes with which danger?',
    items:[
      {t:'Tie them together and fix them along the wall',to:'cab',hint:'Which danger is long and lies on the floor?'},
      {t:'Make a rule: no food or drink near the computers',to:'tea',hint:'Which danger comes in a cup?'},
      {t:'Take it away at once, and test all the electrical equipment',to:'plug',hint:'Which danger uses electricity and is broken?'},
      {t:'Buy an adjustable one that supports the worker',to:'seat',hint:'Which danger does a worker sit on?'}],
    bins:[{k:'cab',label:'Cables on the floor',sub:'Somebody could trip'},{k:'tea',label:'Tea beside a computer',sub:'It could spill'},{k:'plug',label:'A cracked plug',sub:'It could give a shock'},{k:'seat',label:'A chair with no backrest',sub:'It could cause back strain'}],
    lost:IN_LOST,done:'each action takes away the cause of the danger.',nextLabel:'Next: whose job? →',next:three});};
  const three=()=>{gmStage(2);hwPlace({
    q:'<span class="dd-count">Job 3 of 4</span> The office is safe only if everybody helps. Who must do each job?',
    items:[
      {t:'Pay for regular eye tests',to:'er',hint:'Who pays for health and safety at work?'},
      {t:'Buy anti-glare screens for the office',to:'er',hint:'Who buys the equipment?'},
      {t:'Get a broken light repaired',to:'er',hint:'Who keeps the building in good repair?'},
      {t:'Move the seat to the right height before starting',to:'ee',hint:'Who knows when the seat feels right?'},
      {t:'Sit up straight with both feet on the floor',to:'ee',hint:'Who can change the way that a person sits?'},
      {t:'Get up and stretch during a break',to:'ee',hint:'Nobody else can do this for the worker.'}],
    bins:[{k:'er',label:'The employer',sub:'The business that pays the workers'},{k:'ee',label:'The employee',sub:'The person who works at the desk'}],
    lost:IN_LOST,done:'the employer provides safe equipment, and the employee uses it properly.',nextLabel:'Next: one last desk →',next:four});};
  const four=()=>{gmStage(3);ddAsk({
    q:'<span class="dd-count">Job 4 of 4</span> Alma has a new adjustable chair, and she was shown how to use it. She never changes the height, and now her back hurts. What should happen first?',
    opts:gmShuffle([
      {label:'Alma should set the chair to suit her.',ok:1},
      {label:'The employer should buy another new chair.',ok:0,why:'The chair is not broken. Nobody has set it to fit Alma.'},
      {label:'Alma should have an eye test.',ok:0,why:'An eye test helps with eye strain. Alma’s back hurts.'},
      {label:'The employer should turn down the lights.',ok:0,why:'The lights do not change the way that Alma sits.'}]),
    why:'the employer did its part and bought the right chair. Alma must do her part as well.',lost:IN_LOST,nextLabel:'Finish the inspection →',
    next:()=>gmEnd(gmStars(GM.lives,4),'The office passes 🎉','You found the dangers, put them right, and showed who does what.')});};
  gmBanner('The Inspection','Star Tickets is an office in Derry where 30 people sell concert tickets by phone and computer. Last week a worker got hurt, and the office was shut. You are the <b>safety inspector</b>. It cannot open again until you say so. What will you find?','Open the door →',one);}
const ACT={
title:'Set the Desk',icon:'🪑',
intro:'A new worker is sore after ten minutes, and an office cannot open until it is safe. Your mission: make both places safe to work in.',
topics:'RSI, eye strain, back strain, a safe workstation, and the jobs of the employer and the employee',
ranks:['Chief safety inspector','Safe desk, safe worker','Learning the checks','New starter: revise and retry'],
next:{href:'index.html',label:'Back to Law, Work and Health HQ'},
teach:[
{teaches:['rsi','eye','back'],html:`<div class="teach-card"><h3>Three ways that a desk can hurt you</h3><table class="gm-tbl"><tr><th>Problem</th><th>Cause</th><th>What helps to prevent it</th></tr><tr><td><span class="term">RSI</span> (repetitive strain injury): pain in the hands, arms, neck or shoulders</td><td>The same movement again and again, with no rest</td><td>Regular breaks, an ergonomic keyboard or mouse, a wrist rest</td></tr><tr><td><span class="term">Eye strain</span>: tired, sore eyes, headaches and blurred vision</td><td>A long time looking at a screen, or <b>glare</b> (light shining off the screen)</td><td>An anti-glare screen, a screen that tilts, the right brightness and contrast (how clearly the words stand out), eye tests</td></tr><tr><td><span class="term">Back strain</span>: pain in the back</td><td><b>Poor posture</b>: sitting in a bad position</td><td>An adjustable chair that supports the back, feet flat, screen at eye level, standing up and stretching</td></tr></table><div class="tip-box"><b>Ergonomic</b> means shaped to fit the body.</div></div>`},
{teaches:['station'],html:`<div class="teach-card"><h3>A safe workstation</h3><p>A <span class="term">workstation</span> is the desk, the chair and the computer, and the space around them. By law, an employer must keep workers safe.</p><table class="gm-tbl"><tr><th>The employer</th><th>The employee</th></tr><tr><td>Provides the right furniture and good lighting</td><td>Sets the chair and the screen to suit their own body</td></tr><tr><td>Keeps the equipment in good repair and ties up loose cables</td><td>Sits up straight</td></tr><tr><td>Pays for regular eye tests</td><td>Takes regular breaks</td></tr></table><div class="tip-box">Keep drinks away from computers. Use a <b>carbon dioxide</b> fire extinguisher on an electrical fire, never water.</div></div>`}
],
rounds:[
{title:'Set the Desk',teachAt:[0],mode:'sim',sim:'desk',heading:'Make the desk fit Colette',tip:'Ask: which part of her body does this setting help?',tasks:[]},
{title:'The Inspection',teachAt:[1],mode:'sim',sim:'inspect',heading:'Make Star Tickets safe to open',tip:'Ask: could this hurt somebody?',tasks:[]},
{title:'The Equipment Van',teachAt:[],variant:'fall',heading:'Which problem does it help to prevent?',tip:'Ask: does this help the hands, the eyes or the back?',
choices:[{key:'rsi',label:'RSI'},{key:'eye',label:'Eye strain'},{key:'back',label:'Back strain'}],
tasks:[
{type:'classify',text:'A soft pad that holds up your wrists while you type',answer:'rsi',src:'Practice, EL RSI',feedback:'This is a wrist rest. It helps to prevent RSI.'},
{type:'classify',text:'A mouse that is shaped to fit your hand',answer:'rsi',src:'Practice, EL RSI',feedback:'This is an ergonomic mouse. It helps to prevent RSI.'},
{type:'classify',text:'A keyboard that is curved to fit both hands',answer:'rsi',src:'Practice, EL RSI',feedback:'This is an ergonomic keyboard. It helps to prevent RSI.'},
{type:'classify',text:'Ten minutes away from the keyboard, so that your fingers can rest',answer:'rsi',src:'Practice, EL RSI',feedback:'The muscles in your fingers rest. That helps to prevent RSI.'},
{type:'classify',text:'A cover for the screen that cuts down the light shining off it',answer:'eye',src:'Practice, EL Eye strain',feedback:'This is an anti-glare cover. It helps to prevent eye strain.'},
{type:'classify',text:'A test every year with an optician',answer:'eye',src:'Practice, EL Eye strain',feedback:'An optician tests your eyes. Regular eye tests help with eye strain.'},
{type:'classify',text:'A button that changes the brightness to suit the room',answer:'eye',src:'Practice, EL Eye strain',feedback:'The right brightness is easier to look at. That helps to prevent eye strain.'},
{type:'classify',text:'A blind that keeps the sun off the screen',answer:'eye',src:'Practice, EL Eye strain',feedback:'Less sun on the screen means less glare. That helps to prevent eye strain.'},
{type:'classify',text:'A chair with a backrest that you can tilt',answer:'back',src:'Practice, EL Back strain',feedback:'The backrest supports your back. That helps to prevent back strain.'},
{type:'classify',text:'A lever that moves the seat up and down',answer:'back',src:'Practice, EL Back strain',feedback:'The right seat height helps you to sit well. That helps to prevent back strain.'},
{type:'classify',text:'A footrest for somebody whose feet do not reach the floor',answer:'back',src:'Practice, EL Back strain',feedback:'Feet that rest on something flat give you better posture. That helps to prevent back strain.'},
{type:'classify',text:'A lesson on how to sit up straight at a desk',answer:'back',src:'Practice, EL Back strain',feedback:'The lesson teaches good posture. That helps to prevent back strain.'}]},
{title:'Exam Room',heading:'Pass the Safety Board',teachAt:[],boss:{icon:'🦺',name:'The Safety Board'},tip:'These are real questions from past papers. Check whether the question asks for the problem or for a way to prevent it.',
pool:[[[PP.rs2018,PP.rs2024],1],[[PP.rs2022],1],[[PP.ey2019,PP.ey2022],1],[[PP.hz2024,PP.br2026],1],[[PP.pv2018],1],[[PP.em2026],1],[[PP.ws2026],1],[[PP.ra2025,PP.bs2025],1]],tasks:[]}]
};
