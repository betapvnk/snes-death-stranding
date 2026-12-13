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
/* ---------- PART 1: INTRO (Fragile in the road) ---------- */
function fragileAt(g,T,x,y,k,a,flip){if(a<1&&((T*20|0)%2))return;g.globalAlpha=a;person(g,SPR.courier[0],x,y,k,!!flip);g.globalAlpha=1;}
function trikeRot(g,x,y,rot){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(rot);trikeSam(g,0,0,2,0);g.restore();}
var intro={id:"intro",title:"PART 1: THE ROAD",rain:1,mood:"calm",
 beats:[
  {t:"say",who:"",text:"The world came apart. The dead no longer stay gone, and the rain steals the years from everything it touches.",onEnter:function(){SND.rain(0.6);}},
  {t:"say",who:"",text:"Roads are lost and cities are ash. So someone carries the cargo across the wastes. That someone is a porter."},
  {t:"say",who:"SAM",text:"Long way to the next knot. Keep the crates dry, keep the wheels turning, keep moving."},
  {t:"say",who:"SAM",text:"Is that someone standing in the road? Hey! Out of the way!",onEnter:function(){SND.alert();}},
  {t:"auto",dur:5.2,onEnter:function(){SND.rumble(2);}},
  {t:"say",who:"SAM",text:"Ugh... my cargo. What was she doing out here in the open? ...Gone. Like she was never there."},
  {t:"say",who:"SAM",text:"Timefall is rolling in. That cave up the ridge is the only cover for miles. Move.",onEnter:function(){SND.setMood("tense");}},
  {t:"auto",dur:2.8}
 ],
 draw:function(g,T,b,tb){
  if(b<2){g.fillStyle="#07090e";g.fillRect(0,0,256,224);for(var i=0;i<40;i++){var x=(i*67)%256,y=(i*41+T*20*((i%3)+1))%224;if(bayDot(i))g.fillStyle="#1f2630";g.fillRect(x,Math.round(y),1,3);}
    var a=Math.min(1,tb*0.8);g.globalAlpha=a*0.9;g.drawImage(SPR.rainbow,0,60);g.globalAlpha=1;return;}
  if(b===2){highland(g,T,T*40,null);trikeSam(g,70,148,2,Math.sin(T*14)>0?1:0);rain(g,T,60,1);return;}
  if(b===3){highland(g,T,T*40,null);var fx=Math.max(190,300-tb*70);
    fragileAt(g,T,fx,154,1.5,Math.min(1,tb*2));
    trikeSam(g,70+Math.min(tb,2)*8,148,2,Math.sin(T*16)>0?1:0);
    if(tb>0.5&&((T*8|0)%2))FONT.draw(g,"!",92,52,"#c75a3a","#05070b");
    rain(g,T,70,1);return;}
  if(b===4){
    var t=tb;highland(g,T,t<1.8?T*60:200,0.9);
    var fxs=190;
    if(t<0.9){fragileAt(g,T,190,154,1.5,1);trikeRot(g,86+t*50,148,0);}
    else if(t<1.8){var s=(t-0.9)/0.9;fragileAt(g,T,190+s*16,154-Math.round(Math.sin(s*Math.PI)*4),1.5,1);
      trikeRot(g,131+s*25,148+s*30,-0.38*Math.sin(s*Math.PI));
      if(((T*10)|0)%2)FONT.draw(g,"!",150+s*20,40,"#c75a3a","#05070b");
      g.fillStyle="#cfe4ef";for(var d=0;d<8;d++)g.fillRect(Math.round(120+s*30-d*5),176+((d*7)%6),3,1);}
    else{
      var u=t-1.8;fragileAt(g,T,206,154,1.5,1);
      g.save();g.translate(Math.round(156+u*26),178);g.rotate(Math.min(1.5,u*1.4));g.drawImage(SPR.trike,-46,-64,92,64);g.restore();
      var sx=170+u*55,sy=150-Math.sin(Math.min(1,u/1.3)*Math.PI)*60+Math.min(1,u/1.3)*22;if(u>1.3){sx=170+1.3*55+(u-1.3)*6;sy=172;}
      if(u<1.3){g.save();g.translate(Math.round(sx),Math.round(sy));g.rotate(u*9);g.drawImage(SPR.sam[0],-16,-26,32,52);g.restore();}
      else{g.save();g.translate(Math.round(Math.min(sx,214)),172);g.rotate(Math.PI/2);g.drawImage(SPR.sam[0],-16,-26,32,52);g.restore();}
      for(var i=0;i<4;i++){var vx=20+i*22,cx=150+vx*u*1.1,cy=170-Math.abs(Math.sin(u*(2.5+i*0.4))*(60-i*8))*Math.exp(-u*0.8);if(u>3)cy=176+i*3;
        cx=Math.min(cx,100+i*46+60);g.drawImage(SPR.crate,Math.round(cx)-11,Math.round(cy)-18);}
      if(u<0.6){g.fillStyle="#9cf2ff";for(var q=0;q<10;q++)g.fillRect(150+u*40+((q*13)%30),170-((q*9)%24),2,1);}
    }
    rain(g,T,80,1);return;}
  if(b===5||b===6||b===7){highland(g,T,200,0.6);
    g.save();g.translate(150,184);g.rotate(1.2);g.drawImage(SPR.trike,-46,-64,92,64);g.restore();
    [[30,176],[130,190],[210,170],[60,196]].forEach(function(p){g.drawImage(SPR.crate,p[0]-11,p[1]-18);});
    ell(g,232,130);
    if(b===5){g.save();g.translate(88,178);g.rotate(Math.PI/2);g.drawImage(SPR.sam[0],-16,-26,32,52);g.restore();
      if(tb<1.6)fragileAt(g,T,214,146,1.0,Math.max(0,1-tb/1.6));}
    else if(b===6){person(g,SPR.sam[0],88,182,2.4,false);}
    else{var rx=88+Math.min(1,tb/2.2)*135;person(g,SPR.sam[Math.floor(T*10)%4],rx,182-Math.round(Math.min(1,tb/2.2)*30),2.4,false);
      if(tb>2)g.drawImage(SPR.fade[Math.min(3,Math.floor((tb-2)*5))],0,0);}
    rain(g,T,90,1);return;}
 }};
