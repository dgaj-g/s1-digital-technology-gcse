/* ---- level 1: a browser to work with ---- */
const AB_LOST=['Aoife closes the browser','Read the lessons about HTTP and HTTPS again, then have another go.'];
const AB_PAGES={dresses:{ic:'👗',t:'Dresses',b:'Hire a dress for your school formal. 48 dresses to choose from.'},sizes:{ic:'📏',t:'Size guide',b:'Measure your waist and your height, then find your size.'},hours:{ic:'🕙',t:'Opening hours',b:'Monday to Saturday, 10 am to 5 pm.'}};
const AB_GO=[{page:'dresses',q:'Aoife wants to look at the dresses. Type the name of the page she needs, then press Go.'},
 {page:'hours',q:'Aoife wants to know when the shop is open. Type the name of the page she needs, then press Go.'},
 {page:'sale',q:'A friend tells Aoife to open a page called <b>sale</b>. Type it, press Go and see what happens.'}];
function abWin(addr,body,o){o=o||{};
  return `<div class="ab-win"><div class="ab-bar"><span class="ab-dots"><i></i><i></i><i></i></span><div class="ab-addr">${o.lock?'<span class="ab-lock">🔒</span>':''}${addr}</div>${o.go||''}</div><div class="ab-page" id="abPage">${body}</div></div>`;}
