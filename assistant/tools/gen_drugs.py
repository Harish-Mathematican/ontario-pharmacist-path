import sys,json,subprocess,os,tempfile,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
APP=sys.argv[1];SR=24000
js=''.join(open(os.path.join(APP,f)).read() for f in ['data.js','q3.js'])
drugs=json.loads(subprocess.run(['node','-e','global.window=global;global.QS=[];eval(require("fs").readFileSync(0,"utf8"));process.stdout.write(JSON.stringify(DRUGS))'],input=js.replace('window.QS=[','window.QS2=['),capture_output=True,text=True,check=True).stdout)
k=Kokoro('/tmp/kokoro.onnx','/tmp/voices.bin')
def say(t):
    a,_=k.create(t,voice='af_heart',speed=0.9,lang='en-us');return a
chunks=[];t=0.0;cues={}
def add(a):
    global t;chunks.append(a);t+=len(a)/SR
def gap(s):
    global t;chunks.append(np.zeros(int(SR*s),dtype=np.float32));t+=s
gap(0.3)
for g,b,c,u in drugs:
    st=round(t,2);add(say(g.replace('/',' and ')+'.'));eg=round(t+0.1,2);gap(0.35)
    if not b.startswith('('): add(say('Brand: '+b.replace('/',' ')+'.'))
    eb=round(t+0.1,2);gap(0.7);cues[g]=[st,eg,eb]
with tempfile.NamedTemporaryFile(suffix='.wav') as w:
    sf.write(w.name,np.concatenate(chunks),SR)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w.name,'-af','loudnorm=I=-16:TP=-1.5','-ac','1','-ar','24000','-b:a','48k',os.path.join(APP,'audio','drugnames.mp3')],check=True)
json.dump(cues,open(os.path.join(APP,'audio','drugnames.json'),'w'));print('drugs',len(cues),round(t/60,1),'min')
