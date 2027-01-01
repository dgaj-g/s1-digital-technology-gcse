/* Law, Work and Health HQ, activity 4: New Shift.
   Sim 1: a biscuit factory gets a robot. Sim 2: a web designer's week, home or office. */
const HO_LOST=['Nadia’s week did not work out','Read the lesson about teleworking again, then have another go.'];
const NS_LOST=['The shift fell apart','Read the lessons about jobs and teleworking again, then have another go.'];
const NS_COURSES=[
  {k:'robot',t:'Setting up and fixing robots',c:400},
  {k:'web',t:'Making web pages',c:300},
  {k:'data',t:'Using a database',c:200},
  {k:'pack',t:'Packing faster by hand',c:100,no:'These three people will not be packing any more, so they do not need to pack faster by hand.'},
  {k:'lorry',t:'Driving a lorry',c:500,no:'None of the three new jobs needs a lorry driver.'},
  {k:'ice',t:'Icing cakes',c:250,no:'None of the three new jobs needs icing. The factory makes biscuits.'}];
const NS_STAFF=[
  {k:'robot',n:'Bernie',j:'will look after the robot'},
  {k:'web',n:'Rita',j:'will put new biscuits on the website'},
  {k:'data',n:'Pat',j:'will look after the customers’ records'}];
const NS_WEEK=[
  {d:'Monday',t:'Write the pages for a hotel’s website.',to:'home',why:'Nadia can write web pages on a computer at home.'},
  {d:'Tuesday',t:'Carry 12 new computers to the desks in the Belfast office and plug them in.',to:'office',why:'The computers and the desks are in Belfast, so Nadia has to be there.'},
  {d:'Wednesday',t:'Talk to a customer in Spain on a video call.',to:'home',why:'A video call works from home as well as it works from the office.'},
  {d:'Thursday',t:'Show a new worker round the office building.',to:'office',why:'Nadia cannot walk round the building with somebody if she is not in it.'},
  {d:'Friday',t:'Check a finished website for spelling mistakes.',to:'home',why:'The website is on the internet, so Nadia can check it from home.'}];
