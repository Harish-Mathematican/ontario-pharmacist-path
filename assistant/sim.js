/* Practice dispensing board ("RxPractice") and on-screen calculator.
   A generic training simulator: invented patients, plans, prices and product codes. It copies no vendor's screens. */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=new Date();today.setHours(12,0,0,0);
const dISO=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const daysAgo=n=>{const x=new Date(today);x.setDate(x.getDate()-n);return dISO(x)};
const inDays=n=>{const x=new Date(today);x.setDate(x.getDate()+n);return dISO(x)};
const age=dob=>{const b=new Date(dob+'T12:00');let a=today.getFullYear()-b.getFullYear();const m=today.getMonth()-b.getMonth();if(m<0||(m===0&&today.getDate()<b.getDate()))a--;return a};
const norm=s=>String(s||'').trim().toLowerCase();

/* ---------- calculator ---------- */
const CALC={expr:'',last:''};
function calcEval(e){const t=e.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
 const tok=t.match(/\d*\.?\d+(?:e[-+]?\d+)?|[-+*/%()]/g)||[];let i=0;
 const peek=()=>tok[i],next=()=>tok[i++];
 function prim(){let v=peek();if(v==='('){next();const r=sum();if(peek()===')')next();return post(r)}if(v==='-'){next();return -prim()}if(v==='+'){next();return prim()}next();const n=parseFloat(v);if(isNaN(n))throw 0;return post(n)}
 function post(n){while(peek()==='%'){next();n=n/100}return n}
 function prod(){let v=prim();while(peek()==='*'||peek()==='/'){const o=next(),r=prim();v=o==='*'?v*r:v/r}return v}
 function sum(){let v=prod();while(peek()==='+'||peek()==='-'){const o=next(),r=prod();v=o==='+'?v+r:v-r}return v}
 const r=sum();if(i<tok.length||!isFinite(r))throw 0;return +r.toPrecision(12)}
function calcKey(k){if(k==='C'){CALC.expr='';CALC.last=''}else if(k==='⌫')CALC.expr=CALC.expr.slice(0,-1);
 else if(k==='='){try{const r=calcEval(CALC.expr);CALC.last=CALC.expr+' =';CALC.expr=String(r)}catch(e){CALC.last='Check the entry';}}
 else if(k==='±'){CALC.expr=CALC.expr.startsWith('-')?CALC.expr.slice(1):'-'+CALC.expr}
 else CALC.expr+=k;calcShow()}
function calcShow(){$('#calcExp').textContent=CALC.last;$('#calcOut').textContent=CALC.expr||'0'}
function calcBuild(){const w=document.createElement('div');w.innerHTML=`<button id="calcFab" class="calcfab" aria-label="Open calculator" aria-expanded="false">🧮 Calculator</button>
<div id="calcBox" class="calcbox" role="dialog" aria-label="Calculator"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b class="small">Calculator</b><button id="calcX" class="small" aria-label="Close calculator" style="min-height:32px;padding:2px 10px">✕</button></div>
<div class="calcd"><div id="calcExp" class="small"></div><div id="calcOut">0</div></div>
<div class="calck">${['C','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','±','0','.','=','(',')'].map(k=>`<button data-k="${k}" class="${'=÷×−+'.includes(k)?'op':''}${k==='='?' eq':''}">${k}</button>`).join('')}</div>
<p class="small muted" style="margin:6px 0 0">Keyboard works too. Estimate first, then calculate.</p></div>`;document.body.appendChild(w);
 $('#calcFab').onclick=()=>{const b=$('#calcBox');b.classList.toggle('on');$('#calcFab').setAttribute('aria-expanded',b.classList.contains('on'))};
 $('#calcX').onclick=()=>{$('#calcBox').classList.remove('on');$('#calcFab').setAttribute('aria-expanded','false')};
 $('.calck').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)calcKey(b.dataset.k)});
 document.addEventListener('keydown',e=>{if(!$('#calcBox').classList.contains('on')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const m={'*':'×','/':'÷','-':'−','+':'+','Enter':'=','=':'=','Backspace':'⌫','Escape':'C','%':'%','.':'.','(':'(',')':')'};
  if(/^\d$/.test(e.key)){calcKey(e.key);e.preventDefault()}else if(m[e.key]){calcKey(m[e.key]);e.preventDefault()}});}
window.CALCUI={build:calcBuild,show(on){document.body.classList.toggle('calc-ok',!!on);if(!on){const b=$('#calcBox');if(b)b.classList.remove('on')}}};

