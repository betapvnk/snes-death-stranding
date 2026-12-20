/* Pure WebAudio 16-bit style synth: music, rain, sfx. Unlocked on first gesture.
   v22: custom exploration track (audio/explore.mp3) replaces the calm synth; fades out for the tense synth. */
(function(){
'use strict';
var ac=null,master,musG,sfxG,rainG,noiseBuf,muted=false,timer=null,nextT=0,step=0,mood="calm",ready=false;
var SND=window.SND={};
var CHORDS=[[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]];
var MOTIF=[76,0,74,0,72,0,71,0, 69,0,0,72,0,0,71,0, 67,0,69,0,72,0,0,0, 71,0,69,0,67,0,0,0];
function mtof(n){return 440*Math.pow(2,(n-69)/12);}
function env(g,t,a,d,v){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);}
function tone(f,dur,type,vol,dest,slide,when){
  if(!ac)return;var t=when||ac.currentTime;var o=ac.createOscillator(),g=ac.createGain();
  o.type=type||"square";o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+dur);
  env(g,t,0.005,dur,vol||0.1);o.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+dur+0.05);
}
function noise(dur,freq,vol,type,when,q){
  if(!ac)return;var t=when||ac.currentTime;var s=ac.createBufferSource();s.buffer=noiseBuf;
  var f=ac.createBiquadFilter();f.type=type||"lowpass";f.frequency.value=freq;if(q)f.Q.value=q;var g=ac.createGain();env(g,t,0.01,dur,vol||0.2);
  s.connect(f);f.connect(g);g.connect(sfxG);s.start(t);s.stop(t+dur+0.05);
}
function pad(chord,t,len){
  chord.slice(0,3).forEach(function(n,i){
    [0,0.07].forEach(function(det){
      var o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();
      o.type="sawtooth";o.frequency.value=mtof(n-12)*(1+det*0.01*(i+1));f.type="lowpass";f.frequency.value=520;
      g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.028,t+len*0.45);g.gain.linearRampToValueAtTime(0.0001,t+len);
      o.connect(f);f.connect(g);g.connect(musG);o.start(t);o.stop(t+len+0.1);
    });
  });
}
/* ---------- v22 custom exploration BGM ---------- */
var bgmEl=null,bgmSrc=null,bgmG=null,bgmFailed=false,bgmPauseT=null,BGM_VOL=0.55;
function bgmInit(){
  if(bgmEl||bgmFailed||typeof Audio==="undefined")return;
  try{
    bgmEl=new Audio();bgmEl.loop=true;bgmEl.preload="auto";bgmEl.playsInline=true;bgmEl.setAttribute("playsinline","");bgmEl.setAttribute("webkit-playsinline","");
    bgmEl.addEventListener("error",function(){bgmFailed=true;});
    bgmEl.muted=muted;bgmEl.src="audio/explore.mp3?v=22";
  }catch(e){bgmFailed=true;bgmEl=null;}
}
function bgmRoute(){
  if(!ac||!bgmEl||bgmSrc||bgmFailed)return;
  try{bgmSrc=ac.createMediaElementSource(bgmEl);bgmG=ac.createGain();bgmG.gain.value=0.0001;bgmSrc.connect(bgmG);bgmG.connect(master);}
  catch(e){bgmSrc=null;bgmG=null;}
}
function bgmPlay(){if(!bgmEl)return;try{var p=bgmEl.play();if(p&&p.catch)p.catch(function(){});}catch(e){}}
function bgmSync(inRamp,outRamp){
  if(!bgmEl||bgmFailed)return;
  bgmEl.muted=muted;
  var want=mood==="calm"&&!muted;
  if(bgmPauseT){clearTimeout(bgmPauseT);bgmPauseT=null;}
  if(want&&bgmEl.paused)bgmPlay();
  var tgt=want?BGM_VOL:0.0001,ramp=want?(inRamp||1.0):(outRamp||0.8);
  if(bgmG&&ac){
    var now=ac.currentTime,cur=bgmG.gain.value;
    try{bgmG.gain.cancelScheduledValues(now);}catch(e){}
    bgmG.gain.setValueAtTime(cur,now);bgmG.gain.linearRampToValueAtTime(tgt,now+ramp);
  }else{try{bgmEl.volume=want?BGM_VOL:0;}catch(e){}}
  if(!want&&mood!=="calm"){
    bgmPauseT=setTimeout(function(){bgmPauseT=null;if(mood!=="calm"&&bgmEl&&!bgmEl.paused){try{bgmEl.pause();}catch(e){}}},Math.round(ramp*1000)+120);
  }
}
function bgmActive(){return !!bgmEl&&!bgmFailed&&!bgmEl.error;}
function sched(){
  if(!ac||mood==="off")return;
  var custom=bgmActive();
  if(mood==="calm"&&custom)return; /* custom exploration track replaces the calm synth */
  var bpm=mood==="tense"?84:62,sd=60/bpm/2;
  while(nextT<ac.currentTime+0.35){
    var bar=Math.floor(step/8)%4,ch=CHORDS[bar],si=step%8;
    if(si===0){pad(ch,nextT,sd*8);tone(mtof(ch[0]-24),sd*7,"sine",0.16,musG,0,nextT);}
    var arp=[0,2,1,3,2,3,1,2][si];
    tone(mtof(ch[arp]+(mood==="tense"?0:12)),sd*1.6,"triangle",0.07,musG,0,nextT);
    var m=MOTIF[step%32];
    if(m&&mood==="calm")tone(mtof(m),sd*3,"square",0.032,musG,0,nextT);
    if(mood==="tense"&&si%4===0)tone(mtof(ch[0]-36),sd*3,"sawtooth",0.07,musG,0,nextT);
    nextT+=sd;step++;
  }
}
SND.unlock=function(){
  if(ac){if(ac.state==="suspended")ac.resume();if(bgmEl&&bgmEl.paused&&mood==="calm"&&!muted&&!bgmFailed)bgmPlay();return;}
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{ac=new AC();}catch(e){return;}
  master=ac.createGain();master.gain.value=muted?0:0.85;master.connect(ac.destination);
  musG=ac.createGain();musG.gain.value=0.9;musG.connect(master);
  sfxG=ac.createGain();sfxG.gain.value=0.9;sfxG.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);var d=noiseBuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  var rs=ac.createBufferSource();rs.buffer=noiseBuf;rs.loop=true;var hp=ac.createBiquadFilter();hp.type="highpass";hp.frequency.value=3200;
  rainG=ac.createGain();rainG.gain.value=0.0;rs.connect(hp);hp.connect(rainG);rainG.connect(master);rs.start();
  nextT=ac.currentTime+0.1;timer=setInterval(sched,120);ready=true;
  bgmInit();bgmRoute();bgmSync(1.2,0.8);
  if(SND._rain!=null)SND.rain(SND._rain);
};
SND.setMood=function(m){if(m===mood)return;mood=m;nextT=Math.max(nextT,ac?ac.currentTime+0.05:0);bgmSync(1.0,0.8);};
SND.rain=function(v){SND._rain=v;if(rainG)rainG.gain.linearRampToValueAtTime(0.05*v,ac.currentTime+0.4);};
SND.toggleMute=function(){muted=!muted;if(master)master.gain.value=muted?0:0.85;if(bgmEl){bgmEl.muted=muted;if(!muted&&mood==="calm"&&bgmEl.paused&&!bgmFailed)bgmPlay();}bgmSync(0.3,0.2);return muted;};
SND.isMuted=function(){return muted;};
SND.bgmState=function(){return {mood:mood,muted:muted,failed:bgmFailed,routed:!!bgmSrc,paused:bgmEl?bgmEl.paused:null,time:bgmEl?+bgmEl.currentTime.toFixed(2):null,dur:bgmEl&&isFinite(bgmEl.duration)?+bgmEl.duration.toFixed(2):null,ready:bgmEl?bgmEl.readyState:null,gain:bgmG?+bgmG.gain.value.toFixed(4):null,src:bgmEl?bgmEl.currentSrc:null,ctx:ac?ac.state:null};};
SND.ping=function(){if(!ac)return;var t=ac.currentTime;tone(1568,0.5,"sine",0.12,sfxG,1500,t);tone(2093,0.7,"sine",0.09,sfxG,2000,t+0.09);tone(1568,0.6,"sine",0.04,sfxG,1500,t+0.3);};
SND.pickup=function(){if(!ac)return;var t=ac.currentTime;tone(660,0.08,"square",0.08,sfxG,0,t);tone(990,0.12,"square",0.08,sfxG,0,t+0.07);};
SND.blip=function(p){tone(420+(p||0)*40,0.035,"square",0.035);};
SND.sel=function(){tone(880,0.06,"square",0.06);};
SND.heart=function(v){if(!ac)return;var t=ac.currentTime,a=0.28*(v==null?1:v);tone(58,0.18,"sine",a,sfxG,40,t);tone(52,0.2,"sine",a*0.8,sfxG,36,t+0.2);};
SND.rumble=function(d){noise(d||1.2,160,0.4,"lowpass");tone(40,d||1.2,"sine",0.25,sfxG,28);};
SND.boom=function(){if(!ac)return;noise(2.2,900,0.8,"lowpass");tone(90,1.8,"sine",0.5,sfxG,22);};
SND.gasp=function(){noise(0.35,1800,0.18,"bandpass",0,2);};
SND.alert=function(){tone(300,0.4,"sawtooth",0.1,sfxG,70);};
SND.stomp=function(){noise(0.25,300,0.45,"lowpass");tone(70,0.25,"sine",0.3,sfxG,35);};
SND.chime=function(){if(!ac)return;var t=ac.currentTime;[784,988,1175,1568].forEach(function(f,i){tone(f,0.5,"triangle",0.1,sfxG,0,t+i*0.09);tone(f*2,0.35,"sine",0.04,sfxG,0,t+i*0.09);});};
SND.tick=function(){tone(1900,0.025,"square",0.03);};
SND.surge=function(){tone(200,0.9,"sawtooth",0.1,sfxG,1400);noise(0.9,2400,0.15,"highpass");};
SND.shot=function(){if(!ac)return;noise(0.18,2600,0.6,"highpass");tone(140,0.12,"square",0.18,sfxG,50);};
SND.flatline=function(){if(!ac)return;tone(988,2.8,"square",0.05,sfxG,0);};
SND.ladder=function(){if(!ac)return;var t=ac.currentTime;[330,440,550].forEach(function(f,i){tone(f,0.09,"square",0.07,sfxG,0,t+i*0.06);});noise(0.2,1200,0.15,"bandpass",t+0.15,3);};
SND.levelup=function(){if(!ac)return;var t=ac.currentTime;[523,659,784,1047,1319].forEach(function(f,i){tone(f,0.22,"square",0.07,sfxG,0,t+i*0.1);});};
SND.link=function(){if(!ac)return;var t=ac.currentTime;[330,440,554,659].forEach(function(f,i){tone(f,0.5,"triangle",0.08,sfxG,0,t+i*0.35);});tone(1760,0.9,"sine",0.05,sfxG,1500,t+1.4);
  [0,0.55,1.1,1.65,2.2,2.75].forEach(function(d,i){tone(58,0.18,"sine",0.18+i*0.02,sfxG,40,t+1.5+d);tone(52,0.2,"sine",0.14+i*0.02,sfxG,36,t+1.7+d);});};
