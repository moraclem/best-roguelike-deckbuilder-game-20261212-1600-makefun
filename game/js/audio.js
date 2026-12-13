// audio.js — tiny WebAudio bleeps, no audio files needed.
let audioCtx = null;
function beep(freq,dur,type){
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type||"sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur||0.15));
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + (dur||0.15));
  }catch(e){}
}
function sfx(name){
  if(name==="play") beep(660,0.12,"triangle");
  else if(name==="hit") beep(180,0.18,"square");
  else if(name==="block") beep(420,0.12,"sine");
  else if(name==="win"){ beep(523,0.15); setTimeout(()=>beep(784,0.2),140); }
  else if(name==="coin"){ beep(990,0.09,"triangle"); setTimeout(()=>beep(1320,0.12,"triangle"),80); }
  else beep(520,0.1);
}
