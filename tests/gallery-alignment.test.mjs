import test from 'node:test';
import assert from 'node:assert/strict';
import {fitGalleryAlignment,getReviewedAlignment,parseRatio} from '../src/lib/gallery-alignment.mjs';
const a=1.5, diag=Math.hypot(a,1);
const after=[[.22,.25],[.72,.23],[.48,.72],[.27,.64],[.79,.65]];
const toBefore=(p,scale,rot,tx,ty)=>{let x=(p[0]-.5)*a,y=p[1]-.5,t=rot*Math.PI/180;return [(.5*a+scale*(Math.cos(t)*x-Math.sin(t)*y)+tx)/a,.5+scale*(Math.sin(t)*x+Math.cos(t)*y)+ty];};
const near=(x,y,e=1e-8)=>assert.ok(Math.abs(x-y)<e,`${x} ≠ ${y}`);
test('recover rotation, aspect-aware translation and uniform scale',()=>{
 const before=after.map(p=>toBefore(p,1.08,-6,.025,-.018));const f=fitGalleryAlignment(before,after,a);
 assert.equal(f.ok,true);near(f.scale,1.08);near(f.rotation,-6);near(f.x,.025/a*100);near(f.y,-1.8);near(f.rms,0);
});
test('common crop covers inverse transformed corners',()=>{
 const before=after.map(p=>toBefore(p,.95,6,.026,-.018));const f=fitGalleryAlignment(before,after,a);
 assert.equal(f.ok,true); const ang=f.rotation*Math.PI/180;
 for(const [x,y] of [[-a/2,-.5],[-a/2,.5],[a/2,.5],[a/2,-.5]]){
 const u=x/f.commonZoom-f.x*a/100,v=y/f.commonZoom-f.y/100;
 const sx=(Math.cos(ang)*u+Math.sin(ang)*v)/f.scale+a/2,sy=(-Math.sin(ang)*u+Math.cos(ang)*v)/f.scale+.5;
 assert.ok(sx>=0&&sx<=a&&sy>=0&&sy<=1);
 }
});
test('three identical spaced points accepted, no artificial shape change',()=>{let f=fitGalleryAlignment(after.slice(0,3),after.slice(0,3),a);assert.equal(f.ok,true);near(f.scale,1);near(f.x,0);near(f.y,0);assert.ok(f.commonZoom<1.002);});
test('collinear landmarks refused',()=>assert.equal(fitGalleryAlignment([[.1,.1],[.3,.3],[.6,.6]],[[.1,.1],[.3,.3],[.6,.6]],a).reason,'poor-spread'));
test('one wrong point refused',()=>{const before=after.map(p=>[...p]);before[4]=[.5,.9];assert.equal(fitGalleryAlignment(before,after,a).ok,false)});
test('mirrored image refused',()=>assert.equal(fitGalleryAlignment(after.map(([x,y])=>[1-x,y]),after,a).ok,false));
test('crop guard rejects excessive cropping',()=>assert.equal(fitGalleryAlignment(after.map(p=>toBefore(p,.68,0,0,0)),after,a).reason,'excessive-crop'));
test('unreviewed or ratio mismatch cannot affect gallery',()=>{assert.equal(getReviewedAlignment({ratio:'3/2',alignmentLandmarks:{before:after,after,ratio:'3/2'}}),null);assert.equal(getReviewedAlignment({ratio:'4/3',alignmentLandmarks:{reviewed:true,before:after,after,ratio:'3/2'}}),null);assert.equal(getReviewedAlignment({ratio:'3/2',alignmentLandmarks:{reviewed:true,before:after,after,ratio:'3/2'}}).ok,true)});
test('invalid input and ratio rejected',()=>{assert.equal(fitGalleryAlignment([[2,1]],[[0,0]],a).ok,false);assert.equal(parseRatio('3/2'),1.5);assert.ok(Number.isNaN(parseRatio('3/0')))});
test('overlap crop moves both images together while covering both frames and preserving landmarks',()=>{
 const before=after.map(p=>toBefore(p,.94,5,.11,-.045));
 const f=fitGalleryAlignment(before,after,a,{crop:'overlap'});
 assert.equal(f.ok,true);
 assert.ok(f.commonX!==0||f.commonY!==0);
 const ang=f.rotation*Math.PI/180;
 const center=[a/2-f.commonX*a/100/f.commonZoom,.5-f.commonY/100/f.commonZoom];
 for(const [x,y] of [[-a/2,-.5],[-a/2,.5],[a/2,.5],[a/2,-.5]]){
 const bx=center[0]+x/f.commonZoom,by=center[1]+y/f.commonZoom;
 assert.ok(bx>=-1e-8&&bx<=a+1e-8&&by>=-1e-8&&by<=1+1e-8);
 const u=bx-a/2-f.x*a/100,v=by-.5-f.y/100;
 const sx=(Math.cos(ang)*u+Math.sin(ang)*v)/f.scale+a/2,sy=(-Math.sin(ang)*u+Math.cos(ang)*v)/f.scale+.5;
 assert.ok(sx>=0&&sx<=a&&sy>=0&&sy<=1);
 }
 for(const [x,y] of before){assert.ok(Math.abs((x*a-center[0])*f.commonZoom)<=a/2+1e-3);assert.ok(Math.abs((y-center[1])*f.commonZoom)<=.5+1e-3)}
});
test('every one of the 13 published photo pairs has a sound registration covering both full viewports',async()=>{
 const fs=await import('node:fs/promises');
 const source=await fs.readFile(new URL('../src/content/cases.ts',import.meta.url),'utf8');
 const lines=source.split('\n').filter(l=>l.trim().startsWith('{ id:')&&l.includes("kind: 'pair'"));
 assert.equal(lines.length,13);
 for(const line of lines){
  const id=line.match(/id: '([^']+)'/)[1];
  const ratio=line.match(/ratio: '([^']+)'/)[1];
  const reg=JSON.parse(line.match(/alignmentLandmarks: (\{"ratio":.*?\})/)[1]);
  const fit=getReviewedAlignment({ratio,alignmentLandmarks:reg});assert.ok(fit?.ok,id);
  const a=parseRatio(ratio),t=fit.rotation*Math.PI/180,z=fit.commonZoom;
  const center=[a/2-(fit.commonX??0)*a/100/z,.5-(fit.commonY??0)/100/z];
  for(const [x,y] of [[-a/2,-.5],[-a/2,.5],[a/2,.5],[a/2,-.5]]){
    const bx=center[0]+x/z,by=center[1]+y/z;
    assert.ok(bx>=-1e-8&&bx<=a+1e-8&&by>=-1e-8&&by<=1+1e-8,id+' before');
    const u=bx-a/2-fit.x*a/100,v=by-.5-fit.y/100;
    const sx=(Math.cos(t)*u+Math.sin(t)*v)/fit.scale+a/2,sy=(-Math.sin(t)*u+Math.cos(t)*v)/fit.scale+.5;
    assert.ok(sx>=0&&sx<=a&&sy>=0&&sy<=1,id+' after');
  }
  if(reg.crop==='overlap')for(const [x,y] of reg.before){
    assert.ok(Math.abs((x*a-center[0])*z)<=a/2+.002,id+' landmark X');
    assert.ok(Math.abs((y-center[1])*z)<=.5+.002,id+' landmark Y');
  }
 }
});
