/* ===== Activity 2: Storm Week. Storage, backup and security, and what happens when the internet stops. ===== */
const SW_LOST=['The week went wrong','Read the lessons about storage, backup, security and the internet connection again, then have another go.'];
/* each day: one right choice (ok), one or more that go wrong. cost in pounds. sc: what the scene shows afterwards */
const SW_DAYS=[
 {d:'Monday',sky:'🌤️',story:'Every animal’s record is saved on the office computer in Newry. Maeve, the vet, is in Omagh, and she needs to read the records today.',ask:'How should Maeve get the records?',
  clue:'Maeve needs the records today, and again every other day. Which choice lets her open them in Omagh whenever she needs them?',
  opts:[{t:'Move the records into the cloud',c:10,ok:1,r:'Maeve opens the records in Omagh straight away. Anybody with permission and an internet connection can read them.'},
   {t:'Ask Maeve to drive to Newry and read them',c:20,r:'Maeve spends two hours on the road and runs out of time to see every animal.'},
   {t:'Post a USB stick with the records on it',c:5,r:'The stick takes two days to arrive. By then, some of the records have changed.'}],
  fix:'That evening, Pawprint moves the records into the cloud after all.',sc:{records:'cloud'}},
 {d:'Tuesday',sky:'⛅',story:'It is kitten season. The hard drive in Newry is full, and 500 new photos are waiting to be saved.',ask:'Where should the photos go?',
  clue:'The photos have to be saved today. Which choice gives Pawprint more room at once, without buying hardware?',
  opts:[{t:'Ask the cloud provider for more storage',c:5,ok:1,r:'The storage is ready at once, and Pawprint did not have to buy any hardware.'},
   {t:'Buy another hard drive',c:30,r:'The hard drive costs £30 and does not arrive until Friday. The photos have nowhere to go.'},
   {t:'Delete the old photos to make room',c:0,r:'Three families ask for photos of the animals they gave a home to. The photos are gone.'}],
  fix:'Then Pawprint asks the cloud provider for more storage after all.',sc:{photos:'cloud'}},
 {d:'Wednesday',sky:'🌥️',story:'A volunteer deletes Biscuit’s record from the cloud by mistake. Biscuit needs his medicine at 8 o’clock.',ask:'How can Pawprint get the record back?',
  clue:'The cloud provider makes a second copy of every file at set times. The last one was made on Tuesday night, before the mistake.',
  opts:[{t:'Use the backup that the provider made last night',c:0,ok:1,r:'The provider makes backups by itself, at set times. Biscuit’s record is back in a minute.'},
   {t:'Ask the provider to make a backup now',c:0,r:'It is too late for that. A backup made now would not have Biscuit’s record in it.'},
   {t:'Type the record again from memory',c:0,r:'Nobody is sure how much medicine Biscuit needs, and a wrong guess could hurt him.'}],
  fix:'Then somebody remembers the backup from last night, and the record comes back.',sc:{}},
 {d:'Thursday',sky:'🌥️',story:'Another rescue centre has been hacked. Pawprint’s files can be reached over the internet, so a hacker may try to open them too.',ask:'What should Pawprint do about passwords?',
  clue:'A hacker will try easy passwords first. Which choice is hardest to guess?',
  opts:[{t:'Give each person a strong password, and send a code to their phone',c:5,ok:1,r:'That night, a hacker tries the password “pawprint1”. It does not work, and the records stay private.'},
   {t:'Give everybody the same easy password',c:0,r:'That night, a hacker guesses “pawprint1” and reads the foster carers’ addresses.'},
   {t:'Do nothing, because the provider deals with security',c:0,r:'The provider protects its servers, but it cannot tell when somebody has guessed a password. A hacker gets in that night.'}],
  fix:'The next morning, everybody gets a strong password and a code on their phone.',sc:{}},
 {d:'Friday',sky:'⛈️',flood:1,story:'A huge storm is on its way to Newry, and the office may flood tonight. The records and the photos are in the cloud.',ask:'What should Roisin do about the files?',
  clue:'Look at the picture. Where are the records and the photos saved now? Will the flood reach them there?',
  opts:[{t:'Leave them where they are, in the cloud',c:0,ok:1,r:'The flood ruins the office computer, but the files are on the provider’s servers in a data centre. Nothing is lost.'},
   {t:'Move them all back to the office computer',c:0,r:'The flood ruins the office computer, and the files that were moved there are ruined with it.'},
   {t:'Print every record and keep the paper in the office',c:20,r:'The printing costs £20, and the flood soaks every page.'}],
  fix:'Luckily, the provider still has the files on its servers.',sc:{flood:1}},
 {d:'Saturday',sky:'🌦️',story:'It is open day. Forty videos are being sent to the cloud at once, and everything has slowed down, because the provider limits Pawprint’s bandwidth.',ask:'What should Pawprint do about the videos?',
  clue:'Bandwidth is the amount of data that can be sent in a fixed amount of time. Which choice stops the videos and the records from competing, for the least money?',
  opts:[{t:'Send the videos tonight, when nobody needs the records',c:0,ok:1,r:'The records open quickly all day, and the videos are sent while everybody is asleep.'},
   {t:'Pay the provider for more bandwidth',c:20,dear:1,r:'The videos are sent and the records open quickly, but Pawprint pays £20 extra. Waiting until tonight would have been free.'},
   {t:'Start sending all of the videos a second time',c:0,r:'Now there is twice as much data to send. Everything gets slower, and Maeve waits ten minutes for one record.'}],
  fix:'In the end, Pawprint stops the videos and sends them that night.',sc:{}},
 {d:'Sunday',sky:'🌬️',cut:1,story:'Engineers are mending the broadband line in Omagh today, so the internet may stop there. Maeve has to know which medicine each animal needs.',ask:'How should Pawprint get ready?',
  clue:'If the internet stops, nobody in Omagh can open anything in the cloud. Which choice still works with no internet connection?',
  opts:[{t:'Print today’s medicine list in Omagh this morning',c:2,ok:1,r:'The internet stops at noon. Maeve reads the printed list, and every animal gets its medicine.'},
   {t:'Make another backup in the cloud',c:0,r:'The internet stops at noon. The backup is in the cloud too, so Maeve cannot open that either.'},
   {t:'Open the records in the cloud as usual',c:0,r:'The internet stops at noon. The records are safe, but Maeve cannot open a single one.'}],
  fix:'Roisin reads the list to Maeve over the phone. It takes her all afternoon.',sc:{paper:1}}];
