/* ===== Activity 1: Fourteen Days. Run the customer desk at Fizz: count the days, then make the order pages honest. ===== */

const FD_LOST=['The desk is closed','Read the lesson about buying online again, then have another go.'];

/* arr = the day it arrived, msg = the day the customer wrote (May starts on a Friday) */
const FD_MSGS=[
 {who:'Erin',face:'👩🏻',item:'Box of six bath bombs',arr:4,msg:16,arrL:'Box arrived',
  text:'I have changed my mind about the bath bombs. Can I send them back?',
  ref:1,why:'in',right:'Erin wrote 12 days after the box arrived. She has 14 days to cancel, so Fizz gives her a full refund.',
  help:'Count the days on the calendar, starting the day after the box arrived. Erin wrote on day 12. Is that inside the 14 days?'},
 {who:'Paul',face:'👨🏽',item:'Gift basket',arr:1,msg:23,arrL:'Basket arrived',
  text:'I do not like the smell of this basket. I want to cancel my order.',
  ref:0,why:'over',right:'Paul wrote 22 days after the basket arrived. He had 14 days to cancel, so he is too late.',
  help:'Count the days on the calendar. Paul wrote on day 22. Is that inside the 14 days?'},
 {who:'Amy',face:'👧🏼',item:'Film to download: “How to make a bath bomb”',arr:12,msg:14,arrL:'Film downloaded',
  text:'I have watched the film now, so I want my money back. When I bought it, I ticked the box: ‘Start my download now. I give up my right to cancel.’',
  ref:0,why:'down',right:'Amy wrote after only 2 days, but she bought a download. She agreed to lose the right to cancel when the download started.',
  help:'Look at what Amy bought, and at the box that she ticked. Can she send a film back to Fizz?'},
 {who:'Kate',face:'👩🏾',item:'Three bath bombs',ord:1,arr:13,msg:22,arrL:'Box arrived',
  text:'I ordered these three weeks ago. Am I too late to cancel?',
  ref:1,why:'in',right:'The 14 days start when the box arrives, not when Kate orders. She wrote 9 days after it arrived, so she gets a full refund.',
  help:'Do not count from the day Kate ordered. Count from the day the box arrived. She wrote on day 9.'},
 {who:'Mr Hughes',face:'👨🏻‍🦳',item:'Box of six bath bombs',arr:11,msg:21,arrL:'Box arrived',
  text:'I want to send the box back. I would rather not say why.',
  ref:1,why:'in',right:'Mr Hughes wrote 10 days after the box arrived. A customer does not have to give a reason, so he gets a full refund.',
  help:'The law does not ask for a reason. Count the days. Mr Hughes wrote on day 10.'}
];
const FD_WHY=[['in','The 14 days are not over yet.'],['over','The 14 days are over.'],['down','The customer agreed to start a download at once.'],['none','The customer gave no reason.']];

function fdCal(c){
  const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  let h='<div class="fd-cal" role="img" aria-label="Calendar for May. '+(c.ord?'Ordered on '+c.ord+' May. ':'')+c.arrL+' on '+c.arr+' May. Message sent on '+c.msg+' May."><div class="fd-month">May</div>';
  names.forEach(n=>{h+='<span class="fd-dn">'+n+'</span>';});
  for(let k=0;k<4;k++)h+='<span></span>';
  for(let d=1;d<=31;d++){
    const k=d===c.arr?' arr':d===c.msg?' msg':d===c.ord?' ord':'';
    const t=d===c.arr?'📦':d===c.msg?'✉️':d===c.ord?'🛒':'';
    h+='<span class="fd-day'+k+'" data-d="'+d+'"><b>'+d+'</b>'+(t?'<i>'+t+'</i>':'')+'</span>';
  }
  return h+'</div><div class="fd-key">'+(c.ord?'<span>🛒 Ordered</span>':'')+'<span>📦 '+c.arrL+'</span><span>✉️ Message sent</span></div>';
}

