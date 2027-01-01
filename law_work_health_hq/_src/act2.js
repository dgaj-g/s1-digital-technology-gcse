/* Break-In Board: 1 The Case Board (which law, and which card proves it) · 2 Count the Copies (software licences) · 3 social media sorter · 4 Exam Room */
const IB_LOST=['The board is full','Read the lessons about the three laws again, then have another go.'];
const IB_LAW={cp:'Copyright, Designs and Patents Act 1988',cm:'Computer Misuse Act 1990',dp:'Data Protection Act 1998',no:'No law was broken'};
/* each case: who reports it, the question, four cards (one is the proof), the law, and what to say */
const IB_CASES=[
 {head:'The dance school',icon:'🩰',ask:'Which law did the stranger break?',law:'cm',proof:2,
  cards:['Kelly runs a dance school. She has 60 pupils.','The list of pupils is on the computer in her office.','On Monday a stranger guessed the password and opened the list.','He did not change or delete anything.'],
  why:'the stranger got in without permission. That is a crime, even though he changed nothing.',
  lawHint:{cp:'Nobody copied something that another person made.',dp:'That law is about how Kelly looks after data. This question is about the stranger who got in.',no:'Kelly did not say he could look.'},
  hint:['This tells you about the school. It does not show anybody breaking a law.','A business may keep a list. This does not show what the stranger did wrong.','','This is what he did not do. Find the card that shows what he did.']},
 {head:'The market stall',icon:'👕',ask:'Which law did Darren break?',law:'cp',proof:1,
  cards:['Darren found a drawing on an artist’s website.','He printed the drawing on 50 T-shirts. He did not ask the artist.','He sells T-shirts at a market every Sunday.','Each T-shirt costs £8.'],
  why:'the artist made the drawing, so it is her intellectual property. Darren copied it without permission.',
  lawHint:{cm:'Anyone can open the website, so he did not break in to a computer.',dp:'A drawing is not a fact about a person.',no:'Look at what he did with the drawing, and who he did not ask.'},
  hint:['Anyone may look at a website. Looking is not the same as copying.','','Selling T-shirts is allowed. What is printed on them matters here.','The price does not break this law. Find the card that shows copying.']},
 {head:'The hair salon',icon:'💇',ask:'Which law did the salon break?',law:'dp',proof:3,
  cards:['The salon asks each customer for a name and a phone number.','It tells them why: it sends a text before each appointment.','There are 200 customers on the list.','It also writes notes about each customer’s health. It never tells them.'],
  why:'health notes are personal data. Data must be processed fairly, so the customers must be told about it.',
  lawHint:{cp:'Nobody copied something that another person made.',cm:'The salon uses its own computer, so nobody broke in.',no:'One card shows the salon doing something in secret.'},
  hint:['The salon needs these facts to book appointments, so this is allowed.','Telling the customers why is what the law asks for.','A long list is allowed. What matters is how the salon uses the data.','']},
 {head:'The bakery video',icon:'🎂',ask:'Did the bakery break a law?',law:'no',proof:2,
  cards:['A bakery made a video of its cakes.','It put a song in the video. A singer wrote the song.','The singer sent an email first: “Yes, you may use my song.”','4,000 people watched the video.'],
  why:'the singer gave permission, so the bakery may use her song.',
  lawHint:{cp:'The song does belong to the singer. Look for a card that shows what she said.',cm:'Nobody broke in to a computer.',dp:'A song is not a fact about a person.'},
  hint:['This tells you about the video. It does not show that the song was allowed.','This shows that the song belongs to the singer. Find the card that shows she agreed.','','The number of people does not matter. Find the card that shows the song was allowed.']},
 {head:'The car garage',icon:'🚗',ask:'Which law did Ryan break?',law:'cm',proof:3,
  cards:['Ryan worked in the office of a car garage. He left in March.','Nobody changed the office password when he left.','Ryan still owes the garage £300 for new tyres.','In April he signed in from home and changed his bill to £30.'],
  why:'Ryan did not work there any more, so he had no permission to sign in or to change the bill.',
  lawHint:{cp:'Nobody copied something that another person made.',dp:'That law is about how the garage looks after data. This question is about what Ryan did.',no:'Ryan did not work there in April, so he had no permission.'},
  hint:['Leaving a job is allowed. Find the card that shows what he did afterwards.','That was careless, but it did not give Ryan permission. Find what he did.','Owing money does not break this law. Find what he did to the bill.','']},
 {head:'The free game',icon:'🎮',ask:'Which law did the sender break?',law:'cm',proof:2,
  cards:['Megan got an email about a free game.','She downloaded the game and played it for an hour.','The sender had hidden spyware in the game, to collect what she types.','Megan told her mum that the laptop was slow.'],
  why:'spyware is harmful software. It is a crime to plant it on another person’s computer.',
  lawHint:{cp:'The sender gave the game away. Look for something hidden inside it.',dp:'That law is about how a business looks after data. This sender put something harmful on a laptop.',no:'One card shows something harmful that Megan did not know about.'},
  hint:['Sending an email is allowed. Find the card that shows the harm.','Megan did nothing wrong, and the question is about the sender.','','A slow laptop is a clue, but it does not prove what the sender did.']}
];
function sim_caseboard(area,finish){
  gmOpen(area,{title:'The Case Board',icon:'🕵️',stages:['Cases 1 and 2','Cases 3 and 4','Cases 5 and 6'],lives:4,finish,bot:'🕵️'});
  const step=n=>{
    gmStage(Math.floor(n/2));gmMsg('');GM.state='play';
    const c=IB_CASES[n];let law='',card=-1,slip=false;
    $('gmMain').innerHTML=`<div class="gm-q ib-q"><span class="dd-count">Case ${n+1} of 6: ${c.head} ${c.icon}</span> ${c.ask}</div>
      <div class="ib-wrap" id="ibWrap"><svg class="ib-str" id="ibStr" aria-hidden="true"></svg>
        <div class="ib-board"><div class="ib-lab">1. Pick the card that proves it.</div><div class="ib-cards">${c.cards.map((t,i)=>`<button class="ib-card ib-r${i}" data-i="${i}"><span class="ib-pin"></span>${t}</button>`).join('')}</div></div>
        <div class="ib-side"><div class="ib-lab">2. Pick the answer.</div>${['cp','cm','dp','no'].map(k=>`<button class="ib-law" data-k="${k}">${IB_LAW[k]}</button>`).join('')}
        <div class="btn-row-sm" id="ibRow"><button class="btn btn-success" id="ibGo">Close the case</button><button class="btn btn-ghost" id="ibHelp">Stuck? Show me</button></div></div></div>`;
    const wrap=$('ibWrap'),cs=[...wrap.querySelectorAll('.ib-card')],ls=[...wrap.querySelectorAll('.ib-law')];
    const clear=()=>[...cs,...ls].forEach(b=>b.classList.remove('fd-look','bad'));
    cs.forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;clear();card=+b.dataset.i;cs.forEach(x=>x.classList.toggle('on',x===b));sfx('tick');});
    ls.forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;clear();law=b.dataset.k;ls.forEach(x=>x.classList.toggle('on',x===b));sfx('tick');});
    $('ibHelp').onclick=()=>{if(GM.state!=='play')return;clear();
      if(card!==c.proof){cs[c.proof].classList.add('fd-look');gmMsg('Look at the card with the gold outline. Read what it says happened. Does that break a law?','part');ddSee(cs[c.proof]);}
      else{const l=ls.find(x=>x.dataset.k===c.law);l.classList.add('fd-look');gmMsg(c.law==='no'?'You have the right card. It shows that the singer agreed. Pick the answer with the gold outline.':'You have the right card. Now pick the law with the gold outline.','part');ddSee(l);}};
    $('ibGo').onclick=()=>{
      if(GM.state!=='play')return;
      if(card<0)return gmMsg('Pick the card that proves it first.','part');
      if(!law)return gmMsg('Now pick an answer in part 2.','part');
      clear();
      if(card===c.proof&&law===c.law){
        GM.state='fb';sfx('good');$('ibRow').remove();wrap.classList.add('done');
        cs[card].classList.add('ok');const l=ls.find(x=>x.dataset.k===law);l.classList.add('ok');
        const draw=()=>{if(!wrap.isConnected)return window.removeEventListener('resize',draw);
          const w=wrap.getBoundingClientRect(),p=cs[card].querySelector('.ib-pin').getBoundingClientRect(),r=l.getBoundingClientRect();
          const wide=r.left>p.right,x1=p.left+p.width/2-w.left,y1=p.top+p.height/2-w.top,x2=(wide?r.left+3:r.left+r.width/2)-w.left,y2=(wide?r.top+r.height/2:r.top+3)-w.top;
          $('ibStr').innerHTML=wide?`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1"/>`:'';};
        draw();window.addEventListener('resize',draw);
        gmMsg('Right. '+hwCap(c.why),'correct');
        return gmGo(n<5?'Next case →':'Finish →',()=>n<5?step(n+1):gmEnd(gmStars(GM.lives,4),'Every case closed 🎉','You named the law in each case, and you found the card that proves it.'));
      }
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      const t=[];
      if(card!==c.proof){cs[card].classList.add('bad');t.push('That card is not the proof. '+c.hint[card]);}
      if(law!==c.law){ls.find(x=>x.dataset.k===law).classList.add('bad');t.push((card===c.proof?'You have the right card, but not the right answer. ':'The answer is not right either. ')+c.lawHint[law]);}
      else if(card!==c.proof)t.push('Your answer on the right is correct.');
      gmMsg(t.join(' '),'wrong');
      if(out){GM.state='fb';return gmGo('See what happened →',()=>gmEnd(0,IB_LOST[0],IB_LOST[1]));}
    };
  };
  gmBanner('The Case Board','Six reports have come in. For each one, find the card that proves what happened, then say which law was broken. Be careful: in one case, nobody broke a law.','Open case 1 →',()=>step(0));
}
/* ---------- level 2: software licences ---------- */
const LC_LOST=['The shop has too many copies','Read the lesson about software licences again, then have another go.'];
/* on = has the program now; need = this person needs it for the job */
const LC_PROG=[
 {name:'Card Maker',icon:'🎨',lic:6,ask:'Take Card Maker off some computers, so that the shop obeys the law.',
  pcs:[['Front desk','Designs cards every day.',1,1],['Office','Prints cards every morning.',1,1],['Store room','Nobody has used this computer since last year.',1,0],['Design table 1','Designs cards every day.',1,1],['Design table 2','Designs cards every day.',1,1],['Delivery desk','Plans the van’s route. Does not make cards.',1,0],['Window desk','Designs birthday cards on Fridays.',1,1],['Accounts','Adds up the bills. Does not make cards.',1,0],['Hannah’s laptop','Checks every new card.',1,1]],
  why:'the licence allows 6 copies, and now there are 6. Everyone who makes cards still has the program.'},
 {name:'Photo Fixer',icon:'📷',lic:4,ask:'The licence lets the shop put Photo Fixer on more computers. Give it to the people who need it for their work.',
  pcs:[['Design table 1','Fixes photos every day.',1,1],['Hannah’s laptop','Fixes photos for the website.',1,1],['Front desk','Fixes photos that customers bring in.',0,1],['Delivery desk','Wants it for holiday photos at lunch time.',0,0],['Window desk','Will fix photos on Mondays.',0,1],['Accounts','Adds up the bills. Has no photos to fix.',0,0]],
  why:'the licence allows 4 copies, and now there are 4. Each copy is used for work.'},
 {name:'Film Studio',icon:'🎬',lic:0,ask:'A friend lent Hannah a disc, and she copied Film Studio from it. She has no licence. Make the shop obey the law.',
  pcs:[['Design table 1','Makes a short film every week.',1,0],['Design table 2','Makes a short film every week.',1,0],['Hannah’s laptop','Puts the films on the website.',1,0]],
  why:'the shop has no licence, so it may not have any copies. It does not matter how useful the program is.'}
];
function sim_copies(area,finish){
  gmOpen(area,{title:'Count the Copies',icon:'💿',stages:['Card Maker','Photo Fixer','Film Studio'],lives:4,finish,bot:'👩‍💼'});
  const step=n=>{
    gmStage(n);gmMsg('');GM.state='play';
    const P=LC_PROG[n],on=P.pcs.map(p=>!!p[2]);let slip=false;
    $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Program ${n+1} of 3: ${P.name} ${P.icon}</span> ${P.ask}</div>
      <div class="lc-top"><div class="lc-lic"><small>${P.lic?'SOFTWARE LICENCE':'NO LICENCE'}</small><b>${P.lic?`This shop may have ${P.lic} copies.`:'This shop may have 0 copies.'}</b></div><div class="lc-cnt" id="lcCnt"></div>
      <div class="btn-row-sm" id="lcRow"><button class="btn btn-success" id="lcGo">Check</button><button class="btn btn-ghost" id="lcHelp">Stuck? Show me</button></div></div>
      <div class="lc-pcs${P.pcs.length<4?' few':''}">${P.pcs.map((p,i)=>`<button class="lc-pc" data-i="${i}"><b>${p[0]}</b><span class="lc-use">${p[1]}</span><span class="lc-tag"></span></button>`).join('')}</div>`;
    const bs=[...$('gmMain').querySelectorAll('.lc-pc')];
    const paint=()=>{const k=on.filter(Boolean).length;$('lcCnt').innerHTML=`<small>COPIES NOW</small><b>${k}</b>`;$('lcCnt').classList.toggle('over',k>P.lic);
      bs.forEach((b,i)=>{b.classList.toggle('on',on[i]);b.setAttribute('aria-pressed',on[i]);b.querySelector('.lc-tag').textContent=on[i]?P.icon+' '+P.name:'Not on this computer';});};
    const clear=()=>bs.forEach(b=>b.classList.remove('fd-look','bad'));
    paint();
    bs.forEach((b,i)=>b.onclick=()=>{if(GM.state!=='play')return;clear();gmMsg('');on[i]=!on[i];sfx('tick');paint();});
    const wrongOnes=()=>P.pcs.map((p,i)=>i).filter(i=>on[i]!==!!P.pcs[i][3]);
    $('lcHelp').onclick=()=>{if(GM.state!=='play')return;clear();const w=wrongOnes();
      if(!w.length)return gmMsg('Every computer is right now. Press Check.','part');
      const i=w[0];bs[i].classList.add('fd-look');ddSee(bs[i]);
      gmMsg(!P.lic?'With no licence, every copy breaks the law. Click the computer with the gold outline to take the program off.':on[i]?'Read the computer with the gold outline. Its user does not need the program for work. Click it to take the program off.':'Read the computer with the gold outline. Its user needs the program for work. Click it to put the program on.','part');};
    $('lcGo').onclick=()=>{
      if(GM.state!=='play')return;clear();
      const k=on.filter(Boolean).length,w=wrongOnes();
      if(!w.length){GM.state='fb';sfx('good');$('lcRow').remove();bs.forEach((b,i)=>{b.disabled=true;if(on[i])b.classList.add('ok');});gmMsg('Right. '+hwCap(P.why),'correct');
        return gmGo(n<2?'Next program →':'Next →',()=>n<2?step(n+1):last());}
      let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      const need=w.find(i=>!on[i]),extra=w.find(i=>on[i]);let t='';
      if(!P.lic)t=`There ${k===1?'is still 1 copy':`are still ${k} copies`}. Without a licence, the shop may not have any.`;
      else if(k>P.lic)t=`There are ${k} copies, but the licence allows only ${P.lic}. Find the people who do not need the program for work.`;
      else if(need!==undefined){bs[need].classList.add('bad');t=`${P.pcs[need][0]} needs ${P.name} for work, and the program is not on that computer.`+(k<P.lic?' The licence allows another copy.':' Take a copy off a computer that does not need it.');}
      else{bs[extra].classList.add('bad');t=`${P.pcs[extra][0]} does not need ${P.name} for work.`;}
      gmMsg(t,'wrong');
      if(out){GM.state='fb';return gmGo('See what happened →',()=>gmEnd(0,LC_LOST[0],LC_LOST[1]));}
    };
  };
  const last=()=>ddAsk({q:'Hannah still wants to use Film Studio on 3 computers. What should she do?',
    opts:gmShuffle([{label:'Buy a licence for 3 computers',ok:1},{label:'Borrow the disc again, but use it for only one week',ok:0,why:'A copy without a licence breaks the law, even for one week.'},{label:'Copy it again, but promise never to sell it',ok:0,why:'Making the copy breaks the law. It does not matter that nobody pays for it.'}]),
    why:'a licence is permission to use a program. It must cover every computer that has the program.',lost:LC_LOST,nextLabel:'One more question →',next:()=>
    ddAsk({q:'Hannah copied Film Studio without a licence. What is the name for this?',row:true,
      opts:gmShuffle([{label:'Software piracy',ok:1},{label:'Hacking',ok:0,why:'Hacking means getting in to a computer without permission.'},{label:'Plagiarism',ok:0,why:'Plagiarism means saying that another person’s work is your own.'}]),
      why:'copying software without a licence is software piracy. It breaks the Copyright, Designs and Patents Act 1988.',lost:LC_LOST,nextLabel:'Finish →',next:()=>gmEnd(gmStars(GM.lives,4),'The shop obeys the law 🎉','You counted the copies and matched them to each licence.')})});
  gmBanner('Count the Copies','Hannah runs Paper Heart, a shop that makes birthday cards. She is not sure that all her programs are allowed. Can you compare the copies with the licences?','Look at Card Maker →',()=>step(0));
}
const ACT={
title:'Break-In Board',icon:'🕵️',
intro:'Reports have come in from a dance school, a market stall and a garage. Your mission: work out which law was broken, and find what proves it.',
topics:'Copyright, software licences, computer misuse, data protection and social media',
ranks:['Chief Investigator','Detective','Case Officer','New starter: revise and retry'],
next:{href:'activity3.html',label:'Next: Little Record Book'},
teach:[
{teaches:['copyright'],html:`<div class="teach-card"><h3>Who made it?</h3><p>Work that a person thinks of and makes is their <span class="term">intellectual property</span>. The <span class="term">Copyright, Designs and Patents Act 1988</span> protects it.</p><p>It protects music, films, photos, drawings, games and software.</p><p>You need the owner’s <b>permission</b> to copy it. If the owner says yes, the copy is allowed.</p><div class="tip-box">In the exam, write the whole name of the Act: Copyright, Designs and Patents Act.</div></div>`},
{teaches:['misuse','dpa'],html:`<div class="teach-card"><h3>Breaking in, and looking after data</h3><p>The <span class="term">Computer Misuse Act 1990</span> is for people who break in. They break it if they:</p><table class="gm-tbl"><tr><td>🔓</td><td>get in to a computer without permission, even if they take nothing</td></tr><tr><td>✏️</td><td>change data without permission</td></tr><tr><td>🐛</td><td>plant harmful software, such as spyware</td></tr></table><p>The <span class="term">Data Protection Act 1998</span> is for businesses that keep facts about people. They must use personal data fairly, keep it safe and keep it up to date.</p><div class="tip-box">Ask who did it. A hacker who breaks in: Computer Misuse Act. A business that does not look after people’s data: Data Protection Act.</div></div>`},
{teaches:['licence'],html:`<div class="teach-card"><h3>How many copies?</h3><p>A <span class="term">software licence</span> is permission to use a program. It says how many computers may have the program.</p><p>A licence for 5 computers allows 5 copies. If there are 8 copies, 3 of them have no licence.</p><p>Copying software without a licence is <span class="term">software piracy</span>. It breaks the Copyright, Designs and Patents Act 1988.</p></div>`},
{teaches:['social'],html:`<div class="teach-card"><h3>Four ways to misuse social media</h3><table class="gm-tbl"><tr><td><b>Fake profile</b></td><td>Someone pretends to be another person or business.</td></tr><tr><td><b>Cyberbullying</b></td><td>Someone sends a person cruel messages again and again.</td></tr><tr><td><b>Fake news</b></td><td>Someone posts a story that is not true, and people share it.</td></tr><tr><td><b>Searching profiles</b></td><td>A stranger reads a person’s posts to find out private facts, such as where they live.</td></tr></table><div class="tip-box">“Describe” needs two things: name the misuse, then say what harm it does.</div></div>`}
],
rounds:[
{title:'The Case Board',teachAt:[0,1],mode:'sim',sim:'caseboard',heading:'Which law was broken?',tip:'Ask two questions. What did the person do? Did they have permission?',tasks:[]},
{title:'Count the Copies',teachAt:[2],mode:'sim',sim:'copies',heading:'Is every copy allowed?',tip:'Compare two numbers: the copies the licence allows, and the copies the shop has.',tasks:[]},
{title:'Posts and Profiles',teachAt:[3],variant:'fall',heading:'How is social media being misused?',tip:'Look at what the person does: pretends, hurts, spreads something untrue, or looks for private facts.',
choices:[{key:'fake',label:'Fake profile'},{key:'bully',label:'Cyberbullying'},{key:'news',label:'Fake news'},{key:'search',label:'Searching profiles'}],
tasks:[
{type:'classify',text:'A man uses a photo of a teenage boy and says that he is 14.',answer:'fake',src:'Practice, EL Social media',feedback:'He pretends to be another person, so this is a fake profile.'},
{type:'classify',text:'Three girls send Leah a nasty message every night.',answer:'bully',src:'Practice, EL Social media',feedback:'Cruel messages again and again are cyberbullying.'},
{type:'classify',text:'A post says that a river is full of sharks. It is not true, but 900 people share it.',answer:'news',src:'Practice, EL Social media',feedback:'An untrue story that people share is fake news.'},
{type:'classify',text:'A stranger reads a runner’s posts to learn which path she uses each morning.',answer:'search',src:'Practice, EL Social media',feedback:'The stranger looks through her posts for private facts. This is searching profiles.'},
{type:'classify',text:'Someone copies a bank’s name and logo, and opens a page that looks the same.',answer:'fake',src:'Practice, EL Social media',feedback:'The page pretends to be the bank, so it is a fake profile.'},
{type:'classify',text:'A group keeps posting cruel jokes about one boy’s clothes.',answer:'bully',src:'Practice, EL Social media',feedback:'They hurt the same person again and again. This is cyberbullying.'},
{type:'classify',text:'A post says that an exam is cancelled. The exam is still on.',answer:'news',src:'Practice, EL Social media',feedback:'The story is not true, so this is fake news.'},
{type:'classify',text:'A burglar looks at a family’s photos to find out their address.',answer:'search',src:'Practice, EL Social media',feedback:'The burglar looks through posts for a private fact: the address. This is searching profiles.'},
{type:'classify',text:'A girl opens an account in her teacher’s name, without telling him.',answer:'fake',src:'Practice, EL Social media',feedback:'She pretends to be her teacher, so this is a fake profile.'},
{type:'classify',text:'Each time Sophie posts a photo, the same boy writes that she is ugly.',answer:'bully',src:'Practice, EL Social media',feedback:'He sends cruel messages again and again. This is cyberbullying.'},
{type:'classify',text:'A website makes up a story that a footballer has died, and thousands believe it.',answer:'news',src:'Practice, EL Social media',feedback:'The story is made up, so this is fake news.'},
{type:'classify',text:'A stranger checks old posts to find a girl’s school and her phone number.',answer:'search',src:'Practice, EL Social media',feedback:'The stranger looks for private facts in her posts. This is searching profiles.'}
]},
{title:'Exam Room',heading:'Laws and social media',teachAt:[],boss:{icon:'🗄️',name:'The Cold Case Cabinet'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',
pool:[[[PP.cp2021,PP.cp2024,PP.cp2022a],1],[[PP.cp2023],1],[[PP.cp2022b],1],[[PP.cp2021b],1],[[PP.lw2025,PP.lw2024],1],[[PP.sm2024],1],[[PP.sm2021],1]],tasks:[]}
]
};
