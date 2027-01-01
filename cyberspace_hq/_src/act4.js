/* ===== Activity 4: Scramble. Encryption, firewalls, antivirus software and backup. ===== */
const SC_AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const scMove=(w,k)=>[...w].map(c=>SC_AZ[(SC_AZ.indexOf(c)+k+26)%26]).join('');
const SC_LOST=['The message could not be read','Read the lesson about encryption again, then have another go.'];
const SC_JOBS=[
 {way:1,key:2,word:'PARK',head:'Scramble Aoife’s street name',what:'Aoife is sending her street name to Twirl. Scramble it before it leaves her laptop.'},
 {way:1,key:5,word:'GOLD',head:'Scramble the dress colour',what:'Aoife is sending the colour of the dress she wants. This message uses a different key.'},
 {way:-1,key:3,word:'PACKED',head:'Unscramble Twirl’s reply',what:'Twirl’s reply has reached Aoife’s laptop, still scrambled. Use the key to turn it back.'}];
function sim_scramble(area,finish){
  gmOpen(area,{title:'Scramble',icon:'🔐',stages:['Scramble it','Unscramble it','Intercepted'],lives:3,finish,bot:'👩‍💻'});
  gmBanner('A criminal is watching the Wi-Fi','Aoife is in a café, ordering a dress from Twirl. A criminal can copy every message she sends. Can you scramble her messages so that the criminal cannot read them?','Scramble the first message →',()=>scJob(0));
}
function scJob(n){
  const j=SC_JOBS[n],on=j.way>0;gmStage(on?0:1);gmMsg('');GM.state='play';
  const from=on?j.word:scMove(j.word,j.key),to=on?scMove(j.word,j.key):j.word;let i=0,slip=false,busy=false;
  const dir=on?'forward':'back';
  $('gmMain').innerHTML=`<div class="gm-q sc-q"><span class="dd-count">Message ${n+1} of ${SC_JOBS.length}</span> ${j.what}</div>
   <div class="sc-top"><div class="sc-key">🔑 Key: <b>${j.key}</b><small>Move each letter ${j.key} places <b>${dir}</b>.</small></div>
   <div class="sc-words" id="scWords"></div>
   <button class="btn btn-ghost sc-help" id="scHelp">Stuck? Show me</button></div>
   <div class="sc-ask" id="scAsk"></div><div class="sc-strip" id="scStrip">${[...SC_AZ].map(c=>`<button class="sc-l" data-c="${c}">${c}</button>`).join('')}</div>`;
  const btn=c=>$('scStrip').querySelector(`[data-c="${c}"]`);
  const clear=()=>$('scStrip').querySelectorAll('.sc-l').forEach(b=>{b.classList.remove('from','hop','hit','bad');b.removeAttribute('data-h');});
  const draw=()=>{
    $('scWords').innerHTML=`<div class="sc-w"><small>${on?'The message':'What arrived'}</small>${[...from].map((c,x)=>`<i class="${x===i?'now':x<i?'past':''}">${c}</i>`).join('')}</div><div class="sc-w sc-out"><small>${on?'What is sent':'The message'}</small>${[...to].map((c,x)=>`<i class="${x<i?'done':''}">${x<i?c:'?'}</i>`).join('')}</div>`;
    clear();
    if(i<from.length){btn(from[i]).classList.add('from');$('scAsk').innerHTML=`Start at <b>${from[i]}</b>. Count ${j.key} places ${dir}. Click the letter you land on.`;}
  };
  /* counts the places out loud, one letter at a time */
  const count=after=>{busy=true;clear();const a=SC_AZ.indexOf(from[i]);btn(from[i]).classList.add('from');let h=0;
    const step=()=>{if(!$('scStrip')||!$('scStrip').isConnected)return;h++;const b=btn(SC_AZ[a+h*j.way]);b.classList.add(h===j.key?'hit':'hop');b.setAttribute('data-h',h);sfx('tick');
      if(h<j.key)setTimeout(step,520);else setTimeout(()=>{busy=false;if(after)after();},700);};setTimeout(step,420);};
  const tryIt=c=>{
    if(GM.state!=='play'||busy)return;
    if(c===to[i]){sfx('good');const b=btn(c);b.classList.add('hit');i++;gmMsg('');
      if(i<to.length){busy=true;setTimeout(()=>{busy=false;if($('scWords'))draw();},260);return;}
      GM.state='fb';document.removeEventListener('keydown',key);draw();$('scAsk').innerHTML='';$('scHelp').style.visibility='hidden';
      const last=n===SC_JOBS.length-1;
      gmMsg(on?`Right. <b>${j.word}</b> is sent as <b>${to}</b>. Anybody who copies it sees only ${to}.`:`Right. Aoife’s laptop used the key to turn <b>${from}</b> back into <b>${j.word}</b>. Her dress is ready to post.`,'correct');
      return gmGo(last?'See what the criminal copied →':n===0?'Scramble the next message →':'Read Twirl’s reply →',()=>last?scThief(0):scJob(n+1));}
    if(c===from[i]){gmMsg(`${c} is where you start. Count ${j.key} places ${dir} from it.`,'part');return;}
    const first=!slip;slip=true;let out=false;btn(c).classList.add('bad');
    if(first)out=gmLose();else sfx('bad');
    gmMsg(`Not ${c}. Watch: count ${j.key} places ${dir} from ${from[i]}.`,'wrong');
    if(out){GM.state='fb';document.removeEventListener('keydown',key);return gmGo('See what happened →',()=>gmEnd(0,SC_LOST[0],SC_LOST[1]));}
    setTimeout(()=>{if($('scStrip'))count();},500);
  };
  const key=e=>{if(!$('scStrip')){document.removeEventListener('keydown',key);return;}if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.key.toUpperCase();if(c.length===1&&SC_AZ.includes(c)){e.preventDefault();tryIt(c);}};
  document.addEventListener('keydown',key);
  $('scStrip').querySelectorAll('.sc-l').forEach(b=>b.onclick=()=>tryIt(b.dataset.c));
  $('scHelp').onclick=()=>{if(GM.state==='play'&&!busy){gmMsg(`Count from the gold letter, one place at a time. Then click the green letter.`,'part');count();}};
  draw();
}
const SC_THIEF=[
 {q:'The criminal copied a message on its way to Twirl. What does the criminal see?',p:'sent',row:true,
  opts:[{label:'LTQI',ok:1},{label:'GOLD',ok:0,why:'GOLD was scrambled before it left Aoife’s laptop.'},{label:'Nothing at all',ok:0,why:'Encryption does not hide a message. It can still be copied.'}],
  why:'The criminal sees only the scrambled letters, and they are meaningless.'},
 {q:'Did encryption stop the criminal from copying the message?',p:'sent',
  opts:[{label:'No. It was copied, but the criminal cannot read it.',ok:1},{label:'Yes. Nobody can copy an encrypted message.',ok:0}],
  why:'Encrypted data can still be stolen. Without the key it is meaningless.'},
 {q:'LTQI reaches Twirl’s server. What does the server need to turn it back into GOLD?',p:'sent',row:true,
  opts:[{label:'The key',ok:1},{label:'A backup',ok:0,why:'A backup is a copy of files. It cannot unscramble anything.'},{label:'A firewall',ok:0,why:'A firewall checks data going in and out. It cannot unscramble anything.'}],
  why:'The key scrambled the message, and the key unscrambles it when it arrives.'},
 {q:'When was Aoife’s message encrypted?',p:'sent',
  opts:[{label:'Before it left her laptop',ok:1},{label:'After it reached Twirl’s server',ok:0}],
  why:'Data is encrypted before it is sent, so it is already scrambled if somebody copies it on the way.'}];
