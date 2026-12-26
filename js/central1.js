/* Central Region 1 - playable test scene (sandbox).
   Uses the 752x1552 tile world from js/central1-map.js, streamed as 16x16 chunks with a capped LRU canvas cache.
   Sandbox gear: infinite-ammo Hematic Grenade Launcher with auto-lock aiming, regenerating blood, rideable Reverse Trike,
   and Fragile Jump fast travel from the Cufflinks map. Original 16-bit designs. */
(function(){
'use strict';
var M=window.CR1,T=M.T,X=window.CR1X,GFX=window.CR1GFX,RPG=window.C1RPG;
function rpgMods(){return RPG?RPG.getMods(sv):{carryBonus:0,speedMult:1,stamDrainMult:1,stamRegenMult:1,doomsScan:0,btDmgMult:1,wepDmgMult:1,wepCdMult:1,likesMult:1,cgMult:1,vehSpeedMult:1,jumpMult:1,ignoreTerrain:false,noDrop:false,skelKind:'speed'};}
var H=SPR.helpers,cv=H.cv,R=H.R,Px=H.Px,poly=H.poly,line=H.line;
var W=M.W,HH=M.H,CW=M.CW,CACHE=12,TCACHE=48;
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
var SK="dsd16_c1_v1";
/* v28: shared global progression flag set by Episode 2 at Waystation West of Capital Knot */
function wsUnlocked(){try{var v=localStorage.getItem("ds_waystation_unlocked");if(v==="true"||v==="1")return true;}catch(e){}return false;}
var WS_LOCK_MSG="UNLOCK AT WAYSTATION WEST";
function h2(x,y){var n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+0x9e3779b9;n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return (n>>>0)/4294967296;}

/* ---------------- chunks ---------------- */
var tileC={},tileOrder=[],cvC={},cvOrder=[],builds=0;
function chunkTiles(ci){var t=tileC[ci];if(t)return t;var cx=ci%CW,cy=(ci/CW)|0;t=M.generateChunk(cx,cy);tileC[ci]=t;tileOrder.push(ci);
  while(tileOrder.length>TCACHE){delete tileC[tileOrder.shift()];}return t;}
function tileAt(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=W||y>=HH)return T.VOID;return chunkTiles((y>>4)*CW+(x>>4))[(y&15)*16+(x&15)];}
function dia(g,cx,cy,col,a){g.globalAlpha=a;poly(g,col,[[cx,cy-8],[cx+16,cy],[cx,cy+8],[cx-16,cy]]);g.globalAlpha=1;}
function flat(g,t,x,y,cx,cy){if(GFX){GFX.paintTile(g,T,t,x,y,cx,cy,tileAt,powered,M.inMule,W,HH);return;}var hh=h2(x+11,y+5),img;
  if(t===T.VOID){dia(g,cx,cy,"#05060a",1);return;}
  if(t===T.G||t===T.TG||t===T.FO||t===T.BT||t===T.PAD)img=SPR.grass[Math.floor(hh*30)%3];
  else if(t===T.RK||t===T.RIM||t===T.CL||t===T.GATE)img=SPR.rock[hh<0.5?0:1];
  else if(t===T.HILL||t===T.RAMP)img=SPR.rock[hh<0.5?0:1];
  else if(t===T.SEA)img=SPR.water[2];
  else if(t===T.PA)img=SPR.path;
  else if(t===T.SH||t===T.DP)img=SPR.water[t===T.DP?1:0];
  else if(t===T.MT||t===T.SC)img=SPR.rock[hh<0.5?0:1];
  if(t===T.GAP){dia(g,cx,cy,"#05070b",1);poly(g,"#10141c",[[cx,cy-4],[cx+9,cy],[cx,cy+4],[cx-9,cy]]);poly(g,"#1c2230",[[cx,cy-2],[cx+5,cy],[cx,cy+2],[cx-5,cy]]);return;}
  else if(t===T.BU)img=SPR.conc[1];
  else img=SPR.grass[0];
  g.drawImage(img,cx-16,cy-8);
  if(t===T.PA){roadPaint(g,x,y,cx,cy,hh);}
  if(t===T.DP){dia(g,cx,cy,"#05121c",0.5);if(hh>0.7){g.fillStyle="#3f6f9a";g.fillRect(cx-4,cy,5,1);}}
  else if(t===T.SH){dia(g,cx,cy,"#3f86a8",0.28);if(hh>0.55){g.fillStyle="#bfe6f2";g.fillRect(cx-3,cy+1,4,1);}if(hh<0.2){g.fillStyle="#8a8060";g.fillRect(cx+2,cy-2,2,1);}}
  else if(t===T.SC){dia(g,cx,cy,"#5a5648",0.45);g.fillStyle="#8a8674";if(hh>0.4)g.fillRect(cx-5,cy-1,2,1);if(hh>0.7)g.fillRect(cx+3,cy+2,2,1);g.fillStyle="#2e2c26";if(hh<0.5)g.fillRect(cx+1,cy-2,1,1);}
  else if(t===T.MT){dia(g,cx,cy,"#2a2c30",0.35);}
  if(t!==T.SEA&&t!==T.PA&&t!==T.BU&&t!==T.PAD&&M.inMule((x+0.5)/W,(y+0.5)/HH)){dia(g,cx,cy,'#b08c34',0.42);}
  if(t===T.SEA){dia(g,cx,cy,"#0d3a52",0.35);if(hh>0.8){g.fillStyle="#4f86b0";g.fillRect(cx-4,cy,6,1);}}
  else if(t===T.RIM){dia(g,cx,cy,"#b9b7a2",0.28);}
  else if(t===T.CL){dia(g,cx,cy,"#05070b",0.35);}
  else if(t===T.TG)dia(g,cx,cy,"#2c3622",0.4);
  else if(t===T.FO)dia(g,cx,cy,"#0b1208",0.35);
  else if(t===T.BT){dia(g,cx,cy,"#6a3f86",0.42);if(hh>0.86){g.fillStyle="#9a6cc0";g.fillRect(cx-1,cy-1,2,1);}}
  else if(t===T.HILL){dia(g,cx,cy,"#8a6a3e",0.55);}
  else if(t===T.RAMP){dia(g,cx,cy,"#c2a26a",0.6);}
  else if(t===T.PAD){dia(g,cx,cy,"#27b4e0",0.55);}
  else if(t===T.GATE){dia(g,cx,cy,"#d6b247",0.5);}
}
function chunkCanvas(ci){var c=cvC[ci];if(c){var j=cvOrder.indexOf(ci);if(j>=0&&j!==cvOrder.length-1){cvOrder.splice(j,1);cvOrder.push(ci);}return c;}
  var t=chunkTiles(ci),o=cv(512,256),g=o[1],X=(ci%CW)*16,Y=((ci/CW)|0)*16;
  for(var ly=0;ly<16;ly++)for(var lx=0;lx<16;lx++)flat(g,t[ly*16+lx],X+lx,Y+ly,256+(lx-ly)*16,(lx+ly+1)*8);
  cvC[ci]=o[0];cvOrder.push(ci);builds++;while(cvOrder.length>CACHE){delete cvC[cvOrder.shift()];}return o[0];}

/* ---------------- sprites ---------------- */
function muleSpr(f){var o=cv(20,40),g=o[1];
  R(g,"K",13,0,3,22);R(g,"#566273",14,1,1,20);R(g,"#e08a3a",13,0,3,3);R(g,"#ffc070",14,0,1,1);
  R(g,"K",4,13,11,10);R(g,"#3f4636",5,14,9,8);R(g,"#2c3328",5,19,9,3);R(g,"#4f5844",6,14,5,2);R(g,"K",6,17,7,2);R(g,"#ffc070",7,17,5,1);
  R(g,"K",3,22,13,11);R(g,"#4a4f42",4,23,11,9);R(g,"#6a6f5a",5,23,4,4);R(g,"#6a6f5a",10,23,4,4);R(g,"#e08a3a",4,30,11,1);R(g,"#262e3b",4,31,11,1);
  R(g,"K",1,23,3,8);R(g,"#3f4636",2,24,1,6);R(g,"K",15,23,3,8);R(g,"#3f4636",16,24,1,6);R(g,"#e08a3a",15,23,3,1);
  var lo=[0,-1,0,1][f],ro=-lo;R(g,"K",5+lo,32,4,7);R(g,"#2c3328",6+lo,32,2,6);R(g,"K",10+ro,32,4,7);R(g,"#2c3328",11+ro,32,2,6);R(g,"K",4+lo,38,6,2);R(g,"K",9+ro,38,6,2);return o[0];}
var MULE=[0,1,2,3].map(muleSpr);
// v12: lighter BT shades so BTs read clearly against the dark purple BT-zone ground
var BTL=SPR.bt.map(function(c){return H.tint(c,"#4a4f66","#c8d4ea");}),BTLC=SPR.bt.map(function(c){return H.tint(c,"#1d5a7a","#9cf2ff");});
function treeSpr(v){var o=cv(22,36),g=o[1];R(g,"K",9,26,4,9);R(g,"#4a4030",10,27,2,8);
  for(var l=0;l<3;l++){var y0=1+l*8,w=5+l*3;for(var yy=0;yy<11;yy++){var hw=Math.max(1,Math.round((yy+1)/11*w));R(g,"K",11-hw-1,y0+yy,hw*2+2,1);R(g,v?"#24301c":"#2c3622",11-hw,y0+yy,hw*2,1);if(yy>1)R(g,"#3f4e2c",11-hw,y0+yy,Math.max(1,hw-1),1);}}return o[0];}
var TREES=[treeSpr(0),treeSpr(1)];
var TUFT=(function(){var o=cv(28,14),g=o[1];for(var i=0;i<13;i++){var x=1+i*2,h=5+((i*7)%6);R(g,"K",x,14-h-1,2,h+1);R(g,i%3?"#5d6d3b":"#7d8c4f",x,14-h,1,h);R(g,"#3f4e2c",x+1,14-h+2,1,h-2);}return o[0];})();
/* Reverse Trike: original 16-bit three-wheeler. dir 0 = screen right-down (+x), 1 = left-down (+y), 2 = left-up (-x), 3 = right-up (-y) */
function trikeSpr(dir,f){var o=cv(40,30),g=o[1],flip=dir===1||dir===2,up=dir>=2;
  function wheel(x,y,big){R(g,"K",x-3,y-4,7,8);R(g,"#1a1d24",x-2,y-3,5,6);R(g,"#3a3f49",x-1,y-2,3,4);R(g,f?"#7b8797":"#566273",x,y-1+(f?1:0),1,2);}
  // body
  R(g,"K",8,9,25,11);R(g,"#2c333d",9,10,23,9);R(g,"#3d4652",9,10,23,2);R(g,"#1f252d",9,16,23,3);
  // battery accent
  R(g,"#0d3a52",14,13,9,3);R(g,f?"#9cf2ff":"#27b4e0",15,14,7,1);
  // seat
  R(g,"K",16,5,9,6);R(g,"#3a2f28",17,6,7,4);
  if(!up){ // front fork + nose to the right
    R(g,"K",30,8,6,10);R(g,"#4a5360",31,9,4,8);R(g,"#d6b247",32,10,2,2);
    wheel(34,19);wheel(7,21);wheel(12,23);
    R(g,"K",27,3,3,7);R(g,"#7b8797",28,4,1,5);R(g,"K",25,2,8,2);
  }else{ // nose away, seen from behind-left: rear wheel prominent
    R(g,"K",5,7,6,9);R(g,"#3a424d",6,8,4,7);
    wheel(8,21);wheel(31,19);wheel(27,22);
    R(g,"K",11,2,3,7);R(g,"#7b8797",12,3,1,5);
  }
  if(flip){var o2=cv(40,30),g2=o2[1];g2.translate(40,0);g2.scale(-1,1);g2.drawImage(o[0],0,0);return o2[0];}
  return o[0];}
var TRIKE=[];for(var d0=0;d0<4;d0++)TRIKE.push([trikeSpr(d0,0),trikeSpr(d0,1)]);
function shelterSpr(){var o=cv(30,30),g=o[1];
  R(g,"K",3,20,24,6);R(g,"#3a4455",4,21,22,4);
  for(var yy=0;yy<12;yy++){var w=Math.round(12*Math.sqrt(Math.max(0,1-(yy/12)*(yy/12))));R(g,"K",15-w-1,20-yy,w*2+2,1);R(g,"#566273",15-w,20-yy,w*2,1);if(w>3)R(g,"#7b8797",15-w+2,20-yy,Math.max(1,Math.round(w*0.5)),1);}
  R(g,"K",12,14,6,7);R(g,"#27b4e0",13,15,4,5);R(g,"#9cf2ff",14,16,1,2);
  R(g,"K",14,2,2,7);R(g,"#7b8797",15,3,1,5);R(g,"#9cf2ff",13,1,4,2);return o[0];}
var SHELTER=shelterSpr();
function gateSpr(){var o=cv(44,40),g=o[1];
  R(g,"K",2,6,6,32);R(g,"#566273",3,7,4,30);R(g,"K",36,6,6,32);R(g,"#566273",37,7,4,30);
  R(g,"K",6,8,32,5);R(g,"#3a4455",7,9,30,3);
  for(var i=0;i<5;i++){R(g,"#7b8797",9+i*6,13,2,22);}
  for(var j=0;j<4;j++){R(g,j%2?"#d6b247":"#3a2f10",8+j*8,20,6,4);}
  R(g,"#c75a3a",20,9,4,3);return o[0];}
var GATE=gateSpr();

/* ---------------- landmarks ---------------- */
var LMK=M.LANDMARKS.map(function(l){return {id:l.id,name:l.name,kind:l.kind,x:l.x,y:l.y,r:l.r,door:[l.x,l.y+l.r+1]};});
var LM={};LMK.forEach(function(l){LM[l.id]=l;});
var WARPS=M.warpPoints;

/* ---------------- explored fog (8x8 macro cells, bitset) ---------------- */
var MX=Math.ceil(W/8),MY=Math.ceil(HH/8),explored;
function exGet(i){return (explored[i>>3]>>(i&7))&1;}
function exSet(i){explored[i>>3]|=1<<(i&7);}
function exEncode(){var s="";for(var i=0;i<explored.length;i+=3){var n=(explored[i]<<16)|((explored[i+1]||0)<<8)|(explored[i+2]||0);s+=btoa(String.fromCharCode((n>>16)&255,(n>>8)&255,n&255));}return s;}
function exDecode(s){explored=new Uint8Array(Math.ceil(MX*MY/8));if(!s)return;try{var b=atob(s);for(var i=0;i<b.length&&i<explored.length;i++)explored[i]=b.charCodeAt(i);}catch(e){}}
function markExplored(){var cx=Math.floor(sam.x)>>3,cy=Math.floor(sam.y)>>3,ch=false;for(var y=cy-2;y<=cy+2;y++)for(var x=cx-2;x<=cx+2;x++)if(x>=0&&y>=0&&x<MX&&y<MY){var i=y*MX+x;if(!exGet(i)){exSet(i);ch=true;}}if(ch)mapDirty=true;}

/* ---------------- state ---------------- */
var C1=window.C1={},sv,sam,cam,trike,mules,bts,shots,bursts,toasts,banner,mapOpen,mapSel,warpFlash,jog,st,tf,lmIn,fade,rainP,pulse,blips,mapDirty=true,mapCv=null,prompt,launchCd,aim,dmgT,labels={},frameTimes=[],blipT=0;

function blocked(x,y,r){r=r||0.22;return !free(x-r,y-r)||!free(x+r,y-r)||!free(x-r,y+r)||!free(x+r,y+r);}
function nearFree(x,y){if(!blocked(x,y))return [x,y];for(var rr=1;rr<16;rr++)for(var a=0;a<16;a++){var px=x+Math.cos(a/16*6.283)*rr*0.5,py=y+Math.sin(a/16*6.283)*rr*0.5;if(!blocked(px,py))return [px,py];}return [x,y];}
function safeWalkable(x,y){
  var cx=Math.max(8,Math.min(W-9,isFinite(x)?x:LM.lake_knot.x+0.5));
  var cy=Math.max(8,Math.min(HH-9,isFinite(y)?y:LM.lake_knot.y+LM.lake_knot.r+2.5));
  if(!blocked(cx,cy))return [cx,cy];
  for(var rr=1;rr<=48;rr++)for(var a=0;a<16;a++){var px=cx+Math.cos(a/16*6.283)*rr*0.5,py=cy+Math.sin(a/16*6.283)*rr*0.5;if(px>=6&&py>=6&&px<W-6&&py<HH-6&&!blocked(px,py))return [px,py];}
  var lk=LM.lake_knot;return nearFree(lk.x+0.5,lk.y+lk.r+2.5);
}
function migrateSaveV27(s){
  if(!s)return;
  if(s.mapVer>=27){s.mapW=W;s.mapH=HH;return;}
  var hasData=(s.x!=null||s.px!=null||s.tx!=null||s.cg||s.likes14||s.rpg||(Array.isArray(s.zips)&&s.zips.length)||(Array.isArray(s.route)&&s.route.length));
  if(!hasData){s.mapVer=27;s.mapW=W;s.mapH=HH;return;}
  var oldW=s.mapW||960,oldH=s.mapH||1984;
  var sx=W/oldW,sy=HH/oldH;
  function clX(v){return +Math.max(4,Math.min(W-5,v*sx)).toFixed(1);}
  function clY(v){return +Math.max(4,Math.min(HH-5,v*sy)).toFixed(1);}
  var ox=(s.x!=null?s.x:s.px),oy=(s.y!=null?s.y:s.py);
  if(isFinite(ox)&&isFinite(oy)){var sp=safeWalkable(ox*sx,oy*sy);s.x=+sp[0].toFixed(2);s.y=+sp[1].toFixed(2);if(s.px!=null)s.px=s.x;if(s.py!=null)s.py=s.y;}
  if(isFinite(s.tx)&&isFinite(s.ty)){var tp=safeWalkable(s.tx*sx,s.ty*sy);s.tx=+tp[0].toFixed(2);s.ty=+tp[1].toFixed(2);}
  if(Array.isArray(s.route)){s.route=s.route.filter(function(p){return Array.isArray(p)&&isFinite(p[0])&&isFinite(p[1]);}).map(function(p){return [clX(p[0]),clY(p[1])];});}
  if(Array.isArray(s.cry)){s.cry=s.cry.filter(function(c){return Array.isArray(c)&&isFinite(c[0])&&isFinite(c[1]);}).map(function(c){return [clX(c[0]),clY(c[1])];});}
  ['signs','gens','shlts'].forEach(function(k){if(Array.isArray(s[k]))s[k]=s[k].map(function(o){if(o&&isFinite(o.x)&&isFinite(o.y)){o.x=clX(o.x);o.y=clY(o.y);}return o;});});
  if(Array.isArray(s.lad)){s.lad=s.lad.map(function(L){if(L&&Array.isArray(L.tiles)){L.tiles=L.tiles.map(function(t){return [Math.max(2,Math.min(W-3,Math.round(t[0]*sx))),Math.max(2,Math.min(HH-3,Math.round(t[1]*sy)))];});}return L;});}
  if(Array.isArray(s.zips)){
    s.zips=s.zips.filter(function(z){return z&&!z.starter&&!z.builtin&&!z.fac&&!z.sh&&isFinite(z.x)&&isFinite(z.y);}).map(function(z){
      var zp=safeWalkable(z.x*sx,z.y*sy);return {x:+zp[0].toFixed(1),y:+zp[1].toFixed(1)};
    });
  }
  s.v23Zips=0;s.v27Zips=0;
  if(s.ex&&oldW!==W){
    try{
      var oldMX=Math.ceil(oldW/8),oldMY=Math.ceil(oldH/8),ob=atob(s.ex);
      var newEx=new Uint8Array(Math.ceil(MX*MY/8));
      for(var ey=0;ey<oldMY;ey++)for(var ex=0;ex<oldMX;ex++){
        var oi=ey*oldMX+ex;if((oi>>3)>=ob.length)continue;
        if((ob.charCodeAt(oi>>3)>>(oi&7))&1){
          var nx=Math.min(MX-1,Math.floor(ex*sx)),ny=Math.min(MY-1,Math.floor(ey*sy));
          var ni=ny*MX+nx;newEx[ni>>3]|=1<<(ni&7);
        }
      }
      var es="";for(var ei=0;ei<newEx.length;ei+=3){var n=(newEx[ei]<<16)|((newEx[ei+1]||0)<<8)|(newEx[ei+2]||0);es+=btoa(String.fromCharCode((n>>16)&255,(n>>8)&255,n&255));}
      s.ex=es;
    }catch(e){s.ex="";}
  }
  s.wc={};s.btcd={};
  s.mapVer=27;s.mapW=W;s.mapH=HH;
  LS.set(SK,s);
}
function say(who,text,t){toasts.length=0;toasts.push({who:who,text:text,t:t||3.2});}
function save(){if(!sv)return;sv.x=sam.x;sv.y=sam.y;sv.tx=trike.x;sv.ty=trike.y;sv.ex=exEncode();sv.time=st.time;sv.vis=lmIn;LS.set(SK,sv);}
function btZoneAt(x,y){return M.inBT((x)/W,(y)/HH);}
function muleAt(x,y){return M.inMule((x)/W,(y)/HH);}
function zoneLevel(){var z=btZoneAt(sam.x,sam.y);if(z)return 1;return 0;}

function spawnBTs(){bts=[];M.BT_ZONES.forEach(function(z,zi){var pts=[];z.rects.forEach(function(r){pts.push(r);});
  var n=zi===1?7:12;
  for(var j=0;j<n;j++){var r=pts[j%pts.length];var nx=r[0]+0.04+(r[2]-r[0]-0.08)*h2(j*7+1,zi*3+1),ny=r[1]+0.04+(r[3]-r[1]-0.08)*h2(j*5+2,zi*3+2);
    var q=nearFree(nx*W,ny*HH);if(btZoneAt(q[0],q[1])!==z.id)continue;
    var sk=slotKey(z.id,q[0],q[1]);if(slotCooling(sk)||slotBusy(sk))continue;
    bts.push({x:q[0],y:q[1],hx:q[0],hy:q[1],r:2.2,state:"patrol",tx:q[0],ty:q[1],wt:0,rev:0,cool:0,face:1,lose:0,i:bts.length,z:z.id,gone:0,diss:0,slot:sk});}});}
/* v12: local presence. The authored BTs/MULEs are spread over zones hundreds of tiles wide,
   so keep a small group close to Sam whenever he is inside a BT zone or MULE camp. */
var presT=0,koCamp=null;
function campById(id){for(var i=0;i<M.MULE_CAMPS.length;i++)if(M.MULE_CAMPS[i].id===id)return M.MULE_CAMPS[i];return null;}
function spotNear(ox,oy,dmin,dmax,ok){for(var t=0;t<40;t++){var an=Math.random()*6.283,d=dmin+Math.random()*(dmax-dmin),x=ox+Math.cos(an)*d,y=oy+Math.sin(an)*d;
  if(blocked(x,y,0.4)||!ok(x,y))continue;return [x,y];}return null;}
function localPresence(dt){presT-=dt;if(presT>0)return;presT=0.35;
  var bz=btZoneAt(sam.x,sam.y),mc=muleAt(sam.x,sam.y);
  bts=bts.filter(function(b){return !b.loc||(bz&&btZoneAt(b.x,b.y)===bz&&Math.hypot(b.x-sam.x,b.y-sam.y)<24);});
  if(koCamp&&mc!==koCamp)koCamp=null;
  mules=mules.filter(function(m){return !m.loc||(mc&&m.camp.id===mc&&Math.hypot(m.x-sam.x,m.y-sam.y)<26);});
  if(bz){var nb=bts.filter(function(b){return !b.gone&&Math.hypot(b.x-sam.x,b.y-sam.y)<10;}).length,guard=0;
    while(nb<4&&guard++<10){var q=spotNear(sam.x,sam.y,4.5,9.5,function(x,y){if(btZoneAt(x,y)!==bz)return false;var k=slotKey(bz,x,y);return !slotCooling(k)&&!slotBusy(k);});if(!q)break;
      bts.push({x:q[0],y:q[1],hx:q[0],hy:q[1],r:1.6,state:"patrol",tx:q[0],ty:q[1],wt:0,rev:0,cool:0,face:1,lose:0,i:bts.length+Math.floor(Math.random()*7),z:bz,gone:0,diss:0,loc:1,slot:slotKey(bz,q[0],q[1])});nb++;}}
  if(mc){var camp=campById(mc),nm=mules.filter(function(m){return Math.hypot(m.x-sam.x,m.y-sam.y)<11;}).length,g2=0;
    while(nm<3&&g2++<6&&camp){var q2=spotNear(sam.x,sam.y,5,8.5,function(x,y){return muleAt(x,y)===mc;});if(!q2)break;
      var ko=koCamp===mc;
      mules.push({x:q2[0],y:q2[1],camp:camp,pi:0,state:"patrol",st:0,pt:0.5+Math.random()*2,pr:0,fa:Math.random()*6.28,face:1,anim:0,lose:0,stun:0,i:mules.length,wait:0,loc:1,hx:q2[0],hy:q2[1],hits:ko?2:0,ko:ko?1:0});nm++;}}
}
function spawnMules(){mules=[];M.MULE_CAMPS.forEach(function(c,ci){var pts=c.patrolTiles;var n=c.id==="mule_corridor"?3:4;
  for(var j=0;j<n;j++){var p=pts[Math.floor(j*pts.length/n)],q=nearFree(p[0]+0.5,p[1]+0.5);
    mules.push({x:q[0],y:q[1],camp:c,pi:(Math.floor(j*pts.length/n)+1)%pts.length,state:"patrol",st:0,pt:0.5+j*0.7,pr:0,fa:j*1.3,face:1,anim:0,lose:0,stun:0,i:mules.length,wait:0});}});}

C1.start=function(o){o=o||{};
  if(o.reset){try{localStorage.removeItem(SK);}catch(e){}}
  sv=LS.get(SK,null)||{ex:"",vis:{},time:0};
  sv.vis=sv.vis||{};
  tileC={};tileOrder=[];cvC={};cvOrder=[];builds=0;mapCv=null;mapDirty=true;
  migrateSaveV27(sv);
  try{var e2w=JSON.parse(localStorage.getItem("dsd16_ep2_v1")||"null");if(e2w&&((e2w.disc&&e2w.disc.WS)||(e2w.done&&e2w.done.O4))&&localStorage.getItem("ds_waystation_unlocked")!=="true")localStorage.setItem("ds_waystation_unlocked","true");}catch(e2e){}
  if(sv.truckUnlocked==null)sv.truckUnlocked=false;sv.truckUnlocked=!!sv.truckUnlocked;
  if(!sv.truckUnlocked&&sv.vehKind==="truck")sv.vehKind="trike";
  exDecode(sv.ex);
  var lk=LM.lake_knot,p=nearFree(lk.x+0.5,lk.y+lk.r+2.5);
  var svX=(sv.x!=null?sv.x:sv.px),svY=(sv.y!=null?sv.y:sv.py);
  if(isFinite(svX)&&isFinite(svY)&&!o.reset)p=safeWalkable(svX,svY);
  if(o.arrive)p=nearFree(lk.x+0.5,lk.y+lk.r+2.5); /* v33: arrived by ferry from Port Knot City - start at Lake Knot City */
  if(o.at&&isFinite(o.at[0])&&isFinite(o.at[1]))p=nearFree(o.at[0]+0.5,o.at[1]+0.5);
  sam={x:p[0],y:p[1],z:0,vz:0,face:-1,fx:0,fy:1,anim:0,stun:0,blood:100,stam:100,moving:false,jogging:false,crouch:false,silent:false,hidden:false,mounted:false,veh:"foot",tile:0,nearBT:99};
  var tp=(sv.tx&&!o.reset&&!o.at&&!o.arrive)?[sv.tx,sv.ty]:null;
  var tq=tp?nearFree(tp[0],tp[1]):nearFree(lk.x+2.5,lk.y+lk.r+3.5);
  trike={x:tq[0],y:tq[1],dir:1,anim:0,vx:0,vy:0,speed:0,kind:sv.vehKind||"trike"};
  if(o.at&&!tp)parkTrike();
  cam={x:sam.x,y:sam.y};toasts=[];banner=o.arrive?{text:"LAKE KNOT CITY",sub:"EPISODE 3: CENTRAL REGION - ARRIVED BY FERRY",t:3.6}:{text:"CENTRAL REGION 1",sub:"TEST SANDBOX - LAKE KNOT CITY",t:3.2};
  mapOpen=!!o.map;mapSel=0;warpFlash=0;jog=!!o.jog;fade={t:0,cb:null};lmIn=sv.vis;st={time:sv.time||0,frame:0,shots:0,dissolved:0,stunned:0};
  compassTimer=COMPASS_SHOW;launchCd=0;shots=[];bursts=[];aim=null;rounds=[];impacts=[];koCd=0;presT=0;dmgT=99;pulse=null;blips=[];blipT=0;prompt=null;
  rainP=[];for(var i=0;i<120;i++)rainP.push({x:(i*37)%300,y:(i*91)%240,s:150+(i%5)*22});
  wep=(sv&&sv.wep&&WEPS.indexOf(sv.wep)>=0)?sv.wep:"off";pccMenu=false;lastZipFrom=-1;coatBuff=0;cityFacId=null;roomReturnCity=null;if(window.C1CITY)window.C1CITY.exit();initLoop();initV18();if(RPG)RPG.init(sv,M);sam.blood=maxBlood();spawnBTs();spawnMules();markExplored();
  if(o.arrive)save(); /* v33: persist the Lake Knot arrival position */
  SND.setMood("calm");SND.rain(0);
  document.body.classList.add("c1");setButtons();
  say("DIE-HARDMAN",(wsUnlocked()?"Roads paved, zipline trail live & Speed Skeleton on.":"Roads paved & zipline trail live. New porter gear: "+WS_LOCK_MSG+".")+(sv.truckUnlocked?" Tap RIDE for Trike/Truck!":" Bridges Truck unlocks at Lake Knot City."),4.6);
};
C1.stop=function(){document.body.classList.remove("c1");restoreButtons();saveLoop();};
C1.label=function(){return mapOpen?"SELECT":(window.C1CITY&&window.C1CITY.isActive())?"GRAB":prompt&&prompt.kind==="trike"?(sam.mounted?"EXIT":"RIDE"):"GRAB";};
C1.debug=function(){return {cargoAll:cargoAll,hubStats:hubStats,zoneStats:zoneStats,ladList:ladList,wildC:wildC,chunkWild:chunkWild,sv:sv,crystals:crystals,cargo:cargo,pavers:pavers,sects:SECTS,sam:sam,cam:cam,trike:trike,mules:mules,bts:bts,shots:shots,bursts:bursts,aim:aim,st:st,mapOpen:mapOpen,mapSel:mapSel,banner:banner,tile:tileAt(sam.x,sam.y),builds:builds,cached:cvOrder.length,tileCached:tileOrder.length,lmIn:lmIn,toasts:toasts,tf:tf,prompt:prompt,launchCd:launchCd,dmgT:dmgT,fade:fade,zipRide:zipRide,subScreen:subScreen,chipPts:chipPts,springPts:springPts,perks:perks(),speedBuff:speedBuff,springBuff:springBuff,termId:termId,wep:wep,pccMenu:pccMenu,roomState:roomState,zipRange:zipRange(),city:window.C1CITY?window.C1CITY.state():null,cargoMax:cargoMax(),gearUnlocked:wsUnlocked(),truckUnlocked:!!sv.truckUnlocked,compassTimer:compassTimer,lastPings:lastPings,coatBuff:coatBuff,maxBlood:maxBlood(),maxPcc:maxPcc(),rpg:RPG?RPG.debugState():null,openSub:function(s){mapOpen=true;bigMap=(s==='map');subScreen=s;},enterCity:enterCity};};
C1.tileAt=tileAt;C1.warp=function(id){doWarp(id);};C1.enterCity=enterCity;C1.exitCity=exitCity;
C1.frameTimes=frameTimes;

function setButtons(){var l=document.getElementById("b-ladder"),t=document.getElementById("b-throw");
  if(l&&sam){var lab=sam.veh==="foot"?"TRIKE":sam.veh==="trike"?(sv&&sv.truckUnlocked?"TRUCK":"EXIT"):"EXIT";if(l.textContent!==lab)l.textContent=lab;}
  var ft=wep==="off"?"OFF":wep==="ko"?"SHOOT":"LAUNCH";if(t&&t.textContent!==ft)t.textContent=ft;if(t){t.classList.toggle("ko",wep==="ko");t.classList.toggle("off",wep==="off");}
  var pb=document.getElementById("b-pcc");if(pb&&sv){var pt=wsUnlocked()?"PCC "+(sv.pccN!=null?sv.pccN:8):"PCC LOCK";if(pb.textContent!==pt)pb.textContent=pt;pb.classList.toggle("lit",!!pccMenu);}
  var w=document.getElementById("b-wep");if(w){var wn=wep==="ko"?"RIFLE":wep.toUpperCase();var wt="WEP: "+wn;if(w.textContent!==wt)w.textContent=wt;w.classList.toggle("off",wep==="off");}
  var bb=document.getElementById("b-breath");if(bb&&bb.textContent!=="JUMP")bb.textContent="JUMP";}
function restoreButtons(){var l=document.getElementById("b-ladder"),t=document.getElementById("b-throw"),bb=document.getElementById("b-breath");if(l)l.textContent="LADDER";if(t){t.textContent="THROW";t.classList.remove("dim");t.classList.remove("ko");t.classList.remove("off");}if(bb){bb.textContent="BREATH";bb.classList.remove("on");}}

function parkTrike(){var best=null,bd=1e9;
  for(var rr=2;rr<9&&!best;rr+=0.7)for(var a=0;a<20;a++){var an=a/20*6.283,px=sam.x+Math.cos(an)*rr,py=sam.y+Math.sin(an)*rr+0.5;
    if(blocked(px,py,0.6))continue;var tl=tileAt(px,py);var score=Math.abs(rr-3)+(tl===T.PA||tl===T.PAD||tl===T.RAMP?0:2);if(score<bd){bd=score;best=[px,py];}}
  if(!best)best=nearFree(sam.x+2,sam.y+2);
  trike.x=best[0];trike.y=best[1];trike.speed=0;}

/* ---------------- movement ---------------- */
function slide(e,nx,ny,axis,r){for(var n=1;n<=6;n++)for(var s=-1;s<=1;s+=2){var o=n*0.08*s;if(axis===0){if(!blocked(e.x,e.y+o,r)&&!blocked(nx,e.y+o,r)){e.y+=o;e.x=nx;return true;}}else{if(!blocked(e.x+o,e.y,r)&&!blocked(e.x+o,ny,r)){e.x+=o;e.y=ny;return true;}}}return false;}
function trikeSpeed(tl){
  var isTrk=sam.veh==="truck",tb=hasTurbo()?1.18:1;
  if(tl===T.PA)return (powered(sam.x,sam.y)?(isTrk?7.8:8.8):(isTrk?5.0:5.6))*tb;
  if(tl===T.PAD)return (isTrk?6.2:6.8)*tb;
  if(tl===T.HILL)return (isTrk?3.2:3.4)*tb;
  if(tl===T.RAMP)return (isTrk?4.2:4.6)*tb;
  if(tl===T.RK)return (isTrk?3.6:3.9)*tb;
  return (isTrk?4.4:4.9)*tb;
}
function freeAir(x,y){var t=tileAt(x,y);if(t===T.GAP||t===T.SH||t===T.RK)return true;return !M.SOLID[t]||!!ladTiles[ladKey(Math.floor(x),Math.floor(y))];}
function blockedAir(x,y,r){if(!(sam&&sam.z>0.18))return blocked(x,y,r);r=r||0.22;return !freeAir(x-r,y-r)||!freeAir(x+r,y-r)||!freeAir(x-r,y+r)||!freeAir(x+r,y+r);}
function roadAssist(x,y,wx,wy){
  var bestD=5.6,bqx=x,bqy=y,btx=0,bty=0,found=false;
  for(var si=0;si<SECTS.length;si++){
    var lines=SECTS[si].lines;
    for(var li=0;li<lines.length;li++){
      var L=lines[li];
      for(var i=1;i<L.length;i++){
        var ax=L[i-1][0],ay=L[i-1][1],bx=L[i][0],by=L[i][1];
        var dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;if(l2<0.01)continue;
        var t=((x-ax)*dx+(y-ay)*dy)/l2;if(t<0)t=0;else if(t>1)t=1;
        var qx=ax+dx*t,qy=ay+dy*t,d=Math.hypot(x-qx,y-qy);
        if(d<bestD){bestD=d;bqx=qx;bqy=qy;var ll=Math.sqrt(l2);btx=dx/ll;bty=dy/ll;found=true;}
      }
    }
  }
  if(!found)return [wx,wy];
  var dot=wx*btx+wy*bty;
  if(dot<0){btx=-btx;bty=-bty;dot=-dot;}
  if(dot<0.60)return [wx,wy];
  var ox=bqx-x,oy=bqy-y,ol=Math.hypot(ox,oy);
  var pull=ol>0.25?Math.min(0.45,ol*0.18)/ol:0;
  var rx=btx*0.72+wx*0.28+ox*pull,ry=bty*0.72+wy*0.28+oy*pull;
  var rl=Math.hypot(rx,ry)||1;
  return [rx/rl,ry/rl];
}
function triggerJump(){
  if(zipRide||sam.stun>0||sam.z>0.01)return;
  var tb=hasTurbo()?1.20:1,jm=rpgMods().jumpMult;
  if(sam.veh==="truck")sam.vz=7.8*tb;
  else if(sam.veh==="trike")sam.vz=9.4*tb;
  else sam.vz=(hasSpeedSkel()?10.6:8.2)*jm;
  if(SND.gthrow)SND.gthrow();else SND.blip(7);
}

function damage(v){sam.blood=Math.max(0,sam.blood-v);dmgT=0;if(sv&&sv.ord&&sv.ord.kind==="fragile"){sv.ord.hits=(sv.ord.hits||0)+1;if(sv.ord.hits===1)say("SAM","Cargo jolted! Fragile bonus lost.",2.2);}}

/* ---------------- launcher ---------------- */
var LOCK_R=11,AIM_AHEAD=7,BLAST=2.8;
/* v12 weapon modes: off (holstered) / hem (Hematic Launcher) / ko (Non-Lethal Stun Rifle, 2 shots per MULE) */
var wep="off",WEPS=["off","hem","ko"],rounds=[],koCd=0;
function setWep(w){wep=w;aim=wep==="off"?null:aim;if(sv){sv.wep=w;save();}SND.sel();
  say("SAM",wep==="off"?"Weapon put away.":wep==="hem"?"Hematic Grenade Launcher.":"Non-Lethal Stun Rifle. Two hits knock a MULE out.",1.6);setButtons();}
function cycleWep(){setWep(WEPS[(WEPS.indexOf(wep)+1)%3]);}
var koLock=null;
function computeKoAim(){var best=null,bs=1e9,ox=sam.mounted?trike.x:sam.x,oy=sam.mounted?trike.y:sam.y;
  if(koLock&&!koLock.ko&&mules.indexOf(koLock)>=0&&Math.hypot(koLock.x-ox,koLock.y-oy)<=LOCK_R+3)return {x:koLock.x,y:koLock.y,lock:true,t:{k:"M",o:koLock}};
  koLock=null;
  mules.forEach(function(m){if(m.ko)return;var dx=m.x-ox,dy=m.y-oy,d=Math.hypot(dx,dy);if(d>LOCK_R+2)return;
    var fl=Math.hypot(sam.fx,sam.fy)||1,dot=d>0.01?(dx*sam.fx+dy*sam.fy)/(d*fl):1;var sc=d+(dot>0.2?0:6);if(sc<bs){bs=sc;best=m;}});
  if(best){koLock=best;return {x:best.x,y:best.y,lock:true,t:{k:"M",o:best}};}
  var fl2=Math.hypot(sam.fx,sam.fy)||1;return {x:ox+sam.fx/fl2*AIM_AHEAD,y:oy+sam.fy/fl2*AIM_AHEAD,lock:false};}
function fireKo(){if(koCd>0||sam.stun>0)return;koCd=0.22*rpgMods().wepCdMult;st.shots++;
  var a=computeKoAim(),hit=a.lock?a.t.o:null;
  rounds.push({x0:sam.x,y0:sam.y,x1:a.x,y1:a.y,t:0,dur:Math.max(0.08,Math.hypot(a.x-sam.x,a.y-sam.y)/28),hit:hit});
  if(SND.kofire)SND.kofire();}
function koHit(m){if(!m||m.ko)return;m.hits=(m.hits||0)+1;m.flash=0.4;
  if(m.hits>=2){m.ko=1;m.hits=2;m.state="patrol";st.stunned++;koCamp=m.camp.id;if(SND.ko)SND.ko();if(RPG)RPG.onMuleKo(sv,m.x,m.y);}
  else{m.stag=0.9;if(SND.kohit)SND.kohit();}}
function updRounds(dt){if(koCd>0)koCd-=dt;
  for(var i=rounds.length-1;i>=0;i--){var r=rounds[i];r.t+=dt;if(r.t>=r.dur){rounds.splice(i,1);r.imp={x:r.x1,y:r.y1,t:0};impacts.push(r.imp);koHit(r.hit);}}
  for(var j=impacts.length-1;j>=0;j--){impacts[j].t+=dt;if(impacts[j].t>0.3)impacts.splice(j,1);}}
var impacts=[];
function threats(){var out=[];bts.forEach(function(b){if(!b.gone)out.push({x:b.x,y:b.y,k:"B",o:b});});mules.forEach(function(m){out.push({x:m.x,y:m.y,k:"M",o:m});});if(RPG){var ox=sam.mounted?trike.x:sam.x,oy=sam.mounted?trike.y:sam.y;RPG.getBossTargets(ox,oy,LOCK_R).forEach(function(t){out.push(t);});}return out;}
function computeAim(){var best=null,bs=1e9,ox=sam.mounted?trike.x:sam.x,oy=sam.mounted?trike.y:sam.y;
  threats().forEach(function(t){var dx=t.x-ox,dy=t.y-oy,d=Math.hypot(dx,dy);if(d>LOCK_R)return;
    var fx=sam.fx,fy=sam.fy,fl=Math.hypot(fx,fy)||1;var dot=d>0.01?(dx*fx+dy*fy)/(d*fl):1;
    var score=d+(dot>0.2?0:6);if(score<bs){bs=score;best=t;}});
  if(best)return {x:best.x,y:best.y,lock:true,t:best};
  var fx=sam.fx,fy=sam.fy,fl=Math.hypot(fx,fy)||1;return {x:ox+fx/fl*AIM_AHEAD,y:oy+fy/fl*AIM_AHEAD,lock:false};}
function launch(){if(launchCd>0||sam.stun>0)return;launchCd=0.35*rpgMods().wepCdMult;st.shots++;
  var a=computeAim(),sx=sam.x,sy=sam.y;
  var d=Math.hypot(a.x-sx,a.y-sy),dur=Math.max(0.18,d/16);
  shots.push({x0:sx,y0:sy,x1:a.x,y1:a.y,t:0,dur:dur,h:Math.min(26,8+d*1.6)});
  if(SND.launch)SND.launch();}
function burst(x,y){var parts=[];for(var i=0;i<22;i++){var an=i/22*6.283+h2(i,st.frame&255);parts.push({a:an,v:1.2+h2(i*3,7)*2.4,c:i%3===0?"#c75a3a":i%3===1?"#e0763a":"#27b4e0"});}
  bursts.push({x:x,y:y,t:0,parts:parts});if(SND.limpact)SND.limpact();
  bts.forEach(function(b){if(b.gone)return;if(Math.hypot(b.x-x,b.y-y)<=BLAST){b.gone=1;b.diss=0.9;st.dissolved++;if(SND.dissolve)SND.dissolve();markCleared(b);if(RPG)RPG.onBtKill(sv,b.x,b.y);}});
  if(RPG)RPG.onHematicBlast(x,y,BLAST,{sv:sv,bts:bts,save:save});
  mules.forEach(function(m){if(Math.hypot(m.x-x,m.y-y)<=BLAST+0.4){m.stun=6;m.state="patrol";st.stunned++;}});}
function updShots(dt){if(launchCd>0)launchCd-=dt;
  for(var i=shots.length-1;i>=0;i--){var s=shots[i];s.t+=dt;if(s.t>=s.dur){shots.splice(i,1);burst(s.x1,s.y1);}}
  for(var j=bursts.length-1;j>=0;j--){bursts[j].t+=dt;if(bursts[j].t>0.55)bursts.splice(j,1);}}

/* ---------------- trike ---------------- */
function trikeNear(){return !sam.mounted&&Math.hypot(trike.x-sam.x,trike.y-sam.y)<2.6;}
function toggleTrike(){
  if(sam.veh==="foot"){
    sam.veh="trike";sam.mounted=true;trike.kind="trike";sv.vehKind="trike";
    trike.x=sam.x;trike.y=sam.y;trike.vx=0;trike.vy=0;trike.speed=0;
    SND.blip(6);say("SAM",sv.truckUnlocked?"Reverse Trike mounted. Tap RIDE again for Bridges Truck.":"Reverse Trike mounted. Bridges Truck unlocks at Lake Knot City.",1.8);
  }else if(sam.veh==="trike"&&sv.truckUnlocked){
    sam.veh="truck";sam.mounted=true;trike.kind="truck";sv.vehKind="truck";
    trike.vx*=0.5;trike.vy*=0.5;
    SND.blip(8);say("SAM","Bridges Cargo Truck ("+cargoMax()+" PKG cap, Timefall shielded).",2.0);
  }else{
    var q=nearFree(trike.x+1.1,trike.y+1.1);sam.x=q[0];sam.y=q[1];
    sam.veh="foot";sam.mounted=false;trike.speed=0;trike.vx=0;trike.vy=0;
    SND.blip(3);say("SAM","Dismounted. Vehicle parked.",1.4);
  }
  save();setButtons();
}

/* ---------------- warp ---------------- */
function doWarp(id){var w=WARPS.filter(function(q){return q.id===id;})[0];if(!w)return;
  mapOpen=false;bigMap=false;subScreen="pause";SND.surge?SND.surge():SND.chime();
  fade={t:0.01,dur:0.5,cb:function(){var p=nearFree(w.x+0.5,w.y+0.5);if(w.category==="facility")p=nearFree(w.x+0.5,w.y+0.5);
    sam.mounted=false;sam.veh="foot";sam.z=0;sam.vz=0;sam.x=p[0];sam.y=p[1];parkTrike();cam.x=sam.x;cam.y=sam.y;markExplored();warpFlash=1.2;setButtons();
    banner={text:"FRAGILE JUMP",sub:w.name.toUpperCase(),t:2.6};save();}};
}

/* ---------------- enemies ---------------- */
function mvE(e,vx,vy,dt){var nx=e.x+vx*dt,ny=e.y+vy*dt,ok=true;if(!blocked(nx,e.y,0.25))e.x=nx;else ok=false;if(!blocked(e.x,ny,0.25))e.y=ny;else ok=false;return ok;}
function updMule(m,dt){if(m.ko)return;if(m.stun>0){m.stun-=dt;return;}
  if(m.stag>0){m.stag-=dt;return;}
  var dx=sam.x-m.x,dy=sam.y-m.y,d=Math.hypot(dx,dy),sens=sam.hidden?0:sam.crouch?0.55:sam.jogging?1.3:1;if(sam.mounted)sens*=1.4;var prevR=m.pr;
  m.pt-=dt;if(m.pt<=0){m.pt=3;m.pr=0.01;}if(m.pr>0){m.pr+=dt*4.4;if(m.pr>6)m.pr=0;}
  var spot=false;
  if((m.state==="patrol"||m.state==="return")&&sam.stun<=0&&sens>0){
    if(m.pr>0&&d>prevR&&d<=m.pr&&d<=6*sens)spot=true;
    var ad=Math.atan2(dy,dx)-m.fa;while(ad>Math.PI)ad-=6.283;while(ad<-Math.PI)ad+=6.283;if(d<4.2*sens&&Math.abs(ad)<0.62)spot=true;}
  if(spot){m.state="alert";m.st=0.7;SND.mule();m.fa=Math.atan2(dy,dx);
    mules.forEach(function(o){if(o!==m&&o.camp===m.camp&&o.state==="patrol"&&Math.hypot(o.x-m.x,o.y-m.y)<10){o.state="alert";o.st=1.1;o.fa=Math.atan2(sam.y-o.y,sam.x-o.x);}});return;}
  var pts=m.camp.patrolTiles;
  if(m.state==="patrol"){var p=pts[m.pi],tx=p[0]+0.5,ty=p[1]+0.5,vx=tx-m.x,vy=ty-m.y,l=Math.hypot(vx,vy);
    if(l<0.6){m.pi=(m.pi+1)%pts.length;}else{vx/=l;vy/=l;if(!mvE(m,vx*1.5,vy*1.5,dt)){m.pi=(m.pi+1)%pts.length;}m.fa=Math.atan2(vy,vx);m.anim+=dt*6;}}
  else if(m.state==="alert"){m.st-=dt;m.fa=Math.atan2(dy,dx);if(m.st<=0){m.state="chase";m.lose=0;}}
  else if(m.state==="chase"){m.fa=Math.atan2(dy,dx);if(d>0.01)mvE(m,dx/d*3.0,dy/d*3.0,dt);m.anim+=dt*11;
    if(d>11||!muleAt(sam.x,sam.y)&&d>8){m.state="return";}
    if(d<0.7&&sam.stun<=0){sam.stun=0.9;damage(sam.mounted?3:6);SND.stomp();
      var kl=d||1,px=sam.x+dx/kl*1.1,py=sam.y+dy/kl*1.1;if(!blocked(px,py)){sam.x=px;sam.y=py;if(sam.mounted){trike.x=px;trike.y=py;}}
      say("SAM","MULEs! Keep moving or hit them with the launcher.",2.4);
      mules.forEach(function(o){if(o.camp===m.camp&&(o.state==="chase"||o.state==="alert")){o.state="return";}});}}
  else if(m.loc){m.wt=(m.wt||0)-dt;if(m.wt<=0){m.wt=2+Math.random()*2;var an=Math.random()*6.283;m.tx=m.hx+Math.cos(an)*2.5;m.ty=m.hy+Math.sin(an)*2.5;}
    var lx=(m.tx||m.hx)-m.x,ly=(m.ty||m.hy)-m.y,ll=Math.hypot(lx,ly);if(ll>0.4){mvE(m,lx/ll*1.3,ly/ll*1.3,dt);m.fa=Math.atan2(ly,lx);m.anim+=dt*6;}
    if(Math.hypot(m.hx-sam.x,m.hy-sam.y)>13){m.hx=m.x;m.hy=m.y;}}
  else{var q=pts[m.pi],hx=q[0]+0.5-m.x,hy=q[1]+0.5-m.y,hl=Math.hypot(hx,hy);
    if(hl>0.5){if(!mvE(m,hx/hl*1.6,hy/hl*1.6,dt)){m.pi=(m.pi+1)%pts.length;}m.fa=Math.atan2(hy,hx);m.anim+=dt*6;}else m.state="patrol";}
  m.face=Math.cos(m.fa)-Math.sin(m.fa)>0?1:-1;
}
function updBT(b,dt,d){if(b.rev>0)b.rev-=dt;var silent=sam.silent,hear=silent?0:(sam.jogging||sam.mounted?5.5:4),can=hear>0&&d<hear&&sam.stun<=0;
  if(b.state==="patrol"){b.wt-=dt;if(b.wt<=0){b.wt=2+h2(b.i,st.frame&255)*2;b.tx=b.hx+(h2(st.frame&1023,b.i)*2-1)*b.r;b.ty=b.hy+(h2(b.i,(st.frame>>2)&1023)*2-1)*b.r;}
    var dx=b.tx-b.x,dy=b.ty-b.y,l=Math.hypot(dx,dy);if(l>0.1&&free(b.x+dx/l*0.6*dt,b.y+dy/l*0.6*dt)){b.x+=dx/l*0.6*dt;b.y+=dy/l*0.6*dt;}
    if(can){b.state="chase";b.lose=0;SND.alert();SND.rumble(0.9);}}
  else if(b.state==="chase"){var cx=sam.x-b.x,cy=sam.y-b.y,cl=Math.hypot(cx,cy);if(cx)b.face=cx-cy>0?1:-1;
    if(silent){b.lose+=dt;if(b.lose>0.9)b.state="patrol";}
    else{b.lose=0;if(cl>0.01){var nx=b.x+cx/cl*2*dt,ny=b.y+cy/cl*2*dt;if(free(nx,ny)){b.x=nx;b.y=ny;}}if(d>9)b.state="patrol";}}
  else{b.cool-=dt;var hx=b.hx-b.x,hy=b.hy-b.y,hl=Math.hypot(hx,hy);if(hl>0.1&&free(b.x+hx/hl*1.4*dt,b.y+hy/hl*1.4*dt)){b.x+=hx/hl*1.4*dt;b.y+=hy/hl*1.4*dt;}if(b.cool<=0)b.state="patrol";}
  if(d<0.55&&fade.t<=0&&sam.stun<=0){damage(silent?5:9);sam.stun=0.9;b.state="retreat";b.cool=2.6;SND.stomp();
    var kx=sam.x-b.x,ky=sam.y-b.y,kl=Math.hypot(kx,ky)||1,qx=sam.x+kx/kl*1.2,qy=sam.y+ky/kl*1.2;if(!blocked(qx,qy)){sam.x=qx;sam.y=qy;if(sam.mounted){trike.x=qx;trike.y=qy;}}say("SAM","Tar grabbed me! Use the launcher.",2.4);}}

/* ---------------- landmarks / terminals ---------------- */
function landmarks(){LMK.forEach(function(L){var d=Math.hypot(sam.x-L.x-0.5,sam.y-L.y-0.5);
  if(d<L.r+7&&!lmIn[L.id]){lmIn[L.id]=1;banner={text:L.name.toUpperCase(),sub:L.kind==="city"?"KNOT CITY":L.kind==="distro"?"DISTRIBUTION CENTER":"PREPPER SHELTER",t:2.8};SND.chime();}
  if(d>L.r+12&&lmIn[L.id]===1)lmIn[L.id]=2;});
  WARPS.forEach(function(w){if(w.category!=="safehouse")return;var d=Math.hypot(sam.x-w.x-0.5,sam.y-w.y-0.5);if(d<5&&!lmIn[w.id]){lmIn[w.id]=1;banner={text:w.name.toUpperCase(),sub:"PERSONAL SAFEHOUSE - FRAGILE JUMP POINT",t:2.6};SND.blip(8);}if(d>8)lmIn[w.id]=0;});}
function nearTerm(){for(var i=0;i<LMK.length;i++){var L=LMK[i];if(Math.hypot(sam.x-L.door[0]-0.5,sam.y-L.door[1]-0.5)<2.2)return L;}
  for(var j=0;j<WARPS.length;j++){var w=WARPS[j];if(w.category==="safehouse"&&Math.hypot(sam.x-w.x-0.5,sam.y-w.y-0.5)<2.2)return {safe:w,name:w.name};}return null;}

/* ---------------- update ---------------- */
var saveTimer=0,exTimer=0,lastT=0;
C1.update=function(dt){
  st.frame++;
  var now=performance.now();if(lastT){frameTimes.push(now-lastT);if(frameTimes.length>600)frameTimes.shift();}lastT=now;
  if(fade.t>0){fade.t+=dt;if(fade.cb&&fade.t>=fade.dur){fade.cb();fade.cb=null;}if(fade.t>=fade.dur*2)fade.t=0;}
  if(mapOpen){mapInput();return;}
  if(!mapOpen&&compassTimer>0)compassTimer=Math.max(0,compassTimer-dt);
  if(window.C1CITY&&window.C1CITY.isActive()){if(IN.ed.jog){jog=!jog;SND.sel();}window.C1CITY.update(dt,cityCtx());setButtons();return;}
  if(IN.ed.map){pccMenu=false;mapOpen=true;openBigMap();return;}
  if(IN.ed.menu||(IN.ed.skip&&!pccMenu)){pccMenu=false;mapOpen=true;bigMap=false;subScreen="pause";mapSel=0;pmCur=5+(mapSel|0);SND.sel();return;} /* v34: Esc/Backspace opens the Cufflinks menu (or closes the PCC bar) */
  if(pccMenu){ /* v34: keyboard navigation of the PCC quick-builder */
    if(IN.ed.skip||IN.ed.pcc){pccMenu=false;SND.sel();setButtons();return;}
    if(IN.ed.left||IN.ed.up){pccSel=(pccSel+PCC_BTNS.length-1)%PCC_BTNS.length;SND.sel();}
    if(IN.ed.right||IN.ed.down){pccSel=(pccSel+1)%PCC_BTNS.length;SND.sel();}
    if(IN.ed.enter||IN.ed.grab){var pbk=PCC_BTNS[pccSel][5];pccMenu=false;if(pbk==="zip")placeZipline();else if(pbk==="lad")placeLadder();else if(pbk==="gen")placeGen();else if(pbk==="shlt")placeTfShelter();else SND.sel();setButtons();return;}
  }
  st.time+=dt;dmgT+=dt;
  if(zipRide){
    if(IN.ed.jump||IN.held.breath){var dq=nearFree(sam.x,sam.y);sam.x=dq[0];sam.y=dq[1];zipRide=null;if(SND.blip)SND.blip(4);pop(sam.x,sam.y,"DISMOUNT","#9cf2ff");}
    else updateZipRide(dt);
    if(banner){banner.t-=dt;if(banner.t<=0)banner=null;}if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}setButtons();return;
  }
  if(sam.stun>0)sam.stun-=dt;
  if(IN.ed.jog){jog=!jog;SND.sel();}
  if(IN.ed.pcc){pccSel=0;if(!wsUnlocked()){pccMenu=false;say("SAM","PCC builder is locked: "+WS_LOCK_MSG+" (EPISODE 2).",2.6);SND.blip(1);}else{pccMenu=!pccMenu;SND.sel();}}
  if(pccMenu&&IN.taps.length){if(pccBarTap(IN.taps[0])){IN.taps.length=0;}}
  if(IN.ed.jump)triggerJump();
  if(sam.z>0||sam.vz>0){sam.z+=sam.vz*dt;sam.vz-=26*dt;if(sam.z<=0){sam.z=0;sam.vz=0;if(SND.blip)SND.blip(2);}}
  var inTfShelter=nearTfShelter(5.5);
  var inGen=nearGen(5.5);
  if(coatBuff>0)coatBuff=Math.max(0,coatBuff-dt);
  var wNow=RPG?RPG.getWeather():{id:"clear",rain:0};
  var shielded=(inTfShelter||sam.veh==="truck"||coatBuff>0);
  tf=shielded?0:Math.max(zoneLevel(),wNow.rain>0.4?1:0);
  if(inTfShelter){sam.blood=Math.min(maxBlood(),sam.blood+16*dt);sam.stam=Math.min(100,sam.stam+26*dt);}
  if(inGen){sam.stam=Math.min(100,sam.stam+34*dt);}
  var ax=IN.axis(),want=!!IN.held.breath&&!sam.mounted;
  var moving=sam.stun<=0&&!!(ax.x||ax.y),jogging=jog&&moving&&!want&&!sam.mounted;
  var rm=rpgMods();
  var skel=hasSpeedSkel(),boots=hasBoots(),sqMul=(!shielded&&wNow.id==="squall")?1.25:1;
  var stDrain=(skel?7.4:12)*rm.stamDrainMult*sqMul,stReg=(skel?24:18)*(springBuff>0?1.35:1)*rm.stamRegenMult;
  if(want){sam.stam=Math.max(0,sam.stam-stDrain*dt);}else sam.stam=Math.min(100,sam.stam+stReg*dt);
  sam.crouch=want&&sam.stam>0&&sam.z<=0.01;sam.silent=sam.crouch&&tf>0;sam.jogging=jogging;
  var tl=tileAt(sam.x,sam.y);sam.tile=tl;
  if(moving){var wx=ax.x+ax.y,wy=ax.y-ax.x,l=Math.hypot(wx,wy);wx/=l;wy/=l;
    if(ax.x)sam.face=ax.x>0?1:-1;sam.fx=wx;sam.fy=wy;
    if(sam.mounted){
      var rw=roadAssist(trike.x,trike.y,wx,wy);wx=rw[0];wy=rw[1];
      var target=trikeSpeed(tl)*(speedBuff>0?1.35:1)*(inGen?1.15:1)*rm.vehSpeedMult,k=Math.min(1,dt*3.8);trike.vx+=(wx*target-trike.vx)*k;trike.vy+=(wy*target-trike.vy)*k;
      var r=sam.veh==="truck"?0.40:0.34,nx=trike.x+trike.vx*dt,ny=trike.y+trike.vy*dt;
      if(!blockedAir(nx,trike.y,r))trike.x=nx;else{if(!slide(trike,nx,trike.y,0,r))trike.vx*=0.3;}
      if(!blockedAir(trike.x,ny,r))trike.y=ny;else{if(!slide(trike,trike.x,ny,1,r))trike.vy*=0.3;}
      sam.x=trike.x;sam.y=trike.y;trike.speed=Math.hypot(trike.vx,trike.vy);trike.anim+=dt*trike.speed*1.5;
      var sx=(trike.vx-trike.vy),sy=(trike.vx+trike.vy);if(trike.speed>0.3)trike.dir=sy>=0?(sx>=0?0:1):(sx<0?2:3);
    }else{
      var tm=rm.ignoreTerrain?1:(M.SPD[tl]||1);if(!rm.ignoreTerrain&&boots&&tm<1)tm=1-(1-tm)*0.35;
      var skSpd=(skel&&rm.skelKind==="speed")?1.30:(skel?1.10:1);
      var sp=(jogging?4.3:2.6)*(sam.z>0.18?1.08:tm)*(want?0.55:1)*skSpd*rm.speedMult*(springBuff>0?1.12:1)*(speedBuff>0?1.35:1);
      var nx2=sam.x+wx*sp*dt,ny2=sam.y+wy*sp*dt;if(!blockedAir(nx2,sam.y))sam.x=nx2;else slide(sam,nx2,sam.y,0);if(!blockedAir(sam.x,ny2))sam.y=ny2;else slide(sam,sam.x,ny2,1);
      sam.anim+=dt*(want?5:jogging?13:8);}
  }else if(sam.mounted){trike.vx*=Math.max(0,1-dt*6);trike.vy*=Math.max(0,1-dt*6);var r2=sam.veh==="truck"?0.40:0.34;var ax2=trike.x+trike.vx*dt,ay2=trike.y+trike.vy*dt;if(!blockedAir(ax2,trike.y,r2))trike.x=ax2;if(!blockedAir(trike.x,ay2,r2))trike.y=ay2;sam.x=trike.x;sam.y=trike.y;trike.speed=Math.hypot(trike.vx,trike.vy);}
  sam.moving=moving;sam.hidden=want&&tl===T.TG;
  // actions
  prompt=null;
  if(sam.mounted)prompt={kind:"trike"};else if(trikeNear())prompt={kind:"trike"};
  var nt=nearTerm();
  if(IN.ed.ladder)toggleTrike();
  if(IN.ed.lad&&!mapOpen)placeLadder();
  if(IN.ed.zip&&!mapOpen)placeZipline();
  if(IN.ed.sign&&!mapOpen)dropSign();
  refillLadders();
  var grabRaw=!!IN.ed.grab&&!mapOpen;
  var lp=loopUpdate(dt,grabRaw&&!(prompt&&prompt.kind==="trike"));
  var ex=extraUpdate(dt,grabRaw&&!lp.handled);
  var rpgRes=RPG?RPG.update(dt,{sv:sv,sam:sam,grab:grabRaw&&!lp.handled&&!ex.handled,damage:damage,say:say,save:save,maxBlood:maxBlood,maxPcc:maxPcc}):{handled:false,inBoss:false};
  if(grabRaw&&!lp.handled&&!ex.handled&&!rpgRes.handled){
    if(nt&&nt.safe){openPrivateRoom(nt.safe.name);}
    else if(nt&&!nt.safe){openTerm(nt.id);}
    else if(prompt&&prompt.kind==="trike"){toggleTrike();}
  }
  if(IN.ed.wep)cycleWep();
  if(IN.ed.hol){if(wep!=="off")setWep("off");}
  if(IN.ed.thr){if(wep==="hem")launch();else if(wep==="ko")fireKo();}
  updShots(dt);updRounds(dt);
  aim=wep==="off"?null:wep==="ko"?computeKoAim():computeAim();
  localPresence(dt);
  if(IN.ed.scan){compassTimer=COMPASS_SHOW;var sm=hasOdraPlus()?1.4:1,ds=rpgMods().doomsScan,btHits=0;scanReveal();scanTerr=4;pulse={r:0,max:14*sm+ds};SND.ping();blips=[];blipT=4;mules.forEach(function(m){if(Math.hypot(m.x-sam.x,m.y-sam.y)<16*sm)blips.push({x:m.x,y:m.y,k:"M"});});bts.forEach(function(b){if(!b.gone&&Math.hypot(b.x-sam.x,b.y-sam.y)<16*sm+ds){blips.push({x:b.x,y:b.y,k:"B"});btHits++;}});chipPts.forEach(function(c){if(!sv.chips[c.id]&&Math.hypot(c.x-sam.x,c.y-sam.y)<24*sm)blips.push({x:c.x,y:c.y,k:"C"});});springPts.forEach(function(sp){if(Math.hypot(sp.x-sam.x,sp.y-sam.y)<24*sm)blips.push({x:sp.x,y:sp.y,k:"S"});});if(RPG&&btHits>0)RPG.onScan(sv,btHits);}
  if(pulse){pulse.r+=dt*10;bts.forEach(function(b){if(Math.hypot(b.x-sam.x,b.y-sam.y)<=pulse.r)b.rev=5;});if(pulse.r>(pulse.max||14))pulse=null;}
  landmarks();
  var chasing=false,nearBT=99;
  mules.forEach(function(m){if(Math.abs(m.x-sam.x)+Math.abs(m.y-sam.y)<36){updMule(m,dt);if(m.state==="chase"||m.state==="alert")chasing=true;}});
  bts.forEach(function(b){if(b.gone){if(b.diss>0)b.diss-=dt;return;}var d=Math.hypot(b.x-sam.x,b.y-sam.y);if(d<26){updBT(b,dt,d);nearBT=Math.min(nearBT,d);if(b.state==="chase")chasing=true;}});
  sam.nearBT=nearBT;
  // blood regen: +12/s after 2s without damage
  var mb=maxBlood();if(sam.blood<mb&&dmgT>2)sam.blood=Math.min(mb,sam.blood+12*dt);
  if(sam.blood<=0&&fade.t<=0){sam.blood=0;SND.boom();fade={t:0.01,dur:0.8,cb:function(){var L=LM.lake_knot,p=nearFree(L.x+0.5,L.y+L.r+2.5);sam.mounted=false;sam.veh="foot";sam.z=0;sam.vz=0;sam.x=p[0];sam.y=p[1];sam.blood=maxBlood();parkTrike();cam.x=sam.x;cam.y=sam.y;say("SAM","Repatriated at Lake Knot City.",3);}};}
  var md=chasing||rpgRes.inBoss||zoneLevel()>0.3?"tense":"calm";if(md!==SND._moodC1){SND._moodC1=md;SND.setMood(md);}
  var rv=wNow.id==="squall"?1.0:(tf>0?0.75:Math.max(0.08,wNow.rain));if(rv!==SND._rain)SND.rain(rv);
  if(banner){banner.t-=dt;if(banner.t<=0)banner=null;}
  if(toasts.length){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
  if(warpFlash>0)warpFlash-=dt;
  exTimer-=dt;if(exTimer<=0){exTimer=0.4;markExplored();}
  saveTimer-=dt;if(saveTimer<=0){saveTimer=5;save();}
  cam.x+=(sam.x-cam.x)*Math.min(1,dt*6);cam.y+=(sam.y-cam.y)*Math.min(1,dt*6);
  setButtons();
  var jb=document.getElementById("b-jog");if(jb)jb.classList.toggle("lit",jog);
};

/* ---------------- map ---------------- */
var MAPS=0.085,LISTX=150;
function mapInput(){
  if(IN.ed.map||IN.ed.skip){mapOpen=false;SND.sel();return;}
  if(IN.ed.down){mapSel=(mapSel+1)%WARPS.length;SND.sel();}
  if(IN.ed.up){mapSel=(mapSel+WARPS.length-1)%WARPS.length;SND.sel();}
  if(IN.ed.enter||IN.ed.grab){doWarp(WARPS[mapSel].id);return;}
  IN.taps.forEach(function(t){
    if(UI.hit(t,RT_X1,RT_Y,RT_W1,RT_H)){plotMode=!plotMode;SND.sel();return;}
    if(sv.route.length&&UI.hit(t,RT_X2,RT_Y,RT_W2,RT_H)){sv.route=[];plotMode=false;SND.sel();save();return;}
    if(UI.hit(t,LISTX,PING_Y1,104,PING_H)){sv.pingB=sv.pingB?0:1;SND.sel();save();return;}
    if(UI.hit(t,LISTX,PING_Y2,104,PING_H)){sv.pingP=sv.pingP?0:1;SND.sel();save();return;}
    for(var i=0;i<WARPS.length;i++){var ry=30+i*ROW;if(UI.hit(t,LISTX,ry,104,ROW-2)){mapSel=i;doWarp(WARPS[i].id);return;}}
    if(UI.hit(t,LISTX,CLOSE_Y,104,15)){mapOpen=false;SND.sel();return;}
    // tap on map
    var wx=(t.x-6)/MAPS,wy=(t.y-24)/MAPS,best=null,bd=1e9;
    if(plotMode){if(t.x>=4&&t.x<LISTX-4&&t.y>=22&&t.y<RT_Y-1&&wx>=0&&wy>=0&&wx<W&&wy<HH){if(sv.route.length<ROUTE_MAX){sv.route.push([+wx.toFixed(1),+wy.toFixed(1)]);SND.blip(6);save();}else SND.blip(1);}return;}
    WARPS.forEach(function(w){var d=Math.hypot(w.x-wx,(w.y-wy));if(d<bd){bd=d;best=w;}});
    if(best&&bd<70){doWarp(best.id);}
  });
}
function buildMap(){var mw=Math.ceil(W*MAPS),mh=Math.ceil(HH*MAPS);var o=cv(mw,mh),g=o[1];
  var col={};col[T.VOID]="#05060a";col[T.CL]="#3a3f49";col[T.G]="#5f6a4e";col[T.TG]="#535d44";col[T.RK]="#6d6a5e";col[T.FO]="#44502f";col[T.SEA]="#2f5d86";col[T.RIM]="#9a9a86";
  col[T.PA]="#3fbf3a";col[T.BU]="#d8d8d0";col[T.GATE]="#d6b247";col[T.HILL]="#8a7550";col[T.RAMP]="#b59a66";col[T.BT]="#7a5a96";col[T.PAD]="#27d8e8";col[T.DP]="#1f4f80";col[T.SH]="#4f86b0";col[T.GAP]="#14161c";col[T.MT]="#4a4a48";col[T.SC]="#7a7464";
  var img=g.createImageData(mw,mh),d=img.data;
  for(var py=0;py<mh;py++)for(var px=0;px<mw;px++){var tx=Math.floor((px+0.5)/MAPS),ty=Math.floor((py+0.5)/MAPS);var t=M.getTile(tx,ty);
    // keep thin roads visible
    if(t!==T.PA&&t!==T.BU){for(var k=0;k<2&&t!==T.PA;k++){}}
    var c=col[t]||"#5f6a4e";
    if(t===T.PA)c=powered(tx,ty)?"#27d8f0":"#8a7448";var mu=t!==T.VOID&&M.inMule((tx+0.5)/W,(ty+0.5)/HH);if(mu&&t!==T.PA)c="#b08c34";
    var ex=exGet((ty>>3)*MX+(tx>>3));
    var r=parseInt(c.slice(1,3),16),gg=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);
    if(!ex&&t!==T.VOID){r=r*0.22+6;gg=gg*0.22+8;b=b*0.22+12;}
    var i=(py*mw+px)*4;d[i]=r;d[i+1]=gg;d[i+2]=b;d[i+3]=255;}
  g.putImageData(img,0,0);mapCv=o[0];mapDirty=false;}
