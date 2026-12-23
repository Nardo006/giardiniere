/* Il tuo giardiniere: codice comune alle due app.
   window.APP_MODE ('cliente' o 'titolare') decide quale delle due si apre. */
{
/* ---------- Google Maps: suggerimenti degli indirizzi ----------
   Inserisci qui la chiave API di Google (Places API New + Maps JavaScript API), limitata al dominio dell'app.
   Vuota = suggerimenti spenti, l'app funziona con il campo normale. Dentro Claude Google è bloccato: funziona solo nell'app pubblicata. */
const GOOGLE_MAPS_KEY='';
/* Anteprima con Gemini (solo app pubblicata): indirizzo di una funzione sul server che tiene la chiave Gemini segreta.
   Riceve {image:'base64',mime,prompt} e risponde {image:'base64',mime}. Vuoto = anteprima a parole fatta da Claude. */
const GEMINI_PROXY='';
/* ---------- dati fissi (modificabili qui) ---------- */
const SERVIZI=[
 {id:'taglio',nome:'Taglio prato',prezzo:35,durata:'1 h',min:60,ico:'grass',attrezzi:['Tosaerba','Decespugliatore','Sacchi per l\'erba']},
 {id:'siepi',nome:'Taglio siepi',prezzo:50,durata:'2 h',min:120,ico:'hedge',attrezzi:['Tagliasiepi','Scala','Teli per la raccolta']},
 {id:'potatura',nome:'Potatura',prezzo:null,durata:'2,5 h',min:150,ico:'cut',attrezzi:['Motosega','Forbici da potatura','Scala','Casco e guanti']},
 {id:'foglie',nome:'Pulizia foglie',prezzo:45,durata:'1,5 h',min:90,ico:'leaf',attrezzi:['Soffiatore','Rastrello','Sacchi grandi']},
 {id:'irrigazione',nome:'Controllo irrigazione',prezzo:40,durata:'1 h',min:60,ico:'drop',attrezzi:['Cassetta attrezzi','Raccordi e guarnizioni','Nastro teflon']},
 {id:'sopralluogo',nome:'Sopralluogo e preventivo',prezzo:0,durata:'30 min',min:30,ico:'eye',attrezzi:['Metro','Blocco per il preventivo']}];
/* orario di lavoro per giorno della settimana (0 = domenica, chiuso) */
const ORARIO_BASE={1:['17:00','20:30'],2:['17:00','20:30'],3:['17:00','20:30'],4:['17:00','20:30'],5:['17:00','20:30'],6:['10:00','20:30']};
let ORARIO={...ORARIO_BASE};/* il titolare lo cambia da "Orari di lavoro" */
const T_MIN='06:00',T_MAX='22:00';/* limiti per gli spostamenti fatti dal titolare */
const PASSO=30;
const STATI=['richiesta','confermata','in viaggio','in corso','completata'];
const ICO={
 grass:'<path d="M3 20h18M6 20v-4M10 20v-6M14 20v-5M18 20v-7"/>',
 hedge:'<rect x="3" y="8" width="18" height="10" rx="3"/><path d="M7 18v3M17 18v3"/>',
 cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5 20 18M8.5 16.5 20 6"/>',
 leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 14 10"/>',
 drop:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',minus:'<path d="M5 12h14"/>',
 chat:'<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',phone:'<path d="M5 3h4l2 5-2.5 1.8a11 11 0 0 0 5.7 5.7L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
 send:'<path d="M4 12l16-8-5 16-3.5-6.5z"/><path d="M11.500 13.500 20 4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',edit:'<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="M13 7l4 4"/>',
 belloff:'<path d="M8 4.700A6 6 0 0 1 18 8c0 3 .6 5.200 1.300 6.600M17 17H3s3-2 3-9M10 21h4M3 3l18 18"/>',
 home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 book:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
 jobs:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
 inbox:'<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 2h6l1-2h5"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .7 3 2.3 3.5 5"/>',
 cash:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/>',
 back:'<path d="M15 18l-6-6 6-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 left:'<path d="M15 18l-6-6 6-6"/>',right:'<path d="M9 6l6 6-6 6"/>',
 rain:'<path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 15z"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/>',
 ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21h4"/>',
 swap:'<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
 month:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7.5 14h.01M12 14h.01M16.5 14h.01M7.5 17.5h.01M12 17.5h.01" stroke-width="2.6"/>',
 today:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M9 15.5l2 2 4-4"/>',
 cam:'<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M9 6l1.5-2h3L15 6"/>',
 tool:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
 pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 nav:'<path d="M3 11l18-8-8 18-2-8z"/>',
 out:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'};
const svg=(k,s=22,w=2)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- utilità ---------- */
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const GG=['Dom','Lun','Mar','Mer','Gio','Ven','Sab'],MM=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const fmt=s=>{const d=parse(s);return `${GG[d.getDay()]} ${d.getDate()} ${MM[d.getMonth()]}`};
const today=()=>ymd(new Date());
const euro=n=>n==null?'su preventivo':(n===0?'gratis':`${n} €`);
const tel=s=>String(s||'').replace(/\D/g,'');
/* ---------- Google Maps: solo link (la mappa si apre nell'app o sito di Google) ---------- */
function mapsOk(u){try{const x=new URL(String(u||'').trim()),h=x.hostname,pa=x.pathname;if(x.protocol!=='https:')return false;
 return h==='maps.app.goo.gl'||(h==='goo.gl'&&pa.startsWith('/maps'))||(/^(www\.|maps\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h)&&(h.startsWith('maps.')||pa.startsWith('/maps')))}catch{return false}}
function coords(u){const m=String(u||'').match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/)||String(u||'').match(/[?&](?:q|query|destination|ll)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/);return m?[m[1],m[2]]:null}
const mapsSearch=a=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a||'');
function navUrl(j){const c=coords(j.mappa);if(c)return 'https://www.google.com/maps/dir/?api=1&destination='+c.join(',');if(mapsOk(j.mappa)&&!/\/maps\/search\//.test(j.mappa))return String(j.mappa).trim();return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(j.indirizzo||'')}
const mapLink=u=>mapsOk(u)?String(u).trim():'';
let PAC=null,ASSETS=null;
const fotoUrl=f=>f&&f.id?'/_blob/'+encodeURIComponent(f.id):(f&&typeof f.data==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(f.data)?f.data:'');
/* classe PlaceAutocompleteElement, quando Google è caricato */
function loadPlaces(){if(!GOOGLE_MAPS_KEY||PAC)return;window.__gmReady=async()=>{try{PAC=(await google.maps.importLibrary('places')).PlaceAutocompleteElement;safeRender()}catch{PAC=null}};
 const sc=document.createElement('script');sc.async=true;sc.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(GOOGLE_MAPS_KEY)+'&v=weekly&loading=async&language=it&region=IT&callback=__gmReady';sc.onerror=()=>{PAC=null};document.head.appendChild(sc)}
function mountPlaces(){const box=document.getElementById('b-pac');if(!PAC||!box||!S.draft)return;
 const el=new PAC({includedRegionCodes:['it']});el.style.width='100%';el.setAttribute('placeholder','Cerca la tua via e numero civico');box.style.display='flex';box.appendChild(el);
 el.addEventListener('gmp-select',async({placePrediction})=>{try{const pl=placePrediction.toPlace();await pl.fetchFields({fields:['formattedAddress','location']});
  const lat=pl.location?.lat(),lng=pl.location?.lng();S.draft.indirizzo=pl.formattedAddress||S.draft.indirizzo;
  S.draft.mappa=lat!=null?'https://www.google.com/maps/search/?api=1&query='+lat.toFixed(6)+','+lng.toFixed(6):mapsSearch(S.draft.indirizzo);render();toast('Indirizzo trovato su Google Maps')}catch{toast('Indirizzo non trovato: scrivilo a mano')}})}
const svcOf=id=>SERVIZI.find(s=>s.id===id)||{nome:id,prezzo:null,min:60};
const toM=s=>{const[h,m]=String(s).split(':').map(Number);return h*60+m};
const toS=m=>pad(Math.floor(m/60))+':'+pad(m%60);
/* giorni singoli con orario speciale: data -> [inizio,fine] oppure null (chiuso) */
let DATE={};
const speciale=d=>Object.prototype.hasOwnProperty.call(DATE,d);
const orario=d=>speciale(d)?DATE[d]:ORARIO[parse(d).getDay()];
/* un lavoro può avere più servizi: nomi uniti, durate e prezzi sommati, attrezzi senza doppioni */
const idsOf=x=>Array.isArray(x.servizi)&&(x.servizi.length||!x.servizio)?x.servizi:[x.servizio];
const durTxt=m=>m<60?m+' min':String(Math.round(m/6)/10).replace('.',',')+' h';
function svcInfo(x){const L=idsOf(x).map(svcOf),min=L.reduce((t,v)=>t+(v.min||60),0);return{nome:L.map(v=>v.nome).join(' + '),prezzo:L.some(v=>v.prezzo==null)?null:L.reduce((t,v)=>t+v.prezzo,0),attrezzi:[...new Set(L.flatMap(v=>v.attrezzi||[]))],min,durata:durTxt(min)}}
const minOf=j=>+j.min||svcInfo(j).min;
const partTag=j=>j.parte?` <span class="tag t-corso" style="vertical-align:middle">parte ${esc(j.parte)}</span>`:'';
const priceOf=j=>j.prezzo!=null&&j.prezzo!==''?+j.prezzo:svcInfo(j).prezzo;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const tagCls=s=>({'richiesta':'t-richiesta','confermata':'t-confermata','in viaggio':'t-viaggio','in corso':'t-corso','completata':'t-completata','annullata':'t-annullata'}[s]||'');
const tagTxt=s=>({'richiesta':'Da confermare','confermata':'Confermato','in viaggio':'In arrivo','in corso':'In corso','completata':'Completato','annullata':'Annullato'}[s]||s);
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600)}
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* ---------- stato ---------- */
let S={prof:ls.get('giard-profilo',null),day:today(),draft:null,pmode:''};
let jobs=[],ready=false,db=null,offline=false,pending=false;
/* furgone: per ogni giorno, oggetti già caricati e oggetti aggiunti a mano */
let carico={};
const caricoDi=d=>({presi:[],extra:[],...(carico[d]||{})});
async function saveCarico(d,v){carico[d]=v;render();if(db){try{await db.doc('carico/'+d).set(v)}catch{toast('Non salvato: riprova')}}else if(STANDALONE)ls.set('giard-carico',carico)}
/* app scaricata (fuori da Claude): i dati restano salvati su questo dispositivo */
const STANDALONE=!(window.claude&&window.claude.use);
/* due app separate: APP_MODE='cliente' o 'titolare' (vuoto = entrambe, come dentro Claude) */
const APP=window.APP_MODE||'';
/* collegamento tra le due app: Firebase (si attiva solo se firebase-config.js è compilato) */
const FBC=STANDALONE&&window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey&&!/INCOLLA/.test(window.FIREBASE_CONFIG.apiKey)?window.FIREBASE_CONFIG:null;
const OWNER=String(window.EMAIL_TITOLARE||'').trim().toLowerCase();
let FB=null,fbUser=null,occ=[],fbSubs=[];
if(STANDALONE&&!FBC){jobs=ls.get('giard-jobs',[]);carico=ls.get('giard-carico',{});const o=ls.get('giard-orari',null);if(o){if(o.giorni)ORARIO=o.giorni;if(o.date)DATE=o.date}}
/* ---------- account: legato all'utente con cui si è entrati (niente password da gestire) ---------- */
let usr=null,me='',acct=null,acctReady=false,canEdit=false,out=ls.get('giard-esci',false);
const EMPTY={nome:'',telefono:'',email:'',indirizzi:[]};
const akey=x=>String(x||'').toLowerCase().replace(/[\s,.]+/g,' ').trim();
/* indirizzi già usati dal cliente (il più recente per primo); converte i vecchi profili con un solo indirizzo */
function savedAddr(){const p=prof();let L=Array.isArray(p.indirizzi)?p.indirizzi.filter(x=>x&&x.indirizzo):[];if(!L.length&&p.indirizzo)L=[{indirizzo:p.indirizzo,mappa:p.mappa||''}];return L}
async function rememberAddr(ind,map){const a=account();if(!a||!ind)return;const old=savedAddr().find(x=>akey(x.indirizzo)===akey(ind));
 const L=[{indirizzo:ind,mappa:map||old?.mappa||''},...savedAddr().filter(x=>akey(x.indirizzo)!==akey(ind))].slice(0,8);
 const{indirizzo,mappa,...rest}=a;await saveAcct({...rest,indirizzi:L})}
const account=()=>FBC?(fbUser&&!isOwner(fbUser)?acct:null):usr?acct:(S.prof&&S.prof.telefono?S.prof:null);
const logged=()=>!!account()&&!out;
const prof=()=>logged()?{...EMPTY,...account()}:EMPTY;
const acctPath=()=>'data/users/'+me+'/profilo';
const isOwner=u=>!!(u&&u.email&&OWNER&&u.email.toLowerCase()===OWNER);
/* i clienti entrano con nome e telefono: dietro c'è un account Firebase fatto con questi due dati */
const normNome=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const fbMail=t=>'t'+tel(t).replace(/^(\+39|0039)/,'')+'@clienti.giardiniere.app';
const fbPass=(n,t)=>'giard:'+normNome(n)+':'+tel(t).replace(/^(\+39|0039)/,'');
async function saveAcct(d){if(usr&&db){await db.doc(acctPath()).set(d);acct=d}else{S.prof=d;ls.set('giard-profilo',d)}out=false;ls.set('giard-esci',false)}
async function deleteAcct(){if(FBC&&fbUser){await db.doc(acctPath()).delete();acct=null;try{await fbUser.delete()}catch{await FB.auth.signOut()}return}if(usr&&db){await db.doc(acctPath()).delete();acct=null}else{S.prof=null;try{localStorage.removeItem('giard-profilo')}catch{}}}

/* ---------- archivio: db condiviso, con ripiego in memoria ---------- */
const store={
 async put(j){if(FB){const b=FB.fs.batch();b.set(FB.fs.doc('prenotazioni/'+j.id),j);b.set(FB.fs.doc('occupati/'+j.id),{data:j.data||'',ora:j.ora||'',min:minOf(j),stato:j.stato||''});await b.commit();if(!isOwner(fbUser)){const i=jobs.findIndex(x=>x.id===j.id);i<0?jobs.push(j):jobs[i]=j}return}if(db){await db.doc('prenotazioni/'+j.id).set(j)}else{const i=jobs.findIndex(x=>x.id===j.id);i<0?jobs.push(j):jobs[i]=j;if(STANDALONE)ls.set('giard-jobs',jobs);render()}},
 async del(id){if(FB){const b=FB.fs.batch();b.delete(FB.fs.doc('prenotazioni/'+id));b.delete(FB.fs.doc('occupati/'+id));await b.commit();return}if(db){await db.doc('prenotazioni/'+id).delete()}else{jobs=jobs.filter(x=>x.id!==id);if(STANDALONE)ls.set('giard-jobs',jobs);render()}},
 async patch(id,p){const j=jobs.find(x=>x.id===id);if(!j)return;const n={...j,...p,agg:Date.now()};await store.put(n)}};
/* orari letti dall'archivio */
function applyOrari(x){x=x||{};const g=x.giorni||null,dt=x.date||{};ORARIO=g?Object.fromEntries(Object.entries(g).filter(([k,v])=>Array.isArray(v)&&v.length===2)):{...ORARIO_BASE};DATE=Object.fromEntries(Object.entries(dt).filter(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&(v===null||Array.isArray(v)&&v.length===2)));safeRender()}
/* ---------- Firebase: le due app si parlano attraverso questo archivio ---------- */
const FBV='10.12.2';
const loadJs=src=>new Promise((res,rej)=>{const x=document.createElement('script');x.src=src;x.onload=res;x.onerror=()=>rej(new Error('rete'));document.head.appendChild(x)});
function fbAdapter(fs){const path=p=>{const m=/^data\/users\/([^/]+)\/profilo$/.exec(p);return m?'utenti/'+m[1]:p};
 return{doc:p=>{const d=fs.doc(path(p));return{set:v=>d.set(v),get:async()=>{const x=await d.get();return{exists:x.exists,data:()=>x.data()}},delete:()=>d.delete(),onSnapshot:(f,e)=>d.onSnapshot(x=>f({exists:x.exists,data:()=>x.data()}),e)}},collection:c=>fs.collection(path(c))}}
async function connectFB(){
 const timer=setTimeout(()=>{if(!ready){offline=true;ready=true;render()}},20000);
 try{
  const base='https://www.gstatic.com/firebasejs/'+FBV+'/';
  await loadJs(base+'firebase-app-compat.js');await Promise.all([loadJs(base+'firebase-auth-compat.js'),loadJs(base+'firebase-firestore-compat.js')]);
  const app=firebase.initializeApp(FBC),fs=firebase.firestore();
  try{await fs.enablePersistence({synchronizeTabs:true})}catch{}
  FB={auth:firebase.auth(),fs};db=fbAdapter(fs);
  fs.doc('impostazioni/orari').onSnapshot(x=>applyOrari(x.exists?x.data():null),()=>{});
  fs.doc('impostazioni/contatti').onSnapshot(x=>{CONT={nome:'',telefono:'',...(x.exists?x.data():{})};safeRender()},()=>{});
  if(APP!=='titolare')fs.collection('occupati').onSnapshot(sn=>{occ=sn.docs.map(x=>({...x.data(),id:x.id}));safeRender()},()=>{});
  FB.auth.onAuthStateChanged(async u=>{
   fbSubs.forEach(f=>{try{f()}catch{}});fbSubs=[];if(msgSub){try{msgSub()}catch{}msgSub=null}chats={};utenti={};msgs=[];msgUid='';S.chat='';chatVisti=null;fbUser=u;out=false;clearTimeout(timer);
   const own=isOwner(u);canEdit=own;
   if(own&&APP!=='cliente'){usr=null;me='';acct=null;
    fbSubs.push(fs.collection('chat').onSnapshot(sn=>{chats=Object.fromEntries(sn.docs.map(x=>[x.id,x.data()]));avvisaChat();aggiornaChat()},()=>{}));
    fbSubs.push(fs.collection('utenti').onSnapshot(sn=>{utenti=Object.fromEntries(sn.docs.map(x=>[x.id,x.data()]));safeRender()},()=>{}));
    fbSubs.push(fs.collection('carico').onSnapshot(sn=>{carico=Object.fromEntries(sn.docs.map(x=>[x.id,x.data()]));safeRender()},()=>{}));
    fbSubs.push(fs.collection('prenotazioni').onSnapshot(sn=>{jobs=sn.docs.map(x=>({...x.data(),id:x.id}));ready=true;acctReady=true;offline=false;safeRender();notifyNew()},()=>{ready=true;safeRender()}));return}
   if(u&&!own){me=u.uid;usr={fb:true};try{const x=await fs.doc('utenti/'+u.uid).get();acct=x.exists?x.data():null}catch{acct=null}
    fbSubs.push(fs.doc('chat/'+u.uid).onSnapshot(x=>{chats=x.exists?{[u.uid]:x.data()}:{};avvisaChat();aggiornaChat()},()=>{}));
    fbSubs.push(fs.collection('prenotazioni').where('uid','==',u.uid).onSnapshot(sn=>{jobs=sn.docs.map(x=>({...x.data(),id:x.id}));ready=true;acctReady=true;safeRender();notifyNew()},()=>{ready=true;safeRender()}))}
   else{me='';usr=null;acct=null;jobs=[];carico={}}
   ready=true;acctReady=true;offline=false;safeRender()});
 }catch(e){clearTimeout(timer);offline=true;ready=true;acctReady=true;render();toast('Connessione non riuscita: controlla internet e riapri l\'app')}
}
/* entrata del cliente con nome e telefono */
async function fbLogin(nome,t){await FB.auth.signInWithEmailAndPassword(fbMail(t),fbPass(nome,t))}
async function fbRegister(nome,t){const c=await FB.auth.createUserWithEmailAndPassword(fbMail(t),fbPass(nome,t));fbUser=c.user;me=c.user.uid;usr={fb:true}}
function connect(){
 if(FBC)return connectFB();
 const timer=setTimeout(()=>{if(!ready){offline=true;ready=true;render()}},10000);
 (window.claude?.use?window.claude.use('db'):Promise.resolve(null)).then(d=>{
  if(!d){clearTimeout(timer);offline=true;ready=true;render();return}
  db=d;
  window.claude.use('assets').then(a=>{ASSETS=a||null;safeRender()}).catch(()=>{});
  loadUser();
  db.doc('impostazioni/orari').onSnapshot(sn=>applyOrari(sn.exists?sn.data():null),()=>{});
  db.collection('carico').onSnapshot(sn=>{carico=Object.fromEntries(sn.docs.map(x=>[x.id,x.data()]));safeRender()},()=>{});
  db.collection('prenotazioni').onSnapshot(snap=>{
   clearTimeout(timer);jobs=snap.docs.map(x=>({...x.data(),id:x.id}));ready=true;offline=false;safeRender();notifyNew()},
   err=>{clearTimeout(timer);offline=true;ready=true;render()});
 }).catch(()=>{clearTimeout(timer);offline=true;ready=true;render()});
}
async function loadUser(){try{const u=await window.claude.use('user');if(!u){acctReady=true;safeRender();return}
 usr=u;canEdit=!!(await u.canEdit());me=await u.id();
 if(me){const snap=await db.doc(acctPath()).get();acct=snap.exists?snap.data():null}else usr=null}catch{usr=null}acctReady=true;safeRender()}
