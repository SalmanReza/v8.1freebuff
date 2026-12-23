"""Re-extract the two pinned Goodword PDFs, using PyMuPDF.
Run from the repository root. Pass a directory holding en.pdf and bn.pdf.
The default verifies the distributed files. --write replaces their texts.
Manual proofreading against the printed pages remains necessary.
"""
import fitz,json,re,hashlib,sys,unicodedata
from pathlib import Path
src=Path(sys.argv[1])
x=json.load(open('src/quran/data.json',encoding='utf8'));exp=[(c['n'],i+1) for c in x['surahs'] for i in range(c['c'])]
for lang in ('en','bn'):
 assert hashlib.sha256((src/(lang+'.pdf')).read_bytes()).hexdigest()==x['sources'][lang]['sha256']
def lines(p):
 return (l for b in p.get_text('dict',flags=0)['blocks'] for l in b['lines'])
d=fitz.open(src/'en.pdf')
en=[]
for num in range(23,502):
 for l in lines(d[num]):
  for s in l['spans']:
   sz=round(s['size'],1);t=s['text']
   if sz in [5.8,6.1] and 'Italic' not in s['font']:
    assert int(t)==exp[len(en)][1],(t,len(en),num)
    en.append('')
   if sz==10.5 or (sz==10 and len(en)==1 and num==23):
    en[-1]+=t
  if en and en[-1] and not en[-1].endswith('-'):en[-1]+=' '
en=[' '.join(t.split()) for t in en]
# Superscript note references merged into the English text layer.
en=[re.sub(r'\.a(?= |$)','.',t) for t in en]
assert len(en)==6236 and all(en)

# Arjun glyph indices ordered by frequency in this printing.
chars=' ˛yÓˆ˚ÏÜ!ïöüòxÎ•§õ°–zÈåVS%~ƒ#ñç¢Ì≈ÃÄŸªí≤áûﬂ{Çîô1àãÉhê,)2«sÚÛ£3‹iˇ¡4T¸Ù∫5ú_67@´e&8⁄9Ñ®0ëKùÊóâkÍF=ß÷¨˜Dv.Ô˙¶m*ÿé◊f±¤ºcoÆ¥ø[Ω�ÒÖ$‰H‡+d›rµ“B√ìAaI¿j¬(ÕM‘qÀNCOEwä’∑¯}œ≥b∏…?èL†RÅ˘-Œt\ue0f0|≠∆·<»ÂZu∞U;^P'
maps="""_ _ া ব ে ় _ ক ি ত
ন ম দ অ য হ স প ল ।
z _ ছ ) ( ু এ ্য ী ,
জ শ থ ® ্র ও শ্ ব ড প
খ ভ স্ ঈ ং ণ ধ ১ গ চ
ঃ ত ট ৃ ূ ২ ক্ষ ন্ ‘ ’
ষ ৩ ষ্ থ _ ম্ ৪ ট ় -
ব ৫ ফ ত্ত ৬ ৭ গ ্র ত্র ু
৮ ? ৯ ঁ ন্দ ০ ঠ জ্ঞ ব !
; ঘ দ্ধ ৎ চ্ গু ন শু ন ৈ
ঙ্গ ন্তু . ৗ ঐ ন্ধ দ্ব ূ শ্চ ঝ
শ্র ত্র প্র ষ্ঠ ভ্র ত্ব দ্র প্ত ্ব ম
ণ্ড ম্ভ ্র ক ঁ ু ্ ছ হু ৃ
ত্ম স্তু ন্ ্ব ল্প ঙ্ক ম ঢ ঙ্ ত্থ
জ্জ ্ন দ্দ ম ূ ল্ ঞ্চ ল ড় ্র
ঙ্ঘ ঙ্খ ঞ্জ ক্ক ন্দ্র ঙ ্ল ব্দ ্ন ঋ
্ল ফ ত্ন ব্ধ ্র গ্ধ ঃ জ্র / ট্ট
ঔ _ ক্ষ্ম ্ল ণ্ঠ ক ঊ : ্র হ্ম
খ ্র দ ণ্ঠ ণ্ড প্স ড্ড ক্র ণ্ট ঞ্ঝ""".replace('ড় ্র','দ্ভ ্র').split()
assert len(maps)==190
M=dict(zip(chars,maps))
M[' ']=' '
def convert(t):
 t=t.replace('Ï','').replace('ˇ','').replace('˘','').replace('\xad','').replace('ﬂ','ﬂ')
 t=t.replace('(recommendation)','\x01').replace('The Queen of Sheba)','\x02')
 t=re.sub(r' +(?!$)(?=[yƒÑ#Ô%$&,)*˚¸≈z])','',t)
 t=re.sub(r'([!ˆ˜]) +',r'\1',t)
 t=t.replace('ãF','Fã')
 t=re.sub(r'F(?![FåHã])','ã',t)
 for c,r in [('Œê','ল্ট'),('e%´','ক্রু'),('e%&¢','ক্রুশ'),('ˆÚ•','Úˆ•'),('Ä´','ক্ত'),('~´','ক্র'),('‹f´','ষ্ক্র'),('•´ï','হৃত'),('•´','হ্ন'),('!öˆ≈ò','!öˆò≈'),('üôƒõ‡#','মধ্যপন্থী'),('û Öyç','ভাঁজ'),('yy','y'),('§sõ','সম্প'),('e´','ক্র'),('íÑz','উঁ'),('ﬂ,Ò','স্কৃ'),('‹,Ò','ষ্কৃ'),('s∫','ন্ব'),('›','স্তু'),('ﬂ≥','স্ফ'),('‹≥','ষ্ফ'),('ŸÃ','শ্র'),('Ÿ¿','শ্ন'),('Ÿ’','শ্ল'),('£è','ষ্ণ'),('H','ছ'),('N','ঞ্ছ'),('ﬂ∫','স্ব'),('∆','্র'),('e´','ক্র'),('Ÿª','শ্ব'),('ü…','ম্র'),('•…','হ্র'),('ß∫','ন্ব'),('Â','দ্'),('ে','ে')]:
  t=t.replace(c,r)
 for c,r in [('Ó˚','র'),('ù˚','র'),('Î˚','য়'),('í¸','ড়'),('ì¸','ঢ়'),('íz','উ'),('•z','ই'),('xy','আ'),('hﬂ','স্ত'),('hs','ন্ত'),('_´','ক্ত'),('éP','ঝঞ্ঝ'),('ß','ন্'),('√','ম'),('∫','ব'),('’','ল'),('Ò','ক'),('¬','ম'),('‹T','ষ্ট'),('À','র'),('Ô','ৗ')]:
  t=t.replace(c,r)
 t=''.join(M.get(c,c) for c in t).replace('_','').replace('\x01','(recommendation)').replace('\x02','The Queen of Sheba)')
 t=t.replace('়়','়').replace('র্যে্য','র্য্যে').replace('র্গে্যাদ','র্গ্যোদ').replace('ু্য','্যু').replace('ঁ্য','্যঁ').replace('্্','্').replace('ে্ল','্লে').replace('ু্র','্রু').replace('®া','®া')
 # Arjun places short i, e and ai before the consonant cluster. Reph follows.
 t=re.sub('([েৈি]) *([ক-হড়ঢ়য়ৰ-ৱ](?:্[ক-হড়ঢ়য়])*)([ঁ]?)([াৗ]?)',lambda m:m[2]+m[1]+m[4]+m[3],t)
 t=re.sub(r'([ক-হড়ঢ়য়](?:্[ক-হড়ঢ়য়])*)([া-ৌঁ]*?)®',r'র্\1\2',t)
 t=t.replace('্্','্').replace('ৎ®','র্ৎ').replace('z','ই')
 t=re.sub('ঁ([াুূীেৈোৌি])',r'\1ঁ',t)
 return unicodedata.normalize('NFC',t.replace('ো','ো').replace('ৌ','ৌ')).strip()