const ab404=p=>`<div class="ab-404"><b>404</b><span>File Not Found</span><small>There is no page called “${p}” on this web server.</small></div>`;
function sim_browser(area,finish){
  gmOpen(area,{title:'Aoife Online',icon:'🌐',stages:['Open the page','Safe or not?','HTTP or HTTPS'],lives:4,finish,bot:'👩'});
  gmBanner('Aoife needs a dress','Aoife has opened her browser to find a dress for her formal. She needs the right pages, and she must not give her card number to a criminal. Can you work the browser for her?','Open the browser →',()=>abGo(0));
}
function abGo(n){
  const j=AB_GO[n],ghost=j.page==='sale';let slip=false;gmStage(0);gmMsg('');GM.state='play';
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Page ${n+1} of ${AB_GO.length}</span> ${j.q}</div>
   <div class="ab-two">${abWin('<span class="ab-proto">http://</span>twirl.example/<input id="abIn" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Name of the page">','<p class="ab-blank">The page will open here.</p>',{go:'<button class="btn btn-success ab-gobtn" id="abBtn">Go</button>'})}
   <div class="ab-srv" id="abSrv"><b>🖥️ Twirl’s web server</b><small>The pages it holds:</small>${Object.keys(AB_PAGES).map(k=>`<div class="ab-file" data-p="${k}">${AB_PAGES[k].ic} ${k}</div>`).join('')}<button class="btn btn-ghost ab-help" id="abHelp">Stuck? Show me</button></div><div class="ab-chip" id="abChip"></div></div>`;
  const inp=$('abIn');inp.focus({preventScroll:true});
  const chip=(t,cls)=>{const c=$('abChip');if(!c)return;c.className='ab-chip';void c.offsetWidth;c.textContent=t;c.classList.add(cls);};
  const go=()=>{
    if(GM.state!=='play')return;const v=inp.value.trim().toLowerCase().replace(/^\/+|\/+$/g,'').replace(/[^a-z0-9 -]/g,'');
    if(!v){gmMsg('Type the name of a page after twirl.example/ first.','part');inp.focus();return;}
    GM.state='run';gmMsg('');inp.disabled=$('abBtn').disabled=$('abHelp').disabled=true;const P=AB_PAGES[v];
    $('abPage').innerHTML='<p class="ab-blank">Asking the web server for the page…</p>';chip(`Please send: ${v}`,'ask');sfx('tick');
    setTimeout(()=>{if(!$('abPage')||!inp.isConnected)return;const f=$('abSrv').querySelector(`[data-p="${v}"]`);if(f)f.classList.add('hit');chip(P?`${P.ic} ${v}`:'404','back');
      setTimeout(()=>{if(!inp.isConnected)return;$('abChip').className='ab-chip';
        $('abPage').innerHTML=P?`<div class="ab-shop"><span>${P.ic}</span><div><b>${P.t}</b><p>${P.b}</p></div></div>`:ab404(v);
        if(v===j.page){GM.state='fb';
          if(ghost){sfx('hit');gmMsg('The web server answered, but it could not send the page.','part');return gmGo('Work out why →',abWhy);}
          sfx('good');gmMsg(`Right. HTTP carried Aoife’s request to the web server, and carried the <b>${v}</b> page back to her browser.`,'correct');
          return gmGo('Next page →',()=>abGo(n+1));}
        let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
        gmMsg(P?`That page opened, but it is not the one Aoife needs. Look at the pages on the web server again.`:`The web server has no page called “${v}”. Check the spelling against the list of pages.`,'wrong');
        if(out)return gmGo('See what happened →',()=>gmEnd(0,AB_LOST[0],AB_LOST[1]));
        GM.state='play';inp.disabled=$('abBtn').disabled=$('abHelp').disabled=false;inp.select();inp.focus({preventScroll:true});
      },950);},950);
  };
  $('abBtn').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go();}};
  $('abHelp').onclick=()=>{if(GM.state!=='play')return;const f=$('abSrv').querySelector(`[data-p="${j.page}"]`);if(f)f.classList.add('hit');
    gmMsg(ghost?'Click in the address bar after <b>twirl.example/</b>, type <b>sale</b>, then press Go.':`The page she needs is marked in green. Click in the address bar after <b>twirl.example/</b>, type <b>${j.page}</b>, then press Go.`,'part');inp.focus({preventScroll:true});};
}
function abWhy(){
  gmStage(0);ddAsk({q:'Why did Aoife see “404 File Not Found”?',panel:abWin('<span class="ab-proto">http://</span>twirl.example/sale',ab404('sale')),
   opts:[{label:'The web server does not have that page',ok:1},{label:'Aoife’s laptop is not connected to the Internet',ok:0,why:'The laptop is connected, because the web server sent an answer back.'},{label:'A criminal has hacked the web server',ok:0,why:'Nobody has broken in. The web server is working normally.'}],
   why:'The web server was found, but the page Aoife asked for is not on it.',lost:AB_LOST,nextLabel:'Next: is it safe? →',
   next:()=>gmBanner('Now watch the address bar','Aoife moves on to other websites. A criminal is copying everything that she sends. Look at each address. Should she carry on or stop?','Look at the first website →',()=>abSafe(0))});
}
const AB_SITES=[
 {lock:1,p:'https://',a:'twirl.example/pay',t:'Pay for your dress',f:['Card number','5281 0047'],q:'Aoife is about to type her card number.',ok:1,see:'x9$Kf2!vQ',y:'The address starts with https://, so the card number is encrypted before it is sent.',n:'She could have paid here. The address starts with https://, so the card number is encrypted before it is sent.'},
 {p:'http://',a:'cheapgowns.example/pay',t:'Pay here 🔒 100% safe',f:['Card number','5281 0047'],q:'Aoife has found a cheaper dress. She is about to type her card number.',ok:0,see:'5281 0047',y:'The address starts with http://, so nothing is encrypted. The padlock is only a picture on the page. It is not in the address bar.',n:'The criminal can read her card number. The address starts with http://, and the padlock is only a picture on the page.'},
 {p:'http://',a:'dressguide.example/sizes',t:'How to measure your waist',b:'Use a soft tape measure. Keep it level all the way round.',q:'Aoife is reading about dress sizes. She does not have to type anything.',ok:1,see:'How to measure your waist',y:'The page is not encrypted, but Aoife sends nothing private. HTTP is fine for a page that she only reads.',n:'She could have carried on. The page is not encrypted, but she sends nothing private by reading it.'},
 {p:'http://',a:'formaltickets.example/login',t:'Log in to see your tickets',f:['Password','Rk7!mTq4'],q:'Aoife is about to type her password.',ok:0,see:'Rk7!mTq4',y:'The address starts with http://, so her password would be sent without being encrypted.',n:'The criminal can read her password. The address starts with http://, so it was sent without being encrypted.'}];
function abSafe(i){
  const d=AB_SITES[i],last=i===AB_SITES.length-1;gmStage(1);gmMsg('');GM.state='play';
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Website ${i+1} of ${AB_SITES.length}</span> ${d.q} Should she carry on or stop?</div>
   ${abWin(`<span class="ab-proto">${d.p}</span>${d.a}`,`<div class="ab-form"><b>${d.t}</b>${d.f?`<label>${d.f[0]}<span class="ab-field" id="abField"></span></label>`:`<p>${d.b}</p>`}</div>`,{lock:d.lock})}
   <div class="ab-tap" id="abTap"></div>
   <div class="btn-row-sm sw-btns"><button class="btn btn-success" id="abYes">✅ Carry on</button><button class="btn btn-primary sw-no" id="abNo">✋ Stop</button></div>`;
  const pick=y=>{
    if(GM.state!=='play')return;GM.state='fb';document.removeEventListener('keydown',key);$('abYes').disabled=$('abNo').disabled=true;
    const right=!!y===!!d.ok;let out=false;
    if(y&&d.f)$('abField').textContent=d.f[1];
    $('abTap').innerHTML=`🕵️ ${y?'The criminal sees':d.f?'The criminal would have seen':'The criminal would only have seen'}: <code class="${d.ok?'':'bad'}">${d.see}</code>`;
    if(right){sfx('good');gmMsg('Right. '+d.y,'correct');}else{out=gmLose();gmMsg(d.n,'wrong');}
    if(out)return gmGo('See what happened →',()=>gmEnd(0,AB_LOST[0],AB_LOST[1]));
    gmGo(last?'Last part: HTTP or HTTPS →':'Next website →',()=>last?abAsk(0):abSafe(i+1));
  };
  const key=e=>{if(!$('abYes')){document.removeEventListener('keydown',key);return;}if(e.key==='1')pick(1);if(e.key==='2')pick(0);};
  document.addEventListener('keydown',key);$('abYes').onclick=()=>pick(1);$('abNo').onclick=()=>pick(0);
}
const AB_ASK=[
 {q:'What does HTTPS do that HTTP does not do?',opts:[{label:'It encrypts the data before it is sent',ok:1},{label:'It removes viruses from the web page',ok:0,why:'Antivirus software removes viruses. HTTPS protects data while it is being sent.'},{label:'It makes the web page open faster',ok:0,why:'HTTPS is about keeping data private. It is not about speed.'}],why:'The S stands for Secure. HTTPS encrypts the data, so it is meaningless to anybody who copies it.'},
 {q:'Which of these websites must use HTTPS?',opts:[{label:'An online bank, where customers log in',ok:1},{label:'A page that shows the bus times',ok:0,why:'People only read the bus times. They send nothing private.'},{label:'A page of cake recipes',ok:0,why:'People only read the recipes. They send nothing private.'}],why:'Customers send passwords and bank details, so the data must be encrypted.'},
 {q:'Where should Aoife look to check that a website uses HTTPS?',opts:[{label:'The address bar at the top of the browser',ok:1},{label:'The pictures on the web page',ok:0,why:'Anybody can put a picture of a padlock on a page.'},{label:'The price of the dresses',ok:0,why:'A price says nothing about how the data is sent.'}],why:'The address starts with https:// and the browser may show a padlock beside it.'}];
