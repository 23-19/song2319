// Two separate, reproducible illustrations. No subject or atlas data are used.
function createSignalPlots(canvas){
 const ctx=canvas.getContext('2d'),tau=2*Math.PI,hz=256,seconds=12,len=hz*seconds,win=2*hz;
 const groups=['Visual','Motor','Dorsal attn.','Ventral attn.','Control','Default'];
 const codes=['VIS','MOT','DAN','VAN','FPN','DMN'],perGroup=6,count=groups.length*perGroup;
 const channels=['Fp1','Fp2','C3','C4','P3','P4','O1','O2'];
 let seed=14397,regions,eeg,hover=null,lastEnd=-1;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const limit=(x,l,h)=>Math.max(l,Math.min(h,x));
 const cycle=(n,k,phase=0)=>Math.sin(tau*(n*k/len+phase));
 const samples=f=>Float32Array.from({length:len},(_,n)=>f(n));
 // Integer cycle counts keep the traces continuous across the replay boundary.
 function noise(){
  const x=new Float32Array(len);
  for(let k=0;k<60;k++){
   const cycles=6+Math.floor(450*rand()**2),phase=rand(),amp=1/Math.sqrt(cycles+12);
   for(let n=0;n<len;n++)x[n]+=amp*cycle(n,cycles,phase);
  }
  const rms=Math.sqrt(x.reduce((a,b)=>a+b*b,0)/len);
  return x.map(v=>v/rms);
 }
 function simulate(){
  const shared=[noise(),noise(),noise()],local=groups.map(()=>noise());
  regions=Array.from({length:count},(_,i)=>{
   const g=Math.floor(i/perGroup),own=noise(),angle=g*.96+rand()*.54,weight=.55+.48*rand();
   return samples(n=>{
    const a=angle+.91*cycle(n,1,g*.21),strength=.88+.34*cycle(n,2,g*.17);
    return strength*local[g][n]+.94*(Math.cos(a)*shared[0][n]+Math.sin(a)*shared[1][n])
      +.36*cycle(n,1,g*.1)*shared[2][n]+weight*own[n];
   });
  });
  // Independent mock scalp traces, in microvolts. Posterior channels carry
  // stronger alpha rhythms. Nearby channels share some background activity.
  const common=noise(),pairs=Array.from({length:4},noise);
  eeg=channels.map((label,i)=>{
   const g=i>>1,own=noise(),phase=rand()*.18;
   return samples(n=>{
    const alpha=(.67+.33*cycle(n,5,g*.17))*cycle(n,121,phase+.18*cycle(n,3));
    const beta=cycle(n,211+i*3,phase)*(.65+.35*cycle(n,7,i*.14));
    return 2.6*common[n]+3.5*pairs[g][n]+4.3*own[n]+[2,4,8,12][g]*alpha+2.1*beta;
   });
  });
 }
 const matrix=new Float32Array(count*count),normalized=Array.from({length:count},()=>new Float32Array(win));
 function correlate(end){
  if(end===lastEnd)return;
  lastEnd=end;
  for(let i=0;i<count;i++){
   const x=normalized[i],src=regions[i];
   let sum=0,sumSq=0;
   for(let t=0;t<win;t++){
    const v=x[t]=src[(end+len-win+1+t)%len];sum+=v;sumSq+=v*v;
   }
   const norm=1/Math.sqrt(Math.max(1e-12,sumSq-sum*sum/win));
   for(let t=0;t<win;t++)x[t]=(x[t]-sum/win)*norm;
   matrix[i*count+i]=1;
   for(let j=0;j<i;j++){
    let r=0;
    for(let t=0;t<win;t++)r+=x[t]*normalized[j][t];
    matrix[i*count+j]=matrix[j*count+i]=limit(r,-1,1);
   }
  }
 }
 const palette=Array.from({length:257},(_,i)=>{
  const stops=[[173,61,30],[244,150,85],[248,246,235],[79,182,168],[0,73,78]];
  const k=Math.min(3,i>>6),v=i/64-k;
  return 'rgb('+stops[k].map((x,j)=>Math.round(x+(stops[k+1][j]-x)*v)).join(',')+')';
 });
 function line(x,y,u,v,color,width=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 }
 function label(str,x,y,align='center',color=ink,weight=500,size=font){
  ctx.font=weight+' '+size+'px DM, Arial, sans-serif';ctx.fillStyle=color;
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y);
 }
 let w,h,font,ink,accent,grid,paper,dpr;
 function connectivity(end){
  correlate(end);
  const narrow=w<430,top=font*2.35,side=narrow?font*4.5:font*7.6;
  const size=Math.min(h-top-8,w-2*side),x=(w-size)/2,y=(h-size+top)/2-2;
  const tick=size/groups.length,cell=size/count;
  const edge=a=>Math.round(a*dpr)/dpr;
  for(let i=0;i<count;i++){
   const y0=edge(y+i*cell),y1=edge(y+(i+1)*cell);
   for(let j=0;j<count;j++){
    const x0=edge(x+j*cell),x1=edge(x+(j+1)*cell);
    ctx.fillStyle=palette[Math.round((matrix[i*count+j]+1)*128)];
    ctx.fillRect(x0,y0,x1-x0,y1-y0);
   }
  }
  for(let g=0;g<groups.length;g++){
   label(codes[g],x+(g+.5)*tick,y-font*1.05,'center',ink,600,Math.min(font,tick*.39));
   label(narrow?codes[g]:groups[g],x-font*.8,y+(g+.5)*tick,'right',ink,500);
   if(g){
    line(x+g*tick,y,x+g*tick,y+size,'#ffffffd9',1.1);
    line(x,y+g*tick,x+size,y+g*tick,'#ffffffd9',1.1);
   }
  }
  const bx=x+size+font*(narrow?1.22:2.1),by=y+size*.19,bh=size*.65,bw=font*.8;
  const ramp=ctx.createLinearGradient(bx,by,bx,by+bh);
  for(let i=0;i<=4;i++)ramp.addColorStop(i/4,palette[256-64*i]);
  ctx.fillStyle=ramp;ctx.fillRect(bx,by,bw,bh);
  label('r',bx+bw*.5,by-1.35*font,'center',ink,600,font*1.14);
  ['+1','0','−1'].forEach((text,i)=>label(text,bx+bw+font*.45,by+bh*i/2,'left'));
  if(hover){
   const i=Math.floor((hover.y-y)/cell),j=Math.floor((hover.x-x)/cell);
   if(i>=0&&i<count&&j>=0&&j<count){
    ctx.strokeStyle='#15262a';ctx.lineWidth=2.8;ctx.strokeRect(x+j*cell,y+i*cell,cell,cell);
    ctx.strokeStyle='white';ctx.lineWidth=1.2;ctx.strokeRect(x+j*cell,y+i*cell,cell,cell);
    const name=k=>codes[Math.floor(k/perGroup)]+' '+(k%perGroup+1);
    return name(i)+' × '+name(j)+' · r = '+matrix[i*count+j].toFixed(2);
   }
  }
  return 'Pearson r · 2 s window';
 }
 function traces(end){
  const left=font*3.65,right=w-font*1.7,top=font*1.95,bottom=h-font*2.15;
  const width=right-left,dy=(bottom-top)/channels.length,gain=dy/48;
  const trace=(i,t)=>eeg[i][(end+len-win+t)%len];
  const sampleX=t=>left+t*width/win;
  const baseline=i=>top+(i+.5)*dy;
  for(let i=0;i<=20;i++){
   const x=left+width*i/20;
   line(x,top,x,bottom,grid,i%5===0?1:.42);
   if(i%5===0)label(i===20?'0 s':'−'+(2-i/10),x,bottom+font*1.12);
  }
  const calib=20*gain,cx=right-1,cy=top*.53;
  line(cx,cy-calib/2,cx,cy+calib/2,ink,1.4);
  for(const y of [cy-calib/2,cy+calib/2])line(cx-3.5,y,cx+3.5,y,ink,1.2);
  label('20 µV',cx-9,cy,'right',ink,550);
  const selected=hover&&hover.x>=left&&hover.x<=right&&hover.y>=top&&hover.y<bottom?Math.floor((hover.y-top)/dy):-1;
  ctx.lineJoin='round';
  for(let i=0;i<channels.length;i++){
   const mid=baseline(i),color=selected===i?'#e47a42':i%2?ink:accent;
   line(left,mid,right,mid,grid,.7);
   label(channels[i],left-font*.7,mid,'right',color,600);
   ctx.beginPath();
   for(let t=0;t<=win;t++){
    const y=mid-trace(i,t)*gain;
    if(!t)ctx.moveTo(left,y);else ctx.lineTo(sampleX(t),y);
   }
   ctx.lineWidth=limit(w/470,.95,1.65);ctx.strokeStyle=color;ctx.stroke();
  }
  if(selected>=0){
   const t=Math.round((hover.x-left)/width*win),x=sampleX(t),v=trace(selected,t);
   line(x,top,x,bottom,ink,.85);
   ctx.beginPath();ctx.arc(x,baseline(selected)-v*gain,3.6,0,tau);ctx.fillStyle='#e47a42';ctx.fill();
   ctx.strokeStyle=paper;ctx.lineWidth=1;ctx.stroke();
   return channels[selected]+' · '+((t-win)/hz).toFixed(2)+' s · '+v.toFixed(1)+' µV';
  }
  return '8 channels · 256 Hz';
 }
 return {
  duration:seconds*1000,
  point(e){
   const box=canvas.getBoundingClientRect();
   hover=e?{x:e.clientX-box.left,y:e.clientY-box.top}:null;
  },
  draw(kind,time){
   if(!regions)simulate();
   const box=canvas.getBoundingClientRect(),style=getComputedStyle(canvas);
   w=box.width;h=box.height;dpr=canvas.width/w;
   if(!w||!h)return '';
   font=limit(w/44,10,16);
   [ink,accent,grid,paper]=['--body','--accent','--line','--paper'].map(key=>style.getPropertyValue(key).trim());
   const end=Math.round(time*hz/1000)%len;
   ctx.save();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.scale(dpr,canvas.height/h);
   const info=kind==='network'?connectivity(end):traces(end);
   ctx.restore();return info;
  }
 };
}