function drawMap(g){var now=performance.now()/1000;if(!mapCv||mapDirty)buildMap();
  R(g,"#07090e",0,0,256,224);
  FONT.center(g,"CUFFLINKS MAP - CENTRAL REGION 1",10,"#9cf2ff","#05070b");
  g.drawImage(mapCv,6,24);
  function mp(x,y){return [6+x*MAPS,24+y*MAPS];}
  // v14: road sections - powered = cyan, unpowered = dirt tan
  SECTS.forEach(function(sc){var on=!!sv.roads[sc.id];sc.lines.forEach(function(L){for(var i=1;i<L.length;i++){
    var a=mp(L[i-1][0],L[i-1][1]),b=mp(L[i][0],L[i][1]);
    line(g,"#05070b",a[0],a[1]-1,b[0],b[1]-1);line(g,"#05070b",a[0],a[1]+1,b[0],b[1]+1);
    line(g,on?"#27d8f0":"#a08858",a[0],a[1],b[0],b[1]);
    if(on){line(g,"#9cf2ff",a[0],a[1]-1,b[0],b[1]-1);line(g,"#27d8f0",a[0],a[1]+1,b[0],b[1]+1);}}});});
  pavers.forEach(function(p){var q=mp(p.x,p.y),x=Math.round(q[0]),y=Math.round(q[1]);R(g,"#05070b",x-2,y-2,4,4);R(g,sv.roads[p.id]?"#9cf2ff":"#d6b247",x-1,y-1,2,2);});
  cargo.forEach(function(p){if(!sv.scan[p.i])return;var q=mp(p.x,p.y),x=Math.round(q[0]),y=Math.round(q[1]);
    if(p.small){R(g,"#05070b",x-1,y-1,3,3);R(g,"#d8fbff",x,y,1,1);}
    else{R(g,"#05070b",x-2,y-2,5,5);R(g,"#7ff0ff",x-1,y-1,3,3);R(g,"#ffffff",x,y,1,1);}});
  ladList.forEach(function(L){L.tiles.forEach(function(p){var q=mp(p[0],p[1]);R(g,"#e8d8a0",Math.round(q[0]),Math.round(q[1]),1,1);});});
  drawMapRoute(g,mp,now);
  // landmarks
  LMK.forEach(function(L){var p=mp(L.x,L.y);var c=L.kind==="prepper"?"#e8e8e0":"#78b4dc";R(g,"#05070b",Math.round(p[0])-2,Math.round(p[1])-2,5,5);R(g,c,Math.round(p[0])-1,Math.round(p[1])-1,3,3);});
  // mule camps centers
  M.MULE_CAMPS.forEach(function(c){var p=mp(c.x,c.y);R(g,"#3a2a10",Math.round(p[0])-2,Math.round(p[1])-2,4,4);R(g,"#f0d678",Math.round(p[0])-1,Math.round(p[1])-1,2,2);});
  // warp points
  WARPS.forEach(function(w,i){var p=mp(w.x,w.y),x=Math.round(p[0]),y=Math.round(p[1]),sel=i===mapSel,pulse2=((now*4)|0)%2;
    var col=sel?(pulse2?"#ffffff":"#9cf2ff"):"#28d8f0";
    if(w.category==="facility"){R(g,"#05070b",x-3,y-3,7,7);R(g,col,x-2,y-2,5,5);R(g,"#0b3a52",x-1,y-1,3,3);}
    else{for(var k=-3;k<=3;k++){var ww=3-Math.abs(k);R(g,"#05070b",x-ww-1,y+k,ww*2+3,1);}for(var k2=-2;k2<=2;k2++){var w2=2-Math.abs(k2);R(g,col,x-w2,y+k2,w2*2+1,1);}}
    if(sel){R(g,col,x-5,y-5,3,1);R(g,col,x-5,y-5,1,3);R(g,col,x+3,y-5,3,1);R(g,col,x+5,y-5,1,3);R(g,col,x-5,y+5,3,1);R(g,col,x-5,y+3,1,3);R(g,col,x+3,y+5,3,1);R(g,col,x+5,y+3,1,3);}
  });
  var sp=mp(sam.x,sam.y),ux=Math.round(sp[0]),uy=Math.round(sp[1]),ph=(now*1.6)%1,pr=5+Math.round(ph*7);
  ringP(g,ux,uy,pr+1,"#05070b",40);if(ph<0.8)ringP(g,ux,uy,pr,ph<0.4?"#ff3a3a":"#ff9a4a",40);
  ringP(g,ux,uy,5,"#05070b",28);ringP(g,ux,uy,4,"#ffffff",28);
  R(g,"#05070b",ux-9,uy-1,7,3);R(g,"#05070b",ux+3,uy-1,7,3);R(g,"#05070b",ux-1,uy-6,3,5);R(g,"#05070b",ux-1,uy+2,3,5);
  R(g,"#ff3a3a",ux-8,uy,5,1);R(g,"#ff3a3a",ux+4,uy,5,1);R(g,"#ff3a3a",ux,uy-5,1,3);R(g,"#ff3a3a",ux,uy+3,1,3);
  R(g,"#05070b",ux-1,uy-1,3,3);R(g,"#ffffff",ux,uy,1,1);
  var lx=ux+11,ly=uy-12;if(lx+22>LISTX-4)lx=ux-33;if(ly<26)ly=uy+6;
  R(g,"#05070b",lx-2,ly-2,22,11);R(g,"#ff3a3a",lx-1,ly-1,20,9);FONT.draw(g,"YOU",lx+1,ly,"#ffffff","#ff3a3a");
  // list
  UI.box(g,LISTX-2,16,108,202,"#0b0f16");
  FONT.draw(g,"FRAGILE JUMP",LISTX+4,19,"#d6b247","#05070b");
  WARPS.forEach(function(w,i){var ry=30+i*ROW;var nm=w.category==="facility"?w.name.replace(" - Private Room",""):w.name.replace("Safehouse: ","");nm=nm.replace("Safehouse: ","").replace("Ruined Shelter Edge","RUINED SHELTER").replace("Elder Hill Approach","ELDER APPROACH").replace("Distro South Flats","DISTRO SOUTH").replace("Mama's Lab South","MAMA LAB SOUTH").replace("Western Junction","WEST JUNCTION");
    UI.button(g,nm.toUpperCase().slice(0,16),LISTX,ry,104,16,i===mapSel);
    R(g,w.category==="facility"?"#78b4dc":"#28d8f0",LISTX+2,ry+6,3,3);});
  pingBtn(g,PING_Y1,"BLDG PING",sv.pingB,"#f4f8ff");
  pingBtn(g,PING_Y2,"CARGO PING",sv.pingP,"#ffe048");
  UI.button(g,"CLOSE",LISTX,CLOSE_Y,104,15,false);
  drawMapDeliveryMarks(g,mp,now);
  if(sv.route.length){var rl="ROUTE: "+sv.route.length+" PTS - "+routeMeters()+"M";FONT.draw(g,rl,6,200,plotMode?"#ffb45a":"#7ff6ea","#05070b");}
  else FONT.draw(g,plotMode?"TAP MAP TO ADD POINTS":"TAP A POINT TO JUMP",6,200,plotMode?"#ffb45a":"#aab5c2","#05070b");
  routeBtn(g,RT_X1,RT_W1,"PLOT ROUTE",plotMode,true);
  routeBtn(g,RT_X2,RT_W2,"CLEAR ROUTE",false,sv.route.length>0);
}


