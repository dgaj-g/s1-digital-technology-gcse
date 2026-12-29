/* ACTIVITY 4: Cut the Cable (spec 1.6: bus, star and ring topologies) */
const CC_LOST=['The festival is in the dark','Read the lessons about the bus, the star and the ring again, then have another go.'];
const CC_NAME=['Gate 1','Gate 2','Ticket desk','Food tent','Sound desk','Site office'];
const CC_ST=[[90,50],[310,36],[530,50],[530,225],[310,240],[90,225]],CC_RG=[[190,45],[430,45],[545,138],[430,230],[190,230],[75,138]],CC_BU=[[130,42],[310,42],[490,42],[490,232],[310,232],[130,232]];
function ccNet(kind,x){
  x=x||{};const pos=kind==='star'?CC_ST:kind==='ring'?CC_RG:CC_BU;
  const nodes=CC_NAME.map((n,i)=>({id:'c'+i,x:pos[i][0],y:pos[i][1],cls:'pc',html:`💻<b>${n}</b>`,off:x.off})),links=[];
  if(kind==='star'){nodes.push({id:'s',x:310,y:138,cls:'srv',html:'🗄️<b>File server</b>',off:1});CC_NAME.forEach((_,i)=>links.push({a:'c'+i,b:'s',k:'c'+i}));}
  if(kind==='ring')CC_NAME.forEach((_,i)=>links.push({a:'c'+i,b:'c'+(i+1)%6,k:'r'+i,arrow:1}));
  if(kind==='bus'){links.push({a:[40,138],b:[580,138],k:'bb',cls:'bb'});CC_NAME.forEach((_,i)=>links.push({a:'c'+i,b:[CC_BU[i][0],138],k:'c'+i}));
    nodes.push({id:'t0',x:34,y:138,cls:'term',html:'<b>T</b>',off:1},{id:'t1',x:586,y:138,cls:'term',html:'<b>T</b>',off:1});}
  return {w:620,h:280,nodes,links};
}
const CC_ALL=[0,1,2,3,4,5];
const CC_CASES=[
{k:'star',cut:['c3'],hit:[3],t:'This is a star. The cable to the Food tent breaks.',why:'each computer has its own cable, so only the Food tent stops.'},
{k:'star',cut:['c0','c1'],hit:[0,1],t:'This is a star. A van drives over two cables: the ones to Gate 1 and Gate 2.',why:'only the two computers on those cables stop. The other four have their own cables.'},
{k:'star',dead:'s',hit:CC_ALL,t:'This is a star. The file server breaks down.',why:'all the data goes through the file server, so the whole network stops.'},
{k:'bus',cut:['bb'],hit:CC_ALL,t:'This is a bus. The main cable, called the backbone, breaks in the middle.',why:'every computer uses the one backbone, so the whole network stops.'},
{k:'ring',cut:['r1'],hit:CC_ALL,t:'This is a ring. The cable between Gate 2 and the Ticket desk breaks.',why:'the data has to go all the way round, so one break stops the whole network.'},
{k:'ring',dead:'c4',hit:CC_ALL,t:'This is a ring. The computer at the Sound desk breaks down.',why:'each computer passes the data on to the next one. When one stops, the whole network stops.'}];
function sim_cut(area,finish){
  gmOpen(area,{title:'Cut the Cable',icon:'✂️',stages:['Six things go wrong'],lives:3,finish,bot:'✂️'});
  gmBanner('What stops when something breaks?','The festival must choose a layout for its network. You will test three of them by breaking them. Each time, say which computers will stop. Then break it and see. A wrong answer costs a life.','✂️ Start testing',()=>ccStep([CC_CASES[0],...gmShuffle(CC_CASES.slice(1))],0));
}
function ccStep(list,i){
  const c=list[i],net=ccNet(c.k),pick=new Set();gmStage(0);GM.state='play';gmMsg('');
  net.links.forEach(l=>{if((c.cut||[]).includes(l.k))l.cls=(l.cls||'')+' warn';});net.nodes.forEach(n=>{if(n.id===c.dead)n.cls+=' warn';});
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Test ${i+1} of ${list.length}</span> ${c.t} <b>Click every computer that will stop.</b></div>${nkMap(net)}<div class="nk-sum" id="ccBar"><button class="btn btn-primary" id="ccAll">Choose all six</button><button class="btn btn-success" id="ccGo" disabled>⚡ Break it and see</button></div>`;
  const pcs=[...document.querySelectorAll('.nk-node.pc')];
  const draw=()=>{pcs.forEach((b,n)=>b.classList.toggle('pick',pick.has(n)));$('ccGo').disabled=!pick.size;$('ccAll').textContent=pick.size===6?'Clear them all':'Choose all six';};
  pcs.forEach((b,n)=>b.onclick=()=>{if(GM.state!=='play')return;sfx('tick');pick.has(n)?pick.delete(n):pick.add(n);draw();});
  $('ccAll').onclick=()=>{sfx('tick');if(pick.size===6)pick.clear();else CC_ALL.forEach(n=>pick.add(n));draw();};
  $('ccGo').onclick=()=>{
    if(GM.state!=='play')return;GM.state='run';$('ccBar').remove();sfx('hit');
    document.querySelectorAll('.warn').forEach(x=>{x.classList.remove('warn');x.classList.add('cut');});
    c.hit.forEach((n,k)=>setTimeout(()=>{if(pcs[n].isConnected){pcs[n].classList.add('dead');pcs[n].firstChild.textContent='⚫';sfx('tick');}},350+k*170));
    setTimeout(()=>{
      if(!pcs[0].isConnected)return;GM.state='fb';pcs.forEach((b,n)=>{if(!c.hit.includes(n))b.classList.add('live');});
      const ok=c.hit.length===pick.size&&c.hit.every(n=>pick.has(n)),last=i+1>=list.length;
      const next=()=>last?gmEnd(gmStars(GM.lives,3),'You know what breaks and why','In a star, one broken cable stops one computer. In a bus, a broken backbone stops everybody. In a ring, any one break stops everybody. That is why the festival chose a star.'):ccStep(list,i+1);
      if(ok){sfx('good');say('Exactly ✅');gmMsg('Right: '+c.why,'correct');return gmGo(last?'Finish →':'Next test →',next);}
      const out=gmLose();gmMsg(`${c.hit.length===6?'All six computers stopped.':c.hit.length===1?'Only one computer stopped.':'Only two computers stopped.'} ${hwCap(c.why)}`,'wrong');
      gmGo(out?'See what happened →':last?'Finish →':'Next test →',out?()=>gmEnd(0,CC_LOST[0],CC_LOST[1]):next);
    },700+c.hit.length*170);
  };
}
/* level 2: add a computer, then name the network from what people say about it */
const CC_ADD=[
{k:'star',at:[205,240],to:['s'],why:'the new computer gets its own cable to the file server. Nobody else is disturbed.',
 spots:[{x:250,y:150,ok:1},{x:148,y:212,no:'In a star, computers are not joined to each other.'},{x:420,y:94,no:'In a star, computers do not share a cable. Each one has its own.'}]},
{k:'bus',at:[220,232],to:[[220,138]],why:'the new computer’s cable is attached to the backbone.',
 spots:[{x:220,y:138,ok:1},{x:34,y:104,no:'That is a terminator. It stops the signal bouncing back.'},{x:166,y:206,no:'In a bus, computers are not joined straight to each other.'}]},
{k:'ring',at:[310,185],to:['c3','c4'],gone:'r3',why:'the cable between two computers is broken and both ends go to the new computer. The whole network has to stop while you do it.',
 spots:[{x:310,y:230,ok:1},{x:310,y:138,no:'There is nothing in the middle of a ring to connect to.'},{x:138,y:150,no:'One cable to one computer would not make a ring. The new computer must join on to two others.'}]}];
const CC_SAY=[
{t:'“Data kept crashing into other data. It got slower every time we added a computer.”',a:'bus',why:'on a bus, every computer sends data along one backbone, so there are collisions.'},
{t:'“The engineer fitted a terminator at each end of the main cable.”',a:'bus',why:'only a bus has a backbone with terminators.'},
{t:'“A digger went through the cable from one computer to the file server. Nobody else even noticed.”',a:'star',why:'in a star each computer has its own cable, so the others are not affected.'},
{t:'“We paid for a lot of cable, and everything depends on the file server in the middle.”',a:'star',why:'every computer in a star needs its own cable to the file server.'},
{t:'“We had to stop everybody working while a new computer was joined in between two others.”',a:'ring',why:'to add a computer to a ring, the cable between two computers must be broken.'},
{t:'“Our data only goes one way, and it visits the other computers before it reaches me.”',a:'ring',why:'in a ring, data travels in one direction from computer to computer.'}];
function sim_addone(area,finish){
  gmOpen(area,{title:'Add and Name',icon:'🛠️',stages:['Add a computer','Name the network'],lives:3,finish,bot:'🛠️'});
  gmBanner('One more computer','A new tent has opened and it needs a computer. Add it to each of the three layouts. Then listen to six people and name the network each one has. A wrong answer costs a life.','🛠️ Start',()=>
    ddRun([...CC_ADD.map((c,i)=>nx=>caStep(c,i,nx)),...gmShuffle(CC_SAY).map((s,i)=>nx=>{gmStage(1);ddAsk({q:`<span class="dd-count">Person ${i+1} of 6</span> What kind of network is it? ${s.t}`,panel:'',row:1,why:s.why,next:nx,nextLabel:i<5?'Next →':'Finish →',lost:CC_LOST,opts:[['bus','Bus'],['star','Star'],['ring','Ring']].map(([k,l])=>({label:l,ok:k===s.a}))});})],
    ()=>gmEnd(gmStars(GM.lives,3),'You can tell them apart','You added a computer to all three layouts and named the network that each person has.')));
}
function caStep(c,i,next){
  const net=ccNet(c.k,{off:1});gmStage(0);GM.state='play';gmMsg('');
  net.nodes.push({id:'new',x:c.at[0],y:c.at[1],cls:'pc fresh',html:'💻<b>New tent</b>',off:1});
  c.spots.forEach((s,n)=>net.nodes.push({id:'p'+n,x:s.x,y:s.y,cls:'spot',html:'＋'}));
  const q=`<div class="gm-q"><span class="dd-count">Layout ${i+1} of 3</span> This is a ${c.k}. Where does the new computer’s cable go? <b>Click one of the three plus signs.</b></div>`;
  $('gmMain').innerHTML=q+nkMap(net);
  document.querySelectorAll('.nk-node.spot').forEach(b=>b.onclick=()=>{
    if(GM.state!=='play')return;GM.state='fb';const s=c.spots[+b.dataset.n.slice(1)];
    net.nodes=net.nodes.filter(n=>!n.cls.includes('spot'));net.links=net.links.filter(l=>l.k!==c.gone);
    c.to.forEach((t,k)=>net.links.push(c.k==='ring'&&k===0?{a:t,b:'new',cls:'used',arrow:1}:{a:'new',b:t,cls:'used',arrow:c.k==='ring'}));$('gmMain').innerHTML=q+nkMap(net);
    if(s.ok){sfx('good');say('Connected ✅');gmMsg('Right: '+c.why,'correct');return gmGo('Next →',next);}
    const out=gmLose();gmMsg(`${s.no} ${hwCap(c.why)}`,'wrong');gmGo(out?'See what happened →':'Next →',out?()=>gmEnd(0,CC_LOST[0],CC_LOST[1]):next);
  });
}
const ACT={
title:'Cut the Cable',icon:'✂️',
intro:'One broken cable stopped every ticket scanner at the festival gates. Your mission: break three different networks on purpose, find out what stops, and work out which layout the festival should have used.',
topics:'Bus topology; star topology; ring topology; good and bad points of each one',
ranks:['Network Engineer','Cable Expert','Trainee Engineer','New Starter — revise and retry'],
next:{href:'activity5.html',label:'Next: The Pitch'},
teach:[
{teaches:['star'],html:`<div class="teach-card"><h3>⭐ Star</h3><p><span class="term">Topology</span> means the layout of a network. In a <span class="term">star</span>, each computer has <b>its own cable</b> to the <b>file server</b> in the middle. All the data goes through the file server.</p><table class="gm-tbl"><tr><th>Good points</th><th>Bad points</th></tr><tr><td>One cable breaks: the others are not affected</td><td>The file server fails: the whole network fails</td></tr><tr><td>Easy to add a computer. No data collisions</td><td>A lot of cable, so it costs more</td></tr></table></div>`},
{teaches:['bus'],html:`<div class="teach-card"><h3>🚌 Bus</h3><p>In a <span class="term">bus</span>, all the computers are joined to one main cable called the <span class="term">backbone</span>. There is a <span class="term">terminator</span> at each end. It <b>stops the signal bouncing back</b>.</p><table class="gm-tbl"><tr><th>Good point</th><th>Bad points</th></tr><tr><td>To add a computer, you attach its cable to the backbone</td><td>The backbone breaks: the whole network stops</td></tr><tr><td></td><td>Data collisions. More computers make it slower</td></tr></table></div>`},
{teaches:['ring'],html:`<div class="teach-card"><h3>💍 Ring</h3><p>In a <span class="term">ring</span>, each computer is joined to the <b>one on each side of it</b>. Data travels in <b>one direction</b> and visits each computer until it reaches the right one.</p><table class="gm-tbl"><tr><th>Good point</th><th>Bad points</th></tr><tr><td>All the data goes one way, so it does not collide</td><td>One cable or computer fails: the whole network fails</td></tr><tr><td>All the computers have equal access to the network</td><td>Adding a computer disrupts the network</td></tr></table><div class="tip-box">Exam focus: say <b>what breaks</b> and <b>what happens to the network</b>. “It breaks down” got no marks.</div></div>`}],
rounds:[
{title:'Break it',teachAt:[0,1,2],mode:'sim',sim:'cut',heading:'Which computers will stop?',tip:'Follow the cable with your finger. Is it shared, or does it belong to one computer?',tasks:[]},
{title:'Add and name',teachAt:[],mode:'sim',sim:'addone',heading:'Add a computer, then name the network',tip:'The name is the shape: a star has a middle and a ring goes round.',tasks:[]},
{title:'Bus, star or ring?',teachAt:[],variant:'fall',heading:'Bus, star or ring?',tip:'Backbone and terminators mean bus. File server in the middle means star. One direction means ring.',
 choices:[{key:'bus',label:'Bus'},{key:'star',label:'Star'},{key:'ring',label:'Ring'}],tasks:[
 {type:'classify',text:'It has a backbone',answer:'bus',src:'NT Bus network',feedback:'The backbone is the main cable of a bus.'},
 {type:'classify',text:'It has a terminator at each end',answer:'bus',src:'PP 2019 Q6(b)',feedback:'The terminators stop the signal bouncing back.'},
 {type:'classify',text:'Data can travel in both directions along the main cable',answer:'bus',src:'NT Bus network',feedback:'On a backbone, data can travel both ways.'},
 {type:'classify',text:'Data collisions often happen',answer:'bus',src:'PP 2024 Q6(b)',feedback:'The computers share one cable, so data can collide.'},
 {type:'classify',text:'All the computers share one main cable',answer:'bus',src:'NT Bus network',feedback:'The shared cable is the backbone.'},
 {type:'classify',text:'Each computer has its own cable to the file server',answer:'star',src:'NT Star network',feedback:'The cables spread out from the middle like a star.'},
 {type:'classify',text:'All the data goes through the file server',answer:'star',src:'PP 2018 Q6(b)',feedback:'The file server is in the middle of a star.'},
 {type:'classify',text:'One computer’s cable to the file server breaks, and only that computer stops',answer:'star',src:'PP 2019 Q6(d)',feedback:'The other computers have their own cables.'},
 {type:'classify',text:'It costs more because it needs a lot of cable',answer:'star',src:'PP 2019 Q6(d)',feedback:'Every computer needs its own cable to the file server.'},
 {type:'classify',text:'Data travels in one direction',answer:'ring',src:'PP 2026 Q5(d)',feedback:'The data goes one way round the ring.'},
 {type:'classify',text:'Each computer is joined to the one on each side of it',answer:'ring',src:'NT Ring network',feedback:'Joined side to side, they make a ring.'},
 {type:'classify',text:'One ordinary computer, not a file server, fails and the whole network fails',answer:'ring',src:'PP 2022 Q7(a)',feedback:'Each computer passes the data on, so one failure stops everything.'},
 {type:'classify',text:'A cable between two computers must be broken to add a new one',answer:'ring',src:'NT Ring network',feedback:'The new computer goes in between the two.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🐀',name:'The Cable Rat'},tip:'Look at the picture first. Name the layout, then answer.',
 pool:[[[PP.bu2019i,PP.bu2019ii,PP.bu2019iii,PP.bu2024,PP.bb2025,PP.bd2023,PP.rt2019,PP.rg2022i,PP.rg2022ii,PP.rt2026,PP.so2018,PP.sr2019label,PP.sr2019adv,PP.sr2019dis,PP.sr2024],7]],tasks:[]}
]};
