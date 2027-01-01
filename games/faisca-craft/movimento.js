// Escolha e controle qualquer mascote, inclusive os amigos no cenário.
(function(){
  const world=document.getElementById('world'), main=document.getElementById('character'), friends=document.getElementById('friends'), menu=document.getElementById('menu'), picker=document.getElementById('pilotSelect');
  const allowed=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']),keys=new Set(),buttons=[...document.querySelectorAll('#movePad [data-key]')];
  let pet=main,active=false,drag=false,x=0,y=0,vy=0,previous=0,grounded=false,choices=[],digPulse=0,climbing=false,lastDig=null;
  const burrowed=new WeakSet(),terrain=document.getElementById('digLayer'),g=terrain.getContext('2d'),tracks=[];
  let width=0,height=0;
  function redraw(){g.clearRect(0,0,width,height);if(!width||!height)return;g.save();g.beginPath();g.rect(0,height*.55,width,height*.45);g.clip();g.lineCap='round';g.lineJoin='round';for(const t of tracks)drawTrack(t);g.restore()}
  function drawTrack(t){const x1=t[0]*width,y1=t[1]*height,x2=t[2]*width,y2=t[3]*height,r=t[4]*height;for(const [color,thick] of [['#956239',r*2+8],['#543722',r*2]]){g.strokeStyle=color;g.lineWidth=thick;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}}
  function resizeTerrain(){if(width===world.clientWidth&&height===world.clientHeight)return;width=world.clientWidth;height=world.clientHeight;terrain.width=width;terrain.height=height;redraw();lastDig=null}
  function carve(){resizeTerrain();const px=x+pet.offsetWidth/2,py=y+pet.offsetHeight/2,r=Math.max(pet.offsetWidth,pet.offsetHeight)*.53+5;if(!lastDig)lastDig=[px,py];if(Math.hypot(px-lastDig[0],py-lastDig[1])<3&&tracks.length)return;const t=[lastDig[0]/width,lastDig[1]/height,px/width,py/height,r/height];tracks.push(t);if(tracks.length>6000)tracks.shift();g.save();g.beginPath();g.rect(0,height*.55,width,height*.45);g.clip();g.lineCap='round';drawTrack(t);g.restore();lastDig=[px,py]}
  resizeTerrain();window.addEventListener('resize',resizeTerrain);
  const clamp=(n,min,max)=>Math.min(Math.max(n,min),Math.max(min,max));
  const floor=()=>Math.max(0,world.clientHeight*.59-pet.offsetHeight);
  function clear(){keys.clear();buttons.forEach(b=>b.classList.remove('held'))}
  function select(el){
    if(!el||!choices.includes(el))return;
    if(pet!==el){pet.classList.remove('controlled','control-target','digging');clear();pet=el;active=false;drag=false;lastDig=null;climbing=false;digPulse=0}
    pet.classList.add('control-target');picker.value=String(choices.indexOf(pet));
  }
  function refresh(){
    choices=[main,...friends.querySelectorAll('img[data-mascot]')];
    if(!choices.includes(pet)){pet.classList.remove('controlled','control-target');pet=main;active=false;drag=false;lastDig=null;climbing=false;digPulse=0;clear()}
    picker.replaceChildren();
    for(const [i,el] of choices.entries()){const opt=document.createElement('option');opt.value=String(i);opt.textContent=el.dataset.mascot||el.title||'Mascote';picker.append(opt)}
    select(pet);
  }
  refresh();
  const observer=new MutationObserver(refresh);observer.observe(friends,{childList:true});observer.observe(main,{attributes:true,attributeFilter:['data-mascot']});
  picker.addEventListener('change',()=>{select(choices[Number(picker.value)]);picker.blur()});
  function start(){
    if(active)return;
    active=true;x=clamp(pet.offsetLeft,0,world.clientWidth-pet.offsetWidth);y=clamp(pet.offsetTop,0,burrowed.has(pet)?world.clientHeight-pet.offsetHeight:floor());vy=0;grounded=y>=floor()-.5;lastDig=null;climbing=false;
  }
  function press(k){
    if(drag||menu.classList.contains('open'))return;
    start();const first=!keys.has(k);keys.add(k);
    if(k==='ArrowUp'&&first){if(y>floor()+.5){climbing=true;digPulse=0}else if(grounded){vy=-Math.min(465,Math.sqrt(2*1300*Math.max(22,floor())));grounded=false}}
    if(k==='ArrowDown'&&first){climbing=false;digPulse=.22;if(!grounded)vy=Math.max(vy,620);}
    pet.classList.remove('hop','react');
    buttons.forEach(b=>b.classList.toggle('held',keys.has(b.dataset.key)));
  }
  function release(k){keys.delete(k);buttons.forEach(b=>b.classList.toggle('held',keys.has(b.dataset.key)))}
  function textFocus(e){return e.target?.matches?.('input,textarea,select,[contenteditable="true"]')}
  document.addEventListener('keydown',e=>{if(!allowed.has(e.key)||textFocus(e)||menu.classList.contains('open'))return;e.preventDefault();press(e.key)});
  document.addEventListener('keyup',e=>{if(allowed.has(e.key))release(e.key)});
  window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
  for(const button of buttons){const k=button.dataset.key;button.addEventListener('pointerdown',e=>{e.preventDefault();try{button.setPointerCapture(e.pointerId)}catch{}press(k)});for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,()=>release(k))}
  world.addEventListener('pointerdown',e=>{
    const target=e.target;if(!choices.includes(target))return;
    select(target);drag=true;active=false;clear();lastDig=null;climbing=false;digPulse=0;burrowed.delete(pet);pet.classList.remove('controlled','digging');
  },true);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,()=>{if(drag){drag=false;active=false}},true);
  function step(dt){
    if(!active||drag||menu.classList.contains('open'))return;
    resizeTerrain();
    const f=floor(),bottom=Math.max(f,world.clientHeight-pet.offsetHeight),dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    const down=keys.has('ArrowDown')||digPulse>0;digPulse=Math.max(0,digPulse-dt);
    const under=y>f+.5;
    x=clamp(x+dir*(under?145:245)*dt,0,world.clientWidth-pet.offsetWidth);
    if(climbing&&under){y=Math.max(f,y-180*dt);vy=0;grounded=true;if(y<=f+.5){y=f;climbing=false;burrowed.delete(pet)}carve()}
    else if(under||(down&&grounded)){
      if(down)y=Math.min(bottom,Math.max(y,f)+125*dt);
      if(y>f+.5){burrowed.add(pet);grounded=true;vy=0;if(down||dir)carve()}
    }else{
      if(down&&!grounded)vy=Math.max(620,vy);
      vy+=1300*dt;y+=vy*dt;
      if(y>=f){y=f;vy=0;grounded=true}
      else if(y<=0){y=0;vy=Math.max(0,vy);grounded=false}
      else grounded=false;
      lastDig=null;burrowed.delete(pet);
    }
    pet.style.left=x+'px';pet.style.top=y+'px';pet.classList.toggle('digging',y>f+.5);pet.classList.toggle('controlled',!!dir||!grounded||down||climbing);
  }
  function frame(now){const dt=Math.min(.035,(now-(previous||now))/1000);previous=now;step(dt);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
})();