/* ================= v16: Cufflinks ping toggles + direction/distance pointers ================= */
var ROW=14,PING_Y1=30+8*14+3,PING_H=16,PING_Y2=PING_Y1+18,CLOSE_Y=PING_Y2+19,M_PER_TILE=10;
function pingBtn(g,y,label,on,col){
  R(g,"#05070b",LISTX-1,y-1,106,PING_H+2);R(g,on?col:"#3a4658",LISTX,y,104,PING_H);R(g,on?"#1c2430":"#10151d",LISTX+1,y+1,102,PING_H-2);
  R(g,"#05070b",LISTX+4,y+5,6,6);R(g,on?col:"#2a3340",LISTX+5,y+6,4,4);
  FONT.draw(g,label,LISTX+14,y+5,on?col:"#8a97a8","#05070b");
  var st=on?"ON":"OFF";FONT.draw(g,st,LISTX+102-st.length*6,y+5,on?col:"#6f7f95","#05070b");}
var BLDG_SHORT={lake_knot:"LAKE KNOT",ruined:"RUINED",engineer:"ENGINEER",elder:"ELDER",craftsman:"CRAFTSMAN",lk_distro:"DISTRO",junk:"JUNK SHOP",mama:"MAMA LAB",south_knot:"SOUTH KNOT",
  sh_ruined:"SAFEHOUSE",sh_west:"SAFEHOUSE",sh_elder:"SAFEHOUSE",sh_distro_s:"SAFEHOUSE",sh_mama:"SAFEHOUSE"};
var BLDG_NEAR=7;
function nearestBuilding(){var list=[],best=null,bd=1e9,alt=null,ad=1e9;
  LMK.forEach(function(L){list.push({id:L.id,x:L.door[0]+0.5,y:L.door[1]+0.5});});
  WARPS.forEach(function(w){if(w.category==="safehouse")list.push({id:w.id,x:w.x+0.5,y:w.y+0.5});});
  list.forEach(function(b){var d=Math.hypot(b.x-sam.x,b.y-sam.y);if(d<bd){bd=d;best=b;}if(d>=BLDG_NEAR&&d<ad){ad=d;alt=b;}});
  if(best&&bd<BLDG_NEAR&&alt)return {b:alt,d:ad};
  return best?{b:best,d:bd}:null;}
function nearestPkg(){var best=null,bd=1e9;for(var i=0;i<cargo.length;i++){var p=cargo[i],d=Math.hypot(p.x-sam.x,p.y-sam.y);if(d<bd){bd=d;best=p;}}return best?{p:best,d:bd}:null;}
function scrAng(tx,ty){var dx=tx-sam.x,dy=ty-sam.y;return Math.atan2((dx+dy)*8,(dx-dy)*16);}
function diffAng(a,b){var d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;}
function triPix(g,col,tx,ty,ux,uy){ // filled pixel triangle tip at (tx,ty), pointing along (ux,uy)
  var vx=-uy,vy=ux,bx=tx-ux*6,by=ty-uy*6;
  var pts=[[tx,ty],[bx+vx*4,by+vy*4],[bx-vx*4,by-vy*4]];
  var minx=Math.floor(Math.min(pts[0][0],pts[1][0],pts[2][0]))-1,maxx=Math.ceil(Math.max(pts[0][0],pts[1][0],pts[2][0]))+1;
  var miny=Math.floor(Math.min(pts[0][1],pts[1][1],pts[2][1]))-1,maxy=Math.ceil(Math.max(pts[0][1],pts[1][1],pts[2][1]))+1;
  function inside(px,py,q){function s(a,b,c){return (a[0]-c[0])*(b[1]-c[1])-(b[0]-c[0])*(a[1]-c[1]);}
    var d1=s([px,py],q[0],q[1]),d2=s([px,py],q[1],q[2]),d3=s([px,py],q[2],q[0]);var neg=(d1<0)||(d2<0)||(d3<0),pos=(d1>0)||(d2>0)||(d3>0);return !(neg&&pos);}
  var fill=[],outl=[];
  for(var y=miny;y<=maxy;y++)for(var x=minx;x<=maxx;x++){if(inside(x+0.5,y+0.5,pts))fill.push([x,y]);}
  var set={};fill.forEach(function(p){set[p[0]+","+p[1]]=1;});
  for(var y2=miny;y2<=maxy;y2++)for(var x2=minx;x2<=maxx;x2++){if(set[x2+","+y2])continue;if(set[(x2+1)+","+y2]||set[(x2-1)+","+y2]||set[x2+","+(y2+1)]||set[x2+","+(y2-1)])outl.push([x2,y2]);}
  g.fillStyle="#05070b";outl.forEach(function(p){g.fillRect(p[0],p[1],1,1);});
  g.fillStyle=col;fill.forEach(function(p){g.fillRect(p[0],p[1],1,1);});}
var pingBoxes=[];
function drawPing(g,P,it){
  var sp=P(sam.x,sam.y),cx=sp[0],cy=sp[1]-8,RX=54,RY=34;
  var a=it.a,ux=Math.cos(a),uy=Math.sin(a);
  var ex=cx+ux*RX,ey=cy+uy*RY;
  triPix(g,it.col,Math.round(ex+ux*3),Math.round(ey+uy*3),ux,uy);
  var lines=it.lines,w=0;lines.forEach(function(l){w=Math.max(w,l.length*6);});
  var h=lines.length*8+1,bw=w+5,bh=h+2;
  var gap=9,lx,ly;
  if(ux>=0.35)lx=ex+gap; else if(ux<=-0.35)lx=ex-gap-bw; else lx=ex-bw/2;
  if(uy>=0.35)ly=ey+gap; else if(uy<=-0.35)ly=ey-gap-bh; else ly=ey-bh/2;
  if(Math.abs(ux)<0.35){ if(uy>=0)ly=ey+gap; else ly=ey-gap-bh; }
  var box={x:Math.round(lx),y:Math.round(ly),w:bw,h:bh};
  function clamp(b){if(b.x<3)b.x=3;if(b.x+b.w>253)b.x=253-b.w;if(b.y<37)b.y=37;if(b.y+b.h>189)b.y=189-b.h;}
  clamp(box);
  function hits(b,o){return b.x<o.x+o.w+1&&o.x<b.x+b.w+1&&b.y<o.y+o.h+1&&o.y<b.y+b.h+1;}
  var avoid=pingBoxes.concat([{x:4,y:68,w:62,h:24},{x:cx-12,y:cy-22,w:24,h:30}]);
  if(sv.carry&&sv.carry.length)avoid.push({x:4,y:92,w:90,h:9});
  if(toasts.length)avoid.push({x:6,y:158,w:244,h:32});
  for(var pass=0;pass<8;pass++){var hit=null;for(var i=0;i<avoid.length;i++){if(hits(box,avoid[i])){hit=avoid[i];break;}}
    if(!hit)break;
    if(Math.abs(uy)>=0.3){box.y=uy>0?hit.y+hit.h+2:hit.y-box.h-2;}else{box.x=ux>0?hit.x+hit.w+2:hit.x-box.w-2;}
    clamp(box);
    if(avoid.some(function(o){return hits(box,o);})){box.y=hit.y+hit.h+2;clamp(box);if(avoid.some(function(o){return hits(box,o);})){box.y=hit.y-box.h-2;clamp(box);}}
  }
  pingBoxes.push(box);
  var bc=it.k==="d"?"rgba(0,229,255,0.68)":it.k==="r"?"rgba(127,246,234,0.62)":it.k==="p"?"rgba(255,224,72,0.58)":"rgba(232,242,255,0.55)";
  g.fillStyle="rgba(6,10,18,0.46)";g.fillRect(box.x,box.y,box.w,box.h);
  g.fillStyle=bc;g.fillRect(box.x,box.y,box.w,1);g.fillRect(box.x,box.y+box.h-1,box.w,1);g.fillRect(box.x,box.y,1,box.h);g.fillRect(box.x+box.w-1,box.y,1,box.h);
  lines.forEach(function(l,i){FONT.draw(g,l,box.x+2+Math.round((w-l.length*6)/2),box.y+2+i*8,it.col,"#05070b");});
  it.box=box;it.arrow=[Math.round(ex),Math.round(ey)];}
function separatePings(items){for(var pass=0;pass<4;pass++)for(var i=0;i<items.length;i++)for(var j=i+1;j<items.length;j++){if(items[i].none||items[j].none)continue;var d=diffAng(items[j].a,items[i].a);if(Math.abs(d)<0.42){var push=(0.42-Math.abs(d))/2+0.02,sg=d>=0?1:-1;items[j].a+=sg*push;items[i].a-=sg*push;}}}
function drawPings(g,P){lastPings=[];if(mapOpen||compassTimer<=0)return;pingBoxes=[];
  var cA=g.globalAlpha;if(compassTimer<COMPASS_FADE)g.globalAlpha=(Math.ceil(compassTimer/COMPASS_FADE*4)/4);
  var items=[];
  if(sv.pingB){var nb=nearestBuilding();if(nb){var m=Math.round(nb.d*M_PER_TILE);items.push({k:"b",col:"#f4f8ff",a:scrAng(nb.b.x,nb.b.y),lines:[m+"M",BLDG_SHORT[nb.b.id]||"BUILDING"],id:nb.b.id,m:m});}}
  if(sv.pingP){var np=nearestPkg();if(np){var m2=Math.round(np.d*M_PER_TILE);items.push({k:"p",col:"#ffe048",a:scrAng(np.p.x,np.p.y),lines:[m2+"M","PACKAGE"],m:m2});}
    else items.push({k:"p",col:"#ffe048",a:-Math.PI/2,lines:["0 LEFT"],m:0,none:true});}
  if(sv.pingD){deliveryDests().forEach(function(dd){items.push({k:"d",col:DELIV_COL,a:scrAng(dd.x,dd.y),lines:[Math.round(Math.hypot(dd.x-sam.x,dd.y-sam.y)*M_PER_TILE)+"M",(BLDG_SHORT[dd.id]||"DELIVER")+(dd.n>1?" x"+dd.n:"")]});});}
  if(sv.route&&sv.route.length){var wp=sv.route[0];items.push({k:"r",col:ROUTE_COL,a:scrAng(wp[0],wp[1]),lines:[Math.round(Math.hypot(wp[0]-sam.x,wp[1]-sam.y)*M_PER_TILE)+"M","WP1"]});}
  separatePings(items);
  if(false){var d=diffAng(items[1].a,items[0].a);if(Math.abs(d)<0.42){var push=(0.42-Math.abs(d))/2+0.02,sg=d>=0?1:-1;items[1].a+=sg*push;items[0].a-=sg*push;}}
  items.forEach(function(it){drawPing(g,P,it);});
  g.globalAlpha=cA;
  lastPings=items;}
var lastPings=[];
/* v31: auto-hide distance compass - visible 10s after scene entry, any Odradek scan, or tracker toggle */
var COMPASS_SHOW=10,COMPASS_FADE=0.5,compassTimer=COMPASS_SHOW;


/* ================= v17: neon-blue delivery destinations + DS-style route markers ================= */
var ROUTE_MAX=8,WP_R=6,plotMode=false,DELIV_COL="#00e5ff",ROUTE_COL="#7ff6ea";
var RT_X1=6,RT_W1=66,RT_X2=75,RT_W2=70,RT_Y=209,RT_H=13;
function routeBtn(g,x,w,label,on,enabled){
  R(g,"#05070b",x-1,RT_Y-1,w+2,RT_H+2);R(g,!enabled?"#2a3340":on?"#ffb45a":"#3fa9a0",x,RT_Y,w,RT_H);R(g,on?"#3a2a14":"#10151d",x+1,RT_Y+1,w-2,RT_H-2);
  FONT.draw(g,label,x+Math.round((w-label.length*6)/2),RT_Y+3,!enabled?"#56616f":on?"#ffd08a":"#9ff0e6","#05070b");}
function routeMeters(){var d=0,px=sam.x,py=sam.y;sv.route.forEach(function(w){d+=Math.hypot(w[0]-px,w[1]-py);px=w[0];py=w[1];});return Math.round(d*M_PER_TILE);}
function deliveryDests(){var order=[],cnt={};(sv.carry||[]).forEach(function(i){var dd=cargoDef(i)[1];if(!cnt[dd]){cnt[dd]=0;order.push(dd);}cnt[dd]++;});if(sv.ord&&sv.ord.to){var od=sv.ord.to;if(!cnt[od]){cnt[od]=0;order.push(od);}cnt[od]++;}
  return order.map(function(id){var L=LM[id];return L?{id:id,n:cnt[id],x:L.door[0]+0.5,y:L.door[1]+0.5,mx:L.x+0.5,my:L.y+0.5}:null;}).filter(Boolean);}
function diamond(g,x,y,r,col){for(var k=-r;k<=r;k++){var ww=r-Math.abs(k);R(g,col,x-ww,y+k,ww*2+1,1);}}
function dashLine(g,a,b,c1,c2,step,off){var dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<0.5)return;var n=Math.floor(len);
  for(var i=0;i<=n;i+=1){var t=i/len,x=Math.round(a[0]+dx*t),y=Math.round(a[1]+dy*t);var seg=Math.floor((i+off)/step)%2;R(g,seg?c1:c2,x,y,1,1);}}
function drawMapRoute(g,mp,now){if(!sv.route||!sv.route.length)return;var off=Math.floor(now*6);
  var prev=mp(sam.x,sam.y);
  sv.route.forEach(function(w){var q=mp(w[0],w[1]);dashLine(g,prev,[q[0],q[1]],"#05070b",ROUTE_COL,2,off);prev=q;});
  sv.route.forEach(function(w,i){var q=mp(w[0],w[1]),x=Math.round(q[0]),y=Math.round(q[1]);
    diamond(g,x,y,4,"#05070b");diamond(g,x,y,3,i===0?"#ffffff":ROUTE_COL);diamond(g,x,y,1,"#0b3a52");
    var n=String(i+1);FONT.draw(g,n,x+5,y-9,i===0?"#ffffff":ROUTE_COL,"#05070b");});}
function drawMapDeliveryMarks(g,mp,now){var ds=deliveryDests();if(!ds.length)return;var ph=((now*3)|0)%2;
  ds.forEach(function(d){var q=mp(d.mx,d.my),x=Math.round(q[0]),y=Math.round(q[1]),r=ph?6:5;
    for(var k=-r;k<=r;k++){var ww=r-Math.abs(k);R(g,"#05070b",x-ww-1,y+k,1,1);R(g,"#05070b",x+ww+1,y+k,1,1);}
    for(var k2=-r;k2<=r;k2++){var w2=r-Math.abs(k2);R(g,DELIV_COL,x-w2,y+k2,1,1);R(g,DELIV_COL,x+w2,y+k2,1,1);}
    if(d.n>1)FONT.draw(g,"x"+d.n,x+r+2,y-3,DELIV_COL,"#05070b");});
  FONT.draw(g,"DELIVERY x"+sv.carry.length,LISTX+2,CLOSE_Y+18,"#38f6ff","#05070b");}
function updateRoute(){if(!sv.route||!sv.route.length)return;var w=sv.route[0];
  if(Math.hypot(w[0]-sam.x,w[1]-sam.y)<WP_R){sv.route.shift();
    if(sv.route.length){if(SND.chime)SND.chime();banner={text:"WAYPOINT REACHED",sub:"NEXT: WP1  "+Math.round(Math.hypot(sv.route[0][0]-sam.x,sv.route[0][1]-sam.y)*M_PER_TILE)+"M",t:2.0};}
    else{if(SND.chime)SND.chime();plotMode=false;banner={text:"ROUTE COMPLETE",sub:"ALL WAYPOINTS REACHED",t:2.6};}
    save();}}
function drawRouteWorld(g,P,now){if(!sv.route||!sv.route.length)return;
  var pts=[[sam.x,sam.y]].concat(sv.route),anim=Math.floor(now*5);
  for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(len/1.1));
    for(var j=0;j<=n;j++){var t=j/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(Math.abs(x-sam.x)+Math.abs(y-sam.y)>60)continue;
      var q=P(x,y),on=((j-anim)%3+3)%3!==2;
      R(g,"#05070b",q[0]-3,q[1]-2,7,5);
      R(g,on?"#0b3a52":"#06202a",q[0]-2,q[1]-1,5,3);
      if(on){R(g,i===1?"#e8ffff":ROUTE_COL,q[0]-1,q[1]-1,3,2);R(g,"#ffffff",q[0],q[1]-1,1,1);}}}
  sv.route.forEach(function(w,i){if(Math.abs(w[0]-sam.x)+Math.abs(w[1]-sam.y)>60)return;var q=P(w[0],w[1]);
    var top=q[1]-30,pulse=((now*4+i)|0)%2,col=i===0?"#e8ffff":ROUTE_COL;
    R(g,"#05070b",q[0]-3,top,7,30);
    for(var y=top;y<q[1];y+=1){var seg=((y+anim*2)%6)<4;if(seg)R(g,pulse&&i===0?"#ffffff":col,q[0]-1,y,3,1);else R(g,"#2f8f8a",q[0],y,1,1);}
    R(g,"#7ff6ea",q[0]-2,top,1,30);R(g,"#3fb8b0",q[0]+2,top,1,30);
    ringP(g,q[0],q[1],9+pulse*2,"#05070b",24);ringP(g,q[0],q[1],8+pulse*2,i===0?"#e8ffff":ROUTE_COL,24);ringP(g,q[0],q[1],5,"#3fb8b0",16);
    diamond(g,q[0],top-6,7,"#05070b");diamond(g,q[0],top-6,6,i===0?"#ffffff":ROUTE_COL);diamond(g,q[0],top-6,4,"#0b3a52");
    var n=String(i+1);FONT.draw(g,n,q[0]-2,top-9,"#e8ffff","#05202a");});}

/* ---------------- drawing ---------------- */
function ringP(g,cx,cy,r,col,n){g.fillStyle=col;n=n||Math.max(24,Math.round(r*1.2));for(var a=0;a<n;a++){var an=a/n*Math.PI*2;g.fillRect(Math.round(cx+Math.cos(an)*r),Math.round(cy+Math.sin(an)*r*0.5),1,1);}}
function box3(g,P,x0,y0,x1,y1,z0,h,top,lf,rt){var a=P(x0,y0),b=P(x1,y0),c=P(x1,y1),d=P(x0,y1);function u(p,z){return [p[0],p[1]-z];}
  poly(g,lf,[u(d,z0),u(c,z0),u(c,z0+h),u(d,z0+h)]);poly(g,rt,[u(c,z0),u(b,z0),u(b,z0+h),u(c,z0+h)]);poly(g,top,[u(a,z0+h),u(b,z0+h),u(c,z0+h),u(d,z0+h)]);
  var k="#05070b",A=u(a,z0+h),B=u(b,z0+h),C=u(c,z0+h),D=u(d,z0+h);line(g,k,A[0],A[1],B[0],B[1]);line(g,k,B[0],B[1],C[0],C[1]);line(g,k,C[0],C[1],D[0],D[1]);line(g,k,D[0],D[1],A[0],A[1]);
  line(g,k,c[0],c[1]-z0,C[0],C[1]);line(g,k,d[0],d[1]-z0,D[0],D[1]);line(g,k,b[0],b[1]-z0,B[0],B[1]);line(g,k,d[0],d[1]-z0,c[0],c[1]-z0);line(g,k,c[0],c[1]-z0,b[0],b[1]-z0);return {a:A,b:B,c:C,d:D};}
