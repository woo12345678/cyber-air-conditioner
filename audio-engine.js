(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.CyberACAudio=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function mixProfile(mode,fan){const speed=clamp(Number(fan)||1,1,5),turbo=mode==='turbo';return{fanGain:.035+speed*.012+(turbo?.025:0),airGain:.025+speed*.018+(turbo?.065:0),airHz:720+speed*145+(turbo?240:0),humHz:110+speed*7,humGain:mode==='fan'?.012:.026+(turbo?.014:0)};}
  function create(){let ctx,master,fanGain,airGain,humGain,airFilter,humOsc,started=false,enabled=false;
    const AC=()=>window.AudioContext||window.webkitAudioContext;
    function noiseBuffer(brown=false,duration=2){const length=Math.floor(ctx.sampleRate*duration),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);let last=0;for(let i=0;i<length;i++){const white=Math.random()*2-1;if(brown){last=(last+.025*white)/1.025;data[i]=last*3.5}else data[i]=white;}return buffer;}
    function source(buffer){const s=ctx.createBufferSource();s.buffer=buffer;s.loop=true;return s;}
    function boot(){if(started)return;master=ctx.createGain();master.gain.value=.62;master.connect(ctx.destination);
      const fan=source(noiseBuffer(true)),fanFilter=ctx.createBiquadFilter();fanFilter.type='lowpass';fanFilter.frequency.value=920;fanGain=ctx.createGain();fanGain.gain.value=0;fan.connect(fanFilter).connect(fanGain).connect(master);fan.start();
      const air=source(noiseBuffer(false)),airFilterNode=ctx.createBiquadFilter();airFilterNode.type='bandpass';airFilterNode.Q.value=.55;airFilterNode.frequency.value=1000;airFilter=airFilterNode;airGain=ctx.createGain();airGain.gain.value=0;air.connect(airFilter).connect(airGain).connect(master);air.start();
      humOsc=ctx.createOscillator();humOsc.type='triangle';humOsc.frequency.value=120;humGain=ctx.createGain();humGain.gain.value=0;humOsc.connect(humGain).connect(master);humOsc.start();started=true;}
    async function setEnabled(on){if(!on){enabled=false;if(master&&ctx)master.gain.setTargetAtTime(0,ctx.currentTime,.04);return false;}if(!ctx)ctx=new (AC())();boot();await ctx.resume();enabled=true;master.gain.setTargetAtTime(.62,ctx.currentTime,.025);beep(660,.07);setTimeout(()=>beep(880,.06),75);return true;}
    function update({powered,mode='cool',fan=3}){if(!ctx||!started)return;const m=mixProfile(mode,fan),on=enabled&&powered,t=ctx.currentTime;fanGain.gain.setTargetAtTime(on?m.fanGain:0,t,.12);airGain.gain.setTargetAtTime(on?m.airGain:0,t,.09);humGain.gain.setTargetAtTime(on?m.humGain:0,t,.16);airFilter.frequency.setTargetAtTime(m.airHz,t,.1);humOsc.frequency.setTargetAtTime(m.humHz,t,.1);}
    function beep(freq=520,duration=.055){if(!ctx||!enabled)return;const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.075,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain).connect(master);osc.start(now);osc.stop(now+duration);}
    function crack(power=.7){if(!ctx||!enabled)return;const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),now=ctx.currentTime;src.buffer=noiseBuffer(false,.18);filter.type='highpass';filter.frequency.value=900;gain.gain.setValueAtTime(.12*power,now);gain.gain.exponentialRampToValueAtTime(.001,now+.16);src.connect(filter).connect(gain).connect(master);src.start(now);}
    return{setEnabled,update,beep,crack,isEnabled:()=>enabled,getContext:()=>ctx};
  }
  return{mixProfile,create};
});
