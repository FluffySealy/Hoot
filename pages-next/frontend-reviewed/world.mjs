import {AREA_LEVELS} from './simulation.mjs';
// Detailed painted game environment assets with a separate pixel weather layer.
// All area unlocks are derived from XP; only an explicit eligible scene-visit
// action can count toward an active daily quest.
export const ROOMS=Object.freeze([
 {id:'attic',name:'The Cottage',level:AREA_LEVELS.attic,subtitle:'A cosy little Bristol home'},
 {id:'garden',name:'The Garden',level:AREA_LEVELS.garden,subtitle:'Roses, rain and a quiet pond'},
 {id:'greenhouse',name:'The Greenhouse',level:AREA_LEVELS.greenhouse,subtitle:'A little world under glass'},
 {id:'troopers',name:'Troopers Hill',level:AREA_LEVELS.troopers,subtitle:'Heather, hilltop views and the old chimney'}
]);
export const availableRooms=(level,retained=[])=>ROOMS.filter(r=>r.level<=level||retained.includes(r.id));
export const safeRoom=(id,level,retained=[])=>availableRooms(level,retained).find(r=>r.id===id)||ROOMS[0];
export const nextRoom=(id,level,dir,retained=[])=>{const list=availableRooms(level,retained),i=list.findIndex(r=>r.id===id);return list[(Math.max(i,0)+dir+list.length)%list.length]};
export const weatherKind=code=>code===0?'clear':code<=3?'cloud':code<=48?'fog':code>=95?'thunder':(code>=71&&code<=77||code===85||code===86)?'snow':'rain';
const W=512,H=768;
// Masks are in native effect pixels, scaled 1:2 from the 1024 × 1536 images.
// Rain is behind the cottage's actual glass and greenhouse's foreground plants.
const panes=[
 [[230,140],[276,102],[277,188],[230,188]],
 [[282,100],[322,105],[324,188],[282,188]],
 [[327,103],[365,106],[365,188],[327,188]],
 [[369,118],[381,128],[381,188],[369,188]],
 [[232,194],[277,194],[277,296],[231,296]],
 [[282,194],[323,194],[323,296],[282,296]],
 [[328,194],[366,194],[366,296],[328,296]],
 [[371,194],[423,194],[423,295],[371,295]],
 [[436,192],[480,192],[480,239],[436,239]]
];
function clipGlass(c,room){
 c.beginPath();
 if(room==='attic'){
  c.ellipse(256,190,125,129,0,0,Math.PI*2);
 }else if(room==='greenhouse'){
  for(const p of panes){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
 }else c.rect(0,0,W,H);
 c.clip();
}
const particleSeed=Array.from({length:150},(_,i)=>{const x=Math.sin(i*91.7+37)*18757,y=Math.sin(i*53.9+4)*77187;return [x-Math.floor(x),y-Math.floor(y)]});
function blocks(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function timeTint(c,room,w){
 if(w?.isDay!==false)return;
 c.fillStyle=['garden','troopers'].includes(room)?'rgba(13,30,61,.53)':room==='greenhouse'?'rgba(20,27,56,.22)':'rgba(32,25,53,.11)';
 c.fillRect(0,0,W,H);
 if(!['garden','troopers'].includes(room)){c.save();clipGlass(c,room);c.fillStyle='rgba(8,26,61,.44)';c.fillRect(0,0,W,H);c.restore()}
}
function flakes(c,room,w,f){
 const outdoor=['garden','troopers'].includes(room);const b=room==='attic'?[129,62,254,260]:room==='greenhouse'?[230,98,250,200]:[0,0,W,H];c.save();clipGlass(c,room);
 switch(w?.kind){
  case 'rain':
  case 'thunder':{
   const strong=w.kind==='thunder';
   // Cloud shade and diagonal falling rain in staggered pixel segments.
   c.fillStyle=strong?'rgba(40,60,85,.20)':'rgba(55,79,109,.10)';c.fillRect(0,0,W,H);
   const count=outdoor?130:95;
   for(let i=0;i<count;i++){
    const [sx,sy]=particleSeed[i],x=b[0]+(sx*b[2]+f*(outdoor?1.3:1))%b[2],y=b[1]+(sy*b[3]+f*(i%3+6))%b[3];
    const col=i%5===0?'rgba(210,231,240,.66)':'rgba(178,209,225,.43)';
    blocks(c,x,y,1,6+(i%5),col);blocks(c,x-1,y+5,1,4,col);
    if(outdoor&&i%8===0&&y>H*.57&&f%6===0){blocks(c,x-3,y,7,1,'rgba(201,214,224,.40)')}
   }
   if(strong&&f%145===0){c.fillStyle='rgba(194,218,238,.30)';c.fillRect(0,0,W,H)}break;
  }
  case 'snow':
   c.fillStyle='rgba(187,204,217,.10)';c.fillRect(0,0,W,H);
   for(let i=0;i<(outdoor?135:90);i++){
    const [sx,sy]=particleSeed[i],x=b[0]+(sx*b[2]+Math.sin(f*.04+i)*7+b[2])%b[2],y=b[1]+(sy*b[3]+f*(.7+i%4*.21))%b[3];
    blocks(c,x,y,i%5===0?2:1,i%5===0?2:1,'rgba(246,245,230,.88)');
   }break;
  case 'fog':
   for(let i=0;i<7;i++){const y=Math.floor(H*(.12+i*.043));blocks(c,0,y,W,12,'rgba(208,216,214,.10)')}
   break;
  case 'cloud':
   c.fillStyle='rgba(74,89,112,.06)';c.fillRect(0,0,W,H);break;
 }
 // Keep rain out of the wooden window cross-bar. The ellipse ends just
 // inside the frame; narrow mullion cutouts are reflected in the raw art.
 if(room==='attic'){c.clearRect(251,60,10,264);c.clearRect(130,183,252,10)}
 c.restore();
}
export function drawWorld(canvas,room,weather,frame=0){
 if(canvas.width!==W)canvas.width=W;if(canvas.height!==H)canvas.height=H;
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);
 // Render precipitation first, then apply night tint to the complete visible
 // composition. In particular the darkened glass contains no simulated reading.
 flakes(c,room,weather,frame);timeTint(c,room,weather);
}
