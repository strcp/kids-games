// Escolha e controle qualquer mascote, inclusive os amigos no cenário.
(function(){
  const world=document.getElementById('world'), main=document.getElementById('character'), friends=document.getElementById('friends'), menu=document.getElementById('menu'), picker=document.getElementById('pilotSelect');
  const allowed=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']),keys=new Set(),buttons=[...document.querySelectorAll('#movePad [data-key]')];
  let pet=main,active=false,drag=false,x=0,y=0,vy=0,previous=0,grounded=false,choices=[];
  const clamp=(n,min,max)=>Math.min(Math.max(n,min),Math.max(min,max));
  const floor=()=>Math.max(0,world.clientHeight*.69-pet.offsetHeight);
  function clear(){keys.clear();buttons.forEach(b=>b.classList.remove('held'))}
  function select(el){
    if(!el||!choices.includes(el))return;
    if(pet!==el){pet.classList.remove('controlled','control-target');clear();pet=el;active=false;drag=false}
    pet.classList.add('control-target');picker.value=String(choices.indexOf(pet));
  }
  function refresh(){
    choices=[main,...friends.querySelectorAll('img[data-mascot]')];
    if(!choices.includes(pet)){pet.classList.remove('controlled','control-target');pet=main;active=false;drag=false;clear()}
    picker.replaceChildren();
    for(const [i,el] of choices.entries()){const opt=document.createElement('option');opt.value=String(i);opt.textContent=el.dataset.mascot||el.title||'Mascote';picker.append(opt)}
    select(pet);
  }
  refresh();
  const observer=new MutationObserver(refresh);observer.observe(friends,{childList:true});observer.observe(main,{attributes:true,attributeFilter:['data-mascot']});
  picker.addEventListener('change',()=>{select(choices[Number(picker.value)]);picker.blur()});
  function start(){
    if(active)return;
    active=true;x=clamp(pet.offsetLeft,0,world.clientWidth-pet.offsetWidth);y=clamp(pet.offsetTop,0,floor());vy=0;grounded=y>=floor()-.5;
  }
  function press(k){
    if(drag||menu.classList.contains('open'))return;
    start();const first=!keys.has(k);keys.add(k);
    if(k==='ArrowUp'&&first&&grounded){vy=-Math.min(465,Math.sqrt(2*1300*Math.max(22,floor())));grounded=false}
    if(k==='ArrowDown'&&!grounded)vy=Math.max(vy,620);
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
    select(target);drag=true;active=false;clear();pet.classList.remove('controlled');
  },true);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,()=>{if(drag){drag=false;active=false}},true);
  function step(dt){
    if(!active||drag||menu.classList.contains('open'))return;
    const f=floor(),dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    x=clamp(x+dir*245*dt,0,world.clientWidth-pet.offsetWidth);
    if(keys.has('ArrowDown')&&!grounded)vy=Math.max(620,vy);
    vy+=1300*dt;y+=vy*dt;
    if(y>=f){y=f;vy=0;grounded=true}
    else if(y<=0){y=0;vy=Math.max(0,vy);grounded=false}
    else grounded=false;
    pet.style.left=x+'px';pet.style.top=y+'px';pet.classList.toggle('controlled',!!dir||!grounded);
  }
  function frame(now){const dt=Math.min(.035,(now-(previous||now))/1000);previous=now;step(dt);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
})();