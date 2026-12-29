/* ACTIVITY 3: Sort the Traffic (spec 1.6: network cards, cables, switches, routers and file servers) */
const ST_LOST=['The network has jammed','Read the lessons about the switch and the router again, then have another go.'];
const ST_DEV={ellen:{n:'Ellen’s laptop',i:'laptop.jpg'},tom:{n:'Tom’s laptop',i:'laptop.jpg'},priya:{n:'Priya’s laptop',i:'laptop.jpg'},print:{n:'Printer',i:'printer.jpg'},server:{n:'File server',i:'server.jpg'},router:{n:'Router',i:'router.jpg'}};
const ST_LABEL=[['Tom','tonight’s running order','print'],['Priya','a photo of the main stage','ellen'],['Ellen','the music she wants in the food tent','tom'],['Tom','the time of the sound check','priya'],['Ellen','the staff rota','server'],['Priya','the first film of the day','server'],['Ellen','twenty copies of the menu','print'],['Tom','a thank you for lunch','ellen']];
const ST_WORK=[
{t:'Tom saves his playlist. He wants to open it on any of the computers later.',a:'server',why:'the file server stores files, so users can open them on any computer in the network.'},
{t:'Ellen prints new prices for the food tent.',a:'print',why:'everybody on the network shares the one printer.'},
{t:'Priya opens a weather website.',a:'router',why:'the website is on another network, so the data must go out through the router.'},
{t:'Tom sends an email to a band in Dublin.',a:'router',why:'Dublin is outside this network, so the data must go out through the router.'},
{t:'Priya sends Ellen’s laptop a photo of the queue for burgers.',a:'ellen',why:'the data is for one computer in this network, so the switch sends it only there.'},
{t:'Ellen opens the staff rota that everybody shares.',a:'server',why:'shared files are stored on the file server.'},
{t:'Ellen sends Tom’s laptop a message about the sound check.',a:'tom',why:'the data is for one computer in this network, so the switch sends it only there.'}];
const ST_OOPS={ellen:'It has popped up on Ellen’s laptop.',tom:'It has popped up on Tom’s laptop, in the middle of his set.',priya:'It has popped up on Priya’s laptop.',print:'The printer is printing it instead.',server:'It has gone to the file server.',router:'The router has sent it out of the festival’s network.'};
function sim_switch(area,finish){
  gmOpen(area,{title:'You Are the Switch',icon:'🔀',stages:['Read the label','Work it out'],lives:3,finish,bot:'🔀'});
  gmBanner('Every cable comes to you','Six things are plugged into you. When data arrives, send it to the one place it is meant for, before the time runs out. A mistake or a jam costs a life.','🔀 Switch on',()=>{
    const jobs=[...ddPick(ST_LABEL,5).map(x=>({from:x[0],t:x[1],a:x[2],lab:1,why:`the label said ${ST_DEV[x[2]].n}, and a switch sends data only to the place on the label.`})),...ddPick(ST_WORK.filter(x=>x.a!=='router'),3),...ST_WORK.filter(x=>x.a==='router')];
    stStep([...jobs.slice(0,5),...gmShuffle(jobs.slice(5))],0);});
}
function stStep(list,i){
  const j=list[i];gmStage(j.lab?0:1);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Data ${i+1} of ${list.length}</span> ${j.lab?'Send it to the place on the label.':'There is no label now. Where does this data have to go?'}</div>
<div class="nk-sw"><div><div class="nk-pkt" id="stPkt"><i>📦 Data</i>${j.lab?`<span>From ${j.from}: ${j.t}</span><b>To: ${ST_DEV[j.a].n}</b>`:`<b>${j.t}</b>`}</div><div id="stTime"></div></div>
<div class="nk-ports">${Object.entries(ST_DEV).map(([k,d])=>`<button class="nk-port" data-k="${k}"><img src="img/${d.i}" alt=""><span>${d.n}</span></button>`).join('')}</div></div>`;
  const last=i+1>=list.length,next=()=>last?gmEnd(gmStars(GM.lives,3),'No jams all day','You got through all the data. Remember: the switch works inside one network, and the router sends data out to another network.'):stStep(list,i+1);
  const end=(k)=>{
    if(GM.state!=='play')return;GM.state='fb';gmStop();
    document.querySelectorAll('.nk-port').forEach(b=>{b.disabled=true;if(b.dataset.k===j.a)b.classList.add('ok');else if(b.dataset.k===k)b.classList.add('bad');});
    if(k===j.a){sfx('good');say('Delivered ✅');$('stPkt').classList.add('gone');gmMsg('Right: '+j.why,'correct');return gmGo(last?'Finish →':'Next data →',next);}
    const out=gmLose();gmMsg(`${k?ST_OOPS[k]:'Too slow: the data has piled up and jammed.'} ${hwCap(j.why)}`,'wrong');
    gmGo(out?'See what happened →':last?'Finish →':'Next data →',out?()=>gmEnd(0,ST_LOST[0],ST_LOST[1]):next);
  };
  document.querySelectorAll('.nk-port').forEach(b=>b.onclick=()=>end(b.dataset.k));
  gmTimer($('stTime'),j.lab?12:25,()=>end(null));
}
/* level 2: the router. Another network or this one? Then the quickest route round the broken and busy links */
const RT_N={F:[60,130],A:[220,45],B:[220,215],C:[395,45],D:[395,215],G:[560,130]};
const RT_L=[['F','A'],['F','B'],['A','B'],['A','C'],['B','D'],['A','D'],['C','D'],['C','G'],['D','G']];
const RT_OUT=[['a film for the TV studio in Belfast','TV studio'],['an email to a band in Dublin','The band'],['tonight’s price list for the ticket website','Ticket website'],['a food order for a shop in Newry','Food shop'],['a photo for a newspaper in Derry','Newspaper']];
const RT_IN=[['a menu for the printer in the site office','the printer is in this network.'],['a playlist for the festival’s file server','the file server is in this network.'],['a photo for Ellen’s laptop in the food tent','Ellen’s laptop is in this network.']];
function rtPaths(T){
  const out=[],go=(p,s)=>{const c=p[p.length-1];if(c==='G')return out.push({p,s});RT_L.forEach((l,i)=>{const n=l[0]===c?l[1]:l[1]===c?l[0]:null;if(n&&T[i]&&!p.includes(n))go([...p,n],s+T[i]);});};
  go(['F'],0);return out.sort((a,b)=>a.s-b.s);
}
function rtRoads(){
  for(let t=0;t<500;t++){
    const T=RT_L.map(()=>1+Math.floor(Math.random()*3));gmShuffle(RT_L.map((_,i)=>i)).forEach((i,k)=>{if(k<2)T[i]=0;else if(k<5)T[i]=7+Math.floor(Math.random()*3);});
    const P=rtPaths(T);if(P.length>=3&&P[1].s-P[0].s>=2&&P[0].p.length>=4)return {T,best:P[0]};
  }
  const T=[2,8,1,0,2,8,0,1,2];return {T,best:rtPaths(T)[0]};
}
function sim_router(area,finish){
  gmOpen(area,{title:'You Are the Router',icon:'🧭',stages:['This network or another?','The best route'],lives:3,finish,bot:'🧭'});
  gmBanner('Now you join networks together','Look at where the data is going. If it is for this network, give it to the switch. If it is for another network, find the route that takes the shortest time. A mistake costs a life.','🧭 Start',()=>{
    const L=[...ddPick(RT_OUT,4).map(x=>({t:x[0],to:x[1],out:1})),...ddPick(RT_IN,2).map(x=>({t:x[0],why:x[1]}))];
    rtStep(gmShuffle(L),0);});
}
function rtStep(list,i){
  const j=list[i],last=i+1>=list.length,lab=last?'Finish →':'Next data →';gmStage(0);GM.state='play';gmMsg('');
  const next=()=>last?gmEnd(gmStars(GM.lives,3),'Everything arrived','You joined networks together and got all the data through. Finding the best route is the job of a router.'):rtStep(list,i+1);
  const lose=t=>{GM.state='fb';const out=gmLose();gmMsg(t,'wrong');gmGo(out?'See what happened →':lab,out?()=>gmEnd(0,ST_LOST[0],ST_LOST[1]):next);};
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Data ${i+1} of ${list.length}</span> Here is <b>${j.t}</b>. Where is it going?</div><div class="nk-two"><button class="nk-mem" data-o="0"><span>🔀</span>To this network. Give it to the switch.</button><button class="nk-mem" data-o="1"><span>🌍</span>To another network. Find a route.</button></div>`;
  document.querySelectorAll('.nk-two .nk-mem').forEach(b=>b.onclick=()=>{
    if(GM.state!=='play')return;const o=b.dataset.o==='1';
    if(o===!!j.out){sfx('good');if(j.out)return rtRoute(j,i,list,lab,next,lose);GM.state='fb';b.classList.add('ok');gmMsg('Right: '+j.why+' The switch can deliver it.','correct');return gmGo(lab,next);}
    b.classList.add('bad');lose(j.out?'That data is for somebody outside the festival. Only the router can send it to another network.':hwCap(j.why)+' The data does not need to leave, so the switch can deliver it.');
  });
}
function rtRoute(j,i,list,lab,next,lose){
  const {T,best}=rtRoads();let path=['F'],sum=0;gmStage(1);gmMsg('');
  const idx=(a,b)=>RT_L.findIndex(l=>(l[0]===a&&l[1]===b)||(l[0]===b&&l[1]===a));
  const draw=(show)=>{
    const on=(p)=>p.slice(1).map((n,k)=>idx(p[k],n)),used=on(path),bst=show?on(best.p):[];
    const cur=path[path.length-1],can=n=>GM.state==='play'&&!path.includes(n)&&idx(cur,n)>=0;
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Data ${i+1} of ${list.length}</span> Send <b>${j.t}</b> by the quickest route. Click the routers one at a time, then click the 🏁 to finish.</div>
${nkMap({w:620,h:260,nodes:Object.entries(RT_N).map(([k,p])=>({id:k,x:p[0],y:p[1],off:!can(k),cls:`rt ${k==='F'?'me':k==='G'?'goal':''} ${path.includes(k)?'on':can(k)?'can':''}`,html:k==='F'?'🎪<b>You</b>':k==='G'?`🏁<b>${j.to}</b>`:`<b>Router ${k}</b>`})),
 links:RT_L.map((l,n)=>({a:l[0],b:l[1],f:l[0]==='A'&&l[1]==='D'?.62:.5,label:T[n]?T[n]+' s':'✖ broken',cls:(T[n]?T[n]>3?'busy':'':'cut')+(used.includes(n)?' used':'')+(bst.includes(n)?' best':'')}))})}
<div class="nk-sum"><span>Time so far: <b>${sum} s</b></span>${GM.state==='play'&&path.length>1?'<button class="btn btn-primary" id="rtBack">↩ Start the route again</button>':''}</div>`;
    const bk=$('rtBack');if(bk)bk.onclick=()=>{path=['F'];sum=0;gmMsg('');draw();};
    document.querySelectorAll('.nk-node.can').forEach(b=>b.onclick=()=>{
      const n=b.dataset.n,k=idx(cur,n);
      if(!T[k])return gmMsg('That link is broken. Nothing can get through, so choose another router.','part');
      gmMsg('');path.push(n);sum+=T[k];sfx('tick');
      if(n!=='G')return draw();
      GM.state='fb';
      if(sum===best.s){draw();sfx('good');say('Delivered ✅');gmMsg(`Right: ${sum} seconds is the quickest route. A router looks for the best route round links that are broken or busy.`,'correct');return gmGo(lab,next);}
      draw(1);lose(`It arrived, but it was late. Your route took ${sum} seconds. The green route takes ${best.s} seconds.`);
    });
  };
  draw();
}
const ACT={
title:'Sort the Traffic',icon:'🔀',
intro:'Data is racing round the festival’s network and somebody has to send it to the right place. Your mission: be the switch, then be the router, and never let the traffic jam.',
topics:'Network interface cards; network cables; switches; routers; file servers',
ranks:['Traffic Chief','Good Router','Slow Lane','Traffic Jam — revise and retry'],
next:{href:'activity4.html',label:'Next: Cut the Cable'},
teach:[
{teaches:['nic','standalone'],html:`<div class="teach-card"><h3>🔌 Getting a computer on to the network</h3><img class="nk-photo" src="img/nic.jpg" alt="A network interface card, with a port for a network cable"><p>A <span class="term">network interface card (NIC)</span> is a circuit board inside the computer. It lets the computer <b>connect to a network and communicate with it</b>. It has a port for a network cable. A laptop has a wireless one.</p><p><span class="term">Network cables</span> carry the data. They are usually made of copper.</p><p>A computer that is not connected to a network is called a <span class="term">standalone</span> computer. It stands alone.</p></div>`},
{teaches:['switch','server'],html:`<div class="teach-card"><h3>🔀 Switch and file server</h3><p>A <span class="term">switch</span> joins the computers in <b>one network</b>. It checks where the data is going, then sends it <b>only to the computer it is meant for</b>.</p><p>A <span class="term">file server</span> is a <b>powerful computer</b> that stores the users’ files and software. It checks who is allowed to open them.</p><div class="tip-box">Exam focus: the switch organises communication between the file server and the computers in one network.</div></div>`},
{teaches:['router'],html:`<div class="teach-card"><h3>🧭 Router: the clue is in the name</h3><p>ROUTER has the word <b>ROUTE</b> in it. A <span class="term">router</span> <b>joins networks together</b> and works out the <b>best route</b> for the data. It joins the festival’s network to the internet.</p><table class="gm-tbl"><tr><th>Switch</th><th>Router</th></tr><tr><td>Works inside one network</td><td>Joins two or more networks</td></tr><tr><td>Sends data to the right computer</td><td>Sends data to the right network by the best route</td></tr></table><div class="tip-box">Exam focus: do not mix these two up. It is a common mistake.</div></div>`}],
rounds:[
{title:'You are the switch',teachAt:[0,1],mode:'sim',sim:'switch',heading:'Send the data to the right place',tip:'The file server stores files. The router is the way out to other networks.',tasks:[]},
{title:'You are the router',teachAt:[2],mode:'sim',sim:'router',heading:'Find the best route',tip:'Add up the seconds before you choose. The shortest-looking route is not always the quickest.',tasks:[]},
{title:'Which one does it?',teachAt:[],variant:'belt',heading:'Which part of the network is it?',tip:'Card = inside the computer. Switch = inside one network. Router = joins networks. File server = stores files.',
 choices:[{key:'nic',label:'Network card'},{key:'sw',label:'Switch'},{key:'ro',label:'Router'},{key:'fs',label:'File server'}],tasks:[
 {type:'classify',text:'It is a circuit board inside the computer',answer:'nic',src:'NT Network card',feedback:'A network interface card is inside the computer.'},
 {type:'classify',text:'It lets a computer connect to a network',answer:'nic',src:'PP 2023 Q7(e)',feedback:'Without a network interface card, the computer cannot join the network.'},
 {type:'classify',text:'It has the port that the network cable plugs into, on the back of your PC',answer:'nic',src:'NT Network card',feedback:'The card has a port for a network cable.'},
 {type:'classify',text:'It sends data only to the right computer in one network',answer:'sw',src:'NT Switch',feedback:'The switch checks where the data is going.'},
 {type:'classify',text:'It connects devices together on a wired network',answer:'sw',src:'PP 2025 Q12',feedback:'Each device has a cable to the switch.'},
 {type:'classify',text:'It manages communication between the file server and the computers',answer:'sw',src:'PP 2026 Q12',feedback:'They are all in one network, so this is the switch.'},
 {type:'classify',text:'It joins a school’s network to the internet',answer:'ro',src:'PP 2023 Q7(b)',feedback:'The internet is another network, so you need a router.'},
 {type:'classify',text:'It works out the best route for the data',answer:'ro',src:'PP 2021 Q6',feedback:'The clue is in the name: ROUTE is inside the word ROUTER.'},
 {type:'classify',text:'It connects a number of networks together',answer:'ro',src:'PP 2018 Q12',feedback:'Joining networks is the job of a router.'},
 {type:'classify',text:'It is a powerful computer that stores the users’ files',answer:'fs',src:'NT File server',feedback:'A file server serves files to the users.'},
 {type:'classify',text:'It checks which files each user is allowed to open',answer:'fs',src:'PP 2018 Q6(b)',feedback:'The file server manages access and security.'},
 {type:'classify',text:'You save your work here, then open it on another computer',answer:'fs',src:'Practice, NT File server',feedback:'Your files are on the file server, not on the computer you used.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🚦',name:'The Jam'},tip:'One network means switch. More than one network means router.',
 pool:[[[PP.ro2018,PP.sw2025,PP.sw2026,PP.sj2021,PP.rj2021,PP.rs2023,PP.ni2023,PP.sv2026,PP.sv2018,PP.st2026],7]],tasks:[]}
]};
