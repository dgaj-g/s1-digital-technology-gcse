/* ===== Outbreak: the five kinds of malware, told apart by how they behave ===== */
const OB_PCS=[['front','🖥️','Front desk'],['office','🖥️','Office'],['photo','💻','Photo room'],['stock','🖥️','Stock room'],['cara','💻','Cara’s laptop'],['server','🗄️','Server']];
/* three waves of the worm. `worm` = the computers that have it; every other computer says why it is normal */
const OB_WAVES=[
{secs:30,head:'A worm is on one of these computers. Unplug that computer.',see:{
 front:['Beth is typing an email.','Beth was typing one email there. That is normal work.'],
 office:['Niamh is printing 3 labels.','Niamh was printing 3 labels there. That is normal work.'],
 photo:['Nobody is using it.<br><b><span class="ob-n">4,210</span> copies sent</b>'],
 stock:['Nobody is using it.<br>It is asleep.','That computer was asleep. It was not sending anything.'],
 cara:['Cara is reading the price list.','Cara was reading one file there. That is normal work.'],
 server:['Sending web pages to customers.','The server was sending web pages, which is its job. Now the website is offline.']},
 worm:['photo'],why:'nobody was using the photo room computer, but it had sent thousands of copies. A worm spreads by itself.'},
{secs:30,head:'The worm is back. Its copies fill up memory. Unplug the computer that has it.',see:{
 front:['Beth has one email open.<br>Memory: 30% full','Beth was using that computer and its memory was only 30% full.'],
 office:['Nobody is using it.<br>Memory: 20% full','Nobody was using that computer and its memory was nearly empty.'],
 photo:['Niamh is editing a photo.<br>Memory: 60% full','Editing a photo uses a lot of memory. Niamh filled it, not a worm.'],
 stock:['Nobody is using it.<br>Memory: 97% full'],
 cara:['Cara is on a video call.<br>Memory: 65% full','A video call uses a lot of memory. That call filled it, not a worm.'],
 server:['Sending web pages.<br>Memory: 50% full','The server was doing its job, with half its memory free. Now the website is offline.']},
 worm:['stock'],why:'nobody was using the stock room computer, but its memory was 97% full. The worm’s copies had filled it.'},
{secs:40,head:'This time the worm is on two computers. Unplug both.',see:{
 front:['Nobody is using it.<br><b><span class="ob-n">6,800</span> copies sent</b>'],
 office:['Niamh has sent 2 emails.','Niamh sent 2 emails herself. That is normal work.'],
 photo:['Beth is uploading 40 dress photos.','Beth was uploading those photos herself. That is normal work.'],
 stock:['Nobody is using it.<br>It is asleep.','That computer was asleep. It was not sending anything.'],
 cara:['Nobody is using it.<br>Memory: 98% full'],
 server:['Sending web pages to customers.','The server was sending web pages, which is its job. Now the website is offline.']},
 worm:['front','cara'],why:'nobody was using either computer. One was sending copies and the other was full of them.'}
];
const OB_LOST=['The malware is on every computer','Read the lesson about viruses and worms again, then have another go.'];
function sim_outbreak(area,finish){
  gmOpen(area,{title:'Outbreak',icon:'🐛',stages:['Stop the worm','Find the file','Worm or virus?'],lives:4,finish,bot:'👩‍💻'});
  gmBanner('Something is spreading through Twirl’s network',
    'Twirl’s computers are all connected to one switch. First there is a worm to stop. Then there is a virus to find. Last, you decide which is which.','Stop the worm →',()=>obWave(0));
}
function obWave(i){
  const w=OB_WAVES[i],cut=new Set();gmStage(0);GM.state='play';gmMsg('');
  const pc=([k,ic,n])=>`<button class="ob-pc" data-k="${k}"><span class="ob-ic">${ic}</span><b>${n}</b><span class="ob-do">${w.see[k][0]}</span></button>`;
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Worm ${i+1} of ${OB_WAVES.length}</span> ${w.head}</div>
<div class="ob-time"><span>Before the worm reaches every computer:</span><div id="obTime"></div><button class="btn btn-ghost" id="obHelp">Stuck? Show me</button></div>
<div class="ob-net" id="obNet"><div class="ob-r ob-up">${OB_PCS.slice(0,3).map(pc).join('')}</div><div class="ob-sw">Switch</div><div class="ob-r ob-dn">${OB_PCS.slice(3).map(pc).join('')}</div></div>
`;
  const net=$('obNet'),at=k=>net.querySelector(`[data-k="${k}"]`);
  const count=setInterval(()=>{if(!net.isConnected||GM.state!=='play')return clearInterval(count);net.querySelectorAll('.ob-pc:not(.cut) .ob-n').forEach(n=>n.textContent=(+n.textContent.replace(/,/g,'')+37).toLocaleString('en-GB'));},130);
  const stop=()=>{GM.state='fb';gmStop();net.querySelectorAll('button').forEach(b=>b.disabled=true);$('obHelp').disabled=true;};
  const spread=()=>{w.worm.filter(k=>!cut.has(k)).forEach(k=>at(k).classList.add('hot'));net.classList.add('flood');
    OB_PCS.filter(([k])=>!w.worm.includes(k)&&!cut.has(k)).forEach(([k],n)=>setTimeout(()=>{if(net.isConnected){at(k).classList.add('hot');sfx('hit');}},300+n*260));};
  const fail=(t,fl)=>{stop();if(fl)spread();else w.worm.forEach(k=>at(k).classList.add('hot'));const out=gmLose();say(fl?'It spread! 🐛':'Not that one ❌');gmMsg(t,'wrong');
    out?gmGo('See what happened →',()=>gmEnd(0,...OB_LOST)):gmGo('Clean the network and try again →',()=>obWave(i));};
  gmTimer($('obTime'),w.secs,()=>{if(GM.state==='play'&&net.isConnected)fail('The worm sent a copy of itself to every computer that was still plugged in. Nobody opened anything. Look for a computer that is busy when <b>nobody is using it</b>.',true);});
  $('obHelp').onclick=()=>{if(GM.state!=='play')return;
    const ok=OB_PCS.find(([k])=>!w.worm.includes(k)&&k!=='server'&&!at(k).classList.contains('fine'));
    if(ok)at(ok[0]).classList.add('fine');
    gmMsg('A worm works by itself. Look for a computer that is busy when <b>nobody is using it</b>.'+(ok?` The ${ok[2].toLowerCase().replace('cara','Cara')} is normal, so it now has a green edge.`.replace('The Cara','Cara'):''),'part');};
  net.querySelectorAll('.ob-pc').forEach(b=>b.onclick=()=>{
    const k=b.dataset.k;if(GM.state!=='play'||cut.has(k))return;
    cut.add(k);b.classList.add('cut');sfx('zap');
    if(!w.worm.includes(k))return fail(w.see[k][1]+' The worm was on the computer with the red edge.',false);
    b.classList.add('caught');b.querySelector('.ob-do').innerHTML='Unplugged.<br>The worm is trapped.';
    if(w.worm.some(x=>!cut.has(x))){say('One more! 🔌');gmMsg('That one is unplugged. The worm is still on one more computer.','part');return;}
    stop();sfx('good');say('Unplugged! ✅');gmMsg('Right: '+w.why+' With no cable, its copies cannot reach the other computers.','correct');
    i+1<OB_WAVES.length?gmGo('Next worm →',()=>obWave(i+1)):gmGo('Find the file →',()=>obIntro());
  });
}
/* a virus travels in a file: work out which one from who opened what */
const OB_F=['Price list','Dress photos','Staff rota','Delivery labels'];
const OB_FILES=[
{rows:[['Front desk','Price list, Staff rota',1],['Office','Price list, Dress photos',1],['Stock room','Staff rota, Dress photos',0],['Photo room','Delivery labels',0]],is:'Price list',
 why:'the front desk and the office both opened the price list. No healthy computer opened it.',
 no:{'Dress photos':'The stock room opened the dress photos and it is healthy.','Staff rota':'The stock room opened the staff rota and it is healthy.','Delivery labels':'The photo room opened the delivery labels and it is healthy.'}},
{rows:[['Front desk','Delivery labels, Dress photos, Staff rota',1],['Office','Price list, Dress photos',0],['Stock room','Staff rota, Price list',0],['Photo room','Delivery labels, Price list',1]],is:'Delivery labels',
 why:'the front desk and the photo room both opened the delivery labels. No healthy computer opened them.',
 no:{'Price list':'The office opened the price list and it is healthy.','Dress photos':'The office opened the dress photos and it is healthy.','Staff rota':'The stock room opened the staff rota and it is healthy.'}}
];
function obIntro(){gmStage(1);gmBanner('Now there is a virus','A virus hides inside a file. A computer catches it when somebody opens that file. Look at who opened what, and find the file.','Show me the computers →',()=>obFile(0));}
function obFile(i){
  const f=OB_FILES[i];
  ddAsk({q:`<span class="dd-count">Virus ${i+1} of ${OB_FILES.length}</span> Which file is the virus hiding in?`,row:true,
    panel:`<table class="gm-tbl ob-tbl"><tr><th>Computer</th><th>Files opened on it today</th><th>Now</th></tr>${f.rows.map(r=>`<tr class="${r[2]?'ill':'well'}"><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]?'🐛 Has the virus':'✔ Healthy'}</td></tr>`).join('')}</table>`,
    opts:OB_F.map(x=>({label:x,ok:x===f.is?1:0,why:x===f.is?f.why:f.no[x]})),
    why:`The file was the ${f.is.toLowerCase()}: ${f.why}`,lost:OB_LOST,nextLabel:i+1<OB_FILES.length?'Next virus →':'One last question →',
    next:()=>i+1<OB_FILES.length?obFile(i+1):obAsleep(),
    after:()=>{$('ddOpts').insertAdjacentHTML('afterend','<div class="cy-row"><button class="btn btn-ghost" id="obHint">Stuck? Show me</button></div>');
      $('obHint').onclick=()=>{if(GM.state!=='play')return;const b=[...$('ddOpts').querySelectorAll('button')].find(x=>!x.disabled&&x.textContent!==f.is);
        const left=[...$('ddOpts').querySelectorAll('button')].filter(x=>!x.disabled).length;
        if(left>2){b.disabled=true;b.classList.add('ob-off');}
        gmMsg('Start with a healthy computer. None of the files opened on it can have the virus.'+(left>2?` ${f.no[b.textContent]} That file is crossed out.`:''),'part');};}});
}
function obAsleep(){
  ddAsk({q:'The office computer has a copy of the delivery labels too. Nobody there has opened the file. What is the virus doing on that computer?',
    opts:[{label:'Waiting inside the file until somebody opens it',ok:1},{label:'Sending copies of itself to every computer',why:'A worm spreads by itself like that. A virus does not.'},{label:'Recording every key that is pressed',why:'A key logger does that.'}],
    why:'a virus hides inside a file. It waits until the file is opened, or until a set date.',lost:OB_LOST,nextLabel:'Worm or virus? →',next:()=>{const p=[...ddPick(OB_RP.filter(r=>r.is==='worm'),2),...ddPick(OB_RP.filter(r=>r.is==='virus'),2)];obReport(gmShuffle(p),0);}});
}
const OB_RP=[
{t:'Forty computers slowed down overnight. The building was locked and nobody was logged in.',is:'worm',why:'nobody opened anything, so it spread by itself.'},
{t:'Its copies are filling up the memory of every computer. It is not attached to any file.',is:'worm',why:'a worm does not need a file to travel in.'},
{t:'The network got slower and slower as copies moved across it. No file had been passed on.',is:'worm',why:'it copied itself across the network, and the copies slowed the network down.'},
{t:'Two friends’ laptops are infected. Both friends opened the same quiz file.',is:'virus',why:'it travelled inside the quiz file and started when the file was opened.'},
{t:'Nothing happened until 1 December. Then files were deleted on every laptop where the calendar file had been opened.',is:'virus',why:'it hid inside the calendar file and waited for a set date.'},
{t:'A USB memory stick was passed round a class. Only the laptops where somebody opened the song file were infected.',is:'virus',why:'it was hiding in the song file, and it needed somebody to open it.'}
];
function obReport(list,i){
  const r=list[i];gmStage(2);
  ddAsk({q:`<span class="dd-count">Report ${i+1} of ${list.length}</span> Is this a worm or a virus?`,row:true,panel:`<p class="ob-rep">${r.t}</p>`,
    opts:[{label:'🐛 Worm',ok:r.is==='worm'?1:0},{label:'🦠 Virus',ok:r.is==='virus'?1:0}],why:r.why,lost:OB_LOST,
    nextLabel:i+1<list.length?'Next report →':'Finish →',
    next:()=>i+1<list.length?obReport(list,i+1):gmEnd(gmStars(GM.lives,4),'The network is clean 🎉','A virus needs a file, and somebody to open it. A worm needs neither: it spreads by itself.')});
}
/* ===== In Disguise: Trojan horse, key logger, spyware ===== */
const DG_LOST=['The malware got in','Read the lesson about Trojan horses, key loggers and spyware again, then have another go.'];
const DG_T=[
{n:'New dress photos',says:'Photos of this year’s dresses',did:'No photos opened. It deleted the files on the laptop.',is:1,why:'it looked like photos, but it deleted files.'},
{n:'Quick Photo Editor',says:'A program for editing photos',did:'It edited photos. It did nothing else.',is:0,why:'it did only what it said it would do, so it was not in disguise.'},
{n:'Formal Fashion, a free game',says:'A game about choosing outfits',did:'The game worked. It also gave a hacker a way in to the laptop.',is:1,why:'the game was the disguise. Behind it, a hacker was given a way in.'},
{n:'Label printer update',says:'An update for the label printer',did:'The printer printed labels faster. It did nothing else.',is:0,why:'it did only what it said it would do, so it was not in disguise.'},
{n:'Free music player',says:'A program that plays songs',did:'It played one song. Then it deleted the staff rota.',is:1,why:'the music player was the disguise. Nobody asked it to delete a file.'}
];
function sim_disguise(area,finish){
  gmOpen(area,{title:'In Disguise',icon:'🎭',stages:['Trojan horse?','The key logger','What is leaving?'],lives:3,finish,bot:'👩‍💻'});
  gmBanner('Beth has a spare laptop for testing downloads','It is not connected to Twirl’s network, so nothing on it can spread. Beth opens each download on it and writes down what really happens. Which ones are Trojan horses?','Read the first test →',()=>{const g=gmShuffle([...ddPick(DG_T.filter(x=>x.is),2),...ddPick(DG_T.filter(x=>!x.is),2)]);dgTest(g,0);});
}
function dgTest(list,i){
  const d=list[i];gmStage(0);
  ddAsk({q:`<span class="dd-count">Download ${i+1} of ${list.length}</span> Is this download a Trojan horse?`,row:true,
    panel:`<div class="dg-box"><div class="dg-n">📦 ${d.n}</div><div class="dg-two"><p><small>What it says it is</small>${d.says}</p><p><small>What Beth saw it do</small>${d.did}</p></div></div>`,
    opts:[{label:'🎭 Yes, a Trojan horse',ok:d.is?1:0},{label:'👍 No, it is what it says',ok:d.is?0:1}],why:d.why,lost:DG_LOST,
    nextLabel:i+1<list.length?'Next download →':'The key logger →',next:()=>i+1<list.length?dgTest(list,i+1):dgKeys()});
}
function dgKeys(){
  const word='DRESS';let n=0;gmStage(1);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q">There is a key logger on this laptop. Type the made-up password <b>DRESS</b> and watch what it does.</div>
<div class="dg-pair"><div class="dg-scr"><div class="dg-h">What Beth sees</div><label>Password</label><div class="dg-in" id="dgIn"></div></div>
<div class="dg-log"><div class="dg-h">The key logger’s log file</div><ol id="dgLog"></ol></div></div>
<div class="dg-keys" id="dgKeys">${['D','E','R','S'].map(k=>`<button class="dg-key" data-k="${k}">${k}</button>`).join('')}</div>
<p class="dg-tip">Use your keyboard, or click the keys. The next key is gold.</p>`;
  const box=$('dgIn'),mark=()=>document.querySelectorAll('.dg-key').forEach(b=>b.classList.toggle('on',b.dataset.k===word[n]));
  const press=k=>{if(!box.isConnected||GM.state!=='play'||k!==word[n])return;n++;sfx('tick');box.textContent='•'.repeat(n);
    $('dgLog').insertAdjacentHTML('beforeend',`<li>Key pressed: <b>${k}</b></li>`);mark();
    if(n===word.length){GM.state='fb';say('Recorded! ⌨️');gmMsg('The screen showed dots. The log file shows every letter.','part');gmGo('What does the criminal get? →',dgAsk);}};
  const onKey=e=>{if(!box.isConnected)return document.removeEventListener('keydown',onKey);if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toUpperCase();if('DRES'.includes(k)&&k.length===1&&GM.state==='play'){e.preventDefault();press(k);}};
  document.addEventListener('keydown',onKey);document.querySelectorAll('.dg-key').forEach(b=>b.onclick=()=>press(b.dataset.k));mark();
}
function dgAsk(){
  ddAsk({q:'The log file is sent to the criminal. What can the criminal read in it?',opts:gmShuffle([
    {label:'The password DRESS, letter by letter',ok:1},{label:'Five dots, the same as on the screen',why:'The dots are only on the screen. The key logger recorded the keys.'},{label:'Nothing, because passwords are always hidden',why:'The password was hidden on the screen only. The key logger recorded the keys.'}]),
    why:'a key logger records every key you press and saves them in a log file. Hiding a password on the screen does not stop it.',lost:DG_LOST,nextLabel:'What is leaving? →',next:()=>dgOut(gmShuffle([...ddPick(DG_O.filter(x=>x.is==='k'),2),...ddPick(DG_O.filter(x=>x.is==='s'),2)]),0)});
}
const DG_O=[
{t:'A log file: N, i, a, m, h, space, h, i',is:'k',why:'it is a list of keys, in the order they were pressed.'},
{t:'A file of every key that Beth pressed between 9 a.m. and noon',is:'k',why:'it recorded every key that was pressed.'},
{t:'A list of all 212 keys pressed today, saved every minute',is:'k',why:'it recorded every key and saved them in a log file.'},
{t:'The websites that Niamh visited this week, and the card details saved on her laptop',is:'s',why:'it watched what Niamh did and collected her card details. It did not record keys.'},
{t:'A report on what Cara did today: the websites she visited and the files she opened',is:'s',why:'it watched what Cara did on the laptop. It did not record keys.'},
{t:'The bank details saved on the laptop, collected by a program that was installed in secret',is:'s',why:'it was installed in secret and collected bank details. It did not record keys.'}
];
function dgOut(list,i){
  const d=list[i];gmStage(2);
  ddAsk({q:`<span class="dd-count">File ${i+1} of ${list.length}</span> This is being sent out of a laptop. What sent it?`,row:true,panel:`<p class="ob-rep">📤 ${d.t}</p>`,
    opts:[{label:'⌨️ A key logger',ok:d.is==='k'?1:0},{label:'👁️ Other spyware',ok:d.is==='s'?1:0}],why:d.why,lost:DG_LOST,
    nextLabel:i+1<list.length?'Next file →':'Finish →',
    next:()=>i+1<list.length?dgOut(list,i+1):gmEnd(gmStars(GM.lives,3),'No more disguises 🎉','A Trojan horse looks like something you want. A key logger records your keys. Spyware watches what you do.')});
}
const ACT={
title:'Outbreak',icon:'🐛',
intro:'Twirl’s computers are behaving strangely. Something has got in, and each kind of malware gives itself away by how it behaves. Your mission: stop it, name it and clear it out.',
topics:'Malware: viruses, worms, Trojan horses, key loggers and spyware',
ranks:['Outbreak Commander','Virus Hunter','Network Helper','New starter: revise and retry'],
next:{href:'activity3.html',label:'Next: Staff Keys'},
teach:[
{teaches:['malware','virus','worm'],html:`<div class="teach-card"><h3>🐛 Malware, viruses and worms</h3><p><span class="term">Malware</span> is <b>malicious software</b> designed to harm a computer system or its data.</p><table class="gm-tbl"><tr><th>Malware</th><th>How it spreads</th><th>What it does</th></tr><tr><td><b>Virus</b></td><td><b>Hides inside a file.</b> It waits until the file is opened, or until a set date.</td><td>Copies itself into other files and can delete data.</td></tr><tr><td><b>Worm</b></td><td><b>Spreads by itself</b> from computer to computer. Nobody has to open anything.</td><td>Its copies use up memory and storage space, and slow down the network.</td></tr></table><div class="tip-box">Exam focus: a virus needs a file. A worm does not need to be attached to a file.</div></div>`},
{teaches:['trojan','keylogger','spyware'],html:`<div class="teach-card"><h3>🎭 Trojan horses, key loggers and spyware</h3><table class="gm-tbl"><tr><th>Malware</th><th>How you know it</th><th>What it does</th></tr><tr><td><b>Trojan horse</b></td><td><b>Is in disguise.</b> It looks like something you want, so you open it.</td><td>Deletes files, or gives a hacker a way in.</td></tr><tr><td><b>Key logger</b></td><td><b>Records every key</b> you press and saves them in a log file.</td><td>The log file is sent to a criminal, who can read your passwords in it.</td></tr><tr><td><b>Spyware</b></td><td>Is <b>installed in secret</b> and watches what you do.</td><td>Collects passwords, bank details and card details.</td></tr></table><div class="tip-box">Exam focus: a key logger spies on you too. When the description says “keys” or “keystrokes”, the answer is key logger.</div></div>`}
],
rounds:[
{title:'Outbreak',teachAt:[0],mode:'sim',sim:'outbreak',heading:'Stop the worm, then find the virus',tip:'A worm works by itself. A virus needs somebody to open a file.',tasks:[]},
{title:'In Disguise',teachAt:[1],mode:'sim',sim:'disguise',heading:'What does it look like, and what does it really do?',tip:'Compare what a download says it is with what it really does.',tasks:[]},
{title:'Name the Malware',teachAt:[],variant:'pop',heading:'Which kind of malware is it?',tip:'File means virus. By itself means worm. Disguise means Trojan horse. Keys mean key logger. Watching means spyware.',
 choices:[{key:'virus',label:'Virus'},{key:'worm',label:'Worm'},{key:'trojan',label:'Trojan horse'},{key:'key',label:'Key logger'},{key:'spy',label:'Spyware'}],tasks:[
 {type:'classify',text:'It hides inside a file and waits until the file is opened',answer:'virus',src:'CY Virus',feedback:'A virus hides inside a file.'},
 {type:'classify',text:'It waits for a set date, then copies itself into other files',answer:'virus',src:'CY Virus',feedback:'A virus can wait for a set date.'},
 {type:'classify',text:'A homework file carried it from laptop to laptop',answer:'virus',src:'Practice, CY Virus',feedback:'A virus is passed on inside a file.'},
 {type:'classify',text:'It spreads by itself from computer to computer',answer:'worm',src:'CY Worm',feedback:'Nobody has to open anything for a worm to spread.'},
 {type:'classify',text:'It is not attached to a file, and its copies slow the network down',answer:'worm',src:'CY Worm',feedback:'A worm does not need a file.'},
 {type:'classify',text:'It reached 300 school computers overnight while nobody was there',answer:'worm',src:'Practice, CY Worm',feedback:'It spread with nobody there, so it spread by itself.'},
 {type:'classify',text:'It looks like something you want, so you open it',answer:'trojan',src:'CY Trojan horse',feedback:'A Trojan horse is in disguise.'},
 {type:'classify',text:'A free game also gave a hacker a way in',answer:'trojan',src:'Practice, CY Trojan horse',feedback:'The game was the disguise.'},
 {type:'classify',text:'It looked like a birthday card, but it deleted photos',answer:'trojan',src:'Practice, CY Trojan horse',feedback:'The birthday card was the disguise.'},
 {type:'classify',text:'It records every key you press',answer:'key',src:'CY Key logger',feedback:'Keys always point to a key logger.'},
 {type:'classify',text:'It saves your keystrokes in a log file for a criminal',answer:'key',src:'CY Key logger',feedback:'A keystroke is one press of a key.'},
 {type:'classify',text:'It is installed in secret and watches what you do on the computer',answer:'spy',src:'CY Spyware',feedback:'Spyware spies on the user.'},
 {type:'classify',text:'It reports which websites you visit and collects saved card details',answer:'spy',src:'CY Spyware',feedback:'It watches what you do, so it is spyware.'}
 ]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'👾',name:'The Malware Maker'},tip:'These are real past-paper questions. Underline the key words in the question before you answer.',
 pool:[[[PP.ml2022,PP.ml2023],1],[[PP.wm2018,PP.tj2021,PP.mw2025,PP.in2024],2],[[PP.sp2021,PP.sp2024,PP.sp2026],1],[[PP.mx2025,PP.vi2025],1]],tasks:[]}
]};