function abAsk(i){
  gmStage(2);const d=AB_ASK[i],last=i===AB_ASK.length-1;
  ddAsk({q:`<span class="dd-count">Question ${i+1} of ${AB_ASK.length}</span> ${d.q}`,opts:gmShuffle(d.opts),why:d.why,lost:AB_LOST,nextLabel:last?'Finish →':'Next question →',
   next:()=>last?gmEnd(gmStars(GM.lives,4),'Aoife has her dress 🎉','HTTP brings web pages to a browser. HTTPS does the same job, but it encrypts the data so that private details stay private.'):abAsk(i+1)});
}

/* ---- level 2: two computers agree their rules, then files move ---- */
const AR_LOST=['The dresses never arrived','Read the lessons about protocols and FTP again, then have another go.'];
const AR_RULES=[{k:'date',t:'How is the date written?',o:[['day','Day first'],['month','Month first']]},
 {k:'gap',t:'What goes between the parts?',o:[['-','A dash -'],['*','A star *']]},
 {k:'end',t:'What is the last word?',o:[['DONE','DONE'],['OVER','OVER']]}];
function sim_rules(area,finish){
  gmOpen(area,{title:'Same Rules',icon:'🤝',stages:['Agree the rules','Move the files','Choose the protocol'],lives:4,finish,bot:'👩‍💼'});
  gmBanner('A message nobody understood','Twirl needs 30 dresses from a supplier on 5 March. The supplier’s computer follows different rules, so it cannot understand Twirl’s message. Can you find its rules and make Twirl’s computer follow them?','Find the rules →',arSet);
}
function arSet(){
  gmStage(0);gmMsg('');GM.state='play';const pick={};let slip=false;
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">Order 30 dresses for 5 March 2027</span> This is the last message from the supplier’s computer. It was about 12 dresses. Use it to work out the supplier’s three rules.</div>
   <div class="ar-msg"><small>🏭 From the supplier’s computer</small><code id="arClue"><i data-k="date">03/25/27</i> <i data-k="gap">*</i> 12 DRESSES <i data-k="gap">*</i> <i data-k="end">OVER</i></code></div>
   <div class="ar-rules">${AR_RULES.map(r=>`<div class="sw-box ar-box" data-r="${r.k}"><b>${r.t}</b><div>${r.o.map(([v,t])=>`<button class="sw-opt" data-k="${r.k}" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div></div>`).join('')}</div>
   <div class="ar-msg ar-ours"><small>👗 Twirl’s message</small><code id="arOut"></code></div>
   <div class="btn-row-sm"><button class="btn btn-success" id="arSend" disabled>► Send the message</button><button class="btn btn-ghost" id="arHelp">Stuck? Show me</button></div><div id="arRead"></div>`;
  const draw=()=>{$('arOut').textContent=`${pick.date?(pick.date==='day'?'05/03/27':'03/05/27'):'??/??/27'} ${pick.gap||'?'} 30 DRESSES ${pick.gap||'?'} ${pick.end||'????'}`;$('arSend').disabled=!(pick.date&&pick.gap&&pick.end);};
  draw();
  $('gmMain').querySelectorAll('.sw-opt').forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;pick[b.dataset.k]=b.dataset.v;sfx('tick');
    $('gmMain').querySelectorAll(`.sw-opt[data-k="${b.dataset.k}"]`).forEach(x=>{const s=x===b;x.classList.toggle('on',s);x.setAttribute('aria-pressed',s);});draw();});
  let h=0;const HELP=[['date','Look at <b>03/25/27</b>. There is no month 25, so 25 must be the day. Which comes first, the day or the month?'],['gap','Look at the mark between the date and the number of dresses.'],['end','Look at the last word of the supplier’s message.']];
  $('arHelp').onclick=()=>{if(GM.state!=='play')return;let x=HELP.findIndex(([k])=>!pick[k]);if(x<0)x=h++%3;const [k,t]=HELP[x];
    $('arClue').querySelectorAll('i').forEach(e=>e.classList.toggle('hit',e.dataset.k===k));gmMsg(t,'part');};
  $('arSend').onclick=()=>{
    if(GM.state!=='play')return;const d=pick.date==='month',g=pick.gap==='*',e=pick.end==='OVER',ok=d&&g&&e;
    const row=(y,a,b)=>`<li class="${y?'ok':'no'}">${y?'✅':'❌'} ${y?a:b}</li>`;
    $('arRead').innerHTML=`<div class="ar-read"><b>What the supplier’s computer understood</b><ul>${row(d,'Delivery date: 5 March 2027','Delivery date: 3 May 2027. The dresses would be two months late.')}${row(g,'Order: 30 dresses','Order: cannot be read. It expected a different mark between the parts.')}${row(e,'The message has ended','It is still waiting for the word that ends the message.')}</ul></div>`;
    if(ok){GM.state='fb';$('arSend').disabled=$('arHelp').disabled=true;sfx('good');gmMsg('The supplier’s computer understood everything, because both computers follow the same rules. A set of rules like this is called a <b>protocol</b>.','correct');return gmGo('One question about that →',arWhy);}
    let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
    gmMsg('Look at the lines with a cross. Change those rules, then send the message again.','wrong');ddSee($('arRead'));
    if(out)gmGo('See what happened →',()=>gmEnd(0,AR_LOST[0],AR_LOST[1]));
  };
}
function arWhy(){
  gmStage(0);ddAsk({q:'The two computers were made by different companies. Why can they communicate now?',
   opts:[{label:'They both follow the same set of rules',ok:1},{label:'They are both connected to the same printer',ok:0,why:'A printer has nothing to do with it. They needed the same rules.'},{label:'They both have antivirus software',ok:0,why:'Antivirus software finds malware. It does not help two computers to understand each other.'}],
   why:'A protocol is a set of rules that lets two computers communicate, whoever made them.',lost:AR_LOST,nextLabel:'Next: move the files →',
   next:()=>gmBanner('The photos are in the wrong place','Niamh has taken photos of the new dresses, but only her laptop has them. Twirl shares files on a file server, using FTP. Can you move each file to the person who needs it?','Move the first file →',()=>afJob(0))});
}
const AF=[
 {who:'Niamh',ic:'👩🏻',q:'Put Niamh’s new dress photos on the file server, so that everybody at Twirl can get them.',mine:['📷 dress photos','🏖️ holiday photo'],srv:['📄 price list'],side:'mine',f:0,
  wrong:{'mine1':'That is Niamh’s own holiday photo. Now everybody at Twirl can copy it.','srv0':'That file is already on the file server. Niamh’s photos are on her laptop.'},done:'Right. Niamh <b>uploaded</b> the photos. Uploading sends a file to the file server.'},
 {who:'Cara',ic:'👩🏽',q:'Cara wants to look at the new dress photos on her laptop. Get them for her.',mine:['📄 order list'],srv:['📷 dress photos','📄 price list'],side:'srv',f:0,
  wrong:{'mine0':'That is Cara’s order list. She needs the dress photos, which are on the file server.','srv1':'That is the price list. She needs the dress photos.'},done:'Right. Cara <b>downloaded</b> the photos. Downloading copies a file from the file server to her laptop.'},
 {who:'Cara',ic:'👩🏽',q:'Cara has changed the price list on her laptop. Put her new price list on the file server.',mine:['📷 dress photos','📄 price list <small>changed today</small>'],srv:['📷 dress photos','📄 price list <small>from last month</small>'],side:'mine',f:1,
  wrong:{'srv1':'The old price list would replace Cara’s new one, and her changes would be lost. Her new price list is on her laptop.','mine0':'The dress photos are on the file server already. Move the price list that she changed today.','srv0':'Cara has the dress photos already. Move the price list that she changed today.'},done:'Right. Cara <b>uploaded</b> the new price list, and it replaced the old one on the file server.'}];
