/* Highland map data (26x26), pure logic (testable in node) */
(function(root){
'use strict';
var N=26,T={GRASS:0,ROCK:1,WATER:2,CLIFF:3,TAR:4,CAVE:5,PATH:6};
function h2(x,y){var n=(x*374761393+y*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return(((n^(n>>>16))>>>0)/4294967295);}
var ledges=[[8,4,3,2],[5,11,2,4],[13,6,2,3],[10,15,3,2],[18,13,2,3],[7,20,3,2],[20,5,3,2],[2,18,2,3]];
var tar={x:16.5,y:20.5,r:2.6};
var truck={x:23,y:23};
var MAP={N:N,T:T,h2:h2,tar:tar,truck:truck,
 crates:[{x:7.5,y:7.5},{x:4.5,y:15.5},{x:14.5,y:11.5},{x:12.5,y:19.5}],
 bts:[{x:11.5,y:10.5,r:2.5},{x:9.5,y:17.5,r:2.5},{x:18,y:16.5,r:2.5}],
 markers:[{x:3.5,y:6.5},{x:12.5,y:12.5},{x:20.5,y:17.5},{x:19.5,y:22.5}],
 trike:{x:5.5,y:2.5},start:{x:3.5,y:3.5}};
MAP.build=function(){
  var g=[];
  for(var y=0;y<N;y++){var row=[];for(var x=0;x<N;x++){
    var t=T.GRASS,r=h2(x,y);
    if(r<0.14)t=T.ROCK;
    if(x<=4&&y<=4)t=T.CAVE;
    var s=x+y+Math.round(Math.sin(x*0.55)*1.5);if(s===24||s===25)t=T.WATER;
    ledges.forEach(function(l){if(x>=l[0]&&x<l[0]+l[2]&&y>=l[1]&&y<l[1]+l[3])t=T.CLIFF;});
    if(Math.hypot(x+0.5-tar.x,y+0.5-tar.y)<=tar.r)t=T.TAR;
    if(x>=21&&y>=21&&r>0.5&&t===T.GRASS)t=T.PATH;
    if(x===0||y===0||x===N-1||y===N-1||(x<=1&&y<=1))t=T.CLIFF;
    row.push(t);}g.push(row);}
  return g;
};
MAP.solid=function(g,x,y){
  if(x<0||y<0||x>=N||y>=N)return true;
  if(g[y][x]===T.CLIFF)return true;
  if(x>=22&&x<24&&y>=22&&y<24)return true;
  return false;
};
if(typeof module!=="undefined")module.exports=MAP;
root.MAP=MAP;
})(typeof window!=="undefined"?window:globalThis);
