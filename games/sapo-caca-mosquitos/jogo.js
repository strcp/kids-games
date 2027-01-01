'use strict';
const $=id=>document.getElementById(id),cv=$('game'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const costumes=['Sapo','Camaleão','Rã de olhos vermelhos'];const keys=new Set(),GOAL=12,BOSS_HP=5,REACH=205,F=440,END=2940,SURFACE=F+10;
const gaps=[[520,600],[1040,1130],[1600,1690],[2050,2140]];
const platforms=[{x:345,w:145,y:353},{x:790,w:150,y:346},{x:1210,w:150,y:345},{x:1715,w:160,y:340},{x:2230,w:150,y:350}];
const bugSpots=[[180,409],[310,407],[430,320],[650,410],[770,406],[865,316],[985,407],[1170,408],[1290,312],[1440,410],[1540,408],[1805,309],[1920,408],[2010,409],[2180,409],[2300,320],[2420,409],[2510,409]];
let frog,mosquitoes,boss,tongue,clock,score,eaten,life,invuln,paused,ended,last,particles,cam,checkpoint,secretDiscovered;
function say(s){$('status').textContent=s}
function ui(){$('count').textContent=Math.min(eaten,GOAL)+'/'+GOAL;$('life').textContent=life;$('boss').textContent=boss?boss.hp+'/'+BOSS_HP:eaten>=GOAL?'Pronta':'—';$('score').textContent=score;$('costumeName').textContent=costumes[frog.form]}
function reset(){frog={x:65,y:F,vy:0,dx:1,ground:true,swimming:false,form:0,inTunnel:false};mosquitoes=bugSpots.map(([x,y],i)=>({x,y,bx:x,by:y,phase:i*.72}));boss=null;tongue=null;clock=0;score=0;eaten=0;life=3;invuln=0;paused=false;ended=false;last=0;particles=[];cam=0;checkpoint=65;secretDiscovered=false;keys.clear();$('overlay').hidden=true;$('pause').textContent='⏸';say('Pule pelos caminhos, coma 12 mosquitos e encontre a chefona!');ui()}
function jump(){if(paused||ended)return;if(frog.swimming){if(!frog.inTunnel||!onFloor(frog.x))frog.y=Math.max(SURFACE+20,frog.y-16);return}if(!frog.ground)return;frog.vy=-650;frog.ground=false}
function nextCostume(){if(paused||ended)return;frog.form=(frog.form+1)%costumes.length;ui();say('✨ Próxima fantasia: '+costumes[frog.form]+'!');}
function launch(){if(paused||ended||tongue)return;tongue={age:0,dx:frog.dx,hitBoss:false}}
function end(win){ended=true;keys.clear();$('overlay').hidden=false;$('overTitle').textContent=win?'🏆 Lago salvo!':'Tenta de novo!';$('overText').textContent=win?'Você derrotou a Mosca Chefona! Pontos: '+score:'Você perdeu as três vidas. Pontos: '+score;say(win?'Missão cumprida!':'Recomece para tentar outra vez.');if(win)$('boss').textContent='0/'+BOSS_HP}
function hurt(fall=false){if(ended||(!fall&&invuln>0))return;life--;invuln=1.6;ui();if(life<=0){end(false);return}if(fall){frog.x=checkpoint;frog.y=F;frog.vy=0;frog.ground=true;tongue=null;say('Cuidado com a água! Pule sobre os buracos.')}else say('Cuidado! O sapo perdeu uma vida.')}
function burst(x,y,color){for(let i=0;i<10;i++){const a=Math.random()*Math.PI*2,s=25+Math.random()*80;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,time:.45,color})}}
function summon(){boss={x:2780,y:F-58,hp:BOSS_HP,phase:0,dir:-1,charge:0,wait:2.5};say('🪰 A Mosca Chefona chegou! Acerte cinco vezes com a língua.');ui()}
function tongueLength(t){return REACH*Math.min(1,t.age/.10,Math.max(0,(.30-t.age)/.12))}
function mouth(){return {x:frog.x+(tongue?.dx||frog.dx)*22,y:frog.y-33}}
function hits(enemy,r){const m=mouth(),l=tongueLength(tongue),dx=enemy.x-m.x,dy=enemy.y-m.y,along=clamp(dx*tongue.dx,0,l);return Math.hypot(dx-tongue.dx*along,dy)<r}
function onFloor(x){return !gaps.some(([a,b])=>x>a&&x<b)}
function update(dt){if(paused||ended)return;clock+=dt;invuln=Math.max(0,invuln-dt);
 const dx=Number(keys.has('right'))-Number(keys.has('left'));if(dx){if(!tongue)frog.dx=dx;frog.x=clamp(frog.x+dx*(frog.swimming?150:245)*dt,32,END-32)}
 if(frog.swimming){
  const insidePassage=secretDiscovered&&frog.inTunnel&&frog.x>=gaps[0][0]&&frog.x<=gaps[1][1]&&onFloor(frog.x);
  if(insidePassage){frog.y=H-9;frog.vy=0;frog.ground=false}
  else if(onFloor(frog.x)){frog.swimming=false;frog.inTunnel=false;frog.y=F;frog.vy=0;frog.ground=true;say('Saiu da água!')}
  else{const dy=Number(keys.has('down'))-Number(keys.has('up'));frog.y=clamp(frog.y+(dy?dy*115:(frog.inTunnel?0:(SURFACE+30-frog.y)*1.8))*dt,SURFACE+20,H-9);frog.vy=0;frog.ground=false;
    const entrance=gaps.slice(0,2).some(([a,b])=>frog.x>a&&frog.x<b);
    if(entrance&&keys.has('down')&&frog.y>=H-21){frog.inTunnel=true;frog.y=H-9;if(!secretDiscovered){secretDiscovered=true;burst(frog.x,H-20,'#ffe18c');say('✨ Passagem secreta encontrada! Nade para os lados no fundo.');}}
    if(frog.y<H-37)frog.inTunnel=false;
  }
 }else{
  const old=frog.y;if(keys.has('down')&&!frog.ground)frog.vy=Math.max(frog.vy,700);frog.vy+=1480*dt;frog.y+=frog.vy*dt;frog.ground=false;
  if(frog.vy>=0){const surfaces=platforms.filter(p=>frog.x>p.x-10&&frog.x<p.x+p.w+10&&old<=p.y+4&&frog.y>=p.y).sort((a,b)=>a.y-b.y);if(surfaces.length){frog.y=surfaces[0].y;frog.vy=0;frog.ground=true}else if(onFloor(frog.x)&&frog.y>=F){frog.y=F;frog.vy=0;frog.ground=true}}
  if(!onFloor(frog.x)&&frog.y>=SURFACE+10){frog.swimming=true;frog.y=clamp(frog.y,SURFACE+20,H-9);frog.vy=0;frog.ground=false;burst(frog.x,SURFACE,'#abf5ef');say('💦 O sapo está nadando! ↑ para subir, ↓ para mergulhar e ← → para nadar.')}
 }
 if(frog.ground&&frog.y===F&&frog.x>2145)checkpoint=2160;
 for(const m of mosquitoes){m.phase+=dt;m.x=m.bx+Math.sin(m.phase*2)*18;m.y=m.by+Math.cos(m.phase*2.3)*9}
 if(tongue){tongue.age+=dt;for(let i=mosquitoes.length-1;i>=0;i--){const m=mosquitoes[i];if(hits(m,25)){burst(m.x,m.y,'#ffdb79');mosquitoes.splice(i,1);score+=10;eaten++;ui();say(eaten>=GOAL?'Mosquitos suficientes! Vá até a chefona no final.':'Ñac! Mosquito comido!')}}
  if(boss&&hits(boss,48)&&!tongue.hitBoss){tongue.hitBoss=true;boss.hp--;score+=50;burst(boss.x,boss.y,'#ff9bb6');ui();if(boss.hp===0){boss=null;score+=150;ui();end(true);return}boss.charge=0;boss.wait=1.3;say('Boa! Faltam '+boss.hp+' acertos na chefona.')}
  if(tongue.age>=.30)tongue=null;
 }
 if(!boss&&eaten>=GOAL&&frog.x>=2490)summon();
 for(const m of mosquitoes){if(Math.hypot(m.x-frog.x,m.y-(frog.y-28))<25)hurt()}
 if(boss){boss.phase+=dt;boss.wait-=dt;if(boss.charge>0){boss.charge-=dt;boss.x+=boss.dir*250*dt}else if(boss.wait<=0){boss.dir=frog.x<boss.x?-1:1;boss.charge=.72;boss.wait=3.1;say('⚠️ A chefona vai atacar! Pule para desviar!')}else boss.x+=Math.sin(boss.phase*1.6)*65*dt;boss.x=clamp(boss.x,2530,END-55);boss.y=F-59+Math.sin(boss.phase*2.3)*13;if(Math.hypot(boss.x-frog.x,boss.y-(frog.y-27))<59)hurt()}
 particles=particles.filter(p=>{p.time-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.time>0});cam=clamp(frog.x-W*.36,0,END-W);
}
function ellipse(x,y,rx,ry,color,rot=0){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);ctx.fill()}
function line(x1,y1,x2,y2,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function lily(x,y,r,angle){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ellipse(2,4,r,r*.71,'#21675b');ctx.fillStyle='#77b95e';ctx.beginPath();ctx.ellipse(0,0,r,r*.71,0,.35,Math.PI*2-.35);ctx.lineTo(0,0);ctx.closePath();ctx.fill();line(-r*.75,0,-r*.2,0,'#55944d',1.6);ctx.restore()}
const leaves=[[75,75,32,1],[150,210,40,2],[60,460,42,-.9],[210,495,28,0],[810,74,44,1],[842,265,29,1.6],[750,460,40,-.7],[400,48,25,.1],[530,500,30,2.3],[270,135,23,-1]];
function drawPond(){const grd=ctx.createLinearGradient(0,0,0,H);grd.addColorStop(0,'#a2e5e7');grd.addColorStop(.67,'#d1f4c1');grd.addColorStop(1,'#65b7aa');ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
 for(let i=0;i<13;i++){const x=((i*251-cam*.26)%1500+1500)%1500-270;ellipse(x+70,365,180,145,'#83bf8c');ellipse(x,391,147,105,'#72ab7a')}
 for(let i=0;i<8;i++){const x=((i*211-cam*.16)%1600+1600)%1600-120,y=60+(i%3)*25;ellipse(x,y,45,15,'#eefbed');ellipse(x+30,y-6,30,18,'#eefbed');ellipse(x-23,y+1,24,12,'#eefbed')}
 ctx.fillStyle='#409d9a';ctx.fillRect(0,SURFACE,W,H-SURFACE);for(let i=0;i<25;i++){const x=(i*83-cam*.7)%W;line(x,F+40+(i%3)*22,x+26,F+40+(i%3)*22,'#82d3c9',2)}
}
function ground(x,w){ctx.fillStyle='#896b46';ctx.fillRect(x,F,w,H-F);ctx.fillStyle='#568644';ctx.fillRect(x,F,w,10);ctx.fillStyle='#9ed06a';ctx.fillRect(x,F-3,w,8);for(let i=Math.ceil(x/45)*45;i<x+w;i+=45){ellipse(i,F+25,5,3,'#b49160');ellipse(i+13,F+64,4,3,'#715336');line(i,F-3,i+5,F-11,'#78b452',2)}}
function terrain(){let x=0;for(const [a,b] of gaps){ground(x,a-x);x=b}ground(x,END-x);for(const p of platforms){ctx.fillStyle='#6d563d';ctx.fillRect(p.x,p.y,p.w,22);ctx.fillStyle='#8c6e44';ctx.fillRect(p.x,p.y+8,p.w,12);ctx.fillStyle='#82bd5a';ctx.fillRect(p.x,p.y-4,p.w,9);ctx.fillStyle='#b3db76';ctx.fillRect(p.x+3,p.y-4,p.w-6,3)}ctx.fillStyle='#486b44';ctx.fillRect(2545,F-87,6,87);ctx.fillStyle='#f6e693';ctx.fillRect(2495,F-104,110,38);ctx.fillStyle='#395542';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('CHEFONA →',2550,F-81);}
// Sprites originais enviados pelo diretor, recortados em tempo de jogo.
const frogArt={},frogSheet=new Image();
function cropFrog(sx,sy,w,h,sheet=frogSheet,maxDark=88,maxNeutral=31){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(sheet,sx,sy,w,h,0,0,w,h);
 const im=g.getImageData(0,0,w,h),d=im.data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let read=0,write=0;
 function visit(x,y){if(x<0||x>=w||y<0||y>=h)return;const i=y*w+x;if(seen[i])return;seen[i]=1;const p=i*4,max=Math.max(d[p],d[p+1],d[p+2]),min=Math.min(d[p],d[p+1],d[p+2]);if(max<maxDark&&max-min<maxNeutral){queue[write++]=i;d[p+3]=0}}
 for(let x=0;x<w;x++){visit(x,0);visit(x,h-1)}for(let y=0;y<h;y++){visit(0,y);visit(w-1,y)}while(read<write){const p=queue[read++],x=p%w,y=Math.floor(p/w);visit(x-1,y);visit(x+1,y);visit(x,y-1);visit(x,y+1)}g.putImageData(im,0,0);return c}
frogSheet.onload=()=>{frogArt.left=cropFrog(81,36,143,137);frogArt.right=cropFrog(380,36,142,138);frogArt.jump=cropFrog(34,224,244,150);frogArt.tongue=cropFrog(345,212,141,165)};
frogSheet.src='sapo-dot.webp';
let mosquitoArt=null;const mosquitoSheet=new Image();mosquitoSheet.onload=()=>{mosquitoArt=cropFrog(84,18,386,357,mosquitoSheet,57,15)};mosquitoSheet.src='mosquito-dot.webp';
let bossArt=null;const bossSheet=new Image();bossSheet.onload=()=>{bossArt=cropFrog(69,17,478,392,bossSheet,62,18)};bossSheet.src='mosca-chefona-dot.webp';
function drawFrog(){if(frog.form!==0){drawCostume();return}if(!frogArt.right){drawFallbackFrog();return}if(invuln>0&&Math.floor(clock*12)%2===0)return;const action=tongue?'tongue':frog.swimming||!frog.ground?'jump':frog.dx<0?'left':'right',im=frogArt[action]||frogArt.right,flip=(action==='jump'||action==='tongue')&&frog.dx<0;const h=action==='jump'?61:68,w=im.width*h/im.height;ctx.save();ctx.translate(frog.x,frog.y);ellipse(0,-1,28,5,'#365d4560');if(flip)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore()}
function drawCostume(){
 if(invuln>0&&Math.floor(clock*12)%2===0)return;
 ctx.save();ctx.translate(frog.x,frog.y);ellipse(0,-2,30,5,'#254e3a66');ctx.scale(frog.dx,1);
 const moving=frog.swimming||!frog.ground,wiggle=moving?Math.sin(clock*15)*4:0;
 if(frog.form===1){
  // Camaleão: cauda enrolada, olhos salientes e crista.
  ctx.strokeStyle='#285344';ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-12,-23);ctx.bezierCurveTo(-46,-19,-50,-47,-30,-48);ctx.bezierCurveTo(-13,-49,-12,-32,-26,-32);ctx.stroke();ctx.strokeStyle='#76ae44';ctx.lineWidth=5;ctx.stroke();
  ellipse(-4,-28,28,20,'#3c7434');ellipse(-5,-31,26,17,'#86bf47');ellipse(-6,-23,22,11,'#a6cd56');for(let i=0;i<5;i++)ellipse(-22+i*9,-36+Math.sin(i)*2,3,4,'#d5df62',-.4);
  ctx.fillStyle='#357545';ctx.beginPath();ctx.moveTo(7,-46);ctx.lineTo(17,-62);ctx.lineTo(27,-42);ctx.closePath();ctx.fill();ellipse(18,-37,20,15,'#5fa63f');ellipse(29,-31,11,8,'#9dd85a');ellipse(18,-42,10,11,'#397437');ellipse(19,-42,7,8,'#d5e369');ellipse(22,-42,3.7,5,'#263b2d');ellipse(23,-44,1.4,1.4,'white');line(25,-27,36,-29,'#315a36',2);
  line(-18,-18,-25,-8+wiggle,'#4b8539',7);line(-25,-8+wiggle,-34,-5+wiggle,'#71b044',5);line(10,-18,16,-8-wiggle,'#4b8539',7);line(16,-8-wiggle,28,-5-wiggle,'#71b044',5);
 }else{
  // Rã de olhos vermelhos: barriga clara, laterais azuis e dedos laranja.
  ellipse(-20,-13,18,12,'#2c7245');ellipse(-22,-16,17,10,'#69b945');ellipse(0,-25,26,22,'#317747');ellipse(-1,-27,25,19,'#8cdb49');ellipse(-3,-16,20,13,'#cbea8b');ellipse(-18,-24,4,12,'#357eb2',.25);ellipse(-10,-24,3,10,'#479acb',.25);
  ellipse(17,-35,19,17,'#63b94a');ellipse(20,-46,13,13,'#438e3a');ellipse(21,-46,10,10,'#e8443d');ellipse(24,-46,3,8,'#202d27');ellipse(25,-50,2,2,'#fff5bb');ellipse(29,-31,7,6,'#98e65a');line(17,-28,32,-30,'#326e3f',2);
  line(-21,-11,-36,-4+wiggle,'#69b945',7);line(12,-11,24,-4-wiggle,'#69b945',7);for(let i=0;i<3;i++){ellipse(-37+i*5,-3+wiggle,3.5,3,'#ff9d3c');ellipse(24+i*5,-3-wiggle,3.5,3,'#ff9d3c')}
 }ctx.restore();
}
function drawSecret(){if(!secretDiscovered)return;const a=gaps[0][1],b=gaps[1][0],top=F+24;ctx.fillStyle='#174d58';ctx.fillRect(a,top,b-a,H-top);ctx.fillStyle='#2c7f8a';ctx.fillRect(a,top+6,b-a,H-top-6);ctx.fillStyle='#58b9ba';ctx.fillRect(a,top+9,b-a,3);for(let x=a+20;x<b;x+=52){ellipse(x,H-7,6,3,'#25535a');ellipse(x+12,top+19,2,2,'#b3f9e8')}ctx.fillStyle='#d5f6de';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('PASSAGEM SECRETA', (a+b)/2,top+28)}
function drawFallbackFrog(){if(invuln>0&&Math.floor(clock*12)%2===0)return;ctx.save();ctx.translate(frog.x,frog.y);ctx.scale(frog.dx,1);ellipse(0,-2,29,6,'#365d4560');ellipse(-16,-9,18,11,'#4a943c');ellipse(-19,-18,16,12,'#6bbd49');ellipse(-3,-20,25,21,'#397c36');ellipse(0,-23,23,20,'#7ac955');ellipse(10,-14,16,10,'#c0e68a');ellipse(16,-32,16,16,'#69b84a');ellipse(16,-46,11,11,'#4c9b3b');ellipse(17,-47,8,8,'#f4ffd0');ellipse(20,-47,3,5,'#193c32');ellipse(21,-49,1.5,1.5,'white');ctx.strokeStyle='#3b7140';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(14,-28);ctx.quadraticCurveTo(24,-24,31,-29);ctx.stroke();ellipse(16,-3,15,5,'#529940');ctx.restore()}
function drawBug(m,big=false){if(big&&bossArt){const w=126,h=w*bossArt.height/bossArt.width;ctx.save();ctx.translate(m.x,m.y);if(m.dir>0)ctx.scale(-1,1);ctx.rotate(Math.sin(m.phase*2.6)*.045);ctx.drawImage(bossArt,-w/2,-h/2,w,h);ctx.restore();ctx.fillStyle='#263e40';ctx.fillRect(m.x-52,m.y-69,104,10);ctx.fillStyle='#ff8293';ctx.fillRect(m.x-50,m.y-67,100*m.hp/BOSS_HP,6);ctx.fillStyle='#fff9cc';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('MOSCA CHEFONA',m.x,m.y-76);return}if(!big&&mosquitoArt){const w=40,h=w*mosquitoArt.height/mosquitoArt.width;ctx.save();ctx.translate(m.x,m.y);ctx.rotate(Math.sin(m.phase*3)*.13);ctx.drawImage(mosquitoArt,-w/2,-h/2,w,h);ctx.restore();return}const r=big?40:12,wing=Math.sin(clock*24+m.phase)*.18;ctx.save();ctx.translate(m.x,m.y);ellipse(2,r*.4,r*1.05,r*.58,'#18554d55');ellipse(-r*.68,-r*.32,r*.7,r*.37,'#d9f5e9bb',-0.6+wing);ellipse(r*.68,-r*.32,r*.7,r*.37,'#d9f5e9bb',.6-wing);ellipse(0,r*.18,r*.47,r*.77,big?'#6b515b':'#53434a');ellipse(0,-r*.32,r*.63,r*.54,big?'#716c83':'#736655');ellipse(-r*.32,-r*.4,r*.27,r*.3,big?'#e75a79':'#f3b373');ellipse(r*.32,-r*.4,r*.27,r*.3,big?'#e75a79':'#f3b373');ellipse(-r*.33,-r*.43,r*.11,r*.12,'#2d3343');ellipse(r*.33,-r*.43,r*.11,r*.12,'#2d3343');for(let i=-1;i<=1;i++){line(-r*.35,r*.2+i*r*.24,-r*.85,r*.56+i*r*.26,'#51434a',big?3:1.5);line(r*.35,r*.2+i*r*.24,r*.85,r*.56+i*r*.26,'#51434a',big?3:1.5)}if(!big)line(0,-r*.55,0,-r*1.2,'#4c3b42',2);ctx.restore();if(big){ctx.fillStyle='#263e40';ctx.fillRect(m.x-47,m.y-59,94,9);ctx.fillStyle='#ff8293';ctx.fillRect(m.x-45,m.y-57,90*m.hp/BOSS_HP,5);ctx.fillStyle='#fff9cc';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('MOSCA CHEFONA',m.x,m.y-66)}}
function draw(){drawPond();ctx.save();ctx.translate(-cam,0);terrain();drawSecret();for(const m of mosquitoes)drawBug(m);if(boss){if(boss.charge>0)ellipse(boss.x,boss.y,58,58,'#ffb09355');drawBug(boss,true)}if(tongue){const m=mouth(),l=tongueLength(tongue),x=m.x+tongue.dx*l;line(m.x,m.y,x,m.y,'#9e4563',13);line(m.x,m.y,x,m.y,'#ff8caa',8);ellipse(x,m.y,9,9,'#ffc0c9')}drawFrog();if(frog.swimming){const gap=gaps.find(([a,b])=>frog.x>a&&frog.x<b);if(gap){ctx.fillStyle='#3cbcc344';ctx.fillRect(gap[0],SURFACE,gap[1]-gap[0],H-SURFACE);ctx.strokeStyle='#c1f7ee';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(frog.x,SURFACE+3,Math.min(24,(gap[1]-gap[0])/3),3,0,0,Math.PI*2);ctx.stroke();for(let i=0;i<3;i++){const y=clamp(frog.y-22-((clock*33+i*13)%45),SURFACE+3,H-5);ellipse(frog.x+(i-1)*11,y,2.5,2.5,'#d4ffefbb')}}}for(const p of particles)ellipse(p.x,p.y,3,3,p.color);ctx.restore();ctx.fillStyle='#2c6259b0';ctx.fillRect(15,14,160,11);ctx.fillStyle='#e0f7a5';ctx.fillRect(15,14,160*frog.x/END,11);if(paused){ctx.fillStyle='#173b38b5';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff7dd';ctx.font='bold 42px system-ui';ctx.textAlign='center';ctx.fillText('Pausado',W/2,H/2)}}
const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='c'){e.preventDefault();if(!e.repeat)nextCostume();return}const dir=map[e.key];if(dir||e.code==='Space'){e.preventDefault();if(dir){keys.add(dir);if(dir==='up'&&!e.repeat)jump()}if(e.code==='Space'&&!e.repeat)launch()}});document.addEventListener('keyup',e=>{if(map[e.key])keys.delete(map[e.key])});window.addEventListener('blur',()=>keys.clear());
for(const btn of document.querySelectorAll('[data-dir]')){const d=btn.dataset.dir;btn.addEventListener('pointerdown',e=>{e.preventDefault();try{btn.setPointerCapture(e.pointerId)}catch{}keys.add(d);if(d==='up')jump();btn.classList.add('held')});for(const ev of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(ev,()=>{keys.delete(d);btn.classList.remove('held')})}
$('tongue').onclick=launch;$('costume').onclick=nextCostume;$('pause').onclick=()=>{if(ended)return;paused=!paused;keys.clear();$('pause').textContent=paused?'▶':'⏸'};$('restart').onclick=$('again').onclick=reset;
function frame(now){const dt=Math.min(.035,(now-(last||now))/1000);last=now;update(dt);draw();requestAnimationFrame(frame)}reset();requestAnimationFrame(frame);
