import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {POSES,frameAt,duration,createAnimation,wardrobeFrame,dressWardrobeFrame,spritePosition} from '../frontend-reviewed/hoot-motion.mjs';

const slots=['head','neck','body','face','back','pin','feet','hat'];
const rects=r=>[...Object.values(r.head),...Object.values(r.neck),...Object.values(r.body),...Object.values(r.face),r.back,r.pin,r.bootL,r.bootR];
function node(shape=''){
 return {dataset:{shape},hidden:false,style:{setProperty(k,v){this[k]=v}}};
}
function outfit(){return {sprite:node(),head:node('wizard-hat'),neck:node('shawl'),body:node('cloak'),face:node('specs'),back:node(),pin:node(),feet:node(),hat:node(),strap:node(),faceBase:node(),foreground:[node(),node()]}}

test('all 57 actual original atlas cells supply finite, in-range independent wearable attachments',()=>{
 const occupied=[6,8,8,4,5,8,6,6,6];assert.equal(occupied.reduce((a,b)=>a+b,0),57);
 for(let row=0;row<occupied.length;row++)for(let col=0;col<occupied[row];col++){
  const r=wardrobeFrame(row,col);
  for(const p of rects(r)){
   assert.ok(['x','y','w','h','angle'].every(k=>Number.isFinite(p[k])),row+':'+col);
   assert.ok(p.w>0&&p.h>0&&p.x>-100&&p.x<192&&p.y>-160&&p.y<208);
   assert.ok(p.x+p.w<235&&p.y+p.h<216);
  }
  assert.ok(r.bootL.x<r.bootR.x);assert.ok(r.toeClip.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=192&&y>=0&&y<=208));assert.ok(r.head.beanie.origin?.includes('79%'));assert.ok(r.face.specs.w/r.face.specs.h<3);assert.ok(Number.isFinite(r.strap.start.x)&&Number.isFinite(r.strap.end.y));
  for(const poly of r.foreground)assert.ok(poly.length>=3&&poly.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=192&&y>=0&&y<=208));
 }
 for(const [name,pose] of Object.entries(POSES)){
  for(let t=0;t<duration(name);t+=45){const [row,col]=frameAt(name,t);assert.equal(row,pose.row);assert.ok(col<occupied[row]);assert.ok(wardrobeFrame(row,col).head.beanie)}
 }
});

test('tilted head turns the face and hat together without moving the neutral torso blindly',()=>{
 const idle=wardrobeFrame(0,0),tilted=wardrobeFrame(0,4),hop=wardrobeFrame(4,2);
 assert.equal(idle.head['wizard-hat'].angle,0);
 assert.equal(tilted.head['wizard-hat'].angle,8);
 assert.equal(tilted.face.specs.angle,8);
 assert.ok(tilted.body.cardigan.angle<tilted.head.beanie.angle);
 assert.ok(hop.head.beanie.y<wardrobeFrame(4,0).head.beanie.y);
 assert.ok(hop.bootL.y<wardrobeFrame(4,0).bootL.y);
 const right=wardrobeFrame(1,0),left=wardrobeFrame(2,0);
 assert.ok(right.face.specs.x>left.face.specs.x);
 assert.ok(right.back.x<right.body.cardigan.x);
 assert.ok(left.back.x>left.body.cardigan.x);
 assert.notEqual(wardrobeFrame(1,3).bootL.y,wardrobeFrame(1,3).bootR.y);
 assert.notEqual(left.bootL.y,left.bootR.y);
 assert.ok(right.neck.bowtie.y>right.face.specs.y+right.face.specs.h*.7);
});