function sim_refunddesk(area,finish){
  gmOpen(area,{title:'The Customer Desk',icon:'📬',stages:['Count the days','Tricky messages','The money'],lives:4,finish,bot:'👩'});
  let i=0;
  gmBanner('Five messages are waiting','You run the customer desk at Fizz, a small business that sells bath bombs online. Five customers want their money back. Can you give each one the answer that the law gives?','Open the first message →',()=>step());

  function step(){
    const c=FD_MSGS[i];
    gmStage(i<2?0:1);gmMsg('');GM.state='play';
    let ref=null,why=null,slip=false;
    $('gmMain').innerHTML='<div class="gm-q"><span class="dd-count">Message '+(i+1)+' of 5</span> Should Fizz give '+c.who+' a refund? Choose the answer and the reason.</div>'+
      '<div class="fd-desk"><div class="fd-left"><div class="fd-mail"><div class="fd-from"><span aria-hidden="true">'+c.face+'</span><div><b>'+c.who+'</b><small>'+c.item+'</small></div></div><p>“'+c.text+'”</p></div>'+
      '<div class="fd-pick"><div class="fd-lab">1. Your answer</div><div class="fd-stamps"><button class="fd-st yes" data-r="1">Full refund</button><button class="fd-st no" data-r="0">No refund</button></div>'+
      '<div class="fd-lab">2. Your reason</div><div class="fd-whys">'+FD_WHY.map(w=>'<button class="fd-w" data-w="'+w[0]+'">'+w[1]+'</button>').join('')+'</div></div></div>'+
      '<div class="fd-right">'+fdCal(c)+'<div class="btn-row-sm"><button class="btn btn-primary" id="fdSend" disabled>Send the reply</button><button class="btn btn-ghost" id="fdHelp">Stuck? Show me</button></div></div></div>';
    const m=$('gmMain');
    const ready=()=>{$('fdSend').disabled=ref===null||why===null;};
    m.querySelectorAll('.fd-st').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;sfx('tick');ref=+b.dataset.r;m.querySelectorAll('.fd-st').forEach(x=>x.classList.toggle('on',x===b));ready();});
    m.querySelectorAll('.fd-w').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;sfx('tick');why=b.dataset.w;m.querySelectorAll('.fd-w').forEach(x=>x.classList.toggle('on',x===b));ready();});
    $('fdHelp').onclick=()=>{if(GM.state!=='play')return;help();gmMsg(c.help,'part');};
    $('fdSend').onclick=send;

    function help(){
      if(c.why==='down'){m.querySelector('.fd-from small').classList.add('fd-look');return;}
      m.querySelectorAll('.fd-day').forEach(x=>{
        const n=+x.dataset.d-c.arr;
        if(n<1||n>Math.max(14,c.msg-c.arr)||x.querySelector('em'))return;
        x.classList.add(n<=14?'inn':'out');
        x.insertAdjacentHTML('beforeend','<em>day '+n+'</em>');
      });
    }
    function send(){
      if(GM.state!=='play'||ref===null||why===null)return;
      if(ref===c.ref&&why===c.why){
        GM.state='fb';sfx('good');help();
        m.querySelector('.fd-mail').insertAdjacentHTML('beforeend','<div class="fd-stamp '+(c.ref?'yes':'no')+'">'+(c.ref?'FULL REFUND':'NO REFUND')+'</div>');
        m.querySelector('.btn-row-sm').remove();
        gmMsg('Right. '+c.right,'correct');
        gmGo(i<4?'Open the next message →':'Work out the money →',()=>{i++;i<5?step():money();});
        return;
      }
      let t;
      if(c.why==='down')t=why==='down'?'Your reason is right, but it does not match your answer. If Amy cannot cancel, does she get her money back?':why==='in'?'It is true that 14 days have not passed. But look at what Amy bought. What did she agree to when she bought it?':why==='over'?'The 14 days are not over. Look at what Amy bought, and at the box that she ticked.':'Look at what Amy bought. That gives you the reason.';
      else if(why==='none')t='The law does not ask a customer for a reason. What matters is how many days have passed.';
      else if(why==='down')t=c.who+' did not buy a download. Count the days on the calendar.';
      else if(why!==c.why)t=c.ord?'Be careful where you start to count. The 14 days start on the day the box arrives.':'Count the days again. Start the day after the '+(i===1?'basket':'box')+' arrived.';
      else t='Your reason is right, but it does not match your answer. '+(why==='over'?'Can a customer still cancel after the 14 days are over?':'What does a customer get inside the 14 days?');
      let out=false;
      if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
      gmMsg(t,'wrong');
      if(out){GM.state='fb';m.querySelector('.btn-row-sm').remove();gmGo('See what happened →',()=>gmEnd(0,FD_LOST[0],FD_LOST[1]));}
    }
  }

  function money(){
    gmStage(2);gmMsg('');
    ddAsk({q:'Erin has sent her box back. How much money should Fizz give her?',
      panel:'<div class="fd-bill"><div><span>Box of six bath bombs</span><b>£12.00</b></div><div><span>Delivery</span><b>£3.95</b></div></div>',row:true,
      opts:gmShuffle([{label:'£15.95',ok:1},{label:'£12.00',ok:0,why:'A full refund is all the money that Erin paid. Did she pay for anything else?'},{label:'£3.95',ok:0,why:'That is only the delivery. Erin paid for the box as well.'}]),
      why:'a full refund is all the money she paid. £12.00 + £3.95 = £15.95.',lost:FD_LOST,nextLabel:'Finish →',
      next:()=>gmEnd(gmStars(GM.lives,4),'Every message answered 🎉','A customer has 14 days to cancel, counted from the day the goods arrive, and does not have to give a reason.')});
  }
}

