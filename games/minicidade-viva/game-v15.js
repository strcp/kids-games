'use strict';
const C=12,R=8,T=84,canvas=document.getElementById('map'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
const types={grass:{label:'Grama',icon:'🌱'},road:{label:'Caminho',icon:'🟫'},home:{label:'Casa',icon:'🏠'},food:{label:'Café',icon:'🍓'},park:{label:'Parque',icon:'🛝'},shop:{label:'Oficina',icon:'🛠️'},pond:{label:'Lago',icon:'💧'},tree:{label:'Árvore',icon:'🌳'}};
const palette=['#f3ba47','#83c6f0','#f4a2bd','#b6a2e5','#9bcf87','#ff9c6b','#79dad4','#cf9f75'];
const characters=[['Dewey','dewey'],['Fireball','fireball'],['Hoots','hoots'],['Rocky','rocky'],['Seedy','seedy'],['Stacky','stacky'],['BSOD','bsod'],['Null Signal','null-signal'],['Codex','codex']];
const LIGHT_ROUTINE=['INVENTAR','EXPLORAR','BRINCAR','INVENTAR'];
const FIRE_GPT_ROUTINE=['CONSTRUIR CASA','VISITAR UM AMIGO','EXPLORAR','COMER'];
const AQUA_ROUTINE=['VISITAR UM AMIGO','CONSTRUIR CASA','INVENTAR','COMER'];
const controllers=[
  {name:'IA Exploradora',favorite:'pond',trait:'Curiosa, gosta de explorar',speed:1.25},
  {name:'IA Inventora',favorite:'shop',trait:'Adora inventar e construir',speed:1.08},
  {name:'IA Cuidadora',favorite:'home',trait:'Cuida do descanso e dos amigos',speed:.9},
  {name:'IA Brincalhona',favorite:'park',trait:'Procura brincadeiras e companhia',speed:1.18},
  {name:'IA Jardineira',favorite:'tree',trait:'Ama árvores e lugares verdes',speed:.92},
  {name:'IA Construtora',favorite:'shop',trait:'Constrói lugares quando há necessidade',speed:1.0},
  {name:'IA Gourmet',favorite:'food',trait:'Gosta de visitar o café',speed:.95},
  {name:'IA Amiga',favorite:'friend',trait:'Sempre procura companhia',speed:1.1},
  {name:'IA Tranquila',favorite:'home',trait:'Prefere passear e descansar',speed:.78}
];
const sprites=Object.fromEntries(characters.map(([name,slug])=>{const img=new Image();img.src='pets/'+slug+'.png';return [slug,img]}));
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function assignControllers(pets){const random=shuffle(controllers);let i=0;pets.forEach(p=>{if(p.externalProvider)return;p.agent=p.sprite==='fireball'?'ChatGPT':!visitor&&p.sprite===playerSprite?playerName:random[i++].name;p.goal=null;p.wait=0;p.activity=p.sprite==='fireball'?'Esperando comando':!visitor&&p.sprite===playerSprite?'Esperando '+playerArticle+playerName:'Explorando'});}
function reservePlayerSlots(pets){for(const p of pets.filter(q=>['stacky','seedy','codex','rocky','dewey'].includes(q.sprite))){if(p.externalProvider){p.externalProvider=null;p.extRoutine=[];p.extIndex=0;p.extDelay=0;p.goal=null;p.wait=0;p.agent='IA Exploradora';p.activity='Explorando';}}}
function reserveScratch(pets){
  for(const [sprite,provider,actions] of [['bsod','LightGPT',LIGHT_ROUTINE],['hoots','FireGPT',FIRE_GPT_ROUTINE],['null-signal','AquaGPT',AQUA_ROUTINE]]){
    const p=pets.find(p=>p.sprite===sprite);
    if(p.externalProvider!==provider||JSON.stringify(p.extRoutine)!==JSON.stringify(actions)){
      p.externalProvider=provider;p.extRoutine=[...actions];p.extIndex=0;p.extDelay=0;p.goal=null;p.wait=0;p.activity='Preparando rotina';
    }
    p.agent=provider;
  }
}
function fireball(){return state.pets.find(p=>p.sprite==='fireball')}
function player(){return state.pets.find(p=>p.sprite===playerSprite)}
function isPlayer(p){return !visitor&&p?.sprite===playerSprite&&p.agent===playerName}
function isExternal(p){return !!p?.externalProvider}
function isManual(p){return p?.sprite==='fireball'&&p.agent==='ChatGPT'}
function residents(){const pets=characters.map(([name,slug],i)=>({...pet(name,i),sprite:slug,id:Date.now()+i}));reserveScratch(pets);reservePlayerSlots(pets);assignControllers(pets);return pets;}
function profile(p){return isExternal(p)?{name:p.externalProvider,trait:['LightGPT','FireGPT','AquaGPT'].includes(p.externalProvider)?'Executa as quatro ações sorteadas pela '+p.externalProvider+' no Scratch':'Executa uma rotina enviada manualmente por essa IA',speed:1.05}:isPlayer(p)?{name:playerName,trait:nunu?'Controlado por ti! Corre pela cidade.':'Controlado por ti! Escolhe onde andar e brincar.',speed:nunu?2.2:1.4}:isManual(p)?{name:'ChatGPT',trait:'Recebe decisões do ChatGPT através dos comandos que tu envia',speed:1.15}:controllers.find(a=>a.name===p.agent)||controllers[0]}
const visitor=new URLSearchParams(window.location.search).get('modo')==='visitante'||/(?:^|\/)visitante(?:\.html)?\/?$/.test(window.location.pathname||'');
const otavio=!visitor&&(/(?:^|\/)otavio(?:\.html)?\/?$/.test(window.location.pathname||''));
const nunu=!visitor&&/(?:^|\/)nunu(?:\.html)?\/?$/.test(window.location.pathname||'');
const vicente=!visitor&&/(?:^|\/)vicente(?:\.html)?\/?$/.test(window.location.pathname||'');
const cristiano=!visitor&&/(?:^|\/)cristiano(?:\.html)?\/?$/.test(window.location.pathname||'');
const playerName=cristiano?'Cristiano':vicente?'Vicente':nunu?'Nunu':otavio?'Otávio':'Davi',playerSprite=cristiano?'dewey':vicente?'rocky':nunu?'codex':otavio?'seedy':'stacky',playerLabel=cristiano?'Dewey':vicente?'Rocky':nunu?'Codex':otavio?'Seedy':'Stacky',playerArticle='o ';
const key=visitor?'minicidade-viva-visitante-manual-v1':cristiano?'minicidade-viva-cristiano-manual-v1':vicente?'minicidade-viva-vicente-manual-v1':nunu?'minicidade-viva-nunu-manual-v1':otavio?'minicidade-viva-otavio-manual-v1':'minicidade-viva-davi-manual-v1';
const providers=['Meta AI','Gemini','Grok','Claude'];
let activeProvider='';
let state,selected=0,tool=visitor?'inspect':'stacky',speed=1,paused=false,last=performance.now(),lastUI=0,saveAt=0,anim=0;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));const rand=n=>Math.floor(Math.random()*n);
function pet(name,i){return {id:Date.now()+i,name,color:palette[i%palette.length],shape:i%4,x:5.4+(i%2)*.6,y:3.4+Math.floor(i/2)*.5,hunger:75+rand(20),energy:80+rand(20),fun:65+rand(30),social:60+rand(30),goal:null,activity:'Explorando',wait:0,friend:null,steps:0}}
function initial(){const map=Array(C*R).fill('grass');for(let x=0;x<C;x++)map[3*C+x]='road';for(let y=0;y<R;y++)map[y*C+5]='road';for(const [x,y,t] of [[1,1,'home'],[3,1,'home'],[7,1,'food'],[9,1,'park'],[2,5,'pond'],[4,6,'tree'],[7,5,'shop'],[10,5,'park'],[0,6,'tree'],[11,0,'tree']])map[y*C+x]=t;return {map,pets:residents(),minute:480,log:['AquaGPT controla Null Signal, FireGPT controla Hoots e LightGPT controla BSOD!'],next:10,version:2}}
try{const s=JSON.parse(localStorage.getItem(key)||'null');state=s&&s.map?.length===C*R&&Array.isArray(s.pets)&&s.pets.length? s:initial()}catch{state=initial()}
if(state.version!==2||state.pets.length!==9||state.pets.some(p=>!p.sprite||!p.agent)){state.pets=residents();state.version=2;state.log=['Novo sorteio: nove mascotes receberam seus controladores.'];}
reserveScratch(state.pets);reservePlayerSlots(state.pets);
if(!isManual(fireball())){assignControllers(state.pets);state.log.unshift('Fireball agora é controlado pelo ChatGPT.');}
if(!visitor&&!isPlayer(player())){let p=player();p.agent=playerName;p.goal=null;p.wait=0;p.activity='Esperando '+playerArticle+playerName;state.log.unshift(playerLabel+' agora é controlado pelo '+playerName+'!');}
const ROUTINE=['CONSTRUIR CASA','VISITAR CODEX','CONSTRUIR OFICINA','INVENTAR','COMER','BRINCAR','VISITAR DEWEY','CONSTRUIR PARQUE','EXPLORAR','DESCANSAR'];
if(!state.fireballRoutine||typeof state.fireballRoutine.enabled!=='boolean')state.fireballRoutine={enabled:true,next:0,current:null,cycles:0,delay:0};
const routine=state.fireballRoutine;
routine.next=Number.isInteger(routine.next)?clamp(routine.next,0,ROUTINE.length-1):0;
routine.delay=0;
state.pets.forEach(p=>{if(isExternal(p)){p.extIndex=Number.isInteger(p.extIndex)?p.extIndex:0;p.extDelay=0;}if((!isManual(p)&&!isPlayer(p)&&!isExternal(p))||!p.goal){p.goal=null;p.wait=0;p.activity=isManual(p)?'Esperando comando':isPlayer(p)?'Esperando '+playerArticle+playerName:isExternal(p)?'Esperando rotina':'Explorando'}});
selected=player().id;
function log(text){state.log.unshift(text);state.log=state.log.slice(0,12)}
function save(manual=false){if(manual!==true)return false;try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
function place(x,y,t){state.map[y*C+x]=t;for(const p of state.pets){if(!isManual(p)&&!isPlayer(p)&&!isExternal(p)){p.goal=null;p.wait=0;}}log(t==='grass'?'Um terreno ficou livre.':'Novo lugar: '+types[t].label+'!');save();ui()}
function candidates(t){return state.map.map((v,i)=>v===t?i:-1).filter(i=>i>=0)}
function targetTile(p,t,activity){const opts=candidates(t);if(!opts.length)return false;let i=opts.slice().sort((a,b)=>Math.hypot(a%C+.5-p.x,Math.floor(a/C)+.5-p.y)-Math.hypot(b%C+.5-p.x,Math.floor(b/C)+.5-p.y))[0];p.goal={x:i%C+.5,y:Math.floor(i/C)+.65,t,index:i};p.activity=activity;return true}
function choose(p){
  if(isExternal(p)){p.activity='Esperando rotina';return;}
  if(isPlayer(p)){p.activity='Esperando '+playerArticle+playerName;return;}
  if(isManual(p)){p.activity='Esperando comando';return;}
  p.friend=null;
  const needs=[['hunger','food','Indo comer'],['energy','home','Indo descansar'],['fun','park','Indo brincar'],['social','park','Procurando amigos']].sort((a,b)=>p[a[0]]-p[b[0]]);
  for(const [n,t,a] of needs)if(p[n]<47&&targetTile(p,t,a))return;
  if(p.social<57&&state.pets.length>1){const q=state.pets.filter(q=>q.id!==p.id).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];p.goal={x:q.x,y:q.y,t:'friend',friend:q.id};p.friend=q.id;p.activity='Visitando '+q.name;return}
  const personality=profile(p);
  if(Math.random()<.66){
    if(personality.favorite==='friend'&&state.pets.length>1){const q=state.pets.filter(q=>q.id!==p.id).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];p.goal={x:q.x,y:q.y,t:'friend',friend:q.id};p.friend=q.id;p.activity='Visitando '+q.name;return;}
    if(personality.name==='IA Construtora'&&Math.random()<.25){
      const required=['home','food','park','tree'].find(t=>candidates(t).length<(t==='home'?3:2));
      const free=candidates('grass');if(required&&free.length){const i=free[rand(free.length)];state.map[i]=required;log(p.name+' construiu '+types[required].label+' para a cidade!');p.goal={x:i%C+.5,y:Math.floor(i/C)+.65,t:required,index:i};p.activity='Visitando sua construção';return;}
    }
    const messages={park:'Indo brincar',shop:'Indo inventar',pond:'Visitando o lago',tree:'Indo à sombra',food:'Indo lanchar',home:'Indo descansar'};
    if(targetTile(p,personality.favorite,messages[personality.favorite]))return;
  }
  const activity=[['park','Indo brincar'],['shop','Indo inventar'],['pond','Visitando o lago'],['tree','Passeando'],['food','Indo lanchar'],['home','Indo descansar']];const a=activity[rand(activity.length)];if(targetTile(p,a[0],a[1]))return;
  p.goal={x:rand(C)+.5,y:rand(R)+.5,t:'walk'};p.activity='Passeando';
}
function arrive(p){
  const t=p.goal.t;
  if(t==='build'){
    const {index,buildType}=p.goal;
    if(state.map[index]==='grass'){state.map[index]=buildType;log(p.name+' construiu '+types[buildType].label+' seguindo a decisão de '+(p.externalProvider||'ChatGPT')+'!');p.activity='Construção concluída';}
    else{log('O terreno do Fireball já foi ocupado.');p.activity='Terreno ocupado';}
    p.wait=2;p.steps++;return;
  }const verbs={home:'Descansando',food:'Comendo',park:'Brincando',shop:'Inventando',pond:'Olhando o lago',tree:'Na sombra',friend:'Conversando',walk:'Explorando'};
  p.activity=verbs[t]||'Explorando';p.wait=3+rand(6);p.steps++;
  if(t==='friend'){let q=state.pets.find(q=>q.id===p.goal.friend);if(q){p.activity='Brincando com '+q.name;q.social=clamp(q.social+12,0,100);p.social=clamp(p.social+12,0,100);log(p.name+' encontrou '+q.name+'!')}}
  else if(['food','home','shop','park','pond'].includes(t))log(p.name+' está '+p.activity.toLowerCase()+'.');
}
function update(dt){
  state.minute+=dt*1.6;
  for(const p of state.pets){
    if(isExternal(p)&&!p.goal){
      p.extDelay=Math.max(0,(p.extDelay||0)-dt);
      if(p.extRoutine?.length&&p.extDelay<=0)startExternalStep(p);
      if(!p.goal){p.activity=p.extRoutine?.length?'Preparando próxima ação':'Esperando rotina';continue;}
    }
    if(isPlayer(p)&&!p.goal){p.activity='Esperando '+playerArticle+playerName;continue;}
    if(isManual(p)&&!p.goal){
      if(routine.enabled){routine.delay=Math.max(0,(routine.delay||0)-dt);if(routine.delay<=0)startRoutineStep();}
      if(!p.goal){p.activity=routine.enabled?'Preparando próxima ação':'Esperando comando';continue;}
    }
    p.hunger=clamp(p.hunger-dt*.12,0,100);p.energy=clamp(p.energy-dt*.1,0,100);p.fun=clamp(p.fun-dt*.13,0,100);p.social=clamp(p.social-dt*.10,0,100);
    if(p.wait>0){p.wait-=dt;switch(p.goal?.t){case 'food':p.hunger=clamp(p.hunger+dt*7,0,100);break;case 'home':p.energy=clamp(p.energy+dt*7,0,100);break;case 'park':p.fun=clamp(p.fun+dt*5,0,100);p.social=clamp(p.social+dt*2,0,100);break;case 'shop':case 'pond':case 'tree':p.fun=clamp(p.fun+dt*3,0,100);break;case 'friend':p.social=clamp(p.social+dt*4,0,100);p.fun=clamp(p.fun+dt*3,0,100);break}if(p.wait<=0)p.goal=null;continue}
    if(!p.goal)choose(p);if(!p.goal)continue;
    const g=p.goal,dx=g.x-p.x,dy=g.y-p.y,d=Math.hypot(dx,dy),step=dt*.58*profile(p).speed;
    if(d<step+.035){p.x=g.x;p.y=g.y;arrive(p)}else{p.x+=dx/d*step;p.y+=dy/d*step}
  }
  // Nearby mascots get happier together.
  for(let i=0;i<state.pets.length;i++)for(let j=i+1;j<state.pets.length;j++){const a=state.pets[i],b=state.pets[j];if(Math.hypot(a.x-b.x,a.y-b.y)<.48){a.social=clamp(a.social+dt*2,0,100);b.social=clamp(b.social+dt*2,0,100)}}
}
function rect(x,y,w,h,c,r=0){ctx.fillStyle=c;if(r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}else ctx.fillRect(x,y,w,h)}
function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function line(x,y,x2,y2,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
function poly(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function drawTile(t,x,y){
  const X=x*T,Y=y*T;ctx.save();ctx.translate(X,Y);rect(0,0,T,T,(x+y)%2?'#a8d68b':'#acd992');
  if(t==='road'){rect(0,0,T,T,'#dfc99c');rect(6,6,T-12,T-12,'#e7d3aa',8);for(let i=0;i<3;i++)ellipse(15+i*24,41+(i%2)*10,2,2,'#c7b68c')}
  else if(t==='grass'){const k=(x*9+y*5)%4;for(let i=0;i<3;i++){let px=12+(i*27+k*8)%60,py=12+(i*17+k*5)%57;line(px,py,px-3,py-4,'#79b66a',2);line(px,py,px+3,py-3,'#79b66a',2)}}
  else if(t==='home'||t==='food'||t==='shop'){
    ellipse(43,69,31,7,'#83b571');rect(16,31,52,36,t==='home'?'#fff2d5':t==='food'?'#fff0d3':'#dcf0ed',7);poly([[10,35],[42,11],[74,35]],t==='home'?'#e87966':t==='food'?'#f4ae43':'#589caa');line(11,35,42,12,'#ffffff66',3);rect(34,44,16,23,'#84664d',3);rect(20,43,10,11,'#91c8d6',2);rect(54,43,10,11,'#91c8d6',2);if(t==='food'){ctx.font='19px system-ui';ctx.fillText('🍓',32,32)}if(t==='shop'){ctx.font='19px system-ui';ctx.fillText('⚙',32,32)}
  }else if(t==='park'){rect(7,7,70,70,'#8dc873',15);ellipse(42,62,30,12,'#ecd5a2');line(18,15,18,60,'#917055',6);line(65,15,65,60,'#917055',6);line(18,17,65,17,'#e1b578',6);line(34,20,34,48,'#fff4dd',2);line(49,20,49,48,'#fff4dd',2);rect(30,48,23,7,'#eb859b',3);ellipse(11,62,4,4,'#fff3ac');ellipse(71,57,4,4,'#e887b4')}
  else if(t==='pond'){ellipse(42,43,34,28,'#78b9ca');ellipse(42,43,29,23,'#83d5e2');line(23,37,35,37,'#c8f4f4',2);line(47,52,60,52,'#c8f4f4',2);ellipse(23,55,7,4,'#69b17a');ellipse(56,30,8,4,'#69b17a');ellipse(56,28,3,3,'#f6bfcb')}
  else if(t==='tree'){ellipse(44,68,25,8,'#84b775');rect(36,42,12,25,'#9c7953',4);ellipse(42,30,27,25,'#5ca765');ellipse(31,24,17,16,'#80c67b');ellipse(54,25,14,14,'#71bd70');ellipse(37,20,4,4,'#f5d676');ellipse(51,38,4,4,'#f5d676')}
  if(tool!=='inspect'){ctx.strokeStyle='#ffffff44';ctx.lineWidth=1;ctx.strokeRect(.5,.5,T-1,T-1)}ctx.restore()
}
function drawPet(p){
  const x=p.x*T,y=p.y*T,bob=p.wait>0?Math.sin(anim*2+p.id)*1.3:Math.sin(anim*9+p.id)*3.0,cy=y-17+bob,sel=p.id===selected;
  ellipse(x,y+5,15,6,'#356b4c35');if(sel){ctx.strokeStyle='#ffe277';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,y+4,21,10,0,0,Math.PI*2);ctx.stroke()}
  const sprite=sprites[p.sprite];if(sprite&&sprite.complete&&sprite.naturalWidth){const h=56,w=h*sprite.naturalWidth/sprite.naturalHeight;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,Math.round(x-w/2),Math.round(y-h+5+bob),Math.round(w),h);ctx.restore()}else{ellipse(x,cy,17,16,p.color);ellipse(x-5,cy-2,2,3,'#263f46');ellipse(x+5,cy-2,2,3,'#263f46')}
  ctx.font='700 12px system-ui';ctx.textAlign='center';let w=ctx.measureText(p.name).width+12;rect(x-w/2,y+11,w,18,'#fffdf5e8',8);ctx.fillStyle='#294b44';ctx.fillText(p.name,x,y+24);
  if(p.wait>0&&p.goal){const icons={food:'🍓',home:'💤',park:'💛',shop:'⚙',pond:'💧',friend:'💬'};if(icons[p.goal.t]){ellipse(x+18,cy-20,12,11,'#fffdf5');ctx.font='13px system-ui';ctx.fillText(icons[p.goal.t],x+18,cy-15)}}
}
function draw(){ctx.clearRect(0,0,canvas.width,canvas.height);state.map.forEach((v,i)=>drawTile(v,i%C,Math.floor(i/C)));[...state.pets].sort((a,b)=>a.y-b.y).forEach(drawPet);let hour=(state.minute%1440)/60;if(hour<6||hour>19){ctx.fillStyle='#23365d40';ctx.fillRect(0,0,canvas.width,canvas.height)}}
function meters(p){return [['Comida',p.hunger],['Energia',p.energy],['Diversão',p.fun],['Amizade',p.social]]}
function ui(){
  const minute=Math.floor(state.minute%1440),day=Math.floor(state.minute/1440)+1,h=Math.floor(minute/60),m=minute%60;
  $('clock').textContent=(h>=6&&h<19?'☀️':'🌙')+' Dia '+day+' · '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  $('count').textContent='🐾 '+state.pets.length+' mascotes';const avg=state.pets.reduce((a,p)=>a+(p.hunger+p.energy+p.fun+p.social)/4,0)/state.pets.length;$('happiness').textContent='💚 '+Math.round(avg)+'%';
  const list=$('pets');list.replaceChildren();for(const p of state.pets){const b=document.createElement('button');b.className='pet'+(p.id===selected?' active':'');let dot=document.createElement('span');dot.className='swatch';let portrait=document.createElement('img');portrait.src='pets/'+p.sprite+'.png';portrait.alt='';dot.append(portrait);let labels=document.createElement('span'),name=document.createElement('b'),act=document.createElement('small');name.textContent=p.name;act.textContent=p.agent+' · '+p.activity;labels.append(name,act);b.append(dot,labels);b.onclick=()=>{selected=p.id;tool='inspect';selectTool();ui()};list.append(b)}
  const p=state.pets.find(p=>p.id===selected)||state.pets[0];const detail=$('detail');detail.replaceChildren();let title=document.createElement('strong');title.textContent=p.name+' · '+p.activity;detail.append(title);let trait=document.createElement('div');trait.className='trait';trait.textContent=p.agent+' — '+profile(p).trait;detail.append(trait);
  for(const [label,value] of meters(p)){let l=document.createElement('div');l.className='bar';let name=document.createElement('span');name.textContent=label;let bar=document.createElement('div');bar.className='meter';bar.setAttribute('aria-label',label+' '+Math.round(value)+'%');let fill=document.createElement('span');fill.style.width=clamp(value,0,100)+'%';fill.style.background=value<35?'#e99e54':'#75bb72';bar.append(fill);l.append(name,bar);detail.append(l)}
  $('playerStatus').textContent=player().activity;routineUI();for(const [provider,id,actions] of [['LightGPT','light',LIGHT_ROUTINE],['FireGPT','firegpt',FIRE_GPT_ROUTINE],['AquaGPT','aqua',AQUA_ROUTINE]]){const mascot=assigned(provider);const i=((mascot.extIndex||0)+actions.length-1)%actions.length;$(id+'Status').textContent=mascot.activity+' · '+(mascot.goal?'Ação '+(i+1)+' de '+actions.length:'Preparando próxima ação');$(id+'List').querySelectorAll('li').forEach((li,j)=>li.classList.toggle('current',!!mascot.goal&&j===i));}const logEl=$('log');logEl.replaceChildren();state.log.slice(0,7).forEach(t=>{const d=document.createElement('div');d.textContent=t;logEl.append(d)});
}
function selectTool(){document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('selected',b.dataset.tool===tool));$('hint').textContent=tool==='stacky'?'Toque num terreno para '+playerArticle+playerLabel+' andar até lá.':tool==='inspect'?'Toque num mascote para observar.':'Toque no terreno para colocar: '+types[tool].label}
function makeTools(){const options=[...(visitor?[]:[['stacky',cristiano?'💧':vicente?'🪨':nunu?'💙':otavio?'🌱':'🤖',playerLabel]]),['inspect','👆','Observar'],...Object.entries(types).map(([k,t])=>[k,t.icon,t.label])];options.forEach(([k,icon,label])=>{const b=document.createElement('button');b.className='tool';b.dataset.tool=k;let i=document.createElement('i');i.textContent=icon;b.append(i,document.createTextNode(label));b.onclick=()=>{tool=k;selectTool()};$('tools').append(b)});selectTool()}
canvas.addEventListener('click',e=>{let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*C,y=(e.clientY-r.top)/r.height*R;if(tool==='stacky'){playerMove(x,y,true);return;}if(tool==='inspect'){let p=state.pets.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(p&&Math.hypot(p.x-x,p.y-y)<.85){selected=p.id;ui()}}else{const tx=clamp(Math.floor(x),0,C-1),ty=clamp(Math.floor(y),0,R-1);place(tx,ty,tool)}});
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶ Continuar':'⏸ Pausar'};
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{speed=Number(b.dataset.speed);document.querySelectorAll('[data-speed]').forEach(e=>e.classList.toggle('active',e===b))});
function runMascotCommand(p,raw,fromRoutine=false,controller='ChatGPT'){
  const text=raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/^fireball[\s:,-]+/,'');
  const buildMap={'casa':'home','cafe':'food','parque':'park','oficina':'shop','lago':'pond','arvore':'tree','caminho':'road'};
  const building=text.match(/^construir (?:uma? )?(casa|cafe|parque|oficina|lago|arvore|caminho)$/);
  let goal,activity;
  if(building){let free=candidates('grass');if(!free.length)return 'Não há terrenos livres para construir.';const i=free.sort((a,b)=>Math.hypot(a%C+.5-p.x,Math.floor(a/C)+.5-p.y)-Math.hypot(b%C+.5-p.x,Math.floor(b/C)+.5-p.y))[0];goal={x:i%C+.5,y:Math.floor(i/C)+.65,t:'build',index:i,buildType:buildMap[building[1]]};activity='Indo construir '+types[goal.buildType].label;}
  else if(/^explorar|^passear/.test(text)){goal={x:rand(C)+.5,y:rand(R)+.5,t:'walk'};activity='Explorando';}
  else if(/^esperar|^parar/.test(text)){p.goal=null;p.wait=0;p.activity='Esperando comando';log(p.name+' espera a próxima decisão de '+controller+'.');return p.name+' está esperando.'}
  else if(/^visitar |^conversar com /.test(text)){const name=text.replace(/^(visitar |conversar com )/,'');const friends=state.pets.filter(q=>q!==p);const q=name==='um amigo'?friends[rand(friends.length)]:friends.find(q=>q.name.toLowerCase()===name);if(!q)return 'Escreva o nome de um mascote da cidade.';goal={x:q.x,y:q.y,t:'friend',friend:q.id};activity='Visitando '+q.name;}
  else{
    const options={comer:['food','Indo comer'],descansar:['home','Indo descansar'],dormir:['home','Indo descansar'],brincar:['park','Indo brincar'],inventar:['shop','Indo inventar'],lago:['pond','Visitando o lago']};
    const a=options[text];if(!a)return 'Comando não reconhecido. Use uma das ações indicadas.';
    const old=p.goal,oldAct=p.activity;if(!targetTile(p,a[0],a[1])){p.goal=old;p.activity=oldAct;return 'Ainda não há '+types[a[0]].label+' na cidade.'}
    goal=p.goal;activity=p.activity;
  }
  p.goal=goal;p.activity=activity;p.wait=0;if(!fromRoutine){selected=p.id;tool='inspect';selectTool();}log((fromRoutine?'Rotina de '+p.name+': ':controller+' decidiu: ')+raw.trim().slice(0,80));save();ui();return 'Comando recebido! '+p.name+' está '+activity.toLowerCase()+'.'
}
function startRoutineStep(){
  const cmd=ROUTINE[routine.next];routine.current=routine.next;routine.next=(routine.next+1)%ROUTINE.length;
  if(routine.current===0)routine.cycles=(routine.cycles||0)+1;
  const result=runFireballCommand(cmd,true);
  if(!result.startsWith('Comando recebido!')){log('Rotina: '+cmd+' — '+result);routine.delay=2;routine.current=null;save();}
  return result;
}
function runFireballCommand(raw,fromRoutine=false){return runMascotCommand(fireball(),raw,fromRoutine,'ChatGPT')}
function assigned(provider){return state.pets.find(p=>p.externalProvider===provider)}
function beginExternal(provider){
  if(visitor||!providers.includes(provider))return;
  activeProvider=provider;
  let p=assigned(provider);
  if(!p){const free=state.pets.filter(p=>!['fireball','stacky','seedy','codex','rocky','dewey','bsod','hoots','null-signal'].includes(p.sprite)&&!isExternal(p));
    if(!free.length){$('externalStatus').textContent='Todos os mascotes livres já foram sorteados.';return;}
    p=free[rand(free.length)];p.externalProvider=provider;p.agent=provider+' · manual';p.extRoutine=[];p.extIndex=0;p.extDelay=0;p.goal=null;p.wait=0;p.activity='Esperando rotina';log(provider+' sorteou '+p.name+' (aguardando rotina enviada por ti).');save();
  }
  selected=p.id;tool='inspect';selectTool();$('externalRoutine').value=(p.extRoutine||[]).join('\n');$('externalStatus').textContent=provider+' sorteou '+p.name+'! Copie o pedido e traga a rotina da IA.';externalUI();ui();
}
function validCommand(cmd){
  const s=cmd.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  return /^(construir (?:uma? )?(casa|cafe|parque|oficina|lago|arvore|caminho)|comer|descansar|dormir|brincar|inventar|lago|explorar|passear|esperar|parar)$/.test(s)||/^visitar /.test(s)&&state.pets.some(p=>p.name.toLowerCase()===s.slice(8));
}
function startExternalStep(p){
  if(!p.extRoutine?.length)return;
  const i=(p.extIndex||0)%p.extRoutine.length,cmd=p.extRoutine[i];p.extIndex=(i+1)%p.extRoutine.length;
  const r=runMascotCommand(p,cmd,true,p.externalProvider);
  if(!r.startsWith('Comando recebido!')){p.extDelay=2;log(p.name+': '+r);}
  save();
}
function externalUI(){
  if(visitor)return;
  document.querySelectorAll('[data-provider]').forEach(b=>{const p=assigned(b.dataset.provider);b.textContent=b.dataset.provider+(p?' · '+p.name:'');b.classList.toggle('active',b.dataset.provider===activeProvider);});
  const p=assigned(activeProvider);$('externalEditor').hidden=!p;
  if(p)$('externalLabel').textContent=activeProvider+' controla '+p.name+' (rotina importada)';
}
function externalPrompt(){
  const p=assigned(activeProvider);if(!p)return '';
  return 'Você recebeu '+p.name+' por sorteio na MiniCidade Viva. Escolha uma rotina para ele. Responda somente com uma ação por linha dentre: CONSTRUIR CASA, CONSTRUIR CAFÉ, CONSTRUIR PARQUE, CONSTRUIR OFICINA, CONSTRUIR LAGO, CONSTRUIR ÁRVORE, COMER, DESCANSAR, BRINCAR, INVENTAR, EXPLORAR, VISITAR [nome do mascote], ESPERAR. Mascotes na cidade: '+state.pets.map(q=>q.name).join(', ')+'. Todos os nove mascotes já estão reservados.';
}
document.querySelectorAll('[data-provider]').forEach(b=>b.onclick=()=>beginExternal(b.dataset.provider));
$('copyExternal').onclick=async()=>{const text=externalPrompt();if(!text)return;const box=$('externalPrompt');box.value=text;box.hidden=false;box.select();try{await navigator.clipboard.writeText(text);$('externalStatus').textContent='Pedido copiado. Envie à IA com ajuda de um responsável.'}catch{$('externalStatus').textContent='Copie o texto selecionado e envie à IA.'}};
$('saveExternal').onclick=()=>{const p=assigned(activeProvider);if(!p||visitor||['LightGPT','FireGPT','AquaGPT'].includes(p.externalProvider))return;const lines=$('externalRoutine').value.split(/[\n;]+/).map(x=>x.replace(/^\s*(?:\d+[.)]|[-•])\s*/,'').trim()).filter(Boolean).slice(0,30);if(!lines.length||lines.some(x=>!validCommand(x))){$('externalStatus').textContent='Use somente comandos da lista, um por linha.';return;}p.extRoutine=lines;p.extIndex=0;p.extDelay=0;p.goal=null;p.wait=0;p.activity='Preparando rotina';log('Rotina de '+p.externalProvider+' para '+p.name+' recebida.');$('externalStatus').textContent='Rotina salva! '+p.name+' vai repeti-la.';save();ui();};
$('releaseExternal').onclick=()=>{const p=assigned(activeProvider);if(!p||visitor||['LightGPT','FireGPT','AquaGPT'].includes(p.externalProvider))return;const name=p.name;p.externalProvider=null;p.extRoutine=[];p.extIndex=0;p.extDelay=0;p.agent=controllers.find(a=>!state.pets.some(q=>q!==p&&q.agent===a.name))?.name||'IA Exploradora';p.goal=null;p.wait=0;p.activity='Explorando';activeProvider='';log(name+' voltou ao controle autônomo local.');$('externalStatus').textContent=name+' está livre para outro sorteio.';save();externalUI();ui();};
function playerMove(x,y,interact=false){
  if(visitor)return;const p=player();p.x=clamp(p.x,.25,C-.25);p.y=clamp(p.y,.25,R-.25);
  x=clamp(x,.25,C-.25);y=clamp(y,.25,R-.25);
  const tile=state.map[Math.floor(y)*C+Math.floor(x)];
  const t=interact&&['food','home','pond','park','shop','tree'].includes(tile)?tile:'walk';
  p.goal={x,y,t};p.wait=0;p.activity=(nunu?'Correndo com ':'Andando com ')+playerArticle+playerName;selected=p.id;tool='stacky';selectTool();ui();save();
}
function playerDirection(dx,dy){const p=player();playerMove(p.x+dx,p.y+dy)}
function playerAction(action){
  if(visitor)return;const p=player(),choices={food:'Indo comer',home:'Indo descansar',park:'Indo brincar',shop:'Indo inventar',pond:'Indo ao lago',tree:'Indo à sombra'};
  if(!targetTile(p,action,choices[action])){$('playerStatus').textContent='Não há esse lugar na cidade.';return;}
  p.wait=0;selected=p.id;tool='stacky';selectTool();log(playerName+' escolheu: '+playerLabel+' '+choices[action].toLowerCase()+'.');ui();save();
}
$('controlStacky').onclick=()=>{tool='stacky';selected=player().id;selectTool();ui();};
document.querySelectorAll('[data-player-move]').forEach(b=>b.onclick=()=>{const [x,y]=b.dataset.playerMove.split(',').map(Number);playerDirection(x,y)});
document.querySelectorAll('[data-player-action]').forEach(b=>b.onclick=()=>playerAction(b.dataset.playerAction));
document.addEventListener('keydown',e=>{if(visitor||e.target?.matches?.('input,textarea,select'))return;const a={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(a){e.preventDefault();playerDirection(...a);}});
function routineUI(){
  $('routineToggle').textContent=routine.enabled?'⏸ Pausar rotina':'▶ Continuar rotina';
  $('routineStatus').textContent=routine.enabled?(fireball().goal&&routine.current!==null?'Etapa '+(routine.current+1)+' de '+ROUTINE.length+' · '+ROUTINE[routine.current]:'Próxima ação: '+ROUTINE[routine.next]):'Rotina pausada. Próxima ação: '+ROUTINE[routine.next];
  $('routineList').querySelectorAll('li').forEach((li,i)=>li.classList.toggle('current',routine.enabled&&routine.current===i&&!!fireball().goal));
}
$('routineToggle').onclick=()=>{if(visitor)return;routine.enabled=!routine.enabled;routine.delay=0;save();routineUI();};
$('routineRestart').onclick=()=>{if(visitor)return;const p=fireball();p.goal=null;p.wait=0;routine.current=null;routine.next=0;routine.cycles=0;routine.delay=0;routine.enabled=true;save();ui();};
function report(){
  const p=fireball();const places=Object.keys(types).filter(t=>t!=='grass').map(t=>types[t].label+': '+candidates(t).length).join(', ');
  return 'MiniCidade Viva — Fireball (controle ChatGPT)\nAtividade: '+p.activity+'\nComida: '+Math.round(p.hunger)+'%, energia: '+Math.round(p.energy)+'%, diversão: '+Math.round(p.fun)+'%, amizade: '+Math.round(p.social)+'%.\nLugares: '+places+'. Terrenos livres: '+candidates('grass').length+'.\nOutros mascotes: '+state.pets.filter(q=>q!==p).map(q=>q.name+' ('+q.activity+')').join(', ')+'.\nEscolha UM comando para Fireball: CONSTRUIR CASA, CONSTRUIR CAFÉ, CONSTRUIR PARQUE, CONSTRUIR OFICINA, CONSTRUIR LAGO, CONSTRUIR ÁRVORE, COMER, DESCANSAR, BRINCAR, INVENTAR, EXPLORAR, VISITAR [mascote], ESPERAR.';
}
$('fireballForm').onsubmit=e=>{e.preventDefault();if(visitor)return;const value=$('fireballCommand').value.trim();if(value){const result=runFireballCommand(value);if(result.startsWith('Comando recebido!')||result==='Fireball está esperando.'){routine.enabled=false;routine.current=null;save();routineUI();}$('commandStatus').textContent=result;$('fireballCommand').value=''}};
$('copyState').onclick=async()=>{const value=report();const box=$('cityReport');box.hidden=false;box.value=value;box.select();try{await navigator.clipboard.writeText(value);$('commandStatus').textContent='Relatório copiado. Cole na conversa com o ChatGPT.'}catch{$('commandStatus').textContent='Copie o relatório selecionado e envie ao ChatGPT.'}};
$('reroll').onclick=()=>{if(visitor)return;const p=fireball(),q=player(),saved={goal:p.goal,wait:p.wait,activity:p.activity},playerSaved={goal:q.goal,wait:q.wait,activity:q.activity};assignControllers(state.pets);Object.assign(p,saved);Object.assign(q,playerSaved);log('Sorteio novo! '+playerLabel+' continua com '+playerName+' e os mascotes das IAs mantêm suas rotinas.');$('message').textContent='Sorteio concluído!';save();ui()};
$('save').onclick=()=>{$('saveStatus').textContent=save(true)?'Cidade salva manualmente!':'Não consegui salvar neste navegador.'};
$('resetTop').onclick=()=>$('resetCity').click();
$('resetCity').onclick=()=>{if(window.confirm('Começar do zero? A cidade salva manualmente neste modo será apagada.')){try{localStorage.removeItem(key)}catch{}window.location.reload()}};

function frame(now){let dt=Math.min(.08,(now-last)/1000);last=now;if(!paused){anim+=dt;update(dt*speed)}draw();if(now-lastUI>900){ui();lastUI=now}requestAnimationFrame(frame)}
if(visitor){document.body.classList.add('visitor');$('worldTitle').textContent='Cidade do visitante';$('modeBadge').textContent='VISITANTE · sem controle de mascotes';selected=fireball().id;}else{$('modeBadge').textContent='MODO '+playerName.toUpperCase()+' · '+playerLabel+' está contigo';$('worldTitle').textContent='Cidade de '+playerName;}if(!visitor&&state.pets.some(p=>providers.includes(p.externalProvider))){activeProvider=state.pets.find(p=>providers.includes(p.externalProvider)).externalProvider;const p=assigned(activeProvider);$('externalRoutine').value=(p.extRoutine||[]).join('\n');}
makeTools();externalUI();ui();requestAnimationFrame(frame);
