/* ===== Activity 1: Who Can Open It? What cloud computing is, where a file is kept, and paying for what you use. ===== */
const WO_LOST=['Nobody could find the record','Read the lessons about the cloud and opening files from anywhere again, then have another go.'];
const WO_DEV={
 newry:{icon:'🖥️',place:'Newry centre',who:'Roisin’s office computer'},
 omagh:{icon:'💻',place:'Omagh centre',who:'Maeve the vet’s laptop'},
 coleraine:{icon:'🖥️',place:'Coleraine centre',who:'The front desk computer'},
 ellen:{icon:'📱',place:'Ellen’s house',who:'The foster carer’s phone'}};
/* keep: where the file is saved. can: who can open it. tags: what the pupil sees on a device. no/yes: the reason, device by device */
const WO_DAYS=[
 {day:'Monday',keep:'newry',can:['newry'],story:'Biscuit’s record is saved on the hard drive of Roisin’s computer in Newry, and nowhere else. Everything is working.',tags:{},
  no:{omagh:'The file is on the hard drive in Newry. This laptop cannot reach it.',coleraine:'The file is on the hard drive in Newry. This computer cannot reach it.',ellen:'The file is on the hard drive in Newry. This phone cannot reach it.'},
  yes:{newry:'The file is on this computer’s own hard drive.'},
  why:'A file on a hard drive can only be opened on that computer.'},
 {day:'Wednesday',keep:'cloud',can:['newry','omagh','coleraine','ellen'],story:'Roisin has moved Biscuit’s record into the cloud. Everything is working, and every device is online.',tags:{},no:{},
  yes:{newry:'This computer has an internet connection.',omagh:'This laptop has an internet connection.',coleraine:'This computer has an internet connection.',ellen:'This phone has an internet connection.'},
  why:'The file is on the provider’s server now, so any device with an internet connection can open it.'},
 {day:'Friday',keep:'cloud',can:['omagh','coleraine','ellen'],story:'A storm floods the Newry office. Roisin’s computer is ruined. Biscuit’s record is in the cloud.',tags:{newry:'🌊 Ruined by the flood'},
  no:{newry:'This computer is ruined, so it cannot open anything.'},
  yes:{omagh:'This laptop has an internet connection.',coleraine:'This computer has an internet connection.',ellen:'This phone has an internet connection.'},
  why:'The flood ruined the computer, but the record was never on it. The record is safe on the provider’s server.'},
 {day:'Saturday',keep:'cloud',can:['newry','omagh','coleraine','ellen'],story:'Roisin has a new computer. Ellen is out walking Biscuit. She has no Wi-Fi, so her phone uses mobile data.',tags:{newry:'✨ New computer',ellen:'📶 Mobile data'},no:{},
  yes:{newry:'The new computer has an internet connection.',omagh:'This laptop has an internet connection.',coleraine:'This computer has an internet connection.',ellen:'Mobile data is an internet connection too.'},
  why:'The place does not matter and the device does not matter. Each one has an internet connection.'},
 {day:'Sunday',keep:'cloud',can:['newry','coleraine','ellen'],story:'The broadband in Omagh stops working, so Maeve’s laptop has no internet connection. Ellen is back at home.',tags:{omagh:'🚫 No internet'},
  no:{omagh:'This laptop has no internet connection, so it cannot reach the cloud.'},
  yes:{newry:'This computer has an internet connection.',coleraine:'This computer has an internet connection.',ellen:'This phone has an internet connection.'},
  why:'The record is safe, but Maeve cannot reach it. Without an internet connection, nobody can open a file in the cloud.'}];