/* ---------- simulator data ---------- */
const PRESC=[{id:'D1',n:'Dr. Priya Natarajan',c:'Lakeshore Family Health (practice)'},{id:'D2',n:'Dr. Thomas Wright',c:'Northgate Clinic (practice)'},{id:'D3',n:'Elena Rossi, NP',c:'Riverside Community Health (practice)'}];
const CAT=[
 {id:'P-1001',n:'metformin',s:'500 mg',f:'tablet',u:'tab',p:.05,cl:'biguanide',aux:['Take with food'],oh:40,mn:100,mx:500,ex:inDays(400),lot:'MF2231'},
 {id:'P-1002',n:'metformin',s:'850 mg',f:'tablet',u:'tab',p:.07,cl:'biguanide',aux:['Take with food'],oh:300,mn:100,mx:400,ex:inDays(380),lot:'MF8410'},
 {id:'P-1003',n:'metformin ER',s:'500 mg',f:'extended-release tablet',u:'tab',p:.12,cl:'biguanide',aux:['Do not crush or chew','Take with food'],oh:120,mn:60,mx:240,ex:inDays(300),lot:'MX1102'},
 {id:'P-1010',n:'atorvastatin',s:'10 mg',f:'tablet',u:'tab',p:.10,cl:'statin',aux:[],oh:200,mn:100,mx:400,ex:inDays(500),lot:'AT1009'},
 {id:'P-1011',n:'atorvastatin',s:'20 mg',f:'tablet',u:'tab',p:.12,cl:'statin',aux:[],oh:180,mn:100,mx:400,ex:inDays(520),lot:'AT2020'},
 {id:'P-1012',n:'rosuvastatin',s:'10 mg',f:'tablet',u:'tab',p:.11,cl:'statin',aux:[],oh:60,mn:90,mx:300,ex:inDays(60),lot:'RS1077'},
 {id:'P-1020',n:'ramipril',s:'5 mg',f:'capsule',u:'cap',p:.09,cl:'acei',aux:['May cause dizziness'],oh:250,mn:100,mx:400,ex:inDays(450),lot:'RM5501'},
 {id:'P-1021',n:'ramipril',s:'10 mg',f:'capsule',u:'cap',p:.11,cl:'acei',aux:['May cause dizziness'],oh:150,mn:100,mx:300,ex:inDays(450),lot:'RM1004'},
 {id:'P-1030',n:'amlodipine',s:'5 mg',f:'tablet',u:'tab',p:.06,cl:'ccb',aux:[],oh:30,mn:100,mx:300,ex:inDays(700),lot:'AM5033'},
 {id:'P-1040',n:'amoxicillin',s:'500 mg',f:'capsule',u:'cap',p:.15,cl:'penicillin',aux:['Finish all of this medicine'],oh:300,mn:150,mx:500,ex:inDays(330),lot:'AX5009'},
 {id:'P-1041',n:'amoxicillin',s:'250 mg/5 mL',f:'suspension (powder)',u:'mL',p:.06,cl:'penicillin',aux:['Shake well','Refrigerate','Finish all of this medicine'],oh:600,mn:300,mx:1000,ex:inDays(200),lot:'AS2507'},
 {id:'P-1042',n:'cephalexin',s:'500 mg',f:'capsule',u:'cap',p:.18,cl:'cephalosporin',aux:['Finish all of this medicine'],oh:140,mn:100,mx:300,ex:inDays(45),lot:'CX5012'},
 {id:'P-1050',n:'levothyroxine',s:'100 mcg',f:'tablet',u:'tab',p:.08,cl:'thyroid',aux:['Take on an empty stomach'],oh:400,mn:200,mx:600,ex:inDays(600),lot:'LT1000'},
 {id:'P-1060',n:'salbutamol',s:'100 mcg/dose, 200 doses',f:'inhaler',u:'inhaler',p:6.5,cl:'saba',aux:['Shake well'],oh:12,mn:10,mx:30,ex:inDays(400),lot:'SB2001'},
 {id:'P-1070',n:'insulin glargine',s:'100 units/mL, 3 mL pen',f:'pen',u:'pen',p:18,cl:'insulin',aux:['Refrigerate, do not freeze'],fr:1,oh:8,mn:10,mx:25,ex:inDays(150),lot:'IG3003'},
 {id:'P-1080',n:'pantoprazole',s:'40 mg',f:'enteric-coated tablet',u:'tab',p:.14,cl:'ppi',aux:['Do not crush or chew'],oh:220,mn:100,mx:300,ex:inDays(30),lot:'PT4040'},
 {id:'P-1090',n:'sertraline',s:'50 mg',f:'capsule',u:'cap',p:.13,cl:'ssri',aux:['May cause drowsiness'],oh:160,mn:100,mx:300,ex:inDays(500),lot:'SR5050'},
 {id:'P-1100',n:'oxycodone',s:'5 mg',f:'tablet',u:'tab',p:.25,cl:'opioid',nc:1,aux:['May cause drowsiness','Do not drink alcohol'],oh:90,mn:60,mx:200,ex:inDays(500),lot:'OX0505'},
 {id:'P-1110',n:'lorazepam',s:'1 mg',f:'tablet',u:'tab',p:.07,cl:'benzodiazepine',nc:1,aux:['May cause drowsiness'],oh:200,mn:100,mx:300,ex:inDays(500),lot:'LZ1001'},
 {id:'P-1120',n:'hydrocortisone',s:'1% cream, 30 g',f:'cream',u:'tube',p:4.2,cl:'steroid-top',aux:['For external use only'],oh:15,mn:10,mx:30,ex:inDays(250),lot:'HC0130'},
 {id:'P-1130',n:'latanoprost',s:'0.005%, 2.5 mL',f:'eye drops',u:'bottle',p:9,cl:'pg-eye',aux:['Refrigerate until opened'],fr:1,oh:6,mn:5,mx:15,ex:inDays(120),lot:'LP2525'}
];
const fullName=d=>d.n+' '+d.s+' '+d.f;
const FRQ={OD:1,QD:1,DAILY:1,BID:2,TID:3,QID:4,QHS:1,HS:1,QAM:1,Q4H:6,Q6H:4,Q8H:3,Q12H:2,QW:1/7};
function expandSig(sig,unit){const W=String(sig||'').toUpperCase().replace(/,/g,' ').split(/\s+/).filter(Boolean);if(!W.length)return {txt:'',perDay:null,warn:[]};
 let dose=null,form=null,route='',freq='',extra=[],dur='',warn=[],perDay=null,eye=false,prn=false;
 const NUM={I:1,II:2,III:3,'1/2':.5,'½':.5};const FORM={T:'tablet',TAB:'tablet',TABS:'tablet',C:'capsule',CAP:'capsule',CAPS:'capsule',ML:'mL',GTT:'drop',GTTS:'drop',PUFF:'puff',PUFFS:'puff',APP:'application',U:'unit',UNITS:'units'};
 const ROUTE={PO:'by mouth',SL:'under the tongue',INH:'by inhalation',TOP:'to the affected area',PR:'rectally',SC:'under the skin',SUBQ:'under the skin',OS:'into the left eye',OU:'into both eyes',AD:'into the right ear',AS:'into the left ear',AU:'into both ears'};
 const FW={OD:'once daily',QD:'once daily',DAILY:'once daily',BID:'twice daily',TID:'three times daily',QID:'four times daily',QHS:'at bedtime',HS:'at bedtime',QAM:'every morning',Q4H:'every 4 hours',Q6H:'every 6 hours',Q8H:'every 8 hours',Q12H:'every 12 hours',QW:'once a week'};
 W.forEach((w,ix)=>{if(dose===null&&(NUM[w]||/^\d+(\.\d+)?$/.test(w))){dose=NUM[w]||+w;return}
  if(FORM[w]&&!form){form=FORM[w];if(w==='U'){warn.push('Do not use "U" for units. Write "units".')}if(form==='drop')eye=true;return}
  if(w==='OD'&&eye&&!route){route='into the right eye';return}
  if(ROUTE[w]&&!route){route=ROUTE[w];return}
  if(FW[w]){freq=FW[w];perDay=FRQ[w];if(w==='QD')warn.push('QD is on the do-not-use list. Write "daily".');return}
  if(w==='PRN'){prn=true;return}if(w==='AC'){extra.push('before meals');return}if(w==='PC'){extra.push('after meals');return}if(w==='CF'||w==='WF'){extra.push('with food');return}
  const m=/^X(\d+)D$/.exec(w);if(m){dur=`for ${m[1]} days`;return}const m2=/^X(\d+)$/.exec(w);if(m2&&W[ix+1]&&/^D(AYS?)?$/.test(W[ix+1])){dur=`for ${m2[1]} days`;return}if(/^D(AYS?)?$/.test(w)&&dur)return;
  extra.push(w.toLowerCase())});
 if(!form)form=unit==='cap'?'capsule':unit==='tab'?'tablet':unit==='mL'?'mL':unit==='inhaler'?'puff':'';
 const verb=form==='drop'?'Instill':form==='puff'?'Inhale':form==='application'||unit==='tube'?'Apply':'Take';
 const pl=(dose||1)>1&&form&&!['mL','units'].includes(form)?form+'s':form;
 const txt=[verb,dose!=null?dose:'',pl,route,freq,prn?'as needed':'',...extra,dur].filter(x=>x!==''&&x!=null).join(' ').replace(/\s+/g,' ').trim();
 return {txt:txt?txt.charAt(0).toUpperCase()+txt.slice(1):'',perDay:perDay&&!prn?perDay*(dose||1):null,warn}}