const SW_BUDGET=80;
function sim_stormweek(area,finish){
  gmOpen(area,{title:'Storm Week',icon:'⛈️',stages:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],lives:4,finish,bot:'👩'});
  GM.sw={money:SW_BUDGET,at:{records:'newry',photos:'newry'}};
  gmBanner('You are in charge for one week','Pawprint Rescue has £80 to spend on its files this week, and a storm is coming. Each day, you make one choice and see what happens. A bad choice costs a life, and Pawprint still has to pay to put it right. Can you get every animal safely through to Sunday night?','Start the week →',()=>swDay(0));
}
function swScene(d){
  const s=GM.sw,chip={records:'🐾 Animal records',photos:'📷 Photos'};
  const at=p=>Object.keys(chip).filter(k=>s.at[k]===p).map(k=>`<span class="sw2-f" data-f="${k}">${chip[k]}</span>`).join('');
  return `<div class="sw2-sky" aria-hidden="true">${d.sky}</div>
   <div class="sw2-p${s.flood?' wet':''}" id="swNewry"><b>🖥️ Newry office</b>${s.flood?'<small>The computer is ruined</small>':''}${at('newry')||(s.flood?'':'<small>No files are saved here now</small>')}<i class="sw2-water"></i></div>
   <div class="sw2-p cl" id="swCloud"><b>☁️ The cloud</b><small>Servers in a data centre</small>${at('cloud')}</div>
   <div class="sw2-p${s.cut?' cut':''}" id="swOmagh"><b>💻 Omagh centre</b><small>${s.cut?'🚫 No internet':'Maeve, the vet'}</small>${s.paper?'<span class="sw2-f pap">📄 Medicine list</span>':''}</div>`;
}
/* redraws the picture, and slides each file from where it was to where it is now */
function swMove(d){
  const box=$('swScene'),old={};box.querySelectorAll('[data-f]').forEach(e=>old[e.dataset.f]=e.getBoundingClientRect());
  box.innerHTML=swScene(d);
  box.querySelectorAll('[data-f]').forEach(e=>{const a=old[e.dataset.f],b=e.getBoundingClientRect();if(!a||!e.animate||(Math.abs(a.left-b.left)<2&&Math.abs(a.top-b.top)<2))return;
    e.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:900,easing:'ease-in-out'});});
}
function swDay(n){
  const d=SW_DAYS[n],s=GM.sw;gmStage(n);gmMsg('');GM.state='play';const opts=gmShuffle(d.opts);
  $('gmMain').innerHTML=`<div class="sw2-top"><div class="gm-q"><span class="dd-count">${d.d}</span> ${d.story} <span class="wo-ask">${d.ask}</span></div><div class="sw2-m"><small>Money left</small><b id="swMoney">£${s.money}</b></div></div>
   <div class="sw2-scene" id="swScene">${swScene(d)}</div>
   <div class="sw2-opts">${opts.map((o,i)=>`<button class="sw2-o" data-i="${i}"><b>${o.t}</b><em>${o.c?'£'+o.c:'Free'}</em><span></span></button>`).join('')}</div>
   <div class="btn-row-sm"><button class="btn btn-ghost" id="swHelp">Stuck? Show me</button></div>`;
  const B=[...$('gmMain').querySelectorAll('.sw2-o')];
  $('swHelp').onclick=()=>{if(GM.state!=='play')return;
    const i=B.findIndex((b,j)=>!opts[j].ok&&!opts[j].dear&&!b.disabled);
    if(i<0||B.some(b=>b.disabled))return gmMsg(d.clue,'part');
    B[i].disabled=true;B[i].classList.add('out');B[i].querySelector('span').textContent='This one would go wrong.';gmMsg(d.clue+' One choice that goes wrong has been crossed out.','part');};
  B.forEach((b,i)=>b.onclick=()=>{
    if(GM.state!=='play')return;GM.state='fb';const o=opts[i],right=d.opts.find(x=>x.ok),good=o.ok||o.dear,pay=o.c+(good?0:right.c);
    B.forEach(x=>x.disabled=true);$('swHelp').disabled=true;b.classList.add(o.ok?'ok':o.dear?'dear':'bad');if(!o.ok)B[opts.indexOf(right)].classList.add('best');
    s.money-=pay;$('swMoney').textContent=s.money<0?'−£'+-s.money:'£'+s.money;$('swMoney').classList.toggle('low',s.money<10);
    Object.entries(d.sc).forEach(([k,v])=>{if(k==='records'||k==='photos')s.at[k]=v;else if(k!=='paper'||o.ok)s[k]=v;});if(d.cut)s.cut=1;
    swMove(d);if(d.flood){const w=$('swNewry');w.classList.remove('wet');void w.offsetWidth;w.classList.add('wet');sfx('alarm');}
    let out=false;if(good)sfx('good');else out=gmLose();
    const bill=pay?` Pawprint pays £${pay}${!good&&o.c&&right.c?` altogether: £${o.c} for this choice, and £${right.c} to put it right`:''}.`:'';
    gmMsg((good?'':'That went wrong. ')+o.r+(good?(o.dear?'':bill):' '+d.fix+bill),o.ok?'correct':o.dear?'part':'wrong');
    if(out)return gmGo('See how the week ended →',()=>gmEnd(0,SW_LOST[0],SW_LOST[1]));
    if(s.money<0)return gmGo('See how the week ended →',()=>gmEnd(0,'The money ran out',`Pawprint spent more than the £${SW_BUDGET} it had. Look at the price of each choice as well as what it does, then have another go.`));
    n<SW_DAYS.length-1?gmGo(`Go to ${SW_DAYS[n+1].d} →`,()=>swDay(n+1)):gmGo('Finish the week →',()=>gmEnd(gmStars(GM.lives,4),'Every animal is safe 🎉',`Pawprint got through the storm with £${s.money} left.`));
  });
}
/* ---------- second game: the provider's advert ---------- */
const AD_LOST=['The advert went out with mistakes in it','Read the lessons about the advantages and disadvantages of the cloud again, then have another go.'];
const AD_LINES=[
 {t:'We make backups of your files by ourselves, at set times.',ok:1,y:'The provider makes the backups, so nobody at Pawprint has to remember to do it.'},
 {t:'Your files open at any time, even when your internet is down.',ok:0,y:'Without an internet connection, nobody can reach a file in the cloud.'},
 {t:'You can ask for more storage without buying hardware.',ok:1,y:'The storage is on the provider’s servers.'},
 {t:'No hacker can ever reach your files.',ok:0,y:'The files can be reached over the internet, so there is always some risk.'},
 {t:'You can send as much data as you like, and it never slows down.',ok:0,y:'A provider may limit the bandwidth, or charge extra for more.'},
 {t:'You can open your files anywhere with an internet connection.',ok:1,y:'The files are on a server that is reached over the internet.'}];
