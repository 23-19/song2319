// Atlas geometry is static. The wave animation and both signal plots are simulated.
(()=>{
const $=s=>document.getElementById(s),canvas=$('brain'),ctx=canvas.getContext('2d'),mode=$('mode'),range=$('time'),btn=$('playBtn');
const raw=Uint8Array.from(atob(cortexData),c=>c.charCodeAt(0)).buffer,N=20484,xyz=new Int16Array(raw,0,4*N),faces=new Uint16Array(raw,8*N);
const V=Array.from({length:N},(_,i)=>({x:-xyz[i*4+1]/256,y:xyz[i*4+2]/256,z:-xyz[i*4]/256,s:xyz[i*4+3]/10240,nx:0,ny:0,nz:0}));
for(let i=0;i<faces.length;i+=3){
 let a=V[faces[i]],b=V[faces[i+1]],c=V[faces[i+2]],u=b.x-a.x,v=b.y-a.y,w=b.z-a.z,l=c.x-a.x,m=c.y-a.y,n=c.z-a.z;
 for(const p of [a,b,c]){p.nx+=v*n-w*m;p.ny+=w*l-u*n;p.nz+=u*m-v*l}
}
for(const p of V){
 let mag=Math.hypot(p.nx,p.ny,p.nz)||1;p.nx/=mag;p.ny/=mag;p.nz/=mag;
 p.phase=.5+.0046*p.x+.0024*p.y+.001*p.z+.047*Math.sin(.074*p.y+.04*p.z)+.033*Math.cos(.093*p.x+.055*p.y);
}
let yaw=-.33,pitch=.28,W,H,scale,photo,depth,lum,phase,wire,shading,angle,spots,active,idxCount=0,ms=180;
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,drag=null,lastDraw=0,dirty=true;
const pi=Math.PI,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
function project(){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const pt=(x,y,z)=>{let d=cy*z-sy*x;return [x*cy+z*sy,cp*y-sp*d,sp*y+cp*d]};
 let left=200,right=-200,top=-200,bottom=200;
 for(const p of V){
  [p.u,p.v,p.d]=pt(p.x,p.y,p.z);
  let [a,b,c]=pt(p.nx,p.ny,p.nz);
  p.light=clamp(.41+.19*c+.23*b-.16*a-.26*p.s+.06*Math.max(0,b-.25*a)**5,.02,1);
  left=Math.min(left,p.u);right=Math.max(right,p.u);top=Math.max(top,p.v);bottom=Math.min(bottom,p.v);
 }
 scale=Math.min(W*.88/177,H*.926/Math.max(130,top-bottom));
 const cx=W*.5-(left+right)*.5*scale,cyy=H*.5+(top+bottom)*.5*scale;
 for(const p of V){p.u=cx+p.u*scale;p.v=cyy-p.v*scale}
 photo.data.fill(0);depth.fill(-1000);idxCount=0;
 for(let i=0;i<faces.length;i+=3){
  const a=V[faces[i]],b=V[faces[i+1]],c=V[faces[i+2]];
  const u=b.u-a.u,v=b.v-a.v,l=c.u-a.u,m=c.v-a.v,det=u*m-v*l;
  if(Math.abs(det)<.001)continue;
  let x0=Math.ceil(Math.min(a.u,b.u,c.u)),x1=Math.floor(Math.max(a.u,b.u,c.u)),y0=Math.ceil(Math.min(a.v,b.v,c.v)),y1=Math.floor(Math.max(a.v,b.v,c.v));
  let h=Math.abs(det)/(Math.max(Math.hypot(u,v),Math.hypot(l,m),Math.hypot(u-l,v-m))||1);
  for(let y=y0;y<=y1;y++){
   let k=((x0-a.u)*m-(y-a.v)*l)/det,j=((y-a.v)*u-(x0-a.u)*v)/det;
   for(let x=x0;x<=x1;x++,k+=m/det,j-=v/det){
    let g=1-k-j;if(k<-.0001||j<-.0001||g<-.0001)continue;
    let z=a.d*g+b.d*k+c.d*j,q=y*W+x;
    if(z<=depth[q])continue;
    if(depth[q]==-1000)active[idxCount++]=q;
    depth[q]=z;
    let lit=a.light*g+b.light*k+c.light*j;
    const edge=Math.min(g,j,k)*h;
    wire[q]=clamp(1-edge/(.135*scale+.22));
    let grain=((Math.imul(q^q>>>7,1597334677)>>>16)/65535-.5);
    lum[q]=clamp(lit+.0022*(z-32)+grain*.095);
    phase[q]=((g*a.phase+k*b.phase+j*c.phase)*1024+2048)&1023;
   }
  }
 }
 // Soften fine folds with directional ambient occlusion.
 const r=Math.max(2,Math.round(scale*2.7));
 for(let i=0;i<idxCount;i++){
  let q=active[i],z=depth[q],oc=0;
  for(let off of [-r,r,-r*W,r*W,-r*(W+1),r*(W+1),r*(W-1),-r*(W-1)]){
   oc+=clamp((depth[q+off]-z)*.08);
  }
  shading[q]=clamp(lum[q]-.044*oc);
 }
 spots=[];
 for(const p of V){
  const k=Math.round(p.v)*W+Math.round(p.u);
  if(p.s>.12||p.d<5||p.d+1.4<depth[k])continue;
  spots.push(p);
 }
 const sites=[];
 for(let i=0;i<spots.length;i++){
  let p=spots[i];
  if(sites.every(a=>(p.u-a.u)**2+(p.v-a.v)**2>(scale*14.8)**2))sites.push(p);
 }
 spots=sites;dirty=false;
}
const colors=new Float32Array(1024*3);
const plots=createSignalPlots(canvas),caption=$('plotInfo');
const wave=()=>mode.value==='waves';
let waveTime=ms,signalTime=4000;
function render(){
 if(!W||!H)return;
 const text=wave()?'Drag to rotate':plots.draw(mode.value,ms);
 if(caption.textContent!==text)caption.textContent=text;
 range.value=Math.round(ms);range.style.setProperty('--percent',ms*100/Number(range.max)+'%');
 $('clock').textContent=wave()?Math.round(ms)+' ms':(ms/1000).toFixed(2)+' s';
 if(!wave())return;
 if(dirty)project();
 let time=ms/500;
 for(let i=0;i<1024;i++){
  let phase=i/1024-time;
  let d=Math.abs(phase-Math.round(phase)),d2=Math.abs(phase+.43-Math.round(phase+.43));
  colors[i*3]=Math.exp(-d*d*92);
  colors[i*3+1]=Math.exp(-d2*d2*68);
  colors[i*3+2]=Math.exp(-d*d*2800);
 }
 const pixels=photo.data;
 for(let j=0;j<idxCount;j++){
  const i=active[j],v=shading[i],w=wire[i],pix=4*i,ix=phase[i]*3,
   t=colors[ix],b=colors[ix+1],hot=colors[ix+2],u=v*v;
  let r=12+142*u+42*v,g=45+177*v,bl=55+163*v;
  r-=b*94*u;g+=b*(12+12*v);bl+=b*6;
  let f=clamp(1.55*t-.15)*(.66+.34*v);
  r+=(204+65*v-r)*f;g+=(46+123*u+36*hot-g)*f;bl+=(20+73*u+23*hot-bl)*f;
  let grid=w*(.14+.07*(1-v));
  pixels[pix]=r+grid*(216-r);pixels[pix+1]=g+grid*(246-g);pixels[pix+2]=bl+grid*(245-bl);pixels[pix+3]=255;
 }
 ctx.putImageData(photo,0,0);
 ctx.save();
 ctx.lineWidth=Math.max(.6,scale*.19);
 ctx.strokeStyle='#f3ffff61';
 for(let i=0;i<spots.length;i++){
  let a=spots[i];
  for(let j=i+1;j<spots.length;j++){
   let b=spots[j],d=Math.hypot(a.u-b.u,a.v-b.v)/scale;
   if(d>32||(i+j)%3!==1)continue;
   ctx.beginPath();ctx.moveTo(a.u,a.v);ctx.lineTo(b.u,b.v);ctx.stroke();
  }
 }
 for(let i=0;i<spots.length;i++){
  let p=spots[i],ix=(p.phase*1024&1023)*3,lit=colors[ix+2];
  const rad=scale*(.41+.9*lit);
  ctx.beginPath();ctx.arc(p.u,p.v,rad,0,2*pi);ctx.fillStyle='#fffff4ed';ctx.fill();
  if(lit>.4){ctx.beginPath();ctx.arc(p.u,p.v,rad*2.15,0,2*pi);ctx.strokeStyle='#ffeed8b8';ctx.lineWidth=.21*scale;ctx.stroke()}
 }
 ctx.restore();
}
function resize(){
 const bounds=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio*1.4,2.15,1200/bounds.width);
 if(!bounds.width||!bounds.height)return;
 W=canvas.width=Math.round(bounds.width*d);H=canvas.height=Math.round(bounds.height*d);
 photo=ctx.createImageData(W,H);
 depth=new Float32Array(W*H);lum=new Float32Array(W*H);shading=new Float32Array(W*H);wire=new Float32Array(W*H);phase=new Uint16Array(W*H);active=new Int32Array(W*H);
 dirty=true;render();
}
function animate(t){
 if(visible&&!document.hidden&&(playing||(wave()&&dirty))&&t-lastDraw>32){
  if(playing)ms=(ms+Math.min(t-lastDraw,62)*(wave() ? .042 : 1))%Number(range.max);
  render();lastDraw=t;
 }
 requestAnimationFrame(animate)
}
function setPlay(v){
 playing=v;btn.setAttribute('aria-label',v?'Pause animation':'Play animation');btn.querySelector('use').setAttribute('href',v?'#pause':'#play');
}
btn.onclick=()=>setPlay(!playing);
range.oninput=()=>{setPlay(false);ms=Number(range.value);render()};
function setMode(){
 const isWave=wave();
 if(viewer.dataset.mode==='waves')waveTime=ms;else signalTime=ms;
 drag=null;plots.point(null);viewer.dataset.mode=mode.value;
 range.max=isWave?500:plots.duration;
 range.setAttribute('aria-label',isWave?'Wave time in milliseconds':'End of simulated two-second window in milliseconds');
 ms=isWave?waveTime:signalTime;
 const desc=isWave?'Cortical waves':mode.value==='network'?'Functional connectivity matrix for 36 simulated regions':'Eight simulated scalp EEG channels';
 viewer.setAttribute('aria-label',desc);
 canvas.setAttribute('aria-label',desc+'. '+(isWave?'Drag or use the arrow keys to rotate.':'Use left or right to step through time.')+' Space toggles playback.');
 resize();
}
mode.onchange=setMode;
canvas.onpointerdown=e=>{
 if(!wave()){plots.point(e);render();return}
 drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)
};
canvas.onpointermove=e=>{
 if(!wave()){plots.point(e);if(!playing)render();return}
 if(drag){yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=clamp(drag[3]+(e.clientY-drag[1])*.012,-1.55,1.55);dirty=true}
};
canvas.onpointerleave=()=>{plots.point(null);if(!wave()&&!playing)render()};
canvas.onlostpointercapture=()=>{drag=null};
canvas.onkeydown=e=>{
 if(e.key===' '){setPlay(!playing);e.preventDefault()}
 if(!wave()){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();setPlay(false);ms=clamp(ms+(e.key==='ArrowLeft'?-100:100),0,plots.duration);render();
  }
  return;
 }
 if(e.key.startsWith('Arrow')){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.16:e.key==='ArrowRight'?.16:0;pitch=clamp(pitch+(e.key==='ArrowUp'?-.13:e.key==='ArrowDown'?.13:0),-1.55,1.55);dirty=true}
};
$('resetView').onclick=()=>{yaw=-.33;pitch=.28;ms=wave()?180:4000;plots.point(null);dirty=true;render()};
const large=$('large'),zoom=$('zoom'),viewer=$('viewer');
function mount(big){
 (big?large:$('dock')).append(viewer);
 zoom.querySelector('use').setAttribute('href',big?'#close':'#expand');
 zoom.title=big?'Close expanded view':'Expand visualization';zoom.setAttribute('aria-label',zoom.title);
 requestAnimationFrame(()=>{resize();zoom.focus({preventScroll:true})})
}
zoom.onclick=()=>{if(large.open)large.close();else{mount(true);large.showModal()}};
large.onclose=()=>mount(false);
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(canvas);
new MutationObserver(()=>{if(!wave())render()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
setPlay(playing);setMode();requestAnimationFrame(animate);
})();
