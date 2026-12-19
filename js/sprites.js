/* Procedural 16-bit pixel art. All canvases are prebuilt once; drawn nearest-neighbour. Original character designs. */
(function(){
'use strict';
var P={K:"#07090e",k:"#10141c",d:"#1b212c",D:"#262e3b",s:"#3a4455",S:"#566273",L:"#7b8797",w:"#aab5c2",W:"#d3dbe3",
 m:"#2c3622",n:"#3f4e2c",o:"#5d6d3b",O:"#7d8c4f",c:"#27b4e0",C:"#9cf2ff",b:"#17607c",B:"#0d3a52",
 r:"#9a3f2c",R:"#c75a3a",g:"#d6b247",G:"#86691f",f:"#c7a07c",F:"#8e6a4c",h:"#2b1f18",p:"#4e2c46",P:"#7a4670",y:"#d9c23c",u:"#4a4030",t:"#6a5a44",e:"#6a4630",E:"#92653f",q:"#e08a3a",Q:"#ffc070"};
var S=window.SPR={P:P};
function cv(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;var g=c.getContext("2d");g.imageSmoothingEnabled=false;return [c,g];}
function col(k){return P[k]||k;}
function R(g,k,x,y,w,h){g.fillStyle=col(k);g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function Px(g,k,x,y){g.fillStyle=col(k);g.fillRect(x|0,y|0,1,1);}
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function art(rows,map,w){
  w=w||rows.reduce(function(a,r){return Math.max(a,r.length);},0);var o=cv(w,rows.length),g=o[1];
  rows.forEach(function(r,y){for(var x=0;x<r.length;x++){var ch=r[x];if(ch!=="."){var k=(map&&map[ch])||P[ch];if(k)Px(g,k,x,y);}}});
  return o[0];
}
function scaleC(c,k){var o=cv(c.width*k,c.height*k);o[1].drawImage(c,0,0,c.width*k,c.height*k);return o[0];}
function flipV(c){var o=cv(c.width,c.height);o[1].translate(0,c.height);o[1].scale(1,-1);o[1].drawImage(c,0,0);return o[0];}
function copy(c){var o=cv(c.width,c.height);o[1].drawImage(c,0,0);return o[0];}
function recolor(c,map){
  var o=cv(c.width,c.height),g=o[1];g.drawImage(c,0,0);var id=g.getImageData(0,0,c.width,c.height),d=id.data;
  var m={};for(var k in map){var h=col(k);m[parseInt(h.slice(1),16)]=col(map[k]);}
  for(var i=0;i<d.length;i+=4){if(!d[i+3])continue;var v=(d[i]<<16)|(d[i+1]<<8)|d[i+2];if(m[v]!==undefined){var n=parseInt(m[v].slice(1),16);d[i]=n>>16;d[i+1]=(n>>8)&255;d[i+2]=n&255;}}
  g.putImageData(id,0,0);return o[0];
}
function tint(c,fill,edge){
  var o=cv(c.width,c.height),g=o[1],sg=c.getContext("2d"),d=sg.getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height;
  function a(x,y){return x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3];}
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){if(!a(x,y))continue;var e=!a(x-1,y)||!a(x+1,y)||!a(x,y-1)||!a(x,y+1);Px(g,e?edge:fill,x,y);}
  return o[0];
}
function outline(c,k){
  var g=c.getContext("2d"),w=c.width,h=c.height,id=g.getImageData(0,0,w,h),d=id.data;
  function a(x,y){return x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3];}
  var list=[];for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(a(x,y)&&(!a(x-1,y)||!a(x+1,y)||!a(x,y-1)||!a(x,y+1)))list.push([x,y]);
  list.forEach(function(p){Px(g,k,p[0],p[1]);});
}
function disc(g,k,cx,cy,r){for(var y=-r;y<=r;y++)for(var x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*0.6)Px(g,k,cx+x,cy+y);}
function ell(g,k,cx,cy,rx,ry){for(var y=-ry;y<=ry;y++)for(var x=-rx;x<=rx;x++)if((x*x)/(rx*rx)+(y*y)/(ry*ry)<=1)Px(g,k,cx+x,cy+y);}
function poly(g,k,pts){
  var minY=1e9,maxY=-1e9;pts.forEach(function(p){minY=Math.min(minY,p[1]);maxY=Math.max(maxY,p[1]);});
  g.fillStyle=col(k);
  for(var y=Math.floor(minY);y<=Math.ceil(maxY);y++){
    var xs=[],yy=y+0.5;
    for(var i=0;i<pts.length;i++){var a=pts[i],b=pts[(i+1)%pts.length];
      if((a[1]<=yy&&b[1]>yy)||(b[1]<=yy&&a[1]>yy)){xs.push(a[0]+(yy-a[1])*(b[0]-a[0])/(b[1]-a[1]));}}
    xs.sort(function(p,q){return p-q;});
    for(var j=0;j+1<xs.length;j+=2){var x0=Math.round(xs[j]),x1=Math.round(xs[j+1]);if(x1>x0)g.fillRect(x0,y,x1-x0,1);}
  }
}
function line(g,k,x0,y0,x1,y1){
  x0|=0;y0|=0;x1|=0;y1|=0;var dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;
  for(var n=0;n<400;n++){Px(g,k,x0,y0);if(x0===x1&&y0===y1)break;var e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}
}
/* isometric box: O = back vertex of the TOP face */
function isoBox(g,ox,oy,u,v,h,top,l,r,edge){
  var T0=[ox,oy],T1=[ox+u,oy+u/2],T2=[ox+u-v,oy+(u+v)/2],T3=[ox-v,oy+v/2];
  poly(g,l,[T3,T2,[T2[0],T2[1]+h],[T3[0],T3[1]+h]]);
  poly(g,r,[T2,T1,[T1[0],T1[1]+h],[T2[0],T2[1]+h]]);
  poly(g,top,[T0,T1,T2,T3]);
  if(edge){
    line(g,edge,T0[0],T0[1],T1[0],T1[1]);line(g,edge,T1[0],T1[1],T2[0],T2[1]);line(g,edge,T2[0],T2[1],T3[0],T3[1]);line(g,edge,T3[0],T3[1],T0[0],T0[1]);
    line(g,edge,T2[0],T2[1],T2[0],T2[1]+h);line(g,edge,T3[0],T3[1],T3[0],T3[1]+h);line(g,edge,T1[0],T1[1],T1[0],T1[1]+h);
    line(g,edge,T3[0],T3[1]+h,T2[0],T2[1]+h);line(g,edge,T2[0],T2[1]+h,T1[0],T1[1]+h);
  }
  return {T0:T0,T1:T1,T2:T2,T3:T3};
}
S.helpers={cv:cv,R:R,Px:Px,art:art,scaleC:scaleC,disc:disc,ell:ell,poly:poly,line:line,isoBox:isoBox,rng:rng,tint:tint,recolor:recolor,flipV:flipV,copy:copy};