function dome(g,cx,cy,rx,ry,col,hi){for(var yy=0;yy<=ry;yy++){var w=Math.round(rx*Math.sqrt(1-(yy/ry)*(yy/ry)));R(g,"#05070b",cx-w-1,cy-yy,w*2+2,1);R(g,col,cx-w,cy-yy,w*2,1);if(w>3)R(g,hi,cx-w+2,cy-yy,Math.max(1,Math.round(w*0.5)),1);}R(g,"#05070b",cx-2,cy-ry-1,4,1);}
function mast(g,x,y,h,now,col){R(g,"#05070b",x-1,y-h,3,h);R(g,"#7b8797",x,y-h+1,1,h-1);R(g,((now*2)|0)%2?col:"#05070b",x-1,y-h-2,3,3);}
function drawLM(g,P,L,now){if(GFX){GFX.drawLM(g,P,L,now);return;}var h=L.r-1,x0=L.x-h,y0=L.y-h,x1=L.x+h+1,y1=L.y+h+1,c=P(L.x+0.5,L.y+0.5);
  if(L.kind==="city"){var f=box3(g,P,x0,y0,x1,y1,0,14,"#3a4455","#262e3b","#1b212c");line(g,"#27b4e0",f.d[0],f.d[1]+7,f.c[0],f.c[1]+7);line(g,"#27b4e0",f.c[0],f.c[1]+7,f.b[0],f.b[1]+7);
    var dd=P(L.x+0.5,y1);poly(g,"#05070b",[[dd[0]-6,dd[1]-3],[dd[0]+6,dd[1]+3],[dd[0]+6,dd[1]-7],[dd[0]-6,dd[1]-13]]);
    box3(g,P,x0+1,y0+1,x1-1,y1-1,14,10,"#566273","#3a4455","#262e3b");dome(g,c[0],c[1]-28,Math.min(30,h*4),Math.min(20,h*3),"#aab5c2","#d3dbe3");R(g,"#27b4e0",c[0]-Math.min(30,h*4),c[1]-28,Math.min(60,h*8),1);mast(g,c[0],c[1]-48,22,now,"#9cf2ff");}
  else if(L.kind==="distro"){var f3=box3(g,P,x0-0.5,y0,x1+0.5,y1,0,12,"#566273","#3a4455","#262e3b");box3(g,P,x0+0.4,y0+0.4,x1-0.4,y1-1.2,12,6,"#7b8797","#566273","#3a4455");
    var hd=P(L.x+0.5,y1);for(var yy=0;yy<9;yy++){var hw=Math.round(9*Math.sqrt(1-(yy/9)*(yy/9)));R(g,"#05070b",hd[0]-hw,hd[1]-2-yy,hw*2,1);}R(g,"#27b4e0",hd[0]-8,hd[1]-2,16,1);
    line(g,"#27b4e0",f3.a[0],f3.a[1],f3.b[0],f3.b[1]);line(g,"#9cf2ff",f3.d[0],f3.d[1],f3.c[0],f3.c[1]);mast(g,c[0]-10,c[1]-18,14,now,"#9cf2ff");}
  else{box3(g,P,x0+0.2,y0+0.2,x1-0.2,y1-0.2,0,5,"#566273","#3a4455","#262e3b");dome(g,c[0],c[1]-5,h*3,h*2,L.id==="mama"?"#6a5a7a":"#6f7f5a","#d6b247");
    mast(g,c[0]-h*2,c[1]-6,20,now,"#ffc070");R(g,"#d6b247",c[0]+h*2,c[1]-14,4,3);
    var dw=P(L.x+0.5,y1);R(g,"#05070b",dw[0]-3,dw[1]-8,6,6);R(g,"#27b4e0",dw[0]-2,dw[1]-7,4,1);}}
function drawSam(g,P,now){if(GFX){var btN=bts.some(function(b){return !b.gone&&Math.hypot(b.x-sam.x,b.y-sam.y)<9;});GFX.drawSam(g,P,sam,trike,zipRide,(sv.carry||[]).length,btN,now,{skelOn:hasSpeedSkel(),skelKind:rpgMods().skelKind});return;}var p=P(sam.x,sam.y),fr=sam.moving&&!sam.mounted?Math.floor(sam.anim)%4:0,bob=sam.moving&&(fr&1)?-1:0,cr=sam.crouch,h=cr?20:25;
  if(zipRide){R(g,"#05070b",p[0]-5,p[1]-40,11,5);R(g,"#58f0ff",p[0]-4,p[1]-39,9,3);R(g,"#ffffff",p[0]-1,p[1]-38,3,1);R(g,"#9cf2ff",p[0],p[1]-35,1,5);p=[p[0],p[1]-14];bob=0;}
  if(sam.mounted){p=P(trike.x,trike.y);var spr=TRIKE[trike.dir][Math.floor(trike.anim)%2];
    g.fillStyle="#07090e";g.fillRect(p[0]-14,p[1]-1,28,3);g.drawImage(spr,p[0]-20,p[1]-24);
    var up=trike.dir>=2;var sxp=p[0]+(trike.dir===0?-2:trike.dir===1?2:trike.dir===2?2:-2);
    g.save();if(sam.face<0){g.translate(sxp,0);g.scale(-1,1);g.drawImage(SPR.sam[0],-8,p[1]-31,16,22);}else g.drawImage(SPR.sam[0],sxp-8,p[1]-31,16,22);g.restore();return;}
  g.fillStyle="#07090e";g.fillRect(p[0]-6,p[1],13,2);
  if(sam.face<0){g.save();g.translate(p[0],0);g.scale(-1,1);g.drawImage(SPR.sam[fr],-8,p[1]-h+bob,16,h);g.restore();}else g.drawImage(SPR.sam[fr],p[0]-8,p[1]-h+bob,16,h);
  if(sam.stun>0)FONT.draw(g,"!",p[0]-2,p[1]-38,"#c75a3a","#05070b");}
function drawTrikeParked(g,P){if(sam.mounted)return;if(GFX){GFX.drawTrikeParked(g,P,trike,trikeNear());return;}if(sam.mounted)return;var p=P(trike.x,trike.y);g.fillStyle="#07090e";g.fillRect(p[0]-14,p[1]-1,28,3);g.drawImage(TRIKE[trike.dir][0],p[0]-20,p[1]-24);
  if(trikeNear())FONT.draw(g,"TRIKE",p[0]-15,p[1]-34,"#9cf2ff","#05070b");}
var alerts=[];
function drawMule(g,P,m,now){if(GFX){GFX.drawMule(g,P,m,now,alerts);return;}var p=P(m.x,m.y),fr=((Math.floor(m.anim)||0)%4+4)%4,spr=MULE[m.state==="alert"?0:fr]||MULE[0];
  g.fillStyle="#07090e";g.fillRect(p[0]-6,p[1],13,2);
  if(m.ko){g.save();g.translate(p[0],p[1]-3);g.rotate(m.face<0?1.57:-1.57);if(m.face<0)g.scale(-1,1);g.drawImage(MULE[0],-10,-36);g.restore();
    var zz=Math.round(Math.sin(now*2)*2);FONT.draw(g,"Zzz",p[0]+8,p[1]-22+zz,"#9cf2ff","#05070b");FONT.draw(g,"KO",p[0]-6,p[1]-34-zz,"#ffd0a0","#05070b");return;}
  if(m.stun>0){g.save();g.globalAlpha=0.8;g.translate(p[0],p[1]-4);g.rotate(m.face<0?1.2:-1.2);if(m.face<0)g.scale(-1,1);g.drawImage(spr,-10,-36);g.restore();
    FONT.draw(g,"Z",p[0]+6,p[1]-30+Math.round(Math.sin(now*3)*2),"#9cf2ff","#05070b");return;}
  var fl=m.flash>0&&((now*14)|0)%2;if(m.flash>0)m.flash-=0.02;
  g.save();if(fl)g.globalAlpha=0.55;var sh=m.stag>0?Math.round(Math.sin(now*30)*2):0;if(m.face<0){g.translate(p[0]+sh,0);g.scale(-1,1);g.drawImage(spr,-10,p[1]-40);}else g.drawImage(spr,p[0]-10+sh,p[1]-40);g.restore();
  if(m.hits===1)FONT.draw(g,"1/2",p[0]-9,p[1]-50,"#ffe070","#05070b");
  if(m.state==="alert"||m.state==="chase")alerts.push([p[0],Math.max(40,p[1]-56),now]);
  else if(m.state==="return")FONT.draw(g,"?",p[0]-2,p[1]-52,"#d6b247","#05070b");}
function drawCone(g,P,m,now){if(m.stun>0||(m.state!=="patrol"&&m.state!=="return"))return;g.fillStyle="#d6b247";
  for(var r=0.6;r<=3.8;r+=0.38)for(var a=-0.6;a<=0.6;a+=0.4/r){var x=m.x+Math.cos(m.fa+a)*r,y=m.y+Math.sin(m.fa+a)*r;var q=P(x,y);if(((q[0]+q[1])&1)===0)g.fillRect(q[0],q[1],1,1);}
  if(m.pr>0){var p=P(m.x,m.y);ringP(g,p[0],p[1],m.pr*22.6,"#e08a3a");if(m.pr>0.4)ringP(g,p[0],p[1],(m.pr-0.3)*22.6,"#86691f");}}
function drawBT(g,P,b,now){if(GFX){GFX.drawBT(g,P,b,sam,tf,now);return;}var p=P(b.x,b.y),dd=Math.hypot(b.x-sam.x,b.y-sam.y),bob=Math.round(Math.sin(now*2+b.i)*2),fr=Math.floor(now*2+b.i)%2,vis=b.rev>0||tf>0,near=dd<3.2;
  g.save();if(!(vis||near))g.globalAlpha=0.92;
  if(true){g.fillStyle="#07090e";g.fillRect(p[0]-9,p[1]+1,19,3);var spr=b.rev>0?BTLC[fr]:BTL[fr];
    g.save();if(b.face<0){g.translate(p[0],0);g.scale(-1,1);g.drawImage(spr,-10,p[1]-34+bob);}else g.drawImage(spr,p[0]-10,p[1]-34+bob);g.restore();
    if(b.state==="chase")FONT.draw(g,"!",p[0]-2,p[1]-44+bob,"#c75a3a","#05070b");}
  g.restore();
  if(false){g.fillStyle="#10141c";for(var i=0;i<5;i++)g.fillRect(p[0]+Math.round(Math.sin(now*1.7+i*1.3)*7),p[1]-Math.round(8+Math.abs(Math.sin(now+i))*12),1,1);}}
function drawDiss(g,P,b){var p=P(b.x,b.y),k=Math.max(0,b.diss/0.9);g.globalAlpha=k;g.drawImage(BTLC[b.i%2],p[0]-10,p[1]-34-(1-k)*6);
  g.fillStyle="#c75a3a";for(var i=0;i<8;i++)g.fillRect(p[0]-8+i*2,p[1]-30+(1-k)*20+((i*7)%9),1,2);g.globalAlpha=1;}
function drawShot(g,P,s){var u=Math.min(1,s.t/s.dur),x=s.x0+(s.x1-s.x0)*u,y=s.y0+(s.y1-s.y0)*u,q=P(x,y),z=Math.round(Math.sin(u*Math.PI)*s.h)+4;
  g.fillStyle="#05070b";g.fillRect(q[0]-1,q[1],3,1);R(g,"#05070b",q[0]-3,q[1]-z-2,6,5);R(g,"#c75a3a",q[0]-2,q[1]-z-1,4,3);R(g,"#ffb070",q[0]-1,q[1]-z-1,2,1);}
function drawBurst(g,P,bu){var q=P(bu.x,bu.y),t=bu.t;ringP(g,q[0],q[1],BLAST*16*(0.4+t*1.4),"#e0763a");ringP(g,q[0],q[1],BLAST*10*(0.3+t*1.6),"#27b4e0");
  bu.parts.forEach(function(p){var d=p.v*t*10,x=q[0]+Math.cos(p.a)*d,y=q[1]+Math.sin(p.a)*d*0.5-Math.sin(Math.min(1,t/0.4)*Math.PI)*8;g.fillStyle=p.c;g.fillRect(Math.round(x),Math.round(y),2,2);});}
function drawRound(g,P,r){var u=Math.min(1,r.t/r.dur),q=P(r.x0+(r.x1-r.x0)*u,r.y0+(r.y1-r.y0)*u);
  R(g,"#05070b",q[0]-2,q[1]-17,5,3);R(g,"#ffe070",q[0]-1,q[1]-16,3,1);R(g,"#ffffff",q[0],q[1]-16,1,1);}
function drawImpact(g,P,im){var q=P(im.x,im.y),k=im.t/0.3;ringP(g,q[0],q[1]-14,3+k*9,"#ffe070");
  g.fillStyle="#ffffff";for(var i=0;i<4;i++){var an=i*1.57+0.7,d=2+k*7;g.fillRect(Math.round(q[0]+Math.cos(an)*d),Math.round(q[1]-14+Math.sin(an)*d*0.6),1,1);}}
function drawKoAim(g,P,now){if(!aim||mapOpen)return;var a=P(sam.x,sam.y),b=P(aim.x,aim.y);
  var n=Math.max(4,Math.round(Math.hypot(aim.x-sam.x,aim.y-sam.y)*1.5));
  for(var i=2;i<n;i+=2){var u=i/n,q=P(sam.x+(aim.x-sam.x)*u,sam.y+(aim.y-sam.y)*u);g.fillStyle=aim.lock?"#ffe070":"#9cf2ff";g.fillRect(q[0],q[1]-14,2,1);}
  var col=aim.lock?(((now*6)|0)%2?"#ffd23a":"#fff4b0"):"#9cf2ff";
  R(g,col,b[0]-1,b[1]-19,2,4);R(g,col,b[0]-1,b[1]-10,2,4);R(g,col,b[0]-7,b[1]-15,4,1);R(g,col,b[0]+3,b[1]-15,4,1);
  if(aim.lock){var s=10+(((now*5)|0)%2)*2;var x0=b[0]-s,x1=b[0]+s,y0=b[1]-Math.round(s*0.6)-20,y1=b[1]+Math.round(s*0.6)-20;
    [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(function(c){R(g,col,c[2]>0?c[0]:c[0]-5,c[1],6,1);R(g,col,c[2]>0?c[0]:c[0]-1,c[3]>0?c[1]:c[1]-4,1,5);});
    var m=aim.t&&aim.t.o;FONT.draw(g,m&&m.hits===1?"LOCK 1/2":"LOCK",b[0]-12,y0-10,col,"#05070b");}}
function drawAim(g,P,now){if(!aim||mapOpen||wep==="off")return;if(wep==="ko"){drawKoAim(g,P,now);return;}var a=P(sam.x,sam.y),b=P(aim.x,aim.y),d=Math.hypot(aim.x-sam.x,aim.y-sam.y);
  var n=Math.max(4,Math.round(d*1.6)),hh=Math.min(26,8+d*1.6);
  for(var i=1;i<n;i++){if(i%2)continue;var u=i/n,x=sam.x+(aim.x-sam.x)*u,y=sam.y+(aim.y-sam.y)*u,q=P(x,y),z=Math.sin(u*Math.PI)*hh;g.fillStyle=aim.lock?"#ffb070":"#9cf2ff";g.fillRect(q[0],q[1]-Math.round(z)-2,2,2);}
  // ground arc shadow dots
  for(var j=1;j<n;j+=2){var u2=j/n,q2=P(sam.x+(aim.x-sam.x)*u2,sam.y+(aim.y-sam.y)*u2);g.fillStyle="#243040";g.fillRect(q2[0],q2[1],2,1);}
  var col=aim.lock?(((now*6)|0)%2?"#ff7050":"#ffd0a0"):"#9cf2ff";
  ringP(g,b[0],b[1],aim.lock?BLAST*16:10,col);
  R(g,col,b[0]-1,b[1]-6,2,4);R(g,col,b[0]-1,b[1]+3,2,4);R(g,col,b[0]-9,b[1],5,1);R(g,col,b[0]+5,b[1],5,1);
  if(aim.lock){var s=10+(((now*5)|0)%2)*2;var x0=b[0]-s,x1=b[0]+s,y0=b[1]-Math.round(s*0.6)-6,y1=b[1]+Math.round(s*0.6)-6;
    [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(function(c){R(g,col,c[2]>0?c[0]:c[0]-5,c[1],6,1);R(g,col,c[2]>0?c[0]:c[0]-1,c[3]>0?c[1]:c[1]-4,1,5);});
    FONT.draw(g,"LOCK",b[0]-12,y0-10,col,"#05070b");}
}

/* ---- v30: Destroyed Mall / Shopping Center ruins surrounding Ruined Shelter (visual only, fully walkable) ---- */
var MALL=null;
function initMall(){
  if(MALL)return MALL;
  var L=LM.ruined;if(!L)return null;
  var cx=L.x+0.5,cy=L.y+0.5;
  // Cracked parking-lot / plaza asphalt footprint (drawn on the ground under everything)
  var plaza={x0:cx-19,y0:cy-17,x1:cx+19,y1:cy+20};
  // Props: [kind, dx, dy, variant]; kept off the south access path (dx ~0, dy>6) and the door/terminal.
  var props=[
    ["store",-11,-5,0],["store",-11,4,1],["store",11,-5,1],["store",11,4,0],["store",-5,-10,1],["store",5,-10,0],
    ["store",-9,9,0],["store",9,9,1],
    ["pillar",-6,-3,0],["pillar",6,-3,0],["pillar",-6,5,0],["pillar",6,5,0],
    ["beam",-8,0,0],["beam",8,-1,0],["beam",5,8,0],
    ["kiosk",-4,7,0],["kiosk",4,-6,0],
    ["bench",4,6,0],["bench",-4,-6,0],
    ["sign",-12,8,0],["sign",12,8,0],
    ["car",-7,12,0],["car",10,-10,0],
    ["rubble",-3,9,0],["rubble",3,10,1],["rubble",-8,7,1],["rubble",8,6,0],["rubble",0,-8,1],["rubble",12,-1,0],["rubble",-12,-1,1]
].map(function(p){return {kind:p[0],x:cx+p[1],y:cy+p[2],v:p[3]};});
  MALL={cx:cx,cy:cy,plaza:plaza,props:props};
  return MALL;
}
function drawMallGround(g,P){
  var m=initMall();if(!m||!GFX)return;
  if(Math.abs(m.cx-sam.x)+Math.abs(m.cy-sam.y)>80)return;
  var pl=m.plaza;
  for(var ty=Math.floor(pl.y0);ty<=pl.y1;ty++)for(var tx=Math.floor(pl.x0);tx<=pl.x1;tx++){
    var dx=tx+0.5-m.cx,dy=ty+0.5-m.cy;
    // rounded plaza edge
    var rr=(dx*dx)/(19*19)+(dy*dy)/(18.5*18.5);if(rr>1)continue;
    var t=tileAt(tx,ty);if(t===T.BU||t===T.VOID||t===T.CL)continue;
    var q=P(tx+0.5,ty+0.5);
    if(q[0]<-20||q[0]>276||q[1]<-12||q[1]>240)continue;
    var edge=rr>0.82;
    var hv=h2(tx*5+3,ty*3+1);
    g.globalAlpha=edge?0.55:0.9;
    poly(g,t===T.PA?"#2e3136":(hv>0.5?"#34363a":"#303236"),[[q[0],q[1]-8],[q[0]+16,q[1]],[q[0],q[1]+8],[q[0]-16,q[1]]]);
    g.globalAlpha=1;
    // slab seams
    line(g,"#23252a",q[0]-16,q[1],q[0],q[1]+8);
    line(g,"#3e4146",q[0],q[1]-8,q[0]+16,q[1]);
    // cracks
    if(hv>0.62){line(g,"#1a1c20",q[0]-7,q[1]-2,q[0]-1,q[1]+1);line(g,"#1a1c20",q[0]-1,q[1]+1,q[0]+2,q[1]+5);line(g,"#1a1c20",q[0]-1,q[1]+1,q[0]+6,q[1]-2);}
    // faded parking bay lines
    if(((tx-Math.round(pl.x0))%4)===0&&Math.abs(dy)>9&&hv<0.5){line(g,"rgba(190,180,140,0.35)",q[0]-6,q[1]-3,q[0]+6,q[1]+3);}
    // weeds in cracks
    if(hv>0.9){R(g,"#3e5230",q[0]+3,q[1]-1,1,2);R(g,"#4a6238",q[0]+4,q[1]-2,1,2);}
    // shattered glass sparkle
    if(hv>0.3&&hv<0.36){R(g,"#7fa6ae",q[0]-2,q[1],2,1);}
  }
}
function pushMallEnts(ents,g,P,now){
  var m=initMall();if(!m||!GFX||!GFX.spr.mallStore)return;
  if(Math.abs(m.cx-sam.x)+Math.abs(m.cy-sam.y)>70)return;
  var S=GFX.spr;
  m.props.forEach(function(p){
    if(Math.abs(p.x-sam.x)+Math.abs(p.y-sam.y)>46)return;
    ents.push({k:p.x+p.y,f:function(){
      var q=P(p.x,p.y),img=null;
      if(p.kind==="store")img=S.mallStore[p.v&1];
      else if(p.kind==="pillar")img=S.mallPillar;
      else if(p.kind==="beam")img=S.mallBeam;
      else if(p.kind==="kiosk")img=S.mallKiosk;
      else if(p.kind==="bench")img=S.mallBench;
      else if(p.kind==="sign")img=S.mallSign;
      else if(p.kind==="car")img=S.mallCar;
      else img=S.mallRubble[p.v&1];
      if(!img)return;
      var lift=(p.kind==="store")?12:(p.kind==="pillar")?6:(p.kind==="sign")?5:4;
      g.drawImage(img,Math.round(q[0]-img.width/2),Math.round(q[1]-img.height+lift));
    }});
  });
}


C1.draw=function(g){
  if(mapOpen){drawMap(g);return;}
  if(window.C1CITY&&window.C1CITY.isActive()){window.C1CITY.render(g,performance.now()/1000,cityCtx());return;}
  alerts=[];
  var now=performance.now()/1000,c0=[(cam.x-cam.y)*16,(cam.x+cam.y)*8],ox=Math.round(128-c0[0]),oy=Math.round(116-c0[1]);
  function P(x,y){return [Math.round((x-y)*16+ox),Math.round((x+y)*8+oy)];}
  R(g,"#05060a",0,0,256,224);
  function inv(sx,sy){var u=(sx-ox)/16,v=(sy-oy)/8;return [(u+v)/2,(v-u)/2];}
  var cs=[inv(-40,-40),inv(296,-40),inv(-40,300),inv(296,300)],x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;cs.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});
  x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(W-1,Math.ceil(x1));y1=Math.min(HH-1,Math.ceil(y1));
  for(var cy=y0>>4;cy<=y1>>4;cy++)for(var cx=x0>>4;cx<=x1>>4;cx++){var ci=cy*CW+cx,o=P(cx*16,cy*16);if(o[0]+256<-10||o[0]-256>266||o[1]>234||o[1]+256<-10)continue;g.drawImage(chunkCanvas(ci),o[0]-256,o[1]);}
  if(GFX&&GFX.drawWaterShimmer)GFX.drawWaterShimmer(g,P,tileAt,T,x0,y0,x1,y1,now);
  drawMallGround(g,P);
  drawScanTerrain(g,P,x0,y0,x1,y1,now);
  var sp=P(sam.x,sam.y),sk=sam.x+sam.y,ents=[];
  for(var ty=y0;ty<=y1;ty++)for(var tx=x0;tx<=x1;tx++){var t=tileAt(tx,ty);if(t!==T.FO&&t!==T.TG&&t!==T.RIM&&t!==T.CL&&t!==T.MT)continue;var q=P(tx+0.5,ty+0.5);if(q[0]<-24||q[0]>280||q[1]<-16||q[1]>270)continue;
    if(t===T.FO&&h2(tx*3+1,ty*7+2)>0.45)continue;if(t===T.RIM&&h2(tx,ty)>0.35)continue;if(t===T.CL&&h2(tx,ty)>0.3)continue;ents.push({k:tx+ty+1,t:t,x:tx,y:ty,sx:q[0],sy:q[1]});}
  LMK.forEach(function(L){if(Math.abs(L.x-sam.x)+Math.abs(L.y-sam.y)>48)return;var fx=L.x+L.r+1,fy=L.y+L.r+1,k=fx+fy-0.5;
    if(sam.x>=fx||sam.y>=fy)k=Math.min(k,sk-0.05);ents.push({k:k,f:function(){drawLM(g,P,L,now);}});
    ents.push({k:L.door[0]+L.door[1]+1.2,f:function(){var q=P(L.door[0]+0.5,L.door[1]+0.9);g.drawImage(SPR.terminal,q[0]-SPR.terminal.width/2,q[1]-SPR.terminal.height+4);}});});
  pushMallEnts(ents,g,P,now);
  WARPS.forEach(function(w){if(w.category!=="safehouse")return;if(Math.abs(w.x-sam.x)+Math.abs(w.y-sam.y)>40)return;ents.push({k:w.x+w.y,f:function(){var q=P(w.x+0.5,w.y+0.5);ringP(g,q[0],q[1]+2,14,"#27b4e0");g.drawImage(GFX?GFX.spr.shelter:SHELTER,q[0]-(GFX?17:15),q[1]-28);}});});
  M.GATES.forEach(function(gt){var gx=gt.nx*W,gy=gt.ny*HH;if(Math.abs(gx-sam.x)+Math.abs(gy-sam.y)>40)return;ents.push({k:gx+gy,f:function(){var q=P(gx,gy);g.drawImage(GATE,q[0]-22,q[1]-34);}});});
  if(!sam.mounted&&Math.abs(trike.x-sam.x)+Math.abs(trike.y-sam.y)<30)ents.push({k:trike.x+trike.y,f:function(){drawTrikeParked(g,P);}});
  mules.forEach(function(m){if(Math.abs(m.x-sam.x)+Math.abs(m.y-sam.y)<30){ents.push({k:m.x+m.y-3,f:function(){drawCone(g,P,m,now);}});ents.push({k:m.x+m.y,f:function(){drawMule(g,P,m,now);}});}});
  bts.forEach(function(b){if(b.gone&&!(b.diss>0))return;if(Math.abs(b.x-sam.x)+Math.abs(b.y-sam.y)<26)ents.push({k:b.x+b.y,f:function(){if(b.gone)drawDiss(g,P,b);else drawBT(g,P,b,now);}});});
  shots.forEach(function(p){ents.push({k:p.x0+p.y0+60,f:function(){drawShot(g,P,p);}});});
  rounds.forEach(function(p){ents.push({k:p.x0+p.y0+60,f:function(){drawRound(g,P,p);}});});
  impacts.forEach(function(p){ents.push({k:p.x+p.y+60,f:function(){drawImpact(g,P,p);}});});
  bursts.forEach(function(bu){ents.push({k:bu.x+bu.y+60,f:function(){drawBurst(g,P,bu);}});});
  drawLoopEnts(g,P,now,ents);
  drawV18Ents(g,P,now,ents);
  if(RPG)RPG.pushEntities(ents,g,P,now,{sv:sv,sam:sam});
  ents.push({k:sk+0.01,f:function(){drawSam(g,P,now);}});
  ents.sort(function(a,b){return a.k-b.k;});
  for(var i=0;i<ents.length;i++){var e=ents[i];if(e.f){e.f();continue;}
    if(e.t===T.FO)g.drawImage(TREES[(e.x+e.y)&1],e.sx-11,e.sy-32);
    else if(e.t===T.TG)g.drawImage(TUFT,e.sx-14,e.sy-10);
    else if(e.t===T.MT){var v=h2(e.x,e.y);R(g,"#07090e",e.sx-10,e.sy,20,3);
      poly(g,"#05070b",[[e.sx-10,e.sy+1],[e.sx-8,e.sy-8],[e.sx-3,e.sy-13],[e.sx+4,e.sy-12],[e.sx+9,e.sy-6],[e.sx+10,e.sy+1]]);
      poly(g,v<0.5?"#5c5e62":"#55585e",[[e.sx-8,e.sy],[e.sx-7,e.sy-7],[e.sx-2,e.sy-11],[e.sx+4,e.sy-10],[e.sx+8,e.sy-5],[e.sx+8,e.sy]]);
      poly(g,"#7d8086",[[e.sx-6,e.sy-6],[e.sx-2,e.sy-10],[e.sx+3,e.sy-9],[e.sx,e.sy-6]]);poly(g,"#3a3c42",[[e.sx+2,e.sy-4],[e.sx+7,e.sy-5],[e.sx+7,e.sy],[e.sx+1,e.sy]]);}
    else{ // rim / cliff rocks
      var hgt=e.t===T.RIM?10:12;R(g,"#05070b",e.sx-9,e.sy-hgt,18,hgt+4);R(g,e.t===T.RIM?"#8d8c78":"#4a4f5a",e.sx-8,e.sy-hgt+1,16,hgt+2);R(g,e.t===T.RIM?"#b9b7a2":"#6a7080",e.sx-7,e.sy-hgt+1,9,2);}}
  drawAim(g,P,now);
  drawZipCables(g,P,now);
  drawRouteWorld(g,P,now);
  drawLoopOverlay(g,P,now);
  if(blipT>0){blipT-=1/60;blips.forEach(function(b){var q=P(b.x,b.y),col=b.k==="M"?"#ffc070":b.k==="C"?"#ffe89a":b.k==="S"?"#7ff6ea":"#9cf2ff",lb=b.k==="M"?"MULE":b.k==="C"?"CHIP":b.k==="S"?"SPRING":"BT";
    R(g,col,q[0]-9,q[1]-40,4,1);R(g,col,q[0]-9,q[1]-40,1,4);R(g,col,q[0]+6,q[1]-40,4,1);R(g,col,q[0]+9,q[1]-40,1,4);
    R(g,col,q[0]-9,q[1]-22,4,1);R(g,col,q[0]-9,q[1]-25,1,4);R(g,col,q[0]+6,q[1]-22,4,1);R(g,col,q[0]+9,q[1]-25,1,4);FONT.draw(g,lb,q[0]-lb.length*3,q[1]-50,col,"#05070b");});}
  if(pulse){ringP(g,sp[0],sp[1],pulse.r*16,"#9cf2ff");}
  alerts.forEach(function(a){FONT.draw(g,"!",a[0]-2,a[1],((a[2]*6)|0)%2?"#ff5040":"#ffc070","#05070b",2);});
  // timefall rain
  if(tf>0){g.fillStyle="#9fb4c8";for(var r=0;r<rainP.length;r++){var rp=rainP[r];var rx=(rp.x-now*30)%280,ry=(rp.y+now*rp.s)%240;g.fillRect(Math.round((rx+280)%280-10),Math.round(ry),1,4);}
    g.fillStyle="rgba(60,70,90,0.18)";g.fillRect(0,0,256,224);}
  if(RPG)RPG.drawWeatherAndFloats(g,P,now,{sv:sv,sam:sam});
  hud(g,now);
  if(RPG)RPG.drawHud(g,now,{sv:sv,sam:sam,hasToast:toasts.length>0,pccMenu:pccMenu});
  if(GFX){var inBT=tileAt(sam.x,sam.y)===T.BT||bts.some(function(b){return !b.gone&&Math.hypot(b.x-sam.x,b.y-sam.y)<12;});GFX.drawAtmosphere(g,P,sam,inBT,tf,now);}
  drawPings(g,function(x,y){var c0=[(cam.x-cam.y)*16,(cam.x+cam.y)*8];return [Math.round((x-y)*16+Math.round(128-c0[0])),Math.round((x+y)*8+Math.round(116-c0[1]))];});
  if(fade.t>0){var a2=fade.t<fade.dur?fade.t/fade.dur:Math.max(0,1-(fade.t-fade.dur)/fade.dur);UI.fade(g,a2);if(a2>0.6)FONT.center(g,"FRAGILE JUMP",108,"#9cf2ff","#05070b",2);}
};
function hud(g,now){var blink=((now*6)|0)%2;
  UI.box(g,4,4,108,28);FONT.draw(g,"BLOOD",10,8,"#ff9a8a","#05070b");UI.bar(g,46,8,60,6,sam.blood/maxBlood(),"#c75a3a","#5a2420");
  if(sam.blood<maxBlood()&&dmgT>2){FONT.draw(g,"+",99,7,blink?"#ffffff":"#ff9a8a","#05070b");}
  FONT.draw(g,"STAMINA",10,21,"#d6e0a0","#05070b");UI.bar(g,58,21,48,6,sam.stam/100,"#7d8c4f","#3f4e2c");
  var md=sam.veh==="truck"?"TRUCK":sam.veh==="trike"?"TRIKE":sam.silent?"SILENT":sam.crouch?"CROUCH":jog?"JOG":"WALK";UI.box(g,116,4,56,16,"#131a26");FONT.draw(g,md,144-md.length*3,8,sam.mounted?"#9cf2ff":"#aab5c2","#05070b");if(!sam.mounted&&hasSpeedSkel()){FONT.draw(g,"SKEL",132,tf>0?31:22,"#58f0ff","#05070b");}else if(sam.veh==="truck"){FONT.draw(g,"SHIELD",126,22,"#7ff6ea","#05070b");}
  UI.box(g,176,4,76,30);if(wep==="off"){FONT.draw(g,"WEAPON",182,8,"#6f7f95","#05070b");FONT.draw(g,"PUT AWAY",182,20,"#6f7f95","#05070b");}
  else if(wep==="ko"){FONT.draw(g,"KO RIFLE",182,8,"#ffe070","#05070b");FONT.draw(g,"AMMO INF",182,20,"#e8eef4","#05070b");}
  else{FONT.draw(g,"LAUNCHER",182,8,"#ffb070","#05070b");FONT.draw(g,"AMMO INF",182,20,"#e8eef4","#05070b");}
  if(tf>0)FONT.draw(g,"TIMEFALL",116,24,"#9fb4c8","#05070b");else if(muleAt(sam.x,sam.y))FONT.draw(g,"MULE ZONE",116,24,blink?"#f0d678":"#b08c34","#05070b");
  var cm=cargoMax(),cg="CG "+sv.cg,pk="PKG "+sv.carry.length+"/"+cm;
  UI.box(g,4,68,68,24,"#0b0f16");
  FONT.draw(g,cg,8,71,"#ffe89a","#05070b");FONT.draw(g,"L"+sv.ladN+" Z"+sv.zipN,43,71,sv.zipN?"#7ff6ea":"#c75a3a","#05070b");FONT.draw(g,pk,8,80,sv.carry.length?"#9cf2ff":"#6f7f95","#05070b");
  var hy=93;
  if(sv.ord){var otxt="ORD>"+(X.FAC_SHORT[sv.ord.to]||sv.ord.to.toUpperCase())+(sv.ord.kind==="timed"?" "+Math.ceil(sv.ord.tLeft)+"S":sv.ord.kind==="fragile"?(sv.ord.hits?" DMG":" FRAG"):"");FONT.draw(g,otxt,4,hy,"#38f6ff","#05070b");hy+=9;}
  else if(sv.carry.length&&sv.pingD){var nx2=">"+destName(cargoDef(sv.carry[0])[1]).toUpperCase();FONT.draw(g,nx2,4,hy,blink?"#ffffff":"#9cf2ff","#05070b");hy+=9;}
  if(coatBuff>0)FONT.draw(g,"COAT "+Math.ceil(coatBuff)+"S",4,hy,"#7ff6ea","#05070b");else if(speedBuff>0)FONT.draw(g,"SPEED!",4,hy,"#58f0ff","#05070b");else if(springBuff>0)FONT.draw(g,"SOAK+ "+Math.ceil(springBuff)+"S",4,hy,"#ffe89a","#05070b");
  // bottom bar
  UI.box(g,4,192,248,28);FONT.draw(g,"CENTRAL REGION 1 - TEST",11,197,"#9cf2ff","#05070b");
  var tl=tileAt(sam.x,sam.y),tn=tl===T.PA?(powered(sam.x,sam.y)?"POWERED ROAD":"DIRT ROAD"):tl===T.HILL?"BROWN HILL":tl===T.RAMP?"RAMP":tl===T.BT?"BT ZONE":(terrainName(tl)||(ladTiles[ladKey(Math.floor(sam.x),Math.floor(sam.y))]?"LADDER":"OPEN"));
  FONT.draw(g,tn,250-tn.length*6-6,197,"#aab5c2","#05070b");
  var lp2={cry:nearCrystal(2.4),pk:nearPkg(2.6),pv:nearPaver(),nt:nearTerm()};
  var zi2=nearZip(2.6),ex2={ch:nearChip(2.4),sp:nearSpring(2.8),zi:zi2,zt:zi2>=0?bestZipTarget(zi2):null};
  var rpgPr=RPG?RPG.promptText(sv,sam):null;
  var obj=zipRide?"ZIPLINE TRANSIT (JUMP: EXIT)":(rpgPr||(lp2.nt&&lp2.nt.safe?"GRAB: ENTER PRIVATE ROOM":(loopPrompt(lp2)||extraPrompt(ex2)||(lp2.nt?(lp2.nt.id==="ruined"?"GRAB: ABANDONED MALL HATCH / RUINED SHELTER":"GRAB: TERMINAL / ENTER CITY"):(prompt&&prompt.kind==="trike"?(sam.veh==="truck"?"BRIDGES TRUCK / JUMP / RIDE: EXIT":sam.mounted?"TRIKE / JUMP / RIDE: TRUCK":"RIDE: TRIKE/TRUCK"):"MAP: MAP / MENU: CUFFLINKS / PCC")))));
  if(obj.length>39)obj=obj.slice(0,39);
  FONT.draw(g,obj,11,208,"#d6b247","#05070b");
  if(banner){var bw=Math.max(banner.text.length,banner.sub.length)*6+24;UI.box(g,128-bw/2,40,bw,26,"#0b0f16");FONT.center(g,banner.text,44,"#9cf2ff","#05070b");FONT.center(g,banner.sub,54,"#d6b247","#05070b");}
  if(pccMenu)drawPccBar(g);
  if(toasts.length&&!pccMenu&&!(RPG&&RPG.debugState().activeBoss&&RPG.debugState().activeBoss.alive)){var t=toasts[0];UI.box(g,8,160,240,28,"#0b0f16");FONT.draw(g,t.who,14,163,"#9cf2ff","#05070b");var lines=FONT.wrap(t.text,38);lines.slice(0,2).forEach(function(l,i){FONT.draw(g,l,14,172+i*8,"#e8eef4","#05070b");});}
}