function sim_shift(area,finish){
  gmOpen(area,{title:'New Shift',icon:'🦾',stages:['The robot','The packers','New jobs','The courses'],lives:4,finish,bot:'👩'});
  const one=()=>{gmStage(0);hwPlace({
    q:'<span class="dd-count">Job 1 of 4</span> Which work can the robot do? Which work still needs a person?',
    items:[
      {t:'Put 12 biscuits in every box, all day',to:'r',hint:'Every box is packed in the same way. Could a robot repeat that?'},
      {t:'Stick the same label on every packet',to:'r',hint:'The step never changes. Could a robot repeat that?'},
      {t:'Stack the same boxes in the same pattern',to:'r',hint:'The pattern never changes. Could a robot repeat that?'},
      {t:'Listen to an angry customer and put things right',to:'p',hint:'Every customer has a different problem. Who can listen and decide what to do?'},
      {t:'Think of a new flavour of biscuit',to:'p',hint:'This is a new idea, not the same step again. Who has new ideas?'},
      {t:'Show new workers round and answer their questions',to:'p',hint:'Every question is different. Who can answer them?'}],
    bins:[{k:'r',label:'🦾 The robot can do it',sub:'The same steps, again and again'},{k:'p',label:'🧑 A person is needed',sub:'Every time is different'}],
    lost:NS_LOST,done:'a robot is good at work that repeats the same steps. Those jobs are most at risk.',nextLabel:'Next: the packers →',next:two});};
  const two=()=>{gmStage(1);ddAsk({
    q:'<span class="dd-count">Job 2 of 4</span> Five people packed biscuits. Now the robot packs them, and the factory needs only two packers. What is this called?',
    panel:`<div class="ns-floor" aria-hidden="true">${['','',' out',' out',' out'].map((c,i)=>`<i class="ns-man${c}" style="animation-delay:${0.9+i*0.25}s">🧑‍🏭</i>`).join('')}<i class="ns-arm">🦾</i></div>`,
    opts:gmShuffle([
      {label:'Job displacement',ok:1},
      {label:'Upskilling',ok:0,why:'Upskilling means learning new skills.'},
      {label:'Teleworking',ok:0,why:'Teleworking means using digital technology to work from home.'},
      {label:'Online training',ok:0,why:'Online training is a course on the internet.'}]),
    why:'three packing jobs are lost because technology now does the work. That is job displacement.',lost:NS_LOST,nextLabel:'Next: new jobs →',next:three});};
  const three=()=>{gmStage(2);hwPlace({
    q:'<span class="dd-count">Job 3 of 4</span> Digital technology makes new jobs too. Match each advert to the job.',
    items:[
      {t:'“Come and repair our robots when they stop.”',to:'eng',hint:'Who keeps machines working?'},
      {t:'“Make an app so that customers can order on their phones.”',to:'app',hint:'What is this advert asking somebody to make? Find the job title that matches.'},
      {t:'“Keep our 60,000 customer records correct and safe.”',to:'dba',hint:'Customer records are kept in a database.'},
      {t:'“Search a criminal’s laptop for evidence.”',to:'for',hint:'Forensic work means finding evidence after a crime.'}],
    bins:[{k:'eng',label:'Engineer',sub:'Works with machines'},{k:'app',label:'App designer',sub:'Works with phones'},{k:'dba',label:'Database administrator',sub:'Works with stored data'},{k:'for',label:'Forensic computer analyst',sub:'Works with the police'}],
    lost:NS_LOST,done:'digital technology has made all four of these kinds of work, and all four need computer skills.',nextLabel:'Next: the courses →',next:four});};
  const four=()=>{gmStage(3);gmMsg('');GM.state='play';let slip=false;const on=new Set();
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Job 4 of 4</span> The three packers stay and change jobs. Choose the courses they need. You have £900 to spend.</div>
<div class="ns-plan"><div class="ns-staff">${NS_STAFF.map(s=>`<div class="ns-who" data-k="${s.k}"><b>${s.n}</b> ${s.j}</div>`).join('')}
<div class="ns-sum" id="nsSum" aria-live="polite"></div><div class="btn-row-sm" id="nsRow"><button class="btn btn-success" id="nsGo">Check</button><button class="btn btn-ghost" id="nsHelp">Stuck? Show me</button></div></div>
<div class="ns-list">${gmShuffle(NS_COURSES).map(c=>`<button class="ns-c" data-k="${c.k}" aria-pressed="false"><span>${c.t}</span><b>£${c.c}</b></button>`).join('')}</div></div>`;
    const total=()=>NS_COURSES.filter(c=>on.has(c.k)).reduce((a,c)=>a+c.c,0);
    const paint=()=>{const t=total();$('nsSum').innerHTML=`<span>Spent: £${t} of £900</span><i class="${t>900?'over':''}" style="width:${Math.min(100,t/9)}%"></i>`;};
    const el=k=>document.querySelector(`.ns-c[data-k="${k}"]`),clear=()=>document.querySelectorAll('.fd-look,.ns-c.bad').forEach(x=>x.classList.remove('fd-look','bad'));
    document.querySelectorAll('.ns-c').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;clear();const k=b.dataset.k;on.has(k)?on.delete(k):on.add(k);b.classList.toggle('on',on.has(k));b.setAttribute('aria-pressed',on.has(k));sfx('tick');paint();});
    paint();
    $('nsGo').onclick=()=>{if(GM.state!=='play')return;clear();
      if(!on.size)return gmMsg('Click the courses that you want to pay for. Then press Check.','part');
      const extra=NS_COURSES.find(c=>c.no&&on.has(c.k)),miss=NS_STAFF.find(s=>!on.has(s.k));
      if(!extra&&!miss){GM.state='fb';sfx('good');$('nsRow').remove();document.querySelectorAll('.ns-who').forEach(x=>x.classList.add('ok'));
        gmMsg('Right. Bernie, Rita and Pat learn new skills because their jobs have changed. This is <b>upskilling</b>. The factory gains too: it keeps workers who already know the business.','correct');
        return gmGo('Finish the shift →',()=>gmEnd(gmStars(GM.lives,4),'The new shift is ready 🎉','The robot took three packing jobs, and three people learned the skills for new ones.'));}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      if(extra){el(extra.k).classList.add('bad');gmMsg(extra.no+' Click it again to take it off.','wrong');}
      else gmMsg(`${miss.n} ${miss.j}. Which course teaches the skills for that?`,'wrong');
      if(out){GM.state='fb';$('nsRow').remove();return gmGo('See what happened →',()=>gmEnd(0,NS_LOST[0],NS_LOST[1]));}};
    $('nsHelp').onclick=()=>{if(GM.state!=='play')return;clear();
      const extra=NS_COURSES.find(c=>c.no&&on.has(c.k)),miss=NS_STAFF.find(s=>!on.has(s.k));
      if(extra){el(extra.k).classList.add('fd-look');ddSee(el(extra.k));return gmMsg('Look at the gold line. '+extra.no+' Click it to take it off.','part');}
      if(miss){const w=document.querySelector(`.ns-who[data-k="${miss.k}"]`);w.classList.add('fd-look');el(miss.k).classList.add('fd-look');ddSee(el(miss.k));return gmMsg(`Look at the gold lines. ${miss.n} ${miss.j}, so ${miss.n} needs this course.`,'part');}
      gmMsg('All three people have the course that they need. Press Check.','part');};};
  gmBanner('New Shift','Mourne Biscuits is a factory in Newcastle. Five people pack the biscuits. Today a <b>robot arm</b> arrives, and everybody’s work is going to change. Can you plan the new shift?','Turn on the robot →',one);}
function sim_homeweek(area,finish){
  gmOpen(area,{title:'Home or Office?',icon:'🏠',stages:['The week','The tools','Good and bad','The environment'],lives:4,finish,bot:'👩'});
  const one=()=>{gmStage(0);gmMsg('');GM.state='play';let slip=false;const at=NS_WEEK.map(()=>'office');
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Job 1 of 4</span> Nadia is at the office every day now. Move every day that she could work at <b>home</b>.</div>
<div class="ns-week">${NS_WEEK.map((w,i)=>`<div class="ns-day" data-i="${i}"><b>${w.d}</b><p>${w.t}</p><div class="ns-two"><button data-p="home" aria-pressed="false">🏠 Home</button><button data-p="office" class="on" aria-pressed="true">🏢 Office</button></div></div>`).join('')}</div>
<div class="ns-road"><span id="nsHrs" aria-live="polite"></span><div id="nsCars" aria-hidden="true"></div><div class="btn-row-sm" id="nsRow"><button class="btn btn-success" id="nsGo">Check</button><button class="btn btn-ghost" id="nsHelp">Stuck? Show me</button></div></div>`;
    const day=i=>document.querySelector(`.ns-day[data-i="${i}"]`),clear=()=>document.querySelectorAll('.ns-day').forEach(x=>x.classList.remove('fd-look','bad'));
    const paint=()=>{const n=at.filter(x=>x==='office').length;$('nsHrs').innerHTML=`Time in the car this week: <b>${n*4} hours</b>`;$('nsCars').innerHTML=at.map(x=>`<i class="${x}">${x==='office'?'🚗':'🏠'}</i>`).join('');
      at.forEach((x,i)=>day(i).querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.p===x);b.setAttribute('aria-pressed',b.dataset.p===x);}));};
    document.querySelectorAll('.ns-day button').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;clear();at[+b.closest('.ns-day').dataset.i]=b.dataset.p;sfx('tick');paint();});
    paint();
    $('nsGo').onclick=()=>{if(GM.state!=='play')return;clear();const i=NS_WEEK.findIndex((w,n)=>at[n]!==w.to);
      if(i<0){GM.state='fb';sfx('good');$('nsRow').remove();document.querySelectorAll('.ns-day').forEach(x=>x.classList.add('ok'));
        gmMsg('Right. Nadia now spends 8 hours a week in the car, not 20. On three days she uses digital technology to work from home instead of travelling to work. This is <b>teleworking</b>.','correct');
        return gmGo('Next: the tools →',two);}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      day(i).classList.add('bad');gmMsg(`Look at ${NS_WEEK[i].d}. ${NS_WEEK[i].why}`,'wrong');
      if(out){GM.state='fb';$('nsRow').remove();return gmGo('See what happened →',()=>gmEnd(0,HO_LOST[0],HO_LOST[1]));}};
    $('nsHelp').onclick=()=>{if(GM.state!=='play')return;clear();const i=NS_WEEK.findIndex((w,n)=>at[n]!==w.to);
      if(i<0)return gmMsg('Every day is in the right place. Press Check.','part');
      day(i).classList.add('fd-look');ddSee(day(i));gmMsg(`Look at the gold line round ${NS_WEEK[i].d}. ${NS_WEEK[i].why} Click ${NS_WEEK[i].to==='home'?'Home':'Office'}.`,'part');};};
  const two=()=>{gmStage(1);hwPlace({
    q:'<span class="dd-count">Job 2 of 4</span> Nadia sets up a place to work at home. Which tool does she need for each job?',
    items:[
      {t:'Webcam and microphone',to:'meet',hint:'A webcam is a camera, and a microphone picks up sound. Which job needs both?'},
      {t:'Email',to:'send',hint:'You can attach a file to an email.'},
      {t:'Smartphone',to:'ring',hint:'Which tool can Nadia carry in her pocket?'},
      {t:'Broadband',to:'net',hint:'Broadband is a fast connection to the internet.'}],
    bins:[{k:'meet',label:'Join a video call',sub:'The team must see and hear her'},{k:'send',label:'Send a finished file',sub:'The office needs a copy'},{k:'ring',label:'Ring a customer from the garden',sub:'She is not at her desk'},{k:'net',label:'Connect to the internet',sub:'Her video calls and emails need this'}],
    lost:HO_LOST,done:'these tools let Nadia telework. Teleworking always uses digital technology.',nextLabel:'Next: good and bad →',next:three});};
  const three=()=>{gmStage(2);hwPlace({
    q:'<span class="dd-count">Job 3 of 4</span> Teleworking is not good for everybody all the time. Put each card where it belongs.',
    items:[
      {t:'Nadia buys less petrol',to:'ng',hint:'Does Nadia save money or lose money?'},
      {t:'Nadia starts early, then collects her son from school',to:'ng',hint:'Her hours are flexible. Does that help her?'},
      {t:'Nadia misses talking to the team at lunch',to:'nb',hint:'How does Nadia feel when she works alone?'},
      {t:'The firm rents a smaller office',to:'fg',hint:'A smaller office costs less. Who saves the money?'},
      {t:'The firm hires a worker who lives in Scotland',to:'fg',hint:'The firm can choose from more people. Does that help the firm?'},
      {t:'The manager cannot see how the work is going',to:'fb',hint:'The manager runs the firm. Is this easier or harder for the manager?'}],
    bins:[{k:'ng',label:'👍 Good for Nadia',sub:'The employee'},{k:'nb',label:'👎 Bad for Nadia',sub:'The employee'},{k:'fg',label:'👍 Good for the firm',sub:'The employer'},{k:'fb',label:'👎 Bad for the firm',sub:'The employer'}],
    lost:HO_LOST,done:'teleworking has good and bad points for Nadia, the employee, and for the firm, the employer. In the exam, check which one the question asks about.',nextLabel:'Next: the environment →',next:four});};
  const four=()=>{gmStage(3);ddAsk({
    q:'<span class="dd-count">Job 4 of 4</span> How does Nadia’s teleworking help the environment?',
    opts:gmShuffle([
      {label:'She makes fewer car journeys, so there is less air pollution.',ok:1},
      {label:'Her computer at home does not use any electricity.',ok:0,why:'Every computer uses electricity, and making electricity can release carbon dioxide.'},
      {label:'She can put her old computer in the kitchen bin.',ok:0,why:'Some parts of an old computer are harmful, so it must be recycled.'},
      {label:'She works alone, so nobody interrupts her.',ok:0,why:'That may help Nadia. The question asks about the environment.'}]),
    why:'the car stays at home on three days a week. Fewer cars on the road means less air pollution.',lost:HO_LOST,nextLabel:'Finish the week →',
    next:()=>gmEnd(gmStars(GM.lives,4),'A better week for Nadia 🎉','You cut 12 hours of driving, and you know who gains and who loses.')});};
  gmBanner('Home or Office?','Nadia makes websites for a firm in Belfast. She lives in Enniskillen. The drive takes <b>2 hours each way</b>, so one day at the office means 4 hours in the car. Can you plan a better week?','See her week →',one);}
