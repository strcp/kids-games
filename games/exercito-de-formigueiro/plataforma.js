'use strict';
const $=id=>document.getElementById(id),cv=$('game'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height,F=420,END=3060;
const roles=[{id:'exploradora',name:'Exploradora',speed:235,jump:510,desc:'Corre mais rápido e encontra caminhos.'},{id:'coletora',name:'Coletora',speed:195,jump:500,desc:'Recolhe migalhas de um pouco mais longe.'},{id:'carregadora',name:'Carregadora',speed:175,jump:655,desc:'Superpulo para passar pelas chamas com facilidade.'},{id:'construtora',name:'Construtora',speed:190,jump:505,desc:'Usa Habilidade perto de um buraco para construir uma ponte.'},{id:'guarda',name:'Guarda',speed:195,jump:505,desc:'Escudo: protege das chamas por 2 segundos.'},{id:'enfermeira',name:'Enfermeira',speed:190,jump:500,desc:'Recupera uma energia com Habilidade (um uso por partida).'}];
const originalRoles=roles.slice(),storageKey='kids-games-formigueiro-ants-v1',MAX_CUSTOM=12;
const skillKey='kids-games-formigueiro-skills-v1',equipKey='kids-games-formigueiro-equip-v1',effects={turbo:'Turbo',salto:'Superpulo',escudo:'Escudo',ima:'Ímã de comida',ponte:'Ponte',cura:'Cura',pisao:'Pisotear Chamas'},userSkills=[];
const stompAbility={id:'pisoteadora',name:'Pisotear Chamas',speed:195,jump:595,desc:'Pule e caia em cima da chama para apagá-la. O pisão só funciona perto da chama, durante a descida.'};
function validSkill(s){return s&&typeof s.name==='string'&&s.name.trim()&&/^inventada-\d+$/.test(s.id)&&Array.isArray(s.effects)&&s.effects.length>=1&&s.effects.length<=2&&new Set(s.effects).size===s.effects.length&&s.effects.every(e=>Object.hasOwn(effects,e))&&[1,2,3].includes(s.level)}
try{const data=JSON.parse(localStorage.getItem(skillKey)||'[]');if(Array.isArray(data))for(const s of data.slice(0,20))if(validSkill(s)&&!userSkills.some(x=>x.id===s.id))userSkills.push({...s,name:s.name.trim().slice(0,24)})}catch{}
function skillDesc(s){return s.name+' · '+s.effects.map(e=>effects[e]).join(' + ')+' · potência '+s.level+' · recarga '+(4+s.level*2)+' s'}
function getAbility(id){const base=originalRoles.find(r=>r.id===id);if(base)return base;if(id===stompAbility.id)return stompAbility;const s=userSkills.find(x=>x.id===id);return s?{id:s.id,name:s.name,speed:195,jump:505,desc:skillDesc(s),invented:s}:null}
function makeAnt(name,look,skill){const ability=getAbility(skill),appearance=originalRoles.find(r=>r.id===look);const n=typeof name==='string'?name.trim().slice(0,20):'';if(!ability||!appearance||!n)return null;return {...ability,name:n,art:appearance.id,custom:true}}
try{const data=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(data))for(const entry of data.slice(0,MAX_CUSTOM)){const ant=makeAnt(entry?.name,entry?.look,entry?.skill);if(ant)roles.push(ant)}}catch{}
try{const data=JSON.parse(localStorage.getItem(equipKey)||'{}');for(let i=0;i<originalRoles.length;i++){const a=getAbility(data[i]);if(a)roles[i]={...a,name:originalRoles[i].name,art:originalRoles[i].id}}}catch{}
function saveEquip(){try{localStorage.setItem(equipKey,JSON.stringify(Object.fromEntries(roles.slice(0,6).map((r,i)=>[i,r.id]))));return true}catch{return false}}
function saveAnts(){try{localStorage.setItem(storageKey,JSON.stringify(roles.filter(r=>r.custom).map(r=>({name:r.name,look:r.art,skill:r.id}))));return true}catch{return false}}
const assets={};for(const id of [...originalRoles.map(r=>r.id),'poca','rolo','pratos','esponja','colher','tabua','panela','chama','tonta','cozinha','bancada']){const im=new Image();im.src='arte/'+id+'.webp';assets[id]=im}
const controls={left:false,right:false};const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const gaps=[[430,520],[1420,1530],[1960,2050]];
const plat=[{x:465,w:105,y:355,art:'tabua',h:23},{x:710,w:122,y:363,art:'pratos',h:57},{x:910,w:105,y:365,art:'esponja',h:55,bounce:true},{x:1120,w:150,y:350,art:'colher',h:70},{x:1450,w:130,y:345,art:'tabua',h:25},{x:1750,w:125,y:350,art:'pratos',h:70},{x:1980,w:105,y:350,art:'tabua',h:25}];
const crumbLocations=[[150,395],[290,395],[480,326],[630,395],[770,335],[950,338],[1070,395],[1195,321],[1320,395],[1490,315],[1645,395],[1805,323],[1900,395],[2015,321],[2150,395],[2280,395]];
let p,crumbs,food,life,bossHP,flames,role,paused,won,clock,cam,last,checkpoint,invincible,healUsed,bridgeList,shield,turbo,magnet,skillCooldown,stompTime;
function say(s){$('status').textContent=s}
function reset(){p={x:75,y:F,vy:0,h:64,w:56,ground:true,dir:1};crumbs=crumbLocations.map(([x,y])=>({x,y,taken:false}));food=0;life=3;bossHP=3;flames=[2370,2575,2780].map(x=>({x,y:F,passed:false}));role=0;paused=false;won=false;clock=0;cam=0;last=0;checkpoint=75;invincible=0;healUsed=false;bridgeList=[];shield=0;turbo=0;magnet=0;skillCooldown=0;stompTime=0;controls.left=controls.right=false;$('pause').textContent='⏸';say('O formigueiro está faminto! Recolhe 12 migalhas e enfrenta a Panela Chefona.');ui()}
function ui(){$('food').textContent=food+'/12';$('life').textContent=life;$('boss').textContent=bossHP+'/3';$('role').textContent=roles[role].name;$('roleinfo').textContent=roles[role].desc;for(let i=0;i<roles.length;i++)$('r'+i)?.classList.toggle('selected',role===i)}
function choose(i){if(!roles[i])return;role=i;ui();say(roles[i].name+': '+roles[i].desc)}
function jump(){if(!paused&&!won&&p.ground){p.vy=-roles[role].jump;p.ground=false}}
function power(){if(paused||won)return;const custom=roles[role].invented;if(custom){if(skillCooldown>0){say('Recarga: '+Math.ceil(skillCooldown)+' s');return}let used=false;const time=1+custom.level;
for(const effect of custom.effects){
 if(effect==='turbo'){turbo=time;used=true}
 if(effect==='salto'&&p.ground){p.vy=-(530+custom.level*45);p.ground=false;used=true}
 if(effect==='escudo'){shield=time;used=true}
 if(effect==='ima'){magnet=time;used=true}
 if(effect==='pisao'){stompTime=time;if(p.ground){p.vy=-595;p.ground=false}used=true}
 if(effect==='ponte'){const g=gaps.find(g=>!bridgeList.includes(g[0])&&p.x>g[0]-160&&p.x<g[1]+130);if(g){bridgeList.push(g[0]);used=true}}
 if(effect==='cura'&&!healUsed&&life<3){healUsed=true;life++;ui();used=true}
}if(used){skillCooldown=4+custom.level*2;say(custom.name+' ativada!')}else say('Ainda não dá para usar esse efeito aqui.');return}
const id=roles[role].id;if(id==='guarda'){shield=2;say('Escudo ativado! Passa pelas chamas.');}
 else if(id==='construtora'){const g=gaps.find(g=>!bridgeList.includes(g[0])&&p.x>g[0]-160&&p.x<g[1]+130);if(g){bridgeList.push(g[0]);say('Ponte construída!');}else say('Chega perto de um buraco para construir a ponte.')}
 else if(id==='enfermeira'){if(!healUsed&&life<3){healUsed=true;life++;ui();say('Energia recuperada!')}else say(healUsed?'A enfermeira já usou sua habilidade.':'Tua energia está cheia!')}
 else if(id==='pisoteadora'){jump();say('Pula e cai sobre uma chama para apagá-la!')}else if(id==='carregadora'){jump();say('Superpulo da Carregadora!')}else say(roles[role].desc)}