/* ---------- terrain tiles (32x16 diamonds, with optional raised block) ---------- */
function block(h,top,left,right,ol){
  var o=cv(32,16+h),c=o[0],g=o[1];
  for(var y=0;y<16+h;y++)for(var x=0;x<32;x++){
    var k=null;
    if(Math.abs(x+0.5-16)/16+Math.abs(y+0.5-8)/8<=1)k=top(x,y);
    else if(h>0){var xe=x+0.5,ey=xe<16?8+xe/2:8+(32-xe)/2,rel=y+0.5-ey;if(rel>0&&rel<=h)k=(xe<16?left:right)(x,y,rel);}
    if(k)Px(g,k,x,y);
  }
  if(ol)outline(c,"K");
  return c;
}
function noiseGrid(seed){var r=rng(seed),m=[];for(var i=0;i<32*40;i++)m.push(r());return function(x,y){return m[y*32+x];};}
function grassTop(seed){var n=noiseGrid(seed),B=[[0,2],[3,1]];return function(x,y){
  var v=n(x,y)*0.7+n(x>>1,y>>1)*0.3+((16-x)*0.012+(8-y)*0.02)+(B[y&1][x&1]*0.07-0.1);
  if(v<0.24)return "m";if(v<0.55)return "n";if(v<0.82)return "o";if(v<0.96)return "O";return "L";};}
function rockTop(seed,pal){pal=pal||["d","D","s","S"];var n=noiseGrid(seed),B=[[0,2],[3,1]];return function(x,y){
  var v=n(x,y)*0.65+n(x>>1,y>>1)*0.35+((16-x)*0.015+(8-y)*0.025)+(B[y&1][x&1]*0.07-0.1);
  if(((x*3+y*5+seed)%19)===0&&v>0.38)return "k";
  if(v<0.25)return pal[0];if(v<0.58)return pal[1];if(v<0.85)return pal[2];return pal[3];};}
function waterTop(f){var n=noiseGrid(77),B=[[0,2],[3,1]];return function(x,y){
  var w=Math.sin((x+f*6)*0.48+y*0.85)+(B[y&1][x&1]*0.12-0.18);
  if(w>0.88)return "C";if(w>0.45)return "c";if(w<-0.55)return "B";return "b";};}
function tarTop(f){var n=noiseGrid(91);return function(x,y){
  var k="k";var v=n(x,y);if(v>0.9)k="K";if(v<0.06)k="d";
  var dx=x-(10+f*9),dy=y-(6+f*2);if(dx*dx/20+dy*dy/6<1)k=((x+y)&1)?"D":"d";
  if(v>0.992)k="P";return k;};}
function caveTop(){var n=noiseGrid(33);return function(x,y){var v=n(x,y);return v<0.2?"k":v>0.85?"D":"d";};}
function pathTop(){var n=noiseGrid(55);return function(x,y){var v=n(x,y);return v<0.18?"F":v>0.9?"s":"u";};}
function cliffTop(seed){var n=noiseGrid(seed);return function(x,y){
  var v=n(x,y),lf=Math.sin(x*0.5+seed)+Math.sin(y*1.1);var k="S";if(v<0.2)k="s";else if(v>0.86)k="L";
  if(lf>0.7&&((x+y)&1)===0)k="o";if(lf>1.4)k="n";return k;};}
function cliffFace(base,line,seed){var n=noiseGrid(seed);return function(x,y,rel){
  var v=n(x,y%40),k=base;if(rel<1.2)return "k";
  if(Math.floor(rel)%7===0)k=line;else if(v>0.9)k="S";else if(v<0.1)k="D";
  if((x%9===3)&&v>0.5)k="k";
  return k;};}
