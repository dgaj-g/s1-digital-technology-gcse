/* ACTIVITY 2: Right Connection (spec 1.6: Wi-Fi, Bluetooth, optical fibre, 4G and 5G) */
const RC_C={bt:{n:'Bluetooth',i:'🔵',v:'short'},wifi:{n:'Wi-Fi',i:'📶',v:'room'},fibre:{n:'Optical fibre',i:'💡',v:'long'},mob:{n:'4G or 5G',i:'📡',v:'air'}};
const RC_LOST=['The festival has gone quiet','Read the lessons about the four connections again, then have another go.'];
const RC_ROUNDS=[
{name:'Setting up',where:'The gates open in two hours. Get these four jobs connected.',jobs:[
 {t:'Tom’s headphones',d:'Tom wants wireless headphones for his phone. The phone is in his pocket.',a:'bt',ok:'The headphones and the phone are paired. Tom can hear his music.',
  f:{wifi:'Wi-Fi needs a wireless router, and Tom does not carry one about with him.',fibre:'Tom would have a glass cable hanging out of his ear.',mob:'The phone is in his pocket. He does not need a phone mast to reach it.'}},
 {t:'The food tent’s card reader',d:'It must go online with no cables. The wireless router is in the next tent.',a:'wifi',ok:'The card reader uses the router in the next tent. The first burger is sold.',
  f:{bt:'Bluetooth pairs two devices that are close together. It does not use the router.',fibre:'A cable across the grass is what the food tent wanted to avoid.',mob:'4G and 5G are for being on the move. This job stays in one place, beside a wireless router.'}},
 {t:'The site office',d:'It sends a huge amount of data to the town, 5 km away. It must be fast and secure.',a:'fibre',ok:'Pulses of light carry everything to the town. Fast and secure.',
  f:{bt:'Bluetooth is short-range. The town is 5 km away.',wifi:'The Wi-Fi signal fades long before it reaches the town.',mob:'A phone mast is shared with many other people. It is too slow for this much data.'}},
 {t:'Marek’s van',d:'Marek needs a live map while he drives from town to town.',a:'mob',ok:'The van picks up a signal from one phone mast after another. The map stays live.',
  f:{bt:'Bluetooth is short-range, and the van is miles away.',wifi:'Marek drives out of range of the router and the map freezes.',fibre:'The van would pull the cable out of the wall.'}}]},
{name:'Show time',where:'The first band is on. Four more jobs have come in.',jobs:[
 {t:'Priya’s smart watch',d:'It must show the messages from the phone in her bag.',a:'bt',ok:'The watch and the phone are paired. A message appears on her wrist.',
  f:{wifi:'Priya is out in the field, a long way from any wireless router.',fibre:'Her watch would be tied to her bag by a glass cable.',mob:'The phone is in her bag. A short-range connection is all she needs.'}},
 {t:'Six laptops in the press tent',d:'They need the internet, and there is no time to put in cables. The tent has a wireless router.',a:'wifi',ok:'All six laptops connect to the router at once, with no cabling.',
  f:{bt:'Bluetooth connects two devices. There are six laptops, and they need the router.',fibre:'There is no time to put in cables.',mob:'4G and 5G are for being on the move. These laptops stay in the tent, beside a wireless router.'}},
 {t:'The film from the main stage',d:'Six cameras send film to a TV studio in Belfast all night. Nothing must interfere with it.',a:'fibre',ok:'Light in a glass cable is very hard to interfere with. The film is perfect.',
  f:{bt:'Bluetooth is short-range. Belfast is far too far away.',wifi:'Wi-Fi only reaches a limited distance, and the signal varies.',mob:'Six cameras send too much data, and thousands of phones are using the same mast.'}},
 {t:'Ellen on the train',d:'She must open the food order, which is stored online, on her way to the festival.',a:'mob',ok:'Her phone uses a phone mast near the railway line. The order opens.',
  f:{bt:'There is nothing near her on the train to pair with.',wifi:'She is a long way from the festival’s router.',fibre:'She cannot plug a cable into a moving train.'}}]},
{name:'Home time',where:'The festival is over. Everybody still wants to be connected.',jobs:[
 {t:'Music in the car',d:'Tom plays a song from his phone through the car’s speakers.',a:'bt',ok:'The phone and the car are paired. The song plays.',
  f:{wifi:'There is no wireless router in the car.',fibre:'A glass cable from the phone to the car would soon break.',mob:'The phone is already in the car. It only has to reach the speakers.'}},
 {t:'Priya’s smart TV',d:'She wants to watch her film on the sofa. Her home has a wireless router.',a:'wifi',ok:'The TV connects to the router. No cable across the living room.',
  f:{bt:'The TV needs the internet, so it must connect to the router.',fibre:'A new cable is not needed. The router is already in the house.',mob:'4G and 5G are for being on the move. The TV stays at home, near a router.'}},
 {t:'Two offices in two cities',d:'The festival company sends private data between them all day. It must be hard to intercept.',a:'fibre',ok:'Data sent as light is very hard to intercept. The two offices are joined.',
  f:{bt:'Bluetooth cannot reach across a city, and these are two cities.',wifi:'Wi-Fi does not reach from one city to another.',mob:'The data would travel by radio waves. The company wants the most secure way.'}},
 {t:'A video call on the bus',d:'Marek calls his sister in Poland on the way home.',a:'mob',ok:'The phone moves from mast to mast. The call does not drop.',
  f:{bt:'His sister is in Poland. Bluetooth is short-range.',wifi:'He has left the festival’s router behind.',fibre:'He cannot plug a cable into a moving bus.'}}]}];
