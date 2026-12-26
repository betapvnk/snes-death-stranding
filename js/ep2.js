/* Episode 2: Amelie - open-world Eastern Region.
   160x128 tiles in 16x16 chunks. Terrain = seeded value-noise + authored region shapes (rivers, lake, mountains, forest,
   BT zones, MULE territory); authored details are short per-chunk lists. Only chunks around Sam are generated; flat ground
   is baked into chunk canvases kept in a small LRU cache. Original 16-bit designs, dialogue in our own words. */
(function(){
'use strict';
var H=SPR.helpers,cv=H.cv,R=H.R,Px=H.Px,poly=H.poly,line=H.line;
var W=160,HH=128,CW=10,CHN=8,CACHE=12;
var T={G:0,RK:1,SH:2,DP:3,MT:4,FO:5,TR:6,TG:7,PA:8,CO:9,BU:10,TA:11,SEA:12,CR:13,GAP:14,LAD:15,SA:16,GZ:17,CL:18};
var SOLID=[];[T.DP,T.MT,T.TR,T.BU,T.SEA,T.GAP,T.GZ,T.CL].forEach(function(t){SOLID[t]=1;});
var SPD=[];SPD[T.SH]=0.6;SPD[T.RK]=0.85;SPD[T.TA]=0.55;SPD[T.TG]=0.85;SPD[T.FO]=0.9;SPD[T.CR]=0.9;SPD[T.SA]=0.9;
var MCOL=["#3f4e2c","#566273","#27b4e0","#17607c","#8e9aa8","#2c3622","#24301c","#5d6d3b","#8e6a4c","#aab5c2","#e8eef4","#3a1c2e","#0d3a52","#262e3b","#05070b","#d6b247","#6a5a44","#10141c","#7b8797"];
/* v32: Central Region 1 dark chiral topographic palette for the map style toggle */
var CCOL=["#4e6040","#68665c","#4f86b0","#2a5680","#8a8a80","#44502f","#3a4630","#56683f","#8a7448","#9aa0a8","#c8ccd0","#3a2c40","#2f5d86","#4a4f58","#101218","#d6b247","#8a7448","#1a1c24","#6a6f78"];
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
var SK="dsd16_ep2_v1";
/* v28: shared global progression flag - new porter gear (Speed Skeleton, PCC, RPG gear, Chiralium items) unlocks at Waystation West of Capital Knot */
function wsUnlocked(){try{var v=localStorage.getItem("ds_waystation_unlocked");if(v==="true"||v==="1")return true;}catch(e){}return false;}
function syncWSGear(){try{var e2=JSON.parse(localStorage.getItem("dsd16_ep2_v1")||"null");if(e2&&((e2.disc&&e2.disc.WS)||(e2.done&&e2.done.O4))&&localStorage.getItem("ds_waystation_unlocked")!=="true")localStorage.setItem("ds_waystation_unlocked","true");}catch(e){}}
function unlockWSGear(){if(wsUnlocked())return false;try{localStorage.setItem("ds_waystation_unlocked","true");}catch(e){}if(SND.levelup)SND.levelup();gearBanner={t:4.2};return true;}
function h2(x,y){return MAP.h2(x,y);}
function vn(x,y,s,sd){var fx=x/s,fy=y/s,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);var ox=sd*131,oy=-sd*71;
  var a=h2(ix+ox,iy+oy),b=h2(ix+1+ox,iy+oy),c=h2(ix+ox,iy+1+oy),d=h2(ix+1+ox,iy+1+oy);return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty;}
function segD(px,py,ax,ay,bx,by){var dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=t<0?0:t>1?1:t;var qx=ax+dx*t-px,qy=ay+dy*t-py;return Math.sqrt(qx*qx+qy*qy);}
function polyD(px,py,pts){var m=1e9;for(var i=1;i<pts.length;i++){var d=segD(px,py,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]);if(d<m)m=d;}return m;}
/* ---------------- world data (tile coords from the Eastern Region layout spec) ---------------- */
var LMK=[
 {k:"CK",n:"CAPITAL KNOT CITY",s:"CAPITAL KNOT",x:140,y:62,h:2,pad:3,term:[139,66],kind:"city",sub:"KNOT CITY - EAST COAST",pri:3},
 {k:"IW",n:"BRIDGES ISOLATION WARD",s:"ISO WARD",x:143,y:52,h:1,pad:1,kind:"ward",sub:"CAPITAL KNOT DISTRICT",pri:1},
 {k:"WS",n:"WAYSTATION WEST OF CAPITAL KNOT",s:"WAYSTATION",x:112,y:34,h:1,pad:2,term:[111,36],kind:"way",sub:"BRIDGES FACILITY",pri:3},
 {k:"P6",n:"POSTBOX SITE",s:"POSTBOX",x:119,y:27,h:-1,kind:"sign",sub:"CONSTRUCTION POINT",pri:0},
 {k:"M1",n:"MULE CAMP",s:"MULE CAMP A",x:78,y:48,h:-1,kind:"camp",r:8,sub:"MULE TERRITORY - STAY LOW",pri:2},
 {k:"LF",n:"LUDENS FAN - PREPPER SHELTER",s:"LUDENS FAN",x:84,y:57,h:1,pad:2,term:[83,59],kind:"prep",col:"#17607c",sub:"PREPPER SHELTER",pri:1},
 {k:"DC",n:"DISTRIBUTION CENTER W. OF CAPITAL KNOT",s:"DISTRO CENTER",x:76,y:70,h:1,pad:3,term:[75,73],kind:"distro",sub:"BRIDGES FACILITY",pri:3},
 {k:"B10",n:"BRIDGE SITE",s:"BRIDGE SITE",x:69,y:64,h:-1,kind:"sign",sub:"CONSTRUCTION POINT",pri:0},
 {k:"CR",n:"CENTRAL KNOT CRATER",s:"CRATER",x:66,y:70,h:-1,kind:"crater",r:6,sub:"WHAT THE VOIDOUT LEFT",pri:1},
 {k:"WF",n:"WIND FARM",s:"WIND FARM",x:52,y:34,h:1,pad:2,term:[51,36],kind:"wind",sub:"POWER FACILITY - BT FOREST",pri:2},
 {k:"M2",n:"MULE CAMP",s:"MULE CAMP B",x:60,y:76,h:-1,kind:"camp",r:7,sub:"MULE TERRITORY - STAY LOW",pri:2},
 {k:"MU",n:"MUSICIAN - PREPPER SHELTER",s:"MUSICIAN",x:40,y:78,h:1,pad:2,term:[39,80],kind:"prep",col:"#86691f",sub:"PREPPER SHELTER",pri:1},
 {k:"IN",n:"INCINERATOR W. OF CAPITAL KNOT",s:"INCINERATOR",x:112,y:84,h:1,pad:2,term:[111,86],kind:"incin",sub:"BRIDGES FACILITY",pri:1},
 {k:"PK",n:"PORT KNOT CITY",s:"PORT KNOT",x:14,y:106,h:2,pad:3,term:[13,109],kind:"port",sub:"KNOT CITY - WEST SHORE",pri:3},
 {k:"HB",n:"PORT KNOT HARBOR",s:"HARBOR",x:8,y:114,h:-1,kind:"harbor",sub:"GROUND ZERO SHORE",pri:1}];
var LM={};LMK.forEach(function(L){LM[L.k]=L;});
var EXS=[[47,30],[57,31],[48,39],[79,45],[80,45],[76,46],[76,47],[58,73],[58,74],[62,73],[63,73]]; /* turbines + MULE containers (solid) */
var MTS=[[110,52,7,9,0.36],[86,20,20,12,0.58],[42,60,13,15,0.5],[25,92,12,12,0.4],[113,82,9,9,0.66],[95,121,45,7,0.5],[18,28,12,16,0.55]];
var RIV=[[[[96,24],[86,40],[82,52],[74,62],[62,66],[50,74],[44,80]],2.0,0.9],[[[132,44],[122,40],[112,40],[102,35],[95,27]],1.3,0],
         [[[132,70],[120,64],[106,72],[96,84],[92,98]],1.3,0],[[[34,72],[38,77],[41,80]],1.0,0]];
var ROUTES=[[[139,66],[128,56],[118,44],[114,38],[111,37]],[[111,37],[96,38],[84,46],[72,54],[66,62],[75,73]],[[75,73],[68,66],[60,50],[54,40],[51,37]],
  [[75,73],[66,78],[56,82],[46,86],[36,92],[26,94],[18,100],[13,110]],[[75,73],[92,66],[110,64],[126,60],[139,66]],[[139,66],[130,70],[120,78],[111,87]],[[83,59],[80,52]],[[39,80],[44,85]]];
var ZONES=[{x:118,y:43,r:6,n:4},{x:66,y:60,r:5,n:4},{x:54,y:41,r:7,n:5},{x:110,y:79,r:5,n:3},{x:26,y:93,r:7,n:6}];
var CAMPS=[{k:"M1",x:78,y:48,r:8,rads:[3,5,6.5]},{k:"M2",x:60,y:76,r:7,rads:[3,4.5,6,6.5]}];
var GAPS=[{id:"gC",x0:120,x1:127,y0:50,y1:51,ax:123.5,ay:51,hor:1},{id:"gB",x0:53,x1:61,y0:45,y1:46,ax:57.5,ay:46,hor:1},{id:"gA",x0:30,x1:31,y0:88,y1:98,ax:31,ay:93.5,hor:0}];
var ORD={O4:{no:4,name:"SMART DRUGS",kg:12,to:"WS",next:["O5"]},O5:{no:5,name:"RARE METALS",kg:18,to:"DC",next:["O14","O9"]},
         O9:{no:9,name:"POWER UNIT",kg:15,to:"WF",next:[],side:1},O14:{no:14,name:"CHIRAL RELAY KIT",kg:10,to:"PK",next:[],last:1}};