S.grass=[1,2,3].map(function(s){return block(0,grassTop(s*13));});
S.rock=[1,2].map(function(s){return block(0,rockTop(s*7));});
S.water=[0,1,2].map(function(f){return block(0,waterTop(f));});
S.tar=[0,1].map(function(f){return block(0,tarTop(f));});
S.cavefloor=block(0,caveTop());
S.path=block(0,pathTop());
S.cliff=block(16,cliffTop(5),cliffFace("s","D",3),cliffFace("D","d",4),true);
S.cliffTall=block(30,cliffTop(8),cliffFace("s","D",6),cliffFace("D","d",7),true);
(function(){var o=cv(32,16),g=o[1];
  for(var y=0;y<16;y++)for(var x=0;x<32;x++){var e=Math.abs(x+0.5-16)/16+Math.abs(y+0.5-8)/8;if(e<=1&&e>0.8&&((x+y)&1)===0)Px(g,"c",x,y);}
  S.pingTile=o[0];
  var p=cv(32,16);ell(p[1],"S",16,8,9,3);ell(p[1],"s",16,8,7,2);for(var i=0;i<6;i++)Px(p[1],"L",11+i*2,7+(i&1));S.puddle=p[0];
  var q=cv(32,16);ell(q[1],"S",16,8,11,4);ell(q[1],"s",16,8,9,3);S.puddle2=q[0];
})();
/* cave overhang for gameplay (64x56) */
(function(){var o=cv(64,56),g=o[1],n=rng(21);
  for(var y=0;y<56;y++)for(var x=0;x<64;x++){
    var dx=(x-32)/31,dy=(y-40)/38;if(dx*dx+dy*dy>1||y>52)continue;
    var v=n(),k=v<0.2?"D":v>0.88?"S":"s";if(y<18&&((x+y)&1)===0)k="S";if(x<14)k=v<0.3?"d":"D";if(x>46&&v<0.7)k="d";
    if(y<12&&v>0.8)k="o";Px(g,k,x,y);}
  var ax=32,ay=52;
  for(var y2=20;y2<=52;y2++)for(var x2=16;x2<=48;x2++){var ex=(x2-ax)/14,ey=(y2-ay)/32;if(ex*ex+ey*ey<=1)Px(g,y2>40&&((x2+y2)&1)?"d":"k",x2,y2);}
  for(var i=0;i<6;i++){Px(g,"b",24+i*3,46+((i*5)&3));}
  outline(o[0],"K");S.cave=o[0];})();

/* ---------- crates & vehicles ---------- */
function crate(u,v,h){
  var w=u+v+2,hh=(u+v)/2+h+2,o=cv(w,hh),g=o[1],b=isoBox(g,v+1,1,u,v,h,"S","s","D","K");
  var mx=(b.T0[0]+b.T2[0])/2,my=(b.T0[1]+b.T2[1])/2;
  line(g,"c",b.T3[0]+1,b.T3[1]+1,b.T2[0]-1,b.T2[1]+1);line(g,"C",b.T3[0]+1,b.T3[1]+2,b.T2[0]-1,b.T2[1]+2);
  line(g,"c",b.T3[0]+1,b.T3[1]+h-2,b.T2[0]-1,b.T2[1]+h-2);
  line(g,"b",b.T2[0]+1,b.T2[1]+h-2,b.T1[0]-1,b.T1[1]+h-2);
  Px(g,"C",mx,my);Px(g,"c",mx+1,my);
  return o[0];
}
S.crate=crate(10,10,9);S.crateMini=crate(6,6,5);
S.crateGlow=tint(S.crate,"#0d3a52","#9cf2ff");
function trikeSide(){
  var o=cv(46,32),g=o[1];
  disc(g,"K",8,24,6);disc(g,"d",8,24,4);disc(g,"S",8,24,1);
  disc(g,"K",36,25,5);disc(g,"d",36,25,3);disc(g,"S",36,25,1);disc(g,"K",41,26,4);disc(g,"d",41,26,2);
  R(g,"K",9,17,30,6);R(g,"s",10,18,28,4);R(g,"c",12,20,10,1);
  R(g,"K",26,10,2,9);R(g,"S",27,10,1,9);R(g,"K",24,8,8,3);R(g,"L",25,9,6,1);
  R(g,"K",10,11,14,7);R(g,"D",11,12,12,5);R(g,"c",12,13,10,1);
  R(g,"K",1,8,10,10);R(g,"S",2,9,8,8);R(g,"c",2,12,8,1);R(g,"K",1,3,10,6);R(g,"s",2,4,8,4);R(g,"c",2,6,8,1);
  return o[0];
}
S.trike=trikeSide();
function tiny(rows){return art(rows);}
S.podAmber=null;
S.pod=tiny(["..KKKK..",".KWWWWK.","KWWccWWK","KWWccWWK","KWWWWWWK",".KWsswK.","..KKKK.."]);

