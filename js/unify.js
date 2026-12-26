/* v32: shared 16-bit UI unification for Prologue / Episode 1 / Episode 2 (+ map style for every chapter).
   - MAPSTYLE: shared map style ("central" dark chiral topographic | "eastern" Eastern Region look), persisted in localStorage ds_map_style.
   - CUFF: shared Cufflinks MENU overlay (Central Region 1 pause-hub chrome) + shared Prologue map screen.
   - GFX tiles for legacy chapters: Bayer-dithered Central Region 1 terrain tiles reused by Prologue / Ep1 / Ep2. */
(function(){
'use strict';
var KEY="ds_map_style",cur=null,subs=[];
function rd(){try{var v=localStorage.getItem(KEY);return v==="eastern"?"eastern":"central";}catch(e){return "central";}}
var MAPSTYLE=window.MAPSTYLE={
  get:function(){if(cur===null)cur=rd();return cur;},
  eastern:function(){return MAPSTYLE.get()==="eastern";},
  set:function(v){v=v==="eastern"?"eastern":"central";var ch=v!==MAPSTYLE.get();cur=v;try{localStorage.setItem(KEY,v);}catch(e){}if(ch)subs.forEach(function(f){try{f(v);}catch(e){}});},
  toggle:function(){MAPSTYLE.set(MAPSTYLE.eastern()?"central":"eastern");if(window.SND)SND.sel();return MAPSTYLE.get();},
  label:function(){return MAPSTYLE.eastern()?"STYLE: EASTERN":"STYLE: CENTRAL";},
  short:function(){return MAPSTYLE.eastern()?"EASTERN":"CENTRAL";},
  onChange:function(f){subs.push(f);}
};
try{window.addEventListener("storage",function(e){if(e.key===KEY){cur=null;}});}catch(e){}

/* Central Region 1 pause-hub button chrome */
function pmBtn(g,label,x,y,w,h,kind,on){
  var border=kind==="open"?"#7ff6ea":kind==="gold"?"#ffe066":kind==="cyan"?"#58e8ff":"#4a5870";
  R0(g,"#05070b",x-1,y-1,w+2,h+2);R0(g,border,x,y,w,h);R0(g,kind==="open"?"#0d2a33":kind==="gold"?"#282210":kind==="cyan"?"#0e2c3e":"#10151d",x+1,y+1,w-2,h-2);
  var tc=kind==="open"?"#c8fff8":kind==="gold"?"#ffe89a":kind==="cyan"?"#b8ffff":"#c8d4e2";
  FONT.draw(g,label,x+Math.round((w-label.length*6)/2),y+Math.round((h-7)/2),tc,"#05070b");
}
function R0(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function hit(t,b){return UI.hit(t,b[0],b[1],b[2],b[3]);}
window.PMSTYLE=pmBtn;

/* style pill (map header / menu) */
MAPSTYLE.pill=function(g,b,kind){pmBtn(g,MAPSTYLE.label(),b[0],b[1],b[2],b[3],kind||"cyan");};

/* ---------------- shared Cufflinks MENU ---------------- */
var MB={map:[8,22,56,16],style:[150,21,98,16],mute:[150,60,92,15],close:[132,200,116,17],title:[8,200,116,17]};
var CUFF=window.CUFF={open:false,cfg:null,act:null};
CUFF.show=function(cfg){CUFF.cfg=cfg||{};CUFF.open=true;CUFF.act=null;CUFF.sel=0;if(window.SND)SND.sel();};
CUFF.hide=function(){CUFF.open=false;};
CUFF.isOpen=function(){return CUFF.open;};
/* returns action string or null: "map" */
CUFF.sel=0;
var CORDER=["map","style","mute","title","close"];
function cFocus(g,b){var c="#ffe066";R0(g,c,b[0]-2,b[1]-2,b[2]+4,1);R0(g,c,b[0]-2,b[1]+b[3]+1,b[2]+4,1);R0(g,c,b[0]-2,b[1]-2,1,b[3]+4);R0(g,c,b[0]+b[2]+1,b[1]-2,1,b[3]+4);FONT.draw(g,"\u25B6",b[0]-1,b[1]+Math.round((b[3]-7)/2),c,"#05070b");}
CUFF.focus=cFocus;
function cMute(){var m=SND.toggleMute();var b=document.getElementById("b-mute");if(b)b.textContent=m?"UNMUTE":"MUTE";SND.sel();}
/* returns action string or null: "map" */
CUFF.update=function(){
  if(!CUFF.open)return null;
  var act=null;
  if(IN.ed.menu||IN.ed.skip){CUFF.open=false;if(window.SND)SND.sel();IN.taps.length=0;return null;}
  if(IN.ed.map){CUFF.open=false;IN.ed.grab=0;return "map";}
  /* v34: keyboard cursor */
  var sel=CUFF.sel|0;
  if(IN.ed.up||IN.ed.left){sel=(sel+CORDER.length-1)%CORDER.length;SND.sel();}
  if(IN.ed.down||IN.ed.right){sel=(sel+1)%CORDER.length;SND.sel();}
  CUFF.sel=sel;
  var pick=null;
  if(IN.ed.enter||IN.ed.grab)pick=CORDER[sel];
  if(IN.ed.style)MAPSTYLE.toggle();
  IN.taps.forEach(function(t){
    if(hit(t,MB.close)){pick="close";return;}
    if(hit(t,MB.title)){pick="title";return;}
    if(hit(t,MB.map)){pick="map";return;}
    if(hit(t,MB.style)){pick="style";return;}
    if(hit(t,MB.mute)){pick="mute";return;}
  });
  if(pick==="close"){CUFF.open=false;SND.sel();}
  else if(pick==="title"){CUFF.open=false;SND.sel();if(CUFF.cfg&&CUFF.cfg.save)CUFF.cfg.save();if(window.GAME&&GAME.go)GAME.go("title");}
  else if(pick==="map"){CUFF.open=false;act="map";}
  else if(pick==="style"){MAPSTYLE.toggle();}
  else if(pick==="mute"){cMute();}
  IN.ed.grab=0;IN.ed.scan=0;IN.ed.enter=0;
  return act;
};
CUFF.draw=function(g){
  if(!CUFF.open)return;var c=CUFF.cfg||{};
  R0(g,"#07090e",0,0,256,224);
  FONT.center(g,"CUFFLINKS - "+(c.title||""),6,"#9cf2ff","#05070b");
  pmBtn(g,"MAP",MB.map[0],MB.map[1],MB.map[2],MB.map[3],"open");
  MAPSTYLE.pill(g,MB.style);
  /* status */
  UI.box(g,8,44,134,48,"#0c121d");
  FONT.draw(g,"STATUS",14,48,"#e0be5a","#05070b");
  (c.status||[]).slice(0,3).forEach(function(s,i){var t=typeof s==="string"?s:s[0],col=typeof s==="string"?"#c6d4e2":(s[1]||"#c6d4e2");FONT.draw(g,String(t).slice(0,20),14,59+i*10,col,"#05070b");});
  /* audio */
  UI.box(g,146,44,102,48,"#0c121d");
  FONT.draw(g,"AUDIO",152,48,"#9cf2ff","#05070b");
  var muted=SND.isMuted?SND.isMuted():false;
  pmBtn(g,muted?"SOUND: OFF":"SOUND: ON",MB.mute[0],MB.mute[1],MB.mute[2],MB.mute[3],muted?"plain":"open");
  FONT.draw(g,"MAP STYLE: "+MAPSTYLE.short(),152,80,"#7ff6ea","#05070b");
  /* controls */
  UI.box(g,8,98,240,96,"#0c121d");
  FONT.draw(g,"CONTROLS",14,102,"#9cf2ff","#05070b");
  var rows=c.controls||[];
  rows.slice(0,8).forEach(function(r,i){var col=i%2,row=i>>1;var x=14+col*118,y=114+row*19;
    R0(g,"#05070b",x-1,y-1,112,17);R0(g,"#38485e",x,y,110,15);R0(g,"#121a27",x+1,y+1,108,13);
    FONT.draw(g,r[0],x+4,y+4,"#7ff6ea","#05070b");FONT.draw(g,r[1],x+4+r[0].length*6+6,y+4,"#c6d4e2","#05070b");});
  pmBtn(g,"RETURN TO TITLE",MB.title[0],MB.title[1],MB.title[2],MB.title[3],"gold");
  UI.button(g,"CLOSE",MB.close[0],MB.close[1],MB.close[2],MB.close[3],false);
  cFocus(g,MB[CORDER[CUFF.sel|0]]);
};

/* ---------------- shared map frame for Prologue (and helpers) ---------------- */
var PB={style:[152,5,98,15],clear:[20,198,100,18],close:[136,198,100,18]};
CUFF.PRO_BTNS=PB;
})();
