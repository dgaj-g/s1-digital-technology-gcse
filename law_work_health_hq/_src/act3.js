/* Activity 3: Little Record Book. Data protection, and who knows where you are. */
const RB_LOST=['The record still has mistakes in it','Read the lessons about personal data and the eight principles again, then have another go.'];
const RB_ROWS=[
  {h:'Name',v:'Ruth Magee',n:'Ruth has lessons here every week.',a:'keep',k:'Fiona needs to know who the rider is.'},
  {h:'Phone number',v:'07700 900187',nv:'07700 900512',n:'On Monday, Ruth rang to say that her new number is 07700 900512.',a:'change',k:'Read the note beside it. Ruth has a new number, so the old one is wrong now.'},
  {h:'Lesson',v:'Saturday, 11 am, beginners',n:'This is still Ruth’s lesson.',a:'keep',k:'This is correct, and Fiona needs it to run the lesson.'},
  {h:'Mum’s job',v:'Nurse',n:'Somebody asked for this on the form. Nobody has ever used it.',a:'out',k:'Fiona does not need this fact to teach Ruth to ride.'},
  {h:'Pony camp 2015',v:'Tent 4, top bunk',n:'The camp finished years ago. Nobody will use this again.',a:'out',k:'The camp is over, so there is no reason to keep this any longer.'},
  {h:'In an emergency',v:'Ring Mrs Magee, 07700 900233',n:'Fiona rings this number if Ruth has a fall. Mrs Magee checked it last week.',a:'keep',k:'It is correct, and Fiona needs it if Ruth is hurt.'}
];
function sim_record(area,finish){
  gmOpen(area,{title:'Mend the Record',icon:'📒',stages:['The record','The reasons','The people','The requests'],lives:4,finish,bot:'👩'});
  const one=()=>{
    gmStage(0);gmMsg('');GM.state='play';let slip=false;const at=RB_ROWS.map(()=>'');
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">The riding school’s record for Ruth 🐴</span> Read each line and the note beside it. Choose Keep, Change or Cross out for all six lines. Then press Check.</div>
      <div class="rb-book"><div class="rb-rings" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${RB_ROWS.map((r,i)=>`<div class="rb-row" data-i="${i}"><div class="rb-fact"><b>${r.h}</b><span class="rb-val"><span class="rb-old">${r.v}</span></span></div><div class="rb-note">${r.n}</div><div class="rb-acts" role="group" aria-label="${r.h}">${[['keep','Keep'],['change','Change'],['out','Cross out']].map(x=>`<button class="rb-b" data-a="${x[0]}" aria-pressed="false">${x[1]}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="btn-row-sm" id="rbRow"><button class="btn btn-success" id="rbGo">Check</button><button class="btn btn-ghost" id="rbHelp">Stuck? Show me</button></div>`;
    const rows=[...document.querySelectorAll('.rb-row')];
    const clear=()=>rows.forEach(r=>r.classList.remove('fd-look','bad'));
    rows.forEach((r,i)=>r.querySelectorAll('.rb-b').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;r.classList.remove('fd-look','bad');at[i]=b.dataset.a;
      r.querySelectorAll('.rb-b').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});sfx('tick');}));
    $('rbHelp').onclick=()=>{if(GM.state!=='play')return;clear();
      let i=at.findIndex((a,j)=>a&&a!==RB_ROWS[j].a);if(i<0)i=at.findIndex(a=>!a);
      if(i<0)return gmMsg('Every line has an answer. Press Check.','part');
      rows[i].classList.add('fd-look');gmMsg(`Look at the line with the gold outline, <b>${RB_ROWS[i].h}</b>. ${RB_ROWS[i].k} ${{keep:'Choose Keep.',change:'Choose Change.',out:'Choose Cross out.'}[RB_ROWS[i].a]}`,'part');ddSee(rows[i]);};
    $('rbGo').onclick=()=>{
      if(GM.state!=='play')return;
      const left=at.filter(a=>!a).length;if(left)return gmMsg(left===1?'One line still needs an answer.':left+' lines still need an answer.','part');
      clear();const bad=RB_ROWS.map((r,i)=>i).filter(i=>at[i]!==RB_ROWS[i].a);
      if(!bad.length){
        GM.state='fb';sfx('good');$('rbRow').remove();
        rows.forEach((r,i)=>{const d=RB_ROWS[i];r.classList.add('ok','is-'+d.a);if(d.a==='change')r.querySelector('.rb-val').insertAdjacentHTML('beforeend',`<span class="rb-new">${d.nv}</span>`);});
        gmMsg('Right. You changed one line, crossed out two lines and kept three. Now the record holds only what Fiona needs, and it is all correct.','correct');
        return gmGo('Next: the reasons →',two);
      }
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      bad.forEach(i=>rows[i].classList.add('bad'));
      gmMsg(`${bad.length===1?'One line is':bad.length+' lines are'} not right yet. ${bad.map(i=>`<b>${RB_ROWS[i].h}:</b> ${RB_ROWS[i].k}`).join(' ')}`,'wrong');
      if(out){GM.state='fb';$('rbRow').remove();return gmGo('See what happened →',()=>gmEnd(0,RB_LOST[0],RB_LOST[1]));}
    };
  };
  const two=()=>{gmStage(1);hwPlace({
    q:'Here are four jobs done to look after Ruth’s record. Put each job with the principle that it follows.',
    items:[{t:'Crossing out her mum’s job',to:'p3',hint:'the riding school did not need that fact at all.'},
      {t:'Changing her phone number',to:'p4',hint:'the old number was wrong.'},
      {t:'Crossing out pony camp 2015',to:'p5',hint:'the camp finished years ago.'},
      {t:'Putting a password on the computer',to:'p7',hint:'a password helps to keep strangers out.'}],
    bins:[{k:'p3',label:'Principle 3',sub:'Adequate and relevant: enough for the job, and nothing extra'},{k:'p4',label:'Principle 4',sub:'Accurate and up to date'},{k:'p5',label:'Principle 5',sub:'Not kept for longer than necessary'},{k:'p7',label:'Principle 7',sub:'Kept safely and securely'}],
    lost:RB_LOST,done:'each job follows one principle of the Data Protection Act.',nextLabel:'Next: the people →',next:three});};
  const three=()=>{gmStage(2);hwPlace({
    q:'The Data Protection Act gives names to three people. Put each card with the correct person.',
    items:[{t:'Ruth. The record is about her.',to:'sub',hint:'the data subject is the person the data is about.'},
      {t:'Has the right to see her own record',to:'sub',hint:'this is a right of the person the data is about.'},
      {t:'Fiona. She decides what data the riding school keeps.',to:'con',hint:'the person in the business who decides about the data is the data controller.'},
      {t:'Asks riders for permission to keep their data',to:'con',hint:'this is a job for somebody inside the business.'},
      {t:'Looks into complaints about businesses',to:'com',hint:'this is a job for somebody outside the business.'},
      {t:'Makes sure that every business obeys the Act',to:'com',hint:'Fiona looks after one business only. This person checks all of them.'}],
    bins:[{k:'sub',label:'Data subject',sub:'2 cards'},{k:'con',label:'Data controller',sub:'2 cards'},{k:'com',label:'Information Commissioner',sub:'2 cards'}],
    lost:RB_LOST,done:'you know who does what.',nextLabel:'Next: the requests →',next:four});};
  const four=()=>{gmStage(3);ddAsk({q:'Ruth writes to the riding school: “Please may I see the record that you keep about me?” What should Fiona do?',
    opts:gmShuffle([{label:'Send Ruth a copy of her record',ok:1},{label:'Say no, because the record belongs to the riding school',ok:0,why:'The record is about Ruth, so she has the right to see it.'},{label:'Say no, because only the Information Commissioner may see it',ok:0,why:'The Information Commissioner makes sure that businesses obey the Act. Ruth may still see her own record.'}]),
    why:'a data subject has the right to see the data that a business keeps about her.',lost:RB_LOST,nextLabel:'Next request →',next:five});};
  const five=()=>ddAsk({q:'A photographer wants to sell pictures to the riders. He asks Fiona for their home addresses. The riders gave their addresses so that Fiona could send them lesson times. What should Fiona do?',
    opts:gmShuffle([{label:'Say no, because the addresses are only for sending lesson times',ok:1},{label:'Give him the addresses, because the pictures are of the riders',ok:0,why:'The riders did not give their addresses for this. Nobody asked them.'},{label:'Give him half of the addresses, to be fair',ok:0,why:'Even one address is too many, because the riders gave them for a different purpose.'}]),
    why:'personal data may be used only for the purpose that people were told about. That is principle 2.',lost:RB_LOST,nextLabel:'Finish →',next:()=>gmEnd(gmStars(GM.lives,4),'Ruth’s record is right 🎉','You corrected the record, and you can say which principle is behind each job.')});
  gmBanner('Mend the Record','You help Fiona in the office at Hollybrook Riding School. This is the record for one rider, Ruth. It has old facts, wrong facts and facts that nobody needs. Can you put it right?','Open the record book →',one);
}
const PV_LOST=['Too many people know where Katie is','Read the lesson about GPS and tracking again, then have another go.'];
const PV_APPS=[
  {i:'🗺️',t:'Street map',d:'Shows the way from where you are',on:1,k:'It cannot show the way unless it knows where Katie is standing.'},
  {i:'🔦',t:'Torch',d:'Turns on the light on the phone',on:0,k:'A torch works the same way in every place.'},
  {i:'🚕',t:'Taxi',d:'Sends a taxi to the spot where you are standing',on:1,k:'The driver has to know where to stop for Katie.'},
  {i:'🧮',t:'Calculator',d:'Does sums',on:0,k:'Sums have nothing to do with where Katie is.'},
  {i:'🏃‍♀️',t:'Run Club',d:'Draws the path that you ran',on:1,k:'It cannot draw her path unless it knows where she ran.'},
  {i:'🃏',t:'Card game',d:'A game for one player',on:0,k:'The game works the same way in every place.'}
];
const PV_VAN=[
  {h:'9:10 am',v:'Mill Street. Roses delivered.'},
  {h:'10:25 am',v:'Station Road. Wedding flowers delivered.'},
  {h:'12:30 pm',v:'Lunch break. Parked at the doctor’s.'},
  {h:'1:45 pm',v:'Hill View. Lilies delivered.'}
];
function sim_whoknows(area,finish){
  gmOpen(area,{title:'Who Knows Where You Are?',icon:'📍',stages:['Katie’s Saturday','Katie’s phone','The flower van'],lives:4,finish,bot:'👩'});
  const one=()=>{gmStage(0);hwPlace({
    q:'Four businesses know something about Katie’s Saturday. What told them? Put each fact with the thing that collected it.',
    items:[{t:'A film of Katie walking past the bank',to:'cctv',hint:'only a camera can make a film.'},
      {t:'The make of shampoo that Katie always buys, and how many points she has',to:'loy',hint:'a shop gives points for using one kind of card.'},
      {t:'Katie paid £7 to the cinema and £3 to a café',to:'bank',hint:'these are payments, made to two different businesses.'},
      {t:'Where Katie was every five minutes, all day, even in the park',to:'phone',hint:'this thing went everywhere with Katie, and it kept sending out where it was.'}],
    bins:[{k:'phone',label:'📱 Her phone',sub:'It can send out where it is'},{k:'cctv',label:'🎥 CCTV',sub:'Cameras in the street'},{k:'loy',label:'🎟️ Loyalty card',sub:'The shop scans it at the till'},{k:'bank',label:'💳 Bank card',sub:'Katie pays with it'}],
    lost:PV_LOST,done:'four different things collected data about Katie in one day.',nextLabel:'Next: Katie’s phone →',next:two});};
  const two=()=>{
    gmStage(1);gmMsg('');GM.state='play';let slip=false;const at=PV_APPS.map(()=>1);
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Location settings 📍</span> Six apps can see where Katie is. Turn location off for every app that can do its job without it. Then press Check.</div>
      <div class="pv-wrap"><div class="pv-phone"><div class="pv-top"><span>Katie’s phone</span><span>📍 <b id="pvN">6</b> on</span></div>${PV_APPS.map((a,i)=>`<button class="pv-app on" data-i="${i}" role="switch" aria-checked="true"><span class="pv-ic">${a.i}</span><span class="pv-tx"><b>${a.t}</b><small>${a.d}</small></span><span class="pv-sw"><em>On</em><i></i></span></button>`).join('')}</div>
      <div class="pv-side"><p>An app that knows where you are can also learn where you live, and when you are out.</p><div class="btn-row-sm" id="pvRow"><button class="btn btn-success" id="pvGo">Check</button><button class="btn btn-ghost" id="pvHelp">Stuck? Show me</button></div></div></div>`;
    const bs=[...document.querySelectorAll('.pv-app')];const clear=()=>bs.forEach(b=>b.classList.remove('fd-look','bad'));
    bs.forEach((b,i)=>b.onclick=()=>{if(GM.state!=='play')return;b.classList.remove('fd-look','bad');at[i]=at[i]?0:1;b.classList.toggle('on',!!at[i]);b.setAttribute('aria-checked',!!at[i]);b.querySelector('em').textContent=at[i]?'On':'Off';$('pvN').textContent=at.filter(Boolean).length;sfx('tick');});
    $('pvHelp').onclick=()=>{if(GM.state!=='play')return;clear();const i=at.findIndex((a,j)=>a!==PV_APPS[j].on);
      if(i<0)return gmMsg('Every switch is right. Press Check.','part');
      bs[i].classList.add('fd-look');gmMsg(`Look at the app with the gold outline, <b>${PV_APPS[i].t}</b>. ${PV_APPS[i].k} Turn location ${PV_APPS[i].on?'back on':'off'} for this app.`,'part');ddSee(bs[i]);};
    $('pvGo').onclick=()=>{if(GM.state!=='play')return;clear();
      const bad=PV_APPS.map((a,i)=>i).filter(i=>at[i]!==PV_APPS[i].on);
      if(!bad.length){GM.state='fb';sfx('good');$('pvRow').remove();bs.forEach(b=>b.classList.add('ok'));
        gmMsg('Right. The map, the taxi and Run Club need to know where Katie is. The torch, the calculator and the card game do not, so now they cannot find out.','correct');return gmGo('Next: the flower van →',three);}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      bad.forEach(i=>bs[i].classList.add('bad'));
      gmMsg(`${bad.length===1?'One switch is':bad.length+' switches are'} not right yet. ${bad.map(i=>`<b>${PV_APPS[i].t}:</b> ${PV_APPS[i].k}`).join(' ')}`,'wrong');
      if(out){GM.state='fb';$('pvRow').remove();return gmGo('See what happened →',()=>gmEnd(0,PV_LOST[0],PV_LOST[1]));}
    };
  };
  const three=()=>{
    gmStage(2);gmMsg('');GM.state='play';let slip=false;
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">The van’s GPS record 🚚</span> A flower shop has GPS in its van. Maria drives the van, and her boss can read this record. Click the line that shows something private about Maria.</div>
      <div class="pv-road">${PV_VAN.map((v,i)=>`<button class="pv-stop" data-i="${i}"><span class="pv-dot"></span><b>${v.h}</b><span>${v.v}</span></button>`).join('')}</div>
      <div class="btn-row-sm" id="pvRow"><button class="btn btn-ghost" id="pvHelp">Stuck? Show me</button></div>`;
    const bs=[...document.querySelectorAll('.pv-stop')];
    $('pvHelp').onclick=()=>{if(GM.state!=='play')return;bs.forEach(b=>b.classList.remove('bad'));bs[2].classList.add('fd-look');gmMsg('Three of the lines are about delivering flowers. The line with the gold outline is about Maria’s own time. Click it.','part');ddSee(bs[2]);};
    bs.forEach((b,i)=>b.onclick=()=>{if(GM.state!=='play')return;bs.forEach(x=>x.classList.remove('bad','fd-look'));
      if(i===2){GM.state='fb';sfx('good');$('pvRow').remove();b.classList.add('ok');gmMsg('Right. Maria was on her lunch break, so this has nothing to do with her work. Now her boss knows that she went to the doctor.','correct');return gmGo('Next question →',four);}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      b.classList.add('bad');gmMsg('That line is about delivering flowers, which is Maria’s job. Look for a line about her own time.','wrong');
      if(out){GM.state='fb';$('pvRow').remove();return gmGo('See what happened →',()=>gmEnd(0,PV_LOST[0],PV_LOST[1]));}});
  };
  const four=()=>ddAsk({q:'Maria says that the GPS takes away her privacy. Which change would help her, and still let customers see when their flowers will arrive?',
    opts:gmShuffle([{label:'Switch the GPS off during her lunch break',ok:1},{label:'Take the GPS out of the van',ok:0,why:'Then customers could not see when their flowers will arrive.'},{label:'Show the record to her boss every hour',ok:0,why:'Then her boss would see even more, and Maria would have less privacy.'}]),
    why:'the van is still tracked while Maria works, but not in her own time.',lost:PV_LOST,nextLabel:'Last question →',next:five});
  const five=()=>ddAsk({q:'How does GPS work out where the van is?',row:true,
    opts:gmShuffle([{label:'It uses satellites',ok:1},{label:'It uses CCTV cameras',ok:0,why:'CCTV cameras only film the street in front of them.'},{label:'It uses loyalty cards',ok:0,why:'A loyalty card only tells a shop what somebody buys.'}]),
    why:'GPS stands for Global Positioning System, and it uses satellites.',lost:PV_LOST,nextLabel:'Finish →',next:()=>gmEnd(gmStars(GM.lives,4),'Katie is in control 🎉','You know what collects data about people, and when GPS helps or takes away privacy.')});
  gmBanner('Who Knows Where You Are?','Katie went into town on Saturday. She told nobody where she was going, but four businesses found out. Can you work out how, and then help her to take control?','Follow Katie →',one);
}
const ACT={
title:'Little Record Book',icon:'📒',
intro:'Businesses keep facts about all of us. Some records are wrong, some are too old, and some hold things that nobody needs. Your mission: put a customer’s record right, then find out who knows where you are.',
topics:'The Data Protection Act 1998: three people and eight principles. Who collects data about you. GPS and tracking.',
ranks:['Keeper of the Records','Safe pair of hands','Learning the principles','New starter: revise and retry'],
next:{href:'activity4.html',label:'Next: New Shift'},
teach:[
{teaches:['people'],html:`<div class="teach-card"><h3>Three people in the Data Protection Act</h3><p>Facts about a person are <span class="term">personal data</span>. The <span class="term">Data Protection Act 1998</span> protects them.</p><table class="gm-tbl"><tr><td><b>Data subject</b></td><td>The person the data is about. She can see her data, have mistakes put right, and tell a business to stop sending her adverts.</td></tr><tr><td><b>Data controller</b></td><td>The person in the business who decides what data is kept and how it is used. She asks for permission first.</td></tr><tr><td><b>Information Commissioner</b></td><td>Makes sure that every business obeys the Act, looks into complaints, and tells people about their rights.</td></tr></table><div class="tip-box">Subject: the data is about her. Controller: she is in charge of the data.</div></div>`},
{teaches:['principles'],html:`<div class="teach-card"><h3>The eight principles</h3><p>Every business that keeps personal data must follow these eight rules. The data must be:</p><table class="gm-tbl"><tr><td>1</td><td>processed fairly and lawfully</td><td>5</td><td>not kept for longer than necessary</td></tr><tr><td>2</td><td>used only for the purpose people were told about</td><td>6</td><td>processed in line with the data subject’s rights</td></tr><tr><td>3</td><td>adequate and relevant: enough for the job, and nothing extra</td><td>7</td><td>kept safely and securely</td></tr><tr><td>4</td><td>accurate and up to date</td><td>8</td><td>not sent outside the European Union unless it will be well protected there</td></tr></table><div class="tip-box">For each fact in a record, ask: do we need it, is it correct, is it too old, and is it safe?</div></div>`},
{teaches:['gps'],html:`<div class="teach-card"><h3>Who knows where you are?</h3><table class="gm-tbl"><tr><td>📱</td><td>A <b>phone</b> can send out where it is.</td></tr><tr><td>🎥</td><td><b>CCTV</b> cameras film people in the street.</td></tr><tr><td>🎟️</td><td>A <b>loyalty card</b> tells a shop what you buy.</td></tr><tr><td>💳</td><td>A <b>bank card</b> shows where you spend money.</td></tr></table><p><span class="term">GPS</span> stands for Global Positioning System. It uses satellites to work out where a device is. It helps people to find their way, and customers can see when a van will arrive.</p><div class="tip-box">The worry is privacy. GPS can show every place a person goes, even in her own time.</div></div>`}
],
rounds:[
{title:'Mend the Record',teachAt:[0,1],mode:'sim',sim:'record',heading:'Put Ruth’s record right',tip:'Read the note beside each line before you choose.',tasks:[]},
{title:'Who Knows Where You Are?',teachAt:[2],mode:'sim',sim:'whoknows',heading:'Who told them about Katie?',tip:'Ask what each thing can really see or record.',tasks:[]},
{title:'What Went Wrong?',teachAt:[],variant:'belt',heading:'Which principle is being broken?',tip:'Ask: is there too much, is it wrong, is it too old, or is it not safe?',
choices:[{key:'extra',label:'Holds more than it needs'},{key:'wrong',label:'Wrong or out of date'},{key:'long',label:'Kept for too long'},{key:'safe',label:'Not kept safe'}],
tasks:[
{type:'classify',text:'A cinema asks for your blood group before you can book a seat.',answer:'extra',src:'Practice, EL Principles',feedback:'A cinema does not need your blood group to sell you a seat. Data must be adequate and relevant.'},
{type:'classify',text:'A sweet shop’s website will not sell you sweets until you type in your height.',answer:'extra',src:'Practice, EL Principles',feedback:'The shop can sell you sweets without knowing your height. Data must be adequate and relevant.'},
{type:'classify',text:'A library form asks for the names of all your friends.',answer:'extra',src:'Practice, EL Principles',feedback:'The library can lend you a book without this. Data must be adequate and relevant.'},
{type:'classify',text:'Tess has told the vet that her dog is called Poppy. The record still says Rover.',answer:'wrong',src:'Practice, EL Principles',feedback:'The name on the record is not correct. Data must be accurate and up to date.'},
{type:'classify',text:'Nuala told her dance school about her new phone number in March. In June, the school still rings the old one.',answer:'wrong',src:'Practice, EL Principles',feedback:'Nobody changed the number on the record. Data must be accurate and up to date.'},
{type:'classify',text:'A school’s record gives Anna’s birthday as 3 May. Her birthday is 5 March.',answer:'wrong',src:'Practice, EL Principles',feedback:'The birthday on the record is a mistake. Data must be accurate and up to date.'},
{type:'classify',text:'A toy shop ran a competition in 2014. It still has the address of everybody who entered.',answer:'long',src:'Practice, EL Principles',feedback:'The competition ended years ago, so the shop does not need the addresses. Data must not be kept for longer than necessary.'},
{type:'classify',text:'Jill asked a builder for a price ten years ago, and never went back. He still has her details.',answer:'long',src:'Practice, EL Principles',feedback:'Jill did not become a customer, so he has had no reason to keep them. Data must not be kept for longer than necessary.'},
{type:'classify',text:'A campsite closed in 2016. The owner still has a list of everybody who stayed there.',answer:'long',src:'Practice, EL Principles',feedback:'The campsite is closed, so nobody needs the list. Data must not be kept for longer than necessary.'},
{type:'classify',text:'A nurse leaves patients’ notes open on a screen in the waiting room.',answer:'safe',src:'Practice, EL Principles',feedback:'Anybody in the waiting room can read the notes. Data must be kept safely and securely.'},
{type:'classify',text:'An office puts letters with customers’ bank details in a bin in the street.',answer:'safe',src:'Practice, EL Principles',feedback:'Anybody can take the letters out of the bin. Data must be kept safely and securely.'},
{type:'classify',text:'A shop writes the password for its customer records on a note beside the till.',answer:'safe',src:'Practice, EL Principles',feedback:'Anybody at the till can read the password and open the records. Data must be kept safely and securely.'}
]},
{title:'Exam Room',heading:'Open the Locked Record Room',teachAt:[],boss:{icon:'🗄️',name:'The Locked Record Room'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',
pool:[[[PP.ic2022,PP.ic2018],1],[[PP.pe2023],1],[[PP.dp2022,PP.dp2021],1],[[PP.dp2023,PP.dp2026],1],[[PP.dp2019],1],[[PP.gp2018,PP.gp2021],1],[[PP.gp2018b],1]],tasks:[]}
]
};
