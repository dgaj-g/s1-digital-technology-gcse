/* ---------- Game 1: Run the Server (send each customer a picture that their broadband can carry) ---------- */
const RR_LOST=['The players have gone home','Read the lesson about streaming again, then have another go.'];
const RR_STEPS=['Aoife presses Jump on her tablet.','The press travels over the internet to the game server.','The server works out what happens next, and makes the picture.','The picture travels back to the tablet, and the dog jumps.'];
const RR_NEED={low:5,medium:10,high:20};
const RR_WHO=[
 {n:'Aoife',d:'Tablet, at home in Newry',icon:'📱',bb:30,best:'high'},
 {n:'Kate',d:'Old laptop, at home in Omagh',icon:'💻',bb:12,best:'medium'},
 {n:'Zara',d:'Phone, on the train',icon:'📱',bb:6,best:'low'}];
const rrScr=(cls)=>`<div class="rr-scr ${cls||''}"><div class="rr-in"><i class="rr-hill"></i><i class="rr-fence"></i><span class="rr-dog"><u>🐕</u></span></div><em>Frozen</em></div>`;
function sim_server(area,finish){
  gmOpen(area,{title:'Run the Server',icon:'🎮',stages:['One press','Three players','A busy evening'],lives:4,finish,bot:'👩'});
  gmBanner('Rescue Run goes live','Rescue Run is an online game about a dog that jumps over fences. It runs on your game server, and the players only see the pictures that you send. Can you keep every picture clear and moving?','Turn the server on →',()=>press());
  function press(){
    let at=0,slip=false;gmStage(0);gmMsg('');GM.state='play';
    const order=gmShuffle([0,1,2,3]);
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">One press</span> What happens when Aoife presses Jump? Choose the four steps in order.</div>
    <div class="rr-world" id="rrWorld"><div class="rr-dev"><small>Aoife’s tablet</small>${rrScr('still')}<b class="rr-btn" id="rrJump">Jump</b></div><div class="rr-net"><span>the internet</span><i id="rrBall"></i></div><div class="rr-srv" id="rrSrv"><small>Game server</small><div>🖥️</div><p id="rrSay">Waiting</p></div></div>
    <div class="btn-row-sm"><button class="btn btn-ghost" id="rrHelp">Stuck? Show me</button></div>
    <div class="bc-opts" id="rrOpts">${order.map(k=>`<button class="sw-opt bc-opt" data-k="${k}"><span>?</span>${RR_STEPS[k]}</button>`).join('')}</div>`;
    const w=$('rrWorld'),ball=$('rrBall'),scr=w.querySelector('.rr-scr');
    const act=[()=>$('rrJump').classList.add('down'),()=>{ball.textContent='press';ball.className='rr-out';},()=>{$('rrSrv').classList.add('on');$('rrSay').textContent='Making the picture';},()=>{ball.textContent='picture';ball.className='rr-home';$('rrSay').textContent='Picture sent';setTimeout(()=>{if(scr.isConnected)scr.classList.add('leap');},900);}];
    $('rrOpts').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled||GM.state!=='play')return;const k=+b.dataset.k;
      if(k!==at){b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);
        let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
        gmMsg(at===0?'Nothing happens until the player does something. Look for the step where Aoife acts.':at===1?'The tablet does not make the picture. First, the press has to reach the server.':at===2?'The press has arrived. Look for what the server does with it.':'Look for the step that brings the picture to Aoife.','wrong');
        if(out){GM.state='fb';return gmGo('See what happened →',()=>gmEnd(0,RR_LOST[0],RR_LOST[1]));}return;}
      act[k]();at++;[...$('rrOpts').children].forEach(x=>x.classList.remove('hint'));b.disabled=true;b.classList.add('ok');b.querySelector('span').textContent=at;sfx('hit');gmMsg('');
      if(at===4){GM.state='fb';$('rrHelp').disabled=true;setTimeout(()=>{if(!w.isConnected)return;sfx('good');gmMsg('Right. The press goes to the server, and the next picture comes back. This is called <b>streaming</b>. It happens many times every second.','correct');gmGo('Meet the three players →',()=>three());},1500);}
    };
    $('rrHelp').onclick=()=>{if(GM.state!=='play')return;[...$('rrOpts').children].forEach(b=>b.classList.toggle('hint',+b.dataset.k===at));gmMsg('The next step has a dashed line around it.','part');};
  }
  function three(){
    let slip=false,set={},live=false;gmStage(1);gmMsg('');GM.state='play';
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Three players</span> Choose the clearest picture that each player’s broadband can carry. Then go live.</div>
    <table class="gm-tbl rr-need"><tr><th>Picture</th><td>Low</td><td>Medium</td><td>High</td></tr><tr><th>Bandwidth it needs</th><td>5 Mbps</td><td>10 Mbps</td><td>20 Mbps</td></tr></table>
    <p class="rr-note">Mbps means megabits per second. It measures bandwidth: the amount of data that can be sent in one second.</p>
    <div class="rr-three">${RR_WHO.map((x,i)=>`<div class="rr-card" data-i="${i}"><b>${x.icon} ${x.n}</b><small>${x.d}</small>${rrScr('still')}<div class="rr-bb"><span>Broadband: <b>${x.bb} Mbps</b></span><i><u style="width:${x.bb/30*100}%"></u></i></div><div class="rr-seg" role="group" aria-label="Picture for ${x.n}">${['low','medium','high'].map(q=>`<button data-q="${q}" aria-pressed="false">${hwCap(q)}</button>`).join('')}</div><p class="rr-say" aria-live="polite"></p></div>`).join('')}</div>
    <div class="btn-row-sm"><button class="btn btn-primary" id="rrGo" disabled>Choose a picture for each player</button><button class="btn btn-ghost" id="rrHelp2">Stuck? Show me</button></div>`;
    const cards=[...document.querySelectorAll('.rr-card')];
    const good=i=>set[i]===RR_WHO[i].best;
    const reset=(c)=>{c.querySelector('.rr-scr').className='rr-scr still';c.querySelector('.rr-say').textContent='';c.classList.remove('bad','good');};
    cards.forEach((c,i)=>c.querySelector('.rr-seg').onclick=e=>{const b=e.target.closest('[data-q]');if(!b||GM.state!=='play'||c.dataset.done)return;
      set[i]=b.dataset.q;reset(c);sfx('tick');[...b.parentNode.children].forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});
      const full=Object.keys(set).length===3;$('rrGo').disabled=!full;$('rrGo').textContent=full?'Go live ►':'Choose a picture for each player';});
    $('rrGo').onclick=()=>{
      if(GM.state!=='play')return;gmMsg('');let froze=null,blur=null;
      cards.forEach((c,i)=>{const x=RR_WHO[i],q=set[i],s=c.querySelector('.rr-scr'),p=c.querySelector('.rr-say');c.classList.remove('bad','good');
        if(RR_NEED[q]>x.bb){s.className='rr-scr frozen q-'+q;p.textContent=`Frozen: it needs ${RR_NEED[q]} Mbps.`;c.classList.add('bad');froze=froze||x;}
        else if(!good(i)){s.className='rr-scr q-'+q;p.textContent='Moving, but not as clear as it could be.';c.classList.add('bad');blur=blur||x;}
        else{s.className='rr-scr q-'+q;p.textContent='Clear and moving.';c.classList.add('good');c.dataset.done=1;}});
      if(froze){let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
        gmMsg(`${froze.n}’s picture has frozen. It needs more bandwidth than ${froze.n}’s broadband has. Send a picture that needs less.`,'wrong');
        if(out){GM.state='fb';return gmGo('See what happened →',()=>gmEnd(0,RR_LOST[0],RR_LOST[1]));}return;}
      if(blur){sfx('bad');return gmMsg(`Nothing has frozen, but ${blur.n}’s broadband can carry a clearer picture than that.`,'part');}
      GM.state='fb';sfx('good');$('rrGo').disabled=true;$('rrHelp2').disabled=true;
      gmMsg('Right. All three players can play the same game. The faster the broadband, the clearer the picture that it can carry.','correct');
      gmGo('Start the busy evening →',()=>busy(0));
    };
    $('rrHelp2').onclick=()=>{if(GM.state!=='play')return;const i=RR_WHO.findIndex((x,k)=>!good(k));if(i<0)return;const x=RR_WHO[i];
      gmMsg(`Look at ${x.n}. The broadband is ${x.bb} Mbps. ${x.best==='high'?'High needs 20 Mbps, and that fits.':x.best==='medium'?'High needs 20 Mbps, and that does not fit. Medium needs 10 Mbps, and that does.':'Medium needs 10 Mbps, and that does not fit. Low needs 5 Mbps, and that does.'}`,'part');};
  }
  const EV=[
   {panel:`<div class="rr-ev">${rrScr('frozen q-medium')}<p><b>Kate’s picture has frozen.</b><br>Her brother has started to watch a film on the same broadband. Kate now has 6 Mbps, and the medium picture needs 10 Mbps.</p></div>`,
    q:'What should the server do?',ok:'Send Kate the low picture, which needs 5 Mbps.',no:[['Send Kate the high picture, which needs 20 Mbps.','That needs even more bandwidth, so the picture would stay frozen.'],['Nothing. Kate should buy a more powerful laptop.','Kate’s laptop is not the problem. Her broadband is too slow for this picture.']],why:'the low picture fits Kate’s broadband, so the game moves again.'},
   {panel:`<div class="rr-ev"><div class="rr-full"><i></i><i></i><i></i></div><p><b>The servers are almost full.</b><br>Rescue Run was on the news tonight. There were 900 players an hour ago. Now there are 5,000.</p></div>`,
    q:'What is the best way to make room for them?',ok:'Ask the cloud provider for more servers tonight.',no:[['Buy a new server and wait for it to arrive.','That would take days. The players are here tonight.'],['Turn 4,100 of the players away.','Those customers may never come back.']],why:'the cloud gives more when it is needed, and the developers pay for what they use.'},
   {panel:`<div class="rr-ev">${rrScr('fall')}<p><b>There is a fault in the game.</b><br>On level 3, the dog falls through the ground. The developers have fixed it in a new version.</p></div>`,
    q:'How do the players get the new version?',ok:'The game is updated once, on the server.',no:[['Every player has to install the new version.','The game is not stored on the players’ own computers. It runs on the server.'],['A new disc is posted to every player.','Nobody has a disc. The game runs on the server.']],why:'everybody plays the new version the next time they press Play.'},
   {panel:`<div class="rr-ev"><div class="rr-old">💻</div><p><b>A message from Ellen.</b><br>“My laptop is ten years old, but my broadband is fast. Can I play Rescue Run?”</p></div>`,
    q:'What is the right answer for Ellen?',ok:'Yes. The server runs the game, and your laptop only shows the pictures.',no:[['No. You need to buy more powerful hardware first.','The powerful hardware is the game server, and the provider owns it.'],['Yes, but you must download the whole game first.','A streamed game stays on the server. Only the pictures are sent.']],why:'the hard work is done on the game server, so an old laptop will do.'}
  ];
  function busy(n){
    gmStage(2);const e=EV[n];
    ddAsk({panel:e.panel,q:`<span class="dd-count">Busy evening · ${n+1} of 4</span> ${e.q}`,opts:gmShuffle([{label:e.ok,ok:1},...e.no.map(x=>({label:x[0],ok:0,why:x[1]}))]),why:e.why,lost:RR_LOST,
      nextLabel:n<3?'Next message →':'See your stars →',next:()=>n<3?busy(n+1):gmEnd(gmStars(GM.lives,4),'Everybody is playing 🎉','The game runs on the provider’s server. The player needs a screen and fast broadband, not powerful hardware.')});
  }
}
/* ---------- Game 2: The Price of a Game (which costs go when the game is sold online?) ---------- */
const PG_LOST=['The game did not sell','Read the lesson about selling a game online again, then have another go.'];
const PG_LINES=[
 {t:'The people who make the game',p:16,stay:'Somebody still has to make the game.'},
 {t:'Adverts for the game',p:2,stay:'Customers still have to hear about the game.'},
 {t:'The disc and its box',p:3,hint:'A downloaded game is a file. Is anything still put in a box?'},
 {t:'Lorries that take the boxes to shops',p:2,hint:'A download travels over the internet. Does it need a lorry?'},
 {t:'The high street shop’s share',p:9,hint:'The customer buys the game online. Does a high street shop still take a share?'}];
