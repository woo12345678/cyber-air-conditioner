(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.CyberClimate=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const clampTarget=value=>clamp(Math.round(Number(value)||24),16,30);
  function modeProfile(mode,fan){
    const speed=clamp(Number(fan)||1,1,5);
    if(mode==='turbo')return{cooling:.15,humidity:.03,airflow:1.45};
    if(mode==='dry')return{cooling:.045,humidity:.09,airflow:.48+.08*speed};
    if(mode==='fan')return{cooling:0,humidity:0,airflow:.4+.12*speed};
    return{cooling:.025+.01*speed,humidity:.018,airflow:.42+.13*speed};
  }
  function stepClimate(state,system,dt){
    const step=clamp(Number(dt)||0,0,.1),ambient=32,profile=modeProfile(system.mode,system.fan),target=clampTarget(system.targetTemp);
    if(system.powered){
      if(profile.cooling>0)state.roomTemp+=(target-state.roomTemp)*profile.cooling*step;
      else state.roomTemp+=(ambient-state.roomTemp)*.006*step;
      const humidityTarget=system.mode==='dry'?36:system.mode==='fan'?55:46;
      state.humidity+=(humidityTarget-state.humidity)*profile.humidity*step;
      const freezing=target<=18&&state.roomTemp<23&&(system.mode==='cool'||system.mode==='turbo');
      state.frost=clamp((Number(state.frost)||0)+(freezing?.018:-.026)*step,0,1);
    }else{
      state.roomTemp+=(ambient-state.roomTemp)*.012*step;
      state.humidity+=(58-state.humidity)*.01*step;
      state.frost=clamp((Number(state.frost)||0)-.035*step,0,1);
    }
    state.roomTemp=clamp(state.roomTemp,12,38);state.humidity=clamp(state.humidity,20,90);
    state.comfort=Math.round(clamp(100-Math.abs(state.roomTemp-23)*9-Math.abs(state.humidity-48)*.55,0,100));
    return state;
  }
  return{clamp,clampTarget,modeProfile,stepClimate};
});