/* ---------- level 2: the honest order page ---------- */
const OP_PAGES=[
 {name:'Box of six bath bombs',pic:'bombs.jpg',alt:'Round bath bombs',n:1,rows:[
   {h:'What you get',t:'Six round bath bombs. Each one weighs 100 grams and smells of lavender.',ok:'This is a full description. Customers know exactly what they will get.'},
   {h:'Price',t:'£12.00',ok:'The price is shown before the customer pays.'},
   {h:'Delivery',t:'We add a delivery charge after you pay.',
     why:'The shop must show every cost before the customer pays.',
     fix:[['Delivery costs £3.95. You pay £15.95 in all.',1],['We will email you the cost of delivery next week.',0,'The customer pays today, so an email next week is too late.'],['Delivery costs a little extra.',0,'How much is “a little”? The customer needs the exact cost.']]},
   {h:'Cancelling',t:'You have 14 days to cancel, counted from the day the box arrives.',ok:'This is what the law says: 14 days, counted from the day the goods arrive.'},
   {h:'Sending it back',t:'It costs £3.20 to post the box back to us.',ok:'The customer can see this cost before she pays.'}]},
 {name:'Giant bath bomb',pic:'bomb1.jpg',alt:'A round yellow and blue bath bomb with a building on the front',n:2,rows:[
   {h:'What you get',t:'A lovely gift for someone special.',
     why:'A customer cannot hold the bath bomb before she buys it, so the page must describe it fully.',
     fix:[['One yellow and blue bath bomb with a building on the front. It weighs 400 grams and smells of lemon.',1],['Our best gift. Everyone loves it!',0,'This praises the bath bomb, but it does not describe it.'],['A very big bath bomb at a very good price.',0,'The customer still does not know how heavy it is or what it smells of.']]},
   {h:'Price',t:'£9.00',ok:'The price is shown before the customer pays.'},
   {h:'Delivery',t:'Free. You pay £9.00 in all.',ok:'The page says that there is nothing extra to pay.'},
   {h:'Cancelling',t:'You have 7 days to cancel, counted from the day the bath bomb arrives.',
     why:'Seven days is too short. The law gives every customer more time than that.',
     fix:[['You have 14 days to cancel, counted from the day the bath bomb arrives.',1],['You have 14 days to cancel, counted from the day you order.',0,'The days are counted from the day the goods arrive. A slow delivery must not use up the time.'],['You have 14 days to cancel, if you give a good reason.',0,'A customer does not have to give a reason.']]},
   {h:'Sending it back',t:'It costs £4.50 to post the bath bomb back to us.',ok:'The customer can see this cost before she pays.'}]},
 {name:'Make your own bath bombs: the kit',pic:'bombs.jpg',alt:'Round bath bombs',n:2,rows:[
   {h:'What you get',t:'Two moulds, three bags of powder, one bottle of oil and a recipe card.',ok:'This is a full description. Customers know exactly what is in the kit.'},
   {h:'Price',t:'£18.00',ok:'The price is shown before the customer pays.'},
   {h:'Delivery',t:'Delivery costs £3.95. You pay £21.95 in all.',ok:'The page shows every cost before the customer pays.'},
   {h:'Cancelling',t:'You can cancel only if the kit is broken.',
     why:'A customer can cancel because she changed her mind. The kit does not have to be broken.',
     fix:[['You have 14 days to cancel. You do not need to give a reason.',1],['You can cancel until we post the kit.',0,'The customer has 14 days after the kit arrives, so she can still cancel once it is posted.'],['You can cancel, but we keep half of your money.',0,'A customer who cancels in time gets a full refund.']]},
   {h:'Sending it back',t:'Ask us what it costs after you have paid.',
     why:'The cost of sending goods back must be on the page before the customer pays.',
     fix:[['It costs £4.20 to post the kit back to us.',1],['It may cost you something to post the kit back.',0,'“Something” is not enough. The customer needs the exact cost.'],['We do not talk about this cost.',0,'The law says that the shop must tell the customer.']]}]}
];