SND.mule=function(){if(!ac)return;var t=ac.currentTime;tone(988,0.07,"square",0.09,sfxG,0,t);tone(1480,0.28,"square",0.09,sfxG,0,t+0.08);tone(740,0.3,"sawtooth",0.05,sfxG,500,t+0.08);};
SND.radar=function(n){if(!ac)return;var t=ac.currentTime;for(var i=0;i<Math.min(6,n||1);i++)tone(1320,0.05,"square",0.04,sfxG,0,t+i*0.09);};
SND.gthrow=function(){if(!ac)return;var t=ac.currentTime;noise(0.16,2400,0.12,"bandpass",t,1.5);tone(520,0.12,"square",0.05,sfxG,900,t);};
SND.gburst=function(){if(!ac)return;var t=ac.currentTime;noise(0.32,900,0.5,"lowpass",t);tone(140,0.22,"sine",0.22,sfxG,50,t);noise(0.18,3200,0.16,"highpass",t+0.03);tone(620,0.3,"triangle",0.05,sfxG,180,t+0.05);};
SND.dissolve=function(){if(!ac)return;var t=ac.currentTime;tone(880,0.5,"sine",0.05,sfxG,220,t);noise(0.5,1400,0.12,"bandpass",t,2);};
SND.launch=function(){if(!ac)return;var t=ac.currentTime;tone(180,0.09,"square",0.16,sfxG,520);noise(0.08,3000,0.25,"highpass");tone(900,0.12,"triangle",0.06,sfxG,300,t+0.03);};
SND.limpact=function(){if(!ac)return;var t=ac.currentTime;noise(0.34,1100,0.55,"lowpass");tone(120,0.22,"sine",0.3,sfxG,40);tone(1320,0.18,"triangle",0.06,sfxG,400,t+0.02);};
SND.kofire=function(){if(!ac)return;tone(1400,0.06,"square",0.12,sfxG,500);noise(0.05,4000,0.18,"highpass");};
SND.kohit=function(){if(!ac)return;tone(700,0.12,"square",0.12,sfxG,180);noise(0.08,2000,0.2,"bandpass");};
SND.ko=function(){if(!ac)return;var t=ac.currentTime;tone(520,0.1,"square",0.12,sfxG,260);tone(330,0.22,"triangle",0.12,sfxG,120,t+0.09);};
})();