/* ---------- people (original porter-world designs) ---------- */
var SAM=["....KKKKKK......","...KhhhhhhK.....","..KhhhhhhhhK....","..KhhffffhhK....","..KhffKffKfK....","..KhffffffFK....","...KhFFFFFK.....","....KKFFKK......","..KKsssssssKKCK.",".KSsddddddsSKcCK",".KsKddcddddKsKKK",".KfKddddddddKfK.","..KKsdddddsKKK..","...KsddddddsK...","...KsssddsssK...","...KsddKKddsK...","...KKddddddKK...","....KKKKKKKK...."];
function legs(g,f,leg,boot,w){
  var lo=[0,-1,0,1][f],ro=[0,1,0,-1][f];
  [[3+lo,0],[8+ro,0]].forEach(function(p){R(g,"K",p[0],18,5,7);R(g,leg,p[0]+1,18,3,6);R(g,"K",p[0]-1,24,7,2);R(g,boot,p[0],24,5,1);});
}
S.sam=[0,1,2,3].map(function(f){var o=cv(16,26),g=o[1];g.drawImage(art(SAM),0,0);legs(g,f,"d","D");
  /* v20 16-bit SNES detail pass for all chapters: Odradek arm, BB pod glow, shoulder highlights, cyan cufflinks */
  R(g,"K",0,2,4,4);R(g,"L",1,3,2,2);Px(g,"C",2,3);Px(g,"S",3,5);
  R(g,"s",3,9,3,2);Px(g,"w",4,9); /* NW shoulder bevel */
  R(g,"K",6,12,4,3);R(g,"q",7,13,2,1);Px(g,"Q",7,13); /* warm BB pod */
  Px(g,"C",12,14);Px(g,"c",12,15); /* cyan cufflinks */
  return o[0];});
