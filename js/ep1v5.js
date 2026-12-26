/* Episode 1 Pass 2: Awakening Lab, Order No. 2 city delivery (BT-free), Isolation Ward corridor + results, split Bridget scene.
   Original 16-bit role designs and original paraphrased dialogue. */
(function(){
'use strict';
var H=SPR.helpers,cv=H.cv,R=H.R,Px=H.Px,art=H.art,poly=H.poly,line=H.line,rec=H.recolor;
function person(g,spr,x,y,k,flip){g.save();if(flip){g.translate(x,0);g.scale(-1,1);g.drawImage(spr,-spr.width*k/2,y-spr.height*k,spr.width*k,spr.height*k);}else g.drawImage(spr,x-spr.width*k/2,y-spr.height*k,spr.width*k,spr.height*k);g.restore();}
function legs(g,f,leg,boot){var lo=[0,-1,0,1][f],ro=[0,1,0,-1][f];[[3+lo,0],[8+ro,0]].forEach(function(p){R(g,"K",p[0],18,5,7);R(g,leg,p[0]+1,18,3,6);R(g,"K",p[0]-1,24,7,2);R(g,boot,p[0],24,5,1);});}
/* ---- new sprites ---- */
var HAZ=["....KKKKKK......","...KrrrrrrK.....","..KrrrrrrrrK....","..KrKKKKKKrK....","..KrKddddKrK....","..KrKdbbdKrK....","..KrKKKKKKrK....","...KrrrrrrK.....","..KKrrrrrrKK....",".KrrrrSSrrrrK...",".KrrrrSSrrrrK...",".KrKrrrrrrKrK...","..KKrrrrrrKK....","..KrrrrrrrrK....","..KrrrrrrrrK....","..KrrrrrrrrK....","...KKKKKKKK....."];
SPR.hazmat=[0,1,2,3].map(function(f){var o=cv(16,26),g=o[1];g.drawImage(art(HAZ),0,0);legs(g,f,"r","K");return o[0];});
SPR.hazBlack=rec(SPR.hazmat[0],{r:"d"});SPR.hazOrange=rec(SPR.hazmat[0],{r:"q"});
SPR.samSuit=SPR.sam.map(function(c){return rec(c,{d:"w",s:"L",h:"S",D:"S"});});
SPR.caseSilver=(function(){var o=cv(10,14),g=o[1];R(g,"K",0,2,10,12);R(g,"w",1,3,8,10);for(var x=2;x<9;x+=2)R(g,"L",x,3,1,10);R(g,"K",3,0,4,3);R(g,"w",4,1,2,1);return o[0];})();
SPR.portraits.STAFF=(function(){var o=cv(32,32),g=o[1];R(g,"#2a1416",0,0,32,32);R(g,"K",5,3,22,29);R(g,"r",6,4,20,28);R(g,"K",9,10,14,10);R(g,"d",10,11,12,8);R(g,"b",12,13,6,2);R(g,"S",14,26,4,6);return o[0];})();
UI.names.STAFF="WARD STAFF";UI.colors.STAFF="#e08a6a";
/* ---- helpers ---- */
function rainF(g,t,n,x0,y0,w,h){g.fillStyle="#8fa6b8";for(var i=0;i<n;i++){var sp=170+(i*13)%90,x=x0+((i*53+t*-30)%w+w)%w,y=y0+((t*sp+i*41)%h);g.fillRect(Math.round(x),Math.round(y),1,3);}}
function orderCard(g,lines,tb){if(tb<0.2)return;UI.box(g,20,58,216,74,"#0d3a52");FONT.center(g,lines[0],70,"#d6b247","#05070b",2);for(var i=1;i<lines.length;i++)FONT.center(g,lines[i],80+i*13,"#9cf2ff","#05070b");if(((tb*3)|0)%2===0)FONT.center(g,"ORDER ACCEPTED",120,"#e8eef4","#05070b");}
function eyelids(g,open){var h=Math.round((1-open)*112);R(g,"#05070b",0,0,256,h);R(g,"#05070b",0,224-h,256,h);}
function glitchDraw(g,spr,x,y,k,flip,T,amt){var w=spr.width*k,h=spr.height*k,x0=x-w/2,y0=y-h;
  for(var s=0;s<spr.height;s++){var off=Math.random()<amt?Math.round((Math.random()-0.5)*14*amt):0;g.save();if(flip){g.translate(x+off,0);g.scale(-1,1);g.drawImage(spr,0,s,spr.width,1,-w/2,y0+s*k,w,k);}else g.drawImage(spr,0,s,spr.width,1,x0+off,y0+s*k,w,k);g.restore();}
  for(var i=0;i<Math.round(10*amt);i++){g.fillStyle=Math.random()<0.5?"#9cf2ff":"#ffffff";g.fillRect(Math.round(x0+Math.random()*w)-6,Math.round(y0+Math.random()*h),8+Math.round(Math.random()*14),1);}}
function emblem(g,x,y,col,web){ /* original web-over-continent emblem */
  for(var yy=0;yy<26;yy++)for(var xx=0;xx<44;xx++){var dx=(xx-22)/22,dy=(yy-13)/13,e=dx*dx+dy*dy+0.18*Math.sin(xx*0.7)+0.15*Math.cos(yy*0.9);if(e<0.95)Px(g,col,x+xx,y+yy);}
  for(var a=0;a<8;a++){var an=a/8*Math.PI;line(g,web,x+30,y+20,x+30+Math.round(Math.cos(an+Math.PI)*28),y+20+Math.round(Math.sin(an+Math.PI)*16));}
  for(var r=6;r<26;r+=7)for(var q=0;q<30;q++){var an2=Math.PI+q/30*Math.PI;Px(g,web,x+30+Math.round(Math.cos(an2)*r),y+20+Math.round(Math.sin(an2)*r*0.6));}}
function caseDraw(g,x,y,k,lit,T){g.drawImage(SPR.caseSilver,x,y,10*k,14*k);R(g,lit?(((T*4)|0)%2?"#9cf2ff":"#27b4e0"):"#c75a3a",x+4*k,y+5*k,2*k,2*k);}
/* ---- Awakening Lab ---- */
var labBg=null;
function lab(){if(labBg)return labBg;var o=cv(256,224),g=o[1];
  R(g,"#566273",0,0,256,224);R(g,"#8e9aa8",0,12,256,138);for(var x=0;x<256;x+=32){R(g,"#7b8797",x,12,1,138);}
  R(g,"#d3dbe3",0,24,256,2);R(g,"#aab5c2",0,26,256,1);
  emblem(g,16,40,"#3a4455","#1b212c");FONT.draw(g,"BRIDGES",22,70,"#262e3b");
  R(g,"#262e3b",146,36,104,108);R(g,"#d3dbe3",149,39,98,102);for(var y=40;y<140;y+=6)R(g,"#aab5c2",149,y,98,1);R(g,"#9cf2ff",149,39,98,1);R(g,"#566273",149,128,98,13);
  R(g,"#aab5c2",0,150,256,74);for(var y2=158;y2<224;y2+=12)R(g,"#8e9aa8",0,y2,256,1);for(var x2=0;x2<256;x2+=48)R(g,"#8e9aa8",x2,150,1,74);R(g,"#566273",0,150,256,2);
  labBg=o[0];return labBg;}
SPR.bedPorter=(function(){var o=cv(56,28),g=o[1];
  R(g,"K",4,18,3,10);R(g,"K",49,18,3,10);R(g,"K",0,2,6,22);R(g,"s",1,3,4,20);R(g,"K",50,8,6,16);R(g,"s",51,9,4,14);
  R(g,"K",2,15,52,5);R(g,"D",3,16,50,3);R(g,"K",5,10,46,6);R(g,"S",6,11,44,4);R(g,"K",5,7,12,5);R(g,"w",6,8,10,3);
  R(g,"K",7,2,10,8);R(g,"h",8,3,8,3);R(g,"f",8,5,8,4);Px(g,"K",13,6);R(g,"F",8,8,8,1);
  R(g,"K",16,5,14,7);R(g,"d",17,6,12,5);R(g,"K",30,6,20,6);R(g,"s",31,7,18,4);R(g,"K",22,3,10,2);R(g,"f",22,4,10,2);return o[0];})();
var labAct={id:"ep1-deadman",title:"EPISODE 1: BRIDGET",rain:0,mood:"calm",beats:[
 {t:"auto",dur:2.6,card:"EPISODE 1: BRIDGET",onEnter:function(){SND.rain(0);}},
 {t:"auto",dur:2.8,card:"CAPITAL KNOT CITY",onEnter:function(){SND.heart(0.6);}},
 {t:"say",who:"DEADMAN",text:"Morning, Sam. Hold still, I will release that hand from here."},
 {t:"auto",dur:1.8,onEnter:function(){SND.pickup();}},
 {t:"say",who:"DEADMAN",text:"That band is a Cufflink. Press it to your wrist and it handles the rest."},
 {t:"auto",dur:2.6,onEnter:function(){SND.surge();}},
 {t:"say",who:"SAM",text:"Ngh. It bit me."},
 {t:"say",who:"DEADMAN",text:"It is synced to you now. Vitals, comms, the network, all in one bracelet. You will get used to it."},
 {t:"say",who:"SAM",text:"What happened out there?"},
 {t:"say",who:"DEADMAN",text:"Central Knot City is gone. One giant crater. For everyone inside, that was the end of the road."},
 {t:"say",who:"DEADMAN",text:"The BB you hauled back is flagged for disposal. And Bridges runs out of here now, Capital Knot City."},
 {t:"auto",dur:2.6,onEnter:function(){SND.ping();}},
 {t:"say",who:"DEADMAN",text:"A repatriation stencil on your arm... and a handprint. Someone held on tight."},
 {t:"say",who:"SAM",text:"Some woman in a cave. Would not let go."},
 {t:"say",who:"DEADMAN",text:"And it still bothers you. Aphenphosmphobia: fear of being touched. Noted."},
 {t:"say",who:"DEADMAN",text:"I need medicine taken to someone very important. Across the city."},
 {t:"say",who:"SAM",text:"Why not walk it over yourself?"},
 {t:"auto",dur:2.2,onEnter:function(){SND.surge();}},
 {t:"say",who:"DEADMAN",text:"Because I am not really in this room. This is a chiralgram, a projection. The real me is in the isolation ward, the huge triangle building."},
 {t:"auto",dur:2.8,onEnter:function(){SND.ping();}},
 {t:"say",who:"DEADMAN",text:"Five doses of morphine. Tap your Cufflink to lock in the order."},
 {t:"auto",dur:3.2,order:["ORDER NO. 2","MORPHINE DELIVERY","ISOLATION WARD"],onEnter:function(){SND.chime();}},
 {t:"auto",dur:1.6,onEnter:function(){SND.surge();}},
 {t:"auto",dur:3.0,card:"DISTRIBUTION CENTER",onEnter:function(){SND.rumble(2);}}
],draw:function(g,T,b,tb){
  if(b===23){R(g,"#10141c",0,0,256,224);var up=Math.min(1,tb/2.2),py=Math.round(230-up*90);
    for(var i=0;i<12;i++)R(g,"#262e3b",0,((i*24+T*80)%240)-10,256,2);
    for(var yy=-10;yy<=10;yy++){var w=Math.round(70*Math.sqrt(1-yy*yy/100));R(g,yy<0?"#aab5c2":"#7b8797",128-w,py+yy,w*2,1);}
    R(g,"#27b4e0",58,py,140,1);person(g,SPR.samSuit[0],128,py-2,3,false);caseDraw(g,108,py-60,2,true,T);R(g,"#d9c23c",108,py-48,20,2);return;}
  g.drawImage(lab(),0,0);
  [["hazmat",170],["hazBlack",198],["hazOrange",226]].forEach(function(s){var spr=s[0]==="hazmat"?SPR.hazmat[0]:SPR[s[0]];person(g,spr,s[1],128,2,false);});
  R(g,"#9cf2ff",149,39,98,1);g.globalAlpha=0.18;R(g,"#9cf2ff",149,39,98,102);g.globalAlpha=1;
  R(g,"#566273",26,170,4,26);for(var yy=-5;yy<=5;yy++){var w=Math.round(20*Math.sqrt(1-yy*yy/25));R(g,yy<0?"#d3dbe3":"#aab5c2",28-w,168+yy,w*2,1);}R(g,"#566273",8,168,40,1);
  if(b>=19&&b<=22){var lit=b>=21&&tb>0.6||b===22,mat=b===19?Math.min(1,tb/1.2):1;g.globalAlpha=mat;caseDraw(g,16,138,2,lit,T);g.globalAlpha=1;
    if(b===19&&tb>1.2&&tb<2.4){for(var v=0;v<5;v++){R(g,"K",12+v*6,124,4,10);R(g,"#d3dbe3",13+v*6,125,2,8);R(g,"#9cf2ff",13+v*6,130,2,3);}}}
  g.save();g.translate(40,112);g.scale(3,3);g.drawImage(SPR.bedPorter,0,0);g.restore();
  FONT.draw(g,"PORTER",92,131,"#aab5c2");
  var cx=40+33*3,cy=112+4*3;
  if(b<=3){var chain=b<3||tb<0.9;if(chain)line(g,"#7b8797",cx+4,cy+4,cx+14,cy+24);else if(tb<1.4){R(g,"#9cf2ff",cx+6,cy+8,4,4);}}
  R(g,"K",cx-1,cy-2,8,8);R(g,(((T*3)|0)%2)?"#9cf2ff":"#27b4e0",cx,cy-1,6,6);
  if(b===5){for(var n=0;n<10;n++){var an=n/10*Math.PI*2,r1=6,r2=10+Math.round(Math.abs(Math.sin(T*20+n))*6);if(((T*12+n)|0)%2)line(g,"#9cf2ff",cx+3+Math.round(Math.cos(an)*r1),cy+2+Math.round(Math.sin(an)*r1),cx+3+Math.round(Math.cos(an)*r2),cy+2+Math.round(Math.sin(an)*r2));}
    if(tb>0.6){FONT.draw(g,"!",cx-40,cy-16,"#c75a3a","#05070b");}
    if(tb>1.1){UI.box(g,150,18,100,46,"#0d3a52");FONT.draw(g,"CUFFLINK",160,24,"#9cf2ff");FONT.draw(g,"SYNC 100%",160,36,"#e8eef4");UI.bar(g,160,48,80,4,Math.min(1,(tb-1.1)/1.2),"#27b4e0","#17607c");}}
  if(b===11||b===12){var sy=118+Math.round(((tb*40)%30));R(g,"#9cf2ff",80,sy,60,1);UI.box(g,150,18,100,52,"#0d3a52");FONT.draw(g,"ARM SCAN",160,24,"#9cf2ff");
    R(g,"#c7a07c",160,36,80,10);R(g,"#3a4455",166,38,24,6);FONT.draw(g,"REPAT.",166,52,"#aab5c2");R(g,"#05070b",204,37,8,8);R(g,"#05070b",202,35,2,4);R(g,"#05070b",206,34,2,3);R(g,"#05070b",210,35,2,3);FONT.draw(g,"HAND",204,52,"#aab5c2");}
  var dmVis=b>=2&&!(b===22&&tb>1.1);
  if(dmVis){var gl=b===17?0.9:b===18?0.25:b===22?Math.min(1,0.4+tb):0.04;if(gl>0.05)glitchDraw(g,SPR.medic[0],222,184,3,true,T,gl);else person(g,SPR.medic[0],222,184,3,true);
    if(b===17||b===18){g.globalAlpha=0.25;R(g,"#9cf2ff",198,104,48,80);g.globalAlpha=1;}}
  if(b===0)g.drawImage(SPR.fade[3],0,0);
  if(b===1){var op=Math.min(1,tb/2.2);if(tb<1.1)op*=0.4+0.4*Math.abs(Math.sin(tb*6));eyelids(g,op);}
  if(b===21){g.drawImage(SPR.fade[1],0,0);orderCard(g,this.beats[21].order,tb);}
}};
/* ---- Isolation Ward corridor + Order No. 2 results ---- */
var corBg=null;
function corridor(){if(corBg)return corBg;var o=cv(256,224),g=o[1];
  R(g,"#d3dbe3",0,0,256,224);poly(g,"#aab5c2",[[0,224],[256,224],[160,120],[96,120]]);poly(g,"#8e9aa8",[[0,0],[96,40],[96,120],[0,224]]);poly(g,"#8e9aa8",[[256,0],[160,40],[160,120],[256,224]]);
  poly(g,"#e8eef4",[[0,0],[256,0],[160,40],[96,40]]);R(g,"#7b8797",96,40,64,80);R(g,"#566273",112,56,32,64);R(g,"#27b4e0",112,86,32,1);
  for(var i=0;i<4;i++){var t=i/4,x0=Math.round(30+t*66),x1=Math.round(226-t*66),y=Math.round(10+t*28);R(g,"#ffffff",x0+20,y,x1-x0-40,2);}
  for(var j=0;j<6;j++){var yy=124+j*j*3;line(g,"#8e9aa8",96-j*j*3,yy,160+j*j*3,yy);}
  R(g,"#27b4e0",0,150,96,1);R(g,"#27b4e0",160,150,96,1);
  corBg=o[0];return corBg;}
var wardAward=null;
var wardAct={id:"ep1-ward",title:"EPISODE 1: BRIDGET",rain:0,mood:"calm",beats:[
 {t:"auto",dur:2.4,card:"ISOLATION WARD",onEnter:function(){SND.rain(0);SND.setMood("calm");}},
 {t:"auto",dur:2.6},
 {t:"say",who:"STAFF",text:"Her vitals keep sliding the same direction. Nothing has turned around."},
 {t:"say",who:"STAFF",text:"So recovery is off the table?"},
 {t:"auto",dur:2.4},
 {t:"say",who:"DEADMAN",text:"Sam! Good to finally meet in the flesh."},
 {t:"auto",dur:1.6,onEnter:function(){SND.alert();}},
 {t:"say",who:"DEADMAN",text:"Ah, right. Sorry, my mistake. No touching."},
 {t:"auto",dur:2.0,onEnter:function(){SND.stomp();}},
 {t:"say",who:"DEADMAN",text:"Oof. Thank you. This is for the President... Bridget."},
 {t:"say",who:"DEADMAN",text:"The first woman to lead the country, and maybe the last anyone will. You know her, Sam. She raised you."},
 {t:"say",who:"SAM",text:"..."},
 {t:"say",who:"DEADMAN",text:"That suit is no outfit for a reunion, though. Peel it off before you go in."},
 {t:"auto",dur:8,onEnter:function(){wardAward=RPG.award(1600);SND.chime();if(wardAward.ups)setTimeout(function(){SND.levelup();},700);}}
],draw:function(g,T,b,tb){
  if(b===13){resultsDraw(g,T,tb);return;}
  g.drawImage(corridor(),0,0);
  if(b>=1&&b<=4){var u=b===1?tb/2.6:b<4?1+(tb/6):1.6;var hx=Math.round(300-u*170);var hf=(((Math.floor(T*6)|0)%4)+4)%4;person(g,SPR.hazmat[hf]||SPR.hazmat[0],hx,150,2.4,true);person(g,SPR.hazmat[(hf+2)%4]||SPR.hazmat[0],hx+40,146,2.2,true);}
  var dx=b<4?-40:b===4?Math.round(-40+Math.min(1,tb/2)*130):90;
  var sx=170;if(b===6)sx=170+Math.round(Math.min(1,tb/0.4)*16);else if(b>=7)sx=184;
  if(b>=4)person(g,SPR.medic[b===4?Math.floor(T*8)%4:0],dx,150,2.6,false);
  if(b===5||(b===6&&tb<0.6)){R(g,"#c7a07c",dx+18,112,10,4);}
  person(g,b>=12?SPR.sam[0]:SPR.samSuit[0],sx,150,2.6,true);
  if(b===6&&tb>0.2)FONT.draw(g,"!",sx-4,72,"#c75a3a","#05070b");
  var caseX=b<8?sx+10:b===8?Math.round(sx+10-Math.min(1,tb/0.6)*(sx+10-dx-14)):dx+14;
  if(b<12||b>=8){if(b<8)R(g,"#d9c23c",sx+8,104,18,3);caseDraw(g,caseX,b<8?92:104,2,true,T);}
}};
function resultsDraw(g,T,tb){
  R(g,"#07090e",0,0,256,224);UI.box(g,6,8,244,208,"#0b0f16");
  FONT.center(g,"ORDER NO. 2: MORPHINE DELIVERY",16,"#9cf2ff","#05070b");FONT.center(g,"ISOLATION WARD",27,"#9cf2ff","#05070b");
  R(g,"#27b4e0",20,38,216,1);
  FONT.draw(g,"RECIPIENT:",16,44,"#aab5c2","#05070b");FONT.draw(g,"CAPITAL KNOT CITY - DEADMAN",16,55,"#e8eef4","#05070b");
  var rows=[["DELIVERY COMPLETED","59"],["CARGO CONDITION (<50% DMG)","59"],["LIKES EARNED","+1600"]];
  rows.forEach(function(r,i){if(tb>0.4+i*0.4){FONT.draw(g,r[0],16,72+i*13,"#aab5c2","#05070b");FONT.draw(g,r[1],240-r[1].length*6,72+i*13,"#e8eef4","#05070b");}});
  if(tb>1.8){FONT.center(g,"RANK",118,"#d6b247","#05070b");FONT.center(g,"S",130,((T*4)|0)%2?"#9cf2ff":"#ffffff","#05070b",4);FONT.center(g,"AWESOME",166,"#d6b247","#05070b");}
  var a=wardAward;if(tb>2.4&&a){if(a.ups)FONT.center(g,"PORTER LEVEL UP!  LV "+a.s.lvl,182,((T*5)|0)%2?"#ffc070":"#ffffff","#05070b");else FONT.center(g,"PORTER LV "+a.s.lvl,182,"#9cf2ff","#05070b");}
  if(((T*2)|0)%2===0)FONT.center(g,"TAP TO CONTINUE",198,"#78838f");
}
/* ---- Bridget: Part A (Die-Hardman) / Part B (Bridget alone) ---- */
var antBg=null;
function anteroom(){if(antBg)return antBg;var o=cv(256,224),g=o[1];
  R(g,"#10141c",0,0,256,224);R(g,"#161b24",0,12,256,138);for(var x=0;x<256;x+=32){R(g,"#1f2630",x,12,1,138);}R(g,"#27b4e0",0,30,256,1);R(g,"#17607c",0,31,256,2);
  for(var a=0;a<64;a++){var an=a/64*Math.PI*2;Px(g,"c",200+Math.round(Math.cos(an)*18),70+Math.round(Math.sin(an)*18));}FONT.draw(g,"UCA",191,67,"#9cf2ff");
  R(g,"#262e3b",0,150,256,74);for(var y=156;y<224;y+=10)R(g,"#1f2630",0,y,256,1);R(g,"#05070b",0,150,256,2);antBg=o[0];return antBg;}
function monitor(g,x,y,T,flat){R(g,"K",x,y,30,22);R(g,"#0d3a52",x+2,y+2,26,18);R(g,"S",x+13,y+22,4,30);for(var i=0;i<26;i++){var ph=(i+Math.floor(T*14))%13,v=flat?0:ph===5?-6:ph===6?5:ph===4?-1:0;g.fillStyle=flat?"#c75a3a":"#9cf2ff";g.fillRect(x+2+i,y+11+v,1,1);}}
var bridAct={id:"ep1-bridget",title:"EPISODE 1: BRIDGET",rain:0,mood:"calm",beats:[
 {t:"auto",dur:2.4,card:"PART A: DIE-HARDMAN",onEnter:function(){SND.rain(0);}},
 {t:"say",who:"DIEHARDMAN",text:"So the ghost walks back in. Ten years, Sam. Not one word."},
 {t:"say",who:"SAM",text:"I came to drop off medicine, not to talk."},
 {t:"say",who:"DIEHARDMAN",text:"You were one of us once. Then you vanished and left her wondering every single day."},
 {t:"say",who:"SAM",text:"I had my reasons. They stay mine."},
 {t:"say",who:"DIEHARDMAN",text:"Fine. She asked for you, not me. Go in. Alone."},
 {t:"auto",dur:2.4,card:"PART B: PRESIDENT BRIDGET"},
 {t:"say",who:"BRIDGET",text:"Sam... you came. Sit with me a moment. I do not have long."},
 {t:"say",who:"SAM",text:"I brought your medicine."},
 {t:"say",who:"BRIDGET",text:"The country is in pieces. Cities stranded in the rain, each one waiting for the next blast."},
 {t:"say",who:"BRIDGET",text:"Go west. Link every city to the UCA Chiral Network, one knot at a time. Make us whole again."},
 {t:"say",who:"SAM",text:"I am just a porter."},
 {t:"say",who:"BRIDGET",text:"That is exactly why it has to be you... Bring her home, Sam..."},
 {t:"auto",dur:3.4,onEnter:function(){SND.flatline();}},
 {t:"say",who:"DIEHARDMAN",text:"She is gone. Without cremation, necrosis sets in within two days, and this city becomes a crater."},
 {t:"say",who:"DIEHARDMAN",text:"Our disposal crew died at Central Knot. The incinerator stands on the ridge west of here."},
 {t:"say",who:"SAM",text:"...Then I will carry her."},
 {t:"auto",dur:3.8,order:["ORDER NO. 3","INCINERATE THE PRESIDENT'S BODY","AT THE INCINERATOR WEST"],onEnter:function(){SND.chime();}}
],draw:function(g,T,b,tb){
  g.drawImage(anteroom(),0,0);monitor(g,8,62,T,b>=13);
  g.save();g.translate(22,108);g.scale(3,3);g.drawImage(b>=16?SPR.bedShroud:SPR.bedLeader,0,0);g.restore();
  if(b<=6){R(g,"#3a4455",10,40,150,156);for(var x=12;x<160;x+=10)R(g,"#2a313c",x,40,3,156);R(g,"#566273",10,38,150,3);}
  if(b<=6){person(g,SPR.sam[0],180,186,3,true);person(g,SPR.director[0],226,184,3,true);}
  else{person(g,SPR.sam[0],176,186,3,true);if(b>=14)person(g,SPR.director[0],228,184,3,true);}
  if(b>=7&&b<=12)g.drawImage(SPR.caseSilver,150,166,14,20);
  if(b>=16)g.drawImage(SPR.bodyMini,184,124,18,33);
  if(b===13&&((tb*2)|0)%2===0)g.drawImage(SPR.fade[0],0,0);
  if(b===17){g.drawImage(SPR.fade[1],0,0);orderCard(g,this.beats[17].order,tb);}
}};
CUT.acts["ep1-deadman"]=labAct;CUT.acts["ep1-ward"]=wardAct;CUT.acts["ep1-bridget"]=bridAct;
/* =============== ORDER NO. 2 : CAPITAL KNOT CITY (BT-free isometric delivery) =============== */
var N=40,K={VOID:0,WALL:1,ROAD:2,MARK:3,SIDE:4,PAD:5,ALLEY:6,OLD:7,PLAZA:8,WARD:9,TUN:10,CRATE:11};
var PC={x:32.5,y:33.5},ELEV={x:9,y:7.6},START={x:32.5,y:33.2};
var GUIDE=[{x:32.5,y:28},{x:32.5,y:14},{x:22,y:14.4},{x:12,y:14},{x:9,y:10},{x:9,y:7.6}];
var CRATES=[[17,16],[21,12],[25,16],[28,12]]; /* kept on the street edges only */
var BARRELS=[[19,12],[23,16],[27,16]],FENCES=[[16,12],[24,12]];
function build(){var g=[];for(var y=0;y<N;y++){var row=[];for(var x=0;x<N;x++){var t=K.WALL;
  if(Math.hypot(x+0.5-PC.x,y+0.5-PC.y)<=3.3)t=K.PAD;
  if(x>=30&&x<=34&&y>=12&&y<=30){t=(x===30||x===34)?K.SIDE:(x===32&&y%3!==0)?K.MARK:K.ROAD;}
  if(y>=12&&y<=16&&x>=15&&x<=29)t=K.ALLEY;
  if((y>=9&&y<=11||y>=17&&y<=18)&&x>=15&&x<=29)t=K.OLD;
  if(x>=3&&x<=14&&y>=8&&y<=20)t=K.PLAZA;
  if(x>=3&&x<=14&&y>=2&&y<=6)t=K.WARD;
  if(x>=7&&x<=10&&y===7)t=K.TUN;if(x>=3&&x<=14&&y===7&&t!==K.TUN)t=K.WARD;
  if(y<=1||x<=2||(x>=15&&y<=8)||(x<=14&&y<=1))t=K.VOID;
  if(x===N-1||y===N-1)t=K.WALL;
  row.push(t);}g.push(row);}
  CRATES.forEach(function(c){g[c[1]][c[0]]=K.CRATE;});return g;}
var wallImg=H.recolor(SPR.cliff,{D:"S",d:"s",s:"L",S:"w",k:"D"}),wallTall=H.recolor(SPR.cliffTall,{D:"S",d:"s",s:"L",S:"w",k:"D"});
var streetTile=(function(){var o=cv(32,16),g=o[1];for(var y=0;y<16;y++)for(var x=0;x<32;x++){var e=Math.abs(x+0.5-16)/16+Math.abs(y+0.5-8)/8;if(e>1)continue;var n=((x*7+y*13)%11);var k=n<2?"#6f7b89":n>9?"#97a3b1":"#828e9c";if(((x*5+y*3)%17)===0)k="#56626f";Px(g,k,x,y);}return o[0];})();
var lowImg=(function(){var o=cv(32,25),g=o[1];for(var y=0;y<16;y++)for(var x=0;x<32;x++){var e=Math.abs(x+0.5-16)/16+Math.abs(y+0.5-8)/8;if(e>1)continue;Px(g,((x*3+y)%9)===0?"#8a6a50":"#6a4a3a",x,y);}
 for(var x2=0;x2<16;x2++){var yl=Math.round(x2/2);for(var h=0;h<8;h++)Px(g,h===7?"#2b1f18":((x2+h)%5===0)?"#5a3c2e":"#4a3a30",x2,8+yl+h);}
 for(var x3=16;x3<32;x3++){var yr=Math.round((31-x3)/2);for(var h2=0;h2<8;h2++)Px(g,h2===7?"#2b1f18":"#3a2c24",x3,8+yr+h2);}
 for(var yy=0;yy<16;yy++)for(var xx=0;xx<32;xx++){var e2=Math.abs(xx+0.5-16)/16+Math.abs(yy+0.5-8)/8;if(e2>0.9&&e2<=1)Px(g,"#2b1f18",xx,yy);}return o[0];})();
var oldImg=H.recolor(SPR.cliffTall,{D:"#4a3a30",d:"#3a2c24",s:"#6a4a3a",S:"#7a5a46",k:"#2b1f18",L:"#8a6a50"});
var E2=window.E2={},M,sam,st,cam,toasts,codec,mapOpen,route,routeGlow,elev,fin,jog,lastJog=null,mapBase=null,pulse;
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function tileAt(x,y){return (x<0||y<0||x>=N||y>=N)?K.VOID:M[y][x];}
function propAt(x,y){x=Math.floor(x);y=Math.floor(y);return BARRELS.concat(FENCES).some(function(p){return p[0]===x&&p[1]===y;});}
function solidAt(x,y){if(propAt(x,y))return true;var t=tileAt(Math.floor(x),Math.floor(y));return t===K.VOID||t===K.WALL||t===K.OLD||t===K.WARD||t===K.CRATE;}
function slide(nx,ny,axis){ /* corner nudge: glide around wall/crate corners instead of sticking */
  for(var n=1;n<=4;n++)for(var s=-1;s<=1;s+=2){var o=n*0.08*s;if(axis===0){if(!blocked(sam.x,sam.y+o)&&!blocked(nx,sam.y+o)){sam.y+=o;sam.x=nx;return;}}else{if(!blocked(sam.x+o,sam.y)&&!blocked(sam.x+o,ny)){sam.x+=o;sam.y=ny;return;}}}}
function blocked(x,y){var r=0.22;return solidAt(x-r,y-r)||solidAt(x+r,y-r)||solidAt(x-r,y+r)||solidAt(x+r,y+r);}
function say(who,text,t){toasts.length=0;toasts.push({who:who,text:text,t:t||3.2});}
E2.start=function(o){o=o||{};M=build();sam={x:START.x,y:START.y,face:-1,anim:0,stam:100,moving:false,jogging:false,scanCd:0};if(o.at){sam.x=o.at[0];sam.y=o.at[1];}
  st={time:0,said:{}};cam={x:sam.x,y:sam.y};toasts=[];codec=null;mapOpen=!!o.map;route=LS.get("dsd16_ep1_city_route",[]);routeGlow=0;elev=0;fin=false;jog=!!o.jog;pulse=null;mapBase=null;
  SND.rain(0);SND.setMood("calm");say("SAM","Capital Knot City. No BTs inside the walls. Isolation ward, giant triangle. Let's go.",4);if(o.at&&Math.hypot(sam.x-PC.x,sam.y-PC.y)>4.2)st.said.codec=1;if(o.scan)doScan();if(o.codec)openCodec();};
E2.debug=function(){return {sam:sam,codec:codec,mapOpen:mapOpen,route:route,routeGlow:routeGlow,elev:elev,fin:fin,jog:jog,st:st,M:M,K:K};};
E2.done=function(){return fin;};
E2.label=function(){return CUFF.isOpen()?"SELECT":codec||mapOpen?"SELECT":"GRAB";};
function doScan(){if(sam.scanCd>0)return;sam.scanCd=1.5;routeGlow=9;pulse={r:0};SND.ping();}
function openCodec(){codec={t:0,text:"Lost? Open the map on your Cufflinks. The isolation ward is the giant triangle, you can't miss it. You can pin markers and sketch a route, too."};st.said.codec=1;SND.alert();}
var MX=128,MY=50,BTN={clear:[20,190,100,18],close:[136,190,100,18]};
function w2m(x,y){if(!MAPSTYLE.eastern()){var s=3.0;return [Math.round(128+(x+0.5-N/2)*s),Math.round(104+(y+0.5-N/2)*s)];}return [MX+(x-y)*2.4,MY+(x+y)*1.2];}
function m2w(px,py){if(!MAPSTYLE.eastern()){var s=3.0,x=(px-128)/s+N/2,y=(py-104)/s+N/2;if(x<1||y<1||x>N-1||y>N-1)return null;return [x,y];}var A=(px-MX)/2.4,B=(py-MY)/1.2,x=(B+A)/2,y=(B-A)/2;if(x<1||y<1||x>N-1||y>N-1)return null;return [x,y];}
E2.tapMap=function(px,py){if(UI.hit({x:px,y:py},153,32,96,14)){MAPSTYLE.toggle();return;}if(UI.hit({x:px,y:py},BTN.clear[0],BTN.clear[1],BTN.clear[2],BTN.clear[3])){route=[];LS.set("dsd16_ep1_city_route",route);SND.sel();return;}
  if(UI.hit({x:px,y:py},BTN.close[0],BTN.close[1],BTN.close[2],BTN.close[3])){mapOpen=false;SND.sel();return;}
  var w=m2w(px,py);if(!w)return;var hi=-1;route.forEach(function(p,i){var q=w2m(p.x,p.y);if(Math.hypot(q[0]-px,q[1]-py)<5)hi=i;});
  if(hi>=0)route.splice(hi,1);else if(route.length<8)route.push({x:+w[0].toFixed(2),y:+w[1].toFixed(2)});SND.pickup();LS.set("dsd16_ep1_city_route",route);};
function e2MenuCfg(){return {title:"EPISODE 1",status:["EP1: ORDER NO. 2","CAPITAL KNOT CITY",["WAYPOINTS "+route.length,"#9cf2ff"]],
  controls:[["WASD","MOVE"],["X/C","SCAN"],["E","GRAB"],["SHIFT","BREATH"],["J","JOG"],["M","MAP"],["V","MAP STYLE"],["P/ESC","MENU"]]};}
E2.update=function(dt){
  if(fin)return;
  if(CUFF.isOpen()){var ca=CUFF.update();if(ca==="map"){mapOpen=true;SND.sel();}return;}
  if((IN.ed.menu||(IN.ed.skip&&!mapOpen))&&!codec){mapOpen=false;CUFF.show(e2MenuCfg());IN.ed.grab=0;return;}
  if(elev>0){elev+=dt;if(elev>2.6)fin=true;return;}
  if(codec){codec.t+=dt;if((IN.ed.grab||IN.ed.enter||IN.ed.skip||IN.taps.length)&&codec.t>0.5||codec.t>9){codec=null;SND.sel();say("SAM","Map on the cuff. SCAN to light the way.",2.6);}return;}
  if(IN.ed.map){mapOpen=!mapOpen;SND.sel();IN.ed.grab=0;}
  if(mapOpen){if(IN.ed.style)MAPSTYLE.toggle();if(IN.ed.skip||IN.ed.grab){mapOpen=false;return;}IN.taps.forEach(function(t){E2.tapMap(t.x,t.y);});return;}
  st.time+=dt;if(sam.scanCd>0)sam.scanCd-=dt;if(routeGlow>0)routeGlow-=dt;if(pulse){pulse.r+=dt*9;if(pulse.r>11)pulse=null;}
  if(IN.ed.scan)doScan();
  if(IN.ed.jog){jog=!jog;SND.sel();say("SAM",jog?"Jogging.":"Walking.",1.4);}
  if(IN.ed.ladder)say("SAM","No ledges to climb in the city.",1.8);
  var ax=IN.axis(),moving=!!(ax.x||ax.y),jogging=jog&&moving&&sam.stam>0;
  if(jogging)sam.stam=Math.max(0,sam.stam-5*dt);else sam.stam=Math.min(100,sam.stam+18*dt);
  if(moving){var wx=ax.x+ax.y,wy=ax.y-ax.x,l=Math.hypot(wx,wy);wx/=l;wy/=l;var sp=jogging?4.4:2.8;var nx=sam.x+wx*sp*dt,ny=sam.y+wy*sp*dt;if(!blocked(nx,sam.y))sam.x=nx;else slide(nx,sam.y,0);
    if(!blocked(sam.x,ny))sam.y=ny;else slide(sam.x,ny,1);
    if(ax.x)sam.face=ax.x>0?1:-1;sam.anim+=dt*(jogging?13:8);}
  sam.moving=moving;sam.jogging=jogging;
  if(!st.said.codec&&Math.hypot(sam.x-PC.x,sam.y-PC.y)>4.2){openCodec();}
  if(!st.said.alley&&sam.y<16&&sam.x<30){st.said.alley=1;say("SAM","Old City Block. Wide street, watch the rubble at the edges.",2.4);}
  if(!st.said.plaza&&sam.x<15){st.said.plaza=1;say("SAM","There it is. The triangle. Elevator's in the tunnel.",3);}
  if(Math.hypot(sam.x-ELEV.x,sam.y-ELEV.y)<0.9){elev=0.01;SND.rumble(2.4);SND.chime();}
  if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
  var tx=sam.x,ty=sam.y;if(sam.x<15&&sam.y<21){tx=sam.x+(9-sam.x)*0.5;ty=sam.y+(4-sam.y)*0.5;}cam.x+=(tx-cam.x)*Math.min(1,dt*4);cam.y+=(ty-cam.y)*Math.min(1,dt*4);
  if(lastJog!==jog){lastJog=jog;var jb=document.getElementById("b-jog");if(jb){jb.classList.toggle("lit",jog);jb.textContent=jog?"JOG ON":"JOG";}}
};
function ellipsePts(g,k,cx,cy,rx,ry,dashed){var n=Math.max(24,Math.round((rx+ry)*3));for(var i=0;i<n;i++){if(dashed&&(i&2))continue;var a=i/n*Math.PI*2;g.fillStyle=k;g.fillRect(Math.round(cx+Math.cos(a)*rx),Math.round(cy+Math.sin(a)*ry),1,1);}}
var mapBaseKey="";
function buildMapBase(){mapBaseKey=MAPSTYLE.get();var E=MAPSTYLE.eastern();var o=cv(256,224),g=o[1];for(var y=0;y<N;y++)for(var x=0;x<N;x++){var t=M[y][x],k=null;
  if(t===K.ROAD||t===K.SIDE)k="#566273";else if(t===K.MARK)k="#d9c23c";else if(t===K.PAD)k="#9cf2ff";else if(t===K.ALLEY||t===K.CRATE)k="#8e9aa8";else if(t===K.OLD)k="#3a2c24";else if(t===K.PLAZA)k="#8e9aa8";else if(t===K.WARD||t===K.TUN)k="#e8eef4";else if(t===K.WALL)k="#262e3b";
  if(k&&!E){if(t===K.ROAD||t===K.SIDE)k="#5c6674";else if(t===K.ALLEY||t===K.CRATE||t===K.PLAZA)k="#7c8794";else if(t===K.WALL)k="#3a3f49";else if(t===K.OLD)k="#5a4636";}
  if(k){var p=w2m(x,y);g.fillStyle=k;if(E)g.fillRect(Math.round(p[0])-1,Math.round(p[1]),3,2);else{var p1=w2m(x+1,y+1);g.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,Math.max(3,Math.round(p1[0]-p[0])+1),Math.max(3,Math.round(p1[1]-p[1])+1));}}}return o[0];}
function drawMap(g){var now=performance.now()/1000;R(g,"#07090e",0,0,256,224);if(MAPSTYLE.eastern()){for(var yy=0;yy<224;yy+=2)for(var xx=(yy&2)?0:2;xx<256;xx+=4)R(g,"#0a0d14",xx,yy,2,2);}else UI.box(g,2,2,252,220,"#0b111c");
  MAPSTYLE.pill(g,[153,32,96,14]);
  FONT.center(g,"CUFFLINKS - CAPITAL KNOT",10,"#9cf2ff","#05070b");FONT.center(g,"TAP MAP TO SET WAYPOINTS",22,"#78838f");
  if(!mapBase||mapBaseKey!==MAPSTYLE.get())mapBase=buildMapBase();g.drawImage(mapBase,0,0);
  for(var i=1;i<GUIDE.length;i++){var a=w2m(GUIDE[i-1].x,GUIDE[i-1].y),b=w2m(GUIDE[i].x,GUIDE[i].y);if(((now*4)|0)%2)line(g,"#17607c",a[0],a[1],b[0],b[1]);}
  var wp=w2m(9,4);FONT.draw(g,"ISOLATION WARD",wp[0]-40,wp[1]-14,"#e8eef4","#05070b");var pp=w2m(PC.x,PC.y);FONT.draw(g,"DIST. CENTER",pp[0]-30,pp[1]+8,"#9cf2ff","#05070b");
  for(var j=0;j<route.length;j++){var q=w2m(route[j].x,route[j].y);if(j>0){var q0=w2m(route[j-1].x,route[j-1].y);line(g,"#28b8e0",q0[0],q0[1],q[0],q[1]);}R(g,"#05070b",q[0]-2,q[1]-2,5,5);R(g,"#9cf2ff",q[0]-1,q[1]-1,3,3);FONT.draw(g,String(j+1),q[0]+3,q[1]-8,"#9cf2ff","#05070b");}
  var sp=w2m(sam.x,sam.y);if(((now*4)|0)%2){R(g,"#05070b",sp[0]-2,sp[1]-2,5,5);R(g,"#ffffff",sp[0]-1,sp[1]-1,3,3);}FONT.draw(g,"SAM",sp[0]+4,sp[1]-4,"#ffffff","#05070b");
  UI.button(g,"CLEAR",BTN.clear[0],BTN.clear[1],BTN.clear[2],BTN.clear[3],false);UI.button(g,"CLOSE",BTN.close[0],BTN.close[1],BTN.close[2],BTN.close[3],true);}
var usMap=(function(){var o=cv(100,56),g=o[1];for(var y=0;y<56;y++)for(var x=0;x<100;x++){var dx=(x-50)/48,dy=(y-26)/24,e=dx*dx+dy*dy+0.12*Math.sin(x*0.35)+0.1*Math.cos(y*0.5)-(y>40&&x>70&&x<82?-0.3:0);if(e<0.92){Px(g,((x+y)&1)?"#27b4e0":"#17607c",x,y);}else if(e<1.0)Px(g,"#9cf2ff",x,y);}return o[0];})();
function drawCodec(g){var now=performance.now()/1000;g.drawImage(SPR.fade[1],0,0);UI.box(g,4,22,248,132,"#0b0f16");
  UI.box(g,10,30,112,68,"#0d3a52");g.drawImage(usMap,16,36);if(((now*3)|0)%2){R(g,"#ffffff",104,52,3,3);}FONT.draw(g,"UCA",20,88,"#9cf2ff");
  UI.box(g,174,30,72,68,"#0d3a52");g.drawImage(SPR.portraits.DEADMAN,178,34,64,64);for(var y=34;y<98;y+=3){g.fillStyle="rgba(5,7,11,0.25)";g.fillRect(178,y,64,1);}
  FONT.draw(g,"CODEC",130,36,"#9cf2ff","#05070b");FONT.draw(g,"CALL",130,48,"#9cf2ff","#05070b");if(((now*2)|0)%2)FONT.draw(g,"((O))",130,64,"#d6b247","#05070b");FONT.draw(g,"DEADMAN",126,84,"#aab5c2","#05070b");
  var ls=FONT.wrap(codec.text,38),n=Math.floor(codec.t*40),c=0;ls.forEach(function(s,i){var v=Math.max(0,Math.min(s.length,n-c));c+=s.length+1;if(v>0)FONT.draw(g,s.slice(0,v),12,104+i*10,"#e8eef4","#05070b");});}
function iso(x,y){return [(x-y)*16,(x+y)*8];}
E2.draw=function(g){
  if(CUFF.isOpen()){CUFF.draw(g);return;}
  if(mapOpen){drawMap(g);return;}
  var c=iso(cam.x,cam.y),ox=Math.round(128-c[0]),oy=Math.round(112-c[1]),now=performance.now()/1000;
  function P(x,y){var s=iso(x,y);return [Math.round(s[0]+ox),Math.round(s[1]+oy)];}
  R(g,"#0a0d13",0,0,256,224);
  /* isolation ward: massive white triangular facade + tunnel */
  var b0=P(3,8),b1=P(15,8),bb0=P(15,2),mid=[(b0[0]+b1[0])/2,(b0[1]+b1[1])/2-86],mid2=[(P(3,2)[0]+bb0[0])/2,(P(3,2)[1]+bb0[1])/2-86];
  poly(g,"#8e9aa8",[b1,bb0,mid2,mid]);poly(g,"#d3dbe3",[b0,b1,mid]);
  for(var s=1;s<8;s++){var f=s/8;line(g,"#aab5c2",Math.round(b0[0]+(mid[0]-b0[0])*f),Math.round(b0[1]+(mid[1]-b0[1])*f),Math.round(b1[0]+(mid[0]-b1[0])*f),Math.round(b1[1]+(mid[1]-b1[1])*f));}
  line(g,"#05070b",b0[0],b0[1],mid[0],mid[1]);line(g,"#05070b",b1[0],b1[1],mid[0],mid[1]);line(g,"#05070b",mid[0],mid[1],mid2[0],mid2[1]);line(g,"#05070b",b1[0],b1[1],bb0[0],bb0[1]);line(g,"#05070b",bb0[0],bb0[1],mid2[0],mid2[1]);
  var t0=P(7,8),t1=P(11,8);poly(g,"#262e3b",[t0,t1,[t1[0],t1[1]-34],[t0[0],t0[1]-34]]);line(g,"#05070b",t0[0],t0[1]-34,t1[0],t1[1]-34);
  g.save();g.translate(Math.round((t0[0]+t1[0])/2)-22,Math.round((t0[1]+t1[1])/2)-30);emblem(g,0,0,"#10141c","#3a4455");g.restore();
  R(g,"#27b4e0",Math.round(mid[0])-1,Math.round(mid[1])+10,3,3);
  /* distribution center pad */
  var pc=P(PC.x,PC.y);for(var ry=-26;ry<=26;ry++){var w=Math.round(52*Math.sqrt(Math.max(0,1-ry*ry/676)));R(g,(ry+pc[1])&1?"#7b8797":"#8e9aa8",pc[0]-w,pc[1]+ry,w*2,1);}
  ellipsePts(g,"#05070b",pc[0],pc[1],53,27);ellipsePts(g,"#27b4e0",pc[0],pc[1],46,23,true);ellipsePts(g,"#9cf2ff",pc[0],pc[1],30+Math.sin(now*3)*2,15+Math.sin(now*3));
  FONT.big(g,"BRIDGES",pc[0]-42,pc[1]-8,"#3a4455",2,"#566273");
  var ents=[];
  CRATES.forEach(function(cr){ents.push({k:cr[0]+cr[1]+0.5,d:1,f:function(){var p=P(cr[0]+0.5,cr[1]+0.5);g.drawImage(SPR.crate,p[0]-11,p[1]-18);if((cr[0]&1)===0)g.drawImage(SPR.crateMini,p[0]-7,p[1]-28);}});});
  BARRELS.forEach(function(b){ents.push({k:b[0]+b[1]+0.5,d:1,f:function(){var p=P(b[0]+0.5,b[1]+0.5);R(g,"#05070b",p[0]-5,p[1]-12,10,13);R(g,"#6a4630",p[0]-4,p[1]-11,8,11);R(g,"#92653f",p[0]-4,p[1]-11,3,11);R(g,"#4a4030",p[0]-4,p[1]-8,8,1);R(g,"#4a4030",p[0]-4,p[1]-4,8,1);}});});
  FENCES.forEach(function(b){ents.push({k:b[0]+b[1]+0.5,d:1,f:function(){var p=P(b[0]+0.5,b[1]+0.5);for(var i=0;i<4;i++)R(g,"#7a5a3a",p[0]-9+i*6,p[1]-13,1,13);for(var j=-11;j<-4;j+=3)line(g,"#9a7a4a",p[0]-10,p[1]+j+4,p[0]+10,p[1]+j-4);}});});
  [[29.6,31.2],[29.6,35.8],[35.4,31.2],[35.4,35.8],[29.6,27],[35.4,27]].forEach(function(q){ents.push({k:Math.floor(q[0])+Math.floor(q[1])+0.5,d:2,f:function(){var p=P(q[0],q[1]);g.globalAlpha=0.45+0.25*Math.sin(now*5+q[1]);R(g,"#27b4e0",p[0]-1,p[1]-30,3,30);R(g,"#9cf2ff",p[0],p[1]-30,1,30);g.globalAlpha=1;R(g,"#3a4455",p[0]-2,p[1]-2,5,3);}});});
  ents.push({k:Math.floor(ELEV.x)+Math.floor(ELEV.y)+0.4,d:0,f:function(){var p=P(ELEV.x,ELEV.y);ellipsePts(g,"#9cf2ff",p[0],p[1],14,7);ellipsePts(g,"#27b4e0",p[0],p[1],10,5,true);if(elev<=0){var bob=Math.round(Math.sin(now*6)*2);FONT.draw(g,"\u25BC",p[0]-3,p[1]-40+bob,"#d6b247","#05070b");}}});
  ents.push({k:Math.floor(sam.x)+Math.floor(sam.y)+0.5,d:sam.x+sam.y,f:function(){var p=P(sam.x,sam.y),fr=sam.moving?Math.floor(sam.anim)%4:0,sink=elev>0?Math.round(Math.min(1,elev/2)*30):0;
    g.save();if(sink){g.beginPath();g.rect(p[0]-20,p[1]-60,40,60);g.clip();}
    g.fillStyle="#07090e";g.fillRect(p[0]-6,p[1],13,2);
    var cx=p[0]-sam.face*7-3,cy=p[1]-27+sink;g.drawImage(SPR.caseSilver,cx,cy,8,12);R(g,"#d9c23c",cx-1,cy+5,10,2);
    if(sam.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(SPR.samSuit[fr],-8,p[1]-25+sink);}else g.drawImage(SPR.samSuit[fr],p[0]-8,p[1]-25+sink);g.restore();
    if(sam.jogging&&((now*10)|0)%2)R(g,"#566273",p[0]-sam.face*9,p[1],2,1);}});
  ents.sort(function(a,b){return a.k-b.k||a.d-b.d;});var ei=0;
  for(var d=0;d<=2*(N-1);d++){for(var x=Math.max(0,d-N+1);x<=Math.min(N-1,d);x++){var y=d-x,sx=(x-y)*16+ox,sy=(x+y)*8+oy;
      if(sx<-24||sx>280||sy<-90||sy>284)continue;var t=M[y][x],img=null;
      if(t===K.VOID||t===K.WARD||t===K.PAD)continue;
      if(t===K.WALL){img=(x===N-1||y===N-1)?wallTall:wallImg;g.drawImage(img,sx-16,sy-8-(img.height-16));if((x+y)%4===0)R(g,"#27b4e0",sx-1,sy-8-(img.height-16)+12,2,1);continue;}
      if(t===K.OLD&&y>=17){g.drawImage(lowImg,sx-16,sy-8);if((x%3)===0){R(g,"#6a5a44",sx-10,sy-16,1,7);R(g,"#6a5a44",sx+10,sy-16,1,7);for(var fy=-14;fy<-9;fy+=2)line(g,"#8a7a5a",sx-10,sy+fy,sx+10,sy+fy);}continue;}
      if(t===K.OLD){g.drawImage(oldImg,sx-16,sy-38);if((x*7+y)%3===0){R(g,"#1b212c",sx-6,sy-24,4,5);R(g,"#d6b247",sx-5,sy-23,1,1);}continue;}
      if(t===K.ALLEY||t===K.CRATE)img=streetTile;else if(t===K.TUN)img=SPR.cavefloor;else if(t===K.SIDE)img=SPR.conc[1];else if(t===K.PLAZA)img=SPR.conc[(x+y)%2];else img=SPR.conc[0];
      g.drawImage(img,sx-16,sy-8);if(t===K.MARK)R(g,"#d9c23c",sx-1,sy-3,2,6);if(t===K.ALLEY&&(x*3+y)%5===0)line(g,"#56626f",sx-6,sy-2,sx+3,sy+2);
      if(t===K.ALLEY&&y===12)line(g,"#27b4e0",sx-8,sy-4,sx+8,sy+4);
      if(t===K.ALLEY&&y===16)line(g,"#d9c23c",sx-8,sy+4,sx+8,sy-4);}
    while(ei<ents.length&&ents[ei].k<d+1){ents[ei].f();ei++;}}
  while(ei<ents.length){ents[ei].f();ei++;}
  /* SCAN: glowing cyan dotted guide route + player route */
  if(routeGlow>0){var pts=[{x:sam.x,y:sam.y}].concat(route.length?route:GUIDE);for(var i=1;i<pts.length;i++){var A=pts[i-1],B=pts[i],L=Math.hypot(B.x-A.x,B.y-A.y),n=Math.ceil(L/0.35);
      for(var j=0;j<n;j++){var f=j/n,q=P(A.x+(B.x-A.x)*f,A.y+(B.y-A.y)*f);g.fillStyle="#05070b";g.fillRect(q[0]-2,q[1]-1,4,4);g.fillStyle=((j+((now*12)|0))%4<2)?"#bff8ff":"#28b8e0";g.fillRect(q[0]-1,q[1],2,2);}}}
  if(pulse){var sp=P(sam.x,sam.y);ellipsePts(g,"#9cf2ff",sp[0],sp[1],pulse.r*22.6,pulse.r*11.3);}
  (function(){var p=P(sam.x,sam.y),sink=elev>0?Math.round(Math.min(1,elev/2)*30):0;if(elev>1.2)return;
    g.save();g.globalAlpha=0.55;var fr=sam.moving?Math.floor(sam.anim)%4:0;
    var cx=p[0]-sam.face*7-3,cy=p[1]-27+sink;g.drawImage(SPR.caseSilver,cx,cy,8,12);
    if(sam.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(SPR.samSuit[fr],-8,p[1]-25+sink);}else g.drawImage(SPR.samSuit[fr],p[0]-8,p[1]-25+sink);g.restore();
    g.fillStyle=((now*3)|0)%2?"#9cf2ff":"#28b8e0";g.fillRect(p[0]-1,p[1]-34+sink,2,2);})();
  g.drawImage(SPR.vig,0,0);
  UI.box(g,4,4,108,18);FONT.draw(g,"STAMINA",10,9,"#d6e0a0","#05070b");UI.bar(g,58,9,48,6,sam.stam/100,sam.jogging?"#d6b247":"#7d8c4f","#3f4e2c");
  UI.box(g,116,4,56,16,jog?"#3a3010":"#131a26");FONT.draw(g,jog?"JOG":"WALK",jog?135:132,8,jog?"#d6b247":"#aab5c2","#05070b");
  UI.box(g,176,4,76,18);FONT.draw(g,"MORPHINE",182,9,"#d3dbe3","#05070b");R(g,"#9cf2ff",234,9,10,7);
  UI.box(g,4,192,248,28);FONT.draw(g,"EPISODE 1: BRIDGET",11,197,"#9cf2ff","#05070b");FONT.draw(g,"ORDER NO. 2",180,197,"#d6b247","#05070b");
  FONT.draw(g,"MORPHINE DELIVERY - ISOLATION WARD",11,208,"#d6b247","#05070b");
  if(toasts.length&&!codec){var ts=toasts[0];UI.dialog(g,ts.who,ts.text,999,false,138,52);}
  if(codec)drawCodec(g);
  if(elev>0){FONT.center(g,"DESCENDING TO ISOLATION WARD",100,"#9cf2ff","#05070b");if(elev>1.4)UI.fade(g,Math.min(1,(elev-1.4)));}
};
})();