function scThief(i){
  gmStage(2);const d=SC_THIEF[i],last=i===SC_THIEF.length-1;
  ddAsk({q:`<span class="dd-count">Question ${i+1} of ${SC_THIEF.length}</span> ${d.q}`,row:d.row,
   panel:`<div class="sc-road"><div><span>👩</span><small>Aoife’s laptop</small></div><i class="sc-line"></i><div class="sc-spy"><span>🕵️</span><small>The criminal</small></div><i class="sc-line"></i><div><span>🖥️</span><small>Twirl’s server</small></div></div>`,
   opts:d.row?gmShuffle(d.opts):d.opts,why:d.why,lost:SC_LOST,nextLabel:last?'Finish →':'Next question →',
   next:()=>last?gmEnd(gmStars(GM.lives,3),'The criminal got nonsense 🎉','A key scrambles data before it is sent. If a criminal copies it, it is meaningless. The same key turns it back when it arrives.'):scThief(i+1)});
}

/* ---- level 2: firewall, then backup ---- */
const SW_LOST=['Twirl has had to close for the day','Read the lessons about firewalls and backups again, then have another go.'];
const SW_BITS=[
 {d:'in',ic:'🌐',t:'Aoife’s laptop asks for the Twirl home page',ok:1,y:'Asking for a web page breaks no rule.',n:'Aoife cannot see the website. Asking for a web page breaks no rule.'},
 {d:'in',ic:'📎',t:'An email attachment with a Trojan horse inside',ok:0,y:'It contains malware, so it breaks rule 1.',n:'The Trojan horse is now on Beth’s laptop. It contains malware, so it breaks rule 1.'},
 {d:'in',ic:'🛍️',t:'An order from a customer for a green dress',ok:1,y:'A customer’s order breaks no rule.',n:'Twirl has lost an order. A customer’s order breaks no rule.'},
 {d:'out',ic:'⌨️',t:'A log file of every key Cara pressed, going to an unknown address',ok:0,y:'It is going to an unknown address, so it breaks rule 3.',n:'A criminal now has Cara’s password. The file was going to an unknown address, so it breaks rule 3.'},
 {d:'in',ic:'🪱',t:'A worm from a computer in another country',ok:0,y:'A worm is malware, so it breaks rule 1.',n:'The worm is copying itself across Twirl’s computers. A worm is malware, so it breaks rule 1.'},
 {d:'out',ic:'🌐',t:'The Twirl home page, going to Aoife’s laptop',ok:1,y:'Aoife asked for this page. Sending it breaks no rule.',n:'Aoife is looking at an empty screen. Sending a web page breaks no rule.'},
 {d:'in',ic:'🥷',t:'Somebody who is not staff, trying to open the customer list',ok:0,y:'Only staff may open the customer list, so it breaks rule 2.',n:'A stranger is reading the customer list. Only staff may open it, so it breaks rule 2.'},
 {d:'in',ic:'✉️',t:'A customer’s email asking about dress sizes',ok:1,y:'An ordinary email breaks no rule.',n:'The customer is still waiting for an answer. An ordinary email breaks no rule.'}];
