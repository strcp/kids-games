'use strict';
const $=id=>document.getElementById(id),canvas=$('field'),ctx=canvas.getContext('2d'),W=960,H=550;
const bg=new Image();bg.src='fazenda.webp';
const sheets={};for(const kind of ['dogs','sheep','wolves']){const image=new Image();image.src=kind+'.webp';sheets[kind]=image}
const rects={
dogs:[[36,29,433,454],[533,17,449,466],[1033,56,448,426],[37,512,449,481],[547,523,446,469],[1024,522,463,473]],
sheep:[[47,44,418,419],[541,41,444,423],[1044,46,445,418],[58,548,400,409],[524,532,455,431],[1044,532,443,429]],
wolves:[[55,50,450,411],[535,50,455,411],[1028,50,480,411],[62,595,395,365],[480,506,547,465],[1048,540,466,425]]
};
for(const list of Object.values(rects))for(const a of list)for(let i=0;i<4;i++)a[i]/=2;
const types=['Border Collie','Pastor Alemão','Pastor Australiano','Guardião Branco','Guardião Dourado','Collie'];
const colors=['#aa4130','#2d64bd','#37824f','#8357aa','#d77835','#26969c'];
const posts=[[330,230],[440,230],[550,230],[330,350],[440,350],[550,350]];
const entries=[{x:800,y:128},{x:485,y:508},{x:910,y:270},{x:65,y:285}];
const waves=[{n:7,gap:3.5,speed:63,burst:1},{n:12,gap:3.1,speed:82,burst:2},{n:16,gap:2.4,speed:105,burst:3}];
let dogs=[],sheep=[],wolves=[],wave=0,spawned=0,countdown=3,scared=0,selected=0,state='ready',paused=false,clock=0,last=0;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rand=(a,b)=>a+Math.random()*(b-a);
function reset(){state='ready';paused=false;wave=spawned=scared=clock=0;countdown=3;selected=0;wolves=[];dogs=[[160,230],[240,210],[320,210],[160,315],[240,315],[320,315]].map(([x,y],id)=>({x,y,tx:x,ty:y,id,dir:1,speed:125+id*3,target:null,bark:0,cooldown:0}));sheep=Array.from({length:12},(_,id)=>({id,x:335+(id%4)*98+rand(-12,12),y:220+Math.floor(id/4)*70+rand(-10,10),tx:rand(300,650),ty:rand(210,350),dir:1,speed:13+id%3*3,safe:true,wait:rand(1,4)}));$('pause').textContent='Pausar';showOverlay('Protege as ovelhinhas!','Escolhe um cão e toca no pasto para movê-lo. Toca num lobo para mandar um cão persegui-lo. Se 3 ovelhas fugirem para o celeiro, perdes.','Começar');say('Escolhe um pastor para proteger o rebanho.');ui()}
function say(s){$('status').textContent=s}
function showOverlay(t,m,b){$('title').textContent=t;$('message').textContent=m;$('launch').textContent=b;$('overlay').hidden=false}
function begin(){if(state==='win'||state==='lost'){reset();begin();return}state='play';paused=false;$('overlay').hidden=true;countdown=Math.max(2,countdown);say('Os lobos estão chegando! Posiciona os cães.');ui()}
function ui(){const n=sheep.filter(s=>s.safe).length;$('sheep').textContent=n+'/12';$('sheep').style.color=n<=10?'#bd4c35':'';$('wave').textContent=(wave+1)+'/3';$('scared').textContent=scared;document.querySelectorAll('.dog').forEach((b,i)=>{b.classList.toggle('active',i===selected);b.setAttribute('aria-pressed',String(i===selected))});$('pause').disabled=state!=='play';$('patrol').disabled=state==='win'||state==='lost'}
function move(o,x,y,s,dt){const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);if(d<.01)return;if(Math.abs(dx)>1)o.dir=dx>0?1:-1;const step=Math.min(d,s*dt);o.x+=dx/d*step;o.y+=dy/d*step}
function pick(id){selected=id;say(types[id]+' selecionado. Toca num ponto do pasto ou num lobo.');ui()}
function command(x,y){if(state==='win'||state==='lost')return;const d=dogs[selected];const wolf=wolves.find(w=>!w.flee&&dist(w,{x,y:y+28})<48);d.target=wolf||null;d.tx=clamp(x,105,855);d.ty=clamp(y,168,425);say(wolf?'Vai espantar esse lobo!':'Pastor enviado para o novo posto.')}
function defense(){dogs.forEach((d,i)=>{[d.tx,d.ty]=posts[i];d.target=null});say('Os cães voltaram aos postos de defesa.')}
function spawn(){const gate=entries[(spawned+wave)%entries.length];wolves.push({id:spawned%6,x:gate.x,y:gate.y,home:gate,dir:-1,flee:false,speed:waves[wave].speed+spawned%3*3});spawned++;say('🐺 Um lobo entrou na fazenda!')}
function escape(w){if(w.flee)return;w.flee=true;scared++;say('🐾 Muito bem! Um lobo foi espantado.');ui()}
function step(dt){if(state!=='play'||paused)return;clock+=dt;
 if(spawned<waves[wave].n){countdown-=dt;if(countdown<=0){for(let i=0;i<waves[wave].burst&&spawned<waves[wave].n;i++)spawn();countdown=waves[wave].gap}}
 for(const s of sheep){if(!s.safe){move(s,105,150,95,dt);continue}const near=wolves.find(w=>!w.flee&&dist(w,s)<92);if(near){const vx=s.x-near.x,vy=s.y-near.y,d=Math.hypot(vx,vy)||1;s.tx=clamp(s.x+vx/d*100,240,720);s.ty=clamp(s.y+vy/d*100,190,380)}else{s.wait-=dt;if(s.wait<=0){s.tx=rand(265,695);s.ty=rand(190,375);s.wait=rand(3,7)}}move(s,s.tx,s.ty,near?42:s.speed,dt)}
 for(const d of dogs){d.bark=Math.max(0,d.bark-dt);d.cooldown=Math.max(0,d.cooldown-dt);if(d.target&&(!wolves.includes(d.target)||d.target.flee))d.target=null;const candidates=wolves.filter(w=>!w.flee&&Math.hypot(w.x-d.tx,w.y-d.ty)<46).sort((a,b)=>dist(d,a)-dist(d,b));const target=d.target||candidates[0];move(d,target?target.x:d.tx,target?target.y:d.ty,d.speed,dt);for(const w of wolves)if(!w.flee&&dist(d,w)<38&&d.cooldown<=0){d.bark=.7;d.cooldown=1.25;escape(w);if(d.target===w)d.target=null}}
 for(const w of wolves){if(w.flee){move(w,w.home.x,w.home.y,190,dt);continue}const targets=sheep.filter(s=>s.safe).sort((a,b)=>dist(w,a)-dist(w,b));const t=targets[0];if(!t)continue;move(w,t.x,t.y,w.speed,dt);if(dist(w,t)<25){t.safe=false;w.flee=true;say('Uma ovelhinha correu para o celeiro! Protege as outras.');ui()}}
 wolves=wolves.filter(w=>!w.flee||dist(w,w.home)>12);
 const alive=sheep.filter(s=>s.safe).length;if(alive<=9){state='lost';showOverlay('Fim de jogo!','Três ovelhinhas correram para o celeiro. Protege pelo menos 10 de 12 na próxima partida.','Jogar de novo');say('Derrota! Três ovelhinhas saíram do pasto.');ui();return}
 if(spawned===waves[wave].n&&!wolves.length){
   if(wave===waves.length-1){state='win';showOverlay(alive===12?'Fazenda protegida!':'Missão concluída!',alive+' de 12 ovelhinhas ficaram protegidas! '+scared+' lobos foram espantados.','Jogar de novo');say('Missão concluída!');ui()}
   else{wave++;spawned=0;countdown=5;say('Onda '+(wave+1)+' chegando! Prepara os cães!');ui()}
 }
}
function ellipse(x,y,rx,ry,col){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function paint(kind,id,x,y,h,dir){const im=sheets[kind],area=rects[kind][id%6];if(!area||!im.complete||!im.naturalWidth)return false;const [sx,sy,sw,sh]=area,w=h*sw/sh;ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.drawImage(im,sx,sy,sw,sh,-w/2,-h+8,w,h);ctx.restore();return true}
function label(t,x,y,color,size){ctx.font='800 '+size+'px system-ui';ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function draw(){ctx.fillStyle='#80ae4d';ctx.fillRect(0,0,W,H);if(bg.complete&&bg.naturalWidth)ctx.drawImage(bg,0,0,bg.naturalWidth,bg.naturalHeight,0,0,W,H);
 const d=dogs[selected];if(d){ctx.strokeStyle='#fff5adbb';ctx.lineWidth=3;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.tx,d.ty);ctx.stroke();ctx.setLineDash([]);ellipse(d.tx,d.ty,11,6,'#fcf1a9aa')}
 const things=[...sheep.filter(s=>s.safe||dist(s,{x:105,y:150})>15).map(o=>({o,k:'sheep'})),...dogs.map(o=>({o,k:'dogs'})),...wolves.map(o=>({o,k:'wolves'}))].sort((a,b)=>a.o.y-b.o.y);
 for(const {o,k} of things){const h=k==='sheep'?60:k==='dogs'?78:80,bob=Math.sin(clock*9+o.id)*1.7;ellipse(o.x,o.y+1,h*.36,h*.11,'#27391770');if(k==='dogs'&&o.id===selected){ctx.strokeStyle='#fff7ae';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(o.x,o.y,32,15,0,0,Math.PI*2);ctx.stroke()}const dir=k==='wolves'?-o.dir:o.dir;if(!paint(k,o.id,o.x,o.y+bob,h,dir))label(k==='dogs'?'🐕':k==='sheep'?'🐑':'🐺',o.x,o.y-20,'white',42);
 if(k==='dogs'&&o.bark>0)label('AU!',o.x,o.y-h-4,'#fff7ab',17);if(k==='wolves'&&o.flee)label('!',o.x,o.y-h-2,'#ffec93',24)}
}
function roster(){const el=$('dogs');types.forEach((name,id)=>{const b=document.createElement('button');b.className='dog';b.onclick=()=>pick(id);const view=document.createElement('canvas');view.width=100;view.height=78;const t=document.createElement('span');t.textContent=name;b.append(view,t);el.append(b);const render=()=>{const c=view.getContext('2d'),a=rects.dogs[id],im=sheets.dogs;if(a&&im.naturalWidth){let [x,y,w,h]=a;const scale=Math.min(94/w,74/h);c.drawImage(im,x,y,w,h,(100-w*scale)/2,(78-h*scale)/2,w*scale,h*scale)}else{c.font='38px system-ui';c.fillText('🐕',24,53)}};sheets.dogs.addEventListener('load',render);if(sheets.dogs.complete)render()})}
canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;if(state!=='play'&&state!=='ready')return;const d=dogs.find(d=>dist({x,y:y+28},d)<38);if(d)pick(d.id);else command(x,y)});$('launch').onclick=begin;$('patrol').onclick=defense;$('reset').onclick=reset;$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Continuar':'Pausar';say(paused?'Jogo pausado.':'Protege o rebanho!')};
function frame(t){step(Math.min(.05,(t-(last||t))/1000));draw();last=t;requestAnimationFrame(frame)}roster();reset();requestAnimationFrame(frame);