var CRW=["....KKKKKK......","...KhhhhhhK.....","..KhhhhhhhhK....","..KhffffffhK....","..KfKffffKfK....","..KffffffffK....","..KFfFffFfFK....","...KFFrrFFK.....","..KKmKFFKmKK....",".KmmyyyyyymmK...",".KmmyKmmKymmK...",".KfKmmyymmKfK...","..KKmmyymmKK....","..KmmmmmmmmK....","..KmmyyyymmK....","..KKmmmmmmKK....","...KKKKKKKK....."]; /* Igor: unmasked, bare face, dark hair + stubble, CDT uniform */
S.igor=[0,1,2,3].map(function(f){var o=cv(16,26),g=o[1];g.drawImage(art(CRW),0,0);legs(g,f,"m","D");return o[0];});
S.crew=S.igor.map(function(c){return recolor(c,{m:"#2d3d45",y:"#c0662b",D:"#1b212c"});});
(function(){ /* Fragile (original design): spiked black jacket, angular wing umbrella; faces LEFT */
  function umbrella(g){
    var T=[1,46],H=[34,16],A=[62,1],B=[60,29],F=[25,31];
    H_.poly(g,"k",[T,H,F]);                           /* long black tail panel sloping down-left */
    H_.poly(g,"s",[H,F,B]);                           /* dark slate lower wing panel */
    H_.poly(g,"D",[[H[0]-2,H[1]+2],[F[0]+2,F[1]-1],[B[0]-8,B[1]-4]]);
    /* translucent pale inner panel (checker keeps the sky visible through it) */
    H_.poly(g,"w",[H,A,B]);
    for(var y=0;y<34;y++)for(var x=28;x<64;x++){ if(((x+y)&1)&&insideTri(x+0.5,y+0.5,[H[0]+1,H[1]],[A[0]-1,A[1]+1],[B[0]-1,B[1]-1])){g.clearRect(x,y,1,1);} }
    /* cyan EXPRESS accent band across the pale panel */
    H_.line(g,"c",40,14,57,23);H_.line(g,"c",40,15,57,24);H_.line(g,"C",44,15,52,19);H_.line(g,"b",40,16,57,25);
    /* panel folds + outlines */
    H_.line(g,"K",T[0],T[1],H[0],H[1]);H_.line(g,"K",H[0],H[1],A[0],A[1]);H_.line(g,"K",A[0],A[1],B[0],B[1]);H_.line(g,"K",B[0],B[1],F[0],F[1]);H_.line(g,"K",F[0],F[1],T[0],T[1]);
    H_.line(g,"S",H[0],H[1],F[0],F[1]);H_.line(g,"S",H[0],H[1],B[0],B[1]);
    /* thin metallic struts poking past panel edges */
    H_.line(g,"L",T[0],T[1],0,49);H_.line(g,"L",A[0],A[1],63,0);H_.line(g,"L",B[0],B[1],63,32);H_.line(g,"L",F[0],F[1],22,34);H_.line(g,"L",H[0],H[1],38,9);
    Px(g,"W",0,49);Px(g,"W",63,0);Px(g,"W",63,32);Px(g,"W",38,9);
    /* slender dark handle running over the shoulder to her hand */
    H_.line(g,"K",H[0],H[1],43,45);H_.line(g,"K",H[0]+1,H[1],44,45);H_.line(g,"S",H[0]+1,H[1]+4,43,40);
  }
  function insideTri(px,py,a,b,c){function s(p1,p2,p3){return (px-p3[0])*(p1[1]-p3[1])-(p1[0]-p3[0])*(py-p3[1]);}
    var d1=s(a,b,[0,0]);d1=(px-b[0])*(a[1]-b[1])-(a[0]-b[0])*(py-b[1]);var d2=(px-c[0])*(b[1]-c[1])-(b[0]-c[0])*(py-c[1]);var d3=(px-a[0])*(c[1]-a[1])-(c[0]-a[0])*(py-a[1]);
    var neg=(d1<0)||(d2<0)||(d3<0),pos=(d1>0)||(d2>0)||(d3>0);return !(neg&&pos);}
  var H_=S.helpers;
  function spike(g,x,y,dx,dy){H_.poly(g,"S",[[x-1,y-dy*0],[x+1,y],[x+dx,y+dy]]);Px(g,"W",x+dx,y+dy);}
  function body(g,f){
    var cx=24;
    /* hair: short swept-back brown, facing left */
    R(g,"K",cx-7,12,13,3);R(g,"K",cx-8,14,3,8);R(g,"e",cx-6,13,11,3);R(g,"E",cx-6,13,6,1);R(g,"e",cx-7,15,3,6);R(g,"E",cx-4,14,4,1);R(g,"e",cx+2,15,4,6);R(g,"K",cx+6,14,1,8);
    /* face */
    R(g,"K",cx-5,16,10,9);R(g,"f",cx-4,16,8,8);R(g,"F",cx+2,16,2,8);R(g,"K",cx-3,18,2,2);R(g,"K",cx+0,18,2,2);R(g,"W",cx-3,18,1,1);R(g,"r",cx-3,22,3,1);R(g,"K",cx-5,24,10,1);
    /* neck + jacket collar */
    R(g,"F",cx-2,25,5,2);
    /* jacket torso (glossy black / charcoal) */
    R(g,"K",cx-7,26,15,12);R(g,"d",cx-6,27,13,10);R(g,"D",cx-6,27,2,10);R(g,"S",cx-6,28,1,3);R(g,"D",cx-1,27,1,10);R(g,"K",cx-1,26,1,12);
    R(g,"S",cx+2,29,2,1);R(g,"S",cx-4,33,1,1);
    R(g,"b",cx+5,27,1,10);R(g,"c",cx+5,29,1,2);R(g,"c",cx+5,34,1,2);          /* blue side stripe */
    R(g,"K",cx-7,36,15,1);R(g,"s",cx-6,36,13,1);R(g,"S",cx,36,2,1);
    /* shoulders + upper arms */
    R(g,"K",cx-11,26,5,12);R(g,"d",cx-10,27,3,10);R(g,"D",cx-10,27,1,9);
    R(g,"K",cx+7,26,5,12);R(g,"d",cx+8,27,3,10);R(g,"b",cx+10,28,1,8);
    R(g,"f",cx-10,37,3,2);R(g,"f",cx+8,37,3,2);
    /* crisp spikes bristling across both shoulders and upper arms */
    [[cx-9,26,-2,-5],[cx-6,26,-1,-6],[cx-3,26,0,-3]].forEach(function(s){spike(g,s[0],s[1],s[2],s[3]);});
    [[cx+9,26,2,-5],[cx+6,26,1,-6],[cx+4,26,0,-3]].forEach(function(s){spike(g,s[0],s[1],s[2],s[3]);});
    spike(g,cx-11,29,-3,0);spike(g,cx-11,33,-3,1);spike(g,cx+12,29,3,0);spike(g,cx+12,33,3,1);
    /* orange cryptobiote canister on the hip */
    R(g,"K",cx+4,36,5,8);R(g,"q",cx+5,37,3,6);R(g,"Q",cx+5,37,1,6);R(g,"d",cx+5,36,3,1);R(g,"K",cx+5,43,3,1);
    /* legs */
    var lo=[0,-1,0,1][f],ro=[0,1,0,-1][f];
    [[cx-6+lo,0],[cx+0+ro,0]].forEach(function(p){R(g,"K",p[0],38,7,8);R(g,"d",p[0]+1,38,5,6);R(g,"D",p[0]+1,38,1,6);R(g,"K",p[0]-1,44,8,3);R(g,"S",p[0]+1,45,3,1);});
  }
  S.courier=[0,1,2,3].map(function(f){var o=cv(64,56),g=o[1];umbrella(g);g.save();g.translate(10,8);body(g,f);g.restore();return o[0];});
  S.fragile=S.courier;
})();
(function(){ /* masked raider: gold skull mask, dark hood cloak */
  var rows=["......KKKK......",".....KddddK.....","....KddDDddK....","...KdKggggggKdK.","...KdKgKggKgKdK.","...KdKgKggKgKdK.","...KdKggGGggKdK.","...KdKgGKKGgKdK.","....KdKgGGgKdK..","....KddKKKKddK.."];
  var o=cv(20,34),g=o[1];g.drawImage(art(rows),2,0);
  for(var r=10;r<33;r++){
    var wd=Math.min(9,5+Math.floor((r-10)*0.3)),x0=10-wd,w=wd*2;
    R(g,"K",x0-1,r,w+2,1);R(g,"d",x0,r,w,1);
    for(var x=x0;x<x0+w;x++)if(((x+r)&3)===0)Px(g,"D",x,r);
    if(r>28)for(var x2=x0;x2<x0+w;x2+=2)Px(g,"K",x2,r);
  }
  R(g,"G",8,12,4,1);R(g,"g",9,13,2,1);R(g,"b",5,20,1,6);R(g,"b",14,20,1,6);Px(g,"c",5,22);Px(g,"c",14,22);
  S.raider=o[0];
})();
var BT=["........KKKK........",".......KddddK.......","......KdDddddK......","......KddddddK......","......KdbddbdK......","......KddddddK......",".......KKddKK.......","..KK..KddddddK..KK..",".KddKKddDddddKKddK..",".KdddddddddddddddK..","KddKKdddDdddddKKddK.","KdK..KdddddddK..KdK.","KdK..KddddddddK.KdK.","KdK...KdddddK...KdK.","KdK....KddddK...KdK.","K.K....KddDdK...K.K.",".K......KdddK....K..","........KddddK......","........KdDddK......",".......KdddddK......",".......KdK.KdK......",".......K...K.K......"];
S.bt=[art(BT),art(BT.map(function(r,i){return i>=19?r.replace(/K\.K/,"KdK"):r;}))];
S.btCyan=S.bt.map(function(c){return tint(c,"#0d3a52","#28b8e0");});
S.btBig=scaleC(tint(S.bt[0],"#10141c","#1c6e8c"),4);
(function(){var q=cv(22,24),g=q[1];R(g,"K",1,1,20,22);R(g,"d",2,2,18,20);var c=copy(S.btBig);S.btBigEyes=c;})();

