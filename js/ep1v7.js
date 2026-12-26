/* Episode 1 Pass 3: BB link-up beat, incinerator interior + horror escape, Amelie in the Distro shelter.
   Original role-based 16-bit designs, original paraphrased dialogue. */
(function(){
'use strict';
var H=SPR.helpers,cv=H.cv,R=H.R,Px=H.Px,art=H.art,poly=H.poly,line=H.line,rec=H.recolor;
function person(g,spr,x,y,k,flip){g.save();if(flip){g.translate(x,0);g.scale(-1,1);g.drawImage(spr,-spr.width*k/2,y-spr.height*k,spr.width*k,spr.height*k);}else g.drawImage(spr,x-spr.width*k/2,y-spr.height*k,spr.width*k,spr.height*k);g.restore();}
function legs(g,f,leg,boot){var lo=[0,-1,0,1][f],ro=[0,1,0,-1][f];[[3+lo,0],[8+ro,0]].forEach(function(p){R(g,"K",p[0],18,5,7);R(g,leg,p[0]+1,18,3,6);R(g,"K",p[0]-1,24,7,2);R(g,boot,p[0],24,5,1);});}
function glitchDraw(g,spr,x,y,k,flip,amt){var w=spr.width*k,h=spr.height*k,x0=x-w/2,y0=y-h;
  for(var s=0;s<spr.height;s++){var off=Math.random()<amt?Math.round((Math.random()-0.5)*14*amt):0;g.save();if(flip){g.translate(x+off,0);g.scale(-1,1);g.drawImage(spr,0,s,spr.width,1,-w/2,y0+s*k,w,k);}else g.drawImage(spr,0,s,spr.width,1,x0+off,y0+s*k,w,k);g.restore();}
  for(var i=0;i<Math.round(10*amt);i++){g.fillStyle=Math.random()<0.5?"#9cf2ff":"#ffffff";g.fillRect(Math.round(x0+Math.random()*w)-6,Math.round(y0+Math.random()*h),8+Math.round(Math.random()*14),1);}}
function rainF(g,t,n,x0,y0,w,h){g.fillStyle="#8fa6b8";for(var i=0;i<n;i++){var sp=170+(i*13)%90,x=x0+((i*53+t*-30)%w+w)%w,y=y0+((t*sp+i*41)%h);g.fillRect(Math.round(x),Math.round(y),1,3);}}
/* ---------------- Amelie (original design: red dress-like outfit, dark hair) ---------------- */
var AM=["....KKKKKK......","...KhhhhhhK.....","..KhhhhhhhhK....","..KhhffffhhK....","..KhfKffKfhK....","..KhffffffhK....","..KhhfFrFfhK....","...KhhKffKhK....","..KKRRRRRRKK....",".KRRRRRRRRRRK...",".KfRRRRRRRRfK...",".KfRRRRRRRRfK...","..KKRRRRRRKK....","..KRRRRRRRRK....",".KRRRRRRRRRRK...",".KRRrRRRRrRRK...",".KRRRRRRRRRRK...","..KKKKKKKKKK...."];
/* blonde hair ramp (v9): highlight, base, shadow - palette golds only, hairstyle unchanged */
var BL={hi:"#ffc070",ba:"#d6b247",sh:"#86691f"},BL_MAP={h:BL.ba};
function blondeHair(g,rows,flip){rows.forEach(function(r,y){for(var x=0;x<r.length;x++){if(r[x]!=="h")continue;var nb=function(xx,yy){return yy<0||yy>=rows.length||xx<0||xx>=rows[yy].length?".":rows[yy][xx];};
  var edgeL=nb(x-1,y)!=="h",top=nb(x,y-1)!=="h";var side=(x>=8)!==!!flip;
  var k=top||(edgeL&&!side)?BL.hi:(side&&(nb(x+1,y)!=="h"||y>=7)?BL.sh:BL.ba);Px(g,k,x,y);}});}
SPR.amelie=[0,1,2,3].map(function(f){var o=cv(16,26),g=o[1];g.drawImage(art(AM,BL_MAP),0,0);blondeHair(g,AM,false);legs(g,f,"F","K");return o[0];});
function portrait(bg,fn){var o=cv(32,32),g=o[1];R(g,bg,0,0,32,32);fn(g);for(var i=0;i<32;i+=2)Px(g,"K",i,0);return o[0];}
SPR.portraits.AMELIE=portrait("#2a1416",function(g){R(g,"K",5,2,22,28);R(g,BL.ba,6,3,20,10);R(g,BL.ba,6,10,4,16);R(g,BL.sh,22,10,4,16);R(g,BL.hi,6,3,20,2);R(g,BL.hi,6,5,2,12);R(g,BL.sh,24,12,2,14);R(g,BL.sh,8,11,2,2);R(g,"f",10,9,12,14);R(g,"K",12,14,3,2);R(g,"K",18,14,3,2);R(g,"F",15,17,2,2);R(g,"r",14,20,5,1);R(g,"R",3,25,26,7);R(g,"r",13,25,6,2);R(g,"K",3,24,2,8);R(g,"K",27,24,2,8);R(g,"C",9,3,1,1);R(g,"C",22,6,1,1);});
UI.names.AMELIE="AMELIE";UI.colors.AMELIE="#e0675a";
/* ---------------- shared helpers ---------------- */
function bb5(g,x,y,k,glow,T){ /* big amber BB pod */
  if(glow){var r=Math.round(10+glow*8+Math.sin(T*6)*2);for(var yy=-r;yy<=r;yy++)for(var xx=-r*1.3;xx<=r*1.3;xx++){if((xx*xx)/(1.69*r*r)+(yy*yy)/(r*r)<=1&&(((xx|0)+yy)&1)===0)Px(g,"#86691f",Math.round(x+xx+4*k),Math.round(y+yy+3.5*k));}}
  g.drawImage(SPR.podAmber,x,y,8*k,7*k);}
function ringP(g,cx,cy,r,col){g.fillStyle=col;for(var a=0;a<70;a++){var an=a/70*Math.PI*2;g.fillRect(Math.round(cx+Math.cos(an)*r),Math.round(cy+Math.sin(an)*r*0.5),1,1);}}
var prepBg=null;
function prepRoom(){if(prepBg)return prepBg;var o=cv(256,224),g=o[1];
  R(g,"#10141c",0,0,256,224);R(g,"#161b24",0,12,256,138);for(var x=0;x<256;x+=32)R(g,"#1f2630",x,12,1,138);R(g,"#27b4e0",0,30,256,1);R(g,"#17607c",0,31,256,2);
  R(g,"#05070b",150,44,84,58);R(g,"#3a4455",153,47,78,52);for(var i=0;i<9;i++){var hh=10+((i*7)%14);R(g,"#262e3b",153+i*9,99-hh,7,hh);}
  R(g,"#05070b",191,44,2,58);
  R(g,"#262e3b",0,150,256,74);for(var y=156;y<224;y+=10)R(g,"#1f2630",0,y,256,1);R(g,"#05070b",0,150,256,2);
  prepBg=o[0];return prepBg;}
/* ---------------- BB link-up beat ---------------- */
var bbAct={id:"ep1-bb",title:"EPISODE 1: BRIDGET",rain:0,mood:"calm",beats:[
 {t:"auto",dur:2.4,card:"BEFORE ORDER NO. 3",onEnter:function(){SND.rain(0);}},
 {t:"say",who:"DEADMAN",text:"Hold on, Sam. Before you head out, set that pod on the table."},
 {t:"say",who:"SAM",text:"The BB? It rides with me."},
 {t:"say",who:"DEADMAN",text:"It is flagged for disposal. The readings are flat, no pulse, no signal. And I will say what everyone here is thinking: it was aboard when Central Knot went up."},
 {t:"say",who:"DEADMAN",text:"Could be coincidence. Could be the cause. I would rather not find out halfway to the incinerator."},
 {t:"say",who:"SAM",text:"So you want to pin a crater on a kid in a jar."},
 {t:"say",who:"SAM",text:"That blast came from tar and a monster the size of a building. I was there. You were not."},
 {t:"say",who:"DEADMAN",text:"...Fine. I am just trying to keep this city standing. Everyone needs somebody to blame."},
 {t:"say",who:"SAM",text:"Then blame the right thing. The pod stays with me."},
 {t:"say",who:"DEADMAN",text:"Your call, your risk. Do not say I did not warn you."},
 {t:"auto",dur:1.8,onEnter:function(){SND.pickup();}},
 {t:"auto",dur:5.2,onEnter:function(){BBL.unlock();SND.link();}},
 {t:"say",who:"SAM",text:"...There. A heartbeat. Faint, but steady."},
 {t:"say",who:"DEADMAN",text:"Huh. It settled the second you touched it. Maybe it likes you."},
 {t:"say",who:"DEADMAN",text:"Your BB will sense things before you do. When it spikes, listen to it, not me."},
 {t:"auto",dur:2.2}
],draw:function(g,T,b,tb){
  g.drawImage(prepRoom(),0,0);
  R(g,"#05070b",86,164,84,6);R(g,"#3a4455",88,160,80,6);R(g,"#566273",88,160,80,1);R(g,"#1b212c",96,170,6,30);R(g,"#1b212c",154,170,6,30);
  var sx=190;
  person(g,SPR.medic[0],52,200,3,false);
  person(g,SPR.sam[0],sx,200,3,true);
  var linked=b>=11,px=116,py=134;
  if(b<=9){bb5(g,px,py,5,0.2,T);}
  else if(b===10){var u=Math.min(1,tb/1.6);bb5(g,Math.round(116+(sx-4-116-40)*u),Math.round(134-Math.sin(u*Math.PI)*18+u*10),5,0.4,T);}
  else{var gx=sx-52,gy=146;
    var glow=b===11?Math.min(1,tb/1.5):0.6;bb5(g,gx,gy,5,glow,T);
    R(g,"#27b4e0",gx+40,gy+22,sx-gx-46,1);
    if(b===11){for(var k=0;k<3;k++){var r=((tb*40+k*22)%64);ringP(g,gx+20,gy+18,r,r<30?"#9cf2ff":"#17607c");}
      if(tb>1.2&&((tb*2.4)|0)%2===0){R(g,"#9cf2ff",gx+16,gy+12,8,2);}
      if(tb>2.2){UI.box(g,72,58,112,44,"#0d3a52");FONT.center(g,"BB LINK ESTABLISHED",68,"#ffc070","#05070b");
        var on=tb>3.4;FONT.center(g,"BB STATUS",82,"#9cf2ff","#05070b");FONT.center(g,on?"CALM":"...",92,on?"#c9e6a0":"#78838f","#05070b");}}
    else{for(var q=0;q<2;q++)ringP(g,gx+20,gy+18,10+((T*14+q*12)%22),"#17607c");
      UI.box(g,202,14,48,20,"#0d3a52");g.drawImage(SPR.podAmber,206,19,12,11);FONT.draw(g,"BB",222,17,"#ffc070","#05070b");FONT.draw(g,"CALM",216,26,"#c9e6a0","#05070b");}}
}};
/* ---------------- Distro shelter + Amelie ---------------- */
function PO(x,y){return [128+(x-y)*16,70+(x+y)*8];}
function box(g,x,y,wx,wy,h,top,l,r,edge){var p=PO(x,y);return H.isoBox(g,p[0],p[1]-h,16*wx,16*wy,h,top,l,r,edge||"K");}
function shelter(g,T,showScan){
  R(g,"#07090e",0,0,256,224);
  var a=PO(0,0),b=PO(6,0),c=PO(6,6),d=PO(0,6),WH=54;
  poly(g,"#262e3b",[[d[0],d[1]-WH],[a[0],a[1]-WH],[a[0],a[1]],[d[0],d[1]]]);
  poly(g,"#323c4a",[[a[0],a[1]-WH],[b[0],b[1]-WH],[b[0],b[1]],[a[0],a[1]]]);
  poly(g,"#3a2f2a",[[a[0],a[1]],[b[0],b[1]],[c[0],c[1]],[d[0],d[1]]]);
  for(var i=1;i<6;i++){var u=PO(i,0),v=PO(i,6),w=PO(0,i),z=PO(6,i);line(g,"#2f2520",u[0],u[1],v[0],v[1]);line(g,"#2f2520",w[0],w[1],z[0],z[1]);}
  line(g,"#05070b",d[0],d[1]-WH,d[0],d[1]);line(g,"#05070b",a[0],a[1]-WH,a[0],a[1]);line(g,"#05070b",b[0],b[1]-WH,b[0],b[1]);
  line(g,"#27b4e0",d[0],d[1]-WH+6,a[0],a[1]-WH+6);line(g,"#27b4e0",a[0],a[1]-WH+6,b[0],b[1]-WH+6);
  FONT.draw(g,"DISTRO CENTER",PO(2.2,0)[0]-20,PO(2.2,0)[1]-44,"#566273");
  box(g,4.3,0.25,1.4,1.4,44,"#17607c","#0d3a52","#1d7fa0");   /* shower stall */
  var sp=PO(4.3,1.65);R(g,"#9cf2ff",sp[0]-3,sp[1]-30,1,16);R(g,"#9cf2ff",sp[0]+2,sp[1]-26,1,12);
  box(g,0.7,0.25,2.5,1.4,9,"#566273","#262e3b","#3a4455"); /* bed */
  var bp=PO(0.9,0.5);poly(g,"#7a4670",[[bp[0]+4,bp[1]-14],[bp[0]+50,bp[1]+8],[bp[0]+44,bp[1]+12],[bp[0]-2,bp[1]-8]]);R(g,"#d3dbe3",bp[0]-4,bp[1]-14,14,5);
  box(g,0.2,4.4,0.9,1.1,46,"#566273","#262e3b","#3a4455"); /* locker */
  var lp=PO(1.1,4.4);R(g,"#05070b",lp[0]-18,lp[1]-34,10,2);
  box(g,0.2,2.5,0.8,1.0,24,"#3a4455","#1b212c","#262e3b"); /* terminal */
  var tp=PO(1.0,2.5);poly(g,"#0d3a52",[[tp[0]-14,tp[1]-14],[tp[0]-2,tp[1]-8],[tp[0]-2,tp[1]-1],[tp[0]-14,tp[1]-7]]);
  if(((T*2)|0)%2)R(g,"#9cf2ff",tp[0]-11,tp[1]-11,6,1);
  if(showScan){ring=null;}
}
var ring=null;
var amAct={id:"ep1-amelie",title:"EPISODE 1: BRIDGET",rain:0.1,mood:"calm",beats:[
 {t:"auto",dur:2.4,card:"DISTRIBUTION CENTER",onEnter:function(){SND.rain(0.15);}},
 {t:"auto",dur:2.4,card:"PRIVATE SHELTER"},
 {t:"say",who:"SAM",text:"Hot water, a real bed, a lock on the door. I should be able to sleep."},
 {t:"say",who:"SAM",text:"But all I can see is that furnace."},
 {t:"auto",dur:2.6,onEnter:function(){SND.surge();}},
 {t:"say",who:"AMELIE",text:"Sam? There you are. Hold still, the signal keeps slipping."},
 {t:"say",who:"SAM",text:"Who is this? That terminal is a private line."},
 {t:"say",who:"AMELIE",text:"A friend. One who has been waiting a very long time, further west than you have ever walked."},
 {t:"auto",dur:2.6,onEnter:function(){SND.ping();}},
 {t:"say",who:"AMELIE",text:"You do not have to take my hand. Not yet."},
 {t:"say",who:"SAM",text:"...Why me?"},
 {t:"say",who:"AMELIE",text:"Because the road ends where I am, and you are the one who can walk it. Follow the knots, Sam. Come find me."},
 {t:"auto",dur:2.8,onEnter:function(){SND.surge();}},
 {t:"say",who:"SAM",text:"West. Again."},
 {t:"auto",dur:4.2,card:"EPISODE 2: AMELIE",onEnter:function(){SND.chime();}},
 {t:"auto",dur:1.6}
],draw:function(g,T,b,tb){
  shelter(g,T);
  var sam=PO(1.9,3.6),am=PO(3.9,2.7);
  person(g,SPR.sam[0],sam[0],sam[1]+8,2.4,false);
  var vis=b>=4&&b<=12,gl=0;
  if(b===4)gl=Math.max(0.1,1-tb/2.6);else if(b===5||b===6)gl=0.35;else if(b===12)gl=Math.min(1,tb/2.6);else gl=0.12;
  if(vis){var al=b===4?Math.min(1,tb/2.0):b===12?Math.max(0,1-tb/2.6):1;
    if(al>0){g.globalAlpha=al;
      for(var k=0;k<7;k++){var yy=am[1]-62+k*9+((T*26)|0)%9;g.fillStyle="rgba(156,242,255,0.18)";g.fillRect(am[0]-14,yy,28,2);}
      glitchDraw(g,SPR.amelie[0],am[0],am[1]+8,2.4,true,Math.max(0.08,gl));
      ringP(g,am[0],am[1]+8,15+Math.sin(T*4)*2,"#27b4e0");g.globalAlpha=1;}
    if(b>=8&&b<=11){var ext=b===8?Math.min(1,tb/1.4):1;var hx=Math.round(am[0]-14-ext*26),hy=am[1]-24;R(g,"#c7a07c",hx,hy,Math.round(ext*26)+2,4);R(g,"#e08a6a",hx-2,hy-1,4,6);g.globalAlpha=0.5;R(g,"#9cf2ff",hx-3,hy-3,Math.round(ext*26)+6,10);g.globalAlpha=1;}}
  if(b===14){g.drawImage(SPR.fade[2],0,0);FONT.center(g,"COMING SOON",126,"#78838f","#05070b");}
}};
/* ---------------- incinerator wrap-up (after the escape) ---------------- */
var incWrap={id:"ep1-incinerator",title:"EPISODE 1: BRIDGET",rain:0.5,mood:"calm",beats:[
 {t:"auto",dur:2.6,card:"WEST RIDGE - AFTER THE BURN",onEnter:function(){SND.rain(0.4);SND.chime();}},
 {t:"auto",dur:3.6,onEnter:function(){SND.rumble(2);}},
 {t:"say",who:"SAM",text:"The ring is breaking up. The smoke thins out and they just... let go."},
 {t:"say",who:"DEADMAN",text:"Cremation logged on my end. No necrosis, no crater. The city owes you, even if it never finds out."},
 {t:"say",who:"DIEHARDMAN",text:"The chiralium drew them in. I will send a team to sweep the ridge. You did not bring the dead back, Sam. Remember that."},
 {t:"say",who:"DIEHARDMAN",text:"Get back to the Distribution Center and rest. You will want to be sharp for what comes next."},
 {t:"say",who:"SAM",text:"One delivery at a time."},
 {t:"auto",dur:2.4}
],draw:function(g,T,b,tb){
  g.drawImage(SPR.sky,0,0);
  function hl(y0,k,amp,seed){for(var x=0;x<256;x++){var y=Math.round(y0+amp*Math.sin(x*0.03+seed)+amp*0.4*Math.sin(x*0.09+seed*2));R(g,k,x,y,1,224-y);}}
  hl(100,"#1f2630",10,1);hl(128,"#2c3622",8,3);g.drawImage(SPR.ground,0,150);
  R(g,"K",88,40,104,116);R(g,"#262e3b",90,42,100,112);R(g,"#1b212c",90,42,8,112);R(g,"K",142,6,22,36);R(g,"#3a4455",144,8,18,34);
  R(g,"#27b4e0",90,60,100,1);R(g,"#17607c",90,61,100,2);FONT.draw(g,"BRIDGES",120,48,"#9cf2ff","#05070b");
  R(g,"K",116,96,48,54);R(g,"#86691f",118,98,44,52);
  for(var i=0;i<12;i++){var fx=120+((i*7)%40),fh=6+Math.round(Math.abs(Math.sin(T*8+i))*(b<3?22:10));R(g,i%3?"#e08a3a":"#ffc070",fx,150-fh,4,fh);}
  for(var s=0;s<6;s++){var sy=6-((T*14+s*9)%40);R(g,"#566273",148+Math.round(Math.sin(T+s)*4),Math.round(sy),3,2);}
  R(g,"#3a4455",20,150,110,4);
  if(b<=2){var fa=b===0?0.9:b===1?Math.max(0,0.9-tb*0.25):0.1;if(fa>0.02){g.globalAlpha=fa;[[22,150],[200,176],[60,186],[150,196]].forEach(function(p,j){var bt=SPR.btCyan[((Math.floor(T*2)||0)+j)&1];g.drawImage(bt,p[0],p[1]-34,20,34);});g.globalAlpha=1;}}
  person(g,SPR.sam[0],52,196,3,false);
  if(b>=3&&b<=6){var fl=((T*14)|0)%13!==0;if(fl){person(g,SPR.medicHolo,206,192,2.4,true);person(g,SPR.directorHolo,238,192,2.4,true);}R(g,"#28b8e0",192,193,60,1);}
  rainF(g,T,36,0,0,256,224);
  if(b===7)g.drawImage(SPR.fade[Math.min(3,Math.floor(tb*1.6))],0,0);
}};
CUT.acts["ep1-bb"]=bbAct;CUT.acts["ep1-amelie"]=amAct;CUT.acts["ep1-incinerator"]=incWrap;
/* =========================================================================
   Isometric scene engine shared by the incinerator interior and the escape
   ========================================================================= */
var T={V:0,F:1,W:2,P:3,T:4,L:5,B:6,X:7};
function walkable(t){return t===T.F||t===T.P||t===T.T||t===T.L||t===T.X;}
function lowWall(top,l,r,edge,sp){var o=cv(32,24),g=o[1];
  poly(g,l,[[0,8],[16,16],[16,24],[0,16]]);poly(g,r,[[16,16],[32,8],[32,16],[16,24]]);poly(g,top,[[16,0],[32,8],[16,16],[0,8]]);
  for(var i=0;i<9;i++)Px(g,sp,4+((i*7)%24),8+((i*3)%7));
  line(g,edge,16,0,32,8);line(g,edge,32,8,16,16);line(g,edge,16,16,0,8);line(g,edge,0,8,16,0);line(g,edge,0,8,0,16);line(g,edge,16,16,16,24);line(g,edge,32,8,32,16);line(g,edge,0,16,16,24);line(g,edge,16,24,32,16);return o[0];}
function floorTile(pal,seed){var o=cv(32,16),g=o[1];for(var y=0;y<16;y++)for(var x=0;x<32;x++){var e=Math.abs(x+0.5-16)/16+Math.abs(y+0.5-8)/8;if(e>1)continue;var n=((x*7+y*13+seed)%11);Px(g,n<2?pal[0]:n>9?pal[2]:pal[1],x,y);if(e>0.93)Px(g,pal[3],x,y);}return o[0];}
var IN_PAL={D:"#2a1c1a",d:"#1b1210",s:"#4a2c24",S:"#6a3a2c",k:"#0a0605",L:"#7a4a38"};
var wallsIn={tall:rec(SPR.cliffTall,IN_PAL),low:lowWall("#5a3a30","#3a2420","#2a1816","#0a0605","#7a4a38")};
var wallsOut={tall:SPR.cliffTall,low:lowWall("#566273","#3a4455","#262e3b","#05070b","#7b8797")};
var floorsIn=[floorTile(["#1b1210","#2a1c1a","#3a2622","#0a0605"],1),floorTile(["#1b1210","#2e201c","#442a24","#0a0605"],5)];
var shared={wallsIn:wallsIn};
function makeScene(cfg){
  var S={},M,NX=cfg.NX,NY=cfg.NY,sam,bts,toasts,st,cam,fade,fin,rain,prompt,pulse,tarT,phase,cT,laid,ladders,jog,lastJog,rpg,bb,check,flick,result,said,carryBody,spark;
  function tileAt(x,y){return(x<0||y<0||x>=NX||y>=NY)?T.V:M[y][x];}
  function solidT(x,y){var t=tileAt(x,y);return t===T.V||t===T.W||t===T.B||(t===T.L&&!laid);}
  function solidAt(x,y){return solidT(Math.floor(x),Math.floor(y));}
  function blocked(x,y){var r=0.22;return solidAt(x-r,y-r)||solidAt(x+r,y-r)||solidAt(x-r,y+r)||solidAt(x+r,y+r);}
  function slide(nx,ny,axis){for(var n=1;n<=4;n++)for(var s=-1;s<=1;s+=2){var o=n*0.08*s;if(axis===0){if(!blocked(sam.x,sam.y+o)&&!blocked(nx,sam.y+o)){sam.y+=o;sam.x=nx;return;}}else{if(!blocked(sam.x+o,sam.y)&&!blocked(sam.x+o,ny)){sam.x+=o;sam.y=ny;return;}}}}
  function say(who,text,t){toasts.length=Math.min(toasts.length,1);toasts.push({who:who,text:text,t:t||3.4});}
  function iso(x,y){return [(x-y)*16,(x+y)*8];}
  function doScan(){if(sam.scanCd>0)return;sam.scanCd=1.8;pulse={r:0};SND.ping();if(cfg.mode==="in"&&!said.scan){said.scan=1;say("SAM","Nothing on the scan. Just heat, ash and a hum in the walls.",3);}}
  S.start=function(o){o=o||{};M=cfg.build();rpg=RPG.load();
    sam={x:cfg.start[0],y:cfg.start[1],face:cfg.mode==="in"?-1:1,anim:0,stun:0,blood:100,stam:rpg.end,lock:0,holdingBreath:false,regen:0,scanCd:0,jogLock:0,moving:false,jogging:false,odra:0};
    if(o.at){sam.x=o.at[0];sam.y=o.at[1];}
    check={x:sam.x,y:sam.y};laid=false;ladders=1;jog=!!o.jog;lastJog=null;pulse=null;tarT=0;toasts=[];fin=false;fade={t:0,respawn:false};prompt=null;phase=0;cT=0;flick=0;result=null;said={};carryBody=cfg.mode==="in";spark=[];
    st={time:0,evaded:0,grabs:0,heart:0,tick:0,heard:0};cam={x:sam.x,y:sam.y};bb=cfg.mode==="in"?5:75;
    bts=(cfg.bts||[]).map(function(p,i){return {x:p[0],y:p[1],hx:p[0],hy:p[1],r:p[2]==null?1.2:p[2],state:"patrol",tx:p[0],ty:p[1],wt:0,rev:0,cool:0,enc:false,grabbed:false,face:1,lose:0,i:i,heard:0};});
    rain=[];for(var i=0;i<(cfg.rain||0);i++)rain.push({x:(i*37)%300,y:(i*91)%240,s:150+(i%5)*22});
    SND.setMood(cfg.mode==="in"?"tense":"tense");SND.rain(cfg.mode==="in"?0.1:1);
    if(cfg.mode==="in"){say("SAM","Stay low and quiet. The furnace is at the far end of the line.",4.5);}
    else{SND.alert();SND.heart(1);say("SAM","BTs are gathering around the building. Hold BREATH to slip past, or find another way.",6);}
    if(o.phase!=null)phase=o.phase;
  };
  S.done=function(){return fin;};
  S.label=function(){return prompt&&prompt.kind==="select"?"SELECT":"GRAB";};
  S.debug=function(){return {sam:sam,bts:bts,laid:laid,ladders:ladders,phase:phase,st:st,M:M,fin:fin,bb:bb,result:result,fade:fade,cT:cT};};
  S.stats=function(){return {time:st.time,evaded:st.evaded,grabs:st.grabs,likes:result?result.likes:0,ups:result?result.ups:0,rpg:result?result.rpg:rpg,route:result?result.route:""};};
  function respawn(){sam.x=check.x;sam.y=check.y;sam.blood=70;sam.stam=rpg.end;sam.stun=0;bts.forEach(function(b){b.state="patrol";b.x=b.hx;b.y=b.hy;});say("SAM","Dizzy... back at the door. Slower this time.",3.5);}
  function placeLadder(){if(laid){say("SAM","Already bridged.",1.8);return;}if(ladders<=0){say("SAM","Out of ladders.",1.8);return;}laid=true;ladders--;SND.ladder();say("SAM","Ladder across the gap. The ridge trail is open.",3);}
  function nearLedge(){if(!cfg.ledge||laid)return false;return Math.hypot(cfg.ledge[0]-sam.x,cfg.ledge[1]-sam.y)<cfg.ledge[2];}
  function menuCfg(){return {title:"EPISODE 1",status:["EP1: ORDER NO. 3",cfg.mode==="in"?"INCINERATOR":"INCINERATOR ESCAPE",["LADDER X"+ladders,"#9cf2ff"]],
    controls:[["WASD","MOVE"],["X/C","SCAN"],["E","GRAB"],["SHIFT","BREATH"],["J","JOG"],["L","LADDER"],["P/ESC","MENU"],["N","MUTE"]]};}
  S.update=function(dt){
    if(fin)return;
    if(CUFF.isOpen()){var ca=CUFF.update();if(ca==="map"){SND.sel();say("SAM","Cufflinks map is jammed. Too much chiral static here.",2.2);}return;}
    if((IN.ed.menu||IN.ed.skip)&&phase!==1&&phase!==9){CUFF.show(menuCfg());IN.ed.grab=0;return;}
    if(phase===9){result.t+=dt;if(result.t>4.2)fin=true;return;}
    if(phase===1){updCremate(dt);return;}
    st.time+=dt;flick=Math.max(0,flick-dt);
    if(fade.t>0){fade.t-=dt;if(fade.t<=0&&fade.respawn){fade.respawn=false;respawn();}}
    if(sam.scanCd>0)sam.scanCd-=dt;if(sam.jogLock>0)sam.jogLock-=dt;
    if(IN.ed.scan)doScan();
    if(IN.ed.map){say("SAM","Cufflinks map is jammed. Too much chiral static here.",2.2);}
    if(IN.ed.jog){jog=!jog;SND.sel();say("SAM",jog?"Jogging. BTs hear a jog from farther away.":"Walking.",2);}
    if(IN.ed.ladder){if(nearLedge())placeLadder();else say("SAM",cfg.mode==="in"?"No ledges to climb in here.":"Ladders go over gaps in the trail.",2);}
    var ax=IN.axis(),slope=0;
    if(sam.lock>0)sam.lock-=dt;
    var want=!!IN.held.breath&&sam.stam>0&&sam.lock<=0&&fade.t<=0;
    var moving=sam.stun<=0&&fade.t<=0&&!!(ax.x||ax.y),jogging=jog&&sam.jogLock<=0&&moving&&!want;
    var drain=0;if(want)drain+=14;if(jogging)drain+=7;
    if(drain>0){sam.stam-=drain*dt;sam.regen=0.35;}else{sam.regen-=dt;if(sam.regen<=0)sam.stam=Math.min(rpg.end,sam.stam+20*dt);}
    if(sam.stam<=0){sam.stam=0;if(want){sam.lock=1.0;SND.gasp();say("SAM","*gasp* Out of air!",1.4);}if(jogging){sam.jogLock=2;}want=false;jogging=false;}
    sam.holdingBreath=want;sam.jogging=jogging;var silent=want;
    if(sam.stun>0)sam.stun-=dt;
    if(moving){var wx=ax.x+ax.y,wy=ax.y-ax.x,l=Math.hypot(wx,wy);wx/=l;wy/=l;
      var tt=tileAt(Math.floor(sam.x),Math.floor(sam.y)),sp=jogging?4.3:2.6;if(tt===T.T)sp*=0.7;if(silent)sp*=0.6;if(carryBody)sp*=0.9;
      var nx=sam.x+wx*sp*dt,ny=sam.y+wy*sp*dt;if(!blocked(nx,sam.y))sam.x=nx;else slide(nx,sam.y,0);if(!blocked(sam.x,ny))sam.y=ny;else slide(sam.x,ny,1);
      if(ax.x)sam.face=ax.x>0?1:-1;sam.anim+=dt*(silent?4:jogging?13:8);}
    sam.moving=moving;
    prompt=null;
    if(cfg.mode==="in"){var fd=Math.hypot(cfg.furnace[0]-sam.x,cfg.furnace[1]-sam.y);if(fd<2.4)prompt={x:cfg.furnace[0],y:cfg.furnace[1],t:"SELECT: CREMATE",kind:"select"};
      if(IN.ed.grab&&prompt&&sam.stun<=0){phase=1;cT=0;sam.moving=false;SND.rumble(2);return;}
      if(!said.flick&&sam.y<10.4&&sam.x<15){said.flick=1;flick=1.1;SND.rumble(1.2);say("SAM","Lights are dying. Keep moving.",3);}
      if(!said.hands&&sam.y<8){said.hands=1;say("SAM","Handprints on the floor. Not mine. Do not stop.",3.2);}
      bb=Math.min(100,Math.max(BBL.on()?12:0,(14-Math.hypot(sam.x-5.5,sam.y-4.5))*5));
      if(BBL.on()){st.heart-=dt;if(st.heart<=0){st.heart=Math.max(0.35,1.4-bb/80);SND.heart(0.15+bb/160);}}
    }else{
      var ns=nearLedge();if(ns)prompt={x:cfg.ledge[0],y:cfg.ledge[1],t:ladders>0?"GRAB: LADDER x"+ladders:"NO LADDERS LEFT",kind:"ladder"};
      if(IN.ed.grab&&prompt&&sam.stun<=0&&prompt.kind==="ladder")placeLadder();
      if(Math.hypot(cfg.exit[0]-sam.x,cfg.exit[1]-sam.y)<1.3){var route=laid?"CLIFF DETOUR":"STEALTH";var bonus=1500+300+(st.grabs===0?300:0)+(laid?100:200);var a=RPG.award(bonus);
        result={likes:bonus,ups:a.ups,rpg:a.s,route:route,t:0};phase=9;SND.chime();if(a.ups)setTimeout(function(){SND.levelup();},700);say("SAM","Clear of the ring. Keep walking.",2);return;}
    }
    if(pulse){pulse.r+=dt*9;bts.forEach(function(b){var d=Math.hypot(b.x-sam.x,b.y-sam.y);if(d<=pulse.r)b.rev=5;});if(pulse.r>11)pulse=null;}
    if(tarT>0)tarT-=dt;
    var nearest=99,chasing=false;
    bts.forEach(function(b){
      var d=Math.hypot(b.x-sam.x,b.y-sam.y);nearest=Math.min(nearest,d);if(b.rev>0)b.rev-=dt;
      var hear=silent?0:(sam.jogging?5.5:4.0),canHear=hear>0&&d<hear&&sam.stun<=0&&fade.t<=0;
      if(b.state==="patrol"){b.wt-=dt;if(b.wt<=0){b.wt=2+Math.random()*2;b.tx=b.hx+(Math.random()*2-1)*b.r;b.ty=b.hy+(Math.random()*2-1)*b.r;}
        var dx=b.tx-b.x,dy=b.ty-b.y,l2=Math.hypot(dx,dy);if(l2>0.1){b.x+=dx/l2*0.6*dt;b.y+=dy/l2*0.6*dt;}
        if(canHear){b.state="chase";b.lose=0;b.heard++;st.heard++;SND.alert();SND.rumble(0.9);if(!said.bt){said.bt=1;say("SAM","It heard me! Hold BREATH and keep still, it will lose me.",4);}}}
      else if(b.state==="chase"){chasing=true;var cx=sam.x-b.x,cy=sam.y-b.y,cl=Math.hypot(cx,cy);if(cx)b.face=cx>0?1:-1;
        if(silent){b.lose+=dt;if(cl>1.2){b.x+=cx/cl*0.5*dt;b.y+=cy/cl*0.5*dt;}if(b.lose>0.9){b.state="patrol";b.lose=0;}}
        else{b.lose=0;if(cl>0.01){var nbx=b.x+cx/cl*2.0*dt,nby=b.y+cy/cl*2.0*dt;b.x=nbx;b.y=nby;}if(d>9)b.state="patrol";}}
      else{b.cool-=dt;var hx=b.hx-b.x,hy=b.hy-b.y,hl=Math.hypot(hx,hy);if(hl>0.1){b.x+=hx/hl*1.4*dt;b.y+=hy/hl*1.4*dt;}if(b.cool<=0)b.state="patrol";}
      if(d<0.5&&b.state!=="retreat"&&fade.t<=0&&sam.stun<=0){sam.blood-=silent?12:22;sam.stun=0.9;b.grabbed=true;b.state="retreat";b.cool=2.6;st.grabs++;SND.stomp();
        var kx=sam.x-b.x,ky=sam.y-b.y,kl=Math.hypot(kx,ky)||1,px=sam.x+kx/kl*1.2,py=sam.y+ky/kl*1.2;if(!blocked(px,py)){sam.x=px;sam.y=py;}say("SAM","Tar grabbed me! Walk AROUND them.",3);}
      if(!b.enc&&d<5){b.enc=true;b.grabbed=false;}
      if(b.enc&&d>7){b.enc=false;if(!b.grabbed&&b.heard===0)st.evaded++;b.grabbed=false;}
    });
    if(cfg.mode==="out"){var tgt=nearest<9?Math.min(100,65+(9-nearest)*4):15;bb+=(tgt-bb)*Math.min(1,dt*2);
      st.heart-=dt;if(silent){if(st.heart<=0){st.heart=1.1;SND.heart(0.18);}}else if(nearest<7){st.tick-=dt;if(st.tick<=0){st.tick=0.12+nearest*0.04;SND.tick();}if(st.heart<=0){st.heart=0.4+nearest*0.1;SND.heart(Math.max(0.3,1-nearest/9));}}}
    sam.odra=(cfg.mode==="out"&&!silent&&nearest<7)?1:0;
    if(sam.blood<=0&&fade.t<=0){fade={t:1.6,respawn:true};SND.boom();sam.blood=0;}
    else if(sam.blood<100&&!chasing)sam.blood=Math.min(100,sam.blood+0.5*dt);
    if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
    cam.x+=(sam.x-cam.x)*Math.min(1,dt*6);cam.y+=(sam.y-cam.y)*Math.min(1,dt*6);
    if(lastJog!==jog){lastJog=jog;var jb=document.getElementById("b-jog");if(jb){jb.classList.toggle("lit",jog);jb.textContent=jog?"JOG ON":"JOG";}}
  };
  function updCremate(dt){cT+=dt;
    if(!said.c0){said.c0=1;say("SAM","Rest now, Madam President.",3);SND.heart(0.5);}
    if(cT>2&&!said.c1){said.c1=1;SND.rumble(3);SND.boom();say("SAM","Furnace is lit. Heat on my face.",2.6);}
    if(cT>4.2&&!said.c2){said.c2=1;SND.surge();SND.heart(1);say("SAM","The air tastes wrong. Chiralium... it is coming off the fire.",3);}
    if(cT>6.4&&!said.c3){said.c3=1;SND.alert();SND.rumble(2);}
    if(cT>8.4){fin=true;}
    if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
    if(cT>2)for(var i=0;i<2;i++)spark.push({x:cfg.furnace[0]-0.6+Math.random()*1.2,y:cfg.furnace[1]-1+Math.random()*2,z:10,v:12+Math.random()*16,cy:cT>4.2&&Math.random()<0.6});
    spark=spark.filter(function(s){s.z+=s.v*dt;return s.z<110;});
  }
  /* ---------- drawing ---------- */
  function glow(g,cx,cy,rx,ry,k){for(var y=-ry;y<=ry;y+=1)for(var x=-rx;x<=rx;x+=1){var d=Math.sqrt(x*x/(rx*rx)+y*y/(ry*ry));if(d>1)continue;var px=Math.round(cx+x),py=Math.round(cy+y);if(SPR.bay(px,py)<(1-d)*k){g.fillStyle=d<0.35?"#ffc070":d<0.65?"#e08a3a":"#9a3f2c";g.fillRect(px,py,1,1);}}}
  S.draw=function(g){
    if(CUFF.isOpen()){CUFF.draw(g);return;}
    var c=iso(cam.x,cam.y),ox=Math.round(128-c[0]),oy=Math.round(112-c[1]),now=performance.now()/1000,silent=sam.holdingBreath,tf=Math.floor(now*1.5)%2;
    var shk=(phase===1&&cT>2&&cT<6.4)?2:0;if(shk){g.save();g.translate(Math.round((Math.random()-0.5)*shk*2),Math.round((Math.random()-0.5)*shk));}
    g.drawImage(SPR.voidbg,0,0);
    function P(x,y){var s=iso(x,y);return [Math.round(s[0]+ox),Math.round(s[1]+oy)];}
    var ents=[],W=cfg.mode==="in"?wallsIn:wallsOut;
    if(cfg.mode==="in"){
      ents.push({k:cfg.fk,d:0,f:function(){drawFurnace(g,P,now,phase===1?cT:0);}});
      cfg.hands.forEach(function(h){ents.push({k:Math.floor(h[0])+Math.floor(h[1])+0.2,d:0,f:function(){var p=P(h[0],h[1]);g.globalAlpha=0.8;g.drawImage(SPR.handCy,p[0]-6,p[1]-4,12,10);g.globalAlpha=1;}});});
    }else{
      ents.push({k:cfg.bk,d:9,f:function(){var p=P(cfg.incp[0],cfg.incp[1]);g.drawImage(SPR.incin,p[0]-48,p[1]-102);var dp=SPR.incinDoor;R(g,"#c75a3a",p[0]-48+dp[0]+5,p[1]-102+dp[1]+11,6,5);for(var q=0;q<5;q++)R(g,"#10141c",p[0]+8+Math.round(Math.sin(now+q)*3),p[1]-106-((now*12+q*8)%36),2,2);}});
      var e=cfg.exit;ents.push({k:Math.floor(e[0])+Math.floor(e[1])+0.5,d:3,f:function(){var p=P(e[0],e[1]),pr=1.1+0.15*Math.sin(now*4);ringP(g,p[0],p[1],pr*22.6,"#d6b247");ringP(g,p[0],p[1],(pr-0.35)*22.6,"#86691f");
        R(g,"#05070b",p[0]-18,p[1]-40,4,40);R(g,"#05070b",p[0]+14,p[1]-40,4,40);R(g,"#3a4455",p[0]-17,p[1]-39,2,38);R(g,"#3a4455",p[0]+15,p[1]-39,2,38);R(g,((now*3)|0)%2?"#9cf2ff":"#27b4e0",p[0]-17,p[1]-42,2,3);R(g,((now*3)|0)%2?"#9cf2ff":"#27b4e0",p[0]+15,p[1]-42,2,3);
        FONT.draw(g,"\u25BC",p[0]-3,p[1]-54+Math.round(Math.sin(now*6)*2),"#d6b247","#05070b");FONT.draw(g,"SAFE EXIT",p[0]-27,p[1]-64,"#d6b247","#05070b");}});
      if(laid){var L=cfg.ledgeBox;ents.push({k:L[0]+L[1]+0.5,d:2,f:function(){for(var xx=L[0]-0.1;xx<=L[2]+0.1;xx+=0.45){var a=P(xx,L[1]+0.05),b=P(xx,L[3]-0.05);line(g,"#7b8797",a[0],a[1],b[0],b[1]);}
        var a1=P(L[0]-0.1,L[1]+0.05),a2=P(L[2]+0.1,L[1]+0.05),b1=P(L[0]-0.1,L[3]-0.05),b2=P(L[2]+0.1,L[3]-0.05);line(g,"#d3dbe3",a1[0],a1[1],a2[0],a2[1]);line(g,"#d3dbe3",b1[0],b1[1],b2[0],b2[1]);line(g,"#05070b",a1[0],a1[1]+1,a2[0],a2[1]+1);line(g,"#05070b",b1[0],b1[1]+1,b2[0],b2[1]+1);}});}
    }
    bts.forEach(function(b){ents.push({k:Math.floor(b.x)+Math.floor(b.y)+0.5,d:b.x+b.y,f:function(){
      var p=P(b.x,b.y),dd=Math.hypot(b.x-sam.x,b.y-sam.y),bob=Math.round(Math.sin(now*2+b.i)*2),fr=Math.floor(now*2+b.i)%2,vis=b.rev>0,near=dd<3.2;
      if(vis||near){g.globalAlpha=near&&!vis?0.55+0.25*Math.sin(now*9):1;g.fillStyle="#07090e";g.fillRect(p[0]-9,p[1]+1,19,3);var spr=vis?SPR.btCyan[fr]:SPR.bt[fr];
        g.save();if(b.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(spr,-10,p[1]-34+bob);}else g.drawImage(spr,p[0]-10,p[1]-34+bob);g.restore();g.globalAlpha=1;
        if(vis&&!silent)ringP(g,p[0],p[1],4*22.6,"#17607c");
        if(b.state==="chase")FONT.draw(g,"!",p[0]-2,p[1]-44+bob,"#c75a3a","#05070b");else if(silent&&dd<5)FONT.draw(g,"?",p[0]-2,p[1]-44+bob,"#78838f","#05070b");}
      else{g.fillStyle="#10141c";for(var i=0;i<5;i++)g.fillRect(p[0]+Math.round(Math.sin(now*1.7+i*1.3)*7),p[1]-Math.round(8+Math.abs(Math.sin(now+i))*12),1,1);}}});});
    function drawSam(alpha){var p=P(sam.x,sam.y),fr=sam.moving?Math.floor(sam.anim)%4:0,bob=sam.moving&&(fr&1)?-1:0;g.save();g.globalAlpha=alpha;
      if(alpha>=1){g.fillStyle="#07090e";g.fillRect(p[0]-6,p[1],13,2);if(silent)ringP(g,p[0],p[1],13,"#28b8e0");}
      if(carryBody&&phase===0)g.drawImage(SPR.bodyMini,p[0]-sam.face*7-3,p[1]-27+bob);
      if(sam.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(SPR.sam[fr],-8,p[1]-25+bob);}else g.drawImage(SPR.sam[fr],p[0]-8,p[1]-25+bob);g.restore();
      if(alpha>=1){var sx=p[0]+sam.face*5-1,sy=p[1]-17+bob;if(sam.odra){g.fillStyle=((now*14)|0)%2?"#c75a3a":"#9cf2ff";g.fillRect(sx+3*sam.face-1,sy-1,3,3);}else{g.fillStyle="#9cf2ff";g.fillRect(sx+3*sam.face,sy,1,1);}
        if(sam.stun>0)FONT.draw(g,"!",p[0]-2,p[1]-38,"#c75a3a","#05070b");}}
    ents.push({k:Math.floor(sam.x)+Math.floor(sam.y)+0.5,d:sam.x+sam.y+0.01,f:function(){drawSam(1);}});
    ents.sort(function(a,b){return a.k-b.k||a.d-b.d;});var ei=0;
    for(var d=0;d<=NX+NY-2;d++){
      for(var x=Math.max(0,d-NY+1);x<=Math.min(NX-1,d);x++){var y=d-x,sx=(x-y)*16+ox,sy=(x+y)*8+oy;
        if(sx<-24||sx>280||sy<-70||sy>270)continue;var t=M[y][x],img=null;
        if(t===T.V)continue;
        if(t===T.W){var adj=function(xx,yy){var q=tileAt(xx,yy);return walkable(q)||q===T.B;};
          var any=adj(x-1,y)||adj(x,y-1)||adj(x+1,y)||adj(x,y+1);if(!any)continue;
          if(adj(x-1,y)||adj(x,y-1))g.drawImage(W.low,sx-16,sy-16);else{g.drawImage(W.tall,sx-16,sy-38);
            if(cfg.mode==="in"&&(x*3+y)%4===0){R(g,"#4a2c24",sx-10,sy-22,20,2);R(g,"#6a3a2c",sx-10,sy-22,20,1);}
            if(cfg.mode==="in"&&(x+y)%5===0){var lf=flick>0?(((now*30)|0)%3?0:1):1;R(g,"#05070b",sx-2,sy-27,5,5);R(g,lf?"#ffc070":"#3a2622",sx-1,sy-26,3,3);}}
          continue;}
        if(t===T.B){continue;}
        if(cfg.mode==="in"){g.drawImage(floorsIn[(x*3+y)%5===0?1:0],sx-16,sy-8);if((x+y*2)%7===0)line(g,"#0a0605",sx-6,sy-2,sx+3,sy+2);}
        else{var h2=MAP.h2(x+7,y+3);
          var GX=window.CR1GFX;
          if(GX&&GX.paintKind)GX.paintKind(g,t===T.T?"tar":(t===T.P||t===T.L)?"path":t===T.X?"scree":h2<0.1?"rock":"grass",x,y,sx,sy);
          else{if(t===T.T)img=SPR.tar[tf];else if(t===T.P||t===T.L)img=SPR.path;else if(t===T.X)img=SPR.conc[0];else img=h2<0.1?SPR.rock[h2>0.05?1:0]:SPR.grass[Math.floor(h2*30)%3];
          g.drawImage(img,sx-16,sy-8);}
          if(t===T.L&&!laid){poly(g,"#05070b",[[sx,sy-7],[sx+14,sy],[sx,sy+7],[sx-14,sy]]);poly(g,"#10141c",[[sx,sy-4],[sx+8,sy],[sx,sy+4],[sx-8,sy]]);
            if(((now*2)|0)%2)R(g,"#9cf2ff",sx-1,sy-1,2,2);}
          if(t===T.T&&tarT>0)g.drawImage(SPR.pingTile,sx-16,sy-8);}
      }
      while(ei<ents.length&&ents[ei].k<d+1){ents[ei].f();ei++;}
    }
    while(ei<ents.length){ents[ei].f();ei++;}
    if(pulse){var sp=P(sam.x,sam.y);ringP(g,sp[0],sp[1],pulse.r*22.6,"#9cf2ff");ringP(g,sp[0],sp[1],pulse.r*22.6-3,"#28b8e0");}
    if(phase===1)spark.forEach(function(s){var p=P(s.x,s.y);R(g,s.cy?"#9cf2ff":"#ffc070",p[0],Math.round(p[1]-s.z),1,2);});
    /* guaranteed Sam visibility: faint redraw over scenery, plus beacon */
    if(phase!==1){drawSam(0.5);var gp=P(sam.x,sam.y);g.fillStyle=((now*3)|0)%2?"#9cf2ff":"#28b8e0";g.fillRect(gp[0]-1,gp[1]-33,2,2);}
    if(cfg.mode==="in"){
      var fp=P(cfg.furnace[0]-1,cfg.furnace[1]),k=phase===1?Math.min(1.1,0.55+cT*0.12):0.55;
      var lfl=flick>0&&((now*30)|0)%3===0?0.2:1;glow(g,fp[0]+10,fp[1]-14,Math.round(110*lfl),Math.round(66*lfl),k*lfl);
      g.drawImage(SPR.vig,0,0);g.drawImage(SPR.vig,0,0);if(flick>0&&((now*30)|0)%3===0)g.drawImage(SPR.fade[2],0,0);
      if(phase===1&&cT>6.4){var fa=Math.min(1,(cT-6.4)/2);g.globalAlpha=fa*0.55;g.fillStyle="#9cf2ff";g.fillRect(0,0,256,224);g.globalAlpha=1;}
    }else{
      g.fillStyle="#8fa6b8";rain.forEach(function(r){r.y+=r.s*0.016;r.x-=r.s*0.006;if(r.y>224+6){r.y=-6;r.x=(r.x*7+now*50)%(256+60);}if(r.x<-6)r.x+=268;g.fillRect(Math.round(r.x),Math.round(r.y),1,3);});
      g.drawImage(SPR.fade[0],0,0);g.drawImage(SPR.vig,0,0);if(silent)g.drawImage(SPR.vig,0,0);
      var ep=P(cfg.exit[0],cfg.exit[1]);if(ep[0]<8||ep[0]>248||ep[1]<44||ep[1]>184){var exx=Math.max(8,Math.min(248,ep[0])),eyy=Math.max(44,Math.min(180,ep[1]));R(g,"#05070b",exx-3,eyy-3,7,7);R(g,((now*3)|0)%2?"#d6b247":"#ffffff",exx-2,eyy-2,5,5);}
    }
    if(shk)g.restore();
    if(prompt){var pp=P(prompt.x,prompt.y),w=prompt.t.length*6+8,bx=Math.max(2,Math.min(256-w-2,pp[0]-w/2)),by=Math.max(38,pp[1]-56);UI.box(g,bx,by,w,16);FONT.draw(g,prompt.t,bx+4,by+4,"#9cf2ff");}
    hud(g,silent,now);
    if(sam.scanCd>0)UI.bar(g,176,36,76,3,1-sam.scanCd/1.8,"#28b8e0","#17607c");
    if(toasts.length&&phase!==9){var ts=toasts[0];UI.dialog(g,ts.who,ts.text,999,false,138,52);}
    if(phase===9&&result){UI.box(g,16,44,224,110,"#0d3a52");FONT.center(g,"ORDER NO. 3 COMPLETE",54,"#9cf2ff","#05070b");FONT.center(g,"ESCAPED",68,"#e8eef4","#05070b",2);
      FONT.center(g,"ROUTE: "+result.route,92,"#aab5c2","#05070b");FONT.center(g,"LIKES + "+result.likes,104,"#d6b247","#05070b");for(var hh=0;hh<3;hh++)g.drawImage(SPR.heart,100+hh*20,34);
      if(result.ups){FONT.center(g,"PORTER LEVEL UP!",120,((now*5)|0)%2?"#ffc070":"#ffffff","#05070b");FONT.center(g,"LV "+result.rpg.lvl+"  CARRY+10 END+10 BAL+1",134,"#9cf2ff","#05070b");}
      else FONT.center(g,"PORTER LV "+result.rpg.lvl,124,"#9cf2ff","#05070b");}
    if(fade.t>0){UI.fade(g,Math.min(1,(1.6-fade.t)*1.8));}
    if(phase===1&&cT>7){UI.fade(g,Math.min(1,(cT-7)/1.3));}
  };
  function hud(g,silent,now){
    UI.box(g,4,4,108,30);FONT.draw(g,"BLOOD",10,9,"#e08a6a","#05070b");UI.bar(g,58,9,48,6,sam.blood/100,"#c75a3a","#7d2f22");
    FONT.draw(g,"STAMINA",10,21,silent?"#9cf2ff":"#d6e0a0","#05070b");UI.bar(g,58,21,48,6,sam.stam/rpg.end,silent?"#28b8e0":sam.jogging?"#d6b247":"#7d8c4f",silent?"#17607c":"#3f4e2c");
    var on=BBL.on(),hi=bb>60,blink=((now*6)|0)%2;
    UI.box(g,176,4,76,30);g.globalAlpha=on?1:0.3;g.drawImage(SPR.podAmber,182,13,12,11);g.globalAlpha=1;if(on&&hi&&blink)R(g,"#c75a3a",186,17,4,3);
    FONT.draw(g,"BB",199,8,on?"#ffc070":"#566273","#05070b");FONT.draw(g,"LV"+rpg.lvl,223,8,"#9cf2ff","#05070b");
    if(on)FONT.draw(g,hi?"STRESS":bb>25?"UNEASY":"CALM",199,20,hi?(blink?"#c75a3a":"#ffc070"):"#c9e6a0","#05070b");else FONT.draw(g,"NO LINK",199,20,"#566273","#05070b");
    if(silent){UI.box(g,116,4,56,16,"#0d3a52");FONT.draw(g,"SILENT",122,8,blink?"#9cf2ff":"#ffffff","#05070b");}
    else{UI.box(g,116,4,56,16,jog?"#3a3010":"#131a26");FONT.draw(g,jog?(sam.jogLock>0?"WINDED":"JOG"):"WALK",jog&&sam.jogLock<=0?132:128,8,jog?"#d6b247":"#aab5c2","#05070b");}
    UI.box(g,4,192,248,28);FONT.draw(g,"EP1: ORDER NO. 3",11,197,"#9cf2ff","#05070b");
    if(cfg.mode==="in")FONT.draw(g,"INCINERATOR",170,197,"#e08a3a","#05070b");else FONT.draw(g,"LADDER X"+ladders,190,197,ladders?"#9cf2ff":"#78838f","#05070b");
    FONT.draw(g,cfg.mode==="in"?"CARRY HER TO THE FURNACE":(laid?"FOLLOW THE RIDGE TRAIL":"STEALTH THE RING OR FIND A DETOUR"),11,208,"#d6b247","#05070b");
    R(g,"#27b4e0",8,218,240,1);
  }
  function drawFurnace(g,P,now,burn){
    var a=P(3,2),b=P(5,2),c=P(5,7),d=P(3,7),Hh=46;
    function up(p){return [p[0],p[1]-Hh];}
    poly(g,"#10141c",[d,c,up(c),up(d)]);poly(g,"#262e3b",[c,b,up(b),up(c)]);poly(g,"#3a4455",[up(a),up(b),up(c),up(d)]);
    line(g,"#05070b",c[0],c[1],c[0],c[1]-Hh);line(g,"#05070b",b[0],b[1],b[0],b[1]-Hh);line(g,"#05070b",d[0],d[1],c[0],c[1]);line(g,"#05070b",c[0],c[1],b[0],b[1]);
    line(g,"#05070b",up(a)[0],up(a)[1],up(b)[0],up(b)[1]);line(g,"#05070b",up(b)[0],up(b)[1],up(c)[0],up(c)[1]);line(g,"#05070b",up(c)[0],up(c)[1],up(d)[0],up(d)[1]);line(g,"#05070b",up(d)[0],up(d)[1],up(a)[0],up(a)[1]);
    function F(y,z){var p=P(5,y);return [p[0],p[1]-z];}
    var df=[F(3.5,6),F(5.5,6),F(5.5,30),F(3.5,30)];poly(g,"#05070b",df);
    var fl=Math.round(Math.sin(now*17)*2+Math.sin(now*9)*2),k=burn>2?1:0.35;
    var inn=[F(3.7,8+fl*0),F(5.3,8),F(5.3,26),F(3.7,26)];poly(g,burn>2?"#e08a3a":"#5a2a1c",inn);
    if(burn>2){poly(g,"#ffc070",[F(4.1,8),F(4.9,8),F(4.9,16+fl),F(4.1,16+fl)]);}
    var ch=P(3.9,4);R(g,"#05070b",ch[0]-5,ch[1]-Hh-18,10,18);R(g,"#262e3b",ch[0]-4,ch[1]-Hh-17,8,17);
    if(burn>0){for(var i=0;i<4;i++)R(g,burn>4.2?"#9cf2ff":"#566273",ch[0]-2+Math.round(Math.sin(now*3+i)*3),ch[1]-Hh-22-((now*18+i*9)%34),3,3);}
    if(burn>2&&((now*6)|0)%2)R(g,"#ffc070",F(3.6,30)[0]-2,F(3.6,30)[1]-2,4,2);
  }
  return S;
}
/* ---- inside map ---- */
function buildIn(){var g=[];for(var y=0;y<20;y++){var r=[];for(var x=0;x<24;x++)r.push(T.W);g.push(r);}
  function rect(x0,y0,x1,y1,t){for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)g[y][x]=t;}
  rect(12,12,21,14,T.F);rect(12,6,14,14,T.F);rect(3,2,14,6,T.F);rect(3,2,4,6,T.B);return g;}
var E3=window.E3=makeScene({mode:"in",NX:24,NY:20,build:buildIn,start:[20.5,13.5],furnace:[5.8,4.5],fk:7,hands:[[13.5,11],[12.8,8.5],[13.6,6.6],[10.5,4.2],[8,5.2]],rain:0});
/* ---- escape map ---- */
function buildOut(){var NX=42,NY=30,g=[];for(var y=0;y<NY;y++){var r=[];for(var x=0;x<NX;x++)r.push(T.W);g.push(r);}
  function rect(x0,y0,x1,y1,t){for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)g[y][x]=t;}
  rect(2,9,28,27,T.F);rect(29,17,40,27,T.F);rect(9,3,10,8,T.P);rect(9,3,34,4,T.P);rect(33,3,34,16,T.P);rect(20,3,21,4,T.L);rect(5,10,7,12,T.B);rect(37,21,39,23,T.X);
  [[15.5,12.5],[14.5,18.5],[9.5,19.5],[4,18],[2.8,14.5],[14.5,9.5]].forEach(function(p){for(var y=0;y<NY;y++)for(var x=0;x<NX;x++){if(g[y][x]===T.F&&Math.hypot(x+0.5-p[0],y+0.5-p[1])<=1.3)g[y][x]=T.T;}});
  [[8,15],[11,16.5],[12.5,13.5]].forEach(function(p){var x=Math.floor(p[0]),y=Math.floor(p[1]);if(g[y][x]===T.F)g[y][x]=T.T;});
  return g;}
var BTS=[[15.5,12.5],[14.5,18.5],[9.5,19.5],[4,18],[2.8,14.5],[14.5,9.5]];
var E4=window.E4=makeScene({mode:"out",NX:42,NY:30,build:buildOut,start:[9.5,13.5],bts:BTS,rain:130,exit:[38.5,22.5],incp:[8,13],bk:19.5,ledge:[21,4,2.7],ledgeBox:[20,3,22,5]});
})();
