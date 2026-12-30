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
 content:{row:0,frames:[4,2,2,1,4,2,0],times:[160,450,400,200,300,350,180]},
 cuddle:{row:0,frames:[4,2,2,4,2,4,2,0],times:[300,500,650,280,750,300,500,200]},
 delight:{row:6,frames:[0,1,2,3,4,5,2,5],times:[220,180,300,220,260,220,180,220]},
 toss:{row:3,frames:[0,1,2,3,2,1,3],times:[220,160,180,300,160,180,200]},
 snuggle:{row:0,frames:[4,2,2,2,4,2,2,0],times:[350,800,700,700,400,750,600,350]},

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

// Relative pointer traces are presentation-only: one gesture maps to one normal pet action.
export function addStrokePoint(trace,x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 const last=trace.at(-1);if(last&&Math.hypot(x-last[0],y-last[1])<2)return;
 if(trace.length>=160)trace.splice(1,trace.length-159);
 trace.push([x,y]);
}
export function classifyStroke(trace,size=150){
 if(trace.length<2)return 'tap';
 const [x0,y0]=trace[0],last=trace.at(-1),scale=Math.max(70,size);
 let path=0;for(let i=1;i<trace.length;i++)path+=Math.hypot(trace[i][0]-trace[i-1][0],trace[i][1]-trace[i-1][1]);
 const xs=trace.map(p=>p[0]),ys=trace.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
 if(path<Math.max(11,scale*.075)||Math.max(w,h)<8)return 'tap';
 if(trace.length>=7&&Math.min(w,h)>=scale*.105&&Math.min(w,h)/Math.max(w,h)>=.48){
  const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  let winding=0,travel=0;
  for(let i=1;i<trace.length;i++){
   const a=Math.atan2(trace[i-1][1]-cy,trace[i-1][0]-cx),b=Math.atan2(trace[i][1]-cy,trace[i][0]-cx);
   const delta=Math.atan2(Math.sin(b-a),Math.cos(b-a));winding+=delta;travel+=Math.abs(delta);
  }
  const closeness=Math.hypot(last[0]-x0,last[1]-y0);
  if(Math.abs(winding)>=4.5&&Math.abs(winding)/Math.max(travel,.001)>.69&&closeness<=Math.max(w,h)*.85)return 'circle';
 }
 return h>w*1.25?'scratch':'stroke';
}
const REACTIONS=Object.freeze({
 circle:[{pose:'cuddle',motion:'circle-swirl',say:'Ooooh, little circles!',heart:true},{pose:'content',motion:'circle-squish',say:'Round and round we go!',heart:true},{pose:'delight',motion:'circle-sway',say:'That tickles!',heart:true}],
 stroke:[{pose:'content',motion:'soft-squish',say:'A little hoot of happiness.',heart:true},{pose:'delight',motion:'happy-wiggle',say:'Again, please!',heart:true},{pose:'hop',motion:'happy-bounce',say:'Hoot hoot!',heart:true}],
 scratch:[{pose:'content',motion:'head-scratch',say:'Right there, please!',heart:true},{pose:'cuddle',motion:'head-nuzzle',say:'Mmm, lovely.',heart:true}],
 pet:[{pose:'pleased',motion:'soft-squish',say:'Lovely to see you.',heart:true},{pose:'wave',motion:'happy-wiggle',say:'A tiny hoot!',heart:true},{pose:'hop',motion:'happy-bounce',say:'Happy hoot!',heart:true}]
});
export function chooseReaction(kind,count=0){const list=REACTIONS[kind]||REACTIONS.pet;return list[Math.max(0,count)%list.length];}

// Presentation-only touch sampling. A moving stroke feels alive without
// creating extra pet actions, haptic spam, or unbounded DOM particles.
export function strokeEffectPulse(gesture,x,y,time){
 if(!gesture||![x,y,time].every(Number.isFinite))return false;
 const p=gesture.pulse||{x:gesture.x,y:gesture.y,time:-Infinity};
 if(time-p.time<150||Math.hypot(x-p.x,y-p.y)<10)return false;
 gesture.pulse={x,y,time};return true;
}
export function browserHaptic(kind,nav=globalThis.navigator){
 try{if(typeof nav?.vibrate!=='function')return false;return nav.vibrate(kind==='stroke'?8:kind==='circle'?[18,25,18]:25)}catch{return false}
}