test('the actual animation clock updates wardrobe on every changed atlas frame and keeps foreground props in sync',()=>{
 const n=outfit(),sprite=node(),frames=[];let clock=0;
 const a=createAnimation(sprite,()=>clock,(r,c)=>{frames.push([r,c]);dressWardrobeFrame(n,r,c)});
 a.setRest(false);assert.deepEqual(frames,[[0,0]]);
 const first=n.head.style.top;
 clock=4150;a.render();assert.equal(sprite.dataset.frame,'0:4');
 assert.equal(n.head.style.transform,'rotate(8deg)');
 assert.equal(n.face.style.transform,'rotate(8deg)');
 assert.notEqual(n.head.style.top,first);
 a.render();assert.equal(frames.length,2); // same atlas cell doesn't cause extra DOM writes
 a.play('right');assert.equal(sprite.dataset.frame,'1:0');
 assert.equal(n.foreground[0].hidden,false);
 assert.equal(n.foreground[0].style.backgroundPosition,spritePosition(1,0));assert.equal(n.faceBase.style.backgroundPosition,spritePosition(1,0));assert.equal(n.faceBase.hidden,false);assert.equal(n.strap.hidden,false);assert.match(n.sprite.style.clipPath,/^polygon/);
 assert.match(n.foreground[0].style.clipPath,/^polygon\(/);
 const bootLeft=n.feet.style['--boot-l-left'];
 clock+=90;a.render();assert.equal(sprite.dataset.frame,'1:1');assert.notEqual(n.feet.style['--boot-l-left'],bootLeft);
 a.play('notes');assert.equal(sprite.dataset.frame,'7:0');assert.equal(n.foreground[0].hidden,false);
 clock+=650;a.render();assert.equal(sprite.dataset.frame,'7:1');assert.equal(n.foreground[1].hidden,false);
 assert.equal(n.foreground[1].style.backgroundPosition,spritePosition(7,1));
 a.play('book');assert.equal(sprite.dataset.frame,'8:0');assert.equal(n.foreground[0].hidden,false);
 a.setRest(true);assert.equal(sprite.dataset.frame,'0:2');assert.equal(n.foreground[0].hidden,true);
 a.setRest(true,false);a.play('wave');assert.equal(sprite.dataset.frame,'0:2');
});

test('mixed outfit slot geometry is independent, and animation never changes the worn selections',()=>{
 const n=outfit();
 dressWardrobeFrame(n,1,3);
 const before=JSON.stringify(n.head.style);
 n.neck.dataset.shape='bowtie';n.body.dataset.shape='cardigan';
 dressWardrobeFrame(n,1,3);
 assert.equal(JSON.stringify(n.head.style),before);
 assert.equal(n.head.dataset.shape,'wizard-hat');
 assert.equal(n.neck.dataset.shape,'bowtie');
 assert.notEqual(n.neck.style.width,n.body.style.width);
 assert.notEqual(n.feet.style['--boot-r-left'],n.feet.style['--boot-l-left']);
 for(const k of slots.filter(k=>!['hat','head','face'].includes(k)))n[k].hidden=true;
 dressWardrobeFrame(n,7,1);assert.ok(n.foreground.every(n=>n.hidden));assert.equal(n.strap.hidden,true);assert.equal(n.sprite.style.clipPath,'');n.face.hidden=true;dressWardrobeFrame(n,7,1);assert.equal(n.faceBase.hidden,true);
});

test('reviewed renderer puts wardrobe and foreground masks in the same original sprite transform',()=>{
 const html=readFileSync(new URL('../frontend-reviewed/index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('../frontend-reviewed/style.css',import.meta.url),'utf8');
 const app=readFileSync(new URL('../frontend-reviewed/app.mjs',import.meta.url),'utf8');
 assert.match(html,/class="owl-body".*id="owl-img".*id="wear-head".*id="wear-foreground-a".*id="wear-foreground-b"/s);
 assert.match(app,/createAnimation\(el.img,\(\)=>performance.now\(\),dressFrame\)/);
 assert.match(app,/for\(const k of \['head','body','neck','face','back','pin','feet'\]\)gearNode\('wear-'\+k,null\)/);assert.match(app,/const version=wornTheme\(s\)/);assert.match(app,/classList.toggle\('whole-outfit'/);assert.doesNotMatch(app,/preview-fern|try-outfit/);
 assert.match(app,/dressFrame\(\.\.\.\(el.img.dataset.frame/);
 assert.match(app,/rig-boot-left/);
 assert.match(css,/\.owl-body #wear-back\{z-index:5\}/);assert.match(css,/\.owl-body \.wear-face-base\{[^}]*z-index:7/);assert.match(html,/id="wear-strap"/);assert.match(html,/id="wear-face-base"/);
 assert.match(css,/\.owl-body \.hoot-wear-foreground\{[^}]*z-index:6/);
 assert.match(css,/\.owl-body #wear-head,\.owl-body #hat\{z-index:9\}/);
});

 test('the wearable-only texture follows the front/side frame while the inventory art stays unchanged',()=>{const n=outfit();n.body.dataset.shape='cardigan';dressWardrobeFrame(n,0,0);assert.equal(n.body.dataset.side,'0');dressWardrobeFrame(n,1,3);assert.equal(n.body.dataset.side,'1');dressWardrobeFrame(n,2,3);assert.equal(n.body.dataset.side,'-1');n.face.dataset.shape='monocle';dressWardrobeFrame(n,1,0);assert.match(n.face.style.transform,/scaleX\(-1\)/);dressWardrobeFrame(n,2,0);assert.doesNotMatch(n.face.style.transform,/scaleX/);});

test('actual neutral sprite contacts constrain hat brim, full shoulder and short individual wellies',()=>{
 const r=wardrobeFrame(0,0),{rimX,rimY,hatWidth,bellyX,bellyW,footLandmarks}=r.anatomy;
 assert.deepEqual([rimX,rimY,hatWidth,bellyX,bellyW],[94.5,61,140,97,115]);
 const b=r.head.beanie;assert.equal(b.x+b.w/2,rimX);assert.equal(b.y+b.h,rimY);
 assert.equal(r.head['wizard-hat'].y+r.head['wizard-hat'].h,rimY);
 assert.ok(r.body.cardigan.w>=145&&r.body.cardigan.w<=152);
 assert.ok(r.body.cardigan.y>=106&&r.body.cardigan.y<=111);
 assert.ok(r.body.cardigan.y+r.body.cardigan.h>=179&&r.body.cardigan.y+r.body.cardigan.h<=185);
 for(const [boot,landmark] of [[r.bootL,footLandmarks[0]],[r.bootR,footLandmarks[1]]]){
  assert.equal(boot.x+boot.w/2,landmark[0]);assert.equal(boot.y+boot.h,landmark[1]+1);
  assert.equal(boot.w,landmark[2]-6);assert.ok(boot.h>=21&&boot.h<=24)
 }
});

test('crown seats and belly taper use independently measured contacts throughout every original cell',()=>{
 const occupied=[6,8,8,4,5,8,6,6,6],seen=new Set();
 for(let r=0;r<occupied.length;r++)for(let c=0;c<occupied[r];c++){
  const f=wardrobeFrame(r,c),a=f.anatomy;
  assert.equal(f.head.beanie.x+f.head.beanie.w/2,a.rimX);assert.ok(Math.abs(f.head.beanie.y+f.head.beanie.h-a.rimY)<1e-8);
  assert.ok(a.hatWidth>=110&&a.hatWidth<=150);assert.ok(a.bellyW>=70&&a.bellyW<=145);
  assert.ok(Math.abs(f.knitFit.variance)<=.12&&Math.abs(f.knitFit.shift)<=.12);
  seen.add(JSON.stringify(f.knitFit));
 }
 assert.ok(seen.size>30);
 const n=outfit();n.body.dataset.shape='cardigan';dressWardrobeFrame(n,0,0);const before=n.body.style['--knit-shift'];
 dressWardrobeFrame(n,1,3);assert.notEqual(n.body.style['--knit-shift'],before);
});

test('rich worn sheets select original frame at the same scale for hat, cardigan and boots',()=>{
 const n=outfit();for(const k of ['head','body','feet']){n[k].dataset.nativeBand='0';n[k].dataset.nativeColumns='8';}
 for(let r=0;r<9;r++)for(let c=0;c<[6,8,8,4,5,8,6,6,6][r];c++){
  dressWardrobeFrame(n,r,c);
  for(const k of ['head','body','feet']){assert.equal(n[k].style.width,'100%');assert.equal(n[k].style.transform,'none');assert.equal(n[k].style['--worn-pos'],(c/7*100)+'% '+(r/8*100)+'%')}
 }
});