/* authored per-chunk details: short lists [kind,x,y,extra] bucketed by chunk index */
var CHD={};function addD(k,x,y,e){var ci=(Math.floor(y)>>4)*CW+(Math.floor(x)>>4);(CHD[ci]=CHD[ci]||[]).push([k,x,y,e]);}
CAMPS.forEach(function(c){for(var i=0;i<10;i++){var a=i/10*Math.PI*2+0.3;addD("pole",c.x+0.5+Math.cos(a)*(c.r+0.4),c.y+0.5+Math.sin(a)*(c.r+0.4),i);}addD("tent",c.x+1.6,c.y-1.2,0);addD("flag",c.x+0.5,c.y+0.5,0);});
[[47,30],[57,31],[48,39]].forEach(function(t,i){addD("turbine",t[0]+0.5,t[1]+0.5,i);});
[[79,45],[80,45],[76,46],[76,47],[58,73],[58,74],[62,73],[63,73]].forEach(function(t,i){addD("box",t[0],t[1],i);});
addD("sign",119.5,27.5,"POSTBOX");addD("sign",69.5,64.5,"BRIDGE");addD("crane",9.5,111.5,0);addD("boat",5.5,117.5,0);addD("spire",66.5,70.5,0);addD("trike",72.6,72.4,0);
var ladSet={};
/* ---------------- terrain generator ---------------- */
function gen(x,y){
  var i,L,G;
  for(i=0;i<LMK.length;i++){L=LMK[i];if(L.h<0)continue;var dx=Math.abs(x-L.x),dy=Math.abs(y-L.y);if(dx<=L.h&&dy<=L.h)return T.BU;if(dx<=L.h+L.pad&&dy<=L.h+L.pad)return T.CO;}
  for(i=0;i<EXS.length;i++)if(EXS[i][0]===x&&EXS[i][1]===y)return T.BU;
  if(x>=3&&x<=10&&y>=113&&y<=115)return T.CO;
  for(i=0;i<GAPS.length;i++){G=GAPS[i];if(x>=G.x0&&x<=G.x1&&y>=G.y0&&y<=G.y1){if(ladSet[G.id]&&(G.hor?Math.abs(x+0.5-G.ax)<=1.5:Math.abs(y+0.5-G.ay)<=1.5))return T.LAD;return T.GAP;}}
  var cx=x+0.5,cy=y+0.5,n=vn(x,y,7,1),n2=vn(x,y,3,2),hr=h2(x*3+1,y*5+2);
  var coast=146+Math.floor(vn(0,y,6,3)*3);if(x>=coast)return T.SEA;if(x>=coast-1)return T.SA;
  if(y>56){var gz=7+(y-56)*0.03+vn(0,y,6,4)*3;if(x<gz)return T.GZ;if(x<gz+1.2)return T.SA;}
  var t=T.G;
  if(x<3||y<3||y>=HH-3||(x<6&&y<=56))t=T.MT;
  else{
    for(i=0;i<MTS.length;i++){var M=MTS[i],ex=(cx-M[0])/M[2],ey=(cy-M[1])/M[3],e=ex*ex+ey*ey+(n-0.5)*0.5;
      if(e<1){var th=M[4]-(1-e)*0.22;t=n2>th?(n2>th+0.1?T.MT:T.CL):T.RK;}}
    if(t===T.G){var fx=(cx-52)/12,fy=(cy-38)/10;if(fx*fx+fy*fy<1||vn(x,y,6,9)>0.74){t=h2(x,y+7)<0.2?T.TR:T.FO;}}
    var dc=Math.hypot(cx-66.5,cy-70.5);if(dc<2.2)t=T.TA;else if(dc<5)t=T.CR;else if(dc<6.2&&t!==T.MT)t=T.RK;
    for(i=0;i<RIV.length;i++){var rd=polyD(cx,cy,RIV[i][0]);if(rd<RIV[i][2])t=T.DP;else if(rd<RIV[i][1]&&t!==T.DP)t=T.SH;}
    var lx=(cx-42)/5.5,ly=(cy-82)/3.8,le=lx*lx+ly*ly;if(le<0.6)t=T.DP;else if(le<1)t=T.SH;
    if(t===T.G&&vn(x,y,4,7)>0.64)t=T.TG;
    for(i=0;i<CAMPS.length;i++){var C=CAMPS[i],cd=Math.hypot(cx-C.x-0.5,cy-C.y-0.5);if(cd<2.8&&t!==T.DP&&t!==T.SH)t=T.PA;else if(cd<C.r+3&&(t===T.G||t===T.FO)&&vn(x,y,2.5,8)>0.42)t=T.TG;}
    for(i=0;i<ZONES.length;i++){var Z=ZONES[i];if(Math.hypot(cx-Z.x,cy-Z.y)<Z.r&&(t===T.G||t===T.FO||t===T.TG||t===T.RK||t===T.CR)&&vn(x,y,2.5,5)>0.66)t=T.TA;}
  }
  if(x>=3&&y>=3&&y<HH-3){var pd=1e9;for(i=0;i<ROUTES.length;i++){var q=polyD(cx,cy,ROUTES[i]);if(q<pd)pd=q;}
    if(pd<2.3){if(t===T.MT||t===T.CL)t=T.RK;if(t===T.TR)t=T.FO;if(t===T.DP&&pd<1.7)t=T.SH;
      if(pd<0.62&&(t===T.G||t===T.RK||t===T.FO||t===T.TG||t===T.CR))t=T.PA;}}
  return t;
}
/* ---------------- chunk caches ---------------- */
var tileC={},cvC={},cvOrder=[],builds=0;
function chunkTiles(ci){var t=tileC[ci];if(t)return t;var cx=ci%CW,cy=(ci/CW)|0;t=new Uint8Array(256);for(var ly=0;ly<16;ly++)for(var lx=0;lx<16;lx++)t[ly*16+lx]=gen(cx*16+lx,cy*16+ly);tileC[ci]=t;return t;}
function tileAt(x,y){if(x<0||y<0||x>=W||y>=HH)return T.MT;return chunkTiles((y>>4)*CW+(x>>4))[(y&15)*16+(x&15)];}
function dia(g,cx,cy,col,a){g.globalAlpha=a;poly(g,col,[[cx,cy-8],[cx+16,cy],[cx,cy+8],[cx-16,cy]]);g.globalAlpha=1;}
function flat(g,t,x,y,cx,cy){var hh=h2(x+11,y+5),img;
  var GX=window.CR1GFX;
  if(GX&&GX.paintKind&&t!==T.GAP){var kd=(t===T.TG||t===T.FO||t===T.TR)?"tgrass":(t===T.RK||t===T.MT||t===T.CL||t===T.CR)?"rock":t===T.SH?"water":t===T.DP?"deep":t===T.SEA?"sea":(t===T.PA||t===T.LAD||t===T.SA)?"path":(t===T.CO||t===T.BU)?"scree":(t===T.TA||t===T.GZ)?"tar":"grass";
    GX.paintKind(g,kd,x,y,cx,cy);
    if(t===T.DP)dia(g,cx,cy,"#05121c",0.3);else if(t===T.SEA)dia(g,cx,cy,"#0d3a52",0.25);else if(t===T.GZ)dia(g,cx,cy,"#05070b",0.4);else if(t===T.TR)dia(g,cx,cy,"#0b1208",0.25);else if(t===T.CR)dia(g,cx,cy,"#10141c",0.35);
    return;}
  if(t===T.G||t===T.TG||t===T.FO||t===T.TR)img=SPR.grass[Math.floor(hh*30)%3];else if(t===T.RK||t===T.MT||t===T.CL||t===T.CR)img=SPR.rock[hh<0.5?0:1];
  else if(t===T.SH||t===T.DP||t===T.SEA)img=SPR.water[t===T.SEA?2:t===T.DP?1:0];else if(t===T.PA||t===T.LAD||t===T.SA)img=SPR.path;else if(t===T.CO||t===T.BU)img=SPR.conc[t===T.BU?1:0];
  else if(t===T.TA||t===T.GZ)img=SPR.tar[t===T.GZ?1:0];
  if(t===T.GAP){dia(g,cx,cy,"#05070b",1);poly(g,"#10141c",[[cx,cy-4],[cx+9,cy],[cx,cy+4],[cx-9,cy]]);return;}
  g.drawImage(img,cx-16,cy-8);
  if(t===T.DP)dia(g,cx,cy,"#05121c",0.45);else if(t===T.SEA)dia(g,cx,cy,"#0d3a52",0.4);else if(t===T.GZ)dia(g,cx,cy,"#05070b",0.5);
  else if(t===T.FO||t===T.TR)dia(g,cx,cy,"#0b1208",0.35);else if(t===T.TG)dia(g,cx,cy,"#2c3622",0.4);else if(t===T.CR)dia(g,cx,cy,"#10141c",0.45);
  else if(t===T.SA)dia(g,cx,cy,"#6a5a44",0.35);else if(t===T.MT||t===T.CL)dia(g,cx,cy,"#05070b",0.2);
  if(t===T.LAD){var G=null;for(var i=0;i<GAPS.length;i++){var q=GAPS[i];if(x>=q.x0&&x<=q.x1&&y>=q.y0&&y<=q.y1)G=q;}
    dia(g,cx,cy,"#05070b",0.75);var hor=G?G.hor:1;
    for(var s=-1;s<=1;s+=2){var a,b;if(hor){a=[cx+s*5-8,cy+s*2.5-4];b=[cx+s*5+8,cy+s*2.5+4];a=[cx-8+s*6,cy-4-s*3];b=[cx+8+s*6,cy+4-s*3];}else{a=[cx-8+s*6,cy+4+s*3];b=[cx+8+s*6,cy-4+s*3];}
      a=[cx+(hor?-8:8)+s*(hor?6:6),cy-4+s*(hor?3:-3)];b=[cx+(hor?8:-8)+s*6,cy+4+s*(hor?3:-3)];line(g,"#d3dbe3",Math.round(a[0]),Math.round(a[1]),Math.round(b[0]),Math.round(b[1]));}
    for(var r=-2;r<=2;r++){var ox=hor?r*3:-r*3,oy=r*1.5;line(g,"#7b8797",Math.round(cx+ox-6),Math.round(cy+oy+3),Math.round(cx+ox+6),Math.round(cy+oy-3));}}
}
function chunkCanvas(ci){var c=cvC[ci];if(c){var j=cvOrder.indexOf(ci);if(j>=0&&j!==cvOrder.length-1){cvOrder.splice(j,1);cvOrder.push(ci);}return c;}
  var t=chunkTiles(ci),o=cv(512,256),g=o[1],X=(ci%CW)*16,Y=((ci/CW)|0)*16;
  for(var ly=0;ly<16;ly++)for(var lx=0;lx<16;lx++)flat(g,t[ly*16+lx],X+lx,Y+ly,256+(lx-ly)*16,(lx+ly+1)*8);
  cvC[ci]=o[0];cvOrder.push(ci);builds++;while(cvOrder.length>CACHE){delete cvC[cvOrder.shift()];}return o[0];}
function dropChunk(x,y){var ci=(y>>4)*CW+(x>>4);delete tileC[ci];if(cvC[ci]){delete cvC[ci];cvOrder.splice(cvOrder.indexOf(ci),1);}}
/* ---------------- sprites (original designs) ---------------- */
function muleSpr(f){var o=cv(20,40),g=o[1];
  R(g,"K",13,0,3,22);R(g,"#566273",14,1,1,20);R(g,"#e08a3a",13,0,3,3);R(g,"#ffc070",14,0,1,1);
  R(g,"K",4,13,11,10);R(g,"#3f4636",5,14,9,8);R(g,"#2c3328",5,19,9,3);R(g,"#4f5844",6,14,5,2);R(g,"K",6,17,7,2);R(g,"#ffc070",7,17,5,1);
  R(g,"K",3,22,13,11);R(g,"#4a4f42",4,23,11,9);R(g,"#6a6f5a",5,23,4,4);R(g,"#6a6f5a",10,23,4,4);R(g,"#e08a3a",4,30,11,1);R(g,"#262e3b",4,31,11,1);
  R(g,"K",1,23,3,8);R(g,"#3f4636",2,24,1,6);R(g,"K",15,23,3,8);R(g,"#3f4636",16,24,1,6);R(g,"#e08a3a",15,23,3,1);
  var lo=[0,-1,0,1][f],ro=-lo;R(g,"K",5+lo,32,4,7);R(g,"#2c3328",6+lo,32,2,6);R(g,"K",10+ro,32,4,7);R(g,"#2c3328",11+ro,32,2,6);R(g,"K",4+lo,38,6,2);R(g,"K",9+ro,38,6,2);return o[0];}
var MULE=[0,1,2,3].map(muleSpr);
function treeSpr(v){var o=cv(22,36),g=o[1];R(g,"K",9,26,4,9);R(g,"#4a4030",10,27,2,8);
  for(var l=0;l<3;l++){var y0=1+l*8,w=5+l*3;for(var yy=0;yy<11;yy++){var hw=Math.max(1,Math.round((yy+1)/11*w));R(g,"K",11-hw-1,y0+yy,hw*2+2,1);R(g,v?"#24301c":"#2c3622",11-hw,y0+yy,hw*2,1);if(yy>1)R(g,"#3f4e2c",11-hw,y0+yy,Math.max(1,hw-1),1);if(yy>3&&(yy+l)%3===0)R(g,"#5d6d3b",11-hw+1,y0+yy,1,1);}}return o[0];}
var TREES=[treeSpr(0),treeSpr(1)];
var TUFT=(function(){var o=cv(28,14),g=o[1];for(var i=0;i<13;i++){var x=1+i*2,h=5+((i*7)%6);R(g,"K",x,14-h-1,2,h+1);R(g,i%3?"#5d6d3b":"#7d8c4f",x,14-h,1,h);R(g,"#3f4e2c",x+1,14-h+2,1,h-2);}return o[0];})();
/* ---------------- state ---------------- */
var EP2=window.EP2={},sv,sam,cam,mules,bts,carry,drops,toasts,codecQ,codec,codecDelay,mapOpen,mapTer=null,mapImg=null,res,banner,prompt,pulse,blips,blipT,hint,fade,fin,jog,lastJog,wps,st,btnLbl,rainP,tf,rpg,lmIn,said,gearBanner,exTimer,saveTimer,explored,mood,camp1,sail,ferry;
function save(){sv.carry=carry.concat(drops.map(function(d){return d.id;}));sv.ex=Array.prototype.join.call(explored,"");sv.ladders=st.ladders;sv.time=st.time;LS.set(SK,sv);}
function free(x,y){return !SOLID[tileAt(Math.floor(x),Math.floor(y))];}
function blocked(x,y,r){r=r||0.22;return !free(x-r,y-r)||!free(x+r,y-r)||!free(x-r,y+r)||!free(x+r,y+r);}
function nearFree(x,y){if(!blocked(x,y))return [x,y];for(var rr=1;rr<12;rr++)for(var a=0;a<16;a++){var px=x+Math.cos(a/16*6.283)*rr*0.5,py=y+Math.sin(a/16*6.283)*rr*0.5;if(!blocked(px,py))return [px,py];}return [x,y];}
function say(who,text,t){toasts.length=0;toasts.push({who:who,text:text,t:t||3.4});}
function call(who,text){codecQ.push({who:who,text:text,t:0});}
function spawnAt(L){return nearFree(L.term[0]+0.5,L.term[1]+1.45);}
EP2.start=function(o){o=o||{};
  if(o.reset){try{localStorage.removeItem(SK);}catch(e){}}
  syncWSGear();
  sv=LS.get(SK,null);var fresh=!sv;if(!sv)sv={carry:["O4"],done:{},disc:{CK:1},lad:{},ex:"",save:"CK",time:0,likes:0,catches:0,ladders:2,alerts:0,said:{}};
  sv.said=sv.said||{};if(sv.grU==null){sv.grU=sv.done&&sv.done.O4?1:0;sv.grN=sv.grU?4:0;}sv.grN=sv.grN||0;grens=[];bursts=[];throwCd=0;grLbl="";document.body.classList.toggle("gren",!!sv.grU);ladSet={};for(var k in sv.lad)sv.lad[k].forEach(function(id){ladSet[id]=1;});
  tileC={};cvC={};cvOrder=[];builds=0;mapImg=null;
  explored=new Uint8Array(320);for(var i=0;i<320;i++)explored[i]=sv.ex.charAt(i)==="1"?1:0;
  rpg=RPG.load();var p=spawnAt(LM[sv.save]||LM.CK);if(o.at){p=nearFree(o.at[0]+0.5,o.at[1]+0.5);}
  sam={x:p[0],y:p[1],face:-1,anim:0,stun:0,blood:100,stam:rpg.end,lock:0,regen:0,scanCd:0,jogLock:0,moving:false,jogging:false,crouch:false,silent:false,hidden:false,odra:0,tile:0};
  cam={x:sam.x,y:sam.y};carry=sv.carry.slice();drops=[];toasts=[];codecQ=[];codec=null;codecDelay=fresh&&!o.at?0.9:-1;mapOpen=!!o.map;res=null;banner=null;prompt=null;pulse=null;blips=[];blipT=0;hint=null;
  fade={t:0};fin=false;jog=!!o.jog;lastJog=null;wps=[];btnLbl="";tf=0;lmIn={};said=sv.said;exTimer=0;saveTimer=0;mood="";camp1=false;
  st={time:sv.time||0,likes:sv.likes||0,catches:sv.catches||0,alerts:sv.alerts||0,ladders:sv.ladders==null?2:sv.ladders,delivered:0,legCatch:0,frame:0};
  rainP=[];for(i=0;i<150;i++)rainP.push({x:(i*37)%300,y:(i*91)%240,s:150+(i%5)*22});
  mules=[];CAMPS.forEach(function(c){c.rads.forEach(function(rad,j){var a=j*2.1+0.4,q=nearFree(c.x+0.5+Math.cos(a)*rad,c.y+0.5+Math.sin(a)*rad);mules.push({x:q[0],y:q[1],cx:c.x+0.5,cy:c.y+0.5,camp:c,rad:rad,a:a,dir:j%2?-1:1,state:"patrol",st:0,pt:0.6+j*0.9,pr:0,fa:0,face:1,anim:0,lose:0,i:mules.length});});});
  bts=[];ZONES.forEach(function(z,zi){for(var j=0;j<z.n;j++){var a=j*2.4+zi,rr=z.r*(0.3+0.55*h2(j+3,zi+9)),q=nearFree(z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr);bts.push({x:q[0],y:q[1],hx:q[0],hy:q[1],r:1.2,state:"patrol",tx:q[0],ty:q[1],wt:0,rev:0,cool:0,face:1,lose:0,i:bts.length,z:zi});}});
  gearBanner=null;sail=false;ferry=null;
  if((sv.disc&&sv.disc.WS)||(sv.done&&sv.done.O4)){try{if(localStorage.getItem("ds_waystation_unlocked")!=="true")localStorage.setItem("ds_waystation_unlocked","true");}catch(e){}}
  markExplored();SND.setMood("calm");SND.rain(0);
  if(!o.at)say("SAM",fresh?"Capital Knot at my back. Waystation is northwest, around the mountain.":"Back on the road.",3.5);
};
EP2.done=function(){return fin;};
/* v33: Port Knot -> Lake Knot ferry hook. Sets the sail flag; game.js routes it through the named "ep2-boat" scene. */
function pkConnected(){return !!(sv&&sv.done&&sv.done.O14);}
EP2.pkConnected=pkConnected;
EP2.sail=function(){return !!sail;};
EP2.clearSail=function(){sail=false;};
EP2.depart=function(){if(sv&&st){sv.save="PK";save();}sail=true;};
function usePKTerminal(){sv.save="PK";st.ladders=2;var rs=restockGr(LM.PK);save();SND.chime();say("SAM","Terminal synced. Ladders restocked, progress saved."+(rs?" Hematic grenades restocked: "+sv.grN+".":""),3.4);}
var FR={term:[28,92,200,18],sail:[28,116,200,18],back:[28,140,200,18]};
EP2.label=function(){return CUFF.isOpen()?"SELECT":ferry||mapOpen||codec||res||(prompt&&prompt.kind!=="grab"&&prompt.kind!=="ladder")?"SELECT":"GRAB";};
EP2.debug=function(){return {grens:grens,bursts:bursts,sam:sam,mules:mules,bts:bts,carry:carry,drops:drops,codec:codec,codecQ:codecQ,mapOpen:mapOpen,res:res,st:st,sv:sv,blips:blips,wps:wps,fin:fin,prompt:prompt,builds:builds,cached:cvOrder.slice(),tile:tileAt(Math.floor(sam.x),Math.floor(sam.y)),banner:banner,fade:fade,gearBanner:gearBanner};};
EP2.stats=function(){var s=sv||LS.get(SK,{done:{}}),n=0;s.done=s.done||{};for(var k in s.done)n++;return {time:st?st.time:(s.time||0),likes:st?st.likes:(s.likes||0),delivered:n,side:!!s.done.O9,catches:st?st.catches:(s.catches||0),alerts:st?st.alerts:(s.alerts||0),rpg:RPG.load()};};
EP2.tileAt=tileAt;EP2.T=T;
function markExplored(){var cx=Math.floor(sam.x)>>3,cy=Math.floor(sam.y)>>3;for(var y=cy-1;y<=cy+1;y++)for(var x=cx-1;x<=cx+1;x++)if(x>=0&&y>=0&&x<20&&y<16&&!explored[y*20+x]){explored[y*20+x]=1;mapImg=null;}}
function zoneLevel(){var m=0;for(var i=0;i<ZONES.length;i++){var z=ZONES[i],d=Math.hypot(sam.x-z.x,sam.y-z.y);m=Math.max(m,Math.min(1,Math.max(0,(z.r+4-d)/4)));}return m;}
function mainOrder(){var m=null;carry.concat(drops.map(function(d){return d.id;})).forEach(function(id){if(!m||(ORD[m].side&&!ORD[id].side))m=id;});return m;}
function kg(){var s=0;carry.forEach(function(id){s+=ORD[id].kg;});return s;}
/* ---------------- update ---------------- */
function anyPress(){return IN.ed.grab||IN.ed.enter||IN.ed.skip||IN.taps.length;}
function ep2MenuCfg(){var mo=mainOrder();return {title:"EPISODE 2",status:[mo?"EP2: ORDER NO. "+ORD[mo].no:"EP2: FREE ROAM",["CARGO "+kg()+"KG   LADDER X"+st.ladders,"#9cf2ff"],["BLOOD "+Math.round(sam.blood)+"%  STAM "+Math.round(sam.stam)+"%","#c6d4e2"]],
  controls:[["WASD","MOVE"],["X/C","SCAN"],["E","GRAB"],["SHIFT",tf>0?"BREATH":"CROUCH"],["J","JOG"],["L","LADDER"],["M","MAP"],["P/ESC","MENU"]]};}