function safeRender(){const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&document.getElementById('app').contains(a)){pending=true;return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pending){pending=false;safeRender()}},50));

const active=j=>j.stato!=='annullata';
const pool=()=>FB&&!isOwner(fbUser)?[...jobs,...occ.filter(o=>!jobs.some(j=>j.id===o.id))]:jobs;
function busy(day,ora,min,skip){const a=toM(ora),b=a+min;return pool().some(j=>active(j)&&j.data===day&&j.id!==skip&&toM(j.ora)<b&&a<toM(j.ora)+minOf(j))}
function slots(day,min){const o=orario(day);if(!o)return[];const n=new Date(),now=day===today()?n.getHours()*60+n.getMinutes():-1;const r=[];for(let t=toM(o[0]);t+min<=toM(o[1]);t+=PASSO)if(t>now)r.push(toS(t));return r}
const freeTimes=(day,min,skip)=>slots(day,min).filter(t=>!busy(day,t,min,skip));
function freeSlot(from,ora,min,skip){for(let i=0;i<90;i++){const d=addDays(from,i);const f=freeTimes(d,min,skip);if(!f.length)continue;if(!ora)return{data:d,ora:f[0]};if(f.includes(ora))return{data:d,ora}}return null}
/* ripetizione dei lavori */
const RIP=[['','Una volta'],['1w','Ogni settimana'],['2w','Ogni 2 settimane'],['1m','Ogni mese'],['3m','Ogni 3 mesi'],['6m','Ogni 6 mesi'],['1y','Ogni anno']];
const ripOf=j=>j.ripeti||(j.ricorrente?'2w':'');
const ripTxt=k=>(RIP.find(x=>x[0]===k)||['',''])[1];
function nextDate(d,k){if(k==='1w')return addDays(d,7);if(k==='2w')return addDays(d,14);const m={'1m':1,'3m':3,'6m':6,'1y':12}[k]||1,p=parse(d),t=new Date(p.getFullYear(),p.getMonth()+m,1),last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(p.getDate(),last));return ymd(t)}
const GGL=['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato'];
function orarioTxt(){return [1,2,3,4,5,6,0].map(k=>`${GG[k].toLowerCase()} ${ORARIO[k]?ORARIO[k][0]+'–'+ORARIO[k][1]:'chiuso'}`).join(' · ')}

/* ---------- routing ---------- */
const route=()=>location.hash.slice(1)||'';
addEventListener('hashchange',()=>{closeModal();if(route()!=='titolare-chat')S.chat='';scrollTo(0,0);render()});
const go=h=>{location.hash=h};

function nav(app,cur){
 const cli=app==='cliente';
 const items=cli
  ?[['cliente','home','Home'],['cliente-prenota','book','Prenota'],['cliente-lavori','jobs','Lavori'],['cliente-chat','chat','Messaggi'],['cliente-profilo','user','Profilo']]
  :[['titolare','today','Oggi'],['titolare-calendario','month','Calendario'],['titolare-richieste','inbox','Richieste'],['titolare-chat','chat','Messaggi'],['titolare-altro','more','Altro']];
 const n={'titolare-richieste':jobs.filter(j=>j.stato==='richiesta').length,'titolare-chat':cli?0:nuoviMsg('t'),'cliente-chat':cli?nuoviMsg('c'):0};
 return `<nav class="tabs" aria-label="Menu"><div>${items.map(([h,i,l])=>`<a href="#${h}"${h===cur?' aria-current="page"':''}${n[h]?` aria-label="${l}, ${n[h]} da leggere"`:''}>${svg(i,24,h===cur?2.3:1.9)}<span>${l}</span>${n[h]?`<em class="conta">${n[h]}</em>`:''}</a>`).join('')}</div></nav>`;
}
const offBanner=()=>offline?`<div class="banner">${STANDALONE?'Versione di prova: prenotazioni e dati sono salvati solo su questo dispositivo.':'Salvataggio condiviso non disponibile in questa visualizzazione: le prenotazioni restano solo finché la pagina è aperta.'}</div>`:'';

/* ---------- render ---------- */
function render(){
 const r=route(),app=document.getElementById('app');
 if(!ready){app.innerHTML='<div class="pick"><h1>Apro l\'app…</h1></div>';return}
 const V={'':vPick,'cliente':vCHome,'cliente-prenota':vCBook,'cliente-lavori':vCJobs,'cliente-profilo':vCProf,'cliente-inviata':vCSent,'cliente-chat':vCChat,
  'titolare':vTAgenda,'titolare-richieste':vTReq,'titolare-clienti':vTClients,'titolare-incassi':vTCash,'titolare-nuovo':vTNew,'titolare-calendario':vTCal,'titolare-chat':vTChat,'titolare-altro':vTAltro}[r]||vPick;
 if(APP&&!r.startsWith(APP)){location.replace('#'+APP);return}
 if(FBC&&r.startsWith('titolare')&&!canEdit){app.innerHTML=vOwnerLogin();bindOwner();return}
 const V2=!r.startsWith('titolare')||offline||canEdit||(acctReady&&!usr)?V:(acctReady?vLocked:()=>'<div class="pick"><h1>Apro l\'app…</h1></div>');
 app.innerHTML=(r.startsWith('cliente')||r.startsWith('titolare')?topbar(r.startsWith('cliente')?'cliente':'titolare'):'')+V2();
 bind();mountPlaces();centraGiorni(app);
 const u=chatAperta();if(u){apriChat(u);segnaLetto(u);if(document.getElementById('msgs')&&S.giu!==u){S.giu=u;scrollTo(0,document.body.scrollHeight)}}else S.giu='';
 window.claude?.hot?.snapshot?.(()=>({S}));
}
/* il giorno scelto resta visibile nelle file di giorni che scorrono */
function centraGiorni(box){box.querySelectorAll('.days').forEach(r=>{const b=r.querySelector('[aria-pressed="true"]');if(b)r.scrollLeft=b.offsetLeft-r.offsetLeft-r.clientWidth/2+b.offsetWidth/2})}

