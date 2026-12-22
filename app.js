const $=id=>document.getElementById(id);
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
// year, venue, title, authors in publication order, DOI or arXiv, topics, authorship, distinction
const papers=[
[2026,'Nature Biomedical Engineering','A geometry aware framework enhances noninvasive mapping of whole human brain dynamics','Song Wang†, Kexin Lou†, Chen Wei†, Zhiyuan Sheng, Jiahao Tang, Kaining Peng, Xinke Shen, Shuhao Mei, Liang Chen, Dongfeng Gu, Quanying Liu','10.1038/s41551-026-01664-0','selected neuro','Co-first author'],
[2026,'MICCAI','Omni-Sleep: A Sleep Foundation Model via Hierarchical Contrastive Learning of CNS–ANS Dynamics','Zhoujie Hou†, Song Wang†, Kexin Lou, Mo Wang, Chen Wei, Quanying Liu','2607.07720','selected neuro ai','Co-first author'],
[2026,'IEEE ICME','Behavior-Guided EEG Multimodal Learning for Enhanced Addiction Diagnosis','Yinuo Zhang†, Yinte Zhang†, Song Wang†, Xinyu Fu, Yichen Yang, Yi Zhang, Tifei Yuan, Kexin Lou, Quanying Liu','10.1109/ICME66108.2026.11791575','selected neuro ai','Co-first author','Spotlight'],
[2026,'ICML','Behavior-Invariant Task Representation Learning with Transformer-Based World Models for Offline Meta-Reinforcement Learning','Fuyuan Qian, Menglong Zhang, Song Wang, Quanying Liu','2606.00780','selected ai'],
[2026,'Preprint','Beyond Flattened Tokens: Structure-Preserving EEG Decoding with Reusable TriDim Blocks','Shiyue Su, Song Wang, Zekai Zhan, Junjie Zeng, Ziling Lu, Zongsheng Li, Xinyuan Ye, Zhiyuan Ma, Xinke Shen, Quanying Liu','2609.19842','neuro ai'],
[2026,'ACS Nano','Artificial Nanochannel-Mediated Ionic Transmembrane Potential for Adaptive Neuromorphic Tactile Perception','Jiqing Dai, Song Wang, Jianrui Zhang, Wenzheng Zhou, Wenchao Liu, Li Wang, Zhehao Ren, Yuanxia Chen, Hongjie Zhang, Xinyi Zhu, Tingrui Pan, Kai Xiao','10.1021/acsnano.6c00679','mat'],
[2026,'CCS Chemistry','Photogenerated Carrier-Mediated Ion Transport for Self-Adaptive Neuromorphic Vision','Xinyi Zhu, Wenhan Tang, Song Wang, Jiqing Dai, Linjun Zheng, Ying Liao, Hongjie Zhang, Mingzhe Nie, Kai Xiao','10.31635/ccschem.026.202608458','mat'],
[2025,'Advanced Materials','Bio-Inspired Retina by Regulating Ion-Confined Transport in Hydrogels','Hongjie Zhang†, Song Wang†, Li Wang, Shengke Li, Haowen Liu, Xinyi Zhu, Yuanxia Chen, Guoheng Xu, Mingming Zhang, Quanying Liu, Ruibing Wang, Kai Xiao','10.1002/adma.202500809','selected mat','Co-first author'],
[2025,'Scientific Data','An EEG Dataset for Multimodal Semantic Alignment and Neural Decoding during Reading and Listening','Sitong Chen, Beiqianyi Li, Cuilin He, Dongyang Li, Mingyang Wu, Xinke Shen, Song Wang, Xuetao Wei, Xindi Wang, Haiyan Wu, Quanying Liu','10.1038/s41597-025-06466-8','neuro ai'],
[2025,'IEEE EMBC','Hypergraph Regularized Dynamic Model Enhances Seizure Onset Detection and Epileptogenic Zone Localization','Jiahao Tang, Zhichao Liang, Song Wang, Yinuo Zhang, Jingzhe Lin, Quanying Liu','10.1109/EMBC58623.2025.11254062','neuro'],
[2025,'IJCNN','Uncovering the EEG Temporal Representation of Low-Dimensional Object Properties','Jiahua Tang, Song Wang, Jiachen Zou, Chen Wei, Quanying Liu','2507.14537','neuro ai','','Oral'],
[2024,'IEEE EMBC','Advancing EEG/MEG Source Imaging with Geometric-Informed Basis Functions','Song Wang, Chen Wei, Kexin Lou, Dongfeng Gu, Quanying Liu','10.1109/EMBC53108.2024.10782170','neuro','First author'],
[2024,'HBAI at IJCAI','D2CAN: Domain-Guided Contrastive Adversarial Network for EEG-Based Cross-Subject Cognitive Workload Decoding','Ruichao Zhan, Dongyang Li, Song Wang, Quanying Liu','10.1007/978-981-96-4001-0_17','neuro ai','','Oral'],
[2024,'ACS Nano','Ionic Potential Relaxation Effect in a Hydrogel Enabling Synapse-Like Information Processing','Li Wang, Song Wang, Guoheng Xu, Youzhi Qu, Hongjie Zhang, Wenchao Liu, Jiqing Dai, Ting Wang, Zhiyuan Liu, Quanying Liu, Kai Xiao','10.1021/acsnano.4c09154','mat']
];
// Figures are keyed by publication identifier so reordering the list is safe.
const figures={
 '10.1038/s41551-026-01664-0':[['gbf-1','1','Geometric basis functions for EEG/MEG source imaging'],['gbf-5f','5f','Cortical responses after intracranial stimulation']],
 '2607.07720':[['omnisleep-2','2','Omni-Sleep pretraining across the central and autonomic nervous systems']],
 '10.1109/ICME66108.2026.11791575':[['addiction-2','2','Learning a shared representation of EEG and behavior']],
 '2606.00780':[['metastar-2','2','MetaSTAR world model and transformer architecture']],
 '2609.19842':[['tridim-2','2','TriDimEEG architecture and structure-preserving attention']],
 '10.1021/acsnano.6c00679':[['touch-1','1','Biological and artificial tactile sensing']],
 '10.31635/ccschem.026.202608458':[['las-1','1','Retinal adaptation and the light-intensity adaptive synapse']],
 '10.1002/adma.202500809':[['retina-1','1','Hydrogel synapses for a bio-inspired retina']],
 '10.1038/s41597-025-06466-8':[['chineseeeg-1','1','Reading and listening tasks in the ChineseEEG-2 dataset']],
 '10.1109/EMBC58623.2025.11254062':[['hyre-1','1','The HyRe model for seizure detection and localization']],
 '2507.14537':[['objects-3','3','Time courses and scalp maps of visual concept activation']],
 '10.1109/EMBC53108.2024.10782170':[['esi-2','2','Synthetic EEG benchmark and reconstructed cortical sources']],
 '10.1007/978-981-96-4001-0_17':[['d2can-1','1','D2CAN training and inference across participants']],
 '10.1021/acsnano.4c09154':[['hydrogel-4','4','Handwritten digit classification with a hydrogel device']]
};
const stories={
 '10.1038/s41551-026-01664-0':[
  'A wrinkle worth keeping',
  'Many patterns of brain activity can produce nearly identical signals outside the head. We used the folds of each person’s cortex to narrow down the possibilities and trace how waves of activity travel across the brain.'],
 '2607.07720':[
  'Your heart kept a sleep diary, too',
  'Your brain waves tell part of the story of a night’s sleep. Omni-Sleep learns how they change alongside heart rhythms and breathing, then uses those patterns to identify sleep stages and detect signs of disease.'],
 '10.1109/ICME66108.2026.11791575':[
  'Brain waves get a study partner',
  'What could an EEG model learn from how someone behaves? We trained it to match brain signals with behavioral measurements from the same person and tested whether that helped identify drug addiction.'],
 '2606.00780':[
  'Same game, different players',
  'Two players can take very different paths to the same goal. We built a model that learns what a task requires from past attempts, even when the people or agents behind those attempts use different strategies.'],
 '2609.19842':[
  'Please don’t iron the brain waves',
  'Flattening EEG into a single sequence can hide which electrodes recorded a pattern and when it occurred. Our model keeps channels, time windows, and the samples within each window separate so it can learn from all three.'],
 '10.1021/acsnano.6c00679':[
  'A fingertip without the finger',
  'Your skin responds both to a quick tap and to steady pressure. We used tiny channels that control the flow of ions to mimic those two responses and distinguish surface textures.'],
 '10.31635/ccschem.026.202608458':[
  'Who turned down the sun?',
  'Your eyes adjust when you step out of a dark room. We built an artificial synapse in which light changes how ions move, allowing the device to adjust its sensitivity as the scene gets brighter or darker.'],
 '10.1002/adma.202500809':[
  'This jelly has an eye for edges',
  'The retina sharpens contrast before an image ever reaches the brain. We used the movement of ions in a hydrogel to mimic how retinal cells amplify some signals and suppress others, making edges stand out.'],
 '10.1038/s41597-025-06466-8':[
  'Would you like that story read to you?',
  'What changes in the brain when you read aloud or listen to someone else read? ChineseEEG-2 pairs Chinese text and speech with time-aligned brain recordings, giving researchers a way to compare the two experiences.'],
 '10.1109/EMBC58623.2025.11254062':[
  'Electrodes have group chats, too',
  'A seizure can involve several brain regions at once. Our model tracks how groups of electrodes change together to help identify when a seizure begins and where it may originate.'],
 '2507.14537':[
  'What catches your brain’s eye first?',
  'When you see an object, how soon do its different properties show up in brain activity? We hid brief stretches of EEG in turn and measured which properties became harder for a model to recognize.'],
 '10.1109/EMBC53108.2024.10782170':[
  'A whodunit on the scalp',
  'We knew where the simulated brain signals came from. Could we work backward from the sensors and find the source? We tested how well a set of patterns derived from cortical anatomy could solve the puzzle.'],
 '10.1007/978-981-96-4001-0_17':[
  'New head, same workload?',
  'A model trained on one person’s EEG can stumble on the next person. We taught it to recognize signs of mental effort across people while making it harder to tell whose recording it was.'],
 '10.1021/acsnano.4c09154':[
  'A gel with a very short memory',
  'After an electrical pulse, a hydrogel takes time to settle back to its starting state. We used that brief memory to mimic a synapse and tested the idea on handwritten digit recognition.']
};
const figureURL=slug=>'figures/'+slug+'.webp';
const publicationURL=id=>(id.startsWith('10.')?'https://doi.org/':'https://arxiv.org/abs/')+id;
const viewer=$('figureViewer'),stage=$('figScroll');
function magnify(on){
 stage.classList.toggle('enlarged',on);
 $('figZoom').textContent=on?'Fit image':'Zoom in';
 $('figZoom').setAttribute('aria-pressed',String(on));
 stage.scrollTo(0,0);
}
function openFigure(p,index=0){
 const items=figures[p[4]],[slug,no,desc]=items[index];
 $('figSource').textContent=p[1]+' '+p[0]+' · Fig. '+no;
 $('figTitle').textContent=desc;
 $('figFull').src=figureURL(slug);$('figFull').alt=desc;
 $('figPaper').href=publicationURL(p[4]);
 $('figSwitch').hidden=items.length===1;
 if(items.length>1){
  $('figSwitch').textContent='Show Fig. '+items[1-index][1];
  $('figSwitch').onclick=()=>openFigure(p,1-index);
 }
 if(!viewer.open)viewer.showModal();
 magnify(false);
}
$('figClose').onclick=()=>viewer.close();
$('figZoom').onclick=()=>magnify(!stage.classList.contains('enlarged'));
$('figFull').onclick=$('figZoom').onclick;
function paper([year,venue,title,authors,id,topics,role,tag]){
 const url=(id.startsWith('10.')?'https://doi.org/':'https://arxiv.org/abs/')+id;
 const label=[role,tag].filter(Boolean).join(' · ');
 const dest='href="'+url+'" target="_blank" rel="noopener"';
 return '<article class="paper"><div class="venue">'+venue+'<small>'+year+'</small>'+(label?'<em>'+label+'</em>':'')+'</div><div><a class="title" '+dest+'>'+title+'</a><p>'+authors.replace('Song Wang','<strong>Song Wang</strong>')+'</p></div><a '+dest+' aria-label="Open paper" tabindex="-1">'+icon("arrow")+'</a></article>';
}
function showPapers(filter){
 document.querySelectorAll('[data-f]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.f===filter));
 const arr=papers.filter(p=>filter==='all'||(filter==='first'?!!p[6]:p[5].split(' ').includes(filter)));
 $('list').innerHTML=arr.map(paper).join('')+(arr.some(p=>p[3].includes('†'))?'<p class="note">† Equal contribution</p>':'');
 const repos={0:'ncclab-sustech/GBFs',1:'AutoBrain-sleep/OmniSleep',4:'ncclab-sustech/TriDim_model'};
 $('list').querySelectorAll('.paper').forEach((node,j)=>{
  const i=papers.indexOf(arr[j]),venue=node.querySelector('.venue');
  const entry=figures[arr[j][4]];
  if(entry){
   const [slug,no,desc]=entry[0];
   node.classList.add('featured');
   node.querySelector('.title').before(venue);
   node.insertAdjacentHTML('afterbegin','<button type="button" class="thumbnail" aria-label="Enlarge Fig. '+no+' — '+desc+'"><img loading="lazy" decoding="async" src="'+figureURL(slug)+'" alt="'+desc+'"></button>');
   const thumb=node.querySelector('.thumbnail');
   thumb.onclick=()=>openFigure(arr[j]);
   const story=stories[arr[j][4]];
   if(story){
    venue.parentElement.insertAdjacentHTML('beforeend','<div class="story"><div><div class="storyText" id="story-'+i+'"><h3>'+story[0]+'</h3><p>'+story[1]+'</p></div></div></div>');
    thumb.setAttribute('aria-describedby','story-'+i);
    // Only deliberate movement over a figure starts a preview. Keep it
    // open while the reader moves across to the text or paper link.
    let timer;
    thumb.onpointermove=e=>{
     if(e.pointerType==='touch'||timer||node.classList.contains('peek'))return;
     timer=setTimeout(()=>{timer=null;if(thumb.matches(':hover'))node.classList.add('peek')},95);
    };
    thumb.onpointerleave=()=>{clearTimeout(timer);timer=null};
    node.onpointerleave=()=>node.classList.remove('peek');
   }
  }
  if(repos[i])node.querySelector('p').insertAdjacentHTML('afterend','<a class="codeLink" target="_blank" rel="noopener" href="https://github.com/'+repos[i]+'">'+icon('github')+' Code</a>');
 });
 $('allpub').style.display=filter==='all'?'none':'flex';
}
document.querySelectorAll('[data-f]').forEach(el=>el.onclick=()=>showPapers(el.dataset.f));
$('allpub').onclick=()=>{showPapers('all');$('publications').scrollIntoView()};
showPapers('selected');
const historyRows=[
['Aug 2026 – Present','Visiting Scholar, Biomedical Engineering','Southern University of Science and Technology, Shenzhen · Advisor: Quanying Liu'],
['Sep 2023 – Jun 2026','M.Eng. in Biomedical Engineering','Southern University of Science and Technology, Shenzhen · Advisors: Dongfeng Gu and Quanying Liu'],
['2019 – 2023','B.E. in Biomedical Engineering','Shandong University, Jinan']
];
const awards=[
['2026','Top Ten Graduating Postgraduates','Southern University of Science and Technology'],
['2025','China National Scholarship'],
['2025, 2023','Special Academic Scholarship','Southern University of Science and Technology'],
['2024','First-Class Academic Scholarship','Southern University of Science and Technology']
];
const rows=data=>data.map(([time,title,desc])=>'<div class="item"><small>'+time+'</small><div>'+title+(desc?'<p>'+desc+'</p>':'')+'</div></div>').join('');
const serviceRows=[
 ['Fall 2024','Teaching Assistant, Brain Intelligence and Artificial Intelligence','Graduate course at SUSTech'],
 ['Since 2024','Reviewer, Journal of Neural Engineering']
];
const timeline=data=>data.map(([date,title,description,focus])=>
 '<div class="milestone"><small>'+date+'</small><h3>'+title+'</h3>'+
 (description?'<p>'+description.replace(' · ','<br>')+'</p>':'')+
 (focus?'<p class="focus">'+focus+'</p>':'')+'</div>').join('');
$('positions').innerHTML=timeline([
 [...historyRows[0],'I study what scalp EEG and intracranial recordings can tell us about the same brain state, and how EEG could guide brain stimulation.']
]);
$('degrees').innerHTML=timeline([
 [...historyRows[1],'I developed a way to use cortical geometry to map how brain activity travels, then explored how EEG relates to behavior and sleep.'],
 [...historyRows[2],'I worked on computer vision for brain imaging.']
]);
$('honors').innerHTML=timeline(awards);
$('service').innerHTML=timeline(serviceRows);

const snapshots=[
 [document.querySelector('.mainPhoto img').src,'Poster time in Orlando','At IEEE EMBC 2024, I presented the early EEG and MEG work that grew into our Nature Biomedical Engineering paper.','Song giving a thumbs-up beside his EEG and MEG poster at EMBC in Orlando'],
 ['photos/stage.webp','Taking the mic at SUSTech','Sharing my research at the 2026 selection event for SUSTech’s Top Ten Graduating Postgraduates.','Song presenting his research on stage at SUSTech'],
 ['photos/together.webp','One more for the camera','Can you spot the peace sign?','A selfie of three people smiling together in an auditorium'],
 ['photos/roommates.webp','Our debut album','Graduation day at Shandong University with my roommates. We got the cover photo. We’re still working on the music.','Four roommates posing with folded arms in graduation gowns outside the university'],
 ['photos/diamond.webp','My least reproducible result','I found the Heart of Africa (非洲之心) in Delta Force. I’m still working on the Methods section.','Delta Force inventory screenshot showing the Heart of Africa diamond','diamond'],
 ['photos/guilin.webp','A pause in Guilin','A quiet moment by the water in Guilin, China.','Song looking across the water from a shaded table in Guilin'],
 ['photos/friends.webp','Five people, four peace signs','And one very respectable thumbs-up.','Five friends gathered around a table of snacks and drinks'],
 ['photos/cafe.webp','Coffee with extra hearts','An instant souvenir from a maid café in Japan.','A decorated instant photo of three people making heart shapes with their hands at a café in Japan','cafe'],
 [document.querySelector('.instant img').src,'Off the clock','One exposure, two fingers, zero electrodes.','An instant photo of Song making a peace sign in warm light','instant']
];
const album=$('album');
let photoIndex=0;
function displayPhoto(index){
 photoIndex=(index+snapshots.length)%snapshots.length;
 const [src,title,text,alt,kind]=snapshots[photoIndex];
 $('albumFrame').classList.toggle('sideways',kind==='cafe');
 $('albumPic').src=src;
 $('albumPic').alt=alt;
 $('albumIndex').textContent=(photoIndex+1)+' / '+snapshots.length;
 $('albumTitle').textContent=title;
 $('albumText').textContent=text;
 album.scrollTop=0;
}
function openAlbum(index){
 displayPhoto(index);
 album.showModal();
}
snapshots.slice(0,6).forEach(([src,title,,alt,kind],i)=>{
 const card=document.createElement('button'),img=new Image();
 card.setAttribute('aria-haspopup','dialog');
 if(kind)card.dataset.photo=kind;
 img.src=src;img.alt='';img.loading='lazy';
 card.append(img);
 card.insertAdjacentHTML('beforeend','<span>'+title+icon('expand')+'</span>');
 card.onclick=()=>openAlbum(i);
 $('photoStrip').append(card);
});
$('albumOpen').onclick=()=>openAlbum(0);
$('albumOpen').firstChild.textContent='All photos ('+snapshots.length+') ';
const showSnapshot=kind=>openAlbum(snapshots.findIndex(photo=>photo[4]===kind));
$('rareFind').onclick=()=>showSnapshot('diamond');
$('portrait').onclick=()=>getComputedStyle(document.querySelector('.instant')).zIndex==='1'?showSnapshot('instant'):openAlbum(0);
$('albumClose').onclick=()=>album.close();
$('prevPhoto').onclick=()=>displayPhoto(photoIndex-1);
$('nextPhoto').onclick=()=>displayPhoto(photoIndex+1);
album.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();displayPhoto(photoIndex+(e.key==='ArrowRight'?1:-1));
 }
};
let swipeStart;
$('albumFrame').onpointerdown=e=>{swipeStart=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)};
$('albumFrame').onpointerup=e=>{
 if(!swipeStart)return;
 const dx=e.clientX-swipeStart[0],dy=e.clientY-swipeStart[1];
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)displayPhoto(photoIndex+(dx<0?1:-1));
 swipeStart=null;
};
$('albumFrame').onpointercancel=()=>{swipeStart=null};

