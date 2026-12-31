'use strict';
const $=id=>document.getElementById(id),canvas=$('lane'),ctx=canvas.getContext('2d');
const W=420,H=700,LEFT=58,RIGHT=362,START=635,ORIGIN=210,PIN_R=17,BALL_R=23,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let round=1,total=0,attempt=0,pins=[],ball=null,phase='ready',aim=0,power=85,elapsed=0,history=[],startCount=0,flash=0,last=0,rackTime=0,rackOffset=0;
const colors=[0,105,195,275,55,145,230,315];
const pinSprite=new Image(),ballSprite=new Image();
pinSprite.src='pino.webp';ballSprite.src='bola.webp';
const sprites={};
function prepare(img,name){
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const p=c.getContext('2d',{willReadFrequently:true});p.drawImage(img,0,0);
  const data=p.getImageData(0,0,c.width,c.height),a=data.data,w=c.width,h=c.height,visited=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
  const add=i=>{if(i<0||i>=w*h||visited[i])return;visited[i]=1;const j=i*4;if(a[j]>230&&a[j+1]>230&&a[j+2]>230){a[j+3]=0;queue[tail++]=i;}};
  for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
  while(head<tail){const i=queue[head++],x=i%w; if(x>0)add(i-1);if(x<w-1)add(i+1);add(i-w);add(i+w)}
  let minX=w,minY=h,maxX=0,maxY=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
  p.putImageData(data,0,0);sprites[name]={c,x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1};
}
pinSprite.onload=()=>prepare(pinSprite,'pin');ballSprite.onload=()=>prepare(ballSprite,'ball');
function resetPins(){pins=[];rackTime=0;rackOffset=(round%2?1:-1)*(38+((round-1)%3)*8);for(let row=0;row<4;row++)for(let i=0;i<=row;i++){const homeX=ORIGIN+(i-row/2)*43;pins.push({homeX,x:homeX+rackOffset,y:218-row*43,vx:0,vy:0,angle:0,spin:0,down:false})}}
function moveRack(dt){if(phase!=='ready'||attempt!==0)return;rackTime+=dt;const shift=rackOffset+Math.sin(rackTime*1.15)*13;for(const p of pins)p.x=p.homeX+shift;}
function setRound(){resetPins();attempt=0;phase='ready';ball=null;aim=0;$('aim').value=0;startCount=0;elapsed=0;$('next').hidden=true;$('status').textContent='Rodada '+round+'! Acompanha os pinos em movimento e mira!';ui()}
function count(){return pins.filter(p=>p.down).length}
function ui(){$('round').textContent=round;$('pins').textContent=count()+'/10';$('score').textContent=total;$('aimText').textContent=aim===0?'Centro':Math.abs(aim)+'% '+(aim<0?'esq.':'dir.');$('powerText').textContent=power+'%';$('launch').disabled=phase!=='ready';$('launch').textContent=attempt===1&&phase==='ready'?'🎳 Segunda jogada':'🎳 Lançar bolinha';$('aim').disabled=$('power').disabled=phase!=='ready';document.querySelectorAll('[data-aim]').forEach(b=>b.disabled=phase!=='ready');$('next').hidden=phase!=='finished';$('ballPreview').style.filter='hue-rotate('+colors[(round-1)%colors.length]+'deg)';$('pinPreview').style.filter='hue-rotate('+colors[(round-1)*3%colors.length]+'deg)';}
function aimX(){return ORIGIN+aim/100*143}
function setAim(a){if(phase!=='ready')return;aim=Math.round(clamp(a,-100,100));$('aim').value=aim;ui()}
function launch(){if(phase!=='ready')return;attempt++;startCount=count();const vx=aimX()-ORIGIN,vy=218-START,mag=Math.hypot(vx,vy),speed=230+power*6.6;ball={x:ORIGIN,y:START,vx:vx/mag*speed,vy:vy/mag*speed,angle:0,active:true};phase='rolling';elapsed=0;$('status').textContent='A bolinha está rolando!' ;ui()}
function knock(p,vx,vy){if(!p.down){p.down=true;flash=.25;total++;ui()}p.vx+=vx;p.vy+=vy;p.spin+=(Math.random()-.5)*9;}
function advance(dt){
 if(phase!=='rolling')return;
 elapsed+=dt;flash=Math.max(0,flash-dt);
 if(ball.active){ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.angle+=Math.hypot(ball.vx,ball.vy)*dt*.025;
  if(ball.x<LEFT+8||ball.x>RIGHT-8||ball.y<-55){ball.active=false;}else for(const p of pins){
   const dx=p.x-ball.x,dy=p.y-ball.y,d=Math.hypot(dx,dy);
   if(d<BALL_R+PIN_R&&d>0.001){const nx=dx/d,ny=dy/d,rel=(ball.vx-p.vx)*nx+(ball.vy-p.vy)*ny;
    if(rel>0){const transfer=.30+power*.0037;knock(p,nx*rel*transfer,ny*rel*transfer);ball.vx-=nx*rel*.18;ball.vy-=ny*rel*.18;}
    const overlap=BALL_R+PIN_R-d;p.x+=nx*overlap*.6;p.y+=ny*overlap*.6;ball.x-=nx*overlap*.4;ball.y-=ny*overlap*.4;
   }
  }
 }
 for(const p of pins){if(!p.down)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;p.vx*=Math.exp(-2.8*dt);p.vy*=Math.exp(-2.8*dt);p.spin*=Math.exp(-2*dt)}
 for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){const a=pins[i],b=pins[j];if(!a.down&&!b.down)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=PIN_R*2||d<.001)continue;const nx=dx/d,ny=dy/d,rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rel>22){knock(a,-nx*rel*.68,-ny*rel*.68);knock(b,nx*rel*.68,ny*rel*.68);}const push=(PIN_R*2-d)*.51;if(a.down){a.x-=nx*push;a.y-=ny*push}if(b.down){b.x+=nx*push;b.y+=ny*push}}
 if(elapsed>4.2||(!ball.active&&elapsed>1.65&&pins.every(p=>!p.down||Math.hypot(p.vx,p.vy)<18)))finish();
}
function finish(){const n=count(),added=n-startCount;ball=null;if(n===10||attempt>=2){phase='finished';const label=n===10?(attempt===1?'STRIKE!':'SPARE!'):n+'/10 pinos';history.unshift({round,n,label});const div=document.createElement('div');div.innerHTML='<span>Rodada '+round+'</span><strong>'+label+'</strong>';$('history').prepend(div);$('status').textContent=n===10?(attempt===1?'🌟 STRIKE! Todos os dez pinos!':'✨ SPARE! Derrubaste todos!'):'Rodada concluída: '+n+' pinos!';}else{phase='ready';$('status').textContent='Derrubaste '+added+'! Restam '+(10-n)+' pinos para a segunda jogada.';}ui()}
function sprite(name,x,y,angle,down=false){
 const s=sprites[name],pin=name==='pin',h=pin?55:58,idx=(round-1)%colors.length,shape=round===1?1:[1,.84,1.15,.95,1.2,.9,1.08,.92][idx],w=(pin?34:58)*shape;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=down?.8:1;ctx.filter='hue-rotate('+colors[pin?(round-1)*3%colors.length:idx]+'deg)';
 if(s){ctx.drawImage(s.c,s.x,s.y,s.w,s.h,-w/2,-h/2,w,h);}else {ctx.fillStyle=pin?'#c93235':'#2ad98a';ctx.beginPath();ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#0d1520';ctx.fillRect(-9,-12,6,8);ctx.fillRect(4,-12,6,8);}
 ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#101b31';ctx.fillRect(0,0,W,H);ctx.fillStyle='#152844';ctx.fillRect(12,9,W-24,H-18);
 ctx.fillStyle='#304568';ctx.fillRect(32,18,356,H-36);ctx.fillStyle='#0b142b';ctx.fillRect(38,18,20,H-36);ctx.fillRect(362,18,20,H-36);
 const g=ctx.createLinearGradient(LEFT,0,RIGHT,0);g.addColorStop(0,'#aec8d6');g.addColorStop(.5,'#e5f1ef');g.addColorStop(1,'#aec8d6');ctx.fillStyle=g;ctx.fillRect(LEFT,18,RIGHT-LEFT,H-36);
 for(let x=LEFT+14;x<RIGHT;x+=14){ctx.strokeStyle='#7f9fa91f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,18);ctx.lineTo(x,H-18);ctx.stroke()}
 ctx.fillStyle='#203f59';ctx.fillRect(LEFT,18,RIGHT-LEFT,27);ctx.fillStyle='#7bf6dc';ctx.fillRect(LEFT,43,RIGHT-LEFT,3);
 ctx.fillStyle='#73b5bf66';ctx.beginPath();ctx.roundRect(LEFT+28,59,RIGHT-LEFT-56,194,16);ctx.fill();
 ctx.fillStyle='#344a62';for(let i=-3;i<=3;i++){let x=ORIGIN+i*34;ctx.beginPath();ctx.moveTo(x,398);ctx.lineTo(x-5,411);ctx.lineTo(x+5,411);ctx.closePath();ctx.fill()}
 ctx.fillStyle='#3bb2c1';ctx.fillRect(LEFT,584,RIGHT-LEFT,2);
 if(phase==='ready'){ctx.save();ctx.strokeStyle='#2b7c6c';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(ORIGIN,START-30);ctx.lineTo(aimX(),220);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#136d63';ctx.beginPath();ctx.arc(aimX(),225,5,0,Math.PI*2);ctx.fill();ctx.restore()}
 for(const p of pins.filter(p=>p.down)){if(p.x>25&&p.x<W-25&&p.y>15&&p.y<680)sprite('pin',p.x,p.y,p.angle+Math.PI/2,true)}
 for(const p of pins.filter(p=>!p.down)){ctx.fillStyle='#3453713d';ctx.beginPath();ctx.ellipse(p.x,p.y+24,18,5,0,0,Math.PI*2);ctx.fill();sprite('pin',p.x,p.y,p.angle)}
 if(phase==='ready'||(ball&&ball.active)){const b=ball||{x:ORIGIN,y:START,angle:0};ctx.fillStyle='#284c5740';ctx.beginPath();ctx.ellipse(b.x,b.y+25,27,6,0,0,Math.PI*2);ctx.fill();sprite('ball',b.x,b.y,b.angle)}
 if(flash>0){ctx.fillStyle='rgba(99,255,170,'+flash*.22+')';ctx.fillRect(LEFT,18,RIGHT-LEFT,H-36)}
}
$('aim').oninput=e=>setAim(+e.target.value);$('power').oninput=e=>{power=+e.target.value;ui()};$('launch').onclick=launch;$('next').onclick=()=>{round++;setRound()};$('reset').onclick=()=>{round=1;total=0;history=[];$('history').replaceChildren();setRound()};document.querySelectorAll('[data-aim]').forEach(b=>b.onclick=()=>setAim(+b.dataset.aim===0?0:aim+Number(b.dataset.aim)));
canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width;setAim((x-ORIGIN)/143*100)});
document.addEventListener('keydown',e=>{if(e.target.matches('input,button'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setAim(aim+(e.key==='ArrowLeft'?-5:5))}if(e.code==='Space'){e.preventDefault();launch()}});
function frame(t){const dt=Math.min(.06,(t-(last||t))/1000);last=t;moveRack(dt);for(let i=0;i<Math.ceil(dt*120);i++)advance(dt/Math.ceil(dt*120));draw();requestAnimationFrame(frame)}
setRound();requestAnimationFrame(frame);
