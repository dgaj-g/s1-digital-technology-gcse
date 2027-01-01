// Activity 5: All at Once. File storage, file sharing and synchronisation, then the whole topic.
const AP_LOST=['Out of lives','Read the lesson about sharing a file again, then have another go.'];
const AP_WHO={r:{n:'Roisin',p:'Newry centre'},m:{n:'Maeve',p:'Omagh centre'},e:{n:'Ellen',p:'her own house'}};
const apPoster=(rows,o={})=>`<div class="ap-poster${o.small?' small':''}"${o.id?` id="${o.id}"`:''}><div class="ap-top">${o.small?'':'<img src="img/biscuit.jpg" alt="Biscuit, a small dog">'}<b>Biscuit needs a home</b></div>${rows.map(r=>o.tap?`<button class="ap-l" data-k="${r.k}"><i>${r.l}</i><span>${r.v}</span></button>`:`<div class="ap-l" data-k="${r.k}"><i>${r.l}</i><span>${r.v}</span></div>`).join('')}</div>`;
// Types words into one line of a poster, with the writer's name beside it, the way a shared file looks.
function apType(line,who,text,done){
  if(!line)return;const sp=line.querySelector('span');line.querySelectorAll('.ap-tag').forEach(x=>x.remove());
  line.classList.add('live',who);line.insertAdjacentHTML('beforeend',`<em class="ap-tag ${who}">${AP_WHO[who].n}</em>`);
  let n=0;sp.textContent='';
  const t=setInterval(()=>{if(!line.isConnected)return clearInterval(t);sp.textContent=text.slice(0,++n);
    if(n>=text.length){clearInterval(t);setTimeout(()=>{if(line.isConnected){line.classList.remove('live');if(done)done();}},500);}},55);
}
function sim_poster(area,finish){
  gmOpen(area,{title:'One Poster',icon:'🐾',stages:['Three copies','One file','Who can see it?'],lives:4,finish,bot:'👩'});
  gmBanner('Biscuit needs a home','Roisin, Maeve and Ellen are making a poster to find a family for Biscuit. They work in three different places. Can you get everybody’s changes onto one poster?','Start the poster →',()=>copies());
  function copies(){
    gmStage(0);gmMsg('');GM.state='play';
    const base={age:'3 years',med:'not known',like:'not known',day:'Saturday'};
    const own={r:['day','Sunday'],m:['med','1 tablet at 8:00'],e:['like','sleeping on the sofa']};
    const L=[['age','Age'],['med','Medicine'],['like','Likes'],['day','Open day']];
    let left=3;const slip={};
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Three copies</span> Roisin emailed the poster to Maeve and Ellen. Then each of them changed one line on her own copy. Tap the changed line on each copy.</div>
    <div class="btn-row-sm"><button class="btn btn-ghost" id="apHelp">Stuck? Show me</button></div>
    <div class="ap-three">${['r','m','e'].map(w=>`<div class="ap-copy" data-w="${w}"><small class="${w}">${AP_WHO[w].n}’s copy</small>${apPoster(L.map(([k,l])=>({k,l,v:own[w][0]===k?own[w][1]:base[k]})),{small:1,tap:1})}</div>`).join('')}</div>`;
    const say2={r:'Only Roisin’s copy has the new open day.',m:'Only Maeve’s copy has the medicine.',e:'Only Ellen’s copy says what Biscuit likes.'};
    $('apHelp').onclick=()=>{const c=[...document.querySelectorAll('.ap-copy')].find(x=>!x.classList.contains('done'));if(!c)return;
      const k=own[c.dataset.w][0];document.querySelectorAll(`.ap-copy .ap-l[data-k="${k}"]`).forEach(x=>x.classList.add('hint'));
      gmMsg(`Read the same line on all three copies. One copy is different from the other two. Look at the line that is outlined.`,'part');};
    document.querySelectorAll('.ap-copy').forEach(c=>c.onclick=e=>{const b=e.target.closest('.ap-l');if(!b||GM.state!=='play'||c.classList.contains('done'))return;const w=c.dataset.w;
      if(b.dataset.k!==own[w][0]){b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);
        let out=false;if(!slip[w]){slip[w]=1;out=gmLose();}else{sfx('bad');shakeScreen();}
        gmMsg(`Not that line. It says the same thing on another copy, so it does not show what ${AP_WHO[w].n} changed.`,'wrong');
        if(out){GM.state='fb';gmGo('See what happened →',()=>gmEnd(0,...AP_LOST));}return;}
      document.querySelectorAll('.ap-l.hint').forEach(x=>x.classList.remove('hint'));
      b.classList.add('ok',w);c.classList.add('done');sfx('good');left--;if(!left)$('apHelp').remove();
      if(left)return gmMsg(say2[w],'correct');
      GM.state='fb';gmMsg(`${say2[w]} That is all three changes, and they are on three different copies.`,'correct');gmGo('Print one of them →',printQ);});
  }
  function printQ(){ddAsk({q:'<span class="dd-count">Question</span> Roisin prints her own copy. What is wrong with the poster that she prints?',opts:gmShuffle([
    {label:'Maeve’s change and Ellen’s change are both missing',ok:1},
    {label:'The open day is wrong',ok:0,why:'Roisin changed the day on her own copy, so the day is right.'},
    {label:'Nothing is wrong, because all three changes are on it',ok:0,why:'Each person changed only her own copy.'}]),
    why:'there are now three different posters, and not one of them has all three changes.',lost:AP_LOST,nextLabel:'Use one cloud file →',next:live});}
  function live(){
    gmStage(1);gmMsg('');
    const V={age:'3 years',med:'',like:'',cats:'',day:''};
    const rows=()=>[['age','Age'],['med','Medicine'],['like','Likes'],['cats','With cats'],['day','Open day']].map(([k,l])=>({k,l,v:V[k]}));
    const jobs=[
      {who:'💻',q:'You are Roisin. The open day is this Sunday at 2 pm. What will you type on the poster?',opts:[['Sunday at 2 pm',1],['Saturday at 2 pm',0,'The open day is on Sunday.'],['Sunday at 2 am',0,'2 am is in the middle of the night.']],
        ok:'You typed the open day in Newry. Maeve was typing at the same moment in Omagh.',type:['m','med','1 tablet at 8:00'],mine:['day','Sunday at 2 pm'],hint:'day'},
      {who:'📞',q:'Kate rings. “Does Biscuit need any medicine?” Read the poster. What will you tell her?',opts:[['Yes, 1 tablet at 8:00',1],['No, he needs no medicine',0,'Read the Medicine line.'],['I need to ring Maeve first',0,'There is no need. Maeve’s words are already on your screen.']],
        ok:'Maeve typed that line in Omagh, and it appeared on your screen in Newry.',type:['e','cats','He is happy with cats'],hint:'med'},
      {who:'📞',q:'Zara rings. “We have two cats. Is that all right?” Read the poster. What will you tell her?',opts:[['Yes, Biscuit is happy with cats',1],['No, Biscuit chases cats',0,'Read the With cats line.'],['Nobody has written about cats',0,'Ellen has just typed a line about cats.']],
        ok:'Ellen typed that line at her own house. You did not have to wait for an email.',type:['m','day','Sunday at 3 pm'],hint:'cats'},
      {who:'📞',q:'Aoife rings. “What time does the open day start?” Read the poster again. What will you tell her?',opts:[['3 pm',1],['2 pm',0,'You typed 2 pm, but somebody has changed that line since then.'],['8:00',0,'That is the time for the medicine.']],
        ok:'Maeve changed it to 3 pm. Everybody has the latest version, so you gave Aoife the right time.',type:['e','like','sleeping on the sofa'],hint:'day'}];
    $('gmMain').innerHTML=`<div class="ap-live"><div class="ap-left"><small class="ap-cap">☁️ One file in the cloud. All three have it open.</small>${apPoster(rows(),{id:'apOne'})}</div><div class="ap-right" id="apRight"></div></div>`;
    const line=k=>document.querySelector(`#apOne .ap-l[data-k="${k}"]`);
    let n=0;
    const job=()=>{const j=jobs[n];let slip=false;GM.state='play';gmMsg('');
      const ops=gmShuffle(j.opts.map((o,i)=>i));
      $('apRight').innerHTML=`<div class="gm-q"><span class="dd-count">Job ${n+1} of 4</span> ${j.who} ${j.q}</div><div class="bc-opts">${ops.map((i,x)=>`<button class="sw-opt bc-opt" data-i="${i}"><span>${x+1}</span>${j.opts[i][0]}</button>`).join('')}</div><div class="btn-row-sm"><button class="btn btn-ghost" id="apHelp">Stuck? Show me</button></div>`;
      $('apHelp').onclick=()=>{if(GM.state!=='play')return;line(j.hint).classList.add('hint');gmMsg(n?'The answer is on the poster, in the line that is outlined.':'The question gives you the day and the time. Type them in the line that is outlined.','part');};
      $('apRight').querySelector('.bc-opts').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled||GM.state!=='play')return;const o=j.opts[+b.dataset.i];
        if(!o[1]){b.classList.add('lost');b.disabled=true;let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
          gmMsg(`Not that one. ${o[2]}`,'wrong');if(out){GM.state='fb';gmGo('See what happened →',()=>gmEnd(0,...AP_LOST));}return;}
        GM.state='fb';sfx('good');b.classList.add('ok');$('apHelp').remove();document.querySelectorAll('#apOne .hint').forEach(x=>x.classList.remove('hint'));
        gmMsg('Look at the poster. Somebody else is typing.','part');
        if(j.mine)apType(line(j.mine[0]),'r',j.mine[1]);
        const [w,k,t]=j.type;
        setTimeout(()=>{if(line(k))apType(line(k),w,t,()=>{gmMsg(`Right. ${j.ok}`,'correct');n++;gmGo(n<4?'Next job →':'The poster is finished →',n<4?job:screens);});},j.mine?500:150);
      };
    };
    job();
  }
  function screens(){
    gmStage(2);gmMsg('');GM.state='play';const on=new Set();let slip=false;
    const rows=[{k:'med',l:'Medicine',v:'1 tablet at 8:00'},{k:'like',l:'Likes',v:'sleeping on the sofa'},{k:'day',l:'Open day',v:'Sunday at 3 pm'}];
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Who can see it?</span> Ellen changes the Likes line to “long walks”. All three have the cloud file open. Choose every screen where her change will appear, then press Check.</div>
    <div class="ap-three">${['r','m','e'].map(w=>`<button class="ap-scr" data-w="${w}" aria-pressed="false"><small class="${w}">${AP_WHO[w].n}, ${AP_WHO[w].p}</small>${rows.map(r=>`<span class="ap-l" data-k="${r.k}"><i>${r.l}</i><span>${r.v}</span></span>`).join('')}</button>`).join('')}</div>
    <div class="btn-row-sm"><button class="btn btn-ghost" id="apHelp">Stuck? Show me</button><button class="btn btn-primary" id="apChk">Check</button></div>`;
    const S=[...document.querySelectorAll('.ap-scr')];
    S.forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;const w=b.dataset.w;on.has(w)?on.delete(w):on.add(w);b.classList.toggle('on',on.has(w));b.setAttribute('aria-pressed',on.has(w));sfx('tick');});
    $('apHelp').onclick=()=>gmMsg('There is only one file. Ask yourself who has that file open.','part');
    $('apChk').onclick=()=>{if(GM.state!=='play')return;if(!on.size)return gmMsg('Choose at least one screen first.','part');
      if(on.size<3){let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
        gmMsg('Somebody is missing. They all have the same file open, so think about who else will see the change.','wrong');
        if(out){GM.state='fb';gmGo('See what happened →',()=>gmEnd(0,...AP_LOST));}return;}
      GM.state='fb';sfx('good');$('apHelp').remove();$('apChk').remove();gmMsg('Watch the three screens.','part');
      const ln=w=>document.querySelector(`.ap-scr[data-w="${w}"] .ap-l[data-k="like"]`);
      apType(ln('e'),'e','long walks');setTimeout(()=>apType(ln('m'),'e','long walks'),450);
      setTimeout(()=>{if(ln('r'))apType(ln('r'),'e','long walks',()=>{gmMsg('Right. Ellen typed once, and the change appeared on all three screens.','correct');gmGo('Name it →',nameQ);});},600);};
  }
  function nameQ(){ddAsk({q:'<span class="dd-count">Question 1 of 2</span> One person changes the file, and the change appears in everybody’s version. What is this called?',row:true,opts:gmShuffle([
    {label:'Synchronisation',ok:1},{label:'Streaming',ok:0,why:'Streaming is when a game runs on a server and the pictures are sent to the player.'},{label:'Backup',ok:0,why:'A backup is a second copy of a file, kept in case the first one is lost.'},{label:'Downtime',ok:0,why:'Downtime is time when a system cannot be used.'}]),
    why:'synchronisation keeps everybody’s version of the file the same.',lost:AP_LOST,nextLabel:'Last question →',next:whyQ});}
  function whyQ(){ddAsk({q:'<span class="dd-count">Question 2 of 2</span> How does the cloud help people to work together?',opts:gmShuffle([
    {label:'They can open the same file from different places and change it at the same time',ok:1},
    {label:'They can each save a different copy on their own computer',ok:0,why:'Different copies were the problem with the emailed posters.'},
    {label:'They can all travel to one centre and share one computer',ok:0,why:'In the cloud, nobody has to travel.'}]),
    why:'nobody has to travel, and everybody has the latest version.',lost:AP_LOST,nextLabel:'Put up the poster →',
    next:()=>gmEnd(gmStars(GM.lives,4),'The poster is up 🎉','Three people made one poster in one cloud file, and everybody always had the latest version.')});}
}
const SV_LOST=['Out of lives','Read the lesson about storing files again, then have another go.'];
const SV_R=[
 {who:'Ellen',icon:'☁️',where:'Ellen is typing in a cloud file. It is saved automatically every few seconds.',w:'Biscuit slept well and ate all of his breakfast',saves:[4,8],show:1,good:'Ellen loses only the last word. The cloud file was saved just before the power went off.',help:'Find the last green “saved” mark. Everything up to that mark is safe.'},
 {who:'Dan',icon:'💻',where:'Dan is typing on his own computer. He has not clicked Save.',w:'We need forty new blankets before the winter starts',saves:[],show:1,good:'Dan never clicked Save, so he loses all of it.',help:'Look for a green “saved” mark. What does it mean if there are none?'},
 {who:'Dan',icon:'💻',where:'Dan is typing on his own computer. This time he clicks Save once, and then he keeps typing.',w:'The roof over the cat room has a hole',saves:[3],show:1,good:'Only the words that Dan typed before he clicked Save are safe.',help:'Find the green “saved” mark. Dan typed the rest after it.'},
 {who:'Ellen',icon:'☁️',where:'Ellen’s cloud file is saved automatically every 4 seconds. She types one word each second. The saved marks are hidden this time.',w:'Omagh has space for two more dogs from Monday or Tuesday',saves:[4,8],show:0,good:'The file was saved at 4 seconds and at 8 seconds. She typed 11 words, so the last 3 are gone.',help:'The file is saved after word 4, and again 4 words later. Count the words.'}];
function sim_safeword(area,finish){
  gmOpen(area,{title:'The Last Safe Word',icon:'💾',stages:['The power goes off','Which file is newest?','Where is it kept?'],lives:4,finish,bot:'👩'});
  gmBanner('The lights are flickering','There is a storm over Newry, and the power keeps going off. Words that were saved are safe. Words that were not saved are gone. Can you find the last safe word each time?','Start typing →',()=>round(0));
  function round(n){
    const r=SV_R[n],W=r.w.split(' ');gmStage(0);gmMsg('');GM.state='wait';let slip=false;
    const last=r.saves.length?r.saves[r.saves.length-1]:0;
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Power cut ${n+1} of 4</span> ${r.icon} ${r.where}</div>
    <div class="sv-scr" id="svScr"><small>${r.who}’s report</small><div class="sv-words" id="svW"></div><div class="sv-dark" id="svDark">⚡ The power is off</div></div>
    <div class="wo-ask" id="svAsk" style="visibility:hidden">Tap the last word that is safe.</div>
    <div class="btn-row-sm" id="svBtns" style="visibility:hidden"><button class="btn btn-ghost" id="svHelp">Stuck? Show me</button><button class="btn btn-primary" id="svNone">No words are safe</button></div>`;
    let i=0;const box=$('svW');
    const t=setInterval(()=>{if(!box.isConnected)return clearInterval(t);
      if(i<W.length){box.insertAdjacentHTML('beforeend',`<button class="sv-w" data-i="${i+1}" disabled>${W[i]}</button>`);i++;sfx('tick');
        if(r.show&&r.saves.includes(i))box.insertAdjacentHTML('beforeend','<span class="sv-ok">✓ saved</span>');return;}
      clearInterval(t);sfx('alarm');$('svScr').classList.add('off');
      setTimeout(()=>{if(!box.isConnected)return;$('svScr').classList.remove('off');$('svScr').classList.add('back');$('svDark').textContent='The power went off here ⚡';$('svAsk').style.visibility='';$('svBtns').style.visibility='';box.querySelectorAll('.sv-w').forEach(b=>b.disabled=false);GM.state='play';},1300);
    },420);
    const pick=(k,el)=>{if(GM.state!=='play')return;
      if(k!==last){el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),400);
        let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
        gmMsg(!last?'That word was never saved. Dan did not click Save at all.':!k?'Some words are safe. The file was saved at least once.':k<last?`“${W[k-1]}” is safe, but it is not the last safe word. A later word was saved too.`:`“${W[k-1]}” was typed after the last save, so it is gone.`,'wrong');
        if(out){GM.state='fb';gmGo('See what happened →',()=>gmEnd(0,...SV_LOST));}return;}
      GM.state='fb';sfx('good');$('svBtns').style.display='none';$('svAsk').style.display='none';
      if(!r.show)r.saves.forEach(s=>box.querySelector(`[data-i="${s}"]`).insertAdjacentHTML('afterend','<span class="sv-ok">✓ saved</span>'));
      box.querySelectorAll('.sv-w').forEach(b=>b.classList.add(+b.dataset.i<=last?'safe':'gone'));
      gmMsg(`Right. ${r.good}`,'correct');gmGo(n<3?'Next power cut →':'Look in the folder →',()=>n<3?round(n+1):folder());};
    box.onclick=e=>{const b=e.target.closest('.sv-w');if(b)pick(+b.dataset.i,b);};
    $('svNone').onclick=e=>pick(0,e.currentTarget);
    $('svHelp').onclick=()=>{if(GM.state!=='play')return;box.querySelectorAll('.sv-ok').forEach(x=>x.classList.add('hint'));gmMsg(r.help,'part');};
  }
  function folder(){
    gmStage(1);gmMsg('');GM.state='play';let slip=false;
    const F=[['Report','Monday at 16:30'],['Report FINAL','Tuesday at 10:15'],['Report NEW','Tuesday at 11:30'],['Report FINAL 2','Tuesday at 11:05']];
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Which file is newest?</span> Dan, Ellen and Roisin emailed a report to each other. Now there are four copies in the folder. Tap the copy that was changed most recently.</div>
    <div class="sv-files">${F.map((f,i)=>`<button class="sw-opt sv-file" data-i="${i}"><b>📄 ${f[0]}</b><span>Changed on ${f[1]}</span></button>`).join('')}</div>
    <div class="btn-row-sm"><button class="btn btn-ghost" id="svHelp">Stuck? Show me</button></div>`;
    const B=[...document.querySelectorAll('.sv-file')];
    $('svHelp').onclick=()=>{if(GM.state!=='play')return;B.forEach((b,i)=>b.classList.toggle('hint',i>0));gmMsg('Do not trust the names. Three copies were changed on Tuesday. Find the latest time on Tuesday.','part');};
    B.forEach((b,i)=>b.onclick=()=>{if(GM.state!=='play')return;
      if(i!==2){b.classList.add('lost');let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
        gmMsg(i?'The name says FINAL, but another copy was changed later on Tuesday.':'Three other copies were changed after this one.','wrong');
        if(out){GM.state='fb';gmGo('See what happened →',()=>gmEnd(0,...SV_LOST));}return;}
      GM.state='fb';sfx('good');B.forEach(x=>x.classList.remove('hint'));$('svHelp').remove();b.classList.add('ok');gmMsg('Right. “Report NEW” was changed at 11:30, which is the latest time. The names did not help at all.','correct');gmGo('What would the cloud do? →',oneQ);});
  }
  function oneQ(){ddAsk({q:'<span class="dd-count">Question</span> They keep the next report in the cloud. Why does nobody have to look for the newest copy?',opts:gmShuffle([
    {label:'There is one file, and everybody opens that file',ok:1},
    {label:'The cloud puts the word NEW in the name of the file',ok:0,why:'The name of the file is not what matters.'},
    {label:'Only one person is allowed to open the file',ok:0,why:'A shared file can be opened by everybody it is shared with.'}]),
    why:'when one person changes the file, the change appears in everybody’s version.',lost:SV_LOST,nextLabel:'Next →',next:where});}
  function where(){gmStage(2);ddAsk({q:'<span class="dd-count">Question 1 of 2</span> The power goes off at Ellen’s house. Her cloud file is still safe. Where is it kept?',opts:gmShuffle([
    {label:'On the cloud provider’s servers',ok:1},{label:'On the hard drive in Ellen’s computer',ok:0,why:'A cloud file does not depend on her computer.'},{label:'On a memory stick in the Newry office',ok:0,why:'Nobody copied the file onto a memory stick.'}]),
    why:'the servers are in a data centre, a long way from Ellen’s house.',lost:SV_LOST,nextLabel:'Last question →',next:cap});}
  function cap(){ddAsk({q:'<span class="dd-count">Question 2 of 2</span> The cloud provider uses high-capacity servers. What does “high-capacity” mean?',opts:gmShuffle([
    {label:'They hold a lot of data',ok:1},{label:'They are on the top floor of a building',ok:0,why:'“High” does not mean high up here.'},{label:'They cost a lot of money',ok:0,why:'Capacity is not about the price.'}]),
    why:'capacity means how much data something can hold.',lost:SV_LOST,nextLabel:'Finish →',
    next:()=>gmEnd(gmStars(GM.lives,4),'The reports are safe 🎉','A cloud file is saved automatically every few seconds on high-capacity servers, so a power cut loses very little.')});}
}
const ACT={
title:'All at Once',icon:'📝',
intro:'Three people in three different places need to finish one poster, and there is a storm outside. Your mission: keep everybody on the latest version, and do not lose a word.',
topics:'File storage, file sharing and synchronisation, then questions from the whole topic',
ranks:['Cloud Computing Legend','Team Leader','Team Helper','New starter: revise and retry'],
next:{href:'index.html',label:'Back to all five activities →'},
teach:[
{teaches:['sharing','sync'],html:`<div class="teach-card"><h3>👥 Sharing a file</h3><p>A file in the cloud can be opened by several people. They can change it at the same time, from different places. When one person changes the file, the change appears in everybody’s version. This is called <span class="term">synchronisation</span>.</p><table class="gm-tbl"><tr><th>Emailed copies</th><td>Each person changes her own copy. Three people end up with three different posters.</td></tr><tr><th>One cloud file</th><td>There is one poster. Everybody has the latest version.</td></tr></table><div class="tip-box">Exam focus: say that people in <b>different places</b> can work on the <b>same file</b>. That is the advantage.</div></div>`},
{teaches:['filestore'],html:`<div class="teach-card"><h3>💾 Storing a file</h3><p>A cloud file is <span class="term">saved automatically</span> every few seconds. It is kept on the cloud provider’s <span class="term">high-capacity servers</span>, which hold a lot of data.</p><table class="gm-tbl"><tr><th>On your own computer</th><td>If you do not click Save and the power goes off, you lose what you typed.</td></tr><tr><th>In the cloud</th><td>If the power goes off, you lose only the last few words. The rest is already on the server.</td></tr></table></div>`},
{teaches:['cloud','anywhere','storage','backup','updates'],html:`<div class="teach-card"><h3>☁️ The whole topic: what it is and why people use it</h3><p><span class="term">Cloud computing</span> is storing and using data and programs over the internet, instead of on your own hard drive.</p><table class="gm-tbl"><tr><th>Access</th><td>You can use your files from anywhere, on any device with an internet connection.</td></tr><tr><th>Storage</th><td>You can have more storage without buying more hardware.</td></tr><tr><th>Backup</th><td>The cloud provider makes the backups, so files can be recovered if they are lost.</td></tr><tr><th>Updates</th><td>Programs are updated automatically.</td></tr></table><div class="tip-box">Exam focus: in a definition, say “over the internet”. For an advantage, give the reason too.</div></div>`},
{teaches:['downtime','bandwidth','security','gamers','developers','streaming'],html:`<div class="teach-card"><h3>⛈️ The whole topic: what can go wrong, and games</h3><table class="gm-tbl"><tr><th>Downtime</th><td>If the internet connection fails, nobody can reach the files.</td></tr><tr><th>Bandwidth</th><td>The provider may limit the bandwidth or charge extra for more.</td></tr><tr><th>Security</th><td>Hackers could reach the data, because it is stored online.</td></tr><tr><th>Game developers</th><td>They can sell to customers all over the world, and they do not have to pay shops to sell their games.</td></tr><tr><th>Game customers</th><td>They can have a game immediately. With <span class="term">streaming</span>, the game runs on a server, so they do not need to buy powerful hardware.</td></tr></table></div>`}
],
rounds:[
{title:'One Poster',teachAt:[0],mode:'sim',sim:'poster',heading:'Get three people’s changes onto one poster',tip:'Read the poster again before every answer. Somebody may have changed it.',tasks:[]},
{title:'The Last Safe Word',teachAt:[1],mode:'sim',sim:'safeword',heading:'Find the last word that was saved before the power went off',tip:'A word is safe if the file was saved after the word was typed.',tasks:[]},
{title:'One File or Many Copies?',teachAt:[],variant:'belt',heading:'Is it one cloud file, or copies sent by email?',tip:'Ask how many versions of the file there are.',choices:[{key:'o',label:'One cloud file'},{key:'e',label:'Emailed copies'}],tasks:[
{type:'classify',text:'Three people change the same poster at the same time',answer:'o',src:'Practice, CC File sharing',feedback:'They all have one cloud file open.'},
{type:'classify',text:'Each person ends up with a different version',answer:'e',src:'Practice, CC File sharing',feedback:'Each person changed her own copy.'},
{type:'classify',text:'Somebody has to put all the changes together by hand',answer:'e',src:'Practice, CC File sharing',feedback:'The changes are on different copies.'},
{type:'classify',text:'A change typed in Omagh appears on the screen in Newry',answer:'o',src:'Practice, CC Synchronisation',feedback:'This is synchronisation.'},
{type:'classify',text:'Everybody has the latest version',answer:'o',src:'Practice, CC Synchronisation',feedback:'There is only one version, and it is always up to date.'},
{type:'classify',text:'It is saved every few seconds on the provider’s servers',answer:'o',src:'Practice, CC File storage',feedback:'Cloud files are saved automatically.'},
{type:'classify',text:'Nobody is sure which version is the newest',answer:'e',src:'Practice, CC File sharing',feedback:'There are several versions, and the names do not help.'},
{type:'classify',text:'Two people write the same part because they cannot see each other’s work',answer:'e',src:'Practice, CC File sharing',feedback:'In one cloud file, they would see each other typing.'},
{type:'classify',text:'Ellen’s change never reaches Roisin’s version',answer:'e',src:'Practice, CC File sharing',feedback:'Ellen changed her own copy, so Roisin’s copy stayed the same.'},
{type:'classify',text:'Synchronisation keeps every screen the same',answer:'o',src:'Practice, CC Synchronisation',feedback:'Everybody is looking at one file.'},
{type:'classify',text:'“Report NEW” and “Report FINAL 2” are both in the folder',answer:'e',src:'Practice, CC File sharing',feedback:'These are two versions of one report.'},
{type:'classify',text:'Somebody at home and somebody in the office work on one report together',answer:'o',src:'Practice, CC File sharing',feedback:'They can open the same file from different places.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions from the whole topic',teachAt:[2,3],boss:{icon:'🌩️',name:'The Thundercloud'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',pool:[[[PP.cl2024,PP.cl2023],1],[[PP.cl2026,PP.st2022],1],[[PP.ad2018,PP.ad2023],1],[[PP.di2018,PP.ri2024],1],[[PP.ga2018,PP.ga2019,PP.ga2023],1]],tasks:[]}
]
};