EP2.update=function(dt){
  if(fin)return;st.frame++;
  if(CUFF.isOpen()){var ca=CUFF.update();if(ca==="map"){mapOpen=true;SND.sel();}return;}
  if((IN.ed.menu||(IN.ed.skip&&!mapOpen&&!ferry))&&!codec&&!res){if(mapOpen)mapOpen=false;CUFF.show(ep2MenuCfg());IN.ed.grab=0;return;}
  if(ferry){ferryInput();return;}
  if(res){res.t+=dt;if((res.t>1.2&&anyPress())||res.t>7){var r0=res;res=null;SND.sel();if(r0.last){fin=true;return;}if(r0.after)r0.after();}return;}
  if(codec){codec.t+=dt;if((codec.t>0.5&&anyPress())||codec.t>12){codec=null;SND.sel();}return;}
  if(codecQ.length&&codecDelay<=0&&!res){codec=codecQ.shift();codec.t=0;SND.blip(4);SND.blip(8);return;}
  if(mapOpen){mapInput();return;}
  if(codecDelay>0){codecDelay-=dt;if(codecDelay<=0)call("DIEHARDMAN","Sam, the Waystation sits northwest of the city. A big mountain is in the way, so swing around its north side, ford the stream, and you're there.");}
  st.time+=dt;
  if(IN.ed.map){mapOpen=true;SND.sel();return;}
  if(fade.t>0){fade.t-=dt;if(fade.t<=0){var p=spawnAt(LM[sv.save]||LM.CK);sam.x=p[0];sam.y=p[1];sam.blood=70;sam.stam=rpg.end;sam.stun=0;bts.forEach(function(b){b.state="patrol";b.x=b.hx;b.y=b.hy;});say("SAM","Came to at the terminal. Whatever I dropped is still out there.",3.5);}return;}
  if(sam.scanCd>0)sam.scanCd-=dt;if(sam.jogLock>0)sam.jogLock-=dt;if(sam.lock>0)sam.lock-=dt;
  if(IN.ed.scan)doScan();
  if(IN.ed.jog){jog=!jog;SND.sel();say("SAM",jog?"Jogging. Faster, but louder - BTs and MULE sensors notice.":"Walking.",2);}
  tf=zoneLevel();
  var ax=IN.axis(),want=!!IN.held.breath&&sam.lock<=0;
  var moving=sam.stun<=0&&!!(ax.x||ax.y),jogging=jog&&sam.jogLock<=0&&moving&&!want;
  var drain=0;if(want&&tf>0)drain+=14;if(jogging)drain+=7;
  if(drain>0){sam.stam-=drain*dt;sam.regen=0.35;}else{sam.regen-=dt;if(sam.regen<=0)sam.stam=Math.min(rpg.end,sam.stam+20*dt);}
  if(sam.stam<=0){sam.stam=0;if(want&&tf>0){sam.lock=1;SND.gasp();say("SAM","*gasp* Out of air!",1.4);want=false;}if(jogging){sam.jogLock=2;jogging=false;}}
  sam.crouch=want;sam.silent=want&&tf>0;sam.jogging=jogging;
  if(sam.stun>0)sam.stun-=dt;
  var tl=tileAt(Math.floor(sam.x),Math.floor(sam.y));sam.tile=tl;
  if(moving){var wx=ax.x+ax.y,wy=ax.y-ax.x,l=Math.hypot(wx,wy);wx/=l;wy/=l;var sp=(jogging?4.3:2.6)*(SPD[tl]||1)*(want?0.55:1);
    var nx=sam.x+wx*sp*dt,ny=sam.y+wy*sp*dt;if(!blocked(nx,sam.y))sam.x=nx;else slide(nx,sam.y,0);if(!blocked(sam.x,ny))sam.y=ny;else slide(sam.x,ny,1);
    mvx=wx;mvy=wy;if(ax.x)sam.face=ax.x>0?1:-1;sam.anim+=dt*(want?5:jogging?13:8);}
  sam.moving=moving;sam.hidden=want&&tl===T.TG;
  exTimer-=dt;if(exTimer<=0){exTimer=0.5;markExplored();}
  saveTimer-=dt;if(saveTimer<=0){saveTimer=5;save();}
  landmarks();
  interact();
  if(IN.ed.thr)throwGrenade();
  updGren(dt);
  if(pulse){pulse.r+=dt*10;bts.forEach(function(b){if(Math.hypot(b.x-sam.x,b.y-sam.y)<=pulse.r)b.rev=5;});if(pulse.r>12)pulse=null;}
  if(blipT>0)blipT-=dt;if(hint&&(hint.t-=dt)<=0)hint=null;
  var chasing=false,nearBT=99;
  mules.forEach(function(m){if(Math.abs(m.x-sam.x)+Math.abs(m.y-sam.y)<34){updMule(m,dt);if(m.state==="chase"||m.state==="alert")chasing=true;}});
  bts.forEach(function(b){if(b.gone){if(b.diss>0)b.diss-=dt;return;}var d=Math.hypot(b.x-sam.x,b.y-sam.y);if(d<24){updBT(b,dt,d);nearBT=Math.min(nearBT,d);if(b.state==="chase")chasing=true;}});
  sam.odra=nearBT<7&&!sam.silent?1:0;sam.nearBT=nearBT;
  if(sam.blood<=0&&fade.t<=0){fade.t=1.6;SND.boom();sam.blood=0;}else if(sam.blood<100&&!chasing)sam.blood=Math.min(100,sam.blood+0.6*dt);
  var md=chasing||tf>0.3?"tense":"calm";if(md!==mood){mood=md;SND.setMood(md);}
  var rv=Math.round((tf>0?0.25+0.75*tf:0)*10)/10;if(rv!==SND._rain)SND.rain(rv);
  if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
  cam.x+=(sam.x-cam.x)*Math.min(1,dt*6);cam.y+=(sam.y-cam.y)*Math.min(1,dt*6);
  if(lastJog!==jog){lastJog=jog;var jb=document.getElementById("b-jog");if(jb){jb.classList.toggle("lit",jog);jb.textContent=jog?"JOG ON":"JOG";}}
  var lb=tf>0?"BREATH":"CROUCH";if(lb!==btnLbl){btnLbl=lb;var bb=document.getElementById("b-breath");if(bb)bb.textContent=lb;}
  if(wps.length&&Math.hypot(wps[0].x-sam.x,wps[0].y-sam.y)<2){wps.shift();SND.blip(6);}
};
function slide(nx,ny,axis){for(var n=1;n<=4;n++)for(var s=-1;s<=1;s+=2){var o=n*0.08*s;if(axis===0){if(!blocked(sam.x,sam.y+o)&&!blocked(nx,sam.y+o)){sam.y+=o;sam.x=nx;return;}}else{if(!blocked(sam.x+o,sam.y)&&!blocked(sam.x+o,ny)){sam.x+=o;sam.y=ny;return;}}}}
function doScan(){if(sam.scanCd>0)return;sam.scanCd=1.8;pulse={r:0};SND.ping();blips=[];
  mules.forEach(function(m){if(Math.hypot(m.x-sam.x,m.y-sam.y)<14)blips.push({x:m.x,y:m.y,k:"M"});});
  bts.forEach(function(b){if(Math.hypot(b.x-sam.x,b.y-sam.y)<14)blips.push({x:b.x,y:b.y,k:"B"});});
  blipT=4;hint={t:3.2,x:sam.x,y:sam.y};if(blips.length)setTimeout(function(){if(window.SND&&SND.radar)SND.radar(blips.length);},250);}
function landmarks(){LMK.forEach(function(L){var rr=L.r?L.r+2:(L.h>=0?L.h+L.pad+3:3),d=Math.hypot(sam.x-L.x-0.5,sam.y-L.y-0.5),inside=d<rr;
    if(inside&&!lmIn[L.k]){lmIn[L.k]=1;var first=!sv.disc[L.k];sv.disc[L.k]=1;banner={L:L,t:first?3:2,first:first};if(first){SND.chime();mapImg=null;save();}if(L.k==="WS")unlockWSGear();}
    else if(!inside&&d>rr+3)lmIn[L.k]=0;});
  CAMPS.forEach(function(c){if(!said.mule&&Math.hypot(sam.x-c.x,sam.y-c.y)<c.r+5){said.mule=1;call("DEADMAN","Those orange poles are MULE sensors. Their pings sweep the ground and the cone shows where they look. Hold CROUCH in tall grass and they walk right past you.");call("DEADMAN","If they catch you they'll knock your cargo loose. GRAB it back and keep moving - a jog outruns them. SCAN shows where they are.");}});
  if(!said.bt&&tf>0.2){said.bt=1;call("DEADMAN","Timefall, and your BB is twitching. BTs ahead. Hold BREATH as you pass them and SCAN often - the pulse lights them up.");}
  if(!said.pk&&Math.hypot(sam.x-14,sam.y-106)<16){said.pk=1;call("AMELIE","Port Knot. The shore past it is where I'm waiting, Sam. Just a little further.");}}
function nearTerm(){for(var i=0;i<LMK.length;i++){var L=LMK[i];if(L.term&&Math.hypot(sam.x-L.term[0]-0.5,sam.y-L.term[1]-0.5)<1.7)return L;}return null;}
function gapNear(){for(var i=0;i<GAPS.length;i++){var G=GAPS[i];if(!ladSet[G.id]&&Math.hypot(sam.x-G.ax,sam.y-G.ay)<2.6)return G;}return null;}
function interact(){prompt=null;if(sam.stun>0)return;
  var dp=null;drops.forEach(function(d){if(Math.hypot(d.x-sam.x,d.y-sam.y)<1.15)dp=d;});
  var G=gapNear(),L=nearTerm();
  if(dp)prompt={x:dp.x,y:dp.y,t:"GRAB: "+ORD[dp.id].name,kind:"grab"};
  else if(G)prompt={x:G.ax,y:G.ay,t:st.ladders>0?"GRAB: LADDER X"+st.ladders:"NO LADDERS - USE A TERMINAL",kind:"ladder"};
  else if(L){var dl=carry.filter(function(id){return ORD[id].to===L.k;}),dd=drops.filter(function(d){return ORD[d.id].to===L.k;});
    prompt={x:L.term[0]+0.5,y:L.term[1]+0.5,t:dl.length?"SELECT: DELIVER":dd.length?"CARGO DROPPED - GO BACK":(L.k==="PK"&&pkConnected())?"SELECT: TERMINAL / FERRY":"SELECT: TERMINAL",kind:dl.length?"deliver":"term",L:L,dl:dl};}
  if(IN.ed.ladder){if(G)placeLadder(G);else say("SAM","Ladders go across ravines. None here.",2);}
  if(!IN.ed.grab||!prompt)return;
  if(prompt.kind==="grab"){drops.splice(drops.indexOf(dp),1);carry.push(dp.id);SND.pickup();say("SAM","Got it back. "+ORD[dp.id].name+" secured.",2.2);}
  else if(prompt.kind==="ladder")placeLadder(G);
  else if(prompt.kind==="deliver")deliver(L,prompt.dl);
  else if(prompt.kind==="term"&&L.k==="PK"&&pkConnected()){ferry={sel:1};prompt=null;SND.sel();IN.taps.length=0;}
  else if(prompt.kind==="term"){if(L.k==="WS")unlockWSGear();sv.save=L.k;st.ladders=2;var rs=restockGr(L);save();SND.chime();say("SAM",(L.k==="LF"||L.k==="MU"?"Prepper isn't answering. Terminal still works: ladders restocked, progress saved.":"Terminal synced. Ladders restocked, progress saved.")+(rs?" Hematic grenades restocked: "+sv.grN+".":""),3.4);}}