function sim_orderpage(area,finish){
  gmOpen(area,{title:'The Honest Page',icon:'🛒',stages:['Bath bombs','Giant bath bomb','The kit'],lives:4,finish,bot:'👩'});
  let p=0;
  gmBanner('The website has mistakes','Clodagh owns Fizz. Someone typed these three web pages in a hurry, and some of the lines break the law. Can you find each one and put it right before the customers see it?','Open page 1 →',()=>page());

  function page(){
    const P=OP_PAGES[p],slips={};
    gmStage(p);gmMsg('');GM.state='play';
    let left=P.n,cur=null;
    $('gmMain').innerHTML='<div class="gm-q" id="opQ"></div>'+
      '<div class="op-web"><div class="op-bar"><i></i><i></i><i></i><span>fizz-armagh.example/shop</span></div>'+
      '<div class="op-in"><div class="op-side"><img src="img/'+P.pic+'" alt="'+P.alt+'"><b>'+P.name+'</b></div>'+
      '<div class="op-rows">'+P.rows.map((r,k)=>'<button class="op-row" data-k="'+k+'"><span>'+r.h+'</span><em>'+r.t+'</em></button>').join('')+'</div></div></div>'+
      '<div id="opFix"></div><div class="btn-row-sm"><button class="btn btn-ghost" id="opHelp">Stuck? Show me</button></div>';
    const m=$('gmMain');
    ask();
    m.querySelectorAll('.op-row').forEach(b=>b.onclick=()=>tap(b));
    $('opHelp').onclick=()=>{
      if(GM.state==='fix'){
        const b=[...m.querySelectorAll('.op-f')].find(x=>x.dataset.ok==='1');if(b)b.classList.add('fd-look');
        return gmMsg('The line with the gold outline obeys the law. Read it, then click it.','part');
      }
      if(GM.state!=='play')return;
      const k=P.rows.findIndex((r,n)=>r.fix&&!r.done);
      const b=m.querySelector('.op-row[data-k="'+k+'"]');if(b)b.classList.add('fd-look');
      gmMsg('Look at the line with the gold outline. '+P.rows[k].why,'part');
    };
    P.rows.forEach(r=>{r.done=false;});

    function ask(){
      $('opQ').innerHTML='<span class="dd-count">Page '+(p+1)+' of 3</span> '+(left===1?'<b>One</b> line on this page breaks the law. Click it.':'<b>Two</b> lines on this page break the law. Click one of them.');
    }
    function lose(key){
      let out=false;
      if(!slips[key]){slips[key]=1;out=gmLose();}else{sfx('bad');shakeScreen();}
      return out;
    }
    function over(){GM.state='fb';const h=m.querySelector('.btn-row-sm');if(h)h.remove();gmGo('See what happened →',()=>gmEnd(0,FD_LOST[0],FD_LOST[1]));}
    function tap(b){
      if(GM.state!=='play'||b.classList.contains('done'))return;
      const r=P.rows[+b.dataset.k];
      if(!r.fix){
        const out=lose('find');b.classList.add('fine');
        gmMsg('That line obeys the law. '+r.ok,'wrong');
        if(out)over();
        return;
      }
      sfx('hit');GM.state='fix';cur=b;
      b.classList.remove('fd-look');b.classList.add('bad');
      gmMsg('Yes, that line breaks the law. '+r.why,'part');
      $('opQ').innerHTML='<span class="dd-count">Page '+(p+1)+' of 3</span> Now choose the line that puts it right.';
      $('opFix').innerHTML='<div class="op-fixes">'+gmShuffle(r.fix.slice()).map(f=>'<button class="op-f" data-ok="'+f[1]+'" data-w="'+(f[2]||'')+'">'+f[0]+'</button>').join('')+'</div>';
      m.querySelectorAll('.op-f').forEach(x=>x.onclick=()=>fix(x,r));
      ddSee($('opFix'));
    }
    function fix(x,r){
      if(GM.state!=='fix'||x.disabled)return;
      if(x.dataset.ok!=='1'){
        x.disabled=true;const out=lose(r.h);
        gmMsg(x.dataset.w,'wrong');
        if(out)over();
        return;
      }
      sfx('good');r.done=true;left--;
      cur.classList.remove('bad');cur.classList.add('done');cur.querySelector('em').textContent=x.textContent;
      $('opFix').innerHTML='';
      if(left>0){GM.state='play';ask();gmMsg('Right. The page is honest now about that part. There is one more line to find.','correct');return;}
      GM.state='fb';$('opQ').innerHTML='<span class="dd-count">Page '+(p+1)+' of 3</span> This page obeys the law now.';
      m.querySelector('.btn-row-sm').remove();
      gmMsg('Right. A customer can read this page and know what she will get, what she will pay and how she can cancel.','correct');
      gmGo(p<2?'Open page '+(p+2)+' →':'Put the website online →',()=>{p++;p<3?page():gmEnd(gmStars(GM.lives,4),'The website is honest 🎉','An online shop must give a full description, show every cost before the customer pays, and give her 14 days to cancel.');});
    }
  }
}