function afJob(n){
  const j=AF[n],up=j.side==='mine',last=n===AF.length-1;let sel=null,slip=false;gmStage(1);gmMsg('');GM.state='play';
  const list=(side,a)=>a.map((t,x)=>`<button class="sw-opt af-file" data-s="${side}" data-x="${x}" aria-pressed="false">${t}</button>`).join('');
  $('gmMain').innerHTML=`<div class="gm-q"><span class="dd-count">File ${n+1} of ${AF.length}</span> ${j.q}</div>
   <p class="af-how">Click a file. Then click <b>Upload</b> or <b>Download</b>.</p>
   <div class="af-grid"><div class="sw-box"><b>${j.ic} ${j.who}’s laptop</b><div id="afMine">${list('mine',j.mine)}</div></div>
   <div class="af-mid"><small>FTP</small><button class="btn btn-primary" id="afUp" disabled>Upload →</button><button class="btn btn-primary" id="afDown" disabled>← Download</button><button class="btn btn-ghost" id="afHelp">Stuck? Show me</button></div>
   <div class="sw-box"><b>🗄️ Twirl’s file server</b><div id="afSrv">${list('srv',j.srv)}</div></div></div>`;
  const files=()=>$('gmMain').querySelectorAll('.af-file');
  files().forEach(b=>b.onclick=()=>{if(GM.state!=='play')return;sel=b;sfx('tick');gmMsg('');files().forEach(x=>{x.classList.toggle('on',x===b);x.classList.remove('hit');x.setAttribute('aria-pressed',x===b);});$('afUp').disabled=$('afDown').disabled=false;});
  const move=u=>{
    if(GM.state!=='play'||!sel)return;const s=sel.dataset.s,x=+sel.dataset.x,file=s===j.side&&x===j.f;
    if(file&&u===up){GM.state='fb';$('afUp').disabled=$('afDown').disabled=$('afHelp').disabled=true;
      const to=$(up?'afSrv':'afMine'),c=sel.cloneNode(true);c.className='sw-opt af-file af-new '+(up?'fromL':'fromR');
      const old=n===2?to.querySelector('[data-x="1"]'):null;if(old)old.remove();to.appendChild(c);sfx('good');gmMsg(j.done,'correct');
      return gmGo(last?'Last part: choose the protocol →':'Move the next file →',()=>last?arAsk(0):afJob(n+1));}
    let out=false;if(!slip){slip=true;out=gmLose();}else{sfx('bad');shakeScreen();}
    gmMsg(file?(up?'Download copies a file from the file server to a laptop. This file has to go the other way.':'Upload sends a file from a laptop to the file server. This file has to go the other way.'):j.wrong[s+x],'wrong');
    if(out)gmGo('See what happened →',()=>gmEnd(0,AR_LOST[0],AR_LOST[1]));
  };
  $('afUp').onclick=()=>move(true);$('afDown').onclick=()=>move(false);
  $('afHelp').onclick=()=>{if(GM.state!=='play')return;files().forEach(x=>x.classList.toggle('hit',x.dataset.s===j.side&&+x.dataset.x===j.f));
    gmMsg(up?'The file is marked in green. It is on the laptop and has to go <b>up</b> to the file server.':'The file is marked in green. It is on the file server and has to come <b>down</b> to the laptop.','part');};
}
const AR_ASK=[
 {q:'Customers open Twirl’s web page of opening hours. Which protocol moves web pages?',opts:[{label:'HTTP',ok:1},{label:'FTP',ok:0,why:'FTP sends and receives files. It does not show web pages in a browser.'}],why:'HTTP is the protocol that the World Wide Web uses to move web pages.'},
 {q:'Customers type their card numbers on the payment page. Which protocol should that page use?',opts:[{label:'HTTP',ok:0,why:'HTTP does not encrypt the card numbers. A criminal could read them.'},{label:'HTTPS',ok:1},{label:'FTP',ok:0,why:'FTP sends and receives files. It is not used for a payment page.'}],why:'HTTPS encrypts the card numbers before they are sent.'},
 {q:'Niamh has 60 more photos to send to the file server. Which protocol should she use?',opts:[{label:'HTTP',ok:0,why:'HTTP moves web pages. Niamh is sending files to a file server.'},{label:'HTTPS',ok:0,why:'HTTPS moves web pages and encrypts them. Niamh is sending files to a file server.'},{label:'FTP',ok:1}],why:'FTP is the set of rules for sending and receiving files.'}];
