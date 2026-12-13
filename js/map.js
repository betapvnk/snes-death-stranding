/* Highland + Central Knot City map data (40x40), pure logic (testable in node) */
(function(root){
'use strict';
var N=40,T={GRASS:0,ROCK:1,WATER:2,CLIFF:3,TAR:4,CAVE:5,PATH:6,CONC:7,BUILD:8};
function h2(x,y){var n=(x*374761393+y*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return(((n^(n>>>16))>>>0)/4294967295);}
var ledges=[[8,4,3,2],[5,11,2,4],[13,6,2,3],[10,15,3,2],[18,13,2,3],[7,20,3,2],[20,5,3,2],[2,18,2,3],
            [23,23,1,3],[30,27,1,2],[24,32,2,1],[33,19,2,1],[25,14,2,2],[16,28,2,2],[34,34,1,1]];
var tars=[[20.5,19.5,2.2],[28.5,17.5,2.0],[25.5,26.5,2.4],[33.5,23.5,2.0],[29.5,31.5,2.0]];
var city={x0:31,y0:31,x1:35,y1:35};
var MAP={N:N,T:T,h2:h2,tars:tars,city:city,terminal:{x:37.5,y:37.5},HEAR:4.0,
 crates:[{x:7.5,y:7.5},{x:4.5,y:15.5},{x:14.5,y:11.5},{x:12.5,y:19.5}],
 bts:[{x:20.5,y:19.5,r:1.8},{x:28.5,y:17.5,r:1.8},{x:25.5,y:26.5,r:1.8},{x:33.5,y:23.5,r:1.8},{x:29.5,y:31.5,r:1.8}],
 markers:[{x:3.5,y:6.5},{x:12.5,y:12.5},{x:24.5,y:21.5},{x:31.5,y:28.5},{x:37.5,y:33.5}],
 trike:{x:5.5,y:2.5},start:{x:3.5,y:3.5}};
MAP.build=function(){
  var g=[];
  for(var y=0;y<N;y++){var row=[];for(var x=0;x<N;x++){
    var t=T.GRASS,r=h2(x,y);
    if(r<0.14)t=T.ROCK;
    if(x<=4&&y<=4)t=T.CAVE;
    var s=x+y+Math.round(Math.sin(x*0.55)*1.5);if(s===24||s===25)t=T.WATER;
    ledges.forEach(function(l){if(x>=l[0]&&x<l[0]+l[2]&&y>=l[1]&&y<l[1]+l[3])t=T.CLIFF;});
    tars.forEach(function(p){if(Math.hypot(x+0.5-p[0],y+0.5-p[1])<=p[2])t=T.TAR;});
    if((x>=city.x1+1&&y>=27)||(y>=city.y1+1&&x>=27))t=T.CONC;
    if(x>=city.x0&&x<=city.x1&&y>=city.y0&&y<=city.y1)t=T.BUILD;
    if(x===0||y===0||x===N-1||y===N-1||(x<=1&&y<=1))t=T.CLIFF;
    row.push(t);}g.push(row);}
  return g;
};
MAP.solid=function(g,x,y){
  if(x<0||y<0||x>=N||y>=N)return true;
  var t=g[y][x];return t===T.CLIFF||t===T.BUILD;
};
if(typeof module!=="undefined")module.exports=MAP;
root.MAP=MAP;
})(typeof window!=="undefined"?window:globalThis);