function ferryInput(){var pick=null;
  if(IN.ed.up){ferry.sel=(ferry.sel+2)%3;SND.sel();}
  if(IN.ed.down){ferry.sel=(ferry.sel+1)%3;SND.sel();}
  if(IN.ed.skip||IN.ed.menu){ferry=null;SND.sel();return;}
  if(IN.ed.enter||IN.ed.grab||IN.ed.scan)pick=ferry.sel;
  var rects=[FR.term,FR.sail,FR.back];
  IN.taps.forEach(function(t){for(var i=0;i<3;i++){var r=rects[i];if(UI.hit(t,r[0],r[1],r[2],r[3]))pick=i;}});
  if(pick==null)return;
  ferry=null;SND.sel();
  if(pick===0)usePKTerminal();
  else if(pick===1)EP2.depart();
}
function drawFerry(g){var f=ferry;if(!f)return;UI.box(g,16,52,224,116,"#0b0f16");
  FONT.center(g,"PORT KNOT CITY",60,"#9cf2ff","#05070b");FONT.center(g,"HARBOR - FERRY TO THE CENTRAL REGION",72,"#d6b247","#05070b");
  g.fillStyle="#28b8e0";g.fillRect(32,84,192,1);
  UI.button(g,"USE TERMINAL",FR.term[0],FR.term[1],FR.term[2],FR.term[3],f.sel===0);
  UI.button(g,"BOARD FERRY TO LAKE KNOT",FR.sail[0],FR.sail[1],FR.sail[2],FR.sail[3],f.sel===1);
  UI.button(g,"BACK",FR.back[0],FR.back[1],FR.back[2],FR.back[3],f.sel===2);}
function placeLadder(G){if(st.ladders<=0){say("SAM","Out of ladders. Any terminal will restock me.",2.2);return;}
  st.ladders--;ladSet[G.id]=1;var ci=(Math.floor(G.ay)>>4)*CW+(Math.floor(G.ax)>>4);(sv.lad[ci]=sv.lad[ci]||[]).push(G.id);
  for(var y=G.y0;y<=G.y1;y++)for(var x=G.x0;x<=G.x1;x++)dropChunk(x,y);mapImg=null;SND.ladder();save();say("SAM","Ladder across the ravine. It'll stay put for the next porter.",2.6);}
function deliver(L,ids){var likes=0,names=[];ids.forEach(function(id){carry.splice(carry.indexOf(id),1);sv.done[id]=1;likes+=1100+ORD[id].kg*20;names.push(id);});
  if(st.legCatch===0)likes+=300;var a=RPG.award(likes);rpg=a.s;st.likes+=likes;sv.likes=st.likes;st.legCatch=0;sv.save=L.k;st.ladders=2;
  if(L.k==="WS")unlockWSGear();
  var nx=[],last=false;ids.forEach(function(id){ORD[id].next.forEach(function(n){if(!sv.done[n]&&carry.indexOf(n)<0)nx.push(n);});if(ORD[id].last)last=true;});
  nx.forEach(function(n){carry.push(n);});var unlock=false;if(ids.indexOf("O4")>=0&&!sv.grU){sv.grU=1;sv.grN=4;unlock=true;document.body.classList.add("gren");}else restockGr(L);save();SND.chime();if(a.ups)setTimeout(function(){SND.levelup();},700);
  res={t:0,L:L,ids:names,likes:likes,ups:a.ups,rpg:a.s,last:last,nx:nx,unlock:unlock,after:function(){
    if(unlock)call("DEADMAN","Waystation terminal bonus: hematic grenades, basic issue. Your blood is the payload, so each throw costs a little. Tap THROW to lob one at the nearest BT. Bridges terminals restock them, up to six.");
    if(L.k==="WS")call("DIEHARDMAN","Waystation is on the network. Take these rare metals southwest to the Distribution Center. The river route runs straight through MULE territory.");
    if(L.k==="DC"){call("DIEHARDMAN","Distribution Center connected. Port Knot is next, far southwest past the lake and through a pass crawling with BTs. If you have the legs, the Wind Farm up north needs a power unit too.");
      call("AMELIE","You're getting closer, Sam. I can feel the network stretching west behind you. Keep coming.");}
    if(L.k==="WF")say("SAM","Wind Farm's powered. Back to the real job: Port Knot.",3);}};}
/* ---------------- MULEs ---------------- */
function mv(e,vx,vy,dt){var nx=e.x+vx*dt,ny=e.y+vy*dt,ok=true;if(!blocked(nx,e.y,0.25))e.x=nx;else ok=false;if(!blocked(e.x,ny,0.25))e.y=ny;else ok=false;return ok;}
function updMule(m,dt){if(m.stun>0){if(((st.frame>>2)&1)===0){}return;}
  var dx=sam.x-m.x,dy=sam.y-m.y,d=Math.hypot(dx,dy),sens=sam.hidden?0:sam.crouch?0.55:sam.jogging?1.3:1,prevR=m.pr;
  m.pt-=dt;if(m.pt<=0){m.pt=3;m.pr=0.01;}if(m.pr>0){m.pr+=dt*4.4;if(m.pr>6)m.pr=0;}
  var spot=false;
  if((m.state==="patrol"||m.state==="return")&&sam.stun<=0&&fade.t<=0&&sens>0){
    if(m.pr>0&&d>prevR&&d<=m.pr&&d<=6*sens)spot=true;
    var ad=Math.atan2(dy,dx)-m.fa;while(ad>Math.PI)ad-=6.283;while(ad<-Math.PI)ad+=6.283;if(d<3.8*sens&&Math.abs(ad)<0.62)spot=true;}
  if(spot){m.state="alert";m.st=0.7;st.alerts++;sv.alerts=st.alerts;SND.mule();m.fa=Math.atan2(dy,dx);
    mules.forEach(function(o){if(o!==m&&o.camp===m.camp&&o.state==="patrol"&&Math.hypot(o.x-m.x,o.y-m.y)<9){o.state="alert";o.st=1.1;o.fa=Math.atan2(sam.y-o.y,sam.x-o.x);}});
    if(!camp1){camp1=true;say("SAM","Sensor ping! They've got me - move!",2.4);}return;}
  if(m.state==="patrol"){m.a+=m.dir*1.1/m.rad*dt;var tx=m.cx+Math.cos(m.a)*m.rad,ty=m.cy+Math.sin(m.a)*m.rad,vx=tx-m.x,vy=ty-m.y,l=Math.hypot(vx,vy);
    if(l>0.05){vx/=l;vy/=l;var sp=Math.min(1.6,1.1+l);if(!mv(m,vx*sp,vy*sp,dt)){m.dir*=-1;}m.fa+=(Math.atan2(vy,vx)-m.fa+9.42)%6.283-3.14>0?dt*3:-dt*3;m.fa=Math.atan2(vy,vx);m.anim+=dt*6;}}
  else if(m.state==="alert"){m.st-=dt;m.fa=Math.atan2(dy,dx);if(m.st<=0){m.state="chase";m.lose=0;}}
  else if(m.state==="chase"){m.fa=Math.atan2(dy,dx);if(d>0.01)mv(m,dx/d*3.0,dy/d*3.0,dt);m.anim+=dt*11;
    if(sam.hidden&&d>2.2){m.lose+=dt;if(m.lose>1.6){m.state="return";SND.blip(1);}}
    if(d>10||Math.hypot(sam.x-m.cx,sam.y-m.cy)>m.camp.r+8){m.state="return";}
    if(d<0.6&&sam.stun<=0){knock(m);}}
  else{if(m.state==="cool"){m.st-=dt;}var hx=m.cx+Math.cos(m.a)*m.rad-m.x,hy=m.cy+Math.sin(m.a)*m.rad-m.y,hl=Math.hypot(hx,hy);
    if(hl>0.4){if(!mv(m,hx/hl*1.6,hy/hl*1.6,dt)){m.a+=0.6;}m.fa=Math.atan2(hy,hx);m.anim+=dt*6;}if(hl<=0.4||(m.state==="cool"&&m.st<=-6))m.state=m.state==="cool"&&m.st>0?"cool":"patrol";}
  m.face=Math.cos(m.fa)-Math.sin(m.fa)>0?1:-1;
}
function knock(m){st.catches++;sv.catches=st.catches;st.legCatch++;sam.stun=0.9;SND.stomp();
  var kx=sam.x-m.x,ky=sam.y-m.y,kl=Math.hypot(kx,ky)||1,px=sam.x+kx/kl*1.1,py=sam.y+ky/kl*1.1;if(!blocked(px,py)){sam.x=px;sam.y=py;}
  if(carry.length){carry.forEach(function(id,i){var a=i*2.3+st.time,q=nearFree(sam.x+Math.cos(a)*1.3,sam.y+Math.sin(a)*1.3);drops.push({x:q[0],y:q[1],id:id,t:0});});carry=[];
    say("SAM","They knocked my cargo loose! GRAB it back before they come round again.",3.4);}
  else say("SAM","Nothing to take, so they just shove me around.",2.4);
  mules.forEach(function(o){if(o.camp===m.camp&&(o.state==="chase"||o.state==="alert")){o.state="cool";o.st=4;}});}
/* ---------------- BTs ---------------- */
function updBT(b,dt,d){if(b.rev>0)b.rev-=dt;var silent=sam.silent,hear=silent?0:(sam.jogging?5.5:4),can=hear>0&&d<hear&&sam.stun<=0&&fade.t<=0;
  if(b.state==="patrol"){b.wt-=dt;if(b.wt<=0){b.wt=2+h2(b.i,st.frame&255)*2;b.tx=b.hx+(h2(st.frame&1023,b.i)*2-1)*b.r;b.ty=b.hy+(h2(b.i,(st.frame>>2)&1023)*2-1)*b.r;}
    var dx=b.tx-b.x,dy=b.ty-b.y,l=Math.hypot(dx,dy);if(l>0.1){b.x+=dx/l*0.6*dt;b.y+=dy/l*0.6*dt;}
    if(can){b.state="chase";b.lose=0;SND.alert();SND.rumble(0.9);if(!said.btH){said.btH=1;say("SAM","It heard me! Hold BREATH and keep still - it'll lose me.",3.4);}}}
  else if(b.state==="chase"){var cx=sam.x-b.x,cy=sam.y-b.y,cl=Math.hypot(cx,cy);if(cx)b.face=cx-cy>0?1:-1;
    if(silent){b.lose+=dt;if(cl>1.2){b.x+=cx/cl*0.5*dt;b.y+=cy/cl*0.5*dt;}if(b.lose>0.9)b.state="patrol";}
    else{b.lose=0;if(cl>0.01){b.x+=cx/cl*2*dt;b.y+=cy/cl*2*dt;}if(d>9)b.state="patrol";}}
  else{b.cool-=dt;var hx=b.hx-b.x,hy=b.hy-b.y,hl=Math.hypot(hx,hy);if(hl>0.1){b.x+=hx/hl*1.4*dt;b.y+=hy/hl*1.4*dt;}if(b.cool<=0)b.state="patrol";}
  if(d<0.5&&b.state!=="retreat"&&fade.t<=0&&sam.stun<=0){sam.blood-=silent?12:22;sam.stun=0.9;b.state="retreat";b.cool=2.6;SND.stomp();
    var kx=sam.x-b.x,ky=sam.y-b.y,kl=Math.hypot(kx,ky)||1,px=sam.x+kx/kl*1.2,py=sam.y+ky/kl*1.2;if(!blocked(px,py)){sam.x=px;sam.y=py;}say("SAM","Tar grabbed me! Walk AROUND them.",2.6);}}
/* ---------------- hematic grenades (basic tier, unlocked at the Waystation) ---------------- */
var grens=[],bursts=[],throwCd=0,grLbl="",zoneIn=[],mvx=0,mvy=1;
var GR_CAP=6,GR_RANGE=8,GR_RAD=2.3;
var GSPR=(function(){var o=cv(7,9),g=o[1];R(g,"#05070b",1,0,5,9);R(g,"#05070b",0,2,7,5);R(g,"#7d2f22",1,2,5,5);R(g,"#9a3f2c",1,1,5,6);R(g,"#c75a3a",2,2,2,4);R(g,"#3a4455",2,0,3,1);R(g,"#27b4e0",3,4,1,2);R(g,"#9cf2ff",3,4,1,1);return o[0];})();
function restockGr(L){if(!sv.grU||["WS","DC","PK"].indexOf(L.k)<0||sv.grN>=GR_CAP)return false;sv.grN=GR_CAP;return true;}
function throwGrenade(){if(!sv.grU||throwCd>0||sam.stun>0)return;
  if(sv.grN<=0){say("SAM","No grenades left. A Bridges terminal will restock them.",2.4);SND.blip(0);return;}
  var best=null,bd=GR_RANGE;bts.forEach(function(b){if(b.gone)return;var d=Math.hypot(b.x-sam.x,b.y-sam.y);if(d<bd){bd=d;best=b;}});
  var tx,ty;if(best){tx=best.x;ty=best.y;}else{var l=Math.hypot(mvx,mvy)||1;tx=sam.x+mvx/l*5;ty=sam.y+mvy/l*5;}
  sv.grN--;sam.blood=Math.max(1,sam.blood-5);throwCd=0.7;SND.gthrow();save();
  var dd=Math.hypot(tx-sam.x,ty-sam.y);grens.push({x0:sam.x,y0:sam.y,tx:tx,ty:ty,x:sam.x,y:sam.y,t:0,dur:0.45+dd*0.05,h:10+dd*2.2});}
