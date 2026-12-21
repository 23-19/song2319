// Original vector studies for the three research topics.
(()=>{
const teal='var(--accent)',ink='var(--ink)',fire='#eb773e',light='#5eaaa8';
const put=(id,s)=>document.getElementById(id).innerHTML='<svg viewBox="0 0 326 132" aria-hidden="true">'+s+'</svg>';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const curve=(n,pt,c,w=1,a=1,fill='none')=>'<path d="M'+Array.from({length:n},(_,i)=>pt(i/(n-1)).map(v=>v.toFixed(2)).join(' ')).join(' L')+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'"/>';
const dot=([x,y],r,col,a=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" opacity="'+a+'"/>';
const mark=(p,r=3,c=fire)=>dot(p,r+3,c,.18)+dot(p,r+1.2,'var(--paper)')+dot(p,r,c);
const {sin,cos,exp,PI}=Math;
let s='';
for(let j=0;j<11;j++){
 const track=t=>{const x=t*315+3,d=x-122-j*7,amp=exp(-d*d/2500),v=sin(x*.13+j*.57)*2.1+sin(x*.074-j*.25)*1.5+cos(x*.4+sin(j*3.6))*1.0+cos(x*.83-j*.25)*.8;
 return [x,20+j*9.8+v+amp*(sin(d*.115)*13+sin(d*.298)*5-13*exp(-d*d/76)+sin(d*.052)*6)]};
 s+=curve(295,track,j===5?fire:j%3===0?ink:teal,j===5?2:1.1,j===5?1:.44+.048*j);
 if(j===5)s+=mark(track(.485),3.3)
}
put('waveArt',s);
const point=(x,y)=>[164+92*x+49*y,68+18*y-20*x-34*sin(3.8*x+1.55*y)*cos(1.1*y)+6*cos(3.1*y-1.6*x)];
s='';
for(let i=0;i<=32;i++){
 let y=i/16-1;
 s+=curve(74,t=>point(2*t-1,y),teal,.95,.43+.39*i/32);
}
s+=seq(37,i=>curve(49,t=>point(i/18-1,t*2-1),light,.85,.62));
const trajectory=t=>point(1.92*t-.97,.38*sin(PI*2*t-.8)+t-.5);
s+=curve(112,trajectory,fire,2.35);
for(let i=0;i<8;i++)s+=mark(trajectory(.02+i*.137),i===4?3.7:2.3);
s+=seq(64,i=>dot(point(1.86*sin(i*781)*.5,cos(i*125)*.96),.75+(i%3)*.38,i%4?teal:ink,.83));
put('spaceArt',s);
s='';
const base=(x,y)=>[164+110*x+31*y,107+11*y-16*exp(-8*(x*x+y*y*.32))+3*sin(x*10+y*2)];
for(let i=0;i<15;i++)s+=curve(102,t=>base(2*t-1,i/7-1),teal,.85,.45+.026*i);
s+=seq(28,i=>curve(37,t=>base(i/13.5-1,t*2-1),teal,.65,.34));
for(let i=9;i>0;i--){
 let r=i*5.1;
 s+=curve(80,t=>[164+r*cos(t*PI*2),92+.32*r*sin(t*PI*2)],fire,1,.89-i*.04);
}
for(let j=0;j<6;j++){
 for(const k of [-1,1]){
 const rx=10+j*9;
 s+=curve(65,t=>[164+k*(rx*(.5-.5*cos(PI*t))+.28*rx*sin(t*PI*2)),35+56*t-10*sin(t*PI*2)],j<3?fire:teal,1.1,.89-j*.082)
 }
}
s+=mark([164,92],4);
for(let k of [-1,1])for(let j=0;j<9;j++){
 const r=49-j*2.9;
 s+=curve(90,t=>[164+k*51+cos(t*2*PI)*r,34+k*3+sin(t*2*PI)*r*.36+cos(t*2*PI)*r*.06],j===4?ink:teal,j===0?2.1:1.23,.9,j===0?'var(--paper)':'none')
}
s+=curve(2,t=>[162+t*4,35],fire,4);
put('coilArt',s);
})();
