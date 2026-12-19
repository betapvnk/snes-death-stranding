/* SNES-style pixel UI: beveled 16-bit windows, bars, dialogue with portraits, dithered fades */
(function(){
'use strict';
var UI=window.UI={};
/* Display names for speakers (original role labels) and name colours */
UI.names={SAM:"SAM",FRAGILE:"FRAGILE",IGOR:"IGOR",HIGGS:"HIGGS",MAMA:"MAMA"};
UI.colors={SAM:"#9cf2ff",FRAGILE:"#e08a6a",IGOR:"#d9c23c",HIGGS:"#d6b247",MAMA:"#c9e6a0"};
UI.box=function(g,x,y,w,h,fill){
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  /* Classic 16-bit SNES beveled frame: outer black, top/left bright bevel, bottom/right deep bevel, 2-tone fill, corner rivets */
  g.fillStyle="#05070b";g.fillRect(x,y,w,h);
  g.fillStyle="#415066";g.fillRect(x+1,y+1,w-2,h-2);
  g.fillStyle="#9eb4cc";g.fillRect(x+1,y+1,w-3,1);g.fillRect(x+1,y+1,1,h-3);
  g.fillStyle="#232d3d";g.fillRect(x+2,y+h-2,w-3,1);g.fillRect(x+w-2,y+2,1,h-3);
  g.fillStyle="#18212f";g.fillRect(x+2,y+2,w-4,h-4);
  var base=fill||"#111927";
  g.fillStyle=base;g.fillRect(x+3,y+3,w-6,h-6);
  if(h>12){
    g.fillStyle="rgba(160,205,245,0.06)";g.fillRect(x+3,y+3,w-6,Math.max(2,Math.floor((h-6)*0.35)));
    g.fillStyle="rgba(0,0,0,0.18)";g.fillRect(x+3,y+h-4,w-6,1);
  }
  /* subtle pixel corner cutouts + metallic corner rivets */
  g.fillStyle="#05070b";g.fillRect(x,y,1,1);g.fillRect(x+w-1,y,1,1);g.fillRect(x,y+h-1,1,1);g.fillRect(x+w-1,y+h-1,1,1);
  if(w>=16&&h>=14){
    g.fillStyle="#d0e2f5";g.fillRect(x+2,y+2,1,1);
    g.fillStyle="#6c829e";g.fillRect(x+w-3,y+2,1,1);g.fillRect(x+2,y+h-3,1,1);
    g.fillStyle="#1c2533";g.fillRect(x+w-3,y+h-3,1,1);
  }
};
UI.bar=function(g,x,y,w,h,f,c1,c2){
  f=Math.max(0,Math.min(1,f));
  g.fillStyle="#05070b";g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle="#171f2b";g.fillRect(x,y,w,h);
  g.fillStyle="#0d121a";g.fillRect(x,y,w,1);
  var fw=Math.round(w*f);if(fw>0){g.fillStyle=c1;g.fillRect(x,y,fw,h);g.fillStyle=c2;g.fillRect(x,y+h-2,fw,2);g.fillStyle="rgba(255,255,255,0.4)";g.fillRect(x,y,fw,1);}
};
UI.fade=function(g,a){ /* a 0..1 -> 4 dither steps */
  if(a<=0)return;var i=Math.min(4,Math.ceil(a*4));g.drawImage(SPR.fade[i-1],0,0);
};
UI.button=function(g,label,x,y,w,h,sel){
  UI.box(g,x,y,w,h,sel?"#185c78":"#121a27");
  if(sel){g.fillStyle="#58e0ff";g.fillRect(x+2,y+1,w-4,1);}
  FONT.draw(g,label,x+Math.round((w-label.length*6)/2),y+Math.round((h-8)/2),sel?"#ffffff":"#b6c2d0","#05070b");
  if(sel){FONT.draw(g,"▶",x+5,y+Math.round((h-8)/2),"#9cf2ff");}
};
UI.hit=function(t,x,y,w,h){return t.x>=x&&t.x<x+w&&t.y>=y&&t.y<y+h;};
/* dialogue: who, full text, chars revealed, blink flag, y0 */
UI.dialog=function(g,who,text,chars,done,y0,hh){
  y0=y0==null?148:y0;var h=hh||(224-y0-4);
  UI.box(g,4,y0,248,h);
  var tx=who&&SPR.portraits[who]?54:12;
  if(who&&SPR.portraits[who]){
    UI.box(g,9,y0+9,38,38,"#0b0f16");g.drawImage(SPR.portraits[who],12,y0+12);
    FONT.draw(g,UI.names[who]||who,tx,y0+7,UI.colors[who]||"#fff","#05070b");
  }
  var ws=Math.floor((248-tx-10)/6);
  var ls=FONT.wrap(text,ws),n=0,ly=y0+(who?19:10);
  for(var i=0;i<ls.length;i++){
    var s=ls[i],vis=Math.max(0,Math.min(s.length,chars-n));n+=s.length+1;
    if(vis>0)FONT.draw(g,s.slice(0,vis),tx,ly+i*10,"#e8eef4","#05070b");
  }
  if(done&&((performance.now()/350)|0)%2===0)FONT.draw(g,"▼",236,y0+h-14,"#9cf2ff");
};
UI.totalChars=function(text){return String(text).length;};
UI.hud=function(g,s){
  UI.box(g,4,4,108,30);
  FONT.draw(g,"BLOOD",10,9,"#e08a6a","#05070b");UI.bar(g,58,9,48,6,s.blood/100,"#c75a3a","#7d2f22");
  FONT.draw(g,"STAMINA",10,21,s.silent?"#9cf2ff":"#d6e0a0","#05070b");UI.bar(g,58,21,48,6,s.stam/100,s.silent?"#28b8e0":"#7d8c4f",s.silent?"#17607c":"#3f4e2c");
  UI.box(g,176,4,76,30);
  FONT.draw(g,"CARGO KG",182,9,"#9cf2ff","#05070b");
  var kg=String(Math.round(s.kg));while(kg.length<3)kg="0"+kg;
  FONT.draw(g,kg+" / 100",182,20,"#e8eef4","#05070b");
  if(s.silent){UI.box(g,116,4,56,16,"#0d3a52");FONT.draw(g,"SILENT",122,8,((performance.now()/300)|0)%2?"#9cf2ff":"#ffffff","#05070b");}
  UI.box(g,4,192,248,28);
  FONT.draw(g,"PROLOGUE: PORTER",11,197,"#9cf2ff","#05070b");
  FONT.draw(g,s.obj,11,208,"#d6b247","#05070b");
};
})();
