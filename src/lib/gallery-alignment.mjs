// Coordinates are fractions of the SAME object-fit:cover viewport (not source pixels).
// Uniform similarity only. No shear, anisotropic stretch, perspective or retouching.
const finite = n => Number.isFinite(n);
const bounds = p => Array.isArray(p) && p.length === 2 && p.every(v => finite(v) && v >= 0 && v <= 1);
const avg = values => values.reduce((a,b)=>a+b,0)/values.length;
const hypot = Math.hypot;

export function parseRatio(value) {
  const match=String(value).trim().match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  const a=match ? Number(match[1])/Number(match[2]) : Number(value);
  return finite(a)&&a>=0.35&&a<=3 ? a : NaN;
}
export function fitGalleryAlignment(before, after, aspect) {
  if (!finite(aspect)||aspect<0.35||aspect>3||!Array.isArray(before)||!Array.isArray(after)||
      before.length!==after.length||before.length<3||before.length>20||
      !before.every(bounds)||!after.every(bounds)) return {ok:false,reason:'invalid-points'};
  const n=before.length,diag=hypot(aspect,1);
  // Euclidean fitting in viewport-height units, not normalized-square units.
  const source=after.map(([x,y])=>[x*aspect,y]),target=before.map(([x,y])=>[x*aspect,y]);
  const centroid=p=>[avg(p.map(q=>q[0])),avg(p.map(q=>q[1]))];
  const sc=centroid(source),tc=centroid(target);
  const spread=p=>{
    let maxDist=0,maxArea=0;
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      maxDist=Math.max(maxDist,hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]));
      for(let k=j+1;k<n;k++){
        maxArea=Math.max(maxArea,Math.abs((p[j][0]-p[i][0])*(p[k][1]-p[i][1])-(p[j][1]-p[i][1])*(p[k][0]-p[i][0]))/2);
      }
    }
    return maxDist>=.16*diag && maxArea>=.004*diag*diag;
  };
  if(!spread(source)||!spread(target))return {ok:false,reason:'poor-spread'};
  let dot=0,cross=0,den=0;
  source.forEach(([x,y],i)=>{
    x-=sc[0];y-=sc[1];const u=target[i][0]-tc[0],v=target[i][1]-tc[1];
    dot+=x*u+y*v;cross+=x*v-y*u;den+=x*x+y*y;
  });
  const a=dot/den,b=cross/den,scale=hypot(a,b),rotation=Math.atan2(b,a)*180/Math.PI;
  if(!finite(scale)||scale<1e-8)return {ok:false,reason:'degenerate'};
  const tx=tc[0]-a*sc[0]+b*sc[1],ty=tc[1]-b*sc[0]-a*sc[1];
  const errors=source.map(([x,y],i)=>hypot(a*x-b*y+tx-target[i][0],b*x+a*y+ty-target[i][1])/diag*100);
  const rms=Math.sqrt(avg(errors.map(e=>e*e))),maxError=Math.max(...errors);
  const center=[aspect/2,.5];
  // CSS transforms around image center, so convert the translation from top-left coordinates.
  const x=(tx+a*center[0]-b*center[1]-center[0])/aspect*100;
  const y=(ty+b*center[0]+a*center[1]-center[1])*100;
  // Find minimum common centered zoom such that BOTH photos cover the full comparison viewport.
  // The target center and four shrinking viewport corners must be inside inverse-transformed source.
  const det=scale*scale;
  const inv=(x,y)=>[(a*x+b*y)/det,(-b*x+a*y)/det];
  const q=inv(center[0]-tx,center[1]-ty);
  let commonZoom=1;
  if(q[0]<=0||q[0]>=aspect||q[1]<=0||q[1]>=1)commonZoom=Infinity;
  else for(const [cx,cy] of [[0,0],[aspect,0],[aspect,1],[0,1]]){
    const d=inv(cx-center[0],cy-center[1]);
    commonZoom=Math.max(commonZoom,d[0]>=0?d[0]/(aspect-q[0]):-d[0]/q[0],d[1]>=0?d[1]/(1-q[1]):-d[1]/q[1]);
  }
  commonZoom=Math.max(1,commonZoom*1.001); // tiny margin for rounding
  const transform={scale,rotation,x,y,commonZoom,rms,maxError,errors};
  // Conservative display guardrails; an unsuitable viewpoint remains unsuitable.
  if(rms>1.5||maxError>3)return {ok:false,reason:'residual',...transform};
  if(scale<.67||scale>1.5||Math.abs(rotation)>25)return {ok:false,reason:'large-transform',...transform};
  if(!finite(commonZoom)||commonZoom>1.35)return {ok:false,reason:'excessive-crop',...transform};
  return {ok:true,...transform};
}
export function getReviewedAlignment(c) {
  const l=c?.alignmentLandmarks;
  if(!l||l.reviewed!==true||l.ratio!==c.ratio)return null;
  const f=fitGalleryAlignment(l.before,l.after,parseRatio(c.ratio));
  return f.ok?f:null;
}
