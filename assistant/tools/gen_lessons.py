"""Generate narrated lesson audio + slide/cue data for the Pharmacy Assistant app.
Usage: python gen_lessons.py <app_dir> <unit_id,...|all>
Writes <app_dir>/audio/<id>.mp3 and <app_dir>/audio/<id>.json (slides + cue times)."""
import sys, json, re, subprocess, os, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

APP = sys.argv[1]; WANT = sys.argv[2]
VOICE = 'af_heart'; SR = 24000
GAP = 0.38; SLIDE_GAP = 0.9

def load_units():
    js = ''.join(open(os.path.join(APP, f)).read() for f in ['units1.js','units2.js','units3.js','units4.js','units5.js'])
    out = subprocess.run(['node','-e','global.window=global;global.CATS={};eval(require("fs").readFileSync(0,"utf8"));process.stdout.write(JSON.stringify(UNITS))'],input=js,capture_output=True,text=True,check=True).stdout
    return json.loads(out)

SAY = [  # spoken forms (whole word, case-sensitive)
 ('q4h','Q 4 H'),('q6h','Q 6 H'),('QHS','Q H S'),('QOD','Q O D'),('QID','Q I D'),('TID','T I D'),('BID','B I D'),('QD','Q D'),('HS','H S'),('PRN','P R N'),('STAT','stat'),
 ('SubQ','sub Q'),('OD','O D'),('OS','O S'),('OU','O U'),('AD','A D'),('AS','A S'),('AU','A U'),('AC','A C'),('PC','P C'),('PO','P O'),('SL','S L'),('PR','P R'),('PV','P V'),('IM','I M'),('IV','I V'),
 ('ER','E R'),('XR','X R'),('SR','S R'),('CR','C R'),('XL','X L'),('EC','E C'),
 ('ODB','O D B'),('OHIP','Oh-hip'),('PHIPA','Fippa'),('WHMIS','WIH-miss'),('NAPRA','Napra'),('CCAPP','C CAP'),('PEBC','P E B C'),('NPN','N P N'),('NIHB','N I H B'),('LTC','L T C'),('SDS','S D S'),('FEFO','fee-foe'),
 ('BUD','B U D'),('DUR','D U R'),('LU','L U'),('HST','H S T'),('POS','P O S'),('NSAIDs','N-sayds'),('NSAID','N-sayd'),('ADME','A D M E'),('ADHD','A D H D'),('COPD','C O P D'),('ARB','A R B'),('ARBs','A R Bs'),
 ('OCP','O C P'),('ISMP','I S M P'),('CDSA','C D S A'),('RHPA','R H P A'),('DPRA','D P R A'),('ODSP','O D S P'),('MAR','mar'),('DIN','din'),('U-100','U 100'),('LASA','L A S A'),('IBU','I B U'),
 ('mg','milligrams'),('mL','millilitres'),('mcg','micrograms'),('kg','kilograms'),('lb','pounds'),('w/w','weight in weight'),('w/v','weight in volume'),('e.g.','for example'),
]
def spoken(t):
    t = t.replace('C1V1 = C2V2','C 1 V 1 equals C 2 V 2').replace('C1 times V1 equals C2 times V2','C 1 times V 1 equals C 2 times V 2')
    t = re.sub(r'(\d)\s*mg/(\d*)\s*mL', lambda m: f"{m.group(1)} milligrams per {m.group(2)+' ' if m.group(2) else ''}millilitres", t)
    t = t.replace('mg/kg','milligrams per kilogram').replace('mg per mL','milligrams per millilitre').replace('mg per kg','milligrams per kilogram')
    t = re.sub(r'(?<=\d) x (?=\d)',' times ',t); t = t.replace(' = ',' equals ')
    t = re.sub(r'(\d+)\s*/\s*(\d+)', r'\1 divided by \2', t)
    t = re.sub(r'(\d)\s*%', r'\1 percent', t)
    t = re.sub(r'(\d)\s*g\b', r'\1 grams', t)
    for a,b in SAY: t = re.sub(r'(?<![\w-])'+re.escape(a)+r'(?![\w-])', b, t)
    t = t.replace('hydrALAZINE','hydralazine').replace('hydrOXYzine','hydroxyzine')
    return t

EX_SAY = {
 'Translate: ii gtt OU QID x 5d':'Translate: two drops, O U, Q I D, for five days.',
 'Translate: 1 cap PO q6h PRN pain, max 4/day':'Translate: one capsule, P O, Q 6 H, P R N pain, maximum four a day.',
 'Translate: apply ung TOP BID ud':'Translate: apply ointment, topically, B I D, as directed.',
 'Sig: 1 tab TID x 14 days. Quantity?':'Sig: one tablet three times daily for 14 days. What quantity?',
}

def slides_for(n,u):
    S=[]
    S.append({'h':u['t'],'kind':'intro','lines':[f"Unit {n}.", u['t']+'.', u['i'], 'In this lesson you will learn to:']+[o+'.' for o in u['obj']]})
    for s in u['sec']: S.append({'h':s['h'],'kind':'sec','lines':s['s']})
    if u.get('ex'):
        L=['On the job. Here is how this works in a real pharmacy.']
        for e in u['ex']: L+= ['Situation: '+e['q'], 'What to do: '+e['a']]
        S.append({'h':'On the job','kind':'ex','lines':L})
    L=['Let\'s review.', 'Exam tip: '+u['tip']]
    if u.get('mist'): L.append('Common mistakes to avoid: '+'; '.join(m[0].lower()+m[1:] for m in u['mist'])+'.')
    L.append('Key terms.')
    L+= [k[0]+': '+k[1]+'.' for k in u['k']]
    L.append('That is the end of this unit. Now try the practice questions.')
    S.append({'h':'Review','kind':'sum','lines':L})
    return S

def main():
    units = load_units(); k = Kokoro('/tmp/kokoro.onnx','/tmp/voices.bin')
    os.makedirs(os.path.join(APP,'audio'),exist_ok=True)
    for n,u in enumerate(units,1):
        if WANT!='all' and u['id'] not in WANT.split(','): continue
        S = slides_for(n,u); chunks=[]; t=0.0
        for si,sl in enumerate(S):
            sl['cues']=[]
            for line in sl['lines']:
                txt = EX_SAY.get(line.replace('Situation: ',''), None)
                txt = ('Situation: '+txt) if txt and line.startswith('Situation: ') else (txt or line)
                a,_ = k.create(spoken(txt), voice=VOICE, speed=0.95, lang='en-us')
                sl['cues'].append(round(t,2)); chunks.append(a); t+=len(a)/SR
                chunks.append(np.zeros(int(SR*GAP),dtype=np.float32)); t+=GAP
            chunks.append(np.zeros(int(SR*SLIDE_GAP),dtype=np.float32)); t+=SLIDE_GAP
        audio=np.concatenate(chunks)
        with tempfile.NamedTemporaryFile(suffix='.wav') as w:
            sf.write(w.name,audio,SR)
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w.name,'-af','loudnorm=I=-16:TP=-1.5','-ac','1','-ar','24000','-b:a','48k',os.path.join(APP,'audio',u['id']+'.mp3')],check=True)
        json.dump({'id':u['id'],'dur':round(t,2),'slides':S},open(os.path.join(APP,'audio',u['id']+'.json'),'w'))
        print(u['id'],round(t/60,1),'min',flush=True)

main()
