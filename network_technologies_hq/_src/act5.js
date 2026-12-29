/* ACTIVITY 5: The Pitch (spec 1.6: LAN and WAN, good and bad points of a network) */
const TP_LOST=['Grace says no, thank you','Read the lessons again, then come back with better answers.'];
const TP_Q=[
{s:0,q:'I have one shop with three computers in it. What kind of network would that be?',r:[['A LAN, which is a Local Area Network, because it is all in one building.','Good. You told me the name and the reason.'],['A small one, because three computers is not very many for a shop.','A small what? You did not tell me the name.'],['A WAN, because it has wires.','My friend knows about networks. She says that the W does not mean wires.']],why:'a LAN covers a small area, such as one building.'},
{s:0,q:'The three computers work well now. Why should I join them together?',r:[['Your staff can save bookings on a file server and open them on any of the three computers.','So nobody has to ask which computer the bookings are on? I like that.'],['Because it is better and faster, and most other businesses like yours have done it already.','Better how? Everybody says that.'],['Because a network cannot catch a virus.','That is not true. It happened to my sister’s shop.']],why:'say exactly what the staff can do: save work on the file server and open it on any computer.'},
{s:0,q:'I was about to buy three laser printers, one for each computer.',r:[['Buy one. Every computer on the network can share it.','You have just saved me the price of two printers!'],['Printers are very useful.','I know. How many do I need?'],['You will need four: one for each computer, and one more for the network itself to use.','Four? You are costing me money.']],why:'expensive hardware, such as a laser printer, can be shared.'},
{s:0,q:'And when my booking software needs an update?',r:[['You install it once, on the file server, and every computer can use it.','Once instead of three times. Good.'],['Updates are easy. They do not take long, and there is really nothing to worry about.','Easy for whom? I am the one who does them.'],['Software on a network never needs an update.','I do not think that can be right.']],why:'software and updates are installed once, on the file server.'},
{s:0,q:'Be honest with me. What will I have to pay for?',r:[['A file server, a switch, a router and a network card for each computer. The set-up costs can be high.','Thank you. I can plan for that.'],['Not much. Most of it is quite cheap these days, and you may find that it costs less than you expect to pay.','That worries me. What am I paying for?'],['Nothing at all. You have the computers already.','Then where does the file server come from?']],why:'extra hardware must be bought, so the set-up costs can be high.'},
{s:0,q:'What could go wrong?',r:[['A virus can spread quickly from one computer to the others, so you need anti-virus software.','Now I know what to look out for.'],['Things can break, as they can in any business, so it is good to be careful with all of it.','What things? You are not helping me.'],['Nothing can go wrong with a network.','Then why did my sister’s shop have a virus?']],why:'a virus can spread quickly across a network.'},
{s:1,q:'I am opening a second shop, 60 miles away. Can the two shops be joined?',r:[['Yes. That is a WAN, a Wide Area Network. It uses a telecommunications link, such as a telephone line.','So both shops will see the same bookings. Lovely.'],['Yes, there is a way to do that.','What way? What is it called?'],['Yes. We can run one long cable from the first shop to the second shop, which makes it all one LAN.','A cable 60 miles long? I do not think so.']],why:'a network over a large area is a WAN, and it uses a telecommunications link.'},
{s:1,q:'On Saturdays, twelve of my staff will be logged on at once. Will I notice?',r:[['You might. When a lot of users are logged on, it can be slow to open files.','That is honest. I will tell my staff.'],['It depends. Some days are different from other days, and some people notice more.','On what?'],['Yes, it gets faster when more people log on.','That does not sound right to me.']],why:'access can be slow when many users are logged on.'}];
function sim_pitch(area,finish){
  gmOpen(area,{title:'The Pitch',icon:'💇',stages:['One shop','Two shops'],lives:0,finish,bot:'💇'});
  GM.sure=4;
  gmBanner('Win your first customer','The festival is over and people have heard about you. Grace owns a hair salon and she is not sure that she needs a network. Answer her questions. A good answer makes her more sure. A vague answer or a wrong one makes her less sure.','💇 Meet Grace',()=>tpStep(0,''));
}
function tpMeter(){return `<div class="nk-sure"><span>How sure is Grace?</span><div class="nk-bar"><i style="width:${GM.sure*10}%"></i></div><b>${GM.sure} out of 10</b></div>`;}
function tpStep(i,said){
  const Q=TP_Q[i],opts=gmShuffle(Q.r.map((r,k)=>({t:r[0],b:r[1],k})));gmStage(Q.s);GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div id="tpM">${tpMeter()}</div><div class="nk-talk"><div class="nk-face">💇‍♀️</div><div class="nk-says"><span class="dd-count">Question ${i+1} of ${TP_Q.length}</span>${Q.q}</div></div><div class="nk-reps">${opts.map((o,n)=>`<button class="nk-mem nk-rep" data-n="${n}">${o.t}</button>`).join('')}</div>`;
  const bs=[...document.querySelectorAll('.nk-rep')];
  bs.forEach((b,n)=>b.onclick=()=>{
    if(GM.state!=='play')return;GM.state='fb';const k=opts[n].k,last=i+1>=TP_Q.length;
    bs.forEach((x,m)=>{x.disabled=true;if(opts[m].k===0)x.classList.add('ok');});if(k)b.classList.add(k===1?'meh':'bad');
    GM.sure=Math.max(0,Math.min(10,GM.sure+[1,-1,-2][k]));$('tpM').innerHTML=tpMeter();
    if(k)sfx('bad');else sfx('good');
    gmMsg(`<b>Grace:</b> “${opts[n].b}” ${k===0?'':k===1?'That answer was too vague. A better answer: '+Q.why:'That was wrong: '+Q.why}`,k===0?'correct':k===1?'part':'wrong');
    if(!GM.sure)return gmGo('See what happened →',()=>gmEnd(0,TP_LOST[0],TP_LOST[1]));
    gmGo(last?'Will she say yes? →':'Next question →',()=>{
      if(!last)return tpStep(i+1);
      if(GM.sure<5)return gmEnd(0,'Grace wants to think about it','You gave too many vague or wrong answers. Say exactly what a network does for her, then try again.');
      gmEnd(GM.sure>=9?3:GM.sure>=7?2:1,'Grace says yes!','You made Grace sure enough, so both of her shops are getting a network. Clear answers get the marks in the exam as well.');
    });
  });
}
function sim_honest(area,finish){
  gmOpen(area,{title:'The Honest Leaflet',icon:'📄',stages:['Sort the notes'],lives:3,finish,bot:'📄'});
  const set=[...ddPick([
   {t:'Users can save work and open it on any computer',to:'good',hint:'the work is on the file server, so this is a good point.'},
   {t:'One laser printer can be shared by everybody',to:'good',hint:'sharing saves money, so this is a good point.'},
   {t:'Software is installed once, on the file server',to:'good',hint:'this saves time, so it is a good point.'},
   {t:'Users can communicate with each other',to:'good',hint:'users can send messages to each other, so this is a good point.'}],3),...ddPick([
   {t:'A virus can spread quickly',to:'bad',hint:'this is true, and it is a bad point.'},
   {t:'It can be slow when many users are logged on',to:'bad',hint:'this is true, and it is a bad point.'},
   {t:'The set-up costs can be high',to:'bad',hint:'extra hardware must be bought, so this is a bad point.'}],3),...ddPick([
   {t:'Only computers in the same room can join',to:'no',hint:'a LAN can cover a whole building and a WAN can cover the world.'},
   {t:'Every computer needs its own printer',to:'no',hint:'a printer can be shared.'},
   {t:'A network cannot get a virus',to:'no',hint:'a virus can spread from one computer to the others.'}],2)];
  gmBanner('Write an honest leaflet','Grace’s friends want to know about networks too. Sort the notes for your leaflet: good points, bad points, and notes that are not true. Each check with a mistake costs a life.','📄 Start',()=>
    hwPlace({q:'Click a note, then click where it goes.',items:set,bins:[{k:'good',label:'👍 Good point',sub:'An advantage of a network'},{k:'bad',label:'👎 Bad point',sub:'A disadvantage of a network'},{k:'no',label:'🚫 Not true',sub:'Keep it off the leaflet'}],nextLabel:'Finish →',lost:TP_LOST,done:'your leaflet is honest and there is nothing false on it.',next:()=>gmEnd(gmStars(GM.lives,3),'The leaflet is ready','You know three good points and three bad points of a network. Exam questions often ask for two of each.')}));
}
const ACT={
title:'The Pitch',icon:'💇',
intro:'You connected a whole festival. Now Grace, who owns a hair salon, wants to know why she should pay for a network. Your mission: answer her questions so clearly that she says yes.',
topics:'LAN and WAN; advantages of a network; disadvantages of a network',
ranks:['Star Seller','Honest Expert','Good Try','Door Closed — revise and retry'],
next:{href:'index.html',label:'Back to all activities'},
teach:[
{teaches:['lan','wan'],html:`<div class="teach-card"><h3>🏠 LAN and WAN: the clue is in the name</h3><p>A <span class="term">network</span> is a group of computers linked together by cable or wireless.</p><table class="gm-tbl"><tr><th>LAN</th><th>WAN</th></tr><tr><td><b>Local</b> Area Network</td><td><b>Wide</b> Area Network</td></tr><tr><td>A small area, such as one building</td><td>A large area, such as several cities or countries</td></tr><tr><td>One school or one shop</td><td>The internet, or a bank with branches in many towns</td></tr><tr><td>Joined by its own cables or Wi-Fi</td><td>Needs a telecommunications link, such as telephone lines or radio waves</td></tr></table><div class="tip-box">Exam focus: the W is for <b>Wide</b>. It is not for World or Wireless.</div></div>`},
{teaches:['adv','dis'],html:`<div class="teach-card"><h3>⚖️ Good and bad points of a network</h3><table class="gm-tbl"><tr><th>Advantages</th><th>Disadvantages</th></tr><tr><td>Save work on the file server and open it on any computer</td><td>A virus can spread quickly</td></tr><tr><td>Share expensive hardware, such as a laser printer</td><td>It can be slow when many users are logged on</td></tr><tr><td>Install software and updates once, on the file server</td><td>Set-up costs: file server, switch, router and network cards</td></tr></table><div class="tip-box">Exam focus: write what happens and why it matters. “Faster” or “cheaper” on its own is too vague.</div></div>`}],
rounds:[
{title:'Meet Grace',teachAt:[0,1],mode:'sim',sim:'pitch',heading:'Convince Grace',tip:'A clear answer names the thing and says what it does for her.',tasks:[]},
{title:'The leaflet',teachAt:[],mode:'sim',sim:'honest',heading:'Good point, bad point or not true?',tip:'Ask: is it true? Then ask: would Grace be pleased to hear it?',tasks:[]},
{title:'LAN or WAN?',teachAt:[],variant:'belt',heading:'LAN or WAN?',tip:'One building: LAN. A large area: WAN.',choices:[{key:'lan',label:'LAN'},{key:'wan',label:'WAN'}],tasks:[
 {type:'classify',text:'All the computers in one school',answer:'lan',src:'PP 2024 Q6(c)',feedback:'One school is a small area.'},
 {type:'classify',text:'The internet',answer:'wan',src:'NT Internet and World Wide Web',feedback:'The internet covers the whole world.'},
 {type:'classify',text:'Three computers in Grace’s first shop',answer:'lan',src:'Practice, NT LAN and WAN',feedback:'They are all in one building.'},
 {type:'classify',text:'A bank’s branches in twenty towns',answer:'wan',src:'Practice, NT LAN and WAN',feedback:'Twenty towns cover a large area.'},
 {type:'classify',text:'It covers a small geographical area',answer:'lan',src:'PP 2019 Q6(a)(i)',feedback:'Local means close by.'},
 {type:'classify',text:'It covers a large geographical area',answer:'wan',src:'NT LAN and WAN',feedback:'Wide means a large area.'},
 {type:'classify',text:'It needs a telecommunications link, such as telephone lines',answer:'wan',src:'NT LAN and WAN',feedback:'Places that are far apart are joined by a telecommunications link.'},
 {type:'classify',text:'The computers and printer in one house',answer:'lan',src:'PP 2024 Q6(c)',feedback:'One home is a small area.'},
 {type:'classify',text:'An airline’s offices in Belfast, London and New York',answer:'wan',src:'Practice, NT LAN and WAN',feedback:'The offices are in different countries.'},
 {type:'classify',text:'The computers in a doctor’s surgery',answer:'lan',src:'Practice, NT LAN and WAN',feedback:'They are all in one building.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'🧾',name:'The Rival Seller'},tip:'Give the full name and the meaning. Do not be vague.',
 pool:[[[PP.la2019,PP.la2023,PP.la2024,PP.wa2022,PP.wa2024,PP.ad2019,PP.be2023,PP.pa2026],6]],tasks:[]}
]};
