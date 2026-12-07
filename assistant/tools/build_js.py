import json,glob,os,sys
A=sys.argv[1]+'/audio';L={}
for f in sorted(glob.glob(A+'/*.json')):
    n=os.path.basename(f)[:-5]
    if n=='drugnames': continue
    d=json.load(open(f));L[d['id']]={'dur':d['dur'],'slides':[{'h':s['h'],'lines':s['lines'],'cues':s['cues']} for s in d['slides']]}
D=json.load(open(A+'/drugnames.json')) if os.path.exists(A+'/drugnames.json') else {}
open(A+'/lessons.js','w').write('/* generated: lesson slides, captions and cue times for the recorded audio */\nwindow.LESSONS='+json.dumps(L,separators=(',',':'))+';\nwindow.DRUGCUES='+json.dumps(D,separators=(',',':'))+';\n')
print(len(L),'lessons',len(D),'drug cues')