function burst(x,y){var parts=[];for(var i=0;i<18;i++){var a=i/18*6.283+h2(i,st.frame&255);parts.push({a:a,v:1.2+h2(i*3,7)*2.2,z:2+h2(i,3)*6,c:i%3===0?"#c75a3a":i%3===1?"#9a3f2c":"#e08a6a"});}
  bursts.push({x:x,y:y,t:0,parts:parts});SND.gburst();var n=0;
  bts.forEach(function(b){if(!b.gone&&Math.hypot(b.x-x,b.y-y)<=GR_RAD){b.gone=true;b.diss=0.9;n++;}});
  mules.forEach(function(m){if(Math.hypot(m.x-x,m.y-y)<=GR_RAD){m.stun=1.2;}});
  if(n){setTimeout(function(){SND.dissolve();},120);if(!said.gren){said.gren=1;say("SAM","That did it. The blood broke it apart.",2.4);}}}
function updGren(dt){if(throwCd>0)throwCd-=dt;
  for(var i=grens.length-1;i>=0;i--){var p=grens[i];p.t+=dt;var u=Math.min(1,p.t/p.dur);p.x=p.x0+(p.tx-p.x0)*u;p.y=p.y0+(p.ty-p.y0)*u;if(u>=1){grens.splice(i,1);burst(p.tx,p.ty);}}
  for(var j=bursts.length-1;j>=0;j--){bursts[j].t+=dt;if(bursts[j].t>0.75)bursts.splice(j,1);}
  mules.forEach(function(m){if(m.stun>0)m.stun-=dt;});
  /* dissolved BTs come back once Sam has left their zone */
  ZONES.forEach(function(z,zi){var inside=Math.hypot(sam.x-z.x,sam.y-z.y)<z.r+6;if(zoneIn[zi]&&!inside)bts.forEach(function(b){if(b.z===zi&&b.gone){b.gone=false;b.diss=0;b.state="patrol";b.x=b.hx;b.y=b.hy;}});zoneIn[zi]=inside;});
  var lbl=sv.grU?"THROW "+sv.grN:"\u2014";if(lbl!==grLbl){grLbl=lbl;var el=document.getElementById("b-throw");if(el){el.textContent=lbl;el.classList.toggle("off",!sv.grU);}}
  document.body.classList.toggle("gren",!!sv.grU);}
EP2.resetFire=function(){grLbl="";var el=document.getElementById("b-throw");if(el){el.textContent="\u2014";el.classList.add("off");}};
function drawGren(g,P,p){var u=Math.min(1,p.t/p.dur),q=P(p.x,p.y),z=Math.round(Math.sin(u*Math.PI)*p.h)+6;var s=P(p.x,p.y);g.fillStyle="#07090e";g.fillRect(s[0]-2,s[1],5,2);g.save();g.translate(q[0],q[1]-z);g.rotate(Math.round(u*8)*0.785);g.scale(1.5,1.5);g.drawImage(GSPR,-3,-4);g.restore();}
function drawBurst(g,P,bu){var q=P(bu.x,bu.y),t=bu.t,fr=Math.floor(t*15);
  ringP(g,q[0],q[1],Math.round(6+t*70),"#c75a3a");if(t<0.25)ringP(g,q[0],q[1],Math.round(3+t*50),"#e08a6a");
  if(t<0.16){R(g,"#7d2f22",q[0]-7,q[1]-15,15,13);R(g,"#c75a3a",q[0]-6,q[1]-14,13,11);R(g,"#e08a6a",q[0]-4,q[1]-13,8,7);R(g,"#ffcfc4",q[0]-2,q[1]-12,4,4);}
  bu.parts.forEach(function(pt,i){if(((fr+i)&3)===3&&t>0.35)return;var d=pt.v*t*17,px=q[0]+Math.cos(pt.a)*d*1.4,py=q[1]+Math.sin(pt.a)*d*0.7-(pt.z*t*30-60*t*t*30)*0.5-4;R(g,"#05070b",Math.round(px)-1,Math.round(py)-1,(t<0.35?3:2)+1,(t<0.35?3:2)+1);R(g,pt.c,Math.round(px),Math.round(py),t<0.35?3:2,t<0.35?3:2);});
  if(t<0.45){g.globalAlpha=0.7;for(var k=0;k<7;k++){var a=k*0.9;R(g,"#7d2f22",Math.round(q[0]+Math.cos(a)*(8+k*2)),Math.round(q[1]+Math.sin(a)*(4+k)),2,1);}g.globalAlpha=1;}}
function drawDiss(g,P,b,now){var q=P(b.x,b.y),k=Math.max(0,b.diss/0.9),fr=b.i%2;g.globalAlpha=k;g.drawImage(SPR.btCyan[fr],q[0]-10,q[1]-34-(1-k)*6);g.globalAlpha=1;
  var n=Math.round((1-k)*26);for(var i=0;i<n;i++){var px=q[0]-9+Math.round(h2(i,b.i+1)*18),py=q[1]-4-Math.round(h2(i+5,b.i)*30*(1-k)*1.3)-Math.round((1-k)*10);R(g,i%3===0?"#9cf2ff":i%3===1?"#27b4e0":"#05070b",px,py,i%4===0?2:1,i%4===0?2:1);}}
/* ---------------- Cufflinks map ---------------- */
var MX0=115,MY0=36,S1=0.82,S2=0.41,mapZoom=1,mapKey="",MB={clear:[6,198,52,18],zoom:[62,198,52,18],title:[118,198,80,18],close:[202,198,48,18],style:[6,16,98,12]};
var CS=1;
function mapView(){if(!MAPSTYLE.eastern()){ /* v32: Central style = north-up topographic */
    CS=mapZoom?2.1:Math.min(244/W,132/HH);
    if(mapZoom){MX0=Math.round(128-sam.x*CS);MY0=Math.round(97-sam.y*CS);MX0=Math.min(MX0,4);MX0=Math.max(MX0,252-W*CS);MY0=Math.min(MY0,28);MY0=Math.max(MY0,166-HH*CS);}
    else{MX0=Math.round(128-W*CS/2);MY0=Math.round(28+(138-HH*CS)/2);}
    var k2="c"+MX0+","+MY0+","+CS;if(k2!==mapKey){mapKey=k2;mapTer=null;mapImg=null;}return;}
  if(mapZoom){S1=1.64;S2=0.82;var px=(sam.x-sam.y)*S1,py=(sam.x+sam.y)*S2;MX0=Math.round(128-px);MY0=Math.round(96-py);MX0=Math.min(MX0,6+128*S1);MX0=Math.max(MX0,250-160*S1);MY0=Math.min(MY0,32);MY0=Math.max(MY0,158-288*S2);}else{S1=0.82;S2=0.41;MX0=115;MY0=36;}var k="e"+MX0+","+MY0+","+S1;if(k!==mapKey){mapKey=k;mapTer=null;mapImg=null;}}
function m2(x,y){if(!MAPSTYLE.eastern())return [MX0+x*CS,MY0+y*CS];return [MX0+(x-y)*S1,MY0+(x+y)*S2];}
function m2w(mx,my){if(!MAPSTYLE.eastern())return [(mx-MX0)/CS,(my-MY0)/CS];var u=(mx-MX0)/S1,v=(my-MY0)/S2;return [(u+v)/2,(v-u)/2];}
function buildMap(){mapView();
  if(!mapTer){var o=cv(256,168),g=o[1],E=MAPSTYLE.eastern(),stp=E?2:1;for(var py=28;py<166;py+=stp)for(var px=4;px<252;px+=stp){var w=m2w(px+stp/2,py+stp/2),x=Math.floor(w[0]),y=Math.floor(w[1]);if(x<0||y<0||x>=W||y>=HH)continue;
      var t=(tileC[(y>>4)*CW+(x>>4)]?tileAt(x,y):gen(x,y));
      if(E)R(g,MCOL[t],px,py,2,2);else{var cc=CCOL[t]||"#4e6040";if(cc.charAt(0)==="#"){var tn=(tileC[(y>>4)*CW+(x>>4)]?tileAt(x,y):gen(x,y));var nb=(x+1<W)?((tileC[(y>>4)*CW+((x+1)>>4)]?tileAt(x+1,y):gen(x+1,y))):t, sb=(y+1<HH)?((tileC[(((y+1)>>4))*CW+(x>>4)]?tileAt(x,y+1):gen(x,y+1))):t;
        R(g,cc,px,py,1,1);if((nb!==t||sb!==t)&&((px+py)&1)){g.fillStyle="#1d2430";g.fillRect(px,py,1,1);}}}
      }mapTer=o[0];}
  var o2=cv(256,168),g2=o2[1];g2.drawImage(mapTer,0,0);var id=g2.getImageData(0,0,256,168),dd=id.data;
  function ex(px,py){var w=m2w(px+0.5,py+0.5),x=Math.floor(w[0]),y=Math.floor(w[1]);if(x<0||y<0||x>=W||y>=HH)return -1;return explored[(y>>3)*20+(x>>3)];}
  for(var py2=28;py2<166;py2++)for(var px2=4;px2<252;px2++){var e=ex(px2,py2);if(e<0)continue;var k=(py2*256+px2)*4;
    if(e===0){var dk=((px2+py2)&1)?[11,15,22]:[7,9,14];dd[k]=dk[0];dd[k+1]=dk[1];dd[k+2]=dk[2];dd[k+3]=255;}
    else if(ex(px2+1,py2)===0||ex(px2-1,py2)===0||ex(px2,py2+1)===0||ex(px2,py2-1)===0){dd[k]=39;dd[k+1]=180;dd[k+2]=224;dd[k+3]=255;}}
  g2.putImageData(id,0,0);mapImg=o2[0];}
function mapInput(){if(IN.ed.map||IN.ed.skip){mapOpen=false;SND.sel();return;}
  if(IN.ed.style){MAPSTYLE.toggle();mapTer=null;mapImg=null;mapKey="";}
  if(IN.ed.zin){mapZoom=1;SND.sel();}if(IN.ed.zout){mapZoom=0;SND.sel();}
  if(IN.ed.fit){mapZoom=0;SND.sel();}
  IN.taps.forEach(function(t){if(UI.hit(t,MB.style[0],MB.style[1],MB.style[2],MB.style[3])){MAPSTYLE.toggle();mapTer=null;mapImg=null;mapKey="";return;}
    if(UI.hit(t,MB.close[0],MB.close[1],MB.close[2],MB.close[3])){mapOpen=false;SND.sel();return;}
    if(UI.hit(t,MB.title[0],MB.title[1],MB.title[2],MB.title[3])){save();mapOpen=false;SND.sel();if(window.GAME&&window.GAME.go)window.GAME.go("title");return;}
    if(UI.hit(t,MB.clear[0],MB.clear[1],MB.clear[2],MB.clear[3])){wps=[];SND.sel();return;}
    if(UI.hit(t,MB.zoom[0],MB.zoom[1],MB.zoom[2],MB.zoom[3])){mapZoom=1-mapZoom;SND.sel();return;}
    if(t.y>28&&t.y<166){var w=m2w(t.x,t.y);if(w[0]>=3&&w[1]>=3&&w[0]<W-3&&w[1]<HH-3){if(wps.length>=6)wps.shift();wps.push({x:w[0],y:w[1]});SND.blip(5);}}});
  if(IN.ed.grab&&!IN.taps.length){mapOpen=false;SND.sel();}}
function drawMap(g){var now=performance.now()/1000;mapView();if(!mapImg)buildMap();
  R(g,"#07090e",0,0,256,224);if(MAPSTYLE.eastern()){}else{UI.box(g,2,2,252,220,"#0b111c");}
  if(MAPSTYLE.eastern()){for(var yy2=0;yy2<224;yy2+=2)for(var xx2=(yy2&2)?0:2;xx2<256;xx2+=4)R(g,"#0a0d14",xx2,yy2,2,2);}
  g.drawImage(mapImg,0,0);g.save();g.beginPath();g.rect(4,28,248,138);g.clip();
  
  var used=[];function fits(x,y,w){if(x<6||x+w>250||y<30||y>156)return false;for(var i=0;i<used.length;i++){var u=used[i];if(x<u[0]+u[2]&&x+w>u[0]&&y<u[1]+9&&y+9>u[1])return false;}return true;}
  var mo=mainOrder(),dest=mo?ORD[mo].to:null;
  var list=LMK.slice().sort(function(a,b){return (b.k===dest?9:b.pri)-(a.k===dest?9:a.pri);});
  list.forEach(function(L){var p=m2(L.x+0.5,L.y+0.5),dsc=!!sv.disc[L.k],isD=L.k===dest;
    R(g,"#05070b",Math.round(p[0])-2,Math.round(p[1])-2,5,5);R(g,isD?(((now*4)|0)%2?"#d6b247":"#ffffff"):dsc?(L.kind==="camp"?"#e08a3a":"#e8eef4"):"#3a4455",Math.round(p[0])-1,Math.round(p[1])-1,3,3);
    if(L.kind==="camp"&&dsc){for(var a=0;a<16;a++){var q=m2(L.x+0.5+Math.cos(a/16*6.28)*L.r,L.y+0.5+Math.sin(a/16*6.28)*L.r);Px(g,"#86691f",Math.round(q[0]),Math.round(q[1]));}}
    if(!dsc&&!isD)return;if(L.kind==="sign")return;var w=L.s.length*6,cands=[[p[0]+5,p[1]-4],[p[0]-5-w,p[1]-4],[p[0]-w/2,p[1]-13],[p[0]-w/2,p[1]+4]];
    for(var i=0;i<cands.length;i++){var c=cands[i];if(fits(c[0],c[1],w)){used.push([c[0],c[1],w]);FONT.draw(g,L.s,Math.round(c[0]),Math.round(c[1]),isD?"#d6b247":L.kind==="camp"?"#ffc070":"#e8eef4","#05070b");break;}}});
  var sp=m2(sam.x,sam.y),prev=sp;wps.forEach(function(w,i){var q=m2(w.x,w.y);if(((now*4)|0)%2||i>0)line(g,"#28b8e0",Math.round(prev[0]),Math.round(prev[1]),Math.round(q[0]),Math.round(q[1]));prev=q;});
  wps.forEach(function(w,i){var q=m2(w.x,w.y);R(g,"#05070b",Math.round(q[0])-2,Math.round(q[1])-2,5,5);R(g,"#9cf2ff",Math.round(q[0])-1,Math.round(q[1])-1,3,3);FONT.draw(g,String(i+1),Math.round(q[0])+3,Math.round(q[1])-9,"#9cf2ff","#05070b");});
  if(((now*4)|0)%2){R(g,"#05070b",Math.round(sp[0])-2,Math.round(sp[1])-2,5,5);R(g,"#ffffff",Math.round(sp[0])-1,Math.round(sp[1])-1,3,3);}
  drops.forEach(function(d){var q=m2(d.x,d.y);R(g,"#d9c23c",Math.round(q[0]),Math.round(q[1]),2,2);});
  var ex=0;for(var i=0;i<320;i++)ex+=explored[i];
  g.restore();R(g,"#0b0f16",3,166,250,2);R(g,"#0b0f16",3,3,250,25);FONT.center(g,"CUFFLINKS - EASTERN REGION",6,"#9cf2ff","#05070b");MAPSTYLE.pill(g,MB.style);line(g,"#aab5c2",226,22,236,17);R(g,"#aab5c2",233,16,4,2);FONT.draw(g,"N",240,12,"#aab5c2","#05070b");FONT.draw(g,mo?"ORDER NO."+ORD[mo].no+" TO "+LM[dest].s:"ALL ORDERS DONE",8,170,"#d6b247","#05070b");FONT.draw(g,Math.round(ex/3.2)+"%",226,170,"#78838f","#05070b");
  FONT.draw(g,"TAP MAP: WAYPOINT ("+wps.length+"/6)",8,182,"#78838f","#05070b");
  UI.button(g,"CLEAR",MB.clear[0],MB.clear[1],MB.clear[2],MB.clear[3],false);UI.button(g,mapZoom?"REGION":"ZOOM",MB.zoom[0],MB.zoom[1],MB.zoom[2],MB.zoom[3],false);UI.button(g,"TITLE",MB.title[0],MB.title[1],MB.title[2],MB.title[3],false);UI.button(g,"CLOSE",MB.close[0],MB.close[1],MB.close[2],MB.close[3],true);}
