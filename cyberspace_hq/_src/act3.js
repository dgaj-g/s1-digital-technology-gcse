/* Activity 3: Staff Keys. Set each person's level of access and run the day, then build passwords and be the log-in computer. */
const SK_L=[['r','Read only'],['c','Read and copy'],['w','Read and write']];
const SK_W={Cara:'👩🏻',Niamh:'👩🏼',Beth:'👧🏽',Orla:'🚐'};
/* each person: name, job today, level needed, what happens at each level */
const SK_D=[
{file:'the price list',icon:'🏷️',rows:[
 ['Beth','Tells customers the price of a dress. She does nothing else with the list.','r',{r:'Beth reads out the price. That is all she needs.',c:'Beth leaves her copy of the price list on the bus.',w:'Beth presses a wrong key and £45 becomes £4.'}],
 ['Niamh','Copies the prices on to the website. She does not set them.','c',{r:'Niamh cannot copy the prices, so the website shows old ones.',c:'Niamh copies the prices. She cannot change one by mistake.',w:'Niamh deletes three prices by mistake.'}],
 ['Cara','Types in the new prices every month.','w',{r:'Cara cannot type in the new prices.',c:'Cara can only change her own copy. The real list still has the old prices.',w:'Cara types in the new prices.'}],
 ['Orla','Drives the van. Checks a price if a customer asks at the door.','r',{r:'Orla checks the price at the door.',c:'Orla uses her old copy and tells a customer the wrong price.',w:'Orla saves a blank page over the price list by mistake.'}]]},
{file:'the bookings list',icon:'📅',rows:[
 ['Beth','Types in every new booking on a Saturday.','w',{r:'Beth cannot type in a booking, and a customer leaves.',c:'Beth can only add bookings to her own copy. Nobody else sees them.',w:'Beth types in six new bookings.'}],
 ['Cara','Looks to see how many dresses are booked. She changes nothing.','r',{r:'Cara counts the bookings. That is all she needs.',c:'Cara’s copy, with customers’ names in it, is left in a café.',w:'Cara deletes a booking by mistake while she is counting.'}],
 ['Niamh','Copies the booked dates into the website’s calendar. She does not change a booking.','c',{r:'Niamh cannot copy the dates, so the website offers a dress that is already booked.',c:'Niamh copies the dates into the calendar.',w:'Niamh types over a booking by mistake.'}],
 ['Orla','Drives the van. Looks up the address for each delivery.','r',{r:'Orla looks up the next address.',c:'Orla loses a copy of every customer’s address.',w:'Orla changes a house number by mistake, and the dress goes to the wrong house.'}]]},
{file:'the dress photos',icon:'📷',rows:[
 ['Niamh','Edits the photos to make them brighter, and saves them.','w',{r:'Niamh cannot save a single edited photo.',c:'Niamh can only edit her own copies. The dark photos are still in the folder.',w:'Niamh edits the photos and saves them.'}],
 ['Cara','Copies photos into an advert. She does not edit them.','c',{r:'Cara cannot copy a photo, so the advert has no pictures.',c:'Cara copies four photos into the advert.',w:'Cara saves a tiny version over the real photo by mistake.'}],
 ['Beth','Shows the photos to customers on the shop’s screen.','r',{r:'Beth shows the photos. That is all she needs.',c:'Beth fills the shop computer with copies that nobody needs.',w:'Beth deletes the photo of the red dress by mistake.'}],
 ['Orla','Drives the van. Looks at the photo to check she has the right dress.','r',{r:'Orla checks the dress against the photo.',c:'Orla’s copies fill up the phone she uses for directions.',w:'Orla turns a photo upside down and saves it by mistake.'}]]},
{file:'the delivery list',icon:'🚚',rows:[
 ['Orla','Drives the van. Marks each dress “delivered” on the list.','w',{r:'Orla cannot mark a dress as delivered.',c:'Orla can only mark her own copy. The shop thinks nothing has been delivered.',w:'Orla marks five dresses as delivered.'}],
 ['Cara','Copies the list into her monthly report. She does not change it.','c',{r:'Cara cannot copy the list, so her report is not finished.',c:'Cara copies the list into her report.',w:'Cara deletes Friday’s deliveries by mistake.'}],
 ['Beth','Tells customers on the phone when a dress will arrive.','r',{r:'Beth reads out the delivery time. That is all she needs.',c:'Beth prints a copy with customers’ addresses on it and loses it.',w:'Beth changes a delivery day by mistake.'}],
 ['Niamh','Looks to see which dresses are out of the shop. She changes nothing.','r',{r:'Niamh sees which dresses are out.',c:'Niamh reads an old copy and promises a dress that is not there.',w:'Niamh marks the wrong dress as delivered by mistake.'}]]}
];
const SK_LOST=['Too many things went wrong','Read the lesson about levels of access again, then have another go. Look at what each person has to do with the file.'];
const skName=l=>SK_L.find(x=>x[0]===l)[1];
function sim_keys(area,finish){
  gmOpen(area,{title:'Staff Keys',icon:'🗝️',stages:['Day 1','Day 2','A stolen password'],lives:4,finish,bot:'👩🏻‍💼'});
  const days=ddPick(SK_D,2);
  gmBanner('You are in charge of the files at Twirl','Four people use each file. Give each person enough access to do the job, and no more. Then start the day and see what happens. Each problem costs a life.','Set up day 1 →',()=>skDay(days,0));
}
function skDay(days,i){
  const d=days[i],rows=gmShuffle(d.rows),set={},ok={};gmStage(i);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q">${d.icon} <b>Today’s file is ${d.file}.</b> Choose a level of access for each person, then start the day.</div>
<div class="sk-rows">${rows.map((r,n)=>`<div class="sk-row" data-n="${n}"><div class="sk-who"><span class="sk-face">${SK_W[r[0]]}</span><div><b>${r[0]}</b><p>${r[1]}</p></div></div><div class="sk-set" role="group" aria-label="Level of access for ${r[0]}">${SK_L.map(([k,l])=>`<button class="sk-b" data-l="${k}" aria-pressed="false">${l}</button>`).join('')}</div><div class="sk-out" aria-live="polite"></div></div>`).join('')}</div>
<div class="btn-row-sm"><button class="btn btn-success" id="skRun" disabled>Start the day</button></div>`;
  const el=n=>document.querySelector(`.sk-row[data-n="${n}"]`),run=$('skRun'),full=()=>rows.every((r,n)=>set[n]);
  rows.forEach((r,n)=>el(n).querySelectorAll('.sk-b').forEach(b=>b.onclick=()=>{
    if(GM.state!=='play'||ok[n])return;set[n]=b.dataset.l;sfx('tick');gmMsg('');
    el(n).classList.remove('bad');el(n).querySelector('.sk-out').innerHTML='';
    el(n).querySelectorAll('.sk-b').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});run.disabled=!full();}));
  run.onclick=()=>{
    if(GM.state!=='play'||!full())return;GM.state='run';run.disabled=true;run.textContent='The day is running…';gmMsg('');
    const todo=rows.map((r,n)=>n).filter(n=>!ok[n]);let bad=0;
    const step=k=>{
      if(!run.isConnected)return;
      if(k>=todo.length){
        if(!bad){GM.state='fb';run.remove();sfx('level');say('A perfect day! 🎉');gmMsg(`Right: everybody could do the job, and nobody had more access than they needed.`,'correct');return gmGo(i+1<days.length?'Set up day 2 →':'A stolen password →',()=>i+1<days.length?skDay(days,i+1):skStolen(d));}
        GM.state='play';run.textContent='Run the day again';run.disabled=true;
        return gmMsg(`${bad===1?'There was 1 problem':`There were ${bad} problems`} today. Change the level in each red row, then run the day again.`,'wrong');
      }
      const n=todo[k],r=rows[n],e=el(n),l=set[n],good=l===r[2];
      e.classList.add('now');
      setTimeout(()=>{
        if(!e.isConnected)return;e.classList.remove('now');
        const order='rcw',much=order.indexOf(l)>order.indexOf(r[2]);
        e.querySelector('.sk-out').innerHTML=`<b>${good?'✓ Just right.':much?'✗ Too much access.':'✗ Too little access.'}</b> ${r[3][l]}`;
        e.classList.toggle('good',good);e.classList.toggle('bad',!good);
        if(good){ok[n]=1;e.querySelectorAll('.sk-b').forEach(b=>b.disabled=true);sfx('good');}
        else{bad++;set[n]=null;if(gmLose()){GM.state='fb';run.remove();gmMsg(`That is ${GM.maxLives} problems with access.`,'wrong');return gmGo('See what happened →',()=>gmEnd(0,SK_LOST[0],SK_LOST[1]));}}
        setTimeout(()=>step(k+1),good?700:1100);
      },600);
    };step(0);
  };
}
function skStolen(d){
  gmStage(2);const rd=d.rows.find(r=>r[2]==='r')[0],wr=d.rows.find(r=>r[2]==='w')[0];
  const table=`<table class="gm-tbl sk-tbl"><tr><th>User</th><th>Level of access to ${d.file}</th></tr>${d.rows.map(r=>`<tr><td>${r[0]}</td><td>${skName(r[2])}</td></tr>`).join('')}</table>`;
  ddAsk({q:`<b>A criminal has stolen ${rd}’s password</b> and logs in as ${rd}. What can the criminal do with ${d.file}?`,panel:table,opts:gmShuffle([
    {label:'Read it, but not copy it or change it',ok:1},{label:'Change it, because the password is correct',why:`The password lets the criminal log in, but only with ${rd}’s level of access.`},{label:'Nothing, because the criminal does not work at Twirl',why:`The computer only checks the user ID and password, so it treats the criminal as ${rd}.`}]),
    why:`the level of access is linked to the user ID. ${rd}’s level is read only.`,lost:SK_LOST,nextLabel:'One more question →',next:()=>
  ddAsk({q:`Whose password would let a criminal <b>change</b> ${d.file}?`,panel:table,row:true,opts:d.rows.map(r=>({label:`${SK_W[r[0]]} ${r[0]}`,ok:r[0]===wr?1:0,why:r[0]===wr?'':`${r[0]}’s level is ${skName(r[2]).toLowerCase()}.`})),
    why:`only ${wr} has read and write access. Fewer people who can change a file means less risk.`,lost:SK_LOST,nextLabel:'Finish →',
    next:()=>gmEnd(gmStars(GM.lives,4),'The files are safe 🎉','Each person can do the job, and nobody can do more than that. A stolen password does less harm.')})});
}
/* ---------- passwords ---------- */
const LK_LOST=['Somebody got in','Read the lesson about passwords again, then have another go.'];
/* tiles: n = a name, w = a real word, y = a year or an easy number, none = a good piece */
const LK_T=[
{who:'Cara',tiles:[['Cara','n'],['dress','w'],['2019','y'],['Rk'],['7!'],['mT'],['q4'],['z&']]},
{who:'Niamh',tiles:[['Niamh','n'],['photo','w'],['1234','y'],['vB'],['9?'],['xH'],['d6'],['%g']]},
{who:'Beth',tiles:[['Beth','n'],['summer','w'],['2011','y'],['Lw'],['5%'],['gZ'],['p8'],['#k']]}
];
const LK_G=[
['n','Names',(s,p)=>p.find(x=>x[1]==='n'),x=>`“${x[0]}” is a name, so it is easy to guess.`],
['w','Real words',(s,p)=>p.find(x=>x[1]==='w'),x=>`“${x[0]}” is a real word, so it is easy to guess.`],
['y','Years and easy numbers',(s,p)=>p.find(x=>x[1]==='y'),x=>`“${x[0]}” is ${x[0]==='1234'?'an easy number':'a year'}, so it is easy to guess.`],
['s','Short passwords',s=>s.length<8&&[s],x=>`It has only ${x[0].length} character${x[0].length===1?'':'s'}. A strong password has 8 or more.`],
['m','Passwords with no mix',s=>!(/[a-z]/i.test(s)&&/\d/.test(s)&&/[^a-z0-9]/i.test(s))&&[s],()=>'It does not mix letters, numbers and symbols.']
];
function sim_login(area,finish){
  gmOpen(area,{title:'Lock Them Out',icon:'🔐',stages:['Build a password','Be the log-in computer'],lives:3,finish,bot:'🤖'});
  const two=ddPick(LK_T,2);
  gmBanner('Two people at Twirl need a new password','Build each password from the pieces. Then a guessing program will try to find it. It tries the easy things first.','Build the first password →',()=>lkBuild(two,0));
}
function lkBuild(list,i){
  const d=list[i],tiles=gmShuffle(d.tiles);let pw=[];gmStage(0);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Password ${i+1} of ${list.length}</span> Build a strong password for <b>${d.who}</b>. Click pieces to add them. Click a piece in the password to take it out.</div>
<div class="lk-two"><div class="lk-make"><div class="lk-h">${d.who}’s new password</div><div class="lk-pw" id="lkPw"></div><div class="lk-n" id="lkN"></div><div class="lk-tray" id="lkTray"></div></div>
<div class="lk-mach"><div class="lk-h">🤖 The guessing program tries:</div><ul id="lkList">${LK_G.map(g=>`<li data-g="${g[0]}"><span>${g[1]}</span><b></b></li>`).join('')}</ul></div></div>
<div class="btn-row-sm"><button class="btn btn-success" id="lkTest" disabled>Test this password</button></div>`;
  const draw=()=>{
    $('lkPw').innerHTML=pw.map(t=>`<button class="lk-t in" data-n="${tiles.indexOf(t)}" aria-label="Take out ${t[0]}">${t[0]}</button>`).join('')||'<span class="lk-none">Click the pieces below</span>';
    const c=pw.map(t=>t[0]).join('').length;$('lkN').textContent=`${c} character${c===1?'':'s'}`;
    $('lkTray').innerHTML=tiles.map((t,n)=>`<button class="lk-t" data-n="${n}"${pw.includes(t)?' disabled':''}>${t[0]}</button>`).join('');
    const t=$('lkTest');if(t)t.disabled=!pw.length||GM.state!=='play';
    document.querySelectorAll('.lk-t').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;const x=tiles[+b.dataset.n];pw=pw.includes(x)?pw.filter(y=>y!==x):[...pw,x];sfx('tick');gmMsg('');clear();draw();});
  };
  const clear=()=>document.querySelectorAll('#lkList li').forEach(l=>{l.className='';l.querySelector('b').textContent='';});
  draw();
  $('lkTest').onclick=()=>{
    if(GM.state!=='play'||!pw.length)return;GM.state='run';gmMsg('');clear();const btn=$('lkTest'),s=pw.map(t=>t[0]).join('');btn.disabled=true;btn.textContent='Guessing…';
    const step=k=>{
      if(!btn.isConnected)return;
      if(k>=LK_G.length){GM.state='fb';btn.remove();sfx('level');say('It gave up! 🔒');gmMsg(`Right: <b>${s}</b> has 8 or more characters, mixes letters, numbers and symbols, and has no real word or name in it.`,'correct');return gmGo(i+1<list.length?'Build the next password →':'Be the log-in computer →',()=>i+1<list.length?lkBuild(list,i+1):lkIntro());}
      const g=LK_G[k],li=document.querySelector(`#lkList li[data-g="${g[0]}"]`);li.className='now';li.querySelector('b').textContent='trying…';
      setTimeout(()=>{
        if(!li.isConnected)return;const hit=g[2](s,pw);
        if(!hit){li.className='ok';li.querySelector('b').textContent='not found';sfx('tick');return step(k+1);}
        li.className='hit';li.querySelector('b').textContent='guessed!';const out=gmLose();say('Guessed! 😬');btn.textContent='Test this password';
        gmMsg(`The program guessed it. ${g[3](hit)}${out?'':' Change the password and test it again.'}`,'wrong');
        if(out){GM.state='fb';btn.remove();return gmGo('See what happened →',()=>gmEnd(0,LK_LOST[0],LK_LOST[1]));}
        GM.state='play';btn.disabled=false;
      },650);
    };step(0);
  };
}
function lkIntro(){gmStage(1);gmBanner('Now you are the log-in computer','Each user has a user ID and a password. Check every log-in against the database. The third wrong password in a row locks the account, and a locked account lets nobody in.','Open the log-in screen →',()=>lkGate(lkQueue(),0));}
function lkQueue(){
  const db=gmShuffle([{id:'cara01',n:'Cara',pw:'Rk7!mTq4',no:['Cara2019','caradress','Cara123']},{id:'niamh02',n:'Niamh',pw:'Hv9?xBd6',no:['Niamh2008','niamhphoto','Niamh123']},{id:'beth03',n:'Beth',pw:'Lw5%gZp8',no:['Beth2011','bethsummer','Beth123']}]).map(u=>({...u,bad:0,lock:false}));
  const [a,b,c]=db,small=b.pw[0].toLowerCase()+b.pw.slice(1);
  const q=[
   {u:a,id:a.id,pw:a.pw,act:'in',why:'the user ID and the password both match the database.'},
   {u:b,id:b.id,pw:small,act:'no',why:`the password in the database starts with a capital ${b.pw[0]}. Capital and small letters count as different. This is the first wrong password for ${b.id}.`},
   {u:b,id:b.id,pw:b.pw,act:'in',why:'the user ID and the password both match this time, so the count of wrong passwords goes back to 0.'},
   {u:c,id:c.id,pw:c.no[0],act:'no',why:`the password does not match. This is the first wrong password in a row for ${c.id}.`},
   {u:c,id:c.id,pw:c.no[1],act:'no',why:`the password does not match. This is the second wrong password in a row for ${c.id}.`},
   {u:null,id:'aoife07',pw:'Tp6!wNs3',act:'no',why:'there is no user ID aoife07 in the database, so there is no account to lock.'},
   {u:c,id:c.id,pw:c.no[2],act:'lock',why:`this is the third wrong password in a row for ${c.id}. Locking the account stops somebody who keeps guessing.`},
   {u:c,id:c.id,pw:c.pw,act:'no',why:'the password is correct, but the account is locked. Nobody can use it until the lock ends.'}];
  return {db:db.sort((x,y)=>x.id<y.id?-1:1),q};
}
function lkGate(g,i){
  const t=g.q[i];
  const after=()=>{if(t.u){if(t.act==='in')t.u.bad=0;else if(!t.u.lock){t.u.bad++;if(t.act==='lock')t.u.lock=true;}}};
  const o=(k,label,why)=>({label,ok:t.act===k?1:0,why});
  ddAsk({q:`<span class="dd-count">Log-in ${i+1} of ${g.q.length}</span> What should the computer do?`,row:true,
    panel:`<div class="lk-gate"><div class="lk-card"><div class="lk-h">Somebody types</div><p><small>User ID</small><b>${t.id}</b></p><p><small>Password</small><b>${t.pw}</b></p></div>
<table class="gm-tbl lk-db"><tr><th>User ID</th><th>Password</th><th>Wrong in a row</th></tr>${g.db.map(u=>`<tr class="${u.lock?'lk':''}"><td>${u.id}</td><td class="lk-m">${u.pw}</td><td>${u.lock?'🔒 Locked':u.bad}</td></tr>`).join('')}</table></div>`,
    opts:[o('in','✅ Let them in'),o('no','⛔ Refuse'),o('lock','🔒 Refuse and lock')],why:t.why,lost:LK_LOST,
    nextLabel:i+1<g.q.length?'Next log-in →':'Finish →',
    next:()=>{after();i+1<g.q.length?lkGate(g,i+1):gmEnd(gmStars(GM.lives,3),'Locked out 🎉','Strong passwords are hard to guess. Checking them against a database, and locking the account after several wrong ones, keeps a guesser out.');}});
}
const ACT={
title:'Staff Keys',icon:'🗝️',
intro:'Somebody logged in to Twirl with Cara’s password. From now on, every member of staff gets a strong password and the right level of access. Your mission: hand out the keys, then see if they keep the files safe.',
topics:'Passwords and levels of access',
ranks:['Access Manager','Key Holder','Shop Assistant','New starter: revise and retry'],
next:{href:'activity4.html',label:'Next: Scramble'},
teach:[
{teaches:['levels'],html:`<div class="teach-card"><h3>🗝️ Levels of access</h3><p><span class="term">Levels of access</span> set what each user can do with a file. The level is linked to the user ID.</p><table class="gm-tbl"><tr><th>Level</th><th>Open and read it</th><th>Make a copy</th><th>Change it</th></tr><tr><td><b>Read only</b></td><td>✅</td><td>❌</td><td>❌</td></tr><tr><td><b>Read and copy</b></td><td>✅</td><td>✅</td><td>❌</td></tr><tr><td><b>Read and write</b></td><td>✅</td><td>✅</td><td>✅</td></tr></table><p>Each person gets enough access to do the job, and no more. This protects data, because fewer people can copy it or change it.</p><div class="tip-box">Exam focus: give an example. A student can read a file of test marks, but only the teacher can change it.</div></div>`},
{teaches:['password','hacking'],html:`<div class="teach-card"><h3>🔐 Passwords</h3><p><span class="term">Hacking</span> is unauthorised access to a computer. Passwords help to keep hackers out.</p><table class="gm-tbl"><tr><th>A strong password</th><th>A weak password</th></tr><tr><td>Has <b>8 or more</b> characters</td><td>Is short</td></tr><tr><td>Mixes <b>letters, numbers and symbols</b></td><td>Has letters only, or numbers only</td></tr><tr><td>Example: Rk7!mTq4</td><td>Is a real word, a name or a year</td></tr></table><p>Each user has a user ID and a password. The computer checks them against a <b>database</b>. After several wrong passwords the account is <b>locked</b> for a time, so nobody can keep guessing.</p><div class="tip-box">Exam focus: say what a strong password contains. “Make it hard to guess” needs an example, such as a mix of letters, numbers and symbols. Change it regularly.</div></div>`}
],
rounds:[
{title:'Staff Keys',teachAt:[0],mode:'sim',sim:'keys',heading:'Give each person the right level of access',tip:'Ask what each person has to do with the file: read it, copy it or change it?',tasks:[]},
{title:'Lock Them Out',teachAt:[1],mode:'sim',sim:'login',heading:'Build strong passwords, then guard the log-in screen',tip:'No names, no real words and no years. Use 8 or more characters, with a mix.',tasks:[]},
{title:'Which Level?',teachAt:[],variant:'belt',heading:'Which level of access does each person need?',tip:'Only looking at it means read only. Making a copy means read and copy. Changing it or adding to it means read and write.',
 choices:[{key:'r',label:'Read only'},{key:'c',label:'Read and copy'},{key:'w',label:'Read and write'}],tasks:[
 {type:'classify',text:'A student looks at the school timetable',answer:'r',src:'Practice, CY Levels of access',feedback:'Looking at a file needs read only.'},
 {type:'classify',text:'A teacher types in test marks',answer:'w',src:'Practice, CY Levels of access',feedback:'Typing marks in changes the file, so it needs read and write.'},
 {type:'classify',text:'A student saves her own copy of a worksheet. The teacher’s worksheet stays the same.',answer:'c',src:'Practice, CY Levels of access',feedback:'Making a copy needs read and copy.'},
 {type:'classify',text:'A nurse adds today’s temperature to a patient’s record',answer:'w',src:'Practice, CY Levels of access',feedback:'Adding to a record changes it, so it needs read and write.'},
 {type:'classify',text:'A hospital receptionist checks the time of an appointment',answer:'r',src:'Practice, CY Levels of access',feedback:'Checking a time only means looking at it.'},
 {type:'classify',text:'A reporter copies a photo into her story. She does not change the photo.',answer:'c',src:'Practice, CY Levels of access',feedback:'She copies the photo and does not change it.'},
 {type:'classify',text:'A librarian changes the date a book is due back',answer:'w',src:'Practice, CY Levels of access',feedback:'Changing a date needs read and write.'},
 {type:'classify',text:'A swimmer looks up her race times on the club’s computer',answer:'r',src:'Practice, CY Levels of access',feedback:'Looking up a time only means reading it.'},
 {type:'classify',text:'A coach copies the team list into an email. She does not change the list.',answer:'c',src:'Practice, CY Levels of access',feedback:'Copying the list needs read and copy.'},
 {type:'classify',text:'This user can open a file, but cannot copy it or change it',answer:'r',src:'CY Levels of access',feedback:'Read only means no copying and no changing.'},
 {type:'classify',text:'This user can open and copy a file, but cannot change it',answer:'c',src:'CY Levels of access',feedback:'Read and copy stops the user from changing the file.'},
 {type:'classify',text:'This user can open a file, change it and save it',answer:'w',src:'CY Levels of access',feedback:'Read and write is the level that lets a user change a file.'}
 ]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🥷',name:'The Password Thief'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',
 pool:[[[PP.la2018,PP.la2021],1],[[PP.pw2021],1],[[PP.pw2024],1],[[PP.hk2024],1],[[PP.hk2026],1]],tasks:[]}
]};