function arAsk(i){
  gmStage(2);const d=AR_ASK[i],last=i===AR_ASK.length-1;
  ddAsk({q:`<span class="dd-count">Question ${i+1} of ${AR_ASK.length}</span> ${d.q}`,row:true,opts:d.opts,why:d.why,lost:AR_LOST,nextLabel:last?'Finish →':'Next question →',
   next:()=>last?gmEnd(gmStars(GM.lives,4),'Every file is where it should be 🎉','A protocol is a set of rules that lets two computers communicate. HTTP moves web pages, HTTPS encrypts them and FTP moves files.'):arAsk(i+1)});
}
const ACT={
title:'Address Bar',icon:'🌐',
intro:'Twirl’s website is busy. Pages have to open, card numbers have to stay private, and files have to reach the right person. Your mission: work the browser and the file server, and choose the right protocol every time.',
topics:'Protocols: HTTP, HTTPS and FTP',
ranks:['Head of Twirl Online','Website Manager','Website Helper','New starter: revise and retry'],
next:{href:'index.html',label:'Back to all activities'},
teach:[
{teaches:['http'],html:`<div class="teach-card"><h3>🌐 HTTP moves web pages</h3><p><span class="term">HTTP</span> stands for Hypertext Transfer Protocol. The World Wide Web uses it to move web pages.</p><p>Your browser asks a web server for a page. The web server sends the page back. If the server does not have that page, you see <b>404 File Not Found</b>.</p><div class="tip-box">Exam focus: HTTP is used to transfer web pages.</div></div>`},
{teaches:['https'],html:`<div class="teach-card"><h3>🔒 HTTPS keeps data private</h3><p>The S in <span class="term">HTTPS</span> stands for Secure. HTTPS moves web pages too, but it encrypts the data first.</p><table class="gm-tbl"><tr><th>Address</th><th>What a criminal sees if the card number is copied</th></tr><tr><td>http://</td><td>5281 0047</td></tr><tr><td>https://</td><td>x9$Kf2!vQ</td></tr></table><p>Look in the address bar for https:// or a padlock before you type anything private.</p><div class="tip-box">Exam focus: HTTPS is used for private data, for example online banking and shopping. The data is meaningless if it is intercepted.</div></div>`},
{teaches:['protocol'],html:`<div class="teach-card"><h3>🤝 A protocol is a set of rules</h3><p>A <span class="term">protocol</span> is a set of rules that lets two computers communicate.</p><p>One computer reads 05/03/27 as 5 March. Another reads it as May 3. They must follow the same rule, or the message goes wrong.</p><div class="tip-box">Exam focus: say <b>set of rules</b>, then say what the rules are for: sending data between computers.</div></div>`},
{teaches:['ftp'],html:`<div class="teach-card"><h3>🗄️ FTP moves files</h3><p><span class="term">FTP</span> stands for File Transfer Protocol. It is the set of rules for sending and receiving files over the Internet.</p><table class="gm-tbl"><tr><th>Word</th><th>Meaning</th></tr><tr><td>File server</td><td>A computer that stores files so that other computers can use them</td></tr><tr><td>Upload</td><td>Send a file to the file server</td></tr><tr><td>Download</td><td>Copy a file from the file server to your computer</td></tr></table><div class="tip-box">Exam focus: HTTP moves web pages to look at. FTP moves files to keep.</div></div>`}],
rounds:[
{title:'Aoife Online',teachAt:[0,1],mode:'sim',sim:'browser',heading:'Work the browser and keep Aoife’s details private',tip:'Look at the start of the address. https:// means that the data is encrypted.',tasks:[]},
{title:'Same Rules',teachAt:[2,3],mode:'sim',sim:'rules',heading:'Make two computers understand each other, then move the files',tip:'Upload sends a file to the file server. Download copies a file from it.',tasks:[]},
{title:'Which Protocol?',teachAt:[],variant:'pop',heading:'Is it HTTP, HTTPS or FTP?',tip:'HTTP moves web pages. HTTPS encrypts them. FTP moves files.',choices:[{key:'h',label:'HTTP'},{key:'s',label:'HTTPS'},{key:'f',label:'FTP'}],tasks:[
{type:'classify',text:'Moves web pages but does not encrypt them',answer:'h',src:'Practice, CY HTTP',feedback:'HTTP moves web pages. HTTPS is the one that encrypts them.'},
{type:'classify',text:'Stands for Hypertext Transfer Protocol',answer:'h',src:'Practice, CY HTTP',feedback:'The four letters are H, T, T and P. There is no S for Secure.'},
{type:'classify',text:'Fine for reading opening hours, but not for typing a card number',answer:'h',src:'Practice, CY HTTP',feedback:'HTTP does not encrypt data, so it is only fine when nothing private is sent.'},
{type:'classify',text:'Opens a web page, but the address has no S and no padlock',answer:'h',src:'Practice, CY HTTP',feedback:'With no S and no padlock, the page is using HTTP.'},
{type:'classify',text:'Encrypts a card number before it is sent',answer:'s',src:'Practice, CY HTTPS',feedback:'HTTPS encrypts data, so a criminal cannot read the card number.'},
{type:'classify',text:'Shows a padlock in the address bar',answer:'s',src:'Practice, CY HTTPS',feedback:'A padlock in the address bar is a sign of HTTPS.'},
{type:'classify',text:'Used when customers log in to an online bank',answer:'s',src:'Practice, CY HTTPS',feedback:'Bank details are private, so the data must be encrypted.'},
{type:'classify',text:'Its last letter stands for Secure',answer:'s',src:'Practice, CY HTTPS',feedback:'The S in HTTPS stands for Secure.'},
{type:'classify',text:'Uploads new photos to a file server',answer:'f',src:'Practice, CY FTP',feedback:'FTP sends and receives files. Uploading sends a file to the file server.'},
{type:'classify',text:'Downloads a price list from a file server',answer:'f',src:'Practice, CY FTP',feedback:'FTP sends and receives files. Downloading copies a file from the file server.'},
{type:'classify',text:'Stands for File Transfer Protocol',answer:'f',src:'Practice, CY FTP',feedback:'F is for File, T is for Transfer and P is for Protocol.'},
{type:'classify',text:'The set of rules for sending and receiving files',answer:'f',src:'Practice, CY FTP',feedback:'FTP moves files. HTTP and HTTPS move web pages.'}]},
{title:'Exam Room',heading:'Real CCEA exam questions',teachAt:[],boss:{icon:'👻',name:'The 404 Ghost'},tip:'These are real questions from past papers. Read how many answers are wanted before you choose.',pool:[[[PP.hs2018,PP.hs2021],1],[[PP.pt2018],1],[[PP.ft2021,PP.ft2022],1],[[PP.pr2021,PP.pr2022,PP.pr2023],1],[[PP.hs2022],1],[[PP.hs2023,PP.hs2024],1],[[PP.ww2025],1],[[PP.pr2025,PP.pr2026],1]],tasks:[]}
]};
