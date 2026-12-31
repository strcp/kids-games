/* Aperta-Pelúcia — módulo de interação para Mundo de Pelúcia.
   DOM: ApertaPelucia.attach(elemento, {onRelease})
   Canvas: ApertaPelucia.createController({onRelease}); setPressed(true/false),
   update(deltaEmSegundos), ler scaleX e scaleY e desenhar sprite com base fixa.
   Não depende de biblioteca externa e não altera a arte dos bichinhos. */
(function(global){
  'use strict';
  let audioCtx,windBuffer;
  // Um sopro de ar filtrado, sem apito nem notas musicais.
  function windPuff(){
    try{
      const Audio=global.AudioContext||global.webkitAudioContext;if(!Audio)return;
      audioCtx ||= new Audio();
      const play=()=>{
        if(audioCtx.state!=='running')return;
        const duration=.40,sampleRate=audioCtx.sampleRate;
        if(!windBuffer){
          windBuffer=audioCtx.createBuffer(1,Math.ceil(sampleRate*duration),sampleRate);
          const samples=windBuffer.getChannelData(0);let soft=0;
          for(let i=0;i<samples.length;i++){const white=Math.random()*2-1;soft=.84*soft+.16*white;samples[i]=soft*.9+white*.25;}
        }
        const t=audioCtx.currentTime,src=audioCtx.createBufferSource(),high=audioCtx.createBiquadFilter(),low=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();
        src.buffer=windBuffer;high.type='highpass';high.frequency.value=110;low.type='lowpass';low.frequency.setValueAtTime(2300,t);low.frequency.exponentialRampToValueAtTime(750,t+duration);low.Q.value=.3;
        gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.55,t+.055);gain.gain.exponentialRampToValueAtTime(.12,t+.20);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
        src.connect(high).connect(low).connect(gain).connect(audioCtx.destination);src.start(t);src.stop(t+duration);
        src.onended=()=>{src.disconnect();high.disconnect();low.disconnect();gain.disconnect()};
      };
      if(audioCtx.state==='running')play();else audioCtx.resume().then(play).catch(()=>{});
    }catch{}
  }
  function createController(options={}){
    let pressed=false,amount=0,velocity=0,count=0;
    const strength=Math.max(.12,Math.min(.55,options.strength??.32));
    return {
      get pressed(){return pressed},get count(){return count},
      get scaleX(){return 1+amount*.62},get scaleY(){return 1-amount},
      setPressed(value){
        value=Boolean(value);if(value===pressed)return;pressed=value;
        if(value){if(options.sound!==false)windPuff();options.onPress?.();}
        else{count++;options.onRelease?.(count);}
      },
      update(dt){let left=Math.max(0,Math.min(.1,Number(dt)||0));
        while(left>0){const step=Math.min(1/120,left),target=pressed?strength:0;velocity+=(target-amount)*240*step;velocity*=Math.exp(-15*step);amount+=velocity*step;left-=step;}
        if(Math.abs(amount)<.0001&&Math.abs(velocity)<.0001&&!pressed){amount=0;velocity=0}
      }
    };
  }
  function attach(element,options={}){
    if(!element)throw new Error('Escolhe o elemento do bichinho.');
    const c=createController(options),original={scale:element.style.scale,origin:element.style.transformOrigin,touch:element.style.touchAction},listeners=[];
    let last=0,frameId=0,active=true,pointer=null;
    element.style.transformOrigin='50% 85%';element.style.touchAction='none';
    function listen(target,event,fn){target.addEventListener(event,fn);listeners.push(()=>target.removeEventListener(event,fn));}
    function release(){pointer=null;c.setPressed(false)}
    listen(element,'pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse'||pointer!==null)return;pointer=e.pointerId;try{element.setPointerCapture(e.pointerId)}catch{};c.setPressed(true)});
    listen(element,'pointerup',e=>{if(e.pointerId===pointer)release()});listen(element,'pointercancel',release);listen(element,'lostpointercapture',release);
    listen(element,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)c.setPressed(true)}});
    listen(element,'keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release()}});
    listen(element,'blur',release);listen(global,'blur',release);
    function animate(now){if(!active)return;c.update(last?(now-last)/1000:0);last=now;element.style.scale=c.scaleX+' '+c.scaleY;frameId=requestAnimationFrame(animate);}
    frameId=requestAnimationFrame(animate);
    return {controller:c,destroy(){active=false;cancelAnimationFrame(frameId);listeners.forEach(fn=>fn());release();element.style.scale=original.scale;element.style.transformOrigin=original.origin;element.style.touchAction=original.touch}};
  }
  global.ApertaPelucia={attach,createController,windPuff,squeak:windPuff};
})(typeof window!=='undefined'?window:globalThis);