function freshState(){return {
 pts:[
  {id:1,fn:'Maria',ln:'Lopez',dob:'1952-03-14',sex:'F',ph:'416-555-0142',ad:'12 King St W, Toronto',al:[],nka:false,cond:'High blood pressure',plans:[{t:'ODB'}],pref:'Easy-open caps'},
  {id:2,fn:'Daniel',ln:'Chen',dob:'1988-07-22',sex:'M',ph:'647-555-0199',ad:'88 Queen St E, Toronto',al:['Penicillin'],nka:false,cond:'',plans:[{t:'Private',car:'Maple Life (practice)',grp:'G4471',mid:'MLP-208815',rel:'Self'}],pref:''},
  {id:3,fn:'Aisha',ln:'Rahman',dob:'2006-11-02',sex:'F',ph:'905-555-0110',ad:'4 Elm Cres, Mississauga',al:[],nka:true,cond:'Type 2 diabetes',plans:[],pref:''},
  {id:4,fn:'John',ln:'Smith',dob:'1975-01-30',sex:'M',ph:'416-555-0188',ad:'230 Bay St, Toronto',al:[],nka:true,cond:'High cholesterol',plans:[{t:'Private',car:'Birch Benefits (practice)',grp:'B220',mid:'BRT-55O21',rel:'Self',card:'BRT-55021'}],pref:''},
  {id:5,fn:'John',ln:'Smith',dob:'1990-05-09',sex:'M',ph:'905-555-0166',ad:'17 Oak Ave, Brampton',al:[],nka:true,cond:'',plans:[],pref:''},
  {id:6,fn:'Grace',ln:'Okafor',dob:'1980-09-17',sex:'F',ph:'647-555-0133',ad:'9 Pine Rd, Toronto',al:[],nka:true,cond:'',plans:[{t:'Private',car:'Birch Benefits (practice)',grp:'B415',mid:'BRT-77310',rel:'Spouse'},{t:'Private',car:'Maple Life (practice)',grp:'G1180',mid:'MLP-330192',rel:'Self'}],pref:''}],
 rx:[{no:100231,pt:1,pr:'D1',dr:'P-1020',sig:'1 C PO OD',dir:'Take 1 capsule by mouth once daily',q:90,ds:90,rf:3,ns:false,wd:daysAgo(20),st:'Picked up',fills:[daysAgo(20)],claims:[]}],
 claims:[],nextRx:100300,nextPt:7,order:null,inv:null,log:[],
 cat:CAT.map(c=>({id:c.id,oh:c.oh,pulled:false})),miss:{}}}
let ST;try{ST=JSON.parse(localStorage.getItem('pharmasst-sim-1'))}catch(e){}
if(!ST||!ST.pts)ST=freshState();
const save=()=>{try{localStorage.setItem('pharmasst-sim-1',JSON.stringify(ST))}catch(e){}};
const P=id=>ST.pts.find(p=>p.id===id);const D=id=>CAT.find(c=>c.id===id);const INV=id=>ST.cat.find(c=>c.id===id);
const log=m=>{ST.log.unshift(new Date().toLocaleTimeString('en-CA',{hour:'2-digit',minute:'2-digit'})+'  '+m);ST.log=ST.log.slice(0,40)};
let VIEW='patients',CUR=null,FLASH='';

/* ---------- adjudication (practice rules) ---------- */
function plansFor(p){const pr=p.plans.filter(x=>x.t==='Private');const a=age(p.dob);const out=[];
 pr.forEach(x=>out.push(x));if(a>=65&&!out.length||p.plans.some(x=>x.t==='ODB'))out.unshift({t:'ODB'});if(a<=24&&!pr.length&&!out.length)out.push({t:'OHIP+'});return out}
function adjudicate(rx,isRefill){const p=P(rx.pt),d=D(rx.dr);const total=+(rx.q*d.p+11.99).toFixed(2);const plans=plansFor(p);const res={rx:rx.no,when:dISO(today),total,lines:[],status:'Paid',pay:0};
 if(isRefill&&rx.fills.length){const last=new Date(rx.fills[rx.fills.length-1]+'T12:00');const since=Math.round((today-last)/864e5);if(since<rx.ds*0.8){res.status='Rejected';res.lines.push({plan:plans[0]?planName(plans[0]):'Plan',code:'Refill too soon',msg:`Last filled ${since} days ago for a ${rx.ds}-day supply. Refer to the pharmacist.`});return res}}
 if(!plans.length){res.status='Cash';res.pay=total;res.lines.push({plan:'No plan',code:'Cash',msg:'No drug plan on file. Patient pays the full amount.'});return res}
 let left=total;for(const pl of plans){if(pl.t==='Private'&&pl.card&&pl.mid!==pl.card){res.status='Rejected';res.lines.push({plan:planName(pl),code:'Invalid member ID',msg:'The member ID does not match the plan\'s records. Check the card and profile.'});return res}
  const paid=pl.t==='Private'?+(left*0.8).toFixed(2):+(left-2).toFixed(2);res.lines.push({plan:planName(pl),code:'Paid',msg:`Plan paid $${paid.toFixed(2)}`,paid});left=+(left-paid).toFixed(2);if(left<=0)break}
 res.pay=Math.max(0,left);return res}
const planName=pl=>pl.t==='Private'?`${pl.car} · ${pl.rel}`:pl.t==='ODB'?'Ontario Drug Benefit':pl.t;