/* ================= v14: chiral crystals, 30-min BT respawn slots, Auto-Pavers, lost cargo ================= */
var BT_RESPAWN_MS=30*60*1000,SLOT=12,CRYSTAL_CG=50,PAVER_COST=150,CARGO_MAX=6,DELIVER_LIKES=120;
var crystals=[],pops=[],cargo=[],pavers=[],pkPrompt=null;
function initLoop(){sv.cg=sv.cg||0;sv.likes14=sv.likes14||0;sv.dlv=sv.dlv||0;sv.btcd=sv.btcd||{};sv.roads=sv.roads||{};sv.carry=sv.carry||[];sv.pk=sv.pk||{};sv.cry=sv.cry||[];
  sv.route=Array.isArray(sv.route)?sv.route.slice(0,ROUTE_MAX):[];sv.pingB=sv.pingB?1:0;sv.pingP=sv.pingP?1:0;if(sv.pingD==null)sv.pingD=1;if(sv.skelOn==null)sv.skelOn=1;if(sv.pccN==null)sv.pccN=8;sv.cUp=sv.cUp||{blood:0,pcc:0,boots:0,turbo:0,scan:0};sv.gens=Array.isArray(sv.gens)?sv.gens:[];sv.shlts=Array.isArray(sv.shlts)?sv.shlts:[];  sv.scan=sv.scan||{};sv.wc=sv.wc||{};if(sv.ladN==null)sv.ladN=5;sv.lad=sv.lad||[];loadLadders();wildC={};ladNearT=0;scanTerr=0;
  var now=Date.now();Object.keys(sv.btcd).forEach(function(k){if(!(sv.btcd[k]>now))delete sv.btcd[k];});
  crystals=sv.cry.map(function(c){return {x:c[0],y:c[1],t:0};});pops=[];
  buildSections();SECT_DEF.forEach(function(sc){sv.roads[sc.id]=1;});buildPavers();buildCargo();}
function slotKey(z,x,y){return (z||"bt")+":"+Math.floor(x/SLOT)+":"+Math.floor(y/SLOT);}
function slotCooling(k){var t=sv.btcd[k];if(!t)return false;if(t<=Date.now()){delete sv.btcd[k];return false;}return true;}
function slotBusy(k){for(var i=0;i<bts.length;i++){var b=bts[i];if(!b.gone&&b.slot===k)return true;}return false;}
function markCleared(b){b.slot=b.slot||slotKey(b.z,b.hx,b.hy);sv.btcd[b.slot]=Date.now()+BT_RESPAWN_MS;
  crystals.push({x:b.x,y:b.y,t:0});saveLoop();}
function saveLoop(){sv.cry=crystals.map(function(c){return [+c.x.toFixed(2),+c.y.toFixed(2)];});save();}
function pop(x,y,text,col){pops.push({x:x,y:y,text:text,col:col||"#9cf2ff",t:0});}
function pickCrystal(c){if(c.id){pickWild(c);return;}var i=crystals.indexOf(c);if(i<0)return;crystals.splice(i,1);sv.cg+=CRYSTAL_CG;pop(c.x,c.y,"+"+CRYSTAL_CG+" CG","#ffe89a");
  if(SND.chime)SND.chime();saveLoop();}
function nearCrystal(r){var best=null,bd=r;crystals.forEach(function(c){var d=Math.hypot(c.x-sam.x,c.y-sam.y);if(d<bd){bd=d;best=c;}});
  nearWild(sam.x,sam.y,r).forEach(function(c){var d=Math.hypot(c.x-sam.x,c.y-sam.y);if(d<bd){bd=d;best=c;}});return best;}

/* road paint: unpowered = rough dirt/dark-green roadbed; powered = dark highway with cyan chiral trim */
function roadPaint(g,x,y,cx,cy,hh){
  var pw=powered(x,y);
  function nb(dx,dy){var t=tileAt(x+dx,y+dy);return t===T.PA||t===T.BU||t===T.PAD;}
  if(pw){
    dia(g,cx,cy,"#26303d",0.92);
    // cyan chiral trim along edges that border non-road
    if(!nb(-1,0))line(g,"#27d8f0",cx-15,cy-1,cx-1,cy-8);
    if(!nb(0,-1))line(g,"#27d8f0",cx+1,cy-8,cx+15,cy-1);
    if(!nb(1,0))line(g,"#27d8f0",cx+15,cy+1,cx+1,cy+8);
    if(!nb(0,1))line(g,"#27d8f0",cx-1,cy+8,cx-15,cy+1);
    if(!nb(-1,0)||!nb(0,-1)||!nb(1,0)||!nb(0,1)){}
    if(((x+y)&3)===0&&nb(-1,0)&&nb(1,0)&&nb(0,-1)&&nb(0,1)){g.fillStyle="#6f8aa8";g.fillRect(cx-1,cy,3,1);}
    if(hh>0.9){g.fillStyle="#9cf2ff";g.fillRect(cx+3,cy-2,1,1);}
  }else{
    dia(g,cx,cy,"#4d4732",0.85);
    if(hh>0.7){g.fillStyle="#635a42";g.fillRect(cx-5,cy-1,3,1);g.fillRect(cx+3,cy+2,2,1);}
    else if(hh<0.2){g.fillStyle="#343a26";g.fillRect(cx-2,cy+1,4,1);}
    if(hh>0.9){g.fillStyle="#2f3a22";g.fillRect(cx+1,cy-2,2,1);}
    // rough broken edge
    if(!nb(-1,0)&&hh>0.5){g.fillStyle="#3a3424";g.fillRect(cx-12,cy-2,2,1);}
  }}
/* ---- road sections ---- */
var SECT_DEF=[
 {id:"s1",name:"LAKE KNOT - ENGINEER",lines:[[[0.76,0.29],[0.67,0.36],[0.61,0.39]]]},
 {id:"s2",name:"ENGINEER - CRAFTSMAN",lines:[[[0.61,0.39],[0.50,0.405],[0.38,0.42],[0.31,0.44],[0.29,0.49]],[[0.32,0.365],[0.32,0.44]]]},
 {id:"s3",name:"CRAFTSMAN - DISTRO",lines:[[[0.29,0.49],[0.37,0.505],[0.44,0.55],[0.48,0.585],[0.51,0.59]],[[0.51,0.59],[0.63,0.555],[0.632,0.556]],[[0.29,0.49],[0.11,0.485]]]},
 {id:"s4",name:"DISTRO - JUNK SHOP",lines:[[[0.51,0.59],[0.53,0.595],[0.59,0.615],[0.61,0.66]],[[0.70,0.64],[0.605,0.655]]]},
 {id:"s5",name:"JUNK SHOP - MAMA'S LAB",lines:[[[0.61,0.66],[0.59,0.71],[0.53,0.75]],[[0.50,0.74],[0.535,0.745]]]},
 {id:"s6",name:"MAMA'S LAB - SOUTH KNOT",lines:[[[0.53,0.75],[0.52,0.82],[0.50,0.855]],[[0.49,0.88],[0.50,0.856]]]},
 {id:"s7",name:"ELDER SPUR",lines:[[[0.61,0.39],[0.65,0.45],[0.71,0.435],[0.76,0.425]]]},
 {id:"s8",name:"WEST-EDGE ROAD",lines:[[[0.01,0.30],[0.11,0.37],[0.11,0.485],[0.09,0.63],[0.02,0.635]]]}];
var SECTS=[],sectCache={};
function dseg(px,py,a,b){var dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy,t=l2?((px-a[0])*dx+(py-a[1])*dy)/l2:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t);}
function buildSections(){SECTS=SECT_DEF.map(function(s){return {id:s.id,name:s.name,lines:s.lines.map(function(L){return L.map(function(p){return [p[0]*W,p[1]*HH];});})};});sectCache={};}
function sectOf(x,y){var k=(x|0)+","+(y|0);if(k in sectCache)return sectCache[k];var best=null,bd=1e9;
  SECTS.forEach(function(s){s.lines.forEach(function(L){for(var i=1;i<L.length;i++){var d=dseg(x+0.5,y+0.5,L[i-1],L[i]);if(d<bd){bd=d;best=s.id;}}});});
  sectCache[k]=best;return best;}
function powered(x,y){var s=sectOf(x,y);return !!(s&&sv.roads[s]);}
function sectById(id){for(var i=0;i<SECTS.length;i++)if(SECTS[i].id===id)return SECTS[i];return null;}
function buildPavers(){pavers=[];SECTS.forEach(function(s){var L=s.lines[0],best=null;
  // midpoint of the first line, step sideways until off the road but walkable
  var tot=0,i;for(i=1;i<L.length;i++)tot+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);var half=tot/2,acc=0,mx=L[0][0],my=L[0][1],nx=0,ny=1;
  for(i=1;i<L.length;i++){var l=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);if(acc+l>=half){var u=(half-acc)/(l||1);mx=L[i-1][0]+(L[i][0]-L[i-1][0])*u;my=L[i-1][1]+(L[i][1]-L[i-1][1])*u;nx=-(L[i][1]-L[i-1][1])/(l||1);ny=(L[i][0]-L[i-1][0])/(l||1);break;}acc+=l;}
  for(var sg=0;sg<2&&!best;sg++)for(var d=5.5;d<12&&!best;d+=0.5){var s2=sg?-1:1,px=mx+nx*d*s2,py=my+ny*d*s2;var tl=tileAt(px,py);
    if(!blocked(px,py,0.6)&&tl!==T.PA&&tl!==T.BT)best=[px,py];}
  if(!best)best=nearFree(mx+7,my+3);
  pavers.push({id:s.id,name:s.name,x:best[0],y:best[1]});});}
function nearPaver(){for(var i=0;i<pavers.length;i++){var p=pavers[i];if(Math.hypot(p.x-sam.x,p.y-sam.y)<3.4)return p;}return null;}
function usePaver(p){if(sv.roads[p.id]){say("AUTO-PAVER",p.name+" is already powered.",2);SND.blip(2);return;}
  if(sv.cg<PAVER_COST){say("AUTO-PAVER","Need "+PAVER_COST+" CG to power "+p.name+". You have "+sv.cg+" CG.",2.6);SND.blip(1);return;}
  sv.cg-=PAVER_COST;sv.roads[p.id]=1;cvC={};cvOrder=[];mapCv=null;mapDirty=true;
  banner={text:"ROAD POWERED",sub:p.name+"  -"+PAVER_COST+" CG",t:3};if(SND.chime)SND.chime();saveLoop();}

/* ---- lost cargo ---- */
var CARGO_DEF=[
 ["Energy Drinks","elder"],["Bridge Comms","lake_knot"],["Archive Drives","ruined"],["Spare Wrenches","engineer"],
 ["Chiral Parts","craftsman"],["Ration Crates","lk_distro"],["Vintage Circuits","junk"],["Medical Supplies","mama"],
 ["Thermal Boots","south_knot"],["Cryptobiote Packs","elder"],["Server Blades","lake_knot"],["Old Photographs","ruined"],
 ["Power Cells","engineer"],["Tool Kits","craftsman"],["Water Filters","lk_distro"],["Scrap Alloy","junk"],
 ["Antibiotic Gel","mama"],["Seed Vaults","south_knot"],["Memory Chips","elder"],["Repair Kits","lake_knot"],
 ["Blood Bags","mama"],["Lamp Oil","ruined"],["Battery Packs","engineer"],["Resin Drums","craftsman"],
 ["Mail Satchels","lk_distro"],["Circuit Boards","junk"],["Snow Parkas","south_knot"],["Chiral Printer Ink","mama"]];
var CARGO_SPOTS=[
 [0.735,0.305],[0.69,0.345],[0.63,0.375],[0.56,0.40],[0.45,0.41],[0.25,0.345],[0.36,0.30],[0.50,0.33],
 [0.18,0.40],[0.40,0.37],[0.30,0.47],[0.20,0.47],[0.12,0.41],[0.07,0.55],[0.35,0.49],[0.42,0.53],
 [0.47,0.57],[0.58,0.55],[0.70,0.50],[0.56,0.615],[0.64,0.65],[0.80,0.62],[0.74,0.70],[0.56,0.72],
 [0.30,0.70],[0.22,0.76],[0.45,0.80],[0.51,0.83],[0.47,0.60],[0.66,0.43]];
function buildCargo(){cargo=[];CARGO_DEF.forEach(function(c,i){if(sv.pk[i])return;var sp=CARGO_SPOTS[i%CARGO_SPOTS.length];
  var q=nearFree(sp[0]*W+0.5+(h2(i,3)-0.5)*4,sp[1]*HH+0.5+(h2(i,9)-0.5)*4);
  cargo.push({i:i,item:c[0],dest:c[1],x:q[0],y:q[1]});});}
function cargoDef(i){var p=cargoAll[i];return p?[p.item,p.dest]:CARGO_DEF[i];}
function destName(id){return LM[id]?LM[id].name:id;}
function nearPkg(r){var best=null,bd=r;nearCargo(sam.x,sam.y,r).forEach(function(p){var d=Math.hypot(p.x-sam.x,p.y-sam.y);if(d<bd){bd=d;best=p;}});return best;}
function pkgLabel(p){return (p.item+" - "+destName(p.dest)).toUpperCase();}
function pickPkg(p,auto){var cm=cargoMax();if(sv.carry.length>=cm){if(!auto){say("SAM","Cargo is full ("+cm+" packages). Deliver some first.",2.2);SND.blip(1);}return;}
  var idx=cargo.indexOf(p);if(idx>=0)cargo.splice(idx,1);idxRemove(p);sv.pk[p.i]=1;delete sv.scan[p.i];sv.carry.push(p.i);SND.blip(7);pop(p.x,p.y,"+PKG ("+sv.carry.length+"/"+cm+")","#38f6ff");
  if(!auto)say("SAM","Picked up "+pkgLabel(p)+".",2.0);saveLoop();}
function deliverAt(L){var names=[],n=0;
  for(var j=sv.carry.length-1;j>=0;j--){if(cargoDef(sv.carry[j])[1]===L.id){names.push(cargoDef(sv.carry[j])[0]);sv.carry.splice(j,1);n++;}}
  if(!n)return false;sv.dlv+=n;sv.likes14+=DELIVER_LIKES*n;
  banner={text:"DELIVERED: "+(n>1?n+" PACKAGES":names[0].toUpperCase()),sub:"+"+(DELIVER_LIKES*n)+" LIKES   LIKES "+sv.likes14,t:3.2};
  if(SND.chime)SND.chime();saveLoop();return true;}
function carryFor(L){if(!L||L.safe)return 0;var n=0;sv.carry.forEach(function(i){if(cargoDef(i)[1]===L.id)n++;});return n;}

/* ---- per-frame loop ---- */
function loopUpdate(dt,grab){pkPrompt=null;
  for(var i=crystals.length-1;i>=0;i--){var c=crystals[i];c.t+=dt;if(Math.hypot(c.x-sam.x,c.y-sam.y)<(sam.mounted?1.8:1.3))pickCrystal(c);}
  var rr=sam.mounted?1.8:1.3;nearWild(sam.x,sam.y,rr).forEach(function(c){pickWild(c);});
  if(sv.carry.length<cargoMax()){var pkR=sam.veh==="truck"?3.1:2.4;var npAuto=nearCargo(sam.x,sam.y,pkR);for(var pi=0;pi<npAuto.length&&sv.carry.length<cargoMax();pi++){if(Math.hypot(npAuto[pi].x-sam.x,npAuto[pi].y-sam.y)<pkR)pickPkg(npAuto[pi],true);}}
  if(scanTerr>0)scanTerr-=dt;updateRoute();
  for(var j=pops.length-1;j>=0;j--){pops[j].t+=dt;if(pops[j].t>1.4)pops.splice(j,1);}
  var cry=nearCrystal(2.4),pk=nearPkg(2.6),pv=nearPaver(),nt=nearTerm();
  if(pk)pkPrompt=pk;
  var handled=false;
  if(grab){
    if(cry&&!sam.mounted){pickCrystal(cry);handled=true;}
    else if(pk&&!sam.mounted){pickPkg(pk);handled=true;}
    else if(pv){usePaver(pv);handled=true;}
    else if(nt&&(carryFor(nt)||orderFor(nt))){deliverAllAt(nt);handled=true;}
  }
  return {handled:handled,cry:cry,pk:pk,pv:pv,nt:nt};}
function loopPrompt(st2){
  if(st2.cry&&!sam.mounted)return "GRAB: CHIRAL CRYSTALS +"+(st2.cry.cg||CRYSTAL_CG)+" CG";
  if(!sam.mounted&&!st2.pk){var lp3=ladderProbe();if(lp3)return "LADDER: BRIDGE THE "+(tileAt(lp3.tiles[0][0],lp3.tiles[0][1])===T.GAP?"RAVINE":"RIVER")+" (LAD "+sv.ladN+")";}
  if(st2.pk&&sv.carry.length>=cargoMax())return "CARGO FULL ("+sv.carry.length+"/"+cargoMax()+")";
  if(st2.pk&&!sam.mounted)return "GRAB: "+pkgLabel(st2.pk);
  if(st2.pv)return sv.roads[st2.pv.id]?"AUTO-PAVER "+st2.pv.id.toUpperCase()+": POWERED":"GRAB: POWER ROAD "+st2.pv.id.toUpperCase()+" ("+PAVER_COST+" CG)";
  if(st2.nt&&(carryFor(st2.nt)||orderFor(st2.nt)))return "GRAB: DELIVER TO "+st2.nt.name.toUpperCase();
  return null;}

/* ---- sprites ---- */
function crystalSpr(){var o=cv(18,16),g=o[1];
  function shard(x,y,h,w,c,hi){for(var yy=0;yy<h;yy++){var ww=Math.max(1,Math.round(w*(yy+1)/h));R(g,"#05070b",x-ww-1,y+yy,ww*2+2,1);R(g,c,x-ww,y+yy,ww*2,1);R(g,hi,x-ww,y+yy,Math.max(1,ww-1),1);}R(g,"#05070b",x-1,y-1,2,1);}
  R(g,"#05070b",2,13,14,2);shard(5,7,7,3,"#2aa8c8","#9cf2ff");shard(13,8,6,3,"#c8a23a","#ffe89a");shard(9,2,12,4,"#3ac0d8","#d8fbff");
  R(g,"#fff4c0",9,4,1,3);return o[0];}
var CRYSTAL=crystalSpr();
function pkgSpr(){var o=cv(22,20),g=o[1];
  poly(g,"#05070b",[[11,1],[21,6],[11,11],[1,6]]);poly(g,"#b8a878",[[11,2],[20,6],[11,10],[2,6]]);
  poly(g,"#05070b",[[1,6],[11,11],[11,19],[1,14]]);poly(g,"#8a7a52",[[2,7],[11,11],[11,18],[2,13]]);
  poly(g,"#05070b",[[21,6],[11,11],[11,19],[21,14]]);poly(g,"#655838",[[20,7],[11,11],[11,18],[20,13]]);
  line(g,"#e8e0c0",6,4,16,9);line(g,"#d6b247",16,4,6,9);
  R(g,"#27b4e0",10,11,3,6);R(g,"#9cf2ff",11,12,1,2);R(g,"#c75a3a",3,11,3,2);return o[0];}
var PKG=pkgSpr();
function paverSpr(on){var o=cv(22,34),g=o[1];
  R(g,"#05070b",3,28,16,5);R(g,"#3a4455",4,29,14,3);
  R(g,"#05070b",8,8,6,21);R(g,"#566273",9,9,4,20);R(g,"#7b8797",9,9,1,20);
  R(g,"#05070b",2,2,18,9);R(g,"#262e3b",3,3,16,7);R(g,on?"#27b4e0":"#3a3f49",4,4,14,5);
  if(on){R(g,"#9cf2ff",5,5,5,1);R(g,"#9cf2ff",5,7,9,1);}else{R(g,"#6f7f95",5,6,8,1);}
  R(g,"#05070b",10,0,2,3);R(g,on?"#9cf2ff":"#c75a3a",9,-1+1,4,2);return o[0];}
var PAVER=[paverSpr(0),paverSpr(1)];

function drawCrystal(g,P,c,now){var p=P(c.x,c.y),bob=Math.round(Math.sin(now*3+c.x)*1);
  g.globalAlpha=0.35+0.15*Math.sin(now*4);ringP(g,p[0],p[1]+1,9,"#ffe89a");g.globalAlpha=1;
  g.drawImage(CRYSTAL,p[0]-9,p[1]-14+bob);
  if(((now*2+c.y)|0)%3===0){R(g,"#ffffff",p[0]+3,p[1]-15,1,3);R(g,"#ffffff",p[0]+2,p[1]-14,3,1);}}
function drawPkg(g,P,p,now){var q=P(p.x,p.y);if(GFX){GFX.drawShadow(g,q[0],q[1]+1,p.sm?5:7,1.5);g.drawImage(p.sm?GFX.spr.pkgSmall:GFX.spr.pkg,q[0]-(p.sm?7:10),q[1]-(p.sm?12:16));}else{g.fillStyle="#07090e";g.fillRect(q[0]-7,q[1]+1,15,2);g.drawImage(PKG,q[0]-11,q[1]-18);}
  if(((now*1.5+p.i)|0)%4===0){R(g,"#9cf2ff",q[0]+4,q[1]-15,1,3);R(g,"#9cf2ff",q[0]+3,q[1]-14,3,1);}
  if(pkPrompt===p){var l=pkgLabel(p),lx=Math.max(2,Math.min(254-l.length*6,q[0]-l.length*3));var ly=q[1]-28;if(ly>58&&ly<102&&lx<68)ly=q[1]+12;FONT.draw(g,l,lx,ly,"#ffe89a","#05070b");}}
function drawPaver(g,P,p,now){var q=P(p.x,p.y),on=!!sv.roads[p.id];if(GFX){GFX.drawShadow(g,q[0],q[1]+1,9,2);g.drawImage(GFX.spr.paver[on?1:0],q[0]-13,q[1]-33);}else{g.fillStyle="#07090e";g.fillRect(q[0]-8,q[1]+1,17,2);g.drawImage(PAVER[on?1:0],q[0]-11,q[1]-32);}
  if(on&&((now*3)|0)%2)R(g,"#d8fbff",q[0]-5,q[1]-27,10,1);
  if(Math.hypot(p.x-sam.x,p.y-sam.y)<4)FONT.draw(g,"AUTO-PAVER",q[0]-30,q[1]-42,on?"#9cf2ff":"#d6b247","#05070b");}
function drawLoopEnts(g,P,now,ents){
  crystals.forEach(function(c){if(Math.abs(c.x-sam.x)+Math.abs(c.y-sam.y)<30)ents.push({k:c.x+c.y,f:function(){drawCrystal(g,P,c,now);}});});
  nearCargo(sam.x,sam.y,34).forEach(function(p){ents.push({k:p.x+p.y,f:function(){drawPkg(g,P,p,now);}});});
  nearWild(sam.x,sam.y,34).forEach(function(c){ents.push({k:c.x+c.y,f:function(){drawCrystal(g,P,c,now);}});});
  ladList.forEach(function(L){L.tiles.forEach(function(p){if(Math.abs(p[0]-sam.x)+Math.abs(p[1]-sam.y)<34)ents.push({k:p[0]+p[1]+0.5,f:function(){drawLadTile(g,P,p,L);}});});});
  pavers.forEach(function(p){if(Math.abs(p.x-sam.x)+Math.abs(p.y-sam.y)>40)return;ents.push({k:p.x+p.y,f:function(){drawPaver(g,P,p,now);}});});}
function drawLoopOverlay(g,P,now){
  pops.forEach(function(p){var q=P(p.x,p.y),y=q[1]-30-Math.round(p.t*18);g.globalAlpha=Math.max(0,1-p.t/1.4);FONT.draw(g,p.text,q[0]-p.text.length*3,y,p.col,"#05070b");g.globalAlpha=1;});
  if(blipT>0){nearCargo(sam.x,sam.y,SCAN_R).forEach(function(p){var q=P(p.x,p.y),l=pkgLabel(p);if(pkPrompt!==p)FONT.draw(g,l,q[0]-l.length*3,q[1]-24,"#ffe89a","#05070b");});
    nearWild(sam.x,sam.y,SCAN_R).forEach(function(c){var q=P(c.x,c.y);FONT.draw(g,"CG",q[0]-6,q[1]-22,"#ffe89a","#05070b");});
    crystals.forEach(function(c){if(Math.hypot(c.x-sam.x,c.y-sam.y)<16){var q=P(c.x,c.y);FONT.draw(g,"CRYSTALS",q[0]-24,q[1]-24,"#ffe89a","#05070b");}});}}


/* ======================= v15: terrain rendering, ladders, dense cargo, crystal patches ======================= */
function isCross(t){return t===T.DP||t===T.GAP;}
var ladTiles={},ladList=[];
function ladKey(x,y){return x+","+y;}
function loadLadders(){ladTiles={};ladList=sv.lad||[];ladList.forEach(function(L){L.tiles.forEach(function(p){ladTiles[ladKey(p[0],p[1])]=L;});});}
function free(x,y){x=Math.floor(x);y=Math.floor(y);var t=tileAt(x,y);if(!M.SOLID[t])return true;return isCross(t)&&!!ladTiles[ladKey(x,y)];}
function terrainName(tl){if(tl===T.DP)return "DEEP RIVER";if(tl===T.GAP)return "RAVINE";if(tl===T.SH)return "SHALLOW FORD";if(tl===T.SC)return "ROUGH SCREE";if(tl===T.MT)return "BOULDERS";if(tl===T.TG)return "TALL GRASS";return null;}

/* ---- ladders ---- */
var LAD_DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function ladderProbe(){
  var dirs=LAD_DIRS.slice().sort(function(a,b){var la=Math.hypot(a[0],a[1]),lb=Math.hypot(b[0],b[1]);return (b[0]*sam.fx+b[1]*sam.fy)/lb-(a[0]*sam.fx+a[1]*sam.fy)/la;});
  for(var di=0;di<dirs.length;di++){var dx=dirs[di][0],dy=dirs[di][1],dl=Math.hypot(dx,dy);
    for(var s=0.6;s<=2.4;s+=0.4){var px=sam.x+dx/dl*s,py=sam.y+dy/dl*s,tx=Math.floor(px),ty=Math.floor(py),t=tileAt(tx,ty);
      if(isCross(t)&&!ladTiles[ladKey(tx,ty)]){
        // walk the crossing tiles along this direction
        var tiles=[],cx=tx,cy=ty,k=0;
        while(k<9){var tt=tileAt(cx,cy);if(!isCross(tt))break;tiles.push([cx,cy]);cx+=dx;cy+=dy;k++;}
        if(k>=9)continue;
        var far=tileAt(cx,cy);if(M.SOLID[far]&&!(isCross(far)&&ladTiles[ladKey(cx,cy)]))continue;
        // widen to 2 tiles so the bridge is easy to walk
        var all=tiles.slice(),ox=dx===0?1:0,oy=dx===0?0:1;if(dx!==0&&dy!==0){ox=1;oy=0;}
        tiles.forEach(function(p){var qx=p[0]+ox,qy=p[1]+oy;if(isCross(tileAt(qx,qy)))all.push([qx,qy]);});
        return {dx:dx,dy:dy,tiles:all,len:tiles.length};}
      if(M.SOLID[t]&&!isCross(t))break;}}
  return null;}
function placeLadder(){if(sam.mounted){say("SAM","Get off the trike to place a ladder.",1.8);return;}
  var pr=ladderProbe();
  if(!pr){say("SAM","Stand at the edge of a deep river or ravine, facing across it, to place a ladder.",2.6);SND.blip(1);return;}
  if(sv.ladN<=0){say("SAM","No ladders left. Any facility or safehouse terminal restocks them.",2.6);SND.blip(1);return;}
  sv.ladN--;var L={dx:pr.dx,dy:pr.dy,tiles:pr.tiles};ladList.push(L);pr.tiles.forEach(function(p){ladTiles[ladKey(p[0],p[1])]=L;});
  sv.lad=ladList;mapDirty=true;if(SND.ladder)SND.ladder();else SND.blip(5);
  say("SAM","Ladder placed across the "+(tileAt(pr.tiles[0][0],pr.tiles[0][1])===T.GAP?"ravine":"river")+". Ladders left: "+sv.ladN+".",2.4);save();}
var ladNearT=0;
function refillLadders(){var nt=nearTerm();
  if(nt){if(!ladNearT){ladNearT=1;var ms=maxStock();if(sv.ladN<ms||sv.zipN<ms||(sv.pccN||0)<ms){sv.ladN=ms;sv.zipN=ms;sv.pccN=ms;banner={text:"PCC GEAR RESTOCKED",sub:"LADDER x"+ms+"  ZIPLINE x"+ms,t:2.2};if(SND.chime)SND.chime();save();}}}
  else ladNearT=0;}

