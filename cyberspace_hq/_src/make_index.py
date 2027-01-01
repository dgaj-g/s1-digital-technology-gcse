import re,pathlib
p=pathlib.Path(__file__).resolve().parent.parent/'index.html'
src=(p.parent.parent/'digital_data_hq/index.html').read_text()
C=[('🔎','Prove It','Read what happened to the staff and customers of Twirl, a dress hire shop. Pick out the words that prove the crime, then name it.',['Hacking','Phishing','Denial of service','Spamming','Cyber stalking']),
('🐛','Outbreak','Something has got into the computers at Twirl. Stop it, name it from the way it behaves, and clear it out.',['Virus','Worm','Trojan horse','Key logger','Spyware']),
('🗝️','Staff Keys','Give each member of staff a strong password and the right level of access, then see if the files stay safe.',['Passwords','Levels of access']),
('🔐','Scramble','Scramble the messages, stand guard as the firewall, and plan a backup that saves the shop.',['Encryption','Firewall','Antivirus','Backup']),
('🌐','Address Bar','Open the web pages, keep the card numbers private and send each file to the right person.',['HTTP','HTTPS','FTP'])]
cards='\n'.join(f'''<a class="card" href="activity{i}.html">
<div class="card-num-strip">{i}</div>
<div class="card-body">
<div class="card-title-row"><span class="card-icon">{ic}</span><span class="card-title">{t}</span></div>
<div class="card-desc">{d}</div>
<div class="card-meta"><span class="card-badge">⏱ 12 min</span>{''.join(f'<span class="card-badge">{b}</span>' for b in bs)}</div>
</div>
<div class="card-action">PLAY →</div>
</a>''' for i,(ic,t,d,bs) in enumerate(C,1))
s=src.replace('Digital Data HQ','Cyberspace and Network Security HQ').replace('Digital data topic','Cyberspace and network security topic').replace('Unit 1: Digital data','Unit 1: Cyberspace and network security')
s=s.replace('<div class="header-icon">💾</div>','<div class="header-icon">🛡️</div>')
s=re.sub(r'(<div class="cards">\n).*?(\n</div>\n<div class="footer">)',lambda m:m[1]+cards+m[2],s,flags=re.S)
s=re.sub(r'(<br>\s*)?Photos in Photo Lab[^<]*','',s)
# Twirl's own colours: plum and rose
for a,b in [('#0a0a2e 0%,#1a1a4e 40%,#0d2137 100%','#1d0f2b 0%,#3a1a4e 45%,#2a1030 100%'),('#00f5d4,#00bbf9,#9b5de5','#ff9ec7,#f5c04e,#d9a5ff'),('rgba(0,245,212','rgba(255,158,199'),('#00f5d4','#ff9ec7'),('#8899aa','#d3bfde'),('#aabbcc','#e6d8ee'),('#556677','#b79fc6')]:
    assert a in s,a
    s=s.replace(a,b)
p.write_text(s)