/* ---------------- drawing helpers ---------------- */
function ringP(g,cx,cy,r,col,n){g.fillStyle=col;n=n||Math.max(24,Math.round(r*1.2));for(var a=0;a<n;a++){var an=a/n*Math.PI*2;g.fillRect(Math.round(cx+Math.cos(an)*r),Math.round(cy+Math.sin(an)*r*0.5),1,1);}}
function box3(g,P,x0,y0,x1,y1,z0,h,top,lf,rt){var a=P(x0,y0),b=P(x1,y0),c=P(x1,y1),d=P(x0,y1);function u(p,z){return [p[0],p[1]-z];}
  poly(g,lf,[u(d,z0),u(c,z0),u(c,z0+h),u(d,z0+h)]);poly(g,rt,[u(c,z0),u(b,z0),u(b,z0+h),u(c,z0+h)]);poly(g,top,[u(a,z0+h),u(b,z0+h),u(c,z0+h),u(d,z0+h)]);
  var k="#05070b",A=u(a,z0+h),B=u(b,z0+h),C=u(c,z0+h),D=u(d,z0+h);line(g,k,A[0],A[1],B[0],B[1]);line(g,k,B[0],B[1],C[0],C[1]);line(g,k,C[0],C[1],D[0],D[1]);line(g,k,D[0],D[1],A[0],A[1]);
  line(g,k,c[0],c[1]-z0,C[0],C[1]);line(g,k,d[0],d[1]-z0,D[0],D[1]);line(g,k,b[0],b[1]-z0,B[0],B[1]);line(g,k,d[0],d[1]-z0,c[0],c[1]-z0);line(g,k,c[0],c[1]-z0,b[0],b[1]-z0);return {a:A,b:B,c:C,d:D};}
function dome(g,cx,cy,rx,ry,col,hi){for(var yy=0;yy<=ry;yy++){var w=Math.round(rx*Math.sqrt(1-(yy/ry)*(yy/ry)));R(g,"#05070b",cx-w-1,cy-yy,w*2+2,1);R(g,col,cx-w,cy-yy,w*2,1);if(w>3)R(g,hi,cx-w+2,cy-yy,Math.max(1,Math.round(w*0.5)),1);}R(g,"#05070b",cx-2,cy-ry-1,4,1);}
function mast(g,x,y,h,now,col){R(g,"#05070b",x-1,y-h,3,h);R(g,"#7b8797",x,y-h+1,1,h-1);R(g,((now*2)|0)%2?col:"#05070b",x-1,y-h-2,3,3);}
function drawLM(g,P,L,now){var x0=L.x-L.h,y0=L.y-L.h,x1=L.x+L.h+1,y1=L.y+L.h+1,c=P(L.x+0.5,L.y+0.5);
  if(L.kind==="city"||L.kind==="port"){var port=L.kind==="port",lt=port?"#e08a3a":"#27b4e0";
    var f=box3(g,P,x0,y0,x1,y1,0,14,"#3a4455","#262e3b","#1b212c");line(g,lt,f.d[0],f.d[1]+7,f.c[0],f.c[1]+7);line(g,lt,f.c[0],f.c[1]+7,f.b[0],f.b[1]+7);
    var dd=P(L.x+0.5,y1);poly(g,"#05070b",[[dd[0]-6,dd[1]-3],[dd[0]+6,dd[1]+3],[dd[0]+6,dd[1]-7],[dd[0]-6,dd[1]-13]]);
    if(port){box3(g,P,x0+0.5,y0+0.5,x0+2.2,y0+2.2,14,26,"#566273","#3a4455","#262e3b");box3(g,P,x0+2.6,y0+0.6,x1-0.6,y0+2.4,14,16,"#566273","#3a4455","#262e3b");box3(g,P,x0+0.8,y0+2.8,x1-0.8,y1-0.6,14,10,"#566273","#3a4455","#262e3b");
      for(var i=0;i<6;i++)R(g,((now*2+i)|0)%3?"#ffc070":"#86691f",c[0]-20+i*8,c[1]-30-(i%2)*8,2,2);mast(g,c[0]-14,c[1]-52,18,now,"#ffc070");}
    else{box3(g,P,x0+1,y0+1,x1-1,y1-1,14,10,"#566273","#3a4455","#262e3b");dome(g,c[0],c[1]-28,30,20,"#aab5c2","#d3dbe3");R(g,"#27b4e0",c[0]-30,c[1]-28,60,1);R(g,"#9cf2ff",c[0]-29+(((now*20)|0)%58),c[1]-28,3,1);mast(g,c[0],c[1]-48,22,now,"#9cf2ff");}}
  else if(L.kind==="way"){var f2=box3(g,P,x0,y0,x1,y1,0,16,"#566273","#3a4455","#262e3b");poly(g,"#7b8797",[f2.a,f2.b,[c[0],c[1]-30],f2.d]);poly(g,"#566273",[f2.d,f2.c,[c[0],c[1]-30]]);poly(g,"#3a4455",[f2.c,f2.b,[c[0],c[1]-30]]);
    line(g,"#05070b",f2.d[0],f2.d[1],c[0],c[1]-30);line(g,"#05070b",f2.c[0],f2.c[1],c[0],c[1]-30);line(g,"#05070b",f2.b[0],f2.b[1],c[0],c[1]-30);
    var dw=P(L.x+0.5,y1);R(g,"#05070b",dw[0]-4,dw[1]-12,8,11);R(g,"#27b4e0",dw[0]-3,dw[1]-11,6,1);line(g,"#27b4e0",f2.d[0],f2.d[1]+10,f2.c[0],f2.c[1]+10);mast(g,c[0]+8,c[1]-30,26,now,"#9cf2ff");}
  else if(L.kind==="distro"){var f3=box3(g,P,x0-0.5,y0,x1+0.5,y1,0,12,"#566273","#3a4455","#262e3b");box3(g,P,x0+0.4,y0+0.4,x1-0.4,y1-1.2,12,6,"#7b8797","#566273","#3a4455");
    var hd=P(L.x+0.5,y1);for(var yy=0;yy<9;yy++){var hw=Math.round(9*Math.sqrt(1-(yy/9)*(yy/9)));R(g,"#05070b",hd[0]-hw,hd[1]-2-yy,hw*2,1);}R(g,"#27b4e0",hd[0]-8,hd[1]-2,16,1);
    line(g,"#27b4e0",f3.a[0],f3.a[1],f3.b[0],f3.b[1]);line(g,"#9cf2ff",f3.d[0],f3.d[1],f3.c[0],f3.c[1]);mast(g,c[0]-10,c[1]-18,14,now,"#9cf2ff");}
  else if(L.kind==="prep"){box3(g,P,x0+0.2,y0+0.2,x1-0.2,y1-0.2,0,5,"#566273","#3a4455","#262e3b");dome(g,c[0],c[1]-5,14,10,L.col,L.k==="LF"?"#27b4e0":"#d6b247");
    if(L.k==="LF"){R(g,"#05070b",c[0]+12,c[1]-30,2,26);R(g,"#17607c",c[0]+14,c[1]-30,9,6);R(g,"#9cf2ff",c[0]+15,c[1]-29,2,2);}else{mast(g,c[0]-12,c[1]-6,20,now,"#ffc070");R(g,"#d6b247",c[0]+9,c[1]-14,4,3);}}
  else if(L.kind==="ward"){var a=P(x0,y0),b=P(x1,y0),cc=P(x1,y1),d=P(x0,y1),ap=[c[0],c[1]-44];poly(g,"#d3dbe3",[d,cc,ap]);poly(g,"#8e9aa8",[cc,b,ap]);line(g,"#05070b",d[0],d[1],ap[0],ap[1]);line(g,"#05070b",cc[0],cc[1],ap[0],ap[1]);line(g,"#05070b",b[0],b[1],ap[0],ap[1]);line(g,"#05070b",d[0],d[1],cc[0],cc[1]);line(g,"#05070b",cc[0],cc[1],b[0],b[1]);R(g,"#27b4e0",ap[0]-1,ap[1]+8,3,3);}
  else if(L.kind==="incin"){var ip=P(L.x+1.6,L.y+1.6);g.drawImage(SPR.incin,ip[0]-48,ip[1]-102);for(var q=0;q<4;q++)R(g,"#262e3b",ip[0]+8+Math.round(Math.sin(now+q)*3),ip[1]-106-((now*12+q*8)%30),2,2);}
  else if(L.kind==="wind"){box3(g,P,x0,y0,x1,y1,0,10,"#566273","#3a4455","#262e3b");var dw2=P(L.x+0.5,y1);R(g,"#05070b",dw2[0]-3,dw2[1]-9,6,8);R(g,"#d6b247",dw2[0]-2,dw2[1]-8,4,1);mast(g,c[0],c[1]-14,12,now,"#ffc070");}}
function drawDet(g,P,e,now){var k=e[0],p=P(e[1],e[2]);
  if(k==="pole"){R(g,"#05070b",p[0]-1,p[1]-24,3,24);R(g,"#566273",p[0],p[1]-23,1,22);var on=((now*2+e[3]*0.3)|0)%2;R(g,on?"#ffc070":"#e08a3a",p[0]-1,p[1]-26,3,3);if(on)ringP(g,p[0],p[1],8,"#86691f",12);}
  else if(k==="turbine"){R(g,"#05070b",p[0]-2,p[1]-58,5,58);R(g,"#d3dbe3",p[0]-1,p[1]-57,2,56);R(g,"#aab5c2",p[0],p[1]-57,1,56);R(g,"#05070b",p[0]-4,p[1]-62,9,6);R(g,"#d3dbe3",p[0]-3,p[1]-61,7,4);
    var hx=p[0],hy=p[1]-59,an=now*1.6+e[3];for(var b=0;b<3;b++){var a=an+b*2.094;line(g,"#05070b",hx,hy+1,Math.round(hx+Math.cos(a)*20),Math.round(hy+1+Math.sin(a)*20));line(g,"#e8eef4",hx,hy,Math.round(hx+Math.cos(a)*20),Math.round(hy+Math.sin(a)*20));}}
  else if(k==="box"){box3(g,P,e[1],e[2],e[1]+1,e[2]+1,0,11,"#92653f","#6a4630","#4a3020");}
  else if(k==="tent"){var a1=P(e[1]-0.9,e[2]-0.6),b1=P(e[1]+0.9,e[2]-0.6),c1=P(e[1]+0.9,e[2]+0.6),d1=P(e[1]-0.9,e[2]+0.6),r1=P(e[1]-0.9,e[2]),r2=P(e[1]+0.9,e[2]);
    poly(g,"#4a4f42",[d1,c1,[r2[0],r2[1]-14],[r1[0],r1[1]-14]]);poly(g,"#2c3328",[c1,b1,[r2[0],r2[1]-14]]);line(g,"#05070b",r1[0],r1[1]-14,r2[0],r2[1]-14);line(g,"#05070b",d1[0],d1[1],r1[0],r1[1]-14);line(g,"#05070b",c1[0],c1[1],r2[0],r2[1]-14);R(g,"#e08a3a",r2[0]-1,r2[1]-15,2,2);}
  else if(k==="flag"){R(g,"#05070b",p[0]-1,p[1]-30,2,30);var wv=Math.round(Math.sin(now*5)*1);R(g,"#e08a3a",p[0]+1,p[1]-30+wv,10,6);R(g,"#05070b",p[0]+4,p[1]-28+wv,3,2);ringP(g,p[0],p[1],10,"#4a3020",14);}
  else if(k==="sign"){R(g,"#05070b",p[0]-1,p[1]-16,2,16);R(g,"#05070b",p[0]-9,p[1]-22,18,8);R(g,"#d9c23c",p[0]-8,p[1]-21,16,6);R(g,"#05070b",p[0]-6,p[1]-19,12,1);}
  else if(k==="crane"){R(g,"#05070b",p[0]-2,p[1]-64,5,64);for(var y=0;y<64;y+=6)line(g,"#e08a3a",p[0]-2,p[1]-y,p[0]+2,p[1]-y-6);R(g,"#05070b",p[0]-30,p[1]-66,46,4);R(g,"#e08a3a",p[0]-29,p[1]-65,44,2);R(g,"#05070b",p[0]-26,p[1]-62,1,20);R(g,"#566273",p[0]-29,p[1]-42,7,5);}
  else if(k==="boat"){poly(g,"#05070b",[[p[0]-26,p[1]-6],[p[0]+26,p[1]-6],[p[0]+18,p[1]+6],[p[0]-20,p[1]+6]]);poly(g,"#566273",[[p[0]-24,p[1]-5],[p[0]+24,p[1]-5],[p[0]+17,p[1]+4],[p[0]-19,p[1]+4]]);R(g,"#05070b",p[0]-8,p[1]-20,16,15);R(g,"#aab5c2",p[0]-7,p[1]-19,14,13);R(g,"#27b4e0",p[0]-5,p[1]-16,10,2);}
  else if(k==="spire"){poly(g,"#05070b",[[p[0]-7,p[1]],[p[0]+7,p[1]],[p[0]+5,p[1]-30],[p[0]+2,p[1]-24],[p[0]-1,p[1]-38],[p[0]-5,p[1]-27]]);poly(g,"#262e3b",[[p[0]-5,p[1]-1],[p[0]+5,p[1]-1],[p[0]+4,p[1]-28],[p[0]+2,p[1]-22],[p[0]-1,p[1]-35],[p[0]-4,p[1]-26]]);R(g,"#3a4455",p[0]-4,p[1]-20,2,18);}
  else if(k==="trike"){g.drawImage(SPR.trike,p[0]-SPR.trike.width/2,p[1]-SPR.trike.height+3);}}
