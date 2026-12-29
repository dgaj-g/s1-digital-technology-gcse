/* ACTIVITY 1: Group Chat (spec 1.6: the internet, the World Wide Web, intranets and the Internet of Things) */
const NK_WHO={
net:{n:'The Internet',i:'🌍'},web:{n:'World Wide Web',i:'🕸️'},intra:{n:'Intranet',i:'🔒'},iot:{n:'Internet of Things',i:'⌚'}};
const GC_LOST=['You have been removed from the chat','Read the lessons about the four members again, then have another go.'];
const GC_MSG=[
{k:'net',t:'I am the network. Millions of smaller networks joined together to make me.',why:'the internet is a network of networks.'},
{k:'net',t:'I am a WAN, because I cover the whole world.',why:'the internet covers a very large area, so it is a Wide Area Network.'},
{k:'net',t:'Email, social media and websites all need me. Without me, none of them reach you.',why:'all of these services travel over the internet.'},
{k:'web',t:'I am not a network. I am an application that runs on one.',why:'the World Wide Web is an application that uses the internet.'},
{k:'web',t:'I am all the pages. Click a hyperlink and you move from one of my pages to another.',why:'web pages are joined together by hyperlinks.'},
{k:'web',t:'Type in a URL and I will show you that page.',why:'a URL is the unique address of a website on the World Wide Web.'},
{k:'intra',t:'I am private. Show me your username and password first.',why:'only authorised users can log in to an intranet.'},
{k:'intra',t:'The festival staff can open my pages. The crowd cannot.',why:'an intranet belongs to one organisation and the public cannot get in.'},
{k:'intra',t:'I look like a website, but I stay inside one organisation.',why:'INTRA means inside.'},
{k:'iot',t:'I am the doorbell that sends a video to your phone.',why:'the doorbell is an everyday device that is connected to the internet.'},
{k:'iot',t:'I am the watch, the speaker and the fridge. We all go online.',why:'these are everyday devices that connect to the internet.'},
{k:'iot',t:'I am made of everyday things that send and receive data over the internet.',why:'that is what the Internet of Things means.'}];
function gcPick(){const o=[];Object.keys(NK_WHO).forEach(k=>o.push(...ddPick(GC_MSG.filter(m=>m.k===k),2)));
  let s=gmShuffle(o);for(let t=0;t<40&&s.some((m,i)=>i&&m.k===s[i-1].k);t++)s=gmShuffle(o);return s;}
function sim_whosent(area,finish){
  gmOpen(area,{title:'Group Chat',icon:'💬',stages:['The chat'],lives:3,finish,bot:'💬'});
  gmBanner('Four members, no names','The Internet, the World Wide Web, an Intranet and the Internet of Things are in one group chat. Their names are hidden. Read each message and say who sent it. A wrong answer costs a life.','💬 Open the chat',()=>gcStep(gcPick(),0,[]));
}
function gcBubble(m,named){const w=NK_WHO[m.k];
  return `<div class="nk-bub ${named?'nk-'+m.k:'nk-new'}"><b>${named?w.i+' '+w.n:'❓ Unknown'}</b>${m.t}</div>`;}
