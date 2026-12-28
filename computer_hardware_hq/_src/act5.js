/* Activity 5: Storage Rescue. Hard disk, solid state and Blu-ray (textbook p24 and p25, past papers 2018 to 2025).
   The pupil predicts four tests on two drives and watches each one, then rescues four customers. */
const SR_LOST=['The files could not be saved','Read the lessons about storage again, then have another go.'];
const SR_TESTS=[
 {n:'The drop test',q:'Two laptops fall off a desk while they are switched on. Which drive is more likely to break?',opts:['Hard disk drive','Solid state drive','No difference'],a:0,
  res:['💥 Damaged','✅ Still works'],why:'a hard disk drive has moving parts, so it is more likely to break. A solid state drive has no moving parts.'},
 {n:'The loading race',q:'Both drives open the same large game. Which one finishes first?',opts:['Hard disk drive','Solid state drive','No difference'],a:1,
  bars:[45,100],cap:'How much has loaded so far',why:'a solid state drive has no moving parts, so it gets to the data faster than a hard disk drive.'},
 {n:'The money test',q:'You have £60 to spend. Which type of drive gives you more storage for your money?',opts:['Hard disk drive','Solid state drive','No difference'],a:0,
  bars:[100,45],cap:'How much storage £60 buys',why:'a hard disk drive costs less for each gigabyte, so you get more storage for the same money.'},
 {n:'The overnight test',q:'Both computers are switched off for the night. Which drive still has its files in the morning?',opts:['Only the hard disk drive','Only the solid state drive','Both drives'],a:2,
  res:['✅ Files still there','✅ Files still there'],why:'both are non-volatile. They keep their contents when the power goes off.'}
];
const SR_DEV={hdd:{n:'Hard disk drive',img:'hdd'},ssd:{n:'Solid state drive',img:'ssd'},blu:{n:'Blu-ray disc',img:'bluray'},usb:{n:'USB memory stick',img:'usb'}};
const SR_CUST=[
 {n:'Leah, camogie club',t:'Leah records every match. The club has hundreds of long videos to keep on the computer in the office, at the lowest cost.',ok:'hdd',
  bad:{ssd:'The club ran out of money before it had enough space. A solid state drive costs more for each gigabyte.',blu:'Leah has to keep swapping discs, because one disc cannot hold hundreds of long videos.',usb:'The memory stick was full after a few matches.'},
  opts:[['It costs less for each gigabyte than a solid state drive.',1],['It is cheap, so the club will not have to spend very much.',0,'say what costs less, and less than what.'],['It has no moving parts, so it will not break as easily.',0,'a hard disk drive does have moving parts.']],why:'a hard disk drive costs less for each gigabyte, and it holds a large amount.'},
 {n:'Tom, delivery driver',t:'Tom’s laptop is in a van that bumps along the road all day. He needs his maps program to open quickly.',ok:'ssd',
  bad:{hdd:'The van hit a bump and the drive stopped working. A hard disk drive has moving parts.',blu:'A laptop cannot run its maps program quickly from a disc.',usb:'A memory stick is for carrying files. The laptop needs a drive inside it for its programs.'},
  opts:[['It has no moving parts, so bumps are less likely to break it.',1],['It is faster, so it is the better one for a driver.',0,'say what is faster, and faster than what.'],['It costs less for each gigabyte than a hard disk drive.',0,'a solid state drive costs more for each gigabyte.']],why:'a solid state drive has no moving parts, and it opens programs faster than a hard disk drive.'},
 {n:'The Harbour Lights, a band',t:'The band filmed its concert in high definition. Fans will buy the film in a shop and play it in the disc player under the television.',ok:'blu',
  bad:{hdd:'Nobody wants to buy a whole hard disk drive to watch one film, and it does not fit in a disc player.',ssd:'Nobody wants to buy a whole solid state drive to watch one film, and it does not fit in a disc player.',usb:'The memory stick does not fit in a disc player.'},
  opts:[['One disc can hold over 50 GB, which is enough for a high definition film.',1],['It looks very good, so the fans will enjoy watching the concert.',0,'say why the disc is right for a high definition film.'],['It keeps the film in RAM, so it is ready to play straight away.',0,'RAM loses its contents when the power goes off.']],why:'a Blu-ray disc holds up to 50 GB, about ten times as much as a DVD, so a high definition film fits on it.'},
 {n:'Mia, S1 pupil',t:'Mia made a slideshow at home. She wants to put it in her pocket, bring it to school and open it on a school computer.',ok:'usb',
  bad:{hdd:'Mia had to take the drive out of the computer and carry it to school.',ssd:'Mia had to take the drive out of the computer and carry it to school.',blu:'The school computer has no disc drive, so the slideshow does not open.'},
  opts:[['It is small and light, so it is easy to carry between computers.',1],['It is useful, so Mia can do lots of different things with it.',0,'say what makes it useful for Mia.'],['It clears its files when unplugged, so her work stays private.',0,'it is non-volatile, so it keeps its files.']],why:'a USB memory stick is small and light, and it works when you plug it in.'}
];
function sim_rescue(area,finish){
  gmOpen(area,{title:'Storage Rescue',icon:'💾',stages:['Test the drives','Help the customers'],lives:4,finish,bot:'💾'});
  gmBanner('Welcome to the test bench','There are two drives on the bench. For each test, click what you think will happen, then watch. After that, help four customers: click the storage each one needs, then click the best reason. A wrong answer costs a life.','💾 Start testing',()=>srTest(0));
}
const srPair=(x,y)=>`<div class="hw-pair"><div><img class="hw-pic" src="img/hdd.jpg" alt="Hard disk drive"><b>Hard disk drive</b><div>${x||'&nbsp;'}</div></div><div><img class="hw-pic" src="img/ssd.jpg" alt="Solid state drive"><b>Solid state drive</b><div>${y||'&nbsp;'}</div></div></div>`;
function srTest(i){
  if(i>=SR_TESTS.length)return srHelp(0);
  gmStage(0);GM.state='play';gmMsg('');const t=SR_TESTS[i];
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Test ${i+1} of ${SR_TESTS.length}: ${t.n}</span>${t.q}</div><div class="gm-panel" id="srBench">${srPair()}</div><div class="mcq-list dd-opts dd-side" id="ddOpts">${t.opts.map((o,k)=>`<button class="mcq-btn" data-i="${k}">${o}</button>`).join('')}</div>`;
  const bs=[...document.querySelectorAll('#ddOpts button')];
  bs.forEach(b=>b.onclick=()=>{
    if(GM.state!=='play')return;GM.state='fb';const ok=+b.dataset.i===t.a;
    bs.forEach((x,k)=>{x.disabled=true;if(k===t.a&&x!==b)x.classList.add('missed');});b.classList.add(ok?'correct':'wrong');
    if(t.res)$('srBench').innerHTML=srPair(`<b>${t.res[0]}</b>`,`<b>${t.res[1]}</b>`);
    else{
      $('srBench').innerHTML=`<b>${t.cap}</b><div class="hw-race">${['Hard disk drive','Solid state drive'].map((n,k)=>`<div class="hw-lane"><span>${n}</span><div class="hw-track"><div class="hw-fill${k?' gold':''}" data-w="${t.bars[k]}"></div></div><span>${t.bars[k]===100?(i===1?'Finished':'More'):(i===1?'Still loading':'Less')}</span></div>`).join('')}</div>`;
      setTimeout(()=>document.querySelectorAll('.hw-fill').forEach(x=>{x.style.width=x.dataset.w+'%';}),30);
    }
    const nl=i<SR_TESTS.length-1?'Next test →':'Help the customers →';
    if(ok){sfx('good');say('Yes! ✅');gmMsg('Right: '+t.why,'correct');return gmGo(nl,()=>srTest(i+1));}
    const out=gmLose();say('That is not what happened.');gmMsg(hwCap(t.why),'wrong');
    if(out)return gmGo('See what happened →',()=>gmEnd(0,SR_LOST[0],SR_LOST[1]));
    gmGo(nl,()=>srTest(i+1));
  });
}
function srHelp(i){
  if(i>=SR_CUST.length)return gmEnd(gmStars(GM.lives,GM.maxLives),'Every customer has the right storage','You chose for each customer and gave a reason that fits.');
  gmStage(1);GM.state='play';gmMsg('');const c=SR_CUST[i],gone=[],order=gmShuffle(Object.keys(SR_DEV));
  const draw=win=>{
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Customer ${i+1} of ${SR_CUST.length}</span><b>${c.n}</b>. ${c.t} Click the storage that is best.</div><div class="hw-shop">${order.map(k=>`<button class="hw-dev${win===k?' sel':''}" data-d="${k}"${gone.includes(k)||win?' disabled':''}><img src="img/${SR_DEV[k].img}.jpg" alt=""><b>${SR_DEV[k].n}</b><span>${gone.includes(k)?'Tried':win===k?'✅ Chosen':'&nbsp;'}</span></button>`).join('')}</div>`;
    document.querySelectorAll('.hw-dev').forEach(b=>b.onclick=()=>{
      if(GM.state!=='play')return;const k=b.dataset.d;
      if(k===c.ok){GM.state='fb';sfx('good');say('Good choice! ✅');draw(k);gmMsg(`Right: a ${hwLow(SR_DEV[k].n)} is the best choice here.`,'correct');return gmGo('Give the reason →',()=>srWhy(i));}
      const out=gmLose();gone.push(k);say('That did not work.');draw();gmMsg(`<b>${c.bad[k]}</b>${out?'':' Choose again.'}`,'wrong');
      if(out){GM.state='fb';gmGo('See what happened →',()=>gmEnd(0,SR_LOST[0],SR_LOST[1]));}
    });
  };
  draw();
}
function srWhy(i){
  const c=SR_CUST[i];
  ddAsk({q:`Which reason would get the mark in the exam?`,panel:`<b>${c.n}</b>: ${SR_DEV[c.ok].n}<img class="hw-pic" src="img/${SR_DEV[c.ok].img}.jpg" alt="">`,opts:gmShuffle(c.opts.map(x=>({label:x[0],ok:!!x[1],why:x[2]}))),why:c.why,next:()=>srHelp(i+1),nextLabel:i<SR_CUST.length-1?'Next customer →':'Finish →',lost:SR_LOST});
}
const ACT={
title:'Storage Rescue',icon:'💾',
intro:'Two drives are on the test bench and four customers need help with their files. Your mission: find out what each type of storage is good at, then choose the right one.',
topics:'Hard disk drive; solid state drive; USB memory stick; Blu-ray; capacity; cloud storage',
ranks:['Storage Expert','Senior Technician','Technician','New Starter — revise and retry'],
next:null,
teach:[
{teaches:['hdd','ssd','solid','volatile'],html:`<div class="teach-card"><h3>💽 Hard disk drive and solid state drive</h3><p>Storage holds data, files and software that are not being used now. It is <span class="term">non-volatile</span>, so it keeps its contents when the power goes off. RAM and cache are volatile, so they lose theirs.</p><table class="gm-tbl"><tr><th></th><th>Hard disk drive (HDD)</th><th>Solid state drive (SSD)</th></tr><tr><td><b>How it works</b></td><td>Rigid discs spin and read/write heads move over them. Data is kept in tracks and sectors on the discs</td><td>Flash memory with no moving parts</td></tr><tr><td><b>Advantage</b></td><td>Costs less for each gigabyte, and can hold more</td><td>Gets to data faster than a hard disk drive, is less likely to break and uses less power</td></tr><tr><td><b>Disadvantage</b></td><td>Moving parts can break, and it is slower than a solid state drive</td><td>Costs more for each gigabyte</td></tr></table><p>A <b>USB memory stick</b> (also called a memory pen) and a <b>memory card</b> are solid state too. They are small and easy to carry between devices.</p></div>`},
{teaches:['bluray','capacity'],html:`<div class="teach-card"><h3>📀 Blu-ray, capacity and cloud storage</h3><p>A <span class="term">Blu-ray disc</span> is <b>optical</b> storage. A laser reads and writes the data. One disc can hold up to 50 GB, about ten times as much as a DVD, so it can hold a high definition film.</p><p><span class="term">Capacity</span> is the amount of data that a storage device can hold.</p><p><span class="term">Cloud storage</span> holds your data at a remote location, and you get to it through the internet.</p><div class="tip-box">Exam focus: SSD stands for Solid State Drive. If you write that it is faster, write faster than what: “it is faster than a hard disk drive”.</div></div>`}
],
rounds:[
{title:'Storage Rescue',teachAt:[0,1],mode:'sim',sim:'rescue',heading:'Test them, then choose',tip:'Moving parts explain most of the differences.',tasks:[]},
{title:'Which type of storage?',teachAt:[],variant:'belt',heading:'Which type of storage is it?',tip:'Spinning discs, no moving parts, or a laser?',
 choices:[{key:'hdd',label:'Hard disk drive'},{key:'ssd',label:'Solid state drive'},{key:'blu',label:'Blu-ray disc'}],tasks:[
 {type:'classify',text:'Discs spin inside a sealed unit',answer:'hdd',src:'TB p24',feedback:'A hard disk drive has spinning discs.'},
 {type:'classify',text:'Has read/write heads that move',answer:'hdd',src:'TB p24',feedback:'The heads move across the discs.'},
 {type:'classify',text:'Costs the least for each gigabyte, and goes inside a computer',answer:'hdd',src:'TB p24',feedback:'A hard disk drive costs less for each gigabyte than a solid state drive.'},
 {type:'classify',text:'Moving parts can break down',answer:'hdd',src:'TB p24',feedback:'Only the hard disk drive has moving parts inside it.'},
 {type:'classify',text:'Has tracks and sectors on rigid discs',answer:'hdd',src:'TB p24',feedback:'Rigid discs belong to a hard disk drive.'},
 {type:'classify',text:'Flash memory inside a laptop',answer:'ssd',src:'PP 2018 Q5(a)(iii)',feedback:'A solid state drive is flash memory.'},
 {type:'classify',text:'No moving parts at all',answer:'ssd',src:'PP 2021 Q7(b)',feedback:'That is why it is less likely to break.'},
 {type:'classify',text:'The fastest at opening a program',answer:'ssd',src:'PP 2019 Q5(a)(iii)',feedback:'It is faster than a hard disk drive.'},
 {type:'classify',text:'SSD',answer:'ssd',src:'PP 2024 Q1(d)',feedback:'SSD: Solid State Drive.'},
 {type:'classify',text:'Uses less power than a drive with spinning discs',answer:'ssd',src:'PP 2021 Q7(b)',feedback:'There is nothing to spin, so it uses less power.'},
 {type:'classify',text:'A laser reads the data',answer:'blu',src:'PP 2022 Q2',feedback:'Blu-ray is optical storage.'},
 {type:'classify',text:'Up to 50 GB on one disc you can buy in a shop',answer:'blu',src:'TB p25',feedback:'That is about ten times as much as a DVD.'},
 {type:'classify',text:'Optical storage',answer:'blu',src:'PP 2022 Q2',feedback:'Optical storage uses a laser.'},
 {type:'classify',text:'A high definition film for a disc player',answer:'blu',src:'TB p25',feedback:'A high definition film fits on one Blu-ray disc.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🌪️',name:'The Data Eater'},tip:'Say what is faster, and faster than what.',
 pool:[[[PP.st2018aiii,PP.st2019aiii,PP.st2021b,PP.st2022q2,PP.st2022a,PP.st2024d,PP.st2024f,PP.st2025hd,PP.st2025mp],7]],tasks:[]}
]};