function drawSam(g,P,alpha,now){var p=P(sam.x,sam.y),fr=sam.moving?Math.floor(sam.anim)%4:0,bob=sam.moving&&(fr&1)?-1:0,cr=sam.crouch,h=cr?20:25;
  g.save();g.globalAlpha=alpha*(sam.hidden?0.75:1);
  if(alpha>=1){g.fillStyle="#07090e";g.fillRect(p[0]-6,p[1],13,2);if(sam.silent)ringP(g,p[0],p[1],13,"#28b8e0");}
  if(carry.length){g.drawImage(SPR.crateMini,p[0]-sam.face*7-3,p[1]-h-2+bob);if(carry.length>1)g.drawImage(SPR.crateMini,p[0]-sam.face*7-3,p[1]-h-8+bob);}
  if(sam.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(SPR.sam[fr],-8,p[1]-h+bob,16,h);}else g.drawImage(SPR.sam[fr],p[0]-8,p[1]-h+bob,16,h);g.restore();
  if(alpha>=1){var sx=p[0]+sam.face*5-1,sy=p[1]-h+8+bob;if(sam.odra){g.fillStyle=((now*14)|0)%2?"#c75a3a":"#9cf2ff";g.fillRect(sx+3*sam.face-1,sy-1,3,3);}else{g.fillStyle="#9cf2ff";g.fillRect(sx+3*sam.face,sy,1,1);}
    if(sam.stun>0)FONT.draw(g,"!",p[0]-2,p[1]-38,"#c75a3a","#05070b");}}
var alerts=[];
function drawMule(g,P,m,now){var p=P(m.x,m.y),fr=Math.floor(m.anim)%4,spr=MULE[m.state==="alert"?0:fr];
  g.fillStyle="#07090e";g.fillRect(p[0]-6,p[1],13,2);g.save();if(m.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(spr,-10,p[1]-40);}else g.drawImage(spr,p[0]-10,p[1]-40);g.restore();
  if(m.state==="alert"||m.state==="chase"){var bob=m.state==="alert"?Math.round(-Math.min(1,(0.7-m.st)*6)*4):0;alerts.push([p[0],Math.max(40,p[1]-56+bob),now]);}
  else if(m.state==="return"){FONT.draw(g,"?",p[0]-2,p[1]-52,"#d6b247","#05070b");}}
function drawCone(g,P,m,now){if(m.state!=="patrol"&&m.state!=="return")return;var hid=sam.hidden;g.fillStyle=hid?"#4a4030":"#d6b247";
  for(var r=0.6;r<=3.8;r+=0.38)for(var a=-0.6;a<=0.6;a+=0.4/r){var x=m.x+Math.cos(m.fa+a)*r,y=m.y+Math.sin(m.fa+a)*r;var q=P(x,y);if(((q[0]+q[1])&1)===0)g.fillRect(q[0],q[1],1,1);}
  if(m.pr>0){var p=P(m.x,m.y);ringP(g,p[0],p[1],m.pr*22.6,"#e08a3a");if(m.pr>0.4)ringP(g,p[0],p[1],(m.pr-0.3)*22.6,"#86691f");}}
function drawBT(g,P,b,now){var p=P(b.x,b.y),dd=Math.hypot(b.x-sam.x,b.y-sam.y),bob=Math.round(Math.sin(now*2+b.i)*2),fr=Math.floor(now*2+b.i)%2,vis=b.rev>0,near=dd<3.2;
  if(vis||near){g.globalAlpha=near&&!vis?0.55+0.25*Math.sin(now*9):1;g.fillStyle="#07090e";g.fillRect(p[0]-9,p[1]+1,19,3);var spr=vis?SPR.btCyan[fr]:SPR.bt[fr];
    g.save();if(b.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(spr,-10,p[1]-34+bob);}else g.drawImage(spr,p[0]-10,p[1]-34+bob);g.restore();g.globalAlpha=1;
    if(b.state==="chase")FONT.draw(g,"!",p[0]-2,p[1]-44+bob,"#c75a3a","#05070b");else if(sam.silent&&dd<5)FONT.draw(g,"?",p[0]-2,p[1]-44+bob,"#78838f","#05070b");}
  else{g.fillStyle="#10141c";for(var i=0;i<5;i++)g.fillRect(p[0]+Math.round(Math.sin(now*1.7+i*1.3)*7),p[1]-Math.round(8+Math.abs(Math.sin(now+i))*12),1,1);}}
function edgeMark(g,P,wx,wy,col,lbl,now){var p=P(wx,wy);if(p[0]>=10&&p[0]<=246&&p[1]>=44&&p[1]<=184)return false;var cx=128,cy=112,dx=p[0]-cx,dy=p[1]-cy,s=Math.min(Math.abs(118/(dx||1e-6)),Math.abs(68/(dy||1e-6)));
  var x=Math.round(cx+dx*s),y=Math.round(cy+dy*s);R(g,"#05070b",x-3,y-3,7,7);R(g,((now*3)|0)%2?col:"#ffffff",x-2,y-2,5,5);
  if(lbl){var w=lbl.length*6,lx=Math.max(4,Math.min(252-w,x-w/2)),ly=y<100?y+6:y-13;FONT.draw(g,lbl,Math.round(lx),ly,col,"#05070b");}return true;}
/* ---------------- main draw ---------------- */
EP2.draw=function(g){
  if(CUFF.isOpen()){CUFF.draw(g);return;}
  if(mapOpen){drawMap(g);return;}alerts=[];
  var now=performance.now()/1000,c0=[(cam.x-cam.y)*16,(cam.x+cam.y)*8],ox=Math.round(128-c0[0]),oy=Math.round(116-c0[1]);
  function P(x,y){return [Math.round((x-y)*16+ox),Math.round((x+y)*8+oy)];}
  R(g,"#0a0d13",0,0,256,224);
  function inv(sx,sy){var u=(sx-ox)/16,v=(sy-oy)/8;return [(u+v)/2,(v-u)/2];}
  var cs=[inv(-40,-40),inv(296,-40),inv(-40,300),inv(296,300)],x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;cs.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});
  x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(W-1,Math.ceil(x1));y1=Math.min(HH-1,Math.ceil(y1));
  for(var cy=y0>>4;cy<=y1>>4;cy++)for(var cx=x0>>4;cx<=x1>>4;cx++){var ci=cy*CW+cx,o=P(cx*16,cy*16);if(o[0]+256<-10||o[0]-256>266||o[1]>234||o[1]+256<-10)continue;g.drawImage(chunkCanvas(ci),o[0]-256,o[1]);}
  if(hint){var hr=8;for(var hy=Math.floor(hint.y-hr);hy<=hint.y+hr;hy++)for(var hx=Math.floor(hint.x-hr);hx<=hint.x+hr;hx++){if(Math.hypot(hx+0.5-hint.x,hy+0.5-hint.y)>hr)continue;var tt=tileAt(hx,hy),col=tt===T.DP||tt===T.GAP||tt===T.SEA||tt===T.GZ?"#c75a3a":tt===T.SH||tt===T.TA?"#d6b247":tt===T.TG?"#7d8c4f":null;
      if(col&&((now*4)|0)%4!==0){var q=P(hx+0.5,hy+0.5);line(g,col,q[0]-8,q[1],q[0],q[1]-4);line(g,col,q[0],q[1]-4,q[0]+8,q[1]);line(g,col,q[0]+8,q[1],q[0],q[1]+4);line(g,col,q[0],q[1]+4,q[0]-8,q[1]);}}}
  var sp=P(sam.x,sam.y),sk=sam.x+sam.y,ents=[];
  for(var ty=y0;ty<=y1;ty++)for(var tx=x0;tx<=x1;tx++){var t=tileAt(tx,ty);if(t!==T.MT&&t!==T.CL&&t!==T.TR&&t!==T.TG)continue;var q=P(tx+0.5,ty+0.5);if(q[0]<-24||q[0]>280||q[1]<-16||q[1]>270)continue;ents.push({k:tx+ty+1,t:t,x:tx,y:ty,sx:q[0],sy:q[1]});}
  LMK.forEach(function(L){if(L.h<0)return;if(Math.abs(L.x-sam.x)+Math.abs(L.y-sam.y)>40)return;var fx=L.x+L.h+1,fy=L.y+L.h+1,k=fx+fy-0.5;
    if(sam.x>=fx||sam.y>=fy)k=Math.min(k,sk-0.05);else if(sam.x>L.x-L.h&&sam.y>L.y-L.h)k=k;else k=Math.max(k,sk+0.05);ents.push({k:k,f:function(){drawLM(g,P,L,now);}});
    if(L.term){var tp=L.term;ents.push({k:tp[0]+tp[1]+1,f:function(){var q=P(tp[0]+0.5,tp[1]+0.5),dl=carry.some(function(id){return ORD[id].to===L.k;});if(dl){ringP(g,q[0],q[1]+2,18+Math.sin(now*4)*2,"#9cf2ff");ringP(g,q[0],q[1]+2,13,"#27b4e0");}
      g.drawImage(SPR.terminal,q[0]-SPR.terminal.width/2,q[1]-SPR.terminal.height+4);}});}});
  for(var cy2=y0>>4;cy2<=y1>>4;cy2++)for(var cx2=x0>>4;cx2<=x1>>4;cx2++){var dl2=CHD[cy2*CW+cx2];if(!dl2)continue;dl2.forEach(function(e){var k=e[0]==="box"?e[1]+e[2]+2:e[1]+e[2];ents.push({k:k,f:function(){drawDet(g,P,e,now);}});});}
  mules.forEach(function(m){if(Math.abs(m.x-sam.x)+Math.abs(m.y-sam.y)<30){ents.push({k:m.x+m.y-3,f:function(){drawCone(g,P,m,now);}});ents.push({k:m.x+m.y,f:function(){drawMule(g,P,m,now);}});}});
  bts.forEach(function(b){if(b.gone&&!(b.diss>0))return;if(Math.abs(b.x-sam.x)+Math.abs(b.y-sam.y)<26)ents.push({k:b.x+b.y,f:function(){if(b.gone)drawDiss(g,P,b,now);else drawBT(g,P,b,now);}});});
  grens.forEach(function(p){ents.push({k:p.x+p.y+0.3,f:function(){drawGren(g,P,p);}});});
  bursts.forEach(function(bu){ents.push({k:bu.x+bu.y+0.6,f:function(){drawBurst(g,P,bu);}});});
  drops.forEach(function(d){ents.push({k:d.x+d.y,f:function(){var q=P(d.x,d.y),bob=Math.round(Math.sin(now*5)*1);ringP(g,q[0],q[1],11,"#d9c23c");g.drawImage(SPR.crate,q[0]-11,q[1]-18+bob);FONT.draw(g,"\u25BC",q[0]-3,q[1]-30+bob,"#d9c23c","#05070b");}});});
  wps.forEach(function(w,i){ents.push({k:w.x+w.y,f:function(){var q=P(w.x,w.y);ringP(g,q[0],q[1],10,"#27b4e0");g.globalAlpha=0.6;R(g,"#27b4e0",q[0]-1,q[1]-34,3,34);R(g,"#9cf2ff",q[0],q[1]-34,1,34);g.globalAlpha=1;FONT.draw(g,String(i+1),q[0]-2,q[1]-44,"#9cf2ff","#05070b");}});});
  ents.push({k:sk,f:function(){drawSam(g,P,1,now);}});
  ents.sort(function(a,b){return a.k-b.k;});
  for(var i=0;i<ents.length;i++){var e=ents[i];if(e.f){e.f();continue;}
    var fade=e.k>sk+0.3&&Math.abs(e.sx-sp[0])<22&&e.sy+8>sp[1]-28&&e.sy-38<sp[1]+2;if(fade)g.globalAlpha=0.42;
    if(e.t===T.MT)g.drawImage(SPR.cliffTall,e.sx-16,e.sy-38);else if(e.t===T.CL)g.drawImage(SPR.cliff,e.sx-16,e.sy-24);else if(e.t===T.TR)g.drawImage(TREES[(e.x*7+e.y)&1],e.sx-11,e.sy-33);else g.drawImage(TUFT,e.sx-14,e.sy-9);
    if(fade)g.globalAlpha=1;}
  if(pulse){ringP(g,sp[0],sp[1],pulse.r*22.6,"#9cf2ff");ringP(g,sp[0],sp[1],pulse.r*22.6-3,"#28b8e0");}
  if(blipT>0&&((now*6)|0)%3)blips.forEach(function(b){var q=P(b.x,b.y),col=b.k==="M"?"#ffc070":"#9cf2ff";R(g,col,q[0]-8,q[1]-30,3,1);R(g,col,q[0]-8,q[1]-30,1,3);R(g,col,q[0]+6,q[1]-30,3,1);R(g,col,q[0]+8,q[1]-30,1,3);R(g,col,q[0]-8,q[1]+2,3,1);R(g,col,q[0]-8,q[1],1,3);R(g,col,q[0]+6,q[1]+2,3,1);R(g,col,q[0]+8,q[1],1,3);});
  if(tf>0.05){var n=Math.round(20+130*tf);g.fillStyle="#8fa6b8";for(var j=0;j<n;j++){var r=rainP[j];r.y+=r.s*0.016;r.x-=r.s*0.006;if(r.y>230){r.y=-6;r.x=(r.x*7+now*50)%316;}if(r.x<-6)r.x+=268;g.fillRect(Math.round(r.x),Math.round(r.y),1,3);}
    if(tf>0.4)g.drawImage(SPR.fade[0],0,0);g.drawImage(SPR.vig,0,0);}
  if(sam.silent)g.drawImage(SPR.vig,0,0);
  drawSam(g,P,0.45,now);g.fillStyle=((now*3)|0)%2?"#9cf2ff":"#28b8e0";g.fillRect(sp[0]-1,sp[1]-(sam.crouch?28:33),2,2);
  var mo=mainOrder();if(mo){var dL=LM[ORD[mo].to];edgeMark(g,P,dL.term[0]+0.5,dL.term[1]+0.5,"#d6b247",dL.s,now);}
  if(wps.length)edgeMark(g,P,wps[0].x,wps[0].y,"#9cf2ff","WP1",now);
  drops.forEach(function(d){edgeMark(g,P,d.x,d.y,"#d9c23c",null,now);});
  hud(g,now);
  if(blipT>0)radar(g,now);
  if(banner&&!codec&&!res){banner.t-=1/60;var L=banner.L;if(banner.t<=0)banner=null;else{var bh=banner.first?26:16;UI.box(g,4,36,248,bh,"#0d3a52");FONT.center(g,L.n,40,"#e8eef4","#05070b");if(banner.first)FONT.center(g,"DISCOVERED - "+L.sub,50,"#d6b247","#05070b");}}
  alerts.forEach(function(a){var x=a[0],y=a[1];R(g,"#05070b",x-8,y-1,17,19);R(g,"#c75a3a",x-7,y,15,17);R(g,"#7a2a1c",x-7,y+14,15,3);poly(g,"#05070b",[[x-3,y+17],[x+3,y+17],[x,y+22]]);FONT.draw(g,"!",x-2,y+5,((a[2]*8)|0)%2?"#ffc070":"#ffffff","#05070b");});
  if(gearBanner){if(!res&&!codec)gearBanner.t-=1/60;if(gearBanner.t<=0)gearBanner=null;else if(!res&&!codec){UI.box(g,4,66,248,26,"#0b0f16");FONT.center(g,"NEW PORTER GEAR UNLOCKED",70,"#ffe89a","#05070b");FONT.center(g,"AT WAYSTATION WEST OF CAPITAL KNOT!",80,"#7ff6ea","#05070b");}}
  if(prompt&&!res&&!codec){var pp=P(prompt.x,prompt.y),w=prompt.t.length*6+8,bx=Math.max(2,Math.min(256-w-2,pp[0]-w/2)),by=Math.max(banner?66:38,pp[1]-58);UI.box(g,bx,by,w,16);FONT.draw(g,prompt.t,bx+4,by+4,"#9cf2ff");}
  if(toasts.length&&!codec&&!res){var ts=toasts[0],tl=FONT.wrap((UI.names[ts.who]||ts.who)+": "+ts.text,39).slice(0,3),th=tl.length*10+8;UI.box(g,4,190-th,248,th,"#0b0f16");tl.forEach(function(s,i){FONT.draw(g,s,10,194-th+i*10,i===0?"#e8eef4":"#e8eef4","#05070b");});var nm=(UI.names[ts.who]||ts.who)+":";FONT.draw(g,nm,10,194-th,UI.colors[ts.who]||"#9cf2ff","#05070b");}
  if(res)drawRes(g,now);
  if(ferry)drawFerry(g);
  if(codec)drawCodec(g,now);
  if(fade.t>0)UI.fade(g,Math.min(1,(1.6-fade.t)*1.8));
};
function hud(g,now){var blink=((now*6)|0)%2;
  UI.box(g,4,4,108,30);FONT.draw(g,"BLOOD",10,9,"#e08a6a","#05070b");UI.bar(g,58,9,48,6,sam.blood/100,"#c75a3a","#7d2f22");
  FONT.draw(g,"STAMINA",10,21,sam.silent?"#9cf2ff":"#d6e0a0","#05070b");UI.bar(g,58,21,48,6,sam.stam/rpg.end,sam.silent?"#28b8e0":sam.jogging?"#d6b247":"#7d8c4f",sam.silent?"#17607c":"#3f4e2c");
  var md=sam.silent?"SILENT":sam.hidden?"HIDDEN":sam.crouch?"CROUCH":jog?(sam.jogLock>0?"WINDED":"JOG"):"WALK",mc=sam.silent||sam.hidden?"#0d3a52":jog&&!sam.crouch?"#3a3010":"#131a26";
  UI.box(g,116,4,56,16,mc);FONT.draw(g,md,144-md.length*3,8,sam.silent||sam.hidden?(blink?"#9cf2ff":"#ffffff"):jog?"#d6b247":"#aab5c2","#05070b");
  var hi=sam.nearBT<6,on=BBL.on();UI.box(g,176,4,76,30);g.drawImage(SPR.podAmber,180,8,10,9);if(hi&&blink)R(g,"#c75a3a",183,11,4,3);
  FONT.draw(g,on?(hi?"STRESS":sam.nearBT<12?"UNEASY":"BB CALM"):"NO LINK",194,8,hi?(blink?"#c75a3a":"#ffc070"):"#c9e6a0","#05070b");
  if(drops.length&&!carry.length)FONT.draw(g,blink?"DROPPED!":"",182,20,"#d9c23c","#05070b");else FONT.draw(g,"CARGO "+kg()+"KG",182,20,drops.length&&blink?"#d9c23c":"#e8eef4","#05070b");
  UI.box(g,4,192,248,28);var mo=mainOrder();FONT.draw(g,mo?"EP2: ORDER NO. "+ORD[mo].no:"EP2: FREE ROAM",11,197,"#9cf2ff","#05070b");FONT.draw(g,"LADDER X"+st.ladders,190,197,st.ladders?"#9cf2ff":"#78838f","#05070b");
  var obj;if(drops.length)obj="GRAB YOUR DROPPED CARGO";else if(mo){var L=LM[ORD[mo].to],d=Math.round(Math.hypot(L.term[0]+0.5-sam.x,L.term[1]+0.5-sam.y)*10);obj="TO "+L.s+"  "+d+"M";if(carry.length>1)obj+="  +SIDE";}else obj="EXPLORE THE EASTERN REGION";
  FONT.draw(g,obj,11,208,"#d6b247","#05070b");}
