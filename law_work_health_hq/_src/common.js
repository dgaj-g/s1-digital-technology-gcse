/* Shared mini-game kit for the HQ topic activities (Law, Work and Health HQ).
   Uses the engine's helpers only ($, say, sfx, mascot, musBtn, startMusic, stopMusic, shuffle, shakeScreen).
   Nothing here touches the page at load time, so the build's level gate can run it in node. */
let GM=null;
globalThis.simMusicOn=()=>!!(GM&&GM.state!=='end'&&$('gm'));
function gmOpen(area,o){
  if(GM&&GM.timer)clearInterval(GM.timer);
  GM={...o,stage:0,state:'play',lives:o.lives??3,maxLives:o.lives??3};
  area.innerHTML=`<div class="gm" id="gm"><div class="arena-grid"></div><div class="vs-head">${musBtn()}<span class="vs-title">${o.icon} ${o.title}</span>${mascot(o.bot||'🤖')}</div>
<div class="gm-bar"><div class="gm-stages" id="gmStages"></div><div class="gm-lives" id="gmLives" aria-label="Lives"></div></div>
<div id="gmMain"></div><div id="gmMsg" aria-live="polite"></div></div>`;
  gmStage(0);gmLives();startMusic();
}
/* the stages are always shown, and the current one is named */
function gmStage(i){
  GM.stage=i;const s=GM.stages||[];
  $('gmStages').innerHTML=s.length>1?s.map((n,k)=>k===i?`<span class="on">Stage ${k+1} of ${s.length}: ${n}</span>`:`<span class="${k<i?'done':''}">${k<i?'✓ ':''}${n}</span>`).join(''):'';
}
function gmLives(){
  const el=$('gmLives');if(!el)return;
  el.innerHTML=GM.maxLives?`<span class="gm-lab">Lives</span>${'❤️'.repeat(Math.max(0,GM.lives))}${'🖤'.repeat(GM.maxLives-Math.max(0,GM.lives))}`:'';
}
/* lose a life; returns true when none are left */
function gmLose(){GM.lives--;gmLives();sfx('bad');shakeScreen();return GM.lives<=0;}
function gmMsg(html,cls){$('gmMsg').innerHTML=html?`<div class="feedback-box ${cls||''}">${html}</div>`:'';if(html)ddSee($('gmMsg'));}
function gmGo(label,fn,cls){
  $('gmMsg').insertAdjacentHTML('beforeend',`<button class="btn ${cls||'btn-primary'} next-btn" id="goBtn">${label}</button>`);
  $('goBtn').onclick=fn;$('goBtn').focus({preventScroll:true});ddSee($('gmMsg'));
}
function ddSee(el){if(!el||!el.getBoundingClientRect)return;const r=el.getBoundingClientRect(),vh=window.innerHeight||document.documentElement.clientHeight;if(r.bottom>vh-8)window.scrollBy({top:Math.min(r.bottom-vh+14,Math.max(0,r.top-8)),behavior:'smooth'});}
function gmBanner(head,text,btn,fn){
  GM.state='banner';gmMsg('');
  $('gmMain').innerHTML=`<div class="vs-banner"><div class="vs-bh">${head}</div><p>${text}</p><button class="btn btn-primary" id="goBtn">${btn}</button></div>`;
  $('goBtn').onclick=()=>{GM.state='play';fn();};$('goBtn').focus({preventScroll:true});
}
/* finish the mini-game: stars 0 = not passed (the engine asks for another go) */
function gmEnd(st,head,text){
  if(GM.timer)clearInterval(GM.timer);GM.state='end';stopMusic();gmMsg('');
  sfx(st>0?'win':'over');say(st>0?'Done! 🎉':'Oh no! 😬');
  $('gmMain').innerHTML=`<div class="vs-banner"><div class="vs-bh">${head}</div><p>${text}</p><div class="stars-big">${[0,1,2].map(n=>`<span class="${n<st?'on':''}">★</span>`).join('')}</div><button class="btn btn-success" id="goBtn">See level result →</button></div>`;
  const fin=GM.finish;$('goBtn').onclick=()=>{GM=null;fin(st*100,st);};$('goBtn').focus({preventScroll:true});
}
function gmStars(livesLeft,max){return livesLeft>=max?3:livesLeft>=max-1?2:livesLeft>0?1:0;}
/* a countdown bar inside el; calls out() when time runs out */
function gmTimer(el,secs,out){
  if(GM.timer)clearInterval(GM.timer);
  el.innerHTML='<div class="vs-timer"><div></div></div>';const bar=el.querySelector('.vs-timer div');
  const end=Date.now()+secs*1000;
  GM.timer=setInterval(()=>{
    if(!GM){return;}
    const left=end-Date.now();bar.style.width=Math.max(0,left/(secs*10))+'%';bar.classList.toggle('low',left<secs*300);
    if(left<=0){clearInterval(GM.timer);GM.timer=null;out();}
  },100);
}
function gmStop(){if(GM&&GM.timer){clearInterval(GM.timer);GM.timer=null;}}
function gmSel(id,opts,val){return `<select class="gm-sel" id="${id}">${opts.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${v}"${v===val?' selected':''}>${l}</option>`;}).join('')}</select>`;}
function gmShuffle(a){const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;}
/* exam rooms draw a fresh set of real questions each time the page opens: [[pool,n],…] */
/* ---------- HQ kit: one-question helpers shared by the five mini-games ---------- */
const ddFmt=n=>Number(n).toLocaleString('en-GB');
const ddNum=s=>Number(String(s).replace(/[,\s]/g,''));
const ddPick=(a,n)=>gmShuffle(a).slice(0,n);
/* a question answered with one of several buttons. o={q,panel,opts:[{label,ok,why}],why,next,lost:[head,text],after}
   A wrong answer costs a life, shows the reason, marks the right button, and the game moves on. */
function ddAsk(o){
  GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q">${o.q}</div>${o.panel?`<div class="gm-panel">${o.panel}</div>`:''}<div class="mcq-list dd-opts${o.row?' dd-side':''}" id="ddOpts">${o.opts.map((p,i)=>`<button class="mcq-btn" data-i="${i}">${p.label}</button>`).join('')}</div>`;
  if(o.after)o.after();
  const bs=[...$('ddOpts').querySelectorAll('button')];
  bs.forEach(b=>b.onclick=()=>{
    if(GM.state!=='play')return;GM.state='fb';
    const p=o.opts[+b.dataset.i];
    bs.forEach((x,i)=>{x.disabled=true;if(o.opts[i].ok&&x!==b)x.classList.add('missed');});
    if(p.ok){b.classList.add('correct');sfx('good');say(o.yay||'Yes! ✅');gmMsg('Right: '+(p.why||o.why),'correct');return gmGo(o.nextLabel||'Next →',o.next);}
    b.classList.add('wrong');const out=gmLose();say(o.boo||'Not that one ❌');gmMsg([p.why,o.why].filter(Boolean).map(hwCap).join(' '),'wrong');
    if(out)return gmGo('See what happened →',()=>gmEnd(0,o.lost[0],o.lost[1]));
    gmGo(o.nextLabel||'Next →',o.next);
  });
}
/* a question answered by typing a number. o={q,panel,answer,unit,why,next,lost} */
function ddType(o){
  GM.state='play';gmMsg('');
  $('gmMain').innerHTML=`<div class="gm-q">${o.q}</div>${o.panel?`<div class="gm-panel">${o.panel}</div>`:''}<div class="dd-type"><label for="ddIn">Your answer:</label><input id="ddIn" class="dd-in" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="Type a number"><span class="dd-unit">${o.unit}</span><button class="btn btn-primary" id="ddCheck">Check</button></div>`;
  const go=()=>{
    if(GM.state!=='play')return;
    const raw=$('ddIn').value.trim();
    if(!raw||isNaN(ddNum(raw)))return gmMsg('Type a number in the box, then press Check.','part');
    GM.state='fb';$('ddIn').disabled=true;$('ddCheck').disabled=true;
    if(ddNum(raw)===o.answer){$('ddIn').classList.add('ok');sfx('good');say('Yes! ✅');gmMsg('Right: '+o.why,'correct');return gmGo(o.nextLabel||'Next →',o.next);}
    $('ddIn').classList.add('no');const out=gmLose();say('Not quite ❌');gmMsg(`The answer is ${ddFmt(o.answer)} ${o.unit}. ${o.why}`,'wrong');
    if(out)return gmGo('See what happened →',()=>gmEnd(0,o.lost[0],o.lost[1]));
    gmGo(o.nextLabel||'Next →',o.next);
  };
  $('ddCheck').onclick=go;$('ddIn').onkeydown=e=>{if(e.key==='Enter')go();};$('ddIn').focus({preventScroll:true});
}
/* run a list of step functions one after another; each step is called with the function that starts the next */
function ddRun(steps,done){let i=0;const nx=()=>{const s=steps[i++];s?s(nx):done();};nx();}

