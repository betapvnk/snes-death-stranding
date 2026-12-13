/* Keyboard + touch input. Edge flags are cleared each frame by IN.endFrame(). */
(function(){
'use strict';
var IN=window.IN={ed:{scan:0,act:0,enter:0,skip:0,up:0,down:0,left:0,right:0},held:{u:0,d:0,l:0,r:0,breath:0},taps:[],px:0,py:0};
var KEY={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
function unlock(){if(window.SND)SND.unlock();}
addEventListener("keydown",function(e){
  unlock();var k=KEY[e.code];
  if(k){if(!IN.held[k]){IN.ed[{u:"up",d:"down",l:"left",r:"right"}[k]]=1;}IN.held[k]=1;e.preventDefault();return;}
  if(e.code==="Space"){IN.ed.scan=1;IN.ed.enter=1;e.preventDefault();}
  else if(e.code==="KeyE"){IN.ed.act=1;IN.ed.enter=1;}
  else if(e.code==="Enter"){IN.ed.enter=1;IN.ed.act=1;e.preventDefault();}
  else if(e.code==="ShiftLeft"||e.code==="ShiftRight"){IN.held.breath=1;}
  else if(e.code==="Escape"){IN.ed.skip=1;}
  else if(e.code==="KeyM"){toggleMute();}
});
addEventListener("keyup",function(e){
  var k=KEY[e.code];if(k)IN.held[k]=0;
  if(e.code==="ShiftLeft"||e.code==="ShiftRight")IN.held.breath=0;
});
addEventListener("blur",function(){IN.held.u=IN.held.d=IN.held.l=IN.held.r=IN.held.breath=0;IN.px=IN.py=0;});
function toggleMute(){var m=SND.toggleMute();var b=document.getElementById("b-mute");if(b)b.textContent=m?"UNMUTE":"MUTE";}
IN.axis=function(){
  var x=(IN.held.r-IN.held.l)+IN.px,y=(IN.held.d-IN.held.u)+IN.py;
  x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));return {x:x,y:y};
};
IN.endFrame=function(){for(var k in IN.ed)IN.ed[k]=0;IN.taps.length=0;};
function press(id,fn,up){
  var el=document.getElementById(id);if(!el)return;
  el.addEventListener("pointerdown",function(e){e.preventDefault();unlock();el.setPointerCapture&&el.setPointerCapture(e.pointerId);el.classList.add("on");fn();});
  var rel=function(e){el.classList.remove("on");if(up)up();};
  el.addEventListener("pointerup",rel);el.addEventListener("pointercancel",rel);el.addEventListener("lostpointercapture",rel);
}
function init(){
  press("b-scan",function(){IN.ed.scan=1;});
  press("b-act",function(){IN.ed.act=1;IN.ed.enter=1;});
  press("b-breath",function(){IN.held.breath=1;},function(){IN.held.breath=0;});
  press("b-next",function(){IN.ed.enter=1;});
  press("b-skip",function(){IN.ed.skip=1;});
  press("b-mute",toggleMute);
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
  dp.addEventListener("pointerdown",function(e){e.preventDefault();unlock();dp.setPointerCapture(e.pointerId);dpad(e);});
  dp.addEventListener("pointermove",function(e){if(e.buttons||e.pressure>0)dpad(e);});
  var rel=function(){IN.px=IN.py=0;dp.dataset.dir="";};
  dp.addEventListener("pointerup",rel);dp.addEventListener("pointercancel",rel);dp.addEventListener("lostpointercapture",rel);
  var scr=document.getElementById("screen"),cv=document.getElementById("c");
  scr.addEventListener("pointerdown",function(e){
    unlock();var r=cv.getBoundingClientRect(),s=Math.min(r.width/256,r.height/224),w=256*s,h=224*s;
    var x=(e.clientX-r.left-(r.width-w)/2)/s,y=(e.clientY-r.top-(r.height-h)/2)/s;
    IN.taps.push({x:x,y:y});
  });
  ["gesturestart","contextmenu","dblclick"].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault();});});
  document.addEventListener("touchmove",function(e){e.preventDefault();},{passive:false});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