function sim_connect(area,finish){
  gmOpen(area,{title:'Right Connection',icon:'📶',stages:RC_ROUNDS.map(r=>r.name),lives:4,finish,bot:'📶'});
  gmBanner('Nothing is connected yet','You run the network at the Lough Shore Live festival. Each time, there are four jobs and four connections. Use each connection once. Then switch it all on and see what works. If anything fails, it costs a life.','📶 Start',()=>rcRound(0));
}
function rcRound(r){
  const R=RC_ROUNDS[r],jobs=gmShuffle(R.jobs),put={},fixed={},keys=gmShuffle(Object.keys(RC_C));let sel=null;
  gmStage(r);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">${R.name}</span> ${R.where} <b>Click a connection, then click its job.</b> To take one back, click the job again.</div>
<div class="nk-tray" id="rcTray"></div><div class="nk-jobs">${jobs.map((j,i)=>`<button class="nk-job" data-i="${i}"><b>${j.t}</b><span class="nk-d">${j.d}</span><span class="nk-slot">Drop zone</span></button>`).join('')}</div>`;
  const draw=()=>{
    $('rcTray').innerHTML=keys.map(k=>{const used=Object.values(put).includes(k);return `<button class="nk-chip ${sel===k?'sel':''} ${used?'used':''}" data-k="${k}" ${used?'disabled':''}>${RC_C[k].i} ${RC_C[k].n}</button>`;}).join('');
    document.querySelectorAll('.nk-chip').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;sfx('tick');sel=sel===b.dataset.k?null:b.dataset.k;draw();});
    document.querySelectorAll('.nk-job').forEach((el,i)=>{const k=put[i],s=el.querySelector('.nk-slot');s.textContent=k?RC_C[k].i+' '+RC_C[k].n:'No connection yet';s.classList.toggle('full',!!k);});
    if(GM.state!=='play')return;
    if(Object.keys(put).length===4)gmGo('⚡ Switch it all on',run);else{const g=$('goBtn');if(g)g.remove();}
  };
  document.querySelectorAll('.nk-job').forEach((el,i)=>el.onclick=()=>{
    if(GM.state!=='play'||fixed[i])return;
    if(sel){put[i]=sel;sel=null;sfx('tick');gmMsg('');}else if(put[i]){delete put[i];sfx('tick');}else gmMsg('Click a connection at the top first.','part');
    draw();});
  const run=()=>{
    GM.state='run';gmMsg('');const g=$('goBtn');if(g)g.remove();let bad=0;
    const els=[...document.querySelectorAll('.nk-job')];
    const go=i=>{
      if(i>=4)return done();
      if(!els[i])return;
      if(fixed[i])return go(i+1);
      const j=jobs[i],ok=put[i]===j.a;els[i].classList.add('live');
      setTimeout(()=>{if(!els[i].isConnected)return;els[i].classList.remove('live');els[i].classList.add(ok?'ok':'bad');els[i].querySelector('.nk-d').innerHTML=(ok?'✅ '+j.ok:'❌ '+j.f[put[i]]);sfx(ok?'tick':'bad');if(!ok)bad++;go(i+1);},700);
    };
    const done=()=>{
      if(!bad){GM.state='fb';sfx('good');say('All on! ✅');gmMsg('Everything works.','correct');
        return gmGo(r<2?'Next four jobs →':'Finish →',()=>r<2?rcRound(r+1):gmEnd(gmStars(GM.lives,4),'The whole festival is connected','You matched all twelve jobs to the right connection. Next, sort the facts about each one.'));}
      GM.state='fb';const out=gmLose();gmMsg(`${bad} of the jobs ${bad===1?'does':'do'} not work. Read what went wrong, then connect ${bad===1?'it':'them'} again.`,'wrong');
      if(out)return gmGo('See what happened →',()=>gmEnd(0,RC_LOST[0],RC_LOST[1]));
      gmGo('🔌 Unplug and try again',()=>{els.forEach((el,i)=>{if(put[i]===jobs[i].a){fixed[i]=1;return;}delete put[i];el.classList.remove('bad');el.querySelector('.nk-d').textContent=jobs[i].d;});GM.state='play';gmMsg('');draw();});
    };
    go(0);
  };
  draw();
}
const ACT={
title:'Right Connection',icon:'📶',
intro:'Headphones, card readers, a van and a TV studio: everything at the festival needs a different kind of connection. Your mission: pick the right connection for every job, then switch it on and see whether it works.',
topics:'Wi-Fi; Bluetooth; optical fibre; 4G and 5G',
ranks:['Signal Star','Well Connected','One Bar of Signal','No Signal — revise and retry'],
next:{href:'activity3.html',label:'Next: Sort the Traffic'},
teach:[
{teaches:['wifi','bt'],html:`<div class="teach-card"><h3>📶 Two wireless connections</h3><table class="gm-tbl"><tr><th></th><th>Wi-Fi</th><th>Bluetooth</th></tr><tr><td>Uses</td><td>Radio waves and a <b>wireless router</b></td><td>Short-range wireless, with <b>no router</b></td></tr><tr><td>Connects</td><td>Many devices to a network</td><td><b>Two devices</b>, which are paired first</td></tr><tr><td>Example</td><td>A smart TV at home</td><td>Headphones and a phone</td></tr><tr><td>Good point</td><td>No cabling is needed</td><td>Quick to pair and simple to use</td></tr><tr><td>Bad point</td><td>Limited distance. The signal is weaker far from the router</td><td>The devices must be close together</td></tr></table><div class="tip-box">Exam focus: “short-range” and “two devices” mean Bluetooth.</div></div>`},
{teaches:['fibre','mobile'],html:`<div class="teach-card"><h3>💡 Optical fibre, 4G and 5G</h3><p><span class="term">Optical fibre</span> is a cable made of very thin strands of <b>glass</b>. Data travels through it as <b>pulses of light</b>. OPTICAL means to do with light.</p><p>It is <b>fast</b>, with a <b>high bandwidth</b>: it can carry a lot of data at once. It is <b>very secure</b>, because it is hard to interfere with or intercept. Over long distances it needs repeaters, which make the signal strong again.</p><p><span class="term">4G and 5G</span> connect a phone when you are <b>on the move</b>. 4G gives high-speed data and good video. <b>5G is faster and more reliable</b> than 4G.</p><div class="tip-box">Exam focus: fibre carries <b>light</b> signals, never electrical signals.</div></div>`}],
rounds:[
{title:'Switch it on',teachAt:[0,1],mode:'sim',sim:'connect',heading:'Twelve jobs, four connections',tip:'Ask two questions: how far away is it, and is it moving?',tasks:[]},
{title:'Which connection?',teachAt:[],variant:'pop',heading:'Which connection is it about?',tip:'Glass and light mean fibre. A router means Wi-Fi. Pairing means Bluetooth. On the move means 4G or 5G.',
 choices:[{key:'wifi',label:'Wi-Fi'},{key:'bt',label:'Bluetooth'},{key:'fibre',label:'Optical fibre'},{key:'mob',label:'4G or 5G'}],tasks:[
 {type:'classify',text:'It uses radio waves and a wireless router',answer:'wifi',src:'NT Wi-Fi',feedback:'Wi-Fi needs a wireless router.'},
 {type:'classify',text:'The signal gets weaker as you walk away from the router',answer:'wifi',src:'NT Wi-Fi',feedback:'Wi-Fi only reaches a limited distance.'},
 {type:'classify',text:'It connects a smart TV to a home network',answer:'wifi',src:'PP 2023 Q6(a)',feedback:'The TV connects to the router at home.'},
 {type:'classify',text:'Every laptop in a café gets online with no cables',answer:'wifi',src:'Practice, NT Wi-Fi',feedback:'They all use the café’s wireless router.'},
 {type:'classify',text:'It is short-range and connects two devices',answer:'bt',src:'NT Bluetooth',feedback:'Short-range and two devices: Bluetooth.'},
 {type:'classify',text:'The two devices must be paired first',answer:'bt',src:'NT Bluetooth',feedback:'Pairing is how Bluetooth devices connect.'},
 {type:'classify',text:'It connects a smart watch to a phone',answer:'bt',src:'PP 2022 Q8(b)(i)',feedback:'The watch and the phone are close together.'},
 {type:'classify',text:'It works without a router and without a phone mast',answer:'bt',src:'Practice, NT Bluetooth',feedback:'The two devices connect straight to each other.'},
 {type:'classify',text:'Data travels as pulses of light',answer:'fibre',src:'NT Optical fibre',feedback:'Light travels through strands of glass.'},
 {type:'classify',text:'It is made from very thin strands of glass',answer:'fibre',src:'NT Optical fibre',feedback:'Each strand of glass can carry a signal.'},
 {type:'classify',text:'It is very hard for anybody to intercept the data',answer:'fibre',src:'PP 2022 Q8(d)',feedback:'Light in a cable is hard to intercept, so it is very secure.'},
 {type:'classify',text:'It needs repeaters over a long distance',answer:'fibre',src:'NT Optical fibre',feedback:'A repeater makes the signal strong again.'},
 {type:'classify',text:'You open company files while you travel by train',answer:'mob',src:'PP 2023 Q6(a)',feedback:'You are on the move, so you need 4G or 5G.'},
 {type:'classify',text:'Its newest kind is faster and more reliable than the one before',answer:'mob',src:'NT Mobile communication',feedback:'5G is faster and more reliable than 4G.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🌩️',name:'The Storm'},tip:'Read the task and ask how far, how fast and whether it is moving.',
 pool:[[[PP.co2022b,PP.fo2022d,PP.me2023a,PP.si2024,PP.bt2018,PP.bt2021,PP.bt2024,PP.bt2025],6]],tasks:[]}
]};