/* ---- dense lost cargo ---- */
var ITEMS=["Energy Drinks","Bridge Comms","Archive Drives","Spare Wrenches","Chiral Parts","Ration Crates","Vintage Circuits","Medical Supplies","Thermal Boots",
 "Cryptobiote Packs","Server Blades","Old Photographs","Power Cells","Tool Kits","Water Filters","Scrap Alloy","Antibiotic Gel","Seed Vaults","Memory Chips",
 "Repair Kits","Blood Bags","Lamp Oil","Battery Packs","Resin Drums","Mail Satchels","Circuit Boards","Snow Parkas","Chiral Printer Ink","Hematic Rounds",
 "Rope Coils","Anchors","PCC Parts","Pizza","Timefall Shelters","Biometric Scanners","Solar Panels","Dense Metals","Ceramics","Special Alloys","Chemicals"];
var DESTS=["lake_knot","ruined","engineer","elder","craftsman","lk_distro","junk","mama","south_knot"];
var OPEN_ZONES=[
 {id:"north",name:"northern plains",x0:0.55,x1:0.72,y0:0.29,y1:0.36,n:18},
 {id:"north2",name:"plains south of Lake Knot",x0:0.76,x1:0.92,y0:0.29,y1:0.36,n:16},
 {id:"west",name:"western plains near Craftsman",x0:0.04,x1:0.20,y0:0.52,y1:0.62,n:18},
 {id:"central",name:"central flats Distro-Junk",x0:0.40,x1:0.56,y0:0.62,y1:0.70,n:18},
 {id:"east_mama",name:"flats east of Mama's Lab",x0:0.58,x1:0.80,y0:0.70,y1:0.76,n:17},
 {id:"south",name:"south-central valley",x0:0.30,x1:0.62,y0:0.88,y1:0.95,n:18}];
var cargoAll=[],cargoIdx={},CG_CELL=32,hubStats={},zoneStats={};
function cargoWalkable(x,y){var t=tileAt(x,y);return !M.SOLID[t]&&t!==T.SH;}
function findSpot(x,y){if(cargoWalkable(x,y))return [x,y];for(var rr=1;rr<8;rr++)for(var a=0;a<12;a++){var px=x+Math.cos(a/12*6.283)*rr,py=y+Math.sin(a/12*6.283)*rr;if(cargoWalkable(px,py))return [px,py];}return null;}
function idxAdd(p){var k=Math.floor(p.x/CG_CELL)+","+Math.floor(p.y/CG_CELL);(cargoIdx[k]=cargoIdx[k]||[]).push(p);}
function idxRemove(p){var k=Math.floor(p.x/CG_CELL)+","+Math.floor(p.y/CG_CELL),a=cargoIdx[k];if(a){var i=a.indexOf(p);if(i>=0)a.splice(i,1);}}
function nearCargo(x,y,r,fn){var out=[];for(var cy=Math.floor((y-r)/CG_CELL);cy<=Math.floor((y+r)/CG_CELL);cy++)for(var cx=Math.floor((x-r)/CG_CELL);cx<=Math.floor((x+r)/CG_CELL);cx++){var a=cargoIdx[cx+","+cy];if(!a)continue;
  for(var i=0;i<a.length;i++){var p=a[i];if(Math.hypot(p.x-x,p.y-y)<r){if(fn)fn(p);out.push(p);}}}return out;}
function buildCargo(){cargoAll=[];cargoIdx={};hubStats={};zoneStats={};var id=0;
  function add(q,seed,grp){var small=h2(seed,41)<0.38;var item=id===0?"Energy Drinks":ITEMS[Math.floor(h2(seed,42)*ITEMS.length)];var dest=id===0?"elder":DESTS[Math.floor(h2(seed,43)*DESTS.length)];
    var p={i:id++,item:item,dest:dest,x:q[0],y:q[1],small:small,grp:grp};cargoAll.push(p);if(!sv.pk[p.i]){cargo.push(p);idxAdd(p);}}
  cargo=[];
  // legacy v14 packages keep ids 0..27 so carried/picked state stays valid
  CARGO_DEF.forEach(function(c,i){var sp=CARGO_SPOTS[i%CARGO_SPOTS.length];var q=nearFree(sp[0]*W+0.5+(h2(i,3)-0.5)*4,sp[1]*HH+0.5+(h2(i,9)-0.5)*4);
    var p={i:id++,item:c[0],dest:c[1],x:q[0],y:q[1],small:h2(i,44)<0.3,grp:"legacy"};cargoAll.push(p);if(!sv.pk[p.i]){cargo.push(p);idxAdd(p);}});
  // 5-10 around each travel point (9 landmarks + 5 safehouses)
  var hubs=LMK.map(function(L){return {id:L.id,x:L.x+0.5,y:L.y+0.5};}).concat(WARPS.filter(function(w){return w.category==="safehouse";}).map(function(w){return {id:w.id,x:w.x+0.5,y:w.y+0.5};}));
  hubs.forEach(function(hb,hi){var n=6+Math.floor(h2(hi,51)*4);if(n>9)n=9;var made=0;
    for(var k=0;k<n;k++){var q=null;for(var tr=0;tr<30&&!q;tr++){var an=h2(hi*97+k,60+tr)*6.283,d=8+h2(hi*97+k,90+tr)*27;var x=hb.x+Math.cos(an)*d,y=hb.y+Math.sin(an)*d;if(cargoWalkable(x,y))q=[x,y];}
      if(!q)continue;add(q,1000+hi*50+k,"hub:"+hb.id);made++;}
    hubStats[hb.id]=made;});
  OPEN_ZONES.forEach(function(z,zi){var made=0;
    for(var k=0;k<z.n;k++){var q=null;for(var tr=0;tr<40&&!q;tr++){var x=(z.x0+h2(zi*31+k,120+tr)*(z.x1-z.x0))*W,y=(z.y0+h2(zi*31+k,170+tr)*(z.y1-z.y0))*HH;if(cargoWalkable(x,y))q=[x,y];}
      if(!q)continue;add(q,5000+zi*50+k,"zone:"+z.id);made++;}
    zoneStats[z.id]=made;});
}
function scanReveal(){var sr=SCAN_R*(hasOdraPlus()?1.4:1),n=0;nearCargo(sam.x,sam.y,sr).forEach(function(p){if(!sv.scan[p.i]){sv.scan[p.i]=1;n++;}});
  nearWild(sam.x,sam.y,sr).forEach(function(c){c.seen=4;});
  if(n)save();return n;}

/* ---- wild chiral crystal patches (deterministic per chunk) ---- */
var wildC={},SCAN_R=22;
function chunkWild(cx,cy){var key=cx+","+cy;if(wildC[key])return wildC[key];var out=[];
  if(cx>=0&&cy>=0&&cx<CW&&cy<Math.ceil(HH/16)){
    var r0=h2(cx*7+3,cy*13+5),mx=(cx+0.5)*16,my=(cy+0.5)*16,rich=0;
    if(M.inBT((mx)/W,(my)/HH))rich+=0.18;
    for(var yy=-6;yy<=22&&!rich.done;yy+=7)for(var xx=-6;xx<=22;xx+=7){var t=tileAt(cx*16+xx,cy*16+yy);if(t===T.RK||t===T.SH||t===T.HILL||t===T.SC){rich+=0.12;break;}}
    var big=r0<0.022+rich*0.12, small=!big&&r0<0.13+rich*0.12;
    if(big||small){var n=big?4+Math.floor(h2(cx,cy+91)*3):1+(h2(cx+5,cy)<0.5?1:0);
      var px=cx*16+3+h2(cx+11,cy+3)*10,py=cy*16+3+h2(cx+3,cy+11)*10;
      for(var k=0;k<n;k++){var q=null;for(var tr=0;tr<14&&!q;tr++){var an=h2(cx*17+k,cy*19+tr)*6.283,d=big?1+h2(k,tr+cx)*3.2:h2(k,tr)*1.5;
          var x=px+Math.cos(an)*d,y=py+Math.sin(an)*d,tl=tileAt(x,y);
          if(M.SOLID[tl]||tl===T.PA||tl===T.BU||tl===T.PAD||tl===T.RAMP||tl===T.SH)continue;
          if(pavers.some(function(p){return Math.hypot(p.x-x,p.y-y)<3;}))continue;q=[x,y];}
        if(!q)continue;var id=cx+"_"+cy+"_"+k;if(sv.wc[id])continue;
        out.push({id:id,x:q[0],y:q[1],t:0,big:big,cg:big?15+Math.round(h2(k,cx+cy)*5):15+Math.round(h2(k+3,cx*cy)*10),seen:0});}}}
  wildC[key]=out;return out;}
function nearWild(x,y,r,fn){var out=[];for(var cy=Math.floor((y-r)/16);cy<=Math.floor((y+r)/16);cy++)for(var cx=Math.floor((x-r)/16);cx<=Math.floor((x+r)/16);cx++){var a=chunkWild(cx,cy);
  for(var i=0;i<a.length;i++){var c=a[i];if(Math.hypot(c.x-x,c.y-y)<r){if(fn)fn(c);out.push(c);}}}return out;}
function pickWild(c){var a=wildC[Math.floor(c.x/16)+","+Math.floor(c.y/16)];var i=a?a.indexOf(c):-1;if(i<0)return;a.splice(i,1);sv.wc[c.id]=1;sv.cg+=c.cg;pop(c.x,c.y,"+"+c.cg+" CG","#ffe89a");if(SND.chime)SND.chime();save();}
function nearWildOne(r){var best=null,bd=r;nearWild(sam.x,sam.y,r).forEach(function(c){var d=Math.hypot(c.x-sam.x,c.y-sam.y);if(d<bd){bd=d;best=c;}});return best;}

/* ---- SCAN terrain outlines ---- */
var scanTerr=0;
function drawScanTerrain(g,P,x0,y0,x1,y1,now){if(scanTerr<=0)return;var blink=((now*6)|0)%2;
  for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var t=tileAt(x,y),col=null;
    if(t===T.DP||t===T.GAP)col=blink?"#ff4a3a":"#a02020";else if(t===T.SH||t===T.SC)col=blink?"#ffe070":"#b09030";else if(t===T.TG)col=blink?"#8cff6a":"#3f8a30";
    if(!col)continue;if(Math.hypot(x+0.5-sam.x,y+0.5-sam.y)>SCAN_R)continue;
    var c=P(x+0.5,y+0.5);
    if(t===T.DP||t===T.GAP||t===T.SH||t===T.SC){var nb=[[-1,0],[1,0],[0,-1],[0,1]];
      for(var k=0;k<4;k++){var nt=tileAt(x+nb[k][0],y+nb[k][1]);if(nt===t)continue;var e=P(x+0.5+nb[k][0]*0.5,y+0.5+nb[k][1]*0.5);
        var tx=nb[k][1]!==0?8:-8,ty=4;line(g,col,e[0]-tx,e[1]-(nb[k][1]!==0?ty:-ty)*0+ (nb[k][1]!==0?0:0),e[0]+tx,e[1]+ (nb[k][1]!==0?0:0));}}
    else{R(g,col,c[0]-3,c[1]-1,2,1);R(g,col,c[0]+2,c[1]+1,2,1);}}}

/* ---- v15 sprites / drawing ---- */
function smallPkgSpr(){var o=cv(14,13),g=o[1];
  poly(g,"#05070b",[[7,1],[13,4],[7,7],[1,4]]);poly(g,"#d8d0b0",[[7,2],[12,4],[7,6],[2,4]]);
  poly(g,"#05070b",[[1,4],[7,7],[7,12],[1,9]]);poly(g,"#a89c74",[[2,5],[7,7],[7,11],[2,8]]);
  poly(g,"#05070b",[[13,4],[7,7],[7,12],[13,9]]);poly(g,"#7d7354",[[12,5],[7,7],[7,11],[12,8]]);
  R(g,"#27b4e0",6,7,2,4);R(g,"#c75a3a",3,7,2,1);return o[0];}
var SPKG=smallPkgSpr();
var _drawPkg14=drawPkg;
drawPkg=function(g,P,p,now){if(!p.small)return _drawPkg14(g,P,p,now);var q=P(p.x,p.y);g.fillStyle="#07090e";g.fillRect(q[0]-5,q[1]+1,10,2);g.drawImage(SPKG,q[0]-7,q[1]-11);
  if(((now*1.5+p.i)|0)%4===0){R(g,"#9cf2ff",q[0]+3,q[1]-9,1,2);}
  if(pkPrompt===p){var l=pkgLabel(p),lx=Math.max(2,Math.min(254-l.length*6,q[0]-l.length*3));var ly=q[1]-22;if(ly>58&&ly<102&&lx<68)ly=q[1]+12;FONT.draw(g,l,lx,ly,"#ffe89a","#05070b");}};
function drawLadTile(g,P,p,L){var c=P(p[0]+0.5,p[1]+0.5),hor=L.dx!==0&&L.dy===0,vert=L.dy!==0&&L.dx===0;
  // rails run along the crossing direction; rungs across it
  var ax,ay;if(hor){ax=16;ay=8;}else if(vert){ax=-16;ay=8;}else{ax=L.dx*16;ay=(L.dx*L.dy)*8+ (L.dy>0?0:0); if(L.dy<0){ax=L.dx*16;ay=-8;} else {ay=8;} }
  var ux=ax/Math.hypot(ax,ay),uy=ay/Math.hypot(ax,ay),vx=-uy*2,vy=ux*0.5*2;
  for(var s=-1;s<=1;s+=2){line(g,"#05070b",Math.round(c[0]-ux*17+vx*s*1.4),Math.round(c[1]-uy*17+vy*s*1.4+1),Math.round(c[0]+ux*17+vx*s*1.4),Math.round(c[1]+uy*17+vy*s*1.4+1));}
  for(var s2=-1;s2<=1;s2+=2){line(g,"#d3dbe3",Math.round(c[0]-ux*17+vx*s2),Math.round(c[1]-uy*17+vy*s2),Math.round(c[0]+ux*17+vx*s2),Math.round(c[1]+uy*17+vy*s2));}
  for(var r=-3;r<=3;r++){var rx=c[0]+ux*r*4.5,ry=c[1]+uy*r*4.5;line(g,"#a08a5a",Math.round(rx-vx*1.3),Math.round(ry-vy*1.3),Math.round(rx+vx*1.3),Math.round(ry+vy*1.3));}}


/* ================= v18: Exploration & Progression (Ziplines, 5-Star Perks, 12 Chips, Orders, Hot Springs, Signs) ================= */
var subScreen="pause",termId=null,chipSel=0,zipRide=null,speedBuff=0,springBuff=0,chipPts=[],springPts=[],signCd={};
function perks(){return X.perksOf(sv&&sv.facLikes);}
function hasSpeedSkel(){return wsUnlocked()&&!!(sv&&sv.skelOn);}
function maxBlood(){return 100+((sv&&sv.cUp&&sv.cUp.blood)?sv.cUp.blood*20:0);}
function maxPcc(){return 8+((sv&&sv.cUp&&sv.cUp.pcc)?sv.cUp.pcc*2:0);}
function hasBoots(){return wsUnlocked()&&!!(sv&&sv.cUp&&sv.cUp.boots);}
function hasTurbo(){return wsUnlocked()&&!!(sv&&sv.cUp&&sv.cUp.turbo);}
function hasOdraPlus(){return wsUnlocked()&&!!(sv&&sv.cUp&&sv.cUp.scan);}
var coatBuff=0,cityFacId=null,roomReturnCity=null;
function cityCtx(){
  var fid=cityFacId||"lake_knot";
  return {
    cg:sv.cg||0,
    stars:X.starsFor((sv.facLikes&&sv.facLikes[fid])||0),
    dlv:sv.dlv||0,
    sv:sv,
    skelOn:hasSpeedSkel(),
    skelKind:rpgMods().skelKind,
    addLikes:addFacLikes,
    save:save,
    jog:jog,
    blood:sam.blood,
    maxBlood:maxBlood(),
    carryCount:(sv.carry||[]).length,
    hasBoots:hasBoots(),
    hasTurbo:hasTurbo(),
    hasOdra:hasOdraPlus(),
    getUpgrades:function(){sv.cUp=sv.cUp||{blood:0,pcc:0,boots:0,turbo:0,scan:0};return sv.cUp;},
    purchase:function(id,cost,facId){
      if(!wsUnlocked())return WS_LOCK_MSG+" (EPISODE 2)";
      sv.cUp=sv.cUp||{blood:0,pcc:0,boots:0,turbo:0,scan:0};
      sv.cg=Math.max(0,(sv.cg||0)-cost);
      var msg="PURCHASED!";
      if(id==="blood"){
        if((sv.cUp.blood||0)<3)sv.cUp.blood=(sv.cUp.blood||0)+1;
        sam.blood=maxBlood();
        msg="BLOOD PACK+ LV"+sv.cUp.blood+" (MAX "+maxBlood()+")!";
      }else if(id==="pcc"){
        if((sv.cUp.pcc||0)<3)sv.cUp.pcc=(sv.cUp.pcc||0)+1;
        var mp=maxPcc();sv.pccN=mp;sv.ladN=mp;sv.zipN=mp;setButtons();
        msg="PCC CRATE LV"+sv.cUp.pcc+" (REFILL "+mp+"/"+mp+")!";
      }else if(id==="boots"){
        sv.cUp.boots=1;msg="CHIRAL BOOTS EQUIPPED!";
      }else if(id==="turbo"){
        sv.cUp.turbo=1;msg="TURBO CELL INSTALLED ON VEHICLES!";
      }else if(id==="scan"){
        sv.cUp.scan=1;msg="ODRA-SCAN+ (+40% PULSE RADIUS)!";
      }else if(id==="coat"){
        coatBuff=180;springBuff=Math.max(springBuff,180);sam.stam=100;
        if(sv.ord)sv.ord.hits=0;
        msg="TIMEFALL COAT ACTIVE (3 MIN) & REPAIRED!";
      }else if(id==="gift"){
        var r=addFacLikes(facId||fid,250);
        msg="+250 LIKES HERE! ("+X.starStr(r.newS)+")";
      }
      save();
      return msg;
    },
    onExitSurface:function(){exitCity();},
    onOpenPrivateRoom:function(rmName){
      roomReturnCity=cityFacId||fid;
      if(window.C1CITY)window.C1CITY.exit();
      openPrivateRoom(rmName);
    }
  };
}
function enterCity(facId,fromPriv){
  if(!window.C1CITY)return false;
  var fid=facId&&LM[facId]?facId:"lake_knot";
  mapOpen=false;bigMap=false;pccMenu=false;subScreen="pause";
  cityFacId=fid;
  if(fid==="lake_knot")unlockTruck();
  window.C1CITY.enter(fid,!!fromPriv);
  SND.rain(0);if(SND._moodC1!=="calm"){SND._moodC1="calm";SND.setMood("calm");}
  return true;
}
function exitCity(){
  var fid=cityFacId;
  if(window.C1CITY)window.C1CITY.exit();
  cityFacId=null;roomReturnCity=null;
  if(fid&&LM[fid]){
    var L=LM[fid];
    if(Math.hypot(sam.x-L.door[0]-0.5,sam.y-L.door[1]-0.5)>12){
      var p=nearFree(L.door[0]+0.5,L.door[1]+1.8);sam.x=p[0];sam.y=p[1];cam.x=sam.x;cam.y=sam.y;
    }
  }
  if(SND.sel)SND.sel();
  save();
}
function cargoMax(){var cb=rpgMods().carryBonus;if(sam&&sam.veh==="truck")return 50+cb;return (perks().rack?20:12)+cb;}
function zipRange(){return perks().cable?75:55;}
function maxStock(){return maxPcc();}
function initV18(){
  sv.facLikes=sv.facLikes||{};
  X.FAC_IDS.forEach(function(id){if(sv.facLikes[id]==null)sv.facLikes[id]=0;});
  sv.chips=sv.chips||{};
  sv.springs=sv.springs||{};
  sv.signs=Array.isArray(sv.signs)?sv.signs:[];
  if(sv.signIdx==null)sv.signIdx=0;
  if(sv.zipN==null)sv.zipN=maxStock();
  if(!Array.isArray(sv.zips))sv.zips=[];
  if((!sv.v27Zips||!sv.v23Zips)&&X.buildMasterZiplines){
    sv.zips=sv.zips.filter(function(z){return z&&!z.starter&&!z.builtin&&!z.fac&&!z.sh;});
    var master=X.buildMasterZiplines(LM,WARPS,nearFree);
    master.forEach(function(mz){
      var dup=null;
      for(var zi=0;zi<sv.zips.length;zi++){if(Math.hypot(sv.zips[zi].x-mz.x,sv.zips[zi].y-mz.y)<8){dup=sv.zips[zi];break;}}
      if(!dup)sv.zips.push(mz);
      else{if(mz.fac)dup.fac=mz.fac;if(mz.sh)dup.sh=mz.sh;}
    });
    sv.v23Zips=1;sv.v27Zips=1;
  }
  chipPts=X.CHIPS.map(function(c){var q=nearFree(c.nx*W+0.5,c.ny*HH+0.5);return {id:c.id,title:c.title,hint:c.hint,lore:c.lore,x:+q[0].toFixed(1),y:+q[1].toFixed(1)};});
  springPts=X.SPRINGS.map(function(sp){var q=nearFree(sp.nx*W+0.5,sp.ny*HH+0.5);return {id:sp.id,name:sp.name,x:+q[0].toFixed(1),y:+q[1].toFixed(1)};});
  zipRide=null;speedBuff=0;springBuff=0;signCd={};subScreen="pause";termId=null;
}
function addFacLikes(id,amt){
  if(!id||!amt)return {oldS:1,newS:1,unlocked:[]};
  var beforeP=perks(),oldS=X.starsFor(sv.facLikes[id]||0);
  sv.facLikes[id]=(sv.facLikes[id]||0)+amt;
  sv.likes14=(sv.likes14||0)+amt;
  var newS=X.starsFor(sv.facLikes[id]),afterP=perks(),unlocked=[];
  X.PERK_DEFS.forEach(function(pd){if(!beforeP[pd.id]&&afterP[pd.id])unlocked.push(pd);});
  if(unlocked.some(function(p){return p.id==="pcc";})){if(sv.ladN<8)sv.ladN=8;if(sv.zipN<8)sv.zipN=8;}
  return {oldS:oldS,newS:newS,unlocked:unlocked};
}
function orderFor(L){return !!(L&&!L.safe&&sv.ord&&sv.ord.to===L.id);}
function deliverAllAt(L){
  var names=[],n=0;
  for(var j=sv.carry.length-1;j>=0;j--){if(cargoDef(sv.carry[j])[1]===L.id){names.push(cargoDef(sv.carry[j])[0]);sv.carry.splice(j,1);n++;}}
  var ordBonus=0,ordLikes=0,ordTitle=null,ordSub="";
  if(orderFor(L)){
    var o=sv.ord;ordTitle=o.title;ordLikes=o.likes;
    if(o.kind==="fragile"&&!o.hits){ordBonus=o.bonus;ordSub=" INTACT +"+o.bonus;}
    else if(o.kind==="timed"&&o.tLeft>0){ordBonus=o.bonus;ordSub=" ON TIME +"+o.bonus;}
    sv.ord=null;sv.dlv=(sv.dlv||0)+1;
  }
  if(!n&&!ordTitle)return false;
  sv.dlv=(sv.dlv||0)+n;
  var totalLikes=Math.round((DELIVER_LIKES*n+ordLikes+ordBonus)*rpgMods().likesMult);
  var res=addFacLikes(L.id,totalLikes);
  if(RPG)RPG.onDelivery(sv,n+(ordTitle?1:0),totalLikes);
  var starsTxt=X.starStr(res.newS);
  var topTxt=ordTitle?("ORDER DONE: "+ordTitle):("DELIVERED: "+(n>1?n+" PACKAGES":names[0].toUpperCase()));
  var subTxt=(X.FAC_SHORT[L.id]||L.name.toUpperCase())+" "+starsTxt+" +"+totalLikes+"L"+ordSub;
  banner={text:topTxt,sub:subTxt,t:3.4};
  if(res.newS>res.oldS&&SND.levelup)SND.levelup();else if(SND.chime)SND.chime();
  if(res.unlocked.length){
    var u=res.unlocked[0];
    say("DIE-HARDMAN","Perk unlocked: "+u.name+" ("+u.desc+").",3.6);
  }
  saveLoop();return true;
}

/* ---- Ziplines ---- */
function zipLinks(idx){
  var z=sv.zips[idx],r=zipRange(),out=[];if(!z)return out;
  for(var i=0;i<sv.zips.length;i++){if(i===idx)continue;var o=sv.zips[i],d=Math.hypot(o.x-z.x,o.y-z.y);if(d<=r)out.push({i:i,d:d,z:o});}
  return out;
}
function nearZip(rad){
  var best=-1,bd=rad||2.6;
  for(var i=0;i<sv.zips.length;i++){var z=sv.zips[i],d=Math.hypot(z.x-sam.x,z.y-sam.y);if(d<bd){bd=d;best=i;}}
  return best;
}
var lastZipFrom=-1;
function bestZipTarget(idx){
  var links=zipLinks(idx);if(!links.length)return null;
  if(links.length===1)return links[0];
  var z=sv.zips[idx],best=links[0],bs=-9;
  var ax=IN.axis(),holding=!!(ax.x||ax.y);
  links.forEach(function(lk){
    var dx=lk.z.x-z.x,dy=lk.z.y-z.y,l=Math.hypot(dx,dy)||1;
    var sc=(dx/l)*sam.fx+(dy/l)*sam.fy;
    if(!holding&&lk.i===lastZipFrom)sc-=1.4;
    if(sc>bs){bs=sc;best=lk;}
  });
  return best;
}
function placeZipline(){
  if(!wsUnlocked()){say("SAM","PCC Ziplines are locked: "+WS_LOCK_MSG+".",2.4);SND.blip(1);return;}
  if(sam.mounted){say("SAM","Get off the trike to build a zipline.",1.8);return;}
  if(zipRide)return;
  if(sv.zipN<=0){say("SAM","No PCC ziplines left. Any terminal restocks them.",2.4);SND.blip(1);return;}
  if(nearZip(4.5)>=0){say("SAM","Too close to another zipline tower.",2.0);SND.blip(1);return;}
  if(blocked(sam.x,sam.y)){say("SAM","Need clear walkable ground for a zipline.",2.0);SND.blip(1);return;}
  sv.zipN--;
  var idx=sv.zips.length;
  sv.zips.push({x:+sam.x.toFixed(1),y:+sam.y.toFixed(1)});
  var lks=zipLinks(idx).length;
  if(SND.link)SND.link();else if(SND.chime)SND.chime();
  banner={text:"ZIPLINE BUILT",sub:lks?("AUTO-LINKED TO "+lks+" TOWER"+(lks>1?"S":"")):("NO TOWERS WITHIN "+zipRange()*10+"M"),t:2.6};
  pop(sam.x,sam.y,"ZIPLINE BUILT","#7ff6ea");
  save();setButtons();
}
function startZipRide(idx){
  var tgt=bestZipTarget(idx);if(!tgt)return false;
  var a=sv.zips[idx],b=tgt.z;
  sam.mounted=false;
  zipRide={from:idx,to:tgt.i,x0:a.x,y0:a.y,x1:b.x,y1:b.y,t:0,dur:Math.max(0.45,tgt.d/16)};
  if(SND.surge)SND.surge();else SND.chime();
  pop(sam.x,sam.y,"ZIP -> "+Math.round(tgt.d*10)+"M","#7ff6ea");
  return true;
}
function updateZipRide(dt){
  if(!zipRide)return false;
  zipRide.t+=dt;
  var f=Math.min(1,zipRide.t/zipRide.dur);
  sam.x=zipRide.x0+(zipRide.x1-zipRide.x0)*f;
  sam.y=zipRide.y0+(zipRide.y1-zipRide.y0)*f;
  sam.moving=true;sam.anim+=dt*14;
  var dx=zipRide.x1-zipRide.x0,dy=zipRide.y1-zipRide.y0;
  if(dx||dy){var l=Math.hypot(dx,dy);sam.fx=dx/l;sam.fy=dy/l;sam.face=(dx-dy)>=0?1:-1;}
  cam.x+=(sam.x-cam.x)*Math.min(1,dt*10);cam.y+=(sam.y-cam.y)*Math.min(1,dt*10);
  if(f>=1){
    lastZipFrom=zipRide.from;
    var p=nearFree(zipRide.x1,zipRide.y1);sam.x=p[0];sam.y=p[1];
    zipRide=null;if(SND.chime)SND.chime();pop(sam.x,sam.y,"LANDED","#9cf2ff");markExplored();save();
  }
  return true;
}

/* ---- Memory Chips, Hot Springs, Hologram Signs ---- */
function nearChip(r){
  var best=null,bd=r||2.4;
  for(var i=0;i<chipPts.length;i++){var c=chipPts[i];if(sv.chips[c.id])continue;var d=Math.hypot(c.x-sam.x,c.y-sam.y);if(d<bd){bd=d;best=c;}}
  return best;
}
function pickChip(c){
  sv.chips[c.id]=1;
  var n=Object.keys(sv.chips).length;
  if(SND.chime)SND.chime();
  banner={text:"MEMORY CHIP FOUND",sub:c.title+" ("+n+"/12)",t:2.8};
  pop(c.x,c.y,"CHIP "+n+"/12","#7ff6ea");
  say("SAM","Found memory chip: "+c.title+". Check CHIPS in Cufflinks.",2.6);
  save();
}
function nearSpring(r){
  var best=null,bd=r||2.8;
  for(var i=0;i<springPts.length;i++){var s=springPts[i],d=Math.hypot(s.x-sam.x,s.y-sam.y);if(d<bd){bd=d;best=s;}}
  return best;
}
function soakSpring(sp){
  sv.springs[sp.id]=1;
  sam.blood=100;sam.stam=100;springBuff=90;
  if(SND.chime)SND.chime();
  banner={text:"HOT SPRING SOAK",sub:sp.name+" - BLOOD/STAM FULL +90S BUFF",t:3.0};
  pop(sam.x,sam.y,"SOAKED +90S","#ffe89a");
  save();
}
function dropSign(){
  var def=X.SIGNS[sv.signIdx%X.SIGNS.length];
  if(sv.signs.length>=24)sv.signs.shift();
  sv.signs.push({x:+sam.x.toFixed(1),y:+sam.y.toFixed(1),k:def.id});
  signCd[sv.signs.length-1]=performance.now()/1000+2.5;
  if(SND.blip)SND.blip(8);
  pop(sam.x,sam.y,"SIGN: "+def.label,def.col);
  say("SAM","Dropped hologram sign: "+def.label+".",2.0);
  save();
}
function updateSigns(dt){
  var now=performance.now()/1000;
  for(var i=0;i<sv.signs.length;i++){
    var sg=sv.signs[i];if(Math.hypot(sg.x-sam.x,sg.y-sam.y)>1.6)continue;
    if((signCd[i]||0)>now)continue;
    signCd[i]=now+4.5;
    if(sg.k==="speed"){speedBuff=3.0;if(SND.surge)SND.surge();else SND.blip(9);pop(sg.x,sg.y,"SPEED UP!","#58f0ff");}
    else if(sg.k==="keep"){sam.stam=Math.min(100,sam.stam+35);sv.likes14=(sv.likes14||0)+1;if(SND.chime)SND.chime();pop(sg.x,sg.y,"KEEP ON! +1L","#ffe066");}
    else if(sg.k==="bt"){if(SND.blip)SND.blip(3);pop(sg.x,sg.y,"BT AHEAD!","#c88cff");}
  }
}
function extraUpdate(dt,grab){
  if(speedBuff>0)speedBuff=Math.max(0,speedBuff-dt);
  if(springBuff>0)springBuff=Math.max(0,springBuff-dt);
  if(sv.ord&&sv.ord.kind==="timed"&&sv.ord.tLeft>0)sv.ord.tLeft=Math.max(0,sv.ord.tLeft-dt);
  updateSigns(dt);
  var sp=nearSpring(3.0);
  if(sp&&!sv.springs[sp.id]){sv.springs[sp.id]=1;say("SAM","Discovered "+sp.name+". Press GRAB to soak.",2.4);save();}
  var ch=nearChip(2.4),zi=nearZip(2.6),zt=zi>=0?bestZipTarget(zi):null;
  var handled=false;
  if(grab&&!sam.mounted){
    if(ch){pickChip(ch);handled=true;}
    else if(sp){soakSpring(sp);handled=true;}
    else if(zi>=0&&zt){startZipRide(zi);handled=true;}
  }
  return {handled:handled,ch:ch,sp:sp,zi:zi,zt:zt};
}
function extraPrompt(ex){
  if(ex.ch&&!sam.mounted)return "GRAB: MEMORY CHIP ("+ex.ch.title+")";
  if(ex.sp&&!sam.mounted)return "GRAB: SOAK IN "+ex.sp.name;
  if(ex.zi>=0&&ex.zt&&!sam.mounted)return "GRAB: ZIP -> "+Math.round(ex.zt.d*10)+"M (TOWER "+(ex.zt.i+1)+")";
  if(ex.zi>=0&&!ex.zt&&!sam.mounted)return "ZIPLINE TOWER (BUILD ANOTHER WITHIN "+zipRange()*10+"M)";
  return null;
}

