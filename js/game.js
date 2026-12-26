/* Scene manager: title, scene select, cutscene acts, prologue + Episode 1 gameplay, complete screens */
(function(){
'use strict';
var cvs=document.getElementById("c"),g=cvs.getContext("2d");g.imageSmoothingEnabled=false;
var scene="",sT=0,sel=0,fadeIn=0,stats={cargo:0,time:0,evaded:0},ep1s=null,ep2s=null,params=new URLSearchParams(location.search);
var CHAIN={intro:"fragile",fragile:"gameplay",gameplay:"mama",mama:"higgs",higgs:"complete","ep1-deadman":"ep1-order2","ep1-ward":"ep1-bridget","ep1-bridget":"ep1-bb","ep1-bb":"ep1-gameplay","ep1-incinerator":"ep1-amelie","ep1-amelie":"ep1-complete","ep2-title":"ep2-open","ep2-boat":"central1"};
var MENU=[["START PROLOGUE","intro"],["EPISODE 1: BRIDGET","ep1-deadman"],["EPISODE 2: AMELIE","ep2-title"],["CENTRAL REGION 1","central1"],["SCENE SELECT","select"]];
var SEL_L=[["PRO: INTRO","intro"],["PRO: FRAGILE","fragile"],["PRO: GAMEPLAY","gameplay"],["CENTRAL KNOT","mama"],["CORPSE/BT/HIGGS","higgs"],["EP2: TITLE CARD","ep2-title"],["EP2: OPEN WORLD","ep2-open"],["EP2: BOAT CROSSING","ep2-boat"],["CENTRAL REGION 1","central1"],["BACK","title"]];
var SEL_R=[["EP1: DEADMAN LAB","ep1-deadman"],["EP1: ORDER 2 CITY","ep1-order2"],["EP1: ISOLATION WARD","ep1-ward"],["EP1: BRIDGET","ep1-bridget"],["EP1: BB LINK-UP","ep1-bb"],["EP1: ORDER 3 TREK","ep1-gameplay"],["EP1: INCIN INSIDE","ep1-incin-inside"],["EP1: INCIN ESCAPE","ep1-incin-escape"],["EP1: INCINERATOR","ep1-incinerator"],["EP1: AMELIE","ep1-amelie"]];
var SELECT=SEL_L.concat(SEL_R),SELR=SEL_L.map(function(m,i){return [4,30+i*17,112,15];}).concat(SEL_R.map(function(m,i){return [120,30+i*17,134,15];}));
var SCENES=["title","select","intro","fragile","gameplay","mama","higgs","complete","ep1-deadman","ep1-order2","ep1-ward","ep1-bridget","ep1-bb","ep1-gameplay","ep1-incin-inside","ep1-incin-escape","ep1-incinerator","ep1-amelie","ep1-complete","ep2-title","ep2-open","ep2-complete","ep2-boat","central1"];
function go(name,opt){
  if(scene==="central1"&&name!=="central1"&&window.C1&&C1.stop)C1.stop();
  scene=name;sT=0;sel=0;fadeIn=1;opt=opt||{};
  if(["ep1-gameplay","ep1-incin-inside","ep1-incin-escape","ep1-incinerator","ep1-amelie","ep1-complete"].indexOf(name)>=0)BBL.unlock();
  document.body.classList.toggle("cut",!!CUT.acts[name]||name==="ep2-boat");
  document.body.classList.toggle("ep1",name==="ep1-gameplay"||name==="ep1-order2"||name==="ep1-incin-inside"||name==="ep1-incin-escape"||name==="ep2-open");
  document.body.classList.toggle("c1",name==="central1");
  /* v32: unified Central Region 1 controller chrome for Prologue / Ep1 / Ep2 playable scenes */
  var uni=["gameplay","ep1-gameplay","ep1-order2","ep1-incin-inside","ep1-incin-escape","ep2-open"].indexOf(name)>=0;
  document.body.classList.toggle("uni",uni);
  (function(){var jogOK=name!=="gameplay",ladOK=name==="ep1-gameplay"||name==="ep1-incin-escape"||name==="ep2-open";
    [["b-pcc","PCC --"],["b-wep","WEP: --"]].forEach(function(q){var e=document.getElementById(q[0]);if(!e)return;if(uni){e.textContent=q[1];e.classList.add("na");}else if(name!=="central1"){e.classList.remove("na");}});
    var j=document.getElementById("b-jog");if(j&&uni)j.classList.toggle("na",!jogOK);
    var l=document.getElementById("b-ladder");if(l&&uni)l.classList.toggle("na",!ladOK);
    if(window.CUFF)CUFF.hide();
  })();if(name!=="central1"){var bl=document.getElementById("b-ladder"),bt=document.getElementById("b-throw");if(bl)bl.textContent="LADDER";if(bt){bt.textContent="\u2014";bt.classList.add("off");bt.classList.remove("ko");}}
  if(name!=="ep2-open"&&name!=="central1"){var ft0=document.getElementById("b-throw");if(ft0){ft0.textContent="\u2014";ft0.classList.add("off");}}
  if(name!=="ep2-open"){var bb=document.getElementById("b-breath");if(bb)bb.textContent="BREATH";document.body.classList.remove("gren");}
  if(CUT.acts[name]){CUT.start(name,function(){go(CHAIN[name],name==="mama"?{beat:3}:null);},opt.ff,opt.beat);}
  else if(name==="gameplay"){GP.start(opt);document.body.classList.remove("cut");}
  else if(name==="ep1-gameplay"){E1.start(opt);document.body.classList.remove("cut");}
  else if(name==="ep1-order2"){E2.start(opt);document.body.classList.remove("cut");}
  else if(name==="ep1-incin-inside"){E3.start(opt);document.body.classList.remove("cut");}
  else if(name==="ep1-incin-escape"){E4.start(opt);document.body.classList.remove("cut");}
  else if(name==="ep2-open"){EP2.start(opt);document.body.classList.remove("cut");}
  else if(name==="central1"){C1.start(opt);document.body.classList.remove("cut");document.body.classList.add("ep1");}
  else if(name==="ep2-boat"){boatStart();}
  else if(name==="complete"||name==="ep1-complete"||name==="ep2-complete"){SND.rain(0);SND.setMood("calm");}
  else if(name==="title"||name==="select"){SND.rain(0.5);SND.setMood("calm");}
  window.__scene=name;
}
/* v33: EP2 -> Central Region 1 link. "ep2-boat" is the named hook for the future Port Knot -> Lake Knot boat cutscene
   (Sam and crew crossing from Port Knot City to Lake Knot City). For now it is a short 16-bit title card that
   advances on tap / NEXT / SKIP or after BOAT_DUR seconds, then chains to CHAIN["ep2-boat"] (= central1). */
var BOAT_DUR=3.5,boatDone=false;
function boatStart(){
  boatDone=false;document.body.classList.add("cut");
  try{var v=localStorage.getItem("ds_waystation_unlocked");if(v!=="true"&&v!=="1")localStorage.setItem("ds_waystation_unlocked","1");}catch(e){}
  try{localStorage.setItem("ds_ep2_sailed","1");}catch(e){}
  if(window.CUFF)CUFF.hide();
  SND.rain(0);SND.setMood("calm");if(SND.chime)SND.chime();
}
function boatLeave(){if(boatDone)return;boatDone=true;SND.sel();document.body.classList.remove("cut");go(CHAIN["ep2-boat"]||"central1",{arrive:true});}
function boatStep(dt){
  if(sT>=BOAT_DUR){boatLeave();return;}
  if(sT>0.35&&(IN.ed.enter||IN.ed.grab||IN.ed.scan||IN.ed.skip||IN.taps.length)){boatLeave();return;}
  boatDraw(g);
}
function bR(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function boatDraw(g){
  var t=sT;
  bR("#05070b",0,0,256,224);
  var bands=[["#070b14",0],["#0a1220",70],["#0c1a2c",112],["#0e2238",140],["#0b1a2c",176],["#070d18",204]];
  bands.forEach(function(b){bR(b[0],0,b[1],256,224-b[1]);});
  for(var y=60;y<224;y+=2)for(var x=(y>>1)&1;x<256;x+=2){if(((x*3+y*5)%7)===0)bR("#12283e",x,y,1,1);}
  for(var i=0;i<256;i++){var hy=Math.round(66+4*Math.sin(i*0.03)+2*Math.sin(i*0.11+1));bR("#101a28",i,hy,1,70-hy+6);}
  bR("#17607c",0,75,256,1);
  g.fillStyle="#3d5870";for(var q=0;q<46;q++){var sp=150+(q*13)%70,xx=((q*53-t*14)%280+280)%280-10,yy=((t*sp+q*41)%230)-6;g.fillRect(Math.round(xx),Math.round(yy),1,3);}
  for(var w=0;w<5;w++){var wy=150+w*13;for(var wx=0;wx<256;wx+=8){var o=Math.round(Math.sin(wx*0.08+t*1.6+w)*1.5);bR(w<2?"#1b3a56":"#17324c",(wx+((t*18+w*5)|0))%256,wy+o,4,1);}}
  var bx=Math.round(70+Math.min(1,t/BOAT_DUR)*60),by=146+Math.round(Math.sin(t*2.2)*1.5);
  bR("#05070b",bx-2,by+6,62,8);bR("#1a2230",bx,by+6,58,5);bR("#2a3446",bx+2,by+5,54,1);bR("#05070b",bx+6,by+11,46,2);
  bR("#05070b",bx+12,by-2,10,8);bR("#05070b",bx+26,by-4,8,10);bR("#05070b",bx+38,by-2,9,8);
  bR("#27b4e0",bx+27,by-7,5,4);
  bR("#0d3a52",bx+4,by+12,50,1);
  UI.box(g,10,18,236,60,"#0b0f16");
  FONT.center(g,"DEPARTING PORT KNOT CITY",26,"#9cf2ff","#05070b",1);
  g.fillStyle="#28b8e0";g.fillRect(40,38,176,1);
  FONT.center(g,"CROSSING THE TAR LAKE",45,"#d3dbe3","#05070b");
  FONT.center(g,"TO LAKE KNOT CITY",56,"#d3dbe3","#05070b");
  FONT.center(g,"EPISODE 3: CENTRAL REGION",67,"#d6b247","#05070b");
  if(t>0.35&&((t*2)|0)%2===0)FONT.center(g,"TAP OR PRESS NEXT",200,"#9cf2ff","#05070b");
  if(t>BOAT_DUR-0.5)UI.fade(g,Math.min(1,(t-(BOAT_DUR-0.5))/0.5));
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
  UI.box(g,14,24,228,66,"#0b0f16");
  FONT.center(g,"DEATH STRANDING",34,"#d3dbe3","#05070b",2);
  FONT.center(g,"16-BIT DEMAKE",56,"#9cf2ff","#05070b",2);
  g.fillStyle="#28b8e0";g.fillRect(34,74,188,1);
  FONT.center(g,"PROLOGUE + EPISODES 1-2",78,"#d6b247","#05070b");
  MENU.forEach(function(m,i){UI.button(g,m[0],52,94+i*18,152,16,i===sel);});
  FONT.center(g,"FAN-MADE TRIBUTE DEMO",186,"#78838f");
  if(((sT*2)|0)%2===0)FONT.center(g,"TAP OR PRESS ENTER",198,"#9cf2ff","#05070b");
}
function select(g){
  backdrop(g,sT);UI.box(g,0,6,256,214,"#0b0f16");
  FONT.center(g,"SCENE SELECT",16,"#9cf2ff","#05070b",1);
  SELECT.forEach(function(m,i){var r=SELR[i];UI.button(g,m[0],r[0],r[1],r[2],r[3],i===sel);});
}
function tm(t){var m=Math.floor(t/60),s=Math.floor(t%60);return (m<10?"0":"")+m+":"+(s<10?"0":"")+s;}
function complete(g){
  backdrop(g,sT);UI.box(g,24,12,208,200,"#0b0f16");
  FONT.center(g,"PROLOGUE COMPLETE",22,"#9cf2ff","#05070b",1);
  g.fillStyle="#28b8e0";g.fillRect(40,34,176,1);
  var rows=[["CARGO DELIVERED",stats.cargo+" / 4"],["ELAPSED TIME",tm(stats.time)],["BTS EVADED",String(stats.evaded)]];
  rows.forEach(function(r,i){FONT.draw(g,r[0],44,44+i*16,"#aab5c2","#05070b");FONT.draw(g,r[1],212-r[1].length*6,44+i*16,"#e8eef4","#05070b");});
  var grade=stats.cargo>=4&&stats.evaded>=2?"S":stats.cargo>=4?"A":stats.cargo>=2?"B":"C";
  FONT.center(g,"PORTER GRADE",96,"#d6b247","#05070b");FONT.center(g,grade,108,"#9cf2ff","#05070b",3);
  UI.button(g,"CONTINUE TO EPISODE 1",40,144,176,18,sel===0);UI.button(g,"PLAY AGAIN",40,166,176,18,sel===1);UI.button(g,"SCENE SELECT",40,188,176,18,sel===2);
}
function ep1complete(g){
  var s=ep1s||{time:0,evaded:0,likes:0,ups:0,rpg:RPG.load()},r=s.rpg||RPG.load();
  backdrop(g,sT);UI.box(g,16,6,224,212,"#0b0f16");
  FONT.center(g,"EPISODE 1 COMPLETE",15,"#9cf2ff","#05070b",1);g.fillStyle="#28b8e0";g.fillRect(32,26,192,1);
  var rows=[["ORDER NO. 3","DELIVERED"],["ELAPSED TIME",tm(s.time)],["BTS EVADED",String(s.evaded)],["LIKES EARNED","+"+s.likes]];
  rows.forEach(function(q,i){FONT.draw(g,q[0],30,32+i*12,"#aab5c2","#05070b");FONT.draw(g,q[1],226-q[1].length*6,32+i*12,"#e8eef4","#05070b");});
  g.fillStyle="#17607c";g.fillRect(32,82,192,1);
  if(s.ups)FONT.center(g,"PORTER LEVEL UP!",87,((sT*4)|0)%2?"#ffc070":"#ffffff","#05070b");else FONT.center(g,"PORTER STATS",87,"#d6b247","#05070b");
  var st=[["PORTER LEVEL","LV "+r.lvl],["LIKES TO NEXT",String(RPG.need(r.lvl)-r.likes)],["CARRY CAP",r.carry+" KG"],["ENDURANCE",String(r.end)],["BALANCE",String(r.bal)]];
  st.forEach(function(q,i){FONT.draw(g,q[0],30,100+i*12,"#aab5c2","#05070b");FONT.draw(g,q[1],226-q[1].length*6,100+i*12,i===0?"#9cf2ff":"#e8eef4","#05070b");});
  UI.button(g,"CONTINUE TO EPISODE 2",36,162,184,16,sel===0);UI.button(g,"PLAY EPISODE 1 AGAIN",36,180,184,16,sel===1);UI.button(g,"SCENE SELECT",36,198,184,16,sel===2);
}
function ep2complete(g){var s=ep2s||EP2.stats(),r=s.rpg||RPG.load();backdrop(g,sT);UI.box(g,16,6,224,212,"#0b0f16");
  FONT.center(g,"EPISODE 2 COMPLETE",15,"#9cf2ff","#05070b",1);g.fillStyle="#28b8e0";g.fillRect(32,26,192,1);
  var rows=[["ORDERS DELIVERED",s.delivered+" / 4"],["WIND FARM SIDE ORDER",s.side?"DONE":"SKIPPED"],["ELAPSED TIME",tm(s.time)],["MULE CATCHES",String(s.catches)],["LIKES EARNED","+"+s.likes]];
  rows.forEach(function(q,i){FONT.draw(g,q[0],26,32+i*12,"#aab5c2","#05070b");FONT.draw(g,q[1],230-q[1].length*6,32+i*12,"#e8eef4","#05070b");});
  g.fillStyle="#17607c";g.fillRect(32,96,192,1);FONT.center(g,"PORTER STATS",101,"#d6b247","#05070b");
  [["PORTER LEVEL","LV "+r.lvl],["CARRY CAP",r.carry+" KG"],["ENDURANCE",String(r.end)]].forEach(function(q,i){FONT.draw(g,q[0],26,114+i*12,"#aab5c2","#05070b");FONT.draw(g,q[1],230-q[1].length*6,114+i*12,"#e8eef4","#05070b");});
  FONT.center(g,"PORT KNOT IS ON THE NETWORK",150,"#9cf2ff","#05070b");
  (function(){var x=20,y=158,w=216,h=16,on=sel===0,lb="SAIL TO LAKE KNOT (CENTRAL REGION)";UI.box(g,x,y,w,h,on?"#185c78":"#121a27");if(on){g.fillStyle="#58e0ff";g.fillRect(x+2,y+1,w-4,1);}FONT.draw(g,lb,x+Math.round((w-lb.length*6)/2),y+Math.round((h-8)/2),on?"#ffffff":"#b6c2d0","#05070b");})();UI.button(g,"KEEP EXPLORING",20,178,216,16,sel===1);UI.button(g,"SCENE SELECT",20,198,216,16,sel===2);}
function menuInput(list,rects,onPick){
  if(IN.ed.up){sel=(sel+list.length-1)%list.length;SND.sel();}
  if(IN.ed.down){sel=(sel+1)%list.length;SND.sel();}
  /* v34: Scene Select is two columns - Left/Right hop between them */
  if(scene==="select"&&(IN.ed.left||IN.ed.right)){var half=SEL_L.length;if(IN.ed.right&&sel<half)sel+=half;else if(IN.ed.left&&sel>=half)sel-=half;SND.sel();}
  if((scene==="select"||scene==="complete"||scene==="ep1-complete"||scene==="ep2-complete")&&IN.ed.skip&&scene!=="select"){SND.sel();go(scene==="ep2-complete"?"ep2-open":"select");return;}
  if(scene==="select"&&IN.ed.skip){SND.sel();go("title");return;}
  if(IN.ed.enter||IN.ed.grab||IN.ed.scan){SND.sel();onPick(sel);return;}
  IN.taps.forEach(function(t){for(var i=0;i<rects.length;i++){var r=rects[i];if(UI.hit(t,r[0],r[1],r[2],r[3])){sel=i;SND.sel();onPick(i);return;}}});
}
var last=performance.now();
function frame(now){requestAnimationFrame(frame);var dt=Math.min(0.05,(now-last)/1000);last=now;try{step(dt);}catch(e){console.error(e);IN.endFrame();}}
window.__tick=function(dt){step(dt);};
var lastLbl="";
function setLabel(){var l=scene==="gameplay"?GP.label():scene==="ep1-gameplay"?E1.label():scene==="ep1-order2"?E2.label():scene==="ep1-incin-inside"?E3.label():scene==="ep1-incin-escape"?E4.label():scene==="ep2-open"?EP2.label():scene==="central1"?C1.label():"SELECT";if(l!==lastLbl){lastLbl=l;var el=document.getElementById("b-grab");if(el)el.textContent=l;}}
function step(dt){
  sT+=dt;if(fadeIn>0)fadeIn-=dt*2.2;
  if(CUT.acts[scene]){CUT.update(dt);if(CUT.active)CUT.draw(g);}
  else if(scene==="gameplay"){GP.update(dt);GP.draw(g);if(GP.done()){stats=GP.stats();go("mama");}}
  else if(scene==="ep1-order2"){E2.update(dt);E2.draw(g);if(E2.done())go("ep1-ward");}
  else if(scene==="ep1-incin-inside"){E3.update(dt);E3.draw(g);if(E3.done())go("ep1-incin-escape");}
  else if(scene==="ep1-incin-escape"){E4.update(dt);E4.draw(g);if(E4.done()){var s4=E4.stats();ep1s=ep1s||{time:0,evaded:0};ep1s.likes=s4.likes;ep1s.ups=s4.ups;ep1s.rpg=s4.rpg;ep1s.evaded=(ep1s.evaded||0)+s4.evaded;ep1s.time=(ep1s.time||0)+s4.time;go("ep1-incinerator");}}
  else if(scene==="ep1-gameplay"){E1.update(dt);E1.draw(g);if(E1.done()){ep1s=E1.stats();go("ep1-incin-inside");}}
  else if(scene==="title"){menuInput(MENU,MENU.map(function(m,i){return [52,94+i*18,152,16];}),function(i){go(MENU[i][1]);});title(g);}
  else if(scene==="select"){menuInput(SELECT,SELR,function(i){go(SELECT[i][1]);});select(g);}
  else if(scene==="complete"){menuInput([0,1,2],[[40,144,176,18],[40,166,176,18],[40,188,176,18]],function(i){go(["ep1-deadman","intro","select"][i]);});complete(g);}
  else if(scene==="ep1-complete"){menuInput([0,1,2],[[36,162,184,16],[36,180,184,16],[36,198,184,16]],function(i){go(["ep2-title","ep1-deadman","select"][i]);});ep1complete(g);}
  else if(scene==="ep2-open"){EP2.update(dt);EP2.draw(g);if(EP2.sail&&EP2.sail()){EP2.clearSail();go("ep2-boat");}else if(EP2.done()){ep2s=EP2.stats();go("ep2-complete");}}
  else if(scene==="ep2-boat"){boatStep(dt);}
  else if(scene==="central1"){C1.update(dt);C1.draw(g);}
  else if(scene==="ep2-complete"){menuInput([0,1,2],[[20,158,216,16],[20,178,216,16],[20,198,216,16]],function(i){go(i===0?"ep2-boat":i===1?"ep2-open":"select");});ep2complete(g);}
  if(fadeIn>0)UI.fade(g,fadeIn);
  setLabel();
  IN.endFrame();
}
function boot(){
  var s=params.get("scene")||"title",ff=parseFloat(params.get("ff")||"0");
  if(s==="complete"){stats={cargo:+(params.get("cargo")||4),time:+(params.get("time")||207),evaded:+(params.get("evaded")||2)};}
  if(s==="ep1-complete"){ep1s={time:+(params.get("time")||312),evaded:+(params.get("evaded")||3),likes:+(params.get("likes")||2150),ups:+(params.get("ups")||1),rpg:RPG.load()};}
  var opt={ff:ff,beat:parseInt(params.get("beat")||"0",10)};
  if(params.get("at")){opt.at=params.get("at").split(",").map(Number);}
  if(params.get("scan"))opt.scan=true;if(params.get("cargo")&&s==="gameplay")opt.cargo=+params.get("cargo");
  if(params.get("map"))opt.map=true;if(params.get("jog"))opt.jog=true;if(params.get("reset"))opt.reset=true;if(params.get("codec"))opt.codec=true;
  if(SCENES.indexOf(s)<0)s="title";
  if(["ep1-gameplay","ep1-incin-inside","ep1-incin-escape","ep1-incinerator","ep1-amelie","ep1-complete"].indexOf(s)>=0)BBL.unlock();
  if(params.get("breath"))IN.held.breath=1;
  go(s,opt);fadeIn=0;
  if((s==="gameplay"||s==="ep1-gameplay"||s==="ep1-order2")&&ff){var n=0,G=s==="gameplay"?GP:s==="ep1-order2"?E2:E1;while(n<ff){G.update(0.05);n+=0.05;}}
  requestAnimationFrame(frame);
}
window.addEventListener("load",boot);
window.GAME={go:function(name,opt){go(name,opt);},scene:function(){return scene;}};
})();
