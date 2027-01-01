import re,pathlib
p=pathlib.Path(__file__).resolve().parent.parent/'index.html'
src=(p.parent.parent/'digital_data_hq/index.html').read_text()
C=[('📦','Fourteen Days','Run the customer desk at an online shop. Work out who can send a box back for a refund, and find the cost that the shop is hiding.',['Online shopping','14 days','Full refund']),
('🕵️','Break-In Board','Six cases are pinned to the board. Decide which law was broken, and find the fact that proves it.',['Computer Misuse Act','Copyright','Licences','Social media']),
('📒','Little Record Book','A riding school keeps a record about Ruth, and it is full of mistakes. Put it right, then find out who knows where Katie went on Saturday.',['Data Protection Act','Personal data','GPS']),
('🤖','New Shift','A robot starts work at a biscuit factory. Decide who does what now, then plan a better week for a worker who drives for two hours to the office.',['Job displacement','Upskilling','Teleworking','Training']),
('🪑','Set the Desk','Change a desk until it fits the person who works at it. Then inspect an office and find four things that could hurt somebody.',['RSI','Eye strain','Back strain','Safe desk'])]
cards='\n'.join(f'''<a class="card" href="activity{i}.html">
<div class="card-num-strip">{i}</div>
<div class="card-body">
<div class="card-title-row"><span class="card-icon">{ic}</span><span class="card-title">{t}</span></div>
<div class="card-desc">{d}</div>
<div class="card-meta"><span class="card-badge">⏱ 12 min</span>{''.join(f'<span class="card-badge">{b}</span>' for b in bs)}</div>
</div>
<div class="card-action">PLAY →</div>
</a>''' for i,(ic,t,d,bs) in enumerate(C,1))
s=src.replace('Digital Data HQ','Law, Work and Health HQ').replace('Digital data topic','Ethical, legal and environmental impact topic').replace('Unit 1: Digital data','Unit 1: Ethical, legal and environmental impact')
s=s.replace('<div class="header-icon">💾</div>','<div class="header-icon">⚖️</div>')
s=re.sub(r'(<div class="cards">\n).*?(\n</div>\n<div class="footer">)',lambda m:m[1]+cards+m[2],s,flags=re.S)
s=re.sub(r'(<br>\s*)?Photos in Photo Lab[^<]*','',s)
CR='Photos from Wikimedia Commons: Bath Bombs - Lush Cosmetics (51333340003) and Bath Bomb (51333339918) by ajay_suresh (CC BY 2.0); Steelcase Leap V2 office chair with headrest by ScriptDoggie (CC BY-SA 4.0); Microsoft Sculpt ergonomic keyboard (1) by erocsid (CC BY 2.0). All are cropped.'
s=re.sub(r'(past papers)\s*(<br>)*\s*</div>',lambda m:m[1]+'<br><br>'+CR+'</div>',s)
assert CR in s
s=s.replace('.card-num-strip{width:60px;','.card-num-strip{width:44px;min-width:44px;',1).replace('.card-action{padding:0 14px;','.card-action{padding:0 10px 0 0;',1)
# This topic's own colours: deep teal, lilac-pink
for a,b in [('#0a0a2e 0%,#1a1a4e 40%,#0d2137 100%','#05272d 0%,#0f5c66 50%,#0a3a42 100%'),('#00f5d4,#00bbf9,#9b5de5','#f9a8d4,#ffd966,#8fdbe3'),('rgba(0,245,212','rgba(249,168,212'),('#00f5d4','#f9a8d4'),('#8899aa','#b5d3d8'),('#aabbcc','#dcebee'),('#556677','#9fc4ca')]:
    assert a in s,a
    s=s.replace(a,b)
p.write_text(s)
