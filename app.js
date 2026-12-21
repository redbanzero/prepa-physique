/* Prépa Physique : code de l’appli */
{
/* ---------- utilitaires ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const r1=x=>Math.round(x*10)/10;
const fr=(x,d=0)=>Number(x||0).toLocaleString('fr-FR',{maximumFractionDigits:d});
const frIn=(x,d=1)=>fr(x,d).replace(/\s/g,'');
const uid=()=>Math.random().toString(36).slice(2,10);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const MOISL=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
const p2=n=>String(n).padStart(2,'0');
const dstr=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const pdate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const monday=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
function wkey(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y=t.getUTCFullYear();const w=Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7);return y+'-W'+p2(w)}
let VDAY=null;
const qT=()=>VDAY?pdate(VDAY).getTime()+12*36e5:Date.now();
const today=()=>VDAY||dstr();
const realToday=()=>dstr();
const curKey=()=>wkey(VDAY?pdate(VDAY):new Date());
const realKey=()=>wkey(new Date());
const prevKey=()=>wkey(addDays(monday(new Date()),-7));
function weekKeys(n){const o=[];let m=monday(new Date());for(let i=0;i<n;i++){o.unshift(wkey(m));m=addDays(m,-7)}return o}
const dayLabel=s=>{const d=pdate(s);return JOURS[d.getDay()]+' '+d.getDate()+' '+MOIS[d.getMonth()]};
function fmtDur(sec){sec=Math.round(sec||0);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?`${h}:${p2(m)}:${p2(s)}`:`${m}:${p2(s)}`}
function parseDur(str,single='min'){const p=String(str||'').trim().replace(',','.').split(/[:h']/).filter(x=>x!=='').map(Number);if(!p.length||p.some(isNaN))return 0;if(p.length===1)return single==='min'?p[0]*60:p[0];if(p.length===2)return p[0]*60+p[1];return p[0]*3600+p[1]*60+p[2]}
const toMin=t=>{const [h,m]=String(t||'0:0').split(':').map(Number);return h*60+(m||0)};
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return isNaN(x)?0:x};

/* ---------- référentiels ---------- */
const SPORT={muscu:{n:'Renforcement',c:'#ff8a1e'},course:{n:'Cardio',c:'#35e08a'},basket:{n:'Autre activité',c:'#b46cff'},autre:{n:'Autre activité',c:'#b46cff'}};
const sLabel=s=>s.sport==='basket'?'Basket':s.sport==='autre'?(s.name||'Autre activité'):s.sport==='course'?(s.type||'Course'):s.wod?'Renforcement · '+s.wod.label:s.quickEx?'Exercices rapides':'Renforcement';
const ACTS=['Padel','Tennis','Tennis de table','Badminton','Football','Handball','Volley','Rugby','Escalade','Randonnée','Arts martiaux','Boxe','Danse'];
const ACTI={Padel:'<ellipse cx="10" cy="9" rx="5.5" ry="6"/><path d="M13.6 13.6l6 6"/><circle cx="8.5" cy="7.5" r=".7"/><circle cx="11.5" cy="7.5" r=".7"/><circle cx="10" cy="10.5" r=".7"/><circle cx="19" cy="5" r="1.6"/>',
 'Tennis':'<ellipse cx="9.5" cy="9" rx="5" ry="6.2" transform="rotate(-35 9.5 9)"/><path d="M13.2 13.2l6.3 6.3M6.5 6.5l6 5M6 10l5-4.5"/><circle cx="19" cy="5" r="1.8"/>',
 'Tennis de table':'<circle cx="9.5" cy="9.5" r="6"/><path d="M13.8 13.8l5.6 5.6"/><circle cx="18.6" cy="5.4" r="1.5"/>',
 'Badminton':'<path d="M12 21a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zM10 19L6.5 5.5M14 19l3.5-13.5M12 19V4.5M7.6 10h8.8"/>',
 'Football':'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l4 3-1.5 5h-5L8 10.5z"/>',
 'Handball':'<circle cx="12" cy="12" r="8"/><path d="M4.6 9.5c5 1.6 9.8 1.6 14.8 0M4.6 14.5c5-1.6 9.8-1.6 14.8 0M12 4v16"/>',
 'Volley':'<circle cx="12" cy="12" r="8"/><path d="M12 4c-1 5 1 9 7 11M5 9c4-1 8 1 9 7M7 18.2c2-4 6-6 12-5"/>',
 'Rugby':'<ellipse cx="12" cy="12" rx="9" ry="5.5" transform="rotate(-35 12 12)"/><path d="M9 15l6-6M10.3 11.7l2 2M11.8 10.2l2 2"/>',
 'Escalade':'<path d="M3 20l6-11 4 6 2.5-3.5L21 20z"/><circle cx="16.5" cy="6" r="1.6"/>',
 'Randonnée':'<circle cx="11" cy="4.5" r="1.7"/><path d="M11 7.5l-1.5 6 3 2.5 1 4.5M9.5 13.5L7 20M11 8.5l3 2.5M17 7.5l-1 13"/>',
 'Arts martiaux':'<path d="M5 8.5c4-2 10-2 14 0M5.5 12h13M9.5 12l-2.5 8M14.5 12l2.5 8M12 12l-1.5 3M12 12l1.5 3"/>',
 'Boxe':'<path d="M7 11V8a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-1v3H8v-4.5A3 3 0 0 1 7 11z"/><path d="M7 11h4.5"/>',
 'Danse':'<circle cx="12" cy="4.5" r="1.7"/><path d="M12 7v6l-3 7M12 13l4 3-1 4M12 9l5-3M12 9l-5 2"/>'};
const ICON={
muscu:'<rect x="1.6" y="9.2" width="2.4" height="5.6" rx="1"/><rect x="4.4" y="6.4" width="3" height="11.2" rx="1.3"/><rect x="16.6" y="6.4" width="3" height="11.2" rx="1.3"/><rect x="20" y="9.2" width="2.4" height="5.6" rx="1"/><path d="M7.4 12h9.2"/>',
course:'<path d="M12 20.4s-7.6-4.6-9-9.5C2.1 7.7 4.2 4.4 7.6 4.4c1.9 0 3.4 1 4.4 2.5 1-1.5 2.5-2.5 4.4-2.5 3.4 0 5.5 3.3 4.6 6.5-1.4 4.9-9 9.5-9 9.5z"/><path d="M4.6 12.2h3.6l1.6-3.1 2.6 6 1.6-2.9h5.4"/>',
basket:'<circle cx="12" cy="12" r="9.4"/><path d="M2.6 12h18.8M12 2.6v18.8M5.4 5.3c1.9 1.8 2.9 4.2 2.9 6.7s-1 4.9-2.9 6.7M18.6 5.3c-1.9 1.8-2.9 4.2-2.9 6.7s1 4.9 2.9 6.7"/>',
nuit:'<path d="M19.5 14.6A8.4 8.4 0 1 1 9.4 4.5a6.8 6.8 0 0 0 10.1 10.1z"/><path d="M16.4 3.4l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>',
alim:'<path d="M12 7.2c-1.6-2-5.6-2.1-6.6 1.5-1 3.7 1.6 9.3 4.1 10.8 1 .6 1.7.2 2.5.2s1.5.4 2.5-.2c2.5-1.5 5.1-7.1 4.1-10.8-1-3.6-5-3.5-6.6-1.5z"/><path d="M12 7.2c0-2 1-3.6 2.6-4.2"/>',
mental:'<path d="M8 21.5v-3.2C5.6 16.9 4.2 14.3 4.2 11.4 4.2 6.7 8 3 12.6 3c4.2 0 7.4 3 7.6 6.9l1.7 3.4h-1.9v2.6a2.3 2.3 0 0 1-2.3 2.3H15.6v3.3"/><path style="stroke-width:1.05" d="M9.6 8.2h1.6a1.05 1.05 0 1 1 2.1 0h1.6v1.6a1.05 1.05 0 1 1 0 2.1v1.6h-1.6a1.05 1.05 0 1 0-2.1 0H9.6v-1.6a1.05 1.05 0 1 0 0-2.1z"/>',
street:'<path d="M3.5 4h17"/><circle cx="12" cy="9" r="2"/><path d="M8 4.5l4 7 4-7M12 11.5v4.5l-2.5 4.5M12 16l2.5 4.5"/>',
skill:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.4l-5.4 3 1.3-6-4.5-4.1 6-.7z"/>',
flash:'<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
run:'<circle cx="14" cy="4.5" r="1.8"/><path d="M8 21l3-6 3 2v4M11 15l1-5-3 1-2 3M12 10l3 3h3"/>',
bike:'<circle cx="6" cy="16" r="3.6"/><circle cx="18" cy="16" r="3.6"/><path d="M6 16l4-7h5l3 7M10 9l2 7h-6M14 6h2.5"/>',
act:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.5"/>',
plate:'<circle cx="12" cy="13" r="7.5"/><circle cx="12" cy="13" r="4"/><path d="M3 3v6M5 3v6M3 6h2M4 9v12M20 3c-1.5 1-2 3-2 5s1 2.5 2 2.5V21"/>',
scale:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 9a5.5 5.5 0 0 1 8 0l-2.2 2.4a2.5 2.5 0 0 0-3.6 0z"/>',
rise:'<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 4v4M5 9l2 1.6M19 9l-2 1.6M9 21h6"/>',
sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
snack:'<path d="M12 7.2c-1.6-2-5.6-2.1-6.6 1.5-1 3.7 1.6 9.3 4.1 10.8 1 .6 1.7.2 2.5.2s1.5.4 2.5-.2c2.5-1.5 5.1-7.1 4.1-10.8-1-3.6-5-3.5-6.6-1.5z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
moon:'<path d="M19.5 14.6A8.4 8.4 0 1 1 9.4 4.5a6.8 6.8 0 0 0 10.1 10.1z"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
bars:'<path d="M4 20V12M9.3 20V6M14.6 20v-9M20 20V9"/>',
warn:'<path d="M12 3.5L2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.1"/>',
list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>',
redo:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.5"/>',
batt:'<rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M21.5 10.5v3M6 10.5v3M9.5 10.5v3"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
prog:'<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M8 8.5h8M8 12.5h8M8 16.5h4.5"/>',
fire:'<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.3 3.4-8.8 2.5 1.4 3.4 3.6 3.6 5.4 1-.8 1.6-2 1.8-3.4 2.3 1.9 4.2 4.4 4.2 7.1 0 3.4-2.6 5.9-6.5 5.9z"/>'};
const GROUPS={dos:'Dos',pecs:'Pectoraux',epaules:'Épaules',jambes:'Jambes',post:'Ischios / fessiers',triceps:'Triceps',biceps:'Biceps',abdos:'Abdos',lombaires:'Lombaires'};
const EQ={pdc:'Poids du corps',haltere:'Haltères',barre:'Barre',poulie:'Poulie',machine:'Machine',elastique:'Élastique',kb:'Kettlebell'};
/* [id, nom, groupe, type, k, famille de mouvement, matériel]  p = poids du corps (1 rep = k reps de référence), c = charge (k × poids de corps = 1 rep de référence), t = temps */
const EX_RAW=[
['tractions','Tractions','dos','p',1,'hang','pdc'],['chin-up','Tractions supination','dos','p',.95,'hang','pdc'],['australiennes','Tractions australiennes','dos','p',.45,'austr','pdc'],['muscle-up','Muscle-up','dos','p',1.7,'mu','pdc'],
['tirage-vertical','Tirage vertical poulie','dos','c',.75,'pulldown','poulie'],['rowing-haltere','Rowing haltère (par bras)','dos','c',.45,'row','haltere'],['rowing-barre','Rowing barre','dos','c',.8,'row','barre'],['tirage-horizontal','Tirage horizontal poulie','dos','c',.7,'row','poulie'],['tirage-elastique','Tirage élastique','dos','p',.35,'row','elastique'],
['pompes','Pompes','pecs','p',1,'push','pdc'],['pompes-inclinees','Pompes mains surélevées','pecs','p',.7,'push','pdc'],['pompes-declinees','Pompes pieds surélevés','pecs','p',1.25,'push','pdc'],['pompes-diamant','Pompes diamant','pecs','p',1.15,'push','pdc'],['pompes-archer','Pompes archer','pecs','p',1.7,'push','pdc'],
['dc','Développé couché barre','pecs','c',.65,'bench','barre'],['dc-halteres','Développé couché haltères (par main)','pecs','c',.28,'bench','haltere'],['dc-incline','Développé incliné barre','pecs','c',.55,'bench','barre'],['dc-incline-halteres','Développé incliné haltères (par main)','pecs','c',.24,'bench','haltere'],['dc-decline-halteres','Développé décliné haltères (par main)','pecs','c',.3,'bench','haltere'],['ecarte','Écarté haltères (par main)','pecs','c',.2,'bench','haltere'],['pec-deck','Pec deck / écarté poulie','pecs','c',.45,'front','machine'],
['pompes-piquees','Pompes piquées','epaules','p',1,'pike','pdc'],['hspu','Pompes en équilibre','epaules','p',2.6,'hs','pdc'],['dm','Développé militaire barre','epaules','c',.45,'ohp','barre'],['dev-halteres-assis','Développé haltères (par main)','epaules','c',.18,'ohp','haltere'],['dev-elastique','Développé élastique','epaules','p',.5,'ohp','elastique'],['elevations-laterales','Élévations latérales (par main)','epaules','c',.08,'front','haltere'],['oiseau','Oiseau (par main)','epaules','c',.07,'front','haltere'],['face-pull','Face pull poulie','epaules','c',.25,'front','poulie'],['face-pull-elastique','Face pull élastique','epaules','p',.3,'front','elastique'],
['squat','Squat poids du corps','jambes','p',1,'squat','pdc'],['squat-bulgare','Squat bulgare (par jambe)','jambes','p',2.2,'lunge','pdc'],['squat-bulgare-halteres','Squat bulgare haltères (par jambe)','jambes','c',.12,'lunge','haltere'],['fentes','Fentes (par jambe)','jambes','p',1.4,'lunge','pdc'],['fentes-halteres','Fentes haltères (par jambe)','jambes','c',.15,'lunge','haltere'],['pistol','Pistol squat (par jambe)','jambes','p',3.5,'pistol','pdc'],['jump-squat','Squat sauté','jambes','p',1.5,'squat','pdc'],['nordic-inverse','Nordic inversé','jambes','p',2.5,'rnordic','pdc'],
['squat-barre','Squat barre','jambes','c',.25,'squatb','barre'],['goblet','Goblet squat','jambes','c',.2,'squatb','haltere'],['presse','Presse à cuisses','jambes','c',.45,'press','machine'],['leg-extension','Leg extension','jambes','c',.25,'legext','machine'],
['pont-fessier','Pont fessier','post','p',1,'bridge','pdc'],['pont-1-jambe','Pont fessier une jambe','post','p',1.8,'bridge','pdc'],['hip-thrust','Hip thrust','post','c',.35,'bridge','barre'],['nordic','Nordic curl','post','p',4,'nordic','pdc'],
['sdt','Soulevé de terre','post','c',.35,'hinge','barre'],['sdt-roumain','Soulevé de terre roumain barre','post','c',.3,'hinge','barre'],['sdt-roumain-halteres','Soulevé de terre roumain haltères','post','c',.3,'hinge','haltere'],['good-morning','Good morning','post','c',.25,'hinge','barre'],['leg-curl','Leg curl machine','post','c',.15,'legcurl','machine'],['kb-swing','Kettlebell swing','post','c',.15,'hinge','kb'],
['dips','Dips','triceps','p',1,'dips','pdc'],['dips-banc','Dips sur banc','triceps','p',.45,'dips','pdc'],['ext-poulie','Extension triceps poulie','triceps','c',.25,'ext','poulie'],['barre-front','Barre au front','triceps','c',.3,'ext','barre'],['kickback','Kickback (par bras)','triceps','c',.08,'ext','haltere'],['ext-elastique','Extension triceps élastique','triceps','p',.35,'ext','elastique'],
['curl-haltere','Curl haltère (par bras)','biceps','c',.15,'curl','haltere'],['curl-barre','Curl barre','biceps','c',.3,'curl','barre'],['curl-marteau','Curl marteau (par bras)','biceps','c',.15,'curl','haltere'],['curl-poulie','Curl poulie','biceps','c',.25,'curl','poulie'],['curl-elastique','Curl élastique','biceps','p',.8,'curl','elastique'],['curl-incline','Curl incliné haltères (par bras)','biceps','c',.13,'curl','haltere'],['curl-concentration','Curl concentration (par bras)','biceps','c',.14,'curl','haltere'],['crossover-elastique','Écarté élastique (crossover)','pecs','p',.3,'front','elastique'],['elevation-inclinee','Élévation latérale buste penché sur le côté (par bras)','epaules','c',.07,'front','haltere'],['extension-genou-elastique','Extension de genou élastique','jambes','p',.3,'legext','elastique'],['ext-haltere-nuque','Extension haltère derrière la nuque','triceps','c',.12,'ext','haltere'],
['planche','Gainage planche','abdos','t',1,'plank','pdc'],['gainage-lateral','Gainage latéral','abdos','t',1.1,'plank','pdc'],['hollow','Hollow body','abdos','t',1.5,'hollow','pdc'],['l-sit','L-sit','abdos','t',3,'lsit','pdc'],['releve-jambes','Relevé de jambes suspendu','abdos','p',4,'legraise','pdc'],['crunch','Crunch','abdos','p',1.5,'crunch','pdc'],['superman','Superman (maintien)','lombaires','t',1,'superman','pdc'],['ab-wheel','Roue abdominale','lombaires','p',4,'abwheel','pdc'],
['fl-tuck','Front lever groupé (tuck front lever)','dos','t',3,'hang','pdc'],['fl-adv-tuck','Front lever groupé avancé (advanced tuck front lever)','dos','t',4.5,'hang','pdc'],['fl-one-leg','Front lever une jambe (one leg front lever)','dos','t',6,'hang','pdc'],['fl-straddle','Front lever jambes écartées (straddle front lever)','dos','t',8,'hang','pdc'],['fl-full','Front lever complet (full front lever)','dos','t',10,'hang','pdc'],['fl-raise','Montées en front lever (front lever raises)','dos','p',2.5,'hang','pdc'],['fl-row','Tractions en front lever groupé (tuck front lever row)','dos','p',2.2,'austr','pdc'],['bl-tuck','Back lever groupé (tuck back lever)','dos','t',2.5,'hang','pdc'],['bl-adv-tuck','Back lever groupé avancé (advanced tuck back lever)','dos','t',3.5,'hang','pdc'],['bl-straddle','Back lever jambes écartées (straddle back lever)','dos','t',5,'hang','pdc'],['bl-full','Back lever complet (full back lever)','dos','t',7,'hang','pdc'],['skin-the-cat','Skin the cat (retournement à la barre)','dos','p',1.4,'hang','pdc'],['scap-pull','Tirage scapulaire suspendu (scapula pull-up)','dos','p',0.35,'hang','pdc'],['dead-hang','Suspension barre (dead hang)','dos','t',0.4,'hang','pdc'],['active-hang','Suspension active (active hang)','dos','t',0.6,'hang','pdc'],['traction-archer','Traction archer (archer pull-up)','dos','p',1.6,'hang','pdc'],['traction-typewriter','Traction machine à écrire (typewriter pull-up)','dos','p',1.8,'hang','pdc'],['traction-1bras-assist','Traction un bras assistée (assisted one arm pull-up)','dos','p',2.2,'hang','pdc'],['traction-1bras','Traction un bras (one arm pull-up)','dos','p',3.4,'hang','pdc'],['traction-lsit','Traction en L-sit (L-sit pull-up)','dos','p',1.35,'hang','pdc'],['traction-explosive','Traction explosive / claquée (explosive pull-up)','dos','p',1.5,'hang','pdc'],['traction-lestee','Tractions lestées (weighted pull-up)','dos','p',1,'hang','pdc'],['traction-negative','Traction négative (negative pull-up)','dos','p',0.6,'hang','pdc'],['kipping-pullup','Traction kipping (kipping pull-up)','dos','p',0.75,'hang','pdc'],['butterfly-pullup','Traction butterfly (butterfly pull-up)','dos','p',0.7,'hang','pdc'],['chest-to-bar','Traction poitrine à la barre (chest to bar)','dos','p',1.15,'hang','pdc'],['muscle-up-anneaux','Muscle-up aux anneaux (ring muscle-up)','dos','p',2,'mu','pdc'],['muscle-up-negatif','Muscle-up négatif (negative muscle-up)','dos','p',0.9,'mu','pdc'],['muscle-up-elastique','Muscle-up avec élastique (band muscle-up)','dos','p',1.1,'mu','elastique'],['bar-muscle-up-kipping','Muscle-up barre kipping (bar muscle-up)','dos','p',1.3,'mu','pdc'],['australiennes-anneaux','Rowing aux anneaux (ring row)','dos','p',0.5,'austr','pdc'],['rope-climb','Montée de corde (rope climb)','dos','p',4,'hang','pdc'],['planche-lean','Planche penchée (planche lean)','epaules','t',1.2,'plank','pdc'],['planche-frog','Planche grenouille (frog stand)','epaules','t',1,'plank','pdc'],['planche-tuck','Planche groupée (tuck planche)','epaules','t',3,'plank','pdc'],['planche-adv-tuck','Planche groupée avancée (advanced tuck planche)','epaules','t',4.5,'plank','pdc'],['planche-straddle','Planche jambes écartées (straddle planche)','epaules','t',7,'plank','pdc'],['planche-full','Planche complète (full planche)','epaules','t',10,'plank','pdc'],['planche-pushup-tuck','Pompes en planche groupée (tuck planche push-up)','epaules','p',3.2,'push','pdc'],['pseudo-planche','Pompes pseudo planche (pseudo planche push-up)','pecs','p',1.45,'push','pdc'],['maltese','Maltaise (maltese)','epaules','t',12,'plank','pdc'],['handstand-mur','Équilibre contre le mur (wall handstand)','epaules','t',0.8,'hs','pdc'],['handstand','Équilibre libre (freestanding handstand)','epaules','t',1.5,'hs','pdc'],['hspu-mur-partiel','Pompes en équilibre partielles (partial wall HSPU)','epaules','p',1.8,'hs','pdc'],['hspu-libre','Pompes en équilibre libre (freestanding HSPU)','epaules','p',3.5,'hs','pdc'],['hspu-kipping','Pompes en équilibre kipping (kipping HSPU)','epaules','p',1.6,'hs','pdc'],['wall-walk','Montée au mur (wall walk)','epaules','p',1.3,'hs','pdc'],['press-handstand','Press handstand (montée en équilibre)','epaules','p',4,'hs','pdc'],['pike-pushup-sur','Pompes piquées pieds surélevés (elevated pike push-up)','epaules','p',1.4,'pike','pdc'],['dips-anneaux','Dips aux anneaux (ring dips)','triceps','p',1.45,'dips','pdc'],['dips-coreens','Dips coréens (korean dips)','triceps','p',1.5,'dips','pdc'],['dips-lestes','Dips lestés (weighted dips)','triceps','p',1,'dips','pdc'],['dips-barre-droite','Dips barre droite (straight bar dips)','triceps','p',1.2,'dips','pdc'],['pompes-anneaux','Pompes aux anneaux (ring push-up)','pecs','p',1.25,'push','pdc'],['pompes-claquees','Pompes claquées (clap push-up)','pecs','p',1.5,'push','pdc'],['pompes-1main','Pompe un bras (one arm push-up)','pecs','p',3,'push','pdc'],['pompes-hindu','Pompes hindoues (hindu push-up)','pecs','p',1.1,'push','pdc'],['support-anneaux','Maintien aux anneaux (ring support hold)','triceps','t',0.8,'dips','pdc'],['tiger-bend','Tiger bend push-up','triceps','p',2.8,'hs','pdc'],['flag-tuck','Drapeau groupé (tuck human flag)','abdos','t',4,'plank','pdc'],['flag-straddle','Drapeau jambes écartées (straddle human flag)','abdos','t',6,'plank','pdc'],['flag-full','Drapeau complet (human flag)','abdos','t',8,'plank','pdc'],['l-sit-tuck','L-sit groupé (tuck L-sit)','abdos','t',1.8,'lsit','pdc'],['l-sit-1jambe','L-sit une jambe (one leg L-sit)','abdos','t',2.4,'lsit','pdc'],['v-sit','V-sit','abdos','t',5,'lsit','pdc'],['manna','Manna','abdos','t',9,'lsit','pdc'],['dragon-flag-neg','Dragon flag négatif (negative dragon flag)','abdos','p',2.5,'legraise','pdc'],['dragon-flag','Dragon flag','abdos','p',4.5,'legraise','pdc'],['toes-to-bar','Pieds à la barre (toes to bar)','abdos','p',4.5,'legraise','pdc'],['knees-to-elbows','Genoux aux coudes (knees to elbows)','abdos','p',3,'legraise','pdc'],['windshield','Essuie-glaces (windshield wipers)','abdos','p',4,'legraise','pdc'],['hanging-knee','Relevé de genoux suspendu (hanging knee raise)','abdos','p',2,'legraise','pdc'],['hollow-rock','Hollow rock','abdos','p',1.5,'hollow','pdc'],['v-up','V-up','abdos','p',2,'crunch','pdc'],['ghd-situp','Sit-up GHD (GHD sit-up)','abdos','p',2.5,'crunch','machine'],['situp','Sit-up','abdos','p',1.3,'crunch','pdc'],['ab-wheel-debout','Roue abdominale debout (standing ab wheel)','lombaires','p',9,'abwheel','pdc'],['back-ext','Extension lombaire (back extension)','lombaires','p',1.5,'superman','pdc'],['ghd-hip-ext','Extension de hanche GHD (GHD hip extension)','lombaires','p',2,'superman','machine'],['farmer-walk','Marche du fermier (farmer walk, par main)','lombaires','t',0.6,'hinge','haltere'],['shrimp-squat','Squat crevette (shrimp squat, par jambe)','jambes','p',3,'pistol','pdc'],['pistol-assiste','Pistol squat assisté (assisted pistol)','jambes','p',2,'pistol','pdc'],['sissy-squat','Sissy squat','jambes','p',1.6,'squat','pdc'],['cossack','Squat cosaque (cossack squat, par jambe)','jambes','p',1.6,'lunge','pdc'],['box-jump','Saut sur caisse (box jump)','jambes','p',1.2,'squat','pdc'],['broad-jump','Saut en longueur sans élan (broad jump)','jambes','p',1.5,'squat','pdc'],['step-up','Montée sur caisse (step-up, par jambe)','jambes','p',1,'lunge','pdc'],['wall-sit','Chaise contre le mur (wall sit)','jambes','t',0.8,'squat','pdc'],['nordic-assiste','Nordic curl assisté (band nordic)','post','p',2.2,'nordic','elastique'],['single-leg-rdl','Soulevé de terre une jambe (single leg RDL)','post','p',1,'hinge','pdc'],['mollets','Mollets debout (calf raise)','jambes','p',0.4,'squat','pdc'],['arrache','Arraché (snatch)','jambes','c',0.5,'hinge','barre'],['power-snatch','Arraché debout (power snatch)','jambes','c',0.45,'hinge','barre'],['hang-snatch','Arraché suspendu (hang snatch)','jambes','c',0.42,'hinge','barre'],['epaule','Épaulé (clean)','jambes','c',0.7,'hinge','barre'],['power-clean','Épaulé debout (power clean)','jambes','c',0.62,'hinge','barre'],['hang-clean','Épaulé suspendu (hang clean)','jambes','c',0.58,'hinge','barre'],['epaule-jete','Épaulé-jeté (clean and jerk)','jambes','c',0.65,'hinge','barre'],['jete','Jeté (split jerk)','epaules','c',0.7,'ohp','barre'],['push-jerk','Jeté poussé (push jerk)','epaules','c',0.65,'ohp','barre'],['push-press','Développé poussé (push press)','epaules','c',0.55,'ohp','barre'],['front-squat','Squat avant (front squat)','jambes','c',0.25,'squatb','barre'],['overhead-squat','Squat bras tendus (overhead squat)','jambes','c',0.18,'squatb','barre'],['snatch-balance','Snatch balance','jambes','c',0.18,'squatb','barre'],['clean-pull','Tirage d’épaulé (clean pull)','post','c',0.4,'hinge','barre'],['snatch-pull','Tirage d’arraché (snatch pull)','post','c',0.33,'hinge','barre'],['muscle-snatch','Arraché musculaire (muscle snatch)','epaules','c',0.3,'ohp','barre'],['sdt-sumo','Soulevé de terre sumo (sumo deadlift)','post','c',0.35,'hinge','barre'],['sumo-high-pull','Tirage sumo menton (sumo deadlift high pull)','post','c',0.25,'hinge','barre'],['burpees','Burpees','pecs','p',0.9,'push','pdc'],['burpee-pullup','Burpee traction (burpee pull-up)','dos','p',1.5,'hang','pdc'],['burpee-box','Burpee saut sur caisse (burpee box jump)','jambes','p',1.6,'squat','pdc'],['thruster','Thruster barre','jambes','c',0.2,'squatb','barre'],['thruster-halteres','Thruster haltères (par main)','jambes','c',0.1,'squatb','haltere'],['wall-ball','Wall ball (médecine-ball)','jambes','c',0.06,'squatb','kb'],['kb-swing-us','Kettlebell swing américain (american swing)','post','c',0.18,'hinge','kb'],['kb-snatch','Arraché kettlebell (kettlebell snatch, par bras)','post','c',0.15,'hinge','kb'],['kb-clean','Épaulé kettlebell (kettlebell clean, par bras)','post','c',0.15,'hinge','kb'],['turkish-getup','Turkish get-up (par bras)','abdos','c',0.1,'press','kb'],['devil-press','Devil press (haltères)','pecs','c',0.12,'hinge','haltere'],['man-maker','Man maker (haltères)','pecs','c',0.12,'push','haltere'],['db-snatch','Arraché haltère (dumbbell snatch, par bras)','post','c',0.15,'hinge','haltere'],['double-unders','Double sauts à la corde (double unders)','jambes','p',0.2,'squat','pdc'],['single-unders','Sauts à la corde (single unders)','jambes','p',0.07,'squat','pdc'],['sled-push','Poussée de traîneau (sled push)','jambes','t',1,'lunge','machine'],['overhead-lunge','Fentes bras tendus (overhead walking lunge)','jambes','c',0.12,'lunge','barre'],['sandbag-carry','Portage de sac (sandbag carry)','lombaires','t',0.7,'hinge','kb']
];
const REF={dos:'tractions',pecs:'pompes',epaules:'pompes-piquees',jambes:'squat',post:'pont-fessier',triceps:'dips',biceps:'curl-haltere',abdos:'planche',lombaires:'superman'};
const LV={dos:30,pecs:80,epaules:30,jambes:100,post:60,triceps:30,biceps:30,abdos:180,lombaires:120};
const SHORT={dos:'tractions',pecs:'pompes',epaules:'pompes piquées',jambes:'squats',post:'ponts fessiers',triceps:'dips',abdos:'s',lombaires:'s'};
const LIEUX={maison:'Maison',salle:'Salle',dehors:'Dehors'};
const SUG={
dos:{maison:['L:tractions','rowing-haltere','L:tirage-dos','chin-up'],salle:['tirage-vertical','rowing-barre','tirage-horizontal','L:tractions'],dehors:['L:tractions','L:tirage-dos','australiennes']},
pecs:{maison:['ecarte','L:pompes-pecs','crossover-elastique','dc-halteres','dc-incline-halteres','dc-decline-halteres'],salle:['dc','dc-incline','pec-deck','dc-halteres'],dehors:['L:pompes-pecs']},
epaules:{maison:['dev-halteres-assis','L:pompes-epaules','elevations-laterales','elevation-inclinee','L:tirage-epaules'],salle:['dm','dev-halteres-assis','elevations-laterales','face-pull'],dehors:['L:pompes-epaules','L:tirage-epaules']},
jambes:{maison:['squat-bulgare-halteres','L:squats','extension-genou-elastique','L:fentes','goblet','L:sauts'],salle:['squat-barre','presse','leg-extension','squat-bulgare-halteres'],dehors:['L:squats','L:fentes','L:sauts']},
post:{maison:['nordic','L:hanches','sdt-roumain-halteres','kb-swing'],salle:['sdt','sdt-roumain','leg-curl','hip-thrust','good-morning'],dehors:['L:hanches','pont-1-jambe']},
triceps:{maison:['ext-haltere-nuque','L:dips','L:pompes-triceps','barre-front','kickback'],salle:['dips','ext-poulie','barre-front'],dehors:['L:dips','L:pompes-triceps']},
biceps:{maison:['curl-incline','curl-haltere','curl-concentration','curl-marteau','L:curl-elastique'],salle:['curl-barre','curl-poulie','curl-haltere'],dehors:['L:curl-elastique']},
abdos:{maison:['L:planche-abdos','L:crunch','L:releves','hollow'],salle:['L:planche-abdos','L:releves','L:crunch'],dehors:['L:planche-abdos','L:crunch']},
lombaires:{maison:['L:planche-lombaires','superman'],salle:['L:planche-lombaires','superman'],dehors:['L:planche-lombaires','superman']}};
/* familles à 8 niveaux (fiche atelier poids du corps) : a = niveau d'ancrage, b = effort de ce niveau en unités de la mission */
const LVK=1.3;
const LVF={
'pompes-pecs':{n:'Pompes · niveaux',g:'pecs',pose:'push',eq:'pdc',a:3,b:1,u:'reps',L:['Pompes murales / mains surélevées','Pompes genoux','Pompes classiques','Pompes plongées','Pompes claquées','Pompes archer','Pompes superman','Pompes 1 main']},
'planche-abdos':{n:'Planche abdos · niveaux',g:'abdos',pose:'plank',eq:'pdc',a:3,b:1,u:'s',L:['Bird dog','Tap genoux','Planche coudes puis mains','Planche serviette','Contra-latéral','Planche 6 pas (lean backward)','Planche murale bras ou jambe','Planche Lalanne']},
'planche-lombaires':{n:'Planche lombaires · niveaux',g:'lombaires',pose:'superman',eq:'pdc',a:1,b:1,u:'s',uL:['s','s','s','s','reps','reps','reps','reps'],rm:3,L:['Superman (tronc + bras)','Superman + cuisses décollées','Superman jambes + bras tendus','Superman + pression jambes/bras','Aller-retour sans roulette (genoux au sol)','Aller-retour sans roulette','Roulette genoux','Roulette sans genoux']},
'tractions':{n:'Tractions · niveaux',g:'dos',pose:'hang',eq:'pdc',a:6,b:1,u:'reps',L:['Tractions inversées pliées / barre haute','Tractions inversées tendues / barre basse','Traction élastique rouge','Traction élastique jaune','Tractions supination','Tractions pronation','Traction archer','Ice cream maker élastique']},
'hanches':{n:'Extensions de hanches · niveaux',g:'post',pose:'bridge',eq:'pdc',a:1,b:1.2,u:'reps',L:['Hip thrust','Hip thrust 1 pied','Lever de jambe latéral élastique','Extension de hanche','Hip thrust fit ball','Montée de banc lestée 1 jambe','Déplacement latéral élastique','Hip thrust barre']},
'squats':{n:'Squats · niveaux',g:'jambes',pose:'squat',eq:'pdc',a:2,b:1,u:'reps',L:['Squat chaise','Air squat','Squat jump','Squat complet','Nordic curl inversé assisté','Nordic curl inversé complet','Side to side pistol','Knee hop 1 pied puis pistol']},
'fentes':{n:'Fentes · niveaux',g:'jambes',pose:'lunge',eq:'pdc',a:1,b:1.2,u:'reps',L:['Fentes statiques','Fentes marchées','Fentes bulgares','Fentes sautées','Pistol banc','Pistol classique','Clock pistol','Side to side pistol']},
'sauts':{n:'Sauts · niveaux',g:'jambes',pose:'squat',eq:'pdc',a:3,b:1.5,u:'reps',L:['Réception','Sauts alternés box','Box jump classique','Box jump haut','Box jump 1 pied','Box jump étoile','Box jump lesté bas','Box jump lesté 1 pied']},
'dips':{n:'Dips · niveaux',g:'triceps',pose:'dips',eq:'pdc',a:6,b:1,u:'reps',L:['Dips jambes pliées','Dips jambes semi-pliées','Dips banc jambes tendues','Dips banc sautés','Dips élastique','Dips classiques','Dips sautés','Dips lestés']},
'pompes-epaules':{n:'Pompes épaules · niveaux',g:'epaules',pose:'pike',eq:'pdc',a:3,b:1,u:'reps',L:['Pompes murales (genoux)','Pompes piquées genoux','Pompes piquées mains surélevées','Pompes piquées banc','8 pas contre le mur','Pompes contre le mur','Pompes ATR mur','Pompes ATR sans mur']},
'tirage-dos':{n:'Tirage élastique dos · niveaux',g:'dos',pose:'row',eq:'elastique',a:3,b:.35,u:'reps',L:['Tirage élastique léger','Tirage élastique moyen','Tirage élastique lourd','Tirage élastique moyen 1 main','Tirage élastique lourd 1 main','Tirage 2 élastiques','Tirage 3 élastiques','Tirage 3 élastiques 1 main']},
'tirage-epaules':{n:'Tirage élastique épaules · niveaux',g:'epaules',pose:'front',eq:'elastique',a:3,b:.3,u:'reps',L:['Tirage élastique léger','Tirage élastique moyen','Tirage élastique lourd','Tirage élastique moyen 1 main','Tirage élastique lourd 1 main','Tirage 2 élastiques','Tirage 3 élastiques','Tirage 3 élastiques 1 main']},
'releves':{n:'Relevés de jambes · niveaux',g:'abdos',pose:'legraise',eq:'pdc',a:5,b:4,u:'reps',min:5,L:[null,null,null,null,'Relevé lesté','Relevé arc de cercle','Toes to bar','Essuie-glace']},
'crunch':{n:'Crunch · niveaux',g:'abdos',pose:'crunch',eq:'pdc',a:1,b:1.5,u:'reps',L:['Court crunch fit ball','Long crunch fit ball','Bicycle crunch fit ball','Russian twist medecine ball','Star crunch','Star crunch medecine ball','Dragon flag 1 jambe','Dragon flag complet']},
'pompes-triceps':{n:'Pompes triceps · niveaux',g:'triceps',pose:'push',eq:'pdc',a:4,b:.9,u:'reps',L:['Pompes murales diamant','Pompes sphinx genoux','Pompes sphinx','Pompes diamant plongées','Triceps sur espalier','Pompes diamant élastique','Pompes diamant lestées (léger)','Pompes diamant lestées (lourd)']},
'curl-elastique':{n:'Curl élastique · niveaux',g:'biceps',pose:'curl',eq:'elastique',a:3,b:.8,u:'reps',L:['Curl élastique jaune','Curl élastique orange','Curl élastique rouge','Curl élastique noir','Curl 1 bras élastique jaune','Curl 1 bras élastique orange','Curl 1 bras élastique rouge','Curl 1 bras élastique noir']}};
const LVDEF={'pompes-pecs':4,tractions:6,dips:6,squats:4,releves:5};
const lvlOf=k=>clamp((S.core.lvl||{})[k]||LVDEF[k]||3,(LVF[k].min||1),8);
const lvAdj=(k,L)=>((S.core.ladj||{})[k]||{})[L]||1;
function lvEff(k,L){const f=LVF[k];return f.b*Math.pow(LVK,L-f.a)*lvAdj(k,L)*(f.uL&&f.uL[L-1]==='reps'&&f.rm?f.rm:1)}
const lvUnit=(k,L)=>{const f=LVF[k];return f.uL?f.uL[L-1]:f.u};
const lvName=(k,L)=>LVF[k].L[L-1]||('Niveau '+L);
/* points : une série au max (max de reps au poids du corps, ou 10 RM avec charge) = 100 points */
const REFMAX={dos:15,pecs:40,epaules:25,jambes:60,post:50,triceps:25,biceps:20,abdos:90,lombaires:90};
const scaleG=g=>100/(REFMAX[g]||30);
const BIG=['pecs','dos','jambes','post'];
const nSlots=g=>BIG.includes(g)?3:2;
const PROFN={E:'Étirement',M:'Milieu',C:'Contraction'};
const PROFC={E:'#ff6b9a',M:'#ffb06b',C:'#7fd8ff'};
const PROF={'L:tractions':'E','chin-up':'E','tirage-vertical':'E','rowing-haltere':'C','australiennes':'C','rowing-barre':'M','tirage-horizontal':'M','tirage-elastique':'C','L:tirage-dos':'M','muscle-up':'M',
 'ecarte':'E','dc-halteres':'E','dc-decline-halteres':'M','pompes-declinees':'M','pompes-archer':'E','pec-deck':'C','crossover-elastique':'C','pompes-diamant':'C','L:pompes-pecs':'M',
 'elevations-laterales':'C','oiseau':'C','face-pull':'C','face-pull-elastique':'C','L:tirage-epaules':'C','elevation-inclinee':'E',
 'squat-bulgare':'E','squat-bulgare-halteres':'E','fentes':'E','fentes-halteres':'E','nordic-inverse':'E','L:fentes':'E','leg-extension':'C','extension-genou-elastique':'C','pistol':'M','L:sauts':'M',
 'sdt-roumain':'E','sdt-roumain-halteres':'E','good-morning':'E','nordic':'E','hip-thrust':'C','pont-fessier':'C','pont-1-jambe':'C','L:hanches':'C','leg-curl':'M','kb-swing':'M',
 'barre-front':'E','ext-haltere-nuque':'E','kickback':'C','ext-poulie':'C','ext-elastique':'C','dips-banc':'M','L:pompes-triceps':'C',
 'curl-incline':'E','curl-concentration':'C','curl-poulie':'C','L:curl-elastique':'C',
 'L:releves':'E','releve-jambes':'E','L:crunch':'C','crunch':'C','hollow':'M','L:planche-abdos':'M','l-sit':'M','planche':'M','gainage-lateral':'M',
 'ab-wheel':'E','L:planche-lombaires':'M','superman':'C'};
const profOf=id=>PROF[id]||'M';
const SLOTP={pecs:['E','M','C'],dos:['E','M','C'],jambes:['E','M','C'],post:['E','M','C'],epaules:['M','C'],triceps:['E','M'],biceps:['E','C'],abdos:['M','C'],lombaires:['M','C']};
function ppr(e,kg,lv){/* points pour 1 rep (ou 1 s) */
 const cal=S.core.cal||{};
 if(e.kind==='L'){const c=cal[e.id]||{};const L=clamp(lv||lvlOf(e.lf),LVF[e.lf].min||1,8);const ks=Object.keys(c).map(Number).filter(k=>c[k]>0);
  if(ks.length){const Lc=ks.reduce((a,b)=>Math.abs(b-L)<Math.abs(a-L)?b:a);return 100/c[Lc]*lvEff(e.lf,L)/lvEff(e.lf,Lc)}return lvEff(e.lf,L)*scaleG(e.g)}
 const c=cal[e.id];
 if(e.kind==='c'){if(c&&c.rm10)return 10*(kg||0)/c.rm10;return effort(e,1,kg)*scaleG(e.g)}
 if(c&&c.max)return 100/c.max*(e.kind==='p'?(1+(kg||0)/BW()):1);
 return effort(e,1,kg)*scaleG(e.g)}
const ptsOf=(e,reps,kg,lv)=>e?r1(reps*ppr(e,kg,lv)):0;
const orm1=(kg,reps)=>reps<=1?kg:reps<=10?kg*36/(37-reps):kg*(1+reps/30);
const TMAP={dc:'dc','squat-barre':'squat',sdt:'sdt',dm:'dm'};
const GROWTH=1.08,HMAX=41;
const RIR_T={0:'échec, plus aucune rep',1:'1 rep en réserve',2:'2 reps en réserve',3:'3 reps en réserve',4:'4 reps ou plus en réserve'};
const RPE_MU={6:'Facile : 4 reps ou plus en réserve',7:'3 reps en réserve, la barre va encore vite',8:'2 reps en réserve',9:'1 rep en réserve',10:'Échec : plus aucune rep possible'};
const rpeRun=v=>v<=2?'Très facile':v<=4?'Facile, je peux discuter':v<=6?'Modéré, phrases courtes':v<=8?'Dur, quelques mots seulement':v===9?'Très dur':'Effort maximal';
const chargeF=rpe=>Math.pow(rpe/5,1.5);
const ZFAC=[.5,1,2,3,4,5];
function zones(){const p=S.core.profile,r=p.fcRepos||50,M=p.fcMax||190,h=M-r;return [.5,.6,.7,.8,.9].map(x=>Math.round(r+h*x))}
const zoneOf=hr=>{const z=zones();let i=0;while(i<5&&hr>=z[i])i++;return i};
function refPace(){const c=[['5k',5],['10k',10],['semi',21.0975]].map(([k,d])=>{const b=curVal(TK[k]);return b?b.v/d:null}).filter(Boolean);return c.length?Math.min(...c):null}
function cardioPts(r){const min=(r.sec||0)/60;
 if(r.zmin&&r.zmin.some(Boolean))return {pts:Math.round(r.zmin.reduce((a,m,i)=>a+m*ZFAC[i],0)),how:'zones'};
 if(r.hr)return {pts:Math.round(min*ZFAC[zoneOf(r.hr)]),how:'fc'};
 const rp=refPace();if(rp&&r.km&&r.sec){const ratio=rp/(r.sec/r.km);const z=ratio>=.97?5:ratio>=.9?4:ratio>=.82?3:ratio>=.72?2:1;return {pts:Math.round(min*ZFAC[z]),how:'allure'}}
 return {pts:Math.round(min*clamp(r.rpe/2,.5,5)),how:'rpe'}}
const HOWT={zones:'temps dans chaque zone cardiaque',fc:'FC moyenne',allure:'allure comparée à mes records',rpe:'RPE (pas de FC ni d’allure)'};

/* ---------- illustrations ---------- */
const POSE={
hang:{A:{h:[67,38],n:[60,45],el:[60,33],ha:[60,21],hi:[60,76],kn:[62,96],fo:[60,114]},B:{h:[64,13],n:[60,26],el:[70,36],ha:[60,21],hi:[60,58],kn:[62,80],fo:[60,100]},bar:21},
mu:{A:{h:[66,46],n:[60,60],el:[48,62],ha:[60,51],hi:[60,90],kn:[62,106],fo:[60,118]},B:{h:[64,19],n:[60,29],el:[60,40],ha:[60,51],hi:[58,61],kn:[60,83],fo:[58,104]},bar:51},
austr:{A:{h:[91,71],n:[84,75],el:[84,63],ha:[84,51],hi:[52,90],kn:[36,100],fo:[20,110]},B:{h:[89,55],n:[82,60],el:[71,57],ha:[84,51],hi:[52,82],kn:[36,96],fo:[20,110]},bar:51,floor:1},
pulldown:{A:{h:[58,40],n:[57,50],el:[60,32],ha:[62,15],hi:[56,82],kn:[76,82],fo:[76,108]},B:{h:[58,40],n:[57,50],el:[46,58],ha:[60,44],hi:[56,82],kn:[76,82],fo:[76,108]},seat:1,floor:1},
row:{A:{h:[84,42],n:[76,48],el:[76,64],ha:[76,80],hi:[46,62],kn:[54,86],fo:[52,110]},B:{h:[84,42],n:[76,48],el:[62,54],ha:[72,66],hi:[46,62],kn:[54,86],fo:[52,110]},floor:1},
push:{A:{h:[88,84],n:[80,88],el:[80,99],ha:[80,110],hi:[48,95],kn:[33,102],fo:[18,108]},B:{h:[88,99],n:[80,103],el:[68,98],ha:[80,110],hi:[48,105],kn:[33,107],fo:[18,109]},floor:1},
bench:{A:{h:[88,75],n:[80,78],el:[80,64],ha:[80,50],hi:[44,78],kn:[26,84],fo:[24,110]},B:{h:[88,75],n:[80,78],el:[68,86],ha:[78,68],hi:[44,78],kn:[26,84],fo:[24,110]},bench:1,floor:1},
pike:{A:{h:[79,95],n:[74,88],el:[76,99],ha:[78,110],hi:[52,60],kn:[42,84],fo:[32,110]},B:{h:[77,102],n:[70,96],el:[64,104],ha:[78,110],hi:[50,64],kn:[41,86],fo:[32,110]},floor:1},
hs:{A:{h:[66,95],n:[60,86],el:[60,98],ha:[60,110],hi:[60,54],kn:[60,32],fo:[60,10]},B:{h:[66,105],n:[60,98],el:[48,104],ha:[60,110],hi:[60,66],kn:[60,44],fo:[60,22]},floor:1},
ohp:{A:{h:[60,28],n:[60,38],el:[70,48],ha:[66,34],hi:[60,70],kn:[61,90],fo:[60,110]},B:{h:[60,28],n:[60,38],el:[62,22],ha:[62,6],hi:[60,70],kn:[61,90],fo:[60,110]},floor:1},
front:{A:{h:[60,22],n:[60,32],el:[52,48],ha:[50,62],el2:[68,48],ha2:[70,62],hi:[60,66],kn:[55,88],fo:[54,110],kn2:[65,88],fo2:[66,110]},B:{h:[60,22],n:[60,32],el:[45,35],ha:[31,33],el2:[75,35],ha2:[89,33],hi:[60,66],kn:[55,88],fo:[54,110],kn2:[65,88],fo2:[66,110]},floor:1,front:1},
squat:{A:{h:[58,18],n:[58,28],el:[70,32],ha:[84,32],hi:[58,62],kn:[60,86],fo:[58,110]},B:{h:[64,44],n:[58,52],el:[70,54],ha:[84,54],hi:[42,82],kn:[66,86],fo:[58,110]},floor:1},
squatb:{A:{h:[58,18],n:[58,28],el:[52,40],ha:[62,33],hi:[58,62],kn:[60,86],fo:[58,110]},B:{h:[64,44],n:[58,52],el:[52,64],ha:[64,57],hi:[42,82],kn:[66,86],fo:[58,110]},floor:1},
lunge:{A:{h:[58,18],n:[58,28],el:[59,44],ha:[60,60],hi:[58,62],kn:[70,86],fo:[74,110],kn2:[48,86],fo2:[40,110]},B:{h:[58,36],n:[58,46],el:[59,62],ha:[60,78],hi:[58,78],kn:[78,82],fo:[78,110],kn2:[54,106],fo2:[36,108]},floor:1},
pistol:{A:{h:[58,18],n:[58,28],el:[70,32],ha:[84,32],hi:[58,62],kn:[60,86],fo:[58,110],kn2:[68,84],fo2:[80,98]},B:{h:[64,48],n:[56,56],el:[70,58],ha:[86,58],hi:[44,90],kn:[66,90],fo:[58,110],kn2:[66,88],fo2:[90,86]},floor:1},
press:{A:{h:[30,52],n:[36,60],el:[44,72],ha:[54,80],hi:[50,86],kn:[70,64],fo:[84,74]},B:{h:[30,52],n:[36,60],el:[44,72],ha:[54,80],hi:[50,86],kn:[78,74],fo:[100,66]},seat:2,floor:1},
legext:{A:{h:[46,42],n:[48,52],el:[52,66],ha:[56,80],hi:[50,82],kn:[72,82],fo:[74,106]},B:{h:[46,42],n:[48,52],el:[52,66],ha:[56,80],hi:[50,82],kn:[72,82],fo:[95,78]},seat:1,floor:1},
legcurl:{A:{h:[46,42],n:[48,52],el:[52,66],ha:[56,80],hi:[50,82],kn:[72,82],fo:[95,80]},B:{h:[46,42],n:[48,52],el:[52,66],ha:[56,80],hi:[50,82],kn:[72,82],fo:[66,104]},seat:1,floor:1},
rnordic:{A:{h:[57,42],n:[56,52],el:[62,66],ha:[66,78],hi:[56,84],kn:[56,108],fo:[34,108]},B:{h:[24,53],n:[28,61],el:[38,72],ha:[46,78],hi:[44,88],kn:[56,108],fo:[34,108]},floor:1},
nordic:{A:{h:[47,42],n:[46,52],el:[52,66],ha:[56,78],hi:[46,84],kn:[46,108],fo:[24,108]},B:{h:[97,74],n:[91,78],el:[94,92],ha:[100,104],hi:[64,96],kn:[46,108],fo:[24,108]},floor:1,anchor:1},
bridge:{A:{h:[96,102],n:[88,104],el:[78,108],ha:[68,108],hi:[62,104],kn:[44,86],fo:[34,108]},B:{h:[96,102],n:[88,104],el:[78,108],ha:[68,108],hi:[62,90],kn:[40,80],fo:[34,108]},floor:1},
hinge:{A:{h:[84,52],n:[76,56],el:[76,72],ha:[76,88],hi:[46,58],kn:[56,84],fo:[52,110]},B:{h:[58,16],n:[56,26],el:[57,43],ha:[58,60],hi:[54,60],kn:[56,85],fo:[54,110]},floor:1},
dips:{A:{h:[63,26],n:[60,36],el:[60,48],ha:[60,60],hi:[58,68],kn:[66,86],fo:[56,100]},B:{h:[64,44],n:[60,54],el:[46,58],ha:[60,60],hi:[58,86],kn:[66,102],fo:[54,108]},dips:60},
ext:{A:{h:[60,28],n:[60,38],el:[61,54],ha:[72,44],hi:[60,70],kn:[61,90],fo:[60,110]},B:{h:[60,28],n:[60,38],el:[61,54],ha:[62,72],hi:[60,70],kn:[61,90],fo:[60,110]},floor:1},
curl:{A:{h:[60,28],n:[60,38],el:[61,54],ha:[62,70],hi:[60,70],kn:[61,90],fo:[60,110]},B:{h:[60,28],n:[60,38],el:[61,54],ha:[72,42],hi:[60,70],kn:[61,90],fo:[60,110]},floor:1},
plank:{A:{h:[88,92],n:[80,96],el:[80,108],ha:[94,108],hi:[48,100],kn:[33,104],fo:[18,108]},floor:1},
hollow:{A:{h:[90,94],n:[82,98],el:[96,92],ha:[108,88],hi:[60,106],kn:[42,100],fo:[24,96]},floor:1},
lsit:{A:{h:[61,62],n:[60,72],el:[60,90],ha:[60,108],hi:[56,98],kn:[78,98],fo:[98,98]},floor:1},
legraise:{A:{h:[67,38],n:[60,45],el:[60,33],ha:[60,21],hi:[60,76],kn:[62,96],fo:[60,114]},B:{h:[67,38],n:[60,45],el:[60,33],ha:[60,21],hi:[60,76],kn:[80,72],fo:[100,70]},bar:21},
crunch:{A:{h:[94,102],n:[86,104],el:[92,96],ha:[95,101],hi:[58,106],kn:[40,86],fo:[28,108]},B:{h:[83,86],n:[78,94],el:[86,86],ha:[86,93],hi:[58,106],kn:[40,86],fo:[28,108]},floor:1},
superman:{A:{h:[94,103],n:[86,106],el:[98,106],ha:[108,106],hi:[54,106],kn:[36,106],fo:[18,106]},B:{h:[96,95],n:[86,100],el:[98,93],ha:[110,89],hi:[54,106],kn:[36,102],fo:[18,96]},floor:1},
abwheel:{A:{h:[72,68],n:[66,74],el:[70,90],ha:[72,104],hi:[42,84],kn:[40,108],fo:[22,106]},B:{h:[93,99],n:[86,102],el:[98,104],ha:[108,104],hi:[56,100],kn:[40,108],fo:[22,106]},floor:1,wheel:1}};
function ln(a,b,c,w,o=1,cls=''){return a&&b?`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" opacity="${o}" ${cls?`class="${cls}"`:''}/>`:''}
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function drawPose(p,g,fam,eq){const P=POSE[fam]||{};const OUT='#241d3c',SK='#cdc6e2',SKB='#8e87ab',RED='#ff4f2e';
 const seg=(a,b,w,f=SK)=>a&&b?`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${OUT}" stroke-width="${w+3}"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${f}" stroke-width="${w}"/>`:'';
 const mus=(a,b,w,t0,t1)=>{if(!a||!b)return '';const x=lerp(a,b,t0),y=lerp(a,b,t1);return `<line class="hl" x1="${x[0].toFixed(1)}" y1="${x[1].toFixed(1)}" x2="${y[0].toFixed(1)}" y2="${y[1].toFixed(1)}" stroke="${RED}" stroke-width="${w}"/>`};
 const fr_=!!P.front;const shL=fr_?[p.n[0]-9,p.n[1]+3]:p.n,shR=fr_?[p.n[0]+9,p.n[1]+3]:p.n;const hiL=fr_?[p.hi[0]-5,p.hi[1]]:p.hi,hiR=fr_?[p.hi[0]+5,p.hi[1]]:p.hi;
 const backF=fr_?SK:SKB;let s='';
 // membres du fond
 s+=seg(hiR,p.kn2,10,backF)+seg(p.kn2,p.fo2,7,backF)+seg(shR,p.el2,7,backF)+seg(p.el2,p.ha2,6,backF);
 if(g==='jambes'||g==='post')s+=mus(hiR,p.kn2,7,.15,.85);
 if(g==='biceps'||g==='triceps')s+=mus(shR,p.el2,5,.15,.85);
 // jambe avant
 s+=seg(hiL,p.kn,10)+seg(p.kn,p.fo,7);
 if(g==='jambes'||g==='post')s+=mus(hiL,p.kn,7.5,.12,.88);
 // tronc
 if(fr_){s+=`<polygon points="${shL[0]-1},${shL[1]-2} ${shR[0]+1},${shR[1]-2} ${hiR[0]+2},${hiR[1]} ${hiL[0]-2},${hiL[1]}" fill="${SK}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`}
 else s+=seg(p.n,lerp(p.n,p.hi,.55),15)+seg(lerp(p.n,p.hi,.5),p.hi,12);
 if(g==='pecs'||g==='dos')s+=fr_?`<polygon class="hl" points="${shL[0]+1},${shL[1]+1} ${shR[0]-1},${shR[1]+1} ${p.n[0]+6},${p.n[1]+14} ${p.n[0]-6},${p.n[1]+14}" fill="${RED}"/>`:mus(p.n,p.hi,11,.08,.5);
 if(g==='gainage')s+=fr_?`<rect class="hl" x="${p.n[0]-4}" y="${p.n[1]+16}" width="8" height="14" rx="3" fill="${RED}"/>`:mus(p.n,p.hi,9,.45,.92);
 if(g==='post')s+=`<circle class="hl" cx="${p.hi[0]}" cy="${p.hi[1]}" r="5.5" fill="${RED}"/>`;
 // cou + tête
 s+=seg(p.n,lerp(p.n,p.h,.55),5)+`<circle cx="${p.h[0]}" cy="${p.h[1]}" r="7" fill="${SK}" stroke="${OUT}" stroke-width="2.5"/>`;
 // bras avant
 s+=seg(shL,p.el,7)+seg(p.el,p.ha,6);
 if(g==='biceps'||g==='triceps')s+=mus(shL,p.el,5,.15,.85);
 if(g==='epaules'){s+=`<circle class="hl" cx="${shL[0]}" cy="${shL[1]}" r="5.5" fill="${RED}"/>`;if(fr_)s+=`<circle class="hl" cx="${shR[0]}" cy="${shR[1]}" r="5.5" fill="${RED}"/>`}
 // matériel en main
 const H=p.ha,pc='#8fd8ff';
 const hand=h=>{if(!h)return '';if(eq==='haltere')return `<rect x="${h[0]-7}" y="${h[1]-2}" width="14" height="4" rx="1.5" fill="${pc}"/><rect x="${h[0]-8}" y="${h[1]-5}" width="4" height="10" rx="1.2" fill="${pc}"/><rect x="${h[0]+4}" y="${h[1]-5}" width="4" height="10" rx="1.2" fill="${pc}"/>`;
  if(eq==='barre')return `<circle cx="${h[0]}" cy="${h[1]}" r="9" fill="#1b2f45" stroke="${pc}" stroke-width="2.5"/><circle cx="${h[0]}" cy="${h[1]}" r="2.2" fill="${pc}"/>`;
  if(eq==='kb')return `<circle cx="${h[0]}" cy="${h[1]+7}" r="6" fill="${pc}"/><path d="M${h[0]-3.5} ${h[1]+2.5}q3.5-6 7 0" fill="none" stroke="${pc}" stroke-width="2"/>`;
  return ''};
 s+=hand(H);if(fr_)s+=hand(p.ha2);
 if(eq==='poulie'||eq==='elastique'){const dash=eq==='elastique'?'stroke-dasharray="3 3"':'';let an;
  if(fam==='row')an=[116,H[1]];else if(fam==='curl'||fam==='ohp')an=[H[0]+6,111];else if(fam==='front')an=[60,2];else an=[Math.min(116,H[0]+4),2];
  s+=`<line x1="${H[0]}" y1="${H[1]}" x2="${an[0]}" y2="${an[1]}" stroke="${pc}" stroke-width="1.6" ${dash} opacity=".85"/>`;
  if(fr_&&p.ha2)s+=`<line x1="${p.ha2[0]}" y1="${p.ha2[1]}" x2="${an[0]}" y2="${an[1]}" stroke="${pc}" stroke-width="1.6" ${dash} opacity=".85"/>`}
 return s}
/* 3.1 : animations Open Exercises Dataset (Laurent Wu, CC BY 4.0), fichiers dans anim/ */
const XANIM={"tractions":"pull-up","chin-up":"chin-up","australiennes":"inverted-row","muscle-up":"muscle-up","tirage-vertical":"lat-pulldown","rowing-haltere":"dumbbell-single-arm-row","rowing-barre":"barbell-bent-over-row","tirage-horizontal":"cable-seated-row","tirage-elastique":"band-seated-row","pompes":"push-up","pompes-inclinees":"incline-push-up","pompes-declinees":"decline-push-up","pompes-diamant":"diamond-push-up","pompes-archer":"archer-push-up","dc":"barbell-bench-press","dc-halteres":"dumbbell-bench-press","dc-incline":"barbell-incline-bench-press","dc-incline-halteres":"dumbbell-incline-bench-press","dc-decline-halteres":"dumbbell-decline-bench-press","ecarte":"dumbbell-fly","pec-deck":"pec-deck-fly","pompes-piquees":"pike-push-up","hspu":"handstand-push-up","dm":"barbell-overhead-press","dev-halteres-assis":"dumbbell-seated-shoulder-press","dev-elastique":"band-shoulder-press","elevations-laterales":"dumbbell-lateral-raise","oiseau":"dumbbell-reverse-fly","face-pull":"cable-face-pull","face-pull-elastique":"band-face-pull","squat":"bodyweight-squat","squat-bulgare":"bulgarian-split-squat","squat-bulgare-halteres":"dumbbell-bulgarian-split-squat","fentes":"forward-lunge","fentes-halteres":"dumbbell-forward-lunge","pistol":"pistol-squat","jump-squat":"jump-squat","nordic-inverse":"reverse-nordic-curl","squat-barre":"barbell-back-squat","goblet":"dumbbell-goblet-squat","presse":"leg-press","leg-extension":"leg-extension","pont-fessier":"glute-bridge","pont-1-jambe":"single-leg-glute-bridge","hip-thrust":"barbell-hip-thrust","nordic":"nordic-hamstring-curl","sdt":"barbell-deadlift","sdt-roumain":"barbell-romanian-deadlift","sdt-roumain-halteres":"dumbbell-romanian-deadlift","good-morning":"barbell-good-morning","leg-curl":"lying-leg-curl","kb-swing":"kettlebell-swing","dips":"chest-dip","dips-banc":"bench-dip","ext-poulie":"cable-triceps-pushdown","barre-front":"ez-bar-lying-behind-the-head-triceps-extension","kickback":"dumbbell-triceps-kickback","ext-elastique":"band-triceps-pushdown","curl-haltere":"dumbbell-curl","curl-barre":"barbell-curl","curl-marteau":"dumbbell-hammer-curl","curl-poulie":"cable-curl","curl-elastique":"band-seated-curl","curl-incline":"dumbbell-incline-curl","curl-concentration":"dumbbell-concentration-curl","crossover-elastique":"cable-standing-chest-fly","elevation-inclinee":"dumbbell-side-lying-lateral-raise","extension-genou-elastique":"band-leg-extension","ext-haltere-nuque":"dumbbell-overhead-triceps-extension","planche":"plank","gainage-lateral":"side-plank","hollow":"hollow-body-hold","l-sit":"l-sit","releve-jambes":"hanging-leg-raise","crunch":"crunch","superman":"superman-hold","ab-wheel":"ab-wheel-rollout","fl-tuck":"front-lever","fl-adv-tuck":"front-lever","fl-one-leg":"front-lever","fl-straddle":"front-lever","fl-full":"front-lever","fl-raise":"front-lever-raise","fl-row":"front-lever","bl-tuck":"back-lever","bl-adv-tuck":"back-lever","bl-straddle":"back-lever","bl-full":"back-lever","skin-the-cat":"skin-the-cat","scap-pull":"scapular-pull-up","dead-hang":"dead-hang","active-hang":"active-hang","traction-archer":"archer-pull-up","traction-typewriter":"archer-pull-up","traction-1bras-assist":"single-arm-pull-up","traction-1bras":"single-arm-pull-up","traction-lsit":"l-sit-pull-up","traction-explosive":"chest-to-bar-pull-up","traction-lestee":"weighted-pull-up","traction-negative":"negative-pull-up","kipping-pullup":"kipping-pull-up","butterfly-pullup":"kipping-pull-up","chest-to-bar":"chest-to-bar-pull-up","muscle-up-anneaux":"ring-muscle-up","muscle-up-negatif":"muscle-up","muscle-up-elastique":"muscle-up","bar-muscle-up-kipping":"kipping-muscle-up","australiennes-anneaux":"ring-row","rope-climb":"rope-climb","planche-lean":"planche-lean","planche-frog":"frog-stand","planche-tuck":"planche","planche-adv-tuck":"planche","planche-straddle":"straddle-planche","planche-full":"planche","planche-pushup-tuck":"planche-push-up","pseudo-planche":"pseudo-planche-push-up","maltese":"ring-maltese-hold","handstand-mur":"handstand","handstand":"handstand","hspu-mur-partiel":"handstand-push-up","hspu-libre":"handstand-push-up","hspu-kipping":"handstand-push-up","press-handstand":"stalder-press","pike-pushup-sur":"pike-push-up","dips-anneaux":"ring-dip","dips-coreens":"korean-dip","dips-lestes":"weighted-chest-dip","dips-barre-droite":"straight-bar-dip","pompes-anneaux":"ring-push-up","pompes-claquees":"clap-push-up","pompes-1main":"single-arm-push-up","pompes-hindu":"hindu-push-up","support-anneaux":"ring-support-hold","flag-tuck":"human-flag","flag-straddle":"human-flag","flag-full":"human-flag","l-sit-tuck":"l-sit","l-sit-1jambe":"l-sit","v-sit":"v-sit","dragon-flag-neg":"dragon-flag","dragon-flag":"dragon-flag","toes-to-bar":"toes-to-bar","knees-to-elbows":"hanging-knee-raise","windshield":"hanging-windshield-wiper","hanging-knee":"hanging-knee-raise","hollow-rock":"hollow-body-rock","v-up":"v-up","ghd-situp":"ghd-sit-up","situp":"sit-up","ab-wheel-debout":"ab-wheel-standing-rollout","back-ext":"back-extension","ghd-hip-ext":"reverse-hyperextension","farmer-walk":"dumbbell-farmers-walk","shrimp-squat":"shrimp-squat","pistol-assiste":"suspension-pistol-squat","sissy-squat":"sissy-squat","cossack":"cossack-squat","box-jump":"box-jump","broad-jump":"broad-jump","step-up":"step-up","wall-sit":"wall-sit","nordic-assiste":"cable-assisted-nordic-hamstring-curl","single-leg-rdl":"bodyweight-single-leg-deadlift","mollets":"bodyweight-standing-calf-raise","arrache":"barbell-snatch","power-snatch":"barbell-power-snatch","hang-snatch":"barbell-hang-snatch","epaule":"barbell-clean","power-clean":"barbell-power-clean","hang-clean":"barbell-hang-clean","epaule-jete":"barbell-clean-and-jerk","jete":"barbell-split-jerk","push-jerk":"barbell-push-jerk","push-press":"barbell-push-press","front-squat":"barbell-front-squat","overhead-squat":"barbell-overhead-squat","snatch-balance":"barbell-snatch-balance","clean-pull":"barbell-clean-pull","snatch-pull":"barbell-snatch-pull","muscle-snatch":"barbell-power-snatch","sdt-sumo":"barbell-sumo-deadlift","sumo-high-pull":"barbell-sumo-deadlift-high-pull","burpees":"burpee","burpee-pullup":"burpee","burpee-box":"burpee-box-jump","thruster":"barbell-thruster","thruster-halteres":"dumbbell-thruster","wall-ball":"medicine-ball-squat-throw-to-wall","kb-swing-us":"kettlebell-american-swing","kb-snatch":"kettlebell-single-arm-snatch","kb-clean":"kettlebell-hang-clean","turkish-getup":"kettlebell-turkish-get-up","devil-press":"dumbbell-devil-press","man-maker":"dumbbell-clean-and-press","db-snatch":"dumbbell-single-arm-snatch","double-unders":"jump-rope-double-under","single-unders":"jump-rope","sled-push":"sled-push","overhead-lunge":"barbell-walking-lunge","sandbag-carry":"sandbag-bear-hug-carry"};
const XLANIM={"pompes-pecs":["wall-push-up","kneeling-push-up","push-up","decline-push-up","clap-push-up","archer-push-up","superman-push-up","single-arm-push-up"],"planche-abdos":["bird-dog","kneeling-plank","plank-up-down","plank","plank-shoulder-tap","plank","plank","plank"],"planche-lombaires":["superman","superman-hold","superman","superman","floor-back-extension","floor-back-extension","ab-wheel-rollout","ab-wheel-standing-rollout"],"tractions":["bent-knee-inverted-row","inverted-row","band-assisted-pull-up","band-assisted-pull-up","chin-up","pull-up","archer-pull-up","front-lever-raise"],"hanches":["bodyweight-hip-thrust","single-leg-hip-thrust","side-lying-hip-abduction","glute-bridge","stability-ball-hamstring-curl","dumbbell-step-up","band-lateral-walk","barbell-hip-thrust"],"squats":["wall-sit","bodyweight-squat","jump-squat","deep-squat-hold","reverse-nordic-curl","reverse-nordic-curl","cossack-squat","pistol-squat"],"fentes":["split-squat","walking-lunge","bulgarian-split-squat","jumping-lunge","suspension-pistol-squat","pistol-squat","pistol-squat","cossack-squat"],"sauts":["box-drop-to-single-leg-landing","step-up","box-jump","box-jump","single-leg-box-jump","tuck-jump","box-jump","single-leg-box-jump"],"dips":["bench-dip","bench-dip","bench-dip","bench-dip","band-assisted-dip","chest-dip","chest-dip","weighted-chest-dip"],"pompes-epaules":["wall-push-up","pike-push-up","pike-push-up","pike-push-up","handstand","handstand-push-up","handstand-push-up","handstand-push-up"],"tirage-dos":["band-seated-row","band-seated-row","band-seated-row","band-single-arm-row","band-single-arm-row","band-row","band-row","band-single-arm-row"],"tirage-epaules":["band-face-pull","band-face-pull","band-face-pull","band-rear-delt-row","band-rear-delt-row","band-pull-apart","band-pull-apart","band-rear-delt-row"],"releves":["weighted-hanging-leg-raise","hanging-oblique-knee-raise","toes-to-bar","hanging-windshield-wiper"],"crunch":["stability-ball-crunch","stability-ball-crunch","bicycle-crunch","medicine-ball-russian-twist","v-up","medicine-ball-v-up","dragon-flag","dragon-flag"],"pompes-triceps":["wall-push-up","side-lying-triceps-push-up","side-lying-triceps-push-up","diamond-push-up","bodyweight-triceps-extension","diamond-push-up","diamond-push-up","diamond-push-up"],"curl-elastique":["band-seated-curl","band-seated-curl","band-seated-curl","band-seated-curl","band-alternating-curl","band-alternating-curl","band-alternating-curl","band-alternating-curl"]};
function animOf(exid,lv){const e=EX[exid];if(!e)return null;if(e.kind==='L'){const L=XLANIM[e.lf];if(L){const i=clamp(lv||lvlOf(e.lf),1,L.length)-1;return L[i]||null}return null}return XANIM[exid]||null}
function figSVG(exid,mode,lv){const e=EX[exid];if(!e)return '';const im=(S.core.exImg||{})[exid];if(im&&/^[A-Za-z0-9_-]+$/.test(im))return mode==='thumb'?`<img src="/_blob/${im}" alt="">`:`<img class="exphoto" src="/_blob/${im}" alt="${esc(e.n)}">`;
 const aid=animOf(exid,lv);if(aid)return mode==='thumb'?`<img class="anim t" src="anim/${aid}.t.webp" loading="lazy" alt="">`:`<img class="anim b" src="anim/${aid}.webp" alt="${esc(e.n)}">`;const fam=e.fam||'push',P=POSE[fam]||POSE.push,eq=e.eq||'pdc',g=e.g;
 let props='';const pc='#5d5390';
 if(P.floor)props+=`<line x1="4" y1="111.5" x2="116" y2="111.5" stroke="${pc}" stroke-width="2"/>`;
 if(P.bar)props+=`<line x1="28" y1="${P.bar}" x2="92" y2="${P.bar}" stroke="#7fd8ff" stroke-width="3"/>`+(fam==='austr'?`<line x1="92" y1="${P.bar}" x2="92" y2="111" stroke="${pc}" stroke-width="2"/>`:'');
 if(P.dips)props+=`<line x1="44" y1="${P.dips+1}" x2="80" y2="${P.dips+1}" stroke="#7fd8ff" stroke-width="3"/><line x1="76" y1="${P.dips+1}" x2="76" y2="111" stroke="${pc}" stroke-width="2"/>`;
 if(P.bench)props+=`<rect x="30" y="81" width="64" height="5" rx="2" fill="${pc}"/><line x1="40" y1="86" x2="40" y2="111" stroke="${pc}" stroke-width="2"/><line x1="86" y1="86" x2="86" y2="111" stroke="${pc}" stroke-width="2"/>`;
 if(P.seat===1)props+=`<rect x="40" y="84" width="28" height="5" rx="2" fill="${pc}"/><line x1="54" y1="89" x2="54" y2="111" stroke="${pc}" stroke-width="2"/><line x1="40" y1="84" x2="36" y2="44" stroke="${pc}" stroke-width="3"/>`;
 if(P.seat===2)props+=`<line x1="22" y1="50" x2="54" y2="92" stroke="${pc}" stroke-width="5"/><line x1="96" y1="50" x2="108" y2="80" stroke="#7fd8ff" stroke-width="3"/>`;
 if(P.anchor)props+=`<rect x="14" y="102" width="18" height="6" rx="2" fill="${pc}"/>`;
 if(P.wheel){}
 const A=P.A,B=P.B||P.A;
 const wheel=p=>P.wheel?`<circle cx="${p.ha[0]}" cy="${p.ha[1]+2}" r="5" fill="none" stroke="#7fd8ff" stroke-width="2.5"/>`:'';
 const fa=drawPose(A,g,fam,eq)+wheel(A),fb=drawPose(B,g,fam,eq)+wheel(B);
 if(mode==='thumb'){const pp=Object.values(P.B||P.A);let x0=Math.min(...pp.map(q=>q[0]))-10,x1=Math.max(...pp.map(q=>q[0]))+10,y0=Math.min(...pp.map(q=>q[1]))-10,y1=Math.max(...pp.map(q=>q[1]))+10;if(P.bar)y0=Math.min(y0,P.bar-8);const sz=Math.max(x1-x0,y1-y0,50),cx=(x0+x1)/2,cy=(y0+y1)/2;return `<svg class="fig" viewBox="${(cx-sz/2).toFixed(1)} ${(cy-sz/2).toFixed(1)} ${sz.toFixed(1)} ${sz.toFixed(1)}" aria-hidden="true">${props}${P.B?fb:fa}</svg>`}
 if(mode==='pair')return `<svg class="fig" viewBox="0 0 250 120" role="img" aria-label="${esc(e.n)} : départ et arrivée"><g>${props}${fa}</g><text x="60" y="10" fill="#9a93b8" font-size="9" text-anchor="middle" font-family="Barlow">départ</text><g transform="translate(130 0)">${props}${fb}</g><text x="190" y="10" fill="#9a93b8" font-size="9" text-anchor="middle" font-family="Barlow">arrivée</text><line x1="125" y1="20" x2="125" y2="100" stroke="#2c2450" stroke-width="1"/></svg>`;
 return `<svg class="fig anim" viewBox="0 0 120 120" role="img" aria-label="${esc(e.n)}">${props}<g class="fa">${fa}</g><g class="fb">${fb}</g></svg>`}

/* rangs */
const RCOLS=['#655e82','#8a80b8','#5ad08a','#35e08a','#38c6f4','#4d7dff','#b46cff','#d878ff','#ff6fae','#ffd36b'];
const RANKS=['F','E','D','C','B','A','S','SS','SSS','X'];
const PCT=[0,8,25,50,75,92,98.5,99.7,99.95,100];
const CATC={Cardio:['course','#35e08a'],Force:['muscu','#ff8a1e'],'Street workout':['street','#ff8a1e'],Skills:['skill','#ff8a1e'],Basket:['basket','#b46cff']};
const PAL={
mu:[['Négatif contrôlé',1],['Avec élastique rouge',2],['Avec élastique orange',2],['Avec élastique jaune',3],['1 muscle-up strict',4],['3 stricts',5],['6 stricts',6],['10 stricts',7],['15 stricts',8]],
planche:[['Planche lean 20 s',1],['Frog stand 20 s',2],['Tuck planche 10 s',3],['Advanced tuck 10 s',4],['Straddle 5 s',5],['Half lay 5 s',6],['Full planche 3 s',7],['Full planche 10 s',8],['Pompes en full planche ×5',9]],
fl:[['Tuck front lever 10 s',2],['Advanced tuck 10 s',3],['Une jambe tendue 10 s',4],['Straddle 5 s',5],['Full 3 s',6],['Full 10 s',7],['Tractions en front lever ×5',8]],
hs:[['Contre le mur 30 s',1],['Ventre au mur 60 s',2],['Libre 5 s',3],['Libre 15 s',4],['Libre 30 s',5],['Libre 60 s',6],['Pompes en équilibre libre ×5',7],['Équilibre sur un bras 5 s',8]]};
const TESTS=[
{k:'400',n:'400 m',cat:'Cardio',type:'time',low:1,single:'s',th:[90,78,68,60,54,50,48,46,43.03],pop:'des coureurs'},
{k:'1k',n:'1 km',cat:'Cardio',type:'time',low:1,th:[360,300,255,220,190,170,160,150,132],pop:'des coureurs'},
{k:'5k',n:'5 km',cat:'Cardio',type:'time',low:1,th:[2100,1800,1500,1260,1080,960,900,840,755],pop:'des coureurs'},
{k:'10k',n:'10 km',cat:'Cardio',type:'time',low:1,th:[4500,3720,3120,2640,2250,2010,1890,1770,1571],pop:'des coureurs'},
{k:'semi',n:'Semi-marathon',cat:'Cardio',type:'time',low:1,th:[9900,8100,6900,5880,4980,4440,4140,3840,3402],pop:'des coureurs'},
{k:'marathon',n:'Marathon',cat:'Cardio',type:'time',low:1,th:[19800,16200,13800,12000,10500,9300,8700,8100,7235],pop:'des coureurs'},
{k:'dc',n:'Développé couché',cat:'Force',type:'ratio',th:[.5,.75,1,1.25,1.5,1.75,2,2.25,3],pop:'des pratiquants de muscu'},
{k:'squat',n:'Squat',cat:'Force',type:'ratio',th:[.75,1,1.25,1.5,2,2.4,2.75,3,4],pop:'des pratiquants de muscu'},
{k:'sdt',n:'Soulevé de terre',cat:'Force',type:'ratio',th:[1,1.25,1.5,2,2.5,2.8,3.1,3.4,4.5],pop:'des pratiquants de muscu'},
{k:'dm',n:'Développé militaire',cat:'Force',type:'ratio',th:[.4,.55,.7,.85,1,1.15,1.3,1.45,2],pop:'des pratiquants de muscu'},
{k:'pompes',n:'Pompes max',cat:'Street workout',type:'reps',th:[10,20,35,50,65,80,100,120,200],pop:'des pratiquants'},
{k:'tractions',n:'Tractions max',cat:'Street workout',type:'reps',th:[2,6,12,18,25,32,40,50,70],pop:'des pratiquants'},
{k:'dips',n:'Dips max',cat:'Street workout',type:'reps',th:[5,12,20,30,40,50,60,75,100],pop:'des pratiquants'},
{k:'mu',n:'Muscle-up',cat:'Skills',type:'palier',pop:'des pratiquants de street workout'},
{k:'planche',n:'Planche',cat:'Skills',type:'palier',pop:'des pratiquants de street workout'},
{k:'fl',n:'Front lever',cat:'Skills',type:'palier',pop:'des pratiquants de street workout'},
{k:'hs',n:'Équilibre (handstand)',cat:'Skills',type:'palier',pop:'des pratiquants de street workout'},
{k:'3l',n:'3 pts sans opposition',cat:'Basket',type:'pct',zone:'3pts',cond:'libre',th:[15,25,35,45,55,65,72,80,90],pop:'des basketteurs amateurs'},
{k:'3o',n:'3 pts avec opposition',cat:'Basket',type:'pct',zone:'3pts',cond:'opp',th:[8,15,22,28,33,37,40,44,50],pop:'des basketteurs amateurs'},
{k:'lf',n:'Lancers francs',cat:'Basket',type:'pct',zone:'lf',cond:null,th:[40,55,65,72,78,82,86,90,98],pop:'des basketteurs amateurs'},
{k:'ml',n:'Mi-distance sans opposition',cat:'Basket',type:'pct',zone:'mi',cond:'libre',th:[25,35,45,55,62,70,77,84,92],pop:'des basketteurs amateurs'},
{k:'mo',n:'Mi-distance avec opposition',cat:'Basket',type:'pct',zone:'mi',cond:'opp',th:[12,20,28,35,41,46,50,54,60],pop:'des basketteurs amateurs'}];
const TK=Object.fromEntries(TESTS.map(t=>[t.k,t]));
const ZONES_B={'3pts':'3 points',mi:'Mi-distance',lf:'Lancers francs',dp:'Doubles pas',layup:'Lay-up',layback:'Lay-back',flot:'Flotteur',euro:'Euro step',hook:'Bras roulé',drib:'Tir après dribble',fade:'Fadeaway',dunk:'Dunk'};const CONDZ=['3pts','mi'];
const CONDS={libre:'Sans opposition',opp:'Avec opposition'};const condTxt=c=>c?(CONDS[c]||'Match'):'';

/* corps */
const ZN={cou:'Cou',nuque:'Nuque','epaule-d':'Épaule droite','epaule-g':'Épaule gauche',pecs:'Pectoraux',abdos:'Abdominaux','coude-d':'Coude droit','coude-g':'Coude gauche','poignet-d':'Poignet droit','poignet-g':'Poignet gauche','hanche-d':'Hanche droite','hanche-g':'Hanche gauche',aine:'Aine','quadri-d':'Quadriceps droit','quadri-g':'Quadriceps gauche','genou-d':'Genou droit','genou-g':'Genou gauche','tibia-d':'Tibia droit','tibia-g':'Tibia gauche','cheville-d':'Cheville droite','cheville-g':'Cheville gauche','haut-dos':'Haut du dos',lombaires:'Bas du dos','fessier-d':'Fessier droit','fessier-g':'Fessier gauche','ischio-d':'Ischio droit','ischio-g':'Ischio gauche','mollet-d':'Mollet droit','mollet-g':'Mollet gauche','achille-d':'Tendon d’Achille droit','achille-g':'Tendon d’Achille gauche'};
const ZF=[['cou',100,66],['epaule-d',50,96],['epaule-g',150,96],['pecs',100,108],['coude-d',41,162],['coude-g',159,162],['abdos',100,152],['poignet-d',38,226],['poignet-g',162,226],['hanche-d',71,200],['hanche-g',129,200],['aine',100,216],['quadri-d',80,254],['quadri-g',120,254],['genou-d',83,308],['genou-g',117,308],['tibia-d',82,350],['tibia-g',118,350],['cheville-d',85,390],['cheville-g',115,390]];
const ZB=[['nuque',100,66],['epaule-g',50,96],['epaule-d',150,96],['haut-dos',100,108],['coude-g',41,162],['coude-d',159,162],['lombaires',100,176],['poignet-g',38,226],['poignet-d',162,226],['fessier-g',85,214],['fessier-d',115,214],['ischio-g',82,262],['ischio-d',118,262],['genou-g',83,308],['genou-d',117,308],['mollet-g',80,342],['mollet-d',120,342],['achille-g',86,386],['achille-d',114,386]];
const INJ_T=['Tendineuse','Musculaire','Nerveuse','Articulaire / ligamentaire','Osseuse (périostite…)','Contracture','Autre'];
const CTX=[['deb','Début de pratique','#ff9f43'],['pen','Pendant','#ffd36b'],['rep','Au repos','#7fa8ff']];
const injMax=x=>Math.max(0,...CTX.map(([k])=>x[k]).filter(v=>v!=null),x.deb==null&&x.pen==null&&x.rep==null?x.i||0:0);
const ctxTxt=x=>(x.day!=null?'jour '+x.day+(CTX.some(([k])=>x[k]!=null)?' · ':''):'')+CTX.filter(([k])=>x[k]!=null).map(([k,l])=>l.split(' ')[0].toLowerCase()+' '+x[k]).join(' · ')||(x.i+'/10');
const sevCol=i=>i<=0?'#2fd4c0':i<=3?'#ffd36b':i<=6?'#ff9f43':'#ff5f7a';

/* ---------- état et stockage ---------- */
/* 2.5 : profils (registre local + synchronisé, un profil par défaut ouvert au lancement) */
const PRF_K='pp.profiles',PRFC=['#d878ff','#2fd4c0','#ff8a1e','#4d7dff','#ff6fae','#35e08a'];
function prfLoad(){try{const r=JSON.parse(localStorage.getItem(PRF_K)||'null');if(r&&r.list&&r.list.length)return r}catch(e){}return {list:[{id:'main',n:'Moi',c:PRFC[0]}],def:'main',updated:0}}
let PRF=prfLoad();
const PCUR=(()=>{try{const x=sessionStorage.getItem('pp.pcur');if(x&&PRF.list.some(q=>q.id===x))return x}catch(e){}return PRF.list.some(q=>q.id===PRF.def)?PRF.def:'main'})();
const DPFX=PCUR==='main'?'':'p-'+PCUR+'-';
function prfSave(){PRF.updated=Date.now();try{localStorage.setItem(PRF_K,JSON.stringify(PRF))}catch(e){}if(typeof dirty!=='undefined'){dirty.add('__prf');clearTimeout(saveT);saveT=setTimeout(flush,500)}}
const prfCur=()=>PRF.list.find(q=>q.id===PCUR)||PRF.list[0];
const LSK=PCUR==='main'?'palier.v1':'palier.v1.p.'+PCUR;
const THEMES=[['base','Néon rétro','Nuit violette et néons',['#0a0814','#d878ff','#ff8a1e']],['p','Synthwave','Par défaut · dégradé coucher de soleil, titres façon affiche de jeu',['#3b0a4d','#ff4f9a','#ff9a4d']],['m','Clair net','Fond clair, touches pastel',['#f3f4f7','#3d5afe','#ffe9f0']]];
const THF={p:'family=Archivo+Black',m:'family=Inter:wght@400;500;600;700;800'};
function applyTheme(t){t=THEMES.some(x=>x[0]===t)?t:'base';const h=document.documentElement;if(t==='base')h.removeAttribute('data-th');else h.setAttribute('data-th',t);
 if(THF[t]&&!document.getElementById('thf-'+t)){const l=document.createElement('link');l.id='thf-'+t;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?'+THF[t]+'&display=swap';document.head.appendChild(l)}
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='m'?'#f3f4f7':t==='p'?'#1a0633':'#0a0814';try{localStorage.setItem('pp.th.'+PCUR,t);localStorage.setItem('pp.th.last',t)}catch(e){}}
try{applyTheme(localStorage.getItem('pp.th.'+PCUR)||'p')}catch(e){}
let S={core:null,weeks:{}};
let DB=null,UID=null,READY=false,saveT=null,writing=false;
const dirty=new Set();
let TAB='semaine',LIVE=null,SH=null,FORM={},FB=null,SLP=null,CTAB='stats',BVIEW='face',REST=null,restI=null,liveI=null,lastQuick=null;
let QTY={},PE=null,PTAB='sem',PWK=0,PES=null,ASSETS=null,CAL=null,OPN=null,SESS_OPEN=false,FD=null,MD=null;

function newCore(){
 const missions={muscu:[].concat(Object.keys(GROUPS).map(g=>({id:'g:'+g,name:GROUPS[g],ref:REF[g],level:LV[g]}))),
 course:[{id:'c:km',name:'Kilomètres',unit:'km',level:10},{id:'c:pts',name:'Score cardio (zones cardiaques)',unit:'pts',level:160}],
 basket:[{id:'b:temps',name:'Temps d’activité',unit:'min',level:60,fixed:1},{id:'b:pts',name:'Score autre activité',unit:'pts',level:180},{id:'b:3pts',name:'Basket · tirs à 3 points',unit:'tirs',level:40,stable:1},{id:'b:mi',name:'Basket · tirs mi-distance',unit:'tirs',level:30,stable:1},{id:'b:lf',name:'Basket · lancers francs',unit:'tirs',level:30,stable:1},{id:'b:fin',name:'Basket · finitions (lay-up, flotteur…)',unit:'tirs',level:30,stable:1}]};
 return {v:2,ptsV:1,bkStable:1,recSeed:0,updated:0,profile:{poids:81,taille:183,age:29,sexe:'H',fcRepos:50,fcMax:190},missions:missions.muscu.forEach(m=>{if(m.ref)m.level=Math.round(m.level*scaleG(m.id.slice(2)))})||missions,injuries:[],measures:[{d:today(),poids:81,bf:14.5}],tests:{},goals:{'5k':1140},programs:[],customEx:[],last:{},sleepLast:{bed:'23:00',wake:'07:00'},rest:90,lastWeek:null,lieu:'maison'};
}
function lsLoad(){try{const j=JSON.parse(localStorage.getItem(LSK)||'null');if(j&&j.core)S=j}catch(e){}try{LIVE=JSON.parse(localStorage.getItem(LSK+'.live')||'null')}catch(e){}if(!S.core)S={core:newCore(),weeks:{}}}
function lsSave(){try{localStorage.setItem(LSK,JSON.stringify(S))}catch(e){}}
function liveSave(){try{LIVE?localStorage.setItem(LSK+'.live',JSON.stringify(LIVE)):localStorage.removeItem(LSK+'.live')}catch(e){}}
function touch(...names){names.forEach(n=>{const d=n==='core'?S.core:S.weeks[n];if(d){d.updated=Date.now();dirty.add(n)}});lsSave();clearTimeout(saveT);saveT=setTimeout(flush,800)}
async function flush(){
 if(!DB||!UID||writing)return;writing=true;
 try{while(dirty.size){const n=[...dirty][0];dirty.delete(n);const d=n==='__prf'?PRF:n==='core'?S.core:S.weeks[n];if(!d)continue;
  const ref=DB.collection('data/users/'+UID).doc(n==='__prf'?'profiles':DPFX+(n==='core'?'core':'w-'+n));
  try{await ref.set(JSON.parse(JSON.stringify(d)));setSync('ok')}
  catch(e){setSync('err');if(e&&e.code==='quota_exceeded'){toast('Espace de sauvegarde plein : les données restent sur ce téléphone.');break}
   if(e&&(e.code==='unavailable'||e.code==='resource_exhausted')){dirty.add(n);setTimeout(flush,5000);break}}}}
 finally{writing=false}
}
const CLOUD='<svg viewBox="0 0 24 24"><path d="M7 18.5h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.6 1.5A3.3 3.3 0 0 0 7 18.5z"/></svg>';
let SYNC='local';
function setSync(s){SYNC=s;const el=$('#sync');if(!el)return;el.className='sync '+(s==='ok'?'ok':s==='err'?'err':'');el.innerHTML=CLOUD+(s==='ok'?'<i></i>':'')}
function prfRemote(docs){const r=docs.find(d=>d.id==='profiles');const v=r&&r.data();
 if(v&&v.list&&(v.updated||0)>(PRF.updated||0)){PRF=JSON.parse(JSON.stringify(v));try{localStorage.setItem(PRF_K,JSON.stringify(PRF))}catch(e){}return true}
 if((!v||(v.updated||0)<(PRF.updated||0))&&PRF.updated)dirty.add('__prf');return false}
function applyRemote(docs0){let changed=prfRemote(docs0);const seen=new Set();
 const docs=docs0.filter(d=>d.id!=='profiles'&&(DPFX?d.id.startsWith(DPFX):!d.id.startsWith('p-'))).map(d=>DPFX?{id:d.id.slice(DPFX.length),data:()=>d.data()}:d);
 docs.slice().sort((a,b)=>(b.id==='core')-(a.id==='core')).forEach(d=>{const v=d.data();if(!v)return;seen.add(d.id);const name=d.id==='core'?'core':d.id.replace(/^w-/,'');if(name!=='core'&&S.core.resetAt&&(v.updated||0)<S.core.resetAt)return;const local=name==='core'?S.core:S.weeks[name];
  if(!local||(v.updated||0)>(local.updated||0)){const c=JSON.parse(JSON.stringify(v));if(name==='core')S.core=c;else S.weeks[name]=c;changed=true}
  else if((local.updated||0)>(v.updated||0))dirty.add(name)});
 if(S.core.resetAt)Object.keys(S.weeks).forEach(k=>{const u=S.weeks[k].updated;if(u&&u<S.core.resetAt){delete S.weeks[k];changed=true}});
 if(!seen.has('core')&&S.core.updated)dirty.add('core');
 Object.keys(S.weeks).forEach(k=>{if(!seen.has('w-'+k)&&S.weeks[k].updated)dirty.add(k)});
 if(changed)lsSave();return changed}
async function connect(){
 try{const [user,db]=await Promise.all([window.claude.use('user'),window.claude.use('db')]);if(!db||!user){setSync('local');return}
  const id=await user.id();if(!id){DB=null;UID=null;LIVESUB=false;setSync('local');return}
  DB=db;UID=id;const t=setTimeout(()=>setSync('slow'),10000);
  const snap=await db.collection('data/users/'+id).get();clearTimeout(t);
  window.claude.use('assets').then(a=>{ASSETS=a||null;if(SH)drawSheet()}).catch(()=>{});const ch=applyRemote(snap.docs);setSync(SYNCERR?'err':'ok');if(ch&&READY){migrate();EX=EXM();render()}flush();subscribeLive()}
 catch(e){if(UID&&e&&/permission/.test(e.code||'')){SYNCERR=syncErrTxt(e.code);setSync('err')}else setSync('local')}
}
function shrink(file){return new Promise(res=>{const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{const m=900,sc=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);c.toBlob(b=>res(b||file),'image/jpeg',.85)};img.onerror=()=>{URL.revokeObjectURL(url);res(file)};img.src=url})}
function migrate(){const c=S.core;
 if(c&&!c.startDate){let d0=null;Object.values(S.weeks).forEach(w=>{(w.sessions||[]).forEach(x=>{if(x.d&&(!d0||x.d<d0))d0=x.d});(w.quick||[]).forEach(q=>{if(q.t){const d=dstr(new Date(q.t));if(!d0||d<d0)d0=d}})});c.startDate=d0||today()}
 if(c&&!c.cycStart)c.cycStart=curKey();
 if(c&&!c.onb&&(allSessions().length||(c.measures||[]).length>1||Object.keys(S.weeks).length>1))c.onb=1;
 if(c.missions&&!c.bkStable){c.bkStable=1;c.missions.basket.forEach(m=>{if(m.unit==='tirs'){m.stable=1;m.level=Math.max(10,Math.round(m.level/10)*10);const w=S.weeks[curKey()];if(w&&w.targets&&w.targets[m.id]!=null)w.targets[m.id]=Math.max(10,Math.round(w.targets[m.id]/10)*10)}})}
 if(c.missions&&!c.ptsV){c.ptsV=1;const sc={};Object.keys(GROUPS).forEach(g=>sc['g:'+g]=scaleG(g));
  c.missions.muscu.forEach(m=>{if(sc[m.id])m.level=Math.round(m.level*sc[m.id])});
  Object.values(S.weeks).forEach(w=>{Object.keys(sc).forEach(id=>{if(w.targets&&w.targets[id]!=null)w.targets[id]=Math.round(w.targets[id]*sc[id]);if(w.progress&&w.progress[id]!=null)w.progress[id]=r1(w.progress[id]*sc[id])});
   (w.quick||[]).forEach(q=>{if(sc[q.id])q.a=r1(q.a*sc[q.id])});(w.sessions||[]).forEach(se=>{if(se.credits)Object.keys(se.credits).forEach(id=>{if(sc[id])se.credits[id]=r1(se.credits[id]*sc[id])});if(se.sport==='muscu')(se.exos||[]).forEach(x=>{const e=EX_RAW.find(r=>r[0]===x.ex);const g=e?e[2]:(x.ex.startsWith('L:')&&LVF[x.ex.slice(2)]?LVF[x.ex.slice(2)].g:null);if(g)x.sets.forEach(z=>z.eq=r1((z.eq||0)*scaleG(g)))})})});
  if(LIVE)LIVE.exos.forEach(x=>{const e=EX_RAW.find(r=>r[0]===x.ex);const g=e?e[2]:(x.ex.startsWith('L:')&&LVF[x.ex.slice(2)]?LVF[x.ex.slice(2)].g:null);if(g)x.sets.forEach(z=>z.eq=r1((z.eq||0)*scaleG(g)))})}
 if(c.missions&&c.missions.course.some(m=>m.id==='c:charge')){c.missions.course=c.missions.course.filter(m=>m.id!=='c:charge');c.missions.course.push({id:'c:pts',name:'Score cardio (zones cardiaques)',unit:'pts',level:160})}
 if(c.missions&&!c.missions.course.some(m=>m.id==='c:pts'))c.missions.course.push({id:'c:pts',name:'Score cardio (zones cardiaques)',unit:'pts',level:160});
 if(c.missions&&!c.missions.basket.some(m=>m.id==='b:pts'))c.missions.basket.splice(1,0,{id:'b:pts',name:'Score autre activité',unit:'pts',level:180});
 if(!c.recSeed){c.recSeed=1;c.tests=c.tests||{};if(!(c.tests['5k']||[]).length)c.tests['5k']=[{d:today(),v:1150,meta:{decl:1}}];if(!(c.tests['10k']||[]).length)c.tests['10k']=[{d:today(),v:2520,meta:{decl:1}}]}
 if(c.profile&&c.profile.fcRepos==null){c.profile.fcRepos=50;c.profile.fcMax=190}
 if(c.missions)c.missions.muscu=c.missions.muscu.filter(m=>m.id!=='g:temps');
 if(c.missions&&!c.missions.basket.some(m=>m.id==='b:3pts'))c.missions.basket.push({id:'b:3pts',name:'Basket · tirs à 3 points',unit:'tirs',level:40,stable:1},{id:'b:mi',name:'Basket · tirs mi-distance',unit:'tirs',level:30,stable:1},{id:'b:lf',name:'Basket · lancers francs',unit:'tirs',level:30,stable:1},{id:'b:fin',name:'Basket · finitions (lay-up, flotteur…)',unit:'tirs',level:30,stable:1});
 if(c.missions&&c.missions.muscu.some(m=>m.id==='g:gainage')){const i=c.missions.muscu.findIndex(m=>m.id==='g:gainage');c.missions.muscu.splice(i,1,{id:'g:abdos',name:'Abdos',ref:'planche',level:LV.abdos},{id:'g:lombaires',name:'Lombaires',ref:'superman',level:LV.lombaires})}
 if(!c.injSeed){c.injSeed=1;const td=today();c.injuries=c.injuries||[];
  if(!c.injuries.some(x=>x.zone==='achille-d'&&!x.healed))c.injuries.push({id:uid(),zone:'achille-d',i:4,deb:4,pen:2,rep:null,type:'Tendineuse',note:'Ressenti, pas un diagnostic médical. 4/10 en début de pratique, 2/10 pendant, variable au repos.',since:td,lastCheck:td,hist:[{d:td,i:4,deb:4,pen:2,rep:null}],healed:null});
  if(!c.injuries.some(x=>x.zone==='tibia-g'&&!x.healed))c.injuries.push({id:uid(),zone:'tibia-g',i:2,deb:2,pen:2,rep:null,type:'Osseuse (périostite…)',note:'Début de périostite. Ressenti, pas un diagnostic médical.',since:td,lastCheck:td,hist:[{d:td,i:2,deb:2,pen:2,rep:null}],healed:null})}if(c.missions&&!c.missions.basket.some(m=>m.id==='b:temps'&&m.fixed)){c.missions.basket=[{id:'b:temps',name:'Temps d’activité',unit:'min',level:60,fixed:1}];const w=S.weeks[curKey()];if(w&&w.targets)w.targets['b:temps']=60}if(!c.lieu)c.lieu='maison';if(!c.th34){c.th34=1;if(!c.theme||c.theme==='base')c.theme='p'}if(!c.qx34){c.qx34=1;try{qxMergeAll()}catch(e){}}if(!c.customEx)c.customEx=[];if(!c.programs)c.programs=[]}

/* ---------- données dérivées ---------- */
const BW=()=>S.core.profile.poids||80;
function EXM(){const m={};Object.entries(LVF).forEach(([k,f])=>m['L:'+k]={id:'L:'+k,n:f.n,g:f.g,kind:'L',lf:k,k:1,fam:f.pose,eq:f.eq});EX_RAW.forEach(([id,n,g,kind,k,fam,eq])=>m[id]={id,n,g,kind,k,fam,eq});(S.core.customEx||[]).forEach(e=>m[e.id]={fam:e.kind==='t'?'plank':'push',eq:e.kind==='c'?'haltere':'pdc',...e});return m}
let EX={};
function effort(ex,reps,kg,lv){if(!ex)return 0;if(ex.kind==='L'){const L=clamp(lv||lvlOf(ex.lf),LVF[ex.lf].min||1,8);return reps*lvEff(ex.lf,L)}if(ex.kind==='c')return reps*(kg||0)/(ex.k*BW());if(ex.kind==='t')return reps*ex.k;return reps*ex.k*(1+(kg||0)/BW())}
function defKg(e){if(e.kind!=='c')return 0;let kg=Math.round(e.k*BW()/2.5)*2.5;if(e.eq==='haltere')kg=Math.min(kg,HMAX);return Math.max(2.5,kg)}
function unitOf(m){if(m.unit)return m.unit;if(m.id&&m.id.startsWith('g:'))return 'pts';const g=m.id.slice(2);if(g==='biceps')return 'curls '+Math.round(.15*BW())+' kg';return SHORT[g]||'reps'}
const allMissions=()=>['muscu','course','basket'].flatMap(s=>S.core.missions[s].map(m=>({...m,sport:s})));
const findM=id=>{for(const s of ['muscu','course','basket']){const m=S.core.missions[s].find(x=>x.id===id);if(m)return m}return null};
function W(key=curKey()){let w=S.weeks[key];if(!w)w=S.weeks[key]={key,updated:0,targets:{},progress:{},fb:null,sessions:[],quick:[],sleep:{}};
 const dl=isDeload(key);if(dl&&!Object.keys(w.targets).length)w.deload=1;allMissions().forEach(m=>{if(w.targets[m.id]==null)w.targets[m.id]=Math.max(1,Math.round(m.level*(w.deload&&!m.stable&&!m.fixed?.6:1)));if(w.progress[m.id]==null)w.progress[m.id]=0});return w}
function ringPct(w,sport){const ms=S.core.missions[sport].filter(m=>w.targets&&w.targets[m.id]&&m.id!=='g:temps'&&m.unit!=='tirs');if(!ms.length)return 0;return ms.reduce((a,m)=>a+(w.progress[m.id]||0)/w.targets[m.id],0)/ms.length}
function rollWeek(){const k=realKey(),c=S.core;if(c.lastWeek&&c.lastWeek<k){const pk=c.lastWeek,pw=S.weeks[pk],dl=isDeload(k),wasDl=isDeload(pk);c.holdInfo={};c.missions.muscu.concat(c.missions.course,c.missions.basket).forEach(m=>{if(dl||wasDl)return;if(m.step)m.level=Math.min(m.cap||1e9,m.level+m.step);else if(!m.fixed&&!m.stable){const h=holdOf(m,pw,pk);m.level*=h.f;if(h.txt)c.holdInfo[m.id]=h.txt}});rotateProfiles()}if(c.lastWeek!==k){c.lastWeek=k;if(c.updated)touch('core');else lsSave()}}
function credit(id,amt,key=curKey()){const w=W(key);w.progress[id]=Math.max(0,r1((w.progress[id]||0)+amt))}
const sleepRaw=d=>{const w=S.weeks[wkey(pdate(d))];return w&&w.sleep?w.sleep[d]:null};
const sleepOf=d=>{const e=sleepRaw(d);return e?Object.assign({},e,{score:sleepScore(e,d)}):null};
function allSessions(){return Object.values(S.weeks).flatMap(w=>(w.sessions||[]).map(s=>({...s,wk:w.key})))}
function shotsStats(zone,cond,days=30){const lim=dstr(addDays(new Date(),-days));let m=0,a=0;allSessions().forEach(s=>{if(s.sport!=='basket'||s.d<lim)return;(s.series||[]).forEach(x=>{if(x.zone===zone&&(!cond||x.cond===cond)){m+=x.made;a+=x.att}})});return {m,a}}
const sportOfM=id=>id.startsWith('g:')?'muscu':id.startsWith('c:')?'course':'basket';

/* rangs */
function rankOf(t,v){if(v==null)return null;if(t.type==='palier'){const p=PAL[t.k][v];return p?{i:p[1],f:1}:null}
 const th=t.th,low=!!t.low;let i=0;while(i<9&&(low?v<=th[i]:v>=th[i]))i++;
 const b0=i===0?(low?th[0]*1.5:0):th[i-1],b1=i<9?th[i]:th[8];const f=i>=9?0:clamp((v-b0)/(b1-b0),0,1);return {i,f}}
const pctOf=r=>r.i>=9?100:PCT[r.i]+(PCT[r.i+1]-PCT[r.i])*r.f;
function curVal(t){if(t.type==='pct'){const s=shotsStats(t.zone,t.cond);return s.a>=20?{v:s.m/s.a*100,meta:s}:null}
 const arr=S.core.tests[t.k]||[];if(!arr.length)return null;let best=arr[0];arr.forEach(x=>{if(t.type==='palier'?PAL[t.k][x.v][1]>PAL[t.k][best.v][1]:t.low?x.v<best.v:x.v>best.v)best=x});return best}
function valTxt(t,x){if(!x)return '';const v=x.v;if(t.type==='time')return fmtDur(v);if(t.type==='ratio')return fr(v,2)+'× PDC'+(x.meta&&x.meta.orm?' · '+fr(x.meta.orm,1)+' kg':'');if(t.type==='reps')return v+' reps';if(t.type==='palier')return PAL[t.k][v][0];if(t.type==='pct')return fr(v,0)+' %'+(x.meta?' · '+x.meta.m+'/'+x.meta.a+' tirs':'');return v}
const thTxt=(t,v)=>t.type==='time'?fmtDur(v):t.type==='ratio'?fr(v,2)+'×':t.type==='pct'?fr(v,0)+'%':String(v);
function pctLine(t,r){if(!r)return '';if(r.i>=9)return 'Niveau record du monde';const p=pctOf(r);return 'Mieux que '+(p>=99?fr(p,1):fr(p,0))+' % '+t.pop}
function goalRank(t){const g=S.core.goals[t.k];if(g==null)return null;return rankOf(t,g)}
/* barre segmentée F→S */
function segBar(r,g,lg){let h='';for(let k=0;k<7;k++){let w=0;if(r){if(r.i>=7||k<r.i)w=100;else if(k===r.i)w=Math.round(r.f*100)}h+=`<i>${w?`<b style="width:${w}%"></b>`:''}</i>`}
 if(g&&g.i<7)h+=`<span class="gl" style="left:${clamp((g.i+g.f)/7*100,1,99)}%" title="Objectif"></span>`;
 return `<span class="seg${lg?' lg':''}">${h}</span>`}

/* sommeil */
const bedM=t=>{let x=toMin(t);if(x<12*60)x+=1440;return x};
function sleepH(bed,wake){let d=toMin(wake)-toMin(bed);if(d<=0)d+=1440;return d/60}
/* ancien calcul du sommeil remplacé en V11 */

/* ---------- rendu ---------- */
function render(){if(S&&S.core&&(S.core.theme||'p')!==(document.documentElement.getAttribute('data-th')||'base'))applyTheme(S.core.theme||'p');
 if(!READY)return;
 document.querySelectorAll('#tabs [data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===TAB));
 const m=monday(new Date()),su=addDays(m,6);
 const T={semaine:['Ma semaine '+curKey().slice(-2).replace(/^0/,''),m.getDate()+(m.getMonth()!==su.getMonth()?' '+MOIS[m.getMonth()]:'')+' – '+su.getDate()+' '+MOIS[su.getMonth()]],cal:['Mon calendrier','Tout ce que j’ai fait'],plan:['Planification','Mes séances, programmes et objectifs'],rangs:['Mes rangs','Mes performances, de F à S'],stats:['Mes stats','Progression, blessures et mensurations'],live:['Séance renforcement',''],reglages:['Mes réglages','Synchronisation, cycles, sommeil, sauvegarde']};
 const t=T[TAB]||T.semaine;$('#ttl').textContent=t[0];if(TAB==='semaine'||!T[TAB]){const n=pdate(today()),jl=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'][n.getDay()];const ago=VDAY?Math.round((pdate(realToday())-pdate(VDAY))/864e5):0;$('#subttl').innerHTML=`<span class="daynav${VDAY?' past':' now'}"><button class="dnb" data-a="dayPrev" aria-label="Jour précédent">‹</button><b class="today">${jl} ${n.getDate()===1?'1er':n.getDate()} ${MOISL[n.getMonth()]}</b><button class="dnb" data-a="dayNext" aria-label="Jour suivant" ${VDAY?'':'disabled'}>›</button></span>${VDAY?`<span class="vdline"><span>Je modifie ${ago===1?'<b>hier</b>':ago===2?'<b>avant-hier</b>':'un jour passé · <b>il y a '+ago+' jours</b>'}</span><button data-a="dayToday">Aujourd’hui ›</button></span>`:''}`}else $('#subttl').textContent=t[1];
 const vb=$('#vdbar');if(vb){vb.innerHTML=VDAY?`<span>Je modifie le <b>${dayLabel(VDAY)}</b></span><button data-a="dayToday">Revenir à aujourd’hui</button>`:'';vb.classList.remove('on');document.body.classList.toggle('vday',!!VDAY)}
 $('#topAct').innerHTML=TAB==='semaine'?'<button class="icobtn" data-a="tab" data-v="cal" aria-label="Mon calendrier"><svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button><button class="icobtn" data-a="gear" aria-label="Réglages">'+GEAR+'</button>':(TAB==='cal'||TAB==='live'||TAB==='reglages'?`<button class="icobtn" data-a="back" aria-label="Retour">${NAVI.back}</button>`:'')+(TAB!=='reglages'&&TAB!=='live'?`<button class="icobtn" data-a="gear" aria-label="Réglages">${GEAR}</button>`:'');{const pc=$('#prfC');if(pc)pc.innerHTML=prfChip()}
 const v={reglages:vData,semaine:vSemaine,cal:vCal,rangs:vRangs,stats:vStats,live:vLive,plan:vPlan}[TAB]||vSemaine;
 document.body.classList.toggle('bigtxt',!!S.core.bigTxt);$('#view').innerHTML=TAB==='stats'?statIcons(v()):v();if(ANIM){ANIM=false;const vw=$('#view');vw.classList.remove('anim');void vw.offsetWidth;vw.classList.add('anim');clearTimeout(window.__an);window.__an=setTimeout(()=>vw.classList.remove('anim'),1200)}
 if(TAB==='live')tickLive();
}
function ringSVG(p,col,icon){const R=40,C=2*Math.PI*R;let ticks='';for(let k=0;k<40;k++){const a=k/40*2*Math.PI,s1=Math.sin(a),c1=Math.cos(a),big=k%10===0;ticks+=`<line x1="${(50+48.5*s1).toFixed(2)}" y1="${(50-48.5*c1).toFixed(2)}" x2="${(50+(big?44.5:46)*s1).toFixed(2)}" y2="${(50-(big?44.5:46)*c1).toFixed(2)}" stroke="${k/40<p?col:'rgba(255,255,255,.14)'}" stroke-width="${big?1.6:1}" stroke-linecap="round"/>`}
 return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="rg-${icon}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="${col}"/><stop offset="1" stop-color="${col}"/></linearGradient><radialGradient id="rd-${icon}"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset=".7" stop-color="${col}" stop-opacity=".05"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>${ticks}<circle cx="50" cy="50" r="34" fill="url(#rd-${icon})" stroke="rgba(255,255,255,.07)" stroke-width="1"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="url(#rg-${icon})" stroke-width="6" stroke-linecap="round" class="rarc" style="--d:${(C*Math.min(1,p)).toFixed(1)}px" stroke-dasharray="${(C*Math.min(1,p)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)" style="filter:drop-shadow(0 0 ${p>1?8:4}px ${col})" ${p<=0?'opacity="0"':''}/><g transform="translate(31 30) scale(1.58)" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px ${col})">${ICON[icon]}</g></svg>`}

function vSemaine(){return vSemaine2();
 const w=W();let h='';
 if(LIVE)h+=`<button class="card btn wide pri" style="--c:var(--mu);min-height:54px;justify-content:space-between" data-a="tab" data-v="live"><span>Séance renforcement en cours</span><span id="liveMini">${fmtDur((Date.now()-LIVE.start)/1000)}</span></button>`;
 const tot=Math.round((ringPct(w,'muscu')+ringPct(w,'course')+ringPct(w,'basket'))/3*100);const sp=scoreParts(w);
 const _mr=monthReg(new Date().getFullYear(),new Date().getMonth());h+=`<section class="card neon"><div class="h2">Mon entraînement <span class="num"><em>${tot} %</em> de la semaine</span></div>${_mr.rank!=null?`<button class="tgtb tiny" data-a="tab" data-v="rangs" style="display:block;margin:-6px 0 8px;color:${RCOLS[_mr.rank]}">Rang de régularité du mois : <b>${RANKS[_mr.rank]}</b> ›</button>`:''}<div class="scorebox" style="--c:var(--neon);margin:0 0 10px"><span>Score total</span><b>${fr(sp.tot[0],0)}<small> / ${fr(sp.tot[1],0)} pts</small></b></div><div class="rings">${['muscu','course','basket'].map(s=>{const p=ringPct(w,s);return `<button class="ring" data-a="sport" data-s="${s}" aria-label="${SPORT[s].n} ${Math.round(p*100)} %">${ringSVG(p,SPORT[s].c,s)}<b>${SPORT[s].n}</b><small style="color:${SPORT[s].c}">${Math.round(p*100)} %</small></button>`}).join('')}</div></section>`;
 h+=cycCard()+tiles()+formeCard()+todayCard()+fbCard()+injCard()+sessCard(w)+lightCard(w)+homeSwitch();
 return h}

function fbCard(){const pk=prevKey(),pw=S.weeks[pk];if(!pw||pw.fb||!Object.keys(pw.targets||{}).length)return '';
 if(!FB||FB.key!==pk)FB={key:pk,ans:{},open:{},show:false};
 if(!FB.show)return `<button class="card btn wide glowpulse" style="min-height:56px;justify-content:space-between;border-color:rgba(216,120,255,.7);background:rgba(60,30,110,.55)" data-a="fbShow"><span>Bilan de ma semaine dernière</span><span class="tiny" style="color:var(--neon)">À faire ⌄</span></button>`;
 const lab={f:'Facile',b:'Bien',d:'Difficile'};let rows='';
 ['muscu','course','basket'].forEach(s=>{S.core.missions[s].filter(m=>pw.targets[m.id]&&!m.fixed&&!m.stable).forEach(m=>{const a=FB.ans[m.id];
  rows+=`<div class="mission"><div class="mtop"><b>${esc(m.name)}</b><span class="num">${fr(pw.progress[m.id]||0,1)} / ${pw.targets[m.id]}</span></div><div class="chips" style="--c:${SPORT[s].c}">${['f','b','d'].map(v=>`<button class="chip ${a===v?'on':''}" data-a="fb" data-id="${m.id}" data-v="${v}">${lab[v]}</button>`).join('')}<button class="chip" data-a="fbOpen" data-id="${m.id}">Préciser</button></div>${FB.open[m.id]?`<input type="range" min="1" max="5" step="1" value="${a&&a[0]==='p'?a.slice(1):3}" data-in="fb" data-f="${m.id}" style="--c:${SPORT[s].c}" aria-label="Difficulté de 1 (trop facile) à 5 (trop dur)"><div class="between tiny"><span>Trop facile</span><span>Parfait</span><span>Trop dur</span></div>`:''}</div>`})});
 return `<section class="card"><div class="h2">Bilan de ma semaine dernière <button class="btn sm ghost" data-a="fbShow">Replier</button></div><p class="muted" style="margin:0 0 6px">Sans réponse, la progression continue normalement. Chaque réponse ajuste uniquement sa mission.</p>${rows}<div class="row" style="margin-top:12px"><button class="btn pri grow" style="--c:var(--ok)" data-a="fbSave">Valider</button><button class="btn ghost" data-a="fbSkip">Passer</button></div></section>`}

function injCard(){const td=today();const act=S.core.injuries.filter(x=>!x.healed&&x.lastCheck!==td&&x.since!==td);if(!act.length)return '';
 return `<section class="card"><div class="h2">Comment vont mes blessures ?</div>${act.map(x=>`<div class="mission"><div class="mtop"><b><span class="sev" style="background:${sevCol(x.i)}"></span>${esc(ZN[x.zone]||x.zone)}</b><span class="num">${esc(x.type)}</span></div><div class="tiny" style="margin:-4px 0 8px">Douleur globale aujourd’hui (0 = aucune)</div><div class="chips">${[0,1,2,3,4,5,6,7,8,9,10].map(v=>`<button class="chip xs" style="--c:${sevCol(v)}" data-a="injDay" data-id="${x.id}" data-v="${v}">${v}</button>`).join('')}</div><div class="row" style="margin-top:8px"><button class="btn sm" style="color:var(--ok)" data-a="injGone" data-id="${x.id}">Disparue</button><button class="btn sm ghost" data-a="inj" data-z="${x.zone}">Préciser</button></div></div>`).join('')}</section>`}

function sleepCard(){const td=today(),e=sleepOf(td);
 if(e&&!(SLP&&SLP.edit)){const bars=[];for(let i=6;i>=0;i--){const d=dstr(addDays(new Date(),-i)),x=sleepOf(d);bars.push(`<div>${x?`<em>${x.score}</em>`:''}<i style="height:${x?x.score:0}%;background:var(--sl);box-shadow:0 0 8px rgba(77,125,255,.5)"></i></div>`)}
  return `<section class="card" style="--c:#4d7dff"><div class="h2"><span class="hic"><svg viewBox="0 0 24 24">${ICON.nuit}</svg>Ma nuit</span> <button class="btn sm ghost" data-a="slEdit">Modifier</button></div>${(()=>{const w=sleepParts(e,td).slice().sort((a,b)=>a.v-b.v)[0];const C='#4d7dff';
  return mzGrid('nuit',[
   {id:'det',ic:ICON.nuit,lab:'Score',val:`${e.score} <small style="color:${qCol(e.score)}">(${qWord(e.score).toLowerCase()})</small>`,vc:'var(--ink)',sub:'Détail des critères',c:C,panel:()=>sleepDetail(e,td)},
   {id:'dur',ic:ICON.clock,lab:'Durée',val:hm(Math.round(sleepH(e.bed,e.wake)*60)),sub:esc(e.bed)+' → '+esc(e.wake),c:C},
   {id:'pf',ic:ICON.warn,lab:'Point faible',val:w&&w.v<75?esc(w.n):'Aucun',vc:w&&w.v<75?qCol(w.v):'#35e08a',sub:w&&w.v<75?w.v+' / 100':'Tous les critères à 75 et plus',c:C,panel:w&&w.v<75?()=>sleepDetail(e,td):null},
   {id:'7j',ic:ICON.bars,lab:'7 derniers jours',val:(()=>{const v=[];for(let i=0;i<7;i++){const d=dstr(addDays(pdate(td),-i));const x=sleepOf(d);if(x)v.push(x.score)}return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length)+' <small>de moyenne</small>':'–'})(),sub:'Ma courbe de la semaine',c:C,panel:()=>`<div class="vbars" style="height:80px">${bars.join('')}</div>`}])})()}</section>`}
 if(!SLP||SLP.d!==td)SLP=e?{...e,d:td,edit:true}:{d:td,bed:S.core.sleepLast.bed,wake:S.core.sleepLast.wake,note:7,rev:0,endo:'Moyen',forme:'Moyen',ecr:'Non',typeR:'Naturel',cause:[]};
 const ch=(k,opts,labs)=>`<div class="chips" style="--c:var(--sl)">${opts.map((o,i)=>`<button class="chip ${SLP[k]===o?'on':''}" data-a="slc" data-k="${k}" data-v="${o}" data-n="${typeof o==='number'?1:0}">${labs?labs[i]:o}</button>`).join('')}</div>`;
 return `<section class="card" style="--c:var(--sl)"><div class="h2">Ma nuit ${sleepRaw(dstr(addDays(pdate(today()),-1)))?'<button class="btn sm ghost" data-a="sleepLikeY">Comme hier</button>':''}</div><div class="g2"><div><label class="f" style="margin-top:0">Coucher</label><input type="time" value="${esc(SLP.bed)}" data-in="sl" data-f="bed"></div><div><label class="f" style="margin-top:0">Lever</label><input type="time" value="${esc(SLP.wake)}" data-in="sl" data-f="wake"></div></div>
 <label class="f">Note de ma nuit : <b id="slNote">${SLP.note}</b>/10</label><input type="range" min="0" max="10" step="1" value="${SLP.note}" data-in="sl" data-f="note">
 <label class="f">Réveils dans la nuit</label>${ch('rev',[0,1,2,3],['0','1','2','3+'])}
 ${SLP.rev?`<label class="f">Cause des réveils</label><div class="chips" style="--c:var(--sl)">${CAUSES.map(c=>`<button class="chip xs ${(SLP.cause||[]).includes(c)?'on':''}" data-a="slCause" data-v="${c}">${c}</button>`).join('')}</div>`:''}
 <label class="f">Comment je me suis réveillé</label>${ch('typeR',['Naturel','Réveil-matin','Bruit ou quelqu’un'])}
 <label class="f">Forme au réveil</label>${ch('forme',['Fatigué','Moyen','En forme'])}
 <label class="f">Endormissement</label>${ch('endo',['Rapide','Moyen','Long'])}
 <label class="f">Écrans dans l’heure avant le coucher</label>${ch('ecr',['Non','Oui'])}
 <p class="tiny" style="margin:10px 0 0">Mon besoin : ${hm(sNeed())} · <button class="tgtb tiny" style="color:var(--neon)" data-a="needOpen">modifier</button></p>
 <button class="btn pri wide" style="margin-top:16px" data-a="slSave">Enregistrer ma nuit</button></section>`}

function sessSummary(s){if(s.sport==='muscu'){const n=s.exos.reduce((a,e)=>a+e.sets.length,0);return `${s.exos.length} exercice${s.exos.length>1?'s':''} · ${n} séries · ${s.dur} min`}
 if(s.sport==='course'&&s.type&&s.type!=='Course')return `${s.dur} min${s.km?' · '+fr(s.km,1)+' km':''} · ${s.pts||0} pts`;
 if(s.sport==='course')return `${fr(s.km,2)} km · ${fmtDur(s.sec)}${s.pts?' · '+s.pts+' pts':' · RPE '+s.rpe}`;
 if(s.sport==='autre'&&s.items)return `${s.dur} min · ${s.items.length} exercice${s.items.length>1?'s':''}`;
 if(s.sport==='basket'){const t=(s.series||[]).filter(x=>x.zone==='3pts').reduce((a,x)=>[a[0]+x.made,a[1]+x.att],[0,0]);return `${esc(s.type)} · ${s.dur} min${t[1]?` · 3 pts ${t[0]}/${t[1]}`:''}`}
 return `${s.dur} min`}
const TRASH='<svg viewBox="0 0 24 24" class="tri"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></svg>';
const sessLi=s=>`<div class="li" style="--c:${SPORT[s.sport].c};cursor:default"><button class="grow" style="display:flex;align-items:center;gap:12px;background:none;border:0;text-align:left;cursor:pointer;padding:0" data-a="sess" data-id="${s.id}" data-w="${s.wk||wkey(pdate(s.d))}"><span class="dot"></span><span class="grow"><b>${esc(sLabel(s))}</b><small>${dayLabel(s.d)} · ${sessSummary(s)}</small></span></button><button class="trash" data-a="sessTrash" data-id="${s.id}" data-w="${s.wk||wkey(pdate(s.d))}" aria-label="Supprimer la séance">${TRASH}</button></div>`;
function sessCard(w){const ss=(w.sessions||[]).slice().sort((a,b)=>b.t-a.t);const cnt={};ss.forEach(s=>{const k=s.sport==='autre'?'basket':s.sport;cnt[k]=(cnt[k]||0)+1});
 return `<section class="card"><button class="acc" data-a="sessToggle" aria-expanded="${SESS_OPEN}"><span class="grow" style="text-align:left"><span class="h2" style="margin:0">Mes séances de la semaine</span><span class="msum" style="margin-top:6px">${['muscu','course','basket'].filter(k=>cnt[k]).map(k=>`<span style="--c:${SPORT[k].c}"><i></i>${SPORT[k].n} ${cnt[k]}</span>`).join('')||'<span>Aucune séance pour l’instant</span>'}</span></span><span class="chev${SESS_OPEN?' up':''}">⌄</span></button>${SESS_OPEN?`<div style="margin-top:8px">${ss.length?`<div class="list">${ss.map(sessLi).join('')}</div>`:''}<button class="btn sm wide" style="margin-top:8px" data-a="start">+ Ajouter une séance</button></div>`:''}</section>`}
const dayOf=(kind,d)=>{const w=S.weeks[wkey(pdate(d))];return w&&w[kind]?w[kind][d]:null};
const FOODQ=['Mauvaise','Moyenne','Bonne','Très bonne'];
const MINDQ=[['forme','Forme générale',['Épuisé','Fatigué','Correct','Bien','Au top']],['motiv','Motivation',['Nulle','Faible','Moyenne','Bonne','À fond']],['stress','Stress',['Très stressé','Stressé','Un peu','Calme','Serein']],['humeur','Humeur',['Mauvaise','Bof','Neutre','Bonne','Excellente']],['concent','Concentration',['Très faible','Faible','Correcte','Bonne','Excellente']],['envie','Envie de m’entraîner',['Aucune','Faible','Moyenne','Bonne','Très forte']]];
const RECQ=[['doms','Courbatures',['Très fortes','Fortes','Moyennes','Légères','Aucune']],['fatp','Fatigue physique',['Épuisé','Fatigué','Moyenne','Bien','Pleine forme']]];
const recScore=e=>{const v=RECQ.filter(([k])=>e&&e[k]);return v.length?Math.round(v.reduce((a,[k])=>a+[10,35,60,80,100][e[k]-1],0)/v.length):null};
const mindScore=e=>{const q=MINDQ.filter(([k])=>e[k]!=null);const L=q.length?q:MINDQ;return Math.round(L.reduce((a,[k])=>a+[10,35,60,80,100][clamp(e[k]||3,1,5)-1],0)/L.length)};
function tiles(){const td=today(),sl=sleepOf(td),fd=dayOf('food',td),md=dayOf('mind',td);
 const tw=v=>v==null?null:'<span style="color:'+qCol(v)+'"><b style="font-size:19px">'+v+'</b> <small style="color:inherit;opacity:.85">('+qWord(v).toLowerCase()+')</small></span>';const fsc=fd&&fd.items&&fd.items.length?fd.sc:null;
 const T=[['nuit','Ma nuit','#4d7dff',sl?tw(sl.score):null],['alim','Mon alimentation','#2fd4c0',fd?(fsc!=null?tw(fsc):'<span>✓ '+esc(nTileTxt(fd))+'</span>'):null],['mental','Mon mental','#ff6fae',md?tw(mindScore(md)):null]];
 let h=`<div class="tiles">${T.map(([k,n,c,st])=>`<button class="tile${OPN===k?' on':''}" style="--c:${c}" data-a="tileOpen" data-v="${k}" aria-expanded="${OPN===k}"><svg viewBox="0 0 24 24">${ICON[k]}</svg><b>${n}</b><span class="st">${st||'<small>À remplir</small>'}</span></button>`).join('')}</div>`;
 if(OPN==='nuit')h+=sleepCard();if(OPN==='alim')h+=foodCard();if(OPN==='mental')h+=mindCard();return h}
const MAC=[['gluc','Glucides',4,'#ffd36b'],['prot','Protéines',4,'#ff6fae'],['lip','Lipides',9,'#7fd8ff']];
function macroBar(e){const k=MAC.map(([c,l,f])=>(e[c]||0)*f);const t=k.reduce((a,b)=>a+b,0);if(!t)return '';return `<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;margin:8px 0 4px">${MAC.map(([c,l,f,col],i)=>`<i style="width:${k[i]/t*100}%;background:${col}"></i>`).join('')}</div><div class="between tiny">${MAC.map(([c,l,f,col],i)=>`<span style="color:${col}">${l} ${fr(e[c]||0)} g · ${Math.round(k[i]/t*100)} %</span>`).join('')}</div>`}
function foodCard(){return nuCard();const td=today(),e=dayOf('food',td);
 if(e&&e.kcal!=null&&!(FD&&FD.edit&&FD.d===td))return `<section class="card" style="--c:#2fd4c0"><div class="h2">Mon alimentation <button class="btn sm ghost" data-a="fdEdit">Modifier</button></div><div class="sleepscore"><div><div class="big" style="color:#2fd4c0;text-shadow:0 0 14px #2fd4c0">${fr(e.kcal)}</div><div class="tiny">kcal aujourd’hui</div></div><div class="grow">${macroBar(e)||'<span class="muted">Macros non renseignées</span>'}</div></div>${weekBars('food',x=>x.kcal?Math.min(100,Math.round(x.kcal/((S.core.nutri&&S.core.nutri.kcal)||2800)*100)):0,'#2fd4c0',x=>fr(x.kcal||0))}</section>`;
 if(!FD||FD.d!==td)FD=e&&e.kcal!=null?{...e,d:td,edit:true}:{d:td,kcal:'',gluc:'',prot:'',lip:'',edit:true};
 return `<section class="card" style="--c:#2fd4c0"><div class="h2">Mon alimentation aujourd’hui</div><label class="f" style="margin-top:0">Calories consommées (kcal)</label><input inputmode="decimal" value="${esc(FD.kcal)}" data-in="fd" data-f="kcal" placeholder="2600">
 <div class="g3">${MAC.map(([c,l])=>`<div><label class="f">${l} (g)</label><input inputmode="decimal" value="${esc(FD[c])}" data-in="fd" data-f="${c}"></div>`).join('')}</div><div id="fdMac">${macroBar(FD)}</div>
 <button class="btn pri wide" style="margin-top:16px" data-a="fdSave">Enregistrer</button></section>`}
function mindCard(){const td=today(),e=dayOf('mind',td);
 if(e&&!(MD&&MD.edit&&MD.d===td))return `<section class="card" style="--c:#ff6fae"><div class="h2"><span class="hic"><svg viewBox="0 0 24 24">${ICON.mental}</svg>Mon mental</span> <button class="btn sm ghost" data-a="mdEdit">Modifier</button></div>${(()=>{const ms=mindScore(e),rs=recScore(e),C='#ff6fae';return mzGrid('mental',[
   {id:'m',ic:ICON.mental,lab:'Mental',val:`${ms} <small style="color:${qCol(ms)}">(${qWord(ms).toLowerCase()})</small>`,vc:'var(--ink)',sub:'Mes réponses',c:C,panel:()=>`<p class="muted" style="margin:0">${MINDQ.filter(([k])=>e[k]).map(([k,l,labs])=>l+' : <b>'+labs[e[k]-1]+'</b>').join('<br>')}</p>`},
   {id:'r',ic:ICON.batt,lab:'Récupération',val:rs!=null?`${rs} <small style="color:${qCol(rs)}">(${qWord(rs).toLowerCase()})</small>`:'–',vc:'var(--ink)',sub:rs!=null?'Courbatures, fatigue':'Non renseignée',c:'#7fe0ff',panel:rs!=null?()=>`<p class="muted" style="margin:0">${RECQ.filter(([k])=>e[k]).map(([k,l,labs])=>l+' : <b>'+labs[e[k]-1].toLowerCase()+'</b>').join('<br>')}</p>`:null},
   {id:'7j',ic:ICON.bars,lab:'7 derniers jours',val:(()=>{const v=[];for(let i=0;i<7;i++){const x=dayOf('mind',dstr(addDays(pdate(td),-i)));if(x)v.push(mindScore(x))}return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length)+' <small>de moyenne</small>':'–'})(),sub:'Ma courbe de la semaine',c:C,panel:()=>weekBars('mind',mindScore,'#ff6fae')}],2)})()}</section>`;
 if(!MD||MD.d!==td)MD=e?{...e,d:td,edit:true}:{d:td,edit:true};
 return `<section class="card" style="--c:#ff6fae"><div class="h2">Mon mental aujourd’hui ${dayOf('mind',dstr(addDays(pdate(today()),-1)))?'<button class="btn sm ghost" data-a="mindLikeY">Comme hier</button>':''}</div>${MINDQ.map(([k,l,labs])=>`<label class="f">${l}</label><div class="chips" style="--c:#ff6fae">${labs.map((x,i)=>`<button class="chip ${MD[k]===i+1?'on':''}" data-a="mdc" data-k="${k}" data-v="${i+1}">${x}</button>`).join('')}</div>`).join('')}
 <div class="h3" style="color:#7fe0ff">Ma récupération</div>${RECQ.map(([k,l,labs])=>`<label class="f">${l}</label><div class="chips" style="--c:#7fe0ff">${labs.map((x,i)=>[x,i+1]).reverse().map(([x,v])=>`<button class="chip ${MD[k]===v?'on':''}" data-a="mdc" data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div>`).join('')}
 <button class="btn pri wide" style="margin-top:16px" data-a="mdSave">Enregistrer</button></section>`}
function weekBars(kind,fn,col,lab){const bars=[],labs=[];let any=false;for(let i=6;i>=0;i--){const d=dstr(addDays(new Date(),-i)),x=dayOf(kind,d);if(x)any=true;const v=x?fn(x):0;bars.push(`<div>${x?`<em>${lab?lab(x):v}</em>`:''}<i style="height:${v}%;background:${col};box-shadow:0 0 8px ${col}66"></i></div>`);labs.push(JOURS[pdate(d).getDay()].slice(0,1).toUpperCase())}
 return any?`<div class="h3">Mes 7 derniers jours</div><div class="vbars" style="height:70px">${bars.join('')}</div><div class="vlab">${labs.map(l=>`<span>${l}</span>`).join('')}</div>`:''}

/* ---------- calendrier ---------- */
function dayMap(){const m={};const add=(d,sp)=>{if(sp==='autre')sp='basket';(m[d]=m[d]||{s:[],sp:new Set(),q:[]});m[d].sp.add(sp)};
 allSessions().forEach(s=>{add(s.d,s.sport);m[s.d].s.push(s)});
 Object.values(S.weeks).forEach(w=>(w.quick||[]).forEach(q=>{if(!q.t)return;const d=dstr(new Date(q.t));add(d,sportOfM(q.id));m[d].q.push(q)}));
 return m}
function vCal(){const now=new Date();if(!CAL)CAL={y:now.getFullYear(),m:now.getMonth(),sel:today()};CAL.sel=today();const rtd=realToday();
 const first=new Date(CAL.y,CAL.m,1),start=monday(first),dm=dayMap(),td=today();let cells='';
 ['L','M','M','J','V','S','D'].forEach(x=>cells+=`<span class="wd">${x}</span>`);
 const cnt={muscu:0,course:0,basket:0,autre:0};const LD={};let LMX=0;for(let i=0;i<42;i++){const ds0=dstr(addDays(start,i));const v=dayLoad(ds0);LD[ds0]=v;if(v>LMX)LMX=v}
 for(let i=0;i<42;i++){const d=addDays(start,i),ds=dstr(d),out=d.getMonth()!==CAL.m;if(i>=35&&out&&d.getDay()===1)break;const x=dm[ds];
  if(x&&!out)x.s.forEach(s=>cnt[s.sport==='autre'?'basket':s.sport]++);
  const ht=LMX&&LD[ds]?(.18+.62*Math.sqrt(LD[ds]/LMX)).toFixed(2):0;cells+=`<button class="cday${out?' out':''}${ds===rtd?' today':''}${VDAY&&ds===VDAY?' vd':''}${ds>rtd?' fut':''}" style="${ht?`background:rgba(216,120,255,${ht});box-shadow:0 0 ${Math.round(ht*14)}px rgba(216,120,255,${(ht*.6).toFixed(2)})`:''}" data-a="calSel" data-d="${ds}" aria-label="${dayLabel(ds)}">${ds===rtd?'<small class="auj">AUJ.</small>':''}${d.getDate()}<span class="dots">${x?[...x.sp].slice(0,4).map(sp=>`<i style="--c:${SPORT[sp].c}"></i>`).join(''):''}</span></button>`}
 let h=`<section class="card neon"><div class="calh"><button class="btn sm ghost" data-a="calMove" data-d="-1" aria-label="Mois précédent">‹</button><b>${MOISL[CAL.m]} ${CAL.y}</b><button class="btn sm ghost" data-a="calMove" data-d="1" aria-label="Mois suivant">›</button></div><div class="cgrid">${cells}</div>
 <div class="calleg tiny"><span class="calk"><i class="k1"></i>Aujourd’hui</span>${VDAY?'<span class="calk"><i class="k2"></i>Jour modifié</span>':''}<span>Charge du jour</span><i style="background:rgba(255,255,255,.06)"></i><i style="background:rgba(216,120,255,.25)"></i><i style="background:rgba(216,120,255,.5)"></i><i style="background:rgba(216,120,255,.8)"></i></div><div class="msum">${['muscu','course','basket'].filter(s=>1).map(s=>`<span style="--c:${SPORT[s].c}"><i></i>${SPORT[s].n} ${cnt[s]}</span>`).join('')}</div></section>`;
 const x=dm[CAL.sel],sl=sleepOf(CAL.sel);
 h+=`<section class="card"><div class="h2">${(s=>s[0].toUpperCase()+s.slice(1))(dayLabel(CAL.sel))}</div>`;
 if(!x&&!sl&&!dayOf('food',CAL.sel)&&!dayOf('mind',CAL.sel))h+='<p class="empty">Rien d’enregistré ce jour-là.</p>';
 if(x&&x.s.length)h+=`<div class="list">${x.s.sort((a,b)=>a.t-b.t).map(sessLi).join('')}</div>`;
 if(x&&x.q.length){const agg={};x.q.forEach(q=>{const k=q.ex?q.id+'|'+q.ex:q.id;agg[k]=(agg[k]||0)+q.a});h+=`<div class="h3">Ajouts rapides</div>${Object.entries(agg).map(([k,a])=>{const [id,ex]=k.split('|');const m=findM(id);if(!m)return '';return `<div class="injrow"><span>${esc(m.name)}${ex&&EX[ex]?' · '+esc(EX[ex].n):''}</span><b class="num"><em>+${fr(a,1)}</em> ${esc(unitOf(m))}</b></div>`}).join('')}`}
 const fdd=dayOf('food',CAL.sel),mdd=dayOf('mind',CAL.sel);if(fdd)h+=`<div class="h3">Mon alimentation</div><div class="injrow"><span class="muted">${fdd.kcal!=null?fr(fdd.kcal)+' kcal · G '+fr(fdd.gluc||0)+' g · P '+fr(fdd.prot||0)+' g · L '+fr(fdd.lip||0)+' g':FOODQ[fdd.q]}</span></div>`;if(mdd)h+=`<div class="h3">Mon mental</div><div class="injrow"><span class="muted">${MINDQ.map(([k,l,labs])=>labs[mdd[k]-1]).join(' · ')}</span><b class="num" style="color:#ff6fae">${mindScore(mdd)}/100</b></div>`;
 if(sl)h+=`<div class="h3">Ma nuit</div><div class="injrow"><span class="muted">${esc(sl.bed)} → ${esc(sl.wake)} · note ${sl.note}/10</span><b class="num" style="color:var(--sl)">${sl.score}/100</b></div>`;
 h+=`</section>`;return h}

/* ---------- feuille sport : missions ---------- */
const EQC={pdc:['Poids du corps',['pdc','elastique']],libre:['Poids libres',['haltere','barre','kb']],machine:['Machines et poulies',['machine','poulie']]};
const eqOk=e=>!S.core.eqc||EQC[S.core.eqc][1].includes(e.eq||'pdc');
function eqcChips(){return `<div class="chips" style="--c:var(--neon)">${Object.entries(EQC).map(([k,[l]])=>`<button class="chip ${S.core.eqc===k?'on':''}" data-a="eqc" data-v="${k}">${l}</button>`).join('')}<button class="chip ${!S.core.eqc?'on':''}" data-a="eqc" data-v="">Tous</button></div>`}
function grpEx(g){const pref=[...new Set([].concat(...Object.values(SUG[g]||{})))];const all=Object.values(EX).filter(e=>e.g===g&&eqOk(e));return all.sort((a,b)=>{const ia=pref.indexOf(a.id),ib=pref.indexOf(b.id);return (ia<0?99:ia)-(ib<0?99:ib)})}
function lieuChips(act){return `<div class="chips" style="--c:var(--neon)">${Object.entries(LIEUX).map(([k,v])=>`<button class="chip ${S.core.lieu===k?'on':''}" data-a="lieu" data-v="${k}" data-r="${act||''}">${v}</button>`).join('')}</div>`}
const isG=m=>m.id.startsWith('g:')&&!m.unit;
function rotateProfiles(){const pw=S.weeks[prevKey()];if(!pw)return;S.core.rotHint={};
 Object.keys(GROUPS).forEach(g=>{const done={};Object.values(EX).filter(e=>e.g===g).forEach(e=>{const p=exPtsWeek(pw,e.id);if(p>0)done[profOf(e.id)]=(done[profOf(e.id)]||0)+p});const ks=Object.keys(done);if(!ks.length)return;
  const dom=ks.sort((a,b)=>done[b]-done[a])[0];if(ks.length>1&&done[dom]/Object.values(done).reduce((a,b)=>a+b,0)<.7)return;
  const miss=['E','M','C'].filter(k=>k!==dom&&!ks.includes(k));if(!miss.length)return;const sl=slots(g);const ix=sl.findIndex(x=>profOf(x.ex)===dom);if(ix<0)return;
  const cand=grpEx(g).find(e=>profOf(e.id)===miss[0]&&!sl.some(x=>x.ex===e.id));if(!cand)return;sl[ix]={ex:cand.id};S.core.rotHint[g]=`La semaine dernière : surtout ${PROFN[dom].toLowerCase()}. Cette semaine, je propose de l’${PROFN[miss[0]].toLowerCase()} (${cand.kind==='L'?LVF[cand.lf].n.replace(' · niveaux',''):cand.n}).`})}
function slotDef(g,i){const lieu=S.core.lieu||'maison';const pr=SLOTP[g][i];const pool=(SUG[g]&&SUG[g][lieu]||[]).concat(Object.values(EX).filter(e=>e.g===g).map(e=>e.id)).filter(id=>EX[id]);
 const used=[];for(let k=0;k<i;k++){const x=(S.core.slots||{})[g];if(x&&x[k])used.push(x[k].ex)}
 return pool.find(id=>profOf(id)===pr&&!used.includes(id))||pool.find(id=>!used.includes(id))||REF[g]}
function slots(g){S.core.slots=S.core.slots||{};let a=S.core.slots[g];if(!a||a.length!==nSlots(g)||a.some(x=>!EX[x.ex])){const old=a||[];a=[];S.core.slots[g]=a;for(let i=0;i<nSlots(g);i++)a.push(old[i]&&EX[old[i].ex]?old[i]:{ex:slotDef(g,i)})}return a}
/* ---------- 3.3 : lieu et matériel du jour ---------- */
const DEQL={maison:'Maison',dehors:'Dehors',salle:'Salle'};
function dayEqOn(){const x=S.core.dayEq;return x&&x.d===realToday()&&x.lieu?x:null}
function exNeeds(e){if(!e)return [];const id=e.id||'',n=[],add=k=>{if(!n.includes(k))n.push(k)};
 const M={barre:'barre',haltere:'halteres',kb:'kb',elastique:'elastiques',machine:'salle',poulie:'salle'};if(M[e.eq])add(M[e.eq]);
 if(e.kind==='L'){if(e.lf==='tractions')add('barre-traction');if(e.lf==='dips')add('dips');return n}
 if(id==='rope-climb'){add('salle');return n}
 if(/anneaux|maltese/.test(id)){add('anneaux');return n}
 if(e.fam==='hang'||e.fam==='mu'||/^(releve-jambes|toes-to-bar|knees-to-elbows|windshield|hanging-knee|fl-row|australiennes|burpee-pullup|flag-|dips-barre-droite)/.test(id))add('barre-traction');
 if(e.fam==='dips'&&!/banc|barre-droite/.test(id))add('dips');
 if((e.fam==='bench'&&e.eq!=='pdc')||/^(curl-incline|barre-front|hip-thrust)$/.test(id))add('banc');
 if(/^(sled-push|ghd)/.test(id))add('salle');
 return n}
function avail(id){const x=dayEqOn();if(!x)return true;return exNeeds(EX[id]).every(k=>x.eq.includes(k))}
function subId(g,i){const x=dayEqOn();if(!x)return null;const a=slots(g),id=a[i]&&a[i].ex;if(!id||avail(id))return null;
 const used=a.map((c,k)=>k<i?(subId(g,k)||c.ex):c.ex),pr=profOf(id),fam=(EX[id]||{}).fam,sg=SUG[g]||{};
 const pool=[...new Set([].concat(sg[x.lieu]||[],...Object.values(sg),Object.values(EX).filter(e=>e.g===g).map(e=>e.id)))].filter(k=>EX[k]&&avail(k)&&!used.includes(k));
 return pool.find(k=>profOf(k)===pr&&EX[k].fam===fam)||pool.find(k=>profOf(k)===pr)||pool[0]||null}
function deqCount(gs){let n=0,miss=0;gs.forEach(g=>{for(let i=0;i<nSlots(g);i++){if(subId(g,i))n++;else if(!avail(slots(g)[i].ex))miss++}});return {n,miss}}
function dayEqBar(gs){const x=dayEqOn();let h=`<div class="deq"><div class="deqh"><span class="tiny">Aujourd’hui, je suis :</span><div class="chips">${Object.entries(DEQL).map(([k,n])=>`<button class="chip ${x&&x.lieu===k?'on':''}" data-a="deqLieu" data-v="${k}">${n}</button>`).join('')}</div></div>`;
 if(x){const c=deqCount(gs);h+=`<p class="tiny" style="margin:8px 0 4px">Matériel à portée de main</p><div class="chips deqe">${EQUIP.map(([k,n])=>`<button class="chip ${x.eq.includes(k)?'on':''}" data-a="deqTog" data-k="${k}">${x.eq.includes(k)?'✓ ':''}${esc(n)}</button>`).join('')}</div><div class="between" style="margin-top:6px"><span class="tiny">${c.n?c.n+' exercice'+(c.n>1?'s':'')+' adapté'+(c.n>1?'s':'')+' pour aujourd’hui':'Rien à adapter'}${c.miss?' · '+c.miss+' sans remplaçant':''}</span><button class="lnk" data-a="deqReset">Réinitialiser le matériel</button></div>`}
 return h+'</div>'}
function slotX(g,i){const c0=slots(g)[i];const sid=subId(g,i),c=sid?{}:c0;const id=sid||c0.ex,e=EX[id];
 const lv=e.kind==='L'?(c.lv?clamp(c.lv,LVF[e.lf].min||1,8):lvlOf(e.lf)):undefined;const kg=e.kind==='c'?(c.kg||(S.core.last[id]&&S.core.last[id].kg)||defKg(e)):0;
 const per=Math.max(.01,ppr(e,kg,lv));const u=e.kind==='t'||(e.kind==='L'&&lvUnit(e.lf,lv)==='s')?'s':'reps';
 const name=e.kind==='L'?`${lvName(e.lf,lv)} · N${lv}`:e.kind==='c'?`${e.n} · ${fr(kg,1)} kg`:e.n;return {id,e,lv,kg,per,u,name,prof:profOf(id),sub:sid?c0.ex:null,miss:!sid&&!avail(id)}}
const mex=(g,i=0)=>slotX(g,i);
function exPtsWeek(w,id){let p=0;(w.quick||[]).forEach(q=>{if(q.ex===id)p+=q.a||0});(w.sessions||[]).forEach(se=>{if(se.sport==='muscu')(se.exos||[]).forEach(x=>{if(x.ex===id)x.sets.forEach(z=>p+=z.eq||0)})});
 if(LIVE&&w.key===curKey())LIVE.exos.forEach(x=>{if(x.ex===id)x.sets.forEach(z=>{if(z.done)p+=z.eq||0})});return p}
function scoreParts(w){const g=S.core.missions.muscu.filter(isG).reduce((a,m)=>[a[0]+(w.progress[m.id]||0),a[1]+(w.targets[m.id]||0)],[0,0]);
 const c=[w.progress['c:pts']||0,w.targets['c:pts']||0],b=[w.progress['b:pts']||0,w.targets['b:pts']||0];return {renfo:g,cardio:c,autre:b,tot:[g[0]+c[0]+b[0],g[1]+c[1]+b[1]]}}
const qtyDef=(m,i)=>isG(m)?(slotX(m.id.slice(2),i||0).u==='s'?30:10):m.unit==='min'?15:m.unit==='tirs'?10:1;
function qtyCtl(m,i){const k=m.id+(i!=null?'#'+i:'');const v=QTY[k]!=null?QTY[k]:'';const si=i!=null?` data-slot="${i}"`:'';const [a,b]=qSteps(m,i);const B=(n,sg)=>`<button class="btn pm" data-a="q" data-id="${m.id}"${si} data-sign="${sg}" data-amt="${n}" aria-label="${sg>0?'Ajouter':'Retirer'} ${n}">${sg>0?'+':'−'}${n}</button>`;
 return `<div class="cnt">${B(b,-1)}${B(a,-1)}<input class="qty" inputmode="decimal" placeholder="…" value="${v===''?'':frIn(v)}" data-in="qty" data-f="${k}" aria-label="Autre quantité">${B(a,1)}${B(b,1)}</div>${v!==''&&num(v)?`<button class="btn sm pri" style="--c:var(--mu);margin-top:6px" data-a="q" data-id="${m.id}"${si} data-sign="1">Ajouter ${frIn(v)}</button>`:''}`}
const CARDIO=[['Course','course'],['Vélo','velo'],['Natation','nat'],['Marche','marche'],['Corde à sauter','corde'],['Autre cardio','autre']];
const CICO={course:ICON.course,velo:'<circle cx="6" cy="16" r="3.6"/><circle cx="18" cy="16" r="3.6"/><path d="M6 16l4-8h5l3 8M10 8l2 8h-6M14 5h3"/>',nat:'<path d="M2 17c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M2 21c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M7 13l4-5 4 2 3-3"/><circle cx="17" cy="5" r="1.8"/>',marche:'<circle cx="13" cy="4" r="1.8"/><path d="M10 21l2-6 2 2v4M12 15l-1-6 3 1 2 3M11 9l-3 3"/>',corde:'<circle cx="12" cy="4" r="1.8"/><path d="M12 6v8M9 21l3-7 3 7M8 9l4 2 4-2M5 10q-3 9 7 11q10-2 7-11"/>',autre:ICON.course};
const AICO={basket:ICON.basket,mob:'<circle cx="12" cy="4.5" r="1.8"/><path d="M4 11l8-2 8 2M12 9v5l-4 6M12 14l4 6"/>',sport:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l4 3-1.5 5h-5L8 10.5z"/>'};
function quickList(sp,g){const w=W();const L=(w.quick||[]).map((q,i)=>[q,i]).filter(([q])=>sportOfM(q.id)===sp&&(!g||q.id==='g:'+g)).reverse();if(!L.length)return '';
 const qk=sp+(g||''),qo=QOPEN[qk],qt=L.reduce((a,[q])=>a+(q.a||0),0);if(!qo)return `<button class="qhead" data-a="qOpen" data-k="${qk}"><span>Mes ajouts rapides · ${L.length}</span><span class="tiny">${sp==='muscu'?fr(qt,0)+' pts · ':''}Voir ⌄</span></button>`;
 return `<button class="qhead" data-a="qOpen" data-k="${qk}"><span>Mes ajouts rapides · ${L.length}</span><span class="tiny">Replier ⌃</span></button>${L.map(([q,i])=>{const m=findM(q.id);const e=q.ex&&EX[q.ex];return `<div class="injrow"><span class="tiny" style="color:var(--ink)">${q.t?dayLabel(dstr(new Date(q.t)))+' · ':''}${esc(e?(e.kind==='L'?(q.lv?'N'+q.lv+' · '+lvName(e.lf,q.lv):LVF[e.lf].n.replace(' · niveaux','')):e.n):(m?m.name:q.id))}</span><span class="row" style="flex-wrap:nowrap"><b class="num"><em>${q.a>0?'+':''}${fr(q.a,1)}</em> ${esc(m?unitOf(m):'')}</b><button class="trash" data-a="qDel" data-i="${i}" aria-label="Supprimer cet ajout">${TRASH}</button></span></div>`}).join('')}`}
function sessList(sp){const w=W();const ss=(w.sessions||[]).filter(x=>sp==='basket'?(x.sport==='basket'||x.sport==='autre'):x.sport===sp).sort((a,b)=>b.t-a.t);if(!ss.length)return '';return `<div class="h3">Mes séances de la semaine</div><div class="list">${ss.map(sessLi).join('')}</div>`}
function missionRow(m,w,col){const t=w.targets[m.id]||1,v=w.progress[m.id]||0,u=unitOf(m);
 const btn=(m.unit==='km'||m.unit==='pts')?`<span class="tiny">Se remplit avec mes séances</span>`:qtyCtl(m);
 const note=m.id==='g:temps'?'<p class="tiny" style="margin:6px 0 0">1 h 30 en semaine 49, puis +10 min par semaine jusqu’à 3 h. Rempli par la durée de mes séances.</p>':m.id==='b:temps'?'<p class="tiny" style="margin:6px 0 0">Minimum 1 h par semaine.</p>':m.stable?'<p class="tiny" style="margin:6px 0 0">Objectif stable : je l’ajuste moi-même.</p>':(S.core.holdInfo||{})[m.id]?`<p class="tiny" style="margin:6px 0 0;color:#ffd36b">${esc(S.core.holdInfo[m.id])}</p>`:'';
 return `<div class="mission"><div class="mtop"><b>${esc(m.name)}</b><button class="num tgtb" ${m.fixed?'disabled':''} data-a="tgt" data-id="${m.id}"><em>${fr(v,1)}</em> / ${fr(t,0)} ${esc(u)}${m.fixed?'':' <span class="tiny">✎</span>'}</button></div><div class="bar" style="--c:${col}"><i style="width:${Math.min(100,v/t*100)}%"></i></div>${note}<div class="mbtns">${btn}</div></div>`}
function shSport(s){const w=W(),col=SPORT[s].c;const p=ringPct(w,s);const sp=scoreParts(w);const sc=s==='muscu'?sp.renfo:s==='course'?sp.cardio:sp.autre;
 if(s==='muscu'&&FORM.g)return shGroup(FORM.g);
 let h=`<section class="sphero" style="--c:${col}"><div class="between"><h2 style="margin:0">${SPORT[s].n}</h2><b class="sppct">${Math.round(p*100)}<small> %</small></b></div><div class="bar" style="--c:${col};margin:10px 0 8px"><i style="width:${Math.min(100,p*100)}%"></i></div><div class="between"><span class="tiny">Score de la semaine</span><b class="spsc">${fr(sc[0],0)}<small> / ${fr(sc[1],0)} pts</small></b></div></section>${s==='muscu'?`<button class="toolbtn calb" data-a="calOpen"><svg viewBox="0 0 24 24"><path d="M3 15.5L15.5 3l5.5 5.5L8.5 21z"/><path d="M7 11.5l2 2M10 8.5l2 2M13 5.5l2 2M5.5 14.5l1.5 1.5"/></svg><span class="grow"><b>Échelle des points et calibrage</b><small>Mes tests : une série au max = 100 pts</small></span><span class="chev">›</span></button>`:''}`;
 if(s==='muscu'){
  h+=`<button class="btn wide wodbtn" data-a="wHome"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5M12 2.5V5"/></svg>Séance minutée ou automatique</button>`;
  const tm=S.core.missions.muscu.find(m=>m.id==='g:temps');if(tm)h+=`<div class="subcard">${missionRow(tm,w,col)}</div>`;
  h+=`${dayEqBar(S.core.missions.muscu.filter(isG).map(m=>m.id.slice(2)))}<button class="btn wide allwide" data-a="allEx"><svg viewBox="0 0 24 24" class="allico"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg><span class="grow"><b>Tous mes exercices</b><small>Ajouts rapides en une liste</small></span><span class="chev">›</span></button><div class="h3">Mes muscles</div><div class="mosaic">${S.core.missions.muscu.filter(isG).map(m=>{const g=m.id.slice(2),t=w.targets[m.id]||1,v=w.progress[m.id]||0,pc=v/t;const c2=pc>=1?'#35e08a':col;return `<button class="mtile${pc>=1?' done':''}" data-a="grpOpen" data-g="${g}">${muscleIco(g,c2)}<b>${esc(GROUPS[g])}</b><span class="bar" style="--c:${c2};height:7px"><i style="width:${Math.min(100,pc*100)}%"></i></span><small>${fr(v,0)} / ${fr(t,0)} pts</small></button>`}).join('')}</div>`;
  h+=quickList('muscu')+sessList('muscu');
 }else if(s==='course'){
  h+=predCard()+`<div class="h3">Choisir mon cardio</div><div class="mosaic">${CARDIO.map(([n,k])=>`<button class="mtile" data-a="cardNew" data-k="${k}"><svg viewBox="0 0 24 24" class="aico" style="--c:${col}">${CICO[k]}</svg><b>${n}</b></button>`).join('')}</div><div class="h3">Mes objectifs</div>${S.core.missions.course.map(m=>missionRow(m,w,col)).join('')}`+quickList('course')+sessList('course');
 }else{
  h+=`<div class="h3">Choisir mon activité</div><div class="mosaic"><button class="mtile" data-a="bkNew"><svg viewBox="0 0 24 24" class="aico" style="--c:${col}">${AICO.basket}</svg><b>Basket</b></button><button class="mtile" data-a="mobNew"><svg viewBox="0 0 24 24" class="aico" style="--c:${col}">${AICO.mob}</svg><b>Souplesse et mobilité</b></button>${ACTS.map(a=>`<button class="mtile" data-a="otherNew" data-n="${a}"><svg viewBox="0 0 24 24" class="aico" style="--c:${col}">${ACTI[a]||AICO.sport}</svg><b>${a}</b></button>`).join('')}<button class="mtile" data-a="otherNew" data-n=""><svg viewBox="0 0 24 24" class="aico" style="--c:${col}"><path d="M12 5v14M5 12h14"/></svg><b>Autre…</b></button></div><div class="h3">Mes objectifs</div>${S.core.missions.basket.map(m=>missionRow(m,w,col)).join('')}`+quickList('basket')+sessList('basket');
 }
 h+=`<button class="btn wide dang" style="margin-top:18px" data-a="catReset" data-s="${s}">${TRASH} Remettre la semaine à zéro (${SPORT[s].n.toLowerCase()})</button>`;
 return h}
function shGroup(g){const w=W(),col=SPORT.muscu.c,m=findM('g:'+g),n=nSlots(g),t=w.targets[m.id]||1,v=w.progress[m.id]||0,stT=t/n;
 let h=`${dayChips(qday(),'qday')}<div class="row" style="flex-wrap:nowrap;gap:12px"><span style="width:52px;flex:none">${muscleIco(g,col)}</span><div class="grow"><h2 style="margin:0">${esc(GROUPS[g])}</h2><button class="num tgtb" data-a="tgt" data-id="${m.id}"><em>${fr(v,0)}</em> / ${fr(t,0)} pts <span class="tiny">✎</span></button></div></div><div class="bar" style="--c:${col};margin-top:8px"><i style="width:${Math.min(100,v/t*100)}%"></i></div>`;
 const hold=(S.core.holdInfo||{})['g:'+g];if(hold)h+=`<p class="tiny" style="margin:8px 0 0;color:#ffd36b">${esc(hold)}</p>`;const hint=(S.core.rotHint||{})[g];if(hint)h+=`<p class="tiny" style="margin:8px 0 0;color:var(--neon)">${esc(hint)}</p>`;
 h+=dayEqBar([g]);
 for(let i=0;i<n;i++){
  h+=slotRow(g,i,w,m,stT,1)}
 h+=`<button class="btn wide" style="margin-top:12px" data-a="var" data-id="${m.id}">Variante ponctuelle</button>`+quickList('muscu',g);
 return h}
function mexItems(){const f=FORM;const okp=id=>!f.pf||profOf(id)===f.pf;let list=grpEx(f.g).filter(e=>okp(e.id));if(f.q)list=fsort(Object.values(EX).filter(e=>e.g===f.g),f.q,exText);return list.map(e=>exLi(e,'mexSel')).join('')||'<p class="empty">Aucun exercice pour ce filtre.</p>'}
function shMex(){const f=FORM,g=f.g;
 let h=`<h2>Mon exercice · ${esc(GROUPS[g])}</h2>${eqcChips()}<div class="chips" style="margin-top:8px">${['E','M','C'].map(k=>`<button class="chip ${f.pf===k?'on':''}" style="--c:${PROFC[k]}" data-a="mexPf" data-v="${k}">${PROFN[k]}</button>`).join('')}<button class="chip ${!f.pf?'on':''}" data-a="mexPf" data-v="">Tous</button></div><p class="tiny" style="margin:6px 0 0">Étirement : difficulté muscle allongé · Contraction : difficulté muscle raccourci.</p>`;
 if(!f.ex)return h+`<input style="margin-top:10px" placeholder="Rechercher un exercice (sans accents, fautes acceptées)" value="${esc(f.q||'')}" data-in="form" data-f="q" data-live="mexList" autocomplete="off"><div class="list" style="margin-top:8px"><div id="mexList">${mexItems()}</div><button class="li" data-a="mexNew"><span class="grow"><b style="color:var(--neon)">+ Créer un exercice</b><small>S’il n’est pas encore dans la banque</small></span></button></div>`;
 const e=EX[f.ex];h+=`<div class="between" style="margin-top:10px"><b>${esc(e.n)}</b><button class="btn sm ghost" data-a="mexBack">Changer</button></div>`;
 if(e.kind==='L')h+=`<label class="f">Niveau</label><div class="list">${LVF[e.lf].L.map((n,i)=>n?`<button class="li" data-a="mexLv" data-v="${i+1}"><span class="rlet" style="font-size:20px;width:30px;${f.lv===i+1?'':'color:var(--faint);text-shadow:none'}">${i+1}</span><span class="grow"><b style="${f.lv===i+1?'color:var(--mu)':''}">${esc(n)}</b></span></button>`:'').join('')}</div>`;
 if(e.kind==='c')h+=`<label class="f">Charge habituelle (kg)</label>${stepF('kg',e.eq==='haltere'?1:2.5)}`;
 return h+`<button class="btn pri wide" style="margin-top:14px;--c:var(--mu)" data-a="mexSave">Valider</button>`}
function shVar(){const f=FORM,m=findM(f.mid);const g=m.id.slice(2);const q=(f.q||'').toLowerCase();
 let h=`<h2>Variante · ${esc(m.name)}</h2><p class="muted" style="margin:0 0 10px">Un exercice ponctuel, converti en points (estimation ajustable).</p>`;
 if(!f.ex){const list=grpEx(g);
  h+=`<input placeholder="Rechercher un exercice (${esc(GROUPS[g])})" value="${esc(f.q||'')}" data-in="form" data-f="q" data-live="varList" autocomplete="off"><div class="list" id="varList" style="margin-top:6px">${q?varList(varFilter(q)):''}</div>${q?'':eqcChips()+`<div class="list" style="margin-top:6px">${list.map(e=>exLi(e,'varPick')).join('')}</div>`}`}
 else{const e=EX[f.ex];h+=`<div class="between"><b>${esc(e.n)}</b><button class="btn sm ghost" data-a="varBack">Changer</button></div><div class="bigfig">${figSVG(f.ex,'anim')}</div>
  ${e.kind==='L'?`<label class="f">Niveau</label><div class="list">${LVF[e.lf].L.map((n,i)=>n?`<button class="li" data-a="varLv" data-v="${i+1}"><span class="rlet" style="font-size:20px;width:30px;${FORM.lv===i+1?'':'color:var(--faint);text-shadow:none'}">${i+1}</span><span class="grow"><b style="${FORM.lv===i+1?'color:var(--mu)':''}">${esc(n)}</b>${i+1===lvlOf(e.lf)?'<small>Mon niveau actuel</small>':''}</span></button>`:'').join('')}</div>`:''}
  <div class="g2">${e.kind==='L'?`<div><label class="f">${lvUnit(e.lf,FORM.lv)==='s'?'Secondes':'Répétitions'}</label>${stepF('reps',lvUnit(e.lf,FORM.lv)==='s'?5:1)}</div>`:e.kind!=='t'?`<div><label class="f">Répétitions</label>${stepF('reps',1)}</div>`:`<div><label class="f">Secondes</label>${stepF('reps',5)}</div>`}${e.kind==='c'?`<div><label class="f">Charge (kg)</label>${stepF('kg',e.eq==='haltere'?1:2.5)}</div>`:e.kind==='p'?`<div><label class="f">Lest (kg)</label>${stepF('kg',2.5)}</div>`:''}</div>
  <p class="big" style="font-size:30px;margin:16px 0 4px;color:var(--mu);text-shadow:0 0 14px rgba(255,138,30,.5)" id="varEq">${varEqTxt()}</p><p class="tiny" style="margin:0 0 12px">Résultat corrigeable avant l’ajout.</p>
  <label class="f">Crédit sur la mission</label>${stepF('eq',1)}
  <button class="btn pri wide" style="margin-top:14px;--c:var(--mu)" data-a="varAdd">Ajouter à la mission</button>`}
 return h}
const varFilter=q=>{const m=findM(FORM.mid),g=m.id.slice(2);const L=Object.values(EX).filter(e=>e.g===g);return (q?fsort(L,q,exText):L).slice(0,40)};
const exLi=(e,act)=>`<button class="li" data-a="${act}" data-ex="${e.id}"><span class="thumb">${figSVG(e.id,'thumb')}</span><span class="grow"><b>${esc(e.n)}</b><small>${esc(GROUPS[e.g])} · ${esc(EQ[e.eq]||'')} · <span style="color:${PROFC[profOf(e.id)]}">${PROFN[profOf(e.id)]}</span></small></span></button>`;
function varList(list){return list.map(e=>exLi(e,'varPick')).join('')||'<p class="empty">Aucun exercice trouvé.</p>'}
function varEqTxt(){const f=FORM,e=EX[f.ex];const eq=ptsOf(e,f.reps||0,f.kg||0,f.lv);return '= '+fr(eq,1)+' pts'}
function stepF(f,step){return `<div class="stepper"><button data-a="st" data-t="form" data-f="${f}" data-d="${-step}" aria-label="moins">−</button><input inputmode="decimal" value="${frIn(FORM[f]||0)}" data-in="form" data-f="${f}"><button data-a="st" data-t="form" data-f="${f}" data-d="${step}" aria-label="plus">+</button></div>`}
function shExInfo(){const e=EX[FORM.ex];if(!e)return '';const lx=Object.entries(LIEUX).filter(([k])=>SUG[e.g]&&SUG[e.g][k]&&SUG[e.g][k].includes(e.id)).map(([,v])=>v);const mine=(S.core.exImg||{})[e.id];
 let h=`<h2>${esc(e.n)}</h2><p class="muted" style="margin:0">${esc(GROUPS[e.g])} · ${esc(EQ[e.eq]||'')}${lx.length?' · '+lx.join(', '):''}</p>`;
 if(mine)h+=`<div class="bigfig" style="padding:0;background:#fff">${figSVG(e.id,'big')}</div>`;
 else if(animOf(e.id))h+=`<div class="bigfig anb">${figSVG(e.id,'big')}</div><p class="tiny">Muscles travaillés en rouge et orange. Animation : Open Exercises Dataset (CC BY 4.0).</p>`;
 else h+=`<div class="bigfig">${figSVG(e.id,'pair')}</div><div class="bigfig">${figSVG(e.id,'anim')}</div><p class="tiny">Muscle travaillé en rouge. En haut : départ et arrivée ; en bas : le mouvement animé.</p>`;
 if(e.kind==='L'){const f=LVF[e.lf],cur=lvlOf(e.lf);h+=`<div class="h3">Les 8 niveaux</div><p class="tiny" style="margin:0 0 6px">Un tap sur un niveau en fait mon niveau actuel. Les boutons ajustent la difficulté estimée si elle ne colle pas (+30 % par niveau au départ).</p><div class="list">${f.L.map((n,i)=>{const L=i+1;if(!n)return '';const ef=lvEff(e.lf,L);return `<div class="li" style="cursor:default"><button class="rlet" style="font-size:22px;width:34px;background:none;border:0;cursor:pointer;${L===cur?'':'color:var(--faint);text-shadow:none'}" data-a="setLvl" data-v="${L}" aria-label="Choisir le niveau ${L}">${L}</button><button class="grow" style="background:none;border:0;text-align:left;cursor:pointer;padding:0" data-a="setLvl" data-v="${L}"><b style="${L===cur?'color:var(--mu)':''}">${esc(n)}</b><small>${L===cur?'Mon niveau actuel · ':''}1 ${lvUnit(e.lf,L)==='s'?'s':'rep'} ≈ ${fr(ef,2)} ${esc(unitOf(findM('g:'+e.g)||{id:'g:'+e.g}))}</small></button><button class="btn sm ghost" data-a="lvAdj" data-v="${L}" data-d="0.9" aria-label="Plus facile que prévu">Plus facile</button><button class="btn sm ghost" data-a="lvAdj" data-v="${L}" data-d="1.1" aria-label="Plus dur que prévu">Plus dur</button></div>`}).join('')}</div>`}
 if(e.kind==='c'||(e.kind==='p'&&LEST1RM.test(e.id))){const mx=(S.core.max||{})[e.id];h+=`<div class="h3">Mon 1RM estimé</div><p class="muted" style="margin:0">${mx?`<b style="color:var(--mu);font-size:22px">${mx.lest?"+":""}${fr(mx.v,1)} kg${mx.lest?" de lest":""}</b> · ${dayLabel(mx.d)}`:'Pas encore calculé : il se met à jour à chaque série validée.'}</p><p class="tiny">Formule de Brzycki jusqu’à 10 répétitions, Epley au-delà.</p>`}
 h+=`<div class="h3">Mon image</div>`;
 if(ASSETS)h+=`<label class="btn wide" style="cursor:pointer">${mine?'Changer mon image':'Mettre ma propre image'}<input type="file" accept="image/*" data-a="exImgFile" hidden></label>${mine?'<button class="btn wide ghost" style="margin-top:8px" data-a="exImgDel">Revenir à l’illustration</button>':''}<p class="tiny">Une photo ou un schéma de mon téléphone remplace l’illustration partout dans l’appli.</p>`;
 else h+=`<p class="tiny">L’ajout d’image perso n’est pas disponible dans cette vue.</p>`;
 return h}

function shTgt(){const m=findM(FORM.mid);const x=null;return `<h2>Objectif · ${esc(m.name)}</h2><p class="muted">Objectif de cette semaine. Les semaines suivantes repartent de cette valeur.</p><label class="f">Objectif (${x?(x.u==='s'?'secondes':'répétitions'):esc(unitOf(m))})</label>${stepF('t',m.unit==='km'?1:isG(m)?50:m.unit==='pts'?10:5)}<button class="btn pri wide" style="margin-top:16px" data-a="tgtSave">Enregistrer</button>`}

/* ---------- démarrer une séance ---------- */
function shStart(){const pl=planOf(today()).map((it,i)=>[it,i]).filter(([it])=>it.t!=='repos');const ss=allSessions().slice().sort((a,b)=>(b.t||0)-(a.t||0));
 const last=f=>ss.find(f);const lr=last(x=>x.sport==='course'&&x.km),lb=last(x=>x.sport==='basket'),la=last(x=>x.sport==='autre');
 const hr=new Date().getHours(),sl=hr<10?'pdj':hr<15?'dej':hr<18?'col':'din',sln={pdj:'mon petit-déjeuner',dej:'mon déjeuner',col:'ma collation',din:'mon dîner'}[sl];
 const T=[
  {ic:ICON.flash,lab:'Exercice rapide',sub:'Une série vite notée',c:'var(--mu)',a:'quickEx'},
  {ic:ICON.muscu,lab:'Renforcement',sub:'Je tape ou je dicte un exercice',c:'var(--mu)',a:'startMu'},
  {ic:ICON.run,lab:'Course',sub:lr?'Dernière : '+fr(lr.km,1)+' km':'Saisie ou fichier montre',c:'var(--co)',a:'runNew'},
  {ic:ICON.bike,lab:'Autre cardio',sub:'Vélo, natation, marche',c:'var(--co)',a:'sport',da:' data-s="course"'},
  {ic:ICON.basket,lab:'Basket',sub:lb?'Dernier : '+dayLabel(lb.d).toLowerCase():'Jeu, tirs, dribble',c:'var(--ba)',a:'bkNew'},
  {ic:ICON.act,lab:'Autre activité',sub:la?esc(la.name||'Dernière activité'):'Padel, foot, rando…',c:'var(--ba)',a:'actNew'},
  {ic:ICON.plate,lab:'Repas',sub:'Ajouter '+sln,c:NUC,a:'nuAdd',da:` data-s="${sl}"`},
  {ic:ICON.scale,lab:'Pesée',sub:fr(BW(),1)+' kg la dernière fois',c:'var(--ok)',a:'peseeNew'}];
 return `<h2>Ajouter</h2>${pl.length?`<div class="h3" style="margin-top:2px">Prévu aujourd’hui</div><div class="list">${pl.map(([it,i])=>`<button class="li" style="--c:${PCOL[it.t]}" data-a="planGo" data-d="${today()}" data-i="${i}"><span class="dot"></span><span class="grow"><b>${esc(itLabel(it))}</b><small>Lancer</small></span></button>`).join('')}</div>`:''}<div class="mz mz2" style="margin-top:10px">${T.map(t=>`<button class="mzt big" style="--c:${t.c}" data-a="${t.a}"${t.da||''}><svg viewBox="0 0 24 24" class="mzi">${t.ic}</svg><b>${t.lab}</b><small>${t.sub}</small></button>`).join('')}</div>`}
function shStartMu(){const pr=S.core.programs||[];const ls=lastMuscu();
 const T=[{ic:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',lab:'Choisir un exercice',sub:'Recherche ou voix 🎤, n’importe quel exercice',a:'exChoose'},ls?{ic:ICON.redo,lab:'Refaire ma dernière',sub:dayLabel(ls.d)+' · '+ls.exos.length+' exercices',a:'liveNew',da:' data-m="last"'}:null,
  {ic:ICON.fire,lab:'Séance express',sub:'15 à 45 min, muscles en retard d’abord',a:'express'},
  {ic:ICON.target,lab:'Missions restantes',sub:'Ce qu’il me reste cette semaine',a:'liveNew',da:' data-m="missions"'},
  {ic:ICON.list,lab:'Séance libre',sub:'J’ajoute au fil de l’eau',a:'liveNew',da:' data-m="free"'},
  ...pr.map(p=>({ic:ICON.prog,lab:esc(p.name),sub:p.exos.length+' exercices',a:'liveNew',da:` data-m="prog" data-id="${p.id}"`}))].filter(Boolean);
 return `<h2>Renforcement</h2><div class="mz mz2">${T.map(t=>`<button class="mzt big" style="--c:var(--mu)" data-a="${t.a}"${t.da||''}><svg viewBox="0 0 24 24" class="mzi">${t.ic}</svg><b>${t.lab}</b><small>${t.sub}</small></button>`).join('')}</div>`}
const MOB={
'Hanches':[['90/90','Assis, jambes pliées à 90°, basculer d’un côté à l’autre en gardant le buste droit.'],['Pigeon','Une jambe pliée devant, l’autre tendue derrière ; descendre le buste doucement.'],['Couch stretch','Genou arrière contre un mur, pied en l’air ; serrer le fessier pour étirer l’avant de la hanche.'],['Fente basse dynamique','Grande fente, genou arrière au sol ; avancer le bassin puis revenir.'],['Squat profond tenu','Pieds écartés, descendre au plus bas, coudes qui poussent les genoux.']],
'Chevilles et mollets':[['Genou au mur','Pied à quelques cm du mur, amener le genou contre le mur sans décoller le talon.'],['Mollets sur marche','Talons dans le vide, descendre lentement, jambes tendues puis fléchies.'],['Cercles de cheville','Grands cercles lents dans les deux sens.'],['Marche sur talons / pointes','Quelques allers-retours pour réveiller pieds et chevilles.']],
'Dos et colonne':[['Chat-vache','À quatre pattes, enrouler puis creuser le dos en rythme avec la respiration.'],['Open book','Allongé sur le côté, genoux pliés, ouvrir le bras du dessus vers l’arrière.'],['Rotation thoracique à genoux','Main derrière la tête, tourner le coude vers le plafond.'],['Suspension passive','Pendu à la barre, épaules relâchées, 20 à 40 s.']],
'Ischios':[['Good morning sans charge','Jambes presque tendues, basculer le buste dos plat.'],['Étirement ischio allongé','Sur le dos, jambe tendue vers le plafond avec une sangle ou un élastique.'],['Pancake','Assis jambes écartées, avancer le buste dos long.']],
'Épaules':[['Dislocations à l’élastique','Bras tendus, passer l’élastique devant puis derrière le corps.'],['Étirement pectoral au mur','Avant-bras contre le mur, tourner le buste à l’opposé.'],['Wall slides','Dos au mur, glisser les bras vers le haut sans décoller les coudes.'],['Sleeper stretch','Allongé sur le côté, rotation interne douce de l’épaule du dessous.']],
'Yoga':[['Chien tête en bas','Mains et pieds au sol, bassin haut, pousser les talons vers le sol.'],['Cobra','Allongé sur le ventre, pousser sur les mains pour ouvrir la poitrine.'],['Posture de l’enfant','Assis sur les talons, bras devant, front au sol.'],['Guerrier II','Grande fente latérale, bras tendus, regard vers la main avant.'],['Salutation au soleil','Enchaînement fluide de postures, 3 à 5 tours.']]};
function mobRow(n,c){const on=(FORM.items||[]).includes(n);return `<button class="li" data-a="mobTog" data-n="${esc(n)}"><span class="ok" style="width:36px;height:36px;flex:none;${on?'background:var(--ba);color:#120a1e;border-color:transparent':''}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="grow"><b>${esc(n)}</b><small>${esc(c)}</small></span></button>`}
function mobSearch(q){const all=[].concat(...Object.values(MOB));return fsort(all,q,x=>x[0]+' '+x[1]).map(([n,c])=>mobRow(n,c)).join('')||'<p class="empty">Aucun exercice trouvé.</p>'}
function shMob(){const f=FORM;const zs=Object.keys(MOB);const z=f.zone||zs[0];
 return `<h2>Souplesse et mobilité</h2><input placeholder="Rechercher un exercice" value="${esc(f.mq||'')}" data-in="form" data-f="mq" data-live="mobList" autocomplete="off" style="margin-bottom:8px"><div id="mobList">${f.mq?`<div class="list">${mobSearch(f.mq)}</div>`:''}</div><div class="chips">${zs.map(k=>`<button class="chip ${z===k?'on':''}" style="--c:var(--ba)" data-a="fset" data-k="zone" data-v="${k}">${k}</button>`).join('')}</div><div class="list" style="margin-top:8px">${MOB[z].map(([n,c])=>{const on=(f.items||[]).includes(n);return `<button class="li" data-a="mobTog" data-n="${esc(n)}"><span class="ok" style="width:36px;height:36px;flex:none;${on?'background:var(--ba);color:#120a1e;border-color:transparent':''}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="grow"><b>${esc(n)}</b><small>${esc(c)}</small></span></button>`}).join('')}</div>
 <p class="tiny">${(f.items||[]).length} exercice(s) coché(s). Repère : 30 à 60 s par exercice, 1 à 3 passages.</p><label class="f">Temps de pratique (min)</label>${stepF('dur',5)}${intCh()}<button class="btn pri wide" style="--c:var(--ba);margin-top:14px" data-a="mobSave">Enregistrer</button>`}
function shAct(){return `<h2>Autre activité</h2><div class="list"><button class="li" style="--c:var(--ba)" data-a="bkNew"><span class="dot"></span><span class="grow"><b>Basket</b><small>Temps de jeu, séries de tirs, dribble</small></span></button><button class="li" style="--c:var(--ba)" data-a="mobNew"><span class="dot"></span><span class="grow"><b>Souplesse et mobilité</b><small>Hanches, chevilles, dos, ischios, épaules, yoga : exercices proposés</small></span></button>${ACTS.map(a=>`<button class="li" style="--c:var(--ba)" data-a="otherNew" data-n="${a}"><span class="dot"></span><span class="grow"><b>${a}</b></span></button>`).join('')}<button class="li" style="--c:var(--ba)" data-a="otherNew" data-n=""><span class="dot"></span><span class="grow"><b>Autre…</b><small>Nom libre</small></span></button></div>`}

/* ---------- séance muscu en direct ---------- */
function defSet(exid){const e=EX[exid],l=S.core.last[exid];if(e&&e.kind==='L'){const L=lvlOf(e.lf);return {kg:0,lv:L,reps:l&&l.reps?l.reps:(lvUnit(e.lf,L)==='s'?30:10),done:false,rpe:null}}if(l)return {kg:l.kg,reps:l.reps,done:false,rpe:null};if(!e)return {kg:0,reps:10,done:false,rpe:null};return e.kind==='c'?{kg:defKg(e),reps:10,done:false,rpe:null}:e.kind==='t'?{kg:0,reps:30,done:false,rpe:null}:{kg:0,reps:10,done:false,rpe:null}}
function newLive(mode,pid){const L={start:Date.now(),exos:[]};
 if(mode==='missions'){const w=W();S.core.missions.muscu.filter(isG).forEach(m=>{const g=m.id.slice(2),n=nSlots(g),stT=(w.targets[m.id]||0)/n;if((w.progress[m.id]||0)>=(w.targets[m.id]||0))return;
  for(let i=0;i<n;i++){const x=slotX(g,i);const rem=stT-exPtsWeek(w,x.id);if(rem<=1)continue;const e=x.e;let total=Math.ceil(rem/x.per);
   if(x.u==='s'){const k=clamp(Math.ceil(total/45),1,4);L.exos.push({ex:x.id,sets:Array.from({length:k},()=>({kg:0,lv:x.lv,reps:Math.ceil(total/k/5)*5,done:false,rir:null}))})}
   else{const k=clamp(Math.ceil(total/12),1,4);L.exos.push({ex:x.id,sets:Array.from({length:k},()=>({kg:x.kg,lv:x.lv,reps:Math.max(1,Math.ceil(total/k)),done:false,rir:null}))})}}})}
 if(mode==='last'){const ls=lastMuscu();if(ls)L.exos=ls.exos.filter(x=>EX[x.ex]).map(x=>({ex:x.ex,sets:x.sets.map(z=>({kg:z.kg||0,lv:z.lv,reps:z.reps,done:false,rir:null}))}))}
 if(mode==='express')L.exos=buildExpress(FORM.min||20);
 if(mode==='prog'){const p=S.core.programs.find(x=>x.id===pid);if(p)L.exos=p.exos.filter(x=>EX[x.ex]).map(x=>({ex:x.ex,sets:x.sets.map(s=>({kg:s.kg,lv:s.lv,reps:s.reps,done:false,rpe:null}))}))}
 LIVE=L;liveSave()}
function setEq(e,s){return ptsOf(e,s.reps,s.kg,s.lv)}
function vLive(){if(!LIVE)return '<p class="empty">Aucune séance en cours.</p>';
 let h=`<section class="card neon livebar"><div><div class="big" id="liveT">0:00</div><div class="tiny">Durée de la séance</div></div><div class="row"><button class="btn ghost dang" data-a="liveCancel">Annuler</button><button class="btn pri" style="--c:var(--mu)" data-a="liveEnd">Terminer</button></div></section><div class="row livetools"><button class="btn sm" data-a="bigm">${BIGM?'Quitter le plein écran':'⛶ Plein écran'}</button><button class="btn sm" data-a="warm">Échauffement</button></div>`;
 if(!LIVE.exos.length)h+='<p class="empty">Premier exercice à ajouter.</p>';
 LIVE.exos.forEach((x,i)=>{const e=EX[x.ex]||{n:'Exercice inconnu',g:'dos',kind:'p',k:1};
  const lastS=x.sets[x.sets.length-1]||{};const mx=(S.core.max||{})[x.ex];const curS=x.sets.find(z=>!z.done)||lastS;const sub=e.kind==='L'?`<span class="tag" style="color:var(--mu)">Niv. ${curS.lv||lvlOf(e.lf)} · ${esc(lvName(e.lf,curS.lv||lvlOf(e.lf)))}</span>`:e.kind==='c'&&mx?`<span class="tag">Max théorique ${fr(mx.v,1)} kg</span>`:'';
  h+=`<section class="excard"><div class="exh"><button class="thumb" data-a="exInfo" data-ex="${x.ex}" aria-label="Voir l’illustration">${figSVG(x.ex,'thumb')}</button><div class="grow"><b>${esc(e.n)}</b><span class="tag">${esc(GROUPS[e.g])}</span> ${sub}${x.near&&x.sets.every(z=>z.done)?`<span class="tag" style="color:#ffd36b;display:block;margin-top:4px">★ ${esc(x.near)}</span>`:''}${(()=>{const sg=x.sets.some(z=>!z.done)&&sugUp(x.ex);return sg?` <button class="tag sugp" data-a="sugApply" data-i="${i}">↑ Essayer ${esc(sg.txt)}</button>`:''})()}</div><div class="row" style="flex-wrap:nowrap"><button class="btn sm" data-a="exRep" data-i="${i}">Variante</button><button class="btn sm ghost" data-a="exDel" data-i="${i}" aria-label="Supprimer l’exercice">✕</button></div></div>`;
  h+=`<div class="set sh"><span></span><span>${e.kind==='c'?'Charge (kg)':e.kind==='p'?'Lest (kg)':e.kind==='L'?'Niveau':''}</span><span>${e.kind==='t'||(e.kind==='L'&&lvUnit(e.lf,lastS.lv||lvlOf(e.lf))==='s')?'Secondes':'Répétitions'}</span><span></span></div>`;
  x.sets.forEach((s,j)=>{
   h+=`<div class="set ${s.done?'done':''}"><span class="n">${j+1}</span>${e.kind==='t'?'<span class="tiny" style="text-align:center">—</span>':e.kind==='L'?stepS(i,j,'lv',s.lv||lvlOf(e.lf)):stepS(i,j,'kg',s.kg)}${stepS(i,j,'reps',s.reps)}<button class="ok" data-a="setOk" data-i="${i}" data-j="${j}" aria-label="Valider la série"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div>${e.kind==='L'?`<p class="lvn">N${s.lv||lvlOf(e.lf)} · ${esc(lvName(e.lf,s.lv||lvlOf(e.lf)))}</p>`:''}`;
   if(s.done&&s.rir==null&&s.rpe==null)h+=`<div class="rpe"><div class="g5">${[4,3,2,1,0].map(v=>`<button data-a="rir" data-i="${i}" data-j="${j}" data-v="${v}">${v===4?'4+':v}</button>`).join('')}</div><p>Reps en réserve (RIR) : 0 = échec · 2 = encore 2 reps possibles. Un tap sur ✓ dévalide la série pour corriger.</p></div>`;
   else if(s.done)h+=`<button class="rpetag" data-a="rpeClr" data-i="${i}" data-j="${j}">${s.rir!=null?'RIR '+(s.rir===4?'4+':s.rir)+' · '+RIR_T[s.rir]:'RPE '+s.rpe} · <span style="color:var(--neon)">✎ modifier</span></button>`});
  h+=`<div class="row" style="margin-top:8px"><button class="btn sm" data-a="setAdd" data-i="${i}">+ Série</button>${x.sets.length>1?`<button class="btn sm ghost" data-a="setDel" data-i="${i}">− Série</button>`:''}</div></section>`});
 h+=`<button class="btn wide" style="min-height:52px" data-a="exAdd">+ Ajouter un exercice</button>`;
 return h}
function stepOf(i,f,j){const e=EX[LIVE.exos[i].ex]||{};if(f==='lv')return 1;if(e.kind==='L'){const s=LIVE.exos[i].sets[j||0]||{};return lvUnit(e.lf,s.lv||lvlOf(e.lf))==='s'?5:1}return f==='kg'?(e.eq==='haltere'?1:2.5):e.kind==='t'?5:1}
function stepS(i,j,f,v){const e=EX[LIVE.exos[i].ex]||{};const step=stepOf(i,f,j);const shown=f==='kg'&&!v&&e.kind==='p'?'PDC':f==='lv'?'N'+v:frIn(v);
 return `<div class="stepper"><button data-a="st" data-t="set" data-i="${i}" data-j="${j}" data-f="${f}" data-d="${-step}" aria-label="moins">−</button><input inputmode="decimal" value="${shown}" data-in="set" data-i="${i}" data-j="${j}" data-f="${f}" aria-label="${f==='kg'?'Charge':f==='lv'?'Niveau':'Répétitions'}" ${f==='lv'?'readonly':''}><button data-a="st" data-t="set" data-i="${i}" data-j="${j}" data-f="${f}" data-d="${step}" aria-label="plus">+</button></div>`}
function setVal(i,j,f,v){const x=LIVE.exos[i],s=x.sets[j],e=EX[x.ex];v=Math.max(0,v);if(f==='lv')v=clamp(Math.round(v),LVF[e.lf].min||1,8);
 if(s.done){credit('g:'+e.g,-(s.eq||0));s[f]=v;s.eq=setEq(e,s);credit('g:'+e.g,s.eq);touch(curKey())}else s[f]=v;liveSave()}
const LEST1RM=/^(tractions|chin-up|traction-lestee|dips|dips-lestes|dips-anneaux|dips-barre-droite)$/;
function rmBox(id){const e=EX[id];if(!e||!(e.kind==='c'||(e.kind==='p'&&LEST1RM.test(id))))return '';const mx=(S.core.max||{})[id];return `<div class="rmbox"><span class="grow"><b>Mon 1RM estimé</b><small>${mx?(mx.lest?'Lest en plus de mon poids · ':'')+'mis à jour '+dayLabel(mx.d).toLowerCase():e.kind==='p'?'Il se calcule tout seul dès ma première série lestée':'Il se calcule tout seul dès ma première série avec charge'}</small></span><b class="rmv">${mx?(mx.lest?'+':'')+fr(mx.v,1)+'<small> kg</small>':'–'}</b></div>`}
function rmRef(id){const e=EX[id];if(!e)return null;if(e.kind==='c')return 'c';if(e.kind==='p'&&LEST1RM.test(id))return 'p';return null}
function nearRM(id,sets,m0){const e=EX[id],t=rmRef(id);if(!t||!m0||!m0.v)return '';const bw=t==='p'?BW():0,M=m0.v+bw,step=e.eq==='kb'?2:e.eq==='haltere'||t==='p'?1.25:2.5;
 const ok=sets.filter(z=>z.reps>0&&(t==='c'?z.kg>0:true));if(!ok.length)return '';if(ok.some(z=>orm1((z.kg||0)+bw,z.reps)>M+1e-9))return '';
 let best=null;ok.forEach(z=>{const L=(z.kg||0)+bw;let dr=0;for(let r=z.reps+1;r<=z.reps+2&&r<=20;r++)if(orm1(L,r)>M+1e-9){dr=r-z.reps;break}
  let dk=0;for(let n=1;n*step<=5+1e-9;n++)if(orm1(L+n*step,z.reps)>M+1e-9){dk=r1(n*step);break}
  const opts=[];if(dr===1)opts.push({c:1,txt:'Encore 1 rep'});if(dk&&dk<=2.5)opts.push({c:2,txt:'Encore '+fr(dk,2)+' kg à '+z.reps+' rep'+(z.reps>1?'s':'')});if(dr===2)opts.push({c:3,txt:'Encore 2 reps'});if(dk&&dk>2.5)opts.push({c:4,txt:'Encore '+fr(dk,2)+' kg à '+z.reps+' rep'+(z.reps>1?'s':'')});
  opts.sort((a,b)=>a.c-b.c);if(opts[0]&&(!best||opts[0].c<best.c))best=opts[0]});
 if(!best)return '';return best.txt+' et tu peux battre ton 1RM ('+(t==='p'?'+'+fr(m0.v,1)+'\u00a0kg de lest':fr(m0.v,1)+'\u00a0kg')+')'}
function nearShow(msg){if(!msg)return;const el=$('#nearb');if(!el)return;el.textContent='★ '+msg;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(window.__nb);window.__nb=setTimeout(()=>el.classList.remove('on'),6000)}
function afterSet(id,e,s){
 if(e.kind!=='c'&&s.reps){const k=id+'|'+(e.kind==='L'?(s.lv||''):'')+'|'+(e.kind==='p'?(s.kg||0):'');const b=bestSets()[k];const cur=LIVE?Math.max(0,...LIVE.exos.filter(x=>x.ex===id).flatMap(x=>x.sets.filter(z=>z.done&&z!==s&&(e.kind!=='L'||z.lv===s.lv)).map(z=>z.reps))):0;if(b&&s.reps>b.reps&&s.reps>cur)flashRec('Nouveau record',(e.kind==='L'?lvName(e.lf,s.lv):e.n)+' : '+s.reps+(e.kind==='t'?' s':' reps'))}
 if(e.kind==='L'){const L=s.lv||lvlOf(e.lf);if(L>lvlOf(e.lf)){S.core.lvl=S.core.lvl||{};S.core.lvl[e.lf]=L;touch('core');flashRec('Nouveau niveau',lvName(e.lf,L));toast('Nouveau niveau : '+lvName(e.lf,L))}return}
 if(e.kind==='p'&&LEST1RM.test(id)&&s.kg>0&&s.reps){const ol=r1(orm1(BW()+s.kg,s.reps)-BW());S.core.max=S.core.max||{};const cl=S.core.max[id];if(ol>0&&(!cl||ol>cl.v)){S.core.max[id]={v:ol,d:today(),lest:1};touch('core');flashRec('Nouveau 1RM estimé',e.n+' : +'+fr(ol,1)+' kg de lest')}return}
 if(e.kind!=='c'||!s.kg||!s.reps)return;const o=r1(orm1(s.kg,s.reps));S.core.max=S.core.max||{};const cur=S.core.max[id];
 if(!cur||o>cur.v){S.core.max[id]={v:o,d:today()};touch('core');
  const tk=TMAP[id];if(tk){const t=TK[tk],best=curVal(t),ratio=Math.round(o/BW()*100)/100;if(!best||ratio>best.v){(S.core.tests[tk]=S.core.tests[tk]||[]).push({d:today(),v:ratio,meta:{kg:s.kg,reps:s.reps,orm:o,auto:1}});touch('core');const r=rankOf(t,ratio);flashRec('Nouveau record',t.n+' : '+fr(o,1)+' kg');toast('Nouveau record · '+t.n+' : '+fr(o,1)+' kg (rang '+RANKS[r.i]+')');return}}
  if(cur){flashRec('Nouveau max',e.n+' : '+fr(o,1)+' kg');toast('Nouveau max théorique : '+fr(o,1)+' kg')}}}
function tickLive(){const el=$('#liveT'),mi=$('#liveMini');if(LIVE){const t=fmtDur((Date.now()-LIVE.start)/1000);if(el)el.textContent=t;if(mi)mi.textContent=t}}
function exPicker(onPick,title,group){FORM={q:'',pick:onPick,title,group};sheet(shPick);setTimeout(()=>{const i=document.querySelector('#sheet input[data-f=q]');if(i)try{i.focus()}catch(e){}},260)}
function shPick(){const q=(FORM.q||'').toLowerCase().trim();const lieu=S.core.lieu||'maison';
 const gs=FORM.group?[FORM.group]:Object.keys(GROUPS);
 let h=`<h2>${esc(FORM.title||'Ajouter un exercice')}</h2>${FORM.group?`<p class="muted" style="margin:0 0 8px">${esc(GROUPS[FORM.group])} · j’écris quelques lettres, puis je touche l’exercice.</p>`:''}<button class="btn sm wide" style="margin-bottom:8px;color:var(--neon);border-color:rgba(216,120,255,.45)" data-a="exNew">+ Créer un exercice</button>${eqcChips()}<input style="margin-top:10px" placeholder="Rechercher (nom ou muscle)" value="${esc(FORM.q||'')}" data-in="form" data-f="q" data-live="pickList" autocomplete="off"><div id="pickList" style="margin-top:4px">${pickBody(q,gs,lieu)}</div>`;
 return h}
function pickBody(q,gs,lieu){if(q){const list=fsort(Object.values(EX).filter(e=>gs.length>1||gs.includes(e.g)),q,exText);
  return `<div class="list">${list.slice(0,50).map(e=>exLi(e,'pick')).join('')}<button class="li" data-a="exNew"><span class="grow"><b>Créer « ${esc(FORM.q)} »</b><small>Nouvel exercice dans ma base</small></span></button></div>`}
 return gs.map(g=>{const list=grpEx(g);const top=list.slice(0,5),others=list.slice(5);
  return `<div class="h3">${GROUPS[g]}</div><div class="list">${top.map(e=>exLi(e,'pick')).join('')}</div>${others.length?`<details ${FORM.group?'open':''}><summary class="tiny" style="cursor:pointer;padding:8px 4px">Autres exercices (${others.length})</summary><div class="list">${others.map(e=>exLi(e,'pick')).join('')}</div></details>`:''}`}).join('')}
function shExNew(){const f=FORM;return `<h2>Nouvel exercice</h2><label class="f">Nom</label><input value="${esc(f.name||'')}" data-in="form" data-f="name">
 <label class="f">Groupe musculaire</label><div class="chips">${Object.keys(GROUPS).map(g=>`<button class="chip ${f.g===g?'on':''}" data-a="fset" data-k="g" data-v="${g}">${GROUPS[g]}</button>`).join('')}</div>
 <label class="f">Type</label><div class="chips">${[['p','Poids du corps'],['c','Avec charge'],['t','Temps']].map(([v,l])=>`<button class="chip ${f.kind===v?'on':''}" data-a="fset" data-k="kind" data-v="${v}">${l}</button>`).join('')}</div>
 <label class="f">Difficulté par rapport à l’exercice de référence du groupe : <b id="kTxt">${f.kd}</b></label><input type="range" min="1" max="9" step="1" value="${f.kd}" data-in="form" data-f="kd" data-live="kTxt"><div class="between tiny"><span>Bien plus facile</span><span>Équivalent</span><span>Bien plus dur</span></div>
 <button class="btn pri wide" style="margin-top:16px" data-a="exNewSave">Créer</button>`}
const KD=[0,.3,.45,.6,.8,1,1.3,1.7,2.3,3];
function shLiveEnd(){const n=LIVE.exos.reduce((a,x)=>a+x.sets.filter(s=>s.done).length,0);
 return `<h2>Fin de séance</h2><p class="muted">${n} série${n>1?'s':''} validée${n>1?'s':''} · ${fmtDur((Date.now()-LIVE.start)/1000)}</p>${tagChips()}<label class="f">Commentaire</label><textarea data-in="form" data-f="comment" placeholder="Sensations, douleurs, ce qui a changé…">${esc(FORM.comment||'')}</textarea>
 <label class="f">Enregistrer comme programme (facultatif)</label><input placeholder="Haut du corps maison" value="${esc(FORM.prog||'')}" data-in="form" data-f="prog">
 <button class="btn pri wide" style="margin-top:16px;--c:var(--mu)" data-a="liveSave">Enregistrer la séance</button>`}
function shConfirm(){return `<h2>${esc(FORM.title)}</h2><p class="muted">${esc(FORM.text)}</p><div class="row" style="margin-top:14px"><button class="btn pri grow" style="--c:var(--ko)" data-a="confirmYes">${esc(FORM.yes||'Oui')}</button><button class="btn ghost" data-a="closeSheet">Non</button></div>`}
function confirmBox(title,text,yes,fn){FORM={title,text,yes,fn};sheet(shConfirm)}

/* repos */
function restStart(sec){REST={end:Date.now()+sec*1000,total:sec,done:false};$('#rest').classList.add('on');document.body.classList.add('resting');$('#rest').classList.remove('end');clearInterval(restI);restI=setInterval(restTick,250);restTick()}
function restTick(){if(!REST)return;const left=(REST.end-Date.now())/1000;
 if(left<=0&&!REST.done){REST.done=true;$('#rest').classList.add('end');try{navigator.vibrate&&navigator.vibrate([250,120,250])}catch(e){}setTimeout(()=>{if(REST&&REST.done)restStop()},4000)}
 $('#restT').textContent=left>0?fmtDur(Math.ceil(left)):'Go';$('#restB').style.width=clamp(left/REST.total*100,0,100)+'%'}
function restStop(){REST=null;clearInterval(restI);$('#rest').classList.remove('on');document.body.classList.remove('resting')}

/* ---------- course, basket, autre ---------- */
function shRun(){const f=FORM;const cp=cardioPts({km:num(f.km),sec:parseDur(f.dur),hr:num(f.hr),zmin:f.zmin,rpe:f.rpe});const ch=parseDur(f.dur)?cp.pts:0;
 return `<h2>Course</h2><label class="btn wide" style="margin-top:6px;cursor:pointer">Importer depuis la montre (.gpx / .tcx)<input type="file" accept=".gpx,.tcx,.xml" data-a="runFile" hidden></label><p class="tiny" style="margin:6px 0 0">${f.imp?esc(f.imp):'Dans l’appli Coros : activité → partager → exporter en GPX ou TCX.'}</p>${coroBtn('run')}
 <div class="g2"><div><label class="f">Distance (km)</label><input inputmode="decimal" value="${esc(f.km||'')}" data-in="form" data-f="km" data-live="runCh" placeholder="8,4"></div><div><label class="f">Durée</label><input value="${esc(f.dur||'')}" data-in="form" data-f="dur" placeholder="42:10" data-live="runCh"></div></div>
 <div class="g2"><div><label class="f">Date</label><input type="date" value="${esc(f.d)}" data-in="form" data-f="d"></div><div><label class="f">FC moyenne (facultatif)</label><input inputmode="decimal" value="${esc(f.hr||'')}" data-in="form" data-f="hr" data-live="runCh" placeholder="152"></div></div>${f.zmin?`<p class="tiny">Zones : ${f.zmin.map((m,i)=>m?(i?'Z'+i:'<Z1')+' '+fr(m,0)+' min':'').filter(Boolean).join(' · ')}</p>`:''}
 <label class="f">RPE de fin de sortie : <b id="rpeV">${f.rpe}</b> · <span id="rpeT">${rpeRun(f.rpe)}</span></label><input type="range" min="1" max="10" step="1" value="${f.rpe}" data-in="form" data-f="rpe" data-live="runRpe" style="--c:var(--co)">
 <p class="muted" id="runCh">${ch?`Score : ${fr(ch,0)} pts · selon ${HOWT[cp.how]}`:''}</p>
 <label class="f">C’était un test chrono ?</label><div class="chips" style="--c:var(--co)"><button class="chip ${!f.test?'on':''}" data-a="fset" data-k="test" data-v="">Non</button>${['400','1k','5k','10k','semi','marathon'].map(k=>`<button class="chip ${f.test===k?'on':''}" data-a="fset" data-k="test" data-v="${k}">${TK[k].n}</button>`).join('')}</div>
 ${tagChips()}<label class="f">Commentaire</label><textarea data-in="form" data-f="comment" placeholder="Sensations, parcours, météo…">${esc(f.comment||'')}</textarea>
 ${painRun()}<button class="btn pri wide" style="--c:var(--co);margin-top:16px" data-a="runSave">Enregistrer la sortie</button>`}
function shCardio(){const f=FORM;const cp=cardioPts({sec:(f.dur||0)*60,hr:num(f.hr),rpe:f.rpe});
 return `<h2>${esc(f.k)}</h2>${coroBtn('card')}${f.imp?`<p class="tiny">${esc(f.imp)}</p>`:''}<div class="g2"><div><label class="f">Durée (min)</label>${stepF('dur',5)}</div><div><label class="f">Distance (km, facultatif)</label><input inputmode="decimal" value="${esc(f.km||'')}" data-in="form" data-f="km"></div></div>
 <div class="g2"><div><label class="f">Date</label><input type="date" value="${esc(f.d)}" data-in="form" data-f="d"></div><div><label class="f">FC moyenne (facultatif)</label><input inputmode="decimal" value="${esc(f.hr||'')}" data-in="form" data-f="hr" placeholder="140"></div></div>
 <label class="f">RPE : <b id="rpeV">${f.rpe}</b> · <span id="rpeT">${rpeRun(f.rpe)}</span></label><input type="range" min="1" max="10" step="1" value="${f.rpe}" data-in="form" data-f="rpe" data-live="runRpe" style="--c:var(--co)">
 <p class="muted">Score estimé : ${fr(cp.pts,0)} pts · selon ${HOWT[cp.how]}</p>${tagChips()}<label class="f">Commentaire</label><textarea data-in="form" data-f="comment">${esc(f.comment||'')}</textarea>
 <button class="btn pri wide" style="--c:var(--co);margin-top:14px" data-a="cardSave">Enregistrer</button>`}
function runChTxt(){const c=$('#runCh');if(!c||!SH||SH.r!==shRun)return;const f=FORM;const sec=parseDur(f.dur);if(!sec){c.textContent='';return}const cp=cardioPts({km:num(f.km),sec,hr:num(f.hr),zmin:f.zmin,rpe:f.rpe});c.textContent='Score : '+fr(cp.pts,0)+' pts · selon '+HOWT[cp.how]}
function parseTrack(txt){const x=new DOMParser().parseFromString(txt,'application/xml');
 const laps=[...x.getElementsByTagName('Lap')];
 const hrz=(arr)=>{if(arr.length<2)return null;const z=[0,0,0,0,0,0];let sum=0,n=0;for(let i=1;i<arr.length;i++){const dt=clamp((arr[i][0]-arr[i-1][0])/60000,0,.5);z[zoneOf(arr[i][1])]+=dt;sum+=arr[i][1];n++}return {zmin:z.map(v=>r1(v)),hr:n?Math.round(sum/n):null}};
 if(laps.length){let sec=0,m=0;laps.forEach(l=>{sec+=num((l.getElementsByTagName('TotalTimeSeconds')[0]||{}).textContent);m+=num((l.getElementsByTagName('DistanceMeters')[0]||{}).textContent)});const st=laps[0].getAttribute('StartTime');
  const tp=[...x.getElementsByTagName('Trackpoint')].map(t=>{const ti=t.getElementsByTagName('Time')[0],hb=t.getElementsByTagName('HeartRateBpm')[0];const v=hb?num((hb.getElementsByTagName('Value')[0]||{}).textContent):0;return ti&&v?[new Date(ti.textContent).getTime(),v]:null}).filter(Boolean);
  return Object.assign({km:m/1000,sec,d:st?dstr(new Date(st)):null},hrz(tp)||{})}
 const pts=[...x.getElementsByTagName('trkpt')];if(pts.length<2)return null;let m=0;const R=6371000,rad=Math.PI/180;
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const la1=num(a.getAttribute('lat'))*rad,la2=num(b.getAttribute('lat'))*rad,dl=(num(b.getAttribute('lon'))-num(a.getAttribute('lon')))*rad;const h=Math.sin((la2-la1)/2)**2+Math.cos(la1)*Math.cos(la2)*Math.sin(dl/2)**2;m+=2*R*Math.asin(Math.sqrt(h))}
 const tt=p=>{const t=p.getElementsByTagName('time')[0];return t?new Date(t.textContent):null};const t0=tt(pts[0]),t1=tt(pts[pts.length-1]);
 const hp=pts.map(p=>{const t=tt(p),h=p.getElementsByTagNameNS('*','hr')[0];return t&&h?[t.getTime(),num(h.textContent)]:null}).filter(Boolean);
 return Object.assign({km:m/1000,sec:t0&&t1?(t1-t0)/1000:0,d:t0?dstr(t0):null},hrz(hp)||{})}
function shBk(){const f=FORM;
 return `<h2>Basket</h2><label class="f">Type</label><div class="chips" style="--c:var(--ba)">${['Entraînement','Match','Perso'].map(v=>`<button class="chip ${f.type===v?'on':''}" data-a="fset" data-k="type" data-v="${v}">${v}</button>`).join('')}</div>
 <div class="g2"><div><label class="f">Durée (min)</label>${stepF('dur',15)}</div><div><label class="f">Dribble (min)</label>${stepF('drib',5)}</div></div>
 <label class="f">RPE : <b id="rpeV">${f.rpe}</b> · <span id="rpeT">${rpeRun(f.rpe)}</span></label><input type="range" min="1" max="10" step="1" value="${f.rpe}" data-in="form" data-f="rpe" data-live="runRpe" style="--c:var(--ba)">
 <div class="h3">Carte de tir</div><p class="tiny" style="margin:0 0 6px">Je touche l’endroit du tir, puis Marqué ou Raté.${f.spot&&f.spot!=='rq'&&CONDZ.includes(SPOTS[f.spot][2])?' Opposition : '+condTxt(f.cond||'libre').toLowerCase()+' (modifiable plus bas).':''}</p>${courtSVG(shotStat(f.series),f.spot,'spot')}<div class="g2" style="margin-top:8px"><button class="btn pri" style="--c:#35e08a;min-height:54px" data-a="shot" data-v="1">✓ Marqué</button><button class="btn" style="min-height:54px;border-color:rgba(255,95,122,.6);color:#ff9fb0" data-a="shot" data-v="0">✗ Raté</button></div>
 <div class="h3">Séries de tirs</div>${(f.series||[]).map((s,i)=>`<div class="injrow"><span>${ZONES_B[s.zone]||s.zone}${s.cond?' · '+condTxt(s.cond):''}</span><span class="row"><b class="num"><em>${s.made}/${s.att}</em></b><button class="btn sm ghost" data-a="bkDel" data-i="${i}" aria-label="Supprimer">✕</button></span></div>`).join('')||'<p class="tiny">Aucune série.</p>'}
 <div class="card" style="background:rgba(10,7,22,.5);margin-top:8px"><div class="chips" style="--c:var(--ba)">${Object.entries(ZONES_B).map(([k,v])=>`<button class="chip ${f.zone===k?'on':''}" data-a="fset" data-k="zone" data-v="${k}">${v}</button>`).join('')}</div>
 ${CONDZ.includes(f.zone)?'':'<p class="tiny" style="margin:8px 0 0">Finition : pas de choix d’opposition.</p>'}<div class="chips" style="--c:var(--ba);margin-top:8px;${CONDZ.includes(f.zone)?'':'display:none'}">${Object.entries(CONDS).map(([k,v])=>`<button class="chip ${f.cond===k?'on':''}" data-a="fset" data-k="cond" data-v="${k}">${v}</button>`).join('')}</div>
 <div class="g2"><div><label class="f">Réussis</label>${stepF('made',1)}</div><div><label class="f">Tentés</label>${stepF('att',1)}</div></div><button class="btn wide" style="margin-top:10px" data-a="bkAdd">Ajouter la série</button></div>
 ${tagChips()}<label class="f">Commentaire</label><textarea data-in="form" data-f="comment">${esc(f.comment||'')}</textarea>
 <button class="btn pri wide" style="--c:var(--ba);margin-top:16px" data-a="bkSave">Enregistrer</button>`}
const INTS=[['Calme',1],['Modéré',2],['Soutenu',3],['Intense',4]];
const actFac=n=>/basket|foot|hand|boxe|tennis|badminton|volley/i.test(n||'')?3:/souplesse|mobilit|yoga|marche/i.test(n||'')?1:2;
function intCh(){return `<label class="f">Intensité</label><div class="chips" style="--c:var(--ba)">${INTS.map(([l,v])=>`<button class="chip ${FORM.fac===v?'on':''}" data-a="fsetN" data-k="fac" data-v="${v}">${l}</button>`).join('')}</div><p class="tiny">Score : ${fr((FORM.dur||0)*(FORM.fac||2),0)} pts (minutes × intensité)</p>`}
function shOther(){const f=FORM;return `<h2>${f.preset?esc(f.name):'Autre activité'}</h2>${f.preset?'':`<label class="f">Activité</label><input value="${esc(f.name||'')}" data-in="form" data-f="name" placeholder="Paddle, squash…">`}<label class="f">Temps de pratique (min)</label>${stepF('dur',15)}<div class="chips" style="--c:var(--ba);margin-top:8px">${[30,45,60,90,120].map(v=>`<button class="chip ${f.dur===v?'on':''}" data-a="fsetN" data-k="dur" data-v="${v}">${v<60?v+' min':(v/60)+' h'+(v%60?' 30':'')}</button>`).join('')}</div>
 ${intCh()}${tagChips()}<label class="f">Commentaire (facultatif)</label><textarea data-in="form" data-f="comment">${esc(f.comment||'')}</textarea><button class="btn pri wide" style="margin-top:16px" data-a="otherSave">Enregistrer</button>`}
function saveSession(s,credits){if(FORM&&FORM.tags&&FORM.tags.length&&!s.tags)s.tags=FORM.tags.slice();const k=wkey(pdate(s.d));const w=W(k);s.credits=credits;Object.entries(credits).forEach(([id,a])=>credit(id,a,k));w.sessions.push(s);touch(k)}
function shSess(){const s=FORM.s;let d='';
 if(s.sport==='muscu')d=s.exos.map(x=>`<div class="mission"><div class="row" style="flex-wrap:nowrap"><span class="thumb">${figSVG(x.ex,'thumb')}</span><div><b>${esc((EX[x.ex]||{}).n||x.name)}</b><div class="muted">${x.sets.map(z=>`${z.kg?fr(z.kg,1)+' kg × ':''}${z.lv?'N'+z.lv+' × ':''}${z.reps}${z.rir!=null?' · RIR '+z.rir:z.rpe?' @'+z.rpe:''}`).join(' · ')}</div></div></div></div>`).join('');
 if(s.sport==='basket')d=(s.series||[]).map(x=>`<div class="muted">${ZONES_B[x.zone]||x.zone}${x.cond?' · '+condTxt(x.cond):''} : ${x.made}/${x.att}</div>`).join('');
 return `<h2>${esc(sLabel(s))}</h2><p class="muted">${dayLabel(s.d)} · ${sessSummary(s)}</p>${d}${s.comment?`<p style="white-space:pre-wrap">${esc(s.comment)}</p>`:''}<button class="btn wide" style="margin-top:16px" data-a="sessEdit">Modifier la séance</button><button class="btn wide dang" style="margin-top:10px" data-a="sessDel">Supprimer la séance</button><p class="tiny">La suppression retire aussi ce qu’elle avait ajouté aux missions.</p>`}

/* ---------- rangs ---------- */
function weekReg(w){const sf=startFactor(w.key);if(!sf)return null;const ms=allMissions().filter(m=>w.targets&&w.targets[m.id]>0);if(!ms.length)return null;const rs=ms.map(m=>Math.min((w.progress[m.id]||0)/Math.max(1,w.targets[m.id]*sf),2));return {avg:rs.reduce((a,b)=>a+Math.min(b,1.5),0)/rs.length,all:rs.every(r=>r>=1)}}
function regRank(avg,all){if(all&&avg>=1.15)return 9;if(all)return 8;return avg>=.95?7:avg>=.9?6:avg>=.8?5:avg>=.7?4:avg>=.55?3:avg>=.4?2:avg>=.25?1:0}
function monthReg(y,mo){const ck=curKey();const wk=Object.values(S.weeks).filter(w=>{if(!w.key||w.key>ck||!w.targets)return false;const [yy,ww]=w.key.split('-W').map(Number);const j4=new Date(yy,0,4);const mon=addDays(monday(j4),(ww-1)*7);const th=addDays(mon,3);return th.getFullYear()===y&&th.getMonth()===mo}).sort((a,b)=>a.key<b.key?-1:1);
 const fin=wk.filter(w=>w.key<ck).map(w=>({k:w.key,r:weekReg(w)})).filter(x=>x.r),cur=wk.find(w=>w.key===ck);
 if(!fin.length)return {weeks:[],cur:cur?weekReg(cur):null,rank:null};const avg=fin.reduce((a,x)=>a+x.r.avg,0)/fin.length,all=fin.every(x=>x.r.all);return {weeks:fin,cur:cur?weekReg(cur):null,avg,all,rank:regRank(avg,all)}}
function regCard(){const now=new Date();const r=monthReg(now.getFullYear(),now.getMonth());const ri=r.rank;const col=ri!=null?RCOLS[ri]:'#655e82';
 let h=`<section class="card neon" style="--c:${col}"><div class="h2">Ma régularité · ${MOISL[now.getMonth()]}</div><div class="bigrank" style="margin:0 0 8px"><span class="rlet${ri==null?' no':''}" style="font-size:60px">${ri!=null?RANKS[ri]:'?'}</span><div><b>${ri!=null?Math.round(r.avg*100)+' % de mes objectifs':'Pas encore de semaine terminée ce mois-ci'}</b><div class="tiny">${r.cur?'Semaine en cours : '+Math.round(r.cur.avg*100)+' %'+(r.cur.all?' · tous les objectifs atteints':''):''}</div></div></div>`;
 if(r.weeks.length)h+=r.weeks.map(x=>`<div class="injrow tiny"><span>Semaine ${x.k.slice(-2).replace(/^0/,'')}</span><span>${Math.round(x.r.avg*100)} %${x.r.all?' · tout atteint':''}</span></div>`).join('');
 h+=`<button class="tgtb tiny" style="display:block;margin-top:8px;color:var(--neon)" data-a="startEdit">Je compte à partir du ${S.core.startDate?dayLabel(S.core.startDate):'–'} ✎</button><p class="tiny" style="margin-top:6px">Ma première semaine est calculée au prorata des jours restants. Calculé sur les objectifs finaux de chaque semaine (automatiques ou modifiés à la main) : une semaine de décharge ne pénalise pas. SSS = tous les objectifs atteints chaque semaine · X = toujours dépassés (≥ 115 %).</p></section>`;return h}
function vRangs(){let h=objCard()+regCard()+chalCard()+`<button class="btn wide" style="margin:0 0 14px;border-color:rgba(216,120,255,.5)" data-a="recap">Mon récap du mois (image à partager)</button>`+'<p class="muted" style="margin:0 0 12px">La barre se remplit de F à S. Le triangle doré marque mon objectif. Seuils provisoires (homme), à affiner.</p>';
 [...new Set(TESTS.map(t=>t.cat))].forEach(cat=>{const [ic,col]=CATC[cat];
  h+=`<section class="card neon" style="--c:${col}"><div class="h2">${cat}</div>${TESTS.filter(t=>t.cat===cat).map(t=>{const x=curVal(t),r=x?rankOf(t,x.v):null,g=goalRank(t);
  let sub;if(r)sub=`${valTxt(t,x)} · ${pctLine(t,r)}`;else if(t.type==='pct'){const s=shotsStats(t.zone,t.cond);sub=`Non évalué · encore ${Math.max(0,20-s.a)} tirs (30 jours)`}else sub='Non évalué · test à faire';
  return `<button class="rrow" data-a="test" data-k="${t.k}"><span class="ricon"><svg viewBox="0 0 24 24">${ICON[ic]}</svg></span><span><span class="rname">${t.n}</span>${segBar(r,g)}<span class="rsub">${sub}</span></span><span class="rlet${r?'':' no'}">${r?RANKS[r.i]:'?'}</span></button>`}).join('')}</section>`});
 return h}
function shTest(){const t=TK[FORM.k],x=curVal(t),r=x?rankOf(t,x.v):null,g=goalRank(t);const goal=S.core.goals[t.k];const col=CATC[t.cat][1];
 let h=`<div style="--c:${col}"><h2>${t.n}</h2><div class="bigrank"><span class="rlet${r?'':' no'}">${r?RANKS[r.i]:'?'}</span><div><b>${r?valTxt(t,x):'Non évalué'}</b><div class="muted">${r?pctLine(t,r):''}</div>${x&&x.d?`<div class="tiny">${dayLabel(x.d)}</div>`:''}</div></div>${segBar(r,g,1)}<div class="seglab">${RANKS.slice(0,7).map(l=>`<span>${l}</span>`).join('')}</div>`;
 if(t.th){h+=`<div class="seglab th"><span>${t.type==='time'?thTxt(t,t.th[0])+'+':'0 à '+thTxt(t,t.th[0])}</span>${t.th.slice(0,6).map(v=>`<span>${thTxt(t,v)}</span>`).join('')}</div>`;
  if(r&&r.i<9){const nx=t.th[r.i];h+=`<p class="muted">Prochain rang ${RANKS[r.i+1]} : ${thTxt(t,nx)}${t.type==='time'?` (−${fmtDur(x.v-nx)})`:''}</p>`}}
 if(r&&r.i>=7)h+=`<p class="muted" style="color:#ffd36b">Rang caché débloqué : ${RANKS[r.i]}</p>`;
 if(t.type==='palier')h+=`<div class="h3">Paliers</div><div class="list">${PAL[t.k].map((p,i)=>`<button class="li" data-a="palPick" data-v="${i}"><span class="rlet" style="font-size:22px;width:36px">${RANKS[p[1]]}</span><span class="grow"><b>${p[0]}</b><small>${x&&x.v===i?'Mon niveau actuel':goal===i?'Mon objectif':''}</small></span></button>`).join('')}</div><p class="tiny">Un tap sur un palier le valide aujourd’hui.</p><label class="f">Mon objectif</label><select data-in="form" data-f="goalPal"><option value="">Aucun</option>${PAL[t.k].map((p,i)=>`<option value="${i}" ${goal===i?'selected':''}>${p[0]} (${RANKS[p[1]]})</option>`).join('')}</select><button class="btn wide" style="margin-top:10px" data-a="goalSave">Enregistrer l’objectif</button>`;
 else if(t.type==='pct')h+=`<p class="muted">Calculé automatiquement à partir de mes séries de tirs des 30 derniers jours (minimum 20 tirs).</p><label class="f">Mon objectif (%)</label><input inputmode="decimal" value="${goal!=null?fr(goal,0):''}" data-in="form" data-f="goal"><button class="btn wide" style="margin-top:10px" data-a="goalSave">Enregistrer l’objectif</button>`;
 else{h+=`<div class="h3">Nouvelle performance</div>`;
  if(t.type==='time')h+=`<input value="${esc(FORM.v||'')}" data-in="form" data-f="v" placeholder="${t.single==='s'?'58 ou 1:02':'19:30 ou 1:28:00'}">`;
  if(t.type==='reps')h+=stepF('v',1);
  if(t.type==='ratio')h+=`<div class="g2"><div><label class="f" style="margin-top:0">Charge (kg)</label>${stepF('kg',2.5)}</div><div><label class="f" style="margin-top:0">Répétitions</label>${stepF('reps',1)}</div></div><p class="muted" id="ormTxt">${ormTxt()}</p>`;
  h+=`<button class="btn pri wide" style="margin-top:12px" data-a="testSave">Enregistrer</button>
  <label class="f">Mon objectif ${t.type==='time'?'(temps)':t.type==='ratio'?'(1RM en kg)':'(reps)'}</label><input ${t.type==='time'?'':'inputmode="decimal"'} value="${goal!=null?(t.type==='time'?fmtDur(goal):t.type==='ratio'?frIn(goal*BW()):goal):''}" data-in="form" data-f="goal" placeholder="${t.k==='5k'?'19:00':''}"><button class="btn wide" style="margin-top:10px" data-a="goalSave">Enregistrer l’objectif</button>`}
 const hist=(S.core.tests[t.k]||[]).slice().reverse().slice(0,8);
 if(hist.length)h+=`<div class="h3">Historique</div>${hist.map(z=>`<div class="injrow"><span class="muted">${dayLabel(z.d)}</span><b>${valTxt(t,z)}</b></div>`).join('')}`;
 return h+'</div>'}
function ormTxt(){const kg=FORM.kg||0,re=FORM.reps||0;if(!kg||!re)return '';const orm=orm1(kg,re);return `1RM estimé : ${fr(orm,1)} kg · ${fr(orm/BW(),2)}× mon poids (${fr(BW(),1)} kg)`}

/* ---------- corps (dans Stats) ---------- */
const BODY_R=[[100,9],[108,11],[114,18],[116,29],[114,41],[110,51],[108,58],[110,66],[123,72],[139,77],[152,83],[160,93],[163,107],[165,124],[166,142],[163,160],[166,180],[167,202],[164,222],[169,233],[168,249],[161,254],[156,245],[155,228],[151,206],[148,184],[146,166],[147,148],[145,128],[141,112],[138,124],[133,146],[126,168],[125,182],[129,197],[134,212],[141,236],[139,262],[133,288],[128,304],[128,316],[135,334],[133,356],[124,380],[122,394],[131,408],[125,415],[110,415],[108,400],[109,384],[105,362],[104,338],[106,316],[106,300],[104,272],[103,246],[101,226]];
function crPath(pts){const n=pts.length;let d=`M${pts[0][0]} ${pts[0][1]}`;for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];d+=`C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`}return d+'Z'}
const BODY_D=crPath(BODY_R.concat(BODY_R.slice(1,-1).reverse().map(([x,y])=>[200-x,y])));
function bodySVG(view){const zs=view==='face'?ZF:ZB;const inj={};S.core.injuries.filter(x=>!x.healed).forEach(x=>inj[x.zone]=x);
 const ln='stroke="#6b5fa8" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".55"';
 const mf='fill="rgba(170,150,255,.10)" stroke="#8a7cd6" stroke-width="1.3" stroke-linejoin="round"';
 const half=view==='face'?`<path d="M100 92C92 87 74 87 63 96C61 109 68 123 82 125C92 126 98 121 100 114Z" ${mf}/><path d="M62 86C52 87 45 96 45 111C52 110 58 106 63 101C64 96 64 90 62 86Z" ${mf}/><ellipse cx="51" cy="134" rx="7" ry="17" ${mf}/><path d="M43 160C38 178 37 196 39 214L45 214C49 196 50 178 49 160Z" ${mf}/><path d="M80 132C77 150 79 170 86 188L90 188L89 132Z" ${mf}/><rect x="89" y="128" width="10" height="13" rx="4" ${mf}/><rect x="89" y="144" width="10" height="13" rx="4" ${mf}/><rect x="89" y="160" width="10" height="13" rx="4" ${mf}/><rect x="90" y="176" width="9" height="16" rx="4" ${mf}/><path d="M73 216C69 242 71 272 80 296C86 300 92 297 94 291C96 263 96 238 92 216Z" ${mf}/><path d="M78 322C75 338 76 356 81 372L86 372C88 356 88 338 86 322Z" ${mf}/>`
 :`<path d="M100 64L83 80C90 92 96 104 100 122Z" ${mf}/><path d="M82 100C70 118 72 146 90 166L98 150L97 108Z" ${mf}/><circle cx="58" cy="94" r="11" ${mf}/><ellipse cx="51" cy="134" rx="8" ry="18" ${mf}/><path d="M43 160C38 178 37 196 39 214L45 214C49 196 50 178 49 160Z" ${mf}/><rect x="90" y="150" width="10" height="34" rx="5" ${mf}/><ellipse cx="86" cy="212" rx="15" ry="16" ${mf}/><ellipse cx="84" cy="262" rx="10" ry="30" ${mf}/><path d="M76 318C70 334 72 352 80 366C86 360 89 346 88 330C87 324 84 318 80 316Z" ${mf}/>`;
 const det=`<g>${half}</g><g transform="translate(200 0) scale(-1 1)">${half}</g>`;
 let s=`<svg class="body" viewBox="0 0 200 420" role="img" aria-label="Silhouette ${view==='face'?'de face':'de dos'}"><defs><linearGradient id="bodyg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d2452"/><stop offset="1" stop-color="#171230"/></linearGradient>${Object.values(inj).map(x=>`<radialGradient id="ig-${x.zone}"><stop offset="0" stop-color="${sevCol(x.i)}" stop-opacity=".95"/><stop offset=".45" stop-color="${sevCol(x.i)}" stop-opacity=".55"/><stop offset="1" stop-color="${sevCol(x.i)}" stop-opacity="0"/></radialGradient>`).join('')}</defs>
 <g style="filter:drop-shadow(0 0 6px rgba(150,110,255,.35))">${figPolys(view==='face'?'f':'b',()=>null,'#342b5e','#0d0a1c')}</g>
 <text x="${view==='face'?22:178}" y="24" fill="#655e82" font-size="11" text-anchor="middle" font-family="Barlow">${view==='face'?'droite':'gauche'}</text><text x="${view==='face'?178:22}" y="24" fill="#655e82" font-size="11" text-anchor="middle" font-family="Barlow">${view==='face'?'gauche':'droite'}</text>`;
 zs.forEach(([z,x,y])=>{const i=inj[z];s+=`<g class="z" data-a="inj" data-z="${z}" role="button" aria-label="${ZN[z]}${i?' : '+i.i+'/10':''}"><circle cx="${x}" cy="${y}" r="16" fill="transparent"/>${i?`<circle cx="${x}" cy="${y}" r="${10+i.i*1.4}" fill="url(#ig-${z})"/><circle cx="${x}" cy="${y}" r="3.2" fill="#fff" opacity=".85"/>`:`<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#7d70c4" stroke-width="1.2" stroke-dasharray="2 2.5" opacity=".7"/>`}</g>`});
 return s+'</svg>'}
function vBless(){const act=S.core.injuries.filter(x=>!x.healed),old=S.core.injuries.filter(x=>x.healed).slice(-5).reverse();
 let h=`<section class="card neon"><div class="between" style="margin-bottom:6px"><div class="h2" style="margin:0">Mon état actuel</div><div class="chips"><button class="chip ${BVIEW==='face'?'on':''}" data-a="bview" data-v="face">Face</button><button class="chip ${BVIEW==='dos'?'on':''}" data-a="bview" data-v="dos">Dos</button></div></div><p class="tiny" style="margin:0 0 4px">Un tap sur une zone pour signaler ou mettre à jour une blessure.</p>${bodySVG(BVIEW)}</section>`;
 h+=`<section class="card"><div class="h2">Mes blessures actives</div>${act.length?act.map(x=>`<button class="injrow li" data-a="inj" data-z="${x.zone}"><span><span class="sev" style="background:${sevCol(x.i)}"></span><b>${esc(ZN[x.zone])}</b><small>${esc(x.type)} · ${ctxTxt(x)} · depuis le ${dayLabel(x.since)}</small></span><b class="num"><em>${x.i}</em>/10</b></button>`).join(''):'<p class="empty">Aucune blessure active.</p>'}${act.length?`<div class="h3">Douleur et activité · 28 jours</div>${act.map(painChart).join('')}`:''}${old.length?`<div class="h3">Guéries récemment</div>${old.map(x=>`<div class="injrow tiny"><span>${esc(ZN[x.zone])} · ${esc(x.type)}</span><span>${dayLabel(x.healed)}</span></div>`).join('')}`:''}</section>`;
 return h}
function peseeCard(){const ms=S.core.measures.filter(m=>m.poids);const last=ms.length?ms[ms.length-1].poids:BW();if(PES==null)PES=last;const lastD=ms.length?ms[ms.length-1].d:null;
 return `<section class="card neon" style="--c:var(--ok)"><div class="h2">Pesée rapide${lastD?`<span class="tiny">dernière : ${fr(last,1)} kg · ${dayLabel(lastD)}</span>`:''}</div><div class="row" style="justify-content:center;gap:14px;flex-wrap:nowrap"><button class="btn pm" data-a="pes" data-d="-0.1" aria-label="Moins 100 g">−</button><b class="big" style="font-size:46px;color:var(--ok);text-shadow:0 0 16px rgba(47,212,192,.5);min-width:130px;text-align:center">${fr(PES,1)}<small style="font-size:20px"> kg</small></b><button class="btn pm" data-a="pes" data-d="0.1" aria-label="Plus 100 g">+</button></div><button class="btn pri wide" style="margin-top:14px" data-a="pesSave">Enregistrer ma pesée</button>${spark(ms.slice(-30).map(m=>m.poids),'Poids · 30 dernières pesées')}</section>`}
function shPesee(){return peseeCard().replace('<section class="card neon" style="--c:var(--ok)">','<div style="--c:var(--ok)">').replace(/<\/section>$/,'</div>')}
const MES=[['poids','Poids','kg',null,'Le matin, à jeun, après être allé aux toilettes, toujours dans la même tenue (ou sans vêtements), sur la même balance posée sur un sol dur.'],
 ['bf','Masse grasse','%',null,'Toujours avec la même méthode (balance à impédance ou pince) et au même moment : le matin, à jeun, avant le sport.'],
 ['tt','Tour de taille','cm',168,'Debout, pieds écartés de la largeur du bassin. Repères : la dernière côte et le haut de l’os de la hanche (crête iliaque). Placer le mètre à mi-chemin entre les deux, bien horizontal, en fin d’expiration normale, sans rentrer le ventre ni serrer la peau (référence OMS).'],
 ['hanches','Tour de hanches','cm',206,'Debout, pieds joints. Mètre horizontal autour de la partie la plus large des fesses, vu de profil.'],
 ['poitrine','Tour de poitrine','cm',112,'Debout, bras le long du corps. Mètre horizontal au niveau des tétons, passant sous les aisselles et sur les omoplates, en fin d’expiration normale.'],
 ['cou','Tour de cou','cm',66,'Juste sous la pomme d’Adam, mètre légèrement incliné vers l’avant, regard droit devant.'],
 ['bras','Tour de bras','cm',130,'Bras droit, coude plié à 90° et biceps contracté. Mètre autour de la partie la plus grosse du biceps. Toujours le même bras.'],
 ['cuisse','Tour de cuisse','cm',236,'Debout, poids réparti sur les deux jambes. Mètre horizontal juste sous le pli de la fesse (haut de la cuisse droite). Toujours la même jambe.'],
 ['mollet','Tour de mollet','cm',335,'Debout, poids réparti. Mètre horizontal à l’endroit le plus large du mollet droit.']];
const MESX={bras:[148,162],cuisse:[64,98],mollet:[68,96]};
function mesIco(k){const m=MES.find(x=>x[0]===k);if(!m)return '';if(k==='poids')return `<svg viewBox="0 0 24 24" class="aico" style="--c:var(--ok)"><rect x="3.5" y="4" width="17" height="16" rx="4"/><path d="M8.5 9.5a5 5 0 0 1 7 0M12 9.5l1.5-2"/></svg>`;if(k==='bf')return `<svg viewBox="0 0 24 24" class="aico" style="--c:var(--ok)"><path d="M12 3.5c3 4 6 7.3 6 10.5a6 6 0 0 1-12 0c0-3.2 3-6.5 6-10.5z"/><path d="M9.5 16.5l5-5M10 12h.1M14 16h.1"/></svg>`;
 const y=m[3],x=MESX[k]||[k==='cou'?88:60,k==='cou'?112:140];return `<svg viewBox="20 0 160 420" class="mico" aria-hidden="true"><path d="${BODY_D}" fill="#2a2150" stroke="#5d5390" stroke-width="3"/><line x1="${x[0]-4}" y1="${y}" x2="${x[1]+4}" y2="${y}" stroke="#2fd4c0" stroke-width="7" stroke-linecap="round" style="filter:drop-shadow(0 0 6px #2fd4c0)"/></svg>`}
function mesLast(k){const ms=S.core.measures.filter(m=>m[k]!=null);return [ms[ms.length-1],ms[ms.length-2]]}
function shMes(){const k=FORM.k,m=MES.find(x=>x[0]===k);const [l]=mesLast(k);const hist=S.core.measures.filter(x=>x[k]!=null);
 return `<div class="row" style="flex-wrap:nowrap;gap:14px"><span style="width:56px;flex:none;display:grid;place-items:center">${mesIco(k)}</span><div><h2 style="margin:0">${m[1]}</h2><p class="tiny" style="margin:2px 0 0">${l?'Dernière : '+fr(l[k],1)+' '+m[2]+' · '+dayLabel(l.d):'Aucune mesure'}</p></div></div>
 <div class="card" style="margin:12px 0;background:rgba(47,212,192,.07);border-color:rgba(47,212,192,.35)"><b style="font-size:14px;color:#2fd4c0">Comment mesurer</b><p style="margin:6px 0 0;font-size:15px">${m[4]}</p><p class="tiny" style="margin:8px 0 0">Pour un bon avant-après : le matin, à jeun, toujours au même moment, mètre ruban au contact de la peau sans la comprimer.</p></div>
 <label class="f">Nouvelle valeur (${m[2]})</label><div class="row" style="flex-wrap:nowrap;gap:10px"><button class="btn pm" data-a="mesStep" data-d="${k==='poids'||k==='bf'?-0.1:-0.5}" aria-label="Moins">−</button><input class="qty" style="flex:1;width:auto" inputmode="decimal" value="${frIn(FORM.v)}" data-in="mes"><button class="btn pm" data-a="mesStep" data-d="${k==='poids'||k==='bf'?0.1:0.5}" aria-label="Plus">+</button></div>
 <button class="btn pri wide" style="margin-top:14px;--c:var(--ok)" data-a="mesSave">Enregistrer</button>${hist.length>1?`<div class="h3">Évolution</div>${spark(hist.map(x=>x[k]),m[1])}`:''}${hist.slice().reverse().slice(0,6).map(x=>`<div class="injrow tiny"><span>${dayLabel(x.d)}</span><span>${fr(x[k],1)} ${m[2]}</span></div>`).join('')}`}
function vMens(){const ms=S.core.measures,last=ms[ms.length-1]||{};
 const F=[['poids','Poids (kg)'],['bf','Masse grasse (%)'],['tt','Tour de taille (cm)'],['poitrine','Tour de poitrine (cm)'],['bras','Tour de bras (cm)'],['cuisse','Tour de cuisse (cm)'],['mollet','Tour de mollet (cm)']];
 let h=`<section class="card neon" style="--c:var(--ok)"><div class="h2">Mes mensurations</div><p class="tiny" style="margin:0 0 10px">Un tap sur une mesure pour la mettre à jour, avec la consigne pour bien la prendre.</p><div class="mosaic">${MES.map(([k,l,u])=>{const [a,b]=mesLast(k);const dv=a&&b?a[k]-b[k]:null;return `<button class="mtile" data-a="mesOpen" data-k="${k}">${mesIco(k)}<b>${l}</b><span style="font:700 18px 'Barlow Condensed',sans-serif;color:${a?'#2fd4c0':'var(--faint)'}">${a?fr(a[k],1)+' '+u:'—'}</span>${dv?`<small style="color:${dv<0?'#7fd8ff':'#ffb06b'}">${dv>0?'+':''}${fr(dv,1)} ${u}</small>`:a?`<small>${dayLabel(a.d)}</small>`:'<small>À mesurer</small>'}</button>`}).join('')}</div></section>`;
 const p=S.core.profile;h+=`<section class="card"><div class="h2">Mon profil</div><p class="tiny" style="margin:0">Sert au calcul des rangs de force et des équivalences d’exercices.</p><div class="g3"><div><label class="f">Âge</label><input inputmode="decimal" value="${p.age}" data-pk="age"></div><div><label class="f">Taille (cm)</label><input inputmode="decimal" value="${p.taille}" data-pk="taille"></div><div><label class="f">FC repos</label><input inputmode="decimal" value="${p.fcRepos||50}" data-pk="fcRepos"></div><div><label class="f">FC max</label><input inputmode="decimal" value="${p.fcMax||190}" data-pk="fcMax"></div><div><label class="f">Sexe</label><select data-pk="sexe"><option value="H" ${p.sexe==='H'?'selected':''}>Homme</option><option value="F" ${p.sexe==='F'?'selected':''}>Femme</option></select></div></div><p class="tiny" style="margin-top:10px">Zones (Karvonen) : ${zones().map((z,i)=>'Z'+(i+1)+' ≥ '+z).join(' · ')}</p><button class="btn wide" style="margin-top:12px" data-a="profSave">Enregistrer le profil</button></section>`;
 return h}
function spark(vals,lab){if(vals.length<2)return `<p class="tiny">La courbe apparaît à partir de deux mesures.</p>`;const mn=Math.min(...vals),mx=Math.max(...vals),rg=mx-mn||1;const pts=vals.map((v,i)=>`${(i/(vals.length-1)*300).toFixed(1)},${(70-(v-mn)/rg*60).toFixed(1)}`).join(' ');
 return `<div class="between tiny"><span>${lab}</span><span>${fr(mn,1)} → ${fr(mx,1)}</span></div><svg viewBox="-4 0 308 80" style="width:100%;height:80px;display:block"><polyline points="${pts}" fill="none" stroke="#2fd4c0" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" style="filter:drop-shadow(0 0 4px #2fd4c0)"/></svg>`}
function shInj(){const f=FORM;const col=sevCol(injMax(f));
 return `<h2>${esc(ZN[f.zone])}</h2>${f.id?`<p class="tiny" style="margin:0">Depuis le ${dayLabel(f.since)}</p>`:''}
 <label class="f">Type de blessure</label><div class="chips" style="--c:var(--ko)">${INJ_T.map(v=>`<button class="chip ${f.type===v?'on':''}" data-a="fset" data-k="type" data-v="${v}">${v}</button>`).join('')}</div>
 <div class="h3">Intensité selon le moment</div>${CTX.map(([k,l,c])=>`<div class="between" style="margin-top:10px"><span class="muted">${l} : <b id="iv-${k}" style="color:${c}">${f[k]==null?'non noté':f[k]+'/10'}</b></span><button class="btn sm ghost" data-a="injCtx" data-k="${k}">${f[k]==null?'Noter':'Ne pas noter'}</button></div>${f[k]!=null?`<input type="range" min="0" max="10" step="1" value="${f[k]}" data-in="form" data-f="${k}" data-live="iv-${k}" style="--c:${c}" aria-label="${l}">`:''}`).join('')}
 <label class="f">Note</label><textarea data-in="form" data-f="note" placeholder="Mouvement qui déclenche, contexte…">${esc(f.note||'')}</textarea>
 <p class="tiny">Selon mon ressenti, ce n’est pas un diagnostic médical.</p>
 ${f.hist&&f.hist.length?`<div class="h3">Mon suivi</div>${sparkInj(f.hist)}${f.hist.slice().reverse().slice(0,8).map(h=>`<div class="injrow tiny"><span>${dayLabel(h.d)}</span><span>${ctxTxt(h)}</span></div>`).join('')}`:''}
 <button class="btn pri wide" style="margin-top:16px;--c:var(--ok)" data-a="injSave">Enregistrer</button>${f.id?'<button class="btn wide" style="margin-top:8px" data-a="injHeal">Marquer comme guérie</button>':''}`}
function sparkInj(hist){if(hist.length<2)return '<p class="tiny">La courbe apparaît dès le deuxième suivi.</p>';const n=hist.length;let lines='';
 CTX.forEach(([k,l,c])=>{const pts=hist.map((h,i)=>[i,h[k]!=null?h[k]:(k==='deb'&&h.deb==null&&h.pen==null&&h.rep==null?h.i:null)]).filter(p=>p[1]!=null);if(pts.length<2)return;lines+=`<polyline points="${pts.map(([i,v])=>`${(i/(n-1)*300).toFixed(1)},${(76-v*7).toFixed(1)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" style="filter:drop-shadow(0 0 3px ${c})"/>`});
 return `<svg viewBox="-4 0 308 82" style="width:100%;height:90px;display:block"><line x1="0" y1="76" x2="300" y2="76" stroke="#2c2450"/><line x1="0" y1="6" x2="300" y2="6" stroke="#2c2450" stroke-dasharray="3 4"/>${lines}</svg><div class="between tiny"><span>${dayLabel(hist[0].d)}</span><span class="row" style="gap:10px">${CTX.map(([k,l,c])=>`<span style="color:${c}">● ${l.split(' ')[0]}</span>`).join('')}</span><span>${dayLabel(hist[n-1].d)}</span></div>`}

/* ---------- stats ---------- */
function vbars(vals,labs,col,fmt=v=>fr(v,0)){const mx=Math.max(...vals,1);return `<div class="vbars">${vals.map(v=>`<div>${v?`<em>${fmt(v)}</em>`:''}<i style="height:${v/mx*100}%;background:${col};box-shadow:0 0 8px ${col}66"></i></div>`).join('')}</div><div class="vlab">${labs.map(l=>`<span>${l}</span>`).join('')}</div>`}
function vStats(){let h=`<div class="chips" style="margin-bottom:12px">${[['stats','Progression'],['rec','Records'],['bless','Blessures'],['mens','Mensurations']].map(([k,l])=>`<button class="chip ${CTAB===k?'on':''}" data-a="ctab" data-v="${k}">${l}</button>`).join('')}</div>`;
 if(CTAB==='bless')return h+vBless();if(CTAB==='rec')return h+vRec();if(CTAB==='data')return h+vData();if(CTAB==='mens')return h+weightChart()+vMens();
 const ks=weekKeys(8),labs=ks.map(k=>'S'+k.slice(-2).replace(/^0/,''));
 const wk=ks.map(k=>S.weeks[k]);
 const reg=s=>wk.map(w=>w?Math.round(ringPct(w,s)*100):0);
 const km=wk.map(w=>w?r1((w.sessions||[]).filter(s=>s.sport==='course').reduce((a,s)=>a+s.km,0)):0);
 const chg=wk.map(w=>w?Math.round(w.progress&&w.progress['c:pts']||0):0);
 const ton=wk.map(w=>w?Math.round((w.sessions||[]).filter(s=>s.sport==='muscu').reduce((a,s)=>a+s.exos.reduce((b,x)=>{const e=EX[x.ex];return b+(e&&e.kind==='c'?x.sets.reduce((c,z)=>c+z.kg*z.reps,0):0)},0),0)):0);
 const bk=wk.map(w=>w?(w.sessions||[]).filter(s=>s.sport==='basket').reduce((a,s)=>a+s.dur,0):0);
 const sl=[],sll=[];for(let i=13;i>=0;i--){const d=dstr(addDays(new Date(),-i)),x=sleepOf(d);sl.push(x?x.score:0);sll.push(i%2?'':String(pdate(d).getDate()))}
 const sv=sl.filter(Boolean);const all=allSessions();
 h+=`<section class="card neon"><div class="kpis"><div class="kpi"><b>${all.length}</b><small>séances au total</small></div><div class="kpi"><b>${fr(km.reduce((a,b)=>a+b,0),0)}</b><small>km sur 8 sem.</small></div><div class="kpi"><b>${sv.length?Math.round(sv.reduce((a,b)=>a+b,0)/sv.length):'–'}</b><small>sommeil moyen (14 j)</small></div></div></section>`;
 h+=`<section class="card"><div class="h2">Mes muscles cette semaine</div>${heatSVG(W())}</section>`+corrCard();
 h+=`<section class="card"><div class="h2">Mon entraînement par semaine</div>${['muscu','course','basket'].map(s=>`<div class="h3" style="color:${SPORT[s].c}">${SPORT[s].n}</div>${vbars(reg(s),labs,SPORT[s].c,v=>v+'%')}`).join('')}</section>`;
 h+=`<section class="card"><div class="h2">Course</div>${predCard()}<div class="h3">Kilomètres</div>${vbars(km,labs,SPORT.course.c,v=>fr(v,1))}<div class="h3">Score cardio (pts)</div>${vbars(chg,labs,'#1fa868',v=>fr(v,0))}</section>`;
 h+=`<section class="card"><div class="h2">Renforcement · tonnage soulevé (kg)</div>${vbars(ton,labs,SPORT.muscu.c,v=>v>=1000?fr(v/1000,1)+'t':fr(v))}</section>`;
 h+=`<section class="card"><div class="h2">Basket · minutes</div>${vbars(bk,labs,SPORT.basket.c)}</section>`+shotCard();
 h+=`<section class="card"><div class="h2">Sommeil · score des 14 dernières nuits</div>${vbars(sl,sll,'#4d7dff')}</section>`;
 const mi=[],fo=[];for(let i=13;i>=0;i--){const d=dstr(addDays(new Date(),-i)),m=dayOf('mind',d),f=dayOf('food',d);mi.push(m?mindScore(m):0);fo.push(f&&f.kcal?f.kcal:0)}
 h+=`<section class="card"><div class="h2">Mental · 14 derniers jours</div>${vbars(mi,sll,'#ff6fae')}</section><section class="card"><div class="h2">Alimentation · kcal sur 14 jours</div>${vbars(fo,sll,'#2fd4c0',v=>fr(v/1000,1)+'k')}</section>`;
 return h}

/* ---------- échelle des points ---------- */
const MUSH={pecs:['f','<ellipse cx="86" cy="110" rx="14" ry="11"/><ellipse cx="114" cy="110" rx="14" ry="11"/>'],epaules:['f','<circle cx="54" cy="96" r="12"/><circle cx="146" cy="96" r="12"/>'],biceps:['f','<ellipse cx="46" cy="134" rx="8" ry="17"/><ellipse cx="154" cy="134" rx="8" ry="17"/>'],abdos:['f','<rect x="88" y="128" width="24" height="62" rx="6"/>'],jambes:['f','<ellipse cx="81" cy="255" rx="13" ry="36"/><ellipse cx="119" cy="255" rx="13" ry="36"/>'],
 dos:['b','<path d="M100 70L80 84Q70 120 90 168L100 150L110 168Q130 120 120 84Z"/>'],triceps:['b','<ellipse cx="46" cy="134" rx="8" ry="17"/><ellipse cx="154" cy="134" rx="8" ry="17"/>'],lombaires:['b','<rect x="88" y="156" width="24" height="32" rx="6"/>'],post:['b','<ellipse cx="85" cy="212" rx="15" ry="15"/><ellipse cx="115" cy="212" rx="15" ry="15"/><ellipse cx="82" cy="262" rx="10" ry="26"/><ellipse cx="118" cy="262" rx="10" ry="26"/>']};
function muscleIco(g,col){const m=MUSH[g]||['f',''];return `<svg viewBox="26 4 148 414" class="mico" aria-hidden="true" style="--mc:${col}">${figPolys(m[0],x=>x===g?col:null,'#3b3266','#0d0a1c')}</svg>`}
function shCal(){let h=`<h2>Échelle des points</h2><p class="muted" style="margin:0 0 6px">Une série à mon max = 100 points : max de reps au poids du corps (par niveau), ou 10 RM avec charge. Sans test, la valeur est estimée.</p><button class="btn sm wide" data-a="calCopy">Copier mes tests (pour les envoyer à Claude)</button>`;
 Object.keys(GROUPS).forEach(g=>{const ids=[...new Set(slots(g).map(x=>x.ex).concat((SUG[g]&&SUG[g][S.core.lieu||'maison'])||[]))].filter(id=>EX[id]);
  h+=`<div class="h3">${GROUPS[g]}</div>${ids.map(id=>{const e=EX[id],c=(S.core.cal||{})[id];const x=e.kind==='L'?lvlOf(e.lf):null;const kg=e.kind==='c'?((S.core.last[id]&&S.core.last[id].kg)||defKg(e)):0;const per=ppr(e,kg,x);
   let st;if(e.kind==='c')st=c&&c.rm10?`10 RM : ${fr(c.rm10,1)} kg (100 pts) · à ${fr(kg,1)} kg : ${fr(per,1)} pts/rep`:`Estimé · à ${fr(kg,1)} kg : ${fr(per,1)} pts/rep`;
   else if(e.kind==='L'){const ks=c?Object.keys(c).filter(k=>c[k]>0):[];st=ks.length?ks.map(k=>`N${k} : ${c[k]} ${lvUnit(e.lf,+k)==='s'?'s':'reps'} max`).join(' · ')+` → N${x} : ${fr(per,2)} pt/${lvUnit(e.lf,x)==='s'?'s':'rep'}`:`Estimé · N${x} : ${fr(per,2)} pt/${lvUnit(e.lf,x)==='s'?'s':'rep'}`}
   else st=c&&c.max?`Max : ${c.max} ${e.kind==='t'?'s':'reps'} (100 pts) · ${fr(per,2)} pt/${e.kind==='t'?'s':'rep'}`:`Estimé · ${fr(per,2)} pt/${e.kind==='t'?'s':'rep'}`;
   const ok=e.kind==='L'?(c&&Object.keys(c).length):(c&&(c.max||c.rm10));
   return `<div class="injrow"><span class="row" style="flex-wrap:nowrap"><span class="thumb" style="width:40px;height:40px">${figSVG(id,'thumb')}</span><span><b style="font-size:15px">${esc(e.kind==='L'?LVF[e.lf].n.replace(' · niveaux',''):e.n)}</b><small style="display:block;font-size:12px;color:${ok?'var(--ok)':'var(--dim)'}">${st}</small></span></span><button class="btn sm" data-a="calEx" data-ex="${id}">${ok?'Refaire':'Tester'}</button></div>`}).join('')}`});
 return h}
function shCalEx(){const f=FORM,e=EX[f.ex];let h=`<h2>Test · ${esc(e.kind==='L'?LVF[e.lf].n.replace(' · niveaux',''):e.n)}</h2>`;
 if(e.kind==='L'){h+=`<label class="f">Niveau testé</label><div class="chips">${LVF[e.lf].L.map((n,i)=>n?`<button class="chip ${f.lv===i+1?'on':''}" data-a="fsetN" data-k="lv" data-v="${i+1}">N${i+1}</button>`:'').join('')}</div><p class="tiny">${esc(lvName(e.lf,f.lv))}</p><label class="f">Mon max (${lvUnit(e.lf,f.lv)==='s'?'secondes':'répétitions'} d’affilée, propres)</label>${stepF('max',lvUnit(e.lf,f.lv)==='s'?5:1)}`}
 else if(e.kind==='c'){h+=`<p class="muted">Série au max : la charge la plus lourde et le nombre de reps réussies. L’appli en tire mon 10 RM (Brzycki).</p><div class="g2"><div><label class="f">Charge (kg)</label>${stepF('kg',e.eq==='haltere'?1:2.5)}</div><div><label class="f">Reps réussies</label>${stepF('reps',1)}</div></div><p class="big" style="font-size:24px;margin:12px 0;color:var(--mu)" id="calRes">${calRes()}</p>`}
 else h+=`<label class="f">Mon max (${e.kind==='t'?'secondes':'répétitions'} d’affilée)</label>${stepF('max',e.kind==='t'?5:1)}`;
 return h+`<button class="btn pri wide" style="margin-top:14px;--c:var(--ok)" data-a="calSave">Enregistrer le test</button>`}
function calRes(){const f=FORM;if(!f.kg||!f.reps)return '';const o=orm1(f.kg,f.reps);return `Max théorique ${fr(o,1)} kg · 10 RM ${fr(o*.75,1)} kg`}
function calText(){const L=[];Object.entries(S.core.cal||{}).forEach(([id,c])=>{const e=EX[id];if(!e)return;if(e.kind==='L')Object.keys(c).forEach(k=>L.push(`${LVF[e.lf].n.replace(' · niveaux','')} N${k} (${lvName(e.lf,+k)}) : ${c[k]} ${lvUnit(e.lf,+k)==='s'?'s':'reps'} max`));else if(e.kind==='c')L.push(`${e.n} : 10 RM ${fr(c.rm10,1)} kg (test ${c.kg} kg × ${c.reps})`);else L.push(`${e.n} : ${c.max} ${e.kind==='t'?'s':'reps'} max`)});
 return 'Mes tests Palier ('+today()+')\n'+(L.length?L.join('\n'):'Aucun test enregistré')}
/* ---------- planification ---------- */
const PCOL={prog:'#ff8a1e',missions:'#ff8a1e',cardio:'#35e08a',basket:'#b46cff',autre:'#b46cff',repos:'#4d7dff'};
const CARDIO_T=['Footing','Fractionné','Sortie longue','Test chrono','Vélo','Corde à sauter'];
const planOf=d=>((S.core.plan||{})[d])||[];
function itLabel(it){if(it.t==='prog'){const p=(S.core.programs||[]).find(x=>x.id===it.id);return p?p.name:'Programme supprimé'}if(it.t==='missions')return 'Renforcement · missions';if(it.t==='cardio')return it.k+(it.v?' · '+it.v:'');if(it.t==='basket')return 'Basket'+(it.v?' · '+it.v:'');if(it.t==='autre')return it.n||'Autre activité';return 'Repos'}
function todayCard(){const its=planOf(today());if(!its.length)return '';
 return `<section class="card neon"><div class="h2">Ma séance du jour <button class="btn sm ghost" data-a="tab" data-v="plan">Planifier</button></div>${its.map((it,i)=>`<div class="injrow"><span class="row" style="flex-wrap:nowrap"><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${PCOL[it.t]};box-shadow:0 0 8px ${PCOL[it.t]}"></span><b>${esc(itLabel(it))}</b></span>${it.t==='repos'?'<span class="tiny">Récupération</span>':`<button class="btn sm pri" style="--c:${PCOL[it.t]}" data-a="planGo" data-d="${today()}" data-i="${i}">Lancer</button>`}</div>`).join('')}</section>`}
function vPlan(){let h=`<div class="chips" style="margin-bottom:12px">${[['sem','Ma semaine'],['prog','Mes programmes'],['alim','Mon alimentation']].map(([k,l])=>`<button class="chip ${PTAB===k?'on':''}" data-a="ptab" data-v="${k}">${l}</button>`).join('')}</div>`;
 if(PTAB==='prog'){const pr=S.core.programs||[];h+=`<section class="card"><div class="h2">Mes programmes <button class="btn sm pri" style="--c:var(--mu)" data-a="progNew">+ Nouveau</button></div>${pr.length?pr.map(p=>`<div class="injrow"><button class="grow" style="background:none;border:0;text-align:left;cursor:pointer;padding:0" data-a="progEdit" data-id="${p.id}"><b>${esc(p.name)}</b><small style="display:block;color:var(--dim);font-size:13px">${p.exos.map(x=>esc(EX[x.ex]?(EX[x.ex].kind==='L'?lvName(EX[x.ex].lf,(x.sets[0]||{}).lv||lvlOf(EX[x.ex].lf)):EX[x.ex].n):'?')).join(' · ')}</small></button><button class="btn sm" data-a="progRun" data-id="${p.id}">Lancer</button></div>`).join(''):'<p class="empty">Aucun programme. Je peux en créer un ici ou enregistrer une séance comme programme à la fin.</p>'}</section>`;return h}
 if(PTAB==='alim'){return h+nuPlan();const n=S.core.nutri||{},p=S.core.profile;const bmr=10*BW()+6.25*(p.taille||180)-5*(p.age||30)+(p.sexe==='F'?-161:5);const tdee=Math.round(bmr*1.55/10)*10;
  const F=[['kcal','Calories par jour','kcal'],['prot','Protéines','g'],['gluc','Glucides','g'],['lip','Lipides','g'],['eau','Eau','L'],['repas','Repas par jour','']];
  h+=`<section class="card" style="--c:#2fd4c0"><div class="h2">Mes objectifs alimentaires</div>${F.map(([k,l,u])=>`<label class="f">${l}${u?' ('+u+')':''}</label><input inputmode="decimal" value="${n[k]!=null?frIn(n[k]):''}" data-in="nu" data-f="${k}" placeholder="${k==='kcal'?tdee:k==='prot'?Math.round(1.8*BW()):''}">`).join('')}
  <p class="tiny" style="margin-top:12px">Repère indicatif : environ ${fr(tdee)} kcal par jour pour mon profil avec 3 à 5 séances par semaine (formule de Mifflin-St Jeor × 1,55), et souvent 1,6 à 2 g de protéines par kg de poids de corps. Ce sont des moyennes, à ajuster selon mon objectif et mon ressenti.</p></section>`;return h}
 const m0=addDays(monday(new Date()),7*PWK);const td=today();
 h+=`<section class="card neon"><div class="calh"><button class="btn sm ghost" data-a="pwk" data-d="-1" aria-label="Semaine précédente">‹</button><b style="text-transform:none">${PWK===0?'Cette semaine':PWK===1?'Semaine prochaine':'Semaine '+wkey(m0).slice(-2).replace(/^0/,'')}</b><button class="btn sm ghost" data-a="pwk" data-d="1" aria-label="Semaine suivante">›</button></div>`;
 for(let i=0;i<7;i++){const d=addDays(m0,i),ds=dstr(d),its=planOf(ds);h+=`<div class="plday${ds===td?' today':''}"><span class="d">${JOURS[d.getDay()]}<b>${d.getDate()}</b></span><span>${its.map((it,j)=>`<button class="plit" style="--c:${PCOL[it.t]}" data-a="planIt" data-d="${ds}" data-i="${j}">${esc(itLabel(it))}</button>`).join('')||'<span class="tiny">Rien de prévu</span>'}</span><button class="btn sm" data-a="planAdd" data-d="${ds}" aria-label="Ajouter au ${dayLabel(ds)}">+</button></div>`}
 return h+'</section>'}
function shPlanAdd(){const f=FORM;const pr=S.core.programs||[];
 return `<h2>${(s=>s[0].toUpperCase()+s.slice(1))(dayLabel(f.d))}</h2><div class="h3">Renforcement</div><div class="list"><button class="li" style="--c:var(--mu)" data-a="planPut" data-t="missions"><span class="dot"></span><span class="grow"><b>Missions restantes</b><small>Un exercice par groupe encore à remplir</small></span></button>${pr.map(p=>`<button class="li" style="--c:var(--mu)" data-a="planPut" data-t="prog" data-id="${p.id}"><span class="dot"></span><span class="grow"><b>${esc(p.name)}</b><small>${p.exos.length} exercices</small></span></button>`).join('')}<button class="li" data-a="progNew"><span class="grow"><b>+ Créer un programme</b></span></button></div>
 <div class="h3">Cardio</div><div class="chips" style="--c:var(--co)">${CARDIO_T.map(k=>`<button class="chip ${f.k===k?'on':''}" data-a="fset" data-k="k" data-v="${k}">${k}</button>`).join('')}</div>${f.k?`<label class="f">Objectif (facultatif)</label><input value="${esc(f.v||'')}" data-in="form" data-f="v" placeholder="45 min, 8 km, 6 × 400 m…"><button class="btn pri wide" style="margin-top:10px;--c:var(--co)" data-a="planPut" data-t="cardio">Ajouter ${esc(f.k.toLowerCase())}</button>`:''}
 <div class="h3">Autre activité</div><div class="list"><button class="li" style="--c:var(--ba)" data-a="planPut" data-t="basket"><span class="dot"></span><span class="grow"><b>Basket</b></span></button>${ACTS.slice(0,6).map(a=>`<button class="li" style="--c:var(--ba)" data-a="planPut" data-t="autre" data-n="${a}"><span class="dot"></span><span class="grow"><b>${a}</b></span></button>`).join('')}</div>
 <div class="h3">Récupération</div><div class="list"><button class="li" style="--c:var(--sl)" data-a="planPut" data-t="repos"><span class="dot"></span><span class="grow"><b>Repos</b></span></button></div>`}
function shPlanIt(){const f=FORM,it=planOf(f.d)[f.i];if(!it)return '';return `<h2>${esc(itLabel(it))}</h2><p class="muted">${dayLabel(f.d)}</p>${it.t!=='repos'?`<button class="btn pri wide" style="--c:${PCOL[it.t]}" data-a="planGo" data-d="${f.d}" data-i="${f.i}">Lancer maintenant</button>`:''}<button class="btn wide dang" style="margin-top:10px" data-a="planDel">Retirer du planning</button>`}
function shProg(){const p=PE;return `<h2>${p.id?'Modifier le programme':'Nouveau programme'}</h2><label class="f">Nom</label><input value="${esc(p.name||'')}" data-in="peName" placeholder="Haut du corps maison">
 <div class="h3">Exercices</div>${p.exos.map((x,i)=>{const e=EX[x.ex];if(!e)return '';const L=e.kind==='L';return `<div class="excard" style="padding:10px"><div class="exh"><span class="thumb">${figSVG(x.ex,'thumb')}</span><div class="grow"><b>${esc(L?lvName(e.lf,x.lv):e.n)}</b><span class="pill">${esc(GROUPS[e.g])}</span></div><button class="btn sm ghost" data-a="peDel" data-i="${i}" aria-label="Retirer">✕</button></div><div class="g3">${peStep(i,'n','Séries',1)}${peStep(i,'reps',e.kind==='t'||(L&&lvUnit(e.lf,x.lv)==='s')?'Secondes':'Reps',e.kind==='t'?5:1)}${L?peStep(i,'lv','Niveau',1):e.kind==='c'?peStep(i,'kg','Kg',e.eq==='haltere'?1:2.5):'<span></span>'}</div></div>`}).join('')||'<p class="tiny">Aucun exercice pour l’instant.</p>'}
 <button class="btn wide" data-a="peAdd">+ Ajouter un exercice</button><button class="btn pri wide" style="margin-top:12px;--c:var(--mu)" data-a="peSave">Enregistrer le programme</button>${p.id?'<button class="btn wide dang" style="margin-top:8px" data-a="peRemove">Supprimer le programme</button>':''}`}
function peStep(i,f,l,st){return `<div><label class="f" style="margin:4px 0">${l}</label><div class="stepper"><button data-a="pst" data-i="${i}" data-f="${f}" data-d="${-st}" aria-label="moins">−</button><input inputmode="decimal" value="${frIn(PE.exos[i][f]||0)}" data-in="pe" data-i="${i}" data-f="${f}"><button data-a="pst" data-i="${i}" data-f="${f}" data-d="${st}" aria-label="plus">+</button></div></div>`}
function progToPE(p){return {id:p.id,name:p.name,exos:p.exos.filter(x=>EX[x.ex]).map(x=>{const s0=x.sets[0]||{};return {ex:x.ex,n:x.sets.length||3,reps:s0.reps||10,kg:s0.kg||0,lv:s0.lv||(EX[x.ex].kind==='L'?lvlOf(EX[x.ex].lf):undefined)}})}}

/* ---------- feuilles ---------- */
let FULLNEXT=false;
function sheet(fn){const wf=!!(SH&&SH.full);if(SH){NAV.push({r:SH.r,form:SH.form,k:navKey(SH.r,SH.form),full:SH.full});const k=navKey(fn,FORM);const i=NAV.findIndex(x=>x.k===k);if(i>=0)NAV=NAV.slice(0,i)}else NAV=[];SH={r:fn,form:FORM,full:FULLNEXT||wf};FULLNEXT=false;drawSheet();$('#scrim').classList.add('on');$('#sheet').classList.add('on')}
function drawSheet(){if(!SH)return;const el=$('#sheet'),st=el.scrollTop;el.classList.toggle('anim',SANIM);if(SANIM){SANIM=false;clearTimeout(window.__san);window.__san=setTimeout(()=>el.classList.remove('anim'),1200)}SH.form=FORM;el.classList.toggle('full',!!SH.full);$('#scrim').classList.toggle('full',!!SH.full);el.innerHTML='<div class="sheethead"><span class="nbs">'+(NAV.length||SH.full?`<button class="icobtn" data-a="back" aria-label="Retour">${NAVI.back}</button>`:'')+(NAV.length>=2?`<button class="icobtn" data-a="home" aria-label="Accueil">${NAVI.home}</button>`:'')+'</span><div class="grab"></div>'+(NAV.length?'<button class="x" data-a="back" aria-label="Retour">✕</button>':'<button class="x" data-a="closeSheet" aria-label="Fermer">✕</button>')+'</div>'+SH.r();el.scrollTop=st}
function closeSheet(){if(typeof VOICE!=='undefined'&&VOICE)voiceStop();SH=null;NAV=[];EDSL=null;QDAY=null;$('#scrim').classList.remove('on');$('#sheet').classList.remove('on');render()}
let toastT;function toast(msg,act){const t=$('#toast');t.innerHTML=esc(msg)+(act?`<button data-a="${act}">Annuler</button>`:'');t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3200)}

/* ---------- actions ---------- */
const A={
tab:d=>{ANIM=true;if(d.v!==TAB){if(d.v==='semaine')TABH=[];else TABH.push(TAB)}TAB=d.v;window.scrollTo(0,0);render()},
sport:d=>{SANIM=true;FORM={s:d.s};sheet(()=>shSport(FORM.s))},
q:d=>{const m=findM(d.id);const i=d.slot!=null?+d.slot:null;const k=d.id+(i!=null?'#'+i:'');const raw=d.amt!=null?num(d.amt):(QTY[k]!=null&&QTY[k]!==''?num(QTY[k]):qtyDef(m,i));if(d.amt==null)delete QTY[k];if(!raw)return;let n=raw*num(d.sign);let ex=null,u=unitOf(m),xs=null;if(isG(m)){const x=slotX(d.id.slice(2),i||0);xs=x;ex=x.id;u=x.u==='s'?'s':'reps';n=r1(n*x.per);if(n<0){const dn=exPtsWeek(W(),x.id);if(dn<=0)return;n=Math.max(n,-r1(dn))}}else if(n<0){const pv=W().progress[d.id]||0;if(pv<=0)return;n=Math.max(n,-pv)}const qd=qday(),qk=wkey(pdate(qd)),qt=qd===realToday()?Date.now():pdate(qd).getTime()+12*36e5;buzz(15);if(xs&&n>0)qRestLater(xs.e);credit(d.id,n,qk);W(qk).quick.push(xs?{t:qt,id:d.id,a:n,ex,reps:raw*num(d.sign),lv:xs.lv,kg:xs.kg}:{t:qt,id:d.id,a:n,ex});lastQuick={id:d.id,a:n,k:qk};touch(qk);drawSheet();toast((n>0?'+':'−')+fr(Math.abs(raw),1)+' '+u+(isG(m)?' · '+(n>0?'+':'')+fr(n,0)+' pts':''),'undoQ')},
mexPick:d=>{const back=FORM.s;FORM={g:d.g,i:+(d.i||0),back,pf:SLOTP[d.g][+(d.i||0)]};sheet(shMex)},
mexPf:d=>{FORM.pf=d.v||null;drawSheet()},
mexSel:d=>{const e=EX[d.ex];FORM.ex=d.ex;FORM.lv=e.kind==='L'?lvlOf(e.lf):undefined;FORM.kg=e.kind==='c'?((S.core.last[d.ex]&&S.core.last[d.ex].kg)||defKg(e)):0;drawSheet()},
mexLv:d=>{FORM.lv=+d.v;drawSheet()},
mexBack:()=>{FORM.ex=null;drawSheet()},
mexNew:()=>{const g=FORM.g,i=FORM.i||0,back=FORM.back;FORM={name:'',g,kind:'p',kd:5,pick:id=>{slots(g)[i]={ex:id};touch('core');FORM={s:back||'muscu',g};sheet(()=>shSport(FORM.s))}};sheet(shExNew)},
mexSave:()=>{const f=FORM,e=EX[f.ex];slots(f.g)[f.i||0]={ex:f.ex,lv:f.lv,kg:f.kg};if(e.kind==='L'){S.core.lvl=S.core.lvl||{};S.core.lvl[e.lf]=f.lv}touch('core');if(NAV.length){A.back();return}const s=f.back||'muscu';FORM={s,g:f.g};sheet(()=>shSport(FORM.s))},
undoQ:()=>{if(!lastQuick)return;credit(lastQuick.id,-lastQuick.a);const w=W();w.quick.pop();lastQuick=null;touch(curKey());$('#toast').classList.remove('on');if(SH)drawSheet();else render()},
eqc:d=>{S.core.eqc=d.v||null;touch('core');drawSheet()},
lieu:d=>{S.core.lieu=d.v;touch('core');drawSheet()},
exInfo:d=>{const prev=SH?{r:SH.r,form:FORM}:null;FORM={ex:d.ex,prev};sheet(shExInfo)},
var:d=>{const back=FORM.s,backg=FORM.g;FORM={mid:d.id,back,backg,reps:10,kg:0,eq:0};sheet(shVar);setTimeout(()=>{const i=document.querySelector('#sheet input[data-f=q]');if(i)try{i.focus()}catch(e){}},260)},
varPick:d=>{const e=EX[d.ex];FORM.ex=d.ex;const l=S.core.last[d.ex];FORM.lv=e.kind==='L'?lvlOf(e.lf):undefined;FORM.reps=l&&l.reps?l.reps:(e.kind==='t'||(e.kind==='L'&&lvUnit(e.lf,FORM.lv)==='s'))?30:10;FORM.kg=l&&l.kg?l.kg:defKg(e);FORM.eq=ptsOf(e,FORM.reps,FORM.kg,FORM.lv);drawSheet()},
varLv:d=>{FORM.lv=+d.v;FORM.eq=ptsOf(EX[FORM.ex],FORM.reps,FORM.kg,FORM.lv);drawSheet()},
varBack:()=>{FORM.ex=null;drawSheet()},
varAdd:()=>{const f=FORM;credit(f.mid,f.eq||0);W().quick.push({t:qT(),id:f.mid,a:f.eq,ex:f.ex,reps:f.reps,kg:f.kg,lv:f.lv});S.core.last[f.ex]={kg:f.kg,reps:f.reps};const ve=EX[f.ex];if(ve&&ve.kind==='L'&&f.lv>lvlOf(ve.lf)){S.core.lvl=S.core.lvl||{};S.core.lvl[ve.lf]=f.lv}lastQuick={id:f.mid,a:f.eq};touch(curKey(),'core');const s=f.back||'muscu';FORM={s,g:f.backg};sheet(()=>shSport(FORM.s));toast('Variante ajoutée : +'+fr(f.eq,1),'undoQ')},
tgt:d=>{const back=FORM.s,backg=FORM.g;const m=findM(d.id);const per=1;FORM={mid:d.id,back,backg,per,t:Math.round(W().targets[d.id]/per)};sheet(shTgt)},
tgtSave:()=>{const m=findM(FORM.mid),t=Math.max(1,Math.round((FORM.t||1)*(FORM.per||1)));W().targets[m.id]=t;m.level=t;touch(curKey(),'core');const s=FORM.back,g=FORM.backg;FORM={s,g};sheet(()=>shSport(FORM.s))},
st:(d,b)=>{const inp=b.parentElement.querySelector('input');if(d.t==='set'){const s=LIVE.exos[d.i].sets[d.j];const e=EX[LIVE.exos[d.i].ex]||{};const cur=d.f==='lv'?(s.lv||lvlOf(e.lf)):(s[d.f]||0);const nv=Math.max(0,r1(cur+num(d.d)));setVal(+d.i,+d.j,d.f,nv);if(d.f==='lv'){render();return}inp.value=d.f==='kg'&&!nv&&e.kind==='p'?'PDC':frIn(nv)}
 else{FORM[d.f]=Math.max(0,r1((FORM[d.f]||0)+num(d.d)));inp.value=frIn(FORM[d.f]);liveForm(d.f)}},
start:()=>{if(LIVE){TAB='live';render();return}sheet(shStart)},
startSport:d=>{if(d.s==='muscu')sheet(shStart);else if(d.s==='course')A.runNew();else A.bkNew()},
liveNew:d=>{newLive(d.m,d.id);closeSheet();TAB='live';render();clearInterval(liveI);liveI=setInterval(tickLive,1000)},
exAdd:()=>exPicker(id=>{LIVE.exos.push({ex:id,sets:[defSet(id),defSet(id),defSet(id)]});liveSave()},'Ajouter un exercice'),
exRep:d=>{const i=+d.i,g=(EX[LIVE.exos[i].ex]||{}).g;exPicker(id=>{const x=LIVE.exos[i],e0=EX[x.ex],e1=EX[id];x.sets.forEach(s=>{if(s.done){credit('g:'+e0.g,-(s.eq||0));s.eq=setEq(e1,s);credit('g:'+e1.g,s.eq)}});if(!x.sets.some(s=>s.done)){const ds=defSet(id);x.sets.forEach(s=>{s.kg=ds.kg;s.reps=ds.reps})}x.ex=id;liveSave();touch(curKey())},'Variante · '+(GROUPS[g]||''),g)},
pick:d=>{const fn=FORM.pick;closeSheet();fn(d.ex);render()},
exNew:()=>{const pick=FORM.pick;FORM={name:FORM.q||'',g:FORM.group||'dos',kind:'p',kd:5,pick};sheet(shExNew)},
exNewSave:()=>{const f=FORM;if(!f.name||!f.name.trim()){toast('Nom de l’exercice manquant');return}const base=f.kind==='c'?.4:1;const e={id:'x-'+uid(),n:f.name.trim(),g:f.g,kind:f.kind,k:Math.round(base*KD[f.kd||5]*1000)/1000||base};S.core.customEx.push(e);EX=EXM();touch('core');const fn=f.pick;closeSheet();fn(e.id);render()},
exDel:d=>{const x=LIVE.exos[+d.i],e=EX[x.ex];x.sets.forEach(s=>{if(s.done)credit('g:'+e.g,-(s.eq||0))});LIVE.exos.splice(+d.i,1);liveSave();touch(curKey());render()},
setOk:d=>{const x=LIVE.exos[+d.i],s=x.sets[+d.j],e=EX[x.ex];if(!s.done){s.done=true;buzz(25);s.eq=setEq(e,s);credit('g:'+e.g,s.eq);restStart(restFor(e));if(x.rm0===undefined){const m=(S.core.max||{})[x.ex];x.rm0=m?{v:m.v}:null}afterSet(x.ex,e,s);if(x.sets.every(z=>z.done)){const nm=nearRM(x.ex,x.sets,x.rm0);x.near=nm||'';if(nm)setTimeout(()=>nearShow(nm),400)}}else{credit('g:'+e.g,-(s.eq||0));s.done=false;s.rpe=null;s.eq=0}liveSave();touch(curKey());render()},
rpe:d=>{LIVE.exos[+d.i].sets[+d.j].rpe=+d.v;liveSave();render()},
rpeClr:d=>{const z=LIVE.exos[+d.i].sets[+d.j];z.rpe=null;z.rir=null;liveSave();render()},
rir:d=>{const v=+d.v;LIVE.exos[+d.i].sets[+d.j].rir=v;liveSave();if(REST&&!REST.done&&RIRADJ[v]){REST.end+=RIRADJ[v]*1000;REST.total=Math.max(15,REST.total+RIRADJ[v]);restTick();toast('Repos ajusté au RIR : '+fmtDur(Math.max(0,(REST.end-Date.now())/1000)))}render()},
setAdd:d=>{const x=LIVE.exos[+d.i],l=x.sets[x.sets.length-1]||defSet(x.ex);x.sets.push({kg:l.kg,reps:l.reps,done:false,rpe:null});liveSave();render()},
setDel:d=>{const x=LIVE.exos[+d.i],s=x.sets.pop();if(s&&s.done){credit('g:'+EX[x.ex].g,-(s.eq||0));touch(curKey())}liveSave();render()},
liveEnd:()=>{FORM={comment:'',prog:''};sheet(shLiveEnd)},
liveSave:()=>{const L=LIVE,f=FORM,credits={};const exos=L.exos.map(x=>({ex:x.ex,name:(EX[x.ex]||{}).n,sets:x.sets.filter(s=>s.done).map(s=>{const k='g:'+EX[x.ex].g;credits[k]=r1((credits[k]||0)+(s.eq||0));return {kg:s.kg,lv:s.lv,reps:s.reps,rpe:s.rpe,rir:s.rir,eq:s.eq}})})).filter(x=>x.sets.length);
 exos.forEach(x=>{const l=x.sets[x.sets.length-1];S.core.last[x.ex]={kg:l.kg,reps:l.reps}});
 if(f.prog&&f.prog.trim())S.core.programs.push({id:uid(),name:f.prog.trim(),exos:L.exos.map(x=>({ex:x.ex,sets:x.sets.map(s=>({kg:s.kg,lv:s.lv,reps:s.reps}))}))});
 const d=dstr(new Date(L.start)),k=wkey(new Date(L.start));const w=W(k);
 const dur=Math.max(1,Math.round((Date.now()-L.start)/60000));credits['g:temps']=dur;credit('g:temps',dur,k);w.sessions.push({id:uid(),sport:'muscu',d,t:L.start,dur,lieu:S.core.lieu,exos,comment:f.comment||'',tags:(f.tags||[]).slice(),credits});
 const grs=[...new Set(exos.map(x=>(EX[x.ex]||{}).g).filter(Boolean))];LIVE=null;liveSave();clearInterval(liveI);restStop();touch(k,'core');TAB='semaine';if(BIGM)A.bigm();closeSheet();toast('Séance enregistrée');if(grs.length){FORM={groups:grs,done:{}};sheet(shStretch)}},
liveCancel:()=>confirmBox('Annuler la séance ?','Les séries validées seront retirées de mes missions.','Annuler la séance',()=>{LIVE.exos.forEach(x=>x.sets.forEach(s=>{if(s.done)credit('g:'+EX[x.ex].g,-(s.eq||0))}));LIVE=null;liveSave();clearInterval(liveI);restStop();touch(curKey());TAB='semaine'}),
confirmYes:()=>{const fn=FORM.fn;if(NAV.length){const p=NAV.pop();FORM=p.form;SH={r:p.r,form:p.form};fn&&fn();if(SH)drawSheet();render();return}closeSheet();fn&&fn();render()},
restAdd:d=>{if(REST){REST.end+=num(d.d)*1000;REST.total=Math.max(REST.total,(REST.end-Date.now())/1000);if(num(d.d)>0)REST.done=false;$('#rest').classList.remove('end')}},
restStop:()=>restStop(),
runNew:()=>{FORM={km:'',dur:'',rpe:5,d:today(),test:'',comment:''};sheet(shRun)},
fset:d=>{FORM[d.k]=d.v;drawSheet()},
runSave:()=>{const f=FORM,km=num(f.km),sec=parseDur(f.dur);if(!km){toast('Distance manquante');return}const cp=cardioPts({km,sec,hr:num(f.hr),zmin:f.zmin,rpe:f.rpe});
 saveSession({id:uid(),sport:'course',d:f.d||today(),t:Date.now(),km,sec,rpe:f.rpe,hr:num(f.hr)||null,zmin:f.zmin||null,pts:cp.pts,how:cp.how,comment:f.comment||'',test:f.test||null,dur:Math.round(sec/60),pain:f.pain||null},{'c:km':r1(km),'c:pts':cp.pts});
 if(f.pain){const pv=Math.max(...Object.values(f.pain).filter(v=>v!=null),0);S.core.injuries.filter(x=>!x.healed&&LOWLEG.test(x.zone)).forEach(x=>{(x.hist=x.hist||[]).push({d:f.d||today(),i:pv});x.i=pv});touch('core')}
 if(f.test&&sec){(S.core.tests[f.test]=S.core.tests[f.test]||[]).push({d:f.d||today(),v:sec});touch('core')}
 done();toast((f.test?'Sortie et chrono enregistrés':'Sortie enregistrée')+' · '+cp.pts+' pts')},
bkNew:()=>{FORM={type:'Entraînement',dur:90,drib:0,rpe:6,series:[],zone:'3pts',cond:'libre',made:0,att:10,comment:''};sheet(shBk)},
bkAdd:()=>{const f=FORM;if(!f.att){toast('Nombre de tirs tentés manquant');return}f.series.push({zone:f.zone,cond:CONDZ.includes(f.zone)?f.cond:null,made:Math.min(f.made,f.att),att:f.att});f.made=0;drawSheet()},
bkDel:d=>{FORM.series.splice(+d.i,1);drawSheet()},
bkSave:()=>{const f=FORM,c={'b:temps':f.dur||0,'b:pts':Math.round((f.dur||0)*clamp((f.rpe||6)/2,1,5))};f.series.forEach(x=>{const id=x.zone==='3pts'?'b:3pts':x.zone==='mi'?'b:mi':x.zone==='lf'?'b:lf':'b:fin';c[id]=(c[id]||0)+x.att});
 saveSession({id:uid(),sport:'basket',d:today(),t:Date.now(),type:f.type,dur:f.dur||0,drib:f.drib||0,rpe:f.rpe,series:f.series,comment:f.comment||''},c);done();toast('Séance basket enregistrée')},
actNew:()=>sheet(shAct),
mobNew:()=>{FORM={items:[],dur:15,fac:1};sheet(shMob)},
mobTog:d=>{const a=FORM.items;const i=a.indexOf(d.n);if(i>=0)a.splice(i,1);else a.push(d.n);drawSheet()},
mobSave:()=>{const f=FORM;if(!f.dur){toast('Temps de pratique manquant');return}const pts=Math.round(f.dur*(f.fac||1));saveSession({id:uid(),sport:'autre',name:'Souplesse et mobilité',d:today(),t:Date.now(),dur:f.dur,fac:f.fac||1,pts,items:f.items.slice(),comment:''},{'b:temps':f.dur,'b:pts':pts});done();toast('Mobilité enregistrée · '+pts+' pts')},
otherNew:d=>{const n=d&&d.n||'';FORM={name:n,preset:!!n,dur:60,fac:actFac(n),comment:''};sheet(shOther)},
fsetN:d=>{FORM[d.k]=num(d.v);drawSheet()},
otherSave:()=>{const f=FORM;if(!f.dur){toast('Temps de pratique manquant');return}saveSession({id:uid(),sport:'autre',name:(f.name||'').trim()||'Autre activité',d:today(),t:Date.now(),dur:f.dur||0,fac:f.fac||2,pts:Math.round((f.dur||0)*(f.fac||2)),comment:f.comment||''},{'b:temps':f.dur||0,'b:pts':Math.round((f.dur||0)*(f.fac||2))});done();toast('Activité enregistrée · '+Math.round((f.dur||0)*(f.fac||2))+' pts')},
sess:d=>{const w=S.weeks[d.w]||W();const s=(w.sessions||[]).find(x=>x.id===d.id);if(!s)return;FORM={s};sheet(shSess)},
sessDel:()=>{const s=FORM.s;confirmBox('Supprimer cette séance ?','Ce qu’elle avait ajouté aux missions sera retiré.','Supprimer',()=>{const k=wkey(pdate(s.d)),w=W(k);Object.entries(s.credits||{}).forEach(([id,a])=>credit(id,-a,k));w.sessions=w.sessions.filter(x=>x.id!==s.id);touch(k)})},
calSel:d=>{if(d.d>realToday()){toast('Ce jour n’est pas encore arrivé');return}VDAY=d.d===realToday()?null:d.d;NDAY=null;TAB='semaine';render();window.scrollTo(0,0);toast(VDAY?'Je modifie le '+dayLabel(VDAY):'Retour à aujourd’hui')},
setLvl:d=>{const e=EX[FORM.ex];S.core.lvl=S.core.lvl||{};S.core.lvl[e.lf]=+d.v;touch('core');drawSheet();toast('Niveau actuel : '+lvName(e.lf,+d.v))},
lvAdj:d=>{const e=EX[FORM.ex],L=+d.v;S.core.ladj=S.core.ladj||{};const a=S.core.ladj[e.lf]=S.core.ladj[e.lf]||{};a[L]=Math.round(clamp((a[L]||1)*num(d.d),.4,2.5)*100)/100;touch('core');drawSheet()},
pes:d=>{PES=Math.max(20,r1((PES||BW())+num(d.d)));if(SH)drawSheet();else render()},
pesSave:()=>{const td=today(),ms=S.core.measures;const l=ms[ms.length-1];if(l&&l.d===td)l.poids=PES;else ms.push({d:td,poids:PES});S.core.profile.poids=PES;touch('core');toast('Pesée enregistrée : '+fr(PES,1)+' kg');if(SH&&SH.r===shPesee)closeSheet();else render()},
peseeNew:()=>{PES=null;sheet(shPesee)},
calOpen:()=>sheet(shCal),
mesOpen:d=>{const [l]=mesLast(d.k);FORM={k:d.k,v:l?l[d.k]:(d.k==='poids'?BW():0)};sheet(shMes)},
mesStep:(d,b)=>{FORM.v=Math.max(0,r1((num(FORM.v)||0)+num(d.d)));const i=b.parentElement.querySelector('input');if(i)i.value=frIn(FORM.v)},
mesSave:()=>{const k=FORM.k,v=num(FORM.v);if(!v){toast('Valeur manquante');return}const td=today(),ms=S.core.measures;const l=ms[ms.length-1];if(l&&l.d===td)l[k]=v;else{const e={d:td};e[k]=v;ms.push(e)}if(k==='poids')S.core.profile.poids=v;touch('core');closeSheet();toast('Mesure enregistrée')},
syncInfo:()=>{if(window.PALIER_AUTH){A.gear();return}toast(SYNC==='ok'?'Sauvegardé sur mon compte : rien n’est perdu si je change de téléphone.':SYNC==='err'?'Erreur de sauvegarde : les données restent sur ce téléphone, nouvel essai automatique.':'Données gardées sur ce téléphone (sauvegarde en ligne indisponible ici).')},
fbShow:()=>{FB.show=!FB.show;render()},
grpOpen:d=>{FORM={s:'muscu',g:d.g};sheet(()=>shSport(FORM.s))},
grpBack:()=>A.back(),
qDel:d=>{const w=W(),q=w.quick[+d.i];if(!q)return;const keep=FORM;confirmBox('Supprimer cet ajout ?',(q.a>0?'+':'')+fr(q.a,1)+' sera retiré de la mission.','Supprimer',()=>{credit(q.id,-q.a);w.quick.splice(+d.i,1);touch(curKey());FORM=keep;sheet(()=>shSport(keep.s||sportOfM(q.id)))})},
sessTrash:d=>{const w=S.weeks[d.w]||W();const se=(w.sessions||[]).find(x=>x.id===d.id);if(!se)return;const keep=SH?{r:SH.r,form:FORM}:null;confirmBox('Supprimer cette séance ?',sLabel(se)+' du '+dayLabel(se.d)+' : ce qu’elle avait ajouté aux missions sera retiré.','Supprimer',()=>{const k=wkey(pdate(se.d)),ww=W(k);Object.entries(se.credits||{}).forEach(([id,a])=>credit(id,-a,k));ww.sessions=ww.sessions.filter(x=>x.id!==se.id);touch(k);if(keep&&keep.r!==shConfirm){FORM=keep.form;sheet(keep.r)}})},
catReset:d=>{const sp=d.s,w=W(),k=curKey();confirmBox('Remettre la semaine à zéro ?','Tous les ajouts rapides et les séances '+SPORT[sp].n.toLowerCase()+' de cette semaine seront supprimés. Les objectifs restent.','Tout remettre à zéro',()=>{w.quick=(w.quick||[]).filter(q=>sportOfM(q.id)!==sp);w.sessions=(w.sessions||[]).filter(x=>sp==='basket'?!(x.sport==='basket'||x.sport==='autre'):x.sport!==sp);S.core.missions[sp].forEach(m=>w.progress[m.id]=0);touch(k);toast('Semaine '+SPORT[sp].n.toLowerCase()+' remise à zéro')})},
cardNew:d=>{if(d.k==='course'){A.runNew();return}const n=(CARDIO.find(c=>c[1]===d.k)||['Cardio'])[0];FORM={k:n,dur:30,km:'',hr:'',rpe:5,d:today(),comment:''};sheet(shCardio)},
cardSave:()=>{const f=FORM;if(!f.dur){toast('Durée manquante');return}const cp=cardioPts({sec:f.dur*60,hr:num(f.hr),rpe:f.rpe});saveSession({id:uid(),sport:'course',type:f.k,d:f.d||today(),t:Date.now(),km:num(f.km),sec:f.dur*60,dur:f.dur,rpe:f.rpe,hr:num(f.hr)||null,pts:cp.pts,how:cp.how,comment:f.comment||''},{'c:pts':cp.pts});done();toast(f.k+' enregistré · '+cp.pts+' pts')},
calEx:d=>{const e=EX[d.ex],c=(S.core.cal||{})[d.ex]||{};FORM={ex:d.ex,lv:e.kind==='L'?lvlOf(e.lf):undefined,kg:e.kind==='c'?((S.core.last[d.ex]&&S.core.last[d.ex].kg)||defKg(e)):0,reps:8,max:e.kind==='L'?(c[lvlOf(e.lf)]||20):(c.max||20)};sheet(shCalEx)},
calSave:()=>{const f=FORM,e=EX[f.ex];S.core.cal=S.core.cal||{};
 if(e.kind==='L'){if(!f.max){toast('Max manquant');return}const c=S.core.cal[f.ex]=S.core.cal[f.ex]||{};c[f.lv]=Math.round(f.max)}
 else if(e.kind==='c'){if(!f.kg||!f.reps){toast('Charge et reps manquantes');return}const o=orm1(f.kg,f.reps);S.core.cal[f.ex]={rm10:r1(o*.75),kg:f.kg,reps:f.reps,d:today()};S.core.max=S.core.max||{};if(!S.core.max[f.ex]||o>S.core.max[f.ex].v)S.core.max[f.ex]={v:r1(o),d:today()}}
 else{if(!f.max){toast('Max manquant');return}S.core.cal[f.ex]={max:Math.round(f.max),d:today()}}
 touch('core');sheet(shCal);toast('Test enregistré : 100 pts recalibrés')},
calCopy:()=>{const t=calText();try{navigator.clipboard.writeText(t).then(()=>toast('Tests copiés : colle-les dans le chat'),()=>{FORM={txt:t};sheet(()=>`<h2>Mes tests</h2><textarea style="min-height:200px">${esc(FORM.txt)}</textarea><p class="tiny">Sélectionne et copie le texte.</p>`)})}catch(e){FORM={txt:t};sheet(()=>`<h2>Mes tests</h2><textarea style="min-height:200px">${esc(FORM.txt)}</textarea>`)}},
ptab:d=>{PTAB=d.v;render()},
pwk:d=>{PWK=clamp(PWK+num(d.d),-4,8);render()},
planAdd:d=>{FORM={d:d.d};sheet(shPlanAdd)},
planPut:d=>{const f=FORM;S.core.plan=S.core.plan||{};const it={t:d.t};if(d.t==='prog')it.id=d.id;if(d.t==='cardio'){it.k=f.k;it.v=(f.v||'').trim()}if(d.t==='autre')it.n=d.n;(S.core.plan[f.d]=S.core.plan[f.d]||[]).push(it);touch('core');closeSheet();toast('Ajouté au planning')},
planIt:d=>{FORM={d:d.d,i:+d.i};sheet(shPlanIt)},
planDel:()=>{const a=S.core.plan[FORM.d];a.splice(FORM.i,1);if(!a.length)delete S.core.plan[FORM.d];touch('core');closeSheet()},
planGo:d=>{const it=planOf(d.d)[+d.i];if(!it)return;if(SH)closeSheet();
 if(it.t==='prog'||it.t==='missions'){if(LIVE){TAB='live';render();toast('Une séance est déjà en cours');return}newLive(it.t==='prog'?'prog':'missions',it.id);TAB='live';render();clearInterval(liveI);liveI=setInterval(tickLive,1000);return}
 if(it.t==='cardio'){A.runNew();FORM.comment=it.k+(it.v?' · '+it.v:'');FORM.test=it.k==='Test chrono'?'5k':'';drawSheet();return}
 if(it.t==='basket'){A.bkNew();return}if(it.t==='autre'){A.otherNew({n:it.n});return}},
progNew:()=>{PE={name:'',exos:[]};sheet(shProg)},
progEdit:d=>{const p=S.core.programs.find(x=>x.id===d.id);if(!p)return;PE=progToPE(p);sheet(shProg)},
progRun:d=>{if(LIVE){TAB='live';render();return}newLive('prog',d.id);TAB='live';render();clearInterval(liveI);liveI=setInterval(tickLive,1000)},
pst:(d,b)=>{const x=PE.exos[+d.i],e=EX[x.ex];let v=r1((x[d.f]||0)+num(d.d));if(d.f==='lv')v=clamp(v,LVF[e.lf].min||1,8);if(d.f==='n')v=clamp(v,1,10);x[d.f]=Math.max(0,v);if(d.f==='lv')drawSheet();else b.parentElement.querySelector('input').value=frIn(x[d.f])},
peAdd:()=>{const keep=PE;exPicker(id=>{PE=keep;const e=EX[id],ds=defSet(id);PE.exos.push({ex:id,n:3,reps:ds.reps,kg:ds.kg,lv:ds.lv});sheet(shProg)},'Ajouter au programme')},
peDel:d=>{PE.exos.splice(+d.i,1);drawSheet()},
peSave:()=>{const p=PE;if(!p.name||!p.name.trim()){toast('Nom du programme manquant');return}if(!p.exos.length){toast('Ajoute au moins un exercice');return}
 const prog={id:p.id||uid(),name:p.name.trim(),exos:p.exos.map(x=>({ex:x.ex,sets:Array.from({length:Math.max(1,Math.round(x.n||1))},()=>({kg:x.kg||0,lv:x.lv,reps:x.reps||0}))}))};
 S.core.programs=S.core.programs||[];const i=S.core.programs.findIndex(x=>x.id===prog.id);if(i>=0)S.core.programs[i]=prog;else S.core.programs.push(prog);PE=null;touch('core');closeSheet();toast('Programme enregistré')},
peRemove:()=>{const id=PE.id;confirmBox('Supprimer ce programme ?','Il disparaîtra aussi du planning.','Supprimer',()=>{S.core.programs=S.core.programs.filter(x=>x.id!==id);Object.keys(S.core.plan||{}).forEach(d=>{S.core.plan[d]=S.core.plan[d].filter(it=>!(it.t==='prog'&&it.id===id));if(!S.core.plan[d].length)delete S.core.plan[d]});PE=null;touch('core')})},
exImgDel:()=>{if(S.core.exImg){delete S.core.exImg[FORM.ex];touch('core')}drawSheet()},
tileOpen:d=>{OPN=OPN===d.v?null:d.v;render()},
sessToggle:()=>{SESS_OPEN=!SESS_OPEN;render()},
fdEdit:()=>{const e=dayOf('food',today());FD={...(e||{}),d:today(),edit:true};render()},
fdSave:()=>{if(!num(FD.kcal)){toast('Calories manquantes');return}const td=today(),k=curKey(),w=W(k);w.food=w.food||{};w.food[td]={kcal:num(FD.kcal),gluc:num(FD.gluc),prot:num(FD.prot),lip:num(FD.lip)};FD=null;touch(k);render();toast('Alimentation enregistrée')},
mdEdit:()=>{const e=dayOf('mind',today());MD={...(e||{}),d:today(),edit:true};render()},
mdc:d=>{MD[d.k]=+d.v;render()},
mdSave:()=>{if(!MINDQ.concat(RECQ).every(([k])=>MD[k])){toast('Toutes les questions sont à remplir');return}const td=today(),k=curKey(),w=W(k);w.mind=w.mind||{};const e={};MINDQ.concat(RECQ).forEach(([q])=>e[q]=MD[q]);w.mind[td]=e;MD=null;touch(k);render();toast('Mental enregistré : '+mindScore(e)+'/100')},
calMove:d=>{let m=CAL.m+num(d.d),y=CAL.y;if(m<0){m=11;y--}if(m>11){m=0;y++}CAL.m=m;CAL.y=y;render()},
fb:d=>{FB.ans[d.id]=FB.ans[d.id]===d.v?undefined:d.v;render()},
fbOpen:d=>{FB.open[d.id]=!FB.open[d.id];render()},
fbSave:()=>{const pw=S.weeks[FB.key],w=W();const F={f:1.12,b:1,d:.88},Pf=[0,1.25,1.12,1,.9,.8];
 Object.entries(FB.ans).forEach(([id,a])=>{if(!a)return;const m=findM(id);if(!m)return;m.level*=a[0]==='p'?Pf[+a.slice(1)]:F[a];w.targets[id]=Math.max(1,Math.round(m.level))});
 pw.fb={...FB.ans,done:1};FB=null;touch(pw.key,curKey(),'core');render();toast('Missions ajustées')},
fbSkip:()=>{const pw=S.weeks[FB.key];pw.fb={skip:1};FB=null;touch(pw.key);render()},
injDay:d=>{const x=S.core.injuries.find(z=>z.id===d.id);const v=+d.v;x.i=v;x.day=v;x.lastCheck=today();x.hist.push({d:today(),i:v,day:v});touch('core');render();toast(ZN[x.zone]+' : '+v+'/10 noté')},
injGone:d=>{const x=S.core.injuries.find(z=>z.id===d.id);confirmBox('Blessure disparue ?',(ZN[x.zone]||'')+' : plus aucune douleur, même en début de pratique ?','Oui, disparue',()=>{x.healed=today();x.i=0;x.hist.push({d:today(),i:0,day:0});touch('core');toast('Bien joué, blessure close')})},
injChk:d=>{const x=S.core.injuries.find(z=>z.id===d.id);const v=num(d.v);if(x.deb==null&&x.pen==null&&x.rep==null){x.deb=x.i}CTX.forEach(([k])=>{if(x[k]!=null)x[k]=clamp(x[k]+v,0,10)});x.i=injMax(x);x.lastCheck=today();x.hist.push({d:today(),i:x.i,deb:x.deb,pen:x.pen,rep:x.rep});if(x.i===0){x.healed=today();toast(ZN[x.zone]+' : marquée guérie')}touch('core');render()},
inj:d=>{const x=S.core.injuries.find(z=>z.zone===d.z&&!z.healed);FORM=x?{...x,hist:x.hist.slice()}:{zone:d.z,i:3,deb:3,pen:2,rep:null,type:'Tendineuse',note:''};if(x&&x.deb==null&&x.pen==null&&x.rep==null)FORM.deb=x.i;sheet(shInj)},
injCtx:d=>{FORM[d.k]=FORM[d.k]==null?2:null;drawSheet()},
injSave:()=>{const f=FORM,td=today();f.i=injMax(f);let x=f.id&&S.core.injuries.find(z=>z.id===f.id);const h={d:td,i:f.i,deb:f.deb,pen:f.pen,rep:f.rep};
 if(x){Object.assign(x,{i:f.i,deb:f.deb,pen:f.pen,rep:f.rep,type:f.type,note:f.note,lastCheck:td});x.hist.push(h);if(f.i===0)x.healed=td}
 else if(f.i>0)S.core.injuries.push({id:uid(),zone:f.zone,i:f.i,deb:f.deb,pen:f.pen,rep:f.rep,type:f.type,note:f.note||'',since:td,lastCheck:td,hist:[h],healed:null});
 touch('core');closeSheet()},
injHeal:()=>{const x=S.core.injuries.find(z=>z.id===FORM.id);if(x){x.healed=today();x.i=0;x.hist.push({d:today(),i:0});touch('core')}closeSheet()},
ctab:d=>{CTAB=d.v;render()},
bview:d=>{BVIEW=d.v;render()},
meSave:()=>{const e={d:today()};document.querySelectorAll('[data-mk]').forEach(i=>{if(i.value.trim()!=='')e[i.dataset.mk]=num(i.value)});const ms=S.core.measures;if(ms.length&&ms[ms.length-1].d===e.d)ms[ms.length-1]=e;else ms.push(e);if(e.poids)S.core.profile.poids=e.poids;touch('core');render();toast('Mesure enregistrée')},
profSave:()=>{document.querySelectorAll('[data-pk]').forEach(i=>{S.core.profile[i.dataset.pk]=i.dataset.pk==='sexe'?i.value:num(i.value)});touch('core');toast('Profil enregistré')},
slc:d=>{SLP[d.k]=d.n==='1'?+d.v:d.v;render()},
slEdit:()=>{const e=sleepRaw(today());SLP={...e,cause:(e.cause||[]).slice(),d:today(),edit:true};render()},
slSave:()=>{const td=today(),e={bed:SLP.bed,wake:SLP.wake,note:SLP.note,rev:SLP.rev,cause:SLP.rev?(SLP.cause||[]).slice():[],typeR:SLP.typeR,endo:SLP.endo,forme:SLP.forme,ecr:SLP.ecr};e.score=sleepScore(e,td);const k=curKey();W(k).sleep[td]=e;S.core.sleepLast={bed:e.bed,wake:e.wake};SLP=null;touch(k,'core');render();toast('Nuit enregistrée : '+e.score+'/100')},
test:d=>{const t=TK[d.k];FORM={k:d.k,v:'',kg:60,reps:5};if(t.type==='reps'){const x=curVal(t);FORM.v=x?x.v:0}sheet(shTest)},
testSave:()=>{const t=TK[FORM.k],f=FORM;let e;
 if(t.type==='time'){const v=parseDur(f.v,t.single||'min');if(!v){toast('Temps non reconnu (ex. 19:30)');return}e={d:today(),v}}
 if(t.type==='reps'){if(!f.v){toast('Nombre de répétitions manquant');return}e={d:today(),v:Math.round(f.v)}}
 if(t.type==='ratio'){if(!f.kg||!f.reps){toast('Charge et répétitions manquantes');return}const orm=orm1(f.kg,f.reps);e={d:today(),v:Math.round(orm/BW()*100)/100,meta:{kg:f.kg,reps:f.reps,orm:r1(orm)}}}
 (S.core.tests[t.k]=S.core.tests[t.k]||[]).push(e);touch('core');FORM={k:t.k,v:'',kg:f.kg,reps:f.reps};drawSheet();const r=rankOf(t,curVal(t).v);toast('Enregistré · rang '+RANKS[r.i])},
palPick:d=>{const t=TK[FORM.k];(S.core.tests[t.k]=S.core.tests[t.k]||[]).push({d:today(),v:+d.v});touch('core');drawSheet();toast('Palier validé')},
goalSave:()=>{const t=TK[FORM.k],f=FORM;let v=null;
 if(t.type==='palier')v=f.goalPal==null?(S.core.goals[t.k]??null):f.goalPal===''?null:+f.goalPal;
 else if(t.type==='time')v=f.goal?parseDur(f.goal,t.single||'min'):null;
 else if(t.type==='ratio')v=f.goal?Math.round(num(f.goal)/BW()*100)/100:null;
 else v=f.goal!==undefined&&f.goal!==''?num(f.goal):null;
 if(v==null||(t.type!=='palier'&&v===0))delete S.core.goals[t.k];else S.core.goals[t.k]=v;touch('core');drawSheet();toast('Objectif enregistré')},
closeSheet:()=>{if(SH&&SH.r===shExInfo&&FORM.prev){const p=FORM.prev;FORM=p.form;SH={r:p.r};drawSheet();return}closeSheet()}
};
/* ================= V9 ================= */
/* ---------- recherche tolérante ---------- */
const nrm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(c[j]<mn)mn=c[j]}if(mn>max)return max+1;p=c}return p[b.length]}
const tolOf=n=>n<=3?0:n<=6?1:2;
function tokHit(t,T,ws){if(T.includes(t))return 2;const tol=tolOf(t.length);if(!tol)return 0;return ws.some(w=>lev(t,w,tol)<=tol||(w.length>t.length&&lev(t,w.slice(0,t.length),tol)<=tol))?1:0}
function fscore(q,text){const Q=nrm(q).split(' ').filter(Boolean);if(!Q.length)return 1;const T=nrm(text),ws=T.split(' ');let s=0;for(const t of Q){const h=tokHit(t,T,ws);if(!h)return 0;s+=h}return s}
const fmatch=(q,text)=>fscore(q,text)>0;
const exText=e=>e.n+' '+(GROUPS[e.g]||'')+' '+(e.kind==='L'?LVF[e.lf].L.filter(Boolean).join(' '):'');
function fsort(list,q,txt){return list.map(x=>[x,fscore(q,txt(x))]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).map(a=>a[0])}

/* ---------- navigation ---------- */
let SANIM=false,ANIM=true,NAV=[],TABH=[],QOPEN={},EDSL=null,BIGM=false,WAKE=null,DICT=null,SMP=null,DLS=null;
const navKey=(fn,f)=>String(fn)+'|'+((f&&f.s)||'')+'|'+((f&&f.g)||'');
const NAVI={back:'<svg viewBox="0 0 24 24"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',home:'<svg viewBox="0 0 24 24"><path d="M4 11.5L12 4.5l8 7"/><path d="M6.5 10v9.5h4v-5h3v5h4V10"/></svg>'};
const navBtns=()=>`<button class="icobtn" data-a="back" aria-label="Retour">${NAVI.back}</button><button class="icobtn" data-a="home" aria-label="Accueil">${NAVI.home}</button>`;

/* ---------- édition rapide charge / niveau ---------- */
function slSet(g,i,v,redraw){const c=slots(g)[i],e=EX[c.ex];if(!e)return;
 if(e.kind==='L'){const L=clamp(Math.round(v),LVF[e.lf].min||1,8);c.lv=L;S.core.lvl=S.core.lvl||{};S.core.lvl[e.lf]=L}
 else{const kg=Math.max(0,r1(v));c.kg=kg;S.core.last[c.ex]=Object.assign({},S.core.last[c.ex]||{},{kg})}
 touch('core');if(redraw&&SH)drawSheet()}
function slEditor(g,i,x){const e=x.e;if(e.kind==='L'){const L=x.lv;return `<div class="sled"><div class="stepper"><button data-a="slSt" data-g="${g}" data-i="${i}" data-d="-1" aria-label="Niveau inférieur">−</button><input inputmode="numeric" value="${L}" data-in="slv" data-g="${g}" data-i="${i}" aria-label="Niveau"><button data-a="slSt" data-g="${g}" data-i="${i}" data-d="1" aria-label="Niveau supérieur">+</button></div><span class="tiny grow">${esc(lvName(e.lf,L))}</span><button class="btn sm" data-a="slEd" data-k="">OK</button></div>`}
 const st=e.eq==='haltere'?1:2.5;return `<div class="sled"><div class="stepper"><button data-a="slSt" data-g="${g}" data-i="${i}" data-d="${-st}" aria-label="Moins lourd">−</button><input inputmode="decimal" value="${frIn(x.kg)}" data-in="slv" data-g="${g}" data-i="${i}" aria-label="Charge en kg"><button data-a="slSt" data-g="${g}" data-i="${i}" data-d="${st}" aria-label="Plus lourd">+</button></div><span class="tiny grow">kg</span><button class="btn sm" data-a="slEd" data-k="">OK</button></div>`}

/* ---------- repos intelligent ---------- */
const restFor=e=>!e?90:e.kind==='t'?60:BIG.includes(e.g)?(e.kind==='c'?150:120):75;
const RIRADJ={0:45,1:20,2:0,3:-15,4:-30};

/* ---------- saisie vocale / texte ---------- */
const NUMW={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10,onze:11,douze:12,treize:13,quatorze:14,quinze:15,seize:16,vingt:20,trente:30,quarante:40,cinquante:50,soixante:60,cent:100};
function wnum(s){return s.split(' ').map(w=>NUMW[w]!=null?String(NUMW[w]):w).join(' ').replace(/(\d+) (\d)\b/g,(m,a,b)=>+a>=20&&+a%10===0?String(+a+ +b):m)}
function parseVoice(txt){const out=[];String(txt||'').split(/[,;\n]| et | puis /i).forEach(raw=>{let t=wnum(nrm(raw).replace(/(\d) (\d{1,2}) ?(kg|kilo)/,'$1.$2 $3'));if(!t)return;
  let lv,kg,reps,sec=false,m;
  if(m=t.match(/(?:niveau|niv|n) ?(\d)\b/)){lv=+m[1];t=t.replace(m[0],' ')}
  if(m=t.match(/(\d+(?:\.\d+)?) ?(?:kg|kilos?)\b/)){kg=+m[1];t=t.replace(m[0],' ')}
  if(m=t.match(/(\d+) ?(?:series|serie|x|fois) ?(?:de )?(\d+)/)){reps=+m[1]*+m[2];t=t.replace(m[0],' ')}
  if(reps==null&&(m=t.match(/(\d+) ?(?:min|minutes?)\b/))){reps=+m[1]*60;sec=true;t=t.replace(m[0],' ')}
  if(reps==null&&(m=t.match(/(\d+) ?(?:s|sec|secondes?)\b/))){reps=+m[1];sec=true;t=t.replace(m[0],' ')}
  if(reps==null&&(m=t.match(/(\d+)/))){reps=+m[1];t=t.replace(m[0],' ')}
  const q=t.replace(/\b(reps?|repetitions?|de|des|du|la|le|les|a|au|avec|j ai fait|fait)\b/g,' ').replace(/\s+/g,' ').trim();
  const inSlot=new Set(Object.keys(GROUPS).flatMap(g=>slots(g).map(c=>c.ex)));
  let best=null,bs=0;if(q)Object.values(EX).forEach(e=>{let s=fscore(q,exText(e));if(!s)return;if(inSlot.has(e.id))s+=.6;if(e.kind==='L')s+=.3;s-=e.n.length/400;if(s>bs){bs=s;best=e}});
  out.push({raw:raw.trim(),q,ex:best?best.id:null,reps:reps||0,lv,kg,sec})});
 return out.map(o=>{const e=o.ex&&EX[o.ex];if(!e)return o;if(e.kind==='L'){o.lv=clamp(o.lv||lvlOf(e.lf),LVF[e.lf].min||1,8)}else o.lv=undefined;if(e.kind==='c'&&o.kg==null)o.kg=(S.core.last[e.id]&&S.core.last[e.id].kg)||defKg(e);if(e.kind!=='c'&&e.kind!=='p')o.kg=0;o.kg=o.kg||0;o.pts=ptsOf(e,o.reps,o.kg,o.lv);return o})}
function shVoice(){const f=FORM;const items=f.items||[];
 let h=`<h2>Écrire mon exercice</h2><p class="muted" style="margin:0 0 8px">Exemples : « 12 tractions niveau 4 », « 3 séries de 10 pompes », « développé couché 60 kg 8 », « gainage 45 secondes ». Plusieurs à la fois avec « et » ou une virgule.</p>`;
 h+=`<div class="row" style="flex-wrap:nowrap"><textarea id="vTxt" class="grow" style="min-height:64px" data-in="form" data-f="txt" placeholder="12 tractions niveau 4">${esc(f.txt||'')}</textarea></div><p class="tiny" style="margin:6px 0 0">Astuce : le micro du clavier de mon téléphone permet de dicter dans ce champ.</p><button class="btn wide" style="margin-top:8px" data-a="vParse">Comprendre</button>`;
 if(items.length){h+=`<div class="h3">J’ai compris</div>`+items.map((o,i)=>{const e=o.ex&&EX[o.ex];if(!e)return `<div class="injrow"><span class="tiny">« ${esc(o.raw)} » : exercice non reconnu</span><button class="trash" data-a="vDel" data-i="${i}" aria-label="Retirer">${TRASH}</button></div>`;
  const nm=e.kind==='L'?lvName(e.lf,o.lv)+' · N'+o.lv:e.n+(o.kg?' · '+fr(o.kg,1)+' kg':'');return `<div class="injrow"><span><b>${esc(nm)}</b><small style="display:block">${fr(o.reps,0)} ${o.sec||e.kind==='t'||(e.kind==='L'&&lvUnit(e.lf,o.lv)==='s')?'s':'reps'} · ${esc(GROUPS[e.g])}</small></span><span class="row" style="flex-wrap:nowrap"><b class="num"><em>+${fr(o.pts,0)}</em> pts</b><button class="trash" data-a="vDel" data-i="${i}" aria-label="Retirer">${TRASH}</button></span></div>`}).join('');
  if(items.some(o=>o.ex))h+=`<button class="btn pri wide" style="margin-top:12px;--c:var(--mu)" data-a="vAdd">${LIVE&&f.live?'Ajouter à ma séance':'Ajouter à mes missions'}</button>`}
 return h}
const MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';

/* ---------- refaire / express / échauffement ---------- */
const lastMuscu=()=>allSessions().filter(s=>s.sport==='muscu'&&s.exos&&s.exos.length).sort((a,b)=>b.t-a.t)[0]||null;
function buildExpress(min){const w=W();const gs=S.core.missions.muscu.filter(isG).filter(m=>(w.targets[m.id]||0)>0).map(m=>({g:m.id.slice(2),pc:(w.progress[m.id]||0)/(w.targets[m.id]||1)})).sort((a,b)=>a.pc-b.pc);
 const nSets=Math.max(4,Math.round(min/3)),nEx=clamp(Math.ceil(nSets/3),2,gs.length||2),exos=[];let left=nSets;
 gs.slice(0,nEx).forEach((x,k)=>{const n=nSlots(x.g);let bi=0,br=-1e9;for(let i=0;i<n;i++){const sx=slotX(x.g,i);const r=(w.targets['g:'+x.g]||0)/n-exPtsWeek(w,sx.id);if(r>br){br=r;bi=i}}
  const sx=slotX(x.g,bi);const k2=Math.min(3,Math.max(2,Math.round(left/(nEx-k))));left-=k2;const reps=sx.u==='s'?30:clamp(Math.ceil(Math.max(br,30)/sx.per/k2),6,20);
  exos.push({ex:sx.id,sets:Array.from({length:k2},()=>({kg:sx.kg,lv:sx.lv,reps,done:false,rir:null}))})});
 return exos}
function shExpress(){const f=FORM;const ex=buildExpress(f.min||20);return `<h2>Séance express</h2><p class="muted" style="margin:0 0 8px">Je choisis mon temps : la séance prend les muscles les plus en retard cette semaine.</p><div class="chips" style="--c:var(--mu)">${[15,20,30,45].map(v=>`<button class="chip ${f.min===v?'on':''}" data-a="fsetN" data-k="min" data-v="${v}">${v} min</button>`).join('')}</div><div class="list" style="margin-top:10px">${ex.map(x=>{const e=EX[x.ex];const s=x.sets[0];return `<div class="li" style="cursor:default"><span class="thumb">${figSVG(x.ex,'thumb')}</span><span class="grow"><b>${esc(e.kind==='L'?lvName(e.lf,s.lv):e.n)}</b><small>${esc(GROUPS[e.g])} · ${x.sets.length} × ${s.reps}${s.kg?' · '+fr(s.kg,1)+' kg':''}</small></span></div>`}).join('')||'<p class="empty">Tous mes objectifs sont remplis cette semaine.</p>'}</div>${ex.length?`<button class="btn pri wide" style="margin-top:14px;--c:var(--mu)" data-a="liveNew" data-m="express">Lancer la séance</button>`:''}`}
const WARM={gen:[['Corde à sauter ou jumping jacks','2 min, cardio léger'],['Rotations articulaires','Chevilles, hanches, épaules, poignets · 1 min']],
 pecs:[['Pompes faciles','2 × 10, mains surélevées'],['Ouvertures de bras à l’élastique','15 reps']],dos:[['Suspension active à la barre','2 × 20 s, épaules basses'],['Tirage élastique','15 reps']],epaules:[['Rotations externes à l’élastique','15 par bras'],['Cercles de bras','10 dans chaque sens']],
 jambes:[['Squats au poids du corps','15 reps, amplitude complète'],['Fentes marchées','8 par jambe']],post:[['Pont fessier','15 reps'],['Good morning sans charge','12 reps']],triceps:[['Pompes serrées faciles','10 reps']],biceps:[['Curl élastique léger','15 reps']],abdos:[['Dead bug','10 par côté']],lombaires:[['Chat-vache','10 reps lentes']]};
const WARM_INJ=[['Montées sur pointes lentes','2 × 15, 3 s à la descente'],['Isométrie mollet contre un mur','3 × 30 s, douleur ≤ 3/10'],['Marche talons puis pointes','2 × 20 m']];
function shWarm(){const gs=[...new Set((LIVE?LIVE.exos:[]).map(x=>(EX[x.ex]||{}).g).filter(Boolean))];const list=WARM.gen.concat(...(gs.length?gs:['pecs','dos','jambes']).map(g=>WARM[g]||[]));
 const inj=S.core.injuries.some(x=>!x.healed&&/achille|mollet|cheville|tibia/.test(x.zone));const all=list.concat(inj?WARM_INJ:[]);const f=FORM;f.done=f.done||{};
 return `<h2>Mon échauffement</h2><p class="muted" style="margin:0 0 8px">Environ 6 à 8 minutes, selon les muscles de ma séance${inj?', avec un bloc mollets et tendons pour mes blessures':''}.</p><div class="list">${all.map(([n,c],i)=>`<button class="li" data-a="wTog" data-i="${i}"><span class="ok" style="width:36px;height:36px;flex:none;${f.done[i]?'background:var(--mu);color:#1a0d00;border-color:transparent':''}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="grow"><b>${esc(n)}</b><small>${esc(c)}</small></span></button>`).join('')}</div><button class="btn pri wide" style="margin-top:14px;--c:var(--mu)" data-a="closeSheet">C’est parti</button>`}

/* ---------- surcharge progressive ---------- */
function sugUp(id){const e=EX[id];if(!e)return null;const hits=[];for(const s of allSessions().filter(s=>s.sport==='muscu').sort((a,b)=>b.t-a.t)){const x=(s.exos||[]).find(x=>x.ex===id);if(!x)continue;const r=x.sets.filter(z=>z.rir!=null);if(!r.length)continue;hits.push({avg:r.reduce((a,z)=>a+z.rir,0)/r.length,last:x.sets[x.sets.length-1]});if(hits.length>=3)break}
 if(hits.length<3||hits.some(h=>h.avg<3))return null;const l=hits[0].last;
 if(e.kind==='L'){const L=l.lv||lvlOf(e.lf);return L>=8?{txt:'+2 reps',reps:(l.reps||0)+2}:{txt:'Niveau '+(L+1)+' · '+lvName(e.lf,L+1),lv:L+1}}
 if(e.kind==='c'){const kg=(l.kg||0)+(e.eq==='haltere'?2:2.5);return {txt:fr(kg,1)+' kg',kg}}
 return {txt:'+2 reps',reps:(l.reps||0)+2}}

/* ---------- charge, forme ---------- */
function dayLoad(d){let p=0;const w=S.weeks[wkey(pdate(d))];if(!w)return 0;const ok=k=>(k.startsWith('g:')&&k!=='g:temps')||k==='c:pts'||k==='b:pts';
 (w.sessions||[]).forEach(s=>{if(s.d===d)Object.entries(s.credits||{}).forEach(([k,a])=>{if(ok(k))p+=a||0})});(w.quick||[]).forEach(q=>{if(q.t&&dstr(new Date(q.t))===d&&ok(q.id))p+=q.a||0});return Math.max(0,p)}
function dayKm(d){const w=S.weeks[wkey(pdate(d))];if(!w)return 0;return (w.sessions||[]).filter(s=>s.d===d&&s.sport==='course'&&(!s.type||/course/i.test(s.type))).reduce((a,s)=>a+(s.km||0),0)}
function acwr(fn){const v=[];for(let i=0;i<28;i++)v.push(fn(dstr(addDays(new Date(),-i))));const a=v.slice(0,7).reduce((x,y)=>x+y,0),old=v.slice(7);if(old.filter(x=>x>0).length<4)return {r:null,a};const c=v.reduce((x,y)=>x+y,0)/4;if(!c)return {r:null,a};const r=a/c;
 return {r,a,c,col:r<.8?'#7fa8ff':r<=1.3?'#35e08a':r<=1.5?'#ff9f43':'#ff5f7a',txt:r<.8?'En dessous de mes habitudes':r<=1.3?'Dans ma zone, tout va bien':r<=1.5?'Attention, hausse rapide':'Pic de charge : risque de blessure'}}
function forme(){const td=today(),parts=[];const sl=sleepOf(td);if(sl&&sl.score!=null)parts.push(['Nuit',sl.score,.30]);const md=dayOf('mind',td);if(md){parts.push(['Mental',mindScore(md),.20]);const rc=recScore(md);if(rc!=null)parts.push(['Récup',rc,.20])}
 const act=S.core.injuries.filter(x=>!x.healed);if(act.length)parts.push(['Douleurs',100-Math.max(...act.map(x=>x.i||0))*10,.15]);const ac=acwr(dayLoad);if(ac.r!=null)parts.push(['Charge',ac.r<=1.3?(ac.r<.8?85:100):ac.r<=1.5?55:20,.15]);
 if(!parts.length)return null;const tw=parts.reduce((a,p)=>a+p[2],0);const v=Math.round(parts.reduce((a,p)=>a+p[1]*p[2],0)/tw);
 const adv=v>=75?'Séance normale : je peux pousser.':v>=55?'Séance normale, sans aller à l’échec.':v>=40?'Séance allégée : environ −30 % de volume.':'Repos ou mobilité aujourd’hui.';return {v,parts,adv,ac}}
function formeCard(){const f=forme();const kr=acwr(dayKm);
 if(!f)return `<section class="card"><div class="h2">Ma forme du jour</div><p class="tiny" style="margin:0">Je remplis ma nuit et mon mental pour obtenir mon indice de forme.</p></section>`;
 const col=f.v>=75?'#35e08a':f.v>=55?'#ffd36b':f.v>=40?'#ff9f43':'#ff5f7a';
 return `<section class="card neon" style="--c:${col}"><div class="between"><div class="h2" style="margin:0">Ma forme du jour</div><b class="big" style="font-size:34px;color:${col};text-shadow:0 0 12px ${col}">${f.v}</b></div><div class="bar" style="--c:${col};margin:6px 0 8px"><i style="width:${f.v}%"></i></div><p style="margin:0 0 6px"><b>${f.adv}</b></p><p class="tiny" style="margin:0">${f.parts.map(p=>p[0]+' '+Math.round(p[1])).join(' · ')}${f.parts.length<4?' · à compléter (nuit, mental, récup)':''}</p>
 ${f.ac.r!=null?`<div class="injrow tiny" style="margin-top:6px"><span>Charge des 7 derniers jours / ma moyenne</span><b style="color:${f.ac.col}">${fr(f.ac.r,2)} · ${f.ac.txt}</b></div>`:'<p class="tiny" style="margin:6px 0 0">Alerte de pic de charge : active après 3 semaines de données.</p>'}${kr.r!=null?`<div class="injrow tiny"><span>Course : ${fr(kr.a,1)} km sur 7 j</span><b style="color:${kr.col}">${fr(kr.r,2)} · ${kr.txt}</b></div>`:''}</section>`}

/* ---------- semaine chargée ---------- */
function lightCard(w){if(w.light)return `<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-color:rgba(127,168,255,.5)"><span class="tiny" style="color:var(--ink)">Semaine chargée : objectifs à 60 %, sans pénalité sur mon rang.</span><button class="btn sm" data-a="lightOff">Annuler</button></div>`;
 return `<button class="btn sm ghost wide" style="margin:6px 0 12px" data-a="lightOn">Semaine chargée ? Alléger mes objectifs</button>`}

/* ---------- prédiction chrono ---------- */
function pred5k(){const lim=dstr(addDays(new Date(),-42));let best=null;allSessions().filter(s=>s.sport==='course'&&(!s.type||/course/i.test(s.type))&&s.km>=2&&s.sec>0&&s.d>=lim).forEach(s=>{const t=s.sec*Math.pow(5/s.km,1.06);if(!best||t<best.t)best={t,from:dayLabel(s.d)+' · '+fr(s.km,1)+' km en '+fmtDur(s.sec)}});
 [['10k',10],['semi',21.0975]].forEach(([k,d])=>{const x=curVal(TK[k]);if(x&&x.v){const t=x.v*Math.pow(5/d,1.06);if(!best||t<best.t)best={t,from:'record '+TK[k].n+' en '+fmtDur(x.v)}}});return best}
function predCard(){const p=pred5k();if(!p)return '';const g=S.core.goals&&S.core.goals['5k'];const goal=g||1140;const d=Math.round(p.t-goal);
 return `<div class="subcard"><div class="between"><b>Mon 5 km estimé</b><b class="big" style="font-size:26px;color:var(--co)">${fmtDur(p.t)}</b></div><p class="tiny" style="margin:2px 0 0">D’après ${esc(p.from)} (formule de Riegel). ${d>0?'Objectif '+fmtDur(goal)+' : encore '+d+' s à gagner.':'Objectif '+fmtDur(goal)+' atteint sur le papier !'} Un footing tranquille sous-estime ma vraie forme.</p></div>`}

/* ---------- défis du mois ---------- */
const CHAL=[['pompes','Pompes','reps','pompe',1000],['tractions','Tractions','reps','traction',300],['squats','Squats','reps','squat',1500],['dips','Dips','reps','dips',500],['km','Kilomètres de course','km','',50],['min','Minutes d’entraînement','min','',1200],['sess','Séances','sess','',16],['gainage','Gainage (minutes)','sec','gainage planche',60]];
const ymOf=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1);
function chalVal(c,ym){const def=CHAL.find(x=>x[0]===c.id);if(!def)return 0;const [,,t,kw]=def;let v=0;const exOk=id=>{const e=EX[id];return e&&kw.split(' ').some(k=>nrm(exText(e)).includes(k))};
 allSessions().filter(s=>s.d&&s.d.startsWith(ym)).forEach(s=>{if(t==='km'&&s.sport==='course'&&(!s.type||/course/i.test(s.type)))v+=s.km||0;if(t==='min')v+=s.dur||0;if(t==='sess')v++;
  if((t==='reps'||t==='sec')&&s.sport==='muscu')(s.exos||[]).forEach(x=>{if(exOk(x.ex))x.sets.forEach(z=>v+=z.reps||0)})});
 if(t==='reps'||t==='sec')Object.values(S.weeks).forEach(w=>(w.quick||[]).forEach(q=>{if(q.t&&ymOf(new Date(q.t))===ym&&q.ex&&q.reps&&exOk(q.ex))v+=q.reps}));
 return t==='sec'?v/60:v}
function chalCard(){const ym=ymOf(),L=(S.core.chal||{})[ym]||[];const mo=MOISL[new Date().getMonth()];
 return `<section class="card neon" style="--c:#ffd36b"><div class="between"><div class="h2" style="margin:0">Mes défis de ${mo}</div><button class="btn sm" data-a="chalNew">+ Défi</button></div>${L.length?L.map((c,i)=>{const d=CHAL.find(x=>x[0]===c.id);if(!d)return '';const v=chalVal(c,ym),pc=v/c.goal;return `<div class="mission"><div class="mtop"><b>${esc(fr(c.goal,0)+' · '+d[1].toLowerCase())}</b><span class="row" style="flex-wrap:nowrap"><span class="num"><em>${fr(v,0)}</em> / ${fr(c.goal,0)}</span><button class="trash" data-a="chalDel" data-i="${i}" aria-label="Supprimer ce défi">${TRASH}</button></span></div><div class="bar" style="--c:${pc>=1?'#35e08a':'#ffd36b'}"><i style="width:${Math.min(100,pc*100)}%"></i></div></div>`}).join(''):'<p class="tiny" style="margin:8px 0 0">Aucun défi ce mois-ci. Exemple : 1 000 pompes.</p>'}</section>`}
function shChal(){const f=FORM;const d=CHAL.find(x=>x[0]===f.id);return `<h2>Nouveau défi du mois</h2><div class="chips" style="--c:#ffd36b">${CHAL.map(c=>`<button class="chip ${f.id===c[0]?'on':''}" data-a="chalPick" data-v="${c[0]}">${c[1]}</button>`).join('')}</div>${d?`<label class="f">Objectif du mois</label>${stepF('goal',d[2]==='km'||d[2]==='sec'?5:d[2]==='sess'?1:50)}<p class="tiny">Compté automatiquement avec mes séances et mes ajouts rapides du mois.</p><button class="btn pri wide" style="margin-top:12px;--c:#ffd36b" data-a="chalSave">Lancer le défi</button>`:''}`}

/* ---------- records ---------- */
function bestSets(excl){const m={};allSessions().forEach(s=>{if(s.sport!=='muscu'||s.id===excl)return;(s.exos||[]).forEach(x=>{const e=EX[x.ex];if(!e)return;x.sets.forEach(z=>{if(e.kind==='c')return;const k=x.ex+'|'+(e.kind==='L'?(z.lv||''):'')+'|'+(e.kind==='p'?(z.kg||0):'');if(!m[k]||z.reps>m[k].reps)m[k]={ex:x.ex,lv:z.lv,kg:z.kg,reps:z.reps,d:s.d}})})});return m}
function flashRec(t,s){const el=$('#flash');if(!el||S.core.noFlash)return;el.innerHTML=`<div><b>${esc(t)}</b><span>${esc(s)}</span></div>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');try{navigator.vibrate&&navigator.vibrate([60,40,120])}catch(e){}clearTimeout(window.__fl);window.__fl=setTimeout(()=>el.classList.remove('on'),2300)}
function vRec(){let h='';const mx=Object.entries(S.core.max||{}).filter(([id])=>EX[id]).sort((a,b)=>b[1].v-a[1].v);
 h+=`<section class="card neon"><div class="h2">Force · max théorique (1RM)</div>${mx.length?mx.map(([id,x])=>`<div class="injrow"><span>${esc(EX[id].n)}<small>${dayLabel(x.d)}</small></span><b class="num"><em>${fr(x.v,1)}</em> kg</b></div>`).join(''):'<p class="tiny">Apparaît dès ma première série avec charge.</p>'}</section>`;
 const bs=Object.values(bestSets()).sort((a,b)=>(EX[a.ex].n>EX[b.ex].n?1:-1)||((b.lv||0)-(a.lv||0)));const seen={};const top=bs.filter(x=>{const k=x.ex;seen[k]=(seen[k]||0)+1;return seen[k]<=2});
 h+=`<section class="card"><div class="h2">Meilleures séries</div>${top.length?top.map(x=>{const e=EX[x.ex];const u=e.kind==='t'||(e.kind==='L'&&lvUnit(e.lf,x.lv)==='s')?'s':'reps';return `<div class="injrow"><span>${esc(e.kind==='L'?lvName(e.lf,x.lv)+' · N'+x.lv:e.n+(x.kg?' · +'+fr(x.kg,1)+' kg':''))}<small>${dayLabel(x.d)}</small></span><b class="num"><em>${x.reps}</em> ${u}</b></div>`}).join(''):'<p class="tiny">Apparaît avec mes séances de renforcement.</p>'}</section>`;
 const lv=Object.entries(S.core.lvl||{}).filter(([k])=>LVF[k]);if(lv.length)h+=`<section class="card"><div class="h2">Mes niveaux atteints</div>${lv.map(([k,L])=>`<div class="injrow"><span>${esc(LVF[k].n.replace(' · niveaux',''))}<small>${esc(lvName(k,L))}</small></span><b class="num"><em>N${L}</em> / 8</b></div>`).join('')}</section>`;
 const ts=TESTS.map(t=>[t,curVal(t)]).filter(([,x])=>x);if(ts.length)h+=`<section class="card"><div class="h2">Mes tests</div>${ts.map(([t,x])=>{const r=rankOf(t,x.v);return `<div class="injrow"><span>${esc(t.n)}</span><b class="num"><em>${valTxt(t,x)}</em>${r?' · '+RANKS[r.i]:''}</b></div>`}).join('')}</section>`;
 const runs=allSessions().filter(s=>s.sport==='course'&&(!s.type||/course/i.test(s.type))&&s.km);if(runs.length){const lg=runs.reduce((a,b)=>b.km>a.km?b:a);h+=`<section class="card"><div class="h2">Course</div><div class="injrow"><span>Sortie la plus longue<small>${dayLabel(lg.d)}</small></span><b class="num"><em>${fr(lg.km,1)}</em> km</b></div></section>`}
 return h}

/* ---------- carte de chaleur ---------- */
function heatSVG(w){const col=pc=>pc<=0?'#3a3160':pc>=1?'#35e08a':pc>=.5?'#ff8a1e':'#ff5f7a';const op=pc=>pc<=0?.5:clamp(.45+pc*.55,.45,1);
 const cOf=g=>{const id='g:'+g,t=w.targets[id]||0,pc=t?(w.progress[id]||0)/t:0;return pc<=0?'#4a3f7d':col(pc)};const fig=(side,dx)=>`<g transform="translate(${dx} 0)">${figPolys(side,cOf,'#2c2552','#0d0a1c')}<text x="100" y="415" text-anchor="middle" fill="#9a93b8" font-size="18">${side==='f'?'Face':'Dos'}</text></g>`;
 return `<svg viewBox="20 0 360 420" style="width:100%;max-height:300px" role="img" aria-label="Carte de mes muscles travaillés">${fig('f',0)}${fig('b',180)}</svg><div class="row tiny" style="justify-content:center;gap:12px"><span><i class="lg" style="background:#3a3160"></i>Pas travaillé</span><span><i class="lg" style="background:#ff5f7a"></i>moins de 50 %</span><span><i class="lg" style="background:#ff8a1e"></i>50-99 %</span><span><i class="lg" style="background:#35e08a"></i>Atteint</span></div>`}

/* ---------- corrélations ---------- */
function corrCard(){const out=[];const ss=allSessions().filter(s=>s.dur>0);const q=s=>{const p=Object.entries(s.credits||{}).reduce((a,[k,v])=>a+((k.startsWith('g:')&&k!=='g:temps')||k==='c:pts'||k==='b:pts'?v:0),0);return p/s.dur};
 const cmp=(lab,f,hiT,loT,unit)=>{const hi=[],lo=[];ss.forEach(s=>{const v=f(s);if(v===1)hi.push(q(s));else if(v===0)lo.push(q(s))});if(hi.length<3||lo.length<3)return void out.push(`<p class="tiny">${lab} : pas encore assez de données (${hi.length + lo.length}/6 séances).</p>`);const a=hi.reduce((x,y)=>x+y,0)/hi.length,b=lo.reduce((x,y)=>x+y,0)/lo.length;if(!b)return;const d=Math.round((a/b-1)*100);
  out.push(`<div class="injrow"><span>${lab}<small>${hi.length} séances ${hiT} contre ${lo.length} ${loT}</small></span><b style="color:${d>=0?'#35e08a':'#ff9f43'}">${d>=0?'+':''}${d} %</b></div>`)};
 cmp('Nuit de 7 h 30 ou plus',s=>{const e=sleepOf(s.d);if(!e||!e.bed||!e.wake)return null;const h=sleepH(e.bed,e.wake);return h>=7.5?1:h<7?0:null},'après une bonne nuit','après moins de 7 h');
 cmp('Mental « bien » ou « au top »',s=>{const m=dayOf('mind',s.d);if(!m||!m.forme)return null;return m.forme>=4?1:m.forme<=2?0:null},'en forme','fatigué');
 cmp('Avec une douleur ≤ 2/10',s=>{const act=S.core.injuries;let mx=null;act.forEach(x=>(x.hist||[]).forEach(hh=>{if(hh.d===s.d)mx=Math.max(mx||0,hh.i)}));return mx==null?null:mx<=2?1:mx>=4?0:null},'peu douloureux','douloureux (≥ 4)');
 cmp('Sans courbatures (aucune ou légères)',s=>{const m=dayOf('mind',s.d);if(!m||!m.doms)return null;return m.doms>=4?1:m.doms<=2?0:null},'sans courbatures','avec fortes courbatures');
 cmp('Physiquement en forme',s=>{const m=dayOf('mind',s.d);if(!m||!m.fatp)return null;return m.fatp>=4?1:m.fatp<=2?0:null},'en forme','fatigué');
 TAGS.forEach(tg=>{const n=ss.filter(x=>(x.tags||[]).includes(tg)).length;if(n>=3)cmp('Avec « '+tg+' »',x=>(x.tags||[]).includes(tg)?1:0,'« '+tg.toLowerCase()+' »','sans')});
 return `<section class="card"><div class="h2">Ce que disent mes données</div><p class="tiny" style="margin:0 0 6px">Points gagnés par minute d’entraînement, comparés selon le contexte.</p>${out.join('')}</section>`}

/* ---------- douleur et activité ---------- */
function painChart(x){const N=28,days=[];for(let i=N-1;i>=0;i--)days.push(dstr(addDays(new Date(),-i)));const low=/tibia|cheville|achille|mollet|genou|quadri|ischio|hanche|aine|fessier/.test(x.zone);
 const ld=days.map(d=>low?dayKm(d)*10+dayLoad(d)*.15:dayLoad(d));const mx=Math.max(...ld,1);const pain={};(x.hist||[]).forEach(h=>pain[h.d]=h.i);
 const W2=300,H=90,bw=W2/N;let bars='',pts=[];days.forEach((d,i)=>{const bh=ld[i]/mx*(H-14);if(bh)bars+=`<rect x="${i*bw+1}" y="${H-bh}" width="${bw-2}" height="${bh}" rx="1.5" fill="#4d7dff" opacity=".55"/>`;if(pain[d]!=null)pts.push([i*bw+bw/2,H-pain[d]/10*(H-6)])});
 const line=pts.length>1?`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${sevCol(x.i)}" stroke-width="2.4" stroke-linejoin="round"/>`:'';const dots=pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${sevCol(x.i)}"/>`).join('');
 return `<div class="mission"><b>${esc(ZN[x.zone]||x.zone)}</b><svg viewBox="0 0 ${W2} ${H+4}" style="width:100%;height:96px;margin-top:6px">${bars}${line}${dots}</svg><div class="row tiny" style="gap:12px"><span><i class="lg" style="background:#4d7dff"></i>${low?'Activité (km de course surtout)':'Activité du jour'}</span><span><i class="lg" style="background:${sevCol(x.i)}"></i>Douleur /10</span></div></div>`}

/* ---------- carte de tir ---------- */
const SPOTS={c3g:[24,30,'3pts','Corner gauche'],a3g:[48,160,'3pts','Aile gauche à 3 pts'],x3:[150,226,'3pts','3 pts axe'],a3d:[252,160,'3pts','Aile droite à 3 pts'],c3d:[276,30,'3pts','Corner droit'],mig:[66,74,'mi','Mi-distance gauche'],mia:[150,178,'mi','Mi-distance axe'],mid:[234,74,'mi','Mi-distance droite'],lf:[150,128,'lf','Lancer franc'],rq:[150,58,'layup','Raquette']};
function courtSVG(stat,sel,act){const pc=k=>{const s=stat[k];return s&&s.a?s.m/s.a:null};
 let h=`<svg viewBox="0 0 300 250" class="court" role="img" aria-label="Terrain de basket"><rect x="1" y="1" width="298" height="248" rx="6" fill="rgba(180,108,255,.06)" stroke="#5d5390"/><rect x="105" y="1" width="90" height="128" fill="rgba(180,108,255,.08)" stroke="#5d5390"/><circle cx="150" cy="128" r="30" fill="none" stroke="#5d5390"/><path d="M20 1V58A150 150 0 0 0 280 58V1" fill="none" stroke="#8a7cd6" stroke-width="1.6"/><circle cx="150" cy="22" r="7" fill="none" stroke="#ff8a1e" stroke-width="2"/><path d="M134 12h32" stroke="#d9d4ec" stroke-width="2"/>`;
 Object.entries(SPOTS).forEach(([k,[x,y]])=>{const p=pc(k),s=stat[k];const c=p==null?'#655e82':p>=.5?'#35e08a':p>=.35?'#ffd36b':'#ff5f7a';
  h+=`<g ${act?`data-a="${act}" data-k="${k}" style="cursor:pointer"`:''}><circle cx="${x}" cy="${y}" r="${sel===k?19:16}" fill="${c}" fill-opacity="${sel===k?.5:.22}" stroke="${sel===k?'#fff':c}" stroke-width="${sel===k?2.4:1.4}"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${s&&s.a?(act?s.m+'/'+s.a:Math.round(p*100)+'%'):''}</text></g>`});
 return h+'</svg>'}
function shotStat(series){const st={};(series||[]).forEach(s=>{if(!s.spot)return;const o=st[s.spot]=st[s.spot]||{m:0,a:0};o.m+=s.made||0;o.a+=s.att||0});return st}
function shotCard(){const lim=dstr(addDays(new Date(),-30));const ser=[].concat(...allSessions().filter(s=>s.sport==='basket'&&s.d>=lim).map(s=>s.series||[]));const st=shotStat(ser);if(!Object.keys(st).length)return '';
 return `<section class="card"><div class="h2">Ma carte de tir · 30 jours</div>${courtSVG(st,null,null)}<p class="tiny" style="margin:4px 0 0">Vert ≥ 50 % · jaune ≥ 35 % · rouge en dessous.</p></section>`}

/* ---------- étirements ---------- */
const STR={pecs:[['Étirement pectoraux au cadre de porte','30 s par côté']],dos:[['Suspension relâchée ou étirement grand dorsal','30 s']],epaules:[['Bras croisé devant la poitrine','30 s par bras']],jambes:[['Quadriceps debout, talon-fesse','30 s par jambe'],['Fente basse hanche avant','30 s par côté']],post:[['Ischios jambe tendue sur le banc','30 s par jambe'],['Figure 4 pour les fessiers','30 s par côté']],triceps:[['Triceps main derrière la tête','30 s par bras']],biceps:[['Biceps bras tendu contre un mur','30 s par bras']],abdos:[['Cobra doux','30 s']],lombaires:[['Genoux poitrine allongé','30 s'],['Posture de l’enfant','45 s']]};
const STR_CALF=[['Mollet jambe tendue contre un mur','30 s par jambe, sans douleur'],['Mollet genou fléchi (soléaire)','30 s par jambe']];
function shStretch(){const f=FORM;const items=[].concat(...f.groups.map(g=>STR[g]||[])).concat(S.core.injuries.some(x=>!x.healed&&/achille|mollet|cheville|tibia/.test(x.zone))||f.groups.includes('jambes')?STR_CALF:[]);f.done=f.done||{};const n=Object.values(f.done).filter(Boolean).length;
 return `<h2>Mes étirements</h2><p class="muted" style="margin:0 0 8px">Séance enregistrée. Quelques étirements doux pour les muscles travaillés : ▶ lance un minuteur de 30 s.</p><div class="list">${items.map(([nm,c],i)=>`<div class="li" style="cursor:default"><button class="ok" style="width:36px;height:36px;flex:none;${f.done[i]?'background:var(--ba);color:#120a1e;border-color:transparent':''}" data-a="stTog" data-i="${i}" aria-label="Fait"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><span class="grow"><b>${esc(nm)}</b><small>${esc(c)}</small></span><button class="btn sm" data-a="stGo" data-i="${i}">▶ 30 s</button></div>`).join('')}</div>
 <button class="btn pri wide" style="margin-top:14px;--c:var(--ba)" data-a="stSave" ${n?'':'disabled'}>J’ai fait mes étirements${n?' ('+n+')':''}</button><button class="btn ghost wide" style="margin-top:8px" data-a="closeSheet">Passer</button>`}

/* ---------- récap du mois ---------- */
function monthStats(y,mo){const ym=y+'-'+p2(mo+1);const ss=allSessions().filter(s=>s.d&&s.d.startsWith(ym));let pts=0;const nd=new Date(y,mo+1,0).getDate();for(let d=1;d<=nd;d++)pts+=dayLoad(ym+'-'+p2(d));
 const km=ss.filter(s=>s.sport==='course'&&(!s.type||/course/i.test(s.type))).reduce((a,s)=>a+(s.km||0),0),min=ss.reduce((a,s)=>a+(s.dur||0),0);
 const recs=Object.entries(S.core.max||{}).filter(([id,x])=>EX[id]&&x.d&&x.d.startsWith(ym)).map(([id,x])=>EX[id].n+' '+fr(x.v,0)+' kg').concat(TESTS.flatMap(t=>(S.core.tests[t.k]||[]).filter(e=>e.d&&e.d.startsWith(ym)).map(e=>t.n)));
 const gp={};ss.filter(s=>s.sport==='muscu').forEach(s=>Object.entries(s.credits||{}).forEach(([k,v])=>{if(k.startsWith('g:')&&k!=='g:temps')gp[k]=(gp[k]||0)+v}));Object.values(S.weeks).forEach(w=>(w.quick||[]).forEach(q=>{if(q.t&&ymOf(new Date(q.t))===ym&&q.id.startsWith('g:')&&q.id!=='g:temps')gp[q.id]=(gp[q.id]||0)+(q.a||0)}));
 const top=Object.entries(gp).sort((a,b)=>b[1]-a[1])[0];
 const sl=[],nu=[];Object.values(S.weeks).forEach(w=>{Object.entries(w.sleep||{}).forEach(([d,e])=>{if(d.startsWith(ym)&&e)try{sl.push(sleepScore(e,d))}catch(x){}});Object.entries(w.food||{}).forEach(([d,e])=>{if(d.startsWith(ym)&&e&&e.done&&e.items&&e.items.length)try{const v=nDayScore(d);const sc=v&&typeof v==='object'?v.score:v;if(sc!=null)nu.push(sc)}catch(x){}})});
 const av=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;
 return {ym,n:ss.length,pts:Math.round(pts),km,min,recs:[...new Set(recs)],top:top?GROUPS[top[0].slice(2)]:null,reg:monthReg(y,mo),sl:av(sl),nu:av(nu)}}
function recapPNG(y,mo){const m=monthStats(y,mo);const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
 const g=x.createRadialGradient(540,-100,50,540,300,1300);g.addColorStop(0,'#3a1d6e');g.addColorStop(.45,'#1a0f38');g.addColorStop(1,'#0a0814');x.fillStyle=g;x.fillRect(0,0,1080,1350);
 const F=(s,w=700,it=true)=>`${it?'italic ':''}${w} ${s}px "Barlow Condensed", Barlow, sans-serif`;const glow=(col,b)=>{x.shadowColor=col;x.shadowBlur=b};
 x.textAlign='center';glow('#d878ff',30);x.fillStyle='#f3ecff';const T1='MON MOIS DE '+MOISL[mo].toUpperCase();let fs=96;x.font=F(fs);while(x.measureText(T1).width>960&&fs>50){fs-=4;x.font=F(fs)}x.fillText(T1,540,170);glow('transparent',0);x.font=F(40,600,false);x.fillStyle='#9a93b8';x.fillText('Prépa Physique · '+y,540,230);
 const ri=m.reg.rank;const rc=ri!=null?RCOLS[ri]:'#655e82';glow(rc,60);x.fillStyle=rc;x.font=F(300);x.fillText(ri!=null?RANKS[ri]:'–',540,560);glow('transparent',0);x.font=F(44,600,false);x.fillStyle='#d9d4ec';x.fillText(ri!=null?'Rang de régularité · '+Math.round(m.reg.avg*100)+' % de mes objectifs':'Rang de régularité à venir',540,630);
 const K=[[m.n,'séances'],[fmtDur(m.min*60).replace(/:\d\d$/,'').replace(':','h'),'d’entraînement'],[fr(m.km,1),'km courus'],[fr(m.pts,0),'points']];
 K.forEach(([v,l],i)=>{const cx=150+i*260;x.strokeStyle='rgba(216,120,255,.5)';x.lineWidth=2;x.beginPath();x.roundRect?x.roundRect(cx-115,700,230,190,24):x.rect(cx-115,700,230,190);x.stroke();glow('#d878ff',18);x.fillStyle='#ffffff';x.font=F(78);x.fillText(String(v),cx,810);glow('transparent',0);x.font=F(32,500,false);x.fillStyle='#9a93b8';x.fillText(l,cx,860)});
 {const L=[m.sl!=null?'Nuits '+m.sl+'/100':null,m.nu!=null?'Assiette '+m.nu+'/100':null].filter(Boolean);if(L.length){x.textAlign='center';x.font=F(38,500,false);x.fillStyle='#9a93b8';x.fillText(L.join('   ·   '),540,940)}}
 x.textAlign='left';x.font=F(46,700,false);x.fillStyle='#ffd36b';x.fillText('Mes records',90,1000);x.font=F(38,500,false);x.fillStyle='#d9d4ec';(m.recs.length?m.recs.slice(0,4):['Pas de record ce mois-ci']).forEach((r,i)=>x.fillText('★ '+r,90,1060+i*52,560));
 if(m.top){x.textAlign='right';x.font=F(46,700,false);x.fillStyle='#ff8a1e';x.fillText('Muscle le plus travaillé',990,1000);x.font=F(38,500,false);x.fillStyle='#d9d4ec';x.fillText(m.top,990,1060)}
 return c.toDataURL('image/png')}
function shRecap(){const f=FORM;const d=new Date(f.y,f.mo,1);const url=recapPNG(f.y,f.mo);f.url=url;
 return `<h2>Mon récap de ${MOISL[f.mo]}</h2><div class="chips"><button class="chip" data-a="recapM" data-d="-1">‹ Mois précédent</button>${d<new Date(new Date().getFullYear(),new Date().getMonth(),1)?'<button class="chip" data-a="recapM" data-d="1">Mois suivant ›</button>':''}</div><img src="${url}" alt="Récapitulatif de mon mois" style="width:100%;border-radius:14px;margin-top:10px;border:1px solid var(--line)"><p class="tiny">Appui long sur l’image pour l’enregistrer.</p>${navigator.share?'<button class="btn pri wide" style="--c:var(--neon)" data-a="recapShare">Partager l’image</button>':''}${DLS?'<button class="btn wide" style="margin-top:8px" data-a="recapSave">Enregistrer l’image</button>':`<a class="btn wide" style="margin-top:8px;text-decoration:none" download="prepa-physique-${MOISL[f.mo]}-${f.y}.png" href="${url}">Télécharger l’image</a>`}`}
Object.assign(A,{recapShare:async()=>{try{const b=await (await fetch(FORM.url)).blob();const file=new File([b],'prepa-physique-'+MOISL[FORM.mo]+'-'+FORM.y+'.png',{type:'image/png'});if(navigator.canShare&&!navigator.canShare({files:[file]})){toast('Partage d’image non disponible ici : appui long sur l’image');return}await navigator.share({files:[file],title:'Mon mois de '+MOISL[FORM.mo]})}catch(e){if(e&&e.name!=='AbortError')toast('Partage impossible : appui long sur l’image')}}});

/* ---------- sauvegarde ---------- */
function syncCard(){const PA=window.PALIER_AUTH;if(!PA)return '';if(!PA.configured())return `<section class="card"><div class="h2">Synchronisation</div><p class="tiny" style="margin:0">Pas encore configurée : il manque la configuration Firebase (fichier firebase-config.js). L’appli marche entièrement en local.</p></section>`;
 const em=PA.email();if(em)return `<section class="card neon" style="--c:var(--ok)"><div class="h2">Synchronisation</div><p class="muted" style="margin:0 0 10px">Connecté : <b>${esc(em)}</b>. Mes données restent sur ce téléphone et s’envoient dès qu’il y a du réseau. Les autres appareils se mettent à jour en direct.</p><button class="btn pri wide" style="--c:var(--ok)" data-a="syncNow">Synchroniser maintenant</button><button class="btn ghost wide" style="margin-top:8px" data-a="syLogout">Me déconnecter</button></section>`;
 return `<section class="card neon"><div class="h2">Synchronisation</div><p class="muted" style="margin:0 0 8px">Je me connecte pour retrouver mes données sur mes autres appareils. Sans connexion, tout marche en local.</p><input type="email" placeholder="E-mail" value="${esc(FORM.syM||'')}" data-in="form" data-f="syM" autocomplete="email"><input type="password" placeholder="Mot de passe (6 caractères min.)" style="margin-top:8px" data-in="form" data-f="syP" autocomplete="current-password"><div class="g2" style="margin-top:10px"><button class="btn pri" data-a="syLogin">Me connecter</button><button class="btn" data-a="syReg">Créer mon compte</button></div><button class="tgtb tiny" style="margin-top:8px;color:var(--neon)" data-a="syReset">Mot de passe oublié</button></section>`}
function vData(){const n=allSessions().length,wk=Object.keys(S.weeks).length;
 return syncState()+syncCard()+prfCard()+themeCard()+`<section class="card"><div class="h2">Mes réglages</div><div class="injrow"><span>Cycles 3 semaines + 1 de décharge<small>${S.core.period===false?'Désactivés':'Semaine '+(cycPos()||'–')+' du cycle'}</small></span><button class="btn sm" data-a="periodTog">${S.core.period===false?'Activer':'Désactiver'}</button></div><div class="injrow"><span>Mon besoin de sommeil<small>Pour le score de ma nuit</small></span><button class="btn sm" data-a="needOpen">${hm(sNeed())}</button></div><div class="injrow"><span>Début de mon suivi<small>Pour le rang de régularité</small></span><button class="btn sm" data-a="startEdit">${S.core.startDate?dayLabel(S.core.startDate):'–'}</button></div><div class="injrow"><span>Ma fréquence cardiaque<small>Repos ${S.core.profile.fcRepos||50} · max ${S.core.profile.fcMax||190}</small></span><button class="btn sm" data-a="fcOpen">Modifier</button></div><div class="injrow"><span>Poids pour les calculs<small>Repris de ma dernière pesée</small></span><b class="num">${fr(BW(),1)} kg</b></div><div class="injrow"><span>Texte agrandi<small>Plus lisible en séance</small></span><button class="btn sm" data-a="txtTog">${S.core.bigTxt?'Activé':'Désactivé'}</button></div><div class="injrow"><span>Animations de record<small>Le flash néon quand je bats un record</small></span><button class="btn sm" data-a="flashTog">${S.core.noFlash?'Désactivées':'Activées'}</button></div><div class="injrow"><span>Guide de départ<small>Profil, matériel, tests</small></span><button class="btn sm" data-a="onbRedo">Revoir</button></div><div class="injrow"><span>Nouveautés<small>Version ${APP_VER} · ${esc(NEWS[0].n)} · ${NEWS[0].d}</small></span><button class="btn sm" data-a="newsOpen">Voir</button></div></section><section class="card neon"><div class="h2">Ma sauvegarde</div><p class="muted" style="margin:0 0 10px">Mes données sont déjà enregistrées sur mon compte (nuage vert). Ce fichier est une copie de sécurité en plus : ${n} séances, ${wk} semaines.</p>${DLS?'<button class="btn pri wide" style="--c:var(--ok)" data-a="bkExport">Enregistrer le fichier de sauvegarde</button>':''}<button class="btn wide" style="margin-top:8px" data-a="bkCopy">Copier la sauvegarde (texte)</button>
 <div class="h3">Restaurer</div><label class="btn wide" style="cursor:pointer">Choisir un fichier de sauvegarde<input type="file" accept=".json,application/json,text/plain" data-a="bkImport" hidden></label><button class="btn wide" style="margin-top:8px" data-a="bkPaste">Coller une sauvegarde (texte)</button><p class="tiny">La restauration remplace toutes les données actuelles, après confirmation.</p></section><section class="card" style="border-color:rgba(255,95,122,.45)"><div class="h2">Repartir de zéro</div><p class="muted" style="margin:0 0 10px">Efface toutes mes données, ici et sur mes autres appareils, puis relance le guide de départ.</p><button class="btn wide dang" data-a="resetAll">Tout remettre à zéro</button></section><section class="card verc"><div class="h2">Version installée</div><p style="margin:0"><b style="font-size:22px;color:var(--neon)">${APP_VER}</b> · ${esc(NEWS[0].n)}</p><p class="tiny" style="margin:2px 0 10px">${NEWS[0].d}</p><div class="g2"><button class="btn" data-a="newsOpen">Nouveautés</button><button class="btn" data-a="updCheck">Chercher une mise à jour</button></div><p class="tiny" style="margin:12px 0 0">Animations des exercices : Open Exercises Dataset (github.com/laurentwu/open-exercises-dataset) par Laurent Wu, sous licence CC BY 4.0 (creativecommons.org/licenses/by/4.0). Images réduites et recadrées pour l’appli.</p></section>`}
function doImport(txt){let j;try{j=JSON.parse(txt)}catch(e){toast('Fichier illisible');return}if(!j||!j.core||!j.weeks){toast('Ce n’est pas une sauvegarde Prépa Physique');return}
 confirmBox('Restaurer cette sauvegarde ?','Toutes mes données actuelles seront remplacées par celles du fichier ('+Object.keys(j.weeks).length+' semaines).','Restaurer',()=>{S={core:j.core,weeks:j.weeks};migrate();EX=EXM();touch('core',...Object.keys(S.weeks));lsSave();render();toast('Sauvegarde restaurée')})}

/* ---------- import capture Coros ---------- */
async function coroRead(file,mode){if(!SMP){toast('Lecture des captures indisponible ici');return}
 try{const lim=SMP.limits?await SMP.limits():{images:true};if(!lim.images){toast('Lecture des images indisponible ici');return}}catch(e){}
 toast('Lecture de la capture…');try{const blob=await shrink(file);
  const r=await SMP('Voici une capture d’écran d’une activité de montre de sport (Coros). Extrais les valeurs visibles. Réponds UNIQUEMENT par un objet JSON : {"km": nombre ou null, "duree": "h:mm:ss" ou "mm:ss" ou null, "fc": fréquence cardiaque moyenne (nombre) ou null, "date": "AAAA-MM-JJ" ou null, "type": "course" | "velo" | "natation" | "marche" | "autre"}. N’invente rien : null si la valeur n’apparaît pas.',{images:[blob],modelTier:'quick'});
  const mt=String(r.text||'').match(/\{[\s\S]*\}/);if(!mt)throw 0;const o=JSON.parse(mt[0]);if(!SH)return;
  if(o.km)FORM.km=frIn(o.km,2);if(o.duree){const sec=parseDur(o.duree);if(sec)FORM.dur=mode==='run'?fmtDur(sec):Math.round(sec/60)}if(o.fc)FORM.hr=String(Math.round(o.fc));if(o.date&&/^\d{4}-\d\d-\d\d$/.test(o.date))FORM.d=o.date;
  FORM.imp='Lu sur la capture : '+[o.km?fr(o.km,2)+' km':'',o.duree||'',o.fc?'FC '+Math.round(o.fc):''].filter(Boolean).join(' · ')+'. Je vérifie avant d’enregistrer.';drawSheet();toast('Capture lue')}
 catch(e){toast(e&&e.code==='rate_limited'?'Trop de lectures, réessaie dans un moment':'Capture non lue : saisie à la main')}}
const coroBtn=mode=>SMP?`<label class="btn wide" style="margin-top:8px;cursor:pointer;border-color:rgba(53,224,138,.5)">📷 Lire une capture d’écran Coros<input type="file" accept="image/*" data-a="coroImg" data-m="${mode}" hidden></label>`:'';

/* ================= V10 ================= */
/* ---------- navigation ---------- */
function done(){const p=NAV[NAV.length-1];if(SH&&p&&p.r!==shStart&&p.r!==shAct)A.back();else closeSheet()}

/* ---------- début de l'appli et cycles ---------- */
const keyMon=k=>{const [yy,ww]=k.split('-W').map(Number);return addDays(monday(new Date(yy,0,4)),(ww-1)*7)};
const wkDiff=(a,b)=>Math.round((keyMon(b)-keyMon(a))/(7*864e5));
function isDeload(k){const c=S.core;if(c.period===false||!c.cycStart||k<c.cycStart)return false;return wkDiff(c.cycStart,k)%4===3}
function cycPos(k=curKey()){const c=S.core;if(c.period===false||!c.cycStart||k<c.cycStart)return null;return wkDiff(c.cycStart,k)%4+1}
function startFactor(k){const sd=S.core.startDate;if(!sd)return 1;const sk=wkey(pdate(sd));if(k<sk)return 0;if(k>sk)return 1;const end=addDays(keyMon(k),6);return clamp((Math.round((end-pdate(sd))/864e5)+1)/7,1/7,1)}
function cycCard(){const p=cycPos();if(p==null)return '';const dl=p===4;
 return `<div class="cycline${dl?' dl':''}"><span>${dl?'Semaine de décharge : objectifs à 60 %, je récupère':'Cycle : semaine '+p+' sur 3 de progression'}</span><span class="cycdots">${[1,2,3,4].map(i=>`<i class="${i<p?'on':i===p?'cur':''}${i===4?' d':''}"></i>`).join('')}</span></div>`}

/* ---------- plafond selon RIR / RPE et blessures ---------- */
const LOWLEG=/achille|tibia|mollet|cheville|genou/;
function painWeek(pk){if(!pk)return null;const m=keyMon(pk),ds=new Set(Array.from({length:7},(_,i)=>dstr(addDays(m,i))));let mx=null;S.core.injuries.filter(x=>LOWLEG.test(x.zone)&&(!x.healed||ds.has(x.healed))).forEach(x=>(x.hist||[]).forEach(h=>{if(ds.has(h.d))mx=Math.max(mx||0,h.i)}));return mx}
function holdOf(m,pw,pk){if(!pw)return {f:GROWTH};
 if(m.id.startsWith('g:')&&m.id!=='g:temps'){const g=m.id.slice(2);const r=[];(pw.sessions||[]).filter(s=>s.sport==='muscu').forEach(s=>(s.exos||[]).forEach(x=>{const e=EX[x.ex];if(e&&e.g===g)x.sets.forEach(z=>{if(z.rir!=null)r.push(z.rir)})}));
  if(r.length>=3){const a=r.reduce((x,y)=>x+y,0)/r.length;if(a<=1)return {f:1,txt:'Objectif maintenu : séries très dures la semaine passée (RIR moyen '+fr(a,1)+').'};}return {f:GROWTH}}
 if(m.id.startsWith('c:')){const pain=painWeek(pk);if(pain!=null){if(pain>=5)return {f:.85,txt:'Volume réduit de 15 % : douleur tendon / tibia à '+pain+'/10 la semaine passée.'};if(pain>=3)return {f:1,txt:'Objectif maintenu : douleur tendon / tibia à '+pain+'/10 la semaine passée.'}}
  const rp=(pw.sessions||[]).filter(s=>s.sport==='course'&&s.rpe).map(s=>s.rpe);if(rp.length>=2){const a=rp.reduce((x,y)=>x+y,0)/rp.length;if(a>=8)return {f:1,txt:'Objectif maintenu : sorties très dures la semaine passée (RPE moyen '+fr(a,1)+').'}}
  return {f:GROWTH,txt:pain!=null?'Progression autorisée : douleur ≤ 2/10 la semaine passée.':''}}
 return {f:GROWTH}}

/* ---------- premier lancement ---------- */
const EQUIP=[['barre-traction','Barre de traction'],['dips','Barres à dips'],['anneaux','Anneaux'],['halteres','Haltères'],['banc','Banc'],['elastiques','Élastiques'],['kb','Kettlebells'],['barre','Barre et disques'],['salle','Salle de sport (machines)']];
function shOnb(){const f=FORM,st=f.st||0,p=S.core.profile;const dots=`<div class="cycdots" style="justify-content:center;margin:4px 0 10px">${[0,1,2].map(i=>`<i class="${i<st?'on':i===st?'cur':''}"></i>`).join('')}</div>`;
 if(st===0)return `${dots}<h2>Bienvenue dans Prépa Physique</h2><p class="muted" style="margin:0 0 8px">Trois écrans pour régler l’appli sur moi.</p><div class="g2"><div><label class="f">Poids (kg)</label><input inputmode="decimal" value="${frIn(p.poids)}" data-in="onb" data-f="poids"></div><div><label class="f">Taille (cm)</label><input inputmode="numeric" value="${p.taille||''}" data-in="onb" data-f="taille"></div></div><div class="g2"><div><label class="f">Âge</label><input inputmode="numeric" value="${p.age||''}" data-in="onb" data-f="age"></div><div><label class="f">FC au repos</label><input inputmode="numeric" value="${p.fcRepos||''}" data-in="onb" data-f="fcRepos"></div></div><label class="f">FC maximale (si je la connais, sinon 220 − âge)</label><input inputmode="numeric" value="${p.fcMax||''}" data-in="onb" data-f="fcMax"><button class="btn pri wide" style="margin-top:16px" data-a="onbNext">Suivant</button>`;
 if(st===1){const eq=S.core.equip||[];return `${dots}<h2>Mon matériel</h2><p class="muted" style="margin:0 0 8px">Les exercices proposés en tiennent compte.</p><div class="list">${EQUIP.map(([k,n])=>`<button class="li" data-a="onbEq" data-k="${k}"><span class="ok" style="width:36px;height:36px;flex:none;${eq.includes(k)?'background:var(--neon);color:#120a1e;border-color:transparent':''}">${eq.includes(k)?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':''}</span><span class="grow"><b>${n}</b></span></button>`).join('')}</div><label class="f">Je préfère surtout</label>${eqcChips()}<button class="btn pri wide" style="margin-top:16px" data-a="onbNext">Suivant</button>`}
 return `${dots}<h2>Mes tests de départ</h2><p class="muted">Une série au maximum par exercice (reps au poids du corps, ou 10 RM avec charge) règle mes points. Je peux les faire maintenant ou plus tard, depuis « Échelle des points et calibrage ».</p><button class="btn wide" style="margin-top:8px" data-a="onbTests">Faire mes tests maintenant</button><button class="btn pri wide" style="margin-top:10px" data-a="onbEnd">C’est parti</button>`}

/* ---------- tags de séance ---------- */
const TAGS=['En forme','Mal dormi','Fatigué','Stress','Pressé','Chaleur','Froid','Douleur'];
function tagChips(){const t=FORM.tags||[];return `<label class="f">Contexte (facultatif)</label><div class="chips">${TAGS.map(x=>`<button class="chip xs ${t.includes(x)?'on':''}" data-a="tagTog" data-v="${x}">${x}</button>`).join('')}</div>`}

/* ---------- objectif du cycle ---------- */
const secTxt=x=>x<60?Math.round(x)+' s':fmtDur(x);
function objCur(o){const t=TK[o.k];if(!t)return null;const x=curVal(t);let v=x?x.v:null;if(o.k==='5k'){const p=pred5k();if(p&&(v==null||p.t<v))v=p.t}return v}
function objCard(){const o=S.core.objC;if(!o||!TK[o.k])return `<button class="card btn wide" style="justify-content:space-between;min-height:54px" data-a="objEdit"><span>Fixer mon objectif du cycle</span><span class="tiny" style="color:var(--neon)">par ex. 5 km en 19:00 ›</span></button>`;
 const t=TK[o.k],cur=objCur(o),dl=Math.ceil((pdate(o.d)-pdate(today()))/864e5);const lower=t.type==='time';const gap=cur==null?null:(lower?cur-o.v:o.v-cur);const wk=Math.max(1,dl/7);
 const ok=gap!=null&&gap<=0;const gtxt=gap==null?'Pas encore de mesure':ok?'Objectif atteint !':(lower?'encore '+secTxt(gap)+' à gagner · '+secTxt(gap/wk)+' par semaine':'encore '+fr(gap,1)+' · '+fr(gap/wk,1)+' par semaine');
 return `<section class="card neon" style="--c:#ffd36b"><div class="between"><div class="h2" style="margin:0">Mon objectif du cycle</div><button class="btn sm ghost" data-a="objEdit">Modifier</button></div><p style="margin:6px 0 2px"><b>${esc(t.n)} en ${thTxt(t,o.v)}</b> d’ici le ${dayLabel(o.d)}</p><div class="kpis" style="margin-top:8px"><div class="kpi"><b>${dl>0?'J−'+dl:'Jour J'}</b><small>compte à rebours</small></div><div class="kpi"><b>${cur!=null?thTxt(t,cur):'–'}</b><small>${o.k==='5k'?'estimé / record':'actuel'}</small></div><div class="kpi"><b style="color:${ok?'#35e08a':'#ffd36b'}">${gap==null?'–':ok?'✓':(lower?'−'+secTxt(gap):'+'+fr(gap,1))}</b><small>écart</small></div></div><p class="tiny" style="margin:8px 0 0">${gtxt}</p></section>`}
function shObj(){const f=FORM;const ts=TESTS.filter(t=>t.type==='time'||t.type==='reps'||t.type==='ratio');const t=TK[f.k];
 return `<h2>Mon objectif du cycle</h2><label class="f">Test</label><div class="chips">${ts.map(x=>`<button class="chip xs ${f.k===x.k?'on':''}" data-a="fset" data-k="k" data-v="${x.k}">${esc(x.n)}</button>`).join('')}</div>${t?`<label class="f">Objectif ${t.type==='time'?'(temps, ex. 19:00)':''}</label><input value="${esc(f.v||'')}" data-in="form" data-f="v" placeholder="${t.type==='time'?'19:00':'20'}"><label class="f">Date</label><input type="date" value="${esc(f.d||'')}" data-in="form" data-f="d"><button class="btn pri wide" style="margin-top:14px;--c:#ffd36b" data-a="objSave">Enregistrer</button>`:''}${S.core.objC?'<button class="btn ghost wide dang" style="margin-top:8px" data-a="objDel">Supprimer l’objectif</button>':''}`}
function shStart2(){return `<h2>Je compte à partir du</h2><p class="muted" style="margin:0 0 8px">Les semaines avant cette date ne comptent pas dans mon rang de régularité, et la première semaine est calculée au prorata des jours restants.</p><input type="date" value="${esc(FORM.d)}" data-in="form" data-f="d"><button class="btn pri wide" style="margin-top:14px" data-a="startSave">Enregistrer</button>`}

const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const PEN='<svg viewBox="0 0 24 24"><path d="M4 20l4.5-1 10-10-3.5-3.5-10 10z"/><path d="M13.5 7l3.5 3.5"/></svg>';

Object.assign(A,{
 onbNext:()=>{FORM.st=(FORM.st||0)+1;touch('core');drawSheet();$('#sheet').scrollTop=0},
 onbEq:d=>{const e=S.core.equip=S.core.equip||[];const i=e.indexOf(d.k);if(i>=0)e.splice(i,1);else e.push(d.k);drawSheet()},
 onbEnd:()=>{S.core.onb=1;touch('core');closeSheet();toast('C’est parti !')},
 onbTests:()=>{S.core.onb=1;touch('core');closeSheet();sheet(shCal)},
 onbRedo:()=>{FORM={st:0};sheet(shOnb)},
 tagTog:d=>{const t=FORM.tags=FORM.tags||[];const i=t.indexOf(d.v);if(i>=0)t.splice(i,1);else t.push(d.v);drawSheet()},
 objEdit:()=>{const o=S.core.objC;FORM=o?{k:o.k,v:TK[o.k]&&TK[o.k].type==='time'?fmtDur(o.v):String(o.v),d:o.d}:{k:'5k',v:'19:00',d:dstr(addDays(new Date(),120))};sheet(shObj)},
 objSave:()=>{const f=FORM,t=TK[f.k];if(!t)return;const v=t.type==='time'?parseDur(f.v):num(f.v);if(!v||!f.d){toast('Objectif ou date manquant');return}S.core.objC={k:f.k,v,d:f.d};S.core.goals[f.k]=v;touch('core');closeSheet();toast('Objectif enregistré')},
 objDel:()=>{delete S.core.objC;touch('core');closeSheet()},
 startEdit:()=>{FORM={d:S.core.startDate||today()};sheet(shStart2)},
 startSave:()=>{if(!FORM.d)return;S.core.startDate=FORM.d;touch('core');closeSheet();toast('Date de début enregistrée')},
 syLogin:async()=>{const PA=window.PALIER_AUTH;const e=await PA.login((FORM.syM||'').trim(),FORM.syP||'');toast(e||'Connecté : synchronisation en cours');render()},
 syReg:async()=>{const PA=window.PALIER_AUTH;const e=await PA.register((FORM.syM||'').trim(),FORM.syP||'');toast(e||'Compte créé : synchronisation en cours');render()},
 syReset:async()=>{const PA=window.PALIER_AUTH;if(!FORM.syM){toast('Écris ton e-mail d’abord');return}const e=await PA.reset(FORM.syM.trim());toast(e||'E-mail de réinitialisation envoyé')},
 syLogout:()=>confirmBox('Me déconnecter ?','Les données restent sur ce téléphone. La synchronisation s’arrête jusqu’à la prochaine connexion.','Me déconnecter',()=>{window.PALIER_AUTH.logout();DB=null;UID=null;setSync('local')}),
 bkPaste:()=>{FORM={txt:''};sheet(()=>`<h2>Coller une sauvegarde</h2><p class="muted" style="margin:0 0 8px">Je colle ici le texte copié avec « Copier la sauvegarde ».</p><textarea style="min-height:140px" data-in="form" data-f="txt" placeholder="{&quot;core&quot;:…"></textarea><button class="btn pri wide" style="margin-top:12px" data-a="bkPasteGo">Restaurer</button>`)},
 bkPasteGo:()=>{const t=(FORM.txt||'').trim();if(!t){toast('Rien à restaurer');return}closeSheet();doImport(t)},
 periodTog:()=>{S.core.period=S.core.period===false;if(S.core.period&&!S.core.cycStart)S.core.cycStart=curKey();touch('core');render();toast(S.core.period?'Cycles 3 + 1 activés':'Cycles désactivés')},
});

/* ================= accueil simplifié (essai) ================= */
let H2MORE=false,H2DET=false;
function formeMini(){const f=forme();if(!f)return `<div class="fmini"><span class="tiny">Ma note du jour arrive dès que je remplis ma nuit ou mon mental ↓</span></div>`;const col=qCol(f.v);
 const fd=dayOf('food',today());const nu=fd&&fd.items&&fd.items.length&&fd.sc!=null?fd.sc:null;
 return `<button class="fmini" style="--c:${col};width:100%;text-align:left;color:inherit;cursor:pointer" data-a="fmDet" aria-expanded="${FMDET}"><b class="fnum">${f.v}</b><span class="grow"><b>Ma note du jour</b><small>${esc(f.adv)}</small></span><span class="tiny" style="color:var(--dim)">${FMDET?'⌃':'⌄'}</span></button>${FMDET?`<div class="fmdet">${f.parts.map(([n,v])=>`<div class="injrow tiny"><span>${n==='Récup'?'Récupération':n}</span><b style="color:${qCol(v)}">${v}</b></div>`).join('')}${nu!=null?`<div class="injrow tiny"><span>Alimentation<small>à part : ne compte pas dans la note du jour</small></span><b style="color:${qCol(nu)}">${nu}</b></div>`:''}</div>`:''}`}
let FMDET=false,NDET={};
const qCol=v=>v>=75?'#35e08a':v>=55?'#ffd36b':v>=40?'#ff9f43':'#ff5f7a';
const qWord=v=>v>=75?'Bien':v>=55?'Correct':v>=40?'Moyen':'À revoir';
/* 2.7 : mosaïque — tuiles avec l'info clé, un toucher déplie le détail de la tuile (une à la fois) */
let MZ={};
function mzGrid(key,items,cols){const op=MZ[key];return `<div class="mz" style="grid-template-columns:repeat(${cols||2},1fr)">${items.map(t=>{const on=t.panel&&op===t.id;return `<button class="mzt${on?' on':''}" style="--c:${t.c||'var(--neon)'}" ${t.a?`data-a="${t.a}"${t.da||''}`:t.panel?`data-a="mzT" data-k="${key}" data-v="${t.id}" aria-expanded="${on}"`:'disabled'}><span class="mzh"><svg viewBox="0 0 24 24">${t.ic}</svg><span>${t.lab}</span>${t.panel?`<i>${on?'⌃':'⌄'}</i>`:''}</span><b class="mzv"${t.vc?` style="color:${t.vc}"`:''}>${t.val}</b>${t.sub?`<small>${t.sub}</small>`:''}</button>`}).join('')}</div>${(()=>{const t=items.find(x=>x.panel&&x.id===op);return t?`<div class="mzp" style="--c:${t.c||'var(--neon)'}">${t.panel()}</div>`:''})()}`}
Object.assign(A,{mzT:d=>{MZ[d.k]=MZ[d.k]===d.v?null:d.v;SH?drawSheet():render()}});
function foldBtn(k,lab){return `<button class="tgtb tiny" style="display:block;margin-top:10px;color:var(--dim)" data-a="ndet" data-k="${k}">${NDET[k]?'Masquer le détail ⌃':(lab||'Voir le détail')+' ⌄'}</button>`}
Object.assign(A,{fmDet:()=>{FMDET=!FMDET;render()},ndet:d=>{NDET[d.k]=!NDET[d.k];SH?drawSheet():render()}});
function vSemaine2(){const w=W();let h='';
 if(LIVE)h+=`<button class="card btn wide pri" style="--c:var(--mu);min-height:54px;justify-content:space-between" data-a="tab" data-v="live"><span>Séance renforcement en cours</span><span id="liveMini">${fmtDur((Date.now()-LIVE.start)/1000)}</span></button>`;
 const tot=Math.round((ringPct(w,'muscu')+ringPct(w,'course')+ringPct(w,'basket'))/3*100);
 h+=`<div class="blk">Aujourd’hui</div>`+retestCard()+weekRecapCard()+formeMini()+todayCard()+tiles()+injCard()+fbCard();
 const sp=scoreParts(w),mr=monthReg(new Date().getFullYear(),new Date().getMonth());
 h+=`<div class="blk">Ma semaine</div><section class="card neon"><div class="pcthero"><b>${tot}<small> %</small></b><span>de mes objectifs de la semaine</span></div><div class="rings">${['muscu','course','basket'].map(s=>{const p=ringPct(w,s);return `<button class="ring" data-a="sport" data-s="${s}" aria-label="${SPORT[s].n} ${Math.round(p*100)} %">${ringSVG(p,SPORT[s].c,s)}<b>${SPORT[s].n}</b><small style="color:${SPORT[s].c}">${Math.round(p*100)} %</small></button>`}).join('')}</div>${cycCard().replace('class="cycline','style="margin:10px 0 0" class="cycline')}
 <button class="tgtb tiny" style="display:block;margin-top:10px;color:var(--dim)" data-a="h2det">${H2DET?'Masquer le détail ⌃':'Détail : points et rang du mois ⌄'}</button>${H2DET?`<div class="injrow tiny"><span>Score total</span><b>${fr(sp.tot[0],0)} / ${fr(sp.tot[1],0)} pts</b></div><button class="injrow tiny" style="width:100%;background:none;border-left:0;border-right:0;border-top:0;color:inherit;cursor:pointer" data-a="tab" data-v="rangs"><span>Rang de régularité du mois</span><b style="color:${mr.rank!=null?RCOLS[mr.rank]:'var(--dim)'}">${mr.rank!=null?RANKS[mr.rank]:'à venir'} ›</b></button>`:''}</section>`;
 const n=(w.sessions||[]).length;
 h+=`<button class="qhead" data-a="h2more"><span>Le reste · ${n} séance${n>1?'s':''}</span><span class="tiny">${H2MORE?'Replier ⌃':'Voir ⌄'}</span></button>`;
 if(H2MORE)h+=sessCard(w)+formeCard()+lightCard(w);
 h+=homeSwitch();return h}
const homeSwitch=()=>'';const homeSwitchOld=()=>`<button class="btn sm ghost wide" style="margin:14px 0 4px;color:var(--neon)" data-a="homeV">${S.core.homeV==='v2'?'Revenir à l’accueil classique':'Essayer l’accueil simplifié'}</button>`;
Object.assign(A,{
 h2more:()=>{H2MORE=!H2MORE;render()},
 h2det:()=>{H2DET=!H2DET;render()},
 homeV:()=>{S.core.homeV=S.core.homeV==='v2'?'v1':'v2';touch('core');ANIM=true;window.scrollTo(0,0);render();toast(S.core.homeV==='v2'?'Accueil simplifié':'Accueil classique')},
});

/* ================= V11 ================= */
/* ---------- compteur ±1 / ±5 ---------- */
function qSteps(m,i){if(isG(m))return slotX(m.id.slice(2),i||0).u==='s'?[5,15]:[1,5];return m.unit==='min'?[5,15]:m.unit==='tirs'?[1,5]:[1,5]}
let QREST=null;
function qRestLater(e){clearTimeout(QREST);QREST=setTimeout(()=>{if(e)restStart(restFor(e))},2000)}

/* ---------- tous mes exercices ---------- */
function slotRow(g,i,w,m,stT,big){const x=slotX(g,i),done=exPtsWeek(w,x.id),ok=done>=stT-1e-6;
 const tag=x.sub?'<span class="subb">Pour aujourd’hui</span>':x.miss?'<span class="subb miss">Matériel manquant</span>':'';
 if(big)return `<div class="slot big" id="slot-${g}-${i}"><button class="slotb" data-a="slotOpen" data-g="${g}" data-i="${i}" aria-label="Ouvrir ${esc(x.name)}"><span class="bimg">${figSVG(x.id,'big',x.lv)}<i class="pf" style="--c:${PROFC[x.prof]}" title="${PROFN[x.prof]}">${x.prof==='E'?'É':x.prof}</i>${tag}</span><span class="binfo"><span class="grow"><b class="slotn">${esc(x.name)}${isCal(x.id)?'':' <i class="ncd" title="Non calibré"></i>'}</b><small>${x.u==='s'?'secondes':'reps'} · ${fr(x.per,1)} pt${x.per>=2?'s':''}/${x.u==='s'?'s':'rep'}${(m=>m?' · <b style="color:var(--mu)">1RM '+(m.lest?'+':'')+fr(m.v,0)+' kg</b>':'')((S.core.max||{})[x.id])}</small></span><span class="num" style="text-align:right"><em class="sdone"${ok?' style="color:#35e08a"':''}>${fr(done/x.per,0)}</em> / ${fr(stT/x.per,0)}</span><span class="chev">›</span></span></button></div>`;
 return `<div class="slot slim" id="slot-${g}-${i}"><button class="slotl" data-a="slotOpen" data-g="${g}" data-i="${i}" aria-label="Ouvrir ${esc(x.name)}"><span class="thumbc"><span class="thumb">${figSVG(x.id,'thumb',x.lv)}</span><i class="pf" style="--c:${PROFC[x.prof]}" title="${PROFN[x.prof]}">${x.prof==='E'?'É':x.prof}</i></span><span class="grow"><b class="slotn">${esc(x.name)}${isCal(x.id)?'':' <i class="ncd" title="Non calibré"></i>'}</b><small>${x.sub?'<b style="color:#ffd36b">Pour aujourd’hui</b> · ':x.miss?'<b style="color:#ff9a4d">Matériel manquant</b> · ':''}${x.u==='s'?'secondes':'reps'} · ${fr(x.per,1)} pt${x.per>=2?'s':''}/${x.u==='s'?'s':'rep'}${(m=>m?' · <b style="color:var(--mu)">1RM '+(m.lest?'+':'')+fr(m.v,0)+' kg</b>':'')((S.core.max||{})[x.id])}</small></span><span class="num" style="text-align:right"><em class="sdone"${ok?' style="color:#35e08a"':''}>${fr(done/x.per,0)}</em> / ${fr(stT/x.per,0)}</span><span class="chev">›</span></button></div>`}
function shSlot(){const f=FORM,g=f.g,i=f.i,w=W(),m=S.core.missions.muscu.find(z=>z.id==='g:'+g);if(!m)return '';const t=w.targets[m.id]||0,stT=t/nSlots(g),x=slotX(g,i),done=exPtsWeek(w,x.id),sg=sugUp(x.id);
 const pct=stT?Math.min(100,done/stT*100):0;
 return `<h2>${esc(x.name)}</h2><p class="muted" style="margin:0 0 8px">${esc(GROUPS[g])} · <span style="color:${PROFC[x.prof]}">${PROFN[x.prof]}</span> <span class="tiny">(${x.prof==='E'?'muscle travaillé en position étirée':x.prof==='C'?'muscle travaillé en position contractée':'muscle travaillé à mi-course'})</span></p>
 ${rmBox(x.id)}
 ${x.sub?`<p class="tiny" style="margin:0 0 8px;color:#ffd36b">Pour aujourd’hui, à la place de ${esc((EX[x.sub]||{}).n||'')} (matériel du jour).</p>`:x.miss?'<p class="tiny" style="margin:0 0 8px;color:#ff9a4d">Matériel manquant aujourd’hui et pas de remplaçant trouvé.</p>':''}
 <div class="bigfig anb">${figSVG(x.id,'big',x.lv)}</div>
 <div class="scorebox" style="--c:${pct>=100?'#35e08a':SPORT.muscu.c};margin-top:10px"><span>Cette semaine</span><b class="num"><em>${fr(done/x.per,0)}</em> / ${fr(stT/x.per,0)} <small>${x.u==='s'?'s':'reps'}</small></b></div>
 <div class="bar" style="--c:${pct>=100?'#35e08a':SPORT.muscu.c};margin:6px 0 12px"><i style="width:${pct}%"></i></div>
 <div class="mbtns big">${qtyCtl(m,i)}</div>
 ${!x.sub&&(x.e.kind==='L'||x.e.kind==='c')?`<div class="h3">${x.e.kind==='L'?'Mon niveau':'Ma charge'}</div>${slEditor(g,i,x).replace(/<button class="btn sm" data-a="slEd" data-k="">OK<\/button>/,'')}`:''}
 ${sg?`<p class="tiny" style="margin:8px 0 0">↑ Prêt à progresser : ${esc(sg.txt)}</p>`:''}
 <div class="g2" style="margin-top:14px">${isCal(x.id)?'<button class="btn" data-a="calEx" data-ex="'+x.id+'">Refaire mon test</button>':'<button class="btn" style="border-color:#ffd36b88;color:#ffd36b" data-a="calEx" data-ex="'+x.id+'">Non calibré · tester</button>'}<button class="btn" data-a="mexPick" data-g="${g}" data-i="${i}">Changer d’exercice</button></div>
 <button class="btn wide ghost" style="margin-top:8px" data-a="exInfo" data-ex="${x.id}">Fiche technique et niveaux</button>`}
const GCOL={dos:'#4d7dff',pecs:'#ff6b9a',epaules:'#ffb06b',jambes:'#35e08a',post:'#2fd4c0',triceps:'#d878ff',biceps:'#ffd36b',abdos:'#7fd8ff',lombaires:'#ff8a5c'};
function shAllEx(){const w=W(),col=SPORT.muscu.c;let h=`<h2>Tous mes exercices</h2><p class="muted" style="margin:0 0 6px">Mes exercices de la semaine, muscle par muscle, pour enchaîner les ajouts rapides.</p>${dayChips(qday(),'qday')}`;
 S.core.missions.muscu.filter(isG).forEach(m=>{const g=m.id.slice(2),t=w.targets[m.id]||0;if(!t)return;const v=w.progress[m.id]||0,n=nSlots(g);
  const gc=GCOL[g]||col;h+=`<div class="allbox" style="--c:${gc}"><div class="allg"><span style="width:34px;flex:none">${muscleIco(g,v>=t?'#35e08a':gc)}</span><b class="grow" style="color:${gc}">${esc(GROUPS[g])}</b><span class="num"><em>${fr(v,0)}</em> / ${fr(t,0)} pts</span></div><div class="bar" style="--c:${v>=t?'#35e08a':gc};margin:4px 0 2px"><i style="width:${Math.min(100,v/t*100)}%"></i></div>`;
  for(let i=0;i<n;i++)h+=slotRow(g,i,w,m,t/n);h+='</div>'});
 return h}

/* ---------- exercice rapide ---------- */
function recentEx(){const seen=[],add=id=>{if(id&&EX[id]&&!seen.includes(id))seen.push(id)};
 Object.values(S.weeks).sort((a,b)=>(b.key||'')>(a.key||'')?1:-1).forEach(w=>{(w.quick||[]).slice().reverse().forEach(q=>add(q.ex));(w.sessions||[]).slice().sort((a,b)=>b.t-a.t).forEach(s=>(s.exos||[]).forEach(x=>add(x.ex)))});return seen.slice(0,8)}
function qxDefSet(e){if(e.kind==='L')return {lv:lvlOf(e.lf),reps:10,kg:0,rir:null};if(e.kind==='c')return {kg:(S.core.last[e.id]&&S.core.last[e.id].kg)||defKg(e),reps:10,rir:null};return {kg:0,reps:e.kind==='t'?30:10,rir:null}}
function qxItems(q){if(q){const L=fsort(Object.values(EX),q,exText).slice(0,25);return L.map(e=>exLi(e,'qxPick')).join('')||`<p class="empty">Aucun exercice trouvé pour « ${esc(q)} ». J’essaie un autre mot ou je crée l’exercice.</p><button class="btn wide" style="margin-top:8px;border-style:dashed" data-a="qxNew">+ Créer un nouvel exercice</button>`}
 const f=FORM;if(f.g)return `<button class="btn sm" style="margin:0 0 8px" data-a="qxG" data-g="">← Tous les muscles</button><div class="h3" style="margin-top:0">${esc(GROUPS[f.g])}</div>${grpEx(f.g).map(e=>exLi(e,'qxPick')).join('')}<button class="btn wide" style="margin-top:10px;border-style:dashed" data-a="qxNew">+ Créer un nouvel exercice</button>`;
 const rec=recentEx().slice(0,2).map(id=>EX[id]);const col=SPORT.muscu.c;
 return `${rec.length?`<div class="h3" style="margin-top:0">Récents</div>${rec.map(e=>exLi(e,'qxPick')).join('')}`:''}<div class="h3">Par muscle</div><div class="mosaic">${Object.keys(GROUPS).map(g=>`<button class="mtile" data-a="qxG" data-g="${g}"><span style="width:34px;margin:0 auto">${muscleIco(g,col)}</span><b>${esc(GROUPS[g])}</b></button>`).join('')}</div><button class="btn wide" style="margin-top:12px;border-style:dashed" data-a="qxNew">+ Créer un nouvel exercice</button>`}
function shQuickEx(){const f=FORM;
 if(!f.ex)return `<h2>${f.live?'Renforcement':'Exercice rapide'}</h2>${f.live?`<div class="chips" style="--c:var(--mu);margin:0 0 10px">${lastMuscu()?'<button class="chip" data-a="liveNew" data-m="last">↻ Refaire ma dernière</button>':''}<button class="chip" data-a="express">Séance express</button><button class="chip" data-a="liveNew" data-m="missions">Missions restantes</button><button class="chip" data-a="liveNew" data-m="free">Séance libre</button>${(S.core.programs||[]).length?'<button class="chip" data-a="startMuMore">Mes programmes</button>':''}</div>${wodTiles()}<p class="muted" style="margin:12px 0 8px">Ou je choisis un exercice : la séance démarre avec lui.</p>`:'<p class="muted" style="margin:0 0 8px">J’enregistre mes séries d’un exercice sans ouvrir de séance complète.</p>'}<div class="srch"><input id="qxQ" placeholder="Rechercher ou dicter un exercice" value="${esc(f.q||'')}" data-in="form" data-f="q" data-live="qxList" autocomplete="off"><button class="micb${VOICE?' on':''}" data-a="exVoice" aria-label="Dicter le nom de l’exercice"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg></button></div>${VOICE?'<p class="tiny" style="color:var(--neon);margin:6px 0 0">Je t’écoute…</p>':''}<div class="list" id="qxList" style="margin-top:12px">${qxItems(f.q)}</div>`;
 const e=EX[f.ex];const dch=dayChips(f.d||today(),'qxDay');const u=j=>e.kind==='t'||(e.kind==='L'&&lvUnit(e.lf,f.sets[j].lv)==='s')?'s':'reps';const tot=f.sets.reduce((a,s)=>a+ptsOf(e,s.reps,s.kg,s.lv),0);
 let h=`<div class="row" style="flex-wrap:nowrap;gap:12px"><span class="thumb">${figSVG(f.ex,'thumb')}</span><div class="grow"><h2 style="margin:0">${esc(e.kind==='L'?LVF[e.lf].n.replace(' · niveaux',''):e.n)}</h2><span class="tag">${esc(GROUPS[e.g])}</span></div><button class="btn sm ghost" data-a="qxChange">Changer</button></div>${dch}`;
 f.sets.forEach((s,j)=>{h+=`<div class="qxset"><div class="between"><b>Série ${j+1}</b><span class="row" style="flex-wrap:nowrap"><span class="num"><em>${fr(ptsOf(e,s.reps,s.kg,s.lv),0)}</em> pts</span>${f.sets.length>1?`<button class="trash" data-a="qxDel" data-j="${j}" aria-label="Retirer la série">${TRASH}</button>`:''}</span></div>`;
  if(e.kind==='L')h+=`<div class="qxrow"><span class="tiny">Niveau</span><div class="stepper"><button data-a="qxSt" data-j="${j}" data-f="lv" data-d="-1" aria-label="Niveau inférieur">−</button><input inputmode="numeric" value="${s.lv}" data-in="qx" data-j="${j}" data-f="lv"><button data-a="qxSt" data-j="${j}" data-f="lv" data-d="1" aria-label="Niveau supérieur">+</button></div></div><p class="lvn">${esc(lvName(e.lf,s.lv))}</p>`;
  if(e.kind==='c'||e.kind==='p'){const st=e.eq==='haltere'?1:2.5;h+=`<div class="qxrow"><span class="tiny">${e.kind==='p'?'Lest (kg)':'Charge (kg)'}</span><div class="stepper"><button data-a="qxSt" data-j="${j}" data-f="kg" data-d="${-st}" aria-label="Moins lourd">−</button><input inputmode="decimal" value="${frIn(s.kg)}" data-in="qx" data-j="${j}" data-f="kg"><button data-a="qxSt" data-j="${j}" data-f="kg" data-d="${st}" aria-label="Plus lourd">+</button></div></div>`}
  const r=u(j)==='s'?[5,15]:[1,5];h+=`<div class="qxrow"><span class="tiny">${u(j)==='s'?'Secondes':'Répétitions'}</span><div class="cnt"><button class="btn pm" data-a="qxSt" data-j="${j}" data-f="reps" data-d="${-r[1]}">−${r[1]}</button><button class="btn pm" data-a="qxSt" data-j="${j}" data-f="reps" data-d="${-r[0]}">−${r[0]}</button><input class="qty" inputmode="numeric" value="${s.reps}" data-in="qx" data-j="${j}" data-f="reps"><button class="btn pm" data-a="qxSt" data-j="${j}" data-f="reps" data-d="${r[0]}">+${r[0]}</button><button class="btn pm" data-a="qxSt" data-j="${j}" data-f="reps" data-d="${r[1]}">+${r[1]}</button></div></div>
  <div class="g5 qxrir">${[4,3,2,1,0].map(v=>`<button class="${s.rir===v?'on':''}" data-a="qxRir" data-j="${j}" data-v="${v}">${v===4?'4+':v}</button>`).join('')}</div><p class="tiny" style="margin:2px 0 0">RIR facultatif : reps en réserve (0 = échec).</p></div>`});
 h+=`<button class="btn wide" style="margin-top:10px" data-a="qxAdd">+ Série (copie de la précédente)</button><button class="btn pri wide" style="margin-top:12px;--c:var(--mu)" data-a="qxSave">Enregistrer · +${fr(tot,0)} pts</button>`;return h}

/* ---------- sommeil ---------- */
const NEEDDEF=495;
const sNeed=()=>S.core.sleepNeed||NEEDDEF;
const hm=min=>Math.floor(min/60)+' h'+(min%60?' '+p2(Math.round(min%60)):'');
const REVS=[100,65,35,10],ENDOS={Rapide:100,Moyen:70,Long:30},FORMES={'Fatigué':20,'Moyen':60,'En forme':100},TYPER={'Naturel':100,'Réveil-matin':60,'Bruit ou quelqu’un':40};
const CAUSES=['Toilettes','Bruit','Chaleur','Douleur','Autre'];
function regPts(gap){const P=[[15,100],[30,80],[60,50],[90,25],[120,0]];if(gap<=15)return 100;for(let i=1;i<P.length;i++)if(gap<=P[i][0]){const [a,pa]=P[i-1],[b,pb]=P[i];return pa+(pb-pa)*(gap-a)/(b-a)}return 0}
function sleepParts(e,date){const P=[];const min=Math.round(sleepH(e.bed,e.wake)*60),need=sNeed();
 const dS=min>=need?(min>need+120?Math.max(80,100-(min-need-120)/6):100):Math.max(0,100-(need-min)/10*4);P.push({k:'dur',n:'Durée',v:dS,w:.30,t:hm(min)+' / besoin '+hm(need)});
 P.push({k:'rev',n:'Réveils',v:REVS[Math.min(3,e.rev||0)],w:.25,t:(e.rev?(e.rev>=3?'3+':e.rev)+' réveil'+(e.rev>1?'s':''):'Aucun réveil')+((e.cause||[]).length?' · '+e.cause.join(', ').toLowerCase():'')});
 const f=FORMES[e.forme]!=null?FORMES[e.forme]:60,ty=TYPER[e.typeR];P.push({k:'rev2',n:'Réveil',v:ty!=null?.6*f+.4*ty:f,w:.20,t:(e.forme||'Moyen')+(e.typeR?' · '+e.typeR.toLowerCase():'')});
 const pv=sleepRaw(dstr(addDays(pdate(date),-1)));if(pv&&pv.bed&&pv.wake){const db=bedM(e.bed)-bedM(pv.bed),dw=toMin(e.wake)-toMin(pv.wake);const gap=(Math.abs(db)+Math.abs(dw))/2;
  const txt=(d,a,b)=>Math.abs(d)<5?a+' à la même heure':a+' '+Math.round(Math.abs(d))+' min plus '+(d>0?'tard':'tôt');P.push({k:'reg',n:'Régularité',v:regPts(gap),w:.10,t:txt(db,'Couché')+' qu’hier · '+txt(dw,'levé').toLowerCase()})}
 P.push({k:'note',n:'Ressenti',v:(e.note||0)*10,w:.10,t:'Note '+(e.note||0)+'/10'});P.push({k:'endo',n:'Endormissement',v:ENDOS[e.endo]!=null?ENDOS[e.endo]:70,w:.05,t:e.endo||'Moyen'});return P}
function sleepScore(e,date){const P=sleepParts(e,date);const tw=P.reduce((a,p)=>a+p.w,0);return Math.round(clamp(P.reduce((a,p)=>a+p.v*p.w,0)/tw,0,100))}
function sleepDetail(e,date){return `<div class="sdet">${sleepParts(e,date).map(p=>{const c=p.v>=80?'#35e08a':p.v>=55?'#ffd36b':'#ff7a8a';return `<div class="sdr"><span>${p.n}<small>${esc(p.t)}</small></span><span class="sdb"><i style="width:${Math.round(p.v)}%;background:${c}"></i></span><b style="color:${c}">${Math.round(p.v)}</b></div>`}).join('')}</div>`}
function shNeed(){return `<h2>Mon besoin de sommeil</h2><p class="muted" style="margin:0 0 8px">La durée de ma nuit est comparée à ce besoin.</p><div class="chips" style="--c:var(--sl)">${[420,450,480,495,510,540].map(v=>`<button class="chip ${sNeed()===v?'on':''}" data-a="needSet" data-v="${v}">${hm(v)}</button>`).join('')}</div>`}

/* ---------- mental ---------- */
const MINDV=[10,35,60,80,100];

/* ---------- réglages ---------- */
const GEAR='<svg viewBox="0 0 24 24"><path d="M19.19 10.24 L21.48 10.47 L21.48 13.53 L19.19 13.76 L18.33 15.84 L19.78 17.62 L17.62 19.78 L15.84 18.33 L13.76 19.19 L13.53 21.48 L10.47 21.48 L10.24 19.19 L8.16 18.33 L6.38 19.78 L4.22 17.62 L5.67 15.84 L4.81 13.76 L2.52 13.53 L2.52 10.47 L4.81 10.24 L5.67 8.16 L4.22 6.38 L6.38 4.22 L8.16 5.67 L10.24 4.81 L10.47 2.52 L13.53 2.52 L13.76 4.81 L15.84 5.67 L17.62 4.22 L19.78 6.38 L18.33 8.16Z"/><circle cx="12" cy="12" r="3.3"/></svg>';
let SYNCERR=null;
const syncErrTxt=c=>/permission/.test(c||'')?'La base refuse mes données : vérifie les règles Firestore (onglet Règles, puis Publier).':/unauth/.test(c||'')?'Je ne suis plus connecté : reconnecte-toi dans Réglages.':'La sauvegarde en ligne a échoué ('+(c||'erreur')+'). Les données restent sur ce téléphone.';
function syncState(){const PA=window.PALIER_AUTH;if(!PA)return '';if(SYNCERR)return `<div class="syncerr"><b>Erreur de synchronisation</b><span>${esc(SYNCERR)}</span></div>`;return ''}
let LIVESUB=false;
function subscribeLive(){if(LIVESUB||!DB||!UID)return;const col=DB.collection('data/users/'+UID);if(typeof col.onSnapshot!=='function')return;LIVESUB=true;
 col.onSnapshot(sn=>{if(applyRemote(sn.docs)){migrate();EX=EXM();const ae=document.activeElement;if(ae&&/INPUT|TEXTAREA/.test(ae.tagName)){clearTimeout(window.__rr);window.__rr=setTimeout(()=>{render();if(SH)drawSheet()},2500);return}render();if(SH)drawSheet();toast('Mis à jour depuis un autre appareil')}})}
window.addEventListener('palier-sync-err',ev=>{SYNCERR=syncErrTxt(ev.detail);setSync('err');if(TAB==='reglages')render()});
window.addEventListener('palier-sync-ok',()=>{if(SYNCERR){SYNCERR=null;if(TAB==='reglages')render()}if(DB&&UID)setSync('ok')});

Object.assign(A,{
 gear:()=>{if(SH)closeSheet();if(TAB!=='reglages'){TABH.push(TAB);TAB='reglages'}ANIM=true;window.scrollTo(0,0);render()},
 allEx:()=>{FORM={s:'muscu'};sheet(shAllEx)},
 quickEx:()=>{FORM={q:'',ex:null,sets:[]};sheet(shQuickEx);setTimeout(()=>{const i=document.querySelector('#sheet input[data-f=q]');if(i)try{i.focus()}catch(e){}},260)},
 qxPick:d=>{const e=EX[d.ex];if(!e)return;if(FORM.live){newLive('free');LIVE.exos.push({ex:d.ex,sets:[defSet(d.ex),defSet(d.ex),defSet(d.ex)]});liveSave();NAV.length=0;closeSheet();TAB='live';render();clearInterval(liveI);liveI=setInterval(tickLive,1000);return}FORM.ex=d.ex;FORM.sets=[qxDefSet(e)];drawSheet();$('#sheet').scrollTop=0},
 qxChange:()=>{FORM.ex=null;FORM.sets=[];drawSheet()},
 qxSt:d=>{const s=FORM.sets[+d.j],e=EX[FORM.ex];if(!s)return;let v=num(s[d.f])+num(d.d);if(d.f==='lv')v=clamp(v,LVF[e.lf].min||1,8);s[d.f]=Math.max(0,d.f==='kg'?r1(v):Math.round(v));drawSheet()},
 qxRir:d=>{const s=FORM.sets[+d.j];s.rir=s.rir===+d.v?null:+d.v;drawSheet()},
 qxAdd:()=>{const L=FORM.sets[FORM.sets.length-1];FORM.sets.push({...L,rir:null});restStart(restFor(EX[FORM.ex]));drawSheet();const el=$('#sheet');el.scrollTop=el.scrollHeight},
 qxDel:d=>{FORM.sets.splice(+d.j,1);drawSheet()},
 qxSave:()=>{const f=FORM,e=EX[f.ex];const sets=f.sets.filter(s=>s.reps>0).map(s=>{const z={kg:s.kg||0,lv:s.lv,reps:s.reps,done:true,rir:s.rir};z.eq=setEq(e,z);return z});if(!sets.length){toast('Aucune série à enregistrer');return}
  const pts=r1(sets.reduce((a,z)=>a+z.eq,0)),dur=Math.max(2,sets.length*2);const m0=(S.core.max||{})[f.ex],nm=nearRM(f.ex,sets,m0?{v:m0.v}:null);sets.forEach(z=>afterSet(f.ex,e,z));if(nm)setTimeout(()=>nearShow(nm),3400);if(e.kind==='c')S.core.last[f.ex]=Object.assign({},S.core.last[f.ex]||{},{kg:sets[sets.length-1].kg,reps:sets[sets.length-1].reps});if(e.kind==='L'){const L=Math.max(...sets.map(z=>z.lv||0));if(L>lvlOf(e.lf)){S.core.lvl=S.core.lvl||{};S.core.lvl[e.lf]=L}}
  const qd=f.d||today();qxStore({id:uid(),sport:'muscu',d:qd,t:qd===realToday()?Date.now():pdate(qd).getTime()+12*36e5,dur,exos:[{ex:f.ex,sets}],comment:'Exercices rapides',quickEx:1},{['g:'+e.g]:pts});touch('core');closeSheet();toast('Enregistré : '+sets.length+' série'+(sets.length>1?'s':'')+' · +'+fr(pts,0)+' pts')},
 needOpen:()=>{FORM={};sheet(shNeed)},
 needSet:d=>{S.core.sleepNeed=+d.v;touch('core');closeSheet();render();toast('Besoin de sommeil : '+hm(+d.v))},
 slCause:d=>{const c=SLP.cause=SLP.cause||[];const i=c.indexOf(d.v);if(i>=0)c.splice(i,1);else c.push(d.v);render()},
 syncNow:async()=>{if(!DB||!UID){toast('Connecte-toi d’abord');return}toast('Synchronisation…');try{const sn=await DB.collection('data/users/'+UID).get();if(applyRemote(sn.docs)){migrate();EX=EXM()}touch('core',...Object.keys(S.weeks));await flush();render();if(!SYNCERR)toast('Synchronisé')}catch(e){SYNCERR=syncErrTxt(e&&e.code);setSync('err');render()}},
});

const GEARP='M19.19 10.24 L21.48 10.47 L21.48 13.53 L19.19 13.76 L18.33 15.84 L19.78 17.62 L17.62 19.78 L15.84 18.33 L13.76 19.19 L13.53 21.48 L10.47 21.48 L10.24 19.19 L8.16 18.33 L6.38 19.78 L4.22 17.62 L5.67 15.84 L4.81 13.76 L2.52 13.53 L2.52 10.47 L4.81 10.24 L5.67 8.16 L4.22 6.38 L6.38 4.22 L8.16 5.67 L10.24 4.81 L10.47 2.52 L13.53 2.52 L13.76 4.81 L15.84 5.67 L17.62 4.22 L19.78 6.38 L18.33 8.16Z';
const FIGP={f:[
 ['', 'M93 50L100 52L100 66L89 66Z'],
 ['', 'M89 64L100 68L100 74L72 76L80 70Z'],
 ['epaules','M71 77L57 80L48 92L47 109L57 100L66 90L75 84Z'],
 ['pecs','M77 80L99 79L99 113L85 120L69 113L67 97Z'],
 ['biceps','M47 111L58 102L63 113L59 140L51 149L44 137Z'],
 ['', 'M44 150L52 151L52 166L46 192L41 214L35 212L37 182Z'],
 ['', 'M35 215L43 217L44 236L37 241L32 230Z'],
 ['abdos','M86 123L99 121L99 194L92 202L86 186L84 141Z'],
 ['abdos','M69 117L83 124L84 186L77 181L72 152Z'],
 ['', 'M76 184L86 189L92 204L99 212L99 222L88 219L72 205Z'],
 ['jambes','M70 207L86 221L91 240L90 288L82 302L72 298L66 262L66 226Z'],
 ['jambes','M89 223L99 227L97 252L93 262L92 240Z'],
 ['', 'M72 301L84 304L86 321L74 322Z'],
 ['', 'M72 325L86 325L88 360L84 395L78 397L70 360Z'],
 ['', 'M76 400L88 398L90 412L73 414Z']],
b:[
 ['dos','M88 52L100 51L100 127L94 110L77 82L70 77L83 66Z'],
 ['epaules','M70 77L57 80L48 92L47 109L57 100L66 90L76 83Z'],
 ['triceps','M47 111L58 102L64 113L60 140L51 149L44 137Z'],
 ['', 'M44 150L52 151L52 166L46 192L41 214L35 212L37 182Z'],
 ['', 'M35 215L43 217L44 236L37 241L32 230Z'],
 ['dos','M78 85L93 108L99 130L97 149L83 165L72 150L66 117Z'],
 ['lombaires','M84 167L98 151L100 151L100 190L86 196L78 186Z'],
 ['post','M74 197L99 195L99 236L85 241L70 233L67 212Z'],
 ['post','M70 237L86 243L92 251L90 292L82 303L72 299L66 262Z'],
 ['', 'M72 305L86 305L91 333L87 368L78 371L70 340Z'],
 ['', 'M77 373L87 371L87 397L79 399Z'],
 ['', 'M76 401L88 399L90 412L73 414Z']]};
function figPolys(side,colOf,neutral='#3b3266',gap='#0d0a1c'){const L=FIGP[side];const one=L.map(([g,d])=>{const c=g&&colOf(g);return `<path d="${d}" fill="${c||neutral}"${c?` data-g="${g}"`:''}/>`}).join('');
 return `<g stroke="${gap}" stroke-width="2.4" stroke-linejoin="round"><ellipse cx="100" cy="30" rx="15" ry="20" fill="${neutral}"/>${one}<g transform="translate(200 0) scale(-1 1)">${one}</g></g>`}
/* ================= V12 ================= */
const GEAR2='<svg viewBox="0 0 24 24"><path d="'+GEARP+'"/><circle cx="12" cy="12" r="3.3"/></svg>';
/* ---------- calibrage ---------- */
function isCal(id){const e=EX[id],c=(S.core.cal||{})[id];if(!e)return true;return e.kind==='L'?!!(c&&Object.keys(c).some(k=>c[k]>0)):!!(c&&(c.max||c.rm10))}
const retestDue=()=>{const sd=S.core.startDate;if(!sd)return false;const a=pdate(sd),n=new Date();const ms=(n.getFullYear()-a.getFullYear())*12+n.getMonth()-a.getMonth();return ms>=2&&ms%2===0&&n.getDate()<=10&&S.core.retestSeen!==ymOf()};
function retestCard(){if(!retestDue())return '';return `<div class="card" style="display:flex;align-items:center;gap:10px;border-color:rgba(255,211,107,.5)"><span class="grow"><b style="color:#ffd36b">Il est temps de refaire mes tests</b><small style="display:block;color:var(--dim)">Tous les 2 mois, pour que mes points suivent ma progression.</small></span><button class="btn sm pri" style="--c:#ffd36b" data-a="calOpen">Tests</button><button class="btn sm ghost" data-a="retestLater">Plus tard</button></div>`}
/* ---------- autre jour ---------- */
let QDAY=null;const qday=()=>QDAY||today();
function dayChips(){return ''}
/* ---------- modifier une séance ---------- */
function shSessEd(){const f=FORM,s=f.ed;let h=`<h2>Modifier · ${esc(sLabel(s))}</h2><p class="muted" style="margin:0 0 8px">${dayLabel(s.d)}</p>`;
 if(s.sport==='muscu')s.exos.forEach((x,i)=>{const e=EX[x.ex]||{kind:'p'};h+=`<div class="qxset"><b>${esc(e.n||x.name||'Exercice')}</b>${x.sets.map((z,j)=>`<div class="qxrow"><span class="tiny">Série ${j+1}</span><span class="row" style="flex-wrap:nowrap;gap:6px">${e.kind==='L'?`<input class="qty" inputmode="numeric" value="${z.lv||''}" data-in="sed" data-i="${i}" data-j="${j}" data-f="lv" aria-label="Niveau"><span class="tiny">niv.</span>`:e.kind==='c'||e.kind==='p'?`<input class="qty" inputmode="decimal" value="${frIn(z.kg||0)}" data-in="sed" data-i="${i}" data-j="${j}" data-f="kg" aria-label="Kilos"><span class="tiny">kg</span>`:''}<input class="qty" inputmode="numeric" value="${z.reps}" data-in="sed" data-i="${i}" data-j="${j}" data-f="reps" aria-label="Répétitions"><span class="tiny">${e.kind==='t'?'s':'reps'}</span></span></div>${e.kind==='L'?`<p class="lvn">${esc(lvName(e.lf,z.lv||1))}</p>`:''}`).join('')}</div>`});
 h+=`<div class="g2"><div><label class="f">Durée (min)</label><input inputmode="numeric" value="${s.dur||''}" data-in="sedTop" data-f="dur"></div>${s.sport==='course'&&s.km!=null?`<div><label class="f">Distance (km)</label><input inputmode="decimal" value="${frIn(s.km||0)}" data-in="sedTop" data-f="km"></div>`:''}</div><label class="f">Commentaire</label><textarea data-in="sedTop" data-f="comment">${esc(s.comment||'')}</textarea><button class="btn pri wide" style="margin-top:14px" data-a="sedSave">Enregistrer les modifications</button>`;return h}
/* ---------- douleur course ---------- */
function painRun(){const f=FORM;if(!S.core.injuries.some(x=>!x.healed))return '';const p=f.pain||{};const row=(k,l)=>`<div class="qxrow"><span class="tiny">${l}</span><div class="chips" style="flex-wrap:nowrap;gap:4px">${[0,2,4,6,8].map(v=>`<button class="chip xs ${p[k]===v?'on':''}" style="min-width:34px;justify-content:center" data-a="painSet" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`;
 return `<details class="painbox"${f.pain?' open':''}><summary>Ma douleur pendant cette course (facultatif)</summary>${row('av','Avant')}${row('pd','Pendant')}${row('ap','Après')}<p class="tiny" style="margin:6px 0 0">Sur 10. Sert au retour progressif à la course.</p></details>`}
/* ---------- courbe de poids ---------- */
let WRAW=false,WRANGE=90;
function weightChart(){const pts=S.core.measures.filter(x=>x.poids!=null).map(x=>[pdate(x.d).getTime(),x.poids]).sort((a,b)=>a[0]-b[0]);if(pts.length<2)return '';
 const lim=WRANGE?Date.now()-WRANGE*864e5:0;const P=pts.filter(p=>p[0]>=lim);if(P.length<2)return `<div class="card"><div class="h2">Mon poids</div>${wTabs()}<p class="tiny">Pas assez de pesées sur cette période.</p></div>`;
 const sm=P.map(([t])=>{const win=pts.filter(q=>q[0]<=t&&q[0]>t-7*864e5);return [t,win.reduce((a,q)=>a+q[1],0)/win.length]});
 const vals=(WRAW?P:sm).map(p=>p[1]).concat(P.map(p=>p[1]));const mn=Math.min(...vals)-.3,mx=Math.max(...vals)+.3,t0=P[0][0],t1=P[P.length-1][0]||t0+1;
 const X=t=>12+(t-t0)/Math.max(1,t1-t0)*296,Y=v=>110-(v-mn)/(mx-mn)*96;
 const line=sm.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ');const dots=P.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${WRAW?3:2}" fill="${WRAW?'#2fd4c0':'rgba(47,212,192,.35)'}"/>`).join('');
 const last=sm[sm.length-1][1],first=sm[0][1],d=last-first;
 return `<section class="card"><div class="between"><div class="h2" style="margin:0">Mon poids</div><b class="num"><em>${fr(last,1)}</em> kg <span class="tiny" style="color:${d<=0?'#35e08a':'#ffd36b'}">${d>0?'+':''}${fr(d,1)}</span></b></div>${wTabs()}<svg viewBox="0 0 320 120" style="width:100%;height:150px;margin-top:6px">${WRAW?'':`<polyline points="${line}" fill="none" stroke="#2fd4c0" stroke-width="2.6" stroke-linejoin="round" style="filter:drop-shadow(0 0 4px #2fd4c0)"/>`}${dots}<text x="12" y="118" fill="#655e82" font-size="9">${dayLabel(dstr(new Date(t0)))}</text><text x="308" y="118" fill="#655e82" font-size="9" text-anchor="end">${dayLabel(dstr(new Date(t1)))}</text><text x="2" y="${Y(mx-.3)+3}" fill="#655e82" font-size="9">${fr(mx-.3,1)}</text><text x="2" y="${Y(mn+.3)+3}" fill="#655e82" font-size="9">${fr(mn+.3,1)}</text></svg><p class="tiny" style="margin:4px 0 0">${WRAW?'Pesées brutes.':'Moyenne sur 7 jours : les points pâles sont les pesées.'}</p></section>`}
const wTabs=()=>`<div class="chips" style="margin-top:8px">${[[30,'1 mois'],[90,'3 mois'],[0,'Tout']].map(([v,l])=>`<button class="chip xs ${WRANGE===v?'on':''}" data-a="wRange" data-v="${v}">${l}</button>`).join('')}<button class="chip xs ${WRAW?'on':''}" data-a="wRaw">${WRAW?'Brut':'Lissé'} ⇄</button></div>`;
/* ---------- bilan du dimanche ---------- */
function revueKey(){const n=new Date(),dw=n.getDay();if(VDAY||(dw!==0&&dw!==1))return null;const k=dw===0?realKey():wkey(addDays(n,-1));if(S.core.recapSeen===k)return null;if(S.core.startDate&&S.core.startDate>dstr(keyMon(k)))return null;const w=S.weeks[k];return w&&w.targets?k:null}
const revueOn=()=>!!revueKey();
function weekRecapCard(){const k=revueKey();if(!k)return '';const w=S.weeks[k];
 const sp=['muscu','course','basket'].map(s=>[s,ringPct(w,s)]);const tot=Math.round(sp.reduce((a,x)=>a+x[1],0)/3*100);
 const gs=S.core.missions.muscu.filter(isG).filter(m=>w.targets[m.id]>0).map(m=>[m.id.slice(2),(w.progress[m.id]||0)/w.targets[m.id]]).sort((a,b)=>b[1]-a[1]);
 const nS=(w.sessions||[]).length;const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;
 const slA=avg(Object.keys(w.sleep||{}).map(d=>sleepScore(w.sleep[d],d)));const mdA=avg(Object.values(w.mind||{}).filter(Boolean).map(mindScore));
 let ws=null;try{ws=nWeekScore(k)}catch(e){}const nuA=ws?ws.score:null;
 const K=[['Nuits',slA],['Mental',mdA],['Assiette',nuA]].filter(x=>x[1]!=null);
 /* une seule priorité pour la semaine suivante : la plus faible */
 const best=gs[0],worst=gs[gs.length-1];const cands=[];
 if(worst&&worst[1]<.8)cands.push([worst[1]*100,'je commence par '+GROUPS[worst[0]].toLowerCase()]);
 const lowSp=sp.slice().sort((a,b)=>a[1]-b[1])[0];if(lowSp[1]<.8)cands.push([lowSp[1]*100+5,'je rééquilibre vers '+SPORT[lowSp[0]].n.toLowerCase()]);
 if(slA!=null&&slA<70)cands.push([slA-5,'je soigne mes nuits (coucher plus régulier)']);
 if(ws){const wb=ws.B.slice().sort((a,b)=>a.r-b.r)[0];if(wb&&wb.r<.6)cands.push([nuA-10,'côté assiette : '+wb.l.toLowerCase()])}
 const pri=cands.sort((a,b)=>a[0]-b[0])[0];
 const det=NDET.revue?`<div class="kpis" style="margin-top:10px">${sp.map(([s,p])=>`<div class="kpi"><b style="color:${SPORT[s].c}">${Math.round(p*100)} %</b><small>${SPORT[s].n}</small></div>`).join('')}</div>${best?`<p class="tiny" style="margin:8px 0 0">Le plus avancé : <b style="color:#35e08a">${esc(GROUPS[best[0]])}</b> (${Math.round(best[1]*100)} %).${worst&&worst!==best?` Le plus en retard : <b style="color:#ffd36b">${esc(GROUPS[worst[0]])}</b> (${Math.round(worst[1]*100)} %).`:''}</p>`:''}${ws?`<p class="tiny" style="margin:6px 0 0">Assiette : ${ws.B.slice().sort((a,b)=>a.r-b.r).slice(0,2).map(c=>esc(c.l.toLowerCase())+' '+fr(c.pts,1)+'/'+c.max).join(' · ')}. <button class="tgtb tiny" style="color:#2fd4c0" data-a="nuWeek">Mon bilan alimentaire ›</button></p>`:''}`:'';
 return `<section class="card neon" style="--c:#7fa8ff"><div class="between"><div class="h2" style="margin:0">Ma semaine ${k.slice(-2).replace(/^0/,'')} en bref</div><button class="btn sm ghost" data-a="recapSeen" data-k="${k}">OK</button></div>
 <p style="margin:8px 0 0">${k===realKey()?'':`<b style="font-size:22px">${tot} %</b> de mes objectifs · `}${nS} séance${nS>1?'s':''}</p>${K.length?`<p class="tiny" style="margin:4px 0 0">${K.map(([l,v])=>`${l} <b style="color:${qCol(v)}">${v}</b>`).join(' · ')}</p>`:''}
 <p class="tiny" style="margin:8px 0 0;color:var(--ink)">Semaine prochaine : ${pri?pri[1]:'semaine solide, je garde le rythme'}.</p>${foldBtn('revue','Détails')}${det}</section>`}
var VOICE=null;
function voiceStop(){try{VOICE&&VOICE.abort()}catch(e){}VOICE=null}
Object.assign(A,{updCheck:async()=>{toast('Je cherche une mise à jour…');try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r){await r.update();if(r.waiting||r.installing){toast('Mise à jour trouvée : je redémarre');setTimeout(()=>location.reload(),900);return}}const t=await (await fetch('index.html?v='+Date.now(),{cache:'no-store'})).text();const m=t.match(/const APP_VER='([^']+)'/);if(m&&m[1]!==APP_VER){toast('Version '+m[1]+' disponible : je redémarre');setTimeout(()=>location.reload(),900)}else toast('Je suis à jour (version '+APP_VER+')')}catch(e){toast('Impossible de vérifier sans réseau')}}});
Object.assign(A,{slotOpen:d=>{FORM={g:d.g,i:+d.i};sheet(shSlot)}});
Object.assign(A,{exChoose:()=>{FORM={live:1,sets:[],q:''};sheet(shQuickEx)},
 exVoice:()=>{if(VOICE){voiceStop();drawSheet();return}const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('La dictée n’est pas disponible sur ce navigateur');return}
  const r=new SR();r.lang='fr-FR';r.interimResults=true;r.maxAlternatives=1;VOICE=r;
  r.onresult=ev=>{const t=[...ev.results].map(x=>x[0].transcript).join(' ').trim();FORM.q=t;const i=$('#qxQ');if(i)i.value=t;const l=$('#qxList');if(l)l.innerHTML=qxItems(t)};
  r.onerror=ev=>{const m={'not-allowed':'Micro refusé : autorise-le dans les réglages du navigateur','no-speech':'Je n’ai rien entendu, réessaie','network':'Il faut Internet pour la dictée'}[ev.error];if(m)toast(m)};
  r.onend=()=>{VOICE=null;if(SH)drawSheet()};
  try{r.start();drawSheet()}catch(e){VOICE=null;toast('Dictée impossible ici')}}});
Object.assign(A,{startMu:()=>{FORM={live:1,sets:[],q:''};sheet(shQuickEx)},startMuMore:()=>sheet(shStartMu),nuU:d=>{const ug=+d.ug;const q=Math.max(.5,Math.round(FORM.g/ug*2)/2+(+d.d)*(Math.round(FORM.g/ug*2)/2<1&&+d.d>0?.5:1));FORM.g=Math.round((q<1?.5:Math.round(q))*ug);drawSheet()}});
/* ---------- 2.6 : thèmes ---------- */
function themeCard(){const cur=S.core.theme||'p';return `<section class="card"><div class="h2">Thème</div><div class="list">${THEMES.map(([id,n,d,c])=>`<button class="li${cur===id?' on':''}" data-a="setTheme" data-v="${id}" aria-pressed="${cur===id}"><span style="display:inline-flex;flex:none;width:46px;height:30px;border-radius:8px;overflow:hidden;border:1px solid var(--line)">${c.map(x=>`<i style="flex:1;background:${x}"></i>`).join('')}</span><span class="grow"><b>${n}</b><small>${d}</small></span>${cur===id?'<b style="color:var(--neon)">✓</b>':''}</button>`).join('')}</div><p class="tiny" style="margin:8px 0 0">Chaque profil garde son thème.</p></section>`}
Object.assign(A,{setTheme:d=>{S.core.theme=d.v;touch('core');applyTheme(d.v);render()}});
/* ---------- 2.5 : profils ---------- */
function prfDot(q,sz=30){return `<span class="pdot" style="--c:${q.c};width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.48)}px">${esc((q.n||'?').trim().charAt(0).toUpperCase())}</span>`}
function prfChip(){if(PRF.list.length<2)return '';const q=prfCur();return `<button class="icobtn" style="padding:0;width:40px;height:40px" data-a="prfOpen" aria-label="Profil : ${esc(q.n)}">${prfDot(q,30)}</button>`}
function prfCard(){const q=prfCur();return `<section class="card"><div class="h2">Profils <button class="btn sm" data-a="prfNew">+ Ajouter</button></div><p class="tiny" style="margin:0 0 6px">Chaque profil a ses propres séances, nuits, repas et réglages. L’appli s’ouvre toujours sur le profil par défaut ★.</p>${PRF.list.map(p=>`<div class="injrow"><span class="row" style="flex-wrap:nowrap;gap:10px">${prfDot(p,30)}<span>${esc(p.n)}${p.id===PRF.def?' <b style="color:#ffd36b">★</b>':''}<small>${p.id===PCUR?'Profil ouvert':''}</small></span></span><button class="btn sm ghost" data-a="prfEd" data-id="${p.id}">Gérer</button></div>`).join('')}</section>`}
function shPrf(){return `<h2>Changer de profil</h2><div class="list">${PRF.list.map(p=>`<button class="li" data-a="prfGo" data-id="${p.id}">${prfDot(p,36)}<span class="grow"><b>${esc(p.n)}</b><small>${p.id===PRF.def?'Profil par défaut':''}${p.id===PCUR?(p.id===PRF.def?' · ':'')+'ouvert':''}</small></span></button>`).join('')}</div><button class="btn wide" style="margin-top:12px" data-a="prfNew">+ Ajouter un profil</button>`}
function shPrfEd(){const f=FORM,isNew=!f.id;const p=isNew?null:PRF.list.find(x=>x.id===f.id);
 return `<h2>${isNew?'Nouveau profil':'Gérer ce profil'}</h2><label class="f" style="margin-top:0">Prénom</label><input value="${esc(f.n||'')}" data-in="form" data-f="n" placeholder="Ex. Léa" autocomplete="off"><label class="f">Couleur</label><div class="row" style="gap:10px">${PRFC.map(c=>`<button class="pdot${f.c===c?' on':''}" style="--c:${c};width:38px;height:38px" data-a="prfC" data-v="${c}" aria-label="Couleur"></button>`).join('')}</div>
 <button class="btn pri wide" style="margin-top:16px" data-a="prfSaveP">${isNew?'Créer et ouvrir ce profil':'Enregistrer'}</button>${!isNew?`${p.id!==PCUR?`<button class="btn wide" style="margin-top:8px" data-a="prfGo" data-id="${p.id}">Ouvrir ce profil</button>`:''}${p.id!==PRF.def?`<button class="btn wide" style="margin-top:8px" data-a="prfDef" data-id="${p.id}">★ En faire le profil par défaut</button>`:''}${p.id!=='main'&&p.id!==PCUR?`<button class="btn wide" style="margin-top:8px;color:#ff5f7a;border-color:#ff5f7a66" data-a="prfDel" data-id="${p.id}">Supprimer ce profil</button>`:''}`:'<p class="tiny" style="margin-top:10px">Le nouveau profil démarre vierge, avec le premier lancement guidé (poids, taille, matériel).</p>'}`}
function prfSwitch(id){try{sessionStorage.setItem('pp.pcur',id)}catch(e){}try{flush&&flush()}catch(e){}lsSave();setTimeout(()=>location.reload(),350)}
Object.assign(A,{
 prfOpen:()=>{FORM={};sheet(shPrf)},
 prfNew:()=>{FORM={n:'',c:PRFC[PRF.list.length%PRFC.length]};sheet(shPrfEd)},
 prfEd:d=>{const p=PRF.list.find(x=>x.id===d.id);if(!p)return;FORM={id:p.id,n:p.n,c:p.c};sheet(shPrfEd)},
 prfC:d=>{FORM.c=d.v;drawSheet()},
 prfSaveP:()=>{const f=FORM,n=(f.n||'').trim();if(!n){toast('Écris un prénom');return}
  if(f.id){const p=PRF.list.find(x=>x.id===f.id);p.n=n;p.c=f.c;prfSave();closeSheet();render();toast('Profil enregistré');return}
  const id=uid().slice(0,8);PRF.list.push({id,n,c:f.c});prfSave();
  const c=newCore();c.profile={poids:70,taille:175,age:30,sexe:'H',fcRepos:60,fcMax:190};c.injSeed=1;c.recSeed=1;c.measures=[];c.injuries=[];c.tests={};c.onb=0;c.startDate=today();c.cycStart=curKey();c.updated=Date.now();
  try{localStorage.setItem('palier.v1.p.'+id,JSON.stringify({core:c,weeks:{}}))}catch(e){}
  closeSheet();toast('Profil '+n+' créé : ouverture…');prfSwitch(id)},
 prfGo:d=>{if(d.id===PCUR){closeSheet();return}const p=PRF.list.find(x=>x.id===d.id);toast('Ouverture du profil '+(p?p.n:'')+'…');closeSheet();prfSwitch(d.id)},
 prfDef:d=>{PRF.def=d.id;prfSave();drawSheet();render();toast('Profil par défaut changé')},
 prfDel:d=>{const p=PRF.list.find(x=>x.id===d.id);if(!p)return;confirmBox('Supprimer le profil '+p.n+' ?','Ses séances, nuits et repas sont effacés de ce téléphone. Les autres profils ne changent pas.','Supprimer',()=>{PRF.list=PRF.list.filter(x=>x.id!==d.id);if(PRF.def===d.id)PRF.def='main';prfSave();try{localStorage.removeItem('palier.v1.p.'+d.id);localStorage.removeItem('palier.v1.p.'+d.id+'.live')}catch(e){}render();toast('Profil supprimé')})},
});
/* ---------- remise à zéro ---------- */
function doReset(){VDAY=null;const now=Date.now();S={core:newCore(),weeks:{}};S.core.injSeed=1;S.core.recSeed=1;S.core.measures=[];S.core.injuries=[];S.core.resetAt=now;S.core.onb=0;S.core.startDate=today();S.core.cycStart=curKey();LIVE=null;try{liveSave()}catch(e){}
 migrate();EX=EXM();S.core.resetAt=now;S.core.onb=0;S.core.startDate=today();S.core.cycStart=curKey();S.core.lastWeek=curKey();W();touch('core',curKey());lsSave();flush&&flush();SLP=null;MD=null;TAB='semaine';TABH=[];closeSheet();render();FORM={st:0};sheet(shOnb)}
Object.assign(A,{
 retestLater:()=>{S.core.retestSeen=ymOf();touch('core');render()},
 qday:d=>{QDAY=d.v===today()?null:d.v;drawSheet()},
 qxDay:d=>{FORM.d=d.v;drawSheet()},
 sessEdit:()=>{FORM={s:FORM.s,ed:JSON.parse(JSON.stringify(FORM.s))};sheet(shSessEd)},
 sedSave:()=>{const f=FORM,s=f.s,ed=f.ed,k=wkey(pdate(s.d));const old=s.credits||{};const nc={};const dur=Math.max(1,num(ed.dur)||s.dur||1);
  if(s.sport==='muscu'){ed.exos.forEach(x=>{const e=EX[x.ex];if(!e)return;x.sets.forEach(z=>{z.reps=Math.max(0,num(z.reps));if(z.kg!=null)z.kg=num(z.kg);if(z.lv!=null)z.lv=clamp(num(z.lv)||1,1,8);z.eq=setEq(e,z);nc['g:'+e.g]=r1((nc['g:'+e.g]||0)+z.eq)})});nc['g:temps']=dur}
  else{const ratio=dur/Math.max(1,s.dur||dur);Object.entries(old).forEach(([id,a])=>{nc[id]=/temps$/.test(id)?dur:/km$/.test(id)?num(ed.km):r1(a*ratio)});if(ed.pts!=null)ed.pts=Math.round((s.pts||0)*ratio)}
  Object.entries(old).forEach(([id,a])=>credit(id,-a,k));Object.entries(nc).forEach(([id,a])=>credit(id,a,k));ed.dur=dur;if(ed.km!=null)ed.km=num(ed.km);ed.credits=nc;Object.assign(s,ed);touch(k);closeSheet();render();toast('Séance modifiée')},
 sleepLikeY:()=>{const y=sleepRaw(dstr(addDays(pdate(today()),-1)));if(!y){toast('Rien hier');return}SLP={...y,cause:(y.cause||[]).slice(),d:today(),edit:true};render();toast('Recopié depuis hier : ajuste si besoin')},
 mindLikeY:()=>{const y=dayOf('mind',dstr(addDays(pdate(today()),-1)));if(!y){toast('Rien hier');return}MD={...y,d:today(),edit:true};render();toast('Recopié depuis hier : ajuste si besoin')},
 painSet:d=>{FORM.pain=FORM.pain||{};FORM.pain[d.k]=FORM.pain[d.k]===+d.v?undefined:+d.v;drawSheet()},
 wRange:d=>{WRANGE=+d.v;render()},wRaw:()=>{WRAW=!WRAW;render()},
 recapSeen:d=>{S.core.recapSeen=d.k;touch('core');render()},
 fcOpen:()=>{const p=S.core.profile;FORM={r:p.fcRepos||50,m:p.fcMax||190};sheet(()=>`<h2>Ma fréquence cardiaque</h2><p class="muted" style="margin:0 0 8px">Sert aux zones cardio et aux points de mes séances.</p><label class="f">FC au repos</label>${stepF('r',1)}<label class="f">FC maximale</label>${stepF('m',1)}<button class="btn pri wide" style="margin-top:14px" data-a="fcSave">Enregistrer</button>`)},
 fcSave:()=>{const p=S.core.profile;p.fcRepos=clamp(Math.round(num(FORM.r)),30,110);p.fcMax=clamp(Math.round(num(FORM.m)),140,230);touch('core');closeSheet();render();toast('FC enregistrée')},
 txtTog:()=>{S.core.bigTxt=!S.core.bigTxt;touch('core');render()},
 flashTog:()=>{S.core.noFlash=!S.core.noFlash;touch('core');render()},
 resetAll:()=>confirmBox('Tout remettre à zéro ?','Séances, objectifs, nuits, mental, blessures, mensurations, tests, records, profil et réglages seront effacés, ici et sur mes autres appareils. Pense à copier une sauvegarde avant.','Continuer',()=>setTimeout(()=>confirmBox('Vraiment tout effacer ?','Cette action est définitive. Le guide de départ s’ouvrira ensuite.','Tout effacer',doReset),60)),
});

window.__dbg=x=>eval(x);
/* ---------- actions V9 ---------- */
Object.assign(A,{
 back:()=>{if(SH){if(SH.r===shExInfo&&FORM.prev){A.closeSheet();return}const p=NAV.pop();if(p){FORM=p.form;SH={r:p.r,form:p.form,full:p.full};drawSheet();$('#sheet').scrollTop=0;return}closeSheet();return}
  if(TAB==='live'){TAB='semaine'}else TAB=TABH.pop()||'semaine';window.scrollTo(0,0);render()},
 home:()=>{if(SH)closeSheet();TAB='semaine';TABH=[];window.scrollTo(0,0);render()},
 qOpen:d=>{QOPEN[d.k]=!QOPEN[d.k];SH?drawSheet():render()},
 slEd:d=>{EDSL=d.k||null;drawSheet()},
 slSt:d=>{const g=d.g,i=+d.i,x=slotX(g,i);slSet(g,i,(x.e.kind==='L'?x.lv:x.kg)+num(d.d),true)},
 voice:()=>{FORM={txt:'',items:[],live:TAB==='live',s:'muscu'};sheet(shVoice);setTimeout(()=>{const i=$('#vTxt');if(i)try{i.focus()}catch(e){}},260)},
 vParse:()=>{const t=$('#vTxt');if(t)FORM.txt=t.value;FORM.items=parseVoice(FORM.txt);if(!FORM.items.length)toast('Rien à comprendre');drawSheet()},
 vDel:d=>{FORM.items.splice(+d.i,1);drawSheet()},
 vMic:()=>{if(!DICT)return;if(FORM.listen){DICT.stop().catch(()=>{});return}
  const base=($('#vTxt')||{}).value||'';FORM.txt=base;DICT.onPartial(({text})=>{const t=$('#vTxt');if(t)t.value=(FORM.txt?FORM.txt+' ':'')+text});DICT.onFinal(({text})=>{FORM.txt=(FORM.txt?FORM.txt+' ':'')+text;const t=$('#vTxt');if(t)t.value=FORM.txt});
  DICT.onState(({state})=>{FORM.listen=state==='listening';const b=document.querySelector('.micbtn');if(b)b.classList.toggle('on',FORM.listen);if(!FORM.listen&&SH&&SH.r===shVoice&&FORM.txt){FORM.items=parseVoice(FORM.txt);drawSheet()}});
  DICT.start().catch(e=>{FORM.listen=false;if(e&&e.code==='not_granted'){DICT=null;drawSheet()}toast('Micro indisponible : écris ou utilise le micro du clavier')})},
 vAdd:()=>{const ok=FORM.items.filter(o=>o.ex&&o.reps);if(!ok.length){toast('Rien à ajouter');return}
  if(FORM.live&&LIVE){ok.forEach(o=>{let x=LIVE.exos.find(z=>z.ex===o.ex);if(!x){x={ex:o.ex,sets:[]};LIVE.exos.push(x)}const e=EX[o.ex];const s={kg:o.kg,lv:o.lv,reps:o.reps,done:true,rir:null};s.eq=setEq(e,s);x.sets.push(s);credit('g:'+e.g,s.eq)});liveSave();touch(curKey());closeSheet();toast(ok.length+' série(s) ajoutée(s)');return}
  let tot=0;ok.forEach(o=>{const e=EX[o.ex];const id='g:'+e.g;credit(id,o.pts);tot+=o.pts;W().quick.push({t:qT(),id,a:o.pts,ex:o.ex,reps:o.reps,kg:o.kg,lv:o.lv});if(e.kind==='c')S.core.last[o.ex]=Object.assign({},S.core.last[o.ex]||{},{kg:o.kg,reps:o.reps})});
  touch(curKey(),'core');closeSheet();toast('Ajouté : +'+fr(tot,0)+' pts')},
 express:()=>{FORM={min:20};sheet(shExpress)},
 warm:()=>{FORM={done:{}};sheet(shWarm)},
 wTog:d=>{FORM.done[d.i]=!FORM.done[d.i];drawSheet()},
 sugApply:d=>{const x=LIVE.exos[+d.i],sg=sugUp(x.ex);if(!sg)return;x.sets.forEach(s=>{if(s.done)return;if(sg.kg!=null)s.kg=sg.kg;if(sg.lv!=null)s.lv=sg.lv;if(sg.reps!=null)s.reps=sg.reps});liveSave();render();toast('Suggestion appliquée aux séries restantes')},
 bigm:async()=>{BIGM=!BIGM;document.body.classList.toggle('bigm',BIGM);
  if(BIGM){try{WAKE=await navigator.wakeLock.request('screen')}catch(e){}try{await document.documentElement.requestFullscreen()}catch(e){}}else{try{WAKE&&WAKE.release()}catch(e){}WAKE=null;try{document.fullscreenElement&&await document.exitFullscreen()}catch(e){}}render()},
 lightOn:()=>confirmBox('Semaine chargée ?','Tous les objectifs de cette semaine passent à 60 %. Mon rang de régularité est calculé sur ces objectifs allégés : aucune pénalité. Je peux annuler à tout moment.','Alléger',()=>{const w=W();w.lightOrig=Object.assign({},w.targets);Object.keys(w.targets).forEach(k=>w.targets[k]=Math.max(1,Math.round(w.targets[k]*.6)));w.light=true;touch(w.key);toast('Objectifs allégés pour la semaine')}),
 lightOff:()=>{const w=W();if(w.lightOrig)w.targets=w.lightOrig;delete w.lightOrig;w.light=false;touch(w.key);render();toast('Objectifs normaux rétablis')},
 chalNew:()=>{FORM={id:'pompes',goal:1000};sheet(shChal)},
 chalPick:d=>{FORM.id=d.v;FORM.goal=CHAL.find(x=>x[0]===d.v)[4];drawSheet()},
 chalSave:()=>{const ym=ymOf();S.core.chal=S.core.chal||{};(S.core.chal[ym]=S.core.chal[ym]||[]).push({id:FORM.id,goal:Math.max(1,FORM.goal||1)});touch('core');closeSheet();toast('Défi lancé')},
 chalDel:d=>{const L=(S.core.chal||{})[ymOf()];if(!L)return;confirmBox('Supprimer ce défi ?','Il disparaît de mes défis du mois.','Supprimer',()=>{L.splice(+d.i,1);touch('core')})},
 recap:()=>{const n=new Date();FORM={y:n.getFullYear(),mo:n.getMonth()};sheet(shRecap)},
 recapM:d=>{let mo=FORM.mo+num(d.d),y=FORM.y;if(mo<0){mo=11;y--}if(mo>11){mo=0;y++}FORM.y=y;FORM.mo=mo;drawSheet()},
 recapSave:async()=>{if(!DLS)return;try{const b=await (await fetch(FORM.url)).blob();await DLS.save({filename:'prepa-physique-'+MOISL[FORM.mo]+'-'+FORM.y+'.png',data:b});toast('Image enregistrée')}catch(e){toast('Enregistrement annulé')}},
 bkExport:async()=>{if(!DLS)return;try{await DLS.save({filename:'prepa-physique-sauvegarde-'+today()+'.json',data:new Blob([JSON.stringify(S)],{type:'application/json'})});toast('Sauvegarde enregistrée')}catch(e){toast('Enregistrement annulé')}},
 bkCopy:async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));toast('Sauvegarde copiée : colle-la dans une note')}catch(e){toast('Copie impossible ici')}},
 stTog:d=>{FORM.done[d.i]=!FORM.done[d.i];drawSheet()},
 stGo:d=>{FORM.done[d.i]=true;restStart(30);drawSheet()},
 stSave:()=>{const n=Object.values(FORM.done).filter(Boolean).length;if(!n)return;const dur=Math.max(3,n);saveSession({id:uid(),sport:'autre',name:'Souplesse et mobilité',d:today(),t:Date.now(),dur,fac:1,pts:dur,items:[],comment:'Étirements après la séance'},{'b:temps':dur,'b:pts':dur});closeSheet();toast('Étirements enregistrés · '+dur+' min')},
 spot:d=>{FORM.spot=d.k;const z=SPOTS[d.k][2];FORM.zone=d.k==='rq'&&FORM.zone&&!['3pts','mi','lf'].includes(FORM.zone)?FORM.zone:z;drawSheet()},
 shot:d=>{const f=FORM;if(!f.spot){toast('Touche d’abord l’endroit du tir');return}const zone=f.spot==='rq'?(f.zone&&!['3pts','mi','lf'].includes(f.zone)?f.zone:'layup'):SPOTS[f.spot][2];const cond=CONDZ.includes(zone)?(f.cond||'libre'):'';
  f.series=f.series||[];let s=f.series.find(x=>x.spot===f.spot&&x.zone===zone&&(x.cond||'')===cond);if(!s){s={zone,cond,made:0,att:0,spot:f.spot};f.series.push(s)}s.att++;if(d.v==='1')s.made++;drawSheet()},
});

function liveForm(f){
 if(!SH)return;
 if(SH.r===shVar&&FORM.ex&&(f==='reps'||f==='kg')){FORM.eq=ptsOf(EX[FORM.ex],FORM.reps||0,FORM.kg||0,FORM.lv);const el=$('#varEq');if(el)el.textContent=varEqTxt();const inp=document.querySelector('[data-in="form"][data-f="eq"]');if(inp)inp.value=frIn(FORM.eq)}
 if(SH.r===shCalEx&&(f==='kg'||f==='reps')){const el=$('#calRes');if(el)el.textContent=calRes()}
 if(SH.r===shTest&&(f==='kg'||f==='reps')){const el=$('#ormTxt');if(el)el.textContent=ormTxt()}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.tagName==='INPUT'&&b.type==='file')return;const fn=A[b.dataset.a];if(fn){e.preventDefault();fn(b.dataset,b,e)}});
;['keyup','compositionend'].forEach(evn=>document.addEventListener(evn,e=>{const t=e.target;if(t&&t.dataset&&t.dataset.live==='qxList'&&FORM&&t.value!==FORM.q){FORM.q=t.value;const l=$('#qxList');if(l)l.innerHTML=qxItems(t.value.trim())}}));
document.addEventListener('input',e=>{const t=e.target,k=t.dataset.in;if(!k)return;
 const isNum=t.type==='range'||t.inputMode==='decimal';let v=isNum?num(t.value):t.value;
 if(k==='set'){if(t.value==='PDC')return;setVal(+t.dataset.i,+t.dataset.j,t.dataset.f,v);return}
 if(k==='sl'){SLP[t.dataset.f]=v;if(t.dataset.f==='note'){const el=$('#slNote');if(el)el.textContent=v}return}
 if(k==='fb'){FB.ans[t.dataset.f]='p'+v;return}
 if(k==='peName'){PE.name=t.value;return}
 if(k==='fd'){FD[t.dataset.f]=t.value;const el=$('#fdMac');if(el)el.innerHTML=macroBar({gluc:num(FD.gluc),prot:num(FD.prot),lip:num(FD.lip)});return}
 if(k==='nt'){ntIn(t);return}
 if(k==='mes'){FORM.v=t.value;return}
 if(k==='onb'){S.core.profile[t.dataset.f]=num(t.value);return}
 if(k==='sed'){const z=FORM.ed.exos[+t.dataset.i].sets[+t.dataset.j];z[t.dataset.f]=num(t.value);return}
 if(k==='sedTop'){FORM.ed[t.dataset.f]=t.dataset.f==='comment'?t.value:t.value;return}
 if(k==='qx'){const s2=FORM.sets&&FORM.sets[+t.dataset.j];if(s2){s2[t.dataset.f]=Math.max(0,num(t.value))}return}
 if(k==='slv'){const v2=num(t.value);if(v2)slSet(t.dataset.g,+t.dataset.i,v2,false);return}
 if(k==='qty'){QTY[t.dataset.f]=Math.max(0,num(t.value));return}
 if(k==='pe'){const ex=PE.exos[+t.dataset.i];if(ex)ex[t.dataset.f]=Math.max(0,num(t.value));return}
 if(k==='nu'){S.core.nutri=S.core.nutri||{};S.core.nutri[t.dataset.f]=num(t.value);clearTimeout(window.__nuT);window.__nuT=setTimeout(()=>touch('core'),700);return}
 if(k==='form'){FORM[t.dataset.f]=v;const L=t.dataset.live;
  if(L==='varList'){$('#varList').innerHTML=varList(varFilter(String(v).toLowerCase()))}
  if(L==='qxList'){$('#qxList').innerHTML=qxItems(String(v).trim())}
  if(L==='mexList'){$('#mexList').innerHTML=mexItems()}
  if(L==='mobList'){$('#mobList').innerHTML=String(v).trim()?`<div class="list">${mobSearch(String(v))}</div>`:''}
  if(L==='pickList'){const q=String(v).toLowerCase().trim();$('#pickList').innerHTML=pickBody(q,FORM.group?[FORM.group]:Object.keys(GROUPS),S.core.lieu||'maison')}
  if(L==='runRpe'){$('#rpeV').textContent=v;$('#rpeT').textContent=rpeRun(v);runChTxt()}
  if(L==='runCh')runChTxt()
  if(L==='injV'||L==='kTxt'){$('#'+L).textContent=v}
  if(L&&L.startsWith('iv-')){const el=$('#'+L);if(el)el.textContent=v+'/10'}
  liveForm(t.dataset.f)}});
document.addEventListener('change',e=>{const t=e.target;
 if((t.dataset.in==='slv'||t.dataset.in==='qx')&&SH){drawSheet();return}
 if(t.dataset.in==='qday'&&t.value){QDAY=t.value===today()?null:t.value;drawSheet();return}
 if(t.dataset.in==='qxDay'&&t.value){FORM.d=t.value;drawSheet();return}
 if(t.dataset.in==='qty'&&SH){drawSheet();return}
 if(t.dataset.a==='coroImg'&&t.files&&t.files[0]){coroRead(t.files[0],t.dataset.m);return}
 if(t.dataset.a==='nuPhoto'&&t.files&&t.files[0]){nPhoto(t.files[0]);t.value='';return}
 if(t.dataset.a==='bkImport'&&t.files&&t.files[0]){t.files[0].text().then(doImport);return}
 if(t.dataset.a==='exImgFile'&&t.files&&t.files[0]&&ASSETS){const fl=t.files[0],ex=FORM.ex;toast('Envoi de l’image…');shrink(fl).then(b=>ASSETS.upload(b)).then(r=>{S.core.exImg=S.core.exImg||{};S.core.exImg[ex]=r.id;touch('core');if(SH)drawSheet();toast('Image enregistrée')}).catch(()=>toast('Envoi impossible'));return}
 if(t.dataset.a==='runFile'&&t.files&&t.files[0]){const fl=t.files[0];fl.text().then(txt=>{const r=parseTrack(txt);if(!r||!r.km){toast('Fichier non reconnu');return}FORM.km=frIn(r.km,2);FORM.dur=r.sec?fmtDur(r.sec):FORM.dur;if(r.d)FORM.d=r.d;FORM.zmin=r.zmin||null;if(r.hr)FORM.hr=String(r.hr);FORM.imp='Importé : '+fr(r.km,2)+' km'+(r.sec?' · '+fmtDur(r.sec):'')+(r.hr?' · FC moy. '+r.hr:'');drawSheet()}).catch(()=>toast('Lecture du fichier impossible'))}
 if(t.dataset.in==='form'&&t.tagName==='SELECT')FORM[t.dataset.f]=t.value});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SH)A.closeSheet()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&READY){rollWeek();render();if(DB&&UID)DB.collection('data/users/'+UID).get().then(sn=>{if(applyRemote(sn.docs)){migrate();EX=EXM();render()}flush()}).catch(()=>{})}});
window.addEventListener('palier-auth',()=>{const A2=window.PALIER_AUTH;if(A2&&A2.email()&&!allSessions().length&&(S.core.measures||[]).length<=1){S.core.updated=0;Object.values(S.weeks).forEach(w=>w.updated=0)}connect().then(()=>{if(READY){render();if(SH)drawSheet()}})});

/* ---------- nutrition : saisie, recettes, objectif, score (étape 1) ---------- */
const NUC='#2fd4c0';
const NSLOTS=[['pdj','Petit-déjeuner'],['dej','Déjeuner'],['col','Collation'],['din','Dîner']];
const NSLOTN=Object.fromEntries(NSLOTS);
let NDAY=null,NRE=null,NFOOD=null;
const NCOLS=['kcal','prot','gluc','lip','suc','lac','fib','ags','la','ala','epa','dha','sel','ca','fe','iode','mg','k','se','na','zn','vita','vitd','vite','vitc','b9','b12'];
/* aliments de base absents de la table Ciqual (valeurs moyennes, à remplacer par le produit scanné) */
const NBASE={
 'b:whey':{n:'Whey isolat (protéine de lactosérum), poudre',grp:'1008',nova:4,mk:['isolat de protéines'],v:{kcal:370,prot:85,gluc:4,suc:3,lac:3,lip:1.5,ags:1,fib:0,sel:0.4,ca:500,k:500,na:160}},
 'b:lin':{n:'Graines de lin',grp:'0205',nova:1,v:{kcal:534,prot:18.3,gluc:1.6,suc:1.6,lip:42.2,ags:3.7,fib:27.3,la:5.9,ala:22.8,sel:0.08,ca:255,fe:5.7,mg:392,k:813,zn:4.3}}};
let NIDX=null;
function nIdx(){if(NIDX&&NIDX.n===(window.CIQ?1:0))return NIDX;const C=window.CIQ;NIDX={n:C?1:0,by:{},list:[]};
 if(C)C.f.forEach(r=>{const o={id:'c'+r[0],n:r[1],grp:C.g[r[2]][0],gn:C.g[r[2]][1],v:{}};C.cols.forEach((c,i)=>{const x=r[3+i];if(x!=null)o.v[c]=x});o.t=nrm(o.n);NIDX.by[o.id]=o;NIDX.list.push(o)});
 Object.entries(NBASE).forEach(([id,b])=>{const o={...b,id,base:1,t:nrm(b.n)};NIDX.by[id]=o;NIDX.list.push(o)});return NIDX}
const nPerso=()=>S.core.nuFoods||(S.core.nuFoods=[]);
const nRecs=()=>S.core.nuRecs||(S.core.nuRecs=[]);
function nFood(id){if(!id)return null;if(id[0]==='p'||id[0]==='e'){const p=nPerso().find(x=>x.id===id);return p?{...p,t:nrm(p.n)}:null}return nIdx().by[id]||null}
const NKW=(n,re)=>re.test(nrm(n));
/* groupe NOVA estimé (Open Food Facts fournira le vrai groupe pour les produits scannés) */
function nNova(f){if(!f)return 3;if(f.nova)return f.nova;const g=f.grp||'',n=f.n||'';
 if(NKW(n,/fait maison/))return 3;
 if(/^01/.test(g))return 4;
 if(g==='0202')return NKW(n,/frit|chips|prefrit|flocon|noisette|dauphine|rosti|croquette/)?4:1;
 if(['0201','0203','0204','0205'].includes(g))return NKW(n,/sirop|confit|sale|grille sale|appertis|conserve|en boite/)?3:1;
 if(g==='0301')return NKW(n,/cuisin|prepare|aromatis|instantane|express/)?4:1;
 if(g==='0302')return NKW(n,/de mie|brioch|burger|hot dog|grille|biscotte|preemballe|industriel/)?4:3;
 if(g==='0303')return 4;if(g==='0304')return 2;if(g==='0305')return 4;
 if(['0401','0402','0405','0406','0407','0408','0410'].includes(g))return NKW(n,/pane|nugget|cordon|beignet|marine|preemballe|surimi/)?4:NKW(n,/fume/)?3:1;
 if(g==='0403'||g==='0404')return NKW(n,/knack|cervelas|mortadelle|pate|rillette|mousse|bacon|nugget|soja|vegetal/)?4:3;
 if(g==='0409')return NKW(n,/surimi|pane|beignet|fourre/)?4:3;
 if(g==='0501')return NKW(n,/aromatis|chocolat|fraise|vanille|boisson/)?4:1;
 if(g==='0502')return NKW(n,/nature/)&&!NKW(n,/sucre|aromatis/)?1:4;
 if(g==='0503')return NKW(n,/fondu|tartiner|aperitif|vegetal/)?4:3;
 if(g==='0504')return 3;if(g==='0601')return 1;
 if(g==='0602')return NKW(n,/pur jus|fait maison|frais|the|cafe|infusion/)&&!NKW(n,/nectar|concentre|sucre|edulcor/)?1:4;
 if(g==='0603')return NKW(n,/vin|biere|cidre/)?3:4;
 if(g==='0701')return 2;if(g==='0702')return NKW(n,/noir/)&&!NKW(n,/fourr|fruit|lait/)?3:4;if(g==='0704')return 3;
 if(g==='0707')return NKW(n,/flocon|muesli/)&&!NKW(n,/croustill|sucre|chocolat|miel/)?1:4;
 if(/^07/.test(g)||/^08/.test(g))return 4;
 if(g==='0901'||g==='0902'||g==='0904')return 2;if(g==='0903'||g==='0905')return 4;
 if(g==='1001')return 4;if(g==='1002')return 3;if(g==='1003'||g==='1008'||g==='1009'||g==='1010')return 4;
 if(g==='1004')return 2;return 1}
/* catégories utiles au score */
function nCat(f){const g=f.grp||'',n=nrm(f.n||'');const o={};
 o.veg=['0201','0203','0204'].includes(g)&&!/jus|sirop|confit|chips|frit/.test(n);o.leg=g==='0203';
 o.plant=/^02|^030[1-4]|^1006|^1005/.test(g);o.cer=/^030[1-4]/.test(g);
 o.whole=/complet|integral|avoine|seigle|quinoa|sarrasin|boulgour|son de/.test(n)||g==='0203';
 o.fish=/^040[5-9]/.test(g)&&!/crevette|moule|calmar|encornet|coquille|huitre|crabe|homard|langoust|poulpe|seiche|bulot|surimi/.test(n);
 o.sea=/^040[5-9]/.test(g);o.fatfish=o.sea&&((f.v.epa||0)+(f.v.dha||0))>=1;
 o.charc=g==='0403'||/jambon|lardon|bacon|saucisson|chorizo/.test(n);
 o.red=(g==='0401'||g==='0402')&&/boeuf|veau|agneau|mouton|porc|cheval|chevreuil|sanglier|gibier|bison/.test(n)&&!o.charc;
 o.poul=(g==='0401'||g==='0402')&&/poulet|dinde|canard|volaille|pintade|caille|lapin|oie/.test(n);
 o.egg=g==='0410';o.dairy=/^050/.test(g);
 o.nitr=o.charc&&!/sans nitrite|fraiche|crue de/.test(n)&&!/toulouse|chipolata|merguez/.test(n);
 o.skip=/^(0601|1004|1005|1006)$/.test(g);return o}
const NADD_RED=['NITC','E249','E250','E251','E252','E951','E150D','E320','E171'];
const NADD_OR=['E471','E472','E460','E461','E462','E463','E464','E465','E466','E468','E433','E407','E412','E414','E415','E340','E338','E339','E341','E450','E451','E452','E331','E950','E955','E954','E968','E620','E621','E622','E623','E624','E625','E210','E211','E212','E213','E220','E221','E222','E223','E224','E226','E227','E228','E321','E310','E311','E312','E150C','E102','E104','E110','E122','E124','E129','E120'];
const nAddLvl=c=>{const C=String(c).toUpperCase().replace(/\s/g,'');const b=C.replace(/[A-F]$/,m=>C.startsWith('E150')?m:'');if(NADD_RED.includes(C)||NADD_RED.includes(b))return 2;if(NADD_OR.includes(C)||NADD_OR.includes(b)||NADD_OR.includes(C.slice(0,4)))return 1;return 0};
/* une ligne mangée : instantané des valeurs pour 100 g, pour rester juste même hors ligne */
function nSnap(f,g,o={}){return {fid:f.id,n:f.n,g:Math.max(0,Math.round(g)),v:{...f.v},grp:f.grp||'',nova:nNova(f),add:f.add||[],mk:f.mk||[],cu:o.cu||'',or:o.or||'',bio:!!o.bio,sn:!!o.sn,src:f.src||(/^[pe]/.test(f.id)?'perso':'')}}
function nFlat(items){const out=[];(items||[]).forEach(it=>{if(it.kind==='rec'){(it.ings||[]).forEach(x=>out.push({...x,g:x.g*(it.port||1),cu:x.cu||it.cu||'',cont:it.cont||''}))}else out.push(it)});return out}
function nTot(items){const t={g:0};NCOLS.forEach(c=>t[c]=0);nFlat(items).forEach(x=>{t.g+=x.g;NCOLS.forEach(c=>{if(x.v[c])t[c]+=x.v[c]*x.g/100})});return t}
const nKcal=items=>nTot(items).kcal;
/* objectif */
function nTarget(){const n=S.core.nutri||{};return n.kcal||nEstim().kcal}
const nProtT=()=>Math.round(1.8*BW());
function nEstim(){const p=S.core.profile,n=S.core.nutri||{};const bmr=10*BW()+6.25*(p.taille||180)-5*(p.age||30)+(p.sexe==='F'?-161:5);
 const d0=dstr(addDays(new Date(),-28));const nb=allSessions().filter(s=>s.d&&s.d>=d0).length/4;
 const fa=nb<2?1.4:nb<4?1.55:nb<6?1.7:1.85;const goal=n.goal||'maintien';const k=bmr*fa*(goal==='perte'?0.85:goal==='prise'?1.08:1);
 return {kcal:Math.round(k/50)*50,bmr:Math.round(bmr),fa,nb:Math.round(nb*10)/10,goal}}
/* ---------- score ---------- */
const lin=(x,good,bad)=>good===bad?(x<=good?1:0):clamp((x-bad)/(good-bad),0,1);
const CUP={cru:4,eau:4,vap:4,four:3,poele:3,micro:3.5,grill:1.5,fume:1.5,frit:1};
const CUL={cru:'Cru',eau:'À l’eau',vap:'Vapeur',four:'Four',poele:'Poêle',micro:'Micro-ondes',grill:'Grill, barbecue',fume:'Fumé',frit:'Friture'};
function nCuOf(x){if(x.cu)return x.cu;const n=nrm(x.n);if(/frit|frite|beignet|pane/.test(n))return 'frit';if(/fume/.test(n))return 'fume';if(/grille|barbecue/.test(n))return 'grill';if(/vapeur/.test(n))return 'vap';if(/bouilli|cuit a l eau|poche/.test(n))return 'eau';if(/roti|four/.test(n))return 'four';if(/poele|saute/.test(n))return 'poele';if(/cru|crue/.test(n)||/^0204|^0205|^0501|^0502/.test(x.grp))return 'cru';return ''}
const ORP={fr:4,ue:3,hors:1};const ORL={fr:'France',ue:'Union européenne',hors:'Hors UE'};
function nMealScore(items,dayK){const F=nFlat(items);const T=nTot(items);const K=T.kcal;const kt=nTarget(),pt=nProtT();
 const s=clamp((dayK||K)/kt,.08,1);const C=[];const add=(k,l,max,r,txt,red,grp)=>C.push({k,l,max,pts:Math.round(max*r*10)/10,r,txt,red:!!red,grp});
 if(!F.length||K<=0)return null;
 const cats=F.map(x=>nCat({...x,v:x.v}));
 // Mon assiette
 const rP=T.prot/(pt*s);add('prot','Protéines',15,lin(rP,.9,.35),`${fr(T.prot)} g pour ce repas, repère ${fr(pt*s)} g`,false,'a');
 const vegG=F.reduce((a,x,i)=>a+(cats[i].veg?x.g:0),0);
 add('veg','Végétaux et fibres',10,.6*lin(T.fib,30*s,8*s)+.4*lin(vegG,400*s,0),`${fr(T.fib,1)} g de fibres, ${fr(vegG)} g de légumes, fruits ou légumineuses`,false,'a');
 const sucL=Math.max(0,T.suc-T.lac);
 add('glu','Qualité des glucides',8,T.gluc<10?1:.6*lin(T.fib/T.gluc,.12,.03)+.4*lin(sucL/T.gluc,.2,.6),T.gluc<10?'Peu de glucides dans ce repas':`${Math.round(sucL/T.gluc*100)} % de sucres (hors lactose) dans les glucides, ${fr(T.fib/T.gluc*100)} g de fibres pour 100 g de glucides`,false,'a');
 const agsP=T.ags*9/K*100;const lr=T.ala>.05?T.la/T.ala:(T.la<1?0:20);const rAgs=lin(agsP,12,15);
 add('lip','Qualité des graisses',8,T.lip<3?1:.6*rAgs+.4*lin(lr,5,10),T.lip<3?'Peu de graisses':`Graisses saturées : ${fr(agsP)} % des calories · oméga-6 / oméga-3 : ${T.ala>.05?fr(lr,1):'non mesurable'}`,T.lip>=3&&rAgs===0,'a');
 const rSel=lin(T.sel,5*s,8*s);add('sel','Sel',7,rSel,`${fr(T.sel,1)} g, repère ${fr(5*s,1)} g au maximum pour ce repas`,rSel===0,'a');
 const rSuc=lin(sucL,75*s,100*s);add('suc','Sucres',7,rSuc,`${fr(sucL)} g hors lactose, repère ${fr(75*s)} g au maximum`,rSuc===0,'a');
 // Qualité et sécurité
 const NP={1:15,2:11,3:6,4:0};let kn=0,k4=0,pn=0;F.forEach(x=>{const k=(x.v.kcal||0)*x.g/100;kn+=k;pn+=k*NP[x.nova||3];if((x.nova||3)===4)k4+=k});
 const sh4=kn?k4/kn:0;add('nova','Transformation',15,kn?pn/kn/15:1,`${Math.round(sh4*100)} % des calories ultra-transformées (NOVA 4)`,sh4>=.15,'q');
 let red=[],nor=0;F.forEach((x,i)=>{if(cats[i].nitr&&!x.sn&&!x.src)red.push('nitrites ('+x.n.split(',')[0]+')');(x.add||[]).forEach(c=>{const l=nAddLvl(c);if(l===2)red.push(c==='NITC'?'nitrites cachés':c);else if(l===1)nor++})});
 add('add','Additifs',8,red.length?0:Math.max(.25,1-nor*.19),red.length?'À éviter : '+[...new Set(red)].join(', '):nor?`${nor} additif${nor>1?'s':''} à limiter`:'Rien à signaler',!!red.length,'q');
 let gP=0,gt=0;F.forEach((x,i)=>{if(cats[i].skip)return;gt+=x.g;gP+=x.g*(cats[i].plant?(x.bio?4:1.5):3)});
 add('pest','Pesticides',4,gt?gP/gt/4:1,F.some((x,i)=>cats[i].plant&&!x.bio)?'Végétaux non bio : résidus possibles':'Végétaux bio ou repas surtout animal',false,'q');
 let cP=0,ct=0;F.forEach(x=>{const k=(x.v.kcal||0)*x.g/100,c=nCuOf(x);if(!k)return;ct+=k;cP+=k*(CUP[c]||3.5)});
 const cus=[...new Set(F.map(nCuOf).filter(c=>c&&c!=='cru'))];add('cui','Mode de cuisson',4,ct?cP/ct/4:1,cus.length?cus.map(c=>CUL[c]).join(', '):'Cru ou non précisé',false,'q');
 let oP=0,ot=0;F.forEach((x,i)=>{if(cats[i].skip)return;ot+=x.g;oP+=x.g*Math.min(4,(ORP[x.or]||2)+(x.bio?1:0))});
 const ors=[...new Set(F.map(x=>x.or).filter(Boolean))];add('ori','Origine et labels',4,ot?oP/ot/4:1,ors.length?ors.map(o=>ORL[o]).join(', '):'Origine non précisée',false,'q');
 const pl=F.some(x=>x.cont==='plastique');add('emb','Emballage',2,pl?0:1,pl?'Réchauffé dans du plastique':F.some(x=>x.cont==='verre')?'Boîte en verre':'Rien à signaler',false,'q');
 {const {L:CL,by:CB}=nContLoad(F);const CR=nContR(CL,K/kt);const top=Object.entries(CB[CR.k]||{}).sort((a,b)=>b[1]-a[1])[0];add('cont','Contaminants',8,lin(CR.R,.6,1.5),CR.R<.3?'Peu chargé':`Surtout ${NCTL[CR.k].toLowerCase()}${top?' ('+top[0]+')':''} · ${Math.round(CR.R*100)} % de ma part du jour${CR.k==='hg'?' (mercure : sur la semaine)':''}`,CR.R>=1.5,'q')}
 const sum=C.reduce((a,c)=>a+c.pts,0),max=C.reduce((a,c)=>a+c.max,0);const raw=Math.round(sum/max*100);const reds=C.filter(c=>c.red);
 return {raw,score:reds.length&&raw>75?75:raw,capped:reds.length&&raw>75,reds,crit:C,kcal:K,T}}
function nDayData(d){const w=S.weeks[wkey(pdate(d))];return w&&w.food?w.food[d]:null}
function nDayScore(d){const e=nDayData(d);if(!e||!e.items||!e.items.length)return null;const T=nTot(e.items);const kt=nTarget();
 const ms=NSLOTS.map(([k])=>{const it=e.items.filter(x=>x.slot===k);return it.length?nMealScore(it):null}).filter(Boolean);if(!ms.length)return null;
 const kk=ms.reduce((a,m)=>a+m.kcal,0);const avg=kk?ms.reduce((a,m)=>a+m.score*m.kcal,0)/kk:0;
 const F=nFlat(e.items);let kn=0,k4=0;F.forEach(x=>{const k=(x.v.kcal||0)*x.g/100;kn+=k;if((x.nova||3)===4)k4+=k});
 const sucL=Math.max(0,T.suc-T.lac);
 const D=[['kcal','Calories par rapport à ma cible',12,lin(Math.abs(T.kcal-kt)/kt,.1,.2),`${fr(T.kcal)} kcal pour une cible de ${fr(kt)}`],['prot','Protéines de la journée',10,lin(T.prot/BW(),1.6,1.2),`${fr(T.prot)} g, soit ${fr(T.prot/BW(),1)} g par kg`],['sel','Sel de la journée',8,lin(T.sel,5,8),`${fr(T.sel,1)} g (5 g au maximum)`],['suc','Sucres de la journée',6,lin(sucL,75,100),`${fr(sucL)} g hors lactose (moins de 75 g)`],['upf','Part d’ultra-transformés',4,lin(kn?k4/kn:0,.15,.35),`${Math.round((kn?k4/kn:0)*100)} % des calories`]].map(([k,l,max,r,txt])=>({k,l,max,r,pts:Math.round(max*r*10)/10,txt}));
 const score=Math.round(.6*avg+D.reduce((a,c)=>a+c.pts,0));return {score,avg:Math.round(avg),D,ms,T,done:!!e.done}}
/* semaine : moyenne des journées complètes + équilibre */
const NREF={fe:11,mg:420,ca:950,k:3500,zn:11,vitd:15,vitc:110,b9:330,b12:4,vita:750,iode:150,se:70,vite:10.5};
const NREFL={fe:'Fer',mg:'Magnésium',ca:'Calcium',k:'Potassium',zn:'Zinc',vitd:'Vitamine D',vitc:'Vitamine C',b9:'Folates (B9)',b12:'Vitamine B12',vita:'Vitamine A',iode:'Iode',se:'Sélénium',vite:'Vitamine E'};
function nWeekScore(key=curKey()){const m=key===curKey()?monday(new Date()):null;const w=S.weeks[key];if(!w||!w.food)return null;
 const days=Object.keys(w.food).filter(d=>w.food[d]&&w.food[d].done&&w.food[d].items&&w.food[d].items.length).sort();if(!days.length)return null;
 const ds=days.map(nDayScore).filter(Boolean);const avg=ds.reduce((a,x)=>a+x.score,0)/ds.length;
 const all=days.flatMap(d=>w.food[d].items);const F=nFlat(all);const T=nTot(all);const n=days.length;
 const MI=nMicro(key);const cv=MI?MI.rows.filter(r=>r.st!=='nd'):[];const cov=cv.map(r=>[r.k,Math.min(1,r.cov)]);const covM=cov.length?cov.reduce((a,x)=>a+x[1],0)/cov.length:1;
 let red=0,charc=0;const meals=new Set(),fat=new Set(),src=new Set();
 F.forEach(x=>{const c=nCat(x);if(c.red)red+=x.g;if(c.charc)charc+=x.g;if(c.fish||c.sea)meals.add(x._d||'');if(c.red||c.charc)src.add('viande');if(c.poul)src.add('volaille');if(c.sea)src.add('poisson');if(c.egg)src.add('oeufs');if(c.dairy)src.add('laitiers');if(c.leg)src.add('légumineuses')});
 days.forEach(d=>NSLOTS.forEach(([s])=>{const it=nFlat(w.food[d].items.filter(x=>x.slot===s));if(it.some(x=>nCat(x).sea))meals.add(d+s);if(it.some(x=>nCat(x).fatfish))fat.add(d+s)}));meals.delete('');
 const sc=7/n;const om=(T.epa+T.dha)*sc;const fishN=Math.round(meals.size*sc),fatN=Math.round(fat.size*sc);
 const naK=T.k?(T.na/23)/(T.k/39):0;
 const B=[['vit','Vitamines et minéraux',10,lin(covM,.9,.6),`${Math.round(covM*100)} % de mes besoins couverts en moyenne`],
  ['om3','Oméga-3 et poisson',8,.5*lin(om,3.5,0)+.25*lin(fishN,2,0)+.25*lin(fatN,1,0),`Au rythme actuel : ${fr(om,1)} g d’EPA + DHA sur 7 jours (3,5 g visés), ${fishN} repas de poisson ou fruits de mer dont ${fatN} gras`],
  ['vr','Viande rouge et charcuterie',8,.5*lin(red*sc,500,750)+.5*lin(charc*sc,150,300),`Au rythme actuel sur 7 jours : viande rouge ${fr(red*sc)} g, charcuterie ${fr(charc*sc)} g`],
  ['fib','Fibres en moyenne',6,lin(T.fib/n,30,20),`${fr(T.fib/n)} g par jour`],
  ['div','Diversité des protéines',4,lin(src.size,5,2),`${src.size} familles : ${[...src].join(', ')||'aucune'}`],
  ['nak','Sodium / potassium',4,naK?lin(naK,1,2):1,naK?`Rapport ${fr(naK,1)} (1 au maximum)`:'Non mesurable'],
  ...(()=>{const CW=nContWeek(key);return [['cont','Contaminants cumulés',10,CW?lin(CW.R,.6,1):1,CW?`Surtout ${NCTL[CW.k].toLowerCase()} : ${Math.round(CW.pct[CW.k])} % de ma dose`+(CW.top(CW.k).length?' ('+CW.top(CW.k).join(', ')+')':''):'Rien à signaler']]})()].map(([k,l,max,r,txt])=>({k,l,max,r,pts:Math.round(max*r*10)/10,txt}));
 const bs=B.reduce((a,c)=>a+c.pts,0);const score=Math.round(avg*.5+bs/50*50);
 return {score,avg:Math.round(avg),B,n,ds,days,cov}}
const nCol=v=>v==null?'var(--dim)':v>=80?'#35e08a':v>=65?'#ffd36b':v>=50?'#ff9a3c':'#ff5f7a';
const LOCK='<svg viewBox="0 0 24 24" style="width:16px;height:16px;vertical-align:-2px;fill:none;stroke:currentColor;stroke-width:2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
/* ---------- recettes de départ (quantités provisoires par portion) ---------- */
const NSEED=[
 {n:'Bœuf, purée, petits pois-carottes, sauce poivre',ty:'repas',cu:'poele',cons:4,ings:[['c6251',150],['c4003',250],['c19016',60],['c16400',10],['c20353',80],['c20037',80],['c11015',1],['c11014',3],['c11058',1.5]]},
 {n:'Pâtes poulet, épinards, tomates cerises, pesto',ty:'repas',cu:'poele',cons:4,ings:[['c36018',150],['c9877',250],['c20172',100],['c20059',60],['c11179',20],['c20151',5],['c11000',3],['c11035',1]]},
 {n:'Riz, crevettes, légumes, sauce tomate',ty:'repas',cu:'poele',cons:2,ings:[['c9125',250],['c10007',150,['c10037','c36018']],['c20088',80],['c20021',80],['c20035',40],['c20037',40],['c20137',100],['c11000',3],['c17270',8],['c11070',1]]},
 {n:'Wrap poulet, haricots rouges, crudités, St Môret',ty:'repas',cu:'poele',cons:2,ings:[['c7815',120],['c36018',120,['c36306']],['c20524',80],['c20385',60],['c20171',30],['c12068',30],['c20151',5],['c11049',1],['c20238',20]]},
 {n:'Saucisse, lentilles, carottes',ty:'repas',cu:'poele',cons:4,ings:[['c20587',200],['c30011',120,['c30130']],['c20353',100],['c20035',40],['c11021',10],['c17270',5],['c11070',1],['c11058',1]]},
 {n:'Omelette ou frittata, légumes, féculent léger',ty:'repas',cu:'four',cons:4,ings:[['c22000',165],['c4003',150,['c4102','c9341']],['c20059',50],['c20125',60],['c19999',50],['c12118',15],['c11003',3],['c17270',8],['c11058',1]]},
 {n:'Milk-shake banane, avoine, cacahuète',ty:'collation',cu:'cru',cons:0,ings:[['b:whey',30],['c19016',300],['c13005',120],['c32140',40],['c15202',15]]},
 {n:'Milk-shake fruits rouges, menthe, citron',ty:'collation',cu:'cru',cons:0,ings:[['b:whey',30],['c19016',300],['c13015',120],['c11027',2],['c2007',10]]},
 {n:'Milk-shake mangue, épinards, gingembre',ty:'collation',cu:'cru',cons:0,ings:[['b:whey',30],['c19016',300],['c13025',120,['c13002']],['c20059',30],['c11074',3]]},
 {n:'Sandwich protéiné',ty:'collation',cu:'cru',cons:1,ings:[['c7110',80],['c28900',40],['c22010',50],['c12068',20],['c20171',15],['c11015',.5],['c11049',.5]]},
 {n:'Plateau amélioré',ty:'collation',cu:'cru',cons:2,ings:[['c22010',100],['c13039',150,['c13037','c13021']],['c31074',20],['c15000',15],['c15054',15],['c20009',80],['c20019',80],['c20045',30],['c20014',30],['c17130',5]]},
 {n:'Muesli maison (sec ou overnight)',ty:'collation',cu:'cru',cons:2,ings:[['c32140',50],['c15000',10],['c15054',10],['c31074',10],['c19016',150],['c13005',100,['c13039','c13037','c13015','c13021']],['b:lin',10,['c15047']]]}];
function nEnsure(){if(!S.core.nutri)S.core.nutri={};if(S.core.nuSeed)return;const R=nRecs();
 NSEED.forEach(r=>R.push({id:'r'+uid(),n:r.n,ty:r.ty,cu:r.cu,cons:r.cons,cont:'',prov:1,ings:r.ings.map(([fid,g,alt])=>({fid,g,alt:alt||[]}))}));
 S.core.nuSeed=1;touch('core')}
function nRecItems(r,port=1,choice={}){return r.ings.map((x,i)=>{const fid=choice[i]||x.fid;const f=nFood(fid);return f?nSnap(f,x.g,{cu:r.cu}):null}).filter(Boolean)}
function nRecTot(r){return nTot(nRecItems(r))}
/* ---------- habitudes ---------- */
function nHabit(fid){return (S.core.nuHab||{})[fid]}
function nHabAdd(fid,g,slot){const H=S.core.nuHab||(S.core.nuHab={});const h=H[fid]||(H[fid]={c:0,g:0,s:{}});h.c++;h.g=h.g?Math.round(h.g*.6+g*.4):Math.round(g);h.s[slot]=(h.s[slot]||0)+1;h.t=Date.now()}
const NPORT={'0201':150,'0202':200,'0203':150,'0204':150,'0205':25,'0301':200,'0302':60,'0401':130,'0402':130,'0403':50,'0405':130,'0406':130,'0407':120,'0410':110,'0501':250,'0502':125,'0503':30,'0504':20,'0601':250,'0602':200,'0701':10,'0702':20,'0706':30,'0707':40,'0901':10,'0902':10,'1001':20,'1002':10,'1005':1,'1006':3,'1008':30};
/* 2.7 : aliments qui se comptent à l'unité : [motif en début de nom, singulier, pluriel, grammes par unité] */
const NCOUNT=[[/^(mandarine|clementine)/,'mandarine','mandarines',60],[/^orange(?! amere)/,'orange','oranges',150],[/^pomme(?! de terre)(?!s? de terre)/,'pomme','pommes',150],[/^poire/,'poire','poires',160],[/^banane(?! plantain)(?!.*seche)/,'banane','bananes',120],[/^kiwi/,'kiwi','kiwis',75],[/^(peche|nectarine|brugnon)/,'pêche','pêches',150],[/^abricot(?! sec)/,'abricot','abricots',40],[/^prune(?!au)/,'prune','prunes',35],[/^figue(?! seche)/,'figue','figues',50],[/^datte/,'datte','dattes',8],[/^pruneau/,'pruneau','pruneaux',10],[/^avocat/,'avocat','avocats',150],[/^tomate(?! sechee| concentre| pelee| coulis)/,'tomate','tomates',100],[/^(oeuf|œuf)( |,|$)/,'œuf','œufs',50],[/^(yaourt|yogourt|yoghourt)/,'pot','pots',125],[/^petit[- ]suisse/,'petit-suisse','petits-suisses',60],[/^pain de mie/,'tranche','tranches',25],[/^(pain complet|pain|baguette)/,'tranche','tranches',35],[/^biscotte/,'biscotte','biscottes',9],[/^galette de riz/,'galette','galettes',8],[/^croissant/,'croissant','croissants',45],[/^carre de chocolat|^chocolat/,'carré','carrés',5],[/^compote/,'pot','pots',100]];
function nUnit1(f){if(!f||!f.n)return null;const n=nrm(f.n.split(',')[0]);if(/^(jus|confiture|sirop|nectar|puree|compote de pomme? allegee)/.test(n))return null;if(/(seche|sechee|seches|deshydrate|confit|au sirop|en poudre)/.test(nrm(f.n)))return null;const u=NCOUNT.find(x=>x[0].test(n));return u?{s:u[1],p:u[2],g:u[3]}:null}
function nUnitTxt(f,g){const u=nUnit1(f);if(!u)return '';const q=Math.round(g/u.g*2)/2;if(!q||Math.abs(q*u.g-g)>u.g*.15)return '';return (q===.5?'½':fr(q,1))+' '+(q>1?u.p:u.s)}
const nPortion=f=>{const h=nHabit(f.id);if(h&&h.g)return h.g;const u=nUnit1(f);return u?u.g:(f.port||NPORT[f.grp]||100)};
/* ---------- carte « Mon alimentation » ---------- */
function nDay(){return NDAY||today()}
function nRec(d,create){const w=W(wkey(pdate(d)));w.food=w.food||{};let e=w.food[d];if(!e&&create)e=w.food[d]={items:[]};if(e&&!e.items&&create)e.items=[];return e}
function nSave(d){const k=wkey(pdate(d)),w=W(k),e=w.food&&w.food[d];if(e&&e.items){const T=nTot(e.items);e.kcal=Math.round(T.kcal);e.prot=Math.round(T.prot);e.gluc=Math.round(T.gluc);e.lip=Math.round(T.lip);const s=nDayScore(d);e.sc=s?s.score:null}touch(k)}
function nTileTxt(fd){if(fd.items&&fd.items.length){const s=fd.sc;return s!=null?s+'/100':fr(fd.kcal||0)+' kcal'}return fd.kcal!=null?fr(fd.kcal)+' kcal':FOODQ[fd.q]}
function nBar(v,max,col){const p=max?clamp(v/max,0,1.2):0;return `<div style="height:8px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:5px"><i style="display:block;height:100%;width:${Math.min(100,p*100)}%;background:${p>1.1?'#ff9a3c':col};box-shadow:0 0 8px ${col}"></i></div>`}
function nuCard(){nEnsure();const d=nDay(),td=today(),y=dstr(addDays(pdate(today()),-1));const e=nDayData(d);const its=(e&&e.items)||[];
 const T=nTot(its),kt=nTarget(),pt=nProtT();const ds=nDayScore(d);
 let h=`<section class="card" style="--c:${NUC}"><div class="h2"><span class="hic"><svg viewBox="0 0 24 24">${ICON.alim}</svg>Mon alimentation</span></div>`;
 h+=nMenuToday(d)+(d===realToday()?nBilanHint():'');if(e&&!its.length&&e.kcal!=null)h+=`<p class="tiny" style="margin:0 0 8px">Saisie simple : ${fr(e.kcal)} kcal. Les aliments ajoutés ci-dessous la remplaceront.</p>`;
 h+=`<div class="sleepscore"><button style="background:none;border:0;padding:0;cursor:pointer;text-align:left;color:inherit" data-a="nuDet" data-v="day" ${ds?'':'disabled'}><div class="big" style="color:${nCol(ds&&ds.score)};text-shadow:0 0 14px ${nCol(ds&&ds.score)}">${ds?ds.score:'–'}</div><div class="tiny">${ds?'note du jour / 100 ›':'note du jour'}</div></button><div class="grow" style="flex:1">
 <div class="between tiny"><span>${fr(T.kcal)} / ${fr(kt)} kcal</span><span>${kt-T.kcal>0?'reste '+fr(kt-T.kcal):'cible atteinte'}</span></div>${nBar(T.kcal,kt,NUC)}
 <div class="between tiny" style="margin-top:8px"><span style="color:#ff6fae">Protéines ${fr(T.prot)} / ${pt} g</span><span style="color:#ffd36b">G ${fr(T.gluc)} g</span><span style="color:#7fd8ff">L ${fr(T.lip)} g</span></div>${nBar(T.prot,pt,'#ff6fae')}</div></div>`;
 const SLI={pdj:ICON.rise,dej:ICON.sun,col:ICON.snack,din:ICON.moon};
 const slotHtml=k=>{let h='';const l=(NSLOTS.find(x=>x[0]===k)||[])[1];const it=its.map((x,i)=>[x,i]).filter(([x])=>x.slot===k);const ms=it.length?nMealScore(it.map(a=>a[0])):null;const yE=nDayData(dstr(addDays(pdate(d),-1)));const yHas=yE&&yE.items&&yE.items.some(x=>x.slot===k);
  h+=`<div class="nuslot" style="margin-top:0;border-top:0;padding-top:0"><div class="between"><b>${l}</b>${ms?`<button class="tiny nusc" data-a="nuDet" data-v="${k}">${fr(ms.kcal)} kcal · <b style="color:${nCol(ms.score)}">${ms.capped?LOCK+' ':''}${ms.score}/100</b> ›</button>`:''}</div>${ms?(()=>{const sg=nSuggest(it.map(a=>a[0]));return sg.length?`<button class="sugchip" data-a="nuDet" data-v="${k}">💡 ${sg[0].lab} : +${sg[0].gain>=3?sg[0].gain:sg[0].raw+' (brute)'}</button>`:''})():''}`+
  it.map(([x,i])=>`<button class="nuit" data-a="nuItem" data-i="${i}"><span class="grow">${esc(x.n)}${x.kind==='rec'?`<small>${fr(x.port,1)} portion${x.port>1?'s':''}${x.choice&&Object.keys(x.choice).length?' · variante':''}</small>`:`<small>${(t=>t?t+' · ':'')(nUnitTxt(x,x.g))}${fr(x.g)} g${x.bio?' · bio':''}${x.or?' · '+ORL[x.or]:''}</small>`}</span><span class="tiny">${fr(nKcal([x]))} kcal</span></button>`).join('')+
  `<div class="chips" style="margin-top:6px"><button class="chip" data-a="nuAdd" data-s="${k}">+ Ajouter</button>${!it.length&&yHas?`<button class="chip" data-a="nuLikeY" data-s="${k}">Comme la veille</button>`:''}</div></div>`
  return h};
 h+=mzGrid('nu'+d,NSLOTS.map(([k,l])=>{const it=its.filter(x=>x.slot===k);const ms=it.length?nMealScore(it):null;
  return it.length?{id:k,ic:SLI[k],lab:l,val:`${ms.capped?LOCK+' ':''}${ms.score} <small style="color:${nCol(ms.score)}">(${qWord(ms.score).toLowerCase()})</small>`,vc:'var(--ink)',sub:`${fr(ms.kcal)} kcal · ${it.length} élément${it.length>1?'s':''}`,c:NUC,panel:()=>slotHtml(k)}
   :(()=>{const yE=nDayData(dstr(addDays(pdate(d),-1)));const yh=yE&&yE.items&&yE.items.some(x=>x.slot===k);return yh?{id:k,ic:SLI[k],lab:l,val:'<span style="color:var(--dim);font-size:15px">+ Ajouter</span>',sub:'Ou comme la veille',c:NUC,panel:()=>slotHtml(k)}:{id:k,ic:SLI[k],lab:l,val:'<span style="color:var(--dim);font-size:15px">+ Ajouter</span>',sub:'Rien pour l’instant',c:NUC,a:'nuAdd',da:` data-s="${k}"`}})()}),2);
 h+=`<button class="btn wide ${e&&e.done?'pri':''}" style="margin-top:14px" data-a="nuDone">${e&&e.done?'✓ Journée complète, comptée dans mes stats':'J’ai tout saisi pour cette journée'}</button>
 <div class="g2" style="margin-top:8px"><button class="btn" style="--c:${NUC}" data-a="nuScanHome">Scanner un produit</button><button class="btn" style="--c:${NUC}" data-a="clPaste">Coller un repas de Claude</button></div><div class="between" style="margin-top:10px"><button class="btn sm ghost" data-a="nuWeek">Ma semaine alimentaire ›</button><button class="btn sm ghost" data-a="nuPlanGo">Recettes et objectif ›</button></div></section>`;return h}
/* ---------- feuilles ---------- */
function nSearch(q){const I=nIdx();const Q=nrm(q).split(' ').filter(Boolean);if(!Q.length)return [];
 const recs=nRecs().filter(r=>Q.every(t=>nrm(r.n).includes(t))).map(r=>({rec:r}));
 const per=nPerso().filter(p=>Q.every(t=>nrm(p.n).includes(t))).map(p=>({f:{...p}}));
 let L=I.list.filter(o=>Q.every(t=>o.t.includes(t)));
 if(L.length<8)L=L.concat(I.list.filter(o=>!L.includes(o)&&fscore(q,o.n)>0).slice(0,30));
 const H=S.core.nuHab||{};L.sort((a,b)=>((H[b.id]||{}).c||0)-((H[a.id]||{}).c||0)||(a.t.startsWith(Q[0])?0:1)-(b.t.startsWith(Q[0])?0:1)||(a.n.length-b.n.length));
 return recs.concat(per,L.slice(0,40).map(f=>({f})))}
function nLi(r){if(r.rec){const T=nRecTot(r.rec);return `<button class="li" style="--c:${NUC}" data-a="nuPickRec" data-id="${r.rec.id}"><span class="dot"></span><span class="grow"><b>${esc(r.rec.n)}</b><small>Ma recette · ${fr(T.kcal)} kcal · ${fr(T.prot)} g de protéines par portion</small></span></button>`}
 const f=r.f,h=nHabit(f.id);return `<button class="li" style="--c:${/^[pe]/.test(f.id)?'var(--neon)':'rgba(255,255,255,.35)'}" data-a="nuPick" data-id="${f.id}"><span class="dot"></span><span class="grow"><b>${esc(f.n)}</b><small>${fr(f.v.kcal||0)} kcal · P ${fr(f.v.prot||0,1)} g pour 100 g${h?` · d’habitude ${fr(h.g)} g`:''}${f.ean?' · '+esc(f.brand||'produit scanné'):/^[pe]/.test(f.id)?' · mon aliment':f.base?' · valeur moyenne':''}</small></span></button>`}
function nAddList(){const f=FORM,q=String(f.q||'').trim();if(q)return (nSearch(q).map(nLi).join('')||'<p class="empty">Aucun aliment trouvé. Je peux le créer.</p>');
 const H=S.core.nuHab||{};const fav=Object.keys(H).map(id=>[id,H[id]]).filter(([id])=>nFood(id)).sort((a,b)=>((b[1].s[f.slot]||0)*3+b[1].c)-((a[1].s[f.slot]||0)*3+a[1].c)).slice(0,8);
 const recs=nRecs().slice().sort((a,b)=>((f.slot==='col'||f.slot==='pdj')===(b.ty==='collation'))-((f.slot==='col'||f.slot==='pdj')===(a.ty==='collation')));
 return (fav.length?`<div class="h3">Mes habitudes</div><div class="list">${fav.map(([id])=>nLi({f:nFood(id)})).join('')}</div>`:'')+(f.mode==='rec'?'':`<div class="h3">Mes recettes</div><div class="list">${recs.map(r=>nLi({rec:r})).join('')}</div>`)}
function shNuAdd(){const f=FORM;return `<h2>${f.mode==='rec'?'Ajouter un ingrédient':'Ajouter · '+esc(NSLOTN[f.slot]||'')}</h2>${f.menu?`<p class="tiny" style="margin:-6px 0 10px;color:${NUC}">Pour mon menu du ${dayLabel(f.menu.day)}</p>`:''}<button class="btn pri wide" style="--c:${NUC};margin-bottom:10px" data-a="nuScan" data-s="${f.slot||''}">Scanner un code-barres</button><input type="search" placeholder="Rechercher un aliment ou une recette" value="${esc(f.q||'')}" data-in="nt" data-f="q" autocomplete="off"><div id="nuList" class="list" style="margin-top:6px">${nAddList()}</div><button class="btn wide" style="margin-top:12px" data-a="nuFoodNew">+ Créer un aliment</button><p class="tiny" style="margin-top:10px">Aliments : table Ciqual 2025 de l’ANSES. Produits scannés : Open Food Facts.</p>`}
function nPrev(items){const T=nTot(items);return `<div class="g3" style="margin-top:12px;text-align:center"><div><b class="num" style="font-size:22px;color:${NUC}">${fr(T.kcal)}</b><div class="tiny">kcal</div></div><div><b class="num" style="font-size:22px;color:#ff6fae">${fr(T.prot,1)}</b><div class="tiny">protéines (g)</div></div><div><b class="num" style="font-size:22px;color:#ffd36b">${fr(T.gluc,1)}</b><div class="tiny">glucides (g)</div></div></div>`}
function shNuQty(){const f=FORM,food=nFood(f.fid);if(!food)return '<p class="empty">Aliment introuvable.</p>';const c=nCat(food),h=nHabit(food.id),base=nPortion(food);const g=f.g;
 const it=nSnap(food,g,f);const raw=/^(0204|0205|0501|0502|0503|0601|0602|0603|07|1004|1005|1006|0902|0901)/.test(food.grp||'');
 return `<h2>${esc(food.n)}</h2><p class="tiny" style="margin:-6px 0 8px">${esc(food.gn||'Mon aliment')} · ${fr(food.v.kcal||0)} kcal pour 100 g · NOVA ${nNova(food)}</p>
 ${h?`<button class="btn wide ${Math.round(g)===h.g?'pri':''}" style="--c:${NUC}" data-a="nuG" data-v="${h.g}">Comme d’habitude · ${fr(h.g)} g</button>`:''}
 ${(()=>{const u=nUnit1(food);if(u){const q=Math.round(g/u.g*2)/2;return `<label class="f">Nombre</label><div class="stepper"><button data-a="nuU" data-d="-1" data-ug="${u.g}" aria-label="Une de moins">−</button><b style="flex:1;text-align:center;font-size:20px">${q===.5?'½':fr(q,1)} ${q>1?u.p:u.s}</b><button data-a="nuU" data-d="1" data-ug="${u.g}" aria-label="Une de plus">+</button></div><div class="chips" style="margin-top:8px;--c:${NUC}">${[.5,1,2,3,4].map(m=>`<button class="chip ${Math.round(g)===Math.round(u.g*m)?'on':''}" data-a="nuG" data-v="${Math.round(u.g*m)}">${m===.5?'½':m} ${m>1?u.p:u.s}</button>`).join('')}</div><p class="tiny">1 ${u.s} ≈ ${u.g} g. Je peux affiner les grammes juste en dessous.</p>`}
  return `<div class="chips" style="margin-top:10px;--c:${NUC}">${[.5,1,1.5,2].map(m=>`<button class="chip ${Math.round(g)===Math.round(base*m)?'on':''}" data-a="nuG" data-v="${Math.round(base*m)}">${m===1?'1 portion':m===.5?'½ portion':fr(m,1)+' portions'} · ${fr(base*m)} g</button>`).join('')}</div>`})()}
 <label class="f">Quantité (g)</label><div class="stepper"><button data-a="nuGd" data-d="-0.1" aria-label="Un peu moins">−</button><input inputmode="decimal" value="${frIn(g,0)}" data-in="nt" data-f="g"><button data-a="nuGd" data-d="0.1" aria-label="Un peu plus">+</button></div><p class="tiny">− et + : un peu moins ou un peu plus (10 %).</p>
 <div id="nuPrev">${nPrev([it])}</div>${nContHtml(food,g)}
 <button class="tgtb tiny" style="display:block;margin-top:10px;color:var(--dim)" data-a="nuOpt">${f.opt?'Masquer les détails ⌃':'Cuisson, origine, bio… ⌄'}</button>
 ${f.opt?`${raw?'':`<label class="f">Cuisson</label><div class="chips" style="--c:${NUC}">${Object.keys(CUL).map(k=>`<button class="chip ${f.cu===k?'on':''}" data-a="nuOptSet" data-k="cu" data-v="${k}">${CUL[k]}</button>`).join('')}</div>`}
 <label class="f">Origine</label><div class="chips" style="--c:${NUC}">${Object.keys(ORL).map(k=>`<button class="chip ${f.or===k?'on':''}" data-a="nuOptSet" data-k="or" data-v="${k}">${ORL[k]}</button>`).join('')}</div>
 <div class="chips" style="margin-top:10px;--c:${NUC}"><button class="chip ${f.bio?'on':''}" data-a="nuOptSet" data-k="bio" data-v="1">Bio</button>${c.nitr?`<button class="chip ${f.sn?'on':''}" data-a="nuOptSet" data-k="sn" data-v="1">Sans nitrite</button>`:''}</div>`:''}
 ${f.menu?nPersChips():''}<button class="btn pri wide" style="margin-top:16px;--c:${NUC}" data-a="nuQtySave">${f.mode==='rec'?'Ajouter à la recette':f.i!=null?'Enregistrer':'Ajouter'}</button>${f.i!=null&&f.mode!=='rec'?'<button class="btn wide dang" style="margin-top:8px" data-a="nuItemDel">Retirer de ce repas</button>':''}`}
function shNuRec(){const f=FORM,r=nRecs().find(x=>x.id===f.rid);if(!r)return '';const port=f.port||1,ch=f.choice||{};
 const its=nRecItems(r,1,ch).map(x=>({...x,g:x.g*port,cont:f.cont||''}));const ms=nMealScore(its);
 return `<h2>${esc(r.n)}</h2>${r.prov?'<p class="tiny" style="margin:-6px 0 8px">Quantités provisoires, à ajuster dans Recettes et objectif.</p>':''}
 <label class="f">Portions</label><div class="chips" style="--c:${NUC}">${[.5,1,1.5,2].map(m=>`<button class="chip ${port===m?'on':''}" data-a="nuRecSet" data-k="port" data-v="${m}">${m===.5?'½':fr(m,1)}</button>`).join('')}</div>
 ${r.ings.map((x,i)=>x.alt&&x.alt.length?`<label class="f">Variante</label><div class="chips" style="--c:${NUC}">${[x.fid].concat(x.alt).map(fid=>{const fo=nFood(fid);return fo?`<button class="chip ${(ch[i]||x.fid)===fid?'on':''}" data-a="nuRecAlt" data-i="${i}" data-v="${fid}">${esc(fo.n.split(',')[0])}</button>`:''}).join('')}</div>`:'').join('')}
 ${r.ty==='repas'?`<label class="f">Réchauffé dans</label><div class="chips" style="--c:${NUC}">${[['verre','Verre'],['plastique','Plastique'],['','Non concerné']].map(([k,l])=>`<button class="chip ${(f.cont||'')===k?'on':''}" data-a="nuRecSet" data-k="cont" data-v="${k}">${l}</button>`).join('')}</div>`:''}
 ${nPrev(its)}${ms?`<div class="injrow"><span>Note de ce repas</span><b style="color:${nCol(ms.score)}">${ms.capped?LOCK+' ':''}${ms.score}/100</b></div>`:''}
 ${f.menu?nPersChips():''}<button class="btn pri wide" style="margin-top:14px;--c:${NUC}" data-a="nuRecSave">${f.i!=null?'Enregistrer':'Ajouter'}</button>${f.i!=null?'<button class="btn wide dang" style="margin-top:8px" data-a="nuItemDel">Retirer de ce repas</button>':''}`}
function nCritList(C){return C.map(c=>`<button class="injrow" style="width:100%;background:none;border-left:0;border-right:0;border-bottom:0;color:inherit;cursor:pointer;text-align:left" data-a="nuLearn" data-k="${NCRIT_L[c.k]||'note'}"><span>${esc(c.l)} <span style="color:var(--neon);font-size:13px">ⓘ</span><small style="display:block;color:var(--dim);font-size:13px">${esc(c.txt)}</small></span><b class="num" style="color:${c.red?'#ff5f7a':nCol(c.r*100)};white-space:nowrap">${fr(c.pts,1)} / ${c.max}</b></button>`).join('')}
function shNuDet(){const f=FORM,d=nDay(),e=nDayData(d);if(!e||!e.items)return '';
 if(f.v==='day'){const s=nDayScore(d);if(!s)return '';return `<h2>Ma note du ${dayLabel(d)}</h2><div class="sleepscore"><div class="big" style="color:${nCol(s.score)}">${s.score}</div><div class="muted">${s.done?'Journée complète, comptée dans mes stats.':'Journée pas encore marquée comme complète : elle ne compte pas encore dans mes stats.'}</div></div>
 <div class="h3">Mes repas · 60 points</div>${NSLOTS.map(([k,l])=>{const it=e.items.filter(x=>x.slot===k);const m=it.length?nMealScore(it):null;return m?`<button class="injrow" style="width:100%;background:none;border-left:0;border-right:0;border-bottom:0;color:inherit;cursor:pointer" data-a="nuDet" data-v="${k}"><span>${l}<small style="display:block;color:var(--dim);font-size:13px">${fr(m.kcal)} kcal</small></span><b style="color:${nCol(m.score)}">${m.capped?LOCK+' ':''}${m.score}/100 ›</b></button>`:''}).join('')}<p class="tiny">Moyenne pondérée par les calories : ${s.avg}/100, soit ${fr(s.avg*.6,1)} points.</p>
 <div class="h3">Totaux de la journée · 40 points</div>${nCritList(s.D)}<button class="btn sm ghost wide" style="margin-top:10px" data-a="nuHow">Comment ma note est calculée ›</button>`}
 const it=e.items.filter(x=>x.slot===f.v);const m=nMealScore(it);if(!m)return '';
 return `<h2>${NSLOTN[f.v]} · ${dayLabel(d)}</h2><div class="sleepscore"><div class="big" style="color:${nCol(m.score)}">${m.capped?LOCK:''}${m.score}</div><div class="muted">${m.capped?`Note brute ${m.raw}, plafonnée à 75 à cause de : ${m.reds.map(c=>c.l.toLowerCase()+(c.k==='add'?' ('+c.txt.replace('À éviter : ','')+')':'')).join(', ')}.`:fr(m.kcal)+' kcal'}</div></div>
 <div class="h3">Mon assiette · 55 points</div>${nCritList(m.crit.filter(c=>c.grp==='a'))}<div class="h3">Qualité et sécurité · 45 points</div>${nCritList(m.crit.filter(c=>c.grp==='q'))}
 ${nSugBlock(it,'day|'+d+'|'+f.v)}<button class="btn sm ghost wide" style="margin-top:10px" data-a="nuHow">Comment ma note est calculée ›</button>`}
function shNuHow(){return `<h2>Comment ma note est calculée</h2><p class="muted">Chaque critère donne tous ses points quand il est au vert, aucun au rouge, et une part proportionnelle entre les deux.</p>
 <div class="h3">Note d’un repas</div><p class="tiny"><b>Mon assiette, 55 points</b> : protéines 15 (ma priorité de sportif, récupération et muscles), légumes-fruits-légumineuses et fibres 10 (lien très solide avec la santé du cœur et de l’intestin), qualité des glucides 8, qualité des graisses 8 (graisses saturées, équilibre oméga-6 / oméga-3), sel 7 (tension artérielle, preuve très solide), sucres 7. Les repères sont ramenés à la part du repas dans ma journée.</p>
 <p class="tiny"><b>Qualité et sécurité, 45 points</b> : transformation 15 (NOVA 1 vert, 2 jaune, 3 orange, 4 rouge), additifs 8, contaminants 8 (cadmium, mercure, plomb, acrylamide), pesticides 4, mode de cuisson 4, origine et labels 4, emballage 2. Ce bloc pèse un peu moins car il agit surtout à long terme.</p>
 <p class="tiny"><b>Le cadenas</b> : un excès au rouge (sel, sucres, graisses saturées, ultra-transformés à partir de 15 % des calories, additif à éviter) plafonne la note du repas à 75, pour qu’un gros défaut ne soit pas masqué par le reste. Un manque ponctuel (peu de protéines dans une collation) ne plafonne pas : il se rattrape sur la journée.</p>
 <div class="h3">Note du jour</div><p class="tiny">60 points pour la moyenne de mes repas (pondérée par leurs calories) et 40 points pour les totaux : calories 12, protéines 10, sel 8, sucres 6, part d’ultra-transformés 4.</p>
 <div class="h3">Note de la semaine</div><p class="tiny">50 points pour la moyenne de mes journées complètes et 50 pour l’équilibre : vitamines et minéraux 10, oméga-3 et poisson 8, viande rouge et charcuterie 8, fibres 6, diversité des protéines 4, sodium / potassium 4, contaminants cumulés 10. L’équilibre parfait ne se juge pas sur un jour mais sur la semaine.</p>
 <p class="tiny">Sources des repères : OMS, ANSES, PNNS, EFSA, CIRC, étude NutriNet-Santé.</p><button class="btn wide" style="margin-top:10px" data-a="nuLearnList">Toutes les fiches Comprendre ›</button>`}
function shNuWeek(){const k=curKey(),ws=nWeekScore(k);const m=monday(new Date());
 let h=`<h2>Ma semaine alimentaire</h2>`+(k===realKey()?nBilanBlock():'');
 const bars=[],labs=[];for(let i=0;i<7;i++){const d=dstr(addDays(m,i)),s=nDayScore(d),e=nDayData(d);bars.push(`<div>${s?`<em>${s.score}</em>`:''}<i style="height:${s?s.score:0}%;background:${s&&e.done?nCol(s.score):'rgba(255,255,255,.25)'}"></i></div>`);labs.push(JOURS[addDays(m,i).getDay()].slice(0,1).toUpperCase())}
 h+=`<div class="vbars" style="height:80px">${bars.join('')}</div><div class="vlab">${labs.map(l=>`<span>${l}</span>`).join('')}</div><p class="tiny">Barres grises : journée pas encore marquée comme complète.</p>`;
 if(!ws)return h+'<p class="empty">La note de la semaine apparaît dès qu’une journée est marquée « J’ai tout saisi ».</p>'+nMicroBlock(nMicro(k));
 return h+`<div class="sleepscore" style="margin-top:10px"><div class="big" style="color:${nCol(ws.score)}">${ws.score}</div><div class="muted">Note de la semaine sur ${ws.n} journée${ws.n>1?'s':''} complète${ws.n>1?'s':''}. Moyenne des journées : ${ws.avg}/100 (50 points).</div></div><div class="h3">Équilibre de la semaine · 50 points</div>${nCritList(ws.B)}
 ${nMicroBlock(nMicro(k))}
 ${nContBlock(k)}`}
/* ---------- planification : objectif, recettes, aliments ---------- */
function nAdjust(){const ms=(S.core.measures||[]).filter(m=>m.poids&&m.d);const t=today(),a=dstr(addDays(new Date(),-6)),b=dstr(addDays(new Date(),-13));
 const w1=ms.filter(m=>m.d>=a&&m.d<=t),w0=ms.filter(m=>m.d>=b&&m.d<a);if(w1.length<2||w0.length<2)return {ok:false,txt:`Il me faut au moins 2 pesées sur chacune des 2 dernières semaines (${w0.length} et ${w1.length} pour l’instant).`};
 const m1=w1.reduce((s,m)=>s+m.poids,0)/w1.length,m0=w0.reduce((s,m)=>s+m.poids,0)/w0.length;const rate=m1-m0;const goal=(S.core.nutri||{}).goal||'maintien';
 const exp=goal==='perte'?-.005*BW():goal==='prise'?.0025*BW():0;const diff=rate-exp;
 const cd=[];for(let i=0;i<7;i++){const d=dstr(addDays(new Date(),-i)),e=nDayData(d);if(e&&e.done&&e.items&&e.items.length)cd.push(nTot(e.items).kcal)}
 const base=cd.length>=4?cd.reduce((s,x)=>s+x,0)/cd.length:nTarget();let nt=Math.round((base-diff*1100)/50)*50;nt=clamp(nt,nTarget()-300,nTarget()+300);
 return {ok:true,m0,m1,rate,exp,diff,base,cd:cd.length,nt,delta:nt-nTarget()}}
function nuPlan(){nEnsure();const n=S.core.nutri,E=nEstim(),kt=nTarget(),A2=nAdjust();
 const GL=[['perte','Perte de gras'],['maintien','Maintien'],['prise','Prise de masse']];
 let h=`<section class="card" style="--c:${NUC}"><div class="h2">Mon objectif</div><div class="chips" style="--c:${NUC}">${GL.map(([k,l])=>`<button class="chip ${(n.goal||'maintien')===k?'on':''}" data-a="nuGoal" data-v="${k}">${l}</button>`).join('')}</div>
 <label class="f">Mes calories par jour</label><div class="stepper"><button data-a="nuKt" data-d="-50" aria-label="moins 50">−</button><input inputmode="decimal" value="${frIn(kt,0)}" data-in="nt" data-f="kt"><button data-a="nuKt" data-d="50" aria-label="plus 50">+</button></div>
 <p class="tiny" style="margin-top:8px">Estimation de départ : ${fr(E.kcal)} kcal (métabolisme de base ${fr(E.bmr)} kcal × ${fr(E.fa,2)} pour ${fr(E.nb,1)} séance${E.nb>1?'s':''} par semaine ces 4 dernières semaines${E.goal==='perte'?', −15 % pour la perte de gras':E.goal==='prise'?', +8 % pour la prise de masse':''}). C’est un point de départ : chaque personne est différente, l’appli corrige ensuite d’après mon poids.</p>${n.kcal&&n.kcal!==E.kcal?`<button class="btn sm ghost" data-a="nuKtReset">Revenir à l’estimation (${fr(E.kcal)} kcal)</button>`:''}
 <div class="injrow"><span>Protéines visées<small style="display:block;color:var(--dim);font-size:13px">1,8 g par kg de poids de corps</small></span><b>${nProtT()} g</b></div></section>
 <section class="card" style="--c:${NUC}"><div class="h2">Ajustement de la semaine</div>${A2.ok?`<p class="muted" style="margin:0">Poids moyen : ${fr(A2.m0,1)} kg puis ${fr(A2.m1,1)} kg, soit ${A2.rate>=0?'+':''}${fr(A2.rate,2)} kg en une semaine (visé : ${A2.exp>=0?'+':''}${fr(A2.exp,2)} kg). ${A2.cd>=4?`Calculé sur mes ${A2.cd} journées complètes (${fr(A2.base)} kcal en moyenne).`:'Moins de 4 journées complètes cette semaine : calculé sur ma cible actuelle.'}</p>
 ${Math.abs(A2.delta)<75?'<p style="margin:10px 0 0"><b>Je garde ma cible actuelle.</b> Mon poids suit l’objectif.</p>':`<p style="margin:10px 0 0">Proposition : <b>${A2.delta>0?'+':''}${fr(A2.delta)} kcal</b>, soit ${fr(A2.nt)} kcal par jour.</p><button class="btn pri wide" style="margin-top:10px;--c:${NUC}" data-a="nuAdj">Appliquer ${fr(A2.nt)} kcal</button>`}`:`<p class="muted" style="margin:0">${A2.txt}</p>`}<p class="tiny" style="margin-top:8px">Je me pèse environ tous les 2 jours, le matin. La moyenne gomme les variations d’eau.</p></section>
 ${nMenuCard()}<section class="card" style="--c:${NUC}"><div class="h2">Comprendre</div><p class="muted" style="margin:0 0 10px">Le calcul de ma note, chaque critère, les additifs, NOVA, les vitamines et minéraux, les rappels.</p><button class="btn wide" data-a="nuLearnList">Ouvrir les fiches ›</button></section>
 <section class="card" style="--c:${NUC}"><div class="h2">Mes recettes <button class="btn sm pri" style="--c:${NUC}" data-a="nuRecNew">+ Nouvelle</button></div>${nRecs().map(r=>{const T=nRecTot(r),ms=nMealScore(nRecItems(r));return `<button class="injrow" style="width:100%;background:none;border-left:0;border-right:0;border-bottom:0;color:inherit;cursor:pointer;text-align:left" data-a="nuRecEdit" data-id="${r.id}"><span>${esc(r.n)}<small style="display:block;color:var(--dim);font-size:13px">${r.ty==='collation'?'Collation':'Repas'} · ${fr(T.kcal)} kcal · ${fr(T.prot)} g de protéines${r.cons?' · '+r.cons+' j au frigo':''}${r.prov?' · quantités provisoires':''}</small></span><b style="color:${nCol(ms&&ms.score)}">${ms?(ms.capped?LOCK+' ':'')+ms.score:''}</b></button>`}).join('')}</section>
 <section class="card" style="--c:${NUC}"><div class="h2">Mes aliments <button class="btn sm" data-a="nuFoodNew">+ Créer</button></div>${nPerso().length?nPerso().map(p=>`<button class="injrow" style="width:100%;background:none;border-left:0;border-right:0;border-bottom:0;color:inherit;cursor:pointer;text-align:left" data-a="nuFoodEdit" data-id="${p.id}"><span>${esc(p.n)}<small style="display:block;color:var(--dim);font-size:13px">${p.brand?esc(p.brand)+' · ':''}${fr(p.v.kcal||0)} kcal pour 100 g · NOVA ${p.nova||'?'}${p.ean?' · scanné':''}</small></span><b>›</b></button>`).join(''):'<p class="empty">Les aliments que je crée ou scanne apparaîtront ici.</p>'}</section>`;return h}
function shNuRecEdit(){const r=NRE;const its=r.ings.map(x=>{const f=nFood(x.fid);return f?nSnap(f,x.g,{cu:r.cu}):null}).filter(Boolean);const ms=nMealScore(its);
 return `<h2>${r.id?'Modifier la recette':'Nouvelle recette'}</h2><label class="f">Nom</label><input value="${esc(r.n||'')}" data-in="nt" data-f="rn" placeholder="Poulet riz brocoli">
 <div class="chips" style="margin-top:10px;--c:${NUC}">${[['repas','Repas'],['collation','Collation']].map(([k,l])=>`<button class="chip ${r.ty===k?'on':''}" data-a="nuReSet" data-k="ty" data-v="${k}">${l}</button>`).join('')}</div>
 <label class="f">Cuisson principale</label><div class="chips" style="--c:${NUC}">${Object.keys(CUL).map(k=>`<button class="chip ${r.cu===k?'on':''}" data-a="nuReSet" data-k="cu" data-v="${k}">${CUL[k]}</button>`).join('')}</div>
 <label class="f">Conservation au frigo (jours)</label><input inputmode="decimal" value="${r.cons||''}" data-in="nt" data-f="rcons" placeholder="3">
 <div class="h3">Ingrédients pour 1 portion</div>${r.ings.map((x,i)=>{const f=nFood(x.fid);return `<div class="injrow"><span class="grow">${esc(f?f.n:'Aliment supprimé')}${x.alt&&x.alt.length?`<small style="display:block;color:var(--dim);font-size:13px">ou ${x.alt.map(a=>{const fo=nFood(a);return fo?esc(fo.n.split(',')[0]):''}).join(', ')}</small>`:''}</span><div class="stepper" style="width:130px;flex:none"><button data-a="nuReG" data-i="${i}" data-d="-5" aria-label="moins">−</button><input inputmode="decimal" value="${frIn(x.g,1)}" data-in="nt" data-f="rg" data-i="${i}"><button data-a="nuReG" data-i="${i}" data-d="5" aria-label="plus">+</button></div><button class="btn sm ghost" data-a="nuReDel" data-i="${i}" aria-label="Retirer">✕</button></div>`}).join('')||'<p class="empty">Aucun ingrédient.</p>'}
 <button class="btn wide" data-a="nuReAdd">+ Ajouter un ingrédient</button>${nPrev(its)}${ms?`<div class="injrow"><span>Note d’une portion</span><b style="color:${nCol(ms.score)}">${ms.capped?LOCK+' ':''}${ms.score}/100</b></div>`:''}${its.length?nSugBlock(nCtxItems('rec').arr,'rec'):''}
 <button class="btn pri wide" style="margin-top:14px;--c:${NUC}" data-a="nuReSave">Enregistrer la recette</button>${r.id?'<button class="btn wide dang" style="margin-top:8px" data-a="nuReRemove">Supprimer la recette</button>':''}`}
const NFF=[['kcal','Énergie (kcal)'],['prot','Protéines (g)'],['gluc','Glucides (g)'],['suc','dont sucres (g)'],['lip','Lipides (g)'],['ags','dont saturés (g)'],['fib','Fibres (g)'],['sel','Sel (g)']];
function shNuFood(){const p=NFOOD;return `<h2>${p.id?'Modifier mon aliment':'Créer un aliment'}</h2><label class="f">Nom</label><input value="${esc(p.n||'')}" data-in="nt" data-f="fn" placeholder="Fromage blanc 3 % marque X">
 <div class="h3">Pour 100 g (étiquette)</div><div class="g2">${NFF.map(([k,l])=>`<div><label class="f" style="margin:6px 0">${l}</label><input inputmode="decimal" value="${p.v[k]!=null?frIn(p.v[k],2):''}" data-in="nt" data-f="fv" data-k="${k}"></div>`).join('')}</div>
 <label class="f">Portion habituelle (g)</label><input inputmode="decimal" value="${p.port||''}" data-in="nt" data-f="fport" placeholder="100">
 <label class="f">Transformation (NOVA)</label><div class="chips">${[[1,'1 · brut','#35e08a'],[2,'2 · ingrédient','#ffd36b'],[3,'3 · transformé','#ff9a3c'],[4,'4 · ultra-transformé','#ff5f7a']].map(([k,l,c])=>`<button class="chip ${p.nova===k?'on':''}" style="--c:${c}" data-a="nuFoSet" data-k="nova" data-v="${k}">${l}</button>`).join('')}</div>
 <label class="f">Additifs (codes E, séparés par des virgules)</label><input value="${esc((p.add||[]).join(', '))}" data-in="nt" data-f="fadd" placeholder="E250, E471">
 <button class="btn pri wide" style="margin-top:16px;--c:${NUC}" data-a="nuFoSave">Enregistrer</button>${p.id?'<button class="btn wide dang" style="margin-top:8px" data-a="nuFoDel">Supprimer</button>':''}`}
/* ---------- saisies ---------- */
function ntIn(t){const f=t.dataset.f,v=t.value;
 if(f==='q'){FORM.q=v;const el=$('#nuList');if(el)el.innerHTML=nAddList();return}
 if(f==='g'){FORM.g=Math.max(0,num(v));const food=nFood(FORM.fid);const el=$('#nuPrev');if(el&&food)el.innerHTML=nPrev([nSnap(food,FORM.g,FORM)]);return}
 if(f==='kt'){S.core.nutri.kcal=Math.round(num(v))||null;clearTimeout(window.__ntT);window.__ntT=setTimeout(()=>touch('core'),700);return}
 if(f==='rn'){NRE.n=v;return}if(f==='rcons'){NRE.cons=num(v);return}
 if(f==='rg'){const x=NRE.ings[+t.dataset.i];if(x)x.g=Math.max(0,num(v));return}
 if(f==='fn'){NFOOD.n=v;return}if(f==='fport'){NFOOD.port=num(v)||null;return}
 if(f==='fv'){const k=t.dataset.k;if(v.trim()==='')delete NFOOD.v[k];else NFOOD.v[k]=num(v);return}
 if(f==='code'){FORM.code=v.replace(/\D/g,'');return}
 if(f==='cook'){if(v){FORM.cook=v;clearTimeout(window.__ck);window.__ck=setTimeout(()=>{if(SH)drawSheet()},350)}return}
 if(f==='shx'){(S.core.nuShop=S.core.nuShop||{}).xt=v;return}
 if(f.startsWith('ray:')){const fid=f.slice(4);(S.core.nuRay=S.core.nuRay||{})[fid]=v;S.core.nuShop.open=null;touch('core');if(SH)drawSheet();return}
 if(f==='fadd'){NFOOD.add=v.split(/[,;\s]+/).map(s=>s.trim().toUpperCase()).filter(s=>/^E\d{3,4}[A-Z]?$/.test(s));return}}
function nBackTo(fn){const i=NAV.map(x=>x.r).lastIndexOf(fn);if(i<0){closeSheet();return}const p=NAV[i];NAV=NAV.slice(0,i);FORM=p.form;SH={r:p.r,form:p.form};drawSheet()}
function shNuGone(){const d=FORM.nd||nDay(),e=nDayData(d),it=e&&e.items[FORM.i];if(!it)return '';return `<h2>${esc(it.n)}</h2><p class="muted">${it.kind==='rec'?'Cette recette a été supprimée':'Cet aliment a été supprimé'} : la ligne garde ses valeurs (${fr(nKcal([it]))} kcal).</p><button class="btn wide dang" style="margin-top:10px" data-a="nuItemDel">Retirer de ce repas</button>`}
function nGoQty(fid,extra={}){const food=nFood(fid);if(!food)return;const it=extra.it;FORM={...FORM,fid,g:it?it.g:nPortion(food),cu:it?it.cu:'',or:it?it.or:(food.or||''),bio:it?it.bio:!!food.bio,sn:it?it.sn:false,opt:false,i:extra.i!=null?extra.i:null};sheet(shNuQty)}
Object.assign(A,{
 nuDay:d=>{NDAY=d.v===today()?null:d.v;render()},
 nuAdd:d=>{FORM={slot:d.s,q:'',nd:nDay()};sheet(shNuAdd)},
 nuPick:d=>{if(FORM.mode==='rec'){const food=nFood(d.id);FORM={...FORM,fid:d.id,g:nPortion(food),cu:'',or:'',bio:false,sn:false,opt:false,i:null};sheet(shNuQty);return}nGoQty(d.id)},
 nuPickRec:d=>{FORM={...FORM,rid:d.id,port:1,choice:{},cont:'',i:null};sheet(shNuRec)},
 nuG:d=>{FORM.g=num(d.v);drawSheet()},
 nuGd:d=>{const g=FORM.g||0;FORM.g=Math.max(0,Math.round(g*(1+num(d.d))));drawSheet()},
 nuOpt:()=>{FORM.opt=!FORM.opt;drawSheet()},
 nuOptSet:d=>{const k=d.k;if(k==='bio'||k==='sn')FORM[k]=!FORM[k];else FORM[k]=FORM[k]===d.v?'':d.v;drawSheet()},
 nuQtySave:()=>{const food=nFood(FORM.fid);if(!food||!FORM.g){toast('Quantité manquante');return}
  if(FORM.mode==='rec'){NRE.ings.push({fid:food.id,g:FORM.g,alt:[]});nBackTo(shNuRecEdit);return}
  const MN=FORM.menu;const d=FORM.nd||nDay(),e=MN?nMenuCell(MN):nRec(d,true);const it={...nSnap(food,FORM.g,FORM),slot:FORM.slot,id:uid()};if(MN)it.pers=FORM.pers||1;
  if(FORM.i!=null&&e.items[FORM.i]){it.slot=e.items[FORM.i].slot;it.id=e.items[FORM.i].id;e.items[FORM.i]=it}else{e.items.push(it);nHabAdd(food.id,FORM.g,FORM.slot);touch('core')}
  if(MN){touch('core');nBackTo(shNuMenu);toast('Ajouté à mon menu');return}
  nSave(d);closeSheet();toast(food.n.split(',')[0]+' · '+fr(nKcal([it]))+' kcal')},
 nuRecSet:d=>{FORM[d.k]=d.k==='port'?num(d.v):d.v;drawSheet()},
 nuRecAlt:d=>{FORM.choice={...(FORM.choice||{}),[d.i]:d.v};drawSheet()},
 nuRecSave:()=>{const r=nRecs().find(x=>x.id===FORM.rid);if(!r)return;const MN=FORM.menu;const d=FORM.nd||nDay(),e=MN?nMenuCell(MN):nRec(d,true);
  const it={kind:'rec',rid:r.id,n:r.n,port:FORM.port||1,choice:FORM.choice||{},cont:FORM.cont||'',cu:r.cu,ings:nRecItems(r,1,FORM.choice||{}),slot:FORM.slot,id:uid()};if(MN){it.pers=FORM.pers||1;const old=e.items[FORM.i];if(FORM.i!=null&&old&&old.batch)it.batch=old.batch}
  if(FORM.i!=null&&e.items[FORM.i]){it.slot=e.items[FORM.i].slot;it.id=e.items[FORM.i].id;e.items[FORM.i]=it}else{e.items.push(it);nHabAdd(r.id,1,FORM.slot);touch('core')}
  if(MN){touch('core');nBackTo(shNuMenu);toast('Ajouté à mon menu');return}
  nSave(d);closeSheet();toast(r.n+' · '+fr(nKcal([it]))+' kcal')},
 nuItem:d=>{const dd=nDay(),e=nDayData(dd);const it=e&&e.items[+d.i];if(!it)return;FORM={slot:it.slot,nd:dd,i:+d.i};
  if(it.kind==='rec'){FORM={...FORM,rid:it.rid,port:it.port,choice:it.choice||{},cont:it.cont||''};sheet(nRecs().find(x=>x.id===it.rid)?shNuRec:shNuGone);return}
  if(!nFood(it.fid)){sheet(shNuGone);return}
  nGoQty(it.fid,{it,i:+d.i})},
 nuItemDel:()=>{if(FORM.menu){const c=nMenuCell(FORM.menu).items;if(FORM.i!=null){const x=c.splice(FORM.i,1)[0];touch('core');nBackTo(shNuMenu);toast('Retiré du menu : '+(x?x.n.split(',')[0]:''))}return}const d=FORM.nd||nDay(),e=nDayData(d);if(e&&FORM.i!=null){const x=e.items.splice(FORM.i,1)[0];nSave(d);closeSheet();toast('Retiré : '+(x?x.n.split(',')[0]:''))}},
 nuLikeY:d=>{const dd=nDay(),y=dstr(addDays(pdate(dd),-1)),ye=nDayData(y);if(!ye||!ye.items)return;const e=nRec(dd,true);ye.items.filter(x=>x.slot===d.s).forEach(x=>e.items.push({...JSON.parse(JSON.stringify(x)),id:uid()}));nSave(dd);render();toast('Repas de la veille repris')},
 nuDone:()=>{const d=nDay(),e=nRec(d,true);e.done=!e.done;nSave(d);render();toast(e.done?'Journée complète : comptée dans mes stats':'Journée marquée incomplète')},
 nuDet:d=>{FORM={v:d.v};sheet(shNuDet)},
 nuHow:()=>sheet(shNuHow),
 nuWeek:()=>{FORM={};sheet(shNuWeek)},
 nuPlanGo:()=>{PTAB='alim';TAB='plan';ANIM=true;render();window.scrollTo(0,0)},
 nuGoal:d=>{S.core.nutri.goal=d.v;if(!S.core.nutri.kcalSet)S.core.nutri.kcal=null;touch('core');render()},
 nuKt:d=>{S.core.nutri.kcal=Math.max(1200,nTarget()+num(d.d));S.core.nutri.kcalSet=1;touch('core');render()},
 nuKtReset:()=>{S.core.nutri.kcal=null;S.core.nutri.kcalSet=0;touch('core');render()},
 nuAdj:()=>{const a=nAdjust();if(!a.ok)return;const n=S.core.nutri;(n.adj=n.adj||[]).push({d:today(),from:nTarget(),to:a.nt});n.kcal=a.nt;n.kcalSet=1;touch('core');render();toast('Nouvelle cible : '+fr(a.nt)+' kcal')},
 nuRecNew:()=>{NRE={n:'',ty:'repas',cu:'poele',cons:3,cont:'',ings:[]};FORM={};sheet(shNuRecEdit)},
 nuRecEdit:d=>{const r=nRecs().find(x=>x.id===d.id);if(!r)return;NRE=JSON.parse(JSON.stringify(r));FORM={};sheet(shNuRecEdit)},
 nuReSet:d=>{NRE[d.k]=d.v;drawSheet()},
 nuReG:d=>{const x=NRE.ings[+d.i];if(x){x.g=Math.max(0,(x.g||0)+num(d.d));drawSheet()}},
 nuReDel:d=>{NRE.ings.splice(+d.i,1);drawSheet()},
 nuReAdd:()=>{FORM={mode:'rec',q:''};sheet(shNuAdd)},
 nuReSave:()=>{if(!String(NRE.n||'').trim()){toast('Nom manquant');return}if(!NRE.ings.length){toast('Aucun ingrédient');return}const R=nRecs();delete NRE.prov;if(NRE.id){const i=R.findIndex(x=>x.id===NRE.id);if(i>=0)R[i]=NRE}else{NRE.id='r'+uid();R.push(NRE)}touch('core');NRE=null;closeSheet();toast('Recette enregistrée')},
 nuReRemove:()=>{const id=NRE.id;confirmBox('Supprimer cette recette ?','Les repas déjà enregistrés gardent leurs valeurs.','Supprimer',()=>{S.core.nuRecs=nRecs().filter(x=>x.id!==id);touch('core');NRE=null;closeSheet();toast('Recette supprimée')})},
 nuFoodNew:()=>{NFOOD={n:FORM.q||'',v:{},nova:null,add:[]};const back=FORM;FORM={back};sheet(shNuFood)},
 nuFoodEdit:d=>{const p=nPerso().find(x=>x.id===d.id);if(!p)return;NFOOD=JSON.parse(JSON.stringify(p));FORM={};sheet(shNuFood)},
 nuFoSet:d=>{NFOOD[d.k]=NFOOD[d.k]===num(d.v)?null:num(d.v);drawSheet()},
 nuFoSave:()=>{const p=NFOOD;if(!String(p.n||'').trim()){toast('Nom manquant');return}if(p.v.kcal==null){toast('Énergie manquante');return}const P=nPerso();if(p.id){const i=P.findIndex(x=>x.id===p.id);if(i>=0)P[i]=p}else{p.id='p'+uid();P.push(p)}touch('core');const back=FORM.back;NFOOD=null;
  if(back&&(back.slot||back.mode)){FORM={...back};nGoQty(p.id);toast('Aliment enregistré');return}closeSheet();toast('Aliment enregistré')},
 nuFoDel:()=>{const id=NFOOD.id;confirmBox('Supprimer cet aliment ?','Les repas déjà enregistrés gardent leurs valeurs.','Supprimer',()=>{S.core.nuFoods=nPerso().filter(x=>x.id!==id);touch('core');NFOOD=null;closeSheet()})}
});

/* ---------- vitamines et minéraux : fiches et manques / excès ---------- */
const NUNIT={fe:'mg',mg:'mg',ca:'mg',k:'mg',zn:'mg',vitd:'µg',vitc:'mg',b9:'µg',b12:'µg',vita:'µg',iode:'µg',se:'µg',vite:'mg'};
/* limites hautes : EFSA. flag = comparée aux apports de l'alimentation ; sinon ne concerne que les compléments ou formes ajoutées */
const NUL={ca:[2500,1],fe:[40,1,'niveau sûr'],iode:[600,1],zn:[25,1],se:[255,1],vitd:[100,1],vite:[300,1],vita:[3000,1,'rétinol'],mg:[250,0],b9:[1000,0]};
const NINFO={
 fe:{role:'Fabrique l’hémoglobine, qui transporte l’oxygène dans le sang jusqu’aux muscles.',sport:'Essentiel en endurance : la course augmente les pertes (sueur, impacts du pied au sol). Un manque fait baisser la performance avant même l’anémie.',src:'Fer bien absorbé : viande rouge, boudin, abats, poissons, fruits de mer. Fer moins absorbé : lentilles, haricots, épinards, céréales complètes, à associer à de la vitamine C (poivron, kiwi, agrumes). Le thé et le café pendant le repas en réduisent l’absorption.',besoin:'11 mg par jour (homme adulte).',manque:'Fatigue, essoufflement à l’effort, performance qui stagne.',exces:'Au-delà de 40 mg par jour sur la durée (surtout avec des compléments) : troubles digestifs, surcharge du foie.'},
 mg:{role:'Participe à plus de 300 réactions : production d’énergie, contraction des muscles, transmission nerveuse.',sport:'Une partie est perdue dans la sueur ; les besoins augmentent avec les gros volumes d’entraînement.',src:'Oléagineux (amandes, cajou), graines (courge, lin), légumineuses, céréales complètes, chocolat noir, légumes verts, certaines eaux minérales riches en magnésium.',besoin:'420 mg par jour (homme adulte).',manque:'Fatigue, crampes parfois évoquées, nervosité.',exces:'La limite de 250 mg par jour ne concerne que les compléments : le magnésium des aliments ne pose pas de problème.'},
 ca:{role:'Constitue les os et les dents ; sert aussi à la contraction musculaire et à la coagulation.',sport:'Important pour la solidité des os face aux impacts répétés de la course (prévention des fractures de fatigue).',src:'Laitiers et fromages, eaux minérales calciques, choux, amandes, sardines avec leurs arêtes, tofu au calcium.',besoin:'950 mg par jour (adulte de plus de 25 ans).',manque:'Os moins solides sur le long terme, sans signe visible au début.',exces:'Au-delà de 2 500 mg par jour : risque de calculs rénaux, surtout avec des compléments.'},
 k:{role:'Règle l’équilibre de l’eau dans le corps, la contraction des muscles et du cœur ; contrebalance l’effet du sel sur la tension.',sport:'Perdu dans la sueur ; un bon apport aide la récupération et l’hydratation.',src:'Fruits et légumes (banane, avocat, épinards), légumineuses, pommes de terre, fruits secs, oléagineux.',besoin:'3 500 mg par jour.',manque:'Faiblesse musculaire, crampes ; un apport faible avec beaucoup de sel augmente la tension.',exces:'Pas de limite pour l’alimentation chez une personne en bonne santé (prudence avec les compléments).'},
 zn:{role:'Immunité, cicatrisation, fabrication des protéines et des hormones.',sport:'Perdu dans la sueur ; utile à la récupération et à l’immunité en période de charge.',src:'Viande rouge, fruits de mer (surtout huîtres), fromages, œufs, légumineuses, céréales complètes (moins bien absorbé à cause des phytates).',besoin:'11 mg par jour en moyenne (de 9 à 16 mg selon la quantité de céréales complètes et de légumineuses, qui gênent son absorption).',manque:'Infections plus fréquentes, cicatrisation lente.',exces:'Au-delà de 25 mg par jour : il gêne l’absorption du cuivre.'},
 vitd:{role:'Fixe le calcium sur les os ; joue sur les muscles et l’immunité.',sport:'Un manque est associé à plus de blessures osseuses et à une moins bonne fonction musculaire.',src:'Surtout fabriquée par la peau au soleil. Aliments : poissons gras (saumon, sardine, maquereau, hareng), œufs, laitiers enrichis. L’alimentation seule couvre rarement le besoin.',besoin:'15 µg par jour.',manque:'Très fréquent en hiver en France. Fatigue, douleurs musculaires ou osseuses. Seule une prise de sang le confirme ; un complément se décide avec un médecin.',exces:'Au-delà de 100 µg par jour (compléments mal dosés) : excès de calcium dans le sang.'},
 vitc:{role:'Antioxydant ; indispensable à la fabrication du collagène (tendons, ligaments, peau) ; améliore l’absorption du fer végétal ; immunité.',sport:'Collagène et tendons : utile quand on soigne une douleur de tendon ou une périostite.',src:'Fruits et légumes crus : poivron, kiwi, agrumes, fraises, choux, persil. Fragile à la chaleur : la cuisson en détruit une partie.',besoin:'110 mg par jour.',manque:'Fatigue, cicatrisation lente, infections plus fréquentes.',exces:'Pas de limite fixée ; l’excès est éliminé par les urines.'},
 b9:{role:'Renouvellement des cellules et fabrication des globules rouges.',sport:'Utile à la production des globules rouges, comme le fer et la B12.',src:'Légumes à feuilles vertes (épinards, salade), légumineuses, foie, œufs, agrumes.',besoin:'330 µg par jour.',manque:'Fatigue, anémie.',exces:'La limite de 1 000 µg par jour ne concerne que l’acide folique des compléments et aliments enrichis.'},
 b12:{role:'Fabrication des globules rouges et bon fonctionnement du système nerveux.',sport:'Utile au transport de l’oxygène, comme le fer.',src:'Uniquement dans les produits animaux : viande, poisson, fruits de mer, œufs, laitiers.',besoin:'4 µg par jour.',manque:'Fatigue, anémie, fourmillements. Surtout chez les personnes qui mangent peu de produits animaux.',exces:'Pas de limite fixée.'},
 vita:{role:'Vision, peau, immunité.',sport:'Participe à l’immunité en période de charge.',src:'Forme animale (rétinol) : foie, beurre, œufs, fromages. Forme végétale (bêta-carotène) : carotte, patate douce, épinards, mangue, potiron.',besoin:'750 µg par jour (homme adulte).',manque:'Rare en France. Vision de nuit moins bonne, infections.',exces:'Limite de 3 000 µg par jour pour le rétinol (foie, compléments). La table compte aussi le bêta-carotène, sans danger : un dépassement affiché ici est donc indicatif.'},
 iode:{role:'Fabrique les hormones de la thyroïde, qui règlent le métabolisme.',sport:'Influence la dépense d’énergie et la récupération.',src:'Poissons, fruits de mer, laitiers, œufs, sel iodé.',besoin:'150 µg par jour.',manque:'Fatigue, prise de poids, thyroïde qui grossit.',exces:'Au-delà de 600 µg par jour : perturbe la thyroïde. Attention aux compléments d’algues.'},
 se:{role:'Antioxydant ; participe au fonctionnement de la thyroïde et à l’immunité.',sport:'Protège les cellules du stress oxydatif lié à l’effort.',src:'Poissons, fruits de mer, abats, œufs, viande ; noix du Brésil (une ou deux suffisent pour la journée).',besoin:'70 µg par jour.',manque:'Rare en France.',exces:'Au-delà de 255 µg par jour : ongles et cheveux cassants, troubles digestifs.'},
 vite:{role:'Antioxydant qui protège les membranes des cellules.',sport:'Protège les cellules du stress oxydatif lié à l’effort.',src:'Huiles végétales (tournesol, colza, olive), amandes, noisettes, graines de tournesol, avocat.',besoin:'10,5 mg par jour (homme adulte).',manque:'Rare.',exces:'La limite de 300 mg par jour ne s’atteint qu’avec des compléments.'}};
function nMicro(key=curKey()){const w=S.weeks[key];if(!w||!w.food)return null;
 const full=Object.keys(w.food).filter(d=>{const e=w.food[d];return e&&e.items&&e.items.length});if(!full.length)return null;
 const done=full.filter(d=>w.food[d].done);const days=(done.length?done:full).sort();const partial=!done.length;
 const F=days.flatMap(d=>nFlat(w.food[d].items));const n=days.length;let kTot=0;F.forEach(x=>kTot+=(x.v.kcal||0)*x.g/100);
 const rows=Object.keys(NREF).map(k=>{let sum=0,miss=0;const by={};F.forEach(x=>{const kc=(x.v.kcal||0)*x.g/100;if(x.v[k]==null){miss+=kc;return}const a=x.v[k]*x.g/100;sum+=a;const nm=x.n.split(',')[0];by[nm]=(by[nm]||0)+a});
  const avg=sum/n,cov=avg/NREF[k],ul=NUL[k];const over=ul&&ul[1]&&avg>ul[0];
  const nd=kTot&&miss/kTot>.5;const st=nd?'nd':over?'trop':cov<.5?'tres':cov<.7?'bas':cov<1?'presque':'ok';
  return {k,avg,cov,ul,over,st,miss:kTot?miss/kTot:0,top:Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([nm,a])=>[nm,a/n,sum?a/sum:0])}});
 return {n,partial,days,rows}}
const NST={nd:['Données insuffisantes','var(--dim)'],trop:['Trop abondant','#ff5f7a'],tres:['Très négligé','#ff5f7a'],bas:['Négligé','#ff9a3c'],presque:['Presque couvert','#ffd36b'],ok:['Couvert','#35e08a']};
const nAmt=(v,k)=>`${fr(v,v<20?1:0)} ${NUNIT[k]}`;
function nMicroBlock(M){if(!M)return '';const nd=M.rows.filter(r=>r.st==='nd'),low=M.rows.filter(r=>r.st==='tres'||r.st==='bas').sort((a,b)=>a.cov-b.cov),over=M.rows.filter(r=>r.over);
 const li=r=>`<button class="nuit" data-a="nuVit" data-k="${r.k}"><span class="grow">${NREFL[r.k]}<small>${nAmt(r.avg,r.k)} par jour · ${Math.round(r.cov*100)} % du besoin${r.miss>.3?' · donnée manquante pour une partie des aliments':''}</small></span><b class="tiny" style="color:${NST[r.st][1]}">${NST[r.st][0]} ›</b></button>`;
 return `<div class="h3">Vitamines et minéraux</div>${M.partial?'<p class="tiny">Indicatif : aucune journée n’est encore marquée complète, calcul sur les journées commencées.</p>':''}
 <details class="nudet" open><summary>Ce qui manque ou déborde <span class="tiny">(${low.length} négligé${low.length>1?'s':''}, ${over.length} en excès)</span></summary>
 ${low.length?`<div class="tiny" style="margin-top:8px;color:#ff9a3c">Négligés</div>${low.map(li).join('')}`:'<p class="tiny" style="margin-top:8px">Aucun manque marqué.</p>'}
 ${over.length?`<div class="tiny" style="margin-top:8px;color:#ff5f7a">Trop abondants</div>${over.map(li).join('')}`:'<p class="tiny">Aucun excès au-delà des limites.</p>'}${nd.length?`<p class="tiny">Données insuffisantes dans la table pour : ${nd.map(r=>NREFL[r.k]).join(', ')}.</p>`:''}</details>
 <details class="nudet"><summary>Tous les vitamines et minéraux</summary>${M.rows.map(r=>`<button class="nuit" data-a="nuVit" data-k="${r.k}" style="display:block"><span class="between"><span>${NREFL[r.k]}</span><span class="tiny" style="color:${NST[r.st][1]}">${Math.round(r.cov*100)} % ›</span></span>${nBar(r.cov,1,NST[r.st][1])}</button>`).join('')}</details>
 <p class="tiny">Touche un nom pour sa fiche : rôle, intérêt pour le sport, où le trouver, besoin et limite.</p>`}
function shNuVit(){const k=FORM.k,I=NINFO[k];if(!I)return '';const M=nMicro(),r=M&&M.rows.find(x=>x.k===k);const ul=NUL[k];
 return `<h2>${NREFL[k]}</h2>${r?`<div class="sleepscore"><div class="big" style="color:${NST[r.st][1]};font-size:44px;white-space:nowrap">${Math.round(r.cov*100)}<span style="font-size:20px"> %</span></div><div class="muted"><b style="color:${NST[r.st][1]}">${NST[r.st][0]}</b><br>${nAmt(r.avg,k)} par jour en moyenne, pour un besoin de ${nAmt(NREF[k],k)}${M.partial?' (indicatif)':''}.</div></div>${nBar(r.cov,1,NST[r.st][1])}${r.miss>.3?`<p class="tiny" style="margin-top:8px">La table Ciqual n’a pas cette valeur pour ${Math.round(r.miss*100)} % des calories mangées : mon apport réel est sans doute plus élevé.</p>`:''}`:'<p class="muted">Pas encore de repas saisi cette semaine.</p>'}
 <div class="h3">À quoi ça sert</div><p class="muted" style="margin:0">${I.role}</p>
 <div class="h3">Pour moi, sportif</div><p class="muted" style="margin:0">${I.sport}</p>
 <div class="h3">Où le trouver</div><p class="muted" style="margin:0">${I.src}</p>
 ${r&&r.top.length?`<div class="h3">Mes principales sources cette semaine</div>${r.top.map(([nm,a,p])=>`<div class="injrow"><span>${esc(nm)}</span><b class="num">${nAmt(a,k)} · ${Math.round(p*100)} %</b></div>`).join('')}`:''}
 <div class="h3">Besoin et limite</div><p class="muted" style="margin:0">Besoin : ${I.besoin}${ul?` Limite haute : ${fr(ul[0])} ${NUNIT[k]} par jour${ul[2]==='niveau sûr'?' (niveau de sécurité fixé par l’EFSA)':ul[2]==='rétinol'?' (rétinol)':''}${ul[1]?'':' (compléments uniquement)'}.`:' Pas de limite haute fixée pour l’alimentation.'}</p>
 <div class="h3">En cas de manque</div><p class="muted" style="margin:0">${I.manque}</p><div class="h3">En cas d’excès</div><p class="muted" style="margin:0">${I.exces}</p>
 <p class="tiny" style="margin-top:12px">Sources : références nutritionnelles de l’ANSES (2021), limites hautes de l’EFSA. Ces repères ne remplacent pas un avis médical : seule une prise de sang confirme un manque.</p>`}
Object.assign(A,{nuVit:d=>{FORM={...FORM,k:d.k};sheet(shNuVit)}});

/* ---------- nutrition étape 2 : scan, Open Food Facts, rappels, fiches Comprendre ---------- */
const NADDI={E249:['Nitrite de potassium',2,'ANSES 2022 : lien avec le cancer colorectal, recommande de réduire ; NutriNet-Santé : risque accru de diabète de type 2.'],E250:['Nitrite de sodium',2,'ANSES 2022 : lien avec le cancer colorectal, recommande de réduire ; NutriNet-Santé : risque accru de diabète de type 2.'],E251:['Nitrate de sodium',2,'Se transforme en nitrite.'],E252:['Nitrate de potassium',2,'Se transforme en nitrite.'],NITC:['Nitrites cachés (bouillon ou extrait de légumes, céleri)',2,'Une charcuterie « sans nitrite ajouté » qui en contient apporte quand même des nitrites, sous une autre forme.'],E951:['Aspartame',2,'CIRC 2023 : cancérogène possible (groupe 2B) ; associations cancer et maladies cardiovasculaires dans NutriNet-Santé ; la dose journalière admissible officielle reste maintenue.'],E150D:['Caramel au sulfite d’ammonium',2,'Contient du 4-MEI, classé cancérogène possible (CIRC 2B).'],E320:['BHA',2,'Classé cancérogène possible (CIRC 2B).'],E171:['Dioxyde de titane',2,'Interdit dans l’UE depuis 2022 : produit non conforme ou importé.'],
 E471:['Mono- et diglycérides d’acides gras',1,'NutriNet-Santé : associés à plus de maladies cardiovasculaires et de cancers.'],E472:['Esters de mono- et diglycérides',1,'NutriNet-Santé : associés à plus de maladies cardiovasculaires et de cancers.'],E460:['Celluloses',1,'NutriNet-Santé : maladies cardiovasculaires.'],E466:['Carboxyméthylcellulose',1,'NutriNet-Santé : maladies cardiovasculaires ; perturbe le microbiote chez l’animal.'],E433:['Polysorbate 80',1,'Perturbe le mucus intestinal et le microbiote chez l’animal.'],E407:['Carraghénanes',1,'NutriNet-Santé : diabète de type 2, cancer du sein ; usage en révision en Europe.'],E412:['Gomme guar',1,'NutriNet-Santé : association faible avec le diabète de type 2.'],E414:['Gomme arabique',1,'NutriNet-Santé : association faible avec le diabète de type 2.'],E415:['Gomme xanthane',1,'NutriNet-Santé : association faible avec le diabète de type 2.'],E340:['Phosphates de potassium',1,'NutriNet-Santé (diabète) ; excès de phosphore lié au cœur et aux reins.'],E450:['Diphosphates',1,'Excès de phosphore lié au cœur et aux reins.'],E451:['Triphosphates',1,'Excès de phosphore lié au cœur et aux reins.'],E452:['Polyphosphates',1,'Excès de phosphore lié au cœur et aux reins.'],E331:['Citrates de sodium',1,'Association faible avec le diabète dans NutriNet-Santé.'],E950:['Acésulfame K',1,'NutriNet-Santé : maladies cardiovasculaires et cancers.'],E955:['Sucralose',1,'NutriNet-Santé : maladies cardiovasculaires ; doutes sur un dérivé.'],E954:['Saccharine',1,'Doutes sur le microbiote.'],E968:['Érythritol',1,'Étude 2023 : lien avec les accidents de coagulation.'],E621:['Glutamate monosodique',1,'EFSA 2017 : dose journalière abaissée, souvent dépassée chez les gros consommateurs.'],E211:['Benzoate de sodium',1,'Peut former du benzène avec la vitamine C.'],E220:['Dioxyde de soufre (sulfites)',1,'Asthme, intolérances chez les personnes sensibles.'],E321:['BHT',1,'Antioxydant de synthèse, effets discutés.'],E150C:['Caramel ammoniacal',1,'Contient un peu de 4-MEI.'],E102:['Tartrazine',1,'Mention obligatoire : effets possibles sur l’activité et l’attention des enfants.'],E110:['Jaune orangé S',1,'Mention obligatoire : effets possibles sur l’activité et l’attention des enfants.'],E129:['Rouge allura',1,'Mention obligatoire : effets possibles sur l’activité et l’attention des enfants.'],E120:['Cochenille',1,'Allergies chez les personnes sensibles.'],
 E300:['Acide ascorbique (vitamine C)',0,''],E330:['Acide citrique',0,''],E322:['Lécithines',0,''],E440:['Pectines',0,''],E160A:['Carotènes',0,''],E306:['Tocophérols (vitamine E)',0,''],E500:['Carbonates de sodium',0,''],E290:['Dioxyde de carbone',0,'']};
const nAddName=c=>{const C=String(c).toUpperCase();const i=NADDI[C]||NADDI[C.slice(0,4)];return i?i[0]:''};
const NMK=[['sirop de glucose','sirop de glucose'],['glucose-fructose','sirop de glucose-fructose'],['sirop de fructose','sirop de fructose'],['sucre inverti','sucre inverti'],['maltodextrine','maltodextrine'],['dextrose','dextrose'],['isolat','isolat de protéines'],['concentre de proteine','concentré de protéines'],['proteines de lactoserum','protéines de lactosérum'],['caseinate','caséinates'],['gluten de ble','gluten ajouté'],['proteines hydrolysees','protéines hydrolysées'],['hydrogen','huile hydrogénée'],['interesterifi','graisse interestérifiée'],['amidon modifie','amidon modifié'],['polydextrose','polydextrose'],['inuline','inuline ajoutée'],['arome','arômes'],['exhausteur','exhausteur de goût'],['extrait de levure','extrait de levure'],['colorant','colorant'],['emulsifiant','émulsifiant'],['epaississant','épaississant'],['gelifiant','gélifiant'],['edulcorant','édulcorant']];
function nMarkers(txt){const t=nrm(txt||'');return [...new Set(NMK.filter(([k])=>t.includes(k)).map(x=>x[1]))]}
/* produit Open Food Facts → aliment perso */
const OFF_F='code,product_name,product_name_fr,generic_name_fr,brands,quantity,serving_quantity,nutriments,nova_group,nutriscore_grade,additives_tags,ingredients_text_fr,ingredients_text,allergens_tags,labels_tags,origins_tags,origins,manufacturing_places,categories_tags';
async function nFetch(url,ms=10000){const ac=typeof AbortController!=='undefined'?new AbortController():null;const t=setTimeout(()=>ac&&ac.abort(),ms);try{const r=await fetch(url,ac?{signal:ac.signal}:{});clearTimeout(t);if(!r.ok)throw new Error('http '+r.status);return await r.json()}catch(e){clearTimeout(t);throw e}}
async function nOff(code){const ac=typeof AbortController!=='undefined'?new AbortController():null;const t=setTimeout(()=>ac&&ac.abort(),12000);
 try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?lc=fr&fields=${OFF_F}`,ac?{signal:ac.signal}:{});clearTimeout(t);
  if(r.status===404)return null;let j=null;try{j=await r.json()}catch(e){}if(j&&j.status===0)return null;if(!r.ok)throw new Error('http '+r.status);return j&&j.status===1&&j.product?j.product:null}
 catch(e){clearTimeout(t);throw e}}
function nFromOff(p,code){const N=p.nutriments||{};const g=k=>{const v=N[k+'_100g'];return v==null||v===''?undefined:Math.round(+v*100)/100};
 const v={};[['kcal','energy-kcal'],['prot','proteins'],['gluc','carbohydrates'],['suc','sugars'],['lip','fat'],['ags','saturated-fat'],['fib','fiber'],['sel','salt'],['lac','lactose'],['ca','calcium'],['fe','iron'],['k','potassium'],['vitc','vitamin-c'],['vitd','vitamin-d']].forEach(([a,b])=>{const x=g(b);if(x!=null&&!isNaN(x))v[a]=x});
 if(v.kcal==null&&N['energy_100g']!=null)v.kcal=Math.round(N['energy_100g']/4.184);
 ['ca','fe','k','vitc'].forEach(k=>{if(v[k]!=null)v[k]=Math.round(v[k]*1000*100)/100});if(v.vitd!=null)v.vitd=Math.round(v.vitd*1e6*100)/100;
 const ing=p.ingredients_text_fr||p.ingredients_text||'';const mk=nMarkers(ing);
 const add=[...new Set((p.additives_tags||[]).map(t=>t.replace(/^[a-z]{2}:/,'').toUpperCase().replace(/[^0-9A-Z]/g,'')))];
 const nm=(p.product_name_fr||p.product_name||p.generic_name_fr||'Produit '+code).trim();const cats=(p.categories_tags||[]).join(' ');
 const charc=/meats|charcuter|ham|sausage|jambon|saucisse|bacon|lardon/.test(cats+' '+nrm(nm));
 if(charc&&/bouillon de legumes|extrait de celeri|poudre de celeri|jus de celeri|celeri en poudre|extrait d.acerola/.test(nrm(ing))&&!add.some(c=>/^E25[0-2]/.test(c)))add.push('NITC');
 const labels=p.labels_tags||[];const bio=labels.some(l=>/organic|bio/.test(l));
 const orig=nrm((p.origins||'')+' '+(p.origins_tags||[]).join(' ')+' '+(p.manufacturing_places||''));const or=/france/.test(orig)?'fr':/union europeenne|european-union|\beu\b/.test(orig)?'ue':'';
 let nova=+p.nova_group||null;if(!nova&&ing)nova=mk.length?4:null;
 return {id:'e'+code,ean:code,n:nm,brand:(p.brands||'').split(',')[0].trim(),qty:p.quantity||'',port:Math.round(+p.serving_quantity)||null,v,nova,add,mk,ing:ing.slice(0,1500),allerg:(p.allergens_tags||[]).map(a=>a.replace(/^[a-z]{2}:/,'').replace(/-/g,' ')),labels:labels.map(l=>l.replace(/^[a-z]{2}:/,'').replace(/-/g,' ')).slice(0,8),ns:p.nutriscore_grade&&/^[a-e]$/.test(p.nutriscore_grade)?p.nutriscore_grade:'',or,bio,charc,src:'off',t:Date.now()}}
function nSaveFood(f){const P=nPerso();const i=P.findIndex(x=>x.id===f.id||(f.ean&&x.ean===f.ean));if(i>=0){f.id=P[i].id;f.port=f.port||P[i].port;P[i]={...P[i],...f}}else P.push(f);touch('core');return nPerso().find(x=>x.id===f.id)}
const nByEan=code=>nPerso().find(x=>x.ean===code);
/* RappelConso (DGCCRF) : jeu de données officiel avec codes-barres */
const RC_URL='https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/rappelconso-v2-gtin-trie/records';
const nPick=(r,re)=>{for(const k of Object.keys(r)){if(re.test(k)&&r[k]!=null&&String(r[k]).trim())return String(r[k])}return ''};
async function nRecall(codes){codes=codes.filter(c=>/^\d{8,14}$/.test(c));if(!codes.length)return [];const out=[];
 for(let i=0;i<codes.length;i+=12){const ch=codes.slice(i,i+12);const w=ch.map(c=>`"${c}"`).join(' OR ');
  const j=await nFetch(`${RC_URL}?where=${encodeURIComponent(w)}&limit=50`,12000);(j.results||[]).forEach(r=>{const s=JSON.stringify(r);const code=ch.find(c=>s.includes(c));if(!code)return;
   out.push({code,id:nPick(r,/^id$|reference_fiche|rappelguid/i)||code+nPick(r,/date/i),title:nPick(r,/titre|libelle|nom_du_produit|modeles/i),brand:nPick(r,/marque/i),motif:nPick(r,/motif/i),risk:nPick(r,/risques?_encourus|risque/i),todo:nPick(r,/conduites?_a_tenir|preconisations/i),date:nPick(r,/date_de_publication|date_publication/i).slice(0,10),end:nPick(r,/fin_de_la_procedure|date_de_fin/i).slice(0,10),link:nPick(r,/lien_vers_la_fiche|fiche_rappel/i)})})}
 return out}
let NRC={};/* code → {state:'ok'|'rc'|'err'|'wait', list} */
async function nRecallOne(code){NRC[code]={state:'wait'};try{const l=await nRecall([code]);NRC[code]={state:l.length?'rc':'ok',list:l}}catch(e){NRC[code]={state:'err'}}const el=$('#nuRc');if(el)el.innerHTML=nRcHtml(code)}
function nRcHtml(code){const r=NRC[code];if(!r||r.state==='wait')return '<span class="tiny">Vérification des rappels en cours…</span>';if(r.state==='err')return '<span class="tiny">Rappels non vérifiés (pas de réseau ou service indisponible).</span>';if(r.state==='ok')return '<span class="tiny" style="color:#35e08a">✓ Aucun rappel connu pour ce code-barres (RappelConso).</span>';
 return r.list.map(x=>`<div style="border:1px solid #ff5f7a;border-radius:12px;padding:10px 12px;margin-top:6px;background:rgba(255,95,122,.08)"><b style="color:#ff5f7a">⚠ Produit rappelé${x.date?' le '+esc(x.date.split('-').reverse().join('/')):''}</b><div class="tiny" style="margin-top:4px">${esc(x.title||'')}${x.brand?' · '+esc(x.brand):''}</div>${x.motif?`<div class="tiny">Motif : ${esc(x.motif)}</div>`:''}${x.risk?`<div class="tiny">Risque : ${esc(x.risk)}</div>`:''}${x.link?`<a class="tiny" href="${esc(x.link)}" target="_blank" rel="noopener" style="color:var(--neon)">Voir la fiche officielle et la conduite à tenir</a><div class="tiny" style="word-break:break-all;color:var(--dim)">${esc(x.link)}</div>`:''}<div class="tiny" style="margin-top:4px">Un rappel concerne souvent certains lots seulement : vérifie le lot et la date sur ton paquet.</div></div>`).join('')}
async function nRecallDaily(){try{if(!navigator.onLine)return;const k='pp.rc',t=today();let last=null;try{last=localStorage.getItem(k)}catch(e){}if(last===t)return;
 const codes=nPerso().filter(p=>p.ean).map(p=>p.ean);try{localStorage.setItem(k,t)}catch(e){}if(!codes.length)return;
 const l=await nRecall(codes);const seen=S.core.nuRcSeen||[];const nw=l.filter(x=>!seen.includes(x.id));if(nw.length){S.core.nuRcNew=nw;touch('core');if(!SH){FORM={};sheet(shNuRcAlert)}}}catch(e){}}
function shNuRcAlert(){const l=S.core.nuRcNew||[];return `<h2 style="color:#ff5f7a">⚠ Rappel sanitaire</h2><p class="muted">${l.length>1?'Des produits':'Un produit'} que j’ai déjà scanné ${l.length>1?'font':'fait'} l’objet d’un rappel officiel (RappelConso).</p>${l.map(x=>{const f=nByEan(x.code);return `<div class="h3">${esc(f?f.n:x.title||x.code)}</div>`+(NRC[x.code]={state:'rc',list:[x]},nRcHtml(x.code))}).join('')}<button class="btn pri wide" style="margin-top:14px" data-a="nuRcOk">C’est noté</button>`}
/* écran de scan */
let NSC={stream:null,busy:false};
function nStopScan(){try{if(NSC.stream)NSC.stream.getTracks().forEach(t=>t.stop())}catch(e){}NSC.stream=null}
function shNuScan(){const f=FORM;return `<h2>Scanner un produit</h2><p class="tiny" style="margin:-6px 0 10px">${f.slot?'Pour : '+esc(NSLOTN[f.slot])+' · ':''}choisis comment lire le code-barres.</p>
 <div id="nuCamBox" style="display:${f.cam?'block':'none'}"><div style="position:relative"><video id="nuVid" playsinline muted autoplay style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:16px;background:#000;display:block"></video><div style="position:absolute;left:12%;right:12%;top:38%;height:24%;border:2px solid ${NUC};border-radius:12px;box-shadow:0 0 18px ${NUC};pointer-events:none"></div></div>
 <div class="chips" style="margin-top:8px"><button class="chip" data-a="nuTorch" id="nuTorchB" style="display:none">Lampe</button><button class="chip" data-a="nuCamStop">Fermer la caméra</button></div></div>
 <div id="nuScanMsg" class="tiny" style="margin-top:8px;min-height:4px">${esc(f.msg||'')}</div>
 ${f.cam?'':`<button class="btn pri wide" style="margin-top:6px;--c:${NUC}" data-a="nuCamStart">Ouvrir la caméra</button>`}
 <label class="btn wide" style="margin-top:10px;cursor:pointer;--c:${NUC}">Prendre une photo du code-barres<input type="file" accept="image/*" capture="environment" data-a="nuPhoto" hidden></label>
 <label class="btn sm ghost wide" style="margin-top:8px;cursor:pointer">Choisir une photo déjà prise<input type="file" accept="image/*" data-a="nuPhoto" hidden></label>
 <label class="f">Ou taper le code-barres</label><div style="display:flex;gap:8px"><input inputmode="numeric" placeholder="3017620422003" value="${esc(f.code||'')}" data-in="nt" data-f="code" style="flex:1"><button class="btn sm pri" style="--c:${NUC}" data-a="nuCodeGo">OK</button></div>
 <button class="btn sm ghost wide" style="margin-top:12px" data-a="nuDiag">Diagnostic caméra</button><div id="nuDiag"></div>`}
let NZX=null;
function nLoadZX(){if(window.ZXing)return Promise.resolve(window.ZXing);if(NZX)return NZX;NZX=new Promise((ok,ko)=>{const sc=document.createElement('script');sc.src='zxing.js';sc.onload=()=>window.ZXing?ok(window.ZXing):ko(new Error('zxing'));sc.onerror=()=>{NZX=null;ko(new Error('zxing absent'))};document.head.appendChild(sc)});return NZX}
async function nNative(){if(!('BarcodeDetector' in window))return null;try{const f=BarcodeDetector.getSupportedFormats?await BarcodeDetector.getSupportedFormats():['ean_13'];if(!f.includes('ean_13'))return null;return new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e'].filter(x=>f.includes(x))})}catch(e){return null}}
let NZR=null;function nZxReader(Z){if(NZR)return NZR;const r=new Z.MultiFormatReader();const h=new Map();h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]);h.set(Z.DecodeHintType.TRY_HARDER,true);r.setHints(h);NZR=r;return r}
async function nDecodeCanvas(cv){const nat=await nNative();if(nat){try{const r=await nat.detect(cv);const c=r.find(x=>/^\d{8,14}$/.test(x.rawValue));if(c)return c.rawValue}catch(e){}}
 const Z=await nLoadZX();const rd=nZxReader(Z);try{const res=rd.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv))));const t=res&&res.getText();return /^\d{8,14}$/.test(t)?t:null}catch(e){return null}finally{try{rd.reset()}catch(e){}}}
const NCAMERR={NotAllowedError:'Accès à la caméra refusé. L’autorisation se règle dans Chrome, pas dans l’appli : 1) Paramètres Android → Applications → Chrome → Autorisations → Appareil photo → Autoriser. 2) Ouvre redbanzero.github.io/prepa-physique dans Chrome, touche l’icône à gauche de l’adresse → Autorisations → Appareil photo → Autoriser (ou Chrome ⋮ → Paramètres → Paramètres des sites → Appareil photo, retire le site des sites bloqués). 3) Rouvre l’appli et touche à nouveau « Ouvrir la caméra ». En attendant : « Prendre une photo du code-barres ».',NotFoundError:'Aucune caméra trouvée sur cet appareil. Utilise « Prendre une photo du code-barres » ou tape le code.',NotReadableError:'La caméra est déjà utilisée par une autre application. Ferme-la puis réessaie, ou prends une photo du code-barres.',OverconstrainedError:'La caméra arrière n’a pas pu être ouverte avec ces réglages. Réessaie, ou prends une photo du code-barres.',SecurityError:'La caméra est bloquée ici (la version Claude ne peut pas l’utiliser). Le scan fonctionne dans l’appli installée.'};
async function nStartScan(){nStopScan();const msg=t=>{const el=$('#nuScanMsg');if(el)el.textContent=t};const vid=$('#nuVid');if(!vid)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){msg('Caméra en direct indisponible ici. Utilise « Prendre une photo du code-barres » ou tape le code.');return}
 try{NSC.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})}
 catch(e){try{NSC.stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false})}catch(e2){msg((NCAMERR[e2.name]||'La caméra n’a pas pu s’ouvrir. Utilise « Prendre une photo du code-barres ».')+' (code : '+(e2.name||'inconnu')+')');return}}
 vid.srcObject=NSC.stream;try{await vid.play()}catch(e){}
 try{const tr=NSC.stream.getVideoTracks()[0];const cap=tr.getCapabilities?tr.getCapabilities():{};if(cap.torch){const b=$('#nuTorchB');if(b)b.style.display=''}if(cap.focusMode&&cap.focusMode.includes('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{})}catch(e){}
 const nat=await nNative();let Z=null,rd=null;if(!nat){msg('Chargement du lecteur de codes-barres…');try{Z=await nLoadZX();rd=nZxReader(Z)}catch(e){msg('Le lecteur de codes-barres n’a pas pu se charger. Prends une photo du code-barres ou tape le code.');return}}
 msg(nat?'Je cherche le code-barres…':'Je cherche le code-barres… (lecteur intégré)');
 const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
 const loop=async()=>{const v=$('#nuVid');if(!v||!v.isConnected||!NSC.stream){nStopScan();return}
  try{if(v.readyState>=2&&v.videoWidth){let code=null;
   if(nat){const r=await nat.detect(v);const c=r.find(x=>/^\d{8,14}$/.test(x.rawValue));if(c)code=c.rawValue}
   else{const w=v.videoWidth,h=v.videoHeight,cw=Math.min(w,960),ch=Math.round(cw*.5),sx=(w-cw)/2,sy=(h-ch)/2;cv.width=cw;cv.height=ch;cx.drawImage(v,sx,sy,cw,ch,0,0,cw,ch);
    try{const res=rd.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv))));const t=res&&res.getText();if(/^\d{8,14}$/.test(t))code=t}catch(e){}finally{try{rd.reset()}catch(e){}}}
   if(code){if(navigator.vibrate)navigator.vibrate(60);nStopScan();nLookup(code);return}}}catch(e){}setTimeout(loop,nat?200:260)};loop()}
async function nPhoto(file){const msg=t=>{const el=$('#nuScanMsg');if(el)el.textContent=t};if(!file)return;msg('Lecture de la photo…');nStopScan();
 try{const url=URL.createObjectURL(file);const img=new Image();await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=url});
  const cv=document.createElement('canvas');const tries=[1600,1000,2400];let code=null;
  for(const mx of tries){const k=Math.min(1,mx/Math.max(img.naturalWidth,img.naturalHeight));cv.width=Math.round(img.naturalWidth*k);cv.height=Math.round(img.naturalHeight*k);const cx=cv.getContext('2d');cx.drawImage(img,0,0,cv.width,cv.height);code=await nDecodeCanvas(cv);if(code)break;
   const r=document.createElement('canvas');r.width=cv.height;r.height=cv.width;const rx=r.getContext('2d');rx.translate(r.width/2,r.height/2);rx.rotate(Math.PI/2);rx.drawImage(cv,-cv.width/2,-cv.height/2);code=await nDecodeCanvas(r);if(code)break}
  URL.revokeObjectURL(url);if(code){if(navigator.vibrate)navigator.vibrate(60);nLookup(code)}else msg('Je n’ai pas trouvé de code-barres sur la photo. Reprends-la plus près, bien à plat et nette, ou tape le code.')}
 catch(e){msg('La photo n’a pas pu être lue ('+(e&&e.name||'erreur')+'). Tape le code ci-dessous.')}}
async function nLookup(code){code=String(code).replace(/\D/g,'');if(code.length<8){toast('Code-barres incomplet');return}
 const local=nByEan(code);FORM={...FORM,code,pid:local?local.id:null,loading:!local||!local.src||(Date.now()-(local.t||0))>30*864e5};sheet(shNuProd);
 nRecallOne(code);
 if(!FORM.loading)return;
 try{const p=await nOff(code);if(p){const f=nSaveFood(nFromOff(p,code));FORM.pid=f.id}else if(!local)FORM.missing=1}
 catch(e){if(!local)FORM.offline=1}
 FORM.loading=0;if(SH&&SH.r===shNuProd)drawSheet()}
const NSCOL={a:'#038141',b:'#85bb2f',c:'#fecb02',d:'#ee8100',e:'#e63e11'};
const NOVAL={1:['Brut ou peu transformé','#35e08a'],2:['Ingrédient culinaire','#ffd36b'],3:['Transformé','#ff9a3c'],4:['Ultra-transformé','#ff5f7a']};
function shNuProd(){const f=FORM;const p=f.pid?nPerso().find(x=>x.id===f.pid):null;
 if(f.loading&&!p)return `<h2>Recherche du produit…</h2><p class="muted">Code ${esc(f.code)} · Open Food Facts</p><div id="nuRc" style="margin-top:10px">${nRcHtml(f.code)}</div>`;
 if(!p)return `<h2>${f.offline?'Open Food Facts injoignable':'Produit inconnu'}</h2><p class="muted">${f.offline?'Open Food Facts ne répond pas pour l’instant (réseau coupé, service lent, ou version Claude qui bloque internet). Réessaie dans un moment avec « Réessayer ».':'Ce code-barres n’est pas encore dans Open Food Facts (base collaborative : certains produits, souvent de marques de distributeur, n’y sont pas).'} Je peux le créer à partir de l’étiquette, une seule fois : il sera reconnu au prochain scan.</p><div id="nuRc" style="margin-top:10px">${nRcHtml(f.code)}</div>${f.offline?`<button class="btn wide" style="margin-top:14px" data-a="nuOffRetry">Réessayer</button>`:''}<button class="btn pri wide" style="margin-top:14px;--c:${NUC}" data-a="nuProdNew">Créer ce produit (code ${esc(f.code)})</button><button class="btn wide" style="margin-top:8px" data-a="nuScan" data-s="${f.slot||''}">Scanner un autre produit</button>`;
 const nv=p.nova||nNova(p);const adds=(p.add||[]).map(c=>[c,nAddLvl(c)]).sort((a,b)=>b[1]-a[1]);const miss=['prot','gluc','lip','sel'].filter(k=>p.v[k]==null);
 return `<h2>${esc(p.n)}</h2><p class="tiny" style="margin:-6px 0 8px">${esc([p.brand,p.qty].filter(Boolean).join(' · '))}${p.ean?' · '+p.ean:''}</p>
 <div id="nuRc">${nRcHtml(p.ean||f.code)}</div>
 <div class="g3" style="margin-top:12px;text-align:center"><div><b class="num" style="font-size:22px;color:${NOVAL[nv][1]}">NOVA ${nv}</b><div class="tiny">${NOVAL[nv][0]}</div></div><div><b class="num" style="font-size:22px;color:${p.ns?NSCOL[p.ns]:'var(--dim)'}">${p.ns?p.ns.toUpperCase():'–'}</b><div class="tiny">Nutri-Score officiel</div></div><div><b class="num" style="font-size:22px;color:${adds.some(a=>a[1]===2)?'#ff5f7a':adds.some(a=>a[1]===1)?'#ff9a3c':'#35e08a'}">${adds.length}</b><div class="tiny">additif${adds.length>1?'s':''}</div></div></div>
 ${f.loading?'<p class="tiny">Mise à jour depuis Open Food Facts…</p>':''}
 <div class="h3">Additifs <button class="tgtb tiny" style="color:var(--neon)" data-a="nuLearn" data-k="additifs">ⓘ</button></div>${adds.length?adds.map(([c,l])=>`<div class="injrow"><span>${c==='NITC'?'':esc(c)+' · '}${esc(nAddName(c)||'additif')}<small style="display:block;color:var(--dim);font-size:13px">${esc((NADDI[c]||NADDI[c.slice(0,4)]||[])[2]||'Rien de connu à signaler aux doses d’usage.')}</small></span><b class="tiny" style="color:${['#35e08a','#ff9a3c','#ff5f7a'][l]}">${['Vert','À limiter','À éviter'][l]}</b></div>`).join(''):'<p class="tiny">Aucun additif déclaré.</p>'}
 ${p.mk&&p.mk.length?`<div class="h3">Marqueurs d’ultra-transformation <button class="tgtb tiny" style="color:var(--neon)" data-a="nuLearn" data-k="nova">ⓘ</button></div><p class="tiny" style="margin:0">${p.mk.map(esc).join(', ')}</p>`:''}
 <div class="h3">Pour 100 g</div>${[['kcal','Énergie','kcal'],['prot','Protéines','g'],['gluc','Glucides','g'],['suc','dont sucres','g'],['lip','Lipides','g'],['ags','dont saturés','g'],['fib','Fibres','g'],['sel','Sel','g']].map(([k,l,u])=>`<div class="between tiny" style="padding:4px 0;border-bottom:1px dashed rgba(180,150,255,.1)"><span>${l}</span><b>${p.v[k]!=null?fr(p.v[k],k==='kcal'?0:1)+' '+u:'–'}</b></div>`).join('')}
 ${miss.length?'<p class="tiny" style="color:#ff9a3c">Valeurs incomplètes dans Open Food Facts : je peux les compléter avec « Modifier ».</p>':''}
 ${p.ing?`<details class="nudet"><summary>Ingrédients</summary><p class="tiny" style="margin:6px 0 0">${esc(p.ing)}</p></details>`:''}
 ${p.allerg&&p.allerg.length?`<p class="tiny">Allergènes : ${p.allerg.map(esc).join(', ')}</p>`:''}${p.labels&&p.labels.length?`<p class="tiny">Labels : ${p.labels.map(esc).join(', ')}</p>`:''}
 <p class="tiny">Origine : ${p.or?ORL[p.or]:'non indiquée'}${p.bio?' · bio':''}</p>
 ${f.slot||f.mode==='rec'?`<button class="btn pri wide" style="margin-top:14px;--c:${NUC}" data-a="nuProdUse">${f.mode==='rec'?'Ajouter à la recette':'Ajouter à : '+esc(NSLOTN[f.slot])}</button>`:`<button class="btn pri wide" style="margin-top:14px;--c:${NUC}" data-a="nuProdSlot">Ajouter à un repas</button>`}
 <div class="between" style="margin-top:8px;gap:8px"><button class="btn sm wide" data-a="nuFoodEdit" data-id="${p.id}">Modifier</button><button class="btn sm wide" data-a="nuScan" data-s="${f.slot||''}">Scanner un autre</button></div>
 <p class="tiny" style="margin-top:10px">Données : Open Food Facts (base collaborative, licence ODbL) et RappelConso (DGCCRF). Produit gardé sur le téléphone : il marche ensuite sans réseau.</p>`}
function shNuSlot(){return `<h2>Ajouter à quel repas ?</h2><div class="list">${NSLOTS.map(([k,l])=>`<button class="li" style="--c:${NUC}" data-a="nuSlotPick" data-s="${k}"><span class="dot"></span><span class="grow"><b>${l}</b><small>${dayLabel(nDay())}</small></span></button>`).join('')}</div>`}
const nSlotNow=()=>{const h=new Date().getHours()+new Date().getMinutes()/60;return h<10.5?'pdj':h<15?'dej':h<18.5?'col':'din'};
/* ---------- fiches Comprendre ---------- */
const NLEARN={
 note:['Comment ma note est calculée',null],
 plafond:['Le cadenas (note plafonnée à 75)',`<p class="muted">Quand un excès est au rouge, la note du repas ne peut pas dépasser 75, même si tout le reste est parfait : un gros défaut ne doit pas être masqué par de bons points ailleurs.</p><p class="muted">Déclenchent le cadenas : sel au rouge, sucres au rouge, graisses saturées au rouge, ultra-transformés à partir de 15 % des calories du repas, additif à éviter (nitrites, aspartame…).</p><p class="muted">Un manque ponctuel (peu de protéines dans une collation) ne plafonne pas : il se rattrape sur la journée.</p><p class="muted">Un tap sur la note affiche la note brute et la cause.</p>`],
 calories:['Calories et ajustement',`<p class="muted">Ma cible de départ est une estimation : métabolisme de base (formule de Mifflin-St Jeor : poids, taille, âge) multiplié par un facteur d’activité calculé sur mes séances réelles des 4 dernières semaines, puis −15 % pour une perte de gras ou +8 % pour une prise de masse.</p><p class="muted">Chaque personne est différente : l’appli compare ensuite l’évolution de mon poids moyen (au moins 2 pesées par semaine) à l’objectif, et propose un ajustement d’environ 50 à 300 kcal. Elle s’appuie sur mes journées complètes pour savoir ce que je mange vraiment.</p><p class="muted">Repères visés : environ −0,5 % du poids par semaine en perte de gras, +0,25 % en prise de masse, stable en maintien.</p>`],
 proteines:['Protéines et sport',`<p class="muted">Les protéines réparent et construisent le muscle, et servent à la récupération. Pour un sportif qui combine musculation et course, les repères vont de 1,6 à 2,2 g par kg de poids de corps et par jour ; l’appli vise 1,8 g/kg.</p><p class="muted">Mieux vaut les répartir sur la journée (20 à 40 g par repas principal) que tout concentrer le soir.</p><p class="muted">Variété : viandes, volailles, poissons, œufs, laitiers, légumineuses. Céréales et légumineuses se complètent (la lysine manque aux céréales, les légumineuses en apportent).</p>`],
 fibres:['Végétaux et fibres',`<p class="muted">Repère ANSES : au moins 30 g de fibres par jour. Elles nourrissent le microbiote, ralentissent l’absorption des sucres, aident à la satiété et sont liées à moins de maladies cardiovasculaires et de cancer colorectal.</p><p class="muted">Sources : légumes, fruits, légumineuses (lentilles, pois chiches, haricots), céréales complètes, oléagineux, graines.</p><p class="muted">Dans la note, ce critère compte les fibres et les grammes de légumes, fruits et légumineuses du repas, ramenés à sa part dans la journée.</p>`],
 glucides:['Qualité des glucides',`<p class="muted">Les glucides sont le carburant de l’effort intense. Leur qualité compte : complets et riches en fibres plutôt que raffinés, et peu de sucres rapides.</p><p class="muted">La note regarde la quantité de fibres pour 100 g de glucides et la part de sucres (hors lactose). Un repas avec peu de glucides obtient tous les points.</p><p class="muted">Attention : l’enveloppe des céréales complètes concentre aussi une partie des contaminants (arsenic du riz complet) et des résidus de pesticides : complets bio de préférence.</p>`],
 sucres:['Sucres',`<p class="muted">Repère ANSES : pas plus de 100 g de sucres par jour, hors lactose et galactose, et pas plus d’un verre de boisson sucrée. L’appli met le vert sous 75 g.</p><p class="muted">Le lactose des laitiers nature est déduit, car les étiquettes ne le distinguent pas des autres sucres.</p><p class="muted">Un excès au rouge sur un repas déclenche le cadenas.</p>`],
 sel:['Sel',`<p class="muted">Repère OMS : 5 g par jour au maximum ; le PNNS fixe un repère maximal à 8 g. L’excès de sel augmente la tension artérielle, avec un lien très solide aux maladies cardiovasculaires.</p><p class="muted">Sources cachées : pain, charcuterie, fromages, plats préparés, sauces, biscuits apéritifs.</p><p class="muted">Pour le sportif : on perd du sel en transpirant, mais l’alimentation courante le compense largement. Le potassium (fruits, légumes) contrebalance son effet.</p>`],
 graisses:['Graisses et oméga-3',`<p class="muted">Graisses saturées : 12 % des calories au maximum (ANSES). Sources : beurre, fromages, charcuterie, viandes grasses, pâtisseries.</p><p class="muted">Oméga-6 et oméga-3 : notre alimentation apporte souvent trop d’oméga-6 (tournesol, maïs) et pas assez d’oméga-3. L’ANSES a retenu un rapport de 4 ; l’appli met le vert jusqu’à 5. Oméga-3 végétaux : colza, noix, lin, chia. Oméga-3 marins (EPA, DHA) : poissons gras, environ 500 mg par jour, d’où le repère de 2 poissons par semaine dont 1 gras.</p>`],
 nova:['Transformation (NOVA) et marqueurs',`<p class="muted">La classification NOVA range les aliments en 4 groupes : <b style="color:#35e08a">1</b> bruts ou peu transformés (légumes, viande, œufs, lait, riz), <b style="color:#ffd36b">2</b> ingrédients culinaires (huile, beurre, sucre, sel, farine), <b style="color:#ff9a3c">3</b> transformés (conserves, fromages, pain artisanal), <b style="color:#ff5f7a">4</b> ultra-transformés (sodas, plats préparés, biscuits, whey isolat).</p><p class="muted">De nombreuses grandes études associent une forte part d’ultra-transformés à plus de maladies chroniques. Barème : NOVA 1 = 15 points, 2 = 11, 3 = 6, 4 = 0.</p><p class="muted">Marqueurs d’ultra-transformation (un seul suffit) : sirop de glucose ou de glucose-fructose, maltodextrine, dextrose, isolats de protéines, caséinates, huiles hydrogénées, amidons modifiés, arômes, exhausteurs de goût, émulsifiants, épaississants, édulcorants, colorants.</p><p class="muted">Groupe fourni par Open Food Facts pour les produits scannés ; estimé d’après le type d’aliment pour la table Ciqual.</p>`],
 additifs:['Les additifs',null],
 pesticides:['Pesticides',`<p class="muted">Les agences jugent faible le risque aux doses mesurées, mais l’exposition dure toute la vie et les effets des mélanges sont mal connus.</p><p class="muted">La note favorise les végétaux bio. Les règles (substances autorisées, limites de résidus) sont surtout européennes ; les dépassements sont plus fréquents sur les produits hors Union européenne.</p><p class="muted">Laver et éplucher réduit une partie des résidus en surface.</p>`],
 cuisson:['Mode de cuisson',`<p class="muted">Les cuissons à forte température forment des composés indésirables : acrylamide (frites, chips, pain très grillé), hydrocarbures aromatiques et amines (grillades, barbecue, fumé, viande très cuite).</p><p class="muted">Points : cru, vapeur, à l’eau = 4 ; micro-ondes = 3,5 ; four, poêle = 3 ; grill, fumé = 1,5 ; friture = 1.</p>`],
 origine:['Origine et labels',`<p class="muted">Points : France 4, Union européenne 3, hors UE 1, non précisé 2 ; bonus si bio. Labels utiles : bio, Label Rouge, « nourri sans OGM », MSC (pêche durable), code des œufs (0 bio, 1 plein air).</p><p class="muted">Les OGM ne sont pas cultivés en France ; dans l’UE, un ingrédient OGM au-delà de 0,9 % doit être étiqueté. Leur principale porte d’entrée est l’alimentation des animaux, invisible sur la viande, les œufs ou le lait : seuls le bio et « nourri sans OGM » la garantissent.</p>`],
 emballage:['Emballage',`<p class="muted">Le bisphénol A et les autres bisphénols dangereux sont interdits dans les matériaux au contact des aliments dans l’UE depuis le 20 janvier 2025. Le plastique chauffé peut quand même libérer d’autres substances.</p><p class="muted">Pour le batch cooking : réchauffer dans une boîte en verre (2 points) plutôt que dans du plastique (0 point).</p>`],
 rappels:['Rappels sanitaires',`<p class="muted">À chaque scan, l’appli vérifie le code-barres dans RappelConso, le site officiel des rappels de produits (DGCCRF). Une fois par jour, quand il y a du réseau, elle revérifie tous les produits déjà scannés et m’alerte si l’un d’eux est rappelé.</p><p class="muted">Un rappel concerne souvent certains lots seulement : vérifier le numéro de lot et la date sur le paquet, et suivre la conduite à tenir de la fiche officielle.</p><p class="muted">Limite : les produits sans code-barres ne sont pas couverts.</p>`],
 contaminants:['Contaminants',`<p class="muted">Objectif : en manger le moins possible. Pour chaque aliment, l’appli multiplie la quantité mangée par une teneur moyenne mesurée en France, puis compare à ma dose tolérable.</p><p class="muted"><b>Cadmium</b> : 0,35 µg par kg et par jour (ANSES), soit environ 28 µg par jour pour 81 kg. Surtout pain, pâtes, viennoiseries et biscuits, pommes de terre, légumes, et beaucoup dans les mollusques et crustacés.</p><p class="muted"><b>Mercure (méthylmercure)</b> : 1,3 µg par kg et par semaine (EFSA), soit environ 105 µg par semaine pour 81 kg. Surtout les gros poissons prédateurs (thon, espadon) : 2 poissons par semaine dont un gras, en variant les espèces.</p><p class="muted"><b>Plomb et acrylamide</b> : pas de dose sans risque, donc un repère relatif (moins = mieux). Acrylamide : frites, pommes de terre sautées, chips, biscuits.</p><p class="muted"><b>Dans ma note</b> : 8 points par repas (repère ramené à la part du repas dans ma journée ; au rouge, la note est plafonnée à 75) et 10 points « contaminants cumulés » dans la note de la semaine.</p><p class="tiny">Limites : teneurs moyennes indicatives, pas celles de mon produit précis. Les tableaux détaillés de l’Étude de l’alimentation totale 3 de l’ANSES (tome 1, janvier 2026) et les tomes suivants (arsenic, pesticides, PFAS…) affineront ces valeurs.</p>`],
 vitmin:['Vitamines et minéraux',null]};
const NCRIT_L={cont:'contaminants',prot:'proteines',veg:'fibres',glu:'glucides',lip:'graisses',sel:'sel',suc:'sucres',nova:'nova',add:'additifs',pest:'pesticides',cui:'cuisson',ori:'origine',emb:'emballage',kcal:'calories',upf:'nova',vit:'vitmin',om3:'graisses',vr:'proteines',fib:'fibres',div:'proteines',nak:'sel'};
function shNuLearnList(){return `<h2>Comprendre</h2><p class="muted">Ce que mesure chaque critère, pourquoi il compte, et d’où viennent les repères.</p><div class="list">${Object.entries(NLEARN).map(([k,[t]])=>`<button class="li" style="--c:${NUC}" data-a="nuLearn" data-k="${k}"><span class="dot"></span><span class="grow"><b>${t}</b></span></button>`).join('')}</div>`}
function shNuLearn(){const k=FORM.lk;if(k==='note')return shNuHow();const L=NLEARN[k];if(!L)return '';
 if(k==='additifs'){const g=l=>Object.entries(NADDI).filter(([c,x])=>x[1]===l);return `<h2>Les additifs</h2><p class="muted">Chaque additif a un niveau : <b style="color:#ff5f7a">à éviter</b> (classé cancérogène possible par le CIRC, avis d’agence demandant de réduire, ou interdit), <b style="color:#ff9a3c">à limiter</b> (associations dans de grandes études comme NutriNet-Santé, doutes de l’EFSA, personnes sensibles), <b style="color:#35e08a">vert</b> (rien de connu). Un additif à éviter met le critère à 0 et déclenche le cadenas ; chaque additif à limiter retire environ 1,5 point sur 8.</p><p class="tiny">Les études observationnelles montrent des associations, elles ne prouvent pas à elles seules la cause.</p>${[[2,'À éviter','#ff5f7a'],[1,'À limiter','#ff9a3c'],[0,'Verts courants','#35e08a']].map(([l,t,c])=>`<div class="h3" style="color:${c}">${t}</div>${g(l).map(([cd,x])=>`<div class="injrow"><span>${cd==='NITC'?'':cd+' · '}${esc(x[0])}${x[2]?`<small style="display:block;color:var(--dim);font-size:13px">${esc(x[2])}</small>`:''}</span></div>`).join('')}`).join('')}<p class="tiny">Liste complète et sources : fiche projet « Additifs et marqueurs ».</p>`}
 if(k==='vitmin')return `<h2>Vitamines et minéraux</h2><p class="muted">L’appli compare mes apports moyens de la semaine aux besoins de référence de l’ANSES, et aux limites hautes de l’EFSA. Négligé : moins de 70 % du besoin ; très négligé : moins de 50 %.</p><div class="list">${Object.keys(NINFO).map(x=>`<button class="li" style="--c:${NUC}" data-a="nuVit" data-k="${x}"><span class="dot"></span><span class="grow"><b>${NREFL[x]}</b></span></button>`).join('')}</div>`;
 return `<h2>${L[0]}</h2>${L[1]}`}
Object.assign(A,{
 nuScan:d=>{const slot=d.s||FORM.slot||(FORM.mode==='rec'?'':nSlotNow());FORM={slot:FORM.mode==='rec'?'':slot,mode:FORM.mode,nd:FORM.nd||nDay(),code:'',menu:FORM.menu,pers:FORM.pers};sheet(shNuScan)},
 nuScanHome:()=>{FORM={slot:nSlotNow(),nd:nDay(),code:''};sheet(shNuScan)},
 nuCamStart:()=>{FORM.cam=1;const bx=$('#nuCamBox');if(bx)bx.style.display='block';const bt=$('#sheet [data-a=nuCamStart]');if(bt)bt.remove();nStartScan()},
 nuCamStop:()=>{nStopScan();FORM.cam=0;FORM.msg='';drawSheet()},
 nuTorch:async()=>{try{const tr=NSC.stream.getVideoTracks()[0];NSC.torch=!NSC.torch;await tr.applyConstraints({advanced:[{torch:NSC.torch}]})}catch(e){}},
 nuCodeGo:()=>{nStopScan();nLookup(FORM.code||'')},
 nuScanRetry:()=>{FORM.cam=1;nStartScan()},
 nuOffRetry:()=>{const c=FORM.code;FORM.offline=0;FORM.missing=0;nLookup(c)},
 nuDiag:async()=>{const el=$('#nuDiag');if(!el)return;el.innerHTML='<p class="tiny">Analyse…</p>';const L=[];const add=(k,v)=>L.push([k,v]);
  add('Version',APP_VER);add('Page sécurisée',window.isSecureContext?'oui':'non');add('Adresse',location.host);
  add('Mode appli installée',(matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: minimal-ui)').matches)?'oui':'non');
  const ua=navigator.userAgent;add('Navigateur',(/SamsungBrowser\/[\d.]+/.exec(ua)||/EdgA\/[\d.]+/.exec(ua)||/Firefox\/[\d.]+/.exec(ua)||/Chrome\/[\d.]+/.exec(ua)||['?'])[0]);add('Android',(/Android [\d.]+/.exec(ua)||['?'])[0]);
  add('Caméra (API)',navigator.mediaDevices&&navigator.mediaDevices.getUserMedia?'présente':'absente');
  try{const st=await navigator.permissions.query({name:'camera'});add('Autorisation caméra',{granted:'accordée',denied:'BLOQUÉE',prompt:'à demander'}[st.state]||st.state)}catch(e){add('Autorisation caméra','inconnue')}
  try{const d=await navigator.mediaDevices.enumerateDevices();add('Caméras détectées',String(d.filter(x=>x.kind==='videoinput').length))}catch(e){add('Caméras détectées','?')}
  add('Lecteur natif',('BarcodeDetector' in window)?'oui':'non');
  try{const pp=document.permissionsPolicy||document.featurePolicy;add('Politique caméra',pp&&pp.allowsFeature?(pp.allowsFeature('camera')?'autorisée':'BLOQUÉE'):'?')}catch(e){add('Politique caméra','?')}
  try{const x=await navigator.mediaDevices.getUserMedia({video:true});x.getTracks().forEach(t=>t.stop());add('Test d’ouverture','réussi')}catch(e){add('Test d’ouverture','échec : '+(e.name||'?')+(e.message?' – '+e.message:''))}
  const txt=L.map(([k,v])=>k+' : '+v).join('\n');el.innerHTML=`<div style="margin-top:8px;border:1px solid var(--line);border-radius:12px;padding:10px 12px">${L.map(([k,v])=>`<div class="between tiny" style="padding:2px 0;gap:10px"><span>${esc(k)}</span><b style="text-align:right">${esc(v)}</b></div>`).join('')}</div><button class="btn sm wide" style="margin-top:8px" data-a="nuDiagCopy">Copier le diagnostic</button>`;window.__ndiag=txt},
 nuDiagCopy:async()=>{try{await navigator.clipboard.writeText(window.__ndiag||'');toast('Diagnostic copié : colle-le à Claude')}catch(e){toast('Copie impossible : fais une capture d’écran')}},
 nuProdUse:()=>{const p=nPerso().find(x=>x.id===FORM.pid);if(!p)return;if(FORM.mode==='rec'){FORM={...FORM,fid:p.id,g:nPortion(p),cu:'',or:p.or||'',bio:!!p.bio,sn:false,opt:false,i:null};sheet(shNuQty);return}nGoQty(p.id)},
 nuProdSlot:()=>sheet(shNuSlot),
 nuSlotPick:d=>{FORM.slot=d.s;const p=nPerso().find(x=>x.id===FORM.pid);if(p)nGoQty(p.id)},
 nuProdNew:()=>{const code=FORM.code;NFOOD={n:'',v:{},nova:null,add:[],ean:code};FORM={back:{...FORM}};sheet(shNuFood)},
 nuRcOk:()=>{const n=S.core.nuRcNew||[];S.core.nuRcSeen=[...(S.core.nuRcSeen||[]),...n.map(x=>x.id)].slice(-200);S.core.nuRcNew=[];touch('core');closeSheet()},
 nuLearnList:()=>sheet(shNuLearnList),
 nuLearn:d=>{FORM={...FORM,lk:d.k};sheet(shNuLearn)}});

/* ---------- écran « Mise à jour installée » ---------- */

/* ================= 2.0 ================= */
/* ---------- icônes des sections ---------- */
const STI=[[/données|corrél/i,'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'],[/par semaine|entraînement/i,'<path d="M4 20V10M9.3 20V5M14.6 20v-8M20 20V8"/>'],[/course|5 km|kilom/i,'<circle cx="14" cy="4.5" r="1.8"/><path d="M8 21l3-6 3 2v4M11 15l1-5-3 1-2 3M12 10l3 2 3-1"/>'],[/basket/i,'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17M6 6c3 3 3 9 0 12M18 6c-3 3-3 9 0 12"/>'],[/tir/i,'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'],[/nuit|sommeil/i,'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'],[/mental|récup/i,'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'],[/record|force|meilleur|niveaux|tests/i,'<path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>'],[/muscles/i,'<circle cx="12" cy="4.5" r="1.8"/><path d="M6 9h12M12 7v7l-3 7M12 14l3 7M8 9l-1 5M16 9l1 5"/>'],[/poids/i,'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M9 9.5a4 4 0 0 1 6 0l-2 2"/>'],[/mensur/i,'<path d="M3 15l12-12 6 6-12 12z"/><path d="M7 11l2 2M10 8l2 2M13 5l2 2"/>'],[/bless|douleur|état/i,'<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/><path d="M12 9v5M9.5 11.5h5"/>'],[/aliment|nutri|repas/i,'<path d="M12 7c-3-3-8-1-7 5 .7 4.5 4 8 7 8s6.3-3.5 7-8c1-6-4-8-7-5zM12 7c0-2 1-4 3-4"/>']];
function statIcons(h){return h.replace(/<div class="h2"([^>]*)>([^<]+)/g,(m,a,t)=>{const f=STI.find(([re])=>re.test(t));return f?`<div class="h2"${a}><svg viewBox="0 0 24 24" class="sti" aria-hidden="true">${f[1]}</svg>${t}`:m})}

/* ---------- glisser : onglets et mois ---------- */
const SWTABS=['semaine','rangs','plan','stats'];
(function(){let sx=0,sy=0,st=0,ok=false;
 document.addEventListener('touchstart',e=>{const t=e.touches[0];if(!t||e.touches.length>1){ok=false;return}sx=t.clientX;sy=t.clientY;st=Date.now();const el=e.target;ok=!SH&&!el.closest('input,textarea,select,[data-noswipe],.chips,.court,svg.lchart')},{passive:true});
 document.addEventListener('touchend',e=>{if(!ok||SH)return;ok=false;const t=e.changedTouches[0];const dx=t.clientX-sx,dy=t.clientY-sy;if(Date.now()-st>700||Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.6)return;
  if(TAB==='cal'){A.calMove({d:dx<0?'1':'-1'});return}
  const i=SWTABS.indexOf(TAB);if(i<0)return;const j=i+(dx<0?1:-1);if(j<0||j>=SWTABS.length)return;A.tab({v:SWTABS[j]});const vw=$('#view');vw.classList.remove('swl','swr');void vw.offsetWidth;vw.classList.add(dx<0?'swl':'swr')},{passive:true})})();

/* ---------- retour du téléphone et reprise ---------- */
let NOEXIT=false,HDEP=0;
/* Chrome ignore les entrées d'historique ajoutées sans geste de l'utilisateur : je les ajoute donc à chaque toucher, pour avoir toujours une réserve de retours. */
function histTrap(){try{history.pushState({pp:1},'');HDEP++}catch(e){}}
function histFill(){while(HDEP<3)histTrap()}
['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,histFill,{capture:true,passive:true}));
window.addEventListener('popstate',()=>{if(NOEXIT)return;HDEP=Math.max(0,HDEP-1);if(!HDEP)histTrap();
 if(SH){A.back();return}
 if(TAB!=='semaine'){A.back();return}
 if(VDAY){A.dayToday();return}
 toast('Je reste ouverte. Pour me quitter : bouton accueil du téléphone.')});
const RESTO={shNuSug:()=>shNuSug(),shSport:()=>shSport(FORM.s),shAllEx:()=>shAllEx(),shQuickEx:()=>shQuickEx(),shNuMenu:()=>shNuMenu(),shNuShop:()=>shNuShop()};
function saveSpot(){try{let sh=null;if(SH){const r=SH.r,src=String(r);const nm=r===shAllEx?'shAllEx':r===shQuickEx?'shQuickEx':r===shNuMenu?'shNuMenu':r===shNuShop?'shNuShop':/shSport\(/.test(src)?'shSport':null;if(nm)sh={n:nm,f:JSON.parse(JSON.stringify(FORM,(k,v)=>typeof v==='function'?undefined:v))}}localStorage.setItem('pp.spot',JSON.stringify({tab:TAB,ctab:typeof CTAB!=='undefined'?CTAB:null,sh,t:Date.now()}))}catch(e){}}
function restoreSpot(){try{const o=JSON.parse(localStorage.getItem('pp.spot')||'null');if(!o||Date.now()-o.t>6*36e5)return;if(o.tab&&o.tab!=='live'&&o.tab!=='semaine'){TAB=o.tab;TABH=['semaine']}if(o.ctab&&typeof CTAB!=='undefined')CTAB=o.ctab;render();if(o.sh&&RESTO[o.sh.n]){FORM=o.sh.f||{};SH=null;FULLNEXT=['shSport','shAllEx','shQuickEx'].includes(o.sh.n);sheet(RESTO[o.sh.n])}}catch(e){}}
setInterval(()=>{if(READY)saveSpot()},2000);document.addEventListener('visibilitychange',()=>{if(document.hidden&&READY)saveSpot()});

Object.assign(A,{
 dayPrev:()=>{VDAY=dstr(addDays(pdate(today()),-1));SLP=null;MD=null;if(typeof FD!=='undefined')FD=null;ANIM=false;render()},
 dayNext:()=>{if(!VDAY)return;const n=dstr(addDays(pdate(VDAY),1));VDAY=n>=realToday()?null:n;SLP=null;MD=null;if(typeof FD!=='undefined')FD=null;render()},
 dayToday:()=>{VDAY=null;SLP=null;MD=null;if(typeof FD!=='undefined')FD=null;if(SH)closeSheet();TAB='semaine';render();toast('Retour à aujourd’hui')},
 qxG:d=>{FORM.g=d.g||null;drawSheet();$('#sheet').scrollTop=0},
 qxNew:()=>{const g=FORM.g||'pecs';FORM={name:'',g,kind:'p',kd:5,pick:id=>{FORM={q:'',ex:id,sets:[qxDefSet(EX[id])]};sheet(shQuickEx)}};sheet(shExNew)},
});

/* ================= 2.1 : menus de la semaine et liste de courses ================= */
const NMENU=()=>S.core.nuMenus||(S.core.nuMenus={});
function nMenuCell(mn){const M=NMENU(),wk=M[mn.k]||(M[mn.k]={}),dd=wk[mn.day]||(wk[mn.day]={});return {items:dd[mn.slot]||(dd[mn.slot]=[])}}
function nMenuGet(k,day,slot){const M=S.core.nuMenus||{};return ((M[k]||{})[day]||{})[slot]||[]}
function nPersChips(){const p=FORM.pers||1;return `<label class="f">Pour combien de personnes ? <span class="tiny">(compte seulement pour les courses)</span></label><div class="chips" style="--c:${NUC}">${[1,2,3,4].map(v=>`<button class="chip ${p===v?'on':''}" data-a="nuPers" data-v="${v}">${v}</button>`).join('')}</div>`}
/* conservation : durée de la recette, raccourcie selon les ingrédients fragiles */
function nConsOf(it){const r=nRecs().find(x=>x.id===it.rid);let c=(r&&r.cons)||3;(it.ings||[]).forEach(x=>{const n=nrm(x.n||'');if(/crevette|encornet|calmar|moule|poisson cru/.test(n))c=Math.min(c,2);else if(/poulet|dinde|volaille/.test(n))c=Math.min(c,3);else if(/salade|laitue|roquette|mache/.test(n)&&/wrap|tortilla/.test(nrm(it.n||'')))c=Math.min(c,2)});return c}
function nConsAlert(it,day){if(!it.batch)return null;const dd=Math.round((pdate(day)-pdate(it.batch.cook))/864e5),c=nConsOf(it);return dd>c?{dd,c}:null}
function nMenuDays(k){const m=keyMon(k);return Array.from({length:7},(_,i)=>dstr(addDays(m,i)))}
function nMenuAll(k){const out=[];nMenuDays(k).forEach(day=>NSLOTS.forEach(([sl])=>nMenuGet(k,day,sl).forEach((it,i)=>out.push({day,slot:sl,it,i}))));return out}
function nMenuWeekScore(k){const sc=[];nMenuDays(k).forEach(day=>NSLOTS.forEach(([sl])=>{const its=nMenuGet(k,day,sl);if(its.length){const ms=nMealScore(its);if(ms)sc.push(ms.score)}}));return sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):null}
function nEaten(day,slot){const e=nDayData(day);return !!(e&&e.items&&e.items.some(x=>x.slot===slot&&x.fromMenu))}
function shNuMenu(){const f=FORM;const k=f.mk||curKey();const days=nMenuDays(k);const td=realToday();const ws=nMenuWeekScore(k);const kt=nTarget(),pt=nProtT();
 let h=`<h2>Mes menus</h2><div class="calh" style="margin:0 0 8px"><button class="btn sm ghost" data-a="nuMenuWk" data-d="-1" aria-label="Semaine précédente">‹</button><b>Semaine ${k.slice(-2).replace(/^0/,'')} · ${dayLabel(days[0])} → ${dayLabel(days[6])}</b><button class="btn sm ghost" data-a="nuMenuWk" data-d="1" aria-label="Semaine suivante">›</button></div>
 <div class="row" style="gap:8px;margin-bottom:10px"><button class="btn sm" data-a="nuBatch">Cuisiner une recette</button><button class="btn sm" data-a="nuMenuCopy">Reprendre la semaine dernière</button><button class="btn sm pri" style="--c:${NUC}" data-a="nuShop">Ma liste de courses</button></div>
 ${ws!=null?`<div class="injrow"><span>Note prévue de la semaine<small>Moyenne des repas prévus</small></span><b style="color:${nCol(ws)};font-size:20px">${ws}/100</b></div>`:'<p class="tiny">Je remplis les cases avec mes recettes ou des aliments : les notes et les calories prévues s’affichent ici.</p>'}`;
 days.forEach(day=>{const all=[].concat(...NSLOTS.map(([sl])=>nMenuGet(k,day,sl)));const T=nTot(all);const isT=day===td;
  h+=`<div class="mday${isT?' today':''}"><div class="between"><b>${(s=>s[0].toUpperCase()+s.slice(1))(dayLabel(day))}${isT?' · aujourd’hui':''}</b>${all.length?`<span class="tiny"><b style="color:${T.kcal>kt*1.1?'#ff9a3c':NUC}">${fr(T.kcal)}</b> / ${fr(kt)} kcal · <b style="color:#ff6fae">${fr(T.prot)}</b> / ${pt} g prot.</span>`:''}</div>`;
  NSLOTS.forEach(([sl,lab])=>{const its=nMenuGet(k,day,sl);const ms=its.length?nMealScore(its):null;const eaten=nEaten(day,sl);
   h+=`<div class="mslot"><div class="between"><span class="tiny" style="color:var(--dim)">${lab}</span><span class="row" style="flex-wrap:nowrap;gap:6px">${ms?`<button class="tiny nusc" style="color:${nCol(ms.score)}" data-a="nuSug" data-ctx="menu|${k}|${day}|${sl}">${ms.capped?LOCK+' ':''}${ms.score} 💡</button>`:''}${its.length&&day<=td?`<button class="btn sm ${eaten?'':'pri'}" style="--c:${NUC};min-height:30px;padding:0 10px" data-a="nuAte" data-day="${day}" data-s="${sl}">${eaten?'✓ Mangé':'J’ai mangé ça'}</button>`:''}<button class="btn sm ghost" style="min-height:30px;padding:0 10px" data-a="nuMenuAdd" data-day="${day}" data-s="${sl}" aria-label="Ajouter">+</button></span></div>
   ${its.map((it,i)=>{const al=nConsAlert(it,day);return `<button class="mit" data-a="nuMenuItem" data-day="${day}" data-s="${sl}" data-i="${i}"><span>${esc(it.kind==='rec'?it.n:it.n.split(',')[0])}${it.kind==='rec'&&it.port&&it.port!==1?' ×'+fr(it.port,1):''}${it.kind!=='rec'?' · '+fr(it.g)+' g':''}${(it.pers||1)>1?` · <span style="color:#ffd36b">${it.pers} pers.</span>`:''}${al?`<em class="malert">⚠ ${al.dd} j après la cuisson (conservation ${al.c} j)</em>`:it.batch?`<em class="tiny" style="color:var(--dim);font-style:normal"> · cuisiné le ${dayLabel(it.batch.cook)}</em>`:''}</span><span class="tiny">${fr(nKcal([it]))} kcal</span></button>`}).join('')}</div>`});
  h+='</div>'});
 return h}
/* batch cooking */
function shNuBatch(){const f=FORM;const R=nRecs().filter(r=>r.ty!=='collation'||true);const r=R.find(x=>x.id===f.rid);
 let h=`<h2>Cuisiner une recette</h2><p class="muted" style="margin:0 0 8px">Je prépare plusieurs portions un jour, puis je les répartis sur mes repas.</p><label class="f">Recette</label><div class="list">${R.map(x=>`<button class="li ${f.rid===x.id?'on':''}" style="--c:${NUC}" data-a="nuBatchRec" data-id="${x.id}"><span class="dot"></span><span class="grow"><b>${esc(x.n)}</b><small>${x.cons?'Se garde '+x.cons+' j au frigo':''}</small></span>${f.rid===x.id?'<b style="color:'+NUC+'">✓</b>':''}</button>`).join('')}</div>`;
 if(!r)return h;const cons=nConsOf({rid:r.id,n:r.n,ings:nRecItems(r,1,f.choice||{})});
 const days=Array.from({length:7},(_,i)=>dstr(addDays(pdate(f.cook),i)));
 h+=`${r.ings.map((x,i)=>x.alt&&x.alt.length?`<label class="f">Variante</label><div class="chips" style="--c:${NUC}">${[x.fid].concat(x.alt).map(fid=>{const fo=nFood(fid);return fo?`<button class="chip ${((f.choice||{})[i]||x.fid)===fid?'on':''}" data-a="nuBatchAlt" data-i="${i}" data-v="${fid}">${esc(fo.n.split(',')[0])}</button>`:''}).join('')}</div>`:'').join('')}
 <label class="f">Jour de cuisson</label><input type="date" value="${f.cook}" data-in="nt" data-f="cook"><p class="tiny">Se garde ${cons} jour${cons>1?'s':''} au frigo${cons<((r.cons)||3)?' avec cette variante':''}.</p>
 <label class="f">Où je mange les portions (${(f.cells||[]).length} choisie${(f.cells||[]).length>1?'s':''})</label><div class="bgrid">${days.map(day=>{const dd=Math.round((pdate(day)-pdate(f.cook))/864e5);return `<div class="bday"><span class="tiny">${dayLabel(day)}</span>${['dej','din'].map(sl=>{const key=day+'|'+sl,on=(f.cells||[]).includes(key),late=dd>cons;return `<button class="chip xs ${on?'on':''}${late?' late':''}" data-a="nuBatchCell" data-v="${key}">${sl==='dej'?'Midi':'Soir'}${late?' ⚠':''}</button>`}).join('')}</div>`}).join('')}</div>
 ${(f.cells||[]).some(c=>Math.round((pdate(c.split('|')[0])-pdate(f.cook))/864e5)>cons)?`<p class="malert" style="display:block">⚠ Certaines portions dépassent la durée de conservation (${cons} j) : à congeler ou à cuisiner plus tard.</p>`:''}
 <button class="btn pri wide" style="margin-top:14px;--c:${NUC}" data-a="nuBatchSave" ${(f.cells||[]).length?'':'disabled'}>Placer ${(f.cells||[]).length} portion${(f.cells||[]).length>1?'s':''} dans mes menus</button>`;return h}
/* liste de courses */
const NRAY=['Fruits et légumes','Viandes et poissons','Crèmerie et œufs','Épicerie salée','Épicerie sucrée','Surgelés','Boissons','Autres'];
function nRayOf(fid,f){const o=(S.core.nuRay||{})[fid];if(o)return o;const g=(f&&f.grp)||'',n=nrm((f&&f.n)||'');
 if(/surgele/.test(n))return 'Surgelés';if(/^(persil|ciboulette|basilic|coriandre|menthe|aneth|estragon)/.test(n))return 'Fruits et légumes';if(/^0(201|202|204)/.test(g))return 'Fruits et légumes';if(/^0203|^0205|^03|^10|^0902|^0901/.test(g))return /beurre/.test(n)?'Crèmerie et œufs':'Épicerie salée';if(g==='0410'||/^05/.test(g)||/beurre|creme fraiche/.test(n))return 'Crèmerie et œufs';
 if(/^04/.test(g))return 'Viandes et poissons';if(/^06/.test(g))return 'Boissons';if(/^07/.test(g))return 'Épicerie sucrée';if(/^08/.test(g))return 'Surgelés';
 if(/(^| )oeufs?( |,|$)|lait|yaourt|skyr|fromage|creme/.test(n))return 'Crèmerie et œufs';if(/poulet|boeuf|porc|jambon|poisson|saumon|thon|crevette/.test(n))return 'Viandes et poissons';if(/pomme|banane|tomate|carotte|courgette|salade|fruit|legume/.test(n))return 'Fruits et légumes';return 'Autres'}
const NPLACRX=/(^| )(sel|poivre|epice|curry|paprika|cumin|herbe|huile|vinaigre|whey|proteine en poudre|flocons? d avoine|noix|amande|noisette|cajou|pistache|levure|bouillon)( |$|,)/;
function nUnit(f,g){const n=nrm(f.n||'');const r5=v=>v<100?Math.max(10,Math.ceil(v/10)*10):Math.ceil(v/50)*50;
 if(/^(riz|pates|semoule|quinoa|boulgour|lentilles|pois chiche|haricot sec|sarrasin)/.test(n)&&!/cuit/.test(n)){const p=g<=500?1:Math.ceil(g/500);return `${p} paquet${p>1?'s':''} de 500 g`}
 if(/^(riz|pates|semoule|quinoa|boulgour)/.test(n)&&/cuit/.test(n)){const cru=g/2.5;const p=Math.ceil(cru/500);return `${p} paquet${p>1?'s':''} de 500 g (≈ ${r5(cru)} g cru)`}
 if(/^lait/.test(n)){const l=Math.ceil(g/1030*2)/2;return `${fr(l,1)} L`}
 if(/(^| )oeufs?( |,|$)/.test(n)){const u=Math.ceil(g/55);const b=u<=6?6:12*Math.ceil(u/12);return `${u} œuf${u>1?'s':''} · boîte de ${b<=6?6:b}`}
 if(/yaourt|yogourt/.test(n)){const u=Math.ceil(g/125);return `${u} pot${u>1?'s':''} de 125 g`}
 if(/skyr|fromage blanc|fromage frais/.test(n)){const u=Math.ceil(g/500);return `${u} pot${u>1?'s':''} de 500 g`}
 return `≈ ${r5(g)} g`}
function nShopPeriod(){const sh=S.core.nuShop||{};const k=sh.k||curKey();const days=nMenuDays(k);const from=sh.rest?realToday():days[0];return {k,days:days.filter(d=>d>=from),rest:!!sh.rest}}
function nShopLines(){const P=nShopPeriod();const acc={};const seen=S.core.nuPlacSeen||(S.core.nuPlacSeen={});const plac=S.core.nuPlac||(S.core.nuPlac=[]);
 P.days.forEach(day=>NSLOTS.forEach(([sl])=>nMenuGet(P.k,day,sl).forEach(it=>{const pers=it.pers||1;
  const list=it.kind==='rec'?(it.ings||[]).map(x=>({fid:x.fid,g:x.g*(it.port||1)*pers})):[{fid:it.fid,g:it.g*pers}];
  list.forEach(x=>{if(!x.fid)return;const o=acc[x.fid]||(acc[x.fid]={fid:x.fid,g:0});o.g+=x.g})})));
 return Object.values(acc).map(o=>{const f=nFood(o.fid)||{n:'Aliment',grp:''};if(!seen[o.fid]){seen[o.fid]=1;if(NPLACRX.test(nrm(f.n)))plac.push(o.fid)}return {...o,f,ray:nRayOf(o.fid,f),unit:nUnit(f,o.g),plac:plac.includes(o.fid)}})}
function shNuShop(){const sh=S.core.nuShop||(S.core.nuShop={});const P=nShopPeriod();const L=nShopLines();const chk=sh.chk||{},have=sh.have||{};const extra=sh.extra||[];
 const act=L.filter(l=>!l.plac&&!have[l.fid]);const done=act.filter(l=>chk[l.fid]).length+extra.filter(x=>x.c).length;const tot=act.length+extra.length;
 let h=`<h2>Ma liste de courses</h2><div class="calh" style="margin:0 0 8px"><button class="btn sm ghost" data-a="nuShopWk" data-d="-1" aria-label="Semaine précédente">‹</button><b>Semaine ${P.k.slice(-2).replace(/^0/,'')}</b><button class="btn sm ghost" data-a="nuShopWk" data-d="1" aria-label="Semaine suivante">›</button></div>
 <div class="chips" style="--c:${NUC}"><button class="chip ${P.rest?'':'on'}" data-a="nuShopRest" data-v="0">Semaine entière</button><button class="chip ${P.rest?'on':''}" data-a="nuShopRest" data-v="1">Jours restants</button></div>
 <p class="tiny">D’après mes menus (${P.days.length} jour${P.days.length>1?'s':''}), multipliés par le nombre de personnes de chaque repas. ${tot?done+' / '+tot+' dans le panier.':''}</p>`;
 if(!L.length&&!extra.length)return h+'<p class="empty">Mes menus de cette période sont vides : je remplis d’abord Mes menus.</p>'+nShopAddRow();
 NRAY.forEach(ray=>{const ls=act.filter(l=>l.ray===ray),ex=extra.map((x,i)=>({...x,i})).filter(x=>(x.ray||'Autres')===ray);if(!ls.length&&!ex.length)return;
  h+=`<div class="h3">${ray}</div>`+ls.sort((a,b)=>a.f.n>b.f.n?1:-1).map(l=>`<div class="shl${chk[l.fid]?' on':''}"><button class="shc" data-a="nuShopChk" data-v="${l.fid}" aria-label="Cocher">${chk[l.fid]?'✓':''}</button><button class="grow shn" data-a="nuShopChk" data-v="${l.fid}"><b>${esc(l.f.n.split(',')[0])}</b><small>${esc(l.unit)}${/\d\s*g$/.test(l.unit)?'':' · '+fr(l.g)+' g'}${nHabLine(l)}</small></button><button class="btn sm ghost" style="min-height:30px;padding:0 8px" data-a="nuShopMenu" data-v="${l.fid}" aria-label="Options">⋯</button></div>${sh.open===l.fid?`<div class="shopt">${nHabOpts(l)}<button class="chip xs" data-a="nuShopHave" data-v="${l.fid}">J’en ai déjà cette fois</button><button class="chip xs" data-a="nuShopPlac" data-v="${l.fid}">Toujours dans mon placard</button><select data-in="nt" data-f="ray:${l.fid}" aria-label="Rayon">${NRAY.map(r=>`<option ${r===l.ray?'selected':''}>${r}</option>`).join('')}</select></div>`:''}`).join('')
   +ex.map(x=>`<div class="shl${x.c?' on':''}"><button class="shc" data-a="nuShopXChk" data-i="${x.i}">${x.c?'✓':''}</button><button class="grow shn" data-a="nuShopXChk" data-i="${x.i}"><b>${esc(x.t)}</b><small>ajouté à la main</small></button><button class="trash" data-a="nuShopXDel" data-i="${x.i}" aria-label="Retirer">${TRASH}</button></div>`).join('')});
 const hv=L.filter(l=>!l.plac&&have[l.fid]),pl=L.filter(l=>l.plac);
 if(hv.length)h+=`<div class="h3">Déjà à la maison cette fois</div>`+hv.map(l=>`<div class="shl dim"><span class="grow">${esc(l.f.n.split(',')[0])}</span><button class="chip xs" data-a="nuShopHave" data-v="${l.fid}">Remettre</button></div>`).join('');
 if(pl.length)h+=`<div class="h3">Mon placard (jamais dans la liste)</div>`+pl.map(l=>`<div class="shl dim"><span class="grow">${esc(l.f.n.split(',')[0])}</span><button class="chip xs" data-a="nuShopPlac" data-v="${l.fid}">Retirer du placard</button></div>`).join('');
 return h+nShopAddRow()+`<div class="g2" style="margin-top:14px"><button class="btn" data-a="nuShopCopy">Copier la liste</button><button class="btn ghost" data-a="nuShopReset">Tout décocher</button></div>`}
/* 2.3 : mon produit scanné habituel pour un ingrédient de la liste */
function nHabCands(fid,f){const w=nrm(f.n.split(',')[0]).split(' ').filter(x=>x.length>=4&&!/^(avec|sans|pour|nature|cuit|cuite|crue?|frais|fraiche)$/.test(x));if(!w.length)return [];
 return nPerso().filter(p=>p.ean&&p.id!==fid).map(p=>{const n=nrm(p.n);return {p,sc:w.filter(x=>n.includes(x.slice(0,Math.max(4,x.length-1)))).length}}).filter(x=>x.sc).sort((a,b)=>b.sc-a.sc||(b.p.t||0)-(a.p.t||0)).slice(0,3).map(x=>x.p)}
function nHabOf(fid){const id=(S.core.nuHab||{})[fid];return id?nPerso().find(p=>p.id===id):null}
function nHabLine(l){if(l.f.ean)return l.f.brand?' · '+esc(l.f.brand):'';const h=nHabOf(l.fid);if(h)return ` · <span style="color:var(--neon)">${esc(h.n.split(',')[0])}${h.brand?' '+esc(h.brand):''}</span>`;
 const c=nHabCands(l.fid,l.f);return c.length?` · <span style="color:var(--dim)">mon produit ? ⋯</span>`:''}
function nHabOpts(l){if(l.f.ean)return '';const cur=(S.core.nuHab||{})[l.fid];const c=nHabCands(l.fid,l.f);const h=nHabOf(l.fid);if(h&&!c.find(x=>x.id===h.id))c.unshift(h);
 if(!c.length)return '<span class="tiny" style="color:var(--dim);width:100%">Quand je scanne ce produit en magasin ou à la maison, je pourrai le choisir ici comme produit habituel.</span>';
 return '<span class="tiny" style="width:100%;color:var(--dim)">Mon produit habituel</span>'+c.map(p=>`<button class="chip xs ${cur===p.id?'on':''}" data-a="nuShopHab" data-v="${l.fid}" data-p="${p.id}">${esc(p.n.split(',')[0])}${p.brand?' · '+esc(p.brand):''}</button>`).join('')}
function nShopAddRow(){return `<div class="h3">Ajouter une ligne</div><div class="row" style="flex-wrap:nowrap;gap:8px"><input class="grow" placeholder="Ex. éponges, café…" value="${esc((S.core.nuShop||{}).xt||'')}" data-in="nt" data-f="shx"><button class="btn sm pri" style="--c:${NUC}" data-a="nuShopX">Ajouter</button></div>`}
function nShopText(){const sh=S.core.nuShop||{};const L=nShopLines().filter(l=>!l.plac&&!(sh.have||{})[l.fid]);const ex=sh.extra||[];let t='Ma liste de courses\n';
 NRAY.forEach(ray=>{const ls=L.filter(l=>l.ray===ray),xs=ex.filter(x=>(x.ray||'Autres')===ray);if(!ls.length&&!xs.length)return;t+='\n'+ray+'\n'+ls.map(l=>`${(sh.chk||{})[l.fid]?'☑':'☐'} ${l.f.n.split(',')[0]}${(h=>h?' ('+h.n.split(',')[0]+(h.brand?' '+h.brand:'')+')':'')(nHabOf(l.fid))} : ${l.unit}`).join('\n')+(ls.length&&xs.length?'\n':'')+xs.map(x=>`${x.c?'☑':'☐'} ${x.t}`).join('\n')+'\n'});return t}
/* repas prévus aujourd'hui, sur la carte Mon alimentation */
function nMenuToday(d){const k=wkey(pdate(d));const sl=NSLOTS.filter(([s])=>nMenuGet(k,d,s).length&&!nEaten(d,s));if(!sl.length)return '';
 return `<div class="mtoday"><span class="tiny" style="color:var(--dim)">Prévu dans mes menus</span>${sl.map(([s,l])=>`<div class="between" style="margin-top:6px"><span class="tiny"><b>${l}</b> · ${esc(nMenuGet(k,d,s).map(x=>x.kind==='rec'?x.n:x.n.split(',')[0]).join(', '))}</span><button class="btn sm pri" style="--c:${NUC};min-height:30px;padding:0 10px" data-a="nuAte" data-day="${d}" data-s="${s}">J’ai mangé ça</button></div>`).join('')}</div>`}
function nMenuCard(){const k=curKey();const n=nMenuAll(k).length;const ws=nMenuWeekScore(k);
 return `<section class="card" style="--c:${NUC}"><div class="h2">Mes menus</div><p class="muted" style="margin:0 0 10px">${n?n+' plat'+(n>1?'s':'')+' prévu'+(n>1?'s':'')+' cette semaine'+(ws!=null?' · note prévue '+ws+'/100':''):'Je prévois mes repas de la semaine, puis la liste de courses se fait toute seule.'}</p><div class="g2"><button class="btn pri" style="--c:${NUC}" data-a="nuMenu">Ouvrir mes menus</button><button class="btn" data-a="nuShop">Ma liste de courses</button></div></section>`}

Object.assign(A,{
 nuMenu:()=>{FORM={mk:curKey()};sheet(shNuMenu)},
 nuMenuWk:d=>{const m=addDays(keyMon(FORM.mk||curKey()),7*num(d.d));FORM.mk=wkey(m);drawSheet();$('#sheet').scrollTop=0},
 nuMenuAdd:d=>{const k=FORM.mk||curKey();FORM={slot:d.s,q:'',nd:d.day,menu:{k,day:d.day,slot:d.s},pers:1};sheet(shNuAdd)},
 nuMenuItem:d=>{const k=FORM.mk||curKey();const mn={k,day:d.day,slot:d.s};const cell=nMenuCell(mn).items;const it=cell[+d.i];if(!it)return;
  FORM={slot:d.s,nd:d.day,menu:mn,i:+d.i,pers:it.pers||1};if(it.kind==='rec'){FORM={...FORM,rid:it.rid,port:it.port,choice:it.choice||{},cont:it.cont||''};sheet(nRecs().find(x=>x.id===it.rid)?shNuRec:shNuGone);return}
  if(!nFood(it.fid)){sheet(shNuGone);return}nGoQty(it.fid,{it,i:+d.i})},
 nuPers:d=>{FORM.pers=+d.v;drawSheet()},
 nuAte:d=>{const k=wkey(pdate(d.day));const its=nMenuGet(k,d.day,d.s);if(!its.length)return;const e=nRec(d.day,true);
  if(nEaten(d.day,d.s)){e.items=e.items.filter(x=>!(x.slot===d.s&&x.fromMenu));nSave(d.day);SH?drawSheet():render();toast('Repas retiré de ma journée');return}
  its.forEach(x=>{const c=JSON.parse(JSON.stringify(x));delete c.pers;delete c.batch;e.items.push({...c,slot:d.s,id:uid(),fromMenu:1})});nSave(d.day);SH?drawSheet():render();toast(NSLOTN[d.s]+' ajouté à ma journée · modifiable')},
 nuMenuCopy:()=>{const k=FORM.mk||curKey();const pk=wkey(addDays(keyMon(k),-7));const P=(S.core.nuMenus||{})[pk];if(!P){toast('Rien la semaine dernière');return}
  confirmBox('Reprendre la semaine dernière ?','Les repas de la semaine précédente sont copiés jour par jour et remplacent ceux de cette semaine.','Reprendre',()=>{const M=NMENU();const nw={};Object.entries(P).forEach(([day,sl])=>{nw[dstr(addDays(pdate(day),7))]=JSON.parse(JSON.stringify(sl))});Object.values(nw).forEach(sl=>Object.values(sl).forEach(L=>L.forEach(it=>{if(it.batch)it.batch={...it.batch,cook:dstr(addDays(pdate(it.batch.cook),7))}})));M[k]=nw;touch('core');toast('Semaine reprise')})},
 nuBatch:()=>{FORM={rid:null,cook:realToday()>=nMenuDays(FORM.mk||curKey())[0]?realToday():nMenuDays(FORM.mk||curKey())[0],cells:[],choice:{}};sheet(shNuBatch)},
 nuBatchRec:d=>{FORM.rid=d.id;FORM.choice={};drawSheet()},
 nuBatchAlt:d=>{FORM.choice={...(FORM.choice||{}),[d.i]:d.v};drawSheet()},
 nuBatchCell:d=>{const c=FORM.cells||(FORM.cells=[]);const i=c.indexOf(d.v);if(i>=0)c.splice(i,1);else c.push(d.v);drawSheet()},
 nuBatchSave:()=>{const f=FORM,r=nRecs().find(x=>x.id===f.rid);if(!r||!f.cells.length)return;const bid=uid();
  f.cells.forEach(c=>{const [day,sl]=c.split('|');const cell=nMenuCell({k:wkey(pdate(day)),day,slot:sl}).items;cell.push({kind:'rec',rid:r.id,n:r.n,port:1,choice:f.choice||{},cont:'',cu:r.cu,ings:nRecItems(r,1,f.choice||{}),id:uid(),pers:1,batch:{id:bid,cook:f.cook}})});
  touch('core');toast(f.cells.length+' portion'+(f.cells.length>1?'s':'')+' de '+r.n+' placée'+(f.cells.length>1?'s':''));nBackTo(shNuMenu)},
 nuShop:()=>{const sh=S.core.nuShop||(S.core.nuShop={});const k=(SH&&FORM.mk)||curKey();if(sh.k!==k){sh.k=k;sh.chk={};sh.have={}}touch('core');FORM={};sheet(shNuShop)},
 nuShopWk:d=>{const sh=S.core.nuShop;sh.k=wkey(addDays(keyMon(sh.k||curKey()),7*num(d.d)));sh.chk={};sh.have={};touch('core');drawSheet()},
 nuShopRest:d=>{S.core.nuShop.rest=d.v==='1';touch('core');drawSheet()},
 nuShopChk:d=>{const sh=S.core.nuShop,c=sh.chk||(sh.chk={});c[d.v]=!c[d.v];if(!c[d.v])delete c[d.v];buzz(10);touch('core');drawSheet()},
 nuShopHab:d=>{const H=S.core.nuHab||(S.core.nuHab={});if(H[d.v]===d.p)delete H[d.v];else H[d.v]=d.p;touch('core');drawSheet();toast(H[d.v]?'Produit habituel retenu':'Produit habituel retiré')},
 nuShopMenu:d=>{const sh=S.core.nuShop;sh.open=sh.open===d.v?null:d.v;drawSheet()},
 nuShopHave:d=>{const sh=S.core.nuShop,h2=sh.have||(sh.have={});h2[d.v]=!h2[d.v];if(!h2[d.v])delete h2[d.v];sh.open=null;touch('core');drawSheet()},
 nuShopPlac:d=>{const P=S.core.nuPlac||(S.core.nuPlac=[]);const i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else P.push(d.v);S.core.nuShop.open=null;touch('core');drawSheet()},
 nuShopX:()=>{const sh=S.core.nuShop;const t=(sh.xt||'').trim();if(!t)return;(sh.extra=sh.extra||[]).push({t,ray:'Autres',c:false});sh.xt='';touch('core');drawSheet()},
 nuShopXChk:d=>{const x=S.core.nuShop.extra[+d.i];x.c=!x.c;touch('core');drawSheet()},
 nuShopXDel:d=>{S.core.nuShop.extra.splice(+d.i,1);touch('core');drawSheet()},
 nuShopCopy:async()=>{try{await navigator.clipboard.writeText(nShopText());toast('Liste copiée : je peux la coller ou l’envoyer')}catch(e){toast('Copie impossible ici')}},
 nuShopReset:()=>{const sh=S.core.nuShop;sh.chk={};(sh.extra||[]).forEach(x=>x.c=false);touch('core');drawSheet()},
});

/* ================= 2.2 : contaminants, suggestion en un changement, bilan ================= */
/* teneurs moyennes indicatives en µg/kg d'aliment tel que mangé (ordre de grandeur des études françaises et européennes ; à remplacer par les tableaux de l'EAT3) */
const NCT=[[/espadon|requin|marlin/,null,{cd:10,hg:1000,pb:10}],[/thon/,null,{cd:15,hg:250,pb:10}],[/brochet|lotte|dorade|daurade|loup|bar,|^bar /,null,{cd:5,hg:180,pb:10}],
 [/cabillaud|colin|merlu|lieu|morue|julienne|eglefin|merlan|sole|limande/,null,{cd:5,hg:70,pb:8}],[/saumon|truite/,null,{cd:3,hg:35,pb:5}],[/sardine|maquereau|hareng|anchois/,null,{cd:10,hg:55,pb:10}],
 [/moule|huitre|coquille|bulot|palourde|encornet|calmar|seiche|poulpe|bigorneau/,null,{cd:200,hg:40,pb:100}],[/crevette|crabe|homard|langoust|ecrevisse/,null,{cd:50,hg:40,pb:20}],
 [/foie|rognon|abats/,null,{cd:150,pb:30}],[/chips/,null,{cd:40,pb:10,acr:550}],[/frite|pommes? de terre.*(sautee|rissolee|frite)|pommes? noisette|pommes? dauphine/,null,{cd:30,pb:8,acr:350}],
 [/pommes? de terre|puree/,null,{cd:22,pb:8,acr:15}],[/cereales? (pour )?(le )?petit|corn ?flakes|granola|muesli croustillant|petales/,null,{cd:40,pb:10,acr:150}],
 [/biscuit|cookie|gaufrette|speculoos|petit beurre|sable|madeleine/,null,{cd:25,pb:10,acr:180}],[/biscotte|pain grille|toast|cracotte|pain suedois/,null,{cd:30,pb:12,acr:150}],
 [/croissant|pain au chocolat|brioche|gateau|cake|patisserie|muffin|viennoiserie|beignet/,null,{cd:20,pb:8,acr:40}],[/pain.*(complet|seigle|cereales|integral|son)/,null,{cd:30,pb:12,acr:40}],
 [/^pain|baguette|pain de mie/,null,{cd:22,pb:12,acr:30}],[/pates?.*complet/,null,{cd:40,pb:8}],[/^pates?|spaghetti|macaroni|tagliatelle|coquillette|nouille|lasagne/,null,{cd:25,pb:6}],
 [/riz.*complet/,null,{cd:20,pb:5,as:90}],[/^riz/,null,{cd:15,pb:4,as:50}],[/avoine/,null,{cd:20,pb:10}],[/semoule|boulgour|quinoa|sarrasin/,null,{cd:20,pb:6}],
 [/epinard|blette|oseille/,null,{cd:45,pb:20}],[/salade|laitue|mache|roquette|cresson|endive/,null,{cd:25,pb:15}],[/celeri|carotte|poireau|betterave|radis|navet|panais/,null,{cd:22,pb:12}],
 [/chocolat noir|cacao/,null,{cd:180,pb:20,acr:50}],[/chocolat/,null,{cd:60,pb:15,acr:40}],[/graines? de (lin|tournesol|courge|chia|sesame)|^lin|^chia/,null,{cd:250,pb:20}],
 [/cacahuete|arachide|noix|amande|noisette|cajou|pistache/,null,{cd:40,pb:10}],[/lentille|pois chiche|haricot (rouge|blanc|sec)|feve|pois casse/,null,{cd:10,pb:8}],
 [/^cafe/,null,{acr:3,pb:1}],[/^vin|biere|cidre/,null,{pb:15}],
 [null,/^0204|^0205/,{cd:3,pb:5}],[null,/^020/,{cd:12,pb:8}],[null,/^030/,{cd:20,pb:8}],[null,/^040[12]/,{cd:4,pb:5}],[null,/^0403/,{cd:5,pb:8}],[null,/^040[5-9]/,{cd:8,hg:60,pb:10}],
 [null,/^0410/,{cd:2,pb:3}],[null,/^050/,{cd:1,pb:3}],[null,/^06/,{pb:1}],[null,/^07/,{cd:15,pb:8}],[null,/^09/,{cd:2,pb:5}],[null,/^01/,{cd:10,pb:6}]];
const NCTL={cd:'Cadmium',hg:'Mercure',pb:'Plomb',acr:'Acrylamide',as:'Arsenic'};
function nContOf(x){const n=nrm(x.n||''),g=x.grp||'';for(const [re,gr,v] of NCT){if((re&&re.test(n))||(gr&&gr.test(g))){const k=/cuit|bouilli/.test(n)&&/^(pates?|riz|semoule|boulgour|quinoa|lentille|haricot)/.test(n)?.45:1;const o={};Object.keys(v).forEach(c=>o[c]=v[c]*k);return o}}return {}}
const nContD=()=>{const b=BW();return {cd:.35*b,hg:1.3*b,pb:.5*b,acr:.4*b,as:.06*b}};
function nContLoad(F){const L={cd:0,hg:0,pb:0,acr:0,as:0},by={};F.forEach(x=>{const c=nContOf(x);Object.keys(c).forEach(k=>{const u=c[k]*x.g/1000;L[k]+=u;(by[k]=by[k]||{});const nm=(x.n||'').split(',')[0];by[k][nm]=(by[k][nm]||0)+u})});return {L,by}}
function nContR(L,share){const D=nContD();const sh=Math.max(share,.25);const r={cd:L.cd/D.cd/sh,pb:L.pb/D.pb/sh,acr:L.acr/D.acr/sh,hg:L.hg/D.hg/.35};let k='cd';Object.keys(r).forEach(x=>{if(r[x]>r[k])k=x});return {r,R:r[k],k}}
function nContLabel(f,g){if(!f)return null;const {L}=nContLoad([{...f,g}]);const {R,k}=nContR(L,.25);const lv=R<.6?['faible','#35e08a']:R<1.5?['moyen','#ffd36b']:['élevé','#ff5f7a'];return {lv,k,R}}
const NCALT=[[/thon|espadon|requin/,'sardine, maquereau, hareng ou saumon'],[/moule|huitre|bulot|encornet|calmar|seiche|poulpe/,'un poisson blanc ou des crevettes'],[/frite|chips|sautee|rissolee/,'des pommes de terre vapeur, à l’eau ou au four'],
 [/epinard|blette|oseille/,'haricots verts, brocoli ou courgette'],[/chocolat noir|cacao/,'en petite quantité'],[/cereales? (pour )?(le )?petit|corn ?flakes|granola/,'des flocons d’avoine'],[/riz.*complet/,'riz blanc bien rincé ou quinoa'],
 [/graines? de lin|tournesol|chia/,'une petite cuillère suffit'],[/biscuit|cookie|biscotte/,'pain complet bio ou un fruit']];
function nContHtml(f,g){const c=nContLabel(f,g);if(!c)return '';const alt=NCALT.find(([re])=>re.test(nrm(f.n||'')));const per=nContLabel(f,100);
 return `<div class="injrow tiny"><span>Contaminants<small style="display:block;color:var(--dim);font-size:12.5px">Surtout : ${NCTL[c.k].toLowerCase()} · pour 100 g : ${per.lv[0]}${c.lv[0]!=='faible'&&alt?' · moins chargé : '+alt[1]:''}</small></span><b style="color:${c.lv[1]}">${c.lv[0]} pour ma portion</b></div>`}
/* contaminants sur la semaine (journées complètes) */
function nContWeek(key){const w=S.weeks[key];if(!w||!w.food)return null;const days=Object.keys(w.food).filter(d=>w.food[d]&&w.food[d].done&&w.food[d].items&&w.food[d].items.length);if(!days.length)return null;
 const F=nFlat(days.flatMap(d=>w.food[d].items));const {L,by}=nContLoad(F);const n=days.length,D=nContD();
 const pct={cd:L.cd/n/D.cd*100,pb:L.pb/n/D.pb*100,acr:L.acr/n/D.acr*100,hg:L.hg*7/n/D.hg*100};let k='cd';Object.keys(pct).forEach(x=>{if(pct[x]>pct[k])k=x});
 const top=c=>Object.entries(by[c]||{}).sort((a,b)=>b[1]-a[1]).slice(0,2).map(a=>a[0]);return {pct,R:pct[k]/100,k,top,n}}
function nContBlock(key){const C=nContWeek(key);if(!C)return '';const row=(c,l,ref)=>{const p=C.pct[c];const col=p<60?'#35e08a':p<100?'#ffd36b':'#ff5f7a';return `<div class="sdr"><span>${l}<small>${ref}${C.top(c).length?' · surtout '+esc(C.top(c).join(', ')):''}</small></span><span class="sdb"><i style="width:${Math.min(100,p)}%;background:${col}"></i></span><b style="color:${col}">${Math.round(p)} %</b></div>`};
 return `<div class="h3">Contaminants de ma semaine</div><div class="sdet cdet">${row('cd','Cadmium','% de ma dose tolérable par jour')}${row('hg','Mercure','% de ma dose tolérable par semaine, au rythme actuel')}${row('pb','Plomb','% d’un repère, pas de dose sans risque')}${row('acr','Acrylamide','% d’un repère, pas de dose sans risque')}</div><p class="tiny">Teneurs moyennes indicatives mesurées en France, pas celles de mes produits précis.</p>`}

/* ---------- suggestion d'amélioration en un changement ---------- */
let NSUGC={};
function nFind(q){if(NSUGC[q]!==undefined)return NSUGC[q];const r=nSearch(q).find(x=>x.f);NSUGC[q]=r?r.f:null;return NSUGC[q]}
const NREPL=[[/^saucisse|chipolata|merguez/,'saucisse de volaille',1],[/^lardon|bacon|poitrine/,'blanc de poulet'],[/^pates?(?!.*complet)/,'pates completes cuites'],[/^pain (blanc|de mie)|^baguette/,'pain complet'],
 [/yaourt.*(fruit|arom|sucre|vanille)/,'yaourt nature'],[/fromage blanc.*(fruit|arom|sucre)/,'fromage blanc nature'],[/^thon/,'sardine'],[/^thon/,'maquereau'],[/^espadon/,'saumon'],[/frite/,'pomme de terre vapeur'],[/chips/,'pomme de terre au four'],
 [/cereales? (pour )?(le )?petit|corn ?flakes|granola/,'flocons d avoine'],[/creme fraiche/,'fromage blanc'],[/soda|cola|boisson sucree|limonade|nectar/,'eau'],[/riz.*complet/,'riz basmati cuit']];
/* 3.6 : ajouts proposés selon le repas (pas de lentilles au petit-déjeuner) */
const NSUGADD={pdj:[['c13021',150,'2 kiwis'],['c32140',40,'40 g de flocons d’avoine'],['c13015',100,'une poignée de framboises'],['c19646',150,'un fromage blanc nature'],['c15005',15,'quelques cerneaux de noix'],['c13005',120,'une banane'],['c13034',150,'une orange']],
 dej:[['c20030',150,'150 g de haricots verts'],['c20587',100,'100 g de lentilles'],['c17130',10,'une cuillère d’huile de colza'],['c20009',100,'une carotte râpée'],['c20304',150,'150 g de brocoli'],['c13039',150,'une pomme']],
 din:[['c20030',150,'150 g de haricots verts'],['c20304',150,'150 g de brocoli'],['c20009',100,'une carotte râpée'],['c17130',10,'une cuillère d’huile de colza'],['c20587',100,'100 g de lentilles'],['c13039',150,'une pomme']],
 col:[['c13039',150,'une pomme'],['c15000',20,'une poignée d’amandes'],['c19593',125,'un yaourt nature'],['c13005',120,'une banane'],['c13021',150,'2 kiwis'],['c15005',15,'quelques cerneaux de noix']]};
function nRefs(arr){const R=[];arr.forEach((it,i)=>{if(it.kind==='rec')(it.ings||[]).forEach((x,j)=>R.push({i,j,x,rec:it}));else R.push({i,x:it})});return R}
function nSugCands(items){const C=[];const R=nRefs(items);const nm=x=>esc((x.n||'').split(',')[0]);
 R.forEach(({i,j,x,rec})=>{const set=(fn,lab,extra={})=>C.push({lab,fn:(arr)=>{const t=j!=null?arr[i].ings[j]:arr[i];fn(t,arr)},rid:rec?rec.rid:null,...extra});const c=nCat(x);const n=nrm(x.n||'');
  if(c.nitr&&!x.sn)set(t=>{t.sn=true},`Avec ${nm(x)} sans nitrite`,{pr:2});
  NREPL.forEach(([re,q,sn])=>{if(!re.test(n))return;const f=nFind(q);if(!f||f.id===x.fid)return;set(t=>{const nw=nSnap(f,t.g,{cu:t.cu,or:t.or,bio:t.bio,sn:!!sn||t.sn});Object.keys(t).forEach(k=>{if(!['slot','id'].includes(k))delete t[k]});Object.assign(t,nw)},`Avec ${esc(f.n.split(',')[0])}${sn?' sans nitrite':''} au lieu de ${nm(x)}`,{nf:f,pr:sn?2:1})});
  if(c.plant&&!c.skip&&!x.bio&&x.g>=40)set(t=>{t.bio=true},`Avec ${nm(x)} bio`);
  if(!c.plant&&!c.skip&&!x.or&&x.g>=40)set(t=>{t.or='fr'},`Avec ${nm(x)} d’origine France`);
  if(/^sel /.test(n)||/^sel$/.test(n)){set(t=>{t.g=Math.round(t.g*.5*10)/10},'Avec moitié moins de sel ajouté');set(t=>{t.g=0},'Sans sel ajouté (épices, herbes, citron)')}
  else if(x.g>=30)set(t=>{t.g=Math.round(t.g*.75)},`Avec 25 % de ${nm(x)} en moins`)});
 items.forEach((it,i)=>{const cu=it.kind==='rec'?it.cu:nCuOf(it);if(['frit','grill','fume'].includes(cu)){[['four','au four'],['vap','à la vapeur']].forEach(([k,l])=>C.push({lab:`Cuit ${l} plutôt qu’en ${CUL[cu].toLowerCase()}`,fn:arr=>{const t=arr[i];t.cu=k;if(t.ings)t.ings.forEach(z=>z.cu=k)},rid:it.kind==='rec'?it.rid:null}))}
  if(it.cont==='plastique')C.push({lab:'Réchauffé dans une boîte en verre plutôt qu’en plastique',fn:arr=>{arr[i].cont='verre'}})});
 const slot=(items.find(x=>x.slot)||{}).slot||'dej';
 (NSUGADD[slot]||NSUGADD.dej).forEach(([id,g,l])=>{const f=nFood(id);if(f)C.push({lab:`En ajoutant ${l}`,fn:(arr,push)=>push(nSnap(f,g,{})),nf:f,add:1})});
 return C}
function nSuggest(items){if(!items||!items.length)return [];const base=nMealScore(items);if(!base)return [];const out=[];
 nSugCands(items).forEach((c,idx)=>{const cl=JSON.parse(JSON.stringify(items));try{c.fn(cl,it=>cl.push(it))}catch(e){return}const m=nMealScore(cl);if(!m)return;const gain=m.score-base.score,rg=m.raw-base.raw;if(gain>=3||(rg>=3&&m.capped))out.push({...c,idx,from:base.score,to:m.score,gain,raw:rg,rawFrom:base.raw,rawTo:m.raw,cap:m.capped?m.reds.map(r=>r.l.toLowerCase()).join(', '):''})});
 return out.sort((a,b)=>(b.gain>=3?b.gain:0)-(a.gain>=3?a.gain:0)||(b.pr||0)-(a.pr||0)||b.raw-a.raw)}
function nSugBlock(items,ctx,all){const S2=nSuggest(items);if(!S2.length)return '';const one=s=>`<div class="sugc"><div class="between"><span>${s.lab}</span><b style="color:#35e08a;flex:none;margin-left:8px;text-align:right">${s.gain>=3?`${s.from} → ${s.to} (+${s.gain})`:`brute ${s.rawFrom} → ${s.rawTo} (+${s.raw})`}</b></div>${s.cap?`<p class="tiny" style="margin:4px 0 0">Toujours plafonnée à 75 à cause de : ${esc(s.cap)}.</p>`:''}<div class="row" style="gap:6px;margin-top:6px"><button class="btn sm pri" style="--c:${NUC}" data-a="nuSugApply" data-ctx="${esc(ctx)}" data-i="${s.idx}">Appliquer</button>${s.rid&&!/^rec/.test(ctx)?`<button class="btn sm" data-a="nuSugApply" data-ctx="${esc(ctx)}" data-i="${s.idx}" data-rec="1">Appliquer + ma recette</button>`:''}${s.nf?`<button class="btn sm ghost" data-a="nuSugShop" data-n="${esc(s.nf.n.split(',')[0])}">+ courses</button>`:''}</div></div>`;
 return `<div class="h3">💡 En un seul changement</div>${one(S2[0])}${S2.length>1?(all||FORM.sugAll?S2.slice(1,6).map(one).join(''):`<button class="tgtb tiny" style="color:var(--neon)" data-a="nuSugAll">Autres idées (${Math.min(5,S2.length-1)}) ⌄</button>`):''}`}
/* contexte → éléments du repas (références réelles) */
function nCtxItems(ctx){const p=ctx.split('|');
 if(p[0]==='day'){const e=nDayData(p[1]);if(!e||!e.items)return null;const arr=e.items.filter(x=>x.slot===p[2]);return {arr,push:it=>{e.items.push({...it,slot:p[2],id:uid()})},save:()=>nSave(p[1])}}
 if(p[0]==='menu'){const cell=nMenuCell({k:p[1],day:p[2],slot:p[3]}).items;return {arr:cell,push:it=>cell.push({...it,id:uid(),pers:1}),save:()=>touch('core')}}
 if(p[0]==='rec'){const its=NRE.ings.map(x=>{const f=nFood(x.fid);return f?{...nSnap(f,x.g,{cu:NRE.cu}),alt:x.alt||[]}:null}).filter(Boolean);return {arr:its,push:it=>its.push(it),save:()=>{NRE.ings=its.map(x=>({fid:x.fid,g:x.g,alt:x.alt||[]}))}}}
 return null}
function shNuSug(){const ctx=FORM.ctx;const C=nCtxItems(ctx);if(!C)return '';const m=nMealScore(C.arr);return `<h2>Améliorer ce repas</h2>${m?`<div class="injrow"><span>Note actuelle</span><b style="color:${nCol(m.score)}">${m.capped?LOCK+' ':''}${m.score}/100</b></div>`:''}${nSugBlock(C.arr,ctx,true)||'<p class="empty">Pas de changement simple qui fasse gagner au moins 3 points.</p>'}`}

/* ---------- bilan de la semaine en cours et propositions ---------- */
const NCAND=[['Des œufs',/(^| )oeufs?( |,|$)/,['prot','b12','vitd','se','iode'],'protéines, vitamines B12 et D',[]],['Des sardines ou du maquereau',/sardine|maquereau/,['fish','om3','vitd','prot','se','ca'],'oméga-3, vitamine D, peu de mercure',[]],
 ['Du hareng',/hareng/,['fish','om3','vitd','prot'],'oméga-3 et vitamine D',[]],['Du saumon (origine et élevage à vérifier)',/saumon/,['fish','om3','vitd','prot'],'oméga-3 et vitamine D',[]],
 ['Des lentilles ou des pois chiches',/lentille|pois chiche/,['fib','fe','prot','mg','k','b9','zn'],'fibres, fer et protéines végétales',[]],['Des légumes verts (brocoli, haricots verts)',/brocoli|haricot vert|courgette/,['fib','b9','k','vitc','vita','ca'],'fibres, folates et vitamine C',[]],
 ['Des fruits frais',/pomme|poire|orange|kiwi|banane|fraise|clementine/,['fib','vitc','k'],'fibres et vitamine C',[]],['Une poignée de noix',/noix/,['om3a','mg','fib','vite'],'oméga-3 végétaux et magnésium',[]],
 ['Des amandes',/amande/,['mg','ca','vite','fib'],'magnésium, calcium et vitamine E',[]],['Des graines de lin ou de chia (une cuillère)',/lin|chia/,['om3a','fib','mg'],'oméga-3 végétaux et fibres',['cont']],
 ['Un yaourt ou du fromage blanc nature',/yaourt|fromage blanc|skyr/,['ca','prot','iode','b12'],'calcium et protéines',[]],['Des flocons d’avoine ou du pain complet bio',/avoine|pain complet/,['fib','mg','fe','gluc'],'fibres et magnésium',[]],
 ['De l’huile de colza',/colza/,['om3a','vite'],'oméga-3 végétaux',[]],['Des bananes ou des patates douces',/banane|patate douce/,['k','gluc','fib'],'potassium et glucides pour l’entraînement',[]],
 ['Des moules, avec modération',/moule/,['fe','b12','iode','zn','se','prot'],'fer et vitamine B12',['cont']]];
function nBilan(){const k=realKey(),w=S.weeks[k]||{},mon=keyMon(k),td=realToday();const days=Array.from({length:7},(_,i)=>dstr(addDays(mon,i)));
 const done=days.filter(d=>{const e=(w.food||{})[d];return e&&e.done&&e.items&&e.items.length});const rest=days.filter(d=>d>td||(d===td&&!done.includes(d)));const n=done.length,r=rest.length;
 const cons=done.flatMap(d=>w.food[d].items);const plan=rest.flatMap(d=>NSLOTS.flatMap(([s])=>nEaten(d,s)?[]:nMenuGet(k,d,s)));
 const Tc=nTot(cons),Tp=nTot(plan);const F=nFlat(cons.concat(plan));const pt=nProtT();const tot=n+r;const needs={},avoid={},L=[];
 if(!n&&!plan.length)return {n,r,L:[],needs,avoid,empty:true};
 const nd=n+(plan.length?r:0)||1;const fibA=(Tc.fib+Tp.fib)/nd;if(fibA<27){needs.fib=1;L.push(['m',`Il me manque environ ${fr(30-fibA)} g de fibres par jour (${fr(fibA)} g en moyenne, 30 visés).`])}
 const pA=(Tc.prot+Tp.prot)/nd;if(pA<pt*.85){needs.prot=1;L.push(['m',`Il me manque environ ${fr(pt-pA)} g de protéines par jour (${fr(pA)} g en moyenne, ${pt} visés).`])}
 let fishM=0,fatM=0;days.forEach(d=>NSLOTS.forEach(([s])=>{const its=nFlat((done.includes(d)?(w.food[d].items||[]).filter(x=>x.slot===s):[]).concat(rest.includes(d)&&!nEaten(d,s)?nMenuGet(k,d,s):[]));if(its.some(x=>nCat(x).sea))fishM++;if(its.some(x=>nCat(x).fatfish))fatM++}));
 if(!fatM){needs.fish=1;needs.om3=1;L.push(['m','Pas encore de poisson gras cette semaine (repère : 1 par semaine).'])}else if(fishM<2){needs.fish=1;L.push(['m',`Encore ${2-fishM} repas de poisson pour atteindre le repère de 2 par semaine.`])}
 const om=(Tc.epa+Tc.dha+Tp.epa+Tp.dha);if(om<3.5*tot/7*.7){needs.om3=1}
 const MI=nMicro(k);(MI?MI.rows.filter(x=>x.st==='tres'||x.st==='bas'):[]).forEach(x=>{needs[x.k]=1});const low=MI?MI.rows.filter(x=>x.st==='tres'||x.st==='bas').map(x=>NREFL[x.k]):[];if(low.length)L.push(['m','Négligés : '+low.join(', ')+'.']);
 let red=0,charc=0;F.forEach(x=>{const c=nCat(x);if(c.red)red+=x.g;if(c.charc)charc+=x.g});
 if(charc>150*tot/7){avoid.charc=1;L.push(['x',`Charcuterie : ${fr(charc)} g, repère 150 g par semaine au maximum.`])}if(red>500*tot/7){avoid.red=1;L.push(['x',`Viande rouge : ${fr(red)} g, repère 500 g par semaine au maximum.`])}
 const selA=(Tc.sel+Tp.sel)/Math.max(1,(n+(plan.length?r:0)));if(selA>6){avoid.sel=1;L.push(['x',`Sel : ${fr(selA,1)} g par jour en moyenne, repère 5 g.`])}
 const CW=nContWeek(k);if(CW&&CW.R>.8){avoid.cont=1;L.push(['x',`${NCTL[CW.k]} : ${Math.round(CW.pct[CW.k])} % de ma dose${CW.top(CW.k).length?' (surtout '+CW.top(CW.k).join(', ')+')':''}.`])}
 const busy=rest.filter(d=>{try{return planOf(d).length>0}catch(e){return false}});if(busy.length){needs.gluc=1;L.push(['i',`Séances prévues ${busy.map(d=>dayLabel(d)).join(', ')} : un peu plus de glucides ces jours-là.`])}
 if(plan.length&&r)L.push(['i',`Mes menus des ${r} jours restants sont comptés dans ce bilan.`]);return {n,r,L,needs,avoid}}
function nPropose(B){const W2={fib:2,prot:1.5,fish:2,om3:2,om3a:1,gluc:1};const H=S.core.nuHab||{};const habN=Object.keys(H).map(id=>nFood(id)).filter(Boolean);
 const ing=NCAND.map(([lab,re,fx,why,bad])=>{let s=0;const hit=[];fx.forEach(f=>{const key=f==='om3a'?'om3':f;if(B.needs[key]){s+=(W2[f]||1);hit.push(f)}});bad.forEach(b=>{if(B.avoid[b])s-=3});if(B.avoid.cont&&/sardine|maquereau|hareng|saumon/.test(lab)===false&&fx.includes('fish'))s-=1;const hb=habN.find(f=>re.test(nrm(f.n)));if(hb&&s>0)s+=.5;return {lab,why,s,hb}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,5);
 const rec=nRecs().map(r=>{const its=nRecItems(r);const T=nTot(its);const F=nFlat(its);let s=0;const why=[];
  if(B.needs.fib&&T.fib>=6){s+=2;why.push('fibres')}if(B.needs.prot&&T.prot>=35){s+=1.5;why.push('protéines')}if(B.needs.fish&&F.some(x=>nCat(x).sea)){s+=2;why.push('poisson')}if(B.needs.om3&&T.epa+T.dha>.5){s+=2;why.push('oméga-3')}
  Object.keys(NREF).forEach(m=>{if(B.needs[m]&&T[m]>=NREF[m]*.25){s+=1;why.push(NREFL[m].toLowerCase())}});if(B.needs.gluc&&T.gluc>=60){s+=.5;why.push('glucides')}
  if(B.avoid.charc&&F.some(x=>nCat(x).charc))s-=3;if(B.avoid.red&&F.some(x=>nCat(x).red))s-=3;if(B.avoid.sel&&T.sel>2.5)s-=2;const {L:CL}=nContLoad(F);if(B.avoid.cont&&nContR(CL,.3).R>1)s-=2;
  return {r,s,why}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,3);return {ing,rec}}
function nBilanBlock(){const B=nBilan();if(B.empty)return `<div class="sugc" style="margin:0 0 12px"><b>Mon bilan de la semaine</b><p class="tiny" style="margin:4px 0 0">Il apparaît dès que j’ai une journée complète ou des repas prévus dans mes menus.</p></div>`;
 const P=nPropose(B);const ic={m:'↓',x:'↑',i:'·'},co={m:'#ffd36b',x:'#ff7a8a',i:'var(--dim)'};
 return `<div class="sugc" style="margin:0 0 12px"><div class="between"><b>Mon bilan, à ${B.r} jour${B.r>1?'s':''} de la fin</b><span class="tiny">${B.n} journée${B.n>1?'s':''} complète${B.n>1?'s':''}</span></div>${B.L.length?B.L.map(([t,x])=>`<p class="tiny" style="margin:6px 0 0;color:${co[t]}"><b>${ic[t]}</b> ${esc(x)}</p>`).join(''):'<p class="tiny" style="margin:6px 0 0;color:#35e08a">Rien ne manque pour l’instant : je garde le cap.</p>'}
 ${P.ing.length?`<div class="h3" style="margin-top:12px">À ajouter dans mes repas</div>${P.ing.map(x=>`<div class="injrow tiny"><span><b>${esc(x.lab)}</b><small style="display:block;color:var(--dim);font-size:12.5px">${esc(x.why)}${x.hb?' · mon habituel : '+esc(x.hb.n.split(',')[0]):''}</small></span></div>`).join('')}`:''}
 ${P.rec.length?`<div class="h3">Parmi mes recettes</div>${P.rec.map(x=>`<div class="injrow tiny"><span><b>${esc(x.r.n)}</b><small style="display:block;color:var(--dim);font-size:12.5px">Aide pour : ${esc([...new Set(x.why)].slice(0,4).join(', '))}</small></span></div>`).join('')}`:''}
 ${B.avoid.charc||B.avoid.red||B.avoid.sel||B.avoid.cont?`<p class="tiny" style="margin:8px 0 0">J’évite cette semaine : ${[B.avoid.charc?'charcuterie':'',B.avoid.red?'viande rouge':'',B.avoid.sel?'plats salés':'',B.avoid.cont?'aliments chargés en '+NCTL[nContWeek(realKey()).k].toLowerCase():''].filter(Boolean).join(', ')}.</p>`:''}</div>`}
function nBilanHint(){if(revueOn())return '';const B=nBilan();if(B.empty)return '';const m=B.L.find(x=>x[0]==='m'||x[0]==='x');return m?`<button class="tgtb tiny" style="display:block;margin:6px 0 2px;color:#ffd36b;text-align:left" data-a="nuWeek">Ma semaine : ${esc(m[1])} ›</button>`:''}

Object.assign(A,{
 nuSugAll:()=>{FORM.sugAll=true;drawSheet()},
 nuSug:d=>{FORM={ctx:d.ctx};sheet(shNuSug)},
 nuSugApply:d=>{const C=nCtxItems(d.ctx);if(!C)return;const S2=nSuggest(C.arr);const s=S2.find(x=>x.idx===+d.i);if(!s){toast('Suggestion plus disponible');return}
  s.fn(C.arr,C.push);C.save();
  if(d.rec&&s.rid){const r=nRecs().find(x=>x.id===s.rid);const it=C.arr.find(x=>x.kind==='rec'&&x.rid===s.rid);if(r&&it){r.ings=it.ings.map((x,j)=>({fid:x.fid,g:x.g,alt:(r.ings[j]&&r.ings[j].alt)||[]}));if(it.cu)r.cu=it.cu;touch('core')}}
  NSUGC={};toast('Appliqué : '+s.to+'/100');if(SH)drawSheet();render()},
 nuSugShop:d=>{const sh=S.core.nuShop||(S.core.nuShop={});(sh.extra=sh.extra||[]).push({t:d.n,ray:'Autres',c:false});touch('core');toast(d.n+' ajouté à ma liste de courses')},
});

const APP_VER='3.7';
['dayPrev','dayNext','dayToday'].forEach(k=>{const f=A[k];if(f)A[k]=d=>{NDAY=null;return f(d)}});
/* types : n = nouveauté, a = amélioration, c = correction. [type, titre court, détail] */
const NEWS=[
{v:'3.7',n:'Démarrage et thème plus rapides',d:'21 déc. 2026 · 21 h 52',t:[['a','Fini le fond blanc','Le thème, sa police et la couleur de la barre du téléphone sont posés avant tout le reste. Le dégradé Synthwave est un calque fixe qui ne se redessine plus à chaque défilement ou changement d’onglet, et les effets de flou coûteux derrière les cartes sont retirés.'],['a','Démarrage plus rapide','Le code de l’appli est dans un fichier à part, que le téléphone garde déjà compilé : les ouvertures suivantes sont plus rapides.']]},
{v:'3.6',n:'Idées selon le repas',d:'21 déc. 2026 · 21 h 35',t:[['c','Idées adaptées au repas','Les ajouts proposés dépendent du repas : au petit-déjeuner, fruits (kiwis, framboises, orange, banane), flocons d’avoine, fromage blanc nature ou noix ; les lentilles et les légumes restent pour le déjeuner et le dîner ; en collation, fruit, amandes ou yaourt nature.'],['c','Tranche de pain de mie','Une tranche de pain de mie compte 25 g (2 tranches = 50 g), au lieu de 35 g.'],['c','En-tête net','L’en-tête ne laisse plus voir le contenu qui passe dessous en faisant défiler.']]},
{v:'3.5',n:'Repas envoyés par Claude',d:'21 déc. 2026 · 20 h 09',t:[['n','Je dicte, Claude ajoute','Je raconte mes repas à Claude (même en vocal) ; il me renvoie un lien. En le touchant, l’appli s’ouvre sur « Repas envoyés par Claude » : je décoche ou j’ajuste les grammes, je choisis le jour, puis « Ajouter ». Les produits absents de la table arrivent avec leurs valeurs et rejoignent mes aliments.'],['n','Coller un repas de Claude','Si le lien s’ouvre dans Chrome au lieu de l’appli : Mon alimentation → « Coller un repas de Claude », puis je colle le lien ou le code.']]},
{v:'3.4',n:'Minuteurs et séance automatique',d:'20 déc. 2026 · 21 h 54',t:[['n','Tabata, EMOM, AMRAP, For time','Dans Renforcement (bouton +) et sur l’écran Renforcement : Séries × reps, Tabata, EMOM, AMRAP ou For time. Je règle les temps, les tours et les exercices, puis je lance : grand chrono plein écran, animation de l’exercice, bip grave et vibrations aux changements, décompte 3-2-1, écran qui reste allumé, Pause et Arrêt. À la fin, mon ressenti (facultatif) et mes reps à corriger si besoin, puis tout est compté dans mes muscles.'],['n','Séance automatique','Je choisis les muscles (sinon ceux en retard), le matériel du jour, le temps et l’intensité : je propose la séance complète, avec un format au choix ou mélangé (séries + finisher). Je peux changer un exercice, en demander une autre, et l’enregistrer dans mes programmes pour la planifier.'],['a','Écran Renforcement','Titre, pourcentage et score de la semaine dans un même encadré. Échelle des points et calibrage dans sa propre couleur. « Tous mes exercices » en bouton large au-dessus des muscles. « Écrire mon exercice » retiré.'],['a','Exercices rapides','Les ajouts faits à moins de 2 h d’intervalle forment une seule séance (« Exercices rapides »), y compris ceux déjà enregistrés.'],['a','Synthwave par défaut et nouvelle icône','Le thème Synthwave devient celui par défaut. Nouvelle icône « Mon mental » : une tête avec une pièce de puzzle.'],['c','Symboles retirés','Plus de signe « inférieur » dans les paliers des rangs (record 5 km…) ni dans la légende du calendrier.']]},
{v:'3.3',n:'Lieu du jour, écrans complets et démarrage rapide',d:'20 déc. 2026 · 21 h 11',t:[['n','Je suis où aujourd’hui ?','En haut de Renforcement et de chaque muscle : Maison, Dehors ou Salle, puis le matériel à portée de main (Maison reprend tout mon matériel, Dehors part de rien). Les exercices impossibles sont remplacés, seulement pour aujourd’hui, par un exercice du même muscle et si possible du même type É/M/C, avec le badge « Pour aujourd’hui ». « Réinitialiser le matériel » revient à mon plan.'],['a','Écrans complets','Renforcement, Cardio, Autre activité, Exercice rapide, les muscles et la fiche d’un exercice s’ouvrent sur tout l’écran, avec la flèche retour en haut. Les exercices d’un muscle sont de grandes cartes avec l’animation en grand.'],['a','Démarrage plus rapide','Le thème et le fond sont posés dès la première milliseconde, les polices ne bloquent plus l’affichage, et j’ai supprimé une attente inutile d’une seconde et demie au lancement.']]},
{v:'3.2',n:'Presque un 1RM',d:'20 déc. 2026 · 20 h 57',t:[['n','Presque un 1RM','À la fin d’un exercice avec charge (ou de tractions et dips lestés), si j’étais tout près de battre mon 1RM, un bandeau doré me le dit : « Encore 1 rep et tu peux battre ton 1RM (55 kg) » ou « Encore 2,5 kg à 4 reps… ». Je donne la solution la plus simple, arrondie au disque le plus proche. La phrase reste notée sur l’exercice de la séance.']]},
{v:'3.1',n:'Animations et fiches d’exercice',d:'20 déc. 2026 · 20 h 50',t:[['n','Animations des exercices','Les exercices ont maintenant de vrais dessins animés avec les muscles travaillés en couleur (environ 210 animations, y compris front lever, planche, drapeau, muscle-up, haltérophilie). Elles se chargent une fois puis restent sur le téléphone.'],['a','Écran d’un muscle plus simple','Une ligne par exercice : l’image avec une pastille É / M / C (étirement, milieu, contraction), le nom, mon compteur. Un point jaune signale un exercice pas encore calibré.'],['n','Fiche d’exercice en grand','Toucher un exercice ouvre sa fiche : grande animation, compteur avec de gros boutons, niveau ou charge, test de calibrage, changer d’exercice. Le retour ramène à la liste.'],['n','Mon 1RM en un coup d’œil','En haut de la fiche d’un exercice avec charge, je vois tout de suite mon 1RM estimé (et sur sa ligne). Il se met à jour tout seul dès qu’une série le dépasse, en séance ou en exercice rapide : Brzycki jusqu’à 10 reps, Epley au-delà. Nouveau : aussi pour tractions et dips lestés, en kilos de lest.'],['c','La croix revient en arrière','Dans un écran ouvert depuis un autre, la croix ✕ revient à l’écran précédent au lieu de tout fermer.']]},
{v:'3.0',n:'Jour du jour, calendrier et 150 exercices',d:'9 déc. 2026 · 11 h 17',t:[['a','Jour affiché','Aujourd’hui, la date est en couleur. Sur un autre jour, elle passe en orange avec une barre « Je modifie hier · Aujourd’hui › » sous la date : plus rien ne cache mes boutons.'],['n','Calendrier','Aujourd’hui est entouré en bleu avec « AUJ. », le jour que je modifie en orange. Toucher un jour m’amène directement sur ce jour pour le modifier.'],['a','Renforcement','Le bouton ouvre directement la recherche (clavier ou 🎤), avec Express, Missions, Libre et Refaire ma dernière en raccourcis.'],['a','Tous mes exercices','Chaque muscle a son cadre et sa couleur.'],['n','Plus d’exercices','Street workout et calisthénie (front lever, back lever, planche, drapeau, muscle-up, handstand, L-sit, V-sit, manna…), haltérophilie (arraché, épaulé-jeté, push press…) et CrossFit (burpees, thrusters, wall balls, toes to bar…). Les noms anglais sont reconnus.'],['a','Charge de travail','Le temps de musculation ne compte plus : seuls les exercices font la charge. Basket : le temps suffit, les tirs sont facultatifs.'],['c','Alimentation','Le bouton « Hier » est retiré : les flèches de jour suffisent.']]},
{v:'2.9',n:'Version visible et recherche fiable',d:'8 déc. 2026 · 18 h 13',t:[['n','Version installée','Tout en bas des Réglages : numéro, nom et date de la mise à jour, avec « Nouveautés » et « Chercher une mise à jour ».'],['c','Recherche d’exercice','La liste se met à jour aussi avec les claviers de téléphone qui n’envoyaient pas chaque lettre ; message clair si rien ne correspond.']]},
{v:'2.8',n:'Choisir un exercice à la voix',d:'8 déc. 2026 · 18 h 08',t:[['n','Choisir un exercice','Renforcement → première tuile : je cherche n’importe quel exercice (récents, muscles ou recherche) et une séance démarre avec lui.'],['n','Dictée 🎤','Bouton micro dans la recherche d’exercice (ici et dans Exercice rapide) : je dis le nom, la liste se filtre. La première fois, j’autorise le micro ; il faut Internet.']]},
{v:'2.7',n:'Mosaïques et aliments à l’unité',d:'7 déc. 2026 · 21 h 09',t:[['n','Bouton + en mosaïque','Grosses tuiles avec icône : exercice rapide, renforcement (sous-menu : refaire ma dernière, express, missions, libre, programmes), course, autre cardio, basket, autre activité, repas, pesée, avec l’info utile sur chaque tuile.'],['a','Nuit, mental, alimentation en mosaïque','Chaque carte montre des tuiles avec l’essentiel ; un toucher ouvre le détail d’une tuile. Alimentation : une tuile par repas (note et kcal), un repas vide s’ajoute directement.'],['n','Aliments à l’unité','Mandarine, pomme, banane, œuf, yaourt, tranche de pain… : je choisis le nombre (1 mandarine ≈ 60 g), les grammes restent modifiables.'],['a','La note d’abord','Les tuiles affichent la note, avec le mot entre parenthèses : 64 (correct).'],['a','Plus d’icônes','Icônes sur les titres et sur chaque tuile.']]},
{v:'2.6',n:'Thèmes',d:'7 déc. 2026 · 11 h 55',t:[['n','3 thèmes au choix','Réglages ⚙ → Thème : Néon rétro (l’actuel, par défaut), Synthwave (dégradé coucher de soleil, titres façon affiche de jeu) ou Clair net (fond clair, touches pastel). Chaque profil garde le sien.']]},
{v:'2.5',n:'Profils et moins d’infos à l’écran',d:'6 déc. 2026 · 15 h 40',t:[['n','Plusieurs profils','Réglages ⚙ → Profils : j’ajoute un profil (prénom, couleur), chacun avec ses propres données. L’appli s’ouvre toujours sur le profil par défaut ★. Avec 2 profils ou plus, une pastille en haut permet de changer.'],['a','Ma semaine en bref','Le dimanche et le lundi, une seule carte : objectifs, séances, nuits, mental, assiette, et une seule priorité pour la semaine suivante. Le reste se déplie.'],['a','Une note du jour','« Ma note du jour » est la seule note mise en avant ; je touche pour voir le détail. Les tuiles disent simplement Bien, Correct ou À revoir.'],['a','Détails repliés','Nuit et mental : la note d’abord, le détail et les 7 derniers jours se déplient.'],['n','Partager mon récap du mois','Bouton « Partager l’image », avec mes nuits et mon assiette du mois sur l’image.']]},
{v:'2.4',n:'Retour sans quitter',d:'6 déc. 2026 · 15 h 35',t:[['c','Le bouton retour ne ferme plus l’appli','Sur l’accueil, le retour du téléphone affiche seulement un rappel. Pour quitter, je passe par le bouton accueil du téléphone. Avant, Chrome ignorait parfois ma protection et l’appli se fermait d’un coup.']]},
{v:'2.3',n:'Produit habituel et vérification',d:'6 déc. 2026 · 15 h 20',t:[['n','Mon produit habituel','Dans la liste de courses, le bouton ⋯ d’un ingrédient propose les produits que j’ai déjà scannés qui lui ressemblent. J’en choisis un : il s’affiche sous l’ingrédient et dans la liste copiée.'],['a','Vérification complète','Tous les écrans ont été repassés avant la première vraie semaine.']]},
 {v:'2.2',n:'Bilan, suggestions et contaminants',d:'6 déc. 2026 · 13 h 45',t:[['n','Mon bilan de la semaine','En tête de Ma semaine alimentaire : ce qui manque ou déborde (fibres, protéines, poisson gras, vitamines et minéraux, charcuterie, viande rouge, sel, contaminants), en tenant compte des repas prévus dans mes menus et des séances prévues.'],['n','Propositions pour rééquilibrer','Des ingrédients seuls avec la raison, puis des repas parmi mes recettes, sans proposer ce qui aggraverait un excès.'],['n','En un seul changement','Sous la note d’un repas, d’une recette ou d’un menu : le changement qui fait gagner le plus de points (sans nitrite, bio, origine France, moins de sel, cuisson, contenant, ingrédient en plus…). « Appliquer », sur le repas ou aussi sur la recette, et « + courses ».'],['n','Indice contaminants','Cadmium, mercure, plomb et acrylamide comparés à ma dose tolérable : 8 points dans la note du repas, 10 points dans la note de la semaine, étiquette faible, moyen ou élevé à l’ajout d’un aliment, avec une alternative moins chargée.'],['a','Notes complètes','Les notes ne sont plus recalculées sur 92 ou 40 points : tous les critères comptent.'],['a','Fiche Comprendre « Contaminants »','Doses, aliments les plus chargés, limites des teneurs moyennes.']]},
 {v:'2.1',n:'Menus et liste de courses',d:'6 déc. 2026 · 13 h 35',t:[['n','Mes menus de la semaine','Planification → Mon alimentation : 7 jours × 4 repas, avec mes recettes (variante, portions) ou des aliments. Calories, protéines et note prévues par jour et pour la semaine.'],['n','Cuisiner une recette','Je prépare plusieurs portions un jour et je les répartis sur mes repas ; alerte si une portion dépasse la durée de conservation.'],['n','J’ai mangé ça','Un tap copie un repas prévu dans ma journée, modifiable ensuite. Aussi sur la carte Mon alimentation.'],['n','Ma liste de courses','Faite à partir de mes menus (semaine entière ou jours restants), rangée par rayons, avec des quantités d’achat lisibles et les grammes exacts.'],['n','Mon placard et J’en ai déjà','Les produits toujours chez moi sortent de la liste ; une case pour ceux que j’ai déjà cette fois.'],['n','Cocher en magasin, copier la liste','Les coches restent, même hors ligne. Ajout d’une ligne à la main et copie en texte.'],['n','Nombre de personnes','Par repas, pour les courses seulement : ma note n’en tient pas compte.'],['a','Reprendre la semaine dernière','Copie les menus de la semaine précédente.']]},
 {v:'2.0',n:'Navigation et jours passés',d:'6 déc. 2026 · 13 h 30',t:[['n','Changer de jour sur Ma semaine','Flèches ‹ › autour de la date : tout ce que je saisis s’applique au jour affiché. Un bandeau orange et « Revenir à aujourd’hui » évitent de se tromper.'],['n','Glisser pour changer d’onglet','Un grand geste à gauche ou à droite passe de Semaine à Rangs, Planification et Stats.'],['n','Glisser pour changer de mois','Dans le calendrier.'],['n','Retour du téléphone','Il revient en arrière dans l’appli et demande confirmation avant de quitter.'],['n','Reprise là où j’étais','Si l’appli se ferme, elle rouvre le même onglet et la même fenêtre.'],['n','Nouveaux sports','Padel, tennis de table, rugby, arts martiaux et d’autres, chacun avec son icône ; le ski est retiré.'],['a','Calendrier plus lisible','Les points des sports restent visibles même sur un jour très chargé.'],['a','Icônes dans les Stats','Chaque section a son icône.'],['a','Exercice rapide','Point orange, 2 récents, puis les muscles en mosaïque et « Créer un nouvel exercice ».'],['a','Fin du choix de date dans les fenêtres','Remplacé par le changement de jour sur Ma semaine.']]},
 {v:'1.9',n:'Caméra sur demande',d:'5 déc. 2026 · 18 h 10',t:[['a','La caméra ne s’ouvre plus toute seule','L’écran de scan propose d’abord des boutons ; la caméra ne démarre que si je touche « Ouvrir la caméra ».'],['a','Boutons rangés','Ouvrir la caméra, prendre une photo, choisir une photo, taper le code, puis le diagnostic en bas.'],['n','Fermer la caméra','Bouton pour l’arrêter sans quitter l’écran.']]},
 {v:'1.8',n:'Nouveautés plus lisibles',d:'5 déc. 2026 · 15 h 40',t:[['a','Écran des mises à jour repensé','Changements rangés par couleur : nouveautés en vert, améliorations en bleu, corrections en orange.'],['a','En-tête compact','Numéro, nom, date et heure de la version bien visibles ; plus d’icône coupée.'],['a','Versions précédentes rangées','Chaque ancienne version se déplie d’un tap.']]},
 {v:'1.7',n:'Produit inconnu',d:'5 déc. 2026 · 15 h 45',t:[['c','Fin du faux « Pas de réseau »','Un produit absent d’Open Food Facts est maintenant signalé « Produit inconnu », avec le bouton pour le créer.'],['n','Bouton « Réessayer »','Si Open Food Facts ne répond vraiment pas.']]},
 {v:'1.6',n:'Diagnostic caméra',d:'5 déc. 2026 · 15 h 30',t:[['n','Diagnostic caméra','Indique ce qui bloque la caméra (autorisation, navigateur, test d’ouverture), avec un bouton pour le copier.'],['n','Choisir une photo déjà prise','Lit le code-barres sur une photo de la galerie, sans autorisation caméra.']]},
 {v:'1.5',n:'Aide caméra',d:'5 déc. 2026 · 15 h 08',t:[['c','Message « caméra refusée » corrigé','L’autorisation se règle dans Chrome, pas dans l’appli ; la marche à suivre complète est affichée.']]},
 {v:'1.4',n:'Scan par photo',d:'5 déc. 2026 · 14 h 25',t:[['n','Prendre une photo du code-barres','Passe par l’appareil photo du téléphone quand la caméra en direct ne s’ouvre pas.'],['n','Lecteur de codes-barres intégré','Utilisé quand le téléphone n’a pas le sien.'],['a','Erreurs caméra détaillées','Avec la marche à suivre et « Relancer la caméra ».'],['n','Numéro de version, date et heure','Affichés à chaque mise à jour.']]},
 {v:'1.3',n:'Nutrition étape 2',d:'5 déc. 2026 · 13 h 04',t:[['n','Scan des codes-barres','Valeurs, ingrédients, additifs, NOVA et Nutri-Score depuis Open Food Facts, gardés ensuite sur le téléphone.'],['n','Fiche produit','Niveau de chaque additif, marqueurs d’ultra-transformation, nitrites cachés.'],['n','Rappels sanitaires','Vérification RappelConso à chaque scan et une fois par jour pour mes produits.'],['n','Fiches « Comprendre »','Une fiche par critère de la note (ⓘ).']]},
 {v:'1.2',n:'Écran des nouveautés',d:'5 déc. 2026 · 12 h 55',t:[['n','Écran « Mise à jour installée »','Retrouvable dans ⚙ Réglages → Nouveautés.']]},
 {v:'1.1',n:'Vitamines et minéraux',d:'5 déc. 2026 · 12 h 33',t:[['n','Ce qui manque ou déborde','Dans Ma semaine alimentaire, avec une fiche par vitamine ou minéral.'],['c','Vitamine E et folates','Ils s’affichaient à tort presque à zéro.']]},
 {v:'1.0',n:'Nutrition étape 1',d:'4 déc. 2026 · 15 h 24',t:[['n','Carte Mon alimentation','Recherche Ciqual hors ligne, recettes, objectif et calories, note sur 100.']]}];
const NTY={n:['Nouveautés','#35e08a'],a:['Améliorations','#7fd8ff'],c:['Corrections','#ff9a3c']};
function nSeen(){try{return localStorage.getItem('pp.news')}catch(e){return null}}
function nSeenSet(){try{localStorage.setItem('pp.news',APP_VER)}catch(e){}}
const NOLDV={'2026-12-04.1':'1.0','2026-12-05.1':'1.1','2026-12-05.2':'1.2','2026-12-05.3':'1.3'};
const nVerOrd=v=>(v=NOLDV[v]||v,/^\d/.test(v||'')&&!/^20/.test(v)?v.split('.').map(Number).reduce((a,x)=>a*100+x,0):0);
const nItems=t=>t.map(x=>Array.isArray(x)?x:['n',x,'']);
function nNewsGroups(list){const all=list.flatMap(n=>nItems(n.t));return ['n','a','c'].map(ty=>{const it=all.filter(x=>x[0]===ty);if(!it.length)return '';const [l,c]=NTY[ty];
 return `<div style="margin-top:14px"><div style="display:flex;align-items:center;gap:8px;font:700 13px/1 Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:${c}"><span style="width:8px;height:8px;border-radius:50%;background:${c};box-shadow:0 0 8px ${c}"></span>${l} · ${it.length}</div>
 ${it.map(x=>`<div style="margin-top:8px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.04);border-left:3px solid ${c}"><div style="font-weight:600">${esc(x[1])}</div>${x[2]?`<div class="tiny" style="margin-top:2px">${esc(x[2])}</div>`:''}</div>`).join('')}</div>`}).join('')}
function nVerChips(n){const c={n:0,a:0,c:0};nItems(n.t).forEach(x=>c[x[0]]++);return ['n','a','c'].filter(k=>c[k]).map(k=>`<span style="display:inline-block;min-width:22px;padding:1px 7px;border-radius:9px;font-size:12px;font-weight:700;color:#0a0814;background:${NTY[k][1]};text-align:center">${c[k]}</span>`).join(' ')}
function shNews(){const cur=NEWS[0],seen=FORM.prev;const since=seen?NEWS.filter(n=>nVerOrd(n.v)>nVerOrd(seen)):[cur];const list=since.length?since:[cur];const rest=NEWS.filter(n=>!list.includes(n));
 return `<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,rgba(53,224,138,.14),rgba(127,216,255,.08));border:1px solid rgba(53,224,138,.35);margin-top:4px">
 <div style="flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(53,224,138,.18);color:#35e08a"><svg viewBox="0 0 24 24" style="width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
 <div style="min-width:0"><div class="tiny" style="color:#35e08a;font-weight:600">Mise à jour installée</div><div style="font:700 22px/1.15 'Barlow Condensed',sans-serif">Version ${cur.v} · ${esc(cur.n)}</div><div class="tiny">${cur.d}</div></div></div>
 ${list.length>1?`<p class="tiny" style="margin:10px 0 0">Depuis ma dernière ouverture : ${list.length} versions (${list.map(n=>n.v).join(', ')}).</p>`:''}
 ${nNewsGroups(list)}
 ${rest.length?`<div class="h3" style="margin-top:18px">Versions précédentes</div>${rest.map(n=>`<details class="nudet"><summary><b>${n.v}</b> · ${esc(n.n)} <span class="tiny">${n.d}</span> ${nVerChips(n)}</summary>${nNewsGroups([n])}</details>`).join('')}`:''}
 <button class="btn pri wide" style="margin-top:18px" data-a="newsOk">C’est noté</button>`}
function newsCheck(){const s=nSeen();if(!S.core.onb){nSeenSet();return}if(s!==APP_VER){FORM={prev:s};sheet(shNews)}}
Object.assign(A,{newsOk:()=>{nSeenSet();closeSheet()},newsAll:()=>{drawSheet()},newsOpen:()=>{FORM={prev:null};sheet(shNews)}});

/* ---------- démarrage ---------- */
function boot(){if(READY)return;migrate();EX=EXM();rollWeek();READY=true;render();histTrap();if(!S.core.onb){FORM={st:0};sheet(shOnb);nSeenSet()}else{restoreSpot();newsCheck();setTimeout(()=>{try{clHash()}catch(e){}},350)}setTimeout(nRecallDaily,4000);if(window.claude&&window.claude.use){window.claude.use('sample').then(x=>{SMP=x||null}).catch(()=>{});window.claude.use('downloads').then(x=>{DLS=x||null}).catch(()=>{})}if(LIVE){clearInterval(liveI);liveI=setInterval(tickLive,1000)}}

/* ---------- 3.4 : minuteurs (Tabata, EMOM, AMRAP, For time) et séance automatique ---------- */
const WFMT={sets:['Séries × reps','Séries guidées, repos automatique'],tabata:['Tabata','20 s effort · 10 s repos · 8 tours'],emom:['EMOM','Mes reps chaque minute'],amrap:['AMRAP','Le plus de tours possible'],fortime:['For time','Finir le plus vite possible']};
let WD=null,WR=null,WRI=null,WAC=null,WWAKE=null,WA=null;
const wvib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function wBeep(f,d){try{if(!WAC)WAC=new (window.AudioContext||window.webkitAudioContext)();if(WAC.state==='suspended')WAC.resume();const t=WAC.currentTime,o=WAC.createOscillator(),g=WAC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.4,t+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(WAC.destination);o.start(t);o.stop(t+d+0.05)}catch(e){}}
function wDefBlock(fmt){return fmt==='tabata'?{fmt,work:20,rest:10,rounds:8,exos:[]}:fmt==='emom'?{fmt,min:12,exos:[]}:fmt==='amrap'?{fmt,min:15,exos:[]}:fmt==='fortime'?{fmt,rounds:4,cap:20,exos:[]}:{fmt:'sets',sets:3,rest:90,exos:[]}}
function wIsSec(id,lv){const e=EX[id];return !!e&&(e.kind==='t'||(e.kind==='L'&&lvUnit(e.lf,lv||lvlOf(e.lf))==='s'))}
function wMax(id){const e=EX[id],c=(S.core.cal||{})[id];if(!e)return 10;
 if(e.kind==='L'){const L=lvlOf(e.lf);if(c&&c[L])return c[L];return lvUnit(e.lf,L)==='s'?40:12}
 if(e.kind==='t')return c&&c.max?c.max:40;if(e.kind==='p')return c&&c.max?c.max:15;return 12}
function wKg(id,reps){const e=EX[id];if(!e||e.kind!=='c')return 0;const m=(S.core.max||{})[id];let kg=m?m.v*(37-Math.min(reps+2,12))/36:((S.core.last[id]&&S.core.last[id].kg)||defKg(e));const st=e.eq==='haltere'||e.eq==='kb'?1:2.5;kg=Math.max(st,Math.round(kg/st)*st);if(e.eq==='haltere')kg=Math.min(kg,HMAX);return kg}
function wExo(id,fmt,it){const e=EX[id],lv=e.kind==='L'?lvlOf(e.lf):undefined,sec=wIsSec(id,lv),mx=wMax(id),I=it||'normale';let reps;
 if(fmt==='tabata')reps=0;
 else if(fmt==='sets')reps=e.kind==='c'?{douce:12,normale:10,intense:6}[I]:Math.max(sec?10:3,Math.round(mx*{douce:.5,normale:.65,intense:.8}[I]));
 else reps=e.kind==='c'?{douce:10,normale:8,intense:6}[I]:Math.max(sec?10:2,Math.round(mx*(fmt==='emom'?.4:.45)));
 if(sec&&reps)reps=Math.max(10,Math.round(reps/5)*5);
 return {ex:id,reps,sec,kg:e.kind==='c'?wKg(id,reps||8):0,lv}}
function wLate(){const w=W();const l=S.core.missions.muscu.filter(isG).map(m=>[m.id.slice(2),(w.targets[m.id]||0)-(w.progress[m.id]||0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);return l.length?l:['pecs','dos','jambes']}
function wPool(g,fmt){const ids=[];for(let i=0;i<nSlots(g);i++)ids.push(slotX(g,i).id);grpEx(g).forEach(e=>ids.push(e.id));
 const known=new Set(ids.slice(0,nSlots(g)));
 return [...new Set(ids)].filter(id=>{const e=EX[id];if(!e||!avail(id))return false;if(!known.has(id)&&e.k>=1.6&&!(S.core.cal||{})[id])return false;
  if(fmt!=='sets'&&fmt!=='emom'&&['barre','machine','poulie'].includes(e.eq))return false;if(e.kind==='t'&&(fmt==='amrap'||fmt==='fortime'))return false;return true})}
function wGen(o){const gs=o.gs&&o.gs.length?o.gs:wLate(),T=o.min||20,I=o.it||'normale';let fmt=o.fmt||'auto';
 if(fmt==='auto')fmt=T<=12?'tabata':I==='douce'?'sets':I==='intense'?(T<=25?'amrap':'fortime'):(T<=25?'emom':'sets');
 const pick=(n,f)=>{const pools=gs.map(g=>wPool(g,f)),out=[];for(let k=0;out.length<n&&k<80;k++){const pl=pools[k%pools.length];const id=pl.find(x=>!out.includes(x));if(id)out.push(id);if(pools.every(pp=>pp.every(x=>out.includes(x))))break}return out};
 const mk=(f,min,ids)=>{const b=wDefBlock(f);let n;
  if(f==='tabata')n=clamp(gs.length*2,2,4);else if(f==='emom'){b.min=Math.max(4,Math.round(min));n=clamp(Math.round(min/4),2,4)}
  else if(f==='amrap'){b.min=Math.max(4,Math.round(min));n=clamp(gs.length+2,3,5)}
  else if(f==='fortime'){b.cap=Math.max(5,Math.round(min));b.rounds=clamp(Math.round(min/5),2,6);n=clamp(gs.length+1,3,4)}
  else{b.rest={douce:60,normale:90,intense:120}[I];n=clamp(Math.round(min/7),2,8)}
  b.exos=(ids||pick(n,f)).map(id=>wExo(id,f,I));return b};
 let blocks;
 if(o.mix&&T>=15){const fin=T>=30?8:4;blocks=[mk('sets',T-fin-1),T>=30?mk('amrap',fin):mk('tabata',4)]}
 else if(fmt==='tabata'){const n=Math.max(1,Math.floor((T+1)/5)),all=pick(clamp(n*2,2,8),'tabata');blocks=Array.from({length:n},(_,i)=>{const ids=all.length>2?[all[(2*i)%all.length],all[(2*i+1)%all.length]]:all;return mk('tabata',4,[...new Set(ids)])})}
 else blocks=[mk(fmt,T)];
 return {name:'',auto:1,blocks:blocks.filter(b=>b.exos.length)}}
function wDur(w){let t=0;w.blocks.forEach((b,i)=>{if(i)t+=60;t+=b.fmt==='tabata'?b.rounds*(b.work+b.rest)-b.rest:b.fmt==='emom'?b.min*60:b.fmt==='amrap'?b.min*60:b.fmt==='fortime'?b.cap*60:b.exos.length*b.sets*40+(b.exos.length*b.sets-1)*b.rest});return Math.round(t/60)}
function wLabel(w){const f=[...new Set(w.blocks.map(b=>b.fmt))];return f.map(x=>{const b=w.blocks.find(z=>z.fmt===x);return WFMT[x][0]+(x==='emom'||x==='amrap'?' '+b.min+' min':'')}).join(' + ')}
function wExName(x){const e=EX[x.ex]||{n:'Exercice'};return e.kind==='L'?lvName(e.lf,x.lv||lvlOf(e.lf)):e.n}
function wTgt(b,x){if(b.fmt==='tabata')return b.work+' s à fond';return (x.sec?x.reps+' s':x.reps+' reps')+(x.kg?' · '+fr(x.kg,1)+' kg':'')}
function wodTiles(){return `<div class="wodt"><button class="mzt big wauto" data-a="wAuto"><svg viewBox="0 0 24 24" class="mzi"><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/></svg><b>Séance automatique</b><small>Muscles, matériel, temps : je m’occupe du reste</small></button><div class="chips wfm">${Object.keys(WFMT).map(f=>`<button class="chip" data-a="wNew" data-f="${f}">${WFMT[f][0]}</button>`).join('')}</div></div>`}
function shWodHome(){return `<h2>Séance minutée ou automatique</h2><p class="muted" style="margin:0 0 10px">Je règle une fois, je lance, et le minuteur s’occupe de tout.</p>${wodTiles()}<div class="list" style="margin-top:12px">${Object.keys(WFMT).map(f=>`<button class="li" data-a="wNew" data-f="${f}"><span class="grow"><b>${WFMT[f][0]}</b><small>${WFMT[f][1]}</small></span><span class="chev">›</span></button>`).join('')}</div>`}
function shWodAuto(){const a=WA,gs=Object.keys(GROUPS);const ch=(k,v,l,on)=>`<button class="chip ${on?'on':''}" data-a="wA" data-k="${k}" data-v="${v}">${l}</button>`;
 return `<h2>Séance automatique</h2><div class="h3">Muscles à cibler</div><div class="chips">${gs.map(g=>ch('gs',g,esc(GROUPS[g]),a.gs.includes(g))).join('')}</div><p class="tiny" style="margin:4px 0 0">${a.gs.length?'':'Rien de choisi : je prends les muscles en retard cette semaine.'}</p>
 <div class="h3">Matériel</div>${dayEqBar(a.gs.length?a.gs:wLate())}${dayEqOn()?'':'<p class="tiny" style="margin:4px 0 0">Sans choix de lieu, je prends tout mon matériel.</p>'}
 <div class="h3">Temps disponible</div><div class="chips">${[10,15,20,30,45,60].map(m=>ch('min',m,m+' min',a.min===m)).join('')}</div>
 <div class="h3">Intensité</div><div class="chips">${[['douce','Douce'],['normale','Normale'],['intense','Intense']].map(([k,l])=>ch('it',k,l,a.it===k)).join('')}</div>
 <div class="h3">Format</div><div class="chips">${ch('fmt','auto','Au choix de l’appli',a.fmt==='auto')}${Object.keys(WFMT).map(f=>ch('fmt',f,WFMT[f][0],a.fmt===f)).join('')}</div>
 <button class="chip ${a.mix?'on':''}" style="margin-top:10px" data-a="wA" data-k="mix" data-v="1">${a.mix?'✓ ':''}Mélanger les formats (séries + finisher)</button>
 <button class="btn pri wide" style="margin-top:16px;--c:var(--mu)" data-a="wGo">Proposer ma séance</button>`}
function wStp(b,i,k,d,val,unit){return `<span class="wstp"><button data-a="wSt" data-b="${b}" data-i="${i}" data-k="${k}" data-d="${-d}" aria-label="moins">−</button><b>${val}${unit?'<small> '+unit+'</small>':''}</b><button data-a="wSt" data-b="${b}" data-i="${i}" data-k="${k}" data-d="${d}" aria-label="plus">+</button></span>`}
function shWodEdit(){const w=WD;if(!w)return '';
 let h=`<h2>${w.pid?esc(w.name||'Ma séance'):'Ma séance'}</h2><p class="muted" style="margin:0 0 6px">${esc(wLabel(w))} · environ ${wDur(w)} min</p>`;
 w.blocks.forEach((b,bi)=>{h+=`<section class="wblk"><div class="between"><b class="wbt">${w.blocks.length>1?'Bloc '+(bi+1)+' · ':''}${WFMT[b.fmt][0]}</b>${w.blocks.length>1?`<button class="btn sm ghost" data-a="wBlkDel" data-b="${bi}" aria-label="Supprimer le bloc">✕</button>`:''}</div><div class="wpar">`;
  if(b.fmt==='tabata')h+=`<span>Effort ${wStp(bi,-1,'work',5,b.work,'s')}</span><span>Repos ${wStp(bi,-1,'rest',5,b.rest,'s')}</span><span>Tours ${wStp(bi,-1,'rounds',1,b.rounds)}</span>`;
  else if(b.fmt==='emom'||b.fmt==='amrap')h+=`<span>Durée ${wStp(bi,-1,'min',1,b.min,'min')}</span>`;
  else if(b.fmt==='fortime')h+=`<span>Tours ${wStp(bi,-1,'rounds',1,b.rounds)}</span><span>Limite ${wStp(bi,-1,'cap',1,b.cap,'min')}</span>`;
  else h+=`<span>Séries ${wStp(bi,-1,'sets',1,b.sets)}</span><span>Repos ${wStp(bi,-1,'rest',15,b.rest,'s')}</span>`;
  h+=`</div>`;
  b.exos.forEach((x,i)=>{h+=`<div class="wex1"><span class="thumb">${figSVG(x.ex,'thumb',x.lv)}</span><span class="grow"><b>${esc(wExName(x))}</b><span class="wpar">${b.fmt==='tabata'?`<span class="tiny">${b.work} s à fond</span>`:wStp(bi,i,'reps',x.sec?5:1,x.reps,x.sec?'s':'reps')}${x.kg?wStp(bi,i,'kg',EX[x.ex]&&EX[x.ex].eq==='haltere'?1:2.5,fr(x.kg,1),'kg'):''}</span></span><span class="wexb"><button class="btn sm ghost" data-a="wSwap" data-b="${bi}" data-i="${i}">Changer</button><button class="btn sm ghost" data-a="wDel" data-b="${bi}" data-i="${i}" aria-label="Retirer">✕</button></span></div>`});
  h+=`<button class="btn sm wide" style="margin-top:8px" data-a="wAdd" data-b="${bi}">+ Ajouter un exercice</button></section>`});
 h+=`<div class="h3">Ajouter un bloc</div><div class="chips">${Object.keys(WFMT).map(f=>`<button class="chip" data-a="wBlkAdd" data-f="${f}">+ ${WFMT[f][0]}</button>`).join('')}</div>`;
 h+=`<button class="btn pri wide wplay" data-a="wPlay">▶ Lancer</button>${w.auto?'<button class="btn wide" style="margin-top:8px" data-a="wGo">↻ Une autre proposition</button>':''}
 <div class="h3">Garder cette séance</div><input placeholder="Nom (ex. Finisher pecs maison)" value="${esc(FORM.wname||w.name||'')}" data-in="form" data-f="wname"><button class="btn wide" style="margin-top:8px" data-a="wProg">${w.pid?'Mettre à jour dans mes programmes':'Enregistrer dans mes programmes'}</button><p class="tiny">Elle apparaît ensuite dans Planification et dans Mes programmes.</p>`;
 return h}
function wSegs(w){const out=[{k:'prep',d:10,bi:0}];w.blocks.forEach((b,bi)=>{if(bi)out.push({k:'trans',d:60,bi});const E=b.exos;if(!E.length)return;
 if(b.fmt==='tabata'){for(let r=0;r<b.rounds;r++){out.push({k:'work',d:b.work,bi,xi:r%E.length,r});if(r<b.rounds-1&&b.rest>0)out.push({k:'rest',d:b.rest,bi,xi:(r+1)%E.length,r})}}
 else if(b.fmt==='emom'){for(let m=0;m<b.min;m++)out.push({k:'emom',d:60,bi,xi:m%E.length,r:m})}
 else if(b.fmt==='amrap')out.push({k:'amrap',d:b.min*60,bi});
 else if(b.fmt==='fortime')out.push({k:'fortime',d:b.cap*60,bi});
 else E.forEach((x,i)=>{for(let st=0;st<b.sets;st++){out.push({k:'set',d:0,bi,xi:i,r:st});const last=i===E.length-1&&st===b.sets-1;if(!last&&b.rest>0)out.push({k:'rest',d:b.rest,bi,xi:st<b.sets-1?i:i+1,r:st})}})});
 return out}
function wPlayStart(){if(!WD||!WD.blocks.some(b=>b.exos.length)){toast('Ajoute au moins un exercice');return}
 WR={w:JSON.parse(JSON.stringify(WD)),segs:null,si:0,acc:0,run:Date.now(),paused:false,t0:Date.now(),done:[],rounds:{},ft:{},lb:''};WR.segs=wSegs(WR.w);
 wBeep(262,.15);closeSheet();try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>{WWAKE=l}).catch(()=>{})}catch(e){}
 wDraw();clearInterval(WRI);WRI=setInterval(wTick,200)}
function wEl(){return WR?(WR.acc+(WR.paused?0:Date.now()-WR.run))/1000:0}
function wTick(){if(!WR||WR.paused)return;for(let g=0;g<200;g++){const sg=WR.segs[WR.si];if(!sg)return;const el=wEl();
  if(sg.k==='set')break;if(sg.k==='fortime'){if(el>=sg.d){wNext(g>0);continue}break}
  const left=sg.d-el,c=Math.ceil(left);if(left>0){if(c<=3&&c>=1&&WR.lb!==c+'-'+WR.si){WR.lb=c+'-'+WR.si;if(g===0)wBeep(330,.12)}break}
  wNext(g>0);if(!WR)return}
 wShowT()}
function wShowT(){if(!WR)return;const sg=WR.segs[WR.si];if(!sg)return;const el=wEl();let disp,pct;
 if(sg.k==='set'){disp=fmtDur(Math.floor(el));pct=0}else if(sg.k==='fortime'){disp=fmtDur(Math.floor(el));pct=el/sg.d}else{const left=Math.max(0,sg.d-el);disp=fmtDur(Math.ceil(left));pct=1-left/sg.d}
 const t=$('#wodT');if(t)t.textContent=disp;const b=$('#wodB');if(b)b.style.width=clamp(pct*100,0,100)+'%'}
function wNext(silent){if(!WR)return;const sg=WR.segs[WR.si];
 if(sg&&['work','emom','set'].includes(sg.k))WR.done.push({bi:sg.bi,xi:sg.xi});
 if(sg&&sg.k==='fortime'){WR.ft[sg.bi]=Math.round(wEl())}
 WR.si++;WR.acc=0;WR.run=Date.now();WR.stopArm=false;const n=WR.segs[WR.si];
 if(!n){wBeep(196,.7);wvib([300,150,300]);wFinish();return}
 if(!silent){if(n.k==='rest'||n.k==='trans'){wBeep(262,.4);wvib([120])}else{wBeep(220,.5);wvib([250])}}
 wDraw()}
function wDraw(){const el=$('#wod');if(!el)return;if(!WR){el.classList.remove('on');el.innerHTML='';document.body.classList.remove('wodon');return}
 el.classList.add('on');document.body.classList.add('wodon');const sg=WR.segs[WR.si];if(!sg)return;const b=WR.w.blocks[sg.bi],nb=WR.w.blocks.length;
 const nextWork=()=>{for(let j=WR.si+1;j<WR.segs.length;j++){const z=WR.segs[j];if(z.xi!=null&&z.k!=='rest')return z;if(z.k==='amrap'||z.k==='fortime')return z}return null};
 const PH={prep:['Prépare-toi','#ffd36b'],trans:['Bloc suivant','#7fd8ff'],work:['Effort','#ff8a1e'],rest:['Repos','#7fd8ff'],emom:['Minute '+(sg.r+1)+' / '+(b&&b.min),'#ff8a1e'],amrap:['AMRAP · '+(b&&b.min)+' min','#ff8a1e'],fortime:['For time · '+(b&&b.rounds)+' tours','#ff8a1e'],set:['Série '+(sg.r+1)+' / '+(b&&b.sets),'#ff8a1e']}[sg.k];
 const exH=(bb,x,lab)=>`<div class="wfig">${figSVG(x.ex,'big',x.lv)}</div><b class="wname">${esc(wExName(x))}</b><span class="wtgt">${lab}</span>`;
 const circ=bb=>`<ul class="wcirc">${bb.exos.map(x=>`<li><span class="thumb">${figSVG(x.ex,'thumb',x.lv)}</span><span><b>${esc(wExName(x))}</b><small>${wTgt(bb,x)}</small></span></li>`).join('')}</ul><div class="wrnd">Tours : <b id="wodR">${WR.rounds[sg.bi]||0}</b>${sg.k==='fortime'?' / '+bb.rounds:''}</div>`;
 let main='';
 if(sg.k==='prep'||sg.k==='trans'){const n=nextWork();if(n&&n.xi!=null){const bb=WR.w.blocks[n.bi];main=`<p class="wnext">On commence par</p>`+exH(bb,bb.exos[n.xi],wTgt(bb,bb.exos[n.xi]))}else if(n){main=`<p class="wnext">On commence par</p>`+circ(WR.w.blocks[n.bi])}}
 else if(sg.k==='rest'){const bb=b,x=bb.exos[sg.xi];main=`<p class="wnext">Ensuite</p>`+(x?exH(bb,x,wTgt(bb,x)):'')}
 else if(sg.k==='amrap'||sg.k==='fortime')main=circ(b);
 else{const x=b.exos[sg.xi];main=exH(b,x,wTgt(b,x))}
 let act='';
 if(sg.k==='set')act=`<button class="btn pri wbig" data-a="wNext">Série faite</button>`;
 else if(sg.k==='amrap')act=`<button class="btn wsm" data-a="wRnd" data-d="-1" aria-label="Retirer un tour">−1</button><button class="btn pri wbig" data-a="wRnd" data-d="1">+1 tour</button>`;
 else if(sg.k==='fortime')act=`<button class="btn wsm" data-a="wRnd" data-d="1">Tour fini</button><button class="btn pri wbig" data-a="wNext">Terminé</button>`;
 else act=`<button class="btn wsm" data-a="wNext">Passer</button>`;
 el.innerHTML=`<div class="wtop"><span>${b?WFMT[b.fmt][0]+(nb>1?' · bloc '+(sg.bi+1)+'/'+nb:''):''}${(sg.k==='work'||sg.k==='rest')&&b?' · tour '+(sg.r+1)+'/'+b.rounds:''}</span><button class="wstop${WR.stopArm?' arm':''}" data-a="wStop">${WR.stopArm?'Toucher encore pour arrêter':'Arrêt'}</button></div>
 <div class="wph" style="--c:${PH[1]}">${PH[0]}${WR.paused?' · en pause':''}</div><div class="wtime" id="wodT">0:00</div><div class="wbar" style="--c:${PH[1]}"><i id="wodB"></i></div>
 <div class="wmain">${main}</div><div class="wbtns"><button class="btn wsm" data-a="wPause">${WR.paused?'▶ Reprendre':'❚❚ Pause'}</button>${act}</div>`;
 wShowT()}
function wFinish(){clearInterval(WRI);WRI=null;try{WWAKE&&WWAKE.release()}catch(e){}WWAKE=null;const R=WR;WR=null;wDraw();if(!R)return;
 const rows=[],add=(b,x,reps,fmt)=>{let r=rows.find(z=>z.ex===x.ex&&z.kg===x.kg&&z.lv===x.lv&&z.fmt===fmt);if(!r){r={ex:x.ex,kg:x.kg||0,lv:x.lv,sec:x.sec||b.fmt==='tabata'&&wIsSec(x.ex,x.lv),fmt,sets:[]};rows.push(r)}r.sets.push(reps)};
 R.done.forEach(d=>{const b=R.w.blocks[d.bi],x=b&&b.exos[d.xi];if(!x)return;const reps=b.fmt==='tabata'?(wIsSec(x.ex,x.lv)?b.work:Math.max(1,Math.round(b.work/2.5))):x.reps;add(b,x,reps,b.fmt)});
 const score=[];R.w.blocks.forEach((b,bi)=>{if(b.fmt==='amrap'){const n=R.rounds[bi]||0;score.push('AMRAP '+n+' tour'+(n>1?'s':''));for(let k=0;k<n;k++)b.exos.forEach(x=>add(b,x,x.reps,'amrap'))}
  if(b.fmt==='fortime'){const fin=R.ft[bi]!=null&&R.ft[bi]<b.cap*60;let n=R.rounds[bi]||0;if(fin)n=Math.max(n,b.rounds);score.push(fin?'For time en '+fmtDur(R.ft[bi]):'For time : limite atteinte, '+n+' tour'+(n>1?'s':''));for(let k=0;k<n;k++)b.exos.forEach(x=>add(b,x,x.reps,'fortime'))}});
 rows.forEach(r=>r.tot=r.sets.reduce((a,v)=>a+v,0));
 FORM={res:{w:R.w,rows,score,dur:Math.max(1,Math.round((Date.now()-R.t0)/60000)),t0:R.t0},rpe:null,keep:false,wname:R.w.name||''};FULLNEXT=true;sheet(shWodEnd)}
function shWodEnd(){const f=FORM,R=f.res;if(!R)return '';const lbl=wLabel(R.w);
 return `<h2>Séance terminée</h2><p class="muted" style="margin:0 0 4px">${esc(lbl)} · ${R.dur} min</p>${R.score.map(x=>`<p class="wscore">${esc(x)}</p>`).join('')}
 <div class="h3">Ce que j’ai fait</div>${R.rows.length?R.rows.map((r,i)=>`<div class="wex1"><span class="thumb">${figSVG(r.ex,'thumb',r.lv)}</span><span class="grow"><b>${esc(wExName(r))}</b><small class="tiny">${r.sets.length} série${r.sets.length>1?'s':''}${r.kg?' · '+fr(r.kg,1)+' kg':''}${r.fmt==='tabata'&&!r.sec?' · estimé, à corriger si besoin':''}</small></span><span class="wstp"><button data-a="weT" data-i="${i}" data-d="${r.sec?-5:-1}" aria-label="moins">−</button><b>${r.tot}<small> ${r.sec?'s':'reps'}</small></b><button data-a="weT" data-i="${i}" data-d="${r.sec?5:1}" aria-label="plus">+</button></span></div>`).join(''):'<p class="empty">Rien de terminé.</p>'}
 <div class="h3">Mon ressenti (facultatif)</div><div class="chips">${[[6,'Facile'],[7,'Correct'],[8,'Dur'],[9,'Très dur'],[10,'À fond']].map(([v,l])=>`<button class="chip ${f.rpe===v?'on':''}" data-a="weRpe" data-v="${v}">${l}</button>`).join('')}</div>
 <button class="chip ${f.keep?'on':''}" style="margin-top:12px" data-a="weKeep">${f.keep?'✓ ':''}Ajouter à mes programmes (Planification)</button>${f.keep?`<input style="margin-top:8px" placeholder="Nom de la séance" value="${esc(f.wname||'')}" data-in="form" data-f="wname">`:''}
 <button class="btn pri wide" style="margin-top:16px;--c:var(--mu)" data-a="weSave">Enregistrer la séance</button><button class="btn wide ghost" style="margin-top:8px" data-a="weDrop">Ne pas enregistrer</button>`}
function wProgSave(w,name){const P=S.core.programs=S.core.programs||[];const cp=JSON.parse(JSON.stringify(w));delete cp.pid;cp.name=name;cp.auto=0;
 const exos=[];cp.blocks.forEach(b=>b.exos.forEach(x=>exos.push({ex:x.ex,sets:Array.from({length:b.fmt==='sets'?b.sets:1},()=>({kg:x.kg,lv:x.lv,reps:x.reps||10}))})));
 const ex=w.pid&&P.find(p=>p.id===w.pid);if(ex){ex.name=name;ex.exos=exos;ex.wod=cp}else P.push({id:uid(),name,exos,wod:cp});touch('core')}
function wOpenProg(p){WD=JSON.parse(JSON.stringify(p.wod));WD.pid=p.id;WD.name=p.name;FORM={wname:p.name};FULLNEXT=true;sheet(shWodEdit)}
Object.assign(A,{
 wHome:()=>{FORM={};sheet(shWodHome)},
 wAuto:()=>{WA=WA||{gs:[],min:20,it:'normale',fmt:'auto',mix:false};FORM={};sheet(shWodAuto)},
 wA:d=>{const a=WA;if(d.k==='gs'){const i=a.gs.indexOf(d.v);if(i>=0)a.gs.splice(i,1);else a.gs.push(d.v)}else if(d.k==='min')a.min=+d.v;else if(d.k==='mix')a.mix=!a.mix;else a[d.k]=d.v;drawSheet()},
 wGo:()=>{WD=wGen(WA||{gs:[],min:20,it:'normale',fmt:'auto'});if(!WD.blocks.length){toast('Aucun exercice possible avec ce matériel');return}FORM={wname:''};if(SH&&SH.r===shWodEdit){drawSheet();$('#sheet').scrollTop=0}else sheet(shWodEdit)},
 wNew:d=>{WD={name:'',blocks:[wDefBlock(d.f)]};FORM={wname:''};sheet(shWodEdit)},
 wSt:d=>{const b=WD.blocks[+d.b];if(!b)return;const o=+d.i>=0?b.exos[+d.i]:b;const k=d.k;const MIN={work:5,rest:0,rounds:1,min:1,cap:1,sets:1,reps:1,kg:0};o[k]=Math.max(MIN[k]||0,r1((+o[k]||0)+num(d.d)));drawSheet()},
 wDel:d=>{WD.blocks[+d.b].exos.splice(+d.i,1);drawSheet()},
 wBlkDel:d=>{WD.blocks.splice(+d.b,1);drawSheet()},
 wBlkAdd:d=>{WD.blocks.push(wDefBlock(d.f));drawSheet();const el=$('#sheet');el.scrollTop=el.scrollHeight},
 wAdd:d=>{const bi=+d.b,keep=FORM.wname;exPicker(id=>{const b=WD.blocks[bi];if(b)b.exos.push(wExo(id,b.fmt,(WA&&WA.it)||'normale'));FORM={wname:keep};FULLNEXT=true;sheet(shWodEdit)},'Ajouter un exercice')},
 wSwap:d=>{const bi=+d.b,i=+d.i,keep=FORM.wname,g=(EX[WD.blocks[bi].exos[i].ex]||{}).g;exPicker(id=>{const b=WD.blocks[bi];if(b)b.exos[i]=wExo(id,b.fmt,(WA&&WA.it)||'normale');FORM={wname:keep};FULLNEXT=true;sheet(shWodEdit)},'Changer d’exercice',g)},
 wProg:()=>{const n=(FORM.wname||WD.name||'').trim()||wLabel(WD);wProgSave(WD,n);WD.name=n;toast('Dans mes programmes : je peux la placer dans ma planification');drawSheet()},
 wPlay:()=>wPlayStart(),
 wPause:()=>{if(!WR)return;if(WR.paused){WR.run=Date.now();WR.paused=false}else{WR.acc+=Date.now()-WR.run;WR.paused=true}wDraw()},
 wNext:()=>wNext(false),
 wRnd:d=>{if(!WR)return;const sg=WR.segs[WR.si];if(!sg)return;const b=WR.w.blocks[sg.bi];WR.rounds[sg.bi]=Math.max(0,(WR.rounds[sg.bi]||0)+(+d.d));wvib(40);const r=$('#wodR');if(r)r.textContent=WR.rounds[sg.bi];if(sg.k==='fortime'&&WR.rounds[sg.bi]>=b.rounds)wNext(false)},
 wStop:()=>{if(!WR)return;if(!WR.stopArm){WR.stopArm=true;wDraw();setTimeout(()=>{if(WR&&WR.stopArm){WR.stopArm=false;wDraw()}},3000);return}const sg=WR.segs[WR.si];if(sg&&sg.k==='fortime')WR.ft[sg.bi]=1e9;wFinish()},
 weT:d=>{const r=FORM.res.rows[+d.i];r.tot=Math.max(0,r.tot+(+d.d));drawSheet()},
 weRpe:d=>{FORM.rpe=FORM.rpe===+d.v?null:+d.v;drawSheet()},
 weKeep:()=>{FORM.keep=!FORM.keep;drawSheet()},
 weDrop:()=>{closeSheet();toast('Séance non enregistrée')},
 weSave:()=>{const f=FORM,R=f.res,credits={},exos=[];
  R.rows.forEach(r=>{const e=EX[r.ex];if(!e||r.tot<=0)return;const n=Math.max(1,r.sets.length),base=Math.floor(r.tot/n);let rem=r.tot-base*n;
   const sets=Array.from({length:n},()=>{const reps=base+(rem>0?1:0);rem--;const z={kg:r.kg||0,lv:r.lv,reps,done:true,rpe:f.rpe||null};z.eq=setEq(e,z);return z}).filter(z=>z.reps>0);
   if(!sets.length)return;if(r.fmt==='sets'){const m0=(S.core.max||{})[r.ex],nm=nearRM(r.ex,sets,m0?{v:m0.v}:null);sets.forEach(z=>afterSet(r.ex,e,z));if(nm)setTimeout(()=>nearShow(nm),3400);if(e.kind==='c')S.core.last[r.ex]={kg:sets[sets.length-1].kg,reps:sets[sets.length-1].reps}}
   const k='g:'+e.g;credits[k]=r1((credits[k]||0)+sets.reduce((a,z)=>a+z.eq,0));exos.push({ex:r.ex,name:e.n,sets})});
  if(!exos.length){toast('Rien à enregistrer');return}
  const d=dstr(new Date(R.t0));saveSession({id:uid(),sport:'muscu',d,t:R.t0,dur:R.dur,lieu:(dayEqOn()||{}).lieu||S.core.lieu,exos,comment:R.score.join(' · '),rpe:f.rpe||null,wod:{label:wLabel(R.w),score:R.score.join(' · ')}},credits);
  if(f.keep)wProgSave(R.w,(f.wname||'').trim()||wLabel(R.w));touch('core');closeSheet();toast('Séance enregistrée'+(f.keep?' et ajoutée à mes programmes':''));render()}});
{const lv=A.liveNew;A.liveNew=d=>{if(d.m==='prog'){const p=(S.core.programs||[]).find(x=>x.id===d.id);if(p&&p.wod){if(SH)closeSheet();wOpenProg(p);return}}return lv(d)}}
{const pg=A.planGo;A.planGo=d=>{const it=planOf(d.d)[+d.i];if(it&&it.t==='prog'){const p=(S.core.programs||[]).find(x=>x.id===it.id);if(p&&p.wod){if(SH)closeSheet();wOpenProg(p);return}}return pg(d)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&WR){try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>{WWAKE=l}).catch(()=>{})}catch(e){}wTick()}});
/* exercices rapides : une seule séance pour les ajouts à moins de 2 h d'intervalle */
function qxStore(sess,credits){const k=wkey(pdate(sess.d)),w=W(k),t=sess.t;
 const prev=(w.sessions||[]).filter(x=>x.sport==='muscu'&&x.quickEx&&x.d===sess.d&&Math.abs(t-(x.tEnd||x.t))<=2*36e5).sort((a,b)=>(b.tEnd||b.t)-(a.tEnd||a.t))[0];
 if(!prev){sess.tEnd=t;saveSession(sess,credits);return}
 Object.entries(credits).forEach(([id,a])=>credit(id,a,k));prev.credits=prev.credits||{};Object.entries(credits).forEach(([id,a])=>{prev.credits[id]=r1((prev.credits[id]||0)+a)});
 prev.exos=(prev.exos||[]).concat(sess.exos);prev.dur=(prev.dur||0)+(sess.dur||0);prev.tEnd=Math.max(prev.tEnd||prev.t,t);prev.t=Math.min(prev.t,t);prev.comment='Exercices rapides';touch(k)}
function qxMergeAll(){Object.entries(S.weeks||{}).forEach(([k,w])=>{const ss=w.sessions||[];const q=ss.filter(x=>x.sport==='muscu'&&x.quickEx).sort((a,b)=>a.t-b.t);const keep=[];let ch=false;
 q.forEach(x=>{const p=keep.slice().reverse().find(y=>y.d===x.d&&x.t-(y.tEnd||y.t)<=2*36e5);if(p){p.exos=(p.exos||[]).concat(x.exos||[]);p.dur=(p.dur||0)+(x.dur||0);p.tEnd=Math.max(p.tEnd||p.t,x.t);p.credits=p.credits||{};Object.entries(x.credits||{}).forEach(([id,a])=>{p.credits[id]=r1((p.credits[id]||0)+a)});p.comment='Exercices rapides';x._x=1;ch=true}else{x.tEnd=x.tEnd||x.t;keep.push(x)}});
 if(ch){w.sessions=ss.filter(x=>!x._x);touch(k)}})}


/* ---------- 3.5 : repas envoyés par Claude (lien #claude= ou code collé) ---------- */
let CLM=null;
function clDecode(txt){txt=String(txt||'').trim();const jb=txt.indexOf('{');if(jb>=0&&!/claude=/.test(txt)){try{const o=JSON.parse(txt.slice(jb,txt.lastIndexOf('}')+1));if(o&&Array.isArray(o.it))return o}catch(e){}}const m=txt.match(/claude=([A-Za-z0-9_\-]+)/);const code=m?m[1]:txt.replace(/^#/,'');if(!/^[A-Za-z0-9_\-]{8,}$/.test(code))return null;
 try{let b=code.replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const o=JSON.parse(new TextDecoder().decode(u));if(!o||!Array.isArray(o.it))return null;return o}catch(e){return null}}
function clOpen(o){const items=o.it.map((x,i)=>{const [slot,fid,g,n,v,nova]=x;const f=fid?nFood(String(fid)[0]==='c'?String(fid):'c'+fid):null;return {i,slot:NSLOTN[slot]?slot:'col',fid:f?f.id:null,n:f?f.n:(n||'Aliment'),lab:n||(f?f.n:'Aliment'),g:Math.max(1,Math.round(+g||0)),v:f?null:(v||{}),nova:nova||null,on:true,ok:!!(f||(v&&v.kcal!=null))}});
 const d=/^\d{4}-\d{2}-\d{2}$/.test(o.d||'')?o.d:today();CLM={k:o.k||'',d,items,dup:!!(o.k&&(S.core.clImp||[]).includes(o.k))};FORM={};if(SH)closeSheet();FULLNEXT=true;sheet(shClaude)}
function clKcal(x){const v=x.fid?(nFood(x.fid)||{}).v||{}:x.v||{};return (v.kcal||0)*x.g/100}
function shClaude(){const c=CLM;if(!c)return '';const on=c.items.filter(x=>x.on&&x.ok);
 let h=`<h2>Repas envoyés par Claude</h2><div class="chips" style="margin:0 0 6px">${[0,-1,-2].map(k=>{const d=dstr(addDays(pdate(today()),k));return `<button class="chip ${c.d===d?'on':''}" data-a="clDay" data-v="${d}">${k===0?'Aujourd’hui':k===-1?'Hier':'Avant-hier'}</button>`}).join('')}${[0,-1,-2].some(k=>dstr(addDays(pdate(today()),k))===c.d)?'':`<button class="chip on">${esc(dayLabel(c.d))}</button>`}</div>`;
 if(c.dup)h+=`<p class="tiny" style="color:#ff9a4d;margin:0 0 6px">Attention : ce lien a déjà été ajouté une fois.</p>`;
 NSLOTS.forEach(([k,l])=>{const its=c.items.filter(x=>x.slot===k);if(!its.length)return;h+=`<div class="h3">${l}</div>`;
  its.forEach(x=>{h+=`<div class="clrow${x.on?'':' off'}"><button class="clck" data-a="clTog" data-i="${x.i}" aria-pressed="${x.on}" aria-label="Garder ${esc(x.lab)}">${x.on?'✓':''}</button><span class="grow"><b>${esc(x.lab)}</b><small>${x.ok?(x.fid?esc(x.n):'Produit perso, valeurs envoyées par Claude'):'Valeurs manquantes : non ajouté'} · ${fr(clKcal(x))} kcal</small></span><span class="wstp"><button data-a="clG" data-i="${x.i}" data-d="-0.1" aria-label="moins">−</button><b>${x.g}<small> g</small></b><button data-a="clG" data-i="${x.i}" data-d="0.1" aria-label="plus">+</button></span></div>`})});
 const tot=on.reduce((a,x)=>a+clKcal(x),0);
 h+=`<button class="btn pri wide" style="margin-top:16px;--c:#2fd4c0" data-a="clSave">Ajouter ${on.length} aliment${on.length>1?'s':''} · ${fr(tot)} kcal</button><p class="tiny">Je peux encore tout modifier ensuite dans Mon alimentation.</p>`;return h}
function shClPaste(){return `<h2>Coller un repas de Claude</h2><p class="muted" style="margin:0 0 8px">Je colle le lien ou le code que Claude m’a envoyé.</p><textarea rows="4" placeholder="https://…#claude=… ou le code" data-in="form" data-f="cl">${esc(FORM.cl||'')}</textarea><button class="btn pri wide" style="margin-top:10px;--c:#2fd4c0" data-a="clRead">Lire</button>`}
Object.assign(A,{
 clPaste:()=>{FORM={cl:''};sheet(shClPaste)},
 clRead:()=>{const o=clDecode(FORM.cl);if(!o){toast('Code non reconnu');return}clOpen(o)},
 clDay:d=>{CLM.d=d.v;drawSheet()},
 clTog:d=>{const x=CLM.items[+d.i];x.on=!x.on;drawSheet()},
 clG:d=>{const x=CLM.items[+d.i];x.g=Math.max(1,Math.round(x.g*(1+num(d.d))));drawSheet()},
 clSave:()=>{const c=CLM,on=c.items.filter(x=>x.on&&x.ok);if(!on.length){toast('Rien à ajouter');return}const e=nRec(c.d,true);
  on.forEach(x=>{let f=x.fid?nFood(x.fid):null;
   if(!f){const P=nPerso(),key=nrm(x.lab);let q=P.find(z=>z.src==='claude'&&nrm(z.n)===key);if(q){q.v={...x.v};if(x.nova)q.nova=x.nova}else{q={id:'p'+uid(),n:x.lab,v:{...x.v},nova:x.nova||null,add:[],src:'claude'};P.push(q)}f={...q,t:nrm(q.n)}}
   const it={...nSnap(f,x.g,{}),slot:x.slot,id:uid(),cl:1};if(x.fid&&x.lab&&x.lab!==f.n)it.lab=x.lab;e.items.push(it);nHabAdd(f.id,x.g,x.slot)});
  if(c.k){S.core.clImp=(S.core.clImp||[]).concat(c.k).slice(-50)}touch('core');nSave(c.d);CLM=null;closeSheet();toast(on.length+' aliment'+(on.length>1?'s':'')+' ajouté'+(on.length>1?'s':'')+' · '+dayLabel(c.d));render()}});
function clHash(){const h=location.hash||'';if(!/claude=/.test(h))return;const o=clDecode(h);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(o)clOpen(o);else toast('Lien de Claude illisible')}
window.addEventListener('hashchange',()=>{if(READY)clHash()});

Object.assign(A,{
 deqLieu:d=>{const cur=dayEqOn();if(cur&&cur.lieu===d.v)return;const eq=d.v==='maison'?(S.core.equip||[]).slice():d.v==='salle'?EQUIP.map(x=>x[0]):[];S.core.dayEq={d:realToday(),lieu:d.v,eq};touch('core');drawSheet()},
 deqTog:d=>{const x=dayEqOn();if(!x)return;const i=x.eq.indexOf(d.k);if(i>=0)x.eq.splice(i,1);else x.eq.push(d.k);touch('core');drawSheet()},
 deqReset:()=>{S.core.dayEq=null;touch('core');drawSheet();toast('Matériel réinitialisé : retour à mon plan')}});
['sport','grpOpen','startMu','startMuMore','allEx','quickEx','runNew','bkNew','actNew','cardNew','slotOpen','wHome','wAuto','wNew'].forEach(k=>{const f=A[k];if(f)A[k]=d=>{FULLNEXT=true;try{return f(d)}finally{FULLNEXT=false}}});
lsLoad();migrate();EX=EXM();setSync('local');
(async()=>{let inFrame=true;try{inFrame=window.self!==window.top}catch(e){}if(!inFrame&&!(window.claude&&window.claude.use)){boot();return}
 for(let i=0;i<15&&!(window.claude&&window.claude.use);i++)await wait(100);
 if(!(window.claude&&window.claude.use)){boot();return}
 const bt=setTimeout(boot,4000);try{await connect()}finally{clearTimeout(bt);EX=EXM();boot()}})();
}