/* ---------- pezzi di grafica ---------- */
/* il prato: strisce scure = da tagliare, chiare = fatte, gialla = in questo momento */
const prato=a=>`<div class="prato" aria-hidden="true">${a.map(c=>`<i class="${c}"></i>`).join('')}</div>`;
const pratoGiorno=L=>prato(L.length?L.flatMap(j=>Array(Math.max(1,Math.round(minOf(j)/30))).fill(j.stato==='completata'?'fatta':['in viaggio','in corso'].includes(j.stato)?'ora':'')):Array(9).fill(''));
const giornoL=d=>{const p=parse(d);return `${GGL[p.getDay()].toLowerCase()} ${p.getDate()} ${MESI[p.getMonth()].toLowerCase()}`};
const giornoB=d=>d===today()?'oggi':d===addDays(today(),1)?'domani':giornoL(d);
const maiu=t=>t.charAt(0).toUpperCase()+t.slice(1);
const fineDi=j=>toS(toM(j.ora)+minOf(j));
const ini=n=>String(n||'?').trim().split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
const waUrl=t=>{let n=tel(t).replace(/^00/,'');if(/^3\d{8,9}$/.test(n))n='39'+n;return 'https://wa.me/'+n};
const telUrl=t=>'tel:'+String(t||'').replace(/[^\d+]/g,'');
/* lavori consigliati nel mese in corso */
const STAGIONE={taglio:[4,5,6,7,8,9,10],siepi:[5,6,9,10],potatura:[11,12,1,2,3],foglie:[10,11,12],irrigazione:[4,5,6]};
const diStagione=id=>(STAGIONE[id]||[]).includes(new Date().getMonth()+1);
const listino=s=>s.prezzo==null?'Su preventivo':s.prezzo===0?'Gratis':'Da '+s.prezzo+' €';
function vPick(){return `<div class="pick">
 <h1 style="font-size:34px">Il tuo giardiniere</h1>
 <p class="sub" style="margin:0">Modello funzionante: le due app condividono le stesse prenotazioni. Prova a prenotare come cliente e poi apri l'app del titolare.</p>
 <a href="#cliente">${svg('user',28)}<span class="num">App del cliente</span><span style="color:#CFE3C8">Prenota lavori, segui lo stato, rivedi lo storico</span></a>
 <a href="#titolare" class="b">${svg('cal',28)}<span class="num">App del titolare</span><span class="sub">Agenda, richieste, clienti e incassi</span></a>
 ${STANDALONE?`<a href="installa.html" class="btn" style="padding:0 16px;flex-direction:row;color:var(--ink);background:var(--card);border:1px solid var(--line)">${svg('plus',20,2.4)}Installa l'app sul telefono</a>`:''}
 ${offBanner()}
 ${canEdit||offline||(acctReady&&!usr)?`<div class="card"><b>Appuntamenti di prova</b><span class="sub">Riempie agenda, calendario, clienti e incassi con lavori inventati (passati e futuri), per orientarti. Puoi cancellarli quando vuoi: i lavori veri restano.</span>
 <div class="grid2"><button class="btn main" id="demo-on">Carica</button><button class="btn" id="demo-off">Cancella</button></div><div class="note">${jobs.filter(j=>j.demo).length} lavori di prova presenti.</div></div>`:''}</div>`}
/* lavori inventati per provare l'app: date relative a oggi, mai di domenica */
function demoJobs(){
 const C=[['Laura Rossi','333 100 0001','Via dei Pini 12, Roma'],['Marco Bianchi','333 100 0002','Via delle Rose 8, Frascati'],['Condominio Aurora (amm. Paolo Verdi)','333 100 0003','Viale dei Tigli 3, Marino'],
  ['Giulia Neri','333 100 0004','Via Roma 15, Ciampino'],['Franco Esposito','333 100 0005','Via dei Gelsi 21, Roma'],['Anna Ricci','333 100 0006','Via Garibaldi 7, Grottaferrata']];
 const P=[[-6,'17:00','taglio',0,'completata',{totale:35,pagamento:'Carta'}],[-5,'17:00','siepi',1,'completata',{totale:60,pagamento:'Contanti'}],[-2,'17:30','foglie',3,'completata',{totale:45}],
  [-1,'10:00','potatura',2,'completata',{totale:180,pagamento:'Bonifico',notaCliente:'Rami secchi rimossi, consigliato trattamento in primavera'}],
  [1,'17:00','taglio',0,'confermata',{ricorrente:true,note:'Cancello verde, citofono Rossi'}],[1,'18:30','siepi',1,'confermata',{note:'Siepe di alloro lungo la recinzione, circa 20 m'}],
  [2,'17:00','sopralluogo',4,'richiesta',{note:'Vorrei un preventivo per rifare il prato davanti casa'}],[2,'18:00','irrigazione',3,'richiesta',{note:'Due irrigatori non partono'}],
  [3,'17:00','foglie',5,'confermata',{}],[6,'10:00','potatura',2,'confermata',{note:'Ulivi nel cortile interno: chiedere le chiavi al portiere'}],[6,'13:00','siepi',5,'confermata',{}],
  [6,'15:30','taglio',1,'richiesta',{}],[8,'17:00','taglio',4,'confermata',{}],[9,'17:30','irrigazione',1,'confermata',{}],[13,'10:00','potatura',3,'confermata',{}],[13,'13:00','foglie',5,'richiesta',{}]];
 return P.map(([o,ora,sv,c,st,x],i)=>{let d=addDays(today(),o);if(parse(d).getDay()===0)d=addDays(d,o<0?-1:1);if(toM(ora)<toM('17:00'))while(parse(d).getDay()!==6)d=addDays(d,o<0?-1:1);const[nome,telefono,indirizzo]=C[c];
  return {id:'demo-'+(i+1),demo:true,servizio:sv,data:d,ora,min:svcOf(sv).min,nome,telefono,indirizzo,mappa:mapsSearch(indirizzo),note:'',ricorrente:false,stato:st,creato:Date.now(),totale:null,pagamento:'',notaCliente:'',avviso:'',uid:'',fotos:[],...x}})}

function vOwnerLogin(){const wrong=fbUser&&!isOwner(fbUser);return `<div class="pick"><span style="color:var(--green)">${svg('lock',36)}</span><h1>Area del titolare</h1>
 <p class="sub" style="margin:0">${!OWNER?'Manca la tua email in firebase-config.js (EMAIL_TITOLARE).':wrong?'Questo account non è quello del titolare.':'Entra con l\'email e la password che hai creato su Firebase.'}</p>
 <div class="card" style="width:100%;max-width:420px"><label class="f">Email<input class="in" id="o-mail" type="email" autocomplete="username" value="${esc(OWNER)}"></label>
 <label class="f">Password<input class="in" id="o-pw" type="password" autocomplete="current-password"></label></div>
 <div class="note" id="o-err" style="color:var(--red)" aria-live="polite"></div>
 <button class="btn main" id="o-ok" style="width:100%;max-width:420px">Entra</button>
 ${wrong?'<button class="btn" id="o-out" style="width:100%;max-width:420px">Esci da questo account</button>':''}</div>`}
function bindOwner(){const ok=document.getElementById('o-ok'),err=document.getElementById('o-err');
 const go2=async()=>{const m=document.getElementById('o-mail').value.trim(),pw=document.getElementById('o-pw').value;if(!m||!pw)return err.textContent='Scrivi email e password.';if(!FB)return err.textContent='Connessione in corso: riprova tra un attimo.';
  ok.disabled=true;err.textContent='';try{await FB.auth.signInWithEmailAndPassword(m,pw)}catch(e){ok.disabled=false;err.textContent=e&&e.code==='auth/network-request-failed'?'Nessuna connessione: controlla internet.':'Email o password non corrette.'}};
 ok.onclick=go2;document.getElementById('o-pw').onkeydown=e=>{if(e.key==='Enter')go2()};
 const o=document.getElementById('o-out');if(o)o.onclick=()=>FB.auth.signOut()}
function vLocked(){return `<div class="pick"><span style="color:var(--green)">${svg('lock',36)}</span><h1>Area riservata al titolare</h1><p class="sub" style="margin:0">Agenda, richieste, clienti e incassi si aprono solo per chi gestisce l'attività.</p><a class="btn main" href="#cliente">Vai all'app del cliente</a></div>`}
const needLogin=(t,cur,x)=>`<main><h1>${t}</h1><div class="hero"><div class="dentro"><h2>Ti serve un account</h2><div class="sub" style="margin-bottom:8px">${x||"Bastano nome e telefono: così ritrovi i tuoi lavori e ricevi le conferme."}</div><a class="btn main" href="#cliente-profilo">Accedi o registrati</a></div>${prato(Array(9).fill(""))}</div></main>${nav('cliente',cur)}`;
/* l'indirizzo scritto diventa da solo un collegamento a Google Maps */
/* indirizzo completo = via + numero civico + città, in qualsiasi forma (virgole e maiuscole non contano) */
function addrOk(a){const t=String(a||'').replace(/\s+/g,' ').trim(),m=t.match(/^(.*?[a-zà-ù].*?\s\d+\s?[a-z]?(?:\/\d+)?)\b[\s,]*(.*)$/i);
 if(m&&/[a-zà-ù]{2,}/i.test(m[2]))return true;return /\d/.test(t)&&t.split(',').filter(x=>/[a-zà-ù]{2,}/i.test(x)).length>=2}
const geo=a=>!String(a||'').trim()?['t-richiesta','Scrivi via, numero civico e città']:addrOk(a)?['t-confermata','Collegato a Google Maps']:[/\d/.test(a)?'t-richiesta':'t-richiesta',/\d/.test(a)?'Aggiungi la città dopo il numero':'Aggiungi il numero civico e la città'];
/* ----- CLIENTE ----- */
function myJobs(){if(!logged())return[];const t=tel(prof().telefono);return jobs.filter(j=>(me&&j.uid===me)||(t&&tel(j.telefono)===t))}
function vCHome(){
 const mine=myJobs().filter(j=>active(j)&&j.stato!=='completata').sort((a,b)=>(a.data+a.ora).localeCompare(b.data+b.ora));
 const next=mine[0],nome=prof().nome?prof().nome.split(' ')[0]:'';
 const serv=[...SERVIZI].sort((a,b)=>diStagione(b.id)-diStagione(a.id));
 return `<main>
 <h1>${nome?'Ciao, '+esc(nome):'Ciao!'}</h1>
 ${offBanner()}
 ${next?`<div class="hero">${prato(fasiDi(next))}<div class="dentro"><div class="sub">${esc(tagLungo(next))}</div><h2>${esc(svcInfo(next).nome)}</h2>
  <div style="font-size:18px">${maiu(giornoB(next.data))} alle ${esc(next.ora)}</div>
  ${next.avviso?`<div class="sub">${esc(next.avviso)}</div>`:''}
  <div class="grid2" style="margin-top:10px"><a class="btn" href="#cliente-lavori">Vedi i lavori</a><a class="btn" href="#cliente-chat">${svg('chat',20)}Scrivi</a></div></div></div>`:''}
 <div class="lab">Di cosa ha bisogno il giardino?</div>
 <div class="grid2">${serv.map(s=>`<button class="svc" data-svc="${s.id}">${svg(s.ico,30,1.8)}${diStagione(s.id)?'<span class="stagione">Di stagione</span>':''}<b>${s.nome}</b><small>${listino(s)}</small></button>`).join('')}</div>
 <div class="lista">
 <a class="voce" href="#cliente-chat">${svg('chat',24)}<span class="grow"><b>Hai una domanda?</b><span class="note">Scrivi al giardiniere, anche con una foto</span></span>${svg('right',20)}</a>
 ${CONT.telefono?`<a class="voce" href="${esc(telUrl(CONT.telefono))}">${svg('phone',24)}<span class="grow"><b>Chiama</b><span class="note">${esc(CONT.nome||'Il tuo giardiniere')}, ${esc(CONT.telefono)}</span></span>${svg('right',20)}</a>`:''}
 ${nOn('cliente')?'':`<button class="voce" data-bell>${svg('bell',24)}<span class="grow"><b>Attiva gli avvisi</b><span class="note">Per sapere quando il lavoro è confermato</span></span>${svg('right',20)}</button>`}
 </div>
 </main>${nav('cliente','cliente')}`}
/* le cinque fasi di un lavoro, come strisce di prato */
const FASI=['Richiesta inviata','Confermato','Il giardiniere sta arrivando','Lavoro in corso','Lavoro finito'];
const fasiDi=j=>{const k=STATI.indexOf(j.stato);return FASI.map((_,i)=>j.stato==='completata'||i<k?'fatta':i===k?'ora':'')};
const tagLungo=j=>({'richiesta':'In attesa di conferma','confermata':'Confermato','in viaggio':'Il giardiniere sta arrivando','in corso':'Lavoro in corso'}[j.stato]||tagTxt(j.stato));
/* se cambiano i lavori scelti, l'orario deve avere ancora abbastanza tempo */
function sistemaOra(D){const mn=svcInfo(D).min;if(D.ora&&!freeTimes(D.data,mn).includes(D.ora))D.ora='';if(!freeTimes(D.data,mn).length){const f=freeSlot(D.owner?today():addDays(today(),1),null,mn);if(f){D.data=f.data;D.ora=''}}}
function passoErr(D){const k=D.passo||0;if(k===0&&!D.servizi.length)return 'Scegli almeno un lavoro';if(k===1&&!D.ora)return 'Scegli un orario';
 if(k===2&&D.owner&&(!D.nome.trim()||!tel(D.telefono)))return 'Scrivi nome e telefono del cliente';if(k===2&&!D.owner&&!addrOk(D.indirizzo)&&!coords(D.mappa))return 'Scrivi via, numero civico e città';return ''}
/* foto della chat: sempre sotto il limite delle regole (700.000 caratteri) */
async function fotoChat(f){for(const[m,q]of[[1000,.7],[800,.6],[600,.5]]){const u='data:image/jpeg;base64,'+await b64(await shrink(f,m,q));if(u.length<690000)return u}throw new Error('Foto troppo grande')}
function draftInit(owner){if(!S.draft||S.draft.owner!==owner)S.draft={owner,passo:0,servizi:[],data:freeSlot(addDays(today(),1),null,60)?.data||addDays(today(),1),ora:'',nome:owner?'':prof().nome,telefono:owner?'':prof().telefono,indirizzo:owner?'':(savedAddr()[0]?.indirizzo||''),mappa:owner?'':(savedAddr()[0]?.mappa||''),note:'',ripeti:'',fotos:[]}}
function bookForm(owner){
 draftInit(owner);const D=S.draft,s=svcInfo(D),n=D.servizi.length,k=D.passo||0;
 const titoli=['Che lavoro serve?','Quando?',owner?'Per quale cliente?':'Dove si trova il giardino?','Altri dettagli'];
 return `<main class="con-azione">
 <div class="top"><button class="back" data-passo="-1" aria-label="Indietro">${svg('back')}</button><div class="grow"><div class="note">Passo ${k+1} di 4</div><h1 style="font-size:24px">${titoli[k]}</h1></div></div>
 <div class="passi" aria-hidden="true">${titoli.map((_,i)=>`<i class="${i<k?'fatta':i===k?'ora':''}"></i>`).join('')}</div>
 ${k===0?offBanner():''}
 ${[passoCosa,passoQuando,passoDove,passoDettagli][k](D,s,owner)}
 </main>
 <div class="azione"><div><div class="grow">${n?`<div class="num" style="font-size:21px;font-weight:700">${maiu(euro(s.prezzo))}</div><div class="note">${s.prezzo?(owner?'prezzo di listino':'prezzo indicativo')+', ':''}circa ${s.durata}</div>`:'<div class="note">Scegli uno o più lavori</div>'}</div>
 ${k<3?`<button class="btn main" data-passo="1">Avanti</button>`:`<button class="btn main" id="b-ok">${owner?'Aggiungi lavoro':'Controlla e invia'}</button>`}</div></div>`}
function passoCosa(D){return `<div class="grid2">${SERVIZI.map(x=>{const on=D.servizi.includes(x.id);return `<button class="svc" data-svcpick="${x.id}" aria-pressed="${on}">${svg(x.ico,30,1.8)}<span class="spunta">${svg('ok',16,3)}</span><b>${x.nome}</b><small>${listino(x)}, ${x.durata}</small></button>`}).join('')}</div>`}
function passoQuando(D,s,owner){
 const days=[];for(let i=owner?0:1;days.length<18&&i<90;i++){const d=addDays(today(),i);if(orario(d))days.push(d)}
 const free=freeTimes(D.data,s.min),parti=[['Mattina',0,13],['Pomeriggio',13,18],['Sera',18,24]].map(([t,a,b])=>[t,free.filter(o=>toM(o)>=a*60&&toM(o)<b*60)]).filter(x=>x[1].length);
 return `<div class="days">${days.map(d=>{const full=!freeTimes(d,s.min).length,p=parse(d);return `<button class="day" data-f="data" data-v="${d}" aria-pressed="${D.data===d}" aria-label="${giornoL(d)}${full?', nessun orario libero':''}" ${full?'disabled style="opacity:.45"':''}><small>${GG[p.getDay()]}</small><b>${p.getDate()}</b><small>${full?'pieno':MM[p.getMonth()]}</small></button>`}).join('')}</div>
 ${s.min>210?`<div class="note">Per questi lavori servono circa ${s.durata}: vedi solo i giorni con abbastanza tempo.</div>`:''}
 <div class="lab">${maiu(giornoL(D.data))}</div>
 ${parti.length?parti.map(([t,L])=>`<div class="note" style="margin-bottom:-8px">${t}</div><div class="grid3">${L.map(o=>`<button class="chip" data-f="ora" data-v="${o}" aria-pressed="${D.ora===o}">${o}</button>`).join('')}</div>`).join(''):`<div class="empty">In questo giorno non c'è un orario libero abbastanza lungo. Prova un altro giorno.</div>`}
 ${D.ora?`<div class="note">Dalle ${D.ora} alle ${toS(toM(D.ora)+s.min)}, se tutto va come previsto.</div>`:''}`}
function campoIndirizzo(D){return `<div id="b-pac" style="display:none;flex-direction:column;gap:4px"><span class="note">Cerca su Google Maps</span></div>
 <label class="f">${PAC?'Indirizzo scelto (puoi correggerlo)':'Via, numero civico e città'}<input class="in" id="b-ind" data-f="indirizzo" value="${esc(D.indirizzo)}" autocomplete="street-address" placeholder="Es. via Adriatica 35, Montalto di Castro"></label>
 <div class="wrap" style="align-items:center"><span class="tag ${geo(D.indirizzo)[0]}" id="b-geo" aria-live="polite">${geo(D.indirizzo)[1]}</span><a id="b-map-open" href="${esc(mapsSearch(D.indirizzo))}" target="_blank" rel="noopener" style="padding:8px 0;font-weight:600">Controlla sulla mappa</a></div>`}
function passoDove(D,s,owner){
 if(owner){const C=clienti().sort((a,b)=>b.ultimo.localeCompare(a.ultimo)).slice(0,8);
  return `${C.length?`<div class="lab">Clienti recenti</div><div class="wrap">${C.map(c=>`<button class="chip" data-cli="${esc(c.k)}" aria-pressed="${tel(D.telefono)===tel(c.tel)&&!!tel(c.tel)}">${esc(c.nome)}</button>`).join('')}</div>`:''}
  <label class="f">Nome e cognome<input class="in" id="b-nome" data-f="nome" value="${esc(D.nome)}" autocomplete="off"></label>
  <label class="f">Telefono<input class="in" id="b-tel" data-f="telefono" value="${esc(D.telefono)}" type="tel" autocomplete="off"></label>${campoIndirizzo(D)}`}
 return `${savedAddr().length?`<div class="lista">${savedAddr().map((x,i)=>{const on=akey(D.indirizzo)===akey(x.indirizzo);return `<button class="voce" data-addr="${i}" aria-pressed="${on}">${svg('pin',24)}<span class="grow"><b>${esc(x.indirizzo)}</b></span>${on?svg('ok',22,3):''}</button>`}).join('')}</div><div class="lab">Oppure un altro indirizzo</div>`:''}${campoIndirizzo(D)}`}
function passoDettagli(D,s,owner){const F=D.fotos||[];
 return `<div class="lab">Foto del giardino<small>${owner?'Fino a 6, se il cliente te le ha mandate.':'Fino a 6. Aiutano il giardiniere a capire il lavoro e a darti un prezzo giusto.'}</small></div>
 ${F.length?`<div class="grid3">${F.map((f,i)=>`<div style="position:relative"><img src="${esc(fotoUrl(f))}" alt="Foto ${i+1}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block"><button class="back" data-delfoto="${i}" aria-label="Togli foto ${i+1}" style="position:absolute;top:4px;right:4px">${svg('x',18,2.6)}</button></div>`).join('')}</div>`:''}
 ${F.length<6?`<label class="btn" for="b-foto">${svg('cam',22)}${F.length?'Aggiungi altre foto':'Aggiungi foto'}</label><input type="file" id="b-foto" accept="image/*" multiple style="position:absolute;width:1px;height:1px;opacity:0">`:''}
 <label class="f">Note<textarea class="in" id="b-note" data-f="note" placeholder="Es. cancello verde, c'è un cane, siepe di 20 metri">${esc(D.note)}</textarea></label>
 <div class="lab">Ogni quanto?${D.ripeti?'<small>Alla fine di ogni lavoro fissiamo da soli il prossimo.</small>':''}</div>
 <div class="wrap">${RIP.map(([k,t])=>`<button class="chip" data-f="ripeti" data-v="${k}" aria-pressed="${(D.ripeti||'')===k}">${t}</button>`).join('')}</div>`}
function vCBook(){if(!logged())return needLogin('Prenota un lavoro','cliente-prenota');return bookForm(false)}
function timeline(j){const k=STATI.indexOf(j.stato);return `<div class="fasi">${prato(fasiDi(j))}</div><div class="note" style="margin-top:-6px"><b style="color:var(--ink);font-weight:600">${FASI[k]||''}</b>${FASI[k+1]?', poi: '+FASI[k+1].toLowerCase():''}</div>`}
function vCJobs(){
 if(!logged())return needLogin('I miei lavori','cliente-lavori');
 const m=myJobs().sort((a,b)=>(a.data+a.ora).localeCompare(b.data+b.ora));
 const fut=m.filter(j=>active(j)&&j.stato!=='completata'),past=m.filter(j=>!active(j)||j.stato==='completata').reverse();
 return `<main><h1>I miei lavori</h1>${offBanner()}
 ${fut.length?fut.map(j=>{const s=svcInfo(j),h=(parse(j.data).getTime()+toM(j.ora)*6e4-Date.now())/36e5,pr=priceOf(j),conf=j.stato!=='richiesta';return `<div class="card">
  <div class="row" style="align-items:flex-start"><div class="grow"><h2>${esc(s.nome)}${partTag(j)}</h2><div style="margin-top:4px">${maiu(giornoB(j.data))}, ${esc(j.ora)}–${fineDi(j)}</div></div><b class="num" style="font-size:20px">${pr==null?'':pr===0?'Gratis':pr+' €'}</b></div>
  ${timeline(j)}
  ${j.avviso?`<div class="banner">${esc(j.avviso)}</div>`:''}
  <div class="note">${esc(j.indirizzo||'Indirizzo non indicato')}${ripOf(j)?`<br>${ripTxt(ripOf(j))}`:''}<br>${pr==null?'Il giardiniere ti dirà il prezzo dopo aver visto il lavoro.':conf?'Prezzo confermato dal giardiniere.':'Prezzo indicativo: il giardiniere lo conferma con la prenotazione.'}</div>
  ${(j.fotos||[]).length?`<button class="fotine" data-gal="${esc(j.id)}" aria-label="Apri le tue foto">${j.fotos.map(f=>`<img src="${esc(fotoUrl(f))}" alt="">`).join('')}</button>`:''}
  <div class="grid2"><a class="btn small" href="#cliente-chat">${svg('chat',20)}Scrivi</a>${['richiesta','confermata'].includes(j.stato)&&h>=24?`<button class="btn small rosso" data-cancel="${esc(j.id)}">Annulla</button>`:CONT.telefono?`<a class="btn small" href="${esc(telUrl(CONT.telefono))}">${svg('phone',20)}Chiama</a>`:''}</div>
  ${['richiesta','confermata'].includes(j.stato)?`<div class="note">${h<24?'Manca meno di un giorno: per annullare contatta il giardiniere.':'Puoi annullare gratis fino a 24 ore prima.'}</div>`:''}
 </div>`}).join(''):`<div class="empty"><b>Nessun lavoro in programma</b><a class="btn main" href="#cliente-prenota">Prenota un lavoro</a></div>`}
 ${past.length?`<div class="lab">Lavori passati</div><div class="lista">${past.map(j=>`<div><div class="grow"><b style="font-weight:600">${esc(svcInfo(j).nome)}</b><div class="note">${fmt(j.data)}${j.stato==='completata'?`, ${esc(j.totale??0)} €${j.pagamento?' pagati':' da pagare'}`:', annullato'}</div>${j.notaCliente?`<div class="note">Dal giardiniere: ${esc(j.notaCliente)}</div>`:''}</div><button class="btn small" data-ancora="${esc(j.id)}">Rifai</button></div>`).join('')}</div>`:''}
 </main>${nav('cliente','cliente-lavori')}`}
/* istruzioni per l'anteprima, una per servizio */
const AI_FX={taglio:'mow the lawn: short, even, freshly cut green grass with clean edges',siepi:'trim the hedges: neat straight sides and a flat top, tidy shape',
 potatura:'prune the trees and shrubs: remove dead and overgrown branches, tidy balanced shape',foglie:'remove all fallen leaves and debris from lawn, paths and flower beds',
 irrigazione:'make the lawn and plants look healthy and well watered, evenly green',sopralluogo:''};
const AI_IT={taglio:'prato tagliato',siepi:'siepi rifilate',potatura:'piante potate',foglie:'foglie raccolte',irrigazione:'prato e piante ben irrigati',sopralluogo:''};
function vCSent(){const j=S.pending;if(!j)return `<main><div class="empty"><b>Nessuna richiesta da inviare</b><a class="btn main" href="#cliente-prenota">Prenota un lavoro</a></div></main>${nav('cliente','cliente-prenota')}`;
 const f=j.fotos||[],fx=idsOf(j).filter(id=>AI_FX[id]),s=svcInfo(j);
 const v=(i,t,x)=>`<div>${svg(i,24)}<div class="grow"><div class="note">${t}</div><b style="font-weight:600">${x}</b></div></div>`;
 return `<main class="con-azione"><div class="top"><a class="back" href="#cliente-prenota" aria-label="Torna a modificare">${svg('back')}</a><h1 style="font-size:24px">Controlla e invia</h1></div>
 <div class="lista" style="--x:0">${v('tool','Lavoro',esc(s.nome))}${v('today','Quando',`${maiu(giornoL(j.data))}, ${esc(j.ora)}–${fineDi(j)}`)}${v('pin','Dove',esc(j.indirizzo))}${v('cash','Prezzo indicativo',maiu(euro(s.prezzo)))}${j.ripeti?v('swap','Si ripete',ripTxt(j.ripeti)):''}${j.note?v('jobs','Note',esc(j.note)):''}${f.length?v('cam','Foto',f.length+(f.length>1?' foto allegate':' foto allegata')):''}</div>
 ${f.length&&fx.length&&(GEMINI_PROXY||!STANDALONE)?`<div class="card"><h3>Come sarà il tuo giardino</h3>
  ${f.length>1?`<div class="grid3">${f.map((x,i)=>`<button data-aipick="${i}" aria-pressed="${(S.aiPick||0)===i}" style="padding:0;border:3px solid ${(S.aiPick||0)===i?'var(--amber)':'transparent'};border-radius:12px;background:none;cursor:pointer" aria-label="Foto ${i+1}"><img src="${esc(fotoUrl(x))}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:9px;display:block"></button>`).join('')}</div>`:''}
  <button class="btn" id="ai-go">Guarda un'anteprima del risultato</button><div id="ai-out" aria-live="polite" style="display:flex;flex-direction:column;gap:10px"></div></div>`:''}
 <div class="note">Il giardiniere riceve subito la richiesta. Il lavoro è fissato quando la conferma.</div>
 </main><div class="azione"><div><button class="btn rosso" id="cancel-req" style="min-width:0">Annulla</button><button class="btn main grow" id="send-req">Invia richiesta</button></div></div>`}
async function fotoBlob(f){const u=fotoUrl(f);if(!u)throw new Error('foto');if(u.startsWith('data:')){const[h,b]=u.split(',');const bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:h.slice(5).split(';')[0]})}const r=await fetch(u);return await r.blob()}
const b64=bl=>new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result).split(',')[1]);fr.onerror=rej;fr.readAsDataURL(bl)});
async function runAI(){const j=S.pending,out=document.getElementById('ai-out'),btn=document.getElementById('ai-go');if(!j||!out)return;
 const f=(j.fotos||[])[S.aiPick||0],fx=idsOf(j).map(id=>AI_FX[id]).filter(Boolean);btn.disabled=true;out.textContent='Sto preparando l\'anteprima…';
 try{const blob=await shrink(await fotoBlob(f),1024,.85);
  if(GEMINI_PROXY){const prompt=`Edit this photo of a garden to show how it will look right after a professional gardener finishes the job. Keep the same camera angle, house, objects, people, light and season. Change only: ${fx.join('; ')}. Photorealistic, natural result.`;
   const r=await fetch(GEMINI_PROXY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:await b64(blob),mime:'image/jpeg',prompt})});const d=await r.json();if(!d.image)throw new Error('vuoto');
   out.innerHTML=`<div class="grid2"><figure style="margin:0"><img src="${esc(fotoUrl(f))}" alt="Prima" style="width:100%;border-radius:12px"><figcaption class="note">Prima</figcaption></figure><figure style="margin:0"><img id="ai-img" alt="Dopo, anteprima generata" style="width:100%;border-radius:12px"><figcaption class="note">Dopo (anteprima AI)</figcaption></figure></div><div class="note">Immagine generata dall'intelligenza artificiale: è un'idea del risultato, non una promessa.</div>`;
   document.getElementById('ai-img').src='data:'+(String(d.mime||'image/png').replace(/[^a-z\/]/g,''))+';base64,'+String(d.image).replace(/[^A-Za-z0-9+\/=]/g,'');return}
  const sm=await window.claude?.use?.('sample');const lim=sm?await sm.limits():null;if(!sm||!lim?.images)throw new Error('nessuna');
  const L=idsOf(j).map(id=>svcOf(id).nome).join(', ');
  out.textContent='';const p=document.createElement('div');p.className='banner';p.style.fontSize='15px';out.appendChild(p);
  await sm(`Sei il giardiniere che farà questo lavoro. Guarda la foto del giardino del cliente. Lavori prenotati: ${L}. Descrivi in italiano, in 3-4 frasi semplici e concrete, come apparirà QUESTO giardino appena finito il lavoro, nominando ciò che si vede davvero nella foto (prato, siepi, alberi, vialetti...). Non inventare elementi che non si vedono. Niente prezzi, niente elenchi, niente saluti.`,{images:[blob],modelTier:'default',onText:({text})=>{p.textContent=text}});
  const n=document.createElement('div');n.className='note';n.textContent='Anteprima a parole. Con l\'app pubblicata qui vedrai anche la foto modificata dall\'intelligenza artificiale.';out.appendChild(n)}
 catch(e){out.textContent=e?.code==='not_granted'?'Anteprima non autorizzata.':'Anteprima non disponibile in questa versione dell\'app. Sarà attiva con l\'app pubblicata.'}finally{btn.disabled=false}}
function vCProf(){
 const N=c=>`<main><h1>Profilo</h1>${offBanner()}${c}</main>${nav('cliente','cliente-profilo')}`;
 if(usr&&!acctReady)return N('<div class="empty">Caricamento…</div>');
 const m=S.pmode;
 if(logged()&&m!=='modifica'){const p=prof();const ini=(p.nome||'?').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();
  return N(`<div class="card"><div class="row"><span class="persona">${esc(ini)}</span><div class="grow"><h2 style="font-size:20px">${esc(p.nome)}</h2><div class="note">Account attivo</div></div></div>
  <div class="row" style="font-size:14px"><span class="grow note">Telefono</span><b>${esc(p.telefono)}</b></div>
  ${p.email?`<div class="row" style="font-size:14px"><span class="grow note">Email</span><b>${esc(p.email)}</b></div>`:''}
  </div>
  <div class="card"><div class="lab">Indirizzi salvati</div>
  ${savedAddr().length?savedAddr().map((x,i)=>`<div class="row" style="font-size:14px"><span style="color:var(--green)">${svg('pin',18)}</span><div class="grow"><b>${esc(x.indirizzo)}</b>${mapsOk(x.mappa)?` · <a href="${esc(mapLink(x.mappa))}" target="_blank" rel="noopener">posizione</a>`:''}</div><button class="btn small" data-deladdr="${i}" aria-label="Rimuovi ${esc(x.indirizzo)}">Rimuovi</button></div>`).join(''):'<div class="note">Nessuno per ora: lo salviamo da solo quando prenoti il primo lavoro.</div>'}</div>
  <button class="btn main" data-pm="modifica">Modifica i miei dati</button>
  <button class="btn" id="a-out">${svg('out',20)}Esci</button>
  <button class="btn" id="a-del" style="color:var(--red)">Elimina account</button>
  <div class="note">I tuoi dati servono solo a gestire le prenotazioni. Uscendo, restano salvati: per rientrare tocca Accedi.</div>`)}
 if(m==='accedi')return N(`<div class="top" style="justify-content:flex-start"><button class="back" data-pm="" aria-label="Indietro">${svg('back')}</button><h2 style="font-size:22px">Accedi</h2></div>
  <div class="sub">Inserisci il nome e il telefono che hai usato per registrarti.</div>
  <div class="card">
  <label class="f">Nome e cognome<input class="in" id="l-nome" autocomplete="name"></label>
  <label class="f">Telefono<input class="in" id="l-tel" type="tel" autocomplete="tel"></label></div>
  <div class="note" id="l-err" style="color:var(--red)" aria-live="polite"></div>
  <button class="btn main" id="l-ok">Accedi</button>
  <div class="note" style="text-align:center">Non hai un account? <button class="btn small" data-pm="registra" style="display:inline-flex;margin-inline-start:6px">Registrati</button></div>`);
 if(m==='registra'||m==='modifica'){const p=m==='modifica'?prof():{...EMPTY};
  return N(`<div class="top" style="justify-content:flex-start"><button class="back" data-pm="" aria-label="Indietro">${svg('back')}</button><h2 style="font-size:22px">${m==='registra'?'Crea il tuo account':'Modifica i tuoi dati'}</h2></div>
  <div class="card">
  <label class="f">Nome e cognome *<input class="in" id="r-nome" value="${esc(p.nome)}" autocomplete="name"></label>
  <label class="f">Telefono *<input class="in" id="r-tel" value="${esc(p.telefono)}" type="tel" autocomplete="tel"${FBC&&m==='modifica'?' readonly':''}></label>${FBC&&m==='modifica'?'<div class="note">Il telefono serve per entrare: per cambiarlo crea un nuovo account.</div>':''}
  <label class="f">Email (facoltativa)<input class="in" id="r-mail" value="${esc(p.email)}" type="email" autocomplete="email"></label></div>
  ${m==='registra'?'<div class="note">L\'indirizzo del giardino e la posizione li indichi quando prenoti un lavoro: l\'app li ricorda per le volte dopo.</div>':''}
  ${m==='registra'?`<label class="row" style="font-size:14px;min-height:44px"><input type="checkbox" id="r-ok2" style="width:22px;height:22px;accent-color:#1E6A38;flex:none">Accetto che i miei dati siano usati per gestire le prenotazioni</label>`:''}
  <div class="note" id="r-err" style="color:var(--red)" aria-live="polite"></div>
  <button class="btn main" id="r-save">${m==='registra'?'Registrati':'Salva modifiche'}</button>`)}
 const has=!!account();
 return N(`<div class="hero"><div class="dentro"><h2>Accedi o registrati</h2><div class="sub">Con un account prenoti in pochi tocchi, ritrovi i tuoi lavori e parli con il giardiniere.</div></div>${prato(Array(9).fill(""))}</div>
 ${has?`<div class="card"><b>Bentornato${account().nome?', '+esc(account().nome.split(' ')[0]):''}!</b><span class="sub">${FBC?'Sei già dentro con il tuo account.':'Hai già un account su questo profilo.'}</span><button class="btn main" id="a-in">Accedi</button></div>`
 :`<button class="btn main" data-pm="registra">Registrati</button><button class="btn" id="a-in">Ho già un account: accedi</button>`}
 <div class="note" id="a-msg" aria-live="polite"></div>
 <div class="note">${FBC?'Il tuo account vale su qualsiasi telefono: per entrare bastano nome e telefono.':usr?'L\'accesso usa l\'account con cui hai aperto questa app: niente password da ricordare.':'In questa visualizzazione l\'account resta salvato solo su questo dispositivo.'}</div>`)}

/* ----- TITOLARE ----- */
function jobCard(j,full){const s=svcInfo(j),c=chatDi(j),mosso=j.data<=today();
 if(j.stato==='completata')return `<div class="job chiuso"><div class="row"><span class="grow"><b style="font-weight:600">${esc(s.nome)}</b><br><span class="note">${esc(j.nome)}, ${esc(j.ora)}</span></span><div style="text-align:end"><b>${esc(j.totale??0)} €</b><br><span class="note">${esc(j.pagamento||'da incassare')}</span></div></div>${j.pagamento?'':`<button class="btn small" data-paga="${esc(j.id)}">Segna come pagato</button>`}</div>`;
 const pr=priceOf(j),urto=j.stato==='richiesta'&&busy(j.data,j.ora,minOf(j),j.id);
 const act=j.stato==='richiesta'?`<div class="grid2"><button class="btn" data-act="sposta" data-id="${esc(j.id)}">Cambia orario</button><button class="btn main" data-act="confermata" data-id="${esc(j.id)}">Conferma</button></div>`
  :j.stato==='confermata'&&mosso?`<button class="btn main" data-act="in viaggio" data-id="${esc(j.id)}">Parto adesso</button>`
  :j.stato==='in viaggio'?`<button class="btn main" data-act="in corso" data-id="${esc(j.id)}">Inizia il lavoro</button>`
  :j.stato==='in corso'?`<button class="btn dark" data-act="chiudi" data-id="${esc(j.id)}">${svg('ok',22,2.6)}Lavoro finito</button>`:'';
 return `<article class="job ${['in viaggio','in corso'].includes(j.stato)?'live':''}" id="j-${esc(j.id)}">
 ${full?`<b>${maiu(giornoB(j.data))}</b>`:''}
 <div class="row"><span class="ore grow">${esc(j.ora)} <small>fino alle ${fineDi(j)}</small></span><span class="tag ${tagCls(j.stato)}">${tagTxt(j.stato)}</span></div>
 <div><h3>${esc(s.nome)}${partTag(j)}</h3><div style="margin-top:4px">${esc(j.nome)}</div><div class="note">${esc(j.indirizzo||'Indirizzo mancante')}</div>
 <div class="note">${pr==null?'Prezzo da decidere':pr===0?'Gratis':pr+' €'}${ripOf(j)?', '+ripTxt(ripOf(j)).toLowerCase():''}</div></div>
 ${j.note?`<div class="banner avv">${esc(j.note)}</div>`:''}
 ${urto?'<div class="banner">In questo orario hai già un altro lavoro.</div>':''}
 ${(j.fotos||[]).length?`<button class="fotine" data-gal="${esc(j.id)}" aria-label="Apri le foto di ${esc(j.nome)}">${j.fotos.map(f=>`<img src="${esc(fotoUrl(f))}" alt="">`).join('')}</button>`:''}
 ${act}
 <div class="tasti"><a class="tasto" href="${esc(navUrl(j))}" target="_blank" rel="noopener">${svg('nav',24)}Naviga</a>${tel(j.telefono)?`<a class="tasto" href="${esc(telUrl(j.telefono))}">${svg('phone',24)}Chiama</a>`:''}${c?`<button class="tasto" data-chat="${esc(c)}">${svg('chat',24)}Scrivi${daLeggere('t',chats[c])?'<em class="conta">1</em>':''}</button>`:tel(j.telefono)?`<a class="tasto" href="${esc(waUrl(j.telefono))}" target="_blank" rel="noopener">${svg('chat',24)}WhatsApp</a>`:''}<button class="tasto" data-menu="${esc(j.id)}">${svg('more',24)}Altro</button></div>
 </article>`}
/* tutto quello che serve meno spesso sta qui, un tocco più in là */
function jobMenu(id){const j=jobs.find(x=>x.id===id);if(!j)return;const v=(a,i,t,n,cls='')=>`<button class="voce ${cls}" ${a}>${svg(i,24)}<span class="grow"><b>${t}</b>${n?`<span class="note">${n}</span>`:''}</span></button>`,I=`data-id="${esc(j.id)}"`;
 openModal(`<div class="row"><div class="grow"><h2>${esc(svcInfo(j).nome)}</h2><div class="sub">${esc(j.nome)}, ${fmt(j.data)} alle ${esc(j.ora)}</div></div><button class="back" data-close aria-label="Chiudi">${svg('x')}</button></div>
 <div class="card row"><span class="grow"><b style="font-weight:600">Durata</b><br><span class="note">finisce alle ${fineDi(j)}</span></span><button class="back" data-mdq="-30" style="background:var(--soft)" aria-label="Togli mezz'ora">${svg('minus',22,2.6)}</button><b class="num" style="min-width:58px;text-align:center;font-size:18px">${durTxt(minOf(j))}</b><button class="back" data-mdq="30" style="background:var(--soft)" aria-label="Aggiungi mezz'ora">${svg('plus',22,2.6)}</button></div>
 <div class="lista">${v(`data-act="sposta" ${I}`,'cal','Sposta','Altro giorno o altra ora')}${v(`data-edit="${esc(j.id)}"`,'edit','Modifica','Servizi, prezzo, durata e note')}${v(`data-split="${esc(j.id)}"`,'swap','Dividi in più giorni')}${v(`data-rain1="${esc(j.id)}"`,'rain','Rinvia per maltempo','Al primo giorno libero')}${['confermata','in viaggio'].includes(j.stato)?v(`data-act="chiudi" ${I}`,'ok','Segna come finito'):''}${v(`data-act="annullata" ${I}`,'x',j.stato==='richiesta'?'Rifiuta la richiesta':'Annulla il lavoro')}</div>`);
 bind();document.querySelectorAll('[data-mdq]').forEach(b=>b.onclick=async()=>{await quickDur(id,+b.dataset.mdq);if(!document.getElementById('k-push'))jobMenu(id)})}
function vTAgenda(){
 const list=dayJobs(S.day),open=list.filter(j=>j.stato!=='completata'),oggi=S.day===today();
 const prev=list.reduce((t,j)=>t+(j.stato==='completata'?+j.totale||0:priceOf(j)||0),0),nReq=jobs.filter(j=>j.stato==='richiesta').length;
 const kit=[...new Set(list.flatMap(j=>svcInfo(j).attrezzi||[]))],o=orario(S.day),fatti=list.length-open.length;
 const tappe=open.filter(j=>j.indirizzo||coords(j.mappa));
 return `<main>
 <div class="hero"><div class="dentro"><div class="row" style="gap:6px"><button class="back" data-day="-1" aria-label="Giorno prima" style="background:rgba(255,255,255,.14);color:#fff">${svg('left')}</button>
 <div class="grow" style="text-align:center"><h1 style="font-size:25px">${maiu(S.day===today()||S.day===addDays(today(),1)?giornoB(S.day):GGL[parse(S.day).getDay()])}</h1><div class="sub">${parse(S.day).getDate()} ${MESI[parse(S.day).getMonth()].toLowerCase()}</div></div>
 <button class="back" data-day="1" aria-label="Giorno dopo" style="background:rgba(255,255,255,.14);color:#fff">${svg('right')}</button></div>
 <div style="text-align:center;font-size:17px;margin-top:4px">${list.length?`${fatti?`${fatti} di ${list.length} lavori fatti`:list.length+(list.length>1?' lavori':' lavoro')}, fine alle ${toS(Math.max(...list.map(j=>toM(j.ora)+minOf(j))))}<br><b>${prev} € previsti</b>`:o?`Giornata libera, orario ${o[0]}–${o[1]}`:'Giorno di chiusura'}</div></div>
 ${pratoGiorno(list)}</div>
 ${offBanner()}
 ${oggi?'':`<button class="btn small" data-today style="align-self:center">Torna a oggi</button>`}
 ${nReq&&oggi?`<a class="banner avv" href="#titolare-richieste">${svg('inbox',24)}<span class="grow">${nReq>1?nReq+' richieste da confermare':'Una richiesta da confermare'}</span>${svg('right',20)}</a>`:''}
 ${open.length?`<div class="${tappe.length>1?'grid2':'row'}">${tappe.length>1?`<a class="btn small" href="${esc(percorso(tappe))}" target="_blank" rel="noopener">${svg('nav',20)}Percorso</a>`:''}<button class="btn small" id="t-rain">${svg('rain',20)}Maltempo</button></div>`:''}
 ${list.length?furgone(S.day,kit)+list.map(j=>jobCard(j)).join(''):`<div class="empty"><b>Nessun lavoro</b><span>Aggiungi qui i lavori che prendi al telefono.</span></div>`}
 </main><a class="btn main nuovo" href="#titolare-nuovo">${svg('plus',22,2.6)}Nuovo lavoro</a>${nav('titolare','titolare')}`}
/* tutte le tappe del giorno in Google Maps, nell'ordine degli orari */
function percorso(L){const p=j=>{const c=coords(j.mappa);return c?c.join(','):j.indirizzo},P=L.slice(0,10).map(p);
 return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+encodeURIComponent(P[P.length-1])+'&waypoints='+encodeURIComponent(P.slice(0,-1).join('|'))}
function vTNew(){return bookForm(true)}
function vTReq(){const r=jobs.filter(j=>j.stato==='richiesta').sort((a,b)=>(a.data+a.ora).localeCompare(b.data+b.ora));
 return `<main><h1>Richieste</h1>${offBanner()}
 ${r.length?r.map(j=>jobCard(j,true)).join(''):`<div class="empty"><b>Hai risposto a tutti</b><span>Le nuove prenotazioni dei clienti arrivano qui.</span></div>`}
 </main>${nav('titolare','titolare-richieste')}`}
const nTel=t=>tel(t).replace(/^(\+39|0039)/,'');
function clienti(){const m={};jobs.forEach(j=>{const k=nTel(j.telefono)||j.nome,c=m[k]=m[k]||{k,nome:j.nome,tel:j.telefono,ind:'',n:0,spesa:0,ultimo:'',uid:'',L:[]};c.L.push(j);c.n++;if(j.stato==='completata')c.spesa+=+j.totale||0;if(j.data>=c.ultimo){c.ultimo=j.data;c.nome=j.nome;c.ind=j.indirizzo||c.ind}c.uid=c.uid||chatDi(j);c.ric=c.ric||!!ripOf(j)&&active(j)&&j.stato!=='completata'});
 /* chi si è registrato nell'app compare anche se non ha ancora prenotato */
 Object.entries(utenti).forEach(([id,u])=>{const k=nTel(u.telefono)||u.nome;if(!k)return;const c=m[k]=m[k]||{k,nome:u.nome||'Cliente',tel:u.telefono||'',ind:'',n:0,spesa:0,ultimo:'',uid:'',L:[]};c.uid=id});
 return Object.values(m).sort((a,b)=>a.nome.localeCompare(b.nome,'it'))}
const testata=t=>`<div class="top"><a class="back" href="#titolare-altro" aria-label="Indietro">${svg('back')}</a><h1 style="font-size:24px">${t}</h1></div>`;
function vTClients(){const L=clienti();
 return `<main>${testata('Clienti')}
 ${L.length?`<input class="in" id="c-cerca" type="search" placeholder="Cerca nome, via o telefono" aria-label="Cerca un cliente">
 <div class="lista">${L.map(c=>`<button class="voce" data-scheda="${esc(c.k)}" data-t="${esc((c.nome+' '+c.ind+' '+tel(c.tel)).toLowerCase())}"><span class="persona">${esc(ini(c.nome))}</span><span class="grow"><b>${esc(c.nome)}</b><span class="note">${esc(c.ind||c.tel)}</span></span>${c.ric?'<span class="tag t-confermata">Fisso</span>':''}</button>`).join('')}</div>`:`<div class="empty"><b>Ancora nessun cliente</b><span>Compaiono da soli quando si registrano o prenotano.</span></div>`}
 </main>${nav('titolare','titolare-altro')}`}
function schedaCliente(k){const c=clienti().find(x=>x.k===k);if(!c)return;
 openModal(`<div class="row"><span class="persona">${esc(ini(c.nome))}</span><div class="grow"><h2>${esc(c.nome)}</h2><div class="note">${esc(c.tel)}</div></div><button class="back" data-close aria-label="Chiudi">${svg('x')}</button></div>
 <div class="card" style="padding:8px"><div class="tasti">${tel(c.tel)?`<a class="tasto" href="${esc(telUrl(c.tel))}">${svg('phone',24)}Chiama</a><a class="tasto" href="${esc(waUrl(c.tel))}" target="_blank" rel="noopener">${svg('send',24)}WhatsApp</a>`:''}${c.uid?`<button class="tasto" data-chat="${esc(c.uid)}">${svg('chat',24)}Scrivi</button>`:''}${c.ind?`<a class="tasto" href="${esc(mapsSearch(c.ind))}" target="_blank" rel="noopener">${svg('pin',24)}Mappa</a>`:''}</div></div>
 <div class="note">${esc(c.ind)}</div>
 <div class="row"><b class="grow" style="font-weight:600">Lavori</b><span class="note">${c.spesa} € in totale</span></div>
 <div class="lista">${c.L.slice().sort((a,b)=>(b.data+b.ora).localeCompare(a.data+a.ora)).slice(0,20).map(j=>`<button class="voce" data-vai="${esc(j.data)}"><span class="grow"><b>${esc(svcInfo(j).nome)}</b><span class="note">${fmt(j.data)} ${parse(j.data).getFullYear()}</span></span><span class="tag ${tagCls(j.stato)}">${tagTxt(j.stato)}</span></button>`).join('')}</div>
 <button class="btn main" id="sc-nuovo">Nuovo lavoro per ${esc(c.nome.split(' ')[0])}</button>`);
 bind();document.getElementById('sc-nuovo').onclick=()=>{S.draft=null;draftInit(true);Object.assign(S.draft,{nome:c.nome,telefono:c.tel,indirizzo:c.ind||''});go('titolare-nuovo')}}
const MESI=['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
const dayJobs=d=>jobs.filter(j=>j.data===d&&active(j)).sort((a,b)=>a.ora.localeCompare(b.ora));
const lunedi=d=>addDays(d,-((parse(d).getDay()+6)%7));
const segno=j=>j.stato==='completata'?'fatta':j.stato==='richiesta'?'att':'';
function vTCal(){const mese=S.cview==='mese';
 return `<main><div class="scelta" role="group" aria-label="Vista"><button data-cview="sett" aria-pressed="${!mese}">Settimana</button><button data-cview="mese" aria-pressed="${mese}">Mese</button></div>${offBanner()}
 ${mese?calMese():calSett()}
 </main><a class="btn main nuovo" href="#titolare-nuovo">${svg('plus',22,2.6)}Nuovo lavoro</a>${nav('titolare','titolare-calendario')}`}
function calSett(){const w=lunedi(S.wk||today()),G=[...Array(7)].map((_,i)=>addDays(w,i)),a=parse(G[0]),b=parse(G[6]),tutti=G.flatMap(dayJobs);
 const ore=tutti.reduce((t,j)=>t+minOf(j),0),eur=tutti.reduce((t,j)=>t+(j.stato==='completata'?+j.totale||0:priceOf(j)||0),0),qui=w===lunedi(today());
 return `<div class="top"><button class="back" data-wk="-7" aria-label="Settimana prima">${svg('left')}</button><div class="grow" style="text-align:center"><h1 style="font-size:22px">${a.getMonth()===b.getMonth()?a.getDate():a.getDate()+' '+MM[a.getMonth()]}–${b.getDate()} ${a.getMonth()===b.getMonth()?MESI[b.getMonth()].toLowerCase():MM[b.getMonth()]}</h1><div class="note">${tutti.length?`${tutti.length} ${tutti.length>1?'lavori':'lavoro'}, ${durTxt(ore)}, ${eur} €`:'Settimana libera'}</div></div><button class="back" data-wk="7" aria-label="Settimana dopo">${svg('right')}</button></div>
 ${qui?'':'<button class="btn small" data-wk="0" style="align-self:center">Torna a questa settimana</button>'}
 <div class="sett">${G.map(d=>{const L=dayJobs(d),o=orario(d),p=parse(d);
  if(!L.length&&!o)return `<button class="gg off ${d===today()?'oggi':''}" data-openday="${d}"><span class="dt"><small>${GG[p.getDay()]}</small><b>${p.getDate()}</b></span><span>Chiuso</span></button>`;
  const da=Math.min(o?toM(o[0]):1440,...L.map(j=>toM(j.ora))),al=Math.max(o?toM(o[1]):0,...L.map(j=>toM(j.ora)+minOf(j))),pc=x=>(x/(al-da)*100).toFixed(2)+'%';
  return `<button class="gg ${d===today()?'oggi':''}" data-openday="${d}" aria-label="${giornoL(d)}, ${L.length||'nessun'} ${L.length>1?'lavori':'lavoro'}"><span class="dt"><small>${GG[p.getDay()]}</small><b>${p.getDate()}</b></span><span>
  <span class="fascia" aria-hidden="true">${L.map(j=>`<i class="${segno(j)}" style="left:${pc(toM(j.ora)-da)};width:${pc(minOf(j))}"></i>`).join('')}</span>
  ${L.length?L.map(j=>`<span class="riga"><span class="o">${esc(j.ora)}</span><span class="s">${esc(svcInfo(j).nome)}, ${esc(j.nome)}</span></span>`).join(''):`<span class="note">Libero ${o[0]}–${o[1]}</span>`}</span></button>`}).join('')}</div>
 ${legenda()}<button class="btn small" data-hours style="align-self:flex-start">${svg('clock',20)}Orari di lavoro</button>`}
const legenda=()=>`<div class="legenda"><span><i></i>Confermato</span><span><i style="background:var(--amber)"></i>Da confermare</span><span><i style="background:var(--taglio2)"></i>Finito</span></div>`;
function calMese(){
 const m=S.cmonth||today().slice(0,7),[y,mo]=m.split('-').map(Number),sel=S.cday&&S.cday.startsWith(m)?S.cday:m===today().slice(0,7)?today():m+'-01';
 const pad0=(new Date(y,mo-1,1).getDay()+6)%7,n=new Date(y,mo,0).getDate(),cells=Array(pad0).fill('<span></span>');
 for(let g=1;g<=n;g++){const d=`${y}-${pad(mo)}-${pad(g)}`,L=dayJobs(d);
  cells.push(`<button class="cday ${d===today()?'oggi':''} ${!orario(d)&&!L.length?'off':''} ${speciale(d)?'spec':''}" data-cd="${d}" aria-pressed="${d===sel}" aria-label="${giornoL(d)}: ${L.length||'nessun'} ${L.length>1?'lavori':'lavoro'}"><b>${g}</b><span>${L.slice(0,4).map(j=>`<i class="${segno(j)}"></i>`).join('')}</span></button>`)}
 const L=dayJobs(sel),o=orario(sel);
 return `<div class="top"><button class="back" data-cm="-1" aria-label="Mese prima">${svg('left')}</button><h1 style="font-size:22px;text-align:center" class="grow">${MESI[mo-1]} ${y}</h1><button class="back" data-cm="1" aria-label="Mese dopo">${svg('right')}</button></div>
 ${m!==today().slice(0,7)?'<button class="btn small" data-cm="0" style="align-self:center">Torna a oggi</button>':''}
 <div class="cal">${['Lun','Mar','Mer','Gio','Ven','Sab','Dom'].map(x=>`<small>${x}</small>`).join('')}${cells.join('')}</div>
 ${legenda()}
 <div class="card" id="giorno"><div class="row"><div class="grow"><h2>${maiu(giornoL(sel))}</h2><div class="note">${o?'Orario '+o[0]+'–'+o[1]:'Chiuso'}${speciale(sel)?', solo per questo giorno':''}</div></div></div>
 ${L.length?L.map(j=>`<div class="riga" style="font-size:16px"><span class="o" style="width:50px">${esc(j.ora)}</span><span class="grow">${esc(svcInfo(j).nome)}<br><span class="note">${esc(j.nome)}</span></span>${j.stato==='confermata'?'':`<span class="tag ${tagCls(j.stato)}" style="align-self:center">${tagTxt(j.stato)}</span>`}</div>`).join(''):'<div class="note">Nessun lavoro in programma.</div>'}
 <div class="grid2"><button class="btn small" data-dayh="${sel}">Cambia orario</button><button class="btn small dark" data-openday="${sel}">Apri giornata</button></div></div>`}
function furgone(d,kit){const c=caricoDi(d),all=[...new Set([...kit,...(c.extra||[])])],n=all.filter(x=>c.presi.includes(x)).length,ok=all.length&&n===all.length;
 return `<details class="card fur" id="fur" ${S.furOpen?'open':''}><summary class="row"><span style="color:var(--green);display:flex">${svg('tool')}</span><b class="grow" style="font-weight:600">Da caricare sul furgone</b><span class="tag ${ok?'t-completata':'t-richiesta'}">${ok?'Pronto':n+' di '+all.length}</span><span class="chev" aria-hidden="true">${svg('right',20)}</span></summary>
 <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
 <div>${all.map(x=>{const on=c.presi.includes(x),ex=(c.extra||[]).includes(x)&&!kit.includes(x);return `<div class="row" style="gap:4px"><button class="ck" data-ck="${esc(x)}" data-ckd="${d}" aria-pressed="${on}"><span class="bx">${svg('ok',16,3.4)}</span><span class="grow">${esc(x)}</span></button>${ex?`<button class="back" data-ckdel="${esc(x)}" data-ckd="${d}" aria-label="Togli ${esc(x)}">${svg('x',18)}</button>`:''}</div>`}).join('')}</div>
 <div class="row" style="gap:8px"><input class="in grow" id="ck-new" aria-label="Aggiungi un oggetto" placeholder="Es. benzina" autocomplete="off"><button class="btn small" data-ckadd="${d}">Aggiungi</button></div>
 ${n?`<button class="btn small testo" data-ckreset="${d}" style="align-self:flex-start">Togli tutte le spunte</button>`:''}</div></details>`}
function openGallery(list,title){openModal(`<div class="row"><h2 class="grow" style="font-size:22px">${esc(title)}</h2><button class="back" data-close aria-label="Chiudi">${svg('x')}</button></div>
 ${list.map(x=>`<figure style="margin:0;display:flex;flex-direction:column;gap:6px"><img src="${esc(fotoUrl(x.f))}" alt="${esc(x.cap)}" style="width:100%;border-radius:14px;display:block"><figcaption class="note">${esc(x.cap)}</figcaption></figure>`).join('')}
 <button class="btn" data-close>Chiudi</button>`)}
function vTCash(){const done=jobs.filter(j=>j.stato==='completata'),m=S.mcash||today().slice(0,7),[y,mo]=m.split('-').map(Number);
 const tm=done.filter(j=>j.data.slice(0,7)===m),som=L=>L.reduce((t,j)=>t+(+j.totale||0),0),inc=done.filter(j=>!j.pagamento&&+j.totale>0).sort((a,b)=>a.data.localeCompare(b.data));
 const per=f=>{const o={};tm.forEach(j=>{const k=f(j);o[k]=(o[k]||0)+(+j.totale||0)});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
 const barre=(E,c)=>{const mx=Math.max(1,...E.map(e=>e[1]));return E.map(([k,v])=>`<div><div class="row" style="margin-bottom:4px"><span class="grow">${esc(k)}</span><b class="num">${v} €</b></div><div class="bar"><i style="width:${v/mx*100}%${c?';background:'+c:''}"></i></div></div>`).join('')};
 return `<main>${testata('Incassi')}
 <div class="hero"><div class="dentro"><div class="row" style="gap:6px"><button class="back" data-mc="-1" aria-label="Mese prima" style="background:rgba(255,255,255,.14);color:#fff">${svg('left')}</button><div class="grow" style="text-align:center"><div class="sub">${MESI[mo-1]} ${y}</div><div class="num" style="font-size:36px;font-weight:700">${som(tm)} €</div><div class="sub">${tm.length===1?'1 lavoro finito':tm.length+' lavori finiti'}</div></div><button class="back" data-mc="1" aria-label="Mese dopo" style="background:rgba(255,255,255,.14);color:#fff" ${m>=today().slice(0,7)?'disabled hidden':''}>${svg('right')}</button></div></div></div>
 ${inc.length?`<div class="row"><div class="lab grow">Da incassare</div><b class="num" style="font-size:18px;color:var(--amberink)">${som(inc)} €</b></div>
 <div class="lista">${inc.map(j=>`<div><span class="grow"><b style="font-weight:600">${esc(j.nome)}</b><br><span class="note">${esc(svcInfo(j).nome)}, ${fmt(j.data)}</span></span><b class="num">${+j.totale} €</b><button class="btn small" data-paga="${esc(j.id)}">Pagato</button></div>`).join('')}</div>`:''}
 ${tm.length?`<div class="card"><h3>Come ti hanno pagato</h3>${barre(per(j=>j.pagamento||'Da incassare'))}</div><div class="card"><h3>Quali lavori rendono</h3>${barre(per(j=>svcInfo(j).nome),'var(--amber)')}</div>`:'<div class="empty">In questo mese non ci sono lavori finiti.</div>'}
 </main>${nav('titolare','titolare-altro')}`}
function pagaDialog(id){const j=jobs.find(x=>x.id===id);if(!j)return;
 openModal(`<h2>Come ha pagato ${esc(j.nome)}?</h2><div class="sub">${esc(svcInfo(j).nome)}, ${esc(j.totale??0)} €</div><div class="grid3">${['Contanti','Carta','Bonifico'].map(p=>`<button class="btn" data-pg="${p}" style="padding:6px">${p}</button>`).join('')}</div><button class="btn testo" data-close>Non ancora</button>`);
 document.querySelectorAll('[data-pg]').forEach(b=>b.onclick=async()=>{try{await store.patch(id,{pagamento:b.dataset.pg});closeModal();toast('Segnato come pagato')}catch{toast('Non salvato: riprova')}})}
/* ----- ALTRO ----- */
function vTAltro(){const v=(a,i,t,n,tag='a')=>`<${tag} class="voce" ${a}>${svg(i,24)}<span class="grow"><b>${t}</b><span class="note">${n}</span></span>${svg('right',20)}</${tag}>`;
 const inc=jobs.filter(j=>j.stato==='completata'&&!j.pagamento).reduce((t,j)=>t+(+j.totale||0),0);
 return `<main><h1>Altro</h1>${offBanner()}
 <div class="lista">${v('href="#titolare-clienti"','users','Clienti',clienti().length+' in rubrica')}${v('href="#titolare-incassi"','cash','Incassi',inc?inc+' € da incassare':'Tutto incassato')}</div>
 <div class="lista">${v('data-hours','clock','Orari di lavoro','Quando i clienti possono prenotare','button')}${v('data-contatti','phone','I miei contatti',CONT.telefono?esc(CONT.telefono):'Aggiungi il telefono: i clienti potranno chiamarti','button')}${v('data-invita','send','Invita un cliente','Manda il link per installare l\'app','button')}${v('data-bell','bell','Avvisi',nOn('titolare')?'Attivi':'Spenti','button')}</div>
 ${FB&&canEdit?`<button class="btn" id="o-exit">${svg('out',20)}Esci</button>`:''}
 </main>${nav('titolare','titolare-altro')}`}
function contattiDialog(){openModal(`<h2>I miei contatti</h2><div class="sub">Chiunque usi l'app dei clienti li vede e può chiamarti.</div>
 <label class="f">Nome o nome dell'attività<input class="in" id="k-nome" value="${esc(CONT.nome)}" autocomplete="organization"></label>
 <label class="f">Telefono<input class="in" id="k-tel" type="tel" value="${esc(CONT.telefono)}" autocomplete="tel"></label>
 <div class="grid2"><button class="btn" data-close>Annulla</button><button class="btn main" id="k-ok">Salva</button></div>`);
 document.getElementById('k-ok').onclick=async()=>{const v={nome:document.getElementById('k-nome').value.trim().slice(0,60),telefono:document.getElementById('k-tel').value.trim().slice(0,20)};
  if(v.telefono&&tel(v.telefono).length<6)return toast('Controlla il numero di telefono');
  try{if(db)await db.doc('impostazioni/contatti').set(v);else ls.set('giard-contatti',v);CONT=v;closeModal();toast('Contatti salvati');render()}catch{toast('Non salvato: riprova')}}}
async function invita(){const url=new URL('../cliente/installa.html',location.href).href;
 try{if(navigator.share)await navigator.share({title:'Il tuo giardiniere',text:'Prenota i lavori del giardino da qui:',url});else{await navigator.clipboard.writeText(url);toast('Link copiato: incollalo in un messaggio')}}catch(e){if(e?.name!=='AbortError')openModal(`<h2>Link per i clienti</h2><div class="card" style="overflow-wrap:anywhere">${esc(url)}</div><button class="btn" data-close>Chiudi</button>`)}}

/* ---------- chat ----------
   Archivio: chat/{cliente} tiene nome, ultimo messaggio e cosa è stato letto; chat/{cliente}/messaggi i messaggi.
   da / ultimoDa: 'c' = cliente, 't' = titolare. t = ora del messaggio. Stesso formato della chat già pubblicata: non cambiare i nomi. */
let chats={},msgs=[],msgUid='',msgSub=null,utenti={},CONT={nome:'',telefono:''},chatVisti=null;
const LOCALE='locale';
if(STANDALONE&&!FBC){CONT={...CONT,...ls.get('giard-contatti',{})};chats=ls.get('giard-chat',{}).docs||{};
 addEventListener('storage',()=>{jobs=ls.get('giard-jobs',[]);chats=ls.get('giard-chat',{}).docs||{};if(msgUid)msgs=ls.get('giard-chat',{}).msgs?.[msgUid]||[];aggiornaChat()})}
const mioUid=()=>me||(FB?'':LOCALE);
const chatDi=j=>j.uid||(!FB&&S.prof&&tel(S.prof.telefono)===tel(j.telefono)&&tel(j.telefono)?LOCALE:'');
const daLeggere=(io,c)=>!!c&&!!c.ultimoDa&&c.ultimoDa!==io&&(c.agg||0)>(c[io==='t'?'lettoT':'lettoC']||0);
const nuoviMsg=io=>io==='t'?Object.values(chats).filter(c=>daLeggere('t',c)).length:logged()&&daLeggere('c',chats[mioUid()])?1:0;
const chatAperta=()=>{const r=route();return r==='cliente-chat'&&logged()?mioUid():r==='titolare-chat'?(S.chat||''):''};
async function scriviDoc(u,v){if(FB)return FB.fs.doc('chat/'+u).set(v,{merge:true});chats[u]={...chats[u],...v};const a=ls.get('giard-chat',{});ls.set('giard-chat',{...a,docs:chats})}
function apriChat(u){if(msgUid===u)return;if(msgSub){try{msgSub()}catch{}msgSub=null}msgUid=u;msgs=[];
 if(!FB){msgs=ls.get('giard-chat',{}).msgs?.[u]||[];return aggiornaChat()}
 msgSub=FB.fs.collection('chat/'+u+'/messaggi').orderBy('t').limitToLast(150).onSnapshot(sn=>{msgs=sn.docs.map(x=>({...x.data(),id:x.id}));aggiornaChat()},()=>{msgUid='';toast('Messaggi non disponibili: riprova tra poco')})}
function segnaLetto(u){const io=route().startsWith('titolare')?'t':'c',c=chats[u];if(daLeggere(io,c)&&document.visibilityState==='visible'){const k=io==='t'?'lettoT':'lettoC';c[k]=c.agg;scriviDoc(u,{[k]:c.agg}).catch(()=>{})}}
function aggiornaChat(){const b=document.getElementById('msgs'),u=chatAperta();
 if(b&&u===msgUid){const giu=innerHeight+scrollY>document.body.scrollHeight-160;b.innerHTML=msgHtml();const v=document.getElementById('m-vuota');if(v)v.hidden=msgs.length>0;segnaLetto(u);const n=document.querySelector('nav.tabs');if(n)n.outerHTML=nav(curApp(),route());if(giu)scrollTo(0,document.body.scrollHeight);return}safeRender()}
function msgHtml(){const io=route().startsWith('titolare')?'t':'c';let g='';
 return msgs.map(m=>{const t=new Date(+m.t||0),d=ymd(t),h=d!==g?`<div class="giorno">${d===addDays(today(),-1)?'Ieri':maiu(giornoB(d))}</div>`:'';g=d;const f=fotoUrl({data:m.foto});
  return `${h}<div class="msg ${m.da===io?'mio':''}">${f?`<button class="mfoto" data-zoom aria-label="Ingrandisci la foto"><img src="${esc(f)}" alt="Foto inviata"></button>`:''}${esc(m.testo)}<time>${pad(t.getHours())}:${pad(t.getMinutes())}</time></div>`}).join('')}
async function invia(testo,foto){const u=chatAperta(),io=route().startsWith('titolare')?'t':'c',t=Date.now();testo=String(testo||'').trim().slice(0,1000);if(!u||(!testo&&!foto))return;
 const m={testo,da:io,t,...(foto?{foto}:{})},c={ultimo:testo?testo.slice(0,90):'📷 Foto',agg:t,ultimoDa:io,uid:u,...(io==='c'?{nome:prof().nome,telefono:prof().telefono}:chats[u]?.nome?{}:contattoDi(u))};
 if(FB){const b=FB.fs.batch(),d=FB.fs.doc('chat/'+u);b.set(d,c,{merge:true});b.set(FB.fs.collection('chat/'+u+'/messaggi').doc(),m);await b.commit();return}
 const a=ls.get('giard-chat',{}),M=a.msgs||{};M[u]=[...(M[u]||[]),{...m,id:uid()}];ls.set('giard-chat',{docs:chats,msgs:M});await scriviDoc(u,c);msgs=M[u];aggiornaChat()}
const contattoDi=u=>{const j=jobs.find(x=>chatDi(x)===u);const p=utenti[u];return{nome:p?.nome||j?.nome||chats[u]?.nome||'Cliente',telefono:p?.telefono||j?.telefono||chats[u]?.telefono||''}};
const barraScrivi=`<div class="scrivi"><form id="m-form"><label class="btn" for="m-foto" aria-label="Manda una foto">${'%%CAM%%'}</label><input type="file" id="m-foto" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"><textarea class="in grow" id="m-txt" rows="1" maxlength="1000" placeholder="Scrivi un messaggio" aria-label="Messaggio"></textarea><button class="btn main" aria-label="Invia">${'%%SEND%%'}</button></form></div>`;
const scriviHtml=()=>barraScrivi.replace('%%CAM%%',svg('cam',22)).replace('%%SEND%%',svg('send',22));
const FRASI=['Quanto costerebbe questo lavoro?','Quando saresti disponibile?','Puoi venire a vedere il giardino?','Devo essere in casa?'];
function vCChat(){if(!logged())return needLogin('Messaggi','cliente-chat','Con un account puoi fare domande al giardiniere e mandargli foto.');
 const c=chats[mioUid()],vuota=!c?.agg&&!msgs.length;
 return `<main class="chat"><div class="row"><div class="grow"><h1 style="font-size:24px">${esc(CONT.nome||'Il giardiniere')}</h1></div>${CONT.telefono?`<a class="back" href="${esc(telUrl(CONT.telefono))}" aria-label="Chiama">${svg('phone')}</a><a class="btn small" href="${esc(waUrl(CONT.telefono))}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div>
 ${vuota?`<div id="m-vuota"><div class="empty"><b>Fai una domanda al giardiniere</b><span>Prezzi, date, consigli. Una foto spesso spiega meglio.</span></div><div class="wrap">${FRASI.map(f=>`<button class="chip" data-frase="${esc(f)}">${esc(f)}</button>`).join('')}</div></div>`:''}
 <div id="msgs" aria-live="polite">${msgUid===mioUid()?msgHtml():''}</div></main>${scriviHtml()}${nav('cliente','cliente-chat')}`}
function vTChat(){
 if(S.chat){const u=S.chat,k=contattoDi(u);return `<main class="chat"><div class="row"><button class="back" data-chat="" aria-label="Tutti i messaggi">${svg('back')}</button><h1 class="grow" style="font-size:22px">${esc(chats[u]?.nome||k.nome)}</h1>${tel(k.telefono)?`<a class="back" href="${esc(telUrl(k.telefono))}" aria-label="Chiama">${svg('phone')}</a>`:''}</div>
  <div id="msgs" aria-live="polite">${msgUid===u?msgHtml():''}</div></main>${scriviHtml()}${nav('titolare','titolare-chat')}`}
 const L=Object.entries(chats).filter(([,c])=>c.agg).sort((a,b)=>b[1].agg-a[1].agg);
 return `<main><h1>Messaggi</h1>${offBanner()}${L.length?`<div class="lista">${L.map(([u,c])=>{const n=daLeggere('t',c),d=ymd(new Date(c.agg));return `<button class="voce" data-chat="${esc(u)}"><span class="persona">${esc(ini(c.nome))}</span><span class="grow"><b>${esc(c.nome||'Cliente')}</b><span class="note" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${n?'color:var(--ink);font-weight:600':''}">${c.ultimoDa==='t'?'Tu: ':''}${esc(c.ultimo)}</span></span><span class="note">${d===today()?new Date(c.agg).toTimeString().slice(0,5):fmt(d).slice(4)}</span>${n?'<em class="conta">1</em>':''}</button>`}).join('')}</div>`:`<div class="empty"><b>Nessun messaggio</b><span>Le domande dei clienti arrivano qui. Per scrivere tu per primo, apri Altro, Clienti e tocca un nome.</span></div>`}
 </main>${nav('titolare','titolare-chat')}`}
document.addEventListener('click',e=>{const i=e.target.closest?.('[data-zoom]')?.querySelector('img');if(i)openModal(`<img src="${esc(i.getAttribute('src'))}" alt="Foto" style="width:100%;border-radius:12px"><button class="btn" data-close>Chiudi</button>`)});
async function anteprimaFoto(f){const u=chatAperta(),d=await fotoChat(f).catch(()=>'');if(!d)return toast('Foto non leggibile: provane un\'altra');if(chatAperta()!==u)return;openModal(`<h2>Inviare questa foto?</h2><img src="${esc(d)}" alt="Anteprima" style="width:100%;max-height:50vh;object-fit:contain;border-radius:12px"><div class="grid2"><button class="btn" data-close>Annulla</button><button class="btn main" id="f-ok">Invia</button></div>`);document.getElementById('f-ok').onclick=async()=>{const m=document.getElementById('m-txt'),testo=m?m.value:'';closeModal();toast('Invio la foto…');if(chatAperta()!==u)return;try{await invia(testo,d);if(m)m.value='';scrollTo(0,document.body.scrollHeight)}catch{toast('Foto non inviata: riprova')}}}
/* avviso quando arriva un messaggio e non lo stai già leggendo */
function avvisaChat(){const a=curApp(),io=a==='titolare'?'t':'c',N=Object.entries(chats).filter(([u,c])=>daLeggere(io,c)&&u!==chatAperta());
 if(chatVisti!==null&&a&&nOn(a)){const x=N.find(([u,c])=>c.agg>chatVisti);if(x)avvisa((io==='t'?(x[1].nome||'Un cliente')+': ':'Il giardiniere: ')+x[1].ultimo)}
 chatVisti=Math.max(chatVisti||0,...Object.values(chats).map(c=>c.agg||0))}
/* su Android e iPhone l'avviso deve passare dal service worker */
async function avvisa(t){toast(t);try{if(!window.Notification||Notification.permission!=='granted')return;const o={body:t,icon:'icone/icona-192.png',badge:'icone/icona-192.png'},r=await navigator.serviceWorker?.getRegistration();if(r)await r.showNotification('Il tuo giardiniere',o);else new Notification('Il tuo giardiniere',o)}catch{}}
/* riduce la foto (lato lungo 1600 px) prima di caricarla */
async function shrink(file,max=1600,q=.82){try{const bm=await createImageBitmap(file),k=Math.min(1,max/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
 return await new Promise((r,x)=>c.toBlob(b=>b?r(b):x(new Error('Foto non leggibile')),'image/jpeg',q))}catch{return file}}
/* rinvio per maltempo: ogni lavoro va al primo giorno libero dopo, alla stessa ora se possibile; il cliente vede l'avviso */
function rainDialog(list,day){if(!list.length)return toast('Nessun lavoro da rinviare');
 openModal(`<h2 style="font-size:22px">${list.length>1?'Rinviare '+list.length+' lavori':'Rinviare questo lavoro'} per maltempo?</h2><div class="sub">${list.length>1?'Ognuno va':'Va'} al primo giorno libero dopo il ${fmt(day)}, alla stessa ora se possibile. Il cliente vede l'avviso nella sua app.</div>
 ${list.map(j=>`<div class="note">${esc(j.ora)} · ${esc(svcInfo(j).nome)} · ${esc(j.nome)}</div>`).join('')}
 <div class="grid2"><button class="btn" data-close>Indietro</button><button class="btn blue" id="r-ok">Rinvia</button></div>`);
 document.getElementById('r-ok').onclick=async()=>{let n=0;try{for(const j of list){const f=freeSlot(addDays(day,1),j.ora,minOf(j),j.id)||freeSlot(addDays(day,1),null,minOf(j),j.id);if(f){j.data=f.data;j.ora=f.ora;await store.patch(j.id,{...f,avviso:`Rinviato per maltempo a ${fmt(f.data)} alle ${f.ora}.`});n++}}closeModal();toast(n>1?n+' lavori rinviati':'Lavoro rinviato')}catch{toast('Non salvato: riprova')}}}
const city=a=>{const p=String(a||'').split(',').map(x=>x.trim()).filter(Boolean);return p.length>1?p[p.length-1]:(p[0]||'')};
const meteoUrl=(d,a)=>{const p=parse(d);return 'https://www.google.com/search?q='+encodeURIComponent(`meteo ${city(a)} ${p.getDate()} ${MESI[p.getMonth()].toLowerCase()} ${p.getFullYear()}`)};
/* ---------- controllo completo del titolare ---------- */
const DUR=[];for(let m=30;m<=600;m+=30)DUR.push(m);
function dayPicker(sel,from,attr,okFn){const days=[];for(let i=0;days.length<21&&i<60;i++){const d=addDays(from,i);if(orario(d))days.push(d)}if(sel&&!days.includes(sel))days.unshift(sel);
 return `<div class="days">${days.map(d=>{const p=parse(d),ok=okFn?okFn(d):true;return `<button class="day" ${attr}="${d}" aria-pressed="${d===sel}" ${ok?'':'style="opacity:.45"'}><small>${GG[p.getDay()]}</small><b>${p.getDate()}</b><small>${ok?MM[p.getMonth()]:'pieno'}</small></button>`}).join('')}</div>`}
function editJob(j0){const j=jobs.find(x=>x.id===j0.id)||j0;const E={servizi:[...idsOf(j)],data:j.data,ora:j.ora,min:minOf(j),note:j.note||'',prezzo:j.prezzo??''};
 const draw=()=>{const o=orario(E.data),st=[],en=[],fuori=x=>!o||toM(x)<toM(o[0])||toM(x)>toM(o[1]);for(let t=toM(T_MIN);t<=toM(T_MAX)-30;t+=30)st.push(toS(t));
  if(E.ora&&!st.includes(E.ora))E.ora='';if(E.ora)for(let t=toM(E.ora)+30;t<=toM(T_MAX);t+=30)en.push(toS(t));
  const fine=E.ora?toS(toM(E.ora)+E.min):'';const clash=E.ora&&busy(E.data,E.ora,E.min,j.id);
  openModal(`<div class="row"><h2 class="grow" style="font-size:22px">Modifica lavoro</h2><button class="back" data-close aria-label="Chiudi">${svg('x')}</button></div><div class="sub">${esc(j.nome)} · ${esc(j.indirizzo||'')}</div>
  <div class="lab">Servizi</div><div class="wrap">${SERVIZI.map(x=>`<button class="chip" data-es="${x.id}" aria-pressed="${E.servizi.includes(x.id)}">${x.nome}</button>`).join('')}</div>
  <div class="lab">Giorno</div>${dayPicker(E.data,today(),'data-ed',d=>freeTimes(d,30,j.id).length>0)}
  <div class="lab">Ora di inizio</div>
  ${st.length?`<div class="grid3">${st.map(x=>{const b=busy(E.data,x,30,j.id);return `<button class="chip" data-eo="${x}" aria-pressed="${x===E.ora}" style="${b?'border-style:dashed;':''}${fuori(x)?'opacity:.6':''}">${x}</button>`}).join('')}</div>`:''}
  ${E.ora?`<div class="lab">Ora di fine</div><div class="grid3">${en.map(x=>`<button class="chip" data-ef="${x}" aria-pressed="${x===fine}" ${fuori(x)?'style="opacity:.6"':''}>${x}</button>`).join('')}</div>
  <div class="card row" style="flex-direction:row;align-items:center;gap:10px"><span class="grow">Durata del lavoro<br><small class="note">stima dell'app: ${svcInfo(E).durata}</small></span><button class="btn small" id="e-less" aria-label="Togli mezz'ora">− ½ h</button><b class="num" style="font-size:20px;min-width:56px;text-align:center">${durTxt(E.min)}</b><button class="btn small" id="e-more" aria-label="Aggiungi mezz'ora">+ ½ h</button></div>`:''}
  <div class="note">Orari più chiari: fuori dal tuo orario di lavoro (${o?o[0]+'–'+o[1]:'giorno di chiusura'}). Puoi usarli lo stesso.</div>
  <div class="note">Orari tratteggiati: in quel momento hai già un altro lavoro (puoi sceglierli lo stesso).</div>
  ${clash?'<div class="banner" style="font-size:13px">Attenzione: in questo orario hai già un altro lavoro.</div>':''}
  <label class="f">Prezzo concordato (€, facoltativo)<input class="in" id="e-prezzo" type="number" inputmode="decimal" value="${esc(E.prezzo)}" placeholder="${svcInfo(E).prezzo??'su preventivo'}"></label>
  <label class="f">Note<textarea class="in" id="e-note">${esc(E.note)}</textarea></label>
  <div class="grid2"><button class="btn" data-close>Annulla</button><button class="btn main" id="e-ok">Salva</button></div>`);
  const q=x=>document.querySelector(x),qq=x=>document.querySelectorAll(x),keep=()=>{E.note=q('#e-note').value;E.prezzo=q('#e-prezzo').value};
  qq('[data-es]').forEach(b=>b.onclick=()=>{keep();const id=b.dataset.es;E.servizi=E.servizi.includes(id)?E.servizi.filter(x=>x!==id):SERVIZI.map(x=>x.id).filter(x=>x===id||E.servizi.includes(x));if(!E.servizi.length)E.servizi=[id];draw()});
  qq('[data-ed]').forEach(b=>b.onclick=()=>{keep();E.data=b.dataset.ed;draw()});
  qq('[data-eo]').forEach(b=>b.onclick=()=>{keep();E.ora=b.dataset.eo;E.min=Math.max(30,Math.min(E.min,toM(T_MAX)-toM(E.ora)));draw()});
  const el=q('#e-less'),em=q('#e-more');if(el)el.onclick=()=>{keep();E.min=Math.max(30,E.min-30);draw()};if(em)em.onclick=()=>{keep();if(toM(E.ora)+E.min+30>toM(T_MAX))return toast('Oltre le 22:00 non si può');E.min+=30;draw()};
  qq('[data-ef]').forEach(b=>b.onclick=()=>{keep();E.min=toM(b.dataset.ef)-toM(E.ora);draw()});
  q('#e-ok').onclick=async()=>{keep();if(!E.ora)return toast('Scegli l\'ora di inizio');
   const moved=E.data!==j.data||E.ora!==j.ora,pz=String(E.prezzo).trim();
   try{await store.patch(j.id,{servizi:[...E.servizi],servizio:E.servizi[0],min:E.min,data:E.data,ora:E.ora,note:E.note.trim(),prezzo:pz===''?null:+pz,avviso:moved?`Il giardiniere ha spostato il lavoro a ${fmt(E.data)} alle ${E.ora}.`:(j.avviso||'')});closeModal();toast('Lavoro aggiornato');checkClash(j.id)}catch{toast('Non salvato: riprova')}}};
 draw()}
/* lavori che si sovrappongono a questo nello stesso giorno, dopo il suo inizio */
function clashes(j){const a=toM(j.ora),b=a+minOf(j);return jobs.filter(x=>x.id!==j.id&&x.data===j.data&&active(x)&&x.stato!=='completata'&&toM(x.ora)>=a&&toM(x.ora)<b)}
function checkClash(id){const j=jobs.find(x=>x.id===id);if(!j)return;const C=clashes(j);if(!C.length)return;const fine=toS(toM(j.ora)+minOf(j));
 openModal(`<h2 style="font-size:22px">Si sovrappone ad altri lavori</h2><div class="sub">${esc(svcInfo(j).nome)} ora finisce alle ${fine}. Si accavalla con:</div>
 ${C.map(x=>`<div class="note">${esc(x.ora)} · ${esc(svcInfo(x).nome)} · ${esc(x.nome)}</div>`).join('')}
 <button class="btn main" id="k-push">Sposta i lavori dopo per fare spazio</button>
 <div class="note">Ogni lavoro slitta subito dopo il precedente. Se nel giorno non c'è più posto, va al primo giorno libero. I clienti vedono l'avviso.</div>
 <button class="btn" data-close>Lascia così (sovrapposti)</button>`);
 document.getElementById('k-push').onclick=async()=>{try{const n=await pushAfter(j);closeModal();toast(n?n+(n>1?' lavori spostati':' lavoro spostato'):'Niente da spostare')}catch{toast('Non salvato: riprova')}}}
async function pushAfter(j){const day=j.data,o=orario(day),close=o?toM(o[1]):toM(T_MAX);let cur=toM(j.ora)+minOf(j),n=0;
 const L=jobs.filter(x=>x.id!==j.id&&x.data===day&&active(x)&&x.stato!=='completata'&&toM(x.ora)>=toM(j.ora)).sort((a,b)=>a.ora.localeCompare(b.ora));
 for(const x of L){const st=toM(x.ora),m=minOf(x);if(st>=cur){cur=st+m;continue}
  if(cur+m<=close){const ora=toS(cur);x.ora=ora;await store.patch(x.id,{ora,avviso:`Il giardiniere ha spostato il lavoro alle ${ora} dello stesso giorno.`});cur+=m;n++}
  else{const f=freeSlot(addDays(day,1),x.ora,m,x.id)||freeSlot(addDays(day,1),null,m,x.id);if(f){x.data=f.data;x.ora=f.ora;await store.patch(x.id,{...f,avviso:`Il giardiniere ha spostato il lavoro a ${fmt(f.data)} alle ${f.ora}.`});n++}}}
 return n}
async function quickDur(id,delta){const j=jobs.find(x=>x.id===id);if(!j)return;const m=minOf(j)+delta;if(m<30)return toast('Minimo mezz\'ora');if(toM(j.ora)+m>toM(T_MAX))return toast('Oltre le 22:00 non si può');
 try{j.min=m;await store.patch(id,{min:m});toast('Durata: '+durTxt(m)+' · finisce alle '+toS(toM(j.ora)+m));if(delta>0)checkClash(id)}catch{toast('Non salvato: riprova')}}
async function saveHours(){if(STANDALONE&&!db)ls.set('giard-orari',{giorni:ORARIO,date:DATE});if(db)await db.doc('impostazioni/orari').set({giorni:ORARIO,date:DATE,agg:Date.now()})}
function dayHours(d0,back){let d=d0||addDays(today(),1);let on,a,b;const init=()=>{const o=orario(d);on=!!o;[a,b]=o?[...o]:(ORARIO_BASE[parse(d).getDay()]||['08:00','18:00'])};init();
 const T=[];for(let t=toM(T_MIN);t<=toM(T_MAX);t+=30)T.push(toS(t));
 const draw=()=>{const nj=jobs.filter(x=>x.data===d&&active(x)).length,w=ORARIO[parse(d).getDay()];
  openModal(`<div class="row"><h2 class="grow" style="font-size:22px">Orario di un giorno</h2><button class="back" data-close aria-label="Chiudi">${svg('x')}</button></div>
  <label class="f">Giorno<input class="in" type="date" id="dh-d" value="${d}" min="${today()}"></label>
  <div class="note">${GGL[parse(d).getDay()]} · orario normale: ${w?w[0]+'–'+w[1]:'chiuso'}${speciale(d)?' · ora ha un orario speciale':''}${nj?' · '+nj+(nj>1?' lavori':' lavoro')+' in programma':''}</div>
  <label class="row" style="gap:10px;font-size:15px;min-height:44px"><input type="checkbox" id="dh-on" ${on?'checked':''} style="width:22px;height:22px;accent-color:#1E6A38">Lavoro questo giorno</label>
  ${on?`<div class="row" style="gap:8px"><select class="in" id="dh-a" aria-label="Inizio">${T.map(t=>`<option ${t===a?'selected':''}>${t}</option>`).join('')}</select><span>–</span><select class="in" id="dh-b" aria-label="Fine">${T.map(t=>`<option ${t===b?'selected':''}>${t}</option>`).join('')}</select></div>`:'<div class="note">I clienti non potranno prenotare in questo giorno.</div>'}
  <div class="grid2">${speciale(d)?'<button class="btn" id="dh-reset">Torna all\'orario normale</button>':'<button class="btn" data-close>Annulla</button>'}<button class="btn main" id="dh-ok">Salva</button></div>`);
  const q=x=>document.getElementById(x);
  q('dh-d').onchange=e=>{if(/^\d{4}-\d\d-\d\d$/.test(e.target.value)){d=e.target.value;init();draw()}};
  q('dh-on').onchange=e=>{on=e.target.checked;draw()};
  if(q('dh-a')){q('dh-a').onchange=e=>a=e.target.value;q('dh-b').onchange=e=>b=e.target.value}
  if(q('dh-reset'))q('dh-reset').onclick=async()=>{delete DATE[d];try{await saveHours();toast('Orario normale ripristinato');back?back():closeModal();render()}catch{toast('Non salvato: riprova')}};
  q('dh-ok').onclick=async()=>{if(on&&toM(b)-toM(a)<30)return toast('La fine deve essere dopo l\'inizio');DATE[d]=on?[a,b]:null;try{await saveHours();toast('Orario del '+fmt(d)+' salvato');back?back():closeModal();render()}catch{toast('Non salvato: riprova')}}};
 draw()}
function editHours(){const H={};for(let k=0;k<7;k++)H[k]=ORARIO[k]?[...ORARIO[k]]:null;const T=[];for(let t=toM(T_MIN);t<=toM(T_MAX);t+=30)T.push(toS(t));
 const sel=(k,i)=>`<select class="in" data-hk="${k}" data-hi="${i}" aria-label="${GGL[k]} ${i?'fine':'inizio'}">${T.map(t=>`<option ${H[k][i]===t?'selected':''}>${t}</option>`).join('')}</select>`;
 const draw=()=>{openModal(`<div class="row"><h2 class="grow" style="font-size:22px">Orari di lavoro</h2><button class="back" data-close aria-label="Chiudi">${svg('x')}</button></div>
 <div class="sub">Valgono per le prenotazioni dei clienti. Tu puoi sempre spostare i lavori anche fuori orario.</div>
 <div class="lab">Settimana tipo</div>
 ${[1,2,3,4,5,6,0].map(k=>`<div class="card" style="gap:8px"><div class="row"><b class="grow">${GGL[k]}</b><label class="row" style="gap:8px;font-size:14px;min-height:44px"><input type="checkbox" data-hon="${k}" ${H[k]?'checked':''} style="width:22px;height:22px;accent-color:#1E6A38">Lavoro</label></div>
 ${H[k]?`<div class="row" style="gap:8px">${sel(k,0)}<span>–</span>${sel(k,1)}</div>`:'<div class="note">Chiuso</div>'}</div>`).join('')}
 <div class="lab">Giorni singoli</div>
 ${Object.keys(DATE).filter(d=>d>=today()).sort().map(d=>`<div class="card row" style="flex-direction:row;align-items:center;gap:10px"><span class="grow"><b>${fmt(d)}</b><br><span class="note">${DATE[d]?DATE[d][0]+'–'+DATE[d][1]:'chiuso'}</span></span><button class="btn small" data-hday="${d}">Modifica</button></div>`).join('')||'<div class="note">Nessun giorno speciale. Usali per lavorare un giorno che di solito è chiuso, chiudere un giorno, o cambiare l\'orario di una sola data.</div>'}
 <button class="btn" data-hday="">+ Aggiungi un giorno singolo</button>
 <div class="grid2"><button class="btn" data-close>Annulla</button><button class="btn main" id="h-ok">Salva orari</button></div>`);
 document.querySelectorAll('[data-hday]').forEach(b=>b.onclick=()=>dayHours(b.dataset.hday||'',editHours));
 document.querySelectorAll('[data-hon]').forEach(c=>c.onchange=()=>{const k=c.dataset.hon;H[k]=c.checked?(ORARIO_BASE[k]?[...ORARIO_BASE[k]]:['08:00','18:00']):null;draw()});
 document.querySelectorAll('[data-hk]').forEach(x=>x.onchange=()=>{H[x.dataset.hk][+x.dataset.hi]=x.value});
 document.getElementById('h-ok').onclick=async()=>{for(const k in H)if(H[k]&&toM(H[k][1])-toM(H[k][0])<30)return toast(GGL[k]+': la fine deve essere dopo l\'inizio');
  const g={};for(const k in H)if(H[k])g[k]=H[k];ORARIO=g;try{await saveHours();closeModal();toast('Orari salvati');render()}catch{toast('Non salvato: riprova')}}};
 draw()}
function splitJob(j0){const j=jobs.find(x=>x.id===j0.id)||j0,tot=minOf(j);if(tot<60)return toast('Il lavoro è troppo corto per essere diviso');
 const half=Math.max(30,Math.min(tot-30,Math.round(tot/60)*30));
 const P=[{data:j.data,ora:j.ora,min:half}];
 const startsOf=d=>{const o=orario(d),r=[];if(o)for(let t=toM(o[0]);t<=toM(o[1])-30;t+=30)r.push(toS(t));return r};
 const endsOf=(d,st)=>{const o=orario(d),r=[];const c=o?toM(o[1]):toM(T_MAX);for(let t=toM(st)+30;t<=c;t+=30)r.push(toS(t));return r};
 const others=i=>P.filter((_,k)=>k!==i);
 const clash=(i)=>{const p=P[i],a=toM(p.ora),b=a+p.min;return busy(p.data,p.ora,p.min,j.id)||others(i).some(q=>q.data===p.data&&toM(q.ora)<b&&a<toM(q.ora)+q.min)};
 const addPart=()=>{const done=P.reduce((t,p)=>t+p.min,0),rest=Math.max(30,tot-done);let d=addDays(P[P.length-1].data,1);
  for(let i=0;i<60;i++){const st=startsOf(d).find(x=>!busy(d,x,30,j.id)&&!P.some(q=>q.data===d));if(st){const o=orario(d),m=Math.max(30,Math.min(rest,toM(o[1])-toM(st)));P.push({data:d,ora:st,min:m});return}d=addDays(d,1)}toast('Nessun giorno libero trovato')};
 addPart();
 const draw=()=>{const done=P.reduce((t,p)=>t+p.min,0),diff=done-tot;
  openModal(`<div class="row"><h2 class="grow" style="font-size:22px">Dividi in più giorni</h2><button class="back" data-close aria-label="Chiudi">${svg('x')}</button></div>
  <div class="sub">${esc(svcInfo(j).nome)} · ${esc(j.nome)} · in tutto ${durTxt(tot)}</div>
  ${P.map((p,i)=>{const o=orario(p.data),st=startsOf(p.data),en=endsOf(p.data,p.ora),fine=toS(toM(p.ora)+p.min);return `<div class="card" style="gap:10px">
   <div class="row"><b class="grow">Giorno ${i+1}${i===0?' (quello prenotato)':''}</b>${i>0?`<button class="btn small" data-prm="${i}" aria-label="Togli il giorno ${i+1}">Togli</button>`:''}</div>
   ${dayPicker(p.data,i===0?today():today(),'data-pd'+i,d=>!!orario(d))}
   <div class="note">${o?`Orario di questo giorno: ${o[0]}–${o[1]}`:'Giorno di chiusura: scegline un altro'}</div>
   ${o?`<div class="lab">Inizio</div><div class="grid3">${st.map(x=>`<button class="chip" data-ps="${i}|${x}" aria-pressed="${x===p.ora}" ${busy(p.data,x,30,j.id)?'style="border-style:dashed"':''}>${x}</button>`).join('')}</div>
   <div class="lab">Fine</div><div class="grid3">${en.map(x=>`<button class="chip" data-pf="${i}|${x}" aria-pressed="${x===fine}">${x}</button>`).join('')}</div>
   <div class="row" style="font-size:14px"><span class="grow">Dalle ${esc(p.ora)} alle ${fine}</span><b>${durTxt(p.min)}</b></div>
   ${clash(i)?'<div class="banner" style="font-size:13px">In questo orario c\'è già un altro lavoro.</div>':''}`:''}</div>`}).join('')}
  <button class="btn" id="s-add">+ Aggiungi un altro giorno</button>
  <div class="card row" style="flex-direction:row;align-items:center;gap:10px"><span class="grow">Pianificate ${durTxt(done)} su ${durTxt(tot)}</span>${diff<0?`<span class="tag t-richiesta">mancano ${durTxt(-diff)}</span>`:diff>0?`<span class="tag t-corso">${durTxt(diff)} in più</span>`:'<span class="tag t-completata">tutto coperto</span>'}</div>
  <div class="note">Puoi pianificare più o meno ore della stima: il lavoro avrà la durata che decidi tu. Il cliente vede tutte le parti con i relativi avvisi.</div>
  <div class="grid2"><button class="btn" data-close>Annulla</button><button class="btn main" id="s-ok">Salva ${P.length} giorni</button></div>`);
  const sheet=document.getElementById('sheet'),y=sheet.scrollTop;
  sheet.querySelectorAll('.days').forEach(r=>{const b=r.querySelector('[aria-pressed="true"]');if(b)r.scrollLeft=b.offsetLeft-r.offsetLeft-r.clientWidth/2+b.offsetWidth/2});
  document.querySelectorAll('[data-prm]').forEach(b=>b.onclick=()=>{P.splice(+b.dataset.prm,1);redraw()});
  P.forEach((p,i)=>document.querySelectorAll('[data-pd'+i+']').forEach(b=>b.onclick=()=>{p.data=b.getAttribute('data-pd'+i);const st=startsOf(p.data);if(!st.includes(p.ora))p.ora=st[0]||p.ora;const o=orario(p.data);if(o)p.min=Math.max(30,Math.min(p.min,toM(o[1])-toM(p.ora)));redraw()}));
  document.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{const[i,x]=b.dataset.ps.split('|'),p=P[+i];p.ora=x;const o=orario(p.data);p.min=Math.max(30,Math.min(p.min,(o?toM(o[1]):toM(T_MAX))-toM(x)));redraw()});
  document.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{const[i,x]=b.dataset.pf.split('|'),p=P[+i];p.min=toM(x)-toM(p.ora);redraw()});
  document.getElementById('s-add').onclick=()=>{addPart();redraw(true)};
  document.getElementById('s-ok').onclick=async()=>{if(P.some(p=>!orario(p.data)))return toast('C\'è un giorno di chiusura: cambialo');
   const g=j.gruppo||j.id,base=Math.max(jobs.filter(x=>x.gruppo===g).length,1),rip=ripOf(j);
   try{await store.patch(j.id,{data:P[0].data,ora:P[0].ora,min:P[0].min,gruppo:g,parte:j.parte||'1',ripeti:P.length>1?'':rip,ricorrente:P.length>1?false:!!rip,avviso:P[0].data!==j.data||P[0].ora!==j.ora?`Il giardiniere ha spostato il lavoro a ${fmt(P[0].data)} alle ${P[0].ora}.`:(j.avviso||'')});
    for(let k=1;k<P.length;k++){const p=P[k],last=k===P.length-1;await store.put({...j,id:uid(),data:p.data,ora:p.ora,min:p.min,gruppo:g,parte:String(base+k),ripeti:last?rip:'',ricorrente:last&&!!rip,stato:j.stato==='richiesta'?'richiesta':'confermata',totale:null,pagamento:'',notaCliente:'',creato:Date.now(),avviso:`Il lavoro continua ${fmt(p.data)} dalle ${p.ora} alle ${toS(toM(p.ora)+p.min)}.`})}
    closeModal();toast(P.length>1?`Lavoro diviso in ${P.length} giorni`:'Lavoro aggiornato')}catch{toast('Non salvato: riprova')}};
  function redraw(bottom){draw();const sh=document.getElementById('sheet');sh.scrollTop=bottom?sh.scrollHeight:y}};
 draw()}
/* ---------- notifiche ---------- */
const curApp=()=>route().startsWith('cliente')?'cliente':route().startsWith('titolare')?'titolare':'';
const nOn=a=>!!ls.get('giard-notif-'+a,false);
const sig=j=>[j.stato,j.avviso||'',j.data,j.ora].join('|');
function feed(a){const L=a==='cliente'?myJobs():jobs.filter(j=>j.stato==='richiesta'||(j.stato==='annullata'&&j.uid));return L.slice().sort((x,y)=>(y.agg||y.creato||0)-(x.agg||x.creato||0))}
const seenMap=a=>ls.get('giard-visti-'+a,{});
const unread=a=>{const m=seenMap(a);return feed(a).filter(j=>m[j.id]!==sig(j))};
function nText(j,a){const s=svcInfo(j).nome,q=`${fmt(j.data)} alle ${j.ora}`;
 if(a==='titolare')return j.stato==='annullata'?`${j.nome} ha annullato: ${s} del ${q}`:`Nuova richiesta da ${j.nome}: ${s}, ${q}`;
 if(j.avviso)return `${s}: ${j.avviso}`;
 return {'richiesta':`Richiesta inviata: ${s}, ${q}. Aspetta la conferma.`,'confermata':`Confermato: ${s}, ${q}`,'in viaggio':`Il giardiniere sta arrivando per ${s}`,'in corso':`Lavoro iniziato: ${s}`,'completata':`Lavoro completato: ${s}${j.totale?' · '+j.totale+' €':''}`,'annullata':`Annullato: ${s} del ${q}`}[j.stato]||s}
function topbar(a){const on=nOn(a),n=on?unread(a).length:0;
 return `<div class="topbar"><div><span class="marca">${svg('leaf',24,2.2)}</span><b class="grow">${a==='cliente'?esc(CONT.nome||'Il tuo giardiniere'):'Il tuo lavoro'}</b>
 <button class="bell" data-bell aria-label="${on?'Avvisi'+(n?', '+n+' nuovi':''):'Attiva gli avvisi'}">${svg(on?'bell':'belloff',24)}${n?`<em>${n}</em>`:''}</button></div></div>`}
let lastN=null;
function notifyNew(){const a=curApp();if(!a||!nOn(a))return;const n=unread(a).length;if(lastN!==null&&n>lastN){const t=nText(unread(a)[0],a);avvisa(t)}lastN=n}
function openBell(){const a=curApp();if(!a)return;
 if(!nOn(a)){openModal(`<span style="color:var(--amber)">${svg('bell',36)}</span><h2 style="font-size:22px">Resta aggiornato</h2>
  <div class="sub">${a==='cliente'?'Ti avvisiamo quando il giardiniere conferma, sposta o rinvia un lavoro per maltempo, quando sta arrivando, quando il lavoro è finito e quando ti scrive.':'Ti avvisiamo quando arriva una nuova richiesta di lavoro e quando un cliente annulla o ti scrive.'}</div>
  <button class="btn main" id="n-on">${svg('bell',20)}Attiva gli avvisi</button><button class="btn" data-close>Non ora</button>`);
  document.getElementById('n-on').onclick=async()=>{ls.set('giard-notif-'+a,true);lastN=unread(a).length;try{if(window.Notification&&Notification.permission==='default')await Notification.requestPermission()}catch{}closeModal();toast('Avvisi attivati');render()};return}
 const U=new Set(unread(a).map(j=>j.id)),F=feed(a).slice(0,30);
 openModal(`<div class="row"><h2 class="grow" style="font-size:22px">Avvisi</h2><button class="back" data-close aria-label="Chiudi">${svg('x')}</button></div>
 ${F.length?F.map(j=>`<button class="nitem ${U.has(j.id)?'new':''}" data-ngo="${esc(j.id)}"><span style="color:${U.has(j.id)?'var(--amberink)':'var(--green)'}">${svg('bell',20)}</span><span class="grow" style="font-size:14px">${esc(nText(j,a))}${U.has(j.id)?' <b style="color:var(--amberink)">· nuova</b>':''}</span></button>`).join(''):'<div class="empty">Nessun avviso per ora.</div>'}
 <button class="btn small" id="n-off" style="align-self:flex-start">Spegni gli avvisi</button>`);
 const m=seenMap(a);feed(a).forEach(j=>m[j.id]=sig(j));ls.set('giard-visti-'+a,m);lastN=0;
 document.querySelectorAll('[data-ngo]').forEach(b=>b.onclick=()=>{const j=jobs.find(x=>x.id===b.dataset.ngo);closeModal();if(a==='cliente')go('cliente-lavori');else{if(j)S.day=j.data;go(j&&j.stato==='richiesta'?'titolare-richieste':'titolare')}});
 document.getElementById('n-off').onclick=()=>{ls.set('giard-notif-'+a,false);closeModal();toast('Avvisi spenti');render()};
 document.querySelectorAll('.bell em').forEach(x=>x.remove())}
/* ---------- modale ---------- */
function openModal(h){const M=document.getElementById('modal'),s=document.getElementById('sheet'),t=()=>s.querySelector('h2')?.textContent,on=M.classList.contains('on'),prima=t(),y=s.scrollTop;
 s.innerHTML=h;const stessa=on&&prima===t();M.classList.toggle('fermo',on);M.classList.add('on');s.scrollTop=stessa?y:0;centraGiorni(s);if(!stessa)s.querySelector('button')?.focus({preventScroll:true})}
function closeModal(){document.getElementById('modal').classList.remove('on')}
document.getElementById('modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

function closeJob(j){const s=svcInfo(j);openModal(`<h2 style="font-size:22px">Chiudi lavoro</h2><div class="sub">${esc(s.nome)} · ${esc(j.nome)}</div>
 <label class="f">Totale (€)<input class="in" id="c-tot" type="number" inputmode="decimal" value="${j.gruppo?'':(priceOf(j)??'')}"></label>
 <label class="f">Nota per il cliente<textarea class="in" id="c-nota" placeholder="Es. irrigatore zona sud da controllare"></textarea></label>
 <div class="lab">Pagamento</div><div class="grid3">${['Carta','Contanti','Bonifico'].map(p=>`<button class="chip" data-pay="${p}" aria-pressed="false">${p}</button>`).join('')}</div>
 ${j.gruppo?'<div class="note">Lavoro diviso in più parti: metti il totale solo sull\'ultima parte che chiudi.</div>':''}
 <div class="note">Nessuna scelta = resta "da incassare".${ripOf(j)?' Il prossimo intervento ('+ripTxt(ripOf(j)).toLowerCase()+') viene creato da solo.':''}</div>
 <div class="grid2"><button class="btn" data-close>Indietro</button><button class="btn main" id="c-ok">Chiudi lavoro</button></div>
 <button class="btn" id="c-split">Non ho finito: continuo un altro giorno</button>`);
 document.getElementById('c-split').onclick=()=>splitJob(j);
 let pay='';document.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{pay=pay===b.dataset.pay?'':b.dataset.pay;document.querySelectorAll('[data-pay]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.pay===pay))});
 document.getElementById('c-ok').onclick=async()=>{const tot=+document.getElementById('c-tot').value||0;
  try{await store.patch(j.id,{stato:'completata',totale:tot,pagamento:pay,notaCliente:document.getElementById('c-nota').value.trim(),avviso:''});
  if(ripOf(j)){const nd=nextDate(j.data,ripOf(j)),f=freeSlot(nd,j.ora,minOf(j))||freeSlot(nd,null,minOf(j));if(f)await store.put({...j,id:uid(),...f,stato:'confermata',totale:null,pagamento:'',notaCliente:'',avviso:'',creato:Date.now()})}
  closeModal();toast('Lavoro chiuso'+(ripOf(j)?' e prossimo intervento creato':''))}catch{toast('Non salvato: riprova')}}}
function moveJob(j){let day=j.data,ora=j.ora;
 const draw=()=>{const days=[];for(let i=0;days.length<10&&i<90;i++){const d=addDays(today(),i);if(orario(d))days.push(d)}
  openModal(`<h2 style="font-size:22px">Sposta lavoro</h2><div class="sub">${esc(svcInfo(j).nome)} · ${esc(j.nome)}</div>
  <div class="days">${days.map(d=>{const p=parse(d);return `<button class="day" data-md="${d}" aria-pressed="${d===day}"><small>${GG[p.getDay()]}</small><b>${p.getDate()}</b><small>${MM[p.getMonth()]}</small></button>`}).join('')}</div>
  ${slots(day,minOf(j)).length?`<div class="grid3">${slots(day,minOf(j)).map(o=>`<button class="chip" data-mo="${o}" aria-pressed="${o===ora}" ${busy(day,o,minOf(j),j.id)?'disabled':''}>${o}</button>`).join('')}</div>`:'<div class="empty">Chiuso in questo giorno.</div>'}
  <div class="note">${orarioTxt()}</div>
  <div class="grid2"><button class="btn" data-close>Indietro</button><button class="btn main" id="m-ok">Sposta e avvisa</button></div>`);
  document.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{day=b.dataset.md;if(!freeTimes(day,minOf(j),j.id).includes(ora))ora='';draw()});
  document.querySelectorAll('[data-mo]').forEach(b=>b.onclick=()=>{ora=b.dataset.mo;draw()});
  document.getElementById('m-ok').onclick=async()=>{if(!ora)return toast('Scegli un orario');try{await store.patch(j.id,{data:day,ora,avviso:`Spostato a ${fmt(day)} alle ${ora}.`});closeModal();toast('Lavoro spostato, il cliente lo vede nella sua app')}catch{toast('Non salvato: riprova')}}};
 draw()}

/* ---------- eventi ---------- */
function bind(){
 const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
 $$('[data-svc]').forEach(b=>b.onclick=()=>{draftInit(false);S.draft.servizi=[b.dataset.svc];S.draft.passo=1;sistemaOra(S.draft);go('cliente-prenota')});
 $$('[data-svcpick]').forEach(b=>b.onclick=()=>{const D=S.draft,id=b.dataset.svcpick,L=D.servizi;D.servizi=L.includes(id)?L.filter(x=>x!==id):SERVIZI.map(x=>x.id).filter(x=>x===id||L.includes(x));sistemaOra(D);render()});
 $$('[data-passo]').forEach(b=>b.onclick=()=>{const D=S.draft,v=+b.dataset.passo,k=D.passo||0;if(v<0){if(!k)return go(D.owner?'titolare':'cliente');D.passo=k-1}else{const e=passoErr(D);if(e)return toast(e);D.passo=k+1}scrollTo(0,0);render()});
 $$('[data-cli]').forEach(b=>b.onclick=()=>{const c=clienti().find(x=>x.k===b.dataset.cli);if(c){Object.assign(S.draft,{nome:c.nome,telefono:c.tel,indirizzo:c.ind||'',mappa:''});render()}});
 $$('[data-ancora]').forEach(b=>b.onclick=()=>{const j=jobs.find(x=>x.id===b.dataset.ancora);if(!j)return;S.draft=null;draftInit(false);Object.assign(S.draft,{servizi:[...idsOf(j)],indirizzo:j.indirizzo||'',mappa:j.mappa||'',note:j.note||'',passo:1});sistemaOra(S.draft);go('cliente-prenota')});
 $$('[data-bell]').forEach(b=>b.onclick=openBell);
 $$('[data-menu]').forEach(b=>b.onclick=()=>jobMenu(b.dataset.menu));
 $$('[data-chat]').forEach(b=>b.onclick=()=>{S.chat=b.dataset.chat;closeModal();if(route()==='titolare-chat'){scrollTo(0,0);render()}else go('titolare-chat')});
 $$('[data-paga]').forEach(b=>b.onclick=()=>pagaDialog(b.dataset.paga));
 $$('[data-scheda]').forEach(b=>b.onclick=()=>schedaCliente(b.dataset.scheda));
 $$('[data-vai]').forEach(b=>b.onclick=()=>{S.day=b.dataset.vai;closeModal();go('titolare')});
 $$('[data-contatti]').forEach(b=>b.onclick=contattiDialog);
 $$('[data-invita]').forEach(b=>b.onclick=invita);
 $$('[data-cview]').forEach(b=>b.onclick=()=>{S.cview=b.dataset.cview;render()});
 $$('[data-wk]').forEach(b=>b.onclick=()=>{const v=+b.dataset.wk;S.wk=v?addDays(lunedi(S.wk||today()),v):'';render()});
 $$('[data-mc]').forEach(b=>b.onclick=()=>{const[y,m]=(S.mcash||today().slice(0,7)).split('-').map(Number),d=new Date(y,m-1+ +b.dataset.mc,1);S.mcash=d.getFullYear()+'-'+pad(d.getMonth()+1);render()});
 const cc=$('#c-cerca');if(cc)cc.oninput=()=>{const q=cc.value.toLowerCase().trim();$$('[data-scheda]').forEach(b=>b.hidden=!b.dataset.t.includes(q))};
 const mf=$('#m-form'),mt=$('#m-txt');if(mf){mf.onsubmit=async e=>{e.preventDefault();const t=mt.value;if(!t.trim())return mt.focus();mt.value='';try{await invia(t);scrollTo(0,document.body.scrollHeight)}catch{mt.value=t;toast('Messaggio non inviato: riprova')}};
  $$('[data-frase]').forEach(b=>b.onclick=()=>{mt.value=b.dataset.frase;mt.focus()});
  const fo=$('#m-foto');fo.onchange=async()=>{const f=fo.files[0];fo.value='';if(!f)return;anteprimaFoto(f)}}
 $$('button[data-f]').forEach(b=>b.onclick=()=>{const D=S.draft;D[b.dataset.f]=b.dataset.v;if(D.ora&&!freeTimes(D.data,svcInfo(D).min).includes(D.ora))D.ora='';render()});
 $$('input[data-f],textarea[data-f]').forEach(i=>i.oninput=()=>{S.draft[i.dataset.f]=i.type==='checkbox'?i.checked:i.value;window.claude?.hot?.snapshot?.(()=>({S}))});
 const ok=$('#b-ok');if(ok)ok.onclick=async()=>{const D=S.draft;if(!D.servizi.length)return toast('Scegli almeno un lavoro');
  if(!D.ora)return toast('Scegli un orario');if(!D.owner){D.nome=prof().nome;D.telefono=prof().telefono}if(!D.nome.trim()||!tel(D.telefono))return toast(D.owner?'Inserisci nome e telefono':'Completa nome e telefono nel profilo');
  if(!D.owner&&!addrOk(D.indirizzo)&&!coords(D.mappa))return toast('Scrivi via, numero civico e città del giardino');
  if(D.mappa&&D.mappa.trim()&&!mapsOk(D.mappa))return toast('Il link della posizione non è di Google Maps');
  const mn=svcInfo(D).min;if(busy(D.data,D.ora,mn)||!slots(D.data,mn).includes(D.ora))return toast('Quell\'orario è appena stato preso: scegline un altro');
  const j={id:uid(),servizio:idsOf(D)[0],servizi:[...idsOf(D)],data:D.data,ora:D.ora,nome:D.nome.trim(),telefono:D.telefono.trim(),indirizzo:D.indirizzo.trim(),note:D.note.trim(),ricorrente:!!D.ripeti,ripeti:D.ripeti||'',min:mn,fotos:(D.fotos||[]).map(f=>f.id?{id:f.id}:{data:f.data}),mappa:mapLink(D.mappa)||(D.indirizzo.trim()?mapsSearch(D.indirizzo.trim()):''),uid:D.owner?'':me,stato:D.owner?'confermata':'richiesta',creato:Date.now(),totale:null,pagamento:'',notaCliente:'',avviso:''};
  if(!D.owner){S.pending=j;S.aiPick=0;go('cliente-inviata');return}
  ok.disabled=true;try{await store.put(j);
   if(false){}
   else{S.draft=null;S.day=j.data;toast('Lavoro aggiunto in agenda');go('titolare')}}catch{ok.disabled=false;toast('Non salvato: riprova')}};
 $$('[data-addr]').forEach(b=>b.onclick=()=>{const x=savedAddr()[+b.dataset.addr];if(!x)return;S.draft.indirizzo=x.indirizzo;S.draft.mappa=x.mappa||'';render()});
 $$('[data-deladdr]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.deladdr,a=account();if(!a)return;const{indirizzo,mappa,...rest}=a;try{await saveAcct({...rest,indirizzi:savedAddr().filter((_,k)=>k!==i)});toast('Indirizzo rimosso');render()}catch{toast('Non riuscito: riprova')}});
 const don=$('#demo-on');if(don)don.onclick=async()=>{don.disabled=true;try{for(const j of demoJobs())await store.put(j);toast('Appuntamenti di prova caricati');go('titolare-calendario')}catch{toast('Non riuscito: riprova')}don.disabled=false};
 const dof=$('#demo-off');if(dof)dof.onclick=()=>{const L=jobs.filter(j=>j.demo);if(!L.length)return toast('Non ci sono lavori di prova');openModal(`<h2 style="font-size:22px">Cancellare ${L.length} lavori di prova?</h2><div class="sub">Restano solo le prenotazioni vere.</div><div class="grid2"><button class="btn" data-close>Indietro</button><button class="btn main" id="dx-ok">Cancella</button></div>`);
  document.getElementById('dx-ok').onclick=async()=>{try{for(const j of L)await store.del(j.id);closeModal();toast('Lavori di prova cancellati')}catch{toast('Non riuscito: riprova')}}};
 const fur=$('#fur');if(fur)fur.ontoggle=()=>{S.furOpen=fur.open};
 $$('[data-ck]').forEach(b=>b.onclick=()=>{const d=b.dataset.ckd,x=b.dataset.ck,c=caricoDi(d);saveCarico(d,{...c,presi:c.presi.includes(x)?c.presi.filter(y=>y!==x):[...c.presi,x]})});
 $$('[data-ckdel]').forEach(b=>b.onclick=()=>{const d=b.dataset.ckd,x=b.dataset.ckdel,c=caricoDi(d);saveCarico(d,{...c,extra:c.extra.filter(y=>y!==x),presi:c.presi.filter(y=>y!==x)})});
 $$('[data-ckreset]').forEach(b=>b.onclick=()=>{const d=b.dataset.ckreset;saveCarico(d,{...caricoDi(d),presi:[]})});
 const cka=$('[data-ckadd]'),ckn=$('#ck-new');if(cka&&ckn){const add=()=>{const v=ckn.value.trim().slice(0,40),d=cka.dataset.ckadd,c=caricoDi(d);if(!v)return toast('Scrivi il nome dell\'oggetto');if(!c.extra.includes(v))saveCarico(d,{...c,extra:[...c.extra,v]});ckn.value=''};cka.onclick=add;ckn.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}}}
 const oex=$('#o-exit');if(oex)oex.onclick=()=>{openModal(`<h2 style="font-size:22px">Uscire dall'area titolare?</h2><div class="sub">Per rientrare servono email e password.</div><div class="grid2"><button class="btn" data-close>Annulla</button><button class="btn main" id="ox-ok">Esci</button></div>`);document.getElementById('ox-ok').onclick=()=>{closeModal();FB.auth.signOut()}};
 $$('[data-aipick]').forEach(b=>b.onclick=()=>{S.aiPick=+b.dataset.aipick;render()});
 const aig=$('#ai-go');if(aig)aig.onclick=runAI;
 const sr=$('#send-req');if(sr)sr.onclick=async()=>{const j=S.pending;if(!j)return;if(busy(j.data,j.ora,minOf(j)))return toast('Quell\'orario è appena stato preso: torna indietro e scegline un altro');
  sr.disabled=true;try{j.creato=Date.now();await store.put(j);try{await rememberAddr(j.indirizzo,j.mappa)}catch{}S.pending=null;S.draft=null;toast('Richiesta inviata! Il giardiniere la conferma a breve');go('cliente')}catch{sr.disabled=false;toast('Non inviata: riprova')}};
 const cr=$('#cancel-req');if(cr)cr.onclick=()=>{openModal(`<h2 style="font-size:22px">Annullare la prenotazione?</h2><div class="sub">La richiesta non verrà inviata e i dati inseriti andranno persi.</div><div class="grid2"><button class="btn" data-close>No, torna indietro</button><button class="btn main" id="cr-ok">Sì, annulla</button></div>`);
  document.getElementById('cr-ok').onclick=()=>{S.pending=null;S.draft=null;closeModal();toast('Prenotazione annullata');go('cliente')}};
 $$('[data-dq]').forEach(b=>b.onclick=()=>quickDur(b.dataset.dq,+b.dataset.dv));
 $$('[data-hours]').forEach(b=>b.onclick=editHours);
 $$('[data-dayh]').forEach(b=>b.onclick=()=>dayHours(b.dataset.dayh));
 $$('[data-edit]').forEach(b=>b.onclick=()=>{const j=jobs.find(x=>x.id===b.dataset.edit);if(j)editJob(j)});
 $$('[data-split]').forEach(b=>b.onclick=()=>{const j=jobs.find(x=>x.id===b.dataset.split);if(j)splitJob(j)});
 $$('[data-cm]').forEach(b=>b.onclick=()=>{const v=+b.dataset.cm;if(!v){S.cmonth=today().slice(0,7);S.cday=today()}else{const[y,m]=(S.cmonth||today().slice(0,7)).split('-').map(Number),d=new Date(y,m-1+v,1);S.cmonth=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;S.cday=S.cmonth+'-01'}render()});
 $$('[data-cd]').forEach(b=>b.onclick=()=>{S.cday=b.dataset.cd;render();document.getElementById('giorno')?.scrollIntoView({behavior:'smooth',block:'nearest'})});
 $$('[data-openday]').forEach(b=>b.onclick=()=>{S.day=b.dataset.openday;go('titolare')});
 $$('[data-gal]').forEach(b=>b.onclick=()=>{const j=jobs.find(x=>x.id===b.dataset.gal);if(j)openGallery((j.fotos||[]).map((f,i)=>({f,cap:`${svcInfo(j).nome} · ${j.nome} · foto ${i+1}`})),'Foto di '+j.nome)});
 $$('[data-galday]').forEach(b=>b.onclick=()=>{const d=b.dataset.galday;openGallery(dayJobs(d).flatMap(j=>(j.fotos||[]).map((f,i)=>({f,cap:`${j.ora} · ${svcInfo(j).nome} · ${j.nome} · foto ${i+1}`}))),'Foto del '+fmt(d))});
 $$('[data-delfoto]').forEach(b=>b.onclick=()=>{S.draft.fotos.splice(+b.dataset.delfoto,1);render()});
 const bf=$('#b-foto');if(bf)bf.onchange=async()=>{const files=[...bf.files].filter(f=>f.type.startsWith('image/')).slice(0,6-(S.draft.fotos||[]).length);if(!files.length)return;
  toast('Caricamento foto…');let ok=0;for(const f of files){try{let item;if(ASSETS){const r=await ASSETS.upload(await shrink(f));item={id:r.id}}else{const b=await shrink(f,FBC?720:900,FBC?.6:.7);item={data:await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(b)})}}(S.draft.fotos=S.draft.fotos||[]).push(item);ok++}catch(e){toast(e?.message||'Foto non caricata')}}
  if(ok)toast(ok>1?ok+' foto aggiunte':'Foto aggiunta');render()};
 $$('[data-pm]').forEach(b=>b.onclick=()=>{S.pmode=b.dataset.pm;render();scrollTo(0,0)});
 $$('#b-ind,#r-ind').forEach(i=>i.addEventListener('input',()=>{if(S.draft&&!savedAddr().some(x=>akey(x.indirizzo)===akey(i.value)))S.draft.mappa='';const o=document.getElementById(i.id==='b-ind'?'b-map-open':'r-map-open');if(o)o.href=mapsSearch(i.value);const g=document.getElementById('b-geo');if(g&&i.id==='b-ind'){const[c,t]=geo(i.value);g.className='tag '+c;g.textContent=t}}));
 $$('#b-map,#r-map').forEach(i=>i.addEventListener('input',()=>{const ok=mapsOk(i.value),st=document.getElementById(i.id+'-st'),ms=document.getElementById(i.id+'-msg');
  st.textContent=ok?'Salvata':(i.value.trim()?'Link non valido':'Facoltativa');st.className='tag '+(ok?'t-confermata':i.value.trim()?'t-annullata':'t-richiesta');
  const c=coords(i.value);ms.textContent=ok?(c?`Coordinate trovate: ${c[0]}, ${c[1]}`:'Link di Google Maps riconosciuto'):(i.value.trim()?'Incolla il link copiato da Google Maps (inizia con https://maps.app.goo.gl o https://www.google.com/maps).':'')}));
 const ain=$('#a-in');if(ain)ain.onclick=()=>{S.pmode='accedi';render();scrollTo(0,0);setTimeout(()=>document.getElementById('l-nome')?.focus(),50)};
 const lok=$('#l-ok');if(lok)lok.onclick=async()=>{const nm=$('#l-nome').value.trim(),tl=tel($('#l-tel').value),err=$('#l-err');if(!nm||tl.length<6)return err.textContent='Inserisci nome e telefono.';
  const a=account(),norm=x=>String(x||'').toLowerCase().replace(/\s+/g,' ').trim();
  let okFB=false;if(FBC){if(!FB)return err.textContent='Connessione in corso: riprova tra un attimo.';lok.disabled=true;err.textContent='';try{await fbLogin(nm,tl);okFB=true}catch(e){if(e&&e.code==='auth/network-request-failed'){lok.disabled=false;return err.textContent='Nessuna connessione: controlla internet e riprova.'}}lok.disabled=false}
  if(okFB||(!FBC&&a&&tel(a.telefono)===tl&&norm(a.nome)===norm(nm))){out=false;ls.set('giard-esci',false);S.pmode='';toast('Accesso effettuato');render()}else{openModal(`<span style="color:var(--amber)">${svg('user',36)}</span><h2 style="font-size:22px">Non abbiamo trovato il tuo account</h2>
  <div class="sub">Il nome e il telefono che hai scritto non corrispondono a nessun account. Controlla di averli scritti come quando ti sei registrato, oppure registrati adesso: ci vuole un minuto.</div>
  <button class="btn main" id="go-reg">Registrati ora</button><button class="btn" data-close>Riprova</button>`);
  document.getElementById('go-reg').onclick=()=>{closeModal();S.pmode='registra';render();scrollTo(0,0)}}};
 const aout=$('#a-out');if(aout)aout.onclick=()=>{if(FB){FB.auth.signOut();S.draft=null;toast('Sei uscito');return}out=true;ls.set('giard-esci',true);S.draft=null;toast('Sei uscito');render()};
 const adel=$('#a-del');if(adel)adel.onclick=()=>{openModal(`<h2 style="font-size:22px">Eliminare l'account?</h2><div class="sub">Cancelliamo i tuoi dati di profilo. Le prenotazioni già fatte restano al giardiniere per la contabilità.</div><div class="grid2"><button class="btn" data-close>Annulla</button><button class="btn main" id="d-ok">Elimina</button></div>`);
  document.getElementById('d-ok').onclick=async()=>{try{await deleteAcct();closeModal();S.pmode='';S.draft=null;toast('Account eliminato');render()}catch{toast('Non riuscito: riprova')}}};
 const rs=$('#r-save');if(rs)rs.onclick=async()=>{const v=id=>$(id).value.trim(),err=$('#r-err');
  const d={nome:v('#r-nome'),telefono:v('#r-tel'),email:v('#r-mail'),indirizzi:S.pmode==='modifica'?savedAddr():[],agg:Date.now()};
  if(!d.nome)return err.textContent='Inserisci nome e cognome.';
  if(tel(d.telefono).length<6)return err.textContent='Inserisci un numero di telefono valido.';
  if(d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return err.textContent='L\'email non sembra corretta.';
  if(S.pmode==='registra'&&!$('#r-ok2').checked)return err.textContent='Per registrarti devi accettare l\'uso dei dati per le prenotazioni.';
  rs.disabled=true;try{const was=S.pmode;
   if(FBC){if(!FB)throw new Error('Connessione in corso: riprova tra un attimo.');
    if(was==='registra'){if(fbUser)await FB.auth.signOut();try{await fbRegister(d.nome,d.telefono)}catch(e){rs.disabled=false;return err.textContent=e&&e.code==='auth/email-already-in-use'?'Questo numero è già registrato: torna indietro e tocca Accedi.':e&&e.code==='auth/network-request-failed'?'Nessuna connessione: controlla internet e riprova.':'Registrazione non riuscita: riprova.'}}
    else{const o=account()||{};d.telefono=o.telefono||d.telefono;if(normNome(o.nome)!==normNome(d.nome)){const E=firebase.auth.EmailAuthProvider;try{await fbUser.reauthenticateWithCredential(E.credential(fbMail(o.telefono),fbPass(o.nome,o.telefono)))}catch{}await fbUser.updatePassword(fbPass(d.nome,o.telefono))}}}
   await saveAcct(d);S.pmode='';S.draft=null;toast(was==='registra'?'Benvenuto! Account creato':'Dati aggiornati');render()}catch(e){rs.disabled=false;err.textContent=e&&e.message&&FBC&&/Connessione/.test(e.message)?e.message:'Non salvato: riprova.'}};
 $$('[data-cancel]').forEach(b=>b.onclick=()=>{const j=jobs.find(x=>x.id===b.dataset.cancel);openModal(`<h2 style="font-size:22px">Annullare la prenotazione?</h2><div class="sub">${esc(svcInfo(j).nome)} · ${fmt(j.data)} · ${esc(j.ora)}</div><div class="grid2"><button class="btn" data-close>No, tienila</button><button class="btn main" id="x-ok">Sì, annulla</button></div>`);
  document.getElementById('x-ok').onclick=async()=>{try{await store.patch(j.id,{stato:'annullata',avviso:''});closeModal();toast('Prenotazione annullata')}catch{toast('Non salvato: riprova')}}});
 $$('[data-day]').forEach(b=>b.onclick=()=>{S.day=addDays(S.day,+b.dataset.day);render()});
 const td=$('[data-today]');if(td)td.onclick=()=>{S.day=today();render()};
 $$('[data-act]').forEach(b=>b.onclick=async()=>{const j=jobs.find(x=>x.id===b.dataset.id),a=b.dataset.act;if(!j)return;
  if(a==='chiudi')return closeJob(j);if(a==='sposta')return moveJob(j);
  if(a==='annullata'){openModal(`<h2 style="font-size:22px">Annullare questo lavoro?</h2><div class="sub">${esc(svcInfo(j).nome)} · ${esc(j.nome)}</div><div class="grid2"><button class="btn" data-close>No</button><button class="btn main" id="x-ok">Sì, annulla</button></div>`);document.getElementById('x-ok').onclick=async()=>{try{await store.patch(j.id,{stato:'annullata'});closeModal();toast('Lavoro annullato')}catch{toast('Non salvato: riprova')}};return}
  try{await store.patch(j.id,{stato:a,avviso:''});toast({confermata:'Confermato: il cliente lo vede subito','in viaggio':'Il cliente vede che stai arrivando','in corso':'Lavoro iniziato'}[a]||'Aggiornato')}catch{toast('Non salvato: riprova')}});
 const rain=$('#t-rain');if(rain)rain.onclick=()=>rainDialog(jobs.filter(j=>j.data===S.day&&active(j)&&j.stato!=='completata'),S.day);
 $$('[data-rainday]').forEach(b=>b.onclick=()=>{const d=b.dataset.rainday;rainDialog(dayJobs(d).filter(j=>j.stato!=='completata'),d)});
 $$('[data-rain1]').forEach(b=>b.onclick=()=>{const j=jobs.find(x=>x.id===b.dataset.rain1);if(j)rainDialog([j],j.data)});
}

/* ---------- avvio ---------- */
const start=d=>{if(d&&d.S){S={...S,...d.S,prof:S.prof,draft:d.S.draft}}render();connect();loadPlaces()};
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
