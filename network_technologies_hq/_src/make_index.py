import re,pathlib
p=pathlib.Path(__file__).resolve().parent.parent/'index.html'
src=(p.parent.parent/'digital_data_hq/index.html').read_text()
C=[('💬','Group Chat','Four things that people mix up are in one group chat. Work out who sent each message, then put the festival crew right.',['Internet and web','Intranet','Internet of Things']),
('📶','Right Connection','Connect the headphones, the van and the TV studio, then switch it all on and see what works.',['Wi-Fi','Bluetooth','Optical fibre','4G and 5G']),
('🔀','Sort the Traffic','Be the switch, then be the router. Send the data to the right place before the network jams.',['Network card','Switch','Router','File server']),
('✂️','Cut the Cable','Break three networks on purpose, find out which computers stop, then add a new one.',['Bus','Star','Ring']),
('💇','The Pitch','Grace is not sure that her salon needs a network. Answer her questions so clearly that she says yes.',['LAN and WAN','Advantages','Disadvantages'])]
cards='\n'.join(f'''<a class="card" href="activity{i}.html">
<div class="card-num-strip">{i}</div>
<div class="card-body">
<div class="card-title-row"><span class="card-icon">{ic}</span><span class="card-title">{t}</span></div>
<div class="card-desc">{d}</div>
<div class="card-meta"><span class="card-badge">⏱ 12 min</span>{''.join(f'<span class="card-badge">{b}</span>' for b in bs)}</div>
</div>
<div class="card-action">PLAY →</div>
</a>''' for i,(ic,t,d,bs) in enumerate(C,1))
cr=['Laptop: Macbook Air.jpg, Sam Lionheart, iFixit, CC BY-SA 3.0','Printer: Xerox AltaLink C8045 photocopier.jpg, Baron Maddock, CC BY 4.0','File server: Channel 1 Israel DSCN1046.JPG, TaBaZzz, CC BY-SA 4.0','Router: Netgear-Nighthawk-AC1900-WiFi-Router.jpg, Evan-Amos, public domain','Network card: Planet ethernet network card-8003.jpg, Raimond Spekking, CC BY-SA 4.0']
s=src.replace('Digital Data HQ','Network Technologies HQ').replace('Digital data topic','Network technologies topic').replace('Unit 1: Digital data','Unit 1: Network technologies')
s=s.replace('<div class="header-icon">💾</div>','<div class="header-icon">🌐</div>')
s=re.sub(r'(<div class="cards">\n).*?(\n</div>\n<div class="footer">)',lambda m:m[1]+cards+m[2],s,flags=re.S)
s=re.sub(r'Photos in Photo Lab.*?</div>',lambda m:'Photos from Wikimedia Commons, made smaller. '+'; '.join(cr)+'.</div>',s,flags=re.S)
p.write_text(s)