def clean(line):
 line=' '.join(convert(line).split())
 for a,b in [('চিহিৃত','চিহ্নিত'),('সৌন্দর্যে্যর','সৌন্দর্য্যের'),('স্বর্গে্যাদ্যানে','স্বর্গ্যোদ্যানে'),('নির্দিষ্ ট','নির্দিষ্ট'),('সেবাররাণী','সেবার রাণী'),('ঈশ্বরতোমা','ঈশ্বর তোমা'),('পতিতহওয়াথেকে','পতিত হওয়া থেকে'),('সোজাপথ','সোজা পথ'),('কি ছু','কিছু')]:
  line=line.replace(a,b)
 line=re.sub(r'(^| )ভু ল',r'\1ভুল',line)
 line=re.sub(r'ঈশ্বরের(?=[ক-হ])','ঈশ্বরের ',line)
 line=re.sub(r'।(?=[অ-হ])','। ',line)
 return line
d=fitz.open(src/'bn.pdf');out=[];notes=0
for i in range(19,663):
 p=d[i];rows={}
 for b in p.get_text('dict',flags=0)['blocks']:
  for l in b['lines']:
   for s in l['spans']:
    y=round(s['origin'][1])
    if y<39 or s['size']<9:continue
    if s['size']>=14:rows[y]=None;continue
    if rows.setdefault(y,[])!=None:rows[y].append(s['text'])
 active=True
 for y,cs in sorted(rows.items()):
  if cs==None:active=False;continue
  t=''.join(cs).replace('fl','ﬂ').replace('È','').replace('˛','').strip()
  # Notes sit at the foot of a page, sometimes midway through a continuing verse.
  if y>200 and re.match(r'^(?:১ *)?বিঃ *দ্র',convert(t)):
   notes+=1
   break
  if not active and not re.match(r'S\s*1\s*V',t):continue
  active=True
  if i==471 and y==124:continue
  if i==103:t=t.replace('54V','S54V')
  if i==160:t=t.replace('113V','S113V')
  out.append(t)
a=re.split(r'S\s*(\d(?:\s*\d){0,2})\s*V',' '.join(out))
assert notes==50,notes
assert [int(t.replace(' ','')) for t in a[1::2]]==[i for c,i in exp]
bn=[clean(t) for t in a[2::2]]
assert len(bn)==len(en)==6236
assert all(re.search('[অ-হ]',t) and not re.search('[�®]|বিঃ *দ্র|্্|[া-ৌ][া-ৌ]',t) for t in bn)
print('All numbered markers matched. Publisher footnotes excluded on',notes,'Bengali pages.')
for lang,text in [('bn',bn),('en',en)]:
 print(lang,'different entries',sum(t!=u for t,u in zip(text,x[lang])))
 if '--write' not in sys.argv: assert text==x[lang]
 x[lang]=text
p=Path('src/quran/evidence.json')
e=json.loads(p.read_text(encoding='utf8'))
for key in e:
 ch,lo,*hi=map(int,re.findall(r'\d+',key))
 start=x['surahs'][ch-1]['start']
 values={l:' '.join(x[l][start+lo-1:start+(hi or [lo])[0]]) for l in ('en','bn')}
 if '--write' not in sys.argv: assert e[key]==values
 e[key]=values
if '--write' in sys.argv:
 Path('src/quran/data.json').write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')),encoding='utf8')
 p.write_text(json.dumps(e,ensure_ascii=False,indent=2),encoding='utf8')