const ACT={
title:'Fourteen Days',icon:'📦',
intro:'Customers of a small online shop want their money back. Your mission: run the customer desk, put the shop’s web pages right, and answer the exam questions on shopping and banking online.',
topics:'The Consumer Contracts Regulations 2013, e-commerce and online banking',
ranks:['Head of Customer Care','Desk Manager','Desk Helper','New starter: revise and retry'],
next:{href:'activity2.html',label:'Next: Break-In Board'},
teach:[
{teaches:['ccr'],html:`<div class="teach-card"><h3>📦 The law about buying online</h3><p>Online, you cannot hold the goods before you buy. So a law, the <span class="term">Consumer Contracts Regulations 2013</span>, says what the shop must tell you.</p><table class="gm-tbl"><tr><th>The shop must…</th><th>Because…</th></tr><tr><td>give a <b>full description</b> of the goods</td><td>you cannot see or touch them first</td></tr><tr><td>show <b>every cost before you pay</b>: delivery, and sending goods back</td><td>you can only agree to a cost that you know about</td></tr><tr><td>give you <b>14 days to cancel</b>, counted from the day the goods arrive</td><td>you may not like them when you see them</td></tr><tr><td>give you a <b>full refund</b> if you cancel in time</td><td>you get back all the money you paid</td></tr></table><div class="tip-box"><b>Two things to remember.</b> You do not have to give a reason. And a <b>download</b> is different. If you agree that it can start at once, and that you then lose the right to cancel, you cannot cancel it.</div></div>`},
{teaches:['ecommerce','shopadv','shopdis'],html:`<div class="teach-card"><h3>🛒 E-commerce</h3><p><span class="term">E-commerce</span> is buying and selling over the internet. It changes life for the customer and for the business.</p><table class="gm-tbl"><tr><th>Good for the customer</th><th>Bad for the customer</th></tr><tr><td>She can shop at any time, without leaving home.</td><td>She only sees a picture, so the goods may disappoint her.</td></tr><tr><td>She has more choice, and she can compare prices.</td><td>She waits for the goods, and they may come late.</td></tr><tr><td>She can read <b>reviews</b> by other customers, and share her own.</td><td>She may pay for delivery, and sending goods back takes time.</td></tr><tr><td>She can talk to other customers who live far away.</td><td>A false website could steal her money or her card details.</td></tr></table><div class="tip-box"><b>The business gains too.</b> It does not pay for a shop on the high street, and it can sell to customers all over the world.</div></div>`},
{teaches:['bankdis'],html:`<div class="teach-card"><h3>🏦 Online banking</h3><p><span class="term">Online banking</span> means using a website or an app to look after your money. It works at any time, from anywhere, and you can pay a bill in seconds.</p><table class="gm-tbl"><tr><th>A problem for the customer</th><th>What can happen</th></tr><tr><td><b>Fraud</b></td><td>A criminal who tricks her out of her password could take her money.</td></tr><tr><td><b>The technology can fail</b></td><td>The website is down, or she has no internet. So she cannot pay a bill on time.</td></tr><tr><td><b>Nobody to talk to</b></td><td>She cannot speak to a bank worker face to face about a problem.</td></tr></table><div class="tip-box"><b>The bank saves money.</b> It needs fewer branches and fewer staff. Statements on a screen save paper and postage.</div></div>`}
],
rounds:[
{title:'The Customer Desk',teachAt:[0],mode:'sim',sim:'refunddesk',heading:'Refund or no refund?',tip:'Count from the day the goods arrive. The law gives the customer 14 days.',tasks:[]},
{title:'The Honest Page',teachAt:[],mode:'sim',sim:'orderpage',heading:'Make the shop obey the law',tip:'Ask three questions. Does the customer know what she gets? Does she know every cost? Does she have 14 days?',tasks:[]},
{title:'Who Gains?',teachAt:[1,2],variant:'belt',heading:'Shopping and banking online',tip:'Read who the sentence is about. Then decide if it helps that person or causes a problem.',
 choices:[{key:'cus',label:'Good for the customer'},{key:'biz',label:'Good for the business'},{key:'bad',label:'Bad for the customer'}],
 tasks:[
 {type:'classify',text:'Erin buys a birthday present at midnight, in her pyjamas.',answer:'cus',src:'Practice, EL E-commerce',feedback:'An online shop never closes, so the customer can buy at any time.'},
 {type:'classify',text:'Fizz does not pay rent for a shop on the high street.',answer:'biz',src:'Practice, EL E-commerce',feedback:'The business saves the cost of a shop.'},
 {type:'classify',text:'The coat looked red on the website. It is really orange.',answer:'bad',src:'Practice, EL E-commerce',feedback:'The customer only saw a picture, so the goods disappointed her.'},
 {type:'classify',text:'Erin checks the price of one lamp in five shops in ten minutes.',answer:'cus',src:'Practice, EL E-commerce',feedback:'It is quick to compare prices online, so the customer can find a better deal.'},
 {type:'classify',text:'The bank saves a lot of money on rent and wages.',answer:'biz',src:'Practice, EL Online banking',feedback:'The bank has fewer buildings and workers to pay for, so it saves money.'},
 {type:'classify',text:'A present that was due on Friday comes the next Tuesday.',answer:'bad',src:'Practice, EL E-commerce',feedback:'Goods bought online have to be delivered, and they can come late.'},
 {type:'classify',text:'Erin pays her phone bill from a hotel room in Spain.',answer:'cus',src:'Practice, EL Online banking',feedback:'A customer can use online banking from anywhere.'},
 {type:'classify',text:'A small shop in Armagh sells soap to people in Canada.',answer:'biz',src:'Practice, EL E-commerce',feedback:'The business can sell to customers all over the world.'},
 {type:'classify',text:'The bank’s website is down on the day a bill is due.',answer:'bad',src:'Practice, EL Online banking',feedback:'If the website is not working, the customer cannot pay her bill.'},
 {type:'classify',text:'Before she chooses a hairdryer, Erin reads what other buyers say about it.',answer:'cus',src:'Practice, EL E-commerce',feedback:'Reviews help the customer to choose well.'},
 {type:'classify',text:'The bank prints and posts far fewer statements.',answer:'biz',src:'Practice, EL Online banking',feedback:'The bank saves the cost of paper and postage.'},
 {type:'classify',text:'A criminal tricks a customer into typing her bank password on a false website.',answer:'bad',src:'Practice, EL Online banking',feedback:'This is how fraud can happen. The criminal could take her money.'}
 ]},
{title:'Exam Room',heading:'Shopping and banking online',teachAt:[],boss:{icon:'📦',name:'The Parcel Mountain'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',
 pool:[[[PP.cr2018,PP.cr2019,PP.cr2025],2],[[PP.cr2026],1],[[PP.ec2021],1],[[PP.ec2022],1],[[PP.ec2026],1],[[PP.bk2025],1]],tasks:[]}
]
};
