/* Part 3: playable isometric gameplay - cargo pickup, BT stealth stretch, Central Knot City delivery */
(function(){
'use strict';
var GP=window.GP={};
var W=256,H=224,N=MAP.N,T=MAP.T,HEAR=MAP.HEAR,CITY=MAP.city,TERM=MAP.terminal;
var M,sam,crates,bts,pulse,tarT,toasts,st,cam,fade,fin,rain,prompt,deliver,odra,proMap=false,proMapCv={};
function iso(x,y){return [(x-y)*16,(x+y)*8];}
function solidAt(x,y){return MAP.solid(M,Math.floor(x),Math.floor(y));}
function blocked(x,y){var r=0.22;return solidAt(x-r,y-r)||solidAt(x+r,y-r)||solidAt(x-r,y+r)||solidAt(x+r,y+r);}
function say(who,text,t){toasts.push({who:who,text:text,t:t||3.6});}
GP.start=function(o){
  o=o||{};M=MAP.build();
  sam={x:MAP.start.x,y:MAP.start.y,face:1,anim:0,stun:0,blood:100,stam:100,lock:0,holdingBreath:false,cargo:0,regen:0,flash:0,scanCd:0};
  if(o.at){sam.x=o.at[0];sam.y=o.at[1];}
  if(o.cargo)sam.cargo=o.cargo;
  crates=MAP.crates.map(function(c,i){return {x:c.x,y:c.y,got:i<sam.cargo,ping:0,ph:i};});
  bts=MAP.bts.map(function(b,i){return {x:b.x,y:b.y,hx:b.x,hy:b.y,r:b.r,state:"patrol",tx:b.x,ty:b.y,wt:0,rev:0,cool:0,enc:false,grabbed:false,face:1,al:0,lose:0,i:i,heard:0};});
  pulse=null;tarT=0;toasts=[];fin=false;fade={t:0,respawn:false};prompt=null;deliver=0;odra=0;proMap=false;proMapCv={};
  st={time:0,evaded:0,deaths:0,heart:0,said:{},tick:0,heard:0};
  cam={x:sam.x,y:sam.y};
  rain=[];for(var i=0;i<70;i++)rain.push({x:(i*37)%300,y:(i*91)%240,s:150+(i%5)*22});
  SND.setMood("calm");SND.rain(1);
  say("SAM","Ping cargo with SCAN, pick it up with GRAB. Hold BREATH to go silent near BTs.",5);
  if(o.scan){doScan();pulse.r=4;crates.forEach(function(c){c.ping=6;});bts.forEach(function(b){b.rev=5;});tarT=5;}
};
GP.debug=function(){return {sam:sam,bts:bts,crates:crates,st:st,M:M};};
GP.stats=function(){return {cargo:sam.cargo,time:st.time,evaded:st.evaded};};
function doScan(){
  if(sam.scanCd>0)return;sam.scanCd=1.8;pulse={r:0,prev:0};SND.ping();sam.flash=0.5;
}
function respawn(){
  st.deaths++;sam.x=MAP.start.x;sam.y=MAP.start.y;sam.blood=70;sam.stam=100;sam.stun=0;
  bts.forEach(function(b){b.state="patrol";b.x=b.hx;b.y=b.hy;b.al=0;});
  say("SAM","Blacked out... back at the shelter. Quieter this time.",4);
}
function menuCfg(){return {title:"PROLOGUE",status:["PROLOGUE: PORTER",["CARGO "+sam.cargo+" / 4","#d6b247"],["BLOOD "+Math.round(sam.blood)+"%  STAM "+Math.round(sam.stam)+"%","#c6d4e2"]],
  controls:[["WASD","MOVE"],["X/C","SCAN"],["E","GRAB"],["SHIFT","BREATH"],["M","MAP"],["P/ESC","MENU"],["V","MAP STYLE"],["N","MUTE"]]};}
GP.update=function(dt){
  if(fin)return;
  if(CUFF.isOpen()){var a=CUFF.update();if(a==="map"){proMap=true;SND.sel();}return;}
  if(proMap){if(IN.ed.map||IN.ed.skip||IN.ed.menu){proMap=false;if(IN.ed.menu)CUFF.show(menuCfg());else SND.sel();return;}
    IN.taps.forEach(function(t){var B=CUFF.PRO_BTNS;if(UI.hit(t,B.close[0],B.close[1],B.close[2],B.close[3])){proMap=false;SND.sel();}
      else if(UI.hit(t,B.style[0],B.style[1],B.style[2],B.style[3])){MAPSTYLE.toggle();}});
    if(IN.ed.style)MAPSTYLE.toggle();
    if(IN.ed.grab&&!IN.taps.length){proMap=false;SND.sel();}
    return;}
  if(IN.ed.menu||IN.ed.skip){CUFF.show(menuCfg());return;} /* v34: Esc/Backspace opens the Cufflinks menu */
  if(IN.ed.map){proMap=true;SND.sel();return;}
  st.time+=dt;var ax=IN.axis();
  if(deliver>0){deliver-=dt;if(deliver<=0)fin=true;return;}
  if(fade.t>0){fade.t-=dt;if(fade.t<=0&&fade.respawn){fade.respawn=false;respawn();}}
  if(sam.scanCd>0)sam.scanCd-=dt;if(sam.flash>0)sam.flash-=dt;
  if(IN.ed.scan)doScan();
  /* ---- breath: held button + stamina decides silence ---- */
  if(sam.lock>0)sam.lock-=dt;
  var wantHold=!!IN.held.breath&&sam.stam>0&&sam.lock<=0&&fade.t<=0;
  if(wantHold){sam.holdingBreath=true;sam.stam-=14*dt;sam.regen=0.35;
    if(sam.stam<=0){sam.stam=0;sam.lock=1.0;sam.holdingBreath=false;SND.gasp();say("SAM","*gasp* Out of air!",1.4);}}
  else{sam.holdingBreath=false;sam.regen-=dt;if(sam.regen<=0)sam.stam=Math.min(100,sam.stam+26*dt);}
  var silent=sam.holdingBreath;
  /* ---- move ---- */
  var moving=false;
  if(sam.stun>0)sam.stun-=dt;
  else if(fade.t<=0&&(ax.x||ax.y)){
    var wx=ax.x+ax.y,wy=ax.y-ax.x,l=Math.hypot(wx,wy);wx/=l;wy/=l;
    var tx=Math.floor(sam.x),ty=Math.floor(sam.y),tt=M[ty]?M[ty][tx]:0;
    var sp=3.4-sam.cargo*0.2;if(tt===T.WATER)sp*=0.62;if(tt===T.TAR){sp*=0.5;sam.blood-=4*dt;}if(silent)sp*=0.6;
    var nx=sam.x+wx*sp*dt,ny=sam.y+wy*sp*dt;
    if(!blocked(nx,sam.y))sam.x=nx;if(!blocked(sam.x,ny))sam.y=ny;
    if(ax.x)sam.face=ax.x>0?1:-1;moving=true;sam.anim+=dt*(silent?4:9);
  }
  sam.moving=moving;
  /* ---- act: crates / terminal ---- */
  prompt=null;
  var best=null,bd=1.6;crates.forEach(function(c){if(c.got)return;var d=Math.hypot(c.x-sam.x,c.y-sam.y);if(d<bd){bd=d;best=c;}});
  if(best)prompt={x:best.x,y:best.y,t:"GRAB",kind:"grab"};
  var td=Math.hypot(TERM.x-sam.x,TERM.y-sam.y);
  if(!best&&td<2.8)prompt={x:TERM.x,y:TERM.y-0.6,t:sam.cargo>=4?"SELECT: DELIVER":"NEED 4/4 CARGO",kind:"select"};
  if(IN.ed.grab&&sam.stun<=0){
    if(best){best.got=true;sam.cargo++;SND.pickup();say("SAM",sam.cargo<4?"Crate secured. "+(4-sam.cargo)+" more on the ridge.":"All cargo on my back. Past the BTs, then Central Knot City.",3);}
    else if(td<2.8){
      if(sam.cargo>=4){deliver=2.0;SND.chime();st.delivered=1;return;}
      say("SAM","Mama needs all 4 crates. Still "+(4-sam.cargo)+" out on the ridge.",2.5);}
  }
  /* ---- scan pulse ---- */
  if(pulse){pulse.prev=pulse.r;pulse.r+=dt*9;
    crates.forEach(function(c){var d=Math.hypot(c.x-sam.x,c.y-sam.y);if(!c.got&&d<=pulse.r&&d>pulse.prev-0.1)c.ping=7;});
    bts.forEach(function(b){var d=Math.hypot(b.x-sam.x,b.y-sam.y);if(d<=pulse.r&&d>pulse.prev-0.1){b.rev=5;}});
    MAP.tars.forEach(function(p){if(Math.hypot(p[0]-sam.x,p[1]-sam.y)<=pulse.r+2)tarT=6;});
    if(pulse.r>11)pulse=null;}
  crates.forEach(function(c){if(c.ping>0)c.ping-=dt;});if(tarT>0)tarT-=dt;
  /* ---- BTs: they only HEAR Sam when he is NOT holding his breath ---- */
  var nearest=99;
  bts.forEach(function(b){
    var d=Math.hypot(b.x-sam.x,b.y-sam.y);nearest=Math.min(nearest,d);if(b.rev>0)b.rev-=dt;if(b.al>0)b.al-=dt;
    var hear=silent?0:HEAR;                          /* breath held => hearing radius is exactly 0 */
    var canHear=hear>0&&d<hear&&sam.stun<=0&&fade.t<=0;
    if(b.state==="patrol"){
      b.wt-=dt;if(b.wt<=0){b.wt=2+Math.random()*2;b.tx=b.hx+(Math.random()*2-1)*b.r;b.ty=b.hy+(Math.random()*2-1)*b.r;}
      var dx=b.tx-b.x,dy=b.ty-b.y,l=Math.hypot(dx,dy);if(l>0.1){b.x+=dx/l*0.6*dt;b.y+=dy/l*0.6*dt;}
      if(canHear){b.state="chase";b.al=1.2;b.grabbed=false;b.lose=0;b.heard++;st.heard++;SND.alert();SND.rumble(0.9);
        if(!st.said.bt){st.said.bt=1;say("SAM","A BT heard me! Hold BREATH and stay still, it will lose me.",4);}}
    }else if(b.state==="chase"){
      var dx2=sam.x-b.x,dy2=sam.y-b.y,l2=Math.hypot(dx2,dy2);if(dx2)b.face=dx2>0?1:-1;
      if(silent){b.lose+=dt;var sp3=0.5;if(l2>0.01&&l2>1.2){b.x+=dx2/l2*sp3*dt;b.y+=dy2/l2*sp3*dt;}
        if(b.lose>0.9){b.state="patrol";b.lose=0;b.al=0;}}
      else{b.lose=0;if(l2>0.01){b.x+=dx2/l2*2.0*dt;b.y+=dy2/l2*2.0*dt;}if(d>9)b.state="patrol";}
    }else{
      b.cool-=dt;var hx=b.hx-b.x,hy=b.hy-b.y,hl=Math.hypot(hx,hy);if(hl>0.1){b.x+=hx/hl*1.4*dt;b.y+=hy/hl*1.4*dt;}
      if(b.cool<=0)b.state="patrol";
    }
    /* physical contact with the BT hitbox (centre) is a grab, even while silent */
    if(d<0.5&&b.state!=="retreat"&&fade.t<=0&&sam.stun<=0){
      sam.blood-=silent?12:22;sam.stun=0.9;b.grabbed=true;b.state="retreat";b.cool=2.6;SND.stomp();SND.rumble(0.6);
      var kx=sam.x-b.x,ky=sam.y-b.y,kl=Math.hypot(kx,ky)||1;var px=sam.x+kx/kl*1.2,py=sam.y+ky/kl*1.2;if(!blocked(px,py)){sam.x=px;sam.y=py;}
      say("SAM","Tar grabbed me! Walk AROUND them, do not bump a BT.",3);
    }
    if(!b.enc&&d<5){b.enc=true;b.grabbed=false;}
    if(b.enc&&d>7){b.enc=false;if(!b.grabbed&&b.heard===0)st.evaded++;b.grabbed=false;}
  });
  /* ---- audio: Odradek stays calm while silent ---- */
  st.heart-=dt;
  if(silent){if(st.heart<=0){st.heart=1.1;SND.heart(0.18);}SND.setMood("calm");}
  else if(nearest<7){st.tick-=dt;if(st.tick<=0){st.tick=0.12+nearest*0.04;SND.tick();}
    if(st.heart<=0){st.heart=0.4+nearest*0.1;SND.heart(Math.max(0.3,1-nearest/9));}SND.setMood("tense");}
  else SND.setMood("calm");
  odra=silent?0:(nearest<7?1:0);
  /* ---- blood ---- */
  if(sam.blood<=0&&fade.t<=0){fade={t:1.6,respawn:true};SND.boom();sam.blood=0;}
  else if(sam.blood<100&&!bts.some(function(b){return b.state==="chase";}))sam.blood=Math.min(100,sam.blood+0.5*dt);
  if(!st.said.stream&&Math.floor(sam.x)+Math.floor(sam.y)>=23){st.said.stream=1;say("SAM","Stream ahead. Past it the ground turns to tar. BTs everywhere...",4);}
  if(!st.said.city&&sam.cargo>=4&&Math.floor(sam.x)+Math.floor(sam.y)>=54){st.said.city=1;say("SAM","Central Knot City. Press SELECT at the terminal by the front gate.",4);}
  if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
  var c=cam;c.x+=(sam.x-c.x)*Math.min(1,dt*6);c.y+=(sam.y-c.y)*Math.min(1,dt*6);
};
function ellipsePts(g,k,cx,cy,rx,ry,dashed){
  var n=Math.max(24,Math.round((rx+ry)*3));
  for(var i=0;i<n;i++){if(dashed&&(i&2))continue;var a=i/n*Math.PI*2;g.fillStyle=k;g.fillRect(Math.round(cx+Math.cos(a)*rx),Math.round(cy+Math.sin(a)*ry),1,1);}
}
function shadow(g,x,y,rx){g.fillStyle="#07090e";for(var i=-rx;i<=rx;i++){var h=Math.round(2*Math.sqrt(Math.max(0,1-i*i/(rx*rx))));g.fillRect(x+i,y-h+1,1,h*1+1);}}
function proCol(t){var E=MAPSTYLE.eastern();
  if(E){if(t===T.GRASS)return "#3f4e2c";if(t===T.ROCK)return "#566273";if(t===T.WATER)return "#27b4e0";if(t===T.CLIFF)return "#7b8797";if(t===T.TAR)return "#3a1c2e";if(t===T.CAVE)return "#262e3b";if(t===T.PATH)return "#8e6a4c";if(t===T.CONC)return "#aab5c2";if(t===T.BUILD)return "#e8eef4";return "#3a4455";}
  if(t===T.GRASS)return "#4e6040";if(t===T.ROCK)return "#68665c";if(t===T.WATER)return "#2a5680";if(t===T.CLIFF)return "#3a3f49";if(t===T.TAR)return "#4a3a60";if(t===T.CAVE)return "#2c3038";if(t===T.PATH)return "#8a7448";if(t===T.CONC)return "#6c7480";if(t===T.BUILD)return "#9aa4b0";return "#4e6040";}
function buildProMap(){var E=MAPSTYLE.eastern(),key=E?"e":"c";if(proMapCv[key])return proMapCv[key];
  var o=document.createElement("canvas");o.width=256;o.height=224;var g=o.getContext("2d");
  for(var y=0;y<N;y++)for(var x=0;x<N;x++){var t=M[y][x];g.fillStyle=proCol(t);
    if(E){var px=128+(x-y)*2.6,py=34+(x+y)*1.3; /* diamond */
      for(var j=0;j<3;j++){var w=Math.round(2.6*(3-j)/1.0);g.fillRect(Math.round(px)-Math.round(2.6)+0,Math.round(py)+j,0,0);}
      isoDiamond(g,px,py,2.6,1.3);}
    else{var s=3.4,ox=Math.round(128-N*s/2),oy=30;g.fillRect(Math.round(ox+x*s),Math.round(oy+y*s),Math.ceil(s),Math.ceil(s));
      if(MAP.h2(x,y)>0.8&&t===T.GRASS){g.fillStyle="#435436";g.fillRect(Math.round(ox+x*s)+1,Math.round(oy+y*s)+1,1,1);}}}
  proMapCv[key]=o;return o;}
function isoDiamond(g,cx,cy,a,b){g.beginPath();g.moveTo(cx,cy-b);g.lineTo(cx+a,cy);g.lineTo(cx,cy+b);g.lineTo(cx-a,cy);g.closePath();g.fill();}
function proPt(x,y){if(MAPSTYLE.eastern())return [128+(x-y)*2.6,34+(x+y)*1.3];var s=3.4,ox=Math.round(128-N*s/2);return [ox+x*s,30+y*s];}
function drawProMap(g){var now=performance.now()/1000,E=MAPSTYLE.eastern();
  g.fillStyle="#07090e";g.fillRect(0,0,256,224);
  if(E){for(var y=0;y<224;y+=2)for(var x=(y&2)?0:2;x<256;x+=4){g.fillStyle="#0a0d14";g.fillRect(x,y,2,2);}}
  else UI.box(g,2,2,252,220,"#0b111c");
  g.drawImage(buildProMap(),0,0);
  function mark(x,y,col,lab,lc){var p=proPt(x,y),px=Math.round(p[0]),py=Math.round(p[1]);g.fillStyle="#05070b";g.fillRect(px-3,py-3,6,6);g.fillStyle=col;g.fillRect(px-2,py-2,4,4);if(lab)FONT.draw(g,lab,px+5,py-4,lc||"#e8eef4","#05070b");}
  crates.forEach(function(c){if(!c.got)mark(c.x,c.y,c.ping>0?"#9cf2ff":"#ffe048");});
  MAP.bts.forEach(function(b){var p=proPt(b.x,b.y);g.fillStyle="#7a5a96";g.fillRect(Math.round(p[0])-2,Math.round(p[1])-2,4,4);});
  mark(TERM.x,TERM.y,((now*3)|0)%2?"#d6b247":"#ffffff");{var kp=proPt(TERM.x,TERM.y);FONT.draw(g,"CENTRAL KNOT",Math.min(Math.round(kp[0])+5,250-72),Math.round(kp[1])-12,"#d6b247","#05070b");}
  var sp=proPt(sam.x,sam.y),ux=Math.round(sp[0]),uy=Math.round(sp[1]);
  g.fillStyle="#ff3a3a";g.fillRect(ux-6,uy,4,1);g.fillRect(ux+3,uy,4,1);g.fillRect(ux,uy-4,1,3);g.fillRect(ux,uy+2,1,3);
  g.fillStyle="#ffffff";g.fillRect(ux-1,uy-1,3,3);FONT.draw(g,"YOU",ux+7,uy-9,"#ffffff","#b02020");
  var B=CUFF.PRO_BTNS;
  if(E){g.fillStyle="#0b0f16";g.fillRect(3,3,250,19);FONT.draw(g,"CUFFLINKS - PROLOGUE",8,8,"#9cf2ff","#05070b");}
  else{g.fillStyle="#0b0f16";g.fillRect(0,0,256,22);g.fillStyle="#2a3a4c";g.fillRect(0,22,256,1);FONT.draw(g,"MAP",8,8,"#9cf2ff","#05070b");FONT.draw(g,"PROLOGUE HIGHLANDS",32,8,"#aab5c2","#05070b");}
  MAPSTYLE.pill(g,B.style);
  g.fillStyle="#0b0f16";g.fillRect(0,186,256,38);g.fillStyle="#2a3a4c";g.fillRect(0,186,256,1);
  FONT.draw(g,sam.cargo<4?"CARGO "+sam.cargo+"/4 - FIND CRATES":"DELIVER TO CENTRAL KNOT",8,189,"#d6b247","#05070b");
  UI.button(g,"CLOSE",B.close[0],B.close[1],B.close[2],B.close[3],true);
  FONT.draw(g,"BT",28,203,"#b08ad0","#05070b");FONT.draw(g,"CARGO",70,203,"#ffe048","#05070b");
}
GP.draw=function(g){
  if(CUFF.isOpen()){CUFF.draw(g);return;}
  if(proMap){drawProMap(g);return;}
  var c=iso(cam.x,cam.y),ox=Math.round(128-c[0]),oy=Math.round(112-c[1]),now=performance.now()/1000,wf=Math.floor(now*2.5)%3,tf=Math.floor(now*1.5)%2;
  var silent=sam.holdingBreath;
  g.drawImage(SPR.voidbg,0,0);
  var ents=[];
  function P(x,y){var s=iso(x,y);return [Math.round(s[0]+ox),Math.round(s[1]+oy)];}
  ents.push({k:4,d:2,f:function(){var p=P(2.5,1.5);g.drawImage(SPR.cave,p[0]-32,p[1]-46);}});
  ents.push({k:Math.floor(MAP.trike.x)+Math.floor(MAP.trike.y)+0.5,d:0,f:function(){var p=P(MAP.trike.x,MAP.trike.y);shadow(g,p[0],p[1]+2,14);g.drawImage(SPR.trike,p[0]-23,p[1]-26);
    if(((now*4)|0)%3===0){g.fillStyle="#9cf2ff";g.fillRect(p[0]+4,p[1]-22,1,1);g.fillRect(p[0]-9,p[1]-12,1,1);}}});
  /* delivery terminal + Mama hologram */
  ents.push({k:Math.floor(TERM.x)+Math.floor(TERM.y)+0.5,d:5,f:function(){
    var p=P(TERM.x,TERM.y),near=Math.hypot(TERM.x-sam.x,TERM.y-sam.y);
    var pulseR=1.1+0.15*Math.sin(now*4),on=sam.cargo>=4;
    ellipsePts(g,on?"#9cf2ff":"#17607c",p[0],p[1],pulseR*22.6,pulseR*11.3);ellipsePts(g,on?"#28b8e0":"#0d3a52",p[0],p[1],(pulseR-0.35)*22.6,(pulseR-0.35)*11.3,true);
    g.fillStyle=on?"rgba(40,184,224,0.35)":"rgba(23,96,124,0.3)";
    for(var i=-18;i<=18;i++){var hh=Math.round(8*Math.sqrt(Math.max(0,1-i*i/324)));if(((i+hh)&1)===0)g.fillRect(p[0]+i,p[1]-hh,1,hh*2);}
    g.drawImage(SPR.terminal,p[0]-12,p[1]-30);
    if(near<10&&(((now*14)|0)%9!==0)){var hy=p[1]-34+Math.round(Math.sin(now*3)*2);g.drawImage(SPR.mamaHolo,p[0]-8,hy-26);
      g.fillStyle="#28b8e0";g.fillRect(p[0]-8,hy+1,16,1);}
    if(on){var bob=Math.round(Math.sin(now*6)*2);FONT.draw(g,"\u25BC",p[0]-3,p[1]-80+bob,"#d6b247","#05070b");}}});
  MAP.markers.forEach(function(m,i){ents.push({k:Math.floor(m.x)+Math.floor(m.y)+0.5,d:1,f:function(){
    var p=P(m.x,m.y),on=pulse||tarT>0||sam.flash>0;g.fillStyle="#1b212c";g.fillRect(p[0]-1,p[1]-8,3,9);g.fillStyle="#566273";g.fillRect(p[0],p[1]-8,1,8);
    g.fillStyle=on||((now*2+i)%3<0.4)?"#9cf2ff":"#17607c";g.fillRect(p[0]-1,p[1]-10,3,2);}});});
  crates.forEach(function(cr){if(cr.got)return;ents.push({k:Math.floor(cr.x)+Math.floor(cr.y)+0.5,d:cr.x+cr.y,f:function(){
    var p=P(cr.x,cr.y);shadow(g,p[0],p[1]+3,8);
    if(cr.ping>0){g.drawImage(SPR.crateGlow,p[0]-12,p[1]-17);}
    g.drawImage(SPR.crate,p[0]-11,p[1]-18);
    if(cr.ping>0){var bob=Math.round(Math.sin(now*6)*2);FONT.draw(g,"\u25BC",p[0]-3,p[1]-31+bob,"#9cf2ff","#05070b");}}});});
  bts.forEach(function(b){ents.push({k:Math.floor(b.x)+Math.floor(b.y)+0.5,d:b.x+b.y,f:function(){
    var p=P(b.x,b.y),dd=Math.hypot(b.x-sam.x,b.y-sam.y),bob=Math.round(Math.sin(now*2+b.i)*2),fr=Math.floor(now*2+b.i)%2;
    var vis=b.rev>0,near=dd<3.2;
    if(vis||near){
      g.globalAlpha=near&&!vis?0.55+0.25*Math.sin(now*9):1;
      shadow(g,p[0],p[1]+2,9);
      var spr=vis?SPR.btCyan[fr]:SPR.bt[fr];
      g.save();if(b.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(spr,-10,p[1]-34+bob);}else g.drawImage(spr,p[0]-10,p[1]-34+bob);g.restore();
      g.globalAlpha=1;
      if(vis&&!silent){ellipsePts(g,"#17607c",p[0],p[1],HEAR*22.6,HEAR*11.3,true);}
      if(b.state==="chase")FONT.draw(g,"!",p[0]-2,p[1]-44+bob,"#c75a3a","#05070b");
      else if(b.state==="patrol"&&silent&&dd<5)FONT.draw(g,"?",p[0]-2,p[1]-44+bob,"#78838f","#05070b");
    }else{
      g.fillStyle="#10141c";for(var i=0;i<5;i++){g.fillRect(p[0]+Math.round(Math.sin(now*1.7+i*1.3)*7),p[1]-Math.round(8+Math.abs(Math.sin(now+i))*12),1,1);}
      g.fillStyle="#262e3b";g.fillRect(p[0]-4+((now*3|0)%3),p[1]-2,8,1);
    }}});});
  ents.push({k:Math.floor(sam.x)+Math.floor(sam.y)+0.5,d:sam.x+sam.y+0.01,f:function(){
    var p=P(sam.x,sam.y),fr=sam.moving?Math.floor(sam.anim)%4:0,bob=sam.moving&&(fr&1)?-1:0;
    shadow(g,p[0],p[1]+2,7);
    if(silent){ellipsePts(g,"#28b8e0",p[0],p[1],(0.9+0.1*Math.sin(now*3))*22.6*0.6,(0.9+0.1*Math.sin(now*3))*11.3*0.6,true);}
    for(var i=0;i<sam.cargo;i++){g.drawImage(SPR.crateMini,p[0]-sam.face*9-6,p[1]-16-i*6+bob);}
    g.save();if(sam.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(SPR.sam[fr],-8,p[1]-25+bob);}else g.drawImage(SPR.sam[fr],p[0]-8,p[1]-25+bob);g.restore();
    var sx=p[0]+sam.face*5-1,sy=p[1]-17+bob;
    if(odra){var a=((now*14)|0)%2;g.fillStyle=a?"#c75a3a":"#9cf2ff";g.fillRect(sx+3*sam.face-1,sy-1,3,3);g.fillStyle="#05070b";g.fillRect(sx+3*sam.face,sy,1,1);}
    else if(sam.flash>0||((now*1.5)|0)%2===0){g.fillStyle=silent?"#17607c":"#9cf2ff";g.fillRect(sx+3*sam.face,sy,1,1);}
    if(silent){var bx=p[0]-21,by=p[1]-52;UI.box(g,bx,by,42,13,"#0d3a52");FONT.draw(g,"SILENT",bx+4,by+3,"#9cf2ff","#05070b");
      var bb=Math.floor(now*2)%3;g.fillStyle="#9cf2ff";g.fillRect(p[0]+14,p[1]-34-bb*3,2,2);g.fillRect(p[0]+17,p[1]-39-bb*3,1,1);}
    if(sam.stun>0){FONT.draw(g,"!",p[0]-2,p[1]-38,"#c75a3a","#05070b");}}});
  ents.sort(function(a,b){return a.k-b.k||a.d-b.d;});
  var ei=0;
  for(var d=0;d<=2*(N-1);d++){
    for(var x=Math.max(0,d-N+1);x<=Math.min(N-1,d);x++){
      var y=d-x,sx=(x-y)*16+ox,sy=(x+y)*8+oy;
      if(sx<-24||sx>W+24||sy<-90||sy>H+60)continue;
      var t=M[y][x],h2=MAP.h2(x,y),img;
      if(t===T.CLIFF){var tall=(x===0||y===0||x===N-1||y===N-1);img=tall?SPR.cliffTall:SPR.cliff;g.drawImage(img,sx-16,sy-8-(tall?30:16));continue;}
      if(t===T.BUILD){img=SPR.wallFor(x,y,CITY);g.drawImage(img,sx-16,sy-8-(img.height-16));continue;}
      var GX=window.CR1GFX;
      if(GX&&GX.paintKind&&t!==T.CAVE){GX.paintKind(g,t===T.WATER?"water":t===T.TAR?"tar":t===T.ROCK?"rock":t===T.PATH?"path":t===T.CONC?"scree":"grass",x,y,sx,sy);}
      else{if(t===T.WATER)img=SPR.water[wf];else if(t===T.TAR)img=SPR.tar[tf];else if(t===T.ROCK)img=SPR.rock[h2>0.5?1:0];
      else if(t===T.CAVE)img=SPR.cavefloor;else if(t===T.PATH)img=SPR.path;else if(t===T.CONC)img=SPR.conc[(x+y)%5===0?1:0];else img=SPR.grass[Math.floor(h2*3)%3];
      g.drawImage(img,sx-16,sy-8);}
      if((t===T.GRASS||t===T.ROCK)&&h2>0.82)g.drawImage(((now*0.7+h2*5)|0)%2?SPR.puddle:SPR.puddle2,sx-16,sy-8);
      if(t===T.TAR&&tarT>0)g.drawImage(SPR.pingTile,sx-16,sy-8);
    }
    while(ei<ents.length&&ents[ei].k<d+1){ents[ei].f();ei++;}
  }
  while(ei<ents.length){ents[ei].f();ei++;}
  if(pulse){var sp=P(sam.x,sam.y);ellipsePts(g,"#9cf2ff",sp[0],sp[1],pulse.r*22.6,pulse.r*11.3);ellipsePts(g,"#28b8e0",sp[0],sp[1],pulse.r*22.6-3,pulse.r*11.3-1.5,true);ellipsePts(g,"#17607c",sp[0],sp[1],Math.max(0,pulse.r-1)*22.6,Math.max(0,pulse.r-1)*11.3,true);}
  /* off-screen markers: crates (cyan) and the terminal once all cargo is loaded (gold) */
  function edge(wx,wy,col){var p=P(wx,wy);
    if(p[0]<8||p[0]>W-8||p[1]<44||p[1]>H-40){var ax=Math.max(8,Math.min(W-8,p[0])),ay=Math.max(44,Math.min(H-44,p[1]));g.fillStyle="#05070b";g.fillRect(ax-3,ay-3,7,7);g.fillStyle=col;g.fillRect(ax-2,ay-2,5,5);}}
  crates.forEach(function(cr){if(!cr.got&&cr.ping>0)edge(cr.x,cr.y,"#9cf2ff");});
  if(sam.cargo>=4)edge(TERM.x,TERM.y,((now*3)|0)%2?"#d6b247":"#ffffff");
  g.fillStyle="#8fa6b8";
  rain.forEach(function(r){r.y+=r.s*0.016;r.x-=r.s*0.006;if(r.y>H+6){r.y=-6;r.x=(r.x*7+now*50)%(W+60);}if(r.x<-6)r.x+=W+12;g.fillRect(Math.round(r.x),Math.round(r.y),1,3);g.fillRect(Math.round(r.x)-1,Math.round(r.y)+3,1,1);});
  g.drawImage(SPR.vig,0,0);
  if(silent){g.drawImage(SPR.vig,0,0);g.fillStyle="#28b8e0";for(var q=0;q<256;q+=2){g.fillRect(q,0,1,1);g.fillRect(q+1,223,1,1);}}
  if(prompt){var pp=P(prompt.x,prompt.y);var w=prompt.t.length*6+8,bx=Math.max(2,Math.min(W-w-2,pp[0]-w/2));UI.box(g,bx,pp[1]-52,w,16);FONT.draw(g,prompt.t,bx+4,pp[1]-48,"#9cf2ff");}
  proHud(g,silent);
  if(sam.scanCd>0.0)UI.bar(g,176,36,76,3,1-sam.scanCd/1.8,"#28b8e0","#17607c");
  if(toasts.length){var ts=toasts[0];UI.dialog(g,ts.who,ts.text,999,false,136,52);}
  if(deliver>0){UI.box(g,24,78,208,48,"#0d3a52");FONT.center(g,"DELIVERY COMPLETE",88,"#9cf2ff","#05070b",2);
    FONT.center(g,"LIKES + "+(1200+sam.cargo*128),110,"#d6b247","#05070b");for(var hh=0;hh<3;hh++)g.drawImage(SPR.heart,100+hh*20,68);}
  if(fade.t>0){UI.fade(g,Math.min(1,(1.6-fade.t)*1.8));if(fade.t<1.2)FONT.center(g,"VOIDOUT!",100,"#9cf2ff","#05070b",2);}
};
function proHud(g,silent){
  UI.box(g,4,4,108,28);FONT.draw(g,"BLOOD",10,8,"#ff9a8a","#05070b");UI.bar(g,46,8,60,6,sam.blood/100,"#c75a3a","#5a2420");
  FONT.draw(g,"STAMINA",10,21,silent?"#9cf2ff":"#d6e0a0","#05070b");UI.bar(g,58,21,48,6,sam.stam/100,silent?"#28b8e0":"#7d8c4f",silent?"#17607c":"#3f4e2c");
  UI.box(g,116,4,56,16,silent?"#0d3a52":"#131a26");var md=silent?"SILENT":"WALK";FONT.draw(g,md,144-md.length*3,8,silent?"#9cf2ff":"#aab5c2","#05070b");
  UI.box(g,176,4,76,30,"#131c2b");FONT.draw(g,"CARGO KG",182,8,"#9cf2ff","#05070b");
  var kg=String(Math.round(sam.cargo*25));while(kg.length<3)kg="0"+kg;FONT.draw(g,kg+" / 100",182,20,"#e8eef4","#05070b");
  UI.box(g,4,192,248,28);FONT.draw(g,"PROLOGUE: PORTER",11,197,"#9cf2ff","#05070b");
  var tn=M[Math.floor(sam.y)][Math.floor(sam.x)],nm=tn===T.WATER?"STREAM":tn===T.TAR?"TAR":tn===T.CAVE?"SHELTER":tn===T.CONC||tn===T.BUILD?"KNOT CITY":tn===T.ROCK?"ROCKY":"HIGHLAND";
  FONT.draw(g,nm,250-nm.length*6-6,197,"#aab5c2","#05070b");
  FONT.draw(g,sam.cargo<4?"CARGO "+sam.cargo+"/4":"DELIVER TO CENTRAL KNOT",11,208,"#d6b247","#05070b");
  g.fillStyle="#27b4e0";g.fillRect(8,218,240,1);
}
GP.done=function(){return fin;};
GP.mapOpen=function(){return proMap;};
GP.label=function(){return CUFF.isOpen()||proMap?"SELECT":prompt&&prompt.kind==='select'?'SELECT':'GRAB';};
})();
