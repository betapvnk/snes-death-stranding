/* 5x7 pixel font (uppercase), cached glyph canvases */
(function(){
'use strict';
var DATA="00 00 00 00 00,00 00 5F 00 00,00 07 00 07 00,14 7F 14 7F 14,24 2A 7F 2A 12,23 13 08 64 62,36 49 56 20 50,00 08 07 03 00,00 1C 22 41 00,00 41 22 1C 00,2A 1C 7F 1C 2A,08 08 3E 08 08,00 80 70 30 00,08 08 08 08 08,00 00 60 60 00,20 10 08 04 02,3E 51 49 45 3E,00 42 7F 40 00,72 49 49 49 46,21 41 49 4D 33,18 14 12 7F 10,27 45 45 45 39,3C 4A 49 49 31,41 21 11 09 07,36 49 49 49 36,46 49 49 29 1E,00 00 14 00 00,00 40 34 00 00,00 08 14 22 41,14 14 14 14 14,00 41 22 14 08,02 01 59 09 06,3E 41 5D 59 4E,7C 12 11 12 7C,7F 49 49 49 36,3E 41 41 41 22,7F 41 41 41 3E,7F 49 49 49 41,7F 09 09 09 01,3E 41 41 51 73,7F 08 08 08 7F,00 41 7F 41 00,20 40 41 3F 01,7F 08 14 22 41,7F 40 40 40 40,7F 02 1C 02 7F,7F 04 08 10 7F,3E 41 41 41 3E,7F 09 09 09 06,3E 41 51 21 5E,7F 09 19 29 46,26 49 49 49 32,03 01 7F 01 03,3F 40 40 40 3F,1F 20 40 20 1F,3F 40 38 40 3F,63 14 08 14 63,03 04 78 04 03,61 59 49 4D 43".split(",");
var G={};
for(var i=0;i<DATA.length;i++){G[String.fromCharCode(32+i)]=DATA[i].split(" ").map(function(h){return parseInt(h,16);});}
G["\u25BC"]=[3,7,15,7,3];
G["\u25B6"]=[127,62,28,8,0];
G["∞"]=[28,34,28,34,28];
var cache={};
function glyph(ch,color){
  if(!G[ch])ch="?";
  var key=ch+color;if(cache[key])return cache[key];
  var c=document.createElement("canvas");c.width=6;c.height=8;var g=c.getContext("2d");g.fillStyle=color;
  var cols=G[ch];
  for(var x=0;x<5;x++)for(var y=0;y<8;y++)if(cols[x]&(1<<y))g.fillRect(x,y,1,1);
  cache[key]=c;return c;
}
var FONT=window.FONT={};
FONT.width=function(s){return s.length*6;};
FONT.draw=function(g,s,x,y,color,shadow){
  s=String(s).toUpperCase();x=Math.round(x);y=Math.round(y);
  for(var i=0;i<s.length;i++){
    var ch=s[i];if(ch===" ")continue;
    if(shadow)g.drawImage(glyph(ch,shadow),x+i*6+1,y+1);
    g.drawImage(glyph(ch,color||"#d3dbe3"),x+i*6,y);
  }
};
FONT.big=function(g,s,x,y,color,k,shadow){
  s=String(s).toUpperCase();
  for(var i=0;i<s.length;i++){
    var ch=s[i];if(ch===" ")continue;
    if(shadow)g.drawImage(glyph(ch,shadow),x+i*6*k+k,y+k,6*k,8*k);
    g.drawImage(glyph(ch,color),x+i*6*k,y,6*k,8*k);
  }
};
FONT.center=function(g,s,y,color,shadow,k){
  k=k||1;var w=s.length*6*k;var x=Math.round((256-w)/2);
  if(k>1)FONT.big(g,s,x,y,color,k,shadow);else FONT.draw(g,s,x,y,color,shadow);
};
FONT.wrap=function(s,max){
  var words=String(s).toUpperCase().split(" "),lines=[],cur="";
  words.forEach(function(w){
    if((cur+" "+w).trim().length>max){lines.push(cur);cur=w;}else cur=(cur+" "+w).trim();
  });
  if(cur)lines.push(cur);return lines;
};
})();
