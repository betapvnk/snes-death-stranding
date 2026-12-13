/* Scene manager: title, scene select, cutscene acts, gameplay, complete screen */
(function(){
'use strict';
var cvs=document.getElementById("c"),g=cvs.getContext("2d");g.imageSmoothingEnabled=false;
var scene="",sT=0,sel=0,fadeIn=0,stats={cargo:0,time:0,evaded:0},params=new URLSearchParams(location.search);
var CHAIN={intro:"fragile",fragile:"gameplay",gameplay:"mama",mama:"higgs",higgs:"complete"};
var MENU=[["START PROLOGUE","intro"],["SCENE SELECT","select"]];
var SELECT=[["INTRO CUTSCENE","intro"],["FRAGILE CUTSCENE","fragile"],["GAMEPLAY","gameplay"],["CENTRAL KNOT/MAMA","mama"],["CORPSE/BT/HIGGS","higgs"],["BACK","title"]];
function selY(i){return 46+i*25;}
function go(name,opt){
  scene=name;sT=0;sel=0;fadeIn=1;opt=opt||{};
  document.body.classList.toggle("cut",!!CUT.acts[name]);
  if(CUT.acts[name]){CUT.start(name,function(){go(CHAIN[name],name==="mama"?{beat:3}:null);},opt.ff,opt.beat);}
  else if(name==="gameplay"){GP.start(opt);document.body.classList.remove("cut");}
  else if(name==="complete"){SND.rain(0);SND.setMood("calm");}
  else if(name==="title"||name==="select"){SND.rain(0.5);SND.setMood("calm");}
  window.__scene=name;
}
function backdrop(g,t){
  g.drawImage(SPR.sky,0,0);g.drawImage(SPR.rainbow,0,22);
  for(var i=0;i<3;i++){var y0=[96,114,134][i],k=["#2a313c","#1f2630","#2c3622"][i],sc=t*[3,6,10][i],a=[16,14,10][i];
    for(var x=0;x<256;x++){var q=x+sc,y=Math.round(y0+a*Math.sin(q*0.03+i*1.7)+a*0.45*Math.sin(q*0.085+i*2.3));g.fillStyle=k;g.fillRect(x,y,1,224-y);if(x&1){g.fillStyle=["#3a4455","#2c3622","#3f4e2c"][i];g.fillRect(x,y,1,1);}}}
  g.drawImage(SPR.ground,0,150);
  g.fillStyle="#8fa6b8";for(var j=0;j<60;j++){var sp=160+(j*13)%80,x=(j*53+t*-20)%280,y=((t*sp+j*41)%240)-8;g.fillRect(((x%280)+280)%280-10,Math.round(y),1,4);}
}
function title(g){
  backdrop(g,sT);
  UI.box(g,14,26,228,66,"#0b0f16");
  FONT.center(g,"DEATH STRANDING",36,"#d3dbe3","#05070b",2);
  FONT.center(g,"16-BIT DEMAKE",58,"#9cf2ff","#05070b",2);
  g.fillStyle="#28b8e0";g.fillRect(34,76,188,1);
  FONT.center(g,"PROLOGUE: PORTER",80,"#d6b247","#05070b");
  MENU.forEach(function(m,i){UI.button(g,m[0],64,112+i*26,128,22,i===sel);});
  FONT.center(g,"FAN-MADE TRIBUTE DEMO",196,"#78838f");
  if(((sT*2)|0)%2===0)FONT.center(g,"TAP OR PRESS ENTER",208,"#9cf2ff","#05070b");
}
function select(g){
  backdrop(g,sT);UI.box(g,36,14,184,196,"#0b0f16");
  FONT.center(g,"SCENE SELECT",24,"#9cf2ff","#05070b",1);
  SELECT.forEach(function(m,i){UI.button(g,m[0],52,selY(i),152,21,i===sel);});
}
function complete(g){
  backdrop(g,sT);UI.box(g,24,16,208,192,"#0b0f16");
  FONT.center(g,"PROLOGUE COMPLETE",26,"#9cf2ff","#05070b",1);
  g.fillStyle="#28b8e0";g.fillRect(40,38,176,1);
  var m=Math.floor(stats.time/60),s=Math.floor(stats.time%60);
  var rows=[["CARGO DELIVERED",stats.cargo+" / 4"],["ELAPSED TIME",(m<10?"0":"")+m+":"+(s<10?"0":"")+s],["BTS EVADED",String(stats.evaded)]];
  rows.forEach(function(r,i){FONT.draw(g,r[0],44,52+i*18,"#aab5c2","#05070b");FONT.draw(g,r[1],212-r[1].length*6,52+i*18,"#e8eef4","#05070b");});
  var grade=stats.cargo>=4&&stats.evaded>=2?"S":stats.cargo>=4?"A":stats.cargo>=2?"B":"C";
  FONT.center(g,"PORTER GRADE",112,"#d6b247","#05070b");FONT.center(g,grade,124,"#9cf2ff","#05070b",3);
  FONT.center(g,"DELIVERY CONTINUES...",156,"#78838f");
  UI.button(g,"PLAY AGAIN",60,168,136,16,sel===0);UI.button(g,"SCENE SELECT",60,188,136,16,sel===1);
}
function menuInput(list,rects,onPick){
  if(IN.ed.up){sel=(sel+list.length-1)%list.length;SND.sel();}
  if(IN.ed.down){sel=(sel+1)%list.length;SND.sel();}
  if(IN.ed.enter||IN.ed.grab||IN.ed.scan){SND.sel();onPick(sel);return;}
  IN.taps.forEach(function(t){for(var i=0;i<rects.length;i++){var r=rects[i];if(UI.hit(t,r[0],r[1],r[2],r[3])){sel=i;SND.sel();onPick(i);return;}}});
}
var last=performance.now();
function frame(now){
  var dt=Math.min(0.05,(now-last)/1000);last=now;step(dt);requestAnimationFrame(frame);
}
window.__tick=function(dt){step(dt);};
var lastLbl="";
function setLabel(){var l=scene==="gameplay"?GP.label():"SELECT";if(l!==lastLbl){lastLbl=l;var el=document.getElementById("b-grab");if(el)el.textContent=l;}}
function step(dt){
  sT+=dt;if(fadeIn>0)fadeIn-=dt*2.2;
  if(CUT.acts[scene]){CUT.update(dt);if(CUT.active)CUT.draw(g);}
  else if(scene==="gameplay"){GP.update(dt);GP.draw(g);if(GP.done()){stats=GP.stats();go("mama");}}
  else if(scene==="title"){menuInput(MENU,MENU.map(function(m,i){return [64,112+i*26,128,22];}),function(i){go(MENU[i][1]);});title(g);}
  else if(scene==="select"){menuInput(SELECT,SELECT.map(function(m,i){return [52,selY(i),152,21];}),function(i){go(SELECT[i][1]);});select(g);}
  else if(scene==="complete"){menuInput([0,1],[[60,168,136,16],[60,188,136,16]],function(i){go(i===0?"intro":"select");});complete(g);}
  if(fadeIn>0)UI.fade(g,fadeIn);
  setLabel();
  IN.endFrame();
}
function boot(){
  var s=params.get("scene")||"title",ff=parseFloat(params.get("ff")||"0");
  if(s==="complete"){stats={cargo:+(params.get("cargo")||4),time:+(params.get("time")||207),evaded:+(params.get("evaded")||2)};}
  var opt={ff:ff,beat:parseInt(params.get("beat")||"0",10)};
  if(params.get("at")){var a=params.get("at").split(",").map(Number);opt.at=a;}
  if(params.get("scan"))opt.scan=true;if(params.get("cargo")&&s==="gameplay")opt.cargo=+params.get("cargo");
  if(!["title","select","intro","fragile","gameplay","mama","higgs","complete"].includes(s))s="title";
  if(params.get("breath"))IN.held.breath=1;
  go(s,opt);fadeIn=0;
  if(s==="gameplay"&&ff){var n=0;while(n<ff){GP.update(0.05);n+=0.05;}}
  requestAnimationFrame(frame);
}
window.addEventListener("load",boot);
})();