const AD_FIX=[
 {bad:1,good:'You need an internet connection to open your files.',
  w:[['Your files are deleted when your internet is down.','The files are still safe on the server. They just cannot be reached.'],['Your files open without the internet if you have a backup.','The backup is in the cloud too, so it cannot be reached either.']]},
 {bad:3,good:'Strong passwords help to keep hackers out of your files.',
  w:[['Hackers can only reach files on a hard drive.','Files in the cloud can be reached over the internet, so hackers may try to reach them too.'],['Our backups stop hackers from reading your files.','A backup is a second copy. It does not stop anybody from reading the first one.']]},
 {bad:4,good:'There is a limit on your bandwidth, and more costs extra.',
  w:[['There is a limit on your bandwidth, so your files will be deleted.','A bandwidth limit slows the files down. It does not delete them.'],['You can send files faster if you ask for more storage.','Storage is how much can be kept. Bandwidth is how much can be sent in a fixed amount of time.']]}];
function sim_advert(area,finish){
  gmOpen(area,{title:'Honest Advert',icon:'📰',stages:['Check','Fix 1','Fix 2','Fix 3'],lives:4,finish,bot:'🧑‍💼'});
  gmBanner('Is this advert telling the truth?','SkyShelf is a cloud provider. It wants Pawprint to pay for its storage, and it has sent an advert. Some of the lines are true. Some promise too much. Can you find the ones that are not true, and put them right?','Read the advert →',adCheck);
}
function adCheck(){
  gmStage(0);gmMsg('');GM.state='play';let slip=false;const say2={};const order=gmShuffle(AD_LINES.map((_,i)=>i));
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">The advert</span> Press True or Not true beside every line. Then press Check.</div>
   <div class="ad-box"><div class="ad-h"><b>☁️ SkyShelf</b><span>Cloud storage for your organisation</span></div>${order.map(i=>`<div class="ad-l" data-i="${i}"><p>${AD_LINES[i].t}<small></small></p><div><button data-v="1" aria-pressed="false">True</button><button data-v="0" aria-pressed="false">Not true</button></div></div>`).join('')}</div>
   <div class="btn-row-sm"><button class="btn btn-success" id="adGo" disabled>Check</button><button class="btn btn-ghost" id="adHelp">Stuck? Show me</button></div>`;
  const L=i=>$('gmMain').querySelector(`.ad-l[data-i="${i}"]`);
  const set=(i,v)=>{say2[i]=v;L(i).classList.remove('ok','no');L(i).querySelector('small').textContent='';L(i).querySelectorAll('button').forEach(b=>{const on=+b.dataset.v===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});$('adGo').disabled=Object.keys(say2).length<6;};
  order.forEach(i=>L(i).querySelectorAll('button').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;sfx('tick');set(i,+b.dataset.v);}));
  $('adHelp').onclick=()=>{if(GM.state!=='play')return;const i=order.find(k=>say2[k]!==AD_LINES[k].ok);
    if(i===undefined)return gmMsg('Every line you have marked is right. Press Check.','part');
    set(i,AD_LINES[i].ok);L(i).classList.add('ok');L(i).querySelector('small').textContent=AD_LINES[i].y;gmMsg(`One line has been done for you: “${AD_LINES[i].t}” Read the reason under it. Then look for words such as “never”, “ever” and “any time” in the other lines. They often promise too much.`,'part');};
  $('adGo').onclick=()=>{
    if(GM.state!=='play')return;const bad=order.filter(i=>say2[i]!==AD_LINES[i].ok);
    if(bad.length){let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      bad.forEach(i=>{L(i).classList.add('no');L(i).querySelector('small').textContent=AD_LINES[i].y;});
      gmMsg(`Not yet. ${bad.length===1?'One line is':bad.length+' lines are'} marked wrongly. Read the reason under ${bad.length===1?'it':'each one'}, then change your answer.`,'wrong');
      if(out)return gmGo('See what happened →',()=>gmEnd(0,AD_LOST[0],AD_LOST[1]));return;}
    GM.state='fb';sfx('good');$('adGo').disabled=$('adHelp').disabled=true;order.forEach(i=>{L(i).classList.add('ok');L(i).querySelector('small').textContent=AD_LINES[i].y;});
    gmMsg('Right. Three lines are true, and three promise too much.','correct');gmGo('Put the first one right →',()=>adFix(0));
  };
}
function adFix(k){
  gmStage(k+1);const f=AD_FIX[k],b=AD_LINES[f.bad];
  ddAsk({q:`<span class="dd-count">Fix ${k+1} of 3</span> This line is not true. Which line should go in its place?`,
   panel:`<div class="ad-box one"><div class="ad-h"><b>☁️ SkyShelf</b></div><div class="ad-l no"><p><s>${b.t}</s></p></div></div>`,
   opts:gmShuffle([{label:f.good,ok:1},...f.w.map(w=>({label:w[0],ok:0,why:w[1]}))]),why:f.good.charAt(0).toLowerCase()+f.good.slice(1),
   lost:AD_LOST,nextLabel:k<2?'Next line →':'Finish the advert →',next:()=>k<2?adFix(k+1):gmEnd(gmStars(GM.lives,4),'An honest advert 🎉','It says what the cloud is good at, and what can go wrong.')});
}
const ACT={
title:'Storm Week',icon:'⛈️',
intro:'A storm is coming, and Pawprint Rescue has £80 to spend on looking after its files. Your mission: make the right choice every day for a week, and find the lines in an advert that promise too much.',
topics:'Storage, backup, opening files from anywhere, internet failure, bandwidth, security',
ranks:['Cloud expert','Storm beater','Good planner','New starter: revise and retry'],
next:{href:'activity3.html',label:'Because…'},
teach:[
 {teaches:['storage','backup','anywhere'],html:`<div class="teach-card"><h3>💾 What the cloud is good at</h3><table class="gm-tbl"><tr><th>Advantage</th><th>Why it helps an organisation</th></tr><tr><td><b>Access from anywhere</b></td><td>Workers can open the files in any place, on any device with an internet connection.</td></tr><tr><td><b>More storage</b></td><td>The organisation can ask for more storage without buying more hardware.</td></tr><tr><td><b>Backup and recovery</b></td><td>The provider makes backups by itself, at set times, so a lost file can be recovered.</td></tr></table><p>A <span class="term">backup</span> is a second copy of a file. <span class="term">Recovery</span> means getting the file back from the copy.</p><div class="tip-box">Exam focus: “backup” alone does not get the mark. Say that the provider makes the backups.</div></div>`},
 {teaches:['downtime','bandwidth','security'],html:`<div class="teach-card"><h3>⚠️ What can go wrong</h3><table class="gm-tbl"><tr><th>Disadvantage</th><th>What happens</th></tr><tr><td><b>Downtime</b></td><td>If the internet connection stops, nobody can open the files. Time when a system cannot be used is called <span class="term">downtime</span>.</td></tr><tr><td><b>Limited bandwidth</b></td><td>The provider may limit the bandwidth, or charge extra for more.</td></tr><tr><td><b>Security</b></td><td>The files can be reached over the internet, so hackers may try to reach them.</td></tr></table><p><span class="term">Bandwidth</span> is the amount of data that can be sent in a fixed amount of time, such as one second.</p><div class="tip-box">A strong password helps to keep hackers out. It does not make the files completely safe.</div></div>`}
],
rounds:[
 {title:'Storm Week',teachAt:[0,1],mode:'sim',sim:'stormweek',heading:'Seven days of choices for the rescue centre',tip:'Look at the price of each choice, and think about what could happen next.',tasks:[]},
 {title:'Honest Advert',teachAt:[],mode:'sim',sim:'advert',heading:'Find the lines that promise too much',tip:'The cloud is good at many things, but it needs an internet connection, and no system is completely safe.',tasks:[]},
 {title:'For or Against?',teachAt:[],variant:'belt',heading:'Is it an advantage or a disadvantage of using the cloud?',tip:'Ask yourself: does this help the organisation, or cause it a problem?',
  choices:[{key:'adv',label:'Advantage'},{key:'dis',label:'Disadvantage'}],
  tasks:[
   {type:'classify',text:'Workers can open the files in any place with an internet connection',answer:'adv',src:'Practice, CC Access anywhere',feedback:'The files are on a server, so workers are not tied to one computer.'},
   {type:'classify',text:'Nobody can open the files when the internet connection stops',answer:'dis',src:'Practice, CC Downtime',feedback:'This is downtime: time when the system cannot be used.'},
   {type:'classify',text:'The provider makes backups by itself, at set times',answer:'adv',src:'Practice, CC Backup',feedback:'A lost file can be recovered from the copy.'},
   {type:'classify',text:'Hackers may try to reach the files over the internet',answer:'dis',src:'Practice, CC Security',feedback:'This is a security risk.'},
   {type:'classify',text:'An organisation can get more storage without buying hardware',answer:'adv',src:'Practice, CC Storage',feedback:'The organisation asks the provider for more.'},
   {type:'classify',text:'The provider may limit the bandwidth',answer:'dis',src:'Practice, CC Bandwidth',feedback:'Less data can be sent each second, so large files take longer.'},
   {type:'classify',text:'A flood in the office does not harm the files',answer:'adv',src:'Practice, CC Data centre',feedback:'The files are on the provider’s servers, in a data centre.'},
   {type:'classify',text:'The organisation may have to pay extra to send a lot of data',answer:'dis',src:'Practice, CC Bandwidth',feedback:'Some providers charge extra for more bandwidth.'},
   {type:'classify',text:'A file deleted by mistake can be recovered from the provider’s copy',answer:'adv',src:'Practice, CC Backup',feedback:'This is called backup and recovery.'},
   {type:'classify',text:'If the provider’s servers stop working, the organisation has to wait',answer:'dis',src:'Practice, CC Downtime',feedback:'The organisation relies on the provider, so this is downtime too.'},
   {type:'classify',text:'A worker can use a phone, a tablet or a laptop to open the same file',answer:'adv',src:'Practice, CC Access anywhere',feedback:'Any device with an internet connection can be used.'},
   {type:'classify',text:'Private data could be stolen if somebody guesses a password',answer:'dis',src:'Practice, CC Security',feedback:'A strong password helps to keep hackers out.'}]},
 {title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🌊',name:'The Flood'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',
  pool:[[[PP.di2018],1],[[PP.ri2024],1],[[PP.ad2023],1]],tasks:[]}
]};