function gcStep(list,i,old){
  const m=list[i];gmStage(0);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Message ${i+1} of ${list.length}</span> Who sent the new message?</div>
<div class="nk-chat"><div class="nk-phone"><div class="nk-top">💬 The Connected Lot</div><div class="nk-log" id="nkLog">${old.slice(-1).map(x=>gcBubble(x,1)).join('')}${gcBubble(m,0)}</div></div>
<div class="nk-who">${Object.entries(NK_WHO).map(([k,w])=>`<button class="nk-mem" data-k="${k}"><span>${w.i}</span>${w.n}</button>`).join('')}</div></div>`;
  document.querySelectorAll('.nk-mem').forEach(b=>b.onclick=()=>{
    if(GM.state!=='play')return;GM.state='fb';
    const ok=b.dataset.k===m.k,w=NK_WHO[m.k];
    document.querySelectorAll('.nk-mem').forEach(x=>{x.disabled=true;if(x.dataset.k===m.k)x.classList.add('ok');});
    $('nkLog').lastElementChild.outerHTML=gcBubble(m,1);
    const next=()=>i+1<list.length?gcStep(list,i+1,old.concat(m)):gmEnd(gmStars(GM.lives,3),'You know who is who','You worked out who sent all the messages. In the next level the festival crew are chatting, and each chat has one mistake.');
    if(ok){sfx('good');say('Yes! ✅');gmMsg(`Right: ${m.why}`,'correct');return gmGo(i+1<list.length?'Next message →':'Finish →',next);}
    b.classList.add('bad');const out=gmLose();
    gmMsg(`That was ${w.n==='Intranet'?'the Intranet':w.n==='The Internet'?'the Internet':'the '+w.n}: ${m.why}`,'wrong');
    if(out)return gmGo('See what happened →',()=>gmEnd(0,GC_LOST[0],GC_LOST[1]));
    gmGo(i+1<list.length?'Next message →':'Finish →',next);
  });
}
/* level 2: one message in each chat is not true */
const GC_CHATS=[
{ms:[['Ellen','The staff rota is on our intranet.','the festival’s intranet is the place for staff information.'],['Tom','So I need my username and password to see it?','an intranet asks for a username and password.'],['Marek','Yes, and everybody in the crowd can open it too.'],['Priya','Good. My shift times are on it.','staff information can go on an intranet.']],bad:2,
 fix:['No, only authorised people can open it.','Yes, but only if they have a fast phone.','Yes, because it is part of the World Wide Web.'],why:'an intranet is private. Only authorised users can log in.'},
{ms:[['Tom','The festival website will not open on my phone.','this is just what Tom can see on his phone.'],['Priya','Have you got a signal? Web pages reach you over the internet.','the web uses the internet to reach you.'],['Marek','The internet and the World Wide Web are the same thing.'],['Ellen','Check that you typed the URL correctly.','a URL is the address of a website, so one wrong letter will not work.']],bad:2,
 fix:['The World Wide Web is an application that uses the internet.','The internet is an application that uses the World Wide Web.','The World Wide Web is a private part of the internet.'],why:'the internet is the network and the web is an application that runs on it.'},
{ms:[['Marek','My watch just showed me a message from Tom.','a smart watch can show messages.'],['Ellen','Then your watch is part of the Internet of Things.','a watch that goes online is part of the Internet of Things.'],['Priya','So is the video doorbell at the site office.','the doorbell connects to the internet to send its video.'],['Tom','No, only computers can be part of the Internet of Things.']],bad:3,
 fix:['Any device that connects to the internet can be part of it.','Only devices with a keyboard can be part of it.','Any device with a battery is part of it.'],why:'the “things” are everyday devices, such as watches and doorbells, that connect to the internet.'},
{ms:[['Priya','The list of bands is on the festival website now.','the list has been put on the website.'],['Marek','The home page is the last page of a website.'],['Tom','How do I get to the page about me?','it is a fair question to ask.'],['Ellen','Click your name on the home page. It is a hyperlink.','a hyperlink takes you to another page when you click it.']],bad:1,
 fix:['The home page is the first page you see on a website.','The home page is the page only staff can see.','The home page is the address of a website.'],why:'the home page is the first page of a website, and its hyperlinks take you to the others.'},
{ms:[['Ellen','How big is the internet?','it is a fair question to ask.'],['Priya','It is a network of networks, all round the world.','many networks join together to make the internet.'],['Tom','That makes it a LAN.'],['Marek','And the World Wide Web uses it to send pages to us.','the web is an application that uses the internet.']],bad:2,
 fix:['That makes it a WAN.','That makes it an intranet.','That makes it a website.'],why:'a WAN covers a large area. A LAN covers a small area, such as one building.'}];
const GC_FACE={Ellen:'🍔',Tom:'🎧',Priya:'🎥',Marek:'🚐'};
function sim_onewrong(area,finish){
  gmOpen(area,{title:'Put It Right',icon:'✏️',stages:['Find it','Put it right'],lives:4,finish,bot:'💬'});
  gmBanner('One message is not true','Now the festival crew are chatting: Ellen runs the food tent, Tom is the DJ, Priya films the bands and Marek drives the van. In each chat one message is not true. Find it, then put it right. A wrong answer costs a life.','✏️ Open the first chat',()=>gwStep(gmShuffle(GC_CHATS),0));
}
function gwStep(list,i){
  const c=list[i];let found=false;gmStage(0);GM.state='play';gmMsg('');
  const next=()=>i+1<list.length?gwStep(list,i+1):gmEnd(gmStars(GM.lives,4),'The crew have their facts straight','You found all five mistakes. Next is the Exam Room, with real exam questions.');
  const label=i+1<list.length?'Next chat →':'Finish →';
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Chat ${i+1} of ${list.length}</span> <span id="gwQ">Click the message that is not true.</span></div>
<div class="nk-chat"><div class="nk-phone"><div class="nk-top">💬 Festival Crew</div><div class="nk-log">${c.ms.map((m,k)=>`<button class="nk-bub nk-line" data-n="${k}"><b>${GC_FACE[m[0]]} ${m[0]}</b><span>${m[1]}</span></button>`).join('')}</div></div>
<div class="nk-who" id="gwFix"><div class="nk-hint">✏️ When you find the mistake, three ways to put it right will appear here.</div></div></div>`;
  document.querySelectorAll('.nk-line').forEach(b=>b.onclick=()=>{
    if(GM.state!=='play'||found||b.classList.contains('true'))return;
    if(+b.dataset.n!==c.bad){b.classList.add('true');const out=gmLose();gmMsg(`There is nothing wrong with that one: ${c.ms[+b.dataset.n][2]} Try another message.`,'wrong');
      if(out){GM.state='fb';gmGo('See what happened →',()=>gmEnd(0,GC_LOST[0],GC_LOST[1]));}return;}
    found=true;sfx('good');b.classList.add('bad');gmStage(1);gmMsg('');$('gwQ').textContent='You found it. What should the message say?';
    $('gwFix').innerHTML=gmShuffle(c.fix.map((t,k)=>({t,k}))).map(x=>`<button class="nk-mem nk-fix" data-k="${x.k}">${x.t}</button>`).join('');
    document.querySelectorAll('.nk-fix').forEach(f=>f.onclick=()=>{
      if(GM.state!=='play')return;GM.state='fb';const ok=f.dataset.k==='0';
      document.querySelectorAll('.nk-fix').forEach(x=>{x.disabled=true;if(x.dataset.k==='0')x.classList.add('ok');});
      b.classList.remove('bad');b.classList.add('mended');b.querySelector('span').textContent=c.fix[0];
      if(ok){sfx('good');say('Fixed! ✅');gmMsg('Right: '+c.why,'correct');return gmGo(label,next);}
      f.classList.add('bad');const out=gmLose();gmMsg('Not that one: '+c.why,'wrong');
      gmGo(out?'See what happened →':label,out?()=>gmEnd(0,GC_LOST[0],GC_LOST[1]):next);
    });
  });
}
const ACT={
title:'Group Chat',icon:'💬',
intro:'Four things that people mix up have joined one group chat: the internet, the World Wide Web, an intranet and the Internet of Things. Your mission: work out who sent each message, then put the festival crew right when they get something wrong.',
topics:'The internet; the World Wide Web; intranets; the Internet of Things',
ranks:['Chat Champion','Group Admin','Good Listener','New Member — revise and retry'],
next:{href:'activity2.html',label:'Next: Right Connection'},
teach:[
{teaches:['internet','web'],html:`<div class="teach-card"><h3>🌍 The internet and the web are not the same</h3><p>The <span class="term">internet</span> is a <b>network</b>. Many networks all round the world are joined together to make it, so it is a <b>WAN</b> (a network that covers a large area). A <b>LAN</b> is a network that covers a small area, such as one building.</p><p>The <span class="term">World Wide Web</span> is an <b>application</b> that uses the internet. It is all the websites and their pages.</p><table class="gm-tbl"><tr><th>Word</th><th>What it means</th></tr><tr><td>URL</td><td>The unique address of a website</td></tr><tr><td>Home page</td><td>The first page of a website</td></tr><tr><td>Hyperlink</td><td>Something you click to go to another page</td></tr><tr><td>HTTP</td><td>The rules for sending web pages from a web server to you</td></tr></table><div class="tip-box">Exam focus: internet = network. World Wide Web = application.</div></div>`},
{teaches:['intranet'],html:`<div class="teach-card"><h3>🔒 Intranet: the clue is in the name</h3><p><b>INTRA</b> means <b>inside</b>. An <span class="term">intranet</span> is a private network that stays inside one organisation, such as a school or a company.</p><p>Only <b>authorised users</b> can open it. They need a <b>username and password</b>.</p><div class="tip-box">Exam focus: “private” or “not accessible to the public” means that the answer is intranet.</div></div>`},
{teaches:['iot'],html:`<div class="teach-card"><h3>⌚ The Internet of Things</h3><p>The “things” are everyday devices: a watch, a doorbell, a speaker, a fridge. When they are <b>connected to the internet</b> they can <b>send and receive data</b>.</p><p>Example: somebody presses a smart doorbell and the video appears on your phone.</p><div class="tip-box">Exam focus: IoT stands for Internet of Things. Always say that the devices are <b>connected to the internet</b>. “Objects” on its own got no marks.</div></div>`}],
rounds:[
{title:'Who sent it?',teachAt:[0,1,2],mode:'sim',sim:'whosent',heading:'Eight messages, four members',tip:'INTERnet joins networks together. INTRAnet stays inside one organisation.',tasks:[]},
{title:'Put it right',teachAt:[],mode:'sim',sim:'onewrong',heading:'One message in each chat is not true',tip:'Read all four messages before you click.',tasks:[]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'📵',name:'The Chat Troll'},tip:'Look for the clue word: private, network, application or devices.',
 pool:[[[PP.in2019,PP.in2024,PP.in2025,PP.io2022,PP.io2023,PP.io2025,PP.iw2022,PP.iw2025],6]],tasks:[]}
]};