/* ---------- network diagrams ---------- */
function hwCap(t){return t.replace(/^((?:<[^>]+>)*)([a-z])/,(m,a,b)=>a+b.toUpperCase());}
/* place every item, then check. o={q,items:[{t,to,why}],bins:[{k,label,sub}],next,lost}. Right ones stay, wrong ones come back and cost one life. */
/* a device name in the middle of a sentence: lower case, but names such as Wi-Fi, Bluetooth and LAN keep their capitals */
function hwLow(t){return /^(Wi-Fi|Bluetooth|4G|5G|LAN|WAN|NIC|IoT|World|[A-Z]{2})/.test(t)?t:t[0].toLowerCase()+t.slice(1);}
function hwPlace(o){
  GM.state='play';gmMsg('');
  const items=gmShuffle(o.items.map(x=>({...x,at:null,ok:false})));let sel=null;
  const draw=()=>{
    const left=items.filter(x=>!x.at);
    $('gmMain').innerHTML=`<div class="gm-q">${o.q}<span class="hw-how">Click a card, then click its box. When every card is placed, press Check.</span></div><div class="hw-tray">${left.map(x=>`<button class="hw-tile${x===sel?' sel':''}" data-n="${items.indexOf(x)}">${x.t}</button>`).join('')||'<span class="hw-none">Everything is placed. Press Check.</span>'}</div>
<div class="hw-bins">${o.bins.map(b=>`<div class="hw-bin" data-k="${b.k}" role="button" tabindex="0"><b>${b.label}</b><span>${b.sub}</span>${items.filter(x=>x.at===b.k).map(x=>`<button class="hw-tile in${x.ok?' ok':''}" data-n="${items.indexOf(x)}"${x.ok?' disabled':''}>${x.t}</button>`).join('')}</div>`).join('')}</div>
<div class="btn-row-sm"><button class="btn btn-success" id="hwCheck"${left.length?' disabled':''}>Check</button></div>`;
    document.querySelectorAll('.hw-tile').forEach(b=>b.onclick=e=>{e.stopPropagation();if(GM.state!=='play')return;const x=items[+b.dataset.n];if(x.ok)return;if(x.at&&sel){const k=x.at;sel.at=k;sel=null;return draw();}x.at=null;sel=sel===x?null:x;draw();});
    document.querySelectorAll('.hw-bin').forEach(b=>{const put=()=>{if(GM.state!=='play')return;if(!sel)return gmMsg('Click a card first, then click its box.','part');sel.at=b.dataset.k;sel=null;gmMsg('');sfx('tick');draw();};b.onclick=put;b.onkeydown=e=>{if(e.target===b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();put();}};});
    $('hwCheck').onclick=()=>{
      const bad=items.filter(x=>x.at!==x.to);items.forEach(x=>{x.ok=x.at===x.to;});
      if(!bad.length){GM.state='fb';sfx('good');say('All in the right place! ✅');draw();GM.state='fb';$('hwCheck').remove();gmMsg('Right: '+(o.done||'everything is in the correct place.'),'correct');return gmGo(o.nextLabel||'Next →',o.next);}
      const out=gmLose();bad.forEach(x=>{x.at=null;});say('Some of those need to move.');draw();
      gmMsg(`${bad.length===1?'One thing is':bad.length+' things are'} in the wrong place. ${bad.map(x=>`<b>${x.t}</b>: ${x.hint}`).join(' ')}`,'wrong');
      if(out){GM.state='fb';$('hwCheck').remove();gmGo('See what happened →',()=>gmEnd(0,o.lost[0],o.lost[1]));}
    };
  };
  draw();
}
/* a plain network diagram: nodes are buttons laid over straight cables. w and h are the drawing's own size */
function nkMap(o){
  const at={};o.nodes.forEach(n=>at[n.id]=n);
  const pt=p=>typeof p==='string'?at[p]:{x:p[0],y:p[1]};
  const line=(l,i)=>{const a=pt(l.a),b=pt(l.b);return `<line data-l="${i}" class="nk-l ${l.cls||''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;};
  const arrow=l=>{if(!l.arrow)return '';const a=pt(l.a),b=pt(l.b),x=(a.x+b.x)/2,y=(a.y+b.y)/2,d=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;return `<path class="nk-ar" transform="translate(${x} ${y}) rotate(${d})" d="M-7,-7 L8,0 L-7,7 Z"/>`;};
  const tag=l=>{if(!l.label)return '';const a=pt(l.a),b=pt(l.b),f=l.f||.5;return `<span class="nk-tag ${l.cls||''}" style="left:${(a.x+(b.x-a.x)*f)/o.w*100}%;top:${(a.y+(b.y-a.y)*f)/o.h*100}%">${l.label}</span>`;};
  return `<div class="nk-map" style="aspect-ratio:${o.w}/${o.h}"><svg viewBox="0 0 ${o.w} ${o.h}" aria-hidden="true">${o.links.map(line).join('')}${o.links.map(arrow).join('')}</svg>${o.links.map(tag).join('')}${o.nodes.map(n=>`<button class="nk-node ${n.cls||''}" data-n="${n.id}" style="left:${n.x/o.w*100}%;top:${n.y/o.h*100}%"${n.off?' disabled':''}>${n.html}</button>`).join('')}</div>`;
}