function sim_price(area,finish){
  gmOpen(area,{title:'The Price of a Game',icon:'🧾',stages:['The price','Who gains?','The examiner'],lives:4,finish,bot:'👩'});
  gmBanner('£32 on a disc','Rescue Run used to be sold on a disc, in a shop. Now customers download it from a cloud server. Can you find out who gains, and why?','Open the receipt →',()=>price());
  function price(){
    let slip=false;const cut=new Set();gmStage(0);gmMsg('');GM.state='play';
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">The price</span> The game is now sold online. Choose the three costs that are no longer needed.</div>
    <div class="pg-wrap"><div class="pg-rec" id="pgRec"><h4>Rescue Run, on a disc</h4>${PG_LINES.map((l,i)=>`<button class="pg-l" data-i="${i}" aria-pressed="false"><span>${l.t}</span><b>£${l.p}</b></button>`).join('')}<div class="pg-t"><span>Price in the shop</span><b>£32</b></div></div>
    <div class="pg-side" id="pgSide"><div class="pg-ic">💿 → 📦 → 🚚 → 🏬</div><p>Every cost has to be paid out of the £32.</p></div></div>
    <small class="rr-note">These prices are an example.</small>
    <div class="btn-row-sm"><button class="btn btn-primary" id="pgGo" disabled>Choose three costs</button><button class="btn btn-ghost" id="pgHelp">Stuck? Show me</button></div>`;
    const ls=[...document.querySelectorAll('.pg-l')];
    const draw=()=>{ls.forEach((b,i)=>{b.classList.toggle('cut',cut.has(i));b.setAttribute('aria-pressed',cut.has(i));});$('pgGo').disabled=cut.size!==3;$('pgGo').textContent=cut.size===3?'Take these costs out':cut.size>3?'Choose only three costs':'Choose three costs';};
    ls.forEach((b,i)=>b.onclick=()=>{if(GM.state!=='play')return;cut.has(i)?cut.delete(i):cut.add(i);sfx('tick');draw();});
    $('pgHelp').onclick=()=>{if(GM.state!=='play')return;const i=PG_LINES.findIndex((l,k)=>l.hint&&!cut.has(k));const j=PG_LINES.findIndex((l,k)=>l.stay&&cut.has(k));
      gmMsg(j>=0?`Look at “${PG_LINES[j].t}”. ${PG_LINES[j].stay}`:i>=0?`Look at “${PG_LINES[i].t}”. ${PG_LINES[i].hint}`:'You have chosen three costs. Press the button to take them out.','part');};
    $('pgGo').onclick=()=>{
      if(GM.state!=='play'||cut.size!==3)return;const bad=PG_LINES.findIndex((l,k)=>l.stay&&cut.has(k));
      if(bad>=0){let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
        gmMsg(`“${PG_LINES[bad].t}” is still needed. ${PG_LINES[bad].stay}`,'wrong');cut.delete(bad);draw();
        if(out){GM.state='fb';return gmGo('See what happened →',()=>gmEnd(0,PG_LOST[0],PG_LOST[1]));}return;}
      GM.state='fb';$('pgGo').disabled=true;$('pgHelp').disabled=true;ls.forEach((b,i)=>{b.disabled=true;if(cut.has(i))b.classList.add('gone');});sfx('hit');
      setTimeout(()=>{const r=$('pgRec');if(!r)return;r.querySelector('h4').textContent='Rescue Run, online';
        r.querySelector('.pg-t').insertAdjacentHTML('beforebegin','<div class="pg-l new"><span>The cloud provider’s servers</span><b>£2</b></div>');
        r.querySelector('.pg-t').innerHTML='<span>Costs now</span><b>£20</b>';
        $('pgSide').innerHTML='<div class="pg-win"><b>Customers</b>pay £24, not £32</div><div class="pg-win"><b>Developers</b>keep £4 more from each game</div>';sfx('good');
        gmMsg('Right. The costs fall from £32 to £20. The developers now sell the game for £24, so the customer pays less, and the developers keep more.','correct');gmGo('Who gains what? →',()=>gain());},900);
    };
  }
  function gain(){
    gmStage(1);
    hwPlace({q:'<span class="dd-count">Who gains?</span> Put each benefit with the people who gain from it.',
     bins:[{k:'d',label:'Developers',sub:'the people who make the game'},{k:'c',label:'Customers',sub:'the people who play it'}],
     items:[{t:'They can sell the game all over the world.',to:'d',hint:'Who is selling the game?'},{t:'They do not pay for discs, boxes and lorries.',to:'d',hint:'Who paid for the discs before the game was sold online?'},{t:'They do not share the price with a high street shop.',to:'d',hint:'Who used to give a share to the shop?'},
      {t:'They can play straight away, without going to a shop.',to:'c',hint:'Who wants to play the game?'},{t:'They have no disc to lose or scratch.',to:'c',hint:'Who kept the disc at home?'},{t:'They do not need to buy powerful hardware.',to:'c',hint:'Who would have to buy a better computer to play?'}],
     lost:PG_LOST,done:'Right. Developers sell more and pay less. Customers play sooner and buy less.',nextLabel:'One question from the examiner →',next:()=>exam()});
  }
  function exam(){
    gmStage(2);
    ddAsk({q:'<span class="dd-count">The examiner</span> A question asked how the cloud helps gaming customers. One student wrote, “They can chat to their friends.” CCEA did not accept it. Which answer earns the mark?',
     opts:gmShuffle([{label:'They can play a new game on an old laptop, because the game runs on the provider’s server.',ok:1},{label:'They can make new friends, because people play together online.',ok:0,why:'This is still about socialising. CCEA said not to accept socialising.'},{label:'They enjoy the games more, because the cloud is better for games.',ok:0,why:'This is too vague. Better in what way?'}]),
     why:'it says what the cloud does, and how that helps the customer.',lost:PG_LOST,nextLabel:'See your stars →',
     next:()=>gmEnd(gmStars(GM.lives,4),'Everybody gains 🎉','Selling online helps the developers and the customers, but in different ways. Read which one the question asks about.')});
  }
}
const ACT={
title:'Rescue Run Live',icon:'🎮',
intro:'Rescue Run is a new online game, and it runs in the cloud. Your mission: run the game server through a busy evening, then find out who gains when a game is sold online.',
topics:'How cloud computing changed gaming, for developers and for customers',
ranks:['Game Server Legend','Server Manager','Trainee Manager','New starter: revise and retry'],
next:{href:'activity5.html',label:'Next: All at Once →'},
teach:[
{teaches:['streaming','gamers'],html:`<div class="teach-card"><h3>🎮 Streaming a game</h3><p>The game runs on a powerful <span class="term">game server</span>. The player presses a button, the press goes to the server, and the next picture comes back. This is called <span class="term">streaming</span>.</p><table class="gm-tbl"><tr><th>Good for the customer</th><td>An old laptop will do. There is no need to buy powerful hardware, because the server runs the game.</td></tr><tr><th>The problem</th><td>It needs fast broadband. With a slow connection, the picture freezes.</td></tr></table><div class="tip-box"><b>Bandwidth</b> is the amount of data that can be sent in a fixed amount of time, such as one second. A clearer picture needs more bandwidth.</div></div>`},
{teaches:['updates'],html:`<div class="teach-card"><h3>⚙️ Updates in an online game</h3><p>An <span class="term">update</span> is a new version of a program. It fixes faults or adds something new. When a game runs on the server, the update is made once, on the server. Every player has the new version automatically.</p></div>`},
{teaches:['developers','gamers'],html:`<div class="teach-card"><h3>🧾 Selling a game online</h3><p><span class="term">Developers</span> are the people who make games. Games used to be sold on discs, in high street shops. Now a customer can pay online and download the game from a cloud server.</p><table class="gm-tbl"><tr><th>Developers gain</th><th>Customers gain</th></tr><tr><td>They can sell all over the world, 24 hours a day</td><td>They can play straight away, without going to a shop</td></tr><tr><td>They do not pay for discs or share the price with a shop</td><td>The game can cost less</td></tr></table><div class="tip-box">Exam focus: read whether the question asks about the developers, the customers, or both. Answers about chatting to friends do not earn marks.</div></div>`}
],
rounds:[
 {title:'Run the Server',teachAt:[0,1],mode:'sim',sim:'server',heading:'Run the server for an online game',tip:'Compare the bandwidth that each picture needs with the player’s broadband.',tasks:[]},
 {title:'The Price of a Game',teachAt:[2],mode:'sim',sim:'price',heading:'Find out who gains when a game is sold online',tip:'Think about everything that has to happen before a disc reaches a customer.',tasks:[]},
 {title:'Downloaded or Streamed?',teachAt:[],variant:'pop',heading:'Is the game downloaded, or is it streamed?',tip:'Ask where the game is running: on the player’s own device, or on the game server.',
  choices:[{key:'down',label:'Downloaded'},{key:'stream',label:'Streamed'}],
  tasks:[
  {type:'classify',text:'A copy of the game is stored on the player’s own laptop.',answer:'down',src:'Practice, CC Game customers',feedback:'Downloading copies the game onto the player’s own device.'},
  {type:'classify',text:'The game runs on the provider’s server.',answer:'stream',src:'Practice, CC Streaming',feedback:'The server runs the game, and sends the pictures to the player.'},
  {type:'classify',text:'The player’s device only shows the pictures.',answer:'stream',src:'Practice, CC Streaming',feedback:'The server does the hard work, and the pictures are sent over the internet.'},
  {type:'classify',text:'The player’s own device has to run the whole game.',answer:'down',src:'Practice, CC Game customers',feedback:'The game is stored on the device, so the device does the work.'},
  {type:'classify',text:'The game takes up a lot of storage on the laptop.',answer:'down',src:'Practice, CC Game customers',feedback:'The whole game has been copied onto the laptop.'},
  {type:'classify',text:'Every button press goes to the server.',answer:'stream',src:'Practice, CC Streaming',feedback:'The server needs each press so that it can make the next picture.'},
  {type:'classify',text:'The picture freezes when the broadband is slow.',answer:'stream',src:'Practice, CC Streaming',feedback:'The pictures arrive over the internet the whole time, so they need enough bandwidth.'},
  {type:'classify',text:'The player waits for a large file before the first game.',answer:'down',src:'Practice, CC Game customers',feedback:'The whole game has to arrive before it can be played.'},
  {type:'classify',text:'A new game can be played on a very old laptop.',answer:'stream',src:'Practice, CC Streaming',feedback:'The laptop does not run the game. The server does.'},
  {type:'classify',text:'The player may need to buy a more powerful computer.',answer:'down',src:'Practice, CC Game customers',feedback:'The player’s own computer has to run the game.'},
  {type:'classify',text:'A one-player game still works when the internet connection is off.',answer:'down',src:'Practice, CC Game customers',feedback:'The game is already on the player’s device.'},
  {type:'classify',text:'Pictures of the game are sent over the internet all the time.',answer:'stream',src:'Practice, CC Streaming',feedback:'That is what streaming a game means.'}
  ]},
 {title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'👾',name:'The Lag Monster'},tip:'These are real questions from past papers. Check whether each one asks about developers or customers.',
  pool:[[[PP.ga2018],1],[[PP.ga2019],1],[[PP.ga2023],1]],tasks:[]}
]
};