function sim_wall(area,finish){
  gmOpen(area,{title:'Twirl Under Attack',icon:'🧱',stages:['The firewall','The backup plan','A bad week'],lives:4,finish,bot:'👩‍💻'});
  gmBanner('You are the firewall','A firewall checks all data entering and leaving Twirl’s network. Eight pieces of data are on their way. Check each one against the rules. Should it be let through or blocked?','Check the first piece →',()=>swBit(0));
}
function swBit(i){
  const d=SW_BITS[i],inn=d.d==='in';gmStage(0);gmMsg('');GM.state='play';
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Data ${i+1} of ${SW_BITS.length}</span> <b>${inn?'Entering':'Leaving'} Twirl’s network:</b> ${d.t}</div>
   <div class="sw-two"><div class="sw-rules"><b>The rules: block</b><ol><li>anything that contains malware</li><li>anybody who is not staff opening the customer list</li><li>any file going to an unknown address</li></ol><p>Let everything else through.</p></div>
   <div class="sw-map"><div class="sw-zone"><small>The Internet</small><span>🌍</span></div><div class="sw-wall"><small>Firewall</small></div><div class="sw-zone sw-home"><small>Twirl’s network</small><span>💻</span></div><div class="sw-bit ${inn?'in':'out'}" id="swBit"><span>${d.ic}</span></div></div></div>
   <div class="btn-row-sm sw-btns"><button class="btn btn-success" id="swYes">✅ Let it through</button><button class="btn btn-primary sw-no" id="swNo">⛔ Block it</button></div>`;
  const go=let_=>{
    if(GM.state!=='play')return;GM.state='fb';document.removeEventListener('keydown',key);
    $('swYes').disabled=$('swNo').disabled=true;const right=!!let_===!!d.ok,b=$('swBit');b.classList.add(let_?'through':'stop');
    const last=i===SW_BITS.length-1;let out=false;
    if(right){sfx(let_?'good':'hit');gmMsg(`Right: ${let_?'let through':'blocked'}. ${d.y}`,'correct');}
    else{out=gmLose();b.classList.add('oops');gmMsg(d.n,'wrong');}
    if(out)return gmGo('See what happened →',()=>gmEnd(0,SW_LOST[0],SW_LOST[1]));
    gmGo(last?'Plan the backup →':'Check the next piece →',()=>last?gmBanner('The orders live on one laptop','Every order is saved on Cara’s laptop, about 20 new orders each day. If that laptop breaks, they are all gone. Can you plan a backup that saves them?','Plan the backup →',swPlan):swBit(i+1));
  };
  const key=e=>{if(!$('swBit')){document.removeEventListener('keydown',key);return;}if(e.key==='1')go(1);if(e.key==='2')go(0);};
  document.addEventListener('keydown',key);$('swYes').onclick=()=>go(1);$('swNo').onclick=()=>go(0);
}
const SW_WHERE=[['same','Another folder on Cara’s laptop'],['drive','A portable hard drive kept in the shop'],['desk','The desktop of Cara’s laptop']];
const SW_WHEN=[['year','Once a year'],['beth','Whenever Beth remembers'],['night','By itself, every night']];
const SW_DAYS=['Mon','Tue','Wed','Thu'];
function swPlan(){
  gmStage(1);gmMsg('');GM.state='play';const pick={where:'',when:''};
  const grp=(k,a)=>a.map(([v,t])=>`<button class="sw-opt" data-k="${k}" data-v="${v}" aria-pressed="false">${t}</button>`).join('');
  $('gmMain').innerHTML=`<div class="gm-q"><b>Plan Twirl’s backup.</b> Choose one answer in each box. Then run the week and see how many orders are saved.</div>
   <div class="sw-plan"><div class="sw-box"><b>Where is the copy kept?</b>${grp('where',SW_WHERE)}</div><div class="sw-box"><b>When is the copy made?</b>${grp('when',SW_WHEN)}</div></div>
   <div class="btn-row-sm"><button class="btn btn-success" id="swRun" disabled>► Run the week</button></div>`;
  $('gmMain').querySelectorAll('.sw-opt').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;pick[b.dataset.k]=b.dataset.v;sfx('tick');
    $('gmMain').querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x=>{const s=x===b;x.classList.toggle('on',s);x.setAttribute('aria-pressed',s);});
    $('swRun').disabled=!(pick.where&&pick.when);});
  $('swRun').onclick=()=>swWeek(pick);
}
function swWeek(pick){
  GM.state='run';const apart=pick.where==='drive',nightly=pick.when==='night',old=pick.when==='beth';
  /* orders copied so far at each day's end: every night = all; Beth last remembered on Monday; once a year = none of this week's */
  const copied=d=>nightly?d*20:old?20:0;
  $('gmMain').innerHTML=`<div class="gm-q"><b id="swHead">The week is running.</b> <span id="swSay">New orders are being saved on Cara’s laptop.</span></div>
   <div class="sw-week">${SW_DAYS.map(d=>`<div class="sw-day" data-d="${d}">${d}</div>`).join('')}</div>
   <div class="sw-two sw-eq"><div class="sw-store" id="swLap"><span>💻</span><b>Cara’s laptop</b><p>Orders this week: <b id="swA">0</b></p></div><div class="sw-store" id="swCop"><span>${apart?'💽':'📁'}</span><b>${apart?'Portable hard drive':'The copy, on the same laptop'}</b><p>Orders copied: <b id="swB">0</b></p></div></div>`;
  const alive=()=>$('swA')&&$('swA').isConnected;let d=0;
  const day=()=>{if(!alive())return;d++;$('gmMain').querySelectorAll('.sw-day')[d-1].classList.add('on');$('swA').textContent=d*20;sfx('tick');
    if(d<4){setTimeout(()=>{if(alive())$('swB').textContent=copied(d);},450);return setTimeout(day,1150);}
    setTimeout(smash,1100);};
  const smash=()=>{if(!alive())return;sfx('alarm');shakeScreen();$('swHead').textContent='Thursday, 4 o’clock.';$('swSay').textContent='Cara drops her laptop down the stairs. It will not switch on.';$('swLap').classList.add('dead');if(!apart)$('swCop').classList.add('dead');setTimeout(end,1500);};
  const end=()=>{if(!alive())return;GM.state='fb';const saved=apart?copied(3):0;
    if(apart&&nightly){gmMsg(`<b>60 of the 80 orders are safe.</b> They were copied to the hard drive on Monday, Tuesday and Wednesday night. Only today’s 20 orders have to be typed in again.`,'correct');sfx('combo');return gmGo('Carry on with the week →',()=>swBad(0));}
    const out=gmLose();
    const why=!apart?'The copy was on the same laptop, so it broke too. Keep the copy on a different storage device.':old?'Beth remembered on Monday, then forgot. A backup that runs by itself never forgets.':'The last copy was made months ago, so this week’s orders are not on it.';
    gmMsg(`<b>${80-saved} of the 80 orders are lost.</b> ${why}`,'wrong');
    if(out)return gmGo('See what happened →',()=>gmEnd(0,SW_LOST[0],SW_LOST[1]));
    gmGo('Change the plan →',swPlan);};
  setTimeout(day,700);
}
const SW_BAD=[
 {q:'Cara has a new laptop, but there are no orders on it. What should she do?',
  opts:[{label:'Restore the orders from the backup',ok:1},{label:'Encrypt the new laptop',ok:0,why:'Encryption scrambles data. It cannot bring lost files back.'},{label:'Change her password',ok:0,why:'A new password keeps other people out. It cannot bring lost files back.'}],
  why:'The copy on the hard drive is used to put the lost files back.'},
 {q:'On Friday Beth plugs in a USB memory stick that has a virus on it. The firewall did not stop the virus. Why not?',
  opts:[{label:'The virus did not come in through the network',ok:1},{label:'A firewall only checks data that is leaving',ok:0,why:'A firewall checks data entering and leaving the network.'}],
  why:'The firewall checks data entering and leaving the network. This virus was carried in on a memory stick.'},
 {q:'Which software finds the virus and removes it from Beth’s laptop?',row:true,
  opts:[{label:'Antivirus software',ok:1},{label:'Backup software',ok:0,why:'A backup copies files. It does not look for malware.'},{label:'Encryption software',ok:0,why:'Encryption scrambles data. It does not look for malware.'}],
  why:'Antivirus software looks through a computer for malware and removes it.'}];
function swBad(i){
  gmStage(2);const d=SW_BAD[i],last=i===SW_BAD.length-1;
  ddAsk({q:`<span class="dd-count">Question ${i+1} of ${SW_BAD.length}</span> ${d.q}`,row:d.row,opts:gmShuffle(d.opts),why:d.why,lost:SW_LOST,nextLabel:last?'Finish →':'Next question →',
   next:()=>last?gmEnd(gmStars(GM.lives,4),'Twirl is still open 🎉','The firewall checked all data entering and leaving. The backup brought the lost orders back. Antivirus software removed the virus.'):swBad(i+1)});
}

const ACT={
title:'Scramble',icon:'🔐',
intro:'Criminals are trying to copy Twirl’s messages, break into its network and wreck its files. Your mission: scramble the messages, stand guard as the firewall, and plan a backup that saves the shop.',
topics:'Encryption, firewalls, antivirus software and backup',
ranks:['Chief of Security','Network Guard','Shop Assistant','New starter: revise and retry'],
next:{href:'activity5.html',label:'Next: Address Bar'},
teach:[
{teaches:['encryption'],html:`<div class="teach-card"><h3>🔐 Encryption</h3><p><span class="term">Encryption</span> scrambles data, using a <b>key</b>, before it is sent across a network.</p><table class="gm-tbl"><tr><th>Before it is sent</th><th>On its way</th><th>When it arrives</th></tr><tr><td>A key scrambles the data</td><td>Anybody who copies it sees something meaningless</td><td>The key unscrambles the data</td></tr></table><p>Encrypted data can still be stolen. Without the key, nobody can read it.</p><p>In this game the key is a small number. Real keys are so long that nobody can guess them.</p><div class="tip-box">Exam focus: for two marks say that the data is scrambled using a key, and that it is meaningless if it is intercepted. Intercepted means copied on its way.</div></div>`},
{teaches:['firewall','antivirus'],html:`<div class="teach-card"><h3>🧱 Firewall and antivirus software</h3><p>A <span class="term">firewall</span> is software or hardware that checks all data entering <b>and</b> leaving a network. Data that breaks the rules is blocked. This helps to keep out viruses and hackers.</p><p><span class="term">Antivirus software</span> looks through a computer for malware and removes it.</p><div class="tip-box">Exam focus: a firewall checks data going both ways. An answer that says only “entering” is missing half of its job.</div></div>`},
{teaches:['backup'],html:`<div class="teach-card"><h3>💽 Backup</h3><p>A <span class="term">backup</span> is a copy of your files, kept on a <b>different storage device</b>.</p><p>If files are lost, deleted or damaged, the copy is used to put them back. This is called restoring the files.</p><p>A backup can be set to run by itself, for example every night, so that nobody has to remember.</p><div class="tip-box">Exam focus: a copy kept on the same computer is lost with that computer.</div></div>`}],
rounds:[
{title:'Scramble',teachAt:[0],mode:'sim',sim:'scramble',heading:'Scramble the messages so that a criminal cannot read them',tip:'The key tells you how many places to move each letter along the alphabet. Click a letter, or type it.',tasks:[]},
{title:'Twirl Under Attack',teachAt:[1,2],mode:'sim',sim:'wall',heading:'Be the firewall, then plan the backup',tip:'Check each piece of data against the three rules. Then choose where the backup is kept and when it is made.',tasks:[]},
{title:'Which Protection?',teachAt:[],variant:'fall',heading:'Which protection does each sentence describe?',tip:'Scrambling is encryption. A copy is a backup. Checking data in and out is a firewall. Finding malware is antivirus software.',
 choices:[{key:'e',label:'Encryption'},{key:'b',label:'Backup'},{key:'f',label:'Firewall'},{key:'a',label:'Antivirus software'}],tasks:[
 {type:'classify',text:'Uses a key to scramble data before it is sent',answer:'e',src:'CY Encryption',feedback:'Scrambling data with a key is encryption.'},
 {type:'classify',text:'Makes stolen data meaningless to the criminal who has it',answer:'e',src:'CY Encryption',feedback:'Without the key, encrypted data cannot be read.'},
 {type:'classify',text:'Turns a message back into words with a key when it arrives',answer:'e',src:'Practice, CY Encryption',feedback:'The key unscrambles the data when it arrives.'},
 {type:'classify',text:'Keeps a copy of files on a different storage device',answer:'b',src:'CY Backup',feedback:'A backup is a copy kept on a different storage device.'},
 {type:'classify',text:'Brings back the bookings after Niamh deletes them by mistake',answer:'b',src:'Practice, CY Backup',feedback:'The deleted file is restored from the copy.'},
 {type:'classify',text:'Saves a shop’s files when its only laptop is stolen',answer:'b',src:'Practice, CY Backup',feedback:'The copy was on a different storage device, so the files are not lost.'},
 {type:'classify',text:'Checks all data entering and leaving a network',answer:'f',src:'CY Firewall',feedback:'A firewall checks data going both ways.'},
 {type:'classify',text:'Blocks data that breaks the network’s rules',answer:'f',src:'CY Firewall',feedback:'A firewall lets data through or blocks it, using rules.'},
 {type:'classify',text:'Stops a hacker’s computer from connecting to the shop’s network',answer:'f',src:'Practice, CY Firewall',feedback:'The hacker’s data breaks the rules, so the firewall blocks it.'},
 {type:'classify',text:'Looks through a laptop for malware and removes it',answer:'a',src:'CY Antivirus',feedback:'Finding and removing malware is the job of antivirus software.'},
 {type:'classify',text:'Finds a virus in a file on a USB memory stick and deletes it',answer:'a',src:'Practice, CY Antivirus',feedback:'The virus is already on the stick, so antivirus software has to find it.'},
 {type:'classify',text:'Warns you that a key logger is installed on your computer',answer:'a',src:'Practice, CY Antivirus',feedback:'A key logger is malware, so antivirus software looks for it.'}
 ]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🦹',name:'The Interceptor'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',
 pool:[[[PP.en2018],1],[[PP.en2021,PP.en2022,PP.en2023],1],[[PP.en2024],1],[[PP.ba2022,PP.ba2021,PP.ba2024],1],[[PP.ba2023,PP.ba2026],1],[[PP.fw2021],1],[[PP.fw2018,PP.fw2022],1],[[PP.av2025],1]],tasks:[]}
]};