function bayDot(i){return i%2===0;}
function ell(g,cx,cy){var o=SPR.cave;g.drawImage(o,cx-32,cy-30);}
function ringPulse(g,x,y,r){g.fillStyle="#9cf2ff";for(var a=0;a<80;a++){var an=a/80*Math.PI*2;g.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y+Math.sin(an)*r*0.5),1,1);}}
/* ---------- PART 2: CAVE / COURIER ---------- */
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
function plant(g,x,y,age){ /* moss tuft that Timefall ages in a few seconds */
  var cols=age<0.25?["#5d6d3b","#7d8c4f","#3f4e2c"]:age<0.55?["#7d8c4f","#d9c23c","#86691f"]:age<0.85?["#6a5a44","#4a4030","#86691f"]:["#566273","#3a4455","#262e3b"];
  var n=age<0.85?9:5,hh=age<0.85?Math.round(14-age*8):3;
  for(var i=0;i<n;i++){var bx=x+i*3,h=hh-((i*5)%4);R(g,cols[2],bx,y-h+1,2,h);R(g,cols[i&1?0:1],bx,y-h,2,h-1);if(age>0.55&&age<0.85&&i%3===0)R(g,"#4a4030",bx+2,y-h+3,1,2);}
  R(g,"#10141c",x-2,y,n*3+3,2);
}
var fragile={id:"fragile",title:"PART 2: THE CAVE",rain:0.8,mood:"calm",
 beats:[
  {t:"auto",dur:2.4,card:"CAVE SHELTER - TIMEFALL"},
  {t:"say",who:"FRAGILE",text:"You are soaked straight through. Get in here, out of the rain, before it eats your boots.",onEnter:function(){SND.setMood("calm");}},
  {t:"say",who:"SAM",text:"Somebody beat me to the ridge. Thanks."},
  {t:"auto",dur:4.2,card:"TIMEFALL AGES ALL IT TOUCHES",onEnter:function(){SND.pickup();}},
  {t:"say",who:"FRAGILE",text:"One drop on that moss and a whole season is gone. Timefall ages everything. Crates. Engines. People."},
  {t:"say",who:"SAM",text:"I know. It is why porters hate the rain."},
  {t:"say",who:"FRAGILE",text:"You flinched before I spoke. Your DOOMS is stirring. How strong does it run?"},
  {t:"say",who:"SAM",text:"I feel them when they are close. A cold pressure, like breath on my neck."},
  {t:"say",who:"FRAGILE",text:"Mine runs higher. I do not just sense a BT, I see it. Shapes in the rain, hands in the dark."},
  {t:"say",who:"FRAGILE",text:"Take this cryptobiote. Keep it near your gear and Timefall will think twice."},
  {t:"say",who:"SAM",text:"What is the catch?"},
  {t:"say",who:"FRAGILE",text:"None, tonight. Call it a favor between travelers."},
  {t:"say",who:"FRAGILE",text:"I run Fragile Express. Fast hauls over hard country. A porter with your nerve would suit us."},
  {t:"say",who:"SAM",text:"I work alone. Always have."},
  {t:"say",who:"FRAGILE",text:"Everyone says that, until the road says otherwise."},
  {t:"auto",dur:3,onEnter:function(){SND.rumble(2.5);SND.setMood("tense");}},
  {t:"say",who:"FRAGILE",text:"Quiet. Do not move. It is already inside the cave. Hold your breath until it passes.",onEnter:function(){SND.stomp();}},
  {t:"auto",dur:7,prompt:"HOLD BREATH",onEnter:function(){}},
  {t:"say",who:"SAM",text:"...It is gone. Those black prints came from nothing at all.",onEnter:function(){SND.setMood("calm");}},
  {t:"say",who:"FRAGILE",text:"That is what the dead look like to the rest of you. Count yourself lucky it did not look back."},
  {t:"say",who:"FRAGILE",text:"The Timefall is clearing. If you tire of hauling alone, find the Express. Go on, keep moving.",onEnter:function(){SND.rain(0.2);}},
  {t:"say",who:"SAM",text:"Fragile Express. I will remember."}
 ],
 draw:function(g,T,b,tb){
  var clear=b>=20;var rn=clear?Math.max(0.1,1-tb*0.2):0.9;
  caveBg(g,T,clear);
  if(!clear){g.save();g.beginPath();g.rect(134,20,122,130);g.clip();rain(g,T,50*rn,1);g.restore();}
  /* Timefall ages the moss near the cave mouth */
  var age=b<3?0:b===3?Math.max(0,Math.min(1,(tb-1.0)/2.6)):1;
  plant(g,168,150,age);
  if(b===3&&tb<1.1){var dy=20+tb*120;R(g,"#9cf2ff",176,dy,1,5);R(g,"#28b8e0",176,dy+5,1,2);}
  if(b===3&&tb>=1.0&&tb<1.4){ellDraw(g,"#9cf2ff",177,150,6,2);}
  var fx=b===21?172+Math.min(tb*14,80):172;
  person(g,SPR.sam[0],70,182,3,false);
  if(b===7&&tb<1.2)ringPulse(g,70,150,tb*40);
  if(b===8){g.globalAlpha=0.55;g.drawImage(SPR.btCyan[Math.floor(T*2)%2],218,70,30,48);g.globalAlpha=1;}
  if(b!==0)person(g,SPR.courier[b===21?Math.floor(T*6)%4:0],fx,184,2.2,b===21);
  if(b===9||b===10){var bob=Math.round(Math.sin(T*4)*2);R(g,"#0d3a52",119,118+bob,10,14);R(g,"#e08a3a",121,120+bob,6,10);R(g,"#ffc070",121,120+bob,2,10);R(g,"#05070b",121,119+bob,6,1);}
  if(b>=15&&b<=21){
    var nprint=b===15?Math.min(2,Math.floor(tb*0.8)):b===16?2:b===17?2+Math.min(6,Math.floor(tb*1.2)):8;
    for(var i=0;i<nprint;i++){var px=230-i*26,py=196+((i&1)?6:-2);g.drawImage(SPR.hand,px,py,18,20);if(i===nprint-1&&b===17&&((tb*6|0)%2))g.drawImage(SPR.handCy,px,py,18,20);}
    if(b===17){var k=Math.floor(tb*1.2);var bx=230-Math.min(7,k)*26+8;ellDraw(g,"#262e3b",bx,196,24,5);
      ellDraw(g,"#0d3a52",bx,190,14,3);
      for(var j=0;j<10;j++){g.fillStyle=P.k;g.fillRect(bx+Math.round(Math.sin(T*3+j)*14),150+((j*13)%40)+Math.round(Math.sin(T*2+j)*3),2,2);}
      if(Math.floor(tb*1.2)!==lastBlip){lastBlip=Math.floor(tb*1.2);SND.stomp();}
      var beat=Math.sin(T*8)>0.7;if(beat)g.drawImage(SPR.fade[0],0,0);
      for(var v=0;v<2;v++)g.drawImage(SPR.vig,0,0);
      FONT.center(g,"HOLD BREATH",30,((T*4|0)%2)?"#9cf2ff":"#17607c","#05070b",2);
      if(IN.held.breath&&((T*10|0)%2))FONT.center(g,"...",52,"#9cf2ff","#05070b");
    }
    if(b===17&&Math.floor(tb*6)%6===0)SND.heart(0.7);
  }
  if(b===0){g.drawImage(SPR.fade[3],0,0);}
 }};
