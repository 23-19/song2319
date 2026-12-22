(()=>{
'use strict';
const el=id=>document.getElementById(id);
const config=document.querySelector('meta[name="visitor-api"]').content.trim();
const api=location.protocol==='file:'?'':config.replace(/\/$/,'');
const clientKey=document.querySelector('meta[name="visitor-key"]')?.content;
const fmt=n=>n.toLocaleString('en-US');
const names=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames(['en'],{type:'region'}):null;
const paths={};
for(const [code,dots] of Object.entries(typeof visitorGrid==='undefined'?{}:visitorGrid)){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 let d='';
 for(let i=0;i<dots.length;i+=2)d+='M'+dots[i]+' '+dots[i+1]+'h.01';
 path.setAttribute('d',d);
 el('worldDots').append(path);paths[code]=path;
}
function paint(data){
 const {total,recent,places}=data||{};
 el('visTotal').textContent=data?fmt(total):'—';
 el('visRecent').textContent=Number.isSafeInteger(recent)?fmt(recent):'—';
 el('visPlaces').textContent=data?fmt(places.length):'—';
 const list=el('visRank');
 list.replaceChildren();
 for(const path of Object.values(paths)){path.removeAttribute('class');path.style.opacity='';path.replaceChildren()}
 for(const {code,count} of (places||[])){
  const name=names?.of(code)||code;
  const path=paths[code], share=count/places[0].count;
  const row=document.createElement('div');
  const track=document.createElement('span'),bar=document.createElement('i'),n=document.createElement('b');
  bar.style.width=Math.max(2,share*100)+'%';n.textContent=fmt(count);
  track.append(bar);row.append(name,track,n);list.append(row);
  if(!path)continue;
  path.classList.add('visited');
  path.style.opacity=.52+.48*Math.sqrt(share);
  const title=document.createElementNS('http://www.w3.org/2000/svg','title');
  title.textContent=name+' · '+fmt(count);path.append(title);
  row.onmouseenter=()=>path.classList.add('focused');
  row.onmouseleave=()=>path.classList.remove('focused');
 }
}
const form=el('noteForm'),note=el('noteText'),send=el('postNote'),status=el('noteStatus');
const counter=()=>el('chars').textContent=note.value.length+' / 500';
note.oninput=counter;
async function request(path,body){
 if(!api)throw Error('offline');
 const abort=new AbortController();
 const timer=setTimeout(()=>abort.abort(),path==='notes'?15000:7000);
 try{
  const headers=body?{'Content-Type':'application/json'}:{};
  if(clientKey)headers.apikey=clientKey;
  const res=await fetch(api+'/api/'+path,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,credentials:'omit',referrerPolicy:'strict-origin',cache:'no-store',signal:abort.signal});
  if(!res.ok)throw Error(String(res.status));
  return await res.json();
 }finally{clearTimeout(timer)}
}
let sending=false,closed=false;
function updateButton(){send.disabled=sending||closed||!api||navigator.onLine===false}
updateButton();
form.onsubmit=async e=>{
 e.preventDefault();
 if(send.disabled)return;
 const name=el('signature').value.trim(),message=note.value.trim();
 status.className='fine';
 if(!message){note.focus();status.textContent='Please write a message first.';return}
 sending=true;updateButton();status.textContent='Sending…';
 try{
  const result=await request('notes',{name,message,website:el('extraField').value});
  if(result.status!=='pending')throw Error('unconfirmed');
  form.reset();counter();status.textContent='Thank you! Your note is private until I approve it.';
 }catch(err){
  status.classList.add('error');
  status.textContent=err.message==='429'?'Too many notes. Please wait a minute and try again.':'I couldn’t confirm delivery. Your text is still here. Please try again later.';
 }finally{sending=false;updateButton()}
};
function renderNotes(notes){
 el('noteList').replaceChildren();
 let shown=0;const more=el('moreNotes');
 const add=()=>{
  for(const entry of notes.slice(shown,shown+6)){
   const article=document.createElement('article'),author=document.createElement('strong'),body=document.createElement('p');
   author.dir=body.dir='auto';author.textContent=entry.name||'Anonymous';body.textContent=entry.message;
   article.append(author,body);el('noteList').append(article);
  }
  shown+=6;more.hidden=shown>=notes.length;
 };
 el('readNotes').hidden=!notes.length;more.onclick=add;add();
}
const info=el('visInfo'), retry=el('refreshVisits');
const key='song-visits:'+api;
let counted=false,busy=false,lastRead='';
try{counted=sessionStorage.getItem(key)==='1'}catch{}
function snapshot(){
 // Only anonymous aggregates are published. Never infer a location for unclassified visits.
 const {snapshotTotal,snapshotDate,snapshotPlaces}=el('visitMetrics').dataset;
 if(!lastRead){
  paint({total:Number(snapshotTotal),places:JSON.parse(snapshotPlaces||'[]')});
 }
 info.textContent='Live counts unavailable. '+(lastRead?'Last updated '+lastRead+'.':'Snapshot from '+snapshotDate+'.')+' Regions appear after 3 visits.';
 retry.hidden=false;
}
async function record(){
 if(counted)return;
 const result=await request('visit',{});
 if(!result.ok)throw Error('unconfirmed');
 counted=true;
 try{sessionStorage.setItem(key,'1')}catch{}
}
async function refresh(){
 if(busy)return;
 busy=true;retry.hidden=true;info.textContent='Loading visits…';
 updateButton();
 try{
  if(!api||navigator.onLine===false){snapshot();return}
  const visit=record().catch(()=>{});
  let data;
  try{
   // Read even if writes fail, and don't wait indefinitely for a slow write.
   await Promise.race([visit,new Promise(resolve=>setTimeout(resolve,2500))]);
   data=await request('public');
  }catch{
   snapshot();
   if(!status.textContent)status.textContent='The guestbook may be unavailable. Check for confirmation after sending.';
   return;
  }
  closed=data.accepting===false;updateButton();
  if(!sending&&!status.classList.contains('error')&&!status.textContent.startsWith('Thank you')){
   status.textContent=closed?'New notes are temporarily paused.':'';
  }
  if(Array.isArray(data.notes))renderNotes(data.notes);
  if(!Number.isSafeInteger(data.total)||!Number.isSafeInteger(data.recent)||!Array.isArray(data.places)){snapshot();return}
  paint(data);lastRead=new Date().toLocaleString('en-GB');
  await visit;
  info.textContent=(counted?'One visit per tab session. ':'This visit could not be confirmed. ')+
    'The map shows approximate locations with at least 3 visits.';
  retry.hidden=counted&&!closed;
 }finally{busy=false}
}
retry.onclick=refresh;
window.addEventListener('online',refresh);
window.addEventListener('offline',()=>{updateButton();snapshot()});
refresh();
})();
