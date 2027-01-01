import re,pathlib
p=pathlib.Path(__file__).resolve().parent.parent/'index.html'
src=(p.parent.parent/'digital_data_hq/index.html').read_text()
C=[('🐾','Who Can Open It?','Work out who can open a file from Newry, Omagh or a foster carer’s house. Then turn the dial to get the right amount of storage.',['Cloud computing','Access from anywhere','On demand']),
('⛈️','Storm Week','A storm is coming, and you have £80 to look after the files at Pawprint Rescue. Make the right choice every day for a week.',['Storage','Backup','Downtime','Bandwidth','Security']),
('🖊️','Because…','Finish each exam answer with its reason before the examiner’s stamp lands. Then find the pairs that earn two marks.',['Advantages','Disadvantages','Exam answers']),
('🎮','Rescue Run Live','Run the server for a new online game through a busy evening. Then find out who gains when a game is sold online.',['Gaming','Streaming','Developers','Customers']),
('📝','All at Once','Three people in three places finish one poster together. Then the power goes off, and you find the last word that was saved.',['File storage','File sharing','Synchronisation'])]
cards='\n'.join(f'''<a class="card" href="activity{i}.html">
<div class="card-num-strip">{i}</div>
<div class="card-body">
<div class="card-title-row"><span class="card-icon">{ic}</span><span class="card-title">{t}</span></div>
<div class="card-desc">{d}</div>
<div class="card-meta"><span class="card-badge">⏱ 12 min</span>{''.join(f'<span class="card-badge">{b}</span>' for b in bs)}</div>
</div>
<div class="card-action">PLAY →</div>
</a>''' for i,(ic,t,d,bs) in enumerate(C,1))
s=src.replace('Digital Data HQ','Cloud Computing HQ').replace('Digital data topic','Cloud computing topic').replace('Unit 1: Digital data','Unit 1: Cloud computing')
s=s.replace('<div class="header-icon">💾</div>','<div class="header-icon">☁️</div>')
s=re.sub(r'(<div class="cards">\n).*?(\n</div>\n<div class="footer">)',lambda m:m[1]+cards+m[2],s,flags=re.S)
s=re.sub(r'(<br>\s*)?Photos in Photo Lab[^<]*','',s)
CR='Photos from Wikimedia Commons: Golden Retriever head portrait looking up by Candeadly (CC BY 4.0); Datacenter Server Racks by Carl Lender (CC BY 2.0). Both are cropped.'
s=re.sub(r'(past papers)\s*(<br>)*\s*</div>',lambda m:m[1]+'<br><br>'+CR+'</div>',s)
assert CR in s
s=s.replace('.card-num-strip{width:60px;','.card-num-strip{width:44px;min-width:44px;',1).replace('.card-action{padding:0 14px;','.card-action{padding:0 10px 0 0;',1)
# Pawprint's own colours: forest green, cream, coral
for a,b in [('#0a0a2e 0%,#1a1a4e 40%,#0d2137 100%','#0e2318 0%,#1a3a29 45%,#12301f 100%'),('#00f5d4,#00bbf9,#9b5de5','#ff8f73,#f5c04e,#a5e0b8'),('rgba(0,245,212','rgba(255,143,115'),('#00f5d4','#ff8f73'),('#8899aa','#b9cfbb'),('#aabbcc','#dcebd9'),('#556677','#9dbdad')]:
    assert a in s,a
    s=s.replace(a,b)
p.write_text(s)
