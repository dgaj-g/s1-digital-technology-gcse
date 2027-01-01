/* Activity 1: Prove It. Pick out the words that prove the crime, then name the charge. */
const PV_A=[
 {who:'Niamh, joint owner of Twirl',ic:'👩🏻‍💼',charge:'Hacking',
  p:[{t:'I came in to work at nine on Friday.',why:'this only says when Niamh came in to work'},
     {t:'Somebody had got in to our computer system at 3 a.m.',ok:1},
     {t:'The front door of the shop was still locked.',why:'hacking is getting in to a computer, so a locked front door proves nothing'},
     {t:'Nobody at the shop had given them permission.',ok:1},
     {t:'Nothing had been deleted.',why:'this says what did not happen. Getting in without permission is a crime even if nothing is deleted'}],
  why:'somebody got in to a computer system without permission. That is hacking: unauthorised access to a computer.'},
 {who:'Aoife, a customer',ic:'👩🏽',charge:'Phishing',
  p:[{t:'I was watching television when an email arrived.',why:'an email arriving is not a crime'},
     {t:'It said it was from my bank, but my bank did not send it.',ok:1},
     {t:'It had a blue logo at the top.',why:'plenty of honest emails have a logo'},
     {t:'It asked me to type in my card number and my password.',ok:1},
     {t:'I did not reply to it.',why:'not replying was the right thing to do, but it does not prove what the email was'}],
  why:'the email pretended to be from a bank that Aoife trusts, and it asked for her personal details. That is phishing.'},
 {who:'Cara, joint owner of Twirl',ic:'👩🏼‍🦰',charge:'Data theft',
  p:[{t:'We keep our customers’ details on a computer at the shop.',why:'most shops do this, and it is allowed'},
     {t:'A worker copied the names, addresses and card numbers of 400 customers.',ok:1},
     {t:'He was allowed to log in to that computer.',why:'this tells you that it is not hacking, because he had permission to log in. It does not tell you which crime it is'},
     {t:'He took the copy home to sell it.',ok:1},
     {t:'He had worked for us since June.',why:'how long he worked there does not prove anything'}],
  why:'he took other people’s personal data to sell it. That is data theft: stealing somebody’s personal data.'},
 {who:'Beth, who works on Saturdays',ic:'👩🏾',charge:'Digital forgery',
  p:[{t:'A customer sent us a picture of her receipt.',why:'sending a picture of a real receipt is allowed'},
     {t:'She had used a computer to change £20 to £120 on the picture.',ok:1},
     {t:'She had hired a green dress.',why:'the colour of the dress does not prove anything'},
     {t:'She told us that the changed receipt was real, so that we would pay her back £120.',ok:1},
     {t:'I looked up the order on our computer.',why:'Beth is allowed to look up orders'}],
  why:'she changed a digital picture on purpose to make a fake. That is digital forgery.'}
];
const PV_B=[
 {who:'Cara, joint owner of Twirl',ic:'👩🏼‍🦰',charge:'Denial of service',
  p:[{t:'It was the week before the school formals.',why:'the date does not prove a crime'},
     {t:'A criminal sent our server 90,000 requests in one minute.',ok:1},
     {t:'Nothing was stolen.',why:'this says what did not happen. A denial of service attack does not steal anything'},
     {t:'The server could not answer them all, and our website went offline.',ok:1},
     {t:'I rang Niamh straight away.',why:'ringing Niamh was sensible, but it does not prove what the criminal did'}],
  why:'the server was flooded with far more requests than it could answer, so the website went offline. That is a denial of service attack.'},
 {who:'Beth, who works on Saturdays',ic:'👩🏾',charge:'Spamming',
  p:[{t:'I check the shop’s emails every Saturday.',why:'checking the emails is part of Beth’s job'},
     {t:'One advert for sunglasses had been sent to 10,000 people.',ok:1},
     {t:'It did not ask for a password or a card number.',why:'this tells you that it is not phishing. It does not tell you which crime it is'},
     {t:'None of the 10,000 people had asked for it.',ok:1},
     {t:'I deleted it.',why:'deleting it was sensible, but it does not prove what the sender did'}],
  why:'a junk email was sent to lots of people who did not ask for it. That is spamming.'},
 {who:'A customer of Twirl',ic:'👩🏻',charge:'Cyber stalking',
  p:[{t:'I have had the same phone number for two years.',why:'keeping the same number does not prove a crime'},
     {t:'Somebody has sent me 60 nasty messages this week.',ok:1},
     {t:'I told my mum about it.',why:'telling somebody you trust is the right thing to do, but it does not prove what the sender did'},
     {t:'I asked them to stop, and they sent even more.',ok:1},
     {t:'I can see the messages on my phone and on my tablet.',why:'which device shows the messages does not prove anything'}],
  why:'somebody used technology to harass the same person again and again. That is cyber stalking.'},
 {who:'Niamh, joint owner of Twirl',ic:'👩🏻‍💼',charge:'Cyber defamation',
  p:[{t:'Somebody wrote about our shop on a review website.',why:'anybody is allowed to write a review'},
     {t:'They gave us one star out of five.',why:'a low score is an opinion, and an opinion is not a crime'},
     {t:'They said that we hire out stolen dresses, and that is a lie.',ok:1},
     {t:'They wrote it on a Tuesday.',why:'the day does not prove anything'},
     {t:'Two schools believed it and will not use our shop now.',ok:1}],
  why:'somebody posted a lie online, and it damaged the reputation of the shop. That is cyber defamation.'}
];
const PV_ALL=['Hacking','Phishing','Data theft','Digital forgery','Denial of service','Spamming','Cyber stalking','Cyber defamation'];
function pvCase(list,i,names){
  const j=list[i],ph=gmShuffle(j.p.map((p,k)=>k)).sort((a,b)=>a-b);let pick=[],found=[];
  gmStage(i);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Case ${i+1} of ${list.length}</span> Click the <b>two</b> sentences that prove a crime. Then press Check.</div>
<div class="cy-state"><div class="cy-who"><span class="cy-face">${j.ic}</span><b>${j.who}</b></div><div class="cy-says">${ph.map(k=>`<button class="cy-ph" data-k="${k}" aria-pressed="false">${j.p[k].t}</button>`).join('')}</div></div>
<div class="cy-row"><button class="btn btn-primary" id="pvCheck" disabled>Check my evidence</button><button class="btn btn-ghost" id="pvHelp">Stuck? Show me</button></div>`;
  const bs=[...$('gmMain').querySelectorAll('.cy-ph')],ck=$('pvCheck');
  const draw=()=>{bs.forEach(b=>{const on=pick.includes(+b.dataset.k);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});ck.disabled=pick.length+found.length!==2;};
  const out=b=>{b.classList.add('out');b.disabled=true;};
  bs.forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;const k=+b.dataset.k;
    if(pick.includes(k))pick=pick.filter(x=>x!==k);else{if(pick.length+found.length>=2)pick.shift();pick.push(k);}
    sfx('tick');draw();});
  $('pvHelp').onclick=()=>{if(GM.state!=='play')return;
    const b=bs.find(b=>!b.disabled&&!j.p[+b.dataset.k].ok);
    let t='One sentence says <b>what the criminal did</b>. The other says <b>why it was wrong, or what harm it did</b>.';
    if(b&&bs.filter(x=>x.classList.contains('out')).length<2){const k=+b.dataset.k;pick=pick.filter(x=>x!==k);out(b);draw();t+=`<br>“${j.p[k].t}” is now crossed out: ${j.p[k].why}.`;}
    gmMsg(t,'part');};
  ck.onclick=()=>{if(GM.state!=='play')return;
    const bad=pick.filter(k=>!j.p[k].ok);
    pick.filter(k=>j.p[k].ok).forEach(k=>{found.push(k);const b=bs.find(b=>+b.dataset.k===k);b.classList.add('good');b.disabled=true;});
    bad.forEach(k=>out(bs.find(b=>+b.dataset.k===k)));pick=[];draw();
    if(!bad.length){sfx('good');say('That proves it! ✅');GM.state='fb';ck.parentNode.remove();return pvCharge(list,i,names,bs);}
    const dead=gmLose(),txt=bad.map(k=>`“${j.p[k].t}” is not evidence: ${j.p[k].why}.`).join('<br>');
    if(dead){GM.state='fb';bs.forEach(b=>{b.disabled=true;if(j.p[+b.dataset.k].ok)b.classList.add('good');});gmMsg(txt+`<br>The two sentences in green prove it: ${j.why}`,'wrong');return gmGo('See what happened →',()=>gmEnd(0,'The case has been thrown out','There was not enough evidence. Read the lessons about the cyber crimes again, then have another go.'));}
    gmMsg(txt+`<br>${found.length?'You have one of the two. Find the other one.':'Find the two sentences that prove a crime.'}`,'wrong');};
}
function pvCharge(list,i,names,bs){
  const j=list[i],last=i+1>=list.length,opts=gmShuffle([j.charge,...gmShuffle(names.filter(n=>n!==j.charge)).slice(0,3)]);
  gmMsg('');const q=$('gmMain').querySelector('.gm-q');q.innerHTML=`<span class="dd-count">Case ${i+1} of ${list.length}</span> You have proved it. Which crime is it?`;
  $('gmMain').insertAdjacentHTML('beforeend',`<div class="mcq-list dd-opts cy-charge" id="pvOpts">${opts.map(n=>`<button class="mcq-btn" data-n="${n}">${n}</button>`).join('')}</div>`);
  GM.state='play';const os=[...$('pvOpts').children];
  const next=()=>last?gmEnd(gmStars(GM.lives,4),'Every case is proved 🎉','You picked out the evidence and named the crime. In the exam, those same key words tell you which crime is being described.'):pvCase(list,i+1,names);
  os.forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;GM.state='fb';os.forEach(x=>{x.disabled=true;if(x.dataset.n===j.charge&&x!==b)x.classList.add('missed');});
    if(b.dataset.n===j.charge){b.classList.add('correct');sfx('good');say('Guilty! ✅');gmMsg('Right: '+j.why,'correct');return gmGo(last?'Finish →':'Next case →',next);}
    b.classList.add('wrong');const dead=gmLose();gmMsg(`It is ${hwLow(j.charge)}, not ${hwLow(b.dataset.n)}. ${hwCap(j.why)}`,'wrong');
    gmGo(dead?'See what happened →':last?'Finish →':'Next case →',dead?()=>gmEnd(0,'The case has been thrown out','Too many wrong turns. Read the lessons about the cyber crimes again, then have another go.'):next);});
  ddSee($('pvOpts'));
}
function sim_prove(area,finish){
  gmOpen(area,{title:'Prove It',icon:'🔎',stages:PV_A.map((c,i)=>'Case '+(i+1)),lives:4,finish,bot:'🕵️‍♀️'});
  gmBanner('Four people need your help','Each person tells you what happened in five sentences. Only two of the sentences prove a crime. Pick out those two, then name the crime. You have four lives.','Open case 1 →',()=>pvCase(PV_A,0,PV_ALL.slice(0,4)));
}
function sim_provetwo(area,finish){
  gmOpen(area,{title:'Prove It: four new cases',icon:'🔎',stages:PV_B.map((c,i)=>'Case '+(i+1)),lives:4,finish,bot:'🕵️‍♀️'});
  gmBanner('Four new cases','These four people met different crimes. Watch out for sentences that only say what did <b>not</b> happen. You have four lives.','Open case 1 →',()=>pvCase(PV_B,0,PV_ALL));
}
/* Level 3: a new officer has written the charge sheets, and some are wrong */
const CH=[
 {t:'Somebody worked out a teacher’s password and logged in to the school’s system. They only looked around.',said:'Hacking',is:'Hacking',why:'they got in without permission. It is hacking even if they only look around.'},
 {t:'Somebody changed the grades on a picture of an exam certificate, then sent it to an employer.',said:'Digital forgery',is:'Digital forgery',why:'a digital picture was changed on purpose to make a fake.'},
 {t:'A person sent somebody threatening messages every day for a month.',said:'Cyber stalking',is:'Cyber stalking',why:'technology was used to harass the same person again and again.'},
 {t:'An email said, “Your parcel is waiting. Type in your card number to pay £1.50.” The parcel company did not send it.',said:'Spamming',is:'Phishing',why:'the email pretended to be from a company that people trust, to get a card number. Spam only wastes your time. Phishing wants your details.'},
 {t:'An advert for cheap phones was emailed to a million people who had not asked for it.',said:'Phishing',is:'Spamming',why:'it was junk email sent to lots of people. It did not pretend to be somebody else or ask for personal details.'},
 {t:'A criminal sent so many requests to a ticket website that it was offline all day.',said:'Hacking',is:'Denial of service',why:'the criminal flooded the server with requests. Nobody got in to the computer, so it is not hacking.'},
 {t:'A worker who was allowed to log in copied the bank details of 900 customers and sold them.',said:'Hacking',is:'Data theft',why:'the worker had permission to log in, so it is not hacking. The crime was stealing people’s personal data.'},
 {t:'Somebody posted online that a café makes its customers ill. It was a lie, and the café lost customers.',said:'Cyber stalking',is:'Cyber defamation',why:'a lie posted online damaged the reputation of a business.'}
];
function sim_charges(area,finish){
  const list=gmShuffle([...ddPick(CH.filter(c=>c.said===c.is),2),...ddPick(CH.filter(c=>c.said!==c.is),4)]);
  gmOpen(area,{title:'The Charge Sheets',icon:'📋',stages:list.map((c,i)=>'Sheet '+(i+1)),lives:3,finish,bot:'🕵️‍♀️'});
  gmBanner('Check the new officer’s work','A new officer has written six charge sheets. Each one says what happened and names a crime. Some name the wrong crime. Approve the right ones, and correct the wrong ones. You have three lives.','Open the first sheet →',()=>chSheet(list,0));
}
function chSheet(list,i){
  const j=list[i],last=i+1>=list.length,right=j.said===j.is;
  gmStage(i);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Sheet ${i+1} of ${list.length}</span> Has the officer named the right crime?</div>
<div class="cy-sheet" id="chSheet"><div class="cy-sh">CHARGE SHEET</div><p><small>What happened</small>${j.t}</p><p class="cy-said"><small>The officer says the crime is</small><b id="chSaid">${j.said}</b></p><span class="cy-stamp" id="chStamp"></span></div>
<div class="cy-row" id="chRow"><button class="btn btn-success" data-a="1">Approve it</button><button class="btn btn-primary" data-a="0">It is the wrong crime</button></div>`;
  const next=()=>last?gmEnd(gmStars(GM.lives,3),'The charge sheets are right 🎉','You can now tell eight cyber crimes apart. That is what the matching questions in the exam ask for.'):chSheet(list,i+1);
  const stamp=(t,c)=>{const s=$('chStamp');s.textContent=t;s.className='cy-stamp show '+c;};
  const wrong=txt=>{const dead=gmLose();gmMsg(txt,'wrong');gmGo(dead?'See what happened →':last?'Finish →':'Next sheet →',dead?()=>gmEnd(0,'The criminals have walked free','Too many sheets named the wrong crime. Read the lessons about the cyber crimes again, then have another go.'):next);};
  [...$('chRow').children].forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;const ok=(b.dataset.a==='1')===right;
    if(ok&&right){GM.state='fb';$('chRow').remove();stamp('APPROVED','ok');sfx('good');say('Approved! ✅');gmMsg('Right: '+j.why,'correct');return gmGo(last?'Finish →':'Next sheet →',next);}
    if(!ok){GM.state='fb';$('chRow').remove();stamp(right?'APPROVED':'WRONG CRIME',right?'ok':'no');return wrong(right?`The officer was right. It is ${hwLow(j.is)}: ${j.why}`:`The officer was wrong. It is ${hwLow(j.is)}: ${j.why}`);}
    $('chRow').remove();stamp('WRONG CRIME','no');sfx('tick');
    $('gmMain').querySelector('.gm-q').innerHTML=`<span class="dd-count">Sheet ${i+1} of ${list.length}</span> Yes, it is the wrong crime. Which crime is it?`;
    const opts=gmShuffle([j.is,...gmShuffle(PV_ALL.filter(n=>n!==j.is&&n!==j.said)).slice(0,3)]);
    $('gmMain').insertAdjacentHTML('beforeend',`<div class="mcq-list dd-opts cy-charge" id="chOpts">${opts.map(n=>`<button class="mcq-btn" data-n="${n}">${n}</button>`).join('')}</div>`);
    const os=[...$('chOpts').children];ddSee($('chOpts'));
    os.forEach(x=>x.onclick=()=>{if(GM.state!=='play')return;GM.state='fb';os.forEach(y=>{y.disabled=true;if(y.dataset.n===j.is&&y!==x)y.classList.add('missed');});$('chSaid').innerHTML=`<s>${j.said}</s> ${j.is}`;
      if(x.dataset.n===j.is){x.classList.add('correct');sfx('good');say('Corrected! ✅');gmMsg('Right: '+j.why,'correct');return gmGo(last?'Finish →':'Next sheet →',next);}
      x.classList.add('wrong');wrong(`It is ${hwLow(j.is)}, not ${hwLow(x.dataset.n)}: ${j.why}`);});
  });
}
const ACT={
title:'Prove It',
icon:'🔎',
intro:'Cara and Niamh run Twirl, an online shop that hires out dresses for school formals. They, their customers and their Saturday worker have all met a cyber crime. Your mission: pick out the words that prove each crime, then name it.',
topics:'hacking, phishing, data theft, digital forgery, denial of service, spamming, cyber stalking and cyber defamation',
ranks:['Chief Detective','Detective','Police Officer','New recruit: revise and retry'],
next:{href:'activity2.html',label:'Next: Outbreak'},
teach:[
{teaches:['cybercrime','hacking','phishing'],html:`<div class="teach-card"><h3>🔎 Cyber crime, hacking and phishing</h3><p><span class="term">Cyber crime</span> is using a computer to commit a crime, such as stealing data or money.</p><table class="gm-tbl"><tr><th>Crime</th><th>What it is</th><th>Example</th></tr><tr><td><b>Hacking</b></td><td>Unauthorised access to a computer: getting in <b>without permission</b>.</td><td>Somebody logs in to a shop’s computer with a stolen password.</td></tr><tr><td><b>Phishing</b></td><td>An email that <b>pretends to be from somebody you trust</b>, to get your personal details.</td><td>An email that says it is from your bank asks for your password.</td></tr></table><div class="tip-box">Exam focus: “unauthorised access” means getting in without permission. Those words always point to hacking.</div></div>`},
{teaches:['datatheft','forgery'],html:`<div class="teach-card"><h3>💳 Data theft and digital forgery</h3><table class="gm-tbl"><tr><th>Crime</th><th>What it is</th><th>Example</th></tr><tr><td><b>Data theft</b></td><td><b>Stealing</b> somebody’s personal data.</td><td>A worker copies customers’ card numbers and sells them.</td></tr><tr><td><b>Digital forgery</b></td><td><b>Changing</b> digital content on purpose to make a fake.</td><td>Somebody changes the price on a picture of a receipt.</td></tr></table><p>A criminal can use stolen data to pretend to be somebody else. That is called <span class="term">identity fraud</span>.</p></div>`},
{teaches:['dos','spamming'],html:`<div class="teach-card"><h3>🌐 Denial of service and spamming</h3><table class="gm-tbl"><tr><th>Crime</th><th>What it is</th><th>What harm it does</th></tr><tr><td><b>Denial of service</b></td><td>A criminal <b>floods a server</b> with far more requests than it can answer.</td><td>The website goes offline. Nothing is stolen, but a shop sells nothing while it is offline.</td></tr><tr><td><b>Spamming</b></td><td>Sending <b>junk emails</b> to lots of people who did not ask for them.</td><td>It wastes people’s time.</td></tr></table><div class="tip-box">Exam focus: spam wastes your time. Phishing wants your details.</div></div>`},
{teaches:['stalking','defamation'],html:`<div class="teach-card"><h3>💬 Cyber stalking and cyber defamation</h3><table class="gm-tbl"><tr><th>Crime</th><th>What it is</th><th>Example</th></tr><tr><td><b>Cyber stalking</b></td><td>Using technology to <b>harass</b> a person <b>again and again</b>.</td><td>Somebody sends a girl nasty messages every day.</td></tr><tr><td><b>Cyber defamation</b></td><td>Posting <b>lies</b> online to damage the <b>reputation</b> of a person or business.</td><td>Somebody posts that a shop sells stolen goods. It is not true.</td></tr></table><p>Reputation means what other people think of you.</p></div>`}
],
rounds:[
{title:'Prove It',teachAt:[0,1],mode:'sim',sim:'prove',heading:'Find the evidence and name the crime',tip:'Look for what the criminal did, and for why it was wrong.',tasks:[]},
{title:'Four New Cases',teachAt:[2,3],mode:'sim',sim:'provetwo',heading:'Four people, four different crimes',tip:'A sentence that says what did not happen is not proof of what did.',tasks:[]},
{title:'The Charge Sheets',teachAt:[],mode:'sim',sim:'charges',heading:'Has the new officer named the right crime?',tip:'Ask what the criminal did with the computer, then match it to the meaning of the crime.',tasks:[]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'👮‍♀️',name:'The Chief Inspector'},tip:'These are real past-paper questions. Underline the key words in the question before you answer.',
 pool:[[[PP.cr2018,PP.cr2025],1],[[PP.cc2021,PP.ph2023,PP.ds2021,PP.hk2026],3],[[PP.pd2024],1]],tasks:[]}
]};
