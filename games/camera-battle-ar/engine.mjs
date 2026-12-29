export const TYPES=[
  {name:'Robô',hp:1},{name:'Pneu',hp:2},{name:'Bicicleta',hp:3},{name:'Carro',hp:4},{name:'Caminhonete',hp:5},{name:'Ônibus',hp:6},{name:'Moto',hp:7},{name:'Caminhão',hp:8},{name:'Estrada',hp:9}
];
export const WEAPONS=[
 {name:'Vela',color:'#ff7848',detail:'3 de dano'},
 {name:'Trovoada',color:'#f9d54c',detail:'2 + 1 em área'},
 {name:'Frostbite',color:'#60e5ff',detail:'3 em 30 s'},
 {name:'Bazuca',color:'#639dff',detail:'1 de dano'}
];
export const AMMO=[{name:'Mísseis',icon:'🚀'},{name:'Bolas',icon:'🔵'},{name:'Bonecos',icon:'🧸'},{name:'Sacolas',icon:'🛍️'}];
export function initial(){return {enemies:[],shots:[4,4,4,4],ammo:[2,2,2,2],weapon:3,hp:100,score:0,defeated:0,time:0,spawnAt:0,spawned:0,wave:1,id:0,events:[],ended:false}}
export function spawn(s,type,x,y=.09){const e={id:++s.id,type,hp:TYPES[type].hp,max:TYPES[type].hp,x,y,freezeUntil:0,nextTick:0};s.enemies.push(e);return e}
export function reload(s,a){s.shots[s.weapon]=4;s.ammo[s.weapon]=a}
export function hit(s,e,n){if(!s.enemies.includes(e))return;e.hp-=n;s.events.push({kind:'hit',x:e.x,y:e.y,n,type:e.type});if(e.hp<=0){s.score+=e.max*10;s.defeated++;s.enemies=s.enemies.filter(t=>t!==e);s.events.push({kind:'pop',x:e.x,y:e.y});s.wave=1+Math.floor(s.defeated/9)}}
export function fire(s,id){if(s.ended||s.shots[s.weapon]<=0)return false;const e=s.enemies.find(e=>e.id===id);if(!e)return false;s.shots[s.weapon]--;s.events.push({kind:'shot',x:e.x,y:e.y,weapon:s.weapon,ammo:s.ammo[s.weapon]});switch(s.weapon){case 0:hit(s,e,3);break;case 1:for(const other of [...s.enemies])if(other!==e&&Math.hypot(other.x-e.x,other.y-e.y)<.25)hit(s,other,1);hit(s,e,2);break;case 2:if(e.freezeUntil<=s.time){e.freezeUntil=s.time+30;e.nextTick=s.time+10}s.events.push({kind:'freeze',x:e.x,y:e.y});break;case 3:hit(s,e,1)}return true}
export function tick(s,dt,random=Math.random){if(s.ended)return;s.time+=dt;for(const e of [...s.enemies]){while(e.nextTick>0&&e.nextTick<=s.time+1e-7&&e.nextTick<=e.freezeUntil+1e-7&&s.enemies.includes(e)){hit(s,e,1);e.nextTick+=10;if(e.nextTick>e.freezeUntil+1e-7)e.nextTick=0}
if(!s.enemies.includes(e))continue;if(s.time>=e.freezeUntil)e.y+=dt*(.033+s.wave*.003);if(e.y>.94){s.hp=Math.max(0,s.hp-e.max);s.enemies=s.enemies.filter(t=>t!==e);s.events.push({kind:'base',x:e.x,y:e.y})}}
if(s.hp<=0){s.ended=true;return}
if(s.time>=s.spawnAt&&s.enemies.length<10){const i=s.spawned++;const lane=i%5;spawn(s,i%9,.12+lane*.19+(random()-.5)*.034,.08);s.spawnAt=s.time+Math.max(1.2,3.1-s.wave*.18)}
}
