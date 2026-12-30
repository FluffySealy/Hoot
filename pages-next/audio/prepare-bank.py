#!/usr/bin/env python3
"""Build the game-specific sound sprite from the user's supplied source files.
The individual files and resulting game bank are not published in the code repo.
No source is downloaded by this script. The public fixture contains silence only.
"""
import sys,pathlib,subprocess,json,hashlib,math,wave
import numpy as np
src,out=map(pathlib.Path,sys.argv[1:3]);out.mkdir(parents=True,exist_ok=True)
SOURCES=[
 ("eat","nahtt-eat-323883.mp3"),
 ("level","MAIN-LEVELUPuniversfield-level-up-05-326133.mp3"),
 ("milestone","MAIN-LEVELUP-10OR5LEVELS-universfield-level-up-08-402152.mp3"),
 ("adventure","adventurecomplete-universfield-level-complete-143022.mp3"),
 ("reward","REWARDS-universfield-level-passed-142971.mp3"),
 ("achievement","achievement-unlocked-universfield-achievement-unlock-243762.mp3"),
 ("location","locationunlocked-tommasomotteran-fantasy-flute-stinger-magical-rpg-forest-victory-610812.mp3"),
 ("pickup","ITEMPICKUP-tommasomotteran-item-pickup-sound-effect-game-collect-object-grab-inventory-ui-653304.mp3"),
 ("ui-save","UISAVE-tommasomotteran-playful-game-ui-selection-sound-retro-japanese-style-menu-639705.mp3"),
 ("request-hoot","IWANTSTROKESHOOT-universfield-owl-hoot-02-139676.mp3"),
 ("happy-hoot","HAPPY HOOT-lazychillzone-owl-hooting-1-232347.mp3"),
]
rate=44100;gap=round(.18*rate);cursor=0;parts=[];cues={}
for cue,name in SOURCES:
 raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(src/name),'-f','f32le','-ac','2','-ar',str(rate),'-'])
 a=np.frombuffer(raw,np.float32).reshape(-1,2).copy()
 peak=float(np.max(np.abs(a)));idx=np.flatnonzero(np.max(np.abs(a),axis=1)>max(.0015,peak*.009))
 if len(idx):
  pad=round(.035*rate);a=a[max(0,idx[0]-pad):min(len(a),idx[-1]+pad+1)].copy()
 peak=max(1e-9,float(np.max(np.abs(a))));rms=max(1e-9,float(np.sqrt(np.mean(a*a))))
 target=10**((-20 if cue in ['level','milestone','adventure','achievement','location'] else -23)/20)
 a*=min(target/rms,.79/peak,2.0)
 fade=min(round(.014*rate),len(a)//4);a[:fade]*=np.linspace(0,1,fade)[:,None];a[-fade:]*=np.linspace(1,0,fade)[:,None]
 cues[cue]={'start':round(cursor/rate,6),'duration':round(len(a)/rate,6)};parts.extend([a,np.zeros((gap,2),np.float32)]);cursor+=len(a)+gap
 print(cue,round(len(a)/rate,2),'seconds; peak',round(20*math.log10(float(np.max(np.abs(a)))),1),'dBFS')
samples=np.concatenate(parts).astype('<f4')
def encode(data,destination,bitrate="112k"):
 subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',bitrate,'-map_metadata','-1',str(destination)],input=data.tobytes(),check=True)
encode(samples,out/'sfx-bank.mp3')
encode(np.zeros_like(samples),out/'fixture-silent.mp3','32k')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
meta={'bankSha256':sha(out/'sfx-bank.mp3'),'fixtureSha256':sha(out/'fixture-silent.mp3'),'sampleRate':rate,'duration':round(len(samples)/rate,6),'cues':cues}
(out/'sfx-bank-meta.json').write_text(json.dumps(meta,indent=2)+'\n')
print('Bank seconds:',meta['duration'],'bytes:',(out/'sfx-bank.mp3').stat().st_size,'SHA256:',meta['bankSha256'])