/* ---- World Drawing for v18 Entities ---- */
function drawZipTower(g,P,z,idx,now){
  var q=P(z.x,z.y),x=q[0],y=q[1],pulse=((now*4+idx)|0)%2;
  R(g,"#07090e",x-7,y,14,3);
  R(g,"#05070b",x-5,y-3,10,4);R(g,"#3a4455",x-4,y-2,8,2);
  R(g,"#05070b",x-2,y-26,5,24);R(g,"#566273",x-1,y-25,3,23);R(g,"#8a99ad",x-1,y-25,1,23);
  // 3-prong chiral head
  R(g,"#05070b",x-7,y-30,15,5);R(g,"#2a3a4c",x-6,y-29,13,3);
  R(g,pulse?"#e8ffff":"#58f0ff",x-5,y-28,11,1);
  R(g,"#7ff6ea",x-1,y-33,3,4);R(g,"#ffffff",x,y-32,1,2);
}
function drawZipCables(g,P,now){
  var r=zipRange(),anim=Math.floor(now*8);
  for(var i=0;i<sv.zips.length;i++){
    var a=sv.zips[i];
    for(var j=i+1;j<sv.zips.length;j++){
      var b=sv.zips[j],d=Math.hypot(b.x-a.x,b.y-a.y);if(d>r)continue;
      if(Math.min(Math.abs(a.x-sam.x)+Math.abs(a.y-sam.y),Math.abs(b.x-sam.x)+Math.abs(b.y-sam.y))>85)continue;
      var pa=P(a.x,a.y),pb=P(b.x,b.y),ax=pa[0],ay=pa[1]-28,bx=pb[0],by=pb[1]-28;
      line(g,"#05070b",ax,ay+1,bx,by+1);
      line(g,"#28b8e0",ax,ay,bx,by);
      // animated chiral spark along cable
      var f=((now*0.7+i*0.3+j*0.17)%1),sx=Math.round(ax+(bx-ax)*f),sy=Math.round(ay+(by-ay)*f);
      R(g,"#e8ffff",sx-1,sy-1,3,2);
    }
  }
}
function drawHotSpring(g,P,sp,now){if(GFX){GFX.drawHotSpring(g,P,sp,now);return;}
  var q=P(sp.x,sp.y),x=q[0],y=q[1];
  ringP(g,x,y,16,"#05070b",28);ringP(g,x,y,15,"#6d6a5e",28);
  for(var r=13;r>=2;r-=2)ringP(g,x,y,r,r>9?"#28a4b8":r>5?"#58e0dc":"#b8fff4",22);
  // rising steam wisps
  for(var k=0;k<4;k++){var ph=(now*0.9+k*0.27)%1,sx=x-6+k*4+Math.round(Math.sin(now*2+k)*2),sy=y-4-Math.round(ph*16);
    R(g,ph<0.5?"#d8fbff":"#8ab8c8",sx,sy,2,2);}
  if(Math.hypot(sp.x-sam.x,sp.y-sam.y)<6)FONT.draw(g,sp.name,x-sp.name.length*3,y-24,"#ffe89a","#05070b");
}
function drawChip(g,P,c,now){
  var q=P(c.x,c.y),x=q[0],y=q[1],bob=Math.round(Math.sin(now*4)*2);
  R(g,"#05070b",x-4,y-1,9,3);R(g,"#2a3a4c",x-3,y,7,1);
  R(g,"#05070b",x-4,y-13+bob,9,9);R(g,"#00e5ff",x-3,y-12+bob,7,7);R(g,"#ffe89a",x-1,y-10+bob,3,3);
  if(((now*3)|0)%2)R(g,"#ffffff",x,y-15+bob,1,2);
}
function drawSign(g,P,sg,now){
  var q=P(sg.x,sg.y),x=q[0],y=q[1],def=X.SIGNS.filter(function(s){return s.id===sg.k;})[0]||X.SIGNS[0];
  var bob=Math.round(Math.sin(now*5)*1);
  ringP(g,x,y,8,"#05070b",16);ringP(g,x,y,7,def.col,16);
  R(g,"#05070b",x-1,y-16,3,16);R(g,def.col,x,y-15,1,15);
  R(g,"#05070b",x-8,y-26+bob,17,11);R(g,"#0b1420",x-7,y-25+bob,15,9);
  R(g,def.col,x-7,y-25+bob,15,1);R(g,def.col,x-7,y-17+bob,15,1);
  var tag=sg.k==="speed"?">>":sg.k==="keep"?"+1":"BT";
  FONT.draw(g,tag,x-tag.length*3,y-24+bob,def.col,"#05070b");
}
var pccMenu=false,pccSel=0;
var PCC_BTNS=[[8,168,54,20,"ZIPLINE","zip"],[66,168,54,20,"LADDER","lad"],[124,168,52,20,"GEN","gen"],[180,168,52,20,"SHLTR","shlt"],[236,168,14,20,"X","close"]];
function nearGen(r){if(!sv||!sv.gens)return false;for(var i=0;i<sv.gens.length;i++)if(Math.hypot(sv.gens[i].x-sam.x,sv.gens[i].y-sam.y)<r)return true;return false;}
function nearTfShelter(r){if(!sv||!sv.shlts)return false;for(var i=0;i<sv.shlts.length;i++)if(Math.hypot(sv.shlts[i].x-sam.x,sv.shlts[i].y-sam.y)<r)return true;return false;}
function placeGen(){
  if(!wsUnlocked()){say("SAM","PCC Generator is locked: "+WS_LOCK_MSG+".",2.4);SND.blip(1);return;}
  if(sam.mounted){say("SAM","Dismount to deploy a PCC Generator.",1.8);return;}
  if((sv.pccN||0)<=0){say("SAM","No PCC charges left. Restock at any shelter or terminal.",2.2);SND.blip(1);return;}
  sv.pccN--;sv.gens.push({x:+sam.x.toFixed(1),y:+sam.y.toFixed(1)});
  if(SND.link)SND.link();else SND.chime();
  pop(sam.x,sam.y,"GENERATOR BUILT","#58f0ff");say("SAM","PCC Generator deployed (+Stamina & Speed aura).",2.4);save();setButtons();
}
function placeTfShelter(){
  if(!wsUnlocked()){say("SAM","PCC Shelter is locked: "+WS_LOCK_MSG+".",2.4);SND.blip(1);return;}
  if(sam.mounted){say("SAM","Dismount to deploy a Timefall Shelter.",1.8);return;}
  if((sv.pccN||0)<=0){say("SAM","No PCC charges left. Restock at any shelter or terminal.",2.2);SND.blip(1);return;}
  sv.pccN--;sv.shlts.push({x:+sam.x.toFixed(1),y:+sam.y.toFixed(1)});
  if(SND.link)SND.link();else SND.chime();
  pop(sam.x,sam.y,"SHELTER BUILT","#7ff6ea");say("SAM","Timefall Shelter deployed (Rain shield & healing).",2.4);save();setButtons();
}
function pccBarTap(t){
  for(var i=0;i<PCC_BTNS.length;i++){
    var b=PCC_BTNS[i];
    if(UI.hit(t,b[0],b[1],b[2],b[3])){
      pccMenu=false;
      if(b[5]==="zip"){placeZipline();}
      else if(b[5]==="lad"){placeLadder();}
      else if(b[5]==="gen"){placeGen();}
      else if(b[5]==="shlt"){placeTfShelter();}
      else SND.sel();
      setButtons();
      return true;
    }
  }
  return false;
}
function drawPccBar(g){
  UI.box(g,4,155,248,36,"#0b1420");
  FONT.draw(g,"PCC BUILDER ("+(sv.pccN!=null?sv.pccN:8)+" LEFT)",10,158,"#7ff6ea","#05070b");
  PCC_BTNS.forEach(function(b,i){
    pmBtn(g,b[4],b[0],b[1],b[2],b[3],b[5]==="close"?"plain":"open");
    if(i===pccSel)kbRing(g,b[0],b[1],b[2],b[3]);
  });
}
function drawV18Ents(g,P,now,ents){
  (sv.gens||[]).forEach(function(gn){if(Math.abs(gn.x-sam.x)+Math.abs(gn.y-sam.y)>34)return;ents.push({k:gn.x+gn.y,f:function(){var q=P(gn.x,gn.y);ringP(g,q[0],q[1]+1,12,"rgba(88,240,255,0.45)");if(GFX&&GFX.spr.gen)g.drawImage(GFX.spr.gen,q[0]-11,q[1]-26);}});});
  (sv.shlts||[]).forEach(function(sh){if(Math.abs(sh.x-sam.x)+Math.abs(sh.y-sam.y)>34)return;ents.push({k:sh.x+sh.y,f:function(){var q=P(sh.x,sh.y);ringP(g,q[0],q[1]+2,18,"rgba(127,246,234,0.45)");if(GFX&&GFX.spr.tfShelter)g.drawImage(GFX.spr.tfShelter,q[0]-17,q[1]-28);}});});
  springPts.forEach(function(sp){if(Math.abs(sp.x-sam.x)+Math.abs(sp.y-sam.y)<36)ents.push({k:sp.x+sp.y-2,f:function(){drawHotSpring(g,P,sp,now);}});});
  chipPts.forEach(function(c){if(sv.chips[c.id])return;if(Math.abs(c.x-sam.x)+Math.abs(c.y-sam.y)<30)ents.push({k:c.x+c.y,f:function(){drawChip(g,P,c,now);}});});
  sv.signs.forEach(function(sg){if(Math.abs(sg.x-sam.x)+Math.abs(sg.y-sam.y)<32)ents.push({k:sg.x+sg.y,f:function(){drawSign(g,P,sg,now);}});});
  sv.zips.forEach(function(z,i){if(Math.abs(z.x-sam.x)+Math.abs(z.y-sam.y)<45)ents.push({k:z.x+z.y,f:function(){drawZipTower(g,P,z,i,now);}});});
}

/* ================= v18: Separate Pause Hub, Zoomable Map, Stars & Perks, Chips Archive, Terminal Orders ================= */
var bigMap=false,zmI=0,ZOOMS=[1,2,4,8],MV={x:0,y:14,w:256,h:192},mcx=0,mcy=0,terrCv=null,dragLast=null,pIx=0,pIy=0,pDownMap=false;
var BASE_S=Math.min(MV.w/W,MV.h/HH);
function mScale(){return BASE_S*ZOOMS[zmI];}
function mClamp(){var s=mScale(),hw=MV.w/s/2,hh=MV.h/s/2;
  mcx=hw>=W/2?W/2:Math.max(hw,Math.min(W-hw,mcx));
  mcy=hh>=HH/2?HH/2:Math.max(hh,Math.min(HH-hh,mcy));}
/* v32: map style. Eastern style = isometric diamond projection (Eastern Region map look); Central style = north-up topographic. */
var ISOK=1.2;
function eastStyle(){return !!(window.MAPSTYLE&&MAPSTYLE.eastern());}
function mToScr(x,y){var s=mScale();if(eastStyle()){var k=s*ISOK;return [MV.x+MV.w/2+((x-mcx)-(y-mcy))*k,MV.y+MV.h/2+((x-mcx)+(y-mcy))*k*0.5];}return [MV.x+MV.w/2+(x-mcx)*s,MV.y+MV.h/2+(y-mcy)*s];}
function mToWorld(sx,sy){var s=mScale();if(eastStyle()){var k=s*ISOK,u=(sx-MV.x-MV.w/2)/k,v=(sy-MV.y-MV.h/2)/(k*0.5);return [mcx+(u+v)/2,mcy+(v-u)/2];}return [mcx+(sx-MV.x-MV.w/2)/s,mcy+(sy-MV.y-MV.h/2)/s];}
var TERR_S=6,TW=(W/TERR_S)|0,TH=(HH/TERR_S)|0,mapSkipUp=false;
var TERR_RGB={};
TERR_RGB[T.VOID]=[5,6,10];TERR_RGB[T.CL]=[58,63,73];TERR_RGB[T.G]=[78,96,62];TERR_RGB[T.TG]=[66,86,50];
TERR_RGB[T.RK]=[104,102,92];TERR_RGB[T.FO]=[54,70,40];TERR_RGB[T.TR]=[48,62,36];TERR_RGB[T.SEA]=[34,78,118];
TERR_RGB[T.CR]=[42,88,128];TERR_RGB[T.RIM]=[148,148,128];TERR_RGB[T.GATE]=[214,178,71];TERR_RGB[T.HILL]=[136,114,76];
TERR_RGB[T.RAMP]=[196,166,114];TERR_RGB[T.BT]=[106,78,138];TERR_RGB[T.PAD]=[39,216,232];TERR_RGB[T.DP]=[26,74,122];
TERR_RGB[T.SH]=[74,138,176];TERR_RGB[T.GAP]=[16,18,24];TERR_RGB[T.MT]=[74,78,82];TERR_RGB[T.SC]=[118,114,98];TERR_RGB[T.SA]=[198,186,136];
var EAST_RGB={};
EAST_RGB[T.VOID]=[7,9,14];EAST_RGB[T.CL]=[123,135,151];EAST_RGB[T.G]=[63,78,44];EAST_RGB[T.TG]=[93,109,59];
EAST_RGB[T.RK]=[86,98,115];EAST_RGB[T.FO]=[44,54,34];EAST_RGB[T.TR]=[36,48,28];EAST_RGB[T.SEA]=[13,58,82];
EAST_RGB[T.CR]=[38,46,59];EAST_RGB[T.RIM]=[170,181,194];EAST_RGB[T.GATE]=[214,178,71];EAST_RGB[T.HILL]=[142,154,168];
EAST_RGB[T.RAMP]=[214,178,71];EAST_RGB[T.BT]=[58,28,46];EAST_RGB[T.PAD]=[156,242,255];EAST_RGB[T.DP]=[23,96,124];
EAST_RGB[T.SH]=[39,180,224];EAST_RGB[T.GAP]=[5,7,11];EAST_RGB[T.MT]=[142,154,168];EAST_RGB[T.SC]=[123,135,151];EAST_RGB[T.SA]=[106,90,68];
var terrStyle=null;
function buildTerr(){terrStyle=eastStyle()?"e":"c";
  var o=cv(TW,TH),g=o[1],img=g.createImageData(TW,TH),d=img.data;
  var def=[78,96,62],btC=[106,78,138],mlC=[176,140,52],rdC=[160,136,88],pwC=[39,216,240];
  for(var py=0;py<TH;py++){
    var wy=py*TERR_S+2,ny=wy/HH,ey=(wy>>3)*MX;
    for(var px=0;px<TW;px++){
      var wx=px*TERR_S+2,nx=wx/W,t=M.getTile(wx,wy),rgb=TERR_RGB[t]||def;
      if(t===T.PA||t===T.BU)rgb=powered(wx,wy)?pwC:rdC;
      else if(t!==T.VOID){if(M.inBT(nx,ny))rgb=btC;else if(M.inMule(nx,ny))rgb=mlC;}
      var r=rgb[0],gg=rgb[1],b=rgb[2];
      var ex=t===T.VOID||exGet(ey+(wx>>3));
      if(eastStyle()&&t!==T.VOID){var ec=EAST_RGB[t];if(ec){r=ec[0];gg=ec[1];b=ec[2];}
        if(t===T.PA||t===T.BU){var pw=powered(wx,wy);r=pw?39:142;gg=pw?180:106;b=pw?224:76;}
        if(!ex){var dk=((px+py)&1);r=(r*0.30+(dk?9:5))|0;gg=(gg*0.30+(dk?12:7))|0;b=(b*0.30+(dk?20:13))|0;}
        else{var edge=false;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){var nx2=wx+o[0]*TERR_S,ny2=wy+o[1]*TERR_S;if(nx2<0||ny2<0||nx2>=W||ny2>=HH)return;if(!exGet(((ny2>>3)*MX)+(nx2>>3)))edge=true;});
          if(edge){r=39;gg=180;b=224;}}
      }else if(!ex){r=(r*0.35+8)|0;gg=(gg*0.35+10)|0;b=(b*0.35+14)|0;}
      var i=(py*TW+px)*4;d[i]=r;d[i+1]=gg;d[i+2]=b;d[i+3]=255;
    }
  }
  g.putImageData(img,0,0);terrCv=o[0];
}
function openBigMap(){subScreen="map";bigMap=true;zmI=0;mcx=W/2;mcy=HH/2;mClamp();if(!terrCv||mapDirty){buildTerr();mapDirty=false;}SND.sel();IN.taps.length=0;IN.ptr.released=false;mapSkipUp=!!IN.ptr.down;pDownMap=false;dragLast=null;}
function unlockTruck(){if(!sv||sv.truckUnlocked)return false;sv.truckUnlocked=true;save();if(SND.levelup)SND.levelup();banner={text:"BRIDGES CARGO TRUCK UNLOCKED",sub:"AT LAKE KNOT! (50 CARGO)",t:3.8};return true;}
function openTerm(id){if(id==="lake_knot")unlockTruck();termId=id;termSel=0;subScreen="term";bigMap=false;mapOpen=true;SND.sel();}
function pmBtn(g,label,x,y,w,h,kind,on,enabled){
  var border=kind==="open"?"#7ff6ea":kind==="gold"?"#ffe066":kind==="plot"?(on?"#ffb45a":"#3fa9a0"):kind==="white"?(on?"#f4f8ff":"#3a4658"):kind==="yellow"?(on?"#ffe048":"#3a4658"):"#4a5870";
  if(enabled===false)border="#2a3340";
  R(g,"#05070b",x-1,y-1,w+2,h+2);R(g,border,x,y,w,h);R(g,on&&kind==="plot"?"#3a2a14":kind==="open"?"#0d2a33":kind==="gold"?"#282210":"#10151d",x+1,y+1,w-2,h-2);
  var tc=enabled===false?"#56616f":kind==="open"?"#c8fff8":kind==="gold"?"#ffe89a":kind==="plot"?(on?"#ffd08a":"#9ff0e6"):kind==="white"?(on?"#ffffff":"#8a97a8"):kind==="yellow"?(on?"#ffe048":"#8a97a8"):"#c8d4e2";
  FONT.draw(g,label,x+Math.round((w-label.length*6)/2),y+Math.round((h-7)/2),tc,"#05070b");}

/* ---- Pause Hub ---- */
var WARP_SHORT=[
  "LAKE KNOT","LK DISTRO","SOUTH KNOT","RUINED SHLTR",
  "WEST JCT","ELDER HILL","DISTRO SOUTH","MAMA SOUTH"
];
var PM={
  open:[4,19,40,16], rpg:[46,19,44,16], quests:[92,19,50,16], stars:[144,19,52,16], chips:[198,19,54,16],
  gridX:13, gridY:50, colW:113, colGap:4, rowH:16,
  pingB:[13,131,74,15], pingP:[91,131,74,15], pingD:[169,131,74,15],
  skelBtn:[13,167,78,15], signCyc:[95,167,74,15], signDrop:[173,167,70,15],
  close:[198,198,54,17], title:[4,198,100,17], style:[106,198,88,17]
};
function warpCell(i){var c=i&1,r=i>>1;return [PM.gridX+c*(PM.colW+PM.colGap),PM.gridY+r*PM.rowH,PM.colW,PM.rowH-2];}
/* v34: keyboard cursor over the whole Cufflinks hub. Rows: tabs / 4 warp rows / trackers / gear / bottom bar */
var pmCur=5;
var PM_ROWS=[[0,1,2,3,4],[5,6],[7,8],[9,10],[11,12],[13,14,15],[16,17,18],[19,20,21]];
function kbRing(g,x,y,w,h){var c="#ffe066";R(g,c,x-2,y-2,w+4,1);R(g,c,x-2,y+h+1,w+4,1);R(g,c,x-2,y-2,1,h+4);R(g,c,x+w+1,y-2,1,h+4);}
function pmRect(i){
  if(i<5)return [PM.open,PM.rpg,PM.quests,PM.stars,PM.chips][i];
  if(i<13)return warpCell(i-5);
  if(i<16)return [PM.pingB,PM.pingP,PM.pingD][i-13];
  if(i<19)return [PM.skelBtn,PM.signCyc,PM.signDrop][i-16];
  return [PM.title,PM.style,PM.close][i-19];
}
function pmRowOf(i){for(var r=0;r<PM_ROWS.length;r++)if(PM_ROWS[r].indexOf(i)>=0)return r;return 1;}
function pmMove(dir){
  var r=pmRowOf(pmCur),row=PM_ROWS[r],c=row.indexOf(pmCur);
  if(dir==="l"||dir==="r"){c=(c+(dir==="r"?1:row.length-1))%row.length;pmCur=row[c];}
  else{var nr=(r+(dir==="d"?1:PM_ROWS.length-1))%PM_ROWS.length,nrow=PM_ROWS[nr];
    /* keep column position proportionally between rows of different widths */
    var nc=row.length===nrow.length?c:Math.round(c*(nrow.length-1)/Math.max(1,row.length-1));
    pmCur=nrow[Math.max(0,Math.min(nrow.length-1,nc))];}
  if(pmCur>=5&&pmCur<13)mapSel=pmCur-5;
  SND.sel();
}
function pmActivate(){
  var i=pmCur;
  if(i===0){openBigMap();return;}
  if(i===1){subScreen="rpg";SND.sel();return;}
  if(i===2){subScreen="quests";SND.sel();return;}
  if(i===3){subScreen="stars";SND.sel();return;}
  if(i===4){subScreen="chips";SND.sel();return;}
  if(i<13){mapSel=i-5;doWarp(WARPS[mapSel].id);return;}
  if(i<16){compassTimer=COMPASS_SHOW;var k=["pingB","pingP","pingD"][i-13];sv[k]=sv[k]?0:1;save();SND.sel();return;}
  if(i===16){if(!wsUnlocked()){SND.blip(1);return;}sv.skelOn=sv.skelOn?0:1;save();SND.sel();return;}
  if(i===17){sv.signIdx=(sv.signIdx+1)%X.SIGNS.length;save();SND.sel();return;}
  if(i===18){mapOpen=false;dropSign();return;}
  if(i===19){returnToTitle();return;}
  if(i===20){toggleMapStyle();return;}
  mapOpen=false;SND.sel();
}
function pauseInput(){
  if(IN.ed.menu||IN.ed.skip){mapOpen=false;SND.sel();return;}
  if(IN.ed.map){openBigMap();return;}
  if(IN.ed.style){toggleMapStyle();}
  if(IN.digit){pmCur=IN.digit-1;SND.sel();}
  if(IN.ed.up)pmMove("u");
  if(IN.ed.down)pmMove("d");
  if(IN.ed.left)pmMove("l");
  if(IN.ed.right)pmMove("r");
  if(IN.ed.grab||IN.ed.enter){pmActivate();return;}
  if(IN.ed.up){mapSel=(mapSel+WARPS.length-2)%WARPS.length;SND.sel();}
  if(IN.ed.down){mapSel=(mapSel+2)%WARPS.length;SND.sel();}
  if(IN.ed.left||IN.ed.right){mapSel^=1;SND.sel();}
  if(IN.ed.grab||IN.ed.enter){doWarp(WARPS[mapSel].id);return;}
  IN.taps.forEach(function(t){
    if(UI.hit(t,PM.open[0],PM.open[1],PM.open[2],PM.open[3])){openBigMap();return;}
    if(UI.hit(t,PM.rpg[0],PM.rpg[1],PM.rpg[2],PM.rpg[3])){subScreen="rpg";SND.sel();return;}
    if(UI.hit(t,PM.quests[0],PM.quests[1],PM.quests[2],PM.quests[3])){subScreen="quests";SND.sel();return;}
    if(UI.hit(t,PM.stars[0],PM.stars[1],PM.stars[2],PM.stars[3])){subScreen="stars";SND.sel();return;}
    if(UI.hit(t,PM.chips[0],PM.chips[1],PM.chips[2],PM.chips[3])){subScreen="chips";SND.sel();return;}
    if(UI.hit(t,PM.pingB[0],PM.pingB[1],PM.pingB[2],PM.pingB[3])){compassTimer=COMPASS_SHOW;sv.pingB=sv.pingB?0:1;save();SND.sel();return;}
    if(UI.hit(t,PM.pingP[0],PM.pingP[1],PM.pingP[2],PM.pingP[3])){compassTimer=COMPASS_SHOW;sv.pingP=sv.pingP?0:1;save();SND.sel();return;}
    if(UI.hit(t,PM.pingD[0],PM.pingD[1],PM.pingD[2],PM.pingD[3])){compassTimer=COMPASS_SHOW;sv.pingD=sv.pingD?0:1;save();SND.sel();return;}
    if(UI.hit(t,PM.skelBtn[0],PM.skelBtn[1],PM.skelBtn[2],PM.skelBtn[3])){if(!wsUnlocked()){SND.blip(1);return;}sv.skelOn=sv.skelOn?0:1;save();SND.sel();return;}
    if(UI.hit(t,PM.signCyc[0],PM.signCyc[1],PM.signCyc[2],PM.signCyc[3])){sv.signIdx=(sv.signIdx+1)%X.SIGNS.length;save();SND.sel();return;}
    if(UI.hit(t,PM.signDrop[0],PM.signDrop[1],PM.signDrop[2],PM.signDrop[3])){mapOpen=false;dropSign();return;}
    if(UI.hit(t,PM.close[0],PM.close[1],PM.close[2],PM.close[3])){mapOpen=false;SND.sel();return;}
    if(UI.hit(t,PM.title[0],PM.title[1],PM.title[2],PM.title[3])){returnToTitle();return;}
    if(UI.hit(t,PM.style[0],PM.style[1],PM.style[2],PM.style[3])){toggleMapStyle();return;}
    WARPS.forEach(function(w,i){var c=warpCell(i);if(UI.hit(t,c[0],c[1],c[2],c[3])){mapSel=i;doWarp(w.id);}});
  });
}
function drawPause(g){
  R(g,"#07090e",0,0,256,224);
  FONT.center(g,"CUFFLINKS - CENTRAL REGION 1",6,"#9cf2ff","#05070b");
  var totS=X.totalEarnedStars(sv.facLikes),cN=Object.keys(sv.chips).length;
  pmBtn(g,"MAP",PM.open[0],PM.open[1],PM.open[2],PM.open[3],"open");
  pmBtn(g,"RPG",PM.rpg[0],PM.rpg[1],PM.rpg[2],PM.rpg[3],"gold");
  pmBtn(g,"QUEST",PM.quests[0],PM.quests[1],PM.quests[2],PM.quests[3],"gold");
  pmBtn(g,"STAR"+totS,PM.stars[0],PM.stars[1],PM.stars[2],PM.stars[3],"open");
  pmBtn(g,"CHIP"+cN,PM.chips[0],PM.chips[1],PM.chips[2],PM.chips[3],"open");
  /* Section 1: FRAGILE JUMP (2-col x 4-row grid) */
  UI.box(g,8,38,240,78,"#0c121d");
  FONT.draw(g,"FRAGILE JUMP",14,41,"#e0be5a","#05070b");
  WARPS.forEach(function(w,i){
    var c=warpCell(i),nm=WARP_SHORT[i]||w.name.toUpperCase().slice(0,12),sel=i===mapSel;
    R(g,"#05070b",c[0]-1,c[1]-1,c[2]+2,c[3]+2);
    R(g,sel?"#58e8ff":"#38485e",c[0],c[1],c[2],c[3]);
    R(g,sel?"#16546e":"#121a27",c[0]+1,c[1]+1,c[2]-2,c[3]-2);
    R(g,w.category==="facility"?"#78b8e0":"#38f0ff",c[0]+4,c[1]+5,3,4);
    FONT.draw(g,nm,c[0]+10,c[1]+3,sel?"#ffffff":"#c6d4e2","#05070b");
  });
  /* Section 2: TRACKERS */
  UI.box(g,8,119,240,32,"#0c121d");
  FONT.draw(g,"TRACKERS",14,122,"#9cf2ff","#05070b");
  function pb(b,label,on,col){
    R(g,"#05070b",b[0]-1,b[1]-1,b[2]+2,b[3]+2);R(g,on?col:"#38485e",b[0],b[1],b[2],b[3]);R(g,on?"#1c2634":"#111824",b[0]+1,b[1]+1,b[2]-2,b[3]-2);
    R(g,"#05070b",b[0]+4,b[1]+4,6,6);R(g,on?col:"#2a3444",b[0]+5,b[1]+5,4,4);
    FONT.draw(g,label,b[0]+13,b[1]+4,on?col:"#92a2b6","#05070b");
    var st2=on?"ON":"OFF";FONT.draw(g,st2,b[0]+b[2]-4-st2.length*6,b[1]+4,on?col:"#6d7e94","#05070b");
  }
  pb(PM.pingB,"BLDG",sv.pingB,"#f4f8ff");pb(PM.pingP,"CARGO",sv.pingP,"#ffe048");pb(PM.pingD,"PKG",sv.pingD,"#00e5ff");
  /* Section 3: GEAR & HOLOGRAM SIGN */
  UI.box(g,8,155,240,32,"#0c121d");
  if(!wsUnlocked())FONT.draw(g,"GEAR LOCKED: "+WS_LOCK_MSG,14,158,"#ffb45a","#05070b");
  else FONT.draw(g,"GEAR & HOLOGRAM SIGN",14,158,"#7ff6ea","#05070b");
  var sd=X.SIGNS[sv.signIdx%X.SIGNS.length];
  pmBtn(g,!wsUnlocked()?"SKEL: LOCK":sv.skelOn?"SKEL: ON":"SKEL:OFF",PM.skelBtn[0],PM.skelBtn[1],PM.skelBtn[2],PM.skelBtn[3],sv.skelOn?"open":"plain");
  pmBtn(g,sd.label,PM.signCyc[0],PM.signCyc[1],PM.signCyc[2],PM.signCyc[3],"plain");
  pmBtn(g,"DROP SIGN",PM.signDrop[0],PM.signDrop[1],PM.signDrop[2],PM.signDrop[3],"open");
  UI.button(g,"CLOSE",PM.close[0],PM.close[1],PM.close[2],PM.close[3],false);
  if(window.MAPSTYLE)MAPSTYLE.pill(g,PM.style,"cyan");
  pmBtn(g,"RETURN TO TITLE",PM.title[0],PM.title[1],PM.title[2],PM.title[3],"gold");
  var fc=pmRect(pmCur);if(fc)kbRing(g,fc[0],fc[1],fc[2],fc[3]);
}
function returnToTitle(){
  saveLoop();mapOpen=false;bigMap=false;pccMenu=false;subScreen="pause";
  if(window.C1CITY&&window.C1CITY.isActive())window.C1CITY.exit();
  cityFacId=null;roomReturnCity=null;
  SND.sel();
  if(window.GAME&&window.GAME.go)window.GAME.go("title");
}

/* ---- Stars & Perks Screen ---- */
function starsInput(){
  if(IN.ed.map||IN.ed.skip){subScreen="pause";SND.sel();return;}
  IN.taps.forEach(function(t){
    if(UI.hit(t,12,204,70,15)){subScreen="pause";SND.sel();return;}
    if(UI.hit(t,174,204,70,15)){mapOpen=false;subScreen="pause";SND.sel();return;}
  });
}
function drawStars(g){
  R(g,"#07090e",0,0,256,224);
  var pk=perks();
  FONT.center(g,"FACILITY STARS & PERKS ("+pk.total+"* EARNED)",6,"#ffe89a","#05070b");
  UI.box(g,6,17,244,88,"#0b0f16");
  X.FAC_IDS.forEach(function(id,i){
    var col=i<5?0:1,row=i<5?i:i-5,x=12+col*122,y=21+row*16;
    var lk=sv.facLikes[id]||0,stN=X.starsFor(lk);
    FONT.draw(g,X.FAC_SHORT[id],x,y,"#d8e4f0","#05070b");
    FONT.draw(g,X.starStr(stN),x+78,y,"#ffe066","#05070b");
    UI.bar(g,x,y+8,110,4,Math.min(1,lk/900),"#ffe066","#2a3444");
  });
  UI.box(g,6,108,244,92,"#0b0f16");
  FONT.draw(g,"UNLOCKABLE PERKS",12,112,"#9cf2ff","#05070b");
  X.PERK_DEFS.forEach(function(pd,i){
    var y=123+i*19,on=!!pk[pd.id];
    FONT.draw(g,pd.name,12,y,on?"#7ff6ea":"#8a97a8","#05070b");
    var rt=on?"ACTIVE":pd.req;
    FONT.draw(g,rt,244-rt.length*6,y,on?"#ffe066":"#6f7f95","#05070b");
    FONT.draw(g,pd.desc,12,y+9,on?"#d8e6f0":"#5e6b7c","#05070b");
  });
  pmBtn(g,"BACK",12,204,70,15,"plain");
  pmBtn(g,"CLOSE",174,204,70,15,"plain");
}