/* ---------- PART 4: CREW TRUCK / BT / MASK ---------- */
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
var RIDE=[
  {t:"say",who:"IGOR",text:"Sit tight, Sam. Mind the bag behind you. It is still fresh, and that is exactly the problem.",onEnter:function(){SND.rain(0.3);}},
  {t:"say",who:"SAM",text:"We are hauling a body."},
  {t:"say",who:"IGOR",text:"Two days, tops. After 48 hours, necrosis sets in and the dead stop being dead in any way that helps us."},
  {t:"say",who:"IGOR",text:"A body that turns becomes a BT. A BT that bursts leaves a crater. Whole cities have gone that way. We burn them fast."},
  {t:"say",who:"SAM",text:"Why pull a porter into this?"},
  {t:"say",who:"IGOR",text:"Your DOOMS. A man who can feel BTs coming is worth three who cannot."},
  {t:"say",who:"IGOR",text:"And there is a rumor. They say you have crossed to the Seam and walked back. A Repatriate."},
  {t:"say",who:"SAM",text:"People say all kinds of things. I carry what I am paid to carry."},
  {t:"say",who:"IGOR",text:"Fair enough. Then meet my partner. A BB, a Bridge Baby, sealed in this amber pod."},
  {t:"say",who:"IGOR",text:"Sync with one and the dark opens up. The BB lets you see BTs through the tar, the rain, all of it."},
  {t:"say",who:"SAM",text:"Odd thing to wear to a funeral."},
  {t:"say",who:"IGOR",text:"Odd world. Hold tight, the rain is picking up.",onEnter:function(){SND.rain(0.8);}}
];
function rideScene(g,T,i,RN,tb){
  var p=i/RN;highland(g,T,T*45,Math.max(0.15,0.55-p*0.5));
  g.globalAlpha=Math.min(0.7,p*0.8);g.drawImage(SPR.fade[1],0,0);g.globalAlpha=1;
  var bob=Math.sin(T*12)>0?1:0;g.drawImage(SPR.truckSam,80,154+bob-0,120,66);
  rain(g,T,10+Math.round(p*70),1);
  if(i===8||i===9){var gl=0.5+0.5*Math.sin(T*4);
    ellDraw(g,"#86691f",196,80,Math.round(44+gl*6),Math.round(34+gl*4));ellDraw(g,"#e08a3a",196,80,36,28);
    g.drawImage(SPR.podAmber,164,50,64,56);
    R(g,"#ffc070",190,78,12,6);R(g,"#fff0c0",194,79,4,3);FONT.center(g,"BRIDGE BABY",116,"#ffc070","#05070b");}
}
var higgs={id:"higgs",title:"PART 4: CORPSE DISPOSAL",rain:0.4,mood:"calm",
 beats:[
  {t:"auto",dur:2.6,card:"CORPSE DISPOSAL TEAM",onEnter:function(){SND.rain(0.2);}},
  {t:"say",who:"IGOR",text:"Corpse Disposal Team, at your service. Climb in the back, porter. Mind the cargo.",onEnter:function(){SND.setMood("calm");}},
  {t:"say",who:"SAM",text:"Riding with the dead. Fine."}
 ].concat(RIDE,[
  {t:"auto",dur:4.4,onEnter:function(){SND.rain(0.7);}},
  {t:"say",who:"IGOR",text:"Timefall! And BTs, they are all over the road. Nobody breathe!",onEnter:function(){SND.rain(1);SND.setMood("tense");SND.rumble(2);}},
  {t:"auto",dur:4.6,onEnter:function(){SND.alert();}},
  {t:"say",who:"SAM",text:"We are upside down... tar everywhere. Is anyone alive?",onEnter:function(){SND.rumble(1.5);}},
  {t:"auto",dur:2.4,onEnter:function(){SND.surge();}},
  {t:"say",who:"HIGGS",text:"So this is the famous porter. What a pretty little delivery.",onEnter:function(){}},
  {t:"say",who:"HIGGS",text:"Rise, my big friend. Show them how deliveries end.",onEnter:function(){SND.rumble(3);}},
  {t:"auto",dur:3,onEnter:function(){SND.rumble(3);}},
  {t:"say",who:"IGOR",text:"Our driver is pinned under the cab and the tar has his legs. I will not let it drag him down alive."},
  {t:"auto",dur:2.2,onEnter:function(){setTimeout(function(){SND.shot();},800);}},
  {t:"say",who:"IGOR",text:"It was mercy. Better a bullet than the dark. Catch, Sam! Keep the BB out of the tar!",onEnter:function(){SND.heart(1);}},
  {t:"say",who:"SAM",text:"Igor, it is right above you! Run!"},
  {t:"auto",dur:3.2,onEnter:function(){SND.rumble(3);SND.stomp();}},
  {t:"auto",dur:4.2,onEnter:function(){SND.boom();}},
  {t:"auto",dur:4.5,card:"THE SEAM - REPATRIATION",onEnter:function(){SND.rain(0);SND.setMood("calm");}}
 ]),
 draw:function(g,T,b0,tb){
  var RN=RIDE.length,b=b0<3?b0:b0<3+RN?2.5:b0-RN;
  if(b===2.5){rideScene(g,T,b0-3,RN,tb);return;}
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
  /* post-crash tar scene: Igor's mercy shot, the BB toss, then the colossal BT swallows Igor -> voidout */
  g.drawImage(SPR.sky,0,0);g.drawImage(SPR.fade[2],0,0);R(g,"#05060a",0,150,256,74);
  g.save();if(b===15)shake(g,Math.min(5,tb*3));g.translate(0,-36);hills(g,T,60,110,"#161b24",12,1);R(g,"#1f2630",0,150,256,74);
  tarField(g,T,320);
  var bt=SPR.btBig,bw=bt.width*2.2,bh=bt.height*2.2,top0=224-bh*0.92,btx=128,bty=top0,igorGone=b>=16||(b===15&&tb>2.3);
  function drawBT(){
    if(b===9)bty=224-Math.min(1,tb/3)*(bh*0.92);
    if(b===15){var u=Math.min(1,tb/1.7),e=u*u*(3-2*u);btx=128+e*62;bty=top0+e*((176-bh*0.2)-top0);}
    g.drawImage(bt,Math.round(btx-bw/2),Math.round(bty),bw,bh);
    var ey=Math.round(bty+bh*0.2);g.fillStyle=b===15&&tb>1.5?"#ffffff":"#9cf2ff";g.fillRect(Math.round(btx-bw/2+bw*0.40),ey,10,5);g.fillRect(Math.round(btx-bw/2+bw*0.56),ey,10,5);}
  if(b===15){var u0=Math.min(1,tb/1.7),e0=u0*u0*(3-2*u0);btx=128+e0*62;bty=top0+e0*((176-bh*0.2)-top0);}
  if(b>=9&&b<14)drawBT();
  if(b>=6&&b<=15){g.drawImage(SPR.truckFlip,48,150,150,80);
    g.save();g.translate(176,212);g.rotate(-Math.PI/2);g.globalAlpha=(b>12||(b===12&&tb>0.9))?0.55:1;g.drawImage(SPR.crew[0],-13,-10,26,42);g.restore();g.globalAlpha=1;
    R(g,"#05070b",150,198,18,10);for(var hq=0;hq<4;hq++){g.fillStyle="#05070b";g.fillRect(146+hq*7+Math.round(Math.sin(T*3+hq)*2),200-((T*4+hq)%3|0),3,7);}}
  if(b>=6&&b<=7){btCloud(g,T,6,0);}
  if(b===14||b===15)drawBT();
  if(b>=6){person(g,SPR.sam[0],36,208,2.4,false);}
  if(b>=6&&b<=7)person(g,SPR.igor[0],220,208,2.4,true);
  if(b>=8&&b<=16){var hx=130,hy=146;var alpha=b===8?Math.min(1,tb*1.2):1;
    if(b===8&&alpha<1){for(var cx=0;cx<20;cx++)if(((cx+Math.floor(T*10))%3)!==0)g.drawImage(SPR.raider,cx,0,1,34,hx-30+cx*3,hy-102,3,102);}
    else person(g,SPR.raider,hx,hy,3,false);}
  if(b>=8&&!igorGone){var ix=214,iy=208;
    if(b===15&&tb>1.4){var k2=Math.min(1,(tb-1.4)/0.8);ix=214+(btx-214)*k2*0.4;iy=208-k2*(208-(bty+bh*0.3+44));}
    person(g,SPR.igor[b===15&&tb<1.4?Math.floor(T*10)%4:0],Math.round(ix),Math.round(iy),2.4,true);
    if(b===11||b===12){R(g,"#05070b",ix-30,iy-37,12,3);R(g,"#3a4455",ix-29,iy-36,9,1);}
    if(b===12&&tb>0.8&&tb<1.05){ellDraw(g,"#ffc070",ix-33,iy-36,6,4);ellDraw(g,"#ffffff",ix-33,iy-36,3,2);}}
  if(b===13){var pt=Math.min(1,tb/1.4);g.drawImage(SPR.podAmber,Math.round(196-pt*148),Math.round(170-Math.sin(pt*Math.PI)*44),24,21);}
  if(b===14||b===15)g.drawImage(SPR.podAmber,46,170,24,21);
  if(b===16){
    var r=tb*100;var cx2=190,cy2=172;
    g.save();var sh=tb<2.2?6:0;shake(g,sh);
    ellDraw(g,"#ffffff",cx2,cy2,Math.round(r*1.3),Math.round(r));ellDraw(g,"#9cf2ff",cx2,cy2,Math.round(r*1.3)+4,Math.round(r)+3);
    g.fillStyle="#ffffff";g.beginPath();g.ellipse(cx2,cy2,r*1.3,r,0,0,Math.PI*2);g.fill();g.restore();
    if(tb>2.6){R(g,"#ffffff",0,0,256,224);}
  }
  g.restore();
  if(b===12&&tb>0.8&&tb<0.95)R(g,"rgba(255,240,200,0.45)",0,0,256,224);
  rain(g,T,90,1);
  if(b===17){seam(g,T,tb);}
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
/* ---------- PART 3B: CENTRAL KNOT DELIVERY (Mama) -> Igor's truck ---------- */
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
var mamaAct={id:"mama",title:"PART 3B: CENTRAL KNOT",rain:0.5,mood:"calm",
 beats:[
  {t:"auto",dur:1.8,onEnter:function(){SND.setMood("calm");SND.chime();}},
  {t:"say",who:"MAMA",text:"What took you so long?"},
  {t:"say",who:"SAM",text:"Timefall, a ridge cave, and some company on the road I would rather forget. The cargo is all here."},
  {t:"say",who:"MAMA",text:"So I see. Every crate checks out, and the Likes are already rolling in. Good work, porter."},
  {t:"say",who:"MAMA",text:"Igor is waiting at the gate with a job that cannot wait for the rain to clear."},
  {t:"auto",dur:3.4,onEnter:function(){SND.rumble(2.2);}},
  {t:"say",who:"IGOR",text:"Over here, Sam! Hop in the back. The incinerator will not light itself."},
  {t:"say",who:"SAM",text:"On my way."},
  {t:"auto",dur:2.8,onEnter:function(){}}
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
    if(IN.ed.enter||IN.ed.grab||IN.ed.scan||IN.taps.length)CUT.advance();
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
