/* Keyboard + multi-touch input. Each touch control tracks its own pointer ID so a thumb on BREATH
   and a thumb on the D-pad never interfere. Edge flags are cleared each frame by IN.endFrame(). */
(function(){
'use strict';
var IN=window.IN={ed:{back:0,style:0,zin:0,zout:0,fit:0,scan:0,grab:0,enter:0,skip:0,map:0,menu:0,jump:0,pcc:0,jog:0,ladder:0,lad:0,zip:0,sign:0,thr:0,wep:0,hol:0,up:0,down:0,left:0,right:0},held:{u:0,d:0,l:0,r:0,breath:0},taps:[],ptr:{down:false,id:null,x:0,y:0,sx:0,sy:0,dragged:false,released:false,rx:0,ry:0},px:0,py:0,breathIds:{},dpadId:null,digit:0};
var KEY={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
function unlock(){if(window.SND)SND.unlock();}
function cap(el,id){try{el.setPointerCapture&&el.setPointerCapture(id);}catch(e){}}
addEventListener("keydown",function(e){
  unlock();var k=KEY[e.code];
  if(k){if(!IN.held[k]){IN.ed[{u:"up",d:"down",l:"left",r:"right"}[k]]=1;}IN.held[k]=1;e.preventDefault();return;}
  var isC1=document.body.classList.contains("c1"),c=e.code,rep=!!e.repeat;
  /* v34: ignore OS key-repeat for edge-triggered actions so menus step once per press */
  function ed(n){if(!rep)IN.ed[n]=1;}
  if(c==="Space"){if(isC1){ed("jump");}else{ed("scan");}ed("enter");e.preventDefault();}
  else if(c==="KeyX"||c==="KeyC"){ed("scan");}
  else if(c==="KeyE"){ed("grab");ed("enter");}
  else if(c==="Enter"||c==="NumpadEnter"){ed("enter");ed("grab");e.preventDefault();}
  else if(c==="KeyQ"&&isC1){ed("wep");}
  else if(c==="ShiftLeft"||c==="ShiftRight"||c==="KeyQ"){IN.held.breath=1;IN.kbBreath=1;}
  else if(c==="Escape"){ed("skip");e.preventDefault();}
  else if(c==="Backspace"){ed("skip");ed("back");e.preventDefault();}
  else if(c==="Tab"){if(isC1)ed("wep");e.preventDefault();}
  else if(c==="KeyP"){ed("menu");e.preventDefault();}
  else if(c==="KeyM"||c==="KeyO"){ed("map");e.preventDefault();}
  else if(c==="KeyB"&&isC1){ed("pcc");}
  else if(c==="KeyJ"){ed("jog");}
  else if(c==="KeyL"){if(isC1)ed("lad");else ed("ladder");}
  else if(c==="KeyR"){if(isC1)ed("ladder");ed("fit");}
  else if(c==="KeyT"&&isC1){ed("ladder");ed("fit");} /* legacy ride key kept */
  else if(c==="KeyV"){ed("style");}
  else if(c==="KeyG"||c==="KeyF"){ed("thr");}
  else if(c==="KeyH"){ed("hol");}
  else if(c==="KeyZ"&&isC1){ed("zip");}
  else if(c==="KeyK"&&isC1){ed("sign");}
  else if(c==="KeyN"){if(!rep)toggleMute();}
  else if(c==="Equal"||c==="NumpadAdd"){ed("zin");e.preventDefault();}
  else if(c==="Minus"||c==="NumpadSubtract"){ed("zout");e.preventDefault();}
  else if(/^Digit[1-5]$/.test(c)){if(!rep)IN.digit=+c.slice(5);}
});
addEventListener("keyup",function(e){
  var k=KEY[e.code];if(k)IN.held[k]=0;
  if(e.code==="ShiftLeft"||e.code==="ShiftRight"||e.code==="KeyQ"){IN.kbBreath=0;syncBreath();}
});
function resetAll(){IN.held.u=IN.held.d=IN.held.l=IN.held.r=0;IN.px=IN.py=0;IN.breathIds={};IN.kbBreath=0;IN.dpadId=null;IN.held.breath=0;var dp=document.getElementById("dpad");if(dp)dp.dataset.dir="";}
addEventListener("blur",resetAll);
document.addEventListener("visibilitychange",function(){if(document.hidden)resetAll();});
function toggleMute(){var m=SND.toggleMute();var b=document.getElementById("b-mute");if(b)b.textContent=m?"UNMUTE":"MUTE";}
function syncBreath(){IN.held.breath=(IN.kbBreath||Object.keys(IN.breathIds).length>0)?1:0;var b=document.getElementById("b-breath");if(b)b.classList.toggle("on",!!IN.held.breath);}
IN.axis=function(){
  var x=(IN.held.r-IN.held.l)+IN.px,y=(IN.held.d-IN.held.u)+IN.py;
  x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));return {x:x,y:y};
};
IN.endFrame=function(){for(var k in IN.ed)IN.ed[k]=0;IN.taps.length=0;IN.digit=0;};
function press(id,fn){
  var el=document.getElementById(id);if(!el)return;
  el.addEventListener("pointerdown",function(e){e.preventDefault();unlock();cap(el,e.pointerId);el.classList.add("on");fn(e);});
  var rel=function(){el.classList.remove("on");};
  el.addEventListener("pointerup",rel);el.addEventListener("pointercancel",rel);
}
function init(){
  press("b-scan",function(){IN.ed.scan=1;});
  press("b-grab",function(){IN.ed.grab=1;IN.ed.enter=1;});
  press("b-next",function(){IN.ed.enter=1;});
  press("b-skip",function(){IN.ed.skip=1;});
  press("b-mute",toggleMute);
  press("b-map",function(){IN.ed.map=1;});
  press("b-menu",function(){IN.ed.menu=1;});
  press("b-pcc",function(){IN.ed.pcc=1;});
  press("b-jog",function(){IN.ed.jog=1;});
  press("b-ladder",function(){IN.ed.ladder=1;});
  press("b-throw",function(){IN.ed.thr=1;});
  press("b-wep",function(){IN.ed.wep=1;});
  press("b-lad",function(){IN.ed.lad=1;});
  press("b-zip",function(){IN.ed.zip=1;});
  /* BREATH: hold while ANY pointer that started on the button is down */
  var bb=document.getElementById("b-breath");
  bb.addEventListener("pointerdown",function(e){e.preventDefault();unlock();cap(bb,e.pointerId);if(document.body.classList.contains("c1")){IN.ed.jump=1;bb.classList.add("on");return;}IN.breathIds[e.pointerId]=1;syncBreath();});
  function bUp(e){if(document.body.classList.contains("c1"))bb.classList.remove("on");if(IN.breathIds[e.pointerId]){delete IN.breathIds[e.pointerId];syncBreath();}}
  window.addEventListener("pointerup",bUp);window.addEventListener("pointercancel",bUp);
  bb.addEventListener("lostpointercapture",bUp);
  /* D-pad: follows only the pointer that touched it */
  var dp=document.getElementById("dpad");
  function dpad(e){
    var r=dp.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/(r.width/2),y=(e.clientY-(r.top+r.height/2))/(r.height/2);
    var l=Math.hypot(x,y),dir="";
    if(l<0.22){IN.px=IN.py=0;}
    else{var a=Math.atan2(y,x),sx=Math.cos(a),sy=Math.sin(a);
      IN.px=Math.abs(sx)>0.38?Math.sign(sx):0;IN.py=Math.abs(sy)>0.38?Math.sign(sy):0;
      if(IN.py<0)dir+="u";if(IN.py>0)dir+="d";if(IN.px<0)dir+="l";if(IN.px>0)dir+="r";}
    dp.dataset.dir=dir;
  }
  dp.addEventListener("pointerdown",function(e){e.preventDefault();unlock();if(IN.dpadId!==null&&IN.dpadId!==e.pointerId)return;IN.dpadId=e.pointerId;cap(dp,e.pointerId);dpad(e);});
  dp.addEventListener("pointermove",function(e){if(e.pointerId===IN.dpadId)dpad(e);});
  function dUp(e){if(e.pointerId===IN.dpadId){IN.dpadId=null;IN.px=IN.py=0;dp.dataset.dir="";}}
  window.addEventListener("pointerup",dUp);window.addEventListener("pointercancel",dUp);dp.addEventListener("lostpointercapture",dUp);
  var scr=document.getElementById("screen"),cv=document.getElementById("c");
  scr.addEventListener("pointerdown",function(e){
    e.preventDefault();unlock();var r=cv.getBoundingClientRect(),s=Math.min(r.width/256,r.height/224),w=256*s,h=224*s;
    var x=(e.clientX-r.left-(r.width-w)/2)/s,y=(e.clientY-r.top-(r.height-h)/2)/s;
    IN.taps.push({x:x,y:y});
    var P=IN.ptr;P.down=true;P.id=e.pointerId;P.x=P.sx=x;P.y=P.sy=y;P.dragged=false;P.released=false;
  });
  function lg(e){var r=cv.getBoundingClientRect(),s=Math.min(r.width/256,r.height/224),w=256*s,h=224*s;return [(e.clientX-r.left-(r.width-w)/2)/s,(e.clientY-r.top-(r.height-h)/2)/s];}
  window.addEventListener("pointermove",function(e){var P=IN.ptr;if(!P.down||e.pointerId!==P.id)return;var q=lg(e);P.x=q[0];P.y=q[1];if(Math.hypot(P.x-P.sx,P.y-P.sy)>9)P.dragged=true;});
  function pup(e){var P=IN.ptr;if(!P.down||e.pointerId!==P.id)return;var q=lg(e);P.x=q[0];P.y=q[1];if(Math.hypot(P.x-P.sx,P.y-P.sy)>9)P.dragged=true;P.down=false;P.released=true;P.rx=q[0];P.ry=q[1];}
  window.addEventListener("pointerup",pup);window.addEventListener("pointercancel",pup);
  ["gesturestart","contextmenu","dblclick"].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault();});});
  document.addEventListener("touchmove",function(e){e.preventDefault();},{passive:false});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
