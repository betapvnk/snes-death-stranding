/* Animated cutscene player + three acts (original, paraphrased dialogue) */
(function(){
'use strict';
var CUT=window.CUT={},P=SPR.P,H=SPR.helpers;
var cur=null,bi=0,tb=0,T=0,done=null,CPS=36,lastBlip=0;
function R(g,k,x,y,w,h){g.fillStyle=P[k]||k;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function rain(g,t,n,sl,col){
  g.fillStyle=col||"#8fa6b8";
  for(var i=0;i<n;i++){var sp=170+(i*13)%90,x=((i*53)%330)-sl*((t*sp+i*41)%240)*0.3,y=((t*sp+i*41)%250)-10;x=((x%300)+300)%300-20;g.fillRect(Math.round(x),Math.round(y),1,4);g.fillRect(Math.round(x)-1,Math.round(y)+4,1,1);}
}
function hills(g,t,sc,y0,k,amp,seed,dith){
  for(var x=0;x<256;x++){var q=x+sc;var y=y0+amp*Math.sin(q*0.03+seed)+amp*0.45*Math.sin(q*0.085+seed*2.3)+amp*0.2*Math.sin(q*0.21+seed);
    y=Math.round(y);R(g,k,x,y,1,224-y);if(dith&&(x&1))R(g,dith,x,y,1,1);}
}
function highland(g,t,sc,rb,gl){
  g.drawImage(SPR.sky,0,0);
  if(rb!==false){g.globalAlpha=rb==null?1:rb;g.drawImage(SPR.rainbow,0,18);g.globalAlpha=1;}
  hills(g,t,sc*0.2,96,"#2a313c",16,1,"#3a4455");hills(g,t,sc*0.4,114,"#1f2630",14,2.7,"#2c3622");hills(g,t,sc*0.7,136,"#2c3622",10,4.1,"#3f4e2c");
  g.drawImage(SPR.ground,-((sc)%256),150);g.drawImage(SPR.ground,256-((sc)%256),150);
}
function shake(g,a){if(a>0)g.translate(Math.round((Math.random()-0.5)*a),Math.round((Math.random()-0.5)*a));}
function person(g,spr,x,y,k,flip){g.save();if(flip){g.translate(x,0);g.scale(-1,1);g.drawImage(spr,-spr.width*k/2,y-spr.height*k,spr.width*k,spr.height*k);}else g.drawImage(spr,x-spr.width*k/2,y-spr.height*k,spr.width*k,spr.height*k);g.restore();}
function ellS(g,x,y,rx){g.fillStyle="rgba(5,7,11,0.55)";for(var i=-rx;i<=rx;i++){var h=Math.round(3*Math.sqrt(Math.max(0,1-i*i/(rx*rx))));g.fillRect(Math.round(x+i),Math.round(y-h),1,h*2);}}
function trikeSam(g,x,y,k,bob){
  g.save();g.translate(Math.round(x),Math.round(y+bob));
  g.drawImage(SPR.trike,-23*k,-32*k,46*k,32*k);
  g.drawImage(SPR.sam[0],0,0,16,18,-10*k,-33*k,16*k,18*k);
  g.restore();
}
function lightning(g,T,k){
  if(Math.sin(T*23)>0.5){g.fillStyle="#9cf2ff";var x=40+((T*37)|0)%170,y=0;for(var i=0;i<9;i++){var nx=x+((i*7+((T*50)|0))%11)-5;g.fillRect(nx,y,2,10);x=nx;y+=10;}}
}
/* ---------- ACT 1: INTRO ---------- */
var intro={id:"intro",title:"ACT 1: THE ROAD",rain:1,mood:"calm",
 beats:[
  {t:"say",who:"",text:"The world is broken. The dead no longer stay gone, and the rain steals every year it touches.",onEnter:function(){SND.rain(0.6);}},
  {t:"say",who:"",text:"Roads are gone. Cities are ash. Still, someone has to carry the cargo across the wasteland."},
  {t:"say",who:"SAM",text:"Another long run. Keep the crates dry, keep the wheels turning, keep moving."},
  {t:"say",who:"SAM",text:"The sky is wrong again... an upside-down rainbow. Odradek is spiking!",onEnter:function(){SND.surge();}},
  {t:"auto",dur:4.2,onEnter:function(){SND.surge();SND.rumble(2);}},
  {t:"say",who:"SAM",text:"Ugh... crates everywhere. I need shelter before the Timefall soaks me through. There, a cave on the ridge.",onEnter:function(){SND.setMood("tense");}}
 ],
 draw:function(g,T,b,tb){
  var rd=b>=3?1:0.4;
  if(b<2){g.fillStyle="#07090e";g.fillRect(0,0,256,224);for(var i=0;i<40;i++){var x=(i*67)%256,y=(i*41+T*20*((i%3)+1))%224;if(bayDot(i))g.fillStyle="#1f2630";g.fillRect(x,Math.round(y),1,3);}
    var a=Math.min(1,tb*0.8);g.globalAlpha=a*0.9;g.drawImage(SPR.rainbow,0,60);g.globalAlpha=1;return;}
  if(b===2){highland(g,T,T*30,null);trikeSam(g,70+tb*10,148,2,Math.sin(T*14)>0?1:0,2);rain(g,T,60,1);return;}
  if(b===3){highland(g,T,T*40,null);trikeSam(g,90,148,2,Math.sin(T*18)>0?1:0,2);
    g.fillStyle=((T*10|0)%2)?"rgba(40,184,224,0.0)":"rgba(0,0,0,0)";var f=Math.sin(T*12)>0.3;
    if(f){g.drawImage(SPR.fade[0],0,0);}
    lightning(g,T,1);rain(g,T,70,1);ringPulse(g,128,100,tb*90);return;}
  if(b===4){
    var t=tb;highland(g,T,t<1.6?T*60:200,0.9);
    var tx=90+Math.min(t,1.4)*55-(t>1.4?(t-1.4)*0:0);
    if(t<1.4){trikeSam(g,tx,148,2,0);lightning(g,T,1);g.save();shake(g,4);g.restore();}
    else{
      var u=t-1.4;
      g.save();g.translate(Math.round(tx+u*26),178);g.rotate(Math.min(1.5,u*1.4));g.drawImage(SPR.trike,-46,-64,92,64);g.restore();
      var sx=tx+20+u*55,sy=150-Math.sin(Math.min(1,u/1.3)*Math.PI)*60+Math.min(1,u/1.3)*22;if(u>1.3){sx=tx+20+1.3*55+(u-1.3)*6;sy=172;}
      if(u<1.3){g.save();g.translate(Math.round(sx),Math.round(sy));g.rotate(u*9);g.drawImage(SPR.sam[0],-16,-26,32,52);g.restore();}
      else{g.save();g.translate(Math.round(sx),172);g.rotate(Math.PI/2);g.drawImage(SPR.sam[0],-16,-26,32,52);g.restore();}
      for(var i=0;i<4;i++){var vx=20+i*22,vy=-50-i*8,cx=tx+10+vx*u*1.1,cy=170-Math.abs(Math.sin(u*(2.5+i*0.4))*(60-i*8))*Math.exp(-u*0.8)+0;if(u>3)cy=176+i*3;
        cx=Math.min(cx,tx+ 40+i*46+60);g.drawImage(SPR.crate,Math.round(cx)-11,Math.round(cy)-18);}
    }
    rain(g,T,80,1);return;}
  if(b===5){highland(g,T,200,0.6);
    g.drawImage(SPR.trike,Math.round(150)-0,0,0,0);
    g.save();g.translate(180,182);g.rotate(1.2);g.drawImage(SPR.trike,-46,-64,92,64);g.restore();
    g.save();g.translate(88,178);g.rotate(Math.PI/2);g.drawImage(SPR.sam[0],-16,-26,32,52);g.restore();
    [[30,176],[130,190],[210,168],[60,196]].forEach(function(p){g.drawImage(SPR.crate,p[0]-11,p[1]-18);});
    var cx=232,cy=130;ell(g,cx,cy);rain(g,T,90,1);return;}
 }};
function bayDot(i){return i%2===0;}
function ell(g,cx,cy){var o=SPR.cave;g.drawImage(o,cx-32,cy-30);}
function ringPulse(g,x,y,r){g.fillStyle="#9cf2ff";for(var a=0;a<80;a++){var an=a/80*Math.PI*2;g.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y+Math.sin(an)*r*0.5),1,1);}}
/* ---------- ACT 2: CAVE / COURIER ---------- */
var caveCache={};
function buildCave(clear){
  var o=H.cv(256,224),g=o[1];
  g.fillStyle="#0a0d13";g.fillRect(0,0,256,224);
  for(var y=0;y<150;y++)for(var x=0;x<256;x++){var v=Math.sin(x*0.09+y*0.31)+Math.sin(y*0.13-x*0.05);var b=SPR.bay(x,y);
    var k=v>0.9?"#1f2630":v>0.2?"#161b24":"#10141c";if(b<0.18&&v>-0.3)k="#262e3b";g.fillStyle=k;g.fillRect(x,y,1,1);}
  var cx=198,cy=92,rx=64,ry=72;
  for(var y2=cy-ry-8;y2<=150;y2++)for(var x2=cx-rx-8;x2<256;x2++){
    var e=Math.pow((x2-cx)/rx,2)+Math.pow((y2-cy)/ry,2);
    if(e<=1){var f=Math.min(1,Math.max(0,(y2-20)/130));var cols=clear?["#78838f","#8e9aa8","#aab5c2"]:["#2a313c","#363f4b","#4a5461"];
      var i=Math.floor(f*2.4);var k2=(f*2.4-i>SPR.bay(x2,y2))?cols[Math.min(2,i+1)]:cols[Math.min(2,i)];g.fillStyle=k2;g.fillRect(x2,y2,1,1);}
    else if(e<=1.18){g.fillStyle=e<1.07?"#05070b":((x2+y2)&1?"#262e3b":"#1b212c");g.fillRect(x2,y2,1,1);}
  }
  g.save();g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.clip();
  for(var x3=cx-rx;x3<256;x3++){var yy=Math.round(104+14*Math.sin(x3*0.06)+7*Math.sin(x3*0.17));g.fillStyle=clear?"#4a5a33":"#2a313c";g.fillRect(x3,yy,1,60);if(x3&1){g.fillStyle=clear?"#5d6d3b":"#3a4455";g.fillRect(x3,yy,1,1);}}
  g.restore();
  for(var i2=0;i2<9;i2++){var sx=10+i2*29+(i2%3)*5,h=14+((i2*17)%30),w=7+(i2%3)*3;H.poly(g,"#05070b",[[sx,0],[sx+w*2,0],[sx+w,h]]);H.poly(g,"#1b212c",[[sx+2,0],[sx+w*2-2,0],[sx+w,h-4]]);}
  g.fillStyle="#262e3b";g.fillRect(0,150,256,74);
  for(var i3=0;i3<70;i3++){g.fillStyle=(i3%3)?"#1b212c":"#10141c";g.fillRect((i3*37)%256,150+((i3*19)%74),12+(i3%4)*4,2);}
  g.fillStyle="#05070b";g.fillRect(0,150,256,2);
  g.fillStyle=clear?"#3a4455":"#161b24";for(var yy2=152;yy2<224;yy2++){var xl=150+(yy2-152)*0.9;for(var xx=Math.round(xl);xx<256;xx++)if(((xx+yy2)&1)===0)g.fillRect(xx,yy2,1,1);}
  for(var k3=0;k3<3;k3++)for(var q=-22;q<=22;q++)for(var r2=-3;r2<=3;r2++)if((q*q)/(22*22)+(r2*r2)/9<=1&&((q+r2)&1)===0){g.fillStyle="#17607c";g.fillRect(70+k3*80+q,190+k3*8+r2,1,1);}
  return o[0];
}
function caveBg(g,T,clear){
  var k=clear?1:0;if(!caveCache[k])caveCache[k]=buildCave(clear);g.drawImage(caveCache[k],0,0);
}
function ellDraw(g,k,cx,cy,rx,ry){g.fillStyle=k;for(var y=-ry;y<=ry;y++)for(var x=-rx;x<=rx;x++)if((x*x)/(rx*rx)+(y*y)/(ry*ry)<=1&&((x+y)&1)===0)g.fillRect(cx+x,cy+y,1,1);}
var fragile={id:"fragile",title:"ACT 2: THE CAVE",rain:0.8,mood:"calm",
 beats:[
  {t:"auto",dur:2.4,card:"CAVE SHELTER - TIMEFALL"},
  {t:"say",who:"FRAGILE",text:"You look half drowned. Sit, breathe. Take this cryptobiote, it keeps the rain from aging your gear.",onEnter:function(){SND.setMood("calm");}},
  {t:"say",who:"SAM",text:"Thanks. I did not expect company in a dead ridge cave."},
  {t:"say",who:"FRAGILE",text:"Shh. Do not move. Something is outside. Hold your breath, and I mean all of it.",onEnter:function(){SND.rumble(2);SND.setMood("tense");}},
  {t:"auto",dur:7,prompt:"HOLD BREATH",onEnter:function(){}},
  {t:"say",who:"SAM",text:"...It is gone. Those black prints came from nothing at all.",onEnter:function(){SND.setMood("calm");}},
  {t:"say",who:"FRAGILE",text:"I run a courier line that delivers where others will not. The name is Swift Express. Remember it.",onEnter:function(){}},
  {t:"say",who:"FRAGILE",text:"The rain is thinning. Go, and do not let the dead catch up.",onEnter:function(){SND.rain(0.2);}},
  {t:"say",who:"SAM",text:"Swift Express. I will remember."}
 ],
 draw:function(g,T,b,tb){
  var clear=b>=7;var rn=b>=7?Math.max(0.1,1-tb*0.2):0.9;
  caveBg(g,T,clear);
  if(!clear){g.save();g.beginPath();g.rect(134,20,122,130);g.clip();rain(g,T,50*rn,1);g.restore();}
  var fx=b>=7?186+Math.min(tb*20,90):186;
  var sit=Math.sin(T*2)>0?0:1;
  person(g,SPR.sam[0],70,182,3,false);
  if(b!==0)person(g,SPR.courier[b>=7&&tb<3?Math.floor(T*6)%4:0],fx,184,3,true);
  if(b===3||b===4||b===5){
    var nprint=b===3?Math.min(2,Math.floor(tb*1.5)):b===4?2+Math.min(6,Math.floor(tb*1.2)):8;
    for(var i=0;i<nprint;i++){var px=230-i*26,py=196+((i&1)?6:-2);g.drawImage(SPR.hand,px,py,18,20);if(i===nprint-1&&b===4&&((tb*6|0)%2))g.drawImage(SPR.handCy,px,py,18,20);}
    if(b===4){var k=Math.floor(tb*1.2);var bx=230-Math.min(7,k)*26+8;ellDraw(g,"#262e3b",bx,196,24,5);
      ellDraw(g,"#0d3a52",bx,190,14,3);
      for(var j=0;j<10;j++){g.fillStyle=P.k;g.fillRect(bx+Math.round(Math.sin(T*3+j)*14),150+((j*13)%40)+Math.round(Math.sin(T*2+j)*3),2,2);}
      if(Math.floor(tb*1.2)!==lastBlip){lastBlip=Math.floor(tb*1.2);SND.stomp();}
      var beat=Math.sin(T*8)>0.7;if(beat)g.drawImage(SPR.fade[0],0,0);
      for(var v=0;v<2;v++)g.drawImage(SPR.vig,0,0);
      FONT.center(g,"HOLD BREATH",30,((T*4|0)%2)?"#9cf2ff":"#17607c","#05070b",2);
      if(IN.held.breath&&((T*10|0)%2))FONT.center(g,"...",52,"#9cf2ff","#05070b");
    }
    if(b===4&&Math.floor(tb*6)%6===0)SND.heart(0.7);
  }
  if(b===0){g.drawImage(SPR.fade[3],0,0);}
 }};
/* ---------- ACT 4: CREW TRUCK / BT / MASK ---------- */
function tarField(g,T,r){
  for(var i=0;i<r;i++){var a=i*2.4,rr=(i*13)%r*0.8;}
  g.fillStyle="#05060a";
  for(var y=150;y<224;y++){var w=Math.min(256,r*(1+(y-150)/74));var x0=128-w/2;if(w>0){g.fillRect(Math.round(x0),y,Math.round(w),1);}}
  g.fillStyle="#1b212c";for(var j=0;j<30;j++){var xx=128+Math.sin(j*5.1+T)*r*0.9,yy=156+((j*17)%60);g.fillRect(Math.round(xx),yy,3,1);}
}
function btCloud(g,T,n,sx){
  for(var i=0;i<n;i++){var x=(i*47+T*14*(i%2?1:-1)+300)%300-20,y=60+((i*29)%80)+Math.sin(T*2+i)*6;
    var s=SPR.bt[Math.floor(T*2+i)%2];g.globalAlpha=0.9;g.drawImage(s,Math.round(x),Math.round(y),40,64);}
  g.globalAlpha=1;
}
var higgs={id:"higgs",title:"ACT 4: CORPSE DISPOSAL",rain:0.4,mood:"calm",
 beats:[
  {t:"auto",dur:2.6,card:"CORPSE DISPOSAL TEAM",onEnter:function(){SND.rain(0.2);}},
  {t:"say",who:"IGOR",text:"The incinerator will not wait. Climb in, porter. The dead cannot sit around all night.",onEnter:function(){SND.setMood("calm");}},
  {t:"say",who:"SAM",text:"Riding with the dead. Fine, just keep the engine quiet."},
  {t:"auto",dur:4.4,onEnter:function(){SND.rain(0.7);}},
  {t:"say",who:"IGOR",text:"Timefall! And BTs, they are all over the road. Nobody breathe!",onEnter:function(){SND.rain(1);SND.setMood("tense");SND.rumble(2);}},
  {t:"auto",dur:4.6,onEnter:function(){SND.alert();}},
  {t:"say",who:"SAM",text:"We are upside down... tar everywhere. Is anyone alive?",onEnter:function(){SND.rumble(1.5);}},
  {t:"auto",dur:2.4,onEnter:function(){SND.surge();}},
  {t:"say",who:"HIGGS",text:"So this is the famous porter. What a pretty little delivery.",onEnter:function(){}},
  {t:"say",who:"HIGGS",text:"Rise, my big friend. Show them how deliveries end.",onEnter:function(){SND.rumble(3);}},
  {t:"auto",dur:3,onEnter:function(){SND.rumble(3);}},
  {t:"say",who:"IGOR",text:"Take the baby, Sam! I will buy you time. Go, now!",onEnter:function(){SND.heart(1);}},
  {t:"say",who:"SAM",text:"Wait... no! Do not do this!"},
  {t:"auto",dur:4.2,onEnter:function(){SND.boom();}},
  {t:"auto",dur:4.5,card:"THE SEAM - REPATRIATION",onEnter:function(){SND.rain(0);SND.setMood("calm");}}
 ],
 draw:function(g,T,b,tb){
  var dark=b>=4;
  if(b<=3){highland(g,T,b===3?T*60:20,b<3?null:0.4);
    if(b===3){var a=Math.min(1,tb/4);g.globalAlpha=a*0.6;g.drawImage(SPR.fade[2],0,0);g.globalAlpha=1;rain(g,T,Math.round(tb*20),1);}
    var tx=b===3?100+tb*tb*10:100;
    if(b<3){person(g,SPR.sam[0],34,196,2.4,false);person(g,SPR.crew[0],66,194,2.4,false);person(g,SPR.igor[0],96,198,2.4,false);person(g,SPR.crew[1],124,194,2.4,true);}
    g.drawImage(b===3?SPR.truckSam:SPR.truckSide,b===3?Math.round(tx)-20:134,b===3?154:152,120,66);
    return;}
  if(b<=5){
    g.drawImage(SPR.sky,0,0);g.drawImage(SPR.fade[2],0,0);hills(g,T,60,110,"#161b24",12,1);R(g,"#1f2630",0,150,256,74);
    if(b===4){g.drawImage(SPR.truckSide,66,150,120,66);btCloud(g,T,3,0);rain(g,T,100,1);return;}
    var t=tb,tx=40+t*18;
    btCloud(g,T,Math.min(9,2+Math.floor(t*3)),0);
    tarField(g,T,Math.min(300,t*90));
    if(t<2.3){g.drawImage(SPR.truckSide,Math.round(tx),150+Math.sin(T*9)*1.5,120,66);}
    else{var u=Math.min(1,(t-2.3)/1.2);g.save();g.translate(Math.round(tx+120*0.5),150+66*0.5+u*10);g.rotate(Math.PI*u);g.drawImage(SPR.truckSide,-60,-33,120,66);g.restore();}
    rain(g,T,110,1);if(t>2.3&&t<2.5)SND.stomp();
    g.save();return;}
  /* post-crash tar scene */
  g.drawImage(SPR.sky,0,0);g.drawImage(SPR.fade[2],0,0);R(g,"#05060a",0,150,256,74);
  g.save();g.translate(0,-36);hills(g,T,60,110,"#161b24",12,1);R(g,"#1f2630",0,150,256,74);
  tarField(g,T,320);
  if(b>=9&&b<=11){var rise=Math.min(1,(b===9?tb/3:b===10?1:1)),by=224+40-rise*190;var bt=SPR.btBig,bw=bt.width*2.2,bh=bt.height*2.2,top=Math.round(224-rise*(bh*0.92));g.drawImage(bt,Math.round(128-bw/2),top,bw,bh);
    g.fillStyle="#9cf2ff";g.fillRect(Math.round(128-bw/2+bw*0.40),top+Math.round(bh*0.2),10,5);g.fillRect(Math.round(128-bw/2+bw*0.56),top+Math.round(bh*0.2),10,5);}
  else if(b===12||b===13){var bw2=SPR.btBig.width*2.2,bh2=SPR.btBig.height*2.2;g.drawImage(SPR.btBig,Math.round(128-bw2/2),224-Math.round(bh2*0.92),bw2,bh2);}
  if(b>=6&&b<=10||b===11||b===12){g.drawImage(SPR.truckFlip,48,150,150,80);}
  if(b>=6&&b<=7){btCloud(g,T,6,0);}
  if(b>=6){person(g,SPR.sam[0],36,208,2.4,false);}
  if(b>=6&&b<=7)person(g,SPR.igor[0],220,208,2.4,true);
  if(b>=8){var hx=130,hy=146;var alpha=b===8?Math.min(1,tb*1.2):1;
    if(b===8&&alpha<1){g.save();for(var cx=0;cx<20;cx++)if(((cx+Math.floor(T*10))%3)!==0)g.drawImage(SPR.raider,cx,0,1,34,hx-30+cx*3,hy-102,3,102);g.restore();}
    else person(g,SPR.raider,hx,hy,3,false);}
  if(b>=8&&b<=13)person(g,SPR.igor[0],200,208,2.4,true);
  if(b===11||b===12){var pt=b===11?tb/3:1;g.drawImage(SPR.pod,Math.round(200-pt*130),Math.round(190-Math.sin(pt*Math.PI)*24),24,21);}
  if(b>=11&&b<=12){g.drawImage(SPR.fade[0],0,0);}
  if(b===13){
    var r=tb*100;var cx2=200,cy2=170;
    g.save();var sh=tb<2.2?6:0;shake(g,sh);
    ellDraw(g,"#ffffff",cx2,cy2,Math.round(r*1.3),Math.round(r));ellDraw(g,"#9cf2ff",cx2,cy2,Math.round(r*1.3)+4,Math.round(r)+3);
    g.fillStyle="#ffffff";g.beginPath();g.ellipse(cx2,cy2,r*1.3,r,0,0,Math.PI*2);g.fill();g.restore();
    if(tb>2.6){R(g,"#ffffff",0,0,256,224);}
  }
  g.restore();
  rain(g,T,90,1);
  if(b===14){seam(g,T,tb);}
 }};
function seam(g,T,tb){
  var f=Math.max(0,1-tb*0.6);
  g.fillStyle="#aab5c2";g.fillRect(0,0,256,224);
  for(var y=0;y<110;y++)for(var x=0;x<256;x++){var c=y<60?"#d3dbe3":"#aab5c2";if(SPR.bay(x,y)<(y%30)/60&&y>40)c="#aab5c2";g.fillStyle=c;g.fillRect(x,y,1,1);}
  g.fillStyle="#7b8797";g.fillRect(0,110,256,3);
  for(var y2=113;y2<170;y2++)for(var x2=0;x2<256;x2++){var w=Math.sin(x2*0.08+T*1.6+y2*0.3);g.fillStyle=w>0.6?"#aab5c2":"#566273";if((y2+x2)&1)g.fillStyle="#7b8797";g.fillRect(x2,y2,1,1);}
  g.fillStyle="#c9b28a";for(var y3=170;y3<224;y3++)for(var x3=0;x3<256;x3++){g.fillStyle=(x3+y3*3)%11===0?"#8c7a5a":"#c9b28a";g.fillRect(x3,y3,1,1);}
  for(var k=0;k<4;k++){var wy=170-((T*8+k*14)%24);g.fillStyle="#d3dbe3";g.fillRect(0,Math.round(wy),256,1);}
  person(g,SPR.sam[0],128,200,3,false);
  g.drawImage(SPR.fade[0],0,0);
  if(f>0)R(g,"rgba(255,255,255,"+f+")",0,0,256,224);
}
/* ---------- ACT 3B: CENTRAL KNOT DELIVERY (Mama) -> Igor's truck ---------- */
function plaza(g,T){
  g.drawImage(SPR.sky,0,0);
  hills(g,T,0,92,"#1f2630",5,3,"#2a313c");
  R(g,"#262e3b",6,44,244,80);H.poly(g,"#3a4455",[[6,44],[56,26],[200,26],[250,44]]);H.poly(g,"#1b212c",[[56,26],[200,26],[184,36],[72,36]]);
  H.line(g,"#05070b",6,44,56,26);H.line(g,"#05070b",56,26,200,26);H.line(g,"#05070b",200,26,250,44);
  R(g,"#28b8e0",6,60,244,1);R(g,"#17607c",6,61,244,2);R(g,"#28b8e0",6,112,244,1);R(g,"#17607c",6,113,244,2);
  for(var i=0;i<10;i++){var gl=(Math.sin(T*3+i)>-0.3);R(g,gl?"#9cf2ff":"#17607c",16+i*24,76,5,26);R(g,"#0d3a52",17+i*24,77,3,24);}
  R(g,"#05070b",82,45,92,16);R(g,"#17607c",83,46,90,14);FONT.big(g,"BRIDGES",86,48,"#9cf2ff",2,"#05070b");
  FONT.center(g,"CENTRAL KNOT CITY",66,"#aab5c2","#05070b");
  R(g,"#3a4455",0,124,256,100);
  for(var y=124;y<224;y+=6){R(g,"#2a313c",0,y,256,1);}
  for(var x=0;x<256;x+=32){R(g,"#2a313c",x,124,1,100);}
  for(var k=0;k<30;k++){R(g,(k%3)?"#566273":"#262e3b",(k*53)%256,126+((k*29)%96),10+(k%3)*6,1);}
  R(g,"#05070b",0,124,256,2);
}
function padRing(g,T,cx,cy,on){
  var r=44+Math.sin(T*3)*2;g.fillStyle=on?"#9cf2ff":"#17607c";
  for(var a=0;a<120;a++){var an=a/120*Math.PI*2;g.fillRect(Math.round(cx+Math.cos(an)*r),Math.round(cy+Math.sin(an)*r*0.26),1,1);g.fillRect(Math.round(cx+Math.cos(an)*(r-6)),Math.round(cy+Math.sin(an)*(r-6)*0.26),1,1);}
}
var mamaAct={id:"mama",title:"ACT 3B: CENTRAL KNOT",rain:0.5,mood:"calm",
 beats:[
  {t:"auto",dur:1.8,onEnter:function(){SND.setMood("calm");SND.chime();}},
  {t:"say",who:"MAMA",text:"What took you so long?"},
  {t:"say",who:"SAM",text:"Timefall, a ridge cave, and some company on the road I would rather forget. The cargo is all here."},
  {t:"say",who:"MAMA",text:"So I see. Every crate checks out, and the Likes are already rolling in. Good work, porter."},
  {t:"say",who:"MAMA",text:"Igor is waiting at the gate with a job that cannot wait for the rain to clear."},
  {t:"auto",dur:3.4,onEnter:function(){SND.rumble(2.2);}},
  {t:"say",who:"IGOR",text:"Over here, Sam! Hop in the back. The incinerator will not light itself."},
  {t:"say",who:"SAM",text:"On my way."},
  {t:"auto",dur:2.8,onEnter:function(){}},
  {t:"say",who:"IGOR",text:"Hold on tight. The roads are bad after Timefall, and I do not stop for anything.",onEnter:function(){SND.rain(0.7);}},
  {t:"say",who:"SAM",text:"How far is the incinerator?"},
  {t:"say",who:"IGOR",text:"Far enough to talk. The cargo was the easy part, kid. The dead are the heavy part."}
 ],
 draw:function(g,T,b,tb){
  if(b>=9){highland(g,T,T*50,0.5);var bob=Math.sin(T*12)>0?1:0;g.drawImage(SPR.truckSam,24,150+bob-66,120,66);rain(g,T,50+b*8,1);return;}
  plaza(g,T);
  var cx=150,cy=146;padRing(g,T,cx,cy,b<5);
  if(b===0){var a=Math.min(1,tb/1.2);}
  var showMama=b<=4;
  if(b<=7){var sx=b===8?70+Math.min(1,tb/1.6)*50:70;}
  if(b<=7)person(g,SPR.sam[0],70,148,3,false);
  if(b===8){if(tb<1.7){person(g,SPR.sam[0],70+tb*30,148,3,false);}}
  g.save();g.translate(cx,cy);g.scale(2,2);g.drawImage(SPR.terminal,-12,-34);g.restore();
  if(showMama&&(b>0||tb>0.3)&&(((T*16)|0)%11!==0||b>0)){
    var hy=130+Math.sin(T*2)*2,al=b===0?Math.min(1,tb/1.2):1;g.globalAlpha=al;
    person(g,SPR.mamaHolo,cx,hy,3,false);person(g,SPR.mamaHolo,cx,hy,3,false);g.globalAlpha=1;
    g.fillStyle="rgba(40,184,224,0.25)";H.poly(g,"rgba(40,184,224,0.18)",[[cx-8,148],[cx+8,148],[cx+26,hy-10],[cx-26,hy-10]]);
  }
  if(b>=5&&b<=8){var ease=b===5?1-Math.pow(1-Math.min(1,tb/3),3):1,tx=-130+ease*(130+112);var bt=b===5?Math.sin(T*10)*1:0;
    g.drawImage(b===8&&tb>1.7?SPR.truckSam:SPR.truckSide,Math.round(tx-20),84+bt,120,66);
    if(b===5&&tb<3){for(var i=0;i<6;i++)R(g,"#566273",Math.round(tx-30-i*8),140+(i%2)*3,6-i,2);}}
  if(b>=0&&b<=4){rain(g,T,40,1);}else rain(g,T,60,1);
 }};
CUT.acts={intro:intro,fragile:fragile,mama:mamaAct,higgs:higgs};
CUT.start=function(id,onDone,ff,beat){
  cur=CUT.acts[id];bi=beat||0;tb=0;T=0;done=onDone;lastBlip=0;CUT.active=true;
  document.body.classList.add("cut");enter();
  if(ff){var s=0;while(s<ff){CUT.update(0.05,true);s+=0.05;}}
};
function enter(){var b=cur.beats[bi];if(b.onEnter)b.onEnter();SND.setMood(cur.mood);}
function finish(){CUT.active=false;document.body.classList.remove("cut");var f=done;done=null;if(f)f();}
CUT.state=function(){return {id:cur&&cur.id,bi:bi,text:cur&&cur.beats[bi]&&cur.beats[bi].text,who:cur&&cur.beats[bi]&&cur.beats[bi].who};};
CUT.skip=function(){if(cur&&CUT.active)finish();};
CUT.advance=function(){
  var b=cur.beats[bi];
  if(b.t==="say"){var n=Math.floor(tb*CPS);if(n<b.text.length){tb=b.text.length/CPS+0.01;return;}}
  else if(tb<0.5)return;
  next();
};
function next(){bi++;tb=0;if(bi>=cur.beats.length){finish();return;}enter();}
CUT.update=function(dt,silent){
  if(!cur||!CUT.active)return;
  T+=dt;tb+=dt;var b=cur.beats[bi];
  if(b.t==="say"){var n=Math.floor(tb*CPS);if(!silent&&n<b.text.length&&n%3===0&&n!==lastBlip){lastBlip=n;SND.blip(b.who==="SAM"?0:b.who==="HIGGS"?-6:3);}}
  else if(tb>=b.dur){next();return;}
  if(!silent){
    if(IN.ed.skip){CUT.skip();return;}
    if(IN.ed.enter||IN.ed.act||IN.ed.scan||IN.taps.length)CUT.advance();
  }
};
CUT.draw=function(g){
  if(!cur)return;var b=cur.beats[bi];
  cur.draw(g,T,bi,tb);
  var st=cur;g.fillStyle="#05070b";g.fillRect(0,0,256,10);g.fillRect(0,214,256,10);
  FONT.draw(g,cur.title,6,1,"#78838f");
  if(b.card&&tb>0.2){UI.box(g,28,92,200,34);FONT.center(g,b.card,105,"#9cf2ff","#05070b");}
  if(b.prompt){}
  if(b.t==="say"){
    var chars=Math.floor(tb*CPS),full=chars>=b.text.length;
    if(!b.who){UI.box(g,12,136,232,64,"#0b0f16");var ls=FONT.wrap(b.text,36),n=0;ls.forEach(function(s,i){var v=Math.max(0,Math.min(s.length,chars-n));n+=s.length+1;if(v>0)FONT.draw(g,s.slice(0,v),20,146+i*11,"#d3dbe3","#05070b");});
      if(full&&((performance.now()/350)|0)%2===0)FONT.draw(g,"\u25BC",228,186,"#9cf2ff");}
    else UI.dialog(g,b.who,b.text,chars,full,150);
  }
};
})();
