// Frame coordinates map to the original 8 × 9 Hoot atlas (192 × 208 each).
// Nothing is redrawn or interpolated. The original closed-eye idle frame stands in for sleep
// because this atlas has no purpose-built sleeping row.
export const POSES=Object.freeze({
 idle:{row:0,frames:[0,1,2,3,4,5],times:[1800,500,140,1500,350,1500],loop:true},
 right:{row:1,frames:[0,1,2,3,4,5,6,7],times:[80,80,80,80,80,80,80,80]},
 left:{row:2,frames:[0,1,2,3,4,5,6,7],times:[80,80,80,80,80,80,80,80]},
 wave:{row:3,frames:[0,1,2,1,3],times:[100,180,170,180,150]},
 hop:{row:4,frames:[0,1,2,3,4],times:[100,90,220,100,150]},
 sleep:{row:0,frames:[2],times:[5000],loop:true},
 pleased:{row:6,frames:[0,1,2,3,4,5],times:[180,180,260,220,260,180]},
 notes:{row:7,frames:[0,1,2,3,4,5],times:[600,650,700,700,360,700]},
 book:{row:8,frames:[0,1,2,4,5,2],times:[700,650,700,700,550,700]}
});
export const duration=name=>POSES[name].times.reduce((a,b)=>a+b,0);
export function frameAt(name,elapsed,reduced=false){
 const pose=POSES[name]||POSES.idle,total=pose.times.reduce((a,b)=>a+b,0);
 if(reduced)return [pose.row,pose.frames[0]];
 let t=pose.loop?Math.max(0,elapsed)%total:Math.min(Math.max(0,elapsed),total-1);
 for(let i=0;i<pose.times.length;i++){if(t<pose.times[i])return [pose.row,pose.frames[i]];t-=pose.times[i]}
 return [pose.row,pose.frames.at(-1)];
}
export function spritePosition(row,col){return (col/7*100)+'% '+(row/8*100)+'%'}
export function createAnimation(sprite,clock=()=>performance.now()){
 let base='idle',oneShot=null,start=clock(),shown='',reduced=false;
 function render(){const t=clock();if(oneShot&&t-start>=duration(oneShot)){oneShot=null;start=t}
  const state=oneShot||base,[row,col]=frameAt(state,t-start,reduced),pos=spritePosition(row,col);
  if(pos!==shown){sprite.style.backgroundPosition=pos;shown=pos}sprite.dataset.pose=state;sprite.dataset.frame=row+':'+col
 }
 return {
  setRest(sleeping,motion=true){reduced=!motion;const desired=sleeping?'sleep':'idle';if(base!==desired){base=desired;oneShot=null;start=clock()}render()},
  play(name){if(!POSES[name]||reduced)return;oneShot=name;start=clock();render()},
  isResting(){return !oneShot},render
 };
}
