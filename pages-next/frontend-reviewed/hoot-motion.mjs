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
export function createAnimation(sprite,clock=()=>performance.now(),onFrame=()=>{}){
 let base='idle',oneShot=null,start=clock(),shown='',reduced=false;
 function render(){const t=clock();if(oneShot&&t-start>=duration(oneShot)){oneShot=null;start=t}
  const state=oneShot||base,[row,col]=frameAt(state,t-start,reduced),pos=spritePosition(row,col);
  if(pos!==shown){sprite.style.backgroundPosition=pos;shown=pos;onFrame(row,col)}sprite.dataset.pose=state;sprite.dataset.frame=row+':'+col
 }
 return {
  setRest(sleeping,motion=true){reduced=!motion;const desired=sleeping?'sleep':'idle';if(base!==desired){base=desired;oneShot=null;start=clock()}render()},
  play(name){if(!POSES[name]||reduced)return;oneShot=name;start=clock();render()},
  isResting(){return !oneShot},render
 };
}

// Wardrobe rig, measured in the original 192 × 208 sprite-cell coordinate system.
// Each occupied original cell has its own crown, bridge/near & far eye, torso,
// lower hem and two feet.  Art remains independent of the combinations and of XP.
// [head centre x, head top, crown width, head tilt, eye centre x/y, eye separation, eye tilt,
//  torso centre x, neck y, torso width, hem y, torso tilt, left toe x/y, right toe x/y]
const rigFrames=[
 [
  [95,9,140,0,90,80,49,0,95,106,145,185,0,62,196,125,196],
  [95,9,140,0,90,80,49,0,95,106,145,186,0,62,197,125,197],
  [95,9,140,0,90,82,49,0,95,106,145,186,0,62,197,125,197],
  [95,8,140,0,90,80,49,0,95,106,145,187,0,62,198,125,198],
  [103,8,139,8,95,80,49,8,93,106,145,187,1,62,198,125,198],
  [95,9,140,0,90,80,49,0,95,106,145,186,0,62,197,125,197]
 ],
 [
  [107,41,113,6,139,104,35,0,99,121,113,180,-12,46,187,89,191],
  [109,41,113,6,141,104,35,0,104,121,110,179,-12,32,185,78,191],
  [107,40,113,6,139,103,35,0,99,120,113,180,-12,38,185,86,190],
  [108,40,111,6,140,103,35,0,103,120,109,180,-12,41,185,87,190],
  [108,39,111,6,140,103,35,0,103,120,109,180,-12,40,185,87,190],
  [107,41,113,6,139,104,35,0,99,121,113,180,-12,38,185,87,190],
  [108,41,113,6,140,104,35,0,100,121,113,180,-12,44,186,89,191],
  [106,42,113,6,138,105,35,0,98,122,113,181,-12,46,187,89,191]
 ],
 [
  [76,51,113,-6,49,115,34,0,83,131,113,191,12,104,200,144,197],
  [76,51,113,-6,49,115,34,0,84,131,113,191,12,104,200,144,197],
  [77,51,113,-6,50,115,34,0,84,131,113,191,12,104,200,143,197],
  [76,51,111,-6,49,115,34,0,83,131,110,191,12,104,200,144,197],
  [77,51,111,-6,50,115,34,0,84,131,110,191,12,104,200,143,197],
  [76,51,113,-6,49,115,34,0,84,131,113,191,12,104,200,144,197],
  [77,51,113,-6,50,115,34,0,84,131,113,191,12,104,200,144,197],
  [79,51,113,-6,52,115,34,0,86,131,113,191,12,105,200,145,197]
 ],
 [
  [95,19,126,0,91,87,46,0,95,111,133,178,0,61,188,124,188],
  [89,18,126,0,84,86,46,0,89,109,129,178,0,60,188,122,188],
  [89,18,126,0,84,86,46,0,89,109,129,178,0,60,188,122,188],
  [95,18,126,0,91,86,46,0,95,110,133,178,0,61,188,124,188]
 ],
 [
  [95,12,129,0,92,85,47,0,95,108,138,186,0,64,199,128,199],
  [95,12,129,0,92,85,47,0,95,108,138,186,0,64,199,128,199],
  [96,6,128,0,93,78,47,0,96,102,136,180,0,64,190,132,190],
  [95,12,129,0,92,85,47,0,95,108,138,186,0,64,199,128,199],
  [96,13,129,0,93,86,47,0,96,109,138,186,0,64,199,128,199]
 ],
 [
  [93,15,139,0,80,97,53,0,95,127,143,181,0,56,191,127,191],
  [93,15,139,0,80,97,53,0,95,127,143,181,0,56,191,127,191],
  [93,15,139,0,80,97,53,0,95,127,143,181,0,56,191,127,191],
  [93,18,139,0,81,100,53,0,95,128,143,181,0,56,191,127,191],
  [92,17,139,0,80,99,53,0,95,128,143,181,0,56,191,127,191],
  [93,17,139,0,80,99,53,0,95,128,143,181,0,56,191,127,191],
  [93,17,139,0,80,99,53,0,95,128,143,181,0,56,191,127,191],
  [93,19,139,0,81,101,53,0,95,129,143,181,0,56,191,127,191]
 ],
 [
  [95,19,120,0,93,87,44,0,95,110,127,178,0,65,187,120,187],
  [108,19,120,8,103,81,44,8,105,108,125,178,2,76,187,132,187],
  [96,19,119,0,94,86,44,0,96,109,127,178,0,66,187,124,187],
  [96,19,119,0,94,86,44,0,96,109,127,177,0,66,186,124,186],
  [96,19,119,0,94,86,44,0,96,109,127,178,0,66,187,124,187],
  [96,20,120,0,94,87,44,0,96,110,127,178,0,66,187,124,187]
 ],
 [
  [97,16,122,0,104,91,45,0,94,109,130,180,0,66,190,130,190],
  [105,15,120,0,112,86,45,0,104,106,130,180,0,69,190,135,190],
  [96,15,122,0,97,82,45,0,91,106,129,180,0,58,190,125,190],
  [97,16,122,0,104,91,45,0,94,109,130,180,0,66,190,130,190],
  [97,17,122,0,104,93,45,0,94,111,130,180,0,66,190,130,190],
  [97,17,122,0,104,91,45,0,94,110,130,180,0,66,190,130,190]
 ],
 [
  [97,5,133,0,98,87,48,0,95,108,144,190,0,66,201,129,201],
  [81,10,134,-10,77,101,47,-10,96,119,143,191,-5,65,201,128,201],
  [97,5,133,0,100,91,48,0,95,112,144,190,0,66,201,129,201],
  [82,5,135,0,82,95,48,0,96,114,144,190,0,66,201,130,201],
  [107,7,135,13,106,93,48,13,93,111,141,190,4,65,201,127,201],
  [97,5,133,0,98,96,48,0,96,116,144,190,0,66,201,130,201]
 ]
];
// Re-use the original foreground pixels to reveal raised/folded wings, notebook,
// pencil, cup and book above fabric. These silhouettes are in source-cell pixels;
// no additional image, frame interpolation or combinatorial artwork is necessary.
const rightNear=[
 [[14,116],[38,104],[57,111],[73,122],[70,138],[54,149],[27,155],[13,147]],
 [[5,120],[30,104],[55,104],[76,113],[82,126],[73,143],[47,148],[10,147]],
 [[3,80],[28,76],[66,88],[80,108],[73,132],[47,141],[23,131],[4,111]],
 [[3,14],[40,14],[49,52],[75,97],[76,117],[61,134],[36,132],[17,104],[3,73]],
 [[3,13],[34,13],[54,53],[73,93],[77,118],[58,135],[32,131],[11,100],[3,72]],
 [[3,80],[28,76],[66,88],[80,108],[73,132],[47,141],[23,131],[4,111]],
 [[9,116],[35,103],[56,109],[74,122],[70,140],[47,151],[15,149]],
 [[14,116],[38,103],[57,110],[73,122],[70,140],[54,153],[27,155],[13,148]]
];
const leftNear=rightNear.map((poly,i)=>poly.map(([x,y])=>[192-x,Math.max(0,y+(i===3||i===4?-5:8))]));
const foreWingL=[[4,64],[22,64],[37,83],[40,108],[29,132],[12,132],[4,111]];
const foreWingR=[[152,60],[183,55],[190,72],[188,112],[173,135],[151,135],[151,94]];
const folded=[[29,92],[46,102],[69,113],[88,114],[98,109],[112,111],[150,99],[162,91],[165,129],[150,148],[126,162],[100,151],[94,153],[68,161],[41,151],[28,135]];
const notebook0=[[23,90],[50,97],[71,105],[84,117],[94,109],[103,106],[157,104],[167,116],[176,140],[168,163],[143,174],[92,174],[81,158],[50,162],[32,151],[19,129]];
const notebook1=[[4,92],[43,92],[55,107],[52,145],[32,154],[18,148],[3,127]];
const notebookRight1=[[91,94],[108,111],[120,102],[181,102],[190,124],[190,161],[160,176],[104,176],[87,147]];
const mugNote=[[20,91],[49,90],[65,99],[86,86],[118,88],[127,103],[155,103],[177,109],[181,139],[174,161],[148,173],[84,174],[73,157],[49,162],[25,148],[15,126]];
const reading=[[24,92],[46,101],[65,103],[93,118],[109,113],[139,101],[165,91],[176,112],[178,143],[165,160],[148,160],[119,175],[97,181],[68,172],[45,158],[30,152],[14,135],[14,115]];
function rigForeground(row,col){
 switch(row){
 case 1:return [rightNear[col],col>=1&&col<=5?[[158,23],[191,15],[191,140],[164,143],[164,106]]:null].filter(Boolean);
 case 2:return [leftNear[col],col>=1&&col<=5?[[4,5],[33,5],[33,112],[10,145],[0,146],[0,30]]:null].filter(Boolean);
 case 3:return [col===1||col===2?foreWingR:null].filter(Boolean);
 case 4:return col===2?[foreWingL,foreWingR]:[];
 case 6:return col===1?[foreWingL,[[136,103],[160,105],[178,113],[179,139],[161,157],[142,155],[129,143]]]:col===2||col===4?[folded]:col===3?[[[3,100],[33,95],[50,107],[45,135],[30,147],[5,138]],[[145,99],[175,93],[189,102],[190,137],[168,147],[146,136]]]:col===5?[foreWingR]:[];
 case 7:return col===1?[notebook1,notebookRight1]:col===2?[mugNote]:[notebook0];
 case 8:return [reading];
 default:return [];
 }
}
// Exact lower alpha bounds measured from the original toe silhouettes, per frame.
// [centre X, toe sole Y, width including allowance, lower cut-out top].
const footLandmarks=[[[[63.0,195,35,184],[121.5,195,36,184]],[[61.0,197,39,186],[121.5,196,36,185]],[[61.0,197,39,186],[121.5,197,36,186]],[[62.0,197,35,186],[120.5,197,36,186]],[[68.5,197,38,186],[126.0,197,35,186]],[[63.5,196,36,185],[123.0,196,35,185]]],[[[51.5,189,29,178],[92.0,189,31,178]],[[35.0,186,29,175],[78.0,189,33,178]],[[35.5,186,30,175],[79.5,189,32,178]],[[40.0,186,29,175],[85.0,189,33,178]],[[39.0,185,29,174],[84.5,189,32,178]],[[37.0,186,29,175],[83.0,189,33,178]],[[49.5,187,29,176],[92.0,189,31,178]],[[49.0,189,29,178],[90.0,189,31,178]]],[[[103.5,199,29,188],[139.5,195,29,184]],[[102.0,199,29,188],[138.0,195,29,184]],[[101.0,199,29,188],[137.5,195,29,184]],[[111.5,199,29,188],[139.0,195,35,184]],[[105.0,199,29,188],[141.0,195,29,184]],[[100.0,199,29,188],[136.5,195,29,184]],[[101.0,199,29,188],[138.5,195,29,184]],[[101.0,199,29,188],[138.0,195,29,184]]],[[[65.5,186,32,175],[119.0,186,33,175]],[[59.5,186,32,175],[113.0,186,33,175]],[[55.5,186,32,175],[110.0,186,33,175]],[[65.5,187,32,176],[119.5,187,34,176]]],[[[62.0,198,33,187],[126.5,198,34,187]],[[62.5,198,34,187],[126.0,198,33,187]],[[62.0,192,31,181],[128.0,191,31,180]],[[62.0,198,33,187],[126.5,198,34,187]],[[63.0,198,33,187],[126.5,198,34,187]]],[[[60.5,189,29,178],[126.5,190,38,179]],[[57.5,189,29,178],[123.0,190,37,179]],[[57.5,189,29,178],[123.5,189,38,178]],[[57.5,189,29,178],[123.5,189,38,178]],[[56.0,189,29,178],[122.0,190,37,179]],[[57.5,189,29,178],[124.0,189,37,178]],[[56.5,189,29,178],[122.5,189,38,178]],[[57.0,189,29,178],[123.0,189,37,178]]],[[[68.0,185,31,174],[117.0,185,31,174]],[[77.5,186,32,175],[126.0,186,31,175]],[[70.0,185,31,174],[119.5,185,30,174]],[[69.5,184,30,173],[120.0,184,29,173]],[[71.0,185,31,174],[120.5,185,30,174]],[[67.0,185,31,174],[118.0,185,31,174]]],[[[64.5,189,36,178],[129.0,189,35,178]],[[61.5,190,40,179],[128.5,190,38,179]],[[63.0,189,37,178],[127.5,189,36,178]],[[66.0,189,39,178],[128.5,189,36,178]],[[64.0,190,39,179],[127.5,190,36,179]],[[64.0,189,37,178],[128.5,189,36,178]]],[[[70.5,200,36,189],[125.0,200,33,189]],[[68.0,200,33,189],[123.5,200,36,189]],[[68.5,200,36,189],[125.0,200,33,189]],[[65.5,200,34,189],[121.0,200,35,189]],[[69.5,200,34,189],[125.5,199,32,188]],[[67.5,200,34,189],[124.5,200,34,189]]]];
// Pixel samples of the ORIGINAL alpha contour, measured in each 192×208
// cell. Crown = [centre X, rim-contact Y, measured span plus 2px cloth];
// belly = [centre X, width at 17px above hem]. Anatomical scan windows
// exclude the raised wing rather than using the entire cell's bounding box.
const crownContacts=[[[94.5,61,140],[95.0,61,141],[95.0,61,141],[95.0,60,139],[103.0,60,137],[93.5,61,138]],[[109.5,88,116],[110.0,88,117],[105.0,87,117],[108.0,87,119],[108.0,86,119],[105.0,88,117],[111.5,88,116],[109.5,89,116]],[[76.5,98,116],[72.5,98,112],[78.0,98,119],[79.0,98,113],[78.5,98,118],[77.0,98,121],[75.0,98,113],[77.0,98,113]],[[95.5,71,132],[90.0,70,133],[89.0,70,135],[94.5,70,128]],[[96.0,64,133],[95.5,64,130],[96.5,58,132],[96.0,64,131],[95.5,65,130]],[[92.5,67,140],[90.5,67,138],[90.5,67,140],[90.5,70,140],[88.5,69,140],[91.0,69,139],[89.5,69,138],[90.5,71,136]],[[94.5,71,120],[108.0,71,119],[95.0,71,121],[94.5,71,120],[95.5,71,120],[91.5,72,120]],[[94.0,68,123],[98.0,67,115],[89.5,67,116],[94.5,68,122],[92.0,69,119],[94.5,69,120]],[[94.0,57,131],[87.5,62,130],[95.5,57,130],[91.5,57,124],[105.0,59,131],[96.0,57,131]]];
const bellyContacts=[[[97.0,115],[97.0,115],[97.5,114],[96.5,108],[97.5,104],[96.5,112]],[[91.0,105],[92.5,98],[85.5,96],[89.5,92],[89.0,91],[86.0,97],[90.0,105],[90.0,103]],[[98.0,93],[97.5,98],[98.5,96],[100.5,86],[99.0,91],[97.0,99],[98.0,97],[99.5,98]],[[96.0,105],[90.0,105],[87.0,105],[96.0,105]],[[96.0,107],[96.0,107],[96.0,99],[95.5,106],[96.0,107]],[[101.0,121],[102.0,133],[102.5,132],[97.0,123],[96.0,123],[97.5,124],[96.0,125],[98.0,125]],[[96.5,98],[105.0,103],[95.5,98],[97.5,100],[96.5,98],[95.5,100]],[[95.0,113],[98.0,119],[96.0,119],[96.0,113],[96.0,119],[95.5,112]],[[94.0,111],[101.0,111],[93.0,113],[95.0,113],[94.0,111],[94.0,113]]];
const rigRect=(cx,top,w,h,angle=0)=>({x:cx-w/2,y:top,w,h,angle});
export function wardrobeFrame(row,col){
 const f=rigFrames[row]?.[col]||rigFrames[0][0];
 const [hx,hy,hw,ht,ex,ey,es,et,bx,ny,bw,by,bt,lfx,lfy,rfx,rfy]=f;
 const side=row===1?1:row===2?-1:0,depth=side ? .84 : 1;
 // The hat artwork has a deep curved opening: its outer bottom is NOT
 // the seating line. It must wrap the forehead, and both rim ends must meet
 // the head silhouette. For the original front cell the crown spans x26..166
 // at y60, the brow begins at y40. The brim opening is ~21% of the art height.
 // The same measured crown/angle on each cell drives the contact geometry.
 const [rimX,rimY,hatWidth]=crownContacts[row]?.[col]||crownContacts[0][0],hatHeight=hatWidth*.80;
 const head={
  'wizard-hat':{...rigRect(rimX,rimY-hatWidth*.86,hatWidth,hatWidth*.86,ht),origin:'50% 82%'},
  beanie:{...rigRect(rimX,rimY-hatHeight,hatWidth,hatHeight,ht),origin:'50% 79%'},
  bonnet:{...rigRect(hx+side*3,ny+8-hw*1.07,hw*1.17,hw*1.07,ht),origin:'50% 50%'},
  crown:{...rigRect(hx,hy+47-hw*.44,hw*1.02,hw*.44,ht),origin:'50% 87%'}
 };
 const chestH=by-ny,torsoTilt=side?-bt:bt,torsoX=bx-side*4;
 const [bellyX,bellyW]=bellyContacts[row]?.[col]||bellyContacts[0][0];
 // The knitted strips follow the changing lower silhouette, including
 // lateral movement of the belly in a flight or leaned pose.
 const knitFit={variance:Math.max(-.12,Math.min(.12,bellyW/bw-(side?.84:.79))),shift:Math.max(-.12,Math.min(.12,(bellyX-torsoX)/bw*(side===-1?-1:1)))};

 // The front cell's torso at collar/wing seams spans roughly 145px;
 // x52..142 at the rounded belly hem. Fit the full knitted shoulder width,
 // and let the rounded tailored hem taper naturally. Pose-specific widths
 // are measured from the original owl, not from the inventory thumbnail.
 const body={
  cardigan:rigRect(torsoX,ny+(side?4:1),bw*(side?1.02:1.035),chestH-(side?7:5),torsoTilt),
  cloak:rigRect(torsoX,ny+(side?7:0),bw*(side?.99:1.00),chestH-(side?5:0),torsoTilt)
 };
 const neck={
  bowtie:rigRect(ex-side*7,ny+(side?8:1),Math.min(43,bw*.30),Math.min(22,bw*.16),torsoTilt),
  shawl:rigRect(torsoX,ny+(side?7:-3),bw*(side?.79:.87),Math.min(49,chestH*.68),torsoTilt)
 };
 // Ring centres, not the image border, are aligned to the two original
 // pupils. The original dark glasses are locally replaced only when eyewear
 // is worn; no duplicate frames and no changes to the default owl.
 const sw=es*1.80,sh=sw*.43,mw=side?43:51,mh=mw*1.12;
 const near=ex+(side===1?-es*.5:es*.5),mx=near-mw*(side===1?.62:.38),my=ey-mh*.41;
 const face={specs:rigRect(ex,ey-sh*.50,sw,sh,et),monocle:{x:mx,y:my,w:mw,h:mh,angle:et,mirror:side===1}};
 const satchelW=side?46:47,satchelH=satchelW*.89,bagSide=side?-side:1;
 const back=rigRect(torsoX+bagSide*bw*.52,ny+chestH*.44,satchelW,satchelH,torsoTilt+bagSide*7);
 // Physical leather sling, from opposite shoulder to the bag handle.
 const strapStart={x:torsoX-bagSide*bw*.29,y:ny+9};
 const strapEnd={x:back.x+back.w*.49,y:back.y+back.h*.16};
 const strap={start:strapStart,end:strapEnd};
 const pin=rigRect(torsoX+side*bw*.13+(side?0:bw*.22),ny+chestH*.24,15*depth,17*depth,torsoTilt);
 const feet=footLandmarks[row]?.[col]||footLandmarks[0][0];
 // Original toes are only ~11–14px high. A short wellie is a little taller
 // than the toes, but its cuff tucks behind the lower feather/knit hem.
 const fittedBoot=(f,angle)=>{const h=Math.max(21,Math.min(24,f[1]-f[3]+12));return rigRect(f[0],f[1]-h+1,f[2]-6,h,angle)};
 const bootL=fittedBoot(feet[0],side?-side*6:bt),bootR=fittedBoot(feet[1],side?-side*5:bt);
 // A lower-edge notch removes only the original toe area when boots are worn.
 // The boots themselves cover the notches; bare feet are never altered.
 const [fl,fr]=feet,cutL=[fl[0]-fl[2]/2,fl[0]+fl[2]/2,fl[3]-4],cutR=[fr[0]-fr[2]/2,fr[0]+fr[2]/2,fr[3]-4];
 // Adjacent perspective feet must not produce intersecting notch polygons.
 const mid=(cutL[1]+cutR[0])/2;if(cutL[1]>cutR[0]){cutL[1]=mid;cutR[0]=mid;}
 const toeClip=[[0,0],[192,0],[192,208],[cutR[1],208],[cutR[1],cutR[2]],[cutR[0],cutR[2]],[cutR[0],208],[cutL[1],208],[cutL[1],cutL[2]],[cutL[0],cutL[2]],[cutL[0],208],[0,208]];

 return {head,body,neck,face,back,pin,bootL,bootR,toeClip,strap,knitFit,anatomy:{rimX,rimY,hatWidth,bellyX,bellyW,footLandmarks:feet},foreground:rigForeground(row,col),side};
}
const pct=(n,total)=>(Math.round(n/total*100000)/1000)+'%';
function applyRect(node,rect){
 if(!node||!rect)return;
 Object.assign(node.style,{left:pct(rect.x,192),top:pct(rect.y,208),width:pct(rect.w,192),height:pct(rect.h,208),bottom:'auto',right:'auto',transform:`rotate(${rect.angle}deg)${rect.mirror?' scaleX(-1)':''}`,transformOrigin:rect.origin||'50% 50%'});
}
function applyNativeSprite(node,row,col){
 if(!node||node.hidden||node.dataset.nativeBand===undefined)return false;
 const band=Number(node.dataset.nativeBand),columns=Number(node.dataset.nativeColumns);
 Object.assign(node.style,{left:'0%',top:pct(-64,208),width:'100%',height:pct(272,208),right:'auto',bottom:'auto',transform:'none',transformOrigin:'50% 50%'});
 node.style.setProperty('--worn-size',(columns*100)+'% 900%');
 node.style.setProperty('--worn-pos',((band*8+col)/(columns-1)*100)+'% '+(row/8*100)+'%');return true
}
function applyBoot(node,prefix,r){
 for(const [key,val] of Object.entries({left:pct(r.x,192),top:pct(r.y,208),width:pct(r.w,192),height:pct(r.h,208),angle:r.angle+'deg'}))node.style.setProperty('--'+prefix+'-'+key,val);
}
// The frame clock calls this after every cell change, and a wardrobe change calls
// it immediately using the already displayed cell. All layers share .owl-body
// with the original sprite, so CSS squash/lean/cuddle motions remain in sync too.
export function dressWardrobeFrame(nodes,row,col){
 const r=wardrobeFrame(row,col),pos=spritePosition(row,col);
 for(const key of ['head','body','neck','face']){
  const node=nodes[key];if(!node||node.hidden)continue;
  node.dataset.side=String(r.side);if(!applyNativeSprite(node,row,col))applyRect(node,r[key][node.dataset.shape]);
 }
 if(nodes.body && !nodes.body.hidden){nodes.body.style.setProperty('--knit-variance',String(r.knitFit.variance));nodes.body.style.setProperty('--knit-shift',String(r.knitFit.shift));}
 if(nodes.hat)applyRect(nodes.hat,r.head['wizard-hat']);
 if(nodes.back&&!nodes.back.hidden)applyRect(nodes.back,r.back);
 if(nodes.strap){
  nodes.strap.hidden=!nodes.back||nodes.back.hidden;
  if(!nodes.strap.hidden){const {start,end}=r.strap,dx=end.x-start.x,dy=end.y-start.y;Object.assign(nodes.strap.style,{left:pct(start.x,192),top:pct(start.y,208),width:pct(Math.hypot(dx,dy),192),height:pct(5,208),transform:`rotate(${Math.atan2(dy,dx)*180/Math.PI}deg)`,transformOrigin:'0% 50%'});}
 }
 if(nodes.faceBase){nodes.faceBase.hidden=!nodes.face||nodes.face.hidden;if(!nodes.faceBase.hidden)nodes.faceBase.style.backgroundPosition=pos;}
 if(nodes.pin&&!nodes.pin.hidden)applyRect(nodes.pin,r.pin);
 if(nodes.feet&&!nodes.feet.hidden){if(!applyNativeSprite(nodes.feet,row,col)){applyBoot(nodes.feet,'boot-l',r.bootL);applyBoot(nodes.feet,'boot-r',r.bootR);}nodes.feet.dataset.side=String(r.side)}
 if(nodes.sprite)nodes.sprite.style.clipPath=nodes.feet&&!nodes.feet.hidden?'polygon('+r.toeClip.map(([x,y])=>pct(x,192)+' '+pct(y,208)).join(',')+')':'';
 const layered=['body','neck','pin','back'].some(k=>nodes[k]&&!nodes[k].hidden);
 for(let i=0;i<(nodes.foreground||[]).length;i++){
  const node=nodes.foreground[i],poly=r.foreground[i];
  if(!node)continue;
  node.hidden=!layered||!poly;
  if(!node.hidden){node.style.backgroundPosition=pos;node.style.clipPath='polygon('+poly.map(([x,y])=>pct(x,192)+' '+pct(y,208)).join(',')+')'}
 }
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
 circle:[{pose:'cuddle',motion:'circle-swirl',say:'Ooh little circle rubs, my favourite!',heart:true},{pose:'content',motion:'circle-squish',say:'Round and round we go!',heart:true},{pose:'delight',motion:'circle-sway',say:'That tickles!',heart:true}],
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