S.podAmber=recolor(S.pod,{W:"#e8a840",c:"#ffd070",s:"#8a5a20"});
/* portraits 32x32 */
function portrait(bg,fn){var o=cv(32,32),g=o[1];R(g,bg,0,0,32,32);fn(g);for(var i=0;i<32;i++)if(i%2===0){Px(g,"K",i,0);}return o[0];}
var H_p=S.helpers;
S.portraits={
 SAM:portrait("#1a2a38",function(g){R(g,"K",5,24,22,8);R(g,"s",6,25,20,7);R(g,"d",10,25,12,7);R(g,"K",8,4,16,4);R(g,"h",8,5,16,8);R(g,"f",9,10,14,12);R(g,"F",9,18,14,6);R(g,"K",12,14,3,2);R(g,"K",18,14,3,2);R(g,"h",10,9,12,2);R(g,"K",14,20,5,1);R(g,"C",25,22,3,2);R(g,"c",24,23,4,3);R(g,"K",8,4,1,18);R(g,"K",23,4,1,18);}),
 FRAGILE:portrait("#2a1c2e",function(g){H_p.poly(g,"k",[[14,0],[31,0],[31,12],[22,5]]);H_p.poly(g,"s",[[18,2],[31,2],[31,10]]);R(g,"c",24,5,6,1);R(g,"K",7,9,18,16);R(g,"e",7,10,18,6);R(g,"E",9,10,8,2);R(g,"e",7,16,3,6);R(g,"f",10,12,12,12);R(g,"K",12,16,3,2);R(g,"K",18,16,3,2);R(g,"r",13,21,5,1);R(g,"d",3,25,26,7);R(g,"D",5,26,2,6);R(g,"b",25,26,1,6);R(g,"K",3,24,26,1);[[5,25],[9,24],[23,24],[27,25]].forEach(function(p){H_p.poly(g,"S",[[p[0]-1,p[1]+1],[p[0]+1,p[1]+1],[p[0],p[1]-4]]);});}),
 IGOR:portrait("#1f2a22",function(g){R(g,"K",7,3,18,22);R(g,"h",8,4,16,6);R(g,"f",9,8,14,14);R(g,"h",8,8,2,6);R(g,"h",22,8,2,6);R(g,"h",11,11,5,1);R(g,"h",17,11,5,1);R(g,"K",12,13,3,2);R(g,"K",18,13,3,2);R(g,"F",15,15,2,3);for(var sx=10;sx<22;sx++)for(var sy=18;sy<22;sy++)if((sx+sy)&1)Px(g,"F",sx,sy);R(g,"r",14,19,5,1);R(g,"f",13,22,6,3);R(g,"m",4,25,24,7);R(g,"y",4,25,24,1);R(g,"y",9,27,2,5);R(g,"y",21,27,2,5);R(g,"c",24,28,2,2);}),
 HIGGS:portrait("#2e2410",function(g){R(g,"K",3,2,26,30);R(g,"d",5,4,22,28);R(g,"D",8,5,3,27);R(g,"g",9,8,14,15);R(g,"G",9,20,14,3);R(g,"K",11,12,4,5);R(g,"K",17,12,4,5);R(g,"K",15,18,2,3);for(var i=0;i<5;i++)R(g,"K",11+i*2,22,1,2);R(g,"b",6,26,1,6);R(g,"b",25,26,1,6);}),
 "":null
};
/* backgrounds */
var BAY=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function bay(x,y){return (BAY[y&3][x&3]+0.5)/16;}
S.bay=bay;
(function(){
  var cols=["#161b24","#1f2630","#2a313c","#363f4b","#4a5461","#5f6a77","#78838f"];
  var o=cv(256,224),g=o[1];
  for(var y=0;y<224;y++)for(var x=0;x<256;x++){
    var f=Math.min(1,y/150)*(cols.length-1),i=Math.floor(f),fr=f-i;
    var n=Math.sin(x*0.04+y*0.11)*0.12+Math.sin(x*0.013-y*0.07)*0.1;
    var idx=(fr+n>bay(x,y))?Math.min(cols.length-1,i+1):i;Px(g,cols[Math.max(0,idx)],x,y);}
  S.sky=o[0];
  var rb=cv(256,112),rg=rb[1],rc=["#8a3a30","#b8793a","#b8a84a","#5d7d4a","#2f7f9a","#5a4a8a"];
  for(var y2=0;y2<112;y2++)for(var x2=0;x2<256;x2++){
    var d=Math.hypot(x2-128,y2+40),b=Math.floor((152-d)/5);
    if(b>=0&&b<6&&bay(x2,y2)<0.72)Px(rg,rc[b],x2,y2);}
  S.rainbow=rb[0];
  var gr=cv(256,90),gg=gr[1],n=rng(9);
  for(var y3=0;y3<90;y3++)for(var x3=0;x3<256;x3++){var v=n(),k=y3<3?"o":"n";if(v<0.14)k="m";else if(v>0.93)k="o";if(y3<2&&((x3+y3)&1))k="O";if(y3>60&&v<0.4)k="m";Px(gg,k,x3,y3);}
  for(var i2=0;i2<9;i2++){var px=(i2*37+11)%240,py=14+((i2*53)%60);ell(gg,"D",px,py,6,2);ell(gg,"s",px,py-1,5,1);}
  for(var i3=0;i3<7;i3++){var qx=(i3*41+20)%230,qy=10+((i3*29)%70);ell(gg,"S",qx,qy,8,2);ell(gg,"L",qx-2,qy-1,3,1);}
  S.ground=gr[0];
  var vg=cv(256,224),vv=vg[1];
  for(var y4=0;y4<224;y4++)for(var x4=0;x4<256;x4++){var e=Math.pow((x4-128)/128,2)+Math.pow((y4-112)/112,2);if(e>0.55&&bay(x4,y4)<(e-0.55)*1.1)Px(vv,"K",x4,y4);}
  S.vig=vg[0];
  var fl=[];
  for(var L=1;L<=4;L++){var f2=cv(256,224),fg=f2[1];for(var y5=0;y5<224;y5++)for(var x5=0;x5<256;x5++)if(bay(x5,y5)<L/4)Px(fg,"K",x5,y5);fl.push(f2[0]);}
  S.fade=fl;
  var vd=cv(256,224);vd[1].fillStyle="#0a0d13";vd[1].fillRect(0,0,256,224);S.voidbg=vd[0];
})();
/* iso truck for gameplay + side-view truck for cutscenes */
(function(){
  var o=cv(76,56),g=o[1];
  var b=isoBox(g,16,14,34,16,16,"W","w","L","K");
  line(g,"c",b.T3[0]+1,b.T3[1]+4,b.T2[0]-1,b.T2[1]+4);line(g,"c",b.T2[0]+1,b.T2[1]+5,b.T1[0]-1,b.T1[1]+5);line(g,"b",b.T2[0]+1,b.T2[1]+6,b.T1[0]-1,b.T1[1]+6);
  for(var i=0;i<4;i++)Px(g,"r",b.T2[0]+6+i*5,b.T2[1]+12-i*2);
  var c2=isoBox(g,50,22,12,16,13,"w","L","S","K");
  poly(g,"b",[[c2.T2[0]+2,c2.T2[1]+2],[c2.T1[0]-1,c2.T1[1]+2],[c2.T1[0]-1,c2.T1[1]+7],[c2.T2[0]+2,c2.T2[1]+7]]);
  [[20,43],[34,50],[58,45]].forEach(function(p){disc(g,"K",p[0],p[1],4);disc(g,"d",p[0],p[1],2);});
  S.truckIso=o[0];
  var t=cv(80,44),h=t[1];
  R(h,"K",2,4,52,30);R(h,"W",3,5,50,28);R(h,"w",3,26,50,7);R(h,"c",3,10,50,2);R(h,"b",3,12,50,1);
  FONT.draw(h,"BRIDGES",8,15,"#17607c");
  R(h,"K",54,12,22,22);R(h,"w",55,13,20,20);R(h,"b",62,15,12,8);R(h,"C",63,16,4,3);R(h,"K",54,32,22,3);
  R(h,"r",4,30,4,2);R(h,"r",40,27,3,1);
  [[14,36],[40,36],[66,36]].forEach(function(p){disc(h,"K",p[0],p[1],6);disc(h,"d",p[0],p[1],4);disc(h,"S",p[0],p[1],1);});
  S.truckSide=t[0];S.truckFlip=flipV(t[0]);
})();
/* hand print for cave floor */
S.hand=art(["...KK.KK.KK.","..KKK.KK.KKK","..KKKKKKKKKK",".KKKKKKKKKKK","KKKKKKKKKKKK",".KKKKKKKKKK.","..KKKKKKKK..","...KKKKKK...","....KKKK....","....KKKK....","....KKdK....",".....K......"],{K:"#05060a",d:"#262e3b"});
S.handCy=tint(S.hand,"#05060a","#0d3a52");

