(()=>{
'use strict';
const el=id=>document.getElementById(id);
const config=document.querySelector('meta[name="visitor-api"]').content.trim();
const api=location.protocol==='file:'?'':config==='self'?location.origin:/^https:\/\/[^/]+\/?$/.test(config)?new URL(config).origin:'';
const fmt=n=>n.toLocaleString('en-US');
const names=new Intl.DisplayNames(['en'],{type:'region'});
const paths={};
for(const [code,dots] of Object.entries(visitorGrid)){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 let d='';
 for(let i=0;i<dots.length;i+=2)d+='M'+dots[i]+' '+dots[i+1]+'h.01';
 path.setAttribute('d',d);
 el('worldDots').append(path);paths[code]=path;
}
function paint(data){
 const {total,recent,places}=data||{};
 el('visTotal').textContent=data?fmt(total):'—';
 el('visRecent').textContent=data?fmt(recent):'—';
 el('visPlaces').textContent=data?fmt(places.length):'—';
 const list=el('visRank');
 list.replaceChildren();
 for(const path of Object.values(paths)){path.removeAttribute('class');path.style.opacity='';path.replaceChildren()}
 for(const {code,count} of (places||[])){
  const name=names.of(code)||code;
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
const reviewHint=el('reviewHint').textContent;
el('sampleMap').onclick=()=>start();
const form=el('noteForm'),note=el('noteText'),send=el('postNote'),status=el('noteStatus');
const counter=()=>el('chars').textContent=note.value.length+' / 500';
note.oninput=counter;
function unavailable(){
 send.disabled=note.disabled=el('signature').disabled=true;
 el('reviewHint').textContent=api?'The guestbook is temporarily unavailable. Please check back later.':'Preview only. The live guestbook accepts notes here without an email address. I review each note before publishing it.';
}
async function request(path,body){
 const res=await fetch(api+'/api/'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(path==='notes'?12000:5000)});
 if(!res.ok)throw Error(String(res.status));
 return await res.json();
}
form.onsubmit=async e=>{
 e.preventDefault();
 if(send.disabled)return;
 const name=el('signature').value.trim(),message=note.value.trim();
 status.className='fine';
 if(!message){note.focus();status.textContent='Please write a message first.';return}
 send.disabled=true;status.textContent='Sending…';
 try{
  const result=await request('notes',{name,message,website:el('extraField').value});
  if(result.status!=='pending')throw Error('unconfirmed');
  form.reset();counter();status.textContent='Thank you! Your note is private until I approve it.';
 }catch(err){
  status.classList.add('error');
  status.textContent=err.message==='429'?'Too many notes. Please wait a minute and try again.':'I couldn’t confirm delivery. Your text is still here. Please try again later.';
 }finally{send.disabled=false}
};
function renderNotes(notes){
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
async function start(){
 if(!api){unavailable();return}
 el('sampleMap').hidden=true;
 el('visInfo').textContent='Loading visits…';
 let counted=false;
 const key='song-visits:'+api;
 try{counted=sessionStorage.getItem(key)==='1'}catch{}
 if(!counted){
  try{
   const result=await request('visit',{});
   if(result.ok)sessionStorage.setItem(key,'1');
  }catch{}
 }
 try{
  const data=await request('public');
  paint(data);renderNotes(data.notes);
  el('visInfo').textContent='Visits are counted once per tab session. Countries and regions appear after 3 visits. Locations are approximate.';
  if(data.accepting){
   send.disabled=note.disabled=el('signature').disabled=false;
   el('reviewHint').textContent=reviewHint;
  }else unavailable();
 }catch{
  paint(null);el('visInfo').textContent='Visit counts are temporarily unavailable.';
  el('sampleMap').hidden=false;unavailable();
 }
}
start();
})();
