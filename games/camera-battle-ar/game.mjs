import {TYPES,WEAPONS,AMMO,initial,spawn,fire,reload,tick} from './engine.mjs';
const $=id=>document.getElementById(id),game=$('game'),canvas=$('battle'),baseCanvas=$('baseArt'),ctx=canvas.getContext('2d'),bc=baseCanvas.getContext('2d');
let s=initial(),running=false,paused=false,started=false,stream=null,requesting=false,last=0,fx=[],baseFlash=0,noticeUntil=0,lastID=null,camWanted=false,beat=0,W=0,H=0,BW=0,BH=0;
const weaponButtons=[];
const dotHouse=new Image();dotHouse.src='casa-dot.jpeg';
const enemyArt=Array.from({length:TYPES.length},(_,i)=>{const img=new Image();img.src='enemy-'+i+'.webp';return img});
WEAPONS.forEach((w,i)=>{const b=document.createElement('button');b.className='weapon-card';b.style.setProperty('--accent',w.color);b.innerHTML='<div class="weapon-art w'+i+'"></div><span class="count">4</span><span class="cardlabel">'+w.name+'</span>';b.setAttribute('aria-label',w.name+' '+w.detail);b.onclick=()=>{s.weapon=i;updateHud();msg(w.name+' equipada · '+w.detail);};$('weaponGrid').append(b);weaponButtons.push(b)});
AMMO.forEach((a,i)=>{const b=document.createElement('button');b.innerHTML='<span>'+a.icon+'</span>'+a.name;b.onclick=()=>{reload(s,i);$('ammoPanel').hidden=true;msg(a.name+' equipados · 4/4');updateHud()};$('ammoChoices').append(b)});
function msg(t){$('gameMessage').textContent=t;noticeUntil=s.time+4}
function updateHud(){
 const w=WEAPONS[s.weapon];game.style.setProperty('--accent',w.color);$('activeArt').className='weapon-art w'+s.weapon;$('activeName').textContent=w.name;$('activeDamage').textContent=w.detail;$('ammoIcon').textContent=AMMO[s.ammo[s.weapon]].icon;
 $('charges').innerHTML=Array.from({length:4},(_,i)=>'<i class="'+(i<s.shots[s.weapon]?'full':'')+'"></i>').join('');
 weaponButtons.forEach((b,i)=>{b.classList.toggle('active',i===s.weapon);b.querySelector('.count').textContent=s.shots[i]+'/4';b.setAttribute('aria-pressed',i===s.weapon)});
 $('score').textContent=String(s.score).padStart(4,'0');$('wave').textContent=String(s.wave).padStart(2,'0');$('baseHP').textContent=s.hp+'%';$('healthbar').style.width=s.hp+'%';
 $('fireBtn').textContent=s.shots[s.weapon]?'DISPARAR':'SEM MUNIÇÃO';$('pique').classList.toggle('primary',s.shots[s.weapon]===0);
}
function start(){s=initial();s.spawnAt=2.7;spawn(s,0,.31,.2);spawn(s,1,.67,.32);s.spawned=2;fx=[];running=true;paused=false;started=true;lastID=null;game.classList.remove('paused');$('overlay').hidden=true;$('pauseBtn').textContent='Ⅱ';$('ammoPanel').hidden=true;$('targetHint').textContent='Toque nos hologramas para disparar.';msg('Defenda a casa!');updateHud()}
function stopCam(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('cameraFeed').srcObject=null;game.classList.remove('camera-on');$('cameraBtn').textContent='◉ Câmera';$('cameraStatus').textContent='TREINO DIGITAL';camWanted=false}
async function camera(){if(requesting)return false;if(stream)return true;requesting=true;$('cameraBtn').disabled=true;try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Câmera não disponível');let next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});if(!camWanted){next.getTracks().forEach(t=>t.stop());return false}stream=next;const v=$('cameraFeed');v.srcObject=stream;await v.play();game.classList.add('camera-on');$('cameraBtn').textContent='◉ Desligar';$('cameraStatus').textContent='CÂMERA AO VIVO';$('cameraError').textContent='';stream.getVideoTracks()[0]?.addEventListener('ended',stopCam,{once:true});return true}catch(e){stopCam();msg('Câmera indisponível. Abra no Safari/Chrome e permita o acesso.');$('cameraError').textContent='Não foi possível acessar a câmera. Verifique a permissão ou jogue sem câmera.';return false}finally{requesting=false;$('cameraBtn').disabled=false}}
$('playCamera').onclick=async()=>{if(requesting)return;camWanted=true;$('playCamera').disabled=true;$('playCamera').textContent='Solicitando câmera…';const ok=await camera();$('playCamera').disabled=false;$('playCamera').textContent='◉ Jogar com câmera';if(ok)start()};
$('playDigital').onclick=()=>{stopCam();start()};
$('cameraBtn').onclick=async()=>{if(stream)stopCam();else{camWanted=true;await camera()}};
$('pauseBtn').onclick=()=>{if(!started||s.ended)return;paused=!paused;game.classList.toggle('paused',paused);$('pauseBtn').textContent=paused?'▶':'Ⅱ';$('targetHint').textContent=paused?'Partida pausada · toque em ▶ para continuar.':'Toque nos hologramas para disparar.'};
$('resetBtn').onclick=()=>{if(started)start()};
$('pique').onclick=()=>{$('ammoPanel').hidden=!$('ammoPanel').hidden};$('closePique').onclick=()=>{$('ammoPanel').hidden=true};
window.addEventListener('pagehide',stopCam);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(started&&!s.ended){paused=true;$('pauseBtn').textContent='▶';$('targetHint').textContent='Partida pausada.'}stopCam()}});
function shoot(id){if(!running||paused||s.ended)return;if(s.shots[s.weapon]===0){$('ammoPanel').hidden=false;msg('Escolha munição no PIQUE.');return}if(!fire(s,id))return;lastID=id;msg(s.weapon===2?'Frostbite: 30 segundos de gelo!':s.weapon===1?'Trovoada: explosão em área!':s.weapon===0?'Vela: 3 de dano!':'Bazuca: 1 de dano!');updateHud();if(!s.shots[s.weapon])msg('Sem munição · use PIQUE.')}
$('fireBtn').onclick=()=>{if(!running||paused)return;if(!s.shots[s.weapon]){$('ammoPanel').hidden=false;return}let e=s.enemies.find(e=>e.id===lastID)||[...s.enemies].sort((a,b)=>b.y-a.y)[0];if(e)shoot(e.id);else msg('Aguarde os próximos hologramas.')};
window.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('fireBtn').click()}else if(['1','2','3','4'].includes(e.key))weaponButtons[+e.key-1].click();else if(e.key.toLowerCase()==='r')$('pique').click()});
function dimensions(){const d=Math.min(devicePixelRatio||1,2);for(const c of [canvas,baseCanvas]){const w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}c.getContext('2d').setTransform(d,0,0,d,0,0)}W=canvas.clientWidth;H=canvas.clientHeight;BW=baseCanvas.clientWidth;BH=baseCanvas.clientHeight}
function pos(e){return {x:e.x*W,y:Math.min(H-48,90+e.y*Math.max(40,H-132)),r:Math.min(W*.1,Math.max(25,H*.082))}}
canvas.addEventListener('pointerdown',ev=>{if(!running||paused)return;const r=canvas.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;let candidates=s.enemies.map(e=>({e,p:pos(e)})).filter(a=>Math.hypot(a.p.x-x,a.p.y-y)<a.p.r+15).sort((a,b)=>Math.hypot(a.p.x-x,a.p.y-y)-Math.hypot(b.p.x-x,b.p.y-y));if(candidates.length)shoot(candidates[0].e.id)});
function rr(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function circ(c,x,y,r,f,stroke){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function poly(c,pts,f,stroke){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function wheel(c,x,y,r,light='#79e3ff'){circ(c,x+1,y+3,r,'#051322');circ(c,x,y,r,'#10283e',light);circ(c,x,y,r*.53,'#406780');circ(c,x,y,r*.23,'#a8f9ff')}
function sprite(c,t,x,y,r,frozen){c.save();c.translate(x,y);c.scale(r/32,r/32);const cyan=frozen?'#dcfbff':'#64dcff',line=frozen?'#d2faff':'#8af5ff',fill=frozen?'#266ca5':'#1b6883',dark='#0d2c45';c.lineWidth=1.5;c.lineJoin='round';c.shadowColor=cyan;c.shadowBlur=frozen?16:5;
 // Cast a holographic platform under each target.
 c.beginPath();c.ellipse(0,23,29,6,0,0,Math.PI*2);c.strokeStyle=cyan+'aa';c.stroke();c.fillStyle=cyan+'18';c.fill();c.shadowBlur=0;
 if(t===0){rr(c,-13,-22,26,20,6,fill,line);rr(c,-9,-17,18,8,3,dark,line);circ(c,-5,-13,2,cyan);circ(c,5,-13,2,cyan);rr(c,-12,0,24,16,5,fill,line);rr(c,-19,1,6,13,3,fill,line);rr(c,13,1,6,13,3,fill,line);rr(c,-10,14,8,10,2,fill,line);rr(c,2,14,8,10,2,fill,line);circ(c,0,7,3,cyan)}
 else if(t===1){c.save();c.rotate(-.24);circ(c,0,0,22,'#142536',line);circ(c,0,0,13,'#071220','#419abb');circ(c,0,0,6,'#0f3050');for(let i=0;i<12;i++){c.rotate(Math.PI/6);rr(c,-3,-22,6,5,1,'#3f6c85')}c.restore()}
 else if(t===2||t===6){wheel(c,-20,12,12);wheel(c,20,12,12);c.strokeStyle=line;c.lineWidth=3;c.beginPath();c.moveTo(-20,12);c.lineTo(-7,-8);c.lineTo(3,10);c.lineTo(-20,12);c.moveTo(3,10);c.lineTo(14,-8);c.lineTo(-7,-8);c.moveTo(14,-8);c.lineTo(20,12);c.moveTo(14,-8);c.lineTo(9,-18);c.lineTo(19,-18);c.stroke();rr(c,-14,-11,14,4,2,'#e3f6ff');if(t===6){poly(c,[[-14,-7],[-3,-13],[13,-10],[8,4],[-10,8]],fill,line);rr(c,-6,3,12,9,3,dark,line)}}
 else if(t===8){poly(c,[[-22,19],[-11,-23],[11,-23],[22,19]],'#263b55',line);c.strokeStyle='#f1e98a';c.lineWidth=3;c.setLineDash([5,6]);c.beginPath();c.moveTo(0,-20);c.lineTo(0,17);c.stroke();c.setLineDash([]);poly(c,[[-22,19],[-19,23],[22,23],[22,19]],'#07516c',line)}
 else {let truck=t===7,bus=t===5,pick=t===4;if(bus||truck){rr(c,-31,-16,truck?37:60,33,5,fill,line);if(truck){rr(c,5,-9,24,26,4,'#bc6952',line);rr(c,11,-5,14,10,2,'#96f2ff')}else for(let j=0;j<4;j++)rr(c,-26+j*13,-11,10,12,2,'#8bdcf5','#c5fbff')}
 else{poly(c,[[-30,5],[-23,-5],[-16,-5],[-9,-17],[9,-17],[20,-5],[30,-1],[30,14],[-30,14]],pick?'#b98d40':fill,line);poly(c,[[-10,-13],[8,-13],[15,-5],[-16,-5]],'#99e5f4',line);if(pick)rr(c,-27,-4,14,5,1,dark,line);rr(c,-30,7,6,4,1,'#f7d273');rr(c,24,4,6,5,1,'#a0f5ff')}
 wheel(c,-20,15,8);wheel(c,19,15,8);if(truck)wheel(c,-7,15,8);}
 if(frozen){c.strokeStyle='#bff8ff';c.lineWidth=2;poly(c,[[-29,5],[-20,-26],[10,-30],[30,-5],[20,24],[-13,30]],'#8de3ff30','#c4fcff');for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(a)*27,Math.cos(a)*27);c.stroke()}}c.restore()}
function background(c){if(stream&&game.classList.contains('camera-on'))return;c.save();let center=W*.5,horizon=H*.35;c.strokeStyle='#45c5ee25';c.lineWidth=1;for(let i=-8;i<=8;i++){c.beginPath();c.moveTo(center+i*8,horizon);c.lineTo(center+i*W*.25,H);c.stroke()}for(let i=0;i<8;i++){const y=horizon+(H-horizon)*(i/7)**2;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}for(let i=0;i<13;i++){let x=i*W/12,w=W/17,h=20+(i*37%57);c.fillStyle='#05152586';c.fillRect(x,horizon-h,w,h);for(let j=0;j<3;j++){c.fillStyle='#71e1ff24';c.fillRect(x+5,horizon-h+6+j*11,3,5)}}c.restore()}
function draw3DEnemy(c,t,x,y,r,frozen){
 const img=enemyArt[t];
 if(!img?.complete||!img.naturalWidth){sprite(c,t,x,y,r,frozen);return}
 c.save();c.translate(x,y);
 const glow=frozen?'#bbf5ff':'#54dcff';
 const platform=c.createRadialGradient(0,r*.76,r*.04,0,r*.76,r*1.04);
 platform.addColorStop(0,glow+'5c');platform.addColorStop(1,glow+'00');
 c.fillStyle=platform;c.beginPath();c.ellipse(0,r*.77,r*1.08,r*.29,0,0,Math.PI*2);c.fill();
 c.lineWidth=1.4;c.strokeStyle=glow+'ad';c.shadowColor=glow;c.shadowBlur=9;
 c.beginPath();c.ellipse(0,r*.78,r*.96,r*.22,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;
 const scale=Math.min(r*2.05/img.naturalWidth,r*1.9/img.naturalHeight);
 const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
 if(frozen)c.filter='saturate(0.67) brightness(1.18)';
 c.drawImage(img,-w/2,-h/2,w,h);c.filter='none';
 if(frozen){
  const ice=c.createLinearGradient(-r,-r,r,r);ice.addColorStop(0,'#e4fdff54');ice.addColorStop(.5,'#70d9ff18');ice.addColorStop(1,'#27b9fc73');
  c.shadowColor='#a0f4ff';c.shadowBlur=13;c.lineWidth=1.5;
  poly(c,[[-r*.96,r*.36],[-r*.71,-r*.83],[r*.04,-r*1.09],[r*.83,-r*.76],[r*1.03,r*.40],[r*.59,r*.98],[-r*.65,r*.91]],ice,'#ccf9ff');
  c.shadowBlur=0;c.strokeStyle='#d5faffaa';c.beginPath();c.moveTo(-r*.71,-r*.83);c.lineTo(-r*.24,-r*.29);c.lineTo(-r*.96,r*.36);c.moveTo(r*.04,-r*1.09);c.lineTo(r*.32,-r*.31);c.lineTo(r*.83,-r*.76);c.moveTo(r*.32,-r*.31);c.lineTo(r*1.03,r*.40);c.lineTo(r*.59,r*.98);c.stroke();
  c.fillStyle='#ecfdff';c.font='bold '+Math.max(12,r*.42)+'px system-ui';c.textAlign='center';c.fillText('❄',r*.78,-r*.66);
 }
 c.restore();
}
function drawEnemy(e){const {x,y,r}=pos(e),f=e.freezeUntil>s.time;const bob=f?0:Math.sin(s.time*3+e.id)*2;draw3DEnemy(ctx,e.type,x,y+bob,r,f);const bar=r*1.5,top=y-r-12;ctx.save();ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#f2ffff';ctx.shadowColor='#000';ctx.shadowBlur=5;ctx.fillText(TYPES[e.type].name+' · '+e.hp+'/'+e.max,x,top-4);ctx.shadowBlur=0;rr(ctx,x-bar/2,top,bar,5,3,'#071527','#325c75');rr(ctx,x-bar/2+1,top+1,Math.max(1,(bar-2)*e.hp/e.max),3,2,f?'#82eaff':'#55e9ad');if(f){ctx.fillStyle='#e0fbff';ctx.fillText('❄ '+Math.ceil(e.freezeUntil-s.time)+'s',x,y+r+12)}ctx.restore()}
function drawBase(){bc.clearRect(0,0,BW,BH);
 if(dotHouse.complete&&dotHouse.naturalWidth){
  // Use the original Dot illustration directly, framing the house and its shield.
  const sx=dotHouse.naturalWidth*.414,sy=dotHouse.naturalHeight*.021,sw=dotHouse.naturalWidth-sx,sh=dotHouse.naturalHeight*.955;
  const maxW=BW*.55,maxH=BH*.96,k=Math.min(maxW/sw,maxH/sh),w=sw*k,h=sh*k;
  const x=BW*.74-w/2,y=(BH-h)/2;
  bc.save();bc.shadowColor='#4be9ff99';bc.shadowBlur=14;
  rr(bc,x,y,w,h,11,'#0a253a','#48d9f9');bc.shadowBlur=0;
  bc.beginPath();bc.roundRect(x,y,w,h,11);bc.clip();
  bc.drawImage(dotHouse,sx,sy,sw,sh,x,y,w,h);
  if(baseFlash>.01){bc.fillStyle='#ff654e55';bc.fillRect(x,y,w,h);bc.strokeStyle='#ff7859';bc.lineWidth=5;bc.strokeRect(x+2,y+2,w-4,h-4);}
  bc.restore();return;
 }
const x=BW*.74,y=BH*.57,r=Math.min(BH*.43,BW*.22);bc.save();bc.translate(x,y);bc.scale(r/60,r/60);bc.lineWidth=1.5;
 const glow=bc.createRadialGradient(0,0,8,0,0,75);glow.addColorStop(0,'#2de7ff33');glow.addColorStop(1,'#10b3fa00');circ(bc,0,0,75,glow);
 bc.beginPath();bc.ellipse(0,45,62,13,0,0,Math.PI*2);bc.fillStyle='#0d567a';bc.fill();bc.strokeStyle='#6ed6ff';bc.stroke();
 poly(bc,[[-40,-5],[26,-5],[26,45],[-40,45]],'#adccdc','#6bfbff');poly(bc,[[26,-5],[48,-20],[48,29],[26,45]],'#608da8','#6bfbff');
 poly(bc,[[-49,-6],[-9,-42],[34,-6]],'#ed8a46','#ffd88a');poly(bc,[[-9,-42],[12,-56],[59,-21],[34,-6]],'#ac5537','#f5b17b');poly(bc,[[34,-6],[59,-21],[48,-20],[26,-5]],'#783b31');
 rr(bc,-15,12,18,33,3,'#26536e','#99e7ff');rr(bc,-34,5,14,17,2,'#83f3ff','#e7fbff');rr(bc,8,5,13,17,2,'#83f3ff','#e7fbff');rr(bc,31,1,11,15,2,'#6ee8ff','#d8ffff');
 bc.beginPath();bc.ellipse(0,14,72,66,0,Math.PI,Math.PI*2);bc.lineTo(72,45);bc.quadraticCurveTo(0,69,-72,45);bc.closePath();bc.fillStyle=baseFlash>.01?'#ff704d4a':'#32dbff16';bc.fill();bc.strokeStyle=baseFlash>.01?'#ff997a':'#65e5ff';bc.lineWidth=2;bc.shadowColor=bc.strokeStyle;bc.shadowBlur=12;bc.stroke();bc.shadowBlur=0;
 for(let i=0;i<5;i++){bc.beginPath();bc.ellipse(0,12,72,66,0,Math.PI+(i*.038),Math.PI*2-i*.038);bc.strokeStyle='#9afaff0c';bc.stroke()}bc.restore()}
function drawEffects(dt){for(const f of fx){f.life+=dt;let p=Math.min(f.life/f.duration,1),a=1-p;ctx.save();ctx.globalAlpha=a;const coord=pos(f);const x=coord.x,y=coord.y;let col=f.weapon!=null?WEAPONS[f.weapon].color:f.kind==='freeze'?'#8beeff':'#8affd4';ctx.strokeStyle=col;ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=12;if(f.kind==='shot'){const px=W*.5+(x-W*.5)*Math.min(p*2,1),py=H+(y-H)*Math.min(p*2,1);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+(W*.5-x)*.13,py+(H-y)*.13);ctx.stroke();ctx.font='22px system-ui';ctx.textAlign='center';ctx.fillText(AMMO[f.ammo].icon,px,py);if(p>.4){ctx.beginPath();ctx.arc(x,y,10+p*27,0,Math.PI*2);ctx.stroke()}}else if(f.kind==='hit'){ctx.font='900 20px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff0be';ctx.fillText('−'+f.n,x,y-15-p*26)}else{ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,8+p*42,0,Math.PI*2);ctx.stroke();for(let j=0;j<8;j++){let an=j*Math.PI/4;circ(ctx,x+Math.cos(an)*p*52,y+Math.sin(an)*p*52,2,col)}}ctx.restore()}fx=fx.filter(f=>f.life<f.duration)}
function frame(now){const dt=Math.min(.1,(now-last)/1000||0);last=now;dimensions();if(running&&!paused&&!s.ended){tick(s,dt);for(const ev of s.events.splice(0)){if(ev.kind==='base'){baseFlash=.6;msg('Escudo atingido!')}else fx.push({...ev,life:0,duration:ev.kind==='shot'?.48:.8})}if(now-beat>150){updateHud();beat=now}if(s.ended){running=false;msg('Fim da missão · '+s.score+' pontos');$('targetHint').textContent='A base perdeu o escudo. Toque em ↻ para tentar novamente.'}}ctx.clearRect(0,0,W,H);background(ctx);s.enemies.forEach(drawEnemy);drawEffects(paused?0:dt);baseFlash=Math.max(0,baseFlash-dt);drawBase();requestAnimationFrame(frame)}
updateHud();requestAnimationFrame(frame)