/* ================= PASS 2: city, terminal, operator (Mama) ================= */
S.conc=[0,1].map(function(s){var n=noiseGrid(40+s);return block(0,function(x,y){
  var v=n(x,y),k="s";if(v<0.2)k="D";else if(v>0.9)k="S";
  if(((x+y*2)%16)===0)k="d";
  if(s===1&&y===8&&x>6&&x<26)k=(x&1)?"b":"B";
  return k;});});
function textMask(txt,w){var o=cv(w,8),g=o[1];FONT.draw(g,txt,Math.floor((w-txt.length*6)/2),0,"#ffffff");var d=g.getImageData(0,0,w,8).data;
  return function(x,y){if(x<0||x>=w||y<0||y>=8)return false;return d[(y*w+x)*4+3]>0;};}
var maskR=textMask("BRIDGES",80),maskL=textMask("CENTRAL KNOT",80);
function wallFace(side,h,colBase,mask,seed){var n=noiseGrid(seed);return function(x,y,rel){
  var v=n(x,y%40),k=side==="R"?"D":"s";
  if(rel<1.3)return "k";
  var lx=side==="R"?x-16:x;
  if(lx===0)k="k";else if(v>0.93)k=side==="R"?"d":"D";else if(v<0.06)k="S";
  if(rel>=6&&rel<8)k=rel<7?"C":"c";
  if(h>=40&&rel>=h-9&&rel<h-7)k=rel<h-8?"C":"c";
  if(colBase!=null&&rel>=13&&rel<28){
    k=(rel<14||rel>=27)?"b":"k";
    if(rel>=14&&rel<27){var ty=Math.floor(rel)-17;if(mask(colBase+lx,ty))k="C";}
  }
  return k;};}
