/* Act 3: playable isometric porter gameplay */
(function(){
'use strict';
var GP=window.GP={};
var W=256,H=224,N=MAP.N,T=MAP.T;
var M,sam,crates,bts,pulse,tarT,toasts,st,cam,fade,fin,rain,prompt;
function iso(x,y){return [(x-y)*16,(x+y)*8];}
function solidAt(x,y){return MAP.solid(M,Math.floor(x),Math.floor(y));}
function blocked(x,y){var r=0.22;return solidAt(x-r,y-r)||solidAt(x+r,y-r)||solidAt(x-r,y+r)||solidAt(x+r,y+r);}
function say(who,text,t){toasts.push({who:who,text:text,t:t||3.6});}
GP.start=function(o){
  o=o||{};M=MAP.build();
  sam={x:MAP.start.x,y:MAP.start.y,face:1,anim:0,stun:0,blood:100,stam:100,lock:0,hold:false,cargo:0,regen:0,flash:0,scanCd:0};
  if(o.at){sam.x=o.at[0];sam.y=o.at[1];}
  crates=MAP.crates.map(function(c,i){return {x:c.x,y:c.y,got:false,ping:0,ph:i};});
  bts=MAP.bts.map(function(b,i){return {x:b.x,y:b.y,hx:b.x,hy:b.y,r:b.r,state:"patrol",tx:b.x,ty:b.y,wt:0,rev:0,cool:0,enc:false,grabbed:false,face:1,al:0,lose:0,i:i};});
  pulse=null;tarT=0;toasts=[];fin=false;fade={t:0,respawn:false};prompt=null;
  st={time:0,evaded:0,deaths:0,heart:0,said:{}};
  cam={x:sam.x,y:sam.y};
  rain=[];for(var i=0;i<70;i++)rain.push({x:(i*37)%300,y:(i*91)%240,s:150+(i%5)*22});
  SND.setMood("calm");SND.rain(1);
  say("SAM","Rain again. Ping the cargo with SCAN, then grab it with ACT.",5);
  if(o.scan){doScan();pulse.r=4;crates.forEach(function(c){c.ping=6;});bts.forEach(function(b){b.rev=5;});tarT=5;}
};
GP.stats=function(){return {cargo:sam.cargo,time:st.time,evaded:st.evaded};};
function doScan(){
  if(sam.scanCd>0)return;sam.scanCd=1.8;pulse={r:0,prev:0};SND.ping();sam.flash=0.5;
  if(!st.said.scan){st.said.scan=1;}
}
function respawn(){
  st.deaths++;sam.x=MAP.start.x;sam.y=MAP.start.y;sam.blood=70;sam.stam=100;sam.stun=0;
  bts.forEach(function(b){b.state="patrol";b.x=b.hx;b.y=b.hy;b.al=0;});
  say("SAM","Blacked out... back at the shelter. Careful this time.",4);
}
GP.update=function(dt){
  if(fin)return;
  st.time+=dt;var ax=IN.axis();
  if(fade.t>0){fade.t-=dt;if(fade.t<=0&&fade.respawn){fade.respawn=false;respawn();}}
  if(sam.scanCd>0)sam.scanCd-=dt;if(sam.flash>0)sam.flash-=dt;
  if(IN.ed.scan)doScan();
  /* breath */
  var wantHold=IN.held.breath&&sam.stam>0&&sam.lock<=0;
  if(sam.lock>0)sam.lock-=dt;
  if(wantHold){sam.hold=true;sam.stam-=22*dt;sam.regen=0.6;if(sam.stam<=0){sam.stam=0;sam.lock=2;sam.hold=false;SND.gasp();}}
  else{sam.hold=false;sam.regen-=dt;if(sam.regen<=0)sam.stam=Math.min(100,sam.stam+20*dt);}
  /* move */
  var moving=false;
  if(sam.stun>0)sam.stun-=dt;
  else if(fade.t<=0&&(ax.x||ax.y)){
    var wx=ax.x+ax.y,wy=ax.y-ax.x,l=Math.hypot(wx,wy);wx/=l;wy/=l;
    var tx=Math.floor(sam.x),ty=Math.floor(sam.y),tt=M[ty]?M[ty][tx]:0;
    var sp=3.4-sam.cargo*0.2;if(tt===T.WATER)sp*=0.62;if(tt===T.TAR){sp*=0.5;sam.blood-=4*dt;}if(sam.hold)sp*=0.5;
    var nx=sam.x+wx*sp*dt,ny=sam.y+wy*sp*dt;
    if(!blocked(nx,sam.y))sam.x=nx;if(!blocked(sam.x,ny))sam.y=ny;
    if(ax.x)sam.face=ax.x>0?1:-1;moving=true;sam.anim+=dt*(sam.hold?4:9);
  }
  /* act */
  prompt=null;
  var best=null,bd=1.6;crates.forEach(function(c){if(c.got)return;var d=Math.hypot(c.x-sam.x,c.y-sam.y);if(d<bd){bd=d;best=c;}});
  if(best)prompt={x:best.x,y:best.y,t:"ACT: GRAB"};
  var td=Math.hypot(MAP.truck.x-sam.x,MAP.truck.y-sam.y);
  if(!best&&td<3.4)prompt={x:MAP.truck.x-1.2,y:MAP.truck.y-1.2,t:sam.cargo>=4?"ACT: LOAD":"ACT: TRUCK"};
  if(IN.ed.act&&sam.stun<=0){
    if(best){best.got=true;sam.cargo++;SND.pickup();say("SAM",sam.cargo<4?"Crate secured. "+(4-sam.cargo)+" more on the ridge.":"All cargo on my back. Head for the Corpse Disposal truck.",3);}
    else if(td<3.4){if(sam.cargo<4)say("SAM","Leaving "+(4-sam.cargo)+" crate(s) behind. Move out.",1.5);fin=true;return;}
  }
  if(sam.cargo>=4&&td<2.6){fin=true;return;}
  /* pulse */
  if(pulse){pulse.prev=pulse.r;pulse.r+=dt*9;
    crates.forEach(function(c){var d=Math.hypot(c.x-sam.x,c.y-sam.y);if(!c.got&&d<=pulse.r&&d>pulse.prev-0.1)c.ping=7;});
    bts.forEach(function(b){var d=Math.hypot(b.x-sam.x,b.y-sam.y);if(d<=pulse.r&&d>pulse.prev-0.1){b.rev=5;}});
    MAP.markers.forEach(function(m,i){});
    if(Math.hypot(MAP.tar.x-sam.x,MAP.tar.y-sam.y)<=pulse.r+2)tarT=6;
    if(pulse.r>11)pulse=null;}
  crates.forEach(function(c){if(c.ping>0)c.ping-=dt;});if(tarT>0)tarT-=dt;
  /* BTs */
  var nearest=99;
  bts.forEach(function(b){
    var d=Math.hypot(b.x-sam.x,b.y-sam.y);nearest=Math.min(nearest,d);if(b.rev>0)b.rev-=dt;if(b.al>0)b.al-=dt;
    var rad=sam.hold?1.7:5.5;
    if(b.state==="patrol"){
      b.wt-=dt;if(b.wt<=0){b.wt=2+Math.random()*2;b.tx=b.hx+(Math.random()*2-1)*b.r;b.ty=b.hy+(Math.random()*2-1)*b.r;}
      var dx=b.tx-b.x,dy=b.ty-b.y,l=Math.hypot(dx,dy);if(l>0.1){b.x+=dx/l*0.7*dt;b.y+=dy/l*0.7*dt;}
      if(d<rad&&sam.stun<=0&&fade.t<=0){b.state="chase";b.al=1.2;b.grabbed=false;SND.alert();SND.rumble(0.9);
        if(!st.said.bt){st.said.bt=1;say("SAM","BT! Hold your breath and keep low. Do not run.",4);}}
    }else if(b.state==="chase"){
      var sp2=sam.hold?0.9:2.3,dx2=sam.x-b.x,dy2=sam.y-b.y,l2=Math.hypot(dx2,dy2);if(l2>0.01){b.x+=dx2/l2*sp2*dt;b.y+=dy2/l2*sp2*dt;}
      if(dx2)b.face=dx2>0?1:-1;
      if(d<0.9&&fade.t<=0){sam.blood-=22;sam.stun=0.9;b.grabbed=true;b.state="retreat";b.cool=2.6;SND.stomp();SND.rumble(0.6);
        var kx=sam.x-b.x,ky=sam.y-b.y,kl=Math.hypot(kx,ky)||1;var px=sam.x+kx/kl*1.2,py=sam.y+ky/kl*1.2;if(!blocked(px,py)){sam.x=px;sam.y=py;}}
      if(d>10||(sam.hold&&d>2.5&&(b.lose+=dt)>2.6)){b.state="patrol";b.lose=0;}
      if(!sam.hold)b.lose=0;
    }else{
      b.cool-=dt;var hx=b.hx-b.x,hy=b.hy-b.y,hl=Math.hypot(hx,hy);if(hl>0.1){b.x+=hx/hl*1.4*dt;b.y+=hy/hl*1.4*dt;}
      if(b.cool<=0)b.state="patrol";
    }
    if(!b.enc&&d<5){b.enc=true;b.grabbed=false;}
    if(b.enc&&d>7.5){b.enc=false;if(!b.grabbed){st.evaded++;}b.grabbed=false;}
  });
  /* heartbeat */
  if(nearest<8){st.heart-=dt;if(st.heart<=0){st.heart=0.4+nearest*0.1;SND.heart(Math.max(0.3,1-nearest/9));}SND.setMood("tense");}else SND.setMood("calm");
  /* blood */
  if(sam.blood<=0&&fade.t<=0){fade={t:1.6,respawn:true};SND.boom();sam.blood=0;}
  else if(sam.blood<100&&!bts.some(function(b){return b.state==="chase";}))sam.blood=Math.min(100,sam.blood+0.5*dt);
  if(!st.said.stream&&Math.floor(sam.x)+Math.floor(sam.y)>=23){st.said.stream=1;say("SAM","Stream ahead. Wading slows me down. The truck is past the tar.",4);}
  if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
  var c=cam;c.x+=(sam.x-c.x)*Math.min(1,dt*6);c.y+=(sam.y-c.y)*Math.min(1,dt*6);
};
function ellipsePts(g,k,cx,cy,rx,ry,dashed){
  var n=Math.max(24,Math.round((rx+ry)*3));
  for(var i=0;i<n;i++){if(dashed&&(i&2))continue;var a=i/n*Math.PI*2;g.fillStyle=k;g.fillRect(Math.round(cx+Math.cos(a)*rx),Math.round(cy+Math.sin(a)*ry),1,1);}
}
function shadow(g,x,y,rx){g.fillStyle="#07090e";for(var i=-rx;i<=rx;i++){var h=Math.round(2*Math.sqrt(Math.max(0,1-i*i/(rx*rx))));g.fillRect(x+i,y-h+1,1,h*1+1);}}
GP.draw=function(g){
  var c=iso(cam.x,cam.y),ox=Math.round(128-c[0]),oy=Math.round(112-c[1]),now=performance.now()/1000,wf=Math.floor(now*2.5)%3,tf=Math.floor(now*1.5)%2;
  g.drawImage(SPR.voidbg,0,0);
  var ents=[];
  function P(x,y){var s=iso(x,y);return [Math.round(s[0]+ox),Math.round(s[1]+oy)];}
  ents.push({k:Math.floor(2.5)+Math.floor(1.5)+0.5,d:2,f:function(){var p=P(2.5,1.5);g.drawImage(SPR.cave,p[0]-32,p[1]-46);}});
  ents.push({k:Math.floor(MAP.trike.x)+Math.floor(MAP.trike.y)+0.5,d:0,f:function(){var p=P(MAP.trike.x,MAP.trike.y);shadow(g,p[0],p[1]+2,14);g.drawImage(SPR.trike,p[0]-23,p[1]-26);
    if(((now*4)|0)%3===0){g.fillStyle="#9cf2ff";g.fillRect(p[0]+4,p[1]-22,1,1);g.fillRect(p[0]-9,p[1]-12,1,1);}}});
  ents.push({k:22+22+0.5,d:3,f:function(){var p=P(MAP.truck.x,MAP.truck.y);g.drawImage(SPR.truckIso,p[0]-34,p[1]-40);}});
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
      if(vis){var rr=sam.hold?1.7:5.5;ellipsePts(g,"#17607c",p[0],p[1],rr*22.6,rr*11.3,true);}
    }else{
      g.fillStyle="#10141c";for(var i=0;i<5;i++){g.fillRect(p[0]+Math.round(Math.sin(now*1.7+i*1.3)*7),p[1]-Math.round(8+Math.abs(Math.sin(now+i))*12),1,1);}
      g.fillStyle="#262e3b";g.fillRect(p[0]-4+((now*3|0)%3),p[1]-2,8,1);
    }}});});
  ents.push({k:Math.floor(sam.x)+Math.floor(sam.y)+0.5,d:sam.x+sam.y+0.01,f:function(){
    var p=P(sam.x,sam.y),fr=moving()?Math.floor(sam.anim)%4:0,bob=moving()&&(fr&1)?-1:0;
    shadow(g,p[0],p[1]+2,7);
    for(var i=0;i<sam.cargo;i++){g.drawImage(SPR.crateMini,p[0]-sam.face*9-6,p[1]-16-i*6+bob);}
    g.save();if(sam.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(SPR.sam[fr],-8,p[1]-25+bob);}else g.drawImage(SPR.sam[fr],p[0]-8,p[1]-25+bob);g.restore();
    var sx=p[0]+sam.face*5-1,sy=p[1]-17+bob;
    if(sam.flash>0||((now*3)|0)%2===0){g.fillStyle="#9cf2ff";g.fillRect(sx+3*sam.face,sy,1,1);}
    if(sam.hold){FONT.draw(g,"...",p[0]-9,p[1]-36,"#9cf2ff","#05070b");}
    if(sam.stun>0){FONT.draw(g,"!",p[0]-2,p[1]-38,"#c75a3a","#05070b");}}});
  function moving(){var a=IN.axis();return (a.x||a.y)&&sam.stun<=0;}
  ents.sort(function(a,b){return a.k-b.k||a.d-b.d;});
  var ei=0;
  for(var d=0;d<=2*(N-1);d++){
    for(var x=Math.max(0,d-N+1);x<=Math.min(N-1,d);x++){
      var y=d-x,sx=(x-y)*16+ox,sy=(x+y)*8+oy;
      if(sx<-24||sx>W+24||sy<-40||sy>H+48)continue;
      var t=M[y][x],h2=MAP.h2(x,y),img;
      if(t===T.CLIFF){var tall=(x===0||y===0||x===N-1||y===N-1);img=tall?SPR.cliffTall:SPR.cliff;g.drawImage(img,sx-16,sy-8-(tall?30:16));continue;}
      if(t===T.WATER)img=SPR.water[wf];else if(t===T.TAR)img=SPR.tar[tf];else if(t===T.ROCK)img=SPR.rock[h2>0.5?1:0];
      else if(t===T.CAVE)img=SPR.cavefloor;else if(t===T.PATH)img=SPR.path;else img=SPR.grass[Math.floor(h2*3)%3];
      g.drawImage(img,sx-16,sy-8);
      if((t===T.GRASS||t===T.ROCK)&&h2>0.82)g.drawImage(((now*0.7+h2*5)|0)%2?SPR.puddle:SPR.puddle2,sx-16,sy-8);
      if(t===T.TAR&&tarT>0)g.drawImage(SPR.pingTile,sx-16,sy-8);
    }
    while(ei<ents.length&&ents[ei].k<d+1){ents[ei].f();ei++;}
  }
  while(ei<ents.length){ents[ei].f();ei++;}
  /* scan pulse */
  if(pulse){var sp=P(sam.x,sam.y);ellipsePts(g,"#9cf2ff",sp[0],sp[1],pulse.r*22.6,pulse.r*11.3);ellipsePts(g,"#28b8e0",sp[0],sp[1],pulse.r*22.6-3,pulse.r*11.3-1.5,true);ellipsePts(g,"#17607c",sp[0],sp[1],Math.max(0,pulse.r-1)*22.6,Math.max(0,pulse.r-1)*11.3,true);}
  /* offscreen crate arrows */
  crates.forEach(function(cr){if(cr.got||cr.ping<=0)return;var p=P(cr.x,cr.y);
    if(p[0]<8||p[0]>W-8||p[1]<44||p[1]>H-32){var ax=Math.max(8,Math.min(W-8,p[0])),ay=Math.max(44,Math.min(H-34,p[1]));g.fillStyle="#05070b";g.fillRect(ax-3,ay-3,7,7);g.fillStyle="#9cf2ff";g.fillRect(ax-2,ay-2,5,5);}});
  /* rain */
  g.fillStyle="#8fa6b8";
  rain.forEach(function(r){r.y+=r.s*0.016;r.x-=r.s*0.006;if(r.y>H+6){r.y=-6;r.x=(r.x*7+now*50)%(W+60);}if(r.x<-6)r.x+=W+12;g.fillRect(Math.round(r.x),Math.round(r.y),1,3);g.fillRect(Math.round(r.x)-1,Math.round(r.y)+3,1,1);});
  g.drawImage(SPR.vig,0,0);
  if(sam.hold){for(var i=0;i<3;i++)g.drawImage(SPR.vig,0,0);}
  if(prompt){var pp=P(prompt.x,prompt.y);var w=prompt.t.length*6+8;UI.box(g,Math.max(2,Math.min(W-w-2,pp[0]-w/2)),pp[1]-52,w,16);FONT.draw(g,prompt.t,Math.max(2,Math.min(W-w-2,pp[0]-w/2))+4,pp[1]-48,"#9cf2ff");}
  /* HUD */
  var done=sam.cargo;
  UI.hud(g,{blood:sam.blood,stam:sam.stam,kg:sam.cargo*25,obj:done<4?"CARGO "+done+"/4":"TO THE TRUCK"});
  if(sam.scanCd>0.0)UI.bar(g,176,36,76,3,1-sam.scanCd/1.8,"#28b8e0","#17607c");
  if(toasts.length){var ts=toasts[0];UI.dialog(g,ts.who,ts.text,999,false,148,52);}
  if(fade.t>0){UI.fade(g,Math.min(1,(1.6-fade.t)*1.8));if(fade.t<1.2)FONT.center(g,"VOIDOUT!",100,"#9cf2ff","#05070b",2);}
};
GP.done=function(){return fin;};
})();