function sim_whoopen(area,finish){
  gmOpen(area,{title:'Who Can Open It?',icon:'🐾',stages:WO_DAYS.map(d=>d.day),lives:4,finish,bot:'👩'});
  gmBanner('Biscuit needs his medicine at 8 o’clock','Pawprint Rescue finds homes for dogs and cats. Biscuit’s record says which medicine he needs. People in four places may have to read it. Can you work out who can open it?','Start with Monday →',()=>woDay(0));
}
function woDay(n){
  const d=WO_DAYS[n],ids=Object.keys(WO_DEV);gmStage(n);gmMsg('');GM.state='play';const pick=new Set();let slip=false;
  const file='<span class="wo-file" id="woFile"><img src="img/biscuit.jpg" alt=""><b>Biscuit’s record</b></span>';
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">${d.day}</span> ${d.story} <span class="wo-ask">Click every device that can open the record. Then press Check.</span></div>
   <div class="wo-map" id="woMap"><svg id="woSvg" aria-hidden="true"></svg>
    <div class="wo-cloud${d.keep==='cloud'?' has':''}" id="woCloud"><img src="img/datacentre.jpg" alt="Rows of servers in a data centre"><div><b>☁️ The cloud</b><small>The provider’s server, in a data centre</small>${d.keep==='cloud'?file:'<small class="wo-none">Nothing saved here</small>'}</div></div>
    <div class="wo-devs">${ids.map(k=>`<button class="wo-dev${d.keep===k?' has':''}" data-k="${k}" aria-pressed="false"><span class="wo-i">${WO_DEV[k].icon}</span><b>${WO_DEV[k].place}</b><small>${WO_DEV[k].who}</small>${d.tags[k]?`<em>${d.tags[k]}</em>`:''}${d.keep===k?file:''}<span class="wo-why"></span></button>`).join('')}</div></div>
   <div class="btn-row-sm"><button class="btn btn-success" id="woCheck" disabled>Check</button><button class="btn btn-ghost" id="woHelp">Stuck? Show me</button></div>`;
  const el=k=>$('woMap').querySelector(`[data-k="${k}"]`);
  const why=(k,t,c)=>{el(k).querySelector('.wo-why').textContent=t;el(k).classList.remove('yes','no');el(k).classList.add(c);};
  const line=(k,c)=>{const m=$('woMap').getBoundingClientRect(),a=$('woFile').getBoundingClientRect(),b=el(k).getBoundingClientRect();
    return `<line class="${c}" x1="${a.left+a.width/2-m.left}" y1="${a.bottom-m.top}" x2="${b.left+b.width/2-m.left}" y2="${b.top-m.top}"/>`;};
  ids.forEach(k=>el(k).onclick=()=>{if(GM.state!=='play')return;pick.has(k)?pick.delete(k):pick.add(k);el(k).classList.toggle('on',pick.has(k));el(k).classList.remove('yes','no');el(k).querySelector('.wo-why').textContent='';el(k).setAttribute('aria-pressed',pick.has(k));$('woCheck').disabled=!pick.size;sfx('tick');});
  $('woHelp').onclick=()=>{if(GM.state!=='play')return;
    const k=ids.find(x=>d.can.includes(x)!==pick.has(x));$('woFile').classList.add('glow');
    const start=d.keep==='cloud'?'The record is in the cloud. Look for an internet connection on each device.':'The record is on one hard drive. Look for the computer it is saved on.';
    if(!k)return gmMsg(start+' Your choices are right. Press Check.','part');
    why(k,d.can.includes(k)?d.yes[k]:d.no[k],d.can.includes(k)?'yes':'no');
    gmMsg(`${start} Look at ${WO_DEV[k].place} first: ${d.can.includes(k)?'it can open the record, so click it.':'it cannot open the record, so leave it out.'}`,'part');};
  $('woCheck').onclick=()=>{
    if(GM.state!=='play')return;
    const bad=ids.filter(k=>d.can.includes(k)!==pick.has(k));
    if(bad.length){
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      bad.forEach(k=>why(k,d.can.includes(k)?d.yes[k]:d.no[k],d.can.includes(k)?'yes':'no'));
      gmMsg(`Not yet. ${bad.length===1?'One device needs':bad.length+' devices need'} another look. Read the reason on ${bad.length===1?'it':'each one'}, then change your choice.`,'wrong');
      if(out)return gmGo('See what happened →',()=>gmEnd(0,WO_LOST[0],WO_LOST[1]));
      return;
    }
    GM.state='fb';sfx('good');$('woCheck').disabled=true;$('woHelp').disabled=true;
    ids.forEach(k=>why(k,d.can.includes(k)?d.yes[k]:d.no[k],d.can.includes(k)?'yes':'no'));
    $('woSvg').innerHTML=ids.filter(k=>d.can.includes(k)&&k!==d.keep).map(k=>line(k,'wo-l')).join('');
    gmMsg('Right. '+d.why,'correct');
    n<WO_DAYS.length-1?gmGo(`Go to ${WO_DAYS[n+1].day} →`,()=>woDay(n+1)):gmGo('Finish the week →',()=>gmEnd(gmStars(GM.lives,4),'Biscuit got his medicine 🎉','You found everyone who could open his record, all week.'));
  };
}
/* ---------- second game: pay for what you use ---------- */
const TD_LOST=['The storage did not match the photos','Read the lesson about paying for what you use again, then have another go.'];
const TD_MONTHS=[
 {m:'March',n:250,story:'Pawprint has 250 photos of its dogs and cats.'},
 {m:'April',n:520,story:'Kittens everywhere! Pawprint now has 520 photos.'},
 {m:'May',n:120,story:'Most of the animals have found homes. Roisin deletes their photos, so 120 are left.'}];
function sim_dial(area,finish){
  gmOpen(area,{title:'Turn the Dial',icon:'🎛️',stages:['March','April','May','On demand'],lives:3,finish,bot:'👩‍💼'});
  gmBanner('How much storage does Pawprint need?','Pawprint keeps its photos in the cloud. Each month, Roisin chooses how much storage to pay for. The photos must all fit, but she does not want to pay for empty space. Can you set it each month?','Set the storage for March →',()=>tdMonth(0));
}
function tdMonth(n){
  const d=TD_MONTHS[n],need=Math.ceil(d.n/100);gmStage(n);gmMsg('');GM.state='play';let k=n?Math.ceil(TD_MONTHS[n-1].n/100):1,slip=false;
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">${d.m}</span> ${d.story} Use − and + to choose the storage. Then press Check.</div>
   <div class="td-box"><div class="td-dial"><small>Storage to pay for</small><div class="td-row"><button class="td-b" id="tdLess" aria-label="Less storage">−</button><b id="tdN"></b><button class="td-b" id="tdMore" aria-label="More storage">+</button></div><small>Each block holds 100 photos<br>and costs £2 a month.</small><div class="td-cost">This month: <b id="tdCost"></b></div></div>
   <div class="td-blocks" id="tdBlocks"></div></div>
   <div class="btn-row-sm"><button class="btn btn-success" id="tdCheck">Check</button><button class="btn btn-ghost" id="tdHelp">Stuck? Show me</button></div>`;
  const draw=()=>{$('tdN').textContent=k+(k===1?' block':' blocks');$('tdCost').textContent='£'+k*2;$('tdLess').disabled=k<=1;$('tdMore').disabled=k>=8;$('tdBlocks').innerHTML=Array.from({length:k},()=>'<div class="td-bl"><i></i><span></span></div>').join('');$('tdBlocks').classList.remove('run');};
  draw();
  $('tdLess').onclick=()=>{if(GM.state==='play'&&k>1){k--;gmMsg('');sfx('tick');draw();}};
  $('tdMore').onclick=()=>{if(GM.state==='play'&&k<8){k++;gmMsg('');sfx('tick');draw();}};
  /* pours the photos into the blocks, one block at a time */
  const pour=()=>{let left=d.n;[...$('tdBlocks').children].forEach((b,i)=>{const p=Math.min(100,left);left-=p;b.querySelector('i').style.transitionDelay=i*.12+'s';b.querySelector('span').textContent=p?p+' photos':'Empty';b.classList.toggle('empty',!p);void b.offsetWidth;b.querySelector('i').style.height=p+'%';});return left;};
  $('tdHelp').onclick=()=>{if(GM.state!=='play')return;gmMsg(`One block holds 100 photos, so 2 blocks hold 200 and 3 blocks hold 300. Keep adding blocks until all ${d.n} photos fit, then stop.`,'part');$('tdMore').classList.add('glow');};
  $('tdCheck').onclick=()=>{
    if(GM.state!=='play')return;const left=pour();
    if(k!==need){
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      const spare=k-need;
      gmMsg(left?`Too little. ${left} photos do not fit. Press + to add more storage.`:`Every photo fits, but ${spare===1?'1 block is':spare+' blocks are'} empty. Pawprint would pay £${spare*2} for nothing. Press − to take ${spare===1?'it':'them'} away.`,'wrong');
      if(out)return gmGo('See what happened →',()=>gmEnd(0,TD_LOST[0],TD_LOST[1]));
      return;
    }
    GM.state='fb';sfx('good');['tdCheck','tdHelp','tdLess','tdMore'].forEach(i=>$(i).disabled=true);
    gmMsg(['Right. All 250 photos fit in 3 blocks, and Pawprint pays £6.','Right. Pawprint needed more storage, so it asked for more. It got it at once, without buying anything new for the office.','Right. Pawprint needs less now, so it pays less: £4 this month.'][n],'correct');
    n<2?gmGo(`Go to ${TD_MONTHS[n+1].m} →`,()=>tdMonth(n+1)):gmGo('One last question →',tdAsk);
  };
}
function tdAsk(){
  gmStage(3);
  ddAsk({q:'<span class="dd-count">One last question</span> Cloud storage is offered “on demand”. What does that mean for Pawprint?',row:true,
   opts:gmShuffle([{label:'It uses as much as it needs, when it needs it',ok:1},{label:'It pays the same amount every month',ok:0,why:'Pawprint paid £6, then £12, then £4.'},{label:'It has to buy a bigger hard drive first',ok:0,why:'The storage is on the provider’s servers, so Pawprint bought no hardware.'}]),
   why:'on demand means as much as you need, when you need it. Pawprint pays for what it uses.',lost:TD_LOST,nextLabel:'Finish →',
   next:()=>gmEnd(gmStars(GM.lives,3),'Every photo fits 🎉','Pawprint paid for the storage it needed each month, and no more.')});
}
const ACT={
title:'Who Can Open It?',icon:'🐾',
intro:'Pawprint Rescue looks after dogs and cats in Newry, Omagh and Coleraine, and in the homes of foster carers. Its files have to be ready wherever the animals are. Your mission: work out who can open a file, choose the right amount of storage, and tell the cloud from a hard drive.',
topics:'What cloud computing is, opening files from anywhere, paying for what you use',
ranks:['Cloud expert','File finder','Good helper','New starter: revise and retry'],
next:{href:'activity2.html',label:'Storm Week'},
teach:[
 {teaches:['cloud'],html:`<div class="teach-card"><h3>☁️ What is cloud computing?</h3><p><span class="term">Cloud computing</span> is storing and using data and programs over the internet, instead of on your own hard drive.</p><table class="gm-tbl"><tr><th>Word</th><th>What it means</th></tr><tr><td><b>Server</b></td><td>A powerful computer that other computers use through a network.</td></tr><tr><td><b>Data centre</b></td><td>A building full of servers. This is where the files in the cloud really are.</td></tr><tr><td><b>Cloud provider</b></td><td>The company that owns the servers and looks after them.</td></tr></table><div class="tip-box">Exam focus: the key words are “over the internet”. Without them, the definition does not get the mark.</div></div>`},
 {teaches:['anywhere'],html:`<div class="teach-card"><h3>📱 Open it from anywhere</h3><p>A file on a hard drive can only be opened on that computer. A file in the cloud can be opened from any place, on any device <b>with an internet connection</b>.</p><table class="gm-tbl"><tr><th></th><th>Saved on a hard drive</th><th>Saved in the cloud</th></tr><tr><td>Where the file is</td><td>In that computer</td><td>On the provider’s server</td></tr><tr><td>Who can open it</td><td>Somebody at that computer</td><td>Anybody with permission and an internet connection</td></tr><tr><td>The computer breaks</td><td>The file may be lost</td><td>The file is still on the server</td></tr></table><div class="tip-box">Broadband, Wi-Fi and mobile data can all give a device an internet connection.</div></div>`},
 {teaches:['ondemand'],html:`<div class="teach-card"><h3>🎛️ Pay for what you use</h3><p>Cloud storage is offered <span class="term">on demand</span>. An organisation uses as much as it needs, when it needs it, and pays for what it uses.</p><table class="gm-tbl"><tr><th>It needs…</th><th>With its own hard drives</th><th>With the cloud</th></tr><tr><td>More storage</td><td>It has to buy another hard drive</td><td>It asks the provider for more</td></tr><tr><td>Less storage</td><td>The money is already spent</td><td>It uses less and pays less</td></tr></table></div>`}
],
rounds:[
 {title:'Who Can Open It?',teachAt:[0,1],mode:'sim',sim:'whoopen',heading:'Where a file is kept, and who can reach it',tip:'Find where the record is saved first. Then look at each device.',tasks:[]},
 {title:'Turn the Dial',teachAt:[2],mode:'sim',sim:'dial',heading:'Choose how much cloud storage to pay for',tip:'One block holds 100 photos. All of the photos must fit, with no empty blocks.',tasks:[]},
 {title:'Cloud or Hard Drive?',teachAt:[],variant:'pop',heading:'Is it using the cloud, or only the computer’s own hard drive?',tip:'Ask yourself: is the internet being used to reach the file or the program?',
  choices:[{key:'cloud',label:'The cloud'},{key:'own',label:'Own hard drive'}],
  tasks:[
   {type:'classify',text:'You read your school email on a library computer',answer:'cloud',src:'Practice, CC Access anywhere',feedback:'The emails are on a server, so any computer with an internet connection can open them.'},
   {type:'classify',text:'A file is saved on the laptop it was made on, and nowhere else',answer:'own',src:'Practice, CC Definition',feedback:'The file is only on the laptop.'},
   {type:'classify',text:'Ellen reads Biscuit’s record on her phone, from the provider’s server',answer:'cloud',src:'Practice, CC Definition',feedback:'The record is on a server, and the phone reaches it over the internet.'},
   {type:'classify',text:'A photo opens with the Wi-Fi switched off, because it is saved in the computer',answer:'own',src:'Practice, CC Downtime',feedback:'No internet connection was needed, so the photo is on the computer’s own hard drive.'},
   {type:'classify',text:'A web browser opens your essay, and the same essay opens at home',answer:'cloud',src:'Practice, CC Access anywhere',feedback:'The essay is kept on a server, so both computers can open it over the internet.'},
   {type:'classify',text:'The computer breaks and the only copy of the file is lost',answer:'own',src:'Practice, CC Backup',feedback:'The only copy was on that computer.'},
   {type:'classify',text:'The files are kept on servers in a data centre',answer:'cloud',src:'Practice, CC Data centre',feedback:'A data centre is a building full of the cloud provider’s servers.'},
   {type:'classify',text:'Roisin has to go back to the office computer to read the file',answer:'own',src:'Practice, CC Access anywhere',feedback:'The file can only be opened on the computer it is saved on.'},
   {type:'classify',text:'A company rents more storage for one month, then stops paying for it',answer:'cloud',src:'Practice, CC On demand',feedback:'On demand: use as much as you need, and pay for what you use.'},
   {type:'classify',text:'A program is installed on one computer and runs with no internet connection',answer:'own',src:'Practice, CC Definition',feedback:'The program is on the computer’s own hard drive.'},
   {type:'classify',text:'Another company owns the computers that your files are kept on',answer:'cloud',src:'Practice, CC Data centre',feedback:'The cloud provider owns the servers and looks after them.'},
   {type:'classify',text:'An office buys a bigger hard drive because the old one is full',answer:'own',src:'Practice, CC Storage',feedback:'With the cloud, the office would ask the provider for more storage instead.'}]},
 {title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🌩️',name:'The Storm'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',
  pool:[[[PP.cl2024],1],[[PP.cl2023],1],[[PP.cl2026],1],[[PP.st2022],1],[[PP.ad2024],1]],tasks:[]}
]};