// The home page highlights research and honors. The archive also includes site news.
const updates=[
 {date:'2026-12',kind:'viewer',label:'On this site',title:'An interactive brain viewer',
  body:'Try following a wave across the cortex, inspecting a connectivity matrix, or pausing eight channels of EEG. All three views use simulated data.'},
 {date:'2026-09',id:'2607.07720',label:'MICCAI 2026',title:'Omni-Sleep learns from the brain and body',
  url:'https://papers.miccai.org/miccai-2026/0724-Paper2428.html',
  body:'What can a heartbeat tell us about sleep? We trained Omni-Sleep on over 100,000 hours of sleep recordings to learn how brain activity, breathing and heart rhythms interact. We tested the model on sleep staging and disease classification.'},
 {date:'2026-07',id:'10.1109/ICME66108.2026.11791575',label:'IEEE ICME 2026',spotlight:true,title:'Can behavior teach an EEG model about addiction?',
  body:'Our ICME Spotlight paper paired resting EEG with behavioral measures during training. In a study of 744 participants, the model used EEG alone at test time to distinguish between two substance use disorder groups and a control group with 94.1% accuracy.'},
 {date:'2026-06',kind:'honor',label:'SUSTech',title:'One of SUSTech’s Top Ten Graduating Postgraduates',
  body:'I was honored to be named one of ten graduating postgraduates recognized across the university. I’m especially grateful to my mentors and labmates for the questions and conversations that shaped my master’s research.'},
 {date:'2026-04',id:'10.1038/s41551-026-01664-0',figure:1,label:'Nature Biomedical Engineering',title:'Tracing brain waves through the folds of the cortex',
  body:'Our paper is out in Nature Biomedical Engineering. We used the shape of each person’s cortex to reconstruct traveling waves from EEG and MEG recordings. We then checked our estimates against recordings taken directly inside the brain.'}
];
function newsRow(item,full){
 const {date,title,body,id,kind,label,figure=0}=item;
 const month=new Date(date+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'});
 const li=document.createElement('li'),thumb=document.createElement('button'),image=new Image();
 const content='<span>'+title+'</span>'+icon(id?'arrow':kind==='viewer'?'expand':'next');
 const headline=id?'<a target="_blank" rel="noopener" href="'+(item.url||publicationURL(id))+'">'+content+'</a>':
   kind==='viewer'?'<button class="newsViewer" aria-haspopup="dialog">'+content+'</button>':'<a href="#experience">'+content+'</a>';
 const meta='<div class="newsMeta"><time datetime="'+date+'">'+month+'</time><span>'+label+'</span>'+(item.spotlight?'<em>Spotlight</em>':'')+'</div>';
 li.innerHTML='<div class="newsCopy">'+meta+headline+(full?'<p>'+body+'</p>':'')+'</div>';
 thumb.className='newsImage '+(kind||'diagram');
 thumb.setAttribute('aria-haspopup','dialog');
 if(id){
  const [slug,number,description]=figures[id][figure];
  image.src=figureURL(slug);image.alt=description;
  thumb.setAttribute('aria-label','Enlarge '+label+' figure '+number);
  thumb.onclick=()=>openFigure(papers.find(p=>p[4]===id),figure);
 }else if(kind==='honor'){
  image.src=snapshots[1][0];image.alt=snapshots[1][3];
  thumb.setAttribute('aria-label','View the photo from the SUSTech selection event');
  thumb.onclick=()=>openAlbum(1);
 }else{
  image.src='viewer-preview.webp';image.alt='Simulated wave of activity on the cortex';
  thumb.classList.add('newsViewer');
  thumb.setAttribute('aria-label','Open the interactive brain viewer');
 }
 thumb.append(image);li.prepend(thumb);
 return li;
}
$('recentNews').replaceChildren(...updates.filter(item=>item.kind!=='viewer').slice(0,4).map(item=>newsRow(item,false)));
$('newsArchive').replaceChildren(...updates.map(item=>newsRow(item,true)));
document.querySelectorAll('.newsViewer').forEach(btn=>btn.onclick=()=>{
 $('large').addEventListener('close',()=>btn.focus({preventScroll:true}),{once:true});
 $('zoom').click();
});
function openDetail(html){
 $('content').innerHTML=html;$('detail').showModal();$('detail').scrollTop=0;
}
document.querySelector('.dismiss').onclick=()=>$('detail').close();
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
 if(e.target!==d)return; const box=d.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close();
}));
const topics=[
['Brain dynamics','How can we trace a wave of activity across the cortex using sensors outside the head?',
'Many patterns of brain activity can produce similar EEG or MEG recordings. During my master’s research, I used the geometry of each person’s cortex to narrow down the possible sources. I tested the reconstructions against intracranial recordings, stimulation responses and connectivity estimates from other imaging methods.',
'I am interested in how the timing and direction of traveling waves relate to behavior, particularly when people update what they hold in working memory.',[0,11,9]],
['Neural representations','What can a model learn across people without losing what makes their brain activity distinctive?',
'In Omni-Sleep, I helped develop a sleep foundation model that learns from interactions between the central and autonomic nervous systems for sleep staging and disease detection. In a separate clinical study, I linked EEG recordings with behavioral measures to investigate addiction.',
'My current research explores whether scalp EEG and intracranial sEEG can share a latent space. I want to test when individual trajectories through that space predict behavioral choices.',[1,2,4]],
['Neuromodulation','Can the timing of stimulation be tailored to a person’s ongoing brain activity?',
'I am exploring how EEG could inform target selection for transcranial magnetic stimulation (TMS). A question that interests me is whether a person’s neural state before stimulation helps explain how their behavior changes afterward.',
'My longer-term goal is to test closed-loop approaches that adapt stimulation to an individual’s changing neural state. This work is in progress. The visualizations on this page are illustrations.',[]]
];
document.querySelectorAll('.topic').forEach(el=>el.onclick=()=>{
 const [title,question,p1,p2,ids]=topics[+el.dataset.id];
 openDetail('<div class="kicker">'+title+'</div><h2>'+question+'</h2><div class="art">'+el.querySelector('.art').innerHTML+'</div><p>'+p1+'</p><p>'+p2+'</p>'+(ids.length?'<h3>Related work</h3>'+ids.map(i=>paper(papers[i])).join(''):''));
});
$('openCV').onclick=()=>{
 openDetail('<div class="kicker">Curriculum vitae</div><h2>Song Wang 王淞</h2><p>Biomedical Engineering · SUSTech · Shenzhen, China<br><a href="mailto:12332575@mail.sustech.edu.cn">12332575@mail.sustech.edu.cn</a> · <a href="mailto:ws260948008@gmail.com">ws260948008@gmail.com</a></p><button class="cv" id="printCV">Print / Save PDF</button><h3>Experience &amp; education</h3>'+rows(historyRows)+'<h3>Research interests</h3><p>EEG/MEG source imaging, cortical wave propagation, neural representation learning and individualized brain stimulation.</p><h3>Honors</h3>'+rows(awards)+'<h3>Teaching &amp; service</h3>'+rows(serviceRows)+'<h3>Publications &amp; preprints</h3><p>† Equal contribution</p>'+papers.map(paper).join(''));
 $('printCV').onclick=()=>window.print()
};
$('credits').onclick=()=>openDetail('<div class="kicker">Visualization credits</div><h2>About the cortical model</h2><p>The geometry comes from the <a href="https://nilearn.github.io/stable/modules/generated/nilearn.datasets.fetch_surf_fsaverage.html" target="_blank" rel="noopener">FreeSurfer fsaverage5 template distributed by Nilearn</a>. The renderer uses the pial surface and sulcal depth of both hemispheres.</p><p>All three views use simulated data. The functional connectivity matrix shows Pearson correlations over a sliding two-second window between 36 synthetic regions in six groups. The EEG view shows a separate simulation of eight scalp channels sampled at 256 Hz. Time on the EEG plot is relative to the end of the window. Time is shown in simulated milliseconds.</p><p>Typefaces: Newsreader and DM Sans.</p>');
$('theme').onclick=()=>{
 const night=document.documentElement.classList.toggle('dark');
 $('theme').innerHTML=icon(night?'sun':'moon');$('theme').setAttribute('aria-label',night?'Switch to light theme':'Switch to dark theme')
};
function toggle(open){
 $('nav').classList.toggle('open',open);$('toggle').setAttribute('aria-expanded',String(open));$('toggle').innerHTML=icon(open?'close':'menu')
}
$('toggle').onclick=()=>toggle(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('toggle'))&&$('nav').classList.contains('open'))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
const navLinks=[...document.querySelectorAll('nav a')];
const homeLinks=navLinks.filter(a=>document.getElementById(a.hash.slice(1)));
const pages={'#experience':$('experiencePage'),'#news':$('newsPage')};
const siteTitle=document.title;
let activePage=$('homePage');
function track(){
 let current;
 if(activePage===$('homePage')){
  current=homeLinks.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=140).pop()||homeLinks[0];
  if($('visitors').getBoundingClientRect().top<=Math.max(140,innerHeight*.45)||innerHeight+scrollY>=document.documentElement.scrollHeight-2)current=homeLinks.find(a=>a.hash==='#visitors');
 }else current=navLinks.find(a=>a.hash===location.hash);
 navLinks.forEach(a=>{if(a===current)a.setAttribute('aria-current',activePage===$('homePage')?'location':'page');else a.removeAttribute('aria-current')})
}
// News and Experience replace the main view. In-page links keep their original behavior.
function renderPage(restore,initial=false){
 const prev=activePage;
 activePage=pages[location.hash]||$('homePage');
 for(const page of [$('homePage'),...Object.values(pages)])page.hidden=page!==activePage;
 const home=activePage===$('homePage');
 document.title=home?siteTitle:activePage.querySelector('h1').textContent+' — Song Wang';
 $('backTop').href=home?'#about':location.hash;
 if(!initial&&prev!==activePage){
  const heading=activePage.querySelector('h1');
  heading.tabIndex=-1;heading.focus({preventScroll:true});
 }
 if(restore!=null)scrollTo({top:restore,behavior:'instant'});
 else if(!home||prev!==activePage){
  const target=home&&homeLinks.find(link=>link.hash===location.hash);
  if(target&&target.hash!=='#about')document.querySelector(target.hash).scrollIntoView({behavior:'instant'});
  else scrollTo({top:0,behavior:'instant'});
 }
 track();
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 if(!pages[link.hash]&&activePage===$('homePage'))return;
 e.preventDefault();
 if(location.hash!==link.hash){
  history.replaceState({y:scrollY},'');
  history.pushState(null,'',link.hash);
 }
 renderPage();
});
addEventListener('popstate',e=>renderPage(e.state?.y));
addEventListener('scroll',track,{passive:true});
renderPage(null,true);
// Use normal page flow for printing so a scrolled dialog cannot crop the CV.
addEventListener('beforeprint',()=>{
 if(!$('detail').open||!$('printCV')||$('printout'))return;
 const clone=$('content').cloneNode(true);clone.id='printout';
 clone.querySelector('button').remove();
 const articles=[...clone.querySelectorAll('.paper')];
 const heading=clone.querySelector('h3:last-of-type');
 heading.className='pageStart';
 const cont=document.createElement('h3');cont.textContent='Publications & preprints (continued)';cont.className='pageStart';
 articles[7].before(cont);
 for(const [i,el] of articles.entries()){
  el.querySelector('.title').prepend((i+1)+'. ');
 }
 document.body.append(clone);
});
addEventListener('afterprint',()=>$('printout')?.remove());