function wallTop(seed,tall){var n=noiseGrid(seed);return function(x,y){
  var v=n(x,y),k="s";if(v<0.2)k="D";else if(v>0.9)k="S";
  var e=Math.abs(x+0.5-16)/16+Math.abs(y+0.5-8)/8;if(e>0.86)k="S";
  if(tall&&e<0.25)k=(x+y)&1?"C":"c";
  return k;};}
var wallCache={};
S.wallFor=function(x,y,C){
  var tall=(x<=C.x0+2&&y<=C.y0+2),mid=(!tall&&x<=C.x0+3&&y<=C.y0+3);
  var h=tall?78:mid?60:44;
  var front=(x===C.x1),side=(y===C.y1);
  var rcol=front?(C.y1-y)*16:null,lcol=side?(x-C.x0)*16:null;
  var key=h+"|"+rcol+"|"+lcol;
  if(!wallCache[key])wallCache[key]=block(h,wallTop(h,tall),wallFace("L",h,lcol,maskL,71),wallFace("R",h,rcol,maskR,72),false);
  return wallCache[key];
};
/* delivery terminal kiosk */
(function(){var o=cv(24,34),g=o[1];
  var b=isoBox(g,12,2,10,10,18,"S","D","s","K");
  var mx=b.T3[0]+2;poly(g,"B",[[mx,b.T3[1]+3],[b.T2[0]-2,b.T2[1]+3],[b.T2[0]-2,b.T2[1]+13],[mx,b.T3[1]+13]]);
  line(g,"C",mx+1,b.T3[1]+5,b.T2[0]-3,b.T2[1]+5);line(g,"c",mx+1,b.T3[1]+8,b.T2[0]-3,b.T2[1]+8);line(g,"c",mx+1,b.T3[1]+10,b.T2[0]-5,b.T2[1]+10);
  line(g,"c",b.T2[0]+1,b.T2[1]+14,b.T1[0]-1,b.T1[1]+14);
  S.terminal=o[0];})();
/* Mama: original operator design (headset, white coat with cyan trim) */
var MAMA=["....KKKKKK......","...KhhhhhhK.....","..KhhhwwhhhK....","..KhhfffffhK....","..KhfKffKfhK....","..KhfffffffKc...","...KhffrffK.c...","....KKffKK......","..KKWWWWWWKK....",".KWWWccWWWWWK...",".KWcWWWWWWcWK...",".KfKWWWWWWKfK...","..KKWWccWWKK....","..KWWWWWWWWK....","..KWWWWWWWWK....","..KwwWWWWwwK....","...KKKKKKKK....."];
S.mama=(function(){var o=cv(16,26),g=o[1];g.drawImage(art(MAMA),0,0);legs(g,0,"S","D");return o[0];})();
S.mamaHolo=(function(){var o=cv(16,26),g=o[1];g.drawImage(S.mama,0,0);g.globalCompositeOperation="source-atop";g.fillStyle="rgba(40,184,224,0.62)";g.fillRect(0,0,16,26);
  g.globalCompositeOperation="destination-out";for(var y=0;y<26;y+=3)g.fillRect(0,y,16,1);return o[0];})();
S.portraits.MAMA=portrait("#0d2a2e",function(g){R(g,"K",6,3,20,26);R(g,"h",7,4,18,9);R(g,"w",11,5,6,2);R(g,"f",9,11,14,13);R(g,"K",12,15,3,2);R(g,"K",18,15,3,2);R(g,"r",14,21,5,1);
  R(g,"c",5,13,2,9);R(g,"C",5,13,2,1);R(g,"c",5,22,6,1);R(g,"W",3,25,26,7);R(g,"c",12,25,8,2);R(g,"K",3,24,2,8);R(g,"K",27,24,2,8);});
/* truck with Sam riding in the open rear */
S.truckSam=(function(){var o=cv(80,44),g=o[1];g.drawImage(S.truckSide,0,0);
  R(g,"K",2,5,18,28);R(g,"k",3,6,16,26);R(g,"D",3,28,16,4);g.drawImage(S.sam[0],0,0,16,18,3,12,16,18);R(g,"w",3,26,16,6);R(g,"K",3,26,16,1);R(g,"c",3,29,16,1);return o[0];})();
S.heart=art(["..KK.KK..",".KRRKRRK.","KRRRRRRRK","KRRRRRRRK",".KRRRRRK.","..KRRRK..","...KRK...","....K...."]);
})();