/* ---------- missions ---------- */
const findRx=(pt,dr)=>ST.rx.filter(r=>r.pt===pt&&r.dr===dr&&r.no>=100300);
const MS=[
 {t:'Find the right patient',d:'Two patients are named John Smith. Update the phone number of the John Smith born 9 May 1990 to 905-555-0123. Do not change the other John Smith.',chk:()=>P(5).ph.replace(/\D/g,'')==='9055550123'&&P(4).ph==='416-555-0188'||'Patient born 1990-05-09 should have phone 905-555-0123, and the 1975 John Smith must be unchanged.'},
 {t:'Add an allergy',d:'Maria Lopez tells you she is allergic to sulfa drugs. Add the allergy to her profile.',chk:()=>P(1).al.some(a=>/sulfa/i.test(a))||'Add "Sulfa" to Maria Lopez\'s allergies.'},
 {t:'Create a new profile',d:'New patient: Leila Haddad, born 18 April 1995, female, phone 289-555-0177, no known allergies. Plan: Maple Life (practice), group G2290, member ID MLP-410876, relationship Self.',chk:()=>{const p=ST.pts.find(x=>norm(x.fn)==='leila'&&norm(x.ln)==='haddad');if(!p)return 'No profile for Leila Haddad yet.';if(p.dob!=='1995-04-18')return 'Check the date of birth.';if(p.ph.replace(/\D/g,'')!=='2895550177')return 'Check the phone number.';if(!p.nka)return 'Record no known allergies.';const pl=p.plans.find(x=>x.t==='Private');if(!pl||pl.grp!=='G2290'||pl.mid!=='MLP-410876'||pl.rel!=='Self')return 'Check the plan: group G2290, ID MLP-410876, relationship Self.';return true}},
 {t:'Enter a new prescription',d:'Dr. Priya Natarajan prescribes for Aisha Rahman: metformin 500 mg tablets, sig 1 T PO BID, quantity 60, 2 refills. Enter and bill it.',chk:()=>{const r=findRx(3,'P-1001')[0];if(!r)return 'No metformin 500 mg prescription for Aisha Rahman yet.';if(r.pr!=='D1')return 'Wrong prescriber.';if(r.q!==60||r.rf!==2)return 'Quantity should be 60 with 2 refills.';if(!/twice daily/i.test(r.dir))return 'Directions should read twice daily.';if(r.ds!==30)return 'Days supply should be 30.';const c=ST.claims.find(c=>c.rx===r.no&&c.status==='Paid');if(!c||!c.lines.some(l=>l.plan==='OHIP+'))return 'Bill it: Aisha is 24 or under with no private plan, so OHIP+ should pay.';return true}},
 {t:'Handle an allergy alert',d:'Dr. Thomas Wright prescribes amoxicillin 500 mg capsules for Daniel Chen: 1 C PO TID x10d, quantity 30. Enter it and respond correctly to any alert.',chk:()=>{const r=findRx(2,'P-1040')[0];if(!r)return 'No amoxicillin prescription for Daniel Chen yet.';if(r.dur==='override')return 'You overrode the allergy alert. Assistants never override: send it to the pharmacist.';if(r.dur!=='sent')return 'Enter it and use "Send to pharmacist" on the alert.';return true}},
 {t:'Fix a rejected claim',d:'Dr. Priya Natarajan prescribes atorvastatin 20 mg for John Smith (born 30 January 1975): 1 T PO QHS, quantity 90. The patient\'s card shows member ID BRT-55021. Get the claim paid.',chk:()=>{const r=findRx(4,'P-1011')[0];if(!r)return 'No atorvastatin 20 mg prescription for the 1975 John Smith yet.';if(P(4).plans[0].mid!=='BRT-55021')return 'The member ID in the profile still does not match the card.';if(!ST.claims.some(c=>c.rx===r.no&&c.status==='Paid'))return 'Resubmit the claim after fixing the ID.';return true}},
 {t:'Bill two plans in order',d:'Elena Rossi, NP prescribes rosuvastatin 10 mg for Grace Okafor: 1 T PO OD, quantity 30. Grace has her own plan through work and her spouse\'s plan. Make sure the plans are in the right order, then bill.',chk:()=>{const r=findRx(6,'P-1012')[0];if(!r)return 'No rosuvastatin prescription for Grace Okafor yet.';const c=ST.claims.filter(c=>c.rx===r.no&&c.status==='Paid').pop();if(!c)return 'Bill the prescription.';if(c.lines.length<2)return 'Both plans should be billed.';if(!/Self/.test(c.lines[0].plan))return 'Her own plan (relationship Self) must be primary. Reorder the plans in her profile and bill again.';return true}},
 {t:'Refill too soon',d:'Maria Lopez asks for a refill of her ramipril today. Process the refill request and respond correctly to the result.',chk:()=>{const r=ST.rx.find(x=>x.no===100231);if(!ST.claims.some(c=>c.rx===100231&&c.status==='Rejected'))return 'Process the refill from her profile first.';if(!r.referred)return 'The claim was rejected. Use "Refer to pharmacist".';if(r.fills.length>1)return 'The refill was filled anyway. Too-soon refills go to the pharmacist.';return true}},
 {t:'Fill, check and release',d:'Take Aisha Rahman\'s metformin prescription (from task 4) through the workflow: fill it with the right stock, send it for the check, have the pharmacist check it, and release it at pick-up with two identifiers.',chk:()=>{const r=findRx(3,'P-1001')[0];if(!r)return 'Do task 4 first.';if(r.wrongStock)return 'A wrong stock bottle was scanned. Reset and try again, matching the product code.';if(r.st!=='Picked up')return `The prescription is at "${r.st}". Keep going until it is picked up.`;return true}},
 {t:'Order and receive stock',d:'Create the suggested order for items below their minimum, send it, then receive the invoice and enter the quantities that arrived.',chk:()=>{const low=CAT.filter(c=>INV(c.id).oh<c.mn);if(!ST.inv||!ST.inv.recd)return 'Create, send and receive the order.';if(low.length)return 'Some items are still below their minimum: '+low.map(fullName).join(', ');return true}}
];