function radar(g,now){var cx=228,cy=60,r=20;for(var y=-r;y<=r;y++)for(var x=-r;x<=r;x++){if(x*x+y*y>r*r)continue;if(((x+y)&1)===0)Px(g,"#0b0f16",cx+x,cy+y);}
  ringP(g,cx,cy,r,"#27b4e0",48);ringP(g,cx,cy,r,"#27b4e0",48);g.fillStyle="#17607c";for(var a=0;a<40;a++){var an=a/40*6.283;g.fillRect(Math.round(cx+Math.cos(an)*r*0.5),Math.round(cy+Math.sin(an)*r*0.5),1,1);}
  var sw=now*4;line(g,"#17607c",cx,cy,Math.round(cx+Math.cos(sw)*r),Math.round(cy+Math.sin(sw)*r));R(g,"#ffffff",cx-1,cy-1,2,2);
  blips.forEach(function(b){var dx=b.x-sam.x,dy=b.y-sam.y,sx=(dx-dy)*1.0,sy=(dx+dy)*0.5,l=Math.hypot(sx,sy*1),k=r/14;var px=Math.round(cx+sx*k),py=Math.round(cy+sy*k);if(Math.hypot(px-cx,py-cy)>r-1)return;R(g,"#05070b",px-1,py-1,4,4);R(g,b.k==="M"?"#ffc070":"#9cf2ff",px,py,2,2);});
  FONT.draw(g,"SCAN",cx-12,cy+r+2,"#9cf2ff","#05070b");}
function drawRes(g,now){var r=res;UI.box(g,16,40,224,128,"#0d3a52");FONT.center(g,r.ids.map(function(id){return "ORDER NO. "+ORD[id].no;}).join(" + ")+" COMPLETE",50,"#9cf2ff","#05070b");
  FONT.center(g,"DELIVERED",62,"#e8eef4","#05070b",2);FONT.center(g,r.ids.map(function(id){return ORD[id].name;}).join(", "),84,"#aab5c2","#05070b");FONT.center(g,"TO "+r.L.s,96,"#aab5c2","#05070b");
  for(var hh=0;hh<3;hh++)g.drawImage(SPR.heart,100+hh*20,104);FONT.center(g,"LIKES + "+r.likes,122,"#d6b247","#05070b");
  if(r.ups){FONT.center(g,"PORTER LEVEL UP!",134,((now*5)|0)%2?"#ffc070":"#ffffff","#05070b");FONT.center(g,"LV "+r.rpg.lvl+"  CARRY+10 END+10 BAL+1",146,"#9cf2ff","#05070b");}else FONT.center(g,"PORTER LV "+r.rpg.lvl,136,"#9cf2ff","#05070b");
  if(r.unlock)FONT.center(g,"UNLOCKED: HEMATIC GRENADES X4",157,"#ffc070","#05070b");else if(r.nx.length)FONT.center(g,"NEW: "+r.nx.map(function(id){return "NO."+ORD[id].no+(ORD[id].side?" (SIDE)":"");}).join(" "),157,"#d6b247","#05070b");}
function drawCodec(g,now){var c=codec;g.drawImage(SPR.fade[1],0,0);UI.box(g,4,20,248,146,"#0b0f16");
  UI.box(g,10,28,58,58,"#0d3a52");g.drawImage(SPR.portraits.SAM,13,31,52,52);UI.box(g,188,28,58,58,c.who==="AMELIE"?"#2a1416":"#0d3a52");
  var pp=SPR.portraits[c.who]||SPR.portraits.SAM;if(c.who==="AMELIE"){g.globalAlpha=0.75+0.25*Math.sin(now*13);g.drawImage(pp,191,31,52,52);g.globalAlpha=1;for(var i=0;i<4;i++)R(g,"#9cf2ff",191+((now*40+i*13)|0)%46,31+((i*17+now*30)|0)%52,6,1);}else g.drawImage(pp,191,31,52,52);
  for(var y=31;y<83;y+=3){g.fillStyle="rgba(5,7,11,0.25)";g.fillRect(13,y,52,1);g.fillRect(191,y,52,1);}
  FONT.center(g,"CHIRAL LINK",34,"#9cf2ff","#05070b");for(var b=0;b<5;b++){var on=b<3+((now*3)|0)%3;R(g,on?"#27b4e0":"#17607c",104+b*10,62-b*4,6,8+b*4);}
  FONT.center(g,UI.names[c.who]||c.who,76,UI.colors[c.who]||"#e8eef4","#05070b");
  var ls=FONT.wrap(c.text,38),n=Math.floor(c.t*45),k=0;ls.forEach(function(s,i){var v=Math.max(0,Math.min(s.length,n-k));k+=s.length+1;if(v>0)FONT.draw(g,s.slice(0,v),12,94+i*10,"#e8eef4","#05070b");});
  if(c.t>0.5&&((now*3)|0)%2)FONT.draw(g,"\u25BC",236,152,"#9cf2ff");}
/* ---------------- Episode 2 title card ---------------- */
function tdraw(g,Tt,b,tb){R(g,"#0b0f16",0,0,256,224);for(var i=0;i<6;i++)R(g,["#0d1018","#10141c","#141a24","#1a2130","#212a3a","#283244"][i],0,12+i*16,256,16);
  for(var L=0;L<3;L++){var base=[110,124,140][L],k=["#1b212c","#161b24","#10141c"][L];for(var x=0;x<256;x++){var y=Math.round(base+[14,10,7][L]*Math.sin(x*[0.021,0.04,0.07][L]+L*2)+[5,4,3][L]*Math.sin(x*0.13+L));R(g,k,x,y,1,224-y);}}
  dome(g,206,128,22,13,"#566273","#7b8797");R(g,"#27b4e0",184,128,44,1);R(g,"#05070b",205,98,2,16);R(g,((Tt*2)|0)%2?"#9cf2ff":"#05070b",204,96,4,3);
  R(g,"#262e3b",0,150,256,74);for(var y2=152;y2<224;y2+=6)R(g,"#1b212c",0,y2,256,1);
  if(b>=3){g.globalAlpha=0.2+0.15*Math.sin(Tt*7);g.drawImage(SPR.amelie[0],30,82,32,52);g.globalAlpha=1;for(var j=0;j<3;j++)R(g,"#9cf2ff",30+((Tt*30+j*11)|0)%32,84+j*15,8,1);}
  g.drawImage(SPR.crate,160,116,22,18);g.save();g.translate(150,0);g.scale(-1,1);g.drawImage(SPR.sam[((Tt*4)|0)%4],-24,104,48,78);g.restore();
  g.fillStyle="#8fa6b8";for(var q=0;q<50;q++){var sp=160+(q*13)%80,xx=((q*53-Tt*20)%280+280)%280-10,yy=((Tt*sp+q*41)%240)-8;g.fillRect(Math.round(xx),Math.round(yy),1,3);}
  if(b===0){UI.box(g,24,40,208,52,"#0b0f16");FONT.center(g,"EPISODE 2",50,"#9cf2ff","#05070b",2);FONT.center(g,"AMELIE",72,"#e0675a","#05070b",2);}}
CUT.acts["ep2-title"]={id:"ep2-title",title:"EPISODE 2: AMELIE",rain:0.4,mood:"calm",draw:tdraw,beats:[
  {t:"auto",dur:3.4,onEnter:function(){SND.rain(0.4);SND.chime();}},
  {t:"say",who:"DIEHARDMAN",text:"Capital Knot is on the network. The rest of the country is still dark. Port Knot, far to the southwest, is the next foothold."},
  {t:"say",who:"DIEHARDMAN",text:"Facilities along the way come first: the Waystation, then the Distribution Center. Carry the cargo, connect them, keep moving west."},
  {t:"say",who:"SAM",text:"And she's out past all of it."},
  {t:"say",who:"DIEHARDMAN",text:"Every knot you tie brings Amelie closer. Watch for MULEs out there: porters who quit delivering and started stealing cargo instead."},
  {t:"say",who:"SAM",text:"Thieves with sensors. Great."},
  {t:"auto",dur:2.2,card:"ORDER NO. 4 - TO THE WAYSTATION"}]};
})();