const ACT={
title:'New Shift',icon:'🦾',
intro:'A robot starts work in a biscuit factory, and a web designer drives 20 hours a week. Your mission: plan who does what, and where.',
topics:'Job displacement, new jobs, upskilling, teleworking, online training and simulations',
ranks:['Head of the New Shift','Shift planner','Learning on the job','New starter: revise and retry'],
next:{href:'activity5.html',label:'Next: Set the Desk'},
teach:[
{teaches:['jobs'],html:`<div class="teach-card"><h3>Technology takes jobs and makes jobs</h3><p><span class="term">Job displacement</span> means that jobs are lost because technology does the work. Jobs that repeat the same steps are most at risk, such as painting cars and packing in a warehouse.</p><table class="gm-tbl"><tr><th>What changes</th><th>Why</th></tr><tr><td>Fewer packers and painters</td><td>A robot works all day and all night and does not get tired, so the business makes more.</td></tr><tr><td>New jobs</td><td>Somebody must fix robots, design apps, look after databases and find evidence on computers.</td></tr><tr><td>New skills</td><td><b>Upskilling</b> means learning new skills so that you can do a job that has changed.</td></tr></table><div class="tip-box">Businesses also rely on technology now. If the technology stops, the work stops.</div></div>`},
{teaches:['telework'],html:`<div class="teach-card"><h3>Teleworking</h3><p><span class="term">Teleworking</span> means using digital technology to work from home instead of travelling to work. A teleworker needs things like a laptop, a smartphone, a webcam and broadband.</p><table class="gm-tbl"><tr><th></th><th>Good</th><th>Bad</th></tr><tr><td>Employee (the worker)</td><td>Saves travel time and travel costs. Flexible hours.</td><td>Works alone. Needs a place to work at home. Home and work get mixed up.</td></tr><tr><td>Employer (the business that pays her)</td><td>Pays for less office space. Can hire people who live far away.</td><td>Harder to check the work.</td></tr></table><div class="tip-box">Fewer people drive to work, so there is less air pollution and there are fewer traffic jams.</div></div>`},
{teaches:['trainadv','traindis','simulation'],html:`<div class="teach-card"><h3>Online training and simulations</h3><table class="gm-tbl"><tr><th>Good points of online training</th><th>Bad points of online training</th></tr><tr><td>Learn at a time that suits you, and at your own pace.</td><td>No teacher in the room to ask.</td></tr><tr><td>Learn anywhere, even on a phone. Nobody has to travel, so it costs less.</td><td>You can feel alone.</td></tr><tr><td>The employer can see how far each person has got.</td><td>A poor internet connection or an old computer can stop the lesson.</td></tr><tr><td>Text, sound, video and animation (multimedia) keep you interested.</td><td></td></tr></table><p>A <span class="term">simulation</span> is a computer program that acts like something real. It shows what might happen, so people can train safely for dangerous jobs.</p><div class="tip-box"><b>Virtual reality</b> is a 3D world seen through a headset. Some training uses it.</div></div>`}
],
rounds:[
{title:'New Shift',teachAt:[0],mode:'sim',sim:'shift',heading:'A robot starts work at Mourne Biscuits',tip:'Ask: does the work repeat the same steps, or is it different every time?',tasks:[]},
{title:'Home or Office?',teachAt:[1],mode:'sim',sim:'homeweek',heading:'Plan a better week for Nadia',tip:'Ask: does Nadia have to be in the building to do this?',tasks:[]},
{title:'The Training Room',teachAt:[2],variant:'pop',heading:'Online training or a simulation?',tip:'A simulation acts like something real. Online training is a course on the internet: is this a good point or a bad point?',
choices:[{key:'good',label:'Good point of online training'},{key:'bad',label:'Bad point of online training'},{key:'sim',label:'A simulation'}],
tasks:[
{type:'classify',text:'Gerry does his lesson at 10 at night, when his children are asleep.',answer:'good',src:'Practice, EL Online training',feedback:'Gerry learns at a time that suits him. That is a good point of online training.'},
{type:'classify',text:'Ivy plays one part of the lesson three times, until she understands it.',answer:'good',src:'Practice, EL Online training',feedback:'Ivy learns at her own pace. That is a good point of online training.'},
{type:'classify',text:'Nobody has to pay for a train or a hotel to get to the course.',answer:'good',src:'Practice, EL Online training',feedback:'Nobody travels, so the business saves money. That is a good point of online training.'},
{type:'classify',text:'The manager opens a page that shows how many lessons each worker has finished.',answer:'good',src:'Practice, EL Online training',feedback:'The employer can see how far each person has got. That is a good point of online training.'},
{type:'classify',text:'Una has a question about Lesson 2, and there is no teacher in the room.',answer:'bad',src:'Practice, EL Online training',feedback:'Una cannot ask somebody face to face. That is a bad point of online training.'},
{type:'classify',text:'The internet is slow in Kevin’s house, so the lesson keeps stopping.',answer:'bad',src:'Practice, EL Online training',feedback:'A poor connection stops the lesson. That is a bad point of online training.'},
{type:'classify',text:'Joan does the whole course by herself and misses having a class round her.',answer:'bad',src:'Practice, EL Online training',feedback:'A person who learns online can feel alone. That is a bad point of online training.'},
{type:'classify',text:'Noel’s computer is so old that it cannot play the lessons.',answer:'bad',src:'Practice, EL Online training',feedback:'An old computer can stop the lesson. That is a bad point of online training.'},
{type:'classify',text:'A trainee train driver practises an emergency stop on a screen. No real train moves.',answer:'sim',src:'Practice, EL Simulation',feedback:'The program acts like a real train, so the driver can practise safely. That is a simulation.'},
{type:'classify',text:'A program shows how a crowd might leave a stadium in a fire.',answer:'sim',src:'Practice, EL Simulation',feedback:'The program shows what might happen, and nobody is in danger. That is a simulation.'},
{type:'classify',text:'A program shows which streets might flood if the river rises by 2 metres.',answer:'sim',src:'Practice, EL Simulation',feedback:'The program acts like the real river and shows what might happen. That is a simulation.'},
{type:'classify',text:'A family puts on a headset and walks through a house that is not built yet.',answer:'sim',src:'Practice, EL Simulation',feedback:'The 3D house on the headset acts like the real one. That is a simulation in virtual reality.'}]},
{title:'Exam Room',heading:'Get past the Factory Gate',teachAt:[],boss:{icon:'🏭',name:'The Factory Gate'},tip:'These are real questions from past papers. Check whether the question asks about the employee or the employer.',
pool:[[[PP.tw2018a],1],[[PP.tw2018b],1],[[PP.jd2021],1],[[PP.si2026],1],[[PP.jb2023],1],[[PP.ot2019],1],[[PP.ot2023],1]],tasks:[]}]
};