/* ---------- rendering ---------- */
function root(){return $('#simApp')}
function render(){if(!root())return;
 $$('#simTabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===VIEW));
 const f=FLASH;FLASH='';
 const v={patients:vPatients,profile:vProfile,newpt:vNewPt,newrx:vNewRx,queue:vQueue,claims:vClaims,inv:vInv}[VIEW]();
 $('#simBody').innerHTML=(f?`<div class="simflash">${f}</div>`:'')+v;renderMissions()}
const ptLabel=p=>`${esc(p.ln)}, ${esc(p.fn)}`;
function vPatients(){const q=norm($('#simQ')&&$('#simQ').value);return `<div class="row" style="margin-bottom:10px"><input id="simQ" type="search" placeholder="Search name, date of birth or phone" value="${esc(q)}" aria-label="Search patients" style="flex:1;min-width:200px"><button class="pri" data-a="newpt">+ New patient</button></div>
 <div class="scroll"><table class="simt"><thead><tr><th>Name</th><th>Date of birth</th><th>Age</th><th>Phone</th><th>Plans</th></tr></thead><tbody>${ST.pts.filter(p=>!q||norm(p.fn+' '+p.ln+' '+p.ln+', '+p.fn+' '+p.dob+' '+p.ph).includes(q)||p.ph.replace(/\D/g,'').includes(q.replace(/\D/g,'')||'#')).map(p=>`<tr data-pt="${p.id}" tabindex="0"><td><b>${ptLabel(p)}</b></td><td>${p.dob}</td><td>${age(p.dob)}</td><td>${esc(p.ph)}</td><td>${plansFor(p).map(planName).map(esc).join('<br>')||'None'}</td></tr>`).join('')}</tbody></table></div><p class="small muted">Tip: there are two John Smiths. Always check the date of birth.</p>`}
function vProfile(){const p=P(CUR);if(!p)return vPatients();const rxs=ST.rx.filter(r=>r.pt===p.id);
 return `<div class="row" style="justify-content:space-between"><h3 style="margin:0">${ptLabel(p)} <span class="small muted">· ${p.dob} · age ${age(p.dob)}</span></h3><button data-a="patients">← Back to search</button></div>
 <div class="simgrid"><label class="f">First name<input id="pfFn" value="${esc(p.fn)}"></label><label class="f">Last name<input id="pfLn" value="${esc(p.ln)}"></label><label class="f">Date of birth<input id="pfDob" value="${esc(p.dob)}" placeholder="YYYY-MM-DD"></label><label class="f">Phone<input id="pfPh" value="${esc(p.ph)}"></label><label class="f" style="grid-column:1/-1">Address<input id="pfAd" value="${esc(p.ad)}"></label><label class="f">Conditions<input id="pfCond" value="${esc(p.cond)}"></label><label class="f">Preferences<input id="pfPref" value="${esc(p.pref)}"></label></div>
 <div class="row" style="margin:8px 0"><b>Allergies:</b> ${p.al.length?p.al.map((a,i)=>`<span class="tag">${esc(a)} <button class="xs" data-delal="${i}" aria-label="Remove ${esc(a)}">✕</button></span>`).join(' '):(p.nka?'<span class="tag g">NKA (no known allergies)</span>':'<span class="tag" style="background:#c62839;color:#fff">Not recorded</span>')}<input id="pfAl" placeholder="Add allergy" style="width:10em"><button data-a="addal">Add</button><label class="small"><input type="checkbox" id="pfNka" ${p.nka?'checked':''}> NKA</label></div>
 <h4 style="margin:12px 0 4px">Drug plans (top = primary)</h4>${p.plans.length?p.plans.map((pl,i)=>`<div class="simplan">${pl.t==='Private'?`<label class="f">Carrier<input data-pl="${i}" data-k="car" value="${esc(pl.car)}"></label><label class="f">Group<input data-pl="${i}" data-k="grp" value="${esc(pl.grp)}"></label><label class="f">Member ID<input data-pl="${i}" data-k="mid" value="${esc(pl.mid)}"></label><label class="f">Relationship<select data-pl="${i}" data-k="rel">${['Self','Spouse','Dependent'].map(r=>`<option ${pl.rel===r?'selected':''}>${r}</option>`).join('')}</select></label>`:`<b>${esc(planName(pl))}</b>`}<div class="row">${i>0?`<button class="small" data-up="${i}">Move up</button>`:''}<button class="small" data-delpl="${i}">Remove</button></div></div>`).join(''):'<p class="small muted">No plans on file. Public plans (ODB for 65+, OHIP+ for 24 and under without private coverage) are applied automatically in this practice system.</p>'}
 <button class="small" data-a="addpl">+ Add private plan</button>
 <div class="row" style="margin-top:12px"><button class="pri" data-a="savept">Save profile</button><button data-a="rxfor">New prescription for this patient</button></div>
 <h4 style="margin:16px 0 4px">Prescriptions</h4><div class="scroll"><table class="simt"><thead><tr><th>Rx</th><th>Drug</th><th>Directions</th><th>Qty</th><th>Refills left</th><th>Last fill</th><th>Status</th><th></th></tr></thead><tbody>${rxs.map(r=>`<tr><td>${r.no}</td><td>${esc(fullName(D(r.dr)))}</td><td>${esc(r.dir)}</td><td>${r.q}</td><td>${r.rf}</td><td>${r.fills.slice(-1)[0]||'–'}</td><td>${esc(r.st)}</td><td>${r.st==='Picked up'&&r.rf>0?`<button class="small" data-refill="${r.no}">Refill</button>`:''}${r.st==='Claim rejected'||r.st==='Entered'?`<button class="small" data-rebill="${r.no}">${r.st==='Entered'?'Reverse and rebill':'Resubmit claim'}</button>`:''}${r.rej?`<button class="small" data-refer="${r.no}">Refer to pharmacist</button>`:''}</td></tr>`).join('')||'<tr><td colspan="8" class="muted">None</td></tr>'}</tbody></table></div>`}
function vNewPt(){return `<h3>New patient</h3><div class="simgrid"><label class="f">First name<input id="npFn"></label><label class="f">Last name<input id="npLn"></label><label class="f">Date of birth<input id="npDob" placeholder="YYYY-MM-DD"></label><label class="f">Sex<select id="npSex"><option></option><option>F</option><option>M</option><option>X</option></select></label><label class="f">Phone<input id="npPh"></label><label class="f">Address<input id="npAd"></label></div>
 <div class="row" style="margin:10px 0"><label class="f">Allergies (comma separated)<input id="npAl" style="width:16em"></label><label class="small" style="align-self:end"><input type="checkbox" id="npNka"> No known allergies</label></div>
 <h4 style="margin:10px 0 4px">Private plan (optional)</h4><div class="simgrid"><label class="f">Carrier<input id="npCar"></label><label class="f">Group<input id="npGrp"></label><label class="f">Member ID<input id="npMid"></label><label class="f">Relationship<select id="npRel"><option>Self</option><option>Spouse</option><option>Dependent</option></select></label></div>
 <div class="row" style="margin-top:12px"><button class="pri" data-a="creatept">Create profile</button><button data-a="patients">Cancel</button></div>`}
function vNewRx(){const p=P(CUR);return `<h3>New prescription</h3>
 <div class="simgrid"><label class="f">Patient<select id="rxPt"><option value="">Choose patient…</option>${ST.pts.map(x=>`<option value="${x.id}" ${p&&p.id===x.id?'selected':''}>${ptLabel(x)} (${x.dob})</option>`).join('')}</select></label>
 <label class="f">Prescriber<select id="rxPr"><option value="">Choose…</option>${PRESC.map(d=>`<option value="${d.id}">${esc(d.n)} · ${esc(d.c)}</option>`).join('')}</select></label>
 <label class="f" style="grid-column:1/-1">Drug and strength<select id="rxDr"><option value="">Choose…</option>${CAT.map(c=>`<option value="${c.id}">${esc(fullName(c))} · ${c.id}${c.nc?' · controlled':''}</option>`).join('')}</select></label>
 <label class="f">Sig code<input id="rxSig" placeholder="e.g. 1 T PO BID" autocomplete="off"></label><label class="f">Quantity<input id="rxQ" type="number" min="1"></label>
 <label class="f">Days supply<span class="row" style="gap:6px"><input id="rxDs" type="number" min="1" style="width:7em"><button class="small" data-a="calcds">Calculate</button></span></label><label class="f">Refills<input id="rxRf" type="number" min="0" value="0"></label>
 <label class="f">Date written<input id="rxWd" value="${dISO(today)}"></label><label class="small" style="align-self:end"><input type="checkbox" id="rxNs"> No substitution</label></div>
 <div class="simsig" id="rxExp">Directions preview appears here as you type the sig.</div>
 <div class="row" style="margin-top:12px"><button class="pri" data-a="saverx">Save and bill</button><button data-a="patients">Cancel</button></div>
 <p class="small muted">Sig codes: T tablet, C capsule, ML, GTT drop, PUFF; PO, SL, INH, TOP, OD/OS/OU; OD, BID, TID, QID, QHS, Q4H…Q12H, PRN, AC, PC, CF; x7d for 7 days.</p>`}
function vQueue(){const rows=ST.rx.filter(r=>r.no>=100300||r.st!=='Picked up');const col={'Pharmacist review':'#c62839','Entered':'#4a5468','Filled':'#2451c7','Waiting for check':'#8a5a00','Ready for pick-up':'#00804f','Picked up':'#4a5468','Claim rejected':'#c62839'};
 return `<h3>Workflow queue</h3><p class="small muted">Entered → Filled → Waiting for check → Ready for pick-up → Picked up. Only the pharmacist or technician performs the check.</p><div class="scroll"><table class="simt"><thead><tr><th>Rx</th><th>Patient</th><th>Drug</th><th>Qty</th><th>Status</th><th>Next action</th></tr></thead><tbody>${rows.map(r=>{const p=P(r.pt);return `<tr><td>${r.no}</td><td>${ptLabel(p)}</td><td>${esc(fullName(D(r.dr)))}</td><td>${r.q}</td><td><span class="tag" style="background:${col[r.st]||'#4a5468'};color:#fff">${esc(r.st)}</span></td><td>${r.st==='Entered'?`<button class="small" data-fill="${r.no}">Fill</button>`:r.st==='Filled'?`<button class="small" data-tocheck="${r.no}">Send for check</button>`:r.st==='Waiting for check'?`<button class="small" data-rph="${r.no}">Pharmacist check (simulated)</button>`:r.st==='Ready for pick-up'?`<button class="small" data-pick="${r.no}">Pick-up</button>`:r.st==='Pharmacist review'?'<span class="small">Waiting for the pharmacist</span>':r.st==='Claim rejected'?`<button class="small" data-open="${r.pt}">Open profile</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="6" class="muted">Queue is empty.</td></tr>'}</tbody></table></div><div id="simAct"></div>`}
function vClaims(){return `<h3>Claims log</h3><p class="small muted">Practice amounts only. Real plan rules, fees and copays differ.</p><div class="scroll"><table class="simt"><thead><tr><th>Rx</th><th>Date</th><th>Total</th><th>Result</th><th>Details</th><th>Patient pays</th></tr></thead><tbody>${ST.claims.slice().reverse().map(c=>`<tr><td>${c.rx}</td><td>${c.when}</td><td>$${c.total.toFixed(2)}</td><td><b class="${c.status==='Rejected'?'fail':'pass'}">${c.status}</b></td><td>${c.lines.map(l=>`${esc(l.plan)}: ${esc(l.code)}. ${esc(l.msg)}`).join('<br>')}</td><td>${c.status==='Rejected'?'–':'$'+c.pay.toFixed(2)}</td></tr>`).join('')||'<tr><td colspan="6" class="muted">No claims yet.</td></tr>'}</tbody></table></div><h4>Activity</h4><pre class="simlog">${esc(ST.log.join('\n'))||'No activity yet.'}</pre>`}
function vInv(){const soon=CAT.filter(c=>(new Date(c.ex)-today)/864e5<=90);return `<h3>Inventory</h3><div class="row" style="margin-bottom:8px"><button class="pri" data-a="sugg">Create suggested order</button>${ST.order&&!ST.order.sent?'<button data-a="sendorder">Send order to wholesaler</button>':''}${ST.inv&&!ST.inv.recd?'<button data-a="recv">Receive invoice</button>':''}</div>
 ${ST.order&&!ST.order.sent?`<div class="simplan"><b>Suggested order (max minus on hand, for items below minimum)</b><ul class="k small">${ST.order.lines.map(l=>`<li>${esc(fullName(D(l.id)))}: ${l.q}</li>`).join('')}</ul></div>`:''}
 ${ST.inv&&!ST.inv.recd?`<div class="simplan"><b>Invoice from wholesaler. Count what arrived and enter it.</b>${ST.inv.lines.map((l,i)=>`<div class="row small" style="margin:4px 0"><span style="flex:1">${esc(fullName(D(l.id)))} · invoiced ${l.q}${l.short?` <i>(the tote has ${l.q-l.short})</i>`:''}</span><input type="number" data-rq="${i}" style="width:6em" aria-label="Received quantity"></div>`).join('')}<button class="pri" data-a="recvsave">Save received quantities</button></div>`:''}
 <div class="scroll"><table class="simt"><thead><tr><th>Code</th><th>Product</th><th>On hand</th><th>Min</th><th>Max</th><th>Expiry</th><th>Lot</th></tr></thead><tbody>${CAT.map(c=>{const iv=INV(c.id);return `<tr class="${iv.oh<c.mn?'low':''}"><td>${c.id}</td><td>${esc(fullName(c))}${c.nc?' <span class="tag">controlled</span>':''}${c.fr?' <span class="tag g">fridge</span>':''}</td><td><b>${iv.oh}</b>${iv.oh<c.mn?' ⚠':''}</td><td>${c.mn}</td><td>${c.mx}</td><td>${c.ex}${soon.includes(c)?' ⏳':''}</td><td>${c.lot}</td></tr>`}).join('')}</tbody></table></div><p class="small muted">⚠ below minimum · ⏳ expires within 90 days: pull it per pharmacy policy. Narcotic counts are the pharmacist's responsibility.</p>`}

function renderMissions(){const box=$('#simMis');if(!box)return;const i=+($('#simMsel')||{value:0}).value||0;const m=MS[i];const st=ST.miss[i];
 $('#simMd').textContent=m.d;$('#simMr').innerHTML=st===true?'<b class="pass">✓ Done. Well done.</b>':st?`<span class="fail">${esc(st)}</span>`:'';
 $('#simMn').textContent=`${MS.filter((_,k)=>ST.miss[k]===true).length} of ${MS.length} tasks done`}

/* ---------- actions ---------- */
function act(a,el){const p=P(CUR);
 if(a==='patients'){VIEW='patients';CUR=null}
 else if(a==='newpt')VIEW='newpt';
 else if(a==='rxfor')VIEW='newrx';
 else if(a==='addal'){const v=$('#pfAl').value.trim();if(v){p.al.push(v.charAt(0).toUpperCase()+v.slice(1));p.nka=false;log(`Allergy "${v}" added for ${p.fn} ${p.ln}`);save()}}
 else if(a==='addpl'){p.plans.push({t:'Private',car:'',grp:'',mid:'',rel:'Self'})}
 else if(a==='savept'){readProfile(p);save();log(`Profile saved: ${p.fn} ${p.ln}`);FLASH='Profile saved.'}
 else if(a==='creatept'){const v=k=>$('#np'+k).value.trim();const dob=v('Dob');if(!v('Fn')||!v('Ln')||!/^\d{4}-\d{2}-\d{2}$/.test(dob)){FLASH='Enter first name, last name and date of birth as YYYY-MM-DD.';render();return}
  const al=v('Al')?v('Al').split(',').map(x=>x.trim()).filter(Boolean):[];const nka=$('#npNka').checked;if(!al.length&&!nka){FLASH='Record allergies, or tick no known allergies. Never leave allergies blank.';render();return}
  const np={id:ST.nextPt++,fn:v('Fn'),ln:v('Ln'),dob,sex:v('Sex'),ph:v('Ph'),ad:v('Ad'),al,nka:nka&&!al.length,cond:'',plans:[],pref:''};if(v('Car')||v('Mid'))np.plans.push({t:'Private',car:v('Car'),grp:v('Grp'),mid:v('Mid'),rel:$('#npRel').value});
  ST.pts.push(np);CUR=np.id;VIEW='profile';log(`New profile: ${np.fn} ${np.ln}`);save();FLASH='Profile created.'}
 else if(a==='calcds'){const d=D($('#rxDr').value);const e=expandSig($('#rxSig').value,d&&d.u);const q=+$('#rxQ').value;if(e.perDay&&q){$('#rxDs').value=Math.round(q/e.perDay)}else FLASH_IN('Enter a drug, a sig with a frequency, and a quantity first. For PRN or puffers, enter days supply yourself.');return}
 else if(a==='saverx')return saveRx();
 else if(a==='sugg'){const lines=CAT.filter(c=>INV(c.id).oh<c.mn).map(c=>({id:c.id,q:c.mx-INV(c.id).oh}));ST.order={lines,sent:false};ST.inv=null;log(`Suggested order created: ${lines.length} lines`);save()}
 else if(a==='sendorder'){ST.order.sent=true;ST.inv={lines:ST.order.lines.map((l,i)=>({id:l.id,q:l.q,short:i===0?10:0})),recd:false};log('Order sent. Invoice and tote arrived.');save();FLASH='Order sent. The tote has arrived: count each item and receive the invoice. One line may be short.'}
 else if(a==='recv'){}
 else if(a==='recvsave'){const ins=$$('[data-rq]');if(ins.some(x=>x.value==='')){FLASH='Enter a received quantity for every line.';render();return}
  let bad=[];ST.inv.lines.forEach((l,i)=>{const got=+ins[i].value;const real=l.q-l.short;if(got!==real)bad.push(fullName(D(l.id)))});
  if(bad.length){FLASH='The counts do not match what is in the tote for: '+bad.map(esc).join(', ')+'. Count again. Report any shortage to the pharmacist.';render();return}
  ST.inv.lines.forEach((l,i)=>{INV(l.id).oh+=+ins[i].value});ST.inv.recd=true;ST.order=null;
  const sh=ST.inv.lines.filter(l=>l.short);log('Invoice received'+(sh.length?`; shortage reported: ${sh.map(l=>fullName(D(l.id))+' short '+l.short).join(', ')}`:''));save();FLASH='Invoice received. On-hand counts updated'+(sh.length?'. A shortage was recorded for the pharmacist to follow up.':'.')}
 render()}
function FLASH_IN(t){const e=$('#rxExp');if(e)e.innerHTML=`<span class="fail">${esc(t)}</span>`}
function readProfile(p){p.fn=$('#pfFn').value.trim();p.ln=$('#pfLn').value.trim();p.dob=$('#pfDob').value.trim();p.ph=$('#pfPh').value.trim();p.ad=$('#pfAd').value.trim();p.cond=$('#pfCond').value.trim();p.pref=$('#pfPref').value.trim();p.nka=$('#pfNka').checked&&!p.al.length;
 $$('[data-pl]').forEach(i=>{const pl=p.plans[+i.dataset.pl];if(pl)pl[i.dataset.k]=i.value.trim()})}
let PENDING=null;
function saveRx(){const pt=+$('#rxPt').value,pr=$('#rxPr').value,dr=$('#rxDr').value,sig=$('#rxSig').value.trim(),q=+$('#rxQ').value,ds=+$('#rxDs').value,rf=+$('#rxRf').value;
 const miss=[!pt&&'patient',!pr&&'prescriber',!dr&&'drug',!sig&&'sig',!q&&'quantity',!ds&&'days supply'].filter(Boolean);if(miss.length){FLASH_IN('Missing: '+miss.join(', ')+'.');return}
 const d=D(dr),p=P(pt);const e=expandSig(sig,d.u);
 const rx={no:ST.nextRx++,pt,pr,dr,sig,dir:e.txt,q,ds,rf,ns:$('#rxNs').checked,wd:$('#rxWd').value,st:'Entered',fills:[],claims:[]};
 const alerts=[];const al=p.al.map(norm);
 if(al.some(a=>a.includes('penicillin'))&&(d.cl==='penicillin'||d.cl==='cephalosporin'))alerts.push(`Allergy: patient is allergic to penicillin and ${d.n} is ${d.cl==='penicillin'?'a penicillin':'a cephalosporin (possible cross-sensitivity)'}.`);
 if(al.some(a=>a.includes('sulfa'))&&/sulfa/.test(d.n))alerts.push('Allergy: sulfa.');
 const dup=ST.rx.find(r=>r.pt===pt&&r.st!=='Picked up'&&D(r.dr).cl===d.cl);if(dup)alerts.push(`Duplicate therapy: ${fullName(D(dup.dr))} is already active.`);
 if(d.nc)alerts.push('Controlled substance: pharmacist review of the prescription is required.');
 if(e.perDay&&Math.abs(q/e.perDay-ds)>1)alerts.push(`Days supply ${ds} does not match quantity ${q} at ${e.perDay} per day (${Math.round(q/e.perDay)} days).`);
 if(alerts.length){PENDING=rx;$('#simBody').insertAdjacentHTML('afterbegin',`<div class="simmodal" role="alertdialog" aria-label="Alert"><h3>⚠ Alert</h3><ul class="k">${alerts.map(a=>`<li>${esc(a)}</li>`).join('')}</ul><div class="row"><button class="pri" data-a2="send">Send to pharmacist</button><button data-a2="over">Override and continue</button><button data-a2="back">Go back and edit</button></div></div>`);return}
 finishRx(rx,null)}
function finishRx(rx,dur){if(dur)rx.dur=dur;ST.rx.push(rx);const p=P(rx.pt);log(`Rx ${rx.no} entered for ${p.fn} ${p.ln}: ${fullName(D(rx.dr))}`);
 if(dur==='sent'){rx.st='Pharmacist review';log(`Rx ${rx.no} sent to pharmacist with alert`);FLASH='Sent to the pharmacist with the alert. That is the right move for an assistant.';VIEW='queue';save();render();return}
 bill(rx,false);VIEW='queue';save();render()}
function bill(rx,isRefill){const c=adjudicate(rx,isRefill);ST.claims.push(c);
 if(c.status==='Rejected'){rx.rej=c.lines[0].code;rx.st=isRefill?rx.st:'Claim rejected';log(`Claim for Rx ${rx.no} rejected: ${c.lines[0].code}`);FLASH=`Claim rejected: ${esc(c.lines[0].code)}. ${esc(c.lines[0].msg)}`}
 else{rx.rej=null;if(isRefill){rx.fills.push(dISO(today));rx.rf--;rx.st='Entered'}else if(rx.st==='Claim rejected'||rx.st==='Entered')rx.st='Entered';log(`Claim for Rx ${rx.no}: ${c.status}, patient pays $${c.pay.toFixed(2)}`);FLASH=`Claim ${c.status.toLowerCase()}. Patient pays $${c.pay.toFixed(2)} (practice amount).`}}
function fillDialog(no){const r=ST.rx.find(x=>x.no===no),d=D(r.dr);const opts=[d,...CAT.filter(c=>c!==d&&(c.n===d.n||c.n.split(' ')[0]===d.n.split(' ')[0]||c.u===d.u)).slice(0,3)].sort(()=>Math.random()-.5);
 $('#simAct').innerHTML=`<div class="simplan"><b>Fill Rx ${no}: ${esc(fullName(d))}, quantity ${r.q}</b><p class="small">Label: ${esc(r.dir)}. Pick the stock bottle and scan it.</p><div class="row">${opts.map(o=>`<button class="small" data-stock="${o.id}" data-rx="${no}">${esc(fullName(o))}<br><span class="muted">${o.id} · lot ${o.lot}</span></button>`).join('')}</div></div>`}
document.addEventListener('click',e=>{if(!root()||!root().contains(e.target))return;const b=e.target.closest('button,[data-pt]');if(!b)return;const ds=b.dataset;
 if(ds.v){VIEW=ds.v;if(ds.v!=='newrx')CUR=VIEW==='profile'?CUR:null;render();return}
 if(ds.a)return act(ds.a,b);
 if(ds.pt){CUR=+ds.pt;VIEW='profile';render();return}
 if(ds.open){CUR=+ds.open;VIEW='profile';render();return}
 if(ds.delal!=null){P(CUR).al.splice(+ds.delal,1);save();render();return}
 if(ds.delpl!=null){readProfile(P(CUR));P(CUR).plans.splice(+ds.delpl,1);save();render();return}
 if(ds.up!=null){const pl=P(CUR).plans;readProfile(P(CUR));const i=+ds.up;[pl[i-1],pl[i]]=[pl[i],pl[i-1]];save();log('Plan order changed');render();return}
 if(ds.a2){const rx=PENDING;PENDING=null;if(ds.a2==='back'){$('.simmodal').remove();ST.nextRx--;return}finishRx(rx,ds.a2==='send'?'sent':'override');return}
 if(ds.rebill){const r=ST.rx.find(x=>x.no===+ds.rebill);if(r.st==='Entered')log(`Claim for Rx ${r.no} reversed`);bill(r,false);save();render();return}
 if(ds.refill){const r=ST.rx.find(x=>x.no===+ds.refill);bill(r,true);save();render();return}
 if(ds.refer){const r=ST.rx.find(x=>x.no===+ds.refer);r.referred=true;r.rej=null;log(`Rx ${r.no} referred to pharmacist`);FLASH='Referred to the pharmacist. Correct: too-soon refills are the pharmacist\'s decision.';save();render();return}
 if(ds.fill){fillDialog(+ds.fill);return}
 if(ds.stock){const r=ST.rx.find(x=>x.no===+ds.rx);if(ds.stock!==r.dr){r.wrongStock=true;save();$('#simAct').insertAdjacentHTML('afterbegin','<p class="fail"><b>Scan mismatch!</b> This product does not match the label. Put it back and pick the right one.</p>');return}
  const iv=INV(r.dr);iv.oh=Math.max(0,iv.oh-r.q);r.st='Filled';log(`Rx ${r.no} filled and scanned`);FLASH='Scan matched. Filled.';save();render();return}
 if(ds.tocheck){const r=ST.rx.find(x=>x.no===+ds.tocheck);r.st='Waiting for check';log(`Rx ${r.no} sent for check`);save();render();return}
 if(ds.rph){const r=ST.rx.find(x=>x.no===+ds.rph);r.st='Ready for pick-up';if(!r.fills.length)r.fills.push(dISO(today));log(`Rx ${r.no} checked by pharmacist (simulated)`);FLASH='The pharmacist checked it (simulated). Assistants never do this step.';save();render();return}
 if(ds.pick){const r=ST.rx.find(x=>x.no===+ds.pick);$('#simAct').innerHTML=`<div class="simplan"><b>Pick-up for Rx ${r.no}.</b> The patient at the counter says: "I'm here for ${esc(P(r.pt).fn)}'s prescription." Confirm two identifiers.<div class="row" style="margin-top:6px"><label class="f">Full name<input id="puN"></label><label class="f">Date of birth<input id="puD" placeholder="YYYY-MM-DD"></label><button class="pri" data-pu="${r.no}" style="align-self:end">Confirm and release</button></div></div>`;return}
 if(ds.pu){const r=ST.rx.find(x=>x.no===+ds.pu),p=P(r.pt);const n=norm($('#puN').value),dob=$('#puD').value.trim();if(n!==norm(p.fn+' '+p.ln)&&n!==norm(p.ln+', '+p.fn)||dob!==p.dob){$('#simAct').insertAdjacentHTML('afterbegin','<p class="fail">The identifiers do not match the profile. Do not release. Check the name and date of birth.</p>');return}
  r.st='Picked up';log(`Rx ${r.no} picked up after two-identifier check`);FLASH='Released safely after confirming two identifiers. Offer counselling with the pharmacist.';save();render();return}
});
document.addEventListener('input',e=>{if(e.target.id==='simQ'){const pos=e.target.selectionStart;render();const q=$('#simQ');q.focus();q.setSelectionRange(pos,pos)}
 if(e.target.id==='rxSig'||e.target.id==='rxDr'){const d=D($('#rxDr').value);const x=expandSig($('#rxSig').value,d&&d.u);$('#rxExp').innerHTML=x.txt?`<b>Label directions:</b> ${esc(x.txt)}${x.warn.map(w=>`<br><span class="fail">⚠ ${esc(w)}</span>`).join('')}`:'Directions preview appears here as you type the sig.'}});
document.addEventListener('change',e=>{if(e.target.id==='rxDr'){const d=D(e.target.value);const x=expandSig($('#rxSig').value,d&&d.u);if(x.txt)$('#rxExp').innerHTML=`<b>Label directions:</b> ${esc(x.txt)}`}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.pt){CUR=+e.target.dataset.pt;VIEW='profile';render()}});

window.SIM={init(){const host=$('#simHost');if(!host)return;
 host.innerHTML=`<div class="panel" id="simMis"><div class="row" style="justify-content:space-between"><label class="f">Practice task<select id="simMsel">${MS.map((m,i)=>`<option value="${i}">${i+1}. ${esc(m.t)}</option>`).join('')}</select></label><span class="small muted" id="simMn"></span></div><p id="simMd" style="margin:10px 0"></p><div class="row"><button class="pri" id="simChk">Check my work</button><button id="simReset" class="small">Reset practice data</button></div><div id="simMr" style="margin-top:8px"></div></div>
 <div class="sim" id="simApp"><div class="simbar"><b>RxPractice</b><span class="small">Training system · invented patients and data</span></div><div class="simtabs" id="simTabs"><button data-v="patients">Patients</button><button data-v="newrx">New Rx</button><button data-v="queue">Workflow</button><button data-v="claims">Claims</button><button data-v="inv">Inventory</button></div><div class="simbody" id="simBody"></div></div>`;
 $('#simMsel').onchange=renderMissions;
 $('#simChk').onclick=()=>{const i=+$('#simMsel').value;let r;try{r=MS[i].chk()}catch(e){r='Not finished yet.'}ST.miss[i]=r;save();renderMissions()};
 $('#simReset').onclick=()=>{const miss=ST.miss;ST=freshState();ST.miss={};save();VIEW='patients';CUR=null;render()};
 render()}};
})();
