/* Episode 1: Bridget - original 16-bit scenes + isometric trek (route map, jog, ladders, BB, RPG stats).
   Character sprites are original role designs drawn for this demake; dialogue is original paraphrase. */
(function(){
'use strict';
var H=SPR.helpers,cv=H.cv,R=H.R,Px=H.Px,art=H.art,poly=H.poly,line=H.line;
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
/* ---------------- RPG stats ---------------- */
window.BBL={key:"dsd16_bb_unlocked",on:function(){try{return localStorage.getItem("dsd16_bb_unlocked")==="1";}catch(x){return false;}},unlock:function(){try{localStorage.setItem("dsd16_bb_unlocked","1");}catch(x){}}};
var RK="dsd16_rpg_v1",LK="dsd16_ep1_ladders",RTK="dsd16_ep1_route";
var RPG=window.RPG={};
RPG.load=function(){var d=LS.get(RK,null)||{};return {lvl:d.lvl||1,likes:d.likes||0,total:d.total||0,carry:d.carry||100,end:d.end||100,bal:d.bal||10};};
RPG.need=function(l){return 1000*l;};
RPG.award=function(n){var s=RPG.load(),ups=0;s.likes+=n;s.total+=n;while(s.likes>=RPG.need(s.lvl)){s.likes-=RPG.need(s.lvl);s.lvl++;s.carry+=10;s.end+=10;s.bal+=1;ups++;}LS.set(RK,s);return {ups:ups,s:s};};
/* ---------------- sprites (original designs) ---------------- */
function legs(g,f,leg,boot){var lo=[0,-1,0,1][f],ro=[0,1,0,-1][f];[[3+lo,0],[8+ro,0]].forEach(function(p){R(g,"K",p[0],18,5,7);R(g,leg,p[0]+1,18,3,6);R(g,"K",p[0]-1,24,7,2);R(g,boot,p[0],24,5,1);});}
function figure(rows,leg,boot){return [0,1,2,3].map(function(f){var o=cv(16,26),g=o[1];g.drawImage(art(rows),0,0);legs(g,f,leg,boot);return o[0];});}
function holo(c){var o=cv(c.width,c.height),g=o[1];g.drawImage(c,0,0);g.globalCompositeOperation="source-atop";g.fillStyle="rgba(40,184,224,0.62)";g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation="destination-out";for(var y=0;y<c.height;y+=3)g.fillRect(0,y,c.width,1);return o[0];}
/* medic in a grey field coat with round specs */
var DM=["....KKKKKK......","...KhhhhhhK.....","..KhhhhhhhhK....","..KhfffffhhK....","..KwCwfwCwfK....","..KfffffffFK....","...KffrrfFK.....","....KKffKK......","..KKwwBBwwKK....",".KwwwKBBKwwwK...",".KwwwwBBwwwwK...",".KfKwwBBwwKfK...","..KKwwBBwwKK....","..KwwwwwwwwK....","..KwwwwwwwwK....","..KLLwwwwLLK....","...KKKKKKKK....."];
/* director in a smooth black visor helmet, slate suit */
var DH=["....KKKKKK......","...KkkkkkkK.....","..KkddddddkK....","..KkdccccdkK....","..KkddddddkK....","..KkkddddkkK....","...KkkkkkkK.....","....KKddKK......","..KKssDDssKK....",".KsssDggDsssK...",".KsssDDDDsssK...",".KfKssDDssKfK...","..KKssDDssKK....","..KssssssssK....","..KssssssssK....","..KssssssssK....","...KKKKKKKK....."];
SPR.medic=figure(DM,"D","K");SPR.director=figure(DH,"d","K");
SPR.medicHolo=holo(SPR.medic[0]);SPR.directorHolo=holo(SPR.director[0]);
function bed(who){var o=cv(56,28),g=o[1];
  R(g,"K",4,18,3,10);R(g,"K",49,18,3,10);R(g,"K",0,2,6,22);R(g,"L",1,3,4,20);R(g,"S",1,3,1,20);R(g,"K",50,8,6,16);R(g,"L",51,9,4,14);
  R(g,"K",2,15,52,5);R(g,"S",3,16,50,3);R(g,"c",3,18,50,1);R(g,"K",5,10,46,6);R(g,"W",6,11,44,4);R(g,"K",5,7,12,5);R(g,"w",6,8,10,3);
  if(who==="sam"){R(g,"K",7,2,10,8);R(g,"h",8,3,8,3);R(g,"f",8,5,8,4);Px(g,"K",13,6);R(g,"F",8,8,8,1);
    R(g,"K",16,6,34,6);R(g,"s",17,7,32,4);R(g,"S",17,7,32,1);R(g,"K",22,4,9,1);R(g,"f",22,5,9,2);R(g,"K",29,3,4,5);R(g,"C",30,4,2,3);line(g,"S",32,7,36,15);}
  else if(who==="leader"){R(g,"K",7,2,10,8);R(g,"W",8,3,8,3);R(g,"w",7,4,2,5);R(g,"f",9,5,7,4);Px(g,"K",13,6);Px(g,"F",11,8);
    R(g,"K",16,6,34,6);R(g,"b",17,7,32,4);R(g,"c",17,7,32,1);R(g,"f",24,6,8,2);}
  else{R(g,"K",6,4,46,8);R(g,"W",7,5,44,6);R(g,"w",7,9,44,2);R(g,"c",20,5,1,6);R(g,"c",38,5,1,6);}
  return o[0];}
SPR.bedSam=bed("sam");SPR.bedLeader=bed("leader");SPR.bedShroud=bed("shroud");
SPR.bodyMini=art([".KKKK.","KWWWWK","KWwWWK","KcccWK","KWWWwK","KWWWWK","KWwWWK","KcccWK","KWWWWK","KWWwWK",".KKKK."]);
SPR.medCase=art(["..KKKK..","KKKKKKKK","KsssssSK","KsWRWssK","KsRRRssK","KsWRWssK","KKKKKKKK"]);
(function(){var o=cv(96,108),g=o[1];
  var b=H.isoBox(g,48,18,44,44,40,"s","D","d","K");
  for(var i=0;i<3;i++)line(g,"c",b.T3[0]+2,b.T3[1]+8+i*12,b.T2[0]-2,b.T2[1]+8+i*12);
  poly(g,"k",[[b.T3[0]+12,b.T3[1]+20],[b.T3[0]+30,b.T3[1]+29],[b.T3[0]+30,b.T3[1]+47],[b.T3[0]+12,b.T3[1]+38]]);
  H.isoBox(g,52,2,10,10,26,"S","D","s","K");
  FONT.draw(g,"BRIDGES",b.T2[0]+4,b.T2[1]+14,"#17607c");
  SPR.incin=o[0];SPR.incinDoor=[b.T3[0]+12,b.T3[1]+20];})();
var portrait=function(bg,fn){var o=cv(32,32),g=o[1];R(g,bg,0,0,32,32);fn(g);for(var i=0;i<32;i+=2)Px(g,"K",i,0);return o[0];};
SPR.portraits.DEADMAN=portrait("#1a2230",function(g){R(g,"K",6,3,20,24);R(g,"h",7,4,18,7);R(g,"f",8,9,16,14);R(g,"K",9,13,6,5);R(g,"B",10,14,4,3);Px(g,"C",10,14);R(g,"K",17,13,6,5);R(g,"B",18,14,4,3);Px(g,"C",18,14);R(g,"K",15,14,2,1);R(g,"F",15,18,2,2);R(g,"r",14,21,5,1);R(g,"W",3,25,26,7);poly(g,"w",[[9,25],[15,25],[12,32],[8,32]]);poly(g,"w",[[17,25],[23,25],[24,32],[20,32]]);R(g,"B",15,25,2,7);});
SPR.portraits.BRIDGET=portrait("#221c26",function(g){R(g,"w",0,26,32,6);R(g,"K",6,2,20,24);R(g,"W",7,3,18,9);R(g,"W",6,8,3,13);R(g,"W",23,8,3,13);R(g,"f",9,8,14,15);R(g,"F",10,12,4,1);R(g,"F",18,12,4,1);R(g,"K",12,15,3,1);R(g,"K",18,15,3,1);R(g,"F",15,17,2,2);R(g,"F",14,21,4,1);R(g,"F",10,19,1,2);R(g,"F",21,19,1,2);R(g,"b",4,26,24,6);R(g,"c",4,26,24,1);});
SPR.portraits.DIEHARDMAN=portrait("#141820",function(g){R(g,"K",6,2,20,24);R(g,"k",7,3,18,22);R(g,"d",8,12,16,5);R(g,"c",9,13,14,2);R(g,"C",10,13,4,1);R(g,"d",10,19,12,5);R(g,"K",13,21,1,2);R(g,"K",16,21,1,2);R(g,"K",19,21,1,2);R(g,"s",3,26,26,6);R(g,"D",13,26,6,6);R(g,"g",22,28,2,2);});
UI.names.DEADMAN="DEADMAN";UI.names.BRIDGET="BRIDGET";UI.names.DIEHARDMAN="DIE-HARDMAN";
UI.colors.DEADMAN="#aab5c2";UI.colors.BRIDGET="#e8eef4";UI.colors.DIEHARDMAN="#d6b247";
/* ---------------- cutscene helpers ---------------- */
function person(g,spr,x,y,k,flip){g.save();if(flip){g.translate(x,0);g.scale(-1,1);g.drawImage(spr,-spr.width*k/2,y-spr.height*k,spr.width*k,spr.height*k);}else g.drawImage(spr,x-spr.width*k/2,y-spr.height*k,spr.width*k,spr.height*k);g.restore();}
function rainF(g,t,n,x0,y0,w,h){g.fillStyle="#8fa6b8";for(var i=0;i<n;i++){var sp=170+(i*13)%90,x=x0+((i*53+t*-30)%w+w)%w,y=y0+((t*sp+i*41)%h);g.fillRect(Math.round(x),Math.round(y),1,3);}}
var roomCache={};
function room(kind){if(roomCache[kind])return roomCache[kind];var o=cv(256,224),g=o[1];
  R(g,"#10141c",0,0,256,224);R(g,"#161b24",0,12,256,138);
  for(var x=0;x<256;x+=32){R(g,"#1f2630",x,12,1,138);R(g,"#0b0f16",x+1,12,1,138);}
  R(g,"#27b4e0",0,30,256,1);R(g,"#17607c",0,31,256,2);
  var wx=kind?150:150;R(g,"#05070b",wx,44,84,58);R(g,"#3a4455",wx+3,47,78,52);
  for(var i=0;i<9;i++){var hh=10+((i*7)%14);R(g,"#262e3b",wx+3+i*9,99-hh,7,hh);if(i%2)R(g,"#9cf2ff",wx+6+i*9,99-hh+3,1,1);}
  R(g,"#05070b",wx+41,44,2,58);R(g,"#05070b",wx,72,84,2);
  if(kind===0){R(g,"#05070b",30,46,96,16);R(g,"#0d3a52",31,47,94,14);FONT.draw(g,"BRIDGES MEDICAL",33,51,"#9cf2ff");}
  else{for(var a=0;a<64;a++){var an=a/64*Math.PI*2;Px(g,"c",80+Math.round(Math.cos(an)*18),70+Math.round(Math.sin(an)*18));Px(g,"b",80+Math.round(Math.cos(an)*14),70+Math.round(Math.sin(an)*14));}FONT.draw(g,"UCA",71,67,"#9cf2ff");}
  R(g,"#262e3b",0,150,256,74);for(var y=156;y<224;y+=10)R(g,"#1f2630",0,y,256,1);for(var x2=0;x2<256;x2+=40)R(g,"#1f2630",x2,150,1,74);R(g,"#05070b",0,150,256,2);
  roomCache[kind]=o[0];return o[0];}
function monitor(g,x,y,T,flat){R(g,"K",x,y,30,22);R(g,"#0d3a52",x+2,y+2,26,18);R(g,"S",x+13,y+22,4,30);
  for(var i=0;i<26;i++){var ph=(i+Math.floor(T*14))%13,v=flat?0:ph===5?-6:ph===6?5:ph===4?-1:0;g.fillStyle=flat?"#c75a3a":"#9cf2ff";g.fillRect(x+2+i,y+11+v,1,1);}}
function orderCard(g,lines,tb){if(tb<0.2)return;UI.box(g,20,58,216,74,"#0d3a52");FONT.center(g,lines[0],70,"#d6b247","#05070b",2);
  for(var i=1;i<lines.length;i++)FONT.center(g,lines[i],80+i*13,"#9cf2ff","#05070b");
  if(((tb*3)|0)%2===0)FONT.center(g,"ORDER ACCEPTED",120,"#e8eef4","#05070b");}
function eyelids(g,open){var h=Math.round((1-open)*112);R(g,"#05070b",0,0,256,h);R(g,"#05070b",0,224-h,256,h);}
/* ---------------- EP1 cutscene acts ---------------- */
var dead={id:"ep1-deadman",title:"EPISODE 1: BRIDGET",rain:0.3,mood:"calm",beats:[
 {t:"auto",dur:2.8,card:"EPISODE 1: BRIDGET",onEnter:function(){SND.rain(0.25);}},
 {t:"auto",dur:3.0,card:"CAPITAL KNOT CITY",onEnter:function(){SND.heart(0.6);}},
 {t:"say",who:"SAM",text:"...Where am I? My arm will not move."},
 {t:"say",who:"DEADMAN",text:"Easy, easy. Capital Knot City, medical wing. You have been out cold since the blast."},
 {t:"say",who:"SAM",text:"Why am I chained to the bed?"},
 {t:"say",who:"DEADMAN",text:"Precaution. That glowing band is a Cufflink. It reads your vitals, links you to our network, and yes, it keeps you put."},
 {t:"say",who:"SAM",text:"Take it off."},
 {t:"say",who:"DEADMAN",text:"Soon. First, the news. Central Knot City is gone. A voidout carved a crater where it stood."},
 {t:"say",who:"DEADMAN",text:"Your disposal crew never came home. You were the only one who walked back out of the dark."},
 {t:"say",who:"DEADMAN",text:"The cities that are left call themselves the UCA. Islands in the rain, barely speaking to one another."},
 {t:"say",who:"DEADMAN",text:"The President wants to change that. She also wants to see you. Here, take this case."},
 {t:"say",who:"SAM",text:"I carry cargo. Nothing else."},
 {t:"say",who:"DEADMAN",text:"Then call it cargo. Painkillers and smart drugs for the President. Room at the end of the hall."},
 {t:"auto",dur:3.6,order:["ORDER NO. 1","DELIVER MEDICINE","TO PRESIDENT BRIDGET"],onEnter:function(){SND.chime();}}
],draw:function(g,T,b,tb){
  g.drawImage(room(0),0,0);g.save();g.beginPath();g.rect(153,47,78,52);g.clip();rainF(g,T,30,153,47,78,52);g.restore();
  monitor(g,10,62,T,false);
  g.save();g.translate(14,108);g.scale(3,3);g.drawImage(SPR.bedSam,0,0);g.restore();
  var cx=14+31*3,cy=108+5*3,pr=6+Math.round(2*Math.sin(T*5));
  for(var a=0;a<24;a++){var an=a/24*Math.PI*2;g.fillStyle=a%2?"#28b8e0":"#9cf2ff";g.fillRect(Math.round(cx+Math.cos(an)*pr),Math.round(cy+Math.sin(an)*pr),1,1);}
  if(b>=2)person(g,SPR.medic[0],214,176,3,true);
  if(b>=10&&b<=12)g.drawImage(SPR.medCase,180,150,16,14);
  if(b===5){UI.box(g,166,14,84,60,"#0b0f16");R(g,"f",176,38,64,14);R(g,"F",176,50,64,2);R(g,"K",200,32,18,26);R(g,(((T*4)|0)%2)?"#9cf2ff":"#27b4e0",202,34,14,22);R(g,"#0d3a52",206,40,6,10);FONT.draw(g,"CUFFLINK",184,62,"#9cf2ff","#05070b");}
  if(b===0)g.drawImage(SPR.fade[3],0,0);
  if(b===1){var op=Math.min(1,tb/2.4);if(tb<1.2)op*=0.4+0.4*Math.abs(Math.sin(tb*6));eyelids(g,op);}
  if(b===13){g.drawImage(SPR.fade[1],0,0);orderCard(g,this.beats[13].order,tb);}
}};
var brid={id:"ep1-bridget",title:"EPISODE 1: BRIDGET",rain:0.2,mood:"calm",beats:[
 {t:"auto",dur:2.6,card:"THE PRESIDENT'S ROOM",onEnter:function(){SND.rain(0.15);}},
 {t:"say",who:"DIEHARDMAN",text:"Sam. You came. She has been holding on, waiting for you."},
 {t:"say",who:"SAM",text:"Medicine, as ordered. Sign for it and I am gone."},
 {t:"say",who:"BRIDGET",text:"Still the same Sam, always one foot out the door. Come closer. My voice is not what it was."},
 {t:"say",who:"BRIDGET",text:"Look at us. Cities huddled in the rain, each one alone, each one waiting to be swallowed."},
 {t:"say",who:"BRIDGET",text:"Someone has to walk west, knot to knot, and tie this country back together. I am asking you."},
 {t:"say",who:"SAM",text:"You picked the wrong porter for speeches."},
 {t:"say",who:"BRIDGET",text:"Then do not promise. Just... keep walking. Bring her home..."},
 {t:"auto",dur:3.4,onEnter:function(){SND.flatline();}},
 {t:"say",who:"DIEHARDMAN",text:"She is gone. And the clock has started. In about two days, necrosis takes hold."},
 {t:"say",who:"DIEHARDMAN",text:"If she turns before she burns, this city becomes the next crater. Our disposal crew died with Central Knot."},
 {t:"say",who:"DIEHARDMAN",text:"The incinerator stands on the ridge west of the city. Nobody else can make that walk in time."},
 {t:"say",who:"SAM",text:"...Wrap her up. I will carry her."},
 {t:"auto",dur:3.8,order:["ORDER NO. 3","CARRY THE PRESIDENT'S BODY","TO THE INCINERATOR WEST"],onEnter:function(){SND.chime();}}
],draw:function(g,T,b,tb){
  g.drawImage(room(1),0,0);g.save();g.beginPath();g.rect(153,47,78,52);g.clip();rainF(g,T,24,153,47,78,52);g.restore();
  monitor(g,8,62,T,b>=8);
  g.save();g.translate(22,108);g.scale(3,3);g.drawImage(b>=12?SPR.bedShroud:SPR.bedLeader,0,0);g.restore();
  person(g,SPR.sam[0],178,186,3,true);
  if(b>=1&&b<=7)g.drawImage(SPR.medCase,150,160,16,14);
  if(b>=12)g.drawImage(SPR.bodyMini,186,124,18,33);
  person(g,SPR.director[0],226,184,3,true);
  if(b===8){if(((tb*2)|0)%2===0)g.drawImage(SPR.fade[0],0,0);}
  if(b===13){g.drawImage(SPR.fade[1],0,0);orderCard(g,this.beats[13].order,tb);}
}};
function hillsB(g,y0,k,amp,seed){for(var x=0;x<256;x++){var y=Math.round(y0+amp*Math.sin(x*0.03+seed)+amp*0.4*Math.sin(x*0.09+seed*2));R(g,k,x,y,1,224-y);}}
var incAct={id:"ep1-incinerator",title:"EPISODE 1: BRIDGET",rain:0.2,mood:"calm",beats:[
 {t:"auto",dur:2.6,card:"INCINERATOR - WEST RIDGE",onEnter:function(){SND.rain(0.2);SND.chime();}},
 {t:"auto",dur:4.6,onEnter:function(){SND.rumble(2.5);}},
 {t:"say",who:"SAM",text:"This is where your road ends. The rest of the walk is mine."},
 {t:"say",who:"DEADMAN",text:"Cremation confirmed on my end. No necrosis, no crater. The city owes you, even if it never knows."},
 {t:"say",who:"DIEHARDMAN",text:"You carried her all the way. Now carry what she started. Come back to the city when you are ready."},
 {t:"say",who:"DIEHARDMAN",text:"Someone out west is waiting to hear from you. That is the next road."},
 {t:"say",who:"SAM",text:"One delivery at a time."},
 {t:"auto",dur:2.6}
],draw:function(g,T,b,tb){
  g.drawImage(SPR.sky,0,0);hillsB(g,100,"#1f2630",10,1);hillsB(g,128,"#2c3622",8,3);g.drawImage(SPR.ground,0,150);
  R(g,"K",88,40,104,116);R(g,"#262e3b",90,42,100,112);R(g,"#1b212c",90,42,8,112);R(g,"K",142,6,22,36);R(g,"#3a4455",144,8,18,34);
  R(g,"#27b4e0",90,60,100,1);R(g,"#17607c",90,61,100,2);FONT.draw(g,"BRIDGES",120,48,"#9cf2ff","#05070b");
  var burn=b>=2||(b===1&&tb>2.6);R(g,"K",116,96,48,54);R(g,burn?"#86691f":"#10141c",118,98,44,52);
  if(burn){for(var i=0;i<12;i++){var fx=120+((i*7)%40),fh=10+Math.round(Math.abs(Math.sin(T*8+i))*26);R(g,i%3?"#e08a3a":"#ffc070",fx,150-fh,4,fh);}for(var j=0;j<4;j++)R(g,"#9cf2ff",122+((j*11+((T*30)|0))%36),110+((j*13)%30),1,2);}
  for(var s=0;s<6;s++){var sy=6-((T*14+s*9)%40);R(g,"#566273",148+Math.round(Math.sin(T+s)*4),Math.round(sy),3,2);}
  if(b===1&&tb<2.8){var bx=30+Math.min(1,tb/2.4)*96;g.drawImage(SPR.bodyMini,Math.round(bx),134,30,16);}
  R(g,"#3a4455",20,150,110,4);
  person(g,SPR.sam[0],52,196,3,false);
  if(b>=3&&b<=6){var fl=((T*14)|0)%13!==0;if(fl){person(g,SPR.medicHolo,206,192,2.4,true);person(g,SPR.directorHolo,238,192,2.4,true);}R(g,"#28b8e0",192,193,60,1);}
  rainF(g,T,30,0,0,256,224);
  if(b===7)g.drawImage(SPR.fade[Math.min(3,Math.floor(tb*1.6))],0,0);
}};
CUT.acts["ep1-deadman"]=dead;CUT.acts["ep1-bridget"]=brid;CUT.acts["ep1-incinerator"]=incAct;
/* ---------------- EP1 map: Capital Knot -> Incinerator (50x50) ---------------- */
var N=50,T=MAP.T,X={DEEP:9,LEDGE:10,INC:11,SLOPE:12};
var CITY={x0:1,y0:1,x1:6,y1:6},TERM={x:42.5,y:42.5},INCP={x:47,y:47},START={x:8.5,y:9.5},HEAR=4.0;
var TARS=[[17.5,22.5,1.9],[23.5,17.5,1.9],[24.5,23.5,1.7],[19.5,27.5,1.6],[29.5,16.5,1.6]];
function h2(x,y){return MAP.h2(x+101,y+57);}
function wig(s){return 5*Math.sin(s*0.11);}
function site(id,grp,s0,d){var x=(s0+d)/2,y=(s0-d)/2;return {id:id,grp:grp,s0:s0,ax:x,ay:y,cx:x+0.75,cy:y+0.75};}
var SITES=[site("L1","ledge",28,0),site("L2","ledge",28,14),site("S1","stream",54,-2),site("S2","stream",54,-16)];
function siteTiles(s){var out=[];for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){var x=s.ax+dx,y=s.ay+dy,t=x+y;if(t===s.s0||t===s.s0+1)out.push([x,y]);}return out;}
function build(){var g=[];for(var y=0;y<N;y++){var row=[];for(var x=0;x<N;x++){
  var t=T.GRASS,s=x+y,d=x-y;if(h2(x,y)<0.12)t=T.ROCK;
  if(Math.abs(d-wig(s))<=1.2&&s>14)t=T.PATH;
  if(s>=64&&t!==T.PATH)t=X.SLOPE;
  TARS.forEach(function(p){if(Math.hypot(x+0.5-p[0],y+0.5-p[1])<=p[2])t=T.TAR;});
  if(s===28||s===29)t=X.LEDGE;if(s===54||s===55)t=X.DEEP;
  if(x<=10&&y<=10)t=T.CONC;
  if(x>=CITY.x0&&x<=CITY.x1&&y>=CITY.y0&&y<=CITY.y1)t=T.BUILD;
  if(x>=40&&x<=48&&y>=40&&y<=48)t=T.CONC;
  if(x>=44&&x<=46&&y>=44&&y<=46)t=X.INC;
  if(x===0||y===0||x===N-1||y===N-1)t=T.CLIFF;
  row.push(t);}g.push(row);}return g;}
/* ---------------- deep water tiles ---------------- */
var deep=SPR.water.map(function(w){var o=cv(w.width,w.height),g=o[1];g.drawImage(w,0,0);g.globalCompositeOperation="source-atop";g.fillStyle="#0d3a52";for(var y=0;y<w.height;y++)for(var x=(y&1);x<w.width;x+=2)g.fillRect(x,y,1,1);return o[0];});
/* ---------------- gameplay state ---------------- */
var E1=window.E1={},W=256,Hh=224;
var M,sam,bts,pulse,toasts,st,cam,fade,fin,rain,prompt,deliver,lad,placed,route,routeGlow,mapOpen,rpg,award,bb,jog,ladders,tarT,check,mapBase,lastJog=null;
function iso(x,y){return [(x-y)*16,(x+y)*8];}
function tileAt(x,y){return (x<0||y<0||x>=N||y>=N)?T.CLIFF:M[y][x];}
function solidT(x,y){var t=tileAt(x,y);if(t===T.CLIFF||t===T.BUILD||t===X.INC)return true;if((t===X.LEDGE||t===X.DEEP)&&!lad[y*N+x])return true;return false;}
function solidAt(x,y){return solidT(Math.floor(x),Math.floor(y));}
function blocked(x,y){var r=0.22;return solidAt(x-r,y-r)||solidAt(x+r,y-r)||solidAt(x-r,y+r)||solidAt(x+r,y+r);}
function say(who,text,t){toasts.length=Math.min(toasts.length,1);toasts.push({who:who,text:text,t:t||3.4});}
function markSite(id){var s=SITES.filter(function(q){return q.id===id;})[0];if(s)siteTiles(s).forEach(function(p){lad[p[1]*N+p[0]]=1;});}
function grpDone(g){return placed.some(function(id){return SITES.some(function(s){return s.id===id&&s.grp===g;});});}
E1.start=function(o){
  o=o||{};if(o.reset){try{localStorage.removeItem(LK);localStorage.removeItem(RTK);localStorage.removeItem(RK);}catch(e){}}
  M=build();rpg=RPG.load();
  placed=LS.get(LK,[]).filter(function(id){return SITES.some(function(s){return s.id===id;});});
  lad={};placed.forEach(markSite);ladders=Math.max(0,2-placed.length);
  route=LS.get(RTK,[]);routeGlow=0;mapOpen=!!o.map;jog=!!o.jog;mapBase=null;
  sam={x:START.x,y:START.y,face:1,anim:0,stun:0,blood:100,stam:rpg.end,lock:0,holdingBreath:false,regen:0,flash:0,scanCd:0,jogLock:0,moving:false,jogging:false};
  if(o.at){sam.x=o.at[0];sam.y=o.at[1];}
  check={x:sam.x,y:sam.y};
  bts=TARS.map(function(p,i){return {x:p[0],y:p[1],hx:p[0],hy:p[1],r:1.8,state:"patrol",tx:p[0],ty:p[1],wt:0,rev:0,cool:0,enc:false,grabbed:false,face:1,al:0,lose:0,i:i,heard:0};});
  pulse=null;tarT=0;toasts=[];fin=false;fade={t:0,respawn:false};prompt=null;deliver=0;award=null;bb=0;
  st={time:0,evaded:0,grabs:0,heart:0,said:{},tick:0,heard:0};cam={x:sam.x,y:sam.y};
  rain=[];for(var i=0;i<70;i++)rain.push({x:(i*37)%300,y:(i*91)%240,s:150+(i%5)*22});
  SND.setMood("calm");SND.rain(0.8);
  say("SAM","Order No. 3. Her body rides on my back. MAP plans a route, JOG for flat ground, LADDER for ledges and streams.",5.5);
  if(o.scan)doScan();
};
E1.debug=function(){return {sam:sam,bts:bts,st:st,M:M,lad:lad,placed:placed,ladders:ladders,route:route,mapOpen:mapOpen,jog:jog,bb:bb,rpg:rpg,award:award,routeGlow:routeGlow,SITES:SITES,X:X,deliver:deliver};};
E1.stats=function(){return {time:st.time,evaded:st.evaded,grabs:st.grabs,likes:award?award.likes:0,ups:award?award.ups:0,rpg:rpg};};
E1.done=function(){return fin;};
E1.label=function(){return CUFF.isOpen()?"SELECT":mapOpen?"SELECT":prompt&&prompt.kind==="select"?"SELECT":"GRAB";};
function doScan(){if(sam.scanCd>0)return;sam.scanCd=1.8;pulse={r:0,prev:0};routeGlow=8;SND.ping();sam.flash=0.5;}
function respawn(){sam.x=check.x;sam.y=check.y;sam.blood=70;sam.stam=rpg.end;sam.stun=0;bts.forEach(function(b){b.state="patrol";b.x=b.hx;b.y=b.hy;});say("SAM","Blacked out... still carrying her. Slower, quieter this time.",4);}
function placeLadder(s){
  if(grpDone(s.grp)){say("SAM","Already bridged this one.",2);return;}
  if(ladders<=0){say("SAM","Out of ladders.",2);return;}
  placed.push(s.id);LS.set(LK,placed);markSite(s.id);ladders--;SND.ladder();
  say("SAM",s.grp==="ledge"?"Ladder's set against the ledge. It'll stay here for the next porter.":"Ladder laid across the stream. Careful footing.",3);}
function nearSite(maxD){var best=null,bd=maxD;SITES.forEach(function(s){if(grpDone(s.grp))return;var d=Math.hypot(s.cx-sam.x,s.cy-sam.y);if(d<bd){bd=d;best=s;}});return best;}
function deliverNow(){award=null;deliver=1.8;SND.rumble(1.6);}
/* ---- Cufflinks topo map ---- */
var MX=128,MY=50,BTN={clear:[20,190,100,18],close:[136,190,100,18]};
function w2m(x,y){if(!MAPSTYLE.eastern()){var s=2.5;return [Math.round(128+(x+0.5-N/2)*s),Math.round(104+(y+0.5-N/2)*s)];}return [MX+(x-y)*2,MY+(x+y)];}
function m2w(px,py){if(!MAPSTYLE.eastern()){var s=2.5,x=(px-128)/s+N/2,y=(py-104)/s+N/2;if(x<1||y<1||x>N-1||y>N-1)return null;return [x,y];}var A=(px-MX)/2,B=py-MY,x=(B+A)/2,y=(B-A)/2;if(x<1||y<1||x>N-1||y>N-1)return null;return [x,y];}
function saveRoute(){LS.set(RTK,route);}
E1.tapMap=function(px,py){
  if(UI.hit({x:px,y:py},6,32,88,14)){MAPSTYLE.toggle();return;}
  if(UI.hit({x:px,y:py},BTN.clear[0],BTN.clear[1],BTN.clear[2],BTN.clear[3])){route=[];saveRoute();SND.sel();return;}
  if(UI.hit({x:px,y:py},BTN.close[0],BTN.close[1],BTN.close[2],BTN.close[3])){mapOpen=false;saveRoute();SND.sel();return;}
  var w=m2w(px,py);if(!w)return;var hi=-1;
  route.forEach(function(p,i){var q=w2m(p.x,p.y);if(Math.hypot(q[0]-px,q[1]-py)<5)hi=i;});
  if(hi>=0){route.splice(hi,1);SND.blip(2);}else if(route.length<8){route.push({x:+w[0].toFixed(2),y:+w[1].toFixed(2)});SND.pickup();}
  saveRoute();};
function elev(x,y){return (x+y)*0.09+0.8*Math.sin(x*0.31)*Math.cos(y*0.27);}
var mapBaseKey="";
function buildMapBase(){mapBaseKey=MAPSTYLE.get();var o=cv(256,224),g=o[1],E=MAPSTYLE.eastern();
  for(var y=0;y<N;y++)for(var x=0;x<N;x++){var t=M[y][x],e=Math.floor(elev(x,y)),odd=e&1,k;
    if(E){if(t===T.GRASS)k=odd?"#4a5a33":"#3f4e2c";else if(t===T.PATH)k="#6a5a44";else if(t===T.ROCK||t===X.SLOPE)k=odd?"#566273":"#4a5461";
    else if(t===T.WATER||t===X.DEEP)k="#27b4e0";else if(t===T.TAR)k="#10141c";else if(t===X.LEDGE)k="#aab5c2";else if(t===T.CLIFF)k="#1b212c";
    else if(t===T.BUILD||t===X.INC)k="#7b8797";else k="#3a4455";}
    else{if(t===T.GRASS)k=odd?"#52643f":"#4a5b39";else if(t===T.PATH)k="#8a7448";else if(t===T.ROCK||t===X.SLOPE)k=odd?"#6d6a5e":"#625f55";
    else if(t===T.WATER||t===X.DEEP)k="#2f5d86";else if(t===T.TAR)k="#4a3a60";else if(t===X.LEDGE)k="#9a9a86";else if(t===T.CLIFF)k="#3a3f49";
    else if(t===T.BUILD||t===X.INC)k="#9aa4b0";else k="#4a5461";}
    var p=w2m(x,y);g.fillStyle=k;if(E)g.fillRect(p[0]-1,p[1],2,2);else{var q2=w2m(x+1,y+1);g.fillRect(p[0]-1,p[1]-1,Math.max(3,q2[0]-p[0]+1),Math.max(3,q2[1]-p[1]+1));}
    if(x<N-1&&y<N-1&&(Math.floor(elev(x+1,y))!==e||Math.floor(elev(x,y+1))!==e)&&t!==T.CLIFF){g.fillStyle="#1f2630";g.fillRect(p[0],p[1]+1,1,1);}}
  return o[0];}
function drawMap(g){var now=performance.now()/1000;
  R(g,"#07090e",0,0,256,224);if(MAPSTYLE.eastern()){for(var yy=0;yy<224;yy+=2)for(var xx=(yy&2)?0:2;xx<256;xx+=4)R(g,"#0a0d14",xx,yy,2,2);}else UI.box(g,2,2,252,220,"#0b111c");
  FONT.center(g,"ORDER NO. 3 - ROUTE PLANNER",10,"#9cf2ff","#05070b");FONT.center(g,"TAP MAP TO SET WAYPOINTS",22,"#78838f");
  MAPSTYLE.pill(g,[7,32,96,14]);
  if(!mapBase||mapBaseKey!==MAPSTYLE.get())mapBase=buildMapBase();g.drawImage(mapBase,0,0);
  TARS.forEach(function(p){var c=w2m(p[0],p[1]),r=p[2]+1.6;for(var a=0;a<40;a++){if(a&1)continue;var an=a/40*Math.PI*2;g.fillStyle="#c75a3a";g.fillRect(Math.round(c[0]+Math.cos(an)*r*2.83),Math.round(c[1]+Math.sin(an)*r*1.41),1,1);}});
  SITES.forEach(function(s){var c=w2m(s.cx,s.cy),on=placed.indexOf(s.id)>=0;R(g,"#05070b",c[0]-2,c[1]-2,5,5);R(g,on?"#9cf2ff":"#566273",c[0]-1,c[1]-1,3,3);});
  var ip=w2m(INCP.x-1.5,INCP.y-1.5);R(g,"#05070b",ip[0]-3,ip[1]-3,7,7);R(g,((now*3)|0)%2?"#d6b247":"#ffc070",ip[0]-2,ip[1]-2,5,5);FONT.draw(g,"INCINERATOR",ip[0]-70,ip[1]-3,"#d6b247","#05070b");
  var cp=w2m(4,4);FONT.draw(g,"CAPITAL KNOT",cp[0]+8,cp[1]-2,"#aab5c2","#05070b");
  for(var i=0;i<route.length;i++){var a=w2m(route[i].x,route[i].y);if(i>0){var b=w2m(route[i-1].x,route[i-1].y);line(g,"#28b8e0",b[0],b[1],a[0],a[1]);}}
  route.forEach(function(p,i){var a=w2m(p.x,p.y);R(g,"#05070b",a[0]-2,a[1]-2,5,5);R(g,"#9cf2ff",a[0]-1,a[1]-1,3,3);FONT.draw(g,String(i+1),a[0]+3,a[1]-8,"#9cf2ff","#05070b");});
  var sp=w2m(sam.x,sam.y);if(((now*4)|0)%2){R(g,"#05070b",sp[0]-2,sp[1]-2,5,5);R(g,"#ffffff",sp[0]-1,sp[1]-1,3,3);}FONT.draw(g,"SAM",sp[0]+4,sp[1]-4,"#ffffff","#05070b");
  var lg=[["#6a5a44","PATH"],["#27b4e0","STREAM"],["#c75a3a","BT"],["#aab5c2","LEDGE"],["#9cf2ff","ROUTE"]];
  lg.forEach(function(l,i){var x=10+i*49;R(g,"#05070b",x,170,7,7);R(g,l[0],x+1,171,5,5);FONT.draw(g,l[1],x+9,170,"#aab5c2");});
  UI.button(g,"CLEAR",BTN.clear[0],BTN.clear[1],BTN.clear[2],BTN.clear[3],false);UI.button(g,"CLOSE",BTN.close[0],BTN.close[1],BTN.close[2],BTN.close[3],true);
}
/* ---- update ---- */
function e1MenuCfg(){return {title:"EPISODE 1",status:["EP1: ORDER NO. 3",["LADDER X"+ladders+"   LV "+rpg.lvl,"#9cf2ff"],["BLOOD "+Math.round(sam.blood)+"%  STAM "+Math.round(sam.stam)+"%","#c6d4e2"]],
  controls:[["WASD","MOVE"],["X/C","SCAN"],["E","GRAB"],["SHIFT","BREATH"],["J","JOG"],["L","LADDER"],["M","MAP"],["P/ESC","MENU"]]};}
E1.update=function(dt){
  if(fin)return;
  if(CUFF.isOpen()){var ca=CUFF.update();if(ca==="map"){mapOpen=true;SND.sel();}return;}
  if(IN.ed.menu||(IN.ed.skip&&!mapOpen)){if(mapOpen){mapOpen=false;saveRoute();}CUFF.show(e1MenuCfg());IN.ed.grab=0;return;}
  if(IN.ed.map){mapOpen=!mapOpen;SND.sel();saveRoute();IN.ed.grab=0;}
  if(mapOpen){if(IN.ed.style)MAPSTYLE.toggle();if(IN.ed.skip||IN.ed.grab){mapOpen=false;saveRoute();SND.sel();return;}IN.taps.forEach(function(t){E1.tapMap(t.x,t.y);});return;}
  st.time+=dt;
  if(deliver>0){deliver-=dt;if(deliver<=0)fin=true;return;}
  if(fade.t>0){fade.t-=dt;if(fade.t<=0&&fade.respawn){fade.respawn=false;respawn();}}
  if(sam.scanCd>0)sam.scanCd-=dt;if(sam.flash>0)sam.flash-=dt;if(routeGlow>0)routeGlow-=dt;if(sam.jogLock>0)sam.jogLock-=dt;
  if(IN.ed.scan)doScan();
  if(IN.ed.jog){jog=!jog;SND.sel();say("SAM",jog?"Jogging. Faster on open ground, but it burns stamina, more on slopes.":"Walking. Steady and quiet.",2.4);}
  var ax=IN.axis(),tx0=Math.floor(sam.x),ty0=Math.floor(sam.y),tt=tileAt(tx0,ty0),slope=tt===X.SLOPE||tt===T.ROCK;
  if(sam.lock>0)sam.lock-=dt;
  var wantHold=!!IN.held.breath&&sam.stam>0&&sam.lock<=0&&fade.t<=0;
  var moving=sam.stun<=0&&fade.t<=0&&!!(ax.x||ax.y),jogging=jog&&sam.jogLock<=0&&moving&&!wantHold;
  var drain=0;if(wantHold)drain+=14;if(jogging)drain+=7*(slope?2.3:1)*Math.max(0.5,1-(rpg.bal-10)*0.04);
  if(drain>0){sam.stam-=drain*dt;sam.regen=0.35;}else{sam.regen-=dt;if(sam.regen<=0)sam.stam=Math.min(rpg.end,sam.stam+20*dt);}
  if(sam.stam<=0){sam.stam=0;if(wantHold){sam.lock=1.0;SND.gasp();say("SAM","*gasp* Out of air!",1.4);}if(jogging){sam.jogLock=2;say("SAM","Too winded to jog. Walk it off.",2);}wantHold=false;jogging=false;}
  sam.holdingBreath=wantHold;sam.jogging=jogging;var silent=wantHold;
  if(moving){var wx=ax.x+ax.y,wy=ax.y-ax.x,l=Math.hypot(wx,wy);wx/=l;wy/=l;
    var sp=jogging?4.3:2.6;if(72/rpg.carry>0.7)sp*=0.88;if(tt===T.WATER)sp*=0.62;if(tt===T.TAR){sp*=0.5;sam.blood-=4*dt;}if(slope)sp*=0.85;if(silent)sp*=0.6;
    var nx=sam.x+wx*sp*dt,ny=sam.y+wy*sp*dt;if(!blocked(nx,sam.y))sam.x=nx;if(!blocked(sam.x,ny))sam.y=ny;
    if(ax.x)sam.face=ax.x>0?1:-1;sam.anim+=dt*(silent?4:jogging?13:8);}
  else if(sam.stun>0)sam.stun-=dt;
  sam.moving=moving;
  var s=sam.x+sam.y;if(s>33&&check.x+check.y<33)check={x:sam.x,y:sam.y};if(s>59&&check.x+check.y<59)check={x:sam.x,y:sam.y};
  prompt=null;var ns=nearSite(2.1),td=Math.hypot(TERM.x-sam.x,TERM.y-sam.y);
  if(ns)prompt={x:ns.cx,y:ns.cy,t:ladders>0?"GRAB: LADDER x"+ladders:"NO LADDERS LEFT",kind:"ladder",site:ns};
  if(td<2.8)prompt={x:TERM.x,y:TERM.y-0.6,t:"SELECT: ENTER",kind:"select"};
  if(IN.ed.grab&&sam.stun<=0&&prompt){if(prompt.kind==="ladder")placeLadder(prompt.site);else if(prompt.kind==="select"){deliverNow();return;}}
  if(IN.ed.ladder){var ls=nearSite(2.6);if(ls)placeLadder(ls);else say("SAM","Ladders go on ledges and deep streams.",2);}
  if(pulse){pulse.prev=pulse.r;pulse.r+=dt*9;bts.forEach(function(b){var d=Math.hypot(b.x-sam.x,b.y-sam.y);if(d<=pulse.r&&d>pulse.prev-0.1)b.rev=5;});
    TARS.forEach(function(p){if(Math.hypot(p[0]-sam.x,p[1]-sam.y)<=pulse.r+2)tarT=6;});if(pulse.r>11)pulse=null;}
  if(tarT>0)tarT-=dt;
  var nearest=99,chasing=false;
  bts.forEach(function(b){
    var d=Math.hypot(b.x-sam.x,b.y-sam.y);nearest=Math.min(nearest,d);if(b.rev>0)b.rev-=dt;
    var hear=silent?0:HEAR,canHear=hear>0&&d<hear&&sam.stun<=0&&fade.t<=0;
    if(b.state==="patrol"){b.wt-=dt;if(b.wt<=0){b.wt=2+Math.random()*2;b.tx=b.hx+(Math.random()*2-1)*b.r;b.ty=b.hy+(Math.random()*2-1)*b.r;}
      var dx=b.tx-b.x,dy=b.ty-b.y,l2=Math.hypot(dx,dy);if(l2>0.1){b.x+=dx/l2*0.6*dt;b.y+=dy/l2*0.6*dt;}
      if(canHear){b.state="chase";b.lose=0;b.heard++;SND.alert();SND.rumble(0.9);if(!st.said.bt){st.said.bt=1;say("SAM","It heard me! Hold BREATH and keep still. BB, stay with me.",4);}}}
    else if(b.state==="chase"){chasing=true;var cx=sam.x-b.x,cy=sam.y-b.y,cl=Math.hypot(cx,cy);if(cx)b.face=cx>0?1:-1;
      if(silent){b.lose+=dt;if(cl>1.2){b.x+=cx/cl*0.5*dt;b.y+=cy/cl*0.5*dt;}if(b.lose>0.9){b.state="patrol";b.lose=0;}}
      else{b.lose=0;if(cl>0.01){b.x+=cx/cl*2.0*dt;b.y+=cy/cl*2.0*dt;}if(d>9)b.state="patrol";}}
    else{b.cool-=dt;var hx=b.hx-b.x,hy=b.hy-b.y,hl=Math.hypot(hx,hy);if(hl>0.1){b.x+=hx/hl*1.4*dt;b.y+=hy/hl*1.4*dt;}if(b.cool<=0)b.state="patrol";}
    if(d<0.5&&b.state!=="retreat"&&fade.t<=0&&sam.stun<=0){sam.blood-=silent?12:22;sam.stun=0.9;b.grabbed=true;b.state="retreat";b.cool=2.6;st.grabs++;bb=Math.min(100,bb+40);SND.stomp();
      var kx=sam.x-b.x,ky=sam.y-b.y,kl=Math.hypot(kx,ky)||1,px=sam.x+kx/kl*1.2,py=sam.y+ky/kl*1.2;if(!blocked(px,py)){sam.x=px;sam.y=py;}say("SAM","Tar grabbed me! Walk AROUND them.",3);}
    if(!b.enc&&d<5){b.enc=true;b.grabbed=false;}
    if(b.enc&&d>7){b.enc=false;if(!b.grabbed&&b.heard===0)st.evaded++;b.grabbed=false;}
  });
  bb=Math.max(0,Math.min(100,bb+(chasing?30:silent?-18:nearest<5?4:-10)*dt));
  st.heart-=dt;
  if(silent){if(st.heart<=0){st.heart=1.1;SND.heart(0.18);}SND.setMood("calm");}
  else if(nearest<7){st.tick-=dt;if(st.tick<=0){st.tick=0.12+nearest*0.04;SND.tick();}if(st.heart<=0){st.heart=0.4+nearest*0.1;SND.heart(Math.max(0.3,1-nearest/9));}SND.setMood("tense");}
  else SND.setMood("calm");
  sam.odra=silent?0:(nearest<7?1:0);
  if(sam.blood<=0&&fade.t<=0){fade={t:1.6,respawn:true};SND.boom();sam.blood=0;}
  else if(sam.blood<100&&!chasing)sam.blood=Math.min(100,sam.blood+0.5*dt);
  if(!st.said.ledge&&s>=22&&!grpDone("ledge")){st.said.ledge=1;say("SAM","Sheer ledge. Too steep with her on my back. Time for a LADDER.",4);}
  if(!st.said.stream&&s>=48&&!grpDone("stream")){st.said.stream=1;say("SAM","Stream's running deep. One more LADDER to bridge it.",4);}
  if(!st.said.slope&&s>=63){st.said.slope=1;say("SAM","Uphill to the incinerator. Jogging here will drain me fast.",3.5);}
  if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
  cam.x+=(sam.x-cam.x)*Math.min(1,dt*6);cam.y+=(sam.y-cam.y)*Math.min(1,dt*6);
  if(lastJog!==jog){lastJog=jog;var jb=document.getElementById("b-jog");if(jb){jb.classList.toggle("lit",jog);jb.textContent=jog?"JOG ON":"JOG";}}
};
function ellipsePts(g,k,cx,cy,rx,ry,dashed){var n=Math.max(24,Math.round((rx+ry)*3));for(var i=0;i<n;i++){if(dashed&&(i&2))continue;var a=i/n*Math.PI*2;g.fillStyle=k;g.fillRect(Math.round(cx+Math.cos(a)*rx),Math.round(cy+Math.sin(a)*ry),1,1);}}
function shadow(g,x,y,rx){g.fillStyle="#07090e";for(var i=-rx;i<=rx;i++){var h=Math.round(2*Math.sqrt(Math.max(0,1-i*i/(rx*rx))));g.fillRect(x+i,y-h+1,1,h+1);}}
function hud(g,silent,now){
  UI.box(g,4,4,108,30);
  FONT.draw(g,"BLOOD",10,9,"#ff9a8a","#05070b");UI.bar(g,58,9,48,6,sam.blood/100,"#c75a3a","#5a2420");
  FONT.draw(g,"STAMINA",10,21,silent?"#9cf2ff":"#d6e0a0","#05070b");UI.bar(g,58,21,48,6,sam.stam/rpg.end,silent?"#28b8e0":sam.jogging?"#d6b247":"#7d8c4f",silent?"#17607c":"#3f4e2c");
  UI.box(g,176,4,76,30);var hi=bb>60,blink=((now*6)|0)%2;
  if(sam.odra){for(var a=0;a<16;a++){var an=a/16*Math.PI*2;g.fillStyle="#9cf2ff";g.fillRect(Math.round(188+Math.cos(an)*9),Math.round(19+Math.sin(an)*9),1,1);}}
  g.globalAlpha=BBL.on()?1:0.3;g.drawImage(SPR.podAmber,182,13,12,11);g.globalAlpha=1;if(hi&&blink&&BBL.on()){R(g,"#c75a3a",186,17,4,3);}
  FONT.draw(g,"BB",199,8,"#ffc070","#05070b");FONT.draw(g,"LV"+rpg.lvl,223,8,"#9cf2ff","#05070b");
  if(BBL.on())FONT.draw(g,hi?"STRESS":bb>25?"UNEASY":"CALM",199,20,hi?(blink?"#c75a3a":"#ffc070"):"#c9e6a0","#05070b");else FONT.draw(g,"NO LINK",199,20,"#566273","#05070b");
  if(silent){UI.box(g,116,4,56,16,"#0d3a52");FONT.draw(g,"SILENT",122,8,blink?"#9cf2ff":"#ffffff","#05070b");}
  else{UI.box(g,116,4,56,16,jog?"#3a3010":"#131a26");FONT.draw(g,jog?(sam.jogLock>0?"WINDED":"JOG"):"WALK",jog&&sam.jogLock<=0?132:128,8,jog?"#d6b247":"#aab5c2","#05070b");}
  UI.box(g,4,192,248,28);
  FONT.draw(g,"EP1: ORDER NO. 3",11,197,"#9cf2ff","#05070b");FONT.draw(g,"LADDER X"+ladders,190,197,ladders?"#9cf2ff":"#78838f","#05070b");
  var s=sam.x+sam.y,obj=!grpDone("ledge")&&s<30?"LEDGE AHEAD: USE A LADDER":s<50?"SLIP PAST THE BTS QUIETLY":!grpDone("stream")&&s<56?"STREAM: BRIDGE WITH LADDER":"REACH THE INCINERATOR";
  FONT.draw(g,obj,11,208,"#d6b247","#05070b");FONT.draw(g,"72/"+rpg.carry+"KG",186,208,"#e8eef4","#05070b");
  R(g,"#27b4e0",8,218,240,1);
}
E1.draw=function(g){
  if(CUFF.isOpen()){CUFF.draw(g);return;}
  if(mapOpen){drawMap(g);return;}
  var c=iso(cam.x,cam.y),ox=Math.round(128-c[0]),oy=Math.round(112-c[1]),now=performance.now()/1000,wf=Math.floor(now*2.5)%3,tf=Math.floor(now*1.5)%2,silent=sam.holdingBreath;
  g.drawImage(SPR.voidbg,0,0);
  function P(x,y){var s=iso(x,y);return [Math.round(s[0]+ox),Math.round(s[1]+oy)];}
  var ents=[];
  ents.push({k:Math.floor(INCP.x)-1+Math.floor(INCP.y)-1+0.5,d:9,f:function(){var p=P(INCP.x,INCP.y);g.drawImage(SPR.incin,p[0]-48,p[1]-102);
    var dp=SPR.incinDoor;if(((now*8)|0)%3)R(g,"#e08a3a",p[0]-48+dp[0]+4,p[1]-102+dp[1]+10,10,8);R(g,"#ffc070",p[0]-48+dp[0]+6,p[1]-102+dp[1]+13,5,4);
    for(var q=0;q<5;q++){R(g,"#566273",p[0]+8+Math.round(Math.sin(now+q)*3),p[1]-106-((now*12+q*8)%36),2,2);}}});
  ents.push({k:Math.floor(TERM.x)+Math.floor(TERM.y)+0.5,d:5,f:function(){var p=P(TERM.x,TERM.y),pr=1.1+0.15*Math.sin(now*4);
    ellipsePts(g,"#d6b247",p[0],p[1],pr*22.6,pr*11.3);ellipsePts(g,"#86691f",p[0],p[1],(pr-0.35)*22.6,(pr-0.35)*11.3,true);g.drawImage(SPR.terminal,p[0]-12,p[1]-30);
    var bob=Math.round(Math.sin(now*6)*2);FONT.draw(g,"\u25BC",p[0]-3,p[1]-44+bob,"#d6b247","#05070b");}});
  SITES.forEach(function(s){var on=placed.indexOf(s.id)>=0;
    if(on){ents.push({k:s.s0+1.5,d:1,f:function(){var a=P(s.ax+0.1,s.ay+0.1),b=P(s.ax+1.45,s.ay+1.45),top=s.grp==="ledge"?a[1]-18:a[1]-2,x=a[0];
      if(s.grp!=="ledge"){g.fillStyle="#05070b";g.fillRect(x-6,top+2,13,b[1]-top);}
      for(var y=top;y<=b[1];y++){g.fillStyle="#05070b";g.fillRect(x-6,y,1,1);g.fillRect(x+6,y,1,1);g.fillStyle="#aab5c2";g.fillRect(x-5,y,1,1);g.fillRect(x+5,y,1,1);if((y-top)%4===0){g.fillStyle="#7b8797";g.fillRect(x-4,y,9,1);}}
      R(g,"#9cf2ff",x-6,top-1,2,2);R(g,"#9cf2ff",x+5,top-1,2,2);}});}
    else if(!grpDone(s.grp)){ents.push({k:s.s0-1+0.5,d:2,f:function(){var p=P(s.ax-0.15,s.ay-0.15);g.fillStyle="#1b212c";g.fillRect(p[0]-1,p[1]-8,3,9);g.fillStyle=((now*3)|0)%2?"#9cf2ff":"#17607c";g.fillRect(p[0]-2,p[1]-11,5,3);}});}});
  bts.forEach(function(b){ents.push({k:Math.floor(b.x)+Math.floor(b.y)+0.5,d:b.x+b.y,f:function(){
    var p=P(b.x,b.y),dd=Math.hypot(b.x-sam.x,b.y-sam.y),bob=Math.round(Math.sin(now*2+b.i)*2),fr=Math.floor(now*2+b.i)%2,vis=b.rev>0,near=dd<3.2;
    if(vis||near){g.globalAlpha=near&&!vis?0.55+0.25*Math.sin(now*9):1;shadow(g,p[0],p[1]+2,9);var spr=vis?SPR.btCyan[fr]:SPR.bt[fr];
      g.save();if(b.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(spr,-10,p[1]-34+bob);}else g.drawImage(spr,p[0]-10,p[1]-34+bob);g.restore();g.globalAlpha=1;
      if(vis&&!silent)ellipsePts(g,"#17607c",p[0],p[1],HEAR*22.6,HEAR*11.3,true);
      if(b.state==="chase")FONT.draw(g,"!",p[0]-2,p[1]-44+bob,"#c75a3a","#05070b");else if(silent&&dd<5)FONT.draw(g,"?",p[0]-2,p[1]-44+bob,"#78838f","#05070b");}
    else{g.fillStyle="#10141c";for(var i=0;i<5;i++)g.fillRect(p[0]+Math.round(Math.sin(now*1.7+i*1.3)*7),p[1]-Math.round(8+Math.abs(Math.sin(now+i))*12),1,1);}}});});
  ents.push({k:Math.floor(sam.x)+Math.floor(sam.y)+0.5,d:sam.x+sam.y+0.01,f:function(){
    var p=P(sam.x,sam.y),fr=sam.moving?Math.floor(sam.anim)%4:0,bob=sam.moving&&(fr&1)?-1:0;shadow(g,p[0],p[1]+2,7);
    if(silent)ellipsePts(g,"#28b8e0",p[0],p[1],13,7,true);
    g.drawImage(SPR.bodyMini,p[0]-sam.face*7-3,p[1]-27+bob);
    g.save();if(sam.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(SPR.sam[fr],-8,p[1]-25+bob);}else g.drawImage(SPR.sam[fr],p[0]-8,p[1]-25+bob);g.restore();
    var sx=p[0]+sam.face*5-1,sy=p[1]-17+bob;if(sam.odra){g.fillStyle=((now*14)|0)%2?"#c75a3a":"#9cf2ff";g.fillRect(sx+3*sam.face-1,sy-1,3,3);}else{g.fillStyle="#9cf2ff";g.fillRect(sx+3*sam.face,sy,1,1);}
    if(sam.jogging&&((now*10)|0)%2){g.fillStyle="#566273";g.fillRect(p[0]-sam.face*8,p[1],2,1);g.fillRect(p[0]-sam.face*11,p[1]-1,1,1);}
    if(silent){var bx=p[0]-21,by=p[1]-54;UI.box(g,bx,by,42,13,"#0d3a52");FONT.draw(g,"SILENT",bx+4,by+3,"#9cf2ff","#05070b");}
    if(sam.stun>0)FONT.draw(g,"!",p[0]-2,p[1]-38,"#c75a3a","#05070b");}});
  ents.sort(function(a,b){return a.k-b.k||a.d-b.d;});var ei=0;
  for(var d=0;d<=2*(N-1);d++){
    for(var x=Math.max(0,d-N+1);x<=Math.min(N-1,d);x++){var y=d-x,sx=(x-y)*16+ox,sy=(x+y)*8+oy;
      if(sx<-24||sx>W+24||sy<-90||sy>Hh+60)continue;
      var t=M[y][x],hv=h2(x,y),img;
      if(t===T.CLIFF){var tall=true;g.drawImage(SPR.cliffTall,sx-16,sy-38);continue;}
      if(t===X.LEDGE&&!lad[y*N+x]){g.drawImage(SPR.cliff,sx-16,sy-24);continue;}
      if(t===T.BUILD){img=SPR.wallFor(x,y,CITY);g.drawImage(img,sx-16,sy-8-(img.height-16));continue;}
      var GX=window.CR1GFX;
      if(GX&&GX.paintKind){GX.paintKind(g,t===X.DEEP?"deep":t===T.TAR?"tar":(t===T.ROCK||t===X.SLOPE||t===X.LEDGE)?"rock":t===T.PATH?"path":(t===T.CONC||t===X.INC)?"scree":"grass",x,y,sx,sy);}
      else{if(t===X.DEEP)img=deep[wf];else if(t===T.TAR)img=SPR.tar[tf];else if(t===T.ROCK||t===X.SLOPE||t===X.LEDGE)img=SPR.rock[hv>0.5?1:0];
      else if(t===T.PATH)img=SPR.path;else if(t===T.CONC||t===X.INC)img=SPR.conc[(x+y)%5===0?1:0];else img=SPR.grass[Math.floor(hv*3)%3];
      g.drawImage(img,sx-16,sy-8);}
      if(t===T.GRASS&&hv>0.85)g.drawImage(SPR.puddle,sx-16,sy-8);
      if(t===T.TAR&&tarT>0)g.drawImage(SPR.pingTile,sx-16,sy-8);}
    while(ei<ents.length&&ents[ei].k<d+1){ents[ei].f();ei++;}}
  while(ei<ents.length){ents[ei].f();ei++;}
  /* planned route: faint always, bright glowing path + beacons after SCAN */
  if(route.length){var glow=routeGlow>0;
    for(var i=0;i<route.length;i++){var A=i===0?{x:sam.x,y:sam.y}:route[i-1],B=route[i],L=Math.hypot(B.x-A.x,B.y-A.y),n=Math.ceil(L/0.3);
      if(i===0&&!glow)continue;
      for(var j=0;j<n;j++){var f=j/n,q=P(A.x+(B.x-A.x)*f,A.y+(B.y-A.y)*f);if(glow){g.fillStyle=((j+((now*12)|0))%4<2)?"#9cf2ff":"#28b8e0";g.fillRect(q[0]-1,q[1],2,1);}else if(j%2===0){g.fillStyle="#17607c";g.fillRect(q[0],q[1],1,1);}}}
    route.forEach(function(p,i){var q=P(p.x,p.y),h=glow?26:6;g.fillStyle=glow?"#9cf2ff":"#17607c";g.fillRect(q[0],q[1]-h,1,h);ellipsePts(g,glow?"#9cf2ff":"#17607c",q[0],q[1],6,3);if(glow)FONT.draw(g,String(i+1),q[0]+3,q[1]-h-2,"#9cf2ff","#05070b");});}
  if(pulse){var sp=P(sam.x,sam.y);ellipsePts(g,"#9cf2ff",sp[0],sp[1],pulse.r*22.6,pulse.r*11.3);ellipsePts(g,"#28b8e0",sp[0],sp[1],pulse.r*22.6-3,pulse.r*11.3-1.5,true);}
  var tp=P(TERM.x,TERM.y);if(tp[0]<8||tp[0]>W-8||tp[1]<44||tp[1]>Hh-40){var exx=Math.max(8,Math.min(W-8,tp[0])),eyy=Math.max(44,Math.min(Hh-44,tp[1]));R(g,"#05070b",exx-3,eyy-3,7,7);R(g,((now*3)|0)%2?"#d6b247":"#ffffff",exx-2,eyy-2,5,5);}
  g.fillStyle="#8fa6b8";rain.forEach(function(r){r.y+=r.s*0.016;r.x-=r.s*0.006;if(r.y>Hh+6){r.y=-6;r.x=(r.x*7+now*50)%(W+60);}if(r.x<-6)r.x+=W+12;g.fillRect(Math.round(r.x),Math.round(r.y),1,3);});
  g.drawImage(SPR.vig,0,0);if(silent)g.drawImage(SPR.vig,0,0);
  if(prompt){var pp=P(prompt.x,prompt.y),w=prompt.t.length*6+8,bx=Math.max(2,Math.min(W-w-2,pp[0]-w/2)),by=Math.max(38,pp[1]-52);UI.box(g,bx,by,w,16);FONT.draw(g,prompt.t,bx+4,by+4,"#9cf2ff");}
  hud(g,silent,now);
  if(sam.scanCd>0)UI.bar(g,176,36,76,3,1-sam.scanCd/1.8,"#28b8e0","#17607c");
  if(toasts.length&&deliver<=0){var ts=toasts[0];UI.dialog(g,ts.who,ts.text,999,false,136,54);}
  if(deliver>0){UI.fade(g,Math.min(1,(1.8-deliver)*0.8));FONT.center(g,"ENTERING THE INCINERATOR",104,"#e08a3a","#05070b");}
  if(fade.t>0){UI.fade(g,Math.min(1,(1.6-fade.t)*1.8));}
};
})();