/* ---- Memory Chips Archive Screen ---- */
function chipsInput(){
  if(IN.ed.map||IN.ed.skip){subScreen="pause";SND.sel();return;}
  if(IN.ed.down){chipSel=(chipSel+1)%12;SND.sel();}
  if(IN.ed.up){chipSel=(chipSel+11)%12;SND.sel();}
  if(IN.ed.left||IN.ed.right){chipSel=(chipSel+6)%12;SND.sel();}
  IN.taps.forEach(function(t){
    for(var i=0;i<12;i++){
      var col=i<6?0:1,row=i<6?i:i-6,x=8+col*122,y=20+row*19;
      if(UI.hit(t,x,y,118,17)){chipSel=i;SND.sel();return;}
    }
    if(UI.hit(t,12,204,70,15)){subScreen="pause";SND.sel();return;}
    if(UI.hit(t,174,204,70,15)){mapOpen=false;subScreen="pause";SND.sel();return;}
  });
}
function drawChips(g){
  R(g,"#07090e",0,0,256,224);
  var cN=Object.keys(sv.chips).length;
  FONT.center(g,"MEMORY CHIPS ARCHIVE ("+cN+"/12)",6,"#9cf2ff","#05070b");
  X.CHIPS.forEach(function(c,i){
    var col=i<6?0:1,row=i<6?i:i-6,x=8+col*122,y=20+row*19,got=!!sv.chips[c.id],sel=i===chipSel;
    R(g,"#05070b",x-1,y-1,120,19);R(g,sel?"#7ff6ea":got?"#2d6a7c":"#2a3340",x,y,118,17);R(g,sel?"#162a36":"#10151d",x+1,y+1,116,15);
    var num=(i<9?"0":"")+(i+1)+" ";
    FONT.draw(g,num+(got?c.title.slice(0,15):"???"),x+4,y+5,got?"#d8fbff":"#6f7f95","#05070b");
  });
  var sc=X.CHIPS[chipSel],sgot=!!sv.chips[sc.id];
  UI.box(g,8,138,240,62,"#0b0f16");
  FONT.draw(g,(sgot?sc.title:"UNCOLLECTED")+" - "+sc.hint,14,142,sgot?"#ffe89a":"#9cf2ff","#05070b");
  var txt=sgot?sc.lore:("SCAN NEAR "+sc.hint+" TO LOCATE THIS MEMORY CHIP.");
  FONT.wrap(txt,38).slice(0,4).forEach(function(ln,idx){FONT.draw(g,ln,14,154+idx*10,sgot?"#d8e6f0":"#8a97a8","#05070b");});
  pmBtn(g,"BACK",12,204,70,15,"plain");
  pmBtn(g,"CLOSE",174,204,70,15,"plain");
}

/* ---- Terminal Standard Orders Screen ---- */
/* v34: terminal keyboard cursor. Items: orders, ENTER CITY, PRIVATE ROOM, CANCEL ORDER, MENU, CLOSE */
var termSel=0;
function termItems(ords){
  var it=[];ords.forEach(function(o,i){it.push({k:"ord",i:i,r:[10,44+i*42,236,38]});});
  it.push({k:"city",r:[10,172,termId==="ruined"?236:116,18]});
  if(termId!=="ruined")it.push({k:"room",r:[130,172,116,18]});
  if(sv.ord)it.push({k:"cancel",r:[10,196,76,18]});
  it.push({k:"menu",r:[90,196,76,18]});it.push({k:"close",r:[170,196,76,18]});
  return it;
}
function termAccept(o){
  sv.ord={from:o.from,to:o.to,kind:o.kind,tag:o.tag,title:o.title,likes:o.likes,bonus:o.bonus,tLeft:o.tLim,hits:0};
  mapOpen=false;subScreen="pause";
  if(SND.chime)SND.chime();
  banner={text:"ORDER ACCEPTED: "+o.title,sub:"DELIVER TO "+(X.FAC_SHORT[o.to]||o.to.toUpperCase())+" (+"+o.likes+"L)",t:3.0};
  save();
}
function termDo(k,ords){
  if(k.k==="ord"){termAccept(ords[k.i]);return;}
  if(k.k==="city"){enterCity(termId,false);return;}
  if(k.k==="room"){var fL=LM[termId];roomReturnCity=null;openPrivateRoom((fL?fL.name:"FACILITY")+" - ROOM");return;}
  if(k.k==="cancel"){sv.ord=null;SND.sel();save();return;}
  if(k.k==="menu"){subScreen="pause";SND.sel();return;}
  mapOpen=false;subScreen="pause";SND.sel();
}
function termInput(){
  if(IN.ed.map||IN.ed.skip){mapOpen=false;subScreen="pause";SND.sel();return;}
  var ords=X.ordersFor(termId,LM);
  var items=termItems(ords);if(termSel>=items.length)termSel=0;
  if(IN.ed.up||IN.ed.left){termSel=(termSel+items.length-1)%items.length;SND.sel();}
  if(IN.ed.down||IN.ed.right){termSel=(termSel+1)%items.length;SND.sel();}
  if(IN.ed.enter||IN.ed.grab){termDo(items[termSel],ords);return;}
  IN.taps.forEach(function(t){
    for(var i=0;i<ords.length;i++){
      var y=44+i*42;
      if(UI.hit(t,10,y,236,38)){
        var o=ords[i];
        termSel=i;termAccept(o);return;
      }
    }
    if(UI.hit(t,10,172,termId==="ruined"?236:116,18)){enterCity(termId,false);return;}
    if(termId!=="ruined"&&UI.hit(t,130,172,116,18)){var fL=LM[termId];roomReturnCity=null;openPrivateRoom((fL?fL.name:"FACILITY")+" - ROOM");return;}
    if(sv.ord&&UI.hit(t,10,196,76,18)){sv.ord=null;SND.sel();save();return;}
    if(UI.hit(t,90,196,76,18)){subScreen="pause";SND.sel();return;}
    if(UI.hit(t,170,196,76,18)){mapOpen=false;subScreen="pause";SND.sel();return;}
  });
}
function drawTerm(g){
  R(g,"#07090e",0,0,256,224);
  var L=LM[termId]||{name:"TERMINAL"},stN=X.starsFor(sv.facLikes[termId]||0);
  FONT.center(g,L.name.toUpperCase()+" "+X.starStr(stN),8,"#9cf2ff","#05070b");
  if(termId==="ruined")FONT.center(g,"ABANDONED - NO STAFF - MALL RUINS",21,"#b8a888","#05070b");
  else FONT.center(g,"STANDARD ORDERS - TAP TO ACCEPT",21,"#ffe89a","#05070b");
  var trkTxt=sv.truckUnlocked?"TRUCK: UNLOCKED (50 CARGO)":"TRUCK: LAKE KNOT (LOCKED)";FONT.draw(g,trkTxt,8,31,sv.truckUnlocked?"#7ff6ea":"#ffb45a","#05070b");
  var gearTxt=wsUnlocked()?"GEAR: UNLOCKED":"GEAR: "+WS_LOCK_MSG;FONT.draw(g,gearTxt,248-gearTxt.length*6,31,wsUnlocked()?"#7ff6ea":"#ffb45a","#05070b");
  var ords=X.ordersFor(termId,LM);
  ords.forEach(function(o,i){
    var y=44+i*42,col=o.kind==="fragile"?"#ffb45a":o.kind==="timed"?"#7ff6ea":"#9cf2ff";
    R(g,"#05070b",9,y-1,238,40);R(g,col,10,y,236,38);R(g,"#101824",11,y+1,234,36);
    FONT.draw(g,"["+o.tag+"] "+o.title,16,y+5,col,"#05070b");
    var pay="+"+o.likes+(o.bonus?" (+"+o.bonus+")":"")+"L";
    FONT.draw(g,pay,240-pay.length*6,y+5,"#ffe89a","#05070b");
    var sub="TO: "+(X.FAC_SHORT[o.to]||o.to.toUpperCase())+"  "+o.distM+"M"+(o.tLim?"  "+o.tLim+"S":"")+(o.kind==="fragile"?"  NO HITS":"");
    FONT.draw(g,sub,16,y+19,"#d0dce8","#05070b");
  });
  var cityBtn=(L.kind==="city"||L.kind==="distro")?"ENTER CITY":"ENTER BUNKER";
  if(termId==="ruined"){
    // v30: Ruined Shelter is abandoned - no staff, no Private Room
    pmBtn(g,"ENTER RUINED SHELTER",10,172,236,18,"gold");
  }else{
  pmBtn(g,cityBtn,10,172,116,18,"gold");
  pmBtn(g,"PRIV ROOM",130,172,116,18,"open");
  }
  pmBtn(g,"CANCEL",10,196,76,18,"plain",false,!!sv.ord);
  pmBtn(g,"JUMP MENU",90,196,76,18,"plain");
  pmBtn(g,"CLOSE",170,196,76,18,"plain");
  var tItems=termItems(ords);if(termSel>=tItems.length)termSel=0;
  var tr=tItems[termSel].r;kbRing(g,tr[0],tr[1],tr[2],tr[3]);
}

/* ---- Full-Screen Zoomable Map ---- */
var TB=[[2,1,16,12,"-"],[20,1,16,12,"+"],[38,1,26,12,"YOU"]];
var STYLE_TB=[150,0,100,13];
function toggleMapStyle(){if(!window.MAPSTYLE)return;MAPSTYLE.toggle();terrCv=null;mapDirty=true;mapCv=null;}
var BB=[[2,208,44,14,"MENU"],[48,208,46,14,"PLOT"],[96,208,44,14,"UNDO"],[142,208,50,14,"CLEAR"],[194,208,60,14,"CLOSE"]];
function inMapArea(x,y){return x>=MV.x&&x<MV.x+MV.w&&y>=MV.y&&y<MV.y+MV.h;}
function zoomBy(d){var nz=Math.max(0,Math.min(ZOOMS.length-1,zmI+d));if(nz===zmI){SND.blip(1);return;}zmI=nz;mClamp();SND.sel();}
function bigTap(t){
  if(UI.hit(t,STYLE_TB[0],STYLE_TB[1],STYLE_TB[2],STYLE_TB[3])){toggleMapStyle();return;}
  for(var i=0;i<TB.length;i++){var b=TB[i];if(UI.hit(t,b[0],b[1],b[2],b[3])){if(i===0)zoomBy(-1);else if(i===1)zoomBy(1);else{mcx=sam.x;mcy=sam.y;mClamp();SND.sel();}return;}}
  for(var j=0;j<BB.length;j++){var c=BB[j];if(UI.hit(t,c[0],c[1],c[2],c[3])){
    if(j===0){bigMap=false;subScreen="pause";plotMode=false;SND.sel();}
    else if(j===1){plotMode=!plotMode;SND.sel();}
    else if(j===2){if(sv.route.length){sv.route.pop();SND.sel();save();}else SND.blip(1);}
    else if(j===3){if(sv.route.length){sv.route=[];SND.sel();save();}else SND.blip(1);}
    else{bigMap=false;mapOpen=false;subScreen="pause";plotMode=false;SND.sel();}
    return;}}
  if(plotMode&&inMapArea(t.x,t.y)){var w=mToWorld(t.x,t.y);
    if(w[0]>=0&&w[1]>=0&&w[0]<W&&w[1]<HH){if(sv.route.length<ROUTE_MAX){sv.route.push([+w[0].toFixed(1),+w[1].toFixed(1)]);SND.blip(6);save();}else SND.blip(1);}}
}
function bigBarTap(t){
  if(UI.hit(t,STYLE_TB[0],STYLE_TB[1],STYLE_TB[2],STYLE_TB[3])){toggleMapStyle();return true;}
  for(var i=0;i<TB.length;i++){var b=TB[i];if(UI.hit(t,b[0],b[1],b[2],b[3])){if(i===0)zoomBy(-1);else if(i===1)zoomBy(1);else{mcx=sam.x;mcy=sam.y;mClamp();SND.sel();}return true;}}
  for(var j=0;j<BB.length;j++){var c=BB[j];if(UI.hit(t,c[0],c[1],c[2],c[3])){
    if(j===0){bigMap=false;subScreen="pause";plotMode=false;SND.sel();}
    else if(j===1){plotMode=!plotMode;SND.sel();}
    else if(j===2){if(sv.route.length){sv.route.pop();SND.sel();save();}else SND.blip(1);}
    else if(j===3){if(sv.route.length){sv.route=[];SND.sel();save();}else SND.blip(1);}
    else{bigMap=false;mapOpen=false;subScreen="pause";plotMode=false;SND.sel();}
    return true;}}
  return false;
}
function bigInput(dt){
  if(IN.ed.map||IN.ed.skip){bigMap=false;mapOpen=false;subScreen="pause";plotMode=false;SND.sel();IN.ptr.released=false;return;}
  if(IN.ed.menu){bigMap=false;subScreen="pause";plotMode=false;SND.sel();IN.ptr.released=false;return;}
  /* v34: keyboard map controls - V style, +/- zoom, R fit/center on Sam, Enter/E drop route point at map center */
  if(IN.ed.style)toggleMapStyle();
  if(IN.ed.zin)zoomBy(1);
  if(IN.ed.zout)zoomBy(-1);
  if(IN.ed.fit){mcx=sam.x;mcy=sam.y;mClamp();SND.sel();}
  if((IN.ed.enter||IN.ed.grab)&&plotMode){if(sv.route.length<ROUTE_MAX){sv.route.push([+mcx.toFixed(1),+mcy.toFixed(1)]);SND.blip(6);save();}else SND.blip(1);}
  else if(IN.ed.enter&&!plotMode){plotMode=true;SND.sel();}
  var P=IN.ptr;
  var hx=(IN.held.r?1:0)-(IN.held.l?1:0),hy=(IN.held.d?1:0)-(IN.held.u?1:0);
  if(hx||hy){mcx+=hx*90/mScale()*dt*2;mcy+=hy*90/mScale()*dt*2;mClamp();}
  if(IN.ed.scan)zoomBy(1);
  // Instant response on top/bottom bar buttons via pointerdown (IN.taps)
  for(var ti=0;ti<IN.taps.length;ti++){
    if(bigBarTap(IN.taps[ti])){mapSkipUp=true;pDownMap=false;dragLast=null;return;}
  }
  if(P.down&&inMapArea(P.sx,P.sy)){
    if(!pDownMap){pDownMap=true;pIx=P.sx;pIy=P.sy;dragLast=[P.x,P.y];}
    if(P.dragged&&dragLast){var s=mScale(),ddx=P.x-dragLast[0],ddy=P.y-dragLast[1];
      if(eastStyle()){var k=s*ISOK,u=ddx/k,v=ddy/(k*0.5);mcx-=(u+v)/2;mcy-=(v-u)/2;}else{mcx-=ddx/s;mcy-=ddy/s;}
      mClamp();}
    dragLast=[P.x,P.y];
  }
  if(P.released){P.released=false;
    var wasDrag=P.dragged&&pDownMap;
    pDownMap=false;dragLast=null;
    if(mapSkipUp){mapSkipUp=false;}else if(!wasDrag&&inMapArea(P.rx,P.ry))bigTap({x:P.rx,y:P.ry});
  }
  if(!P.down&&!P.released)pDownMap=false;
}
var roomState={name:"PRIVATE ROOM",msg:"",msgT:0,bbHeart:0,sel:0};
var RM_BTNS=[
  [8,172,76,20,"REST","rest"],[90,172,76,20,"DRINK","drink"],[172,172,76,20,"CHECK BB","bb"],
  [8,196,56,22,"SKEL","skel"],[68,196,58,22,"REFILL","refill"],[130,196,56,22,"VEH","veh"],[190,196,58,22,"EXIT","exit"]
];
function openPrivateRoom(name){
  subScreen="room";bigMap=false;mapOpen=true;pccMenu=false;
  roomState={name:name||"PRIVATE ROOM",msg:"",msgT:0,bbHeart:0,sel:0};
  if(SND.chime)SND.chime();else SND.sel();
}
function doRoomAction(act){
  if(act==="rest"){
    sam.blood=maxBlood();sam.stam=100;if(sv.ord)sv.ord.hits=0;
    roomState.msg="RESTED - FULL BLOOD & STAMINA!";roomState.msgT=2.6;
    if(SND.chime)SND.chime();save();
  }else if(act==="drink"){
    springBuff=120;sam.stam=100;
    roomState.msg="ENERGY DRINK - 120S STAMINA BUFF!";roomState.msgT=2.6;
    if(SND.pickup)SND.pickup();else SND.sel();
  }else if(act==="bb"){
    roomState.bbHeart=1.8;sv.likes14=(sv.likes14||0)+10;
    roomState.msg="BB IS HAPPY! +10 LIKES";roomState.msgT=2.6;
    if(SND.chime)SND.chime();save();
  }else if(act==="skel"){
    if(!wsUnlocked()){roomState.msg="SKELETONS: "+WS_LOCK_MSG;roomState.msgT=2.6;SND.blip(1);return;}
    if(RPG){
      var nxt=RPG.cycleEquip(sv,"skel");
      roomState.msg=nxt?(nxt.name+" ("+nxt.desc.slice(0,22)+")"):"SKELETON UPDATED";
    }else{
      sv.skelOn=sv.skelOn?0:1;
      roomState.msg="SPEED SKELETON "+(sv.skelOn?"EQUIPPED":"STOWED");
    }
    roomState.msgT=2.4;SND.sel();save();
  }else if(act==="refill"){
    var mp=maxPcc();sv.pccN=mp;sv.ladN=mp;sv.zipN=mp;
    roomState.msg="PCC & LADDERS REFILLED ("+mp+"/"+mp+")";roomState.msgT=2.2;
    if(SND.pickup)SND.pickup();else SND.sel();save();setButtons();
  }else if(act==="veh"){
    if(!sv.truckUnlocked){trike.kind="trike";sv.vehKind="trike";roomState.msg="TRUCK: LAKE KNOT (LOCKED) - VISIT LAKE KNOT";roomState.msgT=2.6;SND.blip(1);return;}
    trike.kind=trike.kind==="truck"?"trike":"truck";sv.vehKind=trike.kind;parkTrike();
    roomState.msg=(trike.kind==="truck"?"BRIDGES TRUCK":"REVERSE TRIKE")+" PARKED OUTSIDE";roomState.msgT=2.4;
    SND.sel();save();
  }else if(act==="exit"){
    mapOpen=false;subScreen="pause";SND.sel();save();
    if(roomReturnCity){var rc=roomReturnCity;roomReturnCity=null;enterCity(rc,true);}
  }
}
function roomInput(){
  if(roomState.msgT>0)roomState.msgT=Math.max(0,roomState.msgT-1/60);
  if(roomState.bbHeart>0)roomState.bbHeart=Math.max(0,roomState.bbHeart-1/60);
  if(IN.ed.skip||IN.ed.menu){doRoomAction("exit");return;}
  if(IN.ed.up){roomState.sel=roomState.sel<3?Math.min(6,roomState.sel+3):roomState.sel-3;SND.sel();}
  if(IN.ed.down){roomState.sel=roomState.sel<3?Math.min(6,roomState.sel+3):roomState.sel-3;SND.sel();}
  if(IN.ed.left){roomState.sel=(roomState.sel+RM_BTNS.length-1)%RM_BTNS.length;SND.sel();}
  if(IN.ed.right){roomState.sel=(roomState.sel+1)%RM_BTNS.length;SND.sel();}
  if(IN.ed.grab||IN.ed.enter){doRoomAction(RM_BTNS[roomState.sel][5]);return;}
  IN.taps.forEach(function(t){
    for(var i=0;i<RM_BTNS.length;i++){
      var b=RM_BTNS[i];
      if(UI.hit(t,b[0],b[1],b[2],b[3])){roomState.sel=i;doRoomAction(b[5]);return;}
    }
  });
}
function drawRoom(g){
  var now=performance.now()/1000;
  var stObj={name:roomState.name,msg:roomState.msg,msgT:roomState.msgT,bbHeart:roomState.bbHeart,skelOn:hasSpeedSkel(),pccN:sv.pccN!=null?sv.pccN:8,vehKind:(sv.truckUnlocked&&trike.kind==="truck")?"truck":"trike",gearLocked:!wsUnlocked(),truckLocked:!sv.truckUnlocked};
  if(GFX&&GFX.drawPrivateRoom)GFX.drawPrivateRoom(g,stObj,now);
  else R(g,"#0b1220",0,0,256,224);
  RM_BTNS.forEach(function(b,i){
    var kind=b[5]==="exit"?"gold":(b[5]==="rest"||b[5]==="drink"||b[5]==="bb")?"open":"plain";
    var lb=b[4];
    if(b[5]==="skel")lb=!wsUnlocked()?"SKEL:LOCK":sv.skelOn?"SKEL:ON":"SKEL:OF";
    if(b[5]==="veh")lb=!sv.truckUnlocked?"TRK:LOCK":trike.kind==="truck"?"TRUCK":"TRIKE";
    pmBtn(g,lb,b[0],b[1],b[2],b[3],kind,i===roomState.sel);
  });
}
function mapInput(){
  if(subScreen==="map"){bigInput(1/60);return;}
  if(subScreen==="room"){roomInput();return;}
  if(subScreen==="rpg"&&RPG){RPG.rpgInput(sv,{back:function(){subScreen="pause";},quests:function(){subScreen="quests";},close:function(){mapOpen=false;subScreen="pause";},save:save});return;}
  if(subScreen==="quests"&&RPG){RPG.questsInput(sv,{back:function(){subScreen="pause";},close:function(){mapOpen=false;subScreen="pause";},save:save});return;}
  if(subScreen==="stars"){starsInput();return;}
  if(subScreen==="chips"){chipsInput();return;}
  if(subScreen==="term"){termInput();return;}
  pauseInput();
}
function drawBigMap(g){var now=performance.now()/1000;if(!terrCv||mapDirty){buildTerr();mapDirty=false;}
  R(g,"#07090e",0,0,256,224);
  var s=mScale();
  g.save();g.beginPath();g.rect(MV.x,MV.y,MV.w,MV.h);g.clip();g.imageSmoothingEnabled=false;
  if(terrStyle!==(eastStyle()?"e":"c")){buildTerr();}
  if(eastStyle()){var k=s*ISOK;g.save();g.translate(MV.x+MV.w/2,MV.y+MV.h/2);g.transform(k*TERR_S,k*TERR_S*0.5,-k*TERR_S,k*TERR_S*0.5,0,0);g.imageSmoothingEnabled=false;g.drawImage(terrCv,-mcx/TERR_S,-mcy/TERR_S);g.restore();}
  else{var tl=mToWorld(MV.x,MV.y);
  g.drawImage(terrCv,0,0,TW,TH,Math.round(MV.x-tl[0]*s),Math.round(MV.y-tl[1]*s),Math.round(W*s),Math.round(HH*s));}
  function mp(x,y){return mToScr(x,y);}
  function vis(p,m){return p[0]>MV.x-m&&p[0]<MV.x+MV.w+m&&p[1]>MV.y-m&&p[1]<MV.y+MV.h+m;}
  // roads
  SECTS.forEach(function(sc){var on=!!sv.roads[sc.id];sc.lines.forEach(function(L){for(var i=1;i<L.length;i++){
    var a=mp(L[i-1][0],L[i-1][1]),b=mp(L[i][0],L[i][1]);if(!vis(a,40)&&!vis(b,40))continue;
    var wdt=s>0.3?2:1;line(g,on?"#27d8f0":"#a08858",a[0],a[1],b[0],b[1]);if(wdt>1){line(g,on?"#9cf2ff":"#b89a66",a[0],a[1]-1,b[0],b[1]-1);}}});});
  // v18: linked zipline network lines + towers
  var zr=zipRange();
  for(var zi=0;zi<sv.zips.length;zi++){
    var za=sv.zips[zi],pa=mp(za.x,za.y);
    for(var zj=zi+1;zj<sv.zips.length;zj++){
      var zb=sv.zips[zj];if(Math.hypot(zb.x-za.x,zb.y-za.y)>zr)continue;
      var pb=mp(zb.x,zb.y);if(!vis(pa,50)&&!vis(pb,50))continue;
      line(g,"#05070b",pa[0],pa[1]+2,pb[0],pb[1]+2);
      line(g,"#00d8ff",pa[0],pa[1]+1,pb[0],pb[1]+1);
      line(g,"#b8ffff",pa[0],pa[1],pb[0],pb[1]);
    }
  }
  sv.zips.forEach(function(z){var q=mp(z.x,z.y);if(!vis(q,6))return;var x=Math.round(q[0]),y=Math.round(q[1]);
    R(g,"#05070b",x-2,y-2,5,5);R(g,"#58f0ff",x-1,y-1,3,3);R(g,"#ffffff",x,y,1,1);});
  // v18: discovered hot springs
  springPts.forEach(function(sp){if(!sv.springs[sp.id])return;var q=mp(sp.x,sp.y);if(!vis(q,6))return;var x=Math.round(q[0]),y=Math.round(q[1]);
    ringP(g,x,y,4,"#05070b",14);ringP(g,x,y,3,"#ffe89a",14);R(g,"#58f0ff",x-1,y-1,3,3);});
  pavers.forEach(function(p){var q=mp(p.x,p.y);if(!vis(q,4))return;var x=Math.round(q[0]),y=Math.round(q[1]);R(g,"#05070b",x-2,y-2,5,5);R(g,sv.roads[p.id]?"#9cf2ff":"#d6b247",x-1,y-1,3,3);});
  cargo.forEach(function(p){if(!sv.scan[p.i])return;var q=mp(p.x,p.y);if(!vis(q,4))return;var x=Math.round(q[0]),y=Math.round(q[1]);
    R(g,"#05070b",x-2,y-2,5,5);R(g,"#ffe048",x-1,y-1,3,3);if(!p.small)R(g,"#fff6b0",x,y,1,1);});
  ladList.forEach(function(L){L.tiles.forEach(function(p){var q=mp(p[0],p[1]);if(vis(q,2))R(g,"#e8d8a0",Math.round(q[0]),Math.round(q[1]),2,2);});});
  // route
  if(sv.route.length){var off=Math.floor(now*6),prev=mp(sam.x,sam.y);
    sv.route.forEach(function(w){var q=mp(w[0],w[1]);dashLine(g,[prev[0],prev[1]+1],[q[0],q[1]+1],"#05070b","#05070b",2,off);dashLine(g,prev,q,"#1d5f66","#d8ffff",2,off);dashLine(g,[prev[0],prev[1]-1],[q[0],q[1]-1],"#1d5f66",ROUTE_COL,2,off);prev=q;});
    sv.route.forEach(function(w,i){var q=mp(w[0],w[1]);if(!vis(q,10))return;var x=Math.round(q[0]),y=Math.round(q[1]);
      diamond(g,x,y,5,"#05070b");diamond(g,x,y,4,i===0?"#ffffff":ROUTE_COL);diamond(g,x,y,2,"#0b3a52");
      FONT.draw(g,String(i+1),x+6,y-10,i===0?"#ffffff":ROUTE_COL,"#05070b");});}
  if(RPG)RPG.drawMapMarkers(g,mp,vis,now,sv);
  // locations + stars when zoomed
  var zoomed=zmI>0;
  function icon(x,y,kind){if(kind==="safe"){for(var k=-4;k<=4;k++){var ww=4-Math.abs(k);R(g,"#05070b",x-ww-1,y+k,ww*2+3,1);}for(var k2=-3;k2<=3;k2++){var w2=3-Math.abs(k2);R(g,"#28d8f0",x-w2,y+k2,w2*2+1,1);}R(g,"#0b3a52",x,y,1,1);}
    else{var c=kind==="prepper"?"#f0f0e8":"#78b4dc";R(g,"#05070b",x-4,y-4,9,9);R(g,c,x-3,y-3,7,7);R(g,"#1c2430",x-1,y-1,3,3);}}
  var locs=[];
  LMK.forEach(function(L){locs.push({id:L.id,x:L.x,y:L.y,kind:L.kind,short:(BLDG_SHORT[L.id]||L.name).toUpperCase(),full:L.name.toUpperCase()});});
  WARPS.forEach(function(w){if(w.category!=="safehouse")return;var nm=w.name.replace("Safehouse: ","").toUpperCase();locs.push({id:w.id,x:w.x,y:w.y,kind:"safe",short:"SH",full:"SH: "+nm});});
  locs.forEach(function(L){var q=mp(L.x,L.y);if(!vis(q,6))return;var x=Math.round(q[0]),y=Math.round(q[1]);icon(x,y,L.kind);
    if(zoomed&&L.kind!=="safe"){var stN=X.starsFor(sv.facLikes[L.id]||0);for(var si=0;si<5;si++){R(g,"#05070b",x-7+si*3,y+6,3,3);R(g,si<stN?"#ffe066":"#2e3846",x-6+si*3,y+7,2,2);}}});
  // delivery destinations (respects sv.pingD package tracker toggle)
  var ds=sv.pingD?deliveryDests():[],ph=((now*3)|0)%2;
  ds.forEach(function(d){var q=mp(d.mx,d.my);if(!vis(q,12))return;var x=Math.round(q[0]),y=Math.round(q[1]),r=ph?8:7;
    for(var k=-r;k<=r;k++){var ww=r-Math.abs(k);R(g,"#05070b",x-ww-1,y+k,1,1);R(g,"#05070b",x+ww+1,y+k,1,1);R(g,DELIV_COL,x-ww,y+k,1,1);R(g,DELIV_COL,x+ww,y+k,1,1);}
    if(d.n>1)FONT.draw(g,"x"+d.n,x+r+2,y+3,"#38f6ff","#05070b");});
  // YOU
  var sp2=mp(sam.x,sam.y),ux=Math.round(sp2[0]),uy=Math.round(sp2[1]),pf=(now*1.6)%1,pr=5+Math.round(pf*7);
  ringP(g,ux,uy,pr+1,"#05070b",40);if(pf<0.8)ringP(g,ux,uy,pr,pf<0.4?"#ff3a3a":"#ff9a4a",40);
  ringP(g,ux,uy,5,"#05070b",28);ringP(g,ux,uy,4,"#ffffff",28);
  R(g,"#ff3a3a",ux-8,uy,5,1);R(g,"#ff3a3a",ux+4,uy,5,1);R(g,"#ff3a3a",ux,uy-5,1,3);R(g,"#ff3a3a",ux,uy+3,1,3);
  R(g,"#ffffff",ux,uy,1,1);
  // labels
  var placed=[];
  function overlaps(b){for(var i=0;i<placed.length;i++){var o=placed[i];if(b.x<o.x+o.w&&b.x+b.w>o.x&&b.y<o.y+o.h&&b.y+b.h>o.y)return true;}return false;}
  placed.push({x:ux-10,y:uy-7,w:20,h:14});
  var yl=uy-12;if(yl<MV.y+1)yl=uy+6;var xl=ux+11;if(xl+20>MV.x+MV.w)xl=ux-31;
  R(g,"#05070b",xl-2,yl-2,22,11);R(g,"#ff3a3a",xl-1,yl-1,20,9);FONT.draw(g,"YOU",xl+1,yl,"#ffffff","#ff3a3a");placed.push({x:xl-2,y:yl-2,w:22,h:11});
  locs.forEach(function(L){var q=mp(L.x,L.y);if(!vis(q,4))return;var x=Math.round(q[0]),y=Math.round(q[1]);
    var txt=zoomed?L.full:L.short,w=txt.length*6+2,h=9;
    var cands=[[x+6,y-4],[x-6-w,y-4],[x-Math.round(w/2),y-6-h],[x-Math.round(w/2),y+10],[x+6,y-4-h],[x+6,y+5],[x-6-w,y-4-h],[x-6-w,y+5]];
    for(var c=0;c<cands.length;c++){var b={x:cands[c][0],y:cands[c][1],w:w,h:h};
      if(b.x<1||b.x+b.w>255||b.y<MV.y+1||b.y+b.h>MV.y+MV.h-1)continue;
      if(overlaps(b))continue;
      placed.push(b);R(g,"rgba(5,7,11,0.75)",b.x,b.y,b.w,b.h);
      FONT.draw(g,txt,b.x+1,b.y+1,L.kind==="safe"?"#7fe8f8":L.kind==="prepper"?"#f0f0e8":"#a8d4f4","#05070b");return;}});
  g.restore();
  // top bar
  R(g,"#0b0f16",0,0,256,13);R(g,"#2a3a4c",0,13,256,1);
  TB.forEach(function(b){pmBtn(g,b[4],b[0],b[1],b[2],b[3],"plain");});
  FONT.draw(g,ZOOMS[zmI]+"X",68,4,"#9cf2ff","#05070b");
  var title=plotMode?"PLOT: TAP MAP":"MAP";FONT.draw(g,title,92,4,plotMode?"#ffb45a":"#9cf2ff","#05070b");
  if(window.MAPSTYLE)MAPSTYLE.pill(g,STYLE_TB);
  if(sv.route.length){var rl=sv.route.length+"PT "+routeMeters()+"M";FONT.draw(g,rl,256-4-rl.length*6,4,"#7ff6ea","#05070b");}
  else if(sv.carry.length||sv.ord){var dl="DELIV x"+(sv.carry.length+(sv.ord?1:0));FONT.draw(g,dl,256-4-dl.length*6,4,"#38f6ff","#05070b");}
  // bottom bar
  R(g,"#0b0f16",0,206,256,18);R(g,"#2a3a4c",0,206,256,1);
  BB.forEach(function(b,j){var en=(j===2||j===3)?sv.route.length>0:true;pmBtn(g,b[4],b[0],b[1],b[2],b[3],j===1?"plot":"plain",j===1&&plotMode,en);});
}
function drawMap(g){
  if(subScreen==="map"){drawBigMap(g);return;}
  if(subScreen==="room"){drawRoom(g);return;}
  if(subScreen==="rpg"&&RPG){RPG.drawRpgScreen(g,sv,pmBtn);return;}
  if(subScreen==="quests"&&RPG){RPG.drawQuestsScreen(g,sv,pmBtn);return;}
  if(subScreen==="stars"){drawStars(g);return;}
  if(subScreen==="chips"){drawChips(g);return;}
  if(subScreen==="term"){drawTerm(g);return;}
  drawPause(g);
}

})();