function checkWin(){if(food>=12&&bossHP<=0){won=true;ui();say('🏆 Missão cumprida! O formigueiro tem comida e a Panela Chefona foi vencida!')}}
function hurt(fall=false){if(invincible>0&&!fall)return;life--;if(life<=0){life=3;say('As amigas ajudaram! Tenta de novo a partir deste ponto.')}else say(fall?'Cuidado com os buracos!':'Cuidado com o obstáculo!');p.x=checkpoint;p.y=F;p.vy=0;p.ground=true;invincible=1.5;ui()}
function onFloor(x){return !gaps.some(g=>x>g[0]&&x<g[1]&&!bridgeList.includes(g[0]))}
function update(dt){
 if(paused||won)return;clock+=dt;invincible=Math.max(0,invincible-dt);shield=Math.max(0,shield-dt);turbo=Math.max(0,turbo-dt);magnet=Math.max(0,magnet-dt);skillCooldown=Math.max(0,skillCooldown-dt);stompTime=Math.max(0,stompTime-dt);
 let vx=(controls.right?1:0)-(controls.left?1:0);
 const wet=p.x>570&&p.x<680||p.x>1570&&p.x<1670;
 if(vx){p.dir=vx;p.x=clamp(p.x+vx*roles[role].speed*(turbo>0?1.55:1)*dt*(wet&&p.ground?.45:1),35,END-40)}
 const old=p.y;p.vy+=1220*dt;p.y+=p.vy*dt;p.ground=false;
 if(p.vy>=0){
  let surfaces=plat.filter(o=>p.x>o.x-8&&p.x<o.x+o.w+8&&old<=o.y+5&&p.y>=o.y);
  if(surfaces.length){const o=surfaces.sort((a,b)=>a.y-b.y)[0];p.y=o.y;p.ground=true;p.vy=0;if(o.bounce){p.vy=-720;p.ground=false}}
  else if(onFloor(p.x)&&old<=F+5&&p.y>=F){p.y=F;p.vy=0;p.ground=true}
 }
 if(p.y>H+90){hurt(true);return}
 if(p.x>=2120&&p.x<2250&&p.ground)checkpoint=2160;
 let rollX=1250+Math.sin(clock*1.75)*34;if(Math.abs(p.x-rollX)<52&&p.y>F-38&&p.y-p.h<F)hurt();
 for(const c of crumbs){if(!c.taken&&Math.hypot(c.x-p.x,c.y-(p.y-31))<(magnet>0?100:roles[role].id==='coletora'?58:40)){c.taken=true;food++;ui();if(food===12)say('Comida suficiente! Agora derrota a Panela Chefona.');checkWin()}}
 if(bossHP>0){
  for(const f of flames){
   if(f.passed)continue;
   f.y=F-Math.abs(Math.sin(clock*2+f.x*.01))*10;
   const top=f.y-43;
   if((roles[role].id==='pisoteadora'||stompTime>0)&&p.vy>0&&old<=top&&p.y>=top&&Math.abs(p.x-f.x)<36){f.passed=true;bossHP--;p.y=top;p.vy=-365;p.ground=false;ui();if(bossHP===0){say('Panela Chefona destruída pelo pisão!');checkWin()}else say('💥 Chama apagada com um pisão! Faltam '+bossHP+'.');continue}
   if(Math.abs(p.x-f.x)<26&&p.y>f.y-30&&p.y-p.h<f.y&&shield<=0&&invincible<=0){hurt();break}
   if(p.x>f.x+32){f.passed=true;bossHP--;ui();if(bossHP===0){say('Panela Chefona destruída!');checkWin()}else say('Chama ultrapassada! Faltam '+bossHP+' para destruir a panela.')}
  }
 }
 cam=clamp(p.x-W*.39,0,END-W)
}
function img(id,x,y,w,h){const im=assets[id];if(im?.complete&&im.naturalWidth)ctx.drawImage(im,x,y,w,h);else{ctx.fillStyle='#e4b36c';ctx.fillRect(x,y,w,h)}}
function sprite(id,x,feet,h,flip=false){const im=assets[id],w=im?.naturalWidth?h*im.naturalWidth/im.naturalHeight:h;ctx.save();ctx.translate(x,feet);if(flip)ctx.scale(-1,1);img(id,-w/2,-h,w,h);ctx.restore()}
function ground(x,w){ctx.fillStyle='#9e6f4c';ctx.fillRect(x,F,w,H-F);img('bancada',x,F,w,80);ctx.fillStyle='#ecd2a9';ctx.fillRect(x,F,w,7)}
function draw(){
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#d2c3a5';ctx.fillRect(0,0,W,H);
 // The background contains the kitchen only; physical obstacles are separate sprites.
 img('cozinha',-cam*.38,0,2100,F);ctx.save();ctx.translate(-cam,0);
 let start=0;for(const g of gaps){ground(start,g[0]-start);if(bridgeList.includes(g[0])){ctx.fillStyle='#785534';ctx.fillRect(g[0],F,g[1]-g[0],12)}else{ctx.fillStyle='#29485a';ctx.fillRect(g[0],F+20,g[1]-g[0],H-F-20)}start=g[1]}ground(start,END-start);
 for(const o of plat)img(o.art,o.x,o.y,o.w,o.h);
 img('poca',560,F-19,125,22);img('poca',1565,F-19,120,22);img('rolo',1250+Math.sin(clock*1.75)*34-57,F-40,114,40);
 for(const c of crumbs){if(c.taken)continue;const bob=Math.sin(clock*3+c.x*.02)*3;ctx.fillStyle='#8f5718';ctx.beginPath();ctx.arc(c.x,c.y+bob,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffd378';ctx.beginPath();ctx.arc(c.x-1,c.y+bob-2,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d99137';ctx.fillRect(c.x-4,c.y+bob-4,3,3);ctx.fillRect(c.x+3,c.y+bob,2,3)}
 if(bossHP>0){sprite('panela',2865,F,255);ctx.fillStyle='#39281e';ctx.fillRect(2745,135,235,16);ctx.fillStyle='#ea7249';ctx.fillRect(2748,138,229*bossHP/3,10);ctx.font='bold 23px system-ui';ctx.fillStyle='#fff7d9';ctx.textAlign='center';ctx.fillText('PANELA CHEFONA',2865,125)}
 else{ctx.font='bold 22px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff4c0';ctx.fillText('🔥 Fase vencida!',2865,F-65)}
 for(const f of flames)if(!f.passed)sprite('chama',f.x,f.y,43);
 if(p.x>=2100){ctx.fillStyle='#fff2cb';ctx.fillRect(2130,F-70,85,35);ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#4b3323';ctx.fillText('DESERTO',2173,F-47)}
 const bob=p.ground&&(controls.left||controls.right)?Math.sin(clock*18)*2:0;
 if(invincible<=0||Math.floor(clock*10)%2===0)sprite(roles[role].art||roles[role].id,p.x,p.y+bob,p.h,p.dir<0);if(shield>0){ctx.strokeStyle='#a8ecff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y-32,39,0,Math.PI*2);ctx.stroke()}
 ctx.restore();
 // Progress along the counter
 ctx.fillStyle='#173846cc';ctx.fillRect(16,12,155,12);ctx.fillStyle='#ffd383';ctx.fillRect(16,12,155*p.x/END,12);
 if(paused||won){ctx.fillStyle='#173846c9';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#fff2c5';ctx.font='bold 38px system-ui';ctx.fillText(won?'🏆 Formigueiro salvo!':'Pausado',W/2,H/2);ctx.font='20px system-ui';ctx.fillText(won?'Recolheste comida e derrotaste a Panela!':'Carrega ▶ para continuar',W/2,H/2+43)}
}
function addCrewButton(i){const r=roles[i],b=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span');b.id='r'+i;img.src='arte/'+(r.art||r.id)+'.webp';img.alt='';label.textContent=r.name;b.append(img,label);b.setAttribute('aria-label','Escolher '+r.name);b.onclick=()=>choose(i);$('crew').append(b)}
for(let i=0;i<roles.length;i++)addCrewButton(i);
const skillNames=['Velocidade','Coleta ampliada','Superpulo','Construir pontes','Escudo','Curar energia'];
for(const [i,r] of originalRoles.entries()){for(const [select,label] of [[$('antlook'),r.name],[$('antskill'),skillNames[i]]]){const opt=document.createElement('option');opt.value=r.id;opt.textContent=label;select.append(opt)}}
function previewAnt(){const r=getAbility($('antskill').value)||originalRoles[0];$('antpreview').src='arte/'+($('antlook').value||originalRoles[0].id)+'.webp';$('antdesc').textContent=r.desc}
$('antlook').onchange=$('antskill').onchange=previewAnt;previewAnt();
$('antform').onsubmit=e=>{e.preventDefault();if(roles.length>=originalRoles.length+MAX_CUSTOM){$('antnotice').textContent='Limite de '+MAX_CUSTOM+' formigas criadas atingido.';return}const r=makeAnt($('antname').value,$('antlook').value,$('antskill').value);if(!r){$('antnotice').textContent='Escolhe um nome e uma habilidade.';return}roles.push(r);addCrewButton(roles.length-1);choose(roles.length-1);refreshEquip();const saved=saveAnts();$('antnotice').textContent=r.name+' entrou no exército!'+(saved?' Salva neste navegador.':' Disponível nesta partida.');$('antname').value='';$('creator').open=false;document.activeElement?.blur();}
function opt(select,value,label){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o)}
function refreshSkills(){const a=$('antskill'),b=$('equipskill'),av=a.value,bv=b.value;a.replaceChildren();b.replaceChildren();for(let i=0;i<originalRoles.length;i++){opt(a,originalRoles[i].id,skillNames[i]);opt(b,originalRoles[i].id,skillNames[i])}opt(a,stompAbility.id,stompAbility.name);opt(b,stompAbility.id,stompAbility.name);for(const s of userSkills){opt(a,s.id,s.name);opt(b,s.id,s.name)}if(getAbility(av))a.value=av;if(getAbility(bv))b.value=bv;previewAnt()}
function refreshEquip(){const a=$('equipant'),prev=a.value;a.replaceChildren();for(let i=0;i<roles.length;i++)opt(a,String(i),i===4?'Guarda (soldado)':roles[i].name);a.value=prev!==''&&roles[+prev]?prev:'4';$('equipskill').value=roles[+a.value].id}
opt($('effect2'),'','Nenhum');for(const [id,name] of Object.entries(effects)){opt($('effect1'),id,name);opt($('effect2'),id,name)}refreshSkills();refreshEquip();
$('equipant').onchange=()=>{$('equipskill').value=roles[+$('equipant').value].id};
$('skillform').onsubmit=e=>{e.preventDefault();const n=$('skillname').value.trim().slice(0,24),first=$('effect1').value,second=$('effect2').value,level=Number($('skilllevel').value);if(userSkills.length>=20){$('skillnotice').textContent='Limite de 20 habilidades.';return}const s={id:'inventada-'+(1+Math.max(0,...userSkills.map(x=>Number(x.id.split('-')[1])))),name:n,effects:[...new Set([first,second].filter(Boolean))],level};if(!validSkill(s)){$('skillnotice').textContent='Escolha um nome e pelo menos um efeito.';return}userSkills.push(s);try{localStorage.setItem(skillKey,JSON.stringify(userSkills))}catch{}refreshSkills();$('antskill').value=s.id;previewAnt();$('equipskill').value=s.id;$('skillnotice').textContent=skillDesc(s)+'!';$('skillname').value='';$('equipcreator').open=true;$('skillcreator').open=false};
$('equipform').onsubmit=e=>{e.preventDefault();const i=Number($('equipant').value),r=roles[i],a=getAbility($('equipskill').value);if(!r||!a)return;roles[i]={...a,name:r.name,art:r.art||originalRoles[i]?.id||r.id,...(r.custom?{custom:true}:{})};saveEquip();saveAnts();choose(i);$('equipnotice').textContent=r.name+' equipou '+(a.invented?a.invented.name:a.id===stompAbility.id?stompAbility.name:skillNames[originalRoles.findIndex(x=>x.id===a.id)])+'!';$('equipcreator').open=false;document.activeElement?.blur()};

for(const d of ['left','right']){const b=$(d);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}controls[d]=true});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>controls[d]=false)}
$('jump').onclick=jump;$('power').onclick=power;$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'⏸'};$('reset').onclick=reset;
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA','SUMMARY'].includes(e.target?.tagName))return;if(['ArrowLeft','ArrowRight','ArrowUp',' ','a','d','e','1','2','3','4','5','6'].includes(e.key))e.preventDefault();if(e.key==='ArrowLeft'||e.key==='a')controls.left=true;if(e.key==='ArrowRight'||e.key==='d')controls.right=true;if(e.key==='ArrowUp'||e.key===' '){if(!e.repeat)jump()}if(e.key==='e'&&!e.repeat)power();if(/^[1-6]$/.test(e.key))choose(+e.key-1)});
document.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')controls.left=false;if(e.key==='ArrowRight'||e.key==='d')controls.right=false});window.addEventListener('blur',()=>{controls.left=controls.right=false});
function frame(now){const dt=Math.min(.035,(now-(last||now))/1000);last=now;update(dt);draw();requestAnimationFrame(frame)}
reset();requestAnimationFrame(frame);
