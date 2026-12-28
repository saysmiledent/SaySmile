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
export function fitGalleryAlignment(before, after, aspect, options = {}) {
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
  let commonX=0,commonY=0;
  if(options.crop==='overlap'){
    // Largest aspect-preserving window inside the intersection of both frames, preserving
    // all chosen landmarks. Move the shared window only if necessary to avoid excessive crop.
    const ux=[a/det,b/det],uy=[-b/det,a/det];
    const project=(u,p)=>u[0]*p[0]+u[1]*p[1];
    const aligned=source.map(([u,v])=>[a*u-b*v+tx,b*u+a*v+ty]);
    const landmarks=target.concat(aligned);
    const minX=Math.min(...landmarks.map(p=>p[0])),maxX=Math.max(...landmarks.map(p=>p[0]));
    const minY=Math.min(...landmarks.map(p=>p[1])),maxY=Math.max(...landmarks.map(p=>p[1]));
    function clip(poly,n,limit){
      const out=[];
      for(let i=0;i<poly.length;i++){
        const p=poly[i],q=poly[(i+1)%poly.length],dp=project(n,p)-limit,dq=project(n,q)-limit;
        if(dp<=1e-10)out.push(p);
        if((dp<0)!==(dq<0)&&Math.abs(dp-dq)>1e-14){
          const k=dp/(dp-dq);out.push([p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1])]);
        }
      }
      return out;
    }
    function polygon(s){
      const hx=aspect*s/2,hy=s/2;
      const loX=Math.max(hx,maxX-hx),hiX=Math.min(aspect-hx,minX+hx);
      const loY=Math.max(hy,maxY-hy),hiY=Math.min(1-hy,minY+hy);
      if(loX>hiX||loY>hiY)return [];
      let poly=[[loX,loY],[hiX,loY],[hiX,hiY],[loX,hiY]];
      for(const [u,extent] of [[ux,aspect],[uy,1]]){
        const e=Math.abs(u[0])*hx+Math.abs(u[1])*hy,shift=project(u,[tx,ty]);
        poly=clip(poly,u,extent-e+shift);
        poly=clip(poly,[-u[0],-u[1]],-e-shift);
        if(!poly.length)return [];
      }
      return poly;
    }
    // With landmark containment, feasibility need not be monotonic at tiny windows.
    // Scan from largest toward smaller, then refine only the first feasible interval.
    let best=null,low=0,high=1;
    for(let i=0;i<=200;i++){
      const s=1-i/200,poly=polygon(s);
      if(poly.length){best=poly;low=s;high=Math.min(1,s+.005);break}
    }
    if(best){
      for(let i=0;i<35;i++){
        const s=(low+high)/2,poly=polygon(s);
        if(poly.length){low=s;best=poly}else high=s;
      }
      // Project original frame center to nearest point in the feasible polygon.
      function near(p,q){
        const d=[q[0]-p[0],q[1]-p[1]],dd=project(d,d);
        const t=dd?Math.max(0,Math.min(1,project(d,[center[0]-p[0],center[1]-p[1]])/dd)):0;
        return [p[0]+t*d[0],p[1]+t*d[1]];
      }
      const signs=best.map((p,i)=>{
        const q=best[(i+1)%best.length];return (q[0]-p[0])*(center[1]-p[1])-(q[1]-p[1])*(center[0]-p[0]);
      });
      const inside=best.length>=3&&signs.every(v=>v>=-1e-9);
      let c=inside?center:best.map((p,i)=>near(p,best[(i+1)%best.length])).sort((p,q)=>hypot(p[0]-center[0],p[1]-center[1])-hypot(q[0]-center[0],q[1]-center[1]))[0];
      // The best polygon may be degenerate at optimum; choose its centroid if numerical
      // center inclusion is ambiguous. A tiny extra zoom ensures no exposed background.
      if(best.length<3||Math.abs(best.reduce((sum,p,i)=>{const q=best[(i+1)%best.length];return sum+p[0]*q[1]-p[1]*q[0]},0))<1e-12)c=centroid(best);
      commonZoom=1.001/low;
      commonX=(center[0]-c[0])*commonZoom/aspect*100;
      commonY=(center[1]-c[1])*commonZoom*100;
    }else commonZoom=Infinity;
  }
  const transform={scale,rotation,x,y,commonZoom,commonX,commonY,rms,maxError,errors};
  // Conservative display guardrails; an unsuitable viewpoint remains unsuitable.
  if(rms>1.5||maxError>3)return {ok:false,reason:'residual',...transform};
  if(scale<.67||scale>1.5||Math.abs(rotation)>25)return {ok:false,reason:'large-transform',...transform};
  if(!finite(commonZoom)||commonZoom>1.35)return {ok:false,reason:'excessive-crop',...transform};
  return {ok:true,...transform};
}
export function getReviewedAlignment(c) {
  const l=c?.alignmentLandmarks;
  if(!l||l.reviewed!==true||l.ratio!==c.ratio)return null;
  const f=fitGalleryAlignment(l.before,l.after,parseRatio(c.ratio),{crop:l.crop??'center'});
  return f.ok?f:null;
}
