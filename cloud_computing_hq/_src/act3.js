/* ---------- Game 1: Because… (the examiner's stamp comes down while you choose the reason) ---------- */
const BC_LOST=['The marks got away','Read the lessons about points and reasons again, then have another go.'];
const BC_A='Give one advantage of using cloud computing.',BC_D='Give one disadvantage of using cloud computing.';
const BC_SLIPS=[
 {q:BC_A,half:'Workers can open the files from anywhere',ok:'the files are on a server that they reach over the internet.',
  no:[['the cloud provider makes backups by itself, at set times.','That is true, but it explains how lost files are recovered. It does not explain opening the files from anywhere.'],['the cloud is a modern and easy way to work.','That is too vague. It does not say how the files can be opened from anywhere.']]},
 {q:BC_A,half:'Lost files can be recovered',ok:'the cloud provider makes backups by itself, at set times.',
  no:[['the provider updates each program once, for everybody.','That is true, but it explains how programs are kept up to date. It does not explain how lost files come back.'],['a file in the cloud can never be lost.','That promises too much. A file in the cloud can be lost. It comes back because there is a second copy.']]},
 {q:BC_A,half:'The organisation does not need to buy more hard drives',ok:'it can ask the cloud provider for more storage.',
  no:[['its workers can open the files from any computer.','That is true, but it explains working from anywhere. It does not explain where the extra files go.'],['files take up no space when they are in the cloud.','That is not true. The files still take up space, on the provider’s servers.']]},
 {q:BC_A,half:'The organisation saves money',ok:'it does not have to buy its own server.',
  no:[['everybody sees a change to a shared file straight away.','That is true, but it explains sharing files. It does not explain the money saved.'],['everything in the cloud is free.','That is not true. The organisation pays the provider for what it uses.']]},
 {q:BC_A,half:'The programs are kept up to date',ok:'the provider updates each program once, and everybody has the new version.',
  no:[['the provider makes a second copy of every file, at set times.','That is true, but a second copy is a backup. It does not change the version of a program.'],['programs in the cloud are better than other programs.','That is too vague. It does not say who updates the programs, or how.']]},
 {q:BC_A,half:'The organisation has a smaller carbon footprint',ok:'it runs less equipment, so it uses less electricity.',
  no:[['it pays only for the storage that it uses.','That is true, but it explains saving money. A carbon footprint is about carbon dioxide gas.'],['the cloud does not use any electricity.','That is not true. The provider’s servers use electricity all day and all night.']]},
 {q:BC_D,half:'Nobody can work on the files when the internet connection fails',ok:'the files are on the provider’s servers, which are reached over the internet.',
  no:[['hackers may try to steal the files.','That is true, but it is a different problem: security. It does not explain why the connection matters.'],['the files are deleted when the connection fails.','That is not true. The files are still on the provider’s servers. Nobody can reach them until the connection is back.']]},
 {q:BC_D,half:'Private data could be stolen',ok:'hackers may try to reach the provider’s servers over the internet.',
  no:[['the provider may limit the bandwidth.','That is true, but it explains why large files can be slow to open. It does not explain how data is stolen.'],['nothing in the cloud is ever safe.','That goes too far, and it does not say who could steal the data, or how.']]}
];
function sim_because(area,finish){
  let marks=0;
  gmOpen(area,{title:'Because…',icon:'🖊️',stages:['Advantages','Disadvantages','One last question'],lives:4,finish,bot:'👩'});
  gmBanner('The stamp is coming down','Eight exam answers stop at the word “because”. Choose the reason that finishes each one before the examiner’s stamp lands. Can you earn all eight marks?','Start marking →',()=>step(0));
  const order=[0,...gmShuffle([1,2,3,4,5]),...gmShuffle([6,7])];
  function step(n){
    if(n>=order.length)return last();
    const S=BC_SLIPS[order[n]];let slip=false;
    gmStage(n<6?0:1);gmMsg('');GM.state='play';
    const opts=gmShuffle([{t:S.ok,ok:1},{t:S.no[0][0],why:S.no[0][1]},{t:S.no[1][0],why:S.no[1][1]}]);
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Answer ${n+1} of 8 · ${marks} mark${marks===1?'':'s'} so far</span> Which reason finishes this answer?</div>
    <div class="bc-slip" id="bcSlip"><div class="bc-words"><small>Exam question [1 mark]</small><b>${S.q}</b><p>${S.half} <u>because</u> <span id="bcEnd">…</span></p></div>
    <div class="bc-lane" aria-hidden="true"><div class="bc-stamp" id="bcStamp"><i></i><s></s></div><em></em></div><div class="bc-print" id="bcPrint"></div></div>
    <div class="bc-row"><div id="bcTime"></div><button class="btn btn-ghost" id="bcHelp">Stuck? Show me</button></div>
    <div class="bc-opts" id="bcOpts">${opts.map((o,i)=>`<button class="sw-opt bc-opt" data-i="${i}"><span>${i+1}</span>${o.t}</button>`).join('')}</div>`;
    const stamp=$('bcStamp'),root=$('bcSlip');
    requestAnimationFrame(()=>{if(stamp.isConnected)stamp.classList.add('down');});
    gmTimer($('bcTime'),45,()=>{if(!root.isConnected||GM.state!=='play')return;halt();print('0 marks','none');lose('The stamp landed first. The stamp has stopped now, so take your time and choose the reason.');});
    function halt(){gmStop();stamp.classList.add('held');const t=$('bcTime');if(t)t.innerHTML='<small class="bc-held">The stamp has stopped. Take your time.</small>';}
    function print(t,c){const p=$('bcPrint');p.textContent=t;p.className='bc-print on '+c;}
    function lose(text){
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      gmMsg(text,'wrong');
      if(out){GM.state='fb';return gmGo('See what happened →',()=>gmEnd(0,BC_LOST[0],BC_LOST[1]));}
    }
    function pick(i){
      if(GM.state!=='play')return;
      const b=$('bcOpts').children[i],o=opts[i];if(!b||b.disabled)return;
      if(!o.ok){b.disabled=true;b.classList.add('lost');halt();return lose(o.why+' Try another reason.');}
      GM.state='fb';gmStop();stamp.classList.add('held','thump');$('bcTime').innerHTML='';
      b.classList.add('ok');[...$('bcOpts').children].forEach(x=>x.disabled=true);$('bcHelp').disabled=true;
      $('bcEnd').textContent=o.t;$('bcEnd').className='in';print('1 mark','one');sfx('good');marks++;
      gmMsg('Right. '+S.half+' <b>because</b> '+o.t,'correct');
      gmGo(n===5?'Go to the disadvantages →':n===7?'One last question →':'Next answer →',()=>step(n+1));
    }
    [...$('bcOpts').children].forEach((b,i)=>b.onclick=()=>pick(i));
    $('bcHelp').onclick=()=>{
      if(GM.state!=='play')return;halt();
      const k=opts.findIndex((o,i)=>!o.ok&&!$('bcOpts').children[i].disabled);if(k<0)return;
      const left=opts.filter((o,i)=>!o.ok&&!$('bcOpts').children[i].disabled).length;
      if(left>1){const b=$('bcOpts').children[k];b.disabled=true;b.classList.add('lost');gmMsg('One wrong reason is crossed out. '+opts[k].why,'part');}
      else gmMsg('Read the start of the answer again: “'+S.half+'”. Choose the reason that says how or why that happens.','part');
      $('bcHelp').disabled=left<=1;
    };
    const key=e=>{if(!root.isConnected){removeEventListener('keydown',key);return;}if(e.repeat||!/^[123]$/.test(e.key))return;pick(+e.key-1);};
    addEventListener('keydown',key);
  }
  function last(){
    gmStage(2);
    ddAsk({q:'<span class="dd-count">One last question</span> A student wrote “unlimited storage” as an advantage of the cloud. In 2023, CCEA did not accept it on its own. Which answer earns the mark?',
      opts:gmShuffle([{label:'It can store more files without buying more hard drives.',ok:1},{label:'It has unlimited storage, which is very useful.',ok:0,why:'“Very useful” is not a reason. Useful for what?'},{label:'There is a lot of storage in the cloud.',ok:0,why:'This says the same thing in other words. It still gives no reason.'}]),
      why:'this says what the extra storage saves the organisation from buying.',lost:BC_LOST,nextLabel:'See your stars →',
      next:()=>gmEnd(gmStars(GM.lives,4),'Every answer has its reason 🎉','A strong answer makes a point, then says how or why it happens.')});
  }
}
/* ---------- Game 2: Two Marks (choose two answers that make two different points) ---------- */
const TM_LOST=['The second mark got away','Read the lesson about two marks and two different points again, then have another go.'];
const TM_ROUNDS=[
 {q:'Give two advantages to Pawprint Rescue of storing its records in the cloud.',cards:[
  ['Workers can open the records from any place with an internet connection.','any','can be opened from anywhere'],
  ['The vet can read a record at home, because the records are online.','any','can be opened from anywhere'],
  ['The provider makes backups, so lost records can be recovered.','back','can be recovered'],
  ['If a record is lost, the provider has a second copy of it.','back','can be recovered'],
  ['It is quick and easy.','',''],['The cloud is a good place for records.','','']],
  say:{any:'records can be opened from anywhere',back:'lost records can be recovered'}},
 {q:'Give two disadvantages to Pawprint Rescue of storing its records in the cloud.',cards:[
  ['If the internet connection fails, nobody can open the records.','down'],
  ['Work stops during downtime, because the records cannot be reached.','down'],
  ['Hackers may try to reach the private data over the internet.','sec'],
  ['Private data could be stolen by a hacker.','sec'],
  ['The provider may limit the bandwidth, so large files open slowly.','band'],
  ['Things can go wrong.','']],
  say:{down:'nobody can reach the records when the connection fails',sec:'hackers could steal private data',band:'limited bandwidth makes large files slow'}},
 {q:'Give two advantages to Pawprint Rescue of using programs that are in the cloud.',cards:[
  ['The provider updates a program once, and everybody has the new version.','upd'],
  ['No worker has to install updates at each centre, because the provider does it.','upd'],
  ['Pawprint can use less electricity, because it runs fewer servers of its own.','carb'],
  ['With fewer servers of its own to run, Pawprint has a smaller carbon footprint.','carb'],
  ['It costs less, because Pawprint does not buy its own server.','cost'],
  ['The programs are better.','']],
  say:{upd:'the provider keeps the programs up to date',carb:'Pawprint runs less equipment, which uses less electricity',cost:'Pawprint does not buy its own server'}}
];
function sim_twomarks(area,finish){
  gmOpen(area,{title:'Two Marks',icon:'✌️',stages:['Records','Problems','Programs'],lives:4,finish,bot:'👩'});
  gmBanner('One point, one mark','Each question is worth two marks. Some of the answers say the same thing in different words. Can you find two answers that make two different points?','Start the first question →',()=>step(0));
  function step(n){
    const R=TM_ROUNDS[n],cards=gmShuffle(R.cards.map(c=>({t:c[0],g:c[1]})));let on=[],slip=false,helped=0;
    gmStage(n);gmMsg('');GM.state='play';
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Question ${n+1} of 3</span> ${R.q} [2 marks]</div>
    <div class="btn-row-sm tm-top"><span class="tm-marks" id="tmMarks" aria-label="Marks"><i>?</i><i>?</i></span><button class="btn btn-ghost" id="tmHelp">Stuck? Show me</button></div>
    <div class="tm-cards" id="tmCards">${cards.map((c,i)=>`<button class="sw-opt tm-card" data-i="${i}" aria-pressed="false">${c.t}</button>`).join('')}</div>
    <div class="btn-row-sm"><button class="btn btn-primary" id="tmGo" disabled>Choose two answers</button></div>`;
    const els=[...$('tmCards').children];
    const draw=()=>{els.forEach((b,i)=>{b.classList.toggle('on',on.includes(i));b.setAttribute('aria-pressed',on.includes(i));});
      const g=$('tmGo');g.disabled=on.length!==2;g.textContent=on.length===2?'Mark these two answers':on.length===1?'Choose one more answer':'Choose two answers';};
    const stamp=m=>[...$('tmMarks').children].forEach((x,i)=>{x.textContent=i<m?'✓':'✗';x.className=i<m?'y':'n';});
    els.forEach((b,i)=>b.onclick=()=>{if(GM.state!=='play'||b.disabled)return;
      if(on.includes(i))on=on.filter(x=>x!==i);else{if(on.length===2)on.shift();on.push(i);}
      sfx('tick');[...$('tmMarks').children].forEach(x=>{x.textContent='?';x.className='';});draw();});
    $('tmHelp').onclick=()=>{
      if(GM.state!=='play')return;
      if(!helped){helped=1;const mine=on.length===2&&cards[on[0]].g&&cards[on[0]].g===cards[on[1]].g;const g=mine?cards[on[0]].g:cards.find(c=>c.g&&cards.filter(x=>x.g===c.g).length>1).g;
        cards.forEach((c,i)=>{if(c.g===g)els[i].classList.add('same');});
        gmMsg('The two answers with a dashed line say the same thing: '+R.say[g]+'. Together they earn only one mark, so you can use only one of them.','part');}
      else{cards.forEach((c,i)=>{if(!c.g){els[i].disabled=true;els[i].classList.add('lost');on=on.filter(x=>x!==i);}});draw();
        $('tmHelp').disabled=true;gmMsg('Any answer without a reason is crossed out now. Choose two answers that make two different points.','part');}
    };
    $('tmGo').onclick=()=>{
      if(GM.state!=='play'||on.length!==2)return;
      const [a,b]=on.map(i=>cards[i]),pts=new Set([a.g,b.g].filter(Boolean)).size;stamp(pts);
      if(pts===2){GM.state='fb';sfx('good');on.forEach(i=>els[i].classList.add('ok'));els.forEach(x=>x.disabled=true);$('tmGo').disabled=true;$('tmGo').textContent='2 marks';$('tmHelp').disabled=true;
        gmMsg('Right. That is 2 marks, for two different points: '+R.say[a.g]+', and '+R.say[b.g]+'.','correct');
        return gmGo(n<2?'Next question →':'See your stars →',()=>n<2?step(n+1):gmEnd(gmStars(GM.lives,4),'Two points, two marks 🎉','When a question asks for two, make sure that the second answer does not repeat the first.'));}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      const bad=[a,b].filter(c=>!c.g);
      gmMsg(!pts?'0 marks. Neither answer gives a reason.':bad.length?`1 mark. “${bad[0].t}” gives no reason, so it earns nothing. Change that answer.`:`1 mark. Both answers say the same thing: ${R.say[a.g]}. Change one of them for a different point.`,'wrong');
      if(out){GM.state='fb';return gmGo('See what happened →',()=>gmEnd(0,TM_LOST[0],TM_LOST[1]));}
    };
  }
}
const ACT={
title:'Because…',icon:'🖊️',
intro:'The same facts can earn a mark or miss it. The difference is the reason. Your mission: finish eight exam answers before the examiner’s stamp lands, then find the pairs of answers that earn two marks.',
topics:'Advantages and disadvantages of cloud computing, with their reasons',
ranks:['Chief Examiner','Senior Examiner','Examiner','New starter: revise and retry'],
next:{href:'activity4.html',label:'Next: Rescue Run Live →'},
teach:[
{teaches:['cloud','anywhere','sharing','backup','storage'],html:`<div class="teach-card"><h3>👍 Advantages: the point and the reason</h3><p><span class="term">Cloud computing</span> is storing and using data and programs over the internet, instead of on your own hard drive. An exam answer needs a point, and a reason that shows how or why it happens.</p><table class="gm-tbl"><tr><th>Point</th><th>Reason</th></tr><tr><td>Files can be opened from anywhere</td><td>They are on a server that is reached over the internet</td></tr><tr><td>Workers can share files</td><td>Everybody opens the same copy online</td></tr><tr><td>Lost files can be recovered</td><td>The provider makes <b>backups</b> (second copies) by itself, at set times</td></tr><tr><td>No need to buy more hard drives</td><td>The provider can give more storage</td></tr></table><div class="tip-box">Exam focus: in 2023, CCEA did not accept “backup” or “unlimited storage” on their own. Each one needed a reason.</div></div>`},
{teaches:['cost','updates','carbon'],html:`<div class="teach-card"><h3>💷 Cost, updates and carbon footprint</h3><p>An <span class="term">update</span> is a new version of a program. It fixes faults or adds something new. A <span class="term">carbon footprint</span> is the amount of carbon dioxide gas released because of what an organisation does. Using electricity adds to it.</p><table class="gm-tbl"><tr><th>Point</th><th>Reason</th></tr><tr><td>It can cost less</td><td>The organisation does not buy its own server, and it needs fewer IT staff</td></tr><tr><td>Programs are kept up to date</td><td>The provider updates a program once, and everybody has the new version</td></tr><tr><td>Smaller carbon footprint</td><td>The organisation runs less equipment, so it uses less electricity</td></tr></table></div>`},
{teaches:['downtime','bandwidth','security'],html:`<div class="teach-card"><h3>👎 Disadvantages: the point and the reason</h3><p><span class="term">Downtime</span> is time when a system cannot be used. <span class="term">Bandwidth</span> is the amount of data that can be sent in a fixed amount of time, such as one second.</p><table class="gm-tbl"><tr><th>Point</th><th>Reason</th></tr><tr><td>Possible downtime</td><td>If the internet connection fails, nobody can reach the files</td></tr><tr><td>Limited bandwidth</td><td>The provider may limit the bandwidth, so large files open slowly, or charge extra</td></tr><tr><td>Security</td><td>Hackers may try to reach private data over the internet</td></tr></table></div>`},
{teaches:['twomarks'],html:`<div class="teach-card"><h3>✌️ Two marks need two different points</h3><p>When a question says “Give two…”, each mark is for a <b>different</b> point.</p><table class="gm-tbl"><tr><th>Two answers</th><th>Marks</th></tr><tr><td>“Workers can open files at home.” “Workers can open files in any place.”</td><td>1 mark: both are about opening files from anywhere</td></tr><tr><td>“Workers can open files from any place with an internet connection.” “The provider makes backups, so lost files can be recovered.”</td><td>2 marks: two different points</td></tr></table><div class="tip-box">Exam focus: read your second answer, and check that it does not repeat the first one in other words.</div></div>`}
],
rounds:[
 {title:'Because…',teachAt:[0,1,2],mode:'sim',sim:'because',heading:'Add the reason that earns the mark',tip:'A true fact can still be the wrong reason. Check that it explains the start of the answer.',tasks:[]},
 {title:'Two Marks',teachAt:[3],mode:'sim',sim:'twomarks',heading:'Find two answers that make two different points',tip:'Some answers say the same thing in different words.',tasks:[]},
 {title:'Does It Earn the Mark?',teachAt:[],variant:'fall',heading:'Is there a reason, or is the answer too vague?',tip:'Look for the words that say how or why.',
  choices:[{key:'yes',label:'Earns the mark'},{key:'no',label:'Too vague'}],
  tasks:[
  {type:'classify',text:'Files can be opened from any place with an internet connection.',answer:'yes',src:'Practice, CC Access anywhere',feedback:'It says what the files need: an internet connection.'},
  {type:'classify',text:'It is easy.',answer:'no',src:'Practice, CC Access anywhere',feedback:'“Easy” does not say what is easier, or why.'},
  {type:'classify',text:'Unlimited storage.',answer:'no',src:'Practice, CC Storage',feedback:'CCEA did not accept this on its own in 2023. Say that no more hard drives have to be bought.'},
  {type:'classify',text:'More files can be stored without buying more hard drives.',answer:'yes',src:'Practice, CC Storage',feedback:'It says what the organisation does not have to buy.'},
  {type:'classify',text:'Backup.',answer:'no',src:'Practice, CC Backup',feedback:'CCEA did not accept this on its own in 2023. Say that the provider makes the backups.'},
  {type:'classify',text:'The provider makes the backups, so lost files can be recovered.',answer:'yes',src:'Practice, CC Backup',feedback:'It says who makes the backups, and what they are for.'},
  {type:'classify',text:'The provider updates each program, so nobody has to install the new version.',answer:'yes',src:'Practice, CC Updates',feedback:'It says who does the update, and what work is saved.'},
  {type:'classify',text:'The cloud is modern.',answer:'no',src:'Practice, CC Updates',feedback:'“Modern” does not say how the cloud helps anybody.'},
  {type:'classify',text:'It runs less equipment, so it uses less electricity.',answer:'yes',src:'Practice, CC Carbon footprint',feedback:'It says why the carbon footprint is smaller.'},
  {type:'classify',text:'It is good.',answer:'no',src:'Practice, CC Cost',feedback:'“Good” does not say what the organisation gains.'},
  {type:'classify',text:'If the internet connection fails, nobody can open the files.',answer:'yes',src:'Practice, CC Downtime',feedback:'It says what goes wrong, and what happens next.'},
  {type:'classify',text:'It can go wrong.',answer:'no',src:'Practice, CC Downtime',feedback:'It does not say what goes wrong. The internet connection could fail, for example.'}
  ]},
 {title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🖊️',name:'The Red Pen'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',
  pool:[[[PP.ad2018,PP.ad2023],1],[[PP.ri2024],1],[[PP.di2018],1],[[PP.ad2024],1]],tasks:[]}
]
};
