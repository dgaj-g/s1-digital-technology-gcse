import re,pathlib
p=pathlib.Path(__file__).resolve().parent.parent/'index.html'
src=(p.parent.parent/'digital_data_hq/index.html').read_text()
C=[('🔎','Name Detective','Work out what each part of the CPU does from the clue in its name, then run fetch, decode and execute on a calculator.',['Parts of the CPU','Registers','Fetch, decode, execute']),
('⚡','Speed Lab','Read the specifications of real laptops, then choose the one upgrade that fixes each slow computer.',['Clock speed','Cache','Cores']),
('🔌','Power Cut','A storm is coming. Put everything where the computer keeps it, then work out what is lost when the power goes off.',['RAM','ROM','Cache','Volatile and non-volatile']),
('🛒','The Tech Shop','Four customers, four budgets. Sell each one the right two devices, give a good reason and be honest about a disadvantage.',['Input devices','Output devices','Advantages and disadvantages']),
('💾','Storage Rescue','Test two drives on the bench, then choose the right storage for four customers.',['Hard disk','Solid state','Blu-ray','Capacity'])]
cards='\n'.join(f'''<a class="card" href="activity{i}.html">
<div class="card-num-strip">{i}</div>
<div class="card-body">
<div class="card-title-row"><span class="card-icon">{ic}</span><span class="card-title">{t}</span></div>
<div class="card-desc">{d}</div>
<div class="card-meta"><span class="card-badge">⏱ 12 min</span>{''.join(f'<span class="card-badge">{b}</span>' for b in bs)}</div>
</div>
<div class="card-action">PLAY →</div>
</a>''' for i,(ic,t,d,bs) in enumerate(C,1))
cr=['Microphone: Shure SM57 microphone.jpg, E bailey, CC BY-SA 4.0','Mouse: Microsoft-wireless-mouse.jpg, Evan-Amos, public domain','Graphics digitiser: Wacom Intuos4 Pen Tablet.jpg, Joe Ravi, CC BY-SA 3.0','Touch screen: Denton House LI 03 - Order kiosk.jpg, Tdorante10, CC BY-SA 4.0','Speakers: Logitech-usb-speakers.jpg, Evan-Amos, public domain','Laser printer: HP Color LaserJet CM1312nfi Multifunction Printer.jpg, Sgroey, CC BY-SA 4.0','3D printer: Prusa MK4.jpg, Majkluss, CC BY-SA 4.0','Hard disk drive: 2019 Rozebrane dyski twarde.jpg, Jacek Halicki, CC BY-SA 4.0','Solid state drive: 2023 Dysk SSD Patriot P210 1TB.jpg, Jacek Halicki, CC BY-SA 4.0','Blu-ray disc: BluRayDiscBack b.jpg, Cdnomad, public domain','USB memory stick: SanDisk-Cruzer-USB-4GB-ThumbDrive.jpg, Evan-Amos, public domain']
s=src.replace('Digital Data HQ','Computer Hardware HQ').replace('Digital data topic','Computer hardware topic').replace('Unit 1: Digital data','Unit 1: Computer hardware')
s=s.replace('<div class="header-icon">💾</div>','<div class="header-icon">🖥️</div>')
s=re.sub(r'(<div class="cards">\n).*?(\n</div>\n<div class="footer">)',lambda m:m[1]+cards+m[2],s,flags=re.S)
s=re.sub(r'Photos in Photo Lab.*?</div>',lambda m:'Photos from Wikimedia Commons, made smaller. '+'; '.join(cr)+'.</div>',s,flags=re.S)
p.write_text(s)
