// Parametric teaching models. Coordinates are illustrative, Y is the long axis.
// A surface returns position, local shade and optionally a colour override.
type V = number[];
export type Mesh = { v:Float32Array, f:Uint32Array, size:number, pitch:number, yaw:number, roll:number, cy:number };
const {sin,cos,exp,abs,sqrt,pow,PI,min,max,hypot}=Math, tau=2*PI;
const cl=(a:number)=>max(0,min(1,a)), g=(a:number)=>exp(-a*a);
function ease(a:number){a=cl(a);return a*a*(3-2*a)}
function curve(v:V,t:number){
 const a=cl(t)*(v.length-1),i=Math.min(v.length-2,Math.floor(a)),u=a-i,b=v[i],c=v[i+1];
 const m=(c-(v[i-1]??b))/2,n=((v[i+2]??c)-b)/2;
 return b+u*(m+u*(3*(c-b)-2*m-n+u*(2*(b-c)+m+n)));
}
const pearl=0xfffaf0,ivory=0xefd8ac,dentin=0xdeb16f,rose=0xe58182,steel=0xcad3e0,blue=0x419dea,coral=0xbc3640;
const blend=(a:number,b:number,u:number)=>[16,8,0].reduce((r,i)=>r+(((((a>>i)&255)*(1-u)+((b>>i)&255)*u)|0)<<i),0);
export function createModel(kind:string,t:number,quick=false):Mesh{
 const data:number[]=[],faces:number[]=[];
 let size=9.6,cy=-.5,pitch=.24,yaw=-.14,roll=-.13;
 function mesh(w:number,h:number,color:number,material:number,fn:(a:number,b:number)=>V,closed=true){
  if(quick){w=Math.max(6,Math.round(w*.63));h=Math.max(2,Math.round(h*.7))}
  const base=data.length/10,cols=w+1;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const [x,y,z,shade=1,rgb=color]=fn(i/w,j/h);
   data.push(x,y,z,0,0,0,(rgb>>16)*shade,((rgb>>8)&255)*shade,(rgb&255)*shade,material);
   if(i<w&&j<h){const a=base+j*cols+i;faces.push(a,a+cols,a+1,a+1,a+cols,a+cols+1)}
  }
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const a=(base+j*cols+i)*10,l=a+(i===0?closed?w-1:0:-1)*10,r=a+(i===w?closed?1-w:0:1)*10,b=j?a-cols*10:a,u=j<h?a+cols*10:a;
   let dx=data[r]-data[l],dy=data[r+1]-data[l+1],dz=data[r+2]-data[l+2];
   if(hypot(dx,dy,dz)<1e-6){const offset=(j===0?1:-1)*cols*10;dx=data[r+offset]-data[l+offset];dy=data[r+offset+1]-data[l+offset+1];dz=data[r+offset+2]-data[l+offset+2]}
   const vx=data[u]-data[b],vy=data[u+1]-data[b+1],vz=data[u+2]-data[b+2],x=vy*dz-vz*dy,y=vz*dx-vx*dz,z=vx*dy-vy*dx,m=hypot(x,y,z)||1;
   data[a+3]=x/m;data[a+4]=y/m;data[a+5]=z/m;
  }
 }
 function profile(path:number[][],color:number,mat=1,x=0,z=0){
  mesh(84,path.length-1,color,mat,(u,v)=>{const [y,r,s=1]=path[Math.round(v*(path.length-1))];return [x+r*cos(tau*u),y,z+r*sin(tau*u),s]});
 }
 function tube(fn:(q:number)=>V,r:number|((q:number)=>number),c:number,m=0,steps=32,sides=12){
  const [x,y,z]=fn(0),b=fn(.94),ref=abs(b[0]-x)>abs(b[2]-z)?[0,0,1]:[1,0,0];
  const cross=(a:V,b:V)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=(a:V)=>{const l=hypot(...a)||1;return a.map(e=>e/l)};
  let old=-1,p:V=[],L:V=[],R:V=[];
  mesh(sides,steps,c,m,(u,q)=>{
   if(q!==old){old=q;p=fn(q);const next=fn(min(1,q+.001)),prev=fn(max(0,q-.001)),d=norm(next.map((v,i)=>v-prev[i]));L=norm(cross(d,ref));R=cross(L,d)}
   const f=typeof r==='number'?r:r(q);
   return p.map((a,i)=>a+f*(L[i]*cos(tau*u)+R[i]*sin(tau*u)));
  })
 }
 function blob(x:number,y:number,z:number,rx:number,ry:number,rz:number,c:number,mat=0,n=2,rough=0){
  const f=(a:number)=>Math.sign(a)*pow(abs(a),2/n);
  mesh(26,16,c,mat,(u,v)=>{const a=tau*u,b=(v-.5)*PI,k=1+rough*sin(a*5)*cos(8*b)*cos(b);return [x+rx*f(cos(a))*f(cos(b))*k,y+ry*f(sin(b))*k,z+rz*f(sin(a))*f(cos(b))*k]})
 }
 // Four unequal cusps, fissures in the occlusal basin and a scalloped cervical line.
 function surface(x:number,z:number){
  const X=x+.11*sin(3.2*z)-.08*z,Z=z+.085*sin(4*x)-.12*x;
  return 2.8+.07*cos(x*2+z)+.05*sin(z*3)+.63*g((x+1.04)/.79)*g((z-1.03)/.78)+.71*g((x-.91)/.83)*g((z-1.12)/.76)+.8*g((x+1.02)/.86)*g((z+.88)/.87)+.58*g((x-.98)/.86)*g((z+.95)/.79)-.145*g(Z/.115)*g(x/1.26)-.125*g(X/.095)*g(z/1.38)-.08*g(X/.23)*g(Z/.2)
 }
 const fissure=(x:number,z:number)=>g((z+.085*sin(x*4)-x*.12)/.108)*g(x/1.2)+g((x+.11*sin(3*z))/.105)*g(z/1.3);
 function molar(y0:number,scale=1,offset=0,color=pearl){
  const cavity=kind==='caries'||kind==='filling';
  mesh(112,82,color,0,(u,v)=>{
   const a=tau*u,co=cos(a),si=sin(a),squircle=pow(abs(co)**2.75+abs(si)**2.75,-1/2.75);
   const shape=squircle*(1-.055*si+.03*cos(3*a+.4)+.012*cos(7*a+.2)),cleft=g((co-.085*si)/.12)*si**6+.6*g(si/.16);
   const b=cl((v-.09)/.47),q=cl((v-.56)/.44);
   const r=(1-q)*curve([1.13,1.52,1.73,1.89,2.01,2.04,2.02,1.87],b)*(1+(shape-1)*ease(b*1.65))*(v<.09?sin(v/.09*PI/2):1)-.116*cleft*b*b*(1-q);
   const x=r*co,z=.89*r*si;
   let y=(.066*cos(2*a+.25)+.02*sin(3*a))*(1-b)*cl(v/.09)+2.66*b+(surface(x,z)-2.83)*b**4+.17*(1-g(q/.054));
   let shade=(.76+.24*ease(b*1.53))*(1-.089*cleft*b)*(1-.105*fissure(x,z)*ease(q*3)),rgb=blend(0xeed4b5,color,ease(b*1.85));
   if(q>0&&cavity){
    const dist=hypot(x+.1,z-.08)+.058*sin(6*a)*sin(2*r)+.076*cos(3*a);
    const open=kind==='caries'?1-ease((t-.52)/.48):1-t,decay=kind==='caries'?1-ease(t*2.15):0;
    const mask=ease((.8-dist)/.17),stain=cl(mask+.69*fissure(x,z)*g(r/1.26));
    y-=mask*(1.12-.65*decay)*open;
    rgb=blend(color,ivory,mask*open);rgb=blend(rgb,0x542514,stain*decay);
    shade*=1-.28*open*mask;
   }
   if(kind==='sealant'&&q>.12){const f=cl(2.4*fissure(x,z));y+=.19*t*f;rgb=blend(color,0x97c6df,t*f)}
   return [offset+x*scale,y0+scale*y,z*scale,shade,rgb];
  });
 }
 function root(s:number,ox=0,scale=1,stop=1){
  mesh(52,36,ivory,0,(u,v)=>{const q=1-v,a=u*tau,r=curve([.941,.87,.7,.56,.39,.255,.035],q);
   return [ox+scale*(s*(.65+.74*q+.12*sin(PI*q))+r*cos(a)),scale*(.48-q*(s<0?5.29:5.09)*stop),scale*(r*1.27*sin(a)+s*.18*q*q),.79+.18*sin(PI*q),blend(0xf4debc,0xc49357,.55*q)]})
 }
 // Half section of the alveolar ridge with a tapered socket, cortical shell and
 // trabecular relief. The interface progressively fills during the time-lapse.
 function ridge(integration:number){
  const inner=(v:number)=>1.28-.27*v*v-(.23+.085*v)*integration;
  const outer=(v:number)=>3.52+.71*v-.21*v*v+.13*sin(5*v);
  for(const sign of [-1,1]){
   mesh(68,136,ivory,3,(u,v)=>{
    const x=inner(v)+(outer(v)-inner(v))*u,y=v*5.7;
    const X=x+.12*cos(5*y+sign)+.11*sin(4*y+2*x)+.028*sin(19*x+9*y);
    const Y=y+.16*cos(4*x-1.6*y)+.07*sin(8*x+7*y+sign);
    const pore=sin(10*X+2*cos(5*Y))+cos(11*Y+sin(7*X))+sin(9*(X+Y)+sign)+.47*sin(17*X-20*Y);
    const edge=ease((1-u)*7)*ease(v*13)*ease((1-v)*10)*ease(u*12);
    const d=edge*ease((pore+.42)/1.44);
    const tissue=blend(0xffedcd,0xddb78c,edge);
    return [sign*x,-.23-y,-.115*d,.98-.24*d+.035*cos(x*14-y*16),blend(tissue,0x7d4630,d)]
   },false);
   mesh(32,12,rose,4,(u,v)=>{
    const x=1.02+u*2.52;
    return [sign*x,-.24+v*(.85+.22*sin(x*1.7)+.08*cos(4*x)),0,.9+.09*v]
   },false)
  }
  for(const inside of [true,false]){
   mesh(64,36,ivory,0,(u,v)=>{
    const a=PI*(1+u),r=inside?inner(v):outer(v);
    return [r*cos(a),-.23-5.7*v,r*sin(a)*.89,inside?.55+.26*sin(v*PI):.91]
   },false)
  }
  mesh(64,38,rose,4,(u,v)=>{
   const a=PI*(1+u),b=cl((v-.14)/.72),r=1.02+2.52*b;
   const h=ease(v/.14)*ease((1-v)/.14);
   return [r*cos(a),-.24+h*(.85+.22*sin(r*1.7)+.08*cos(4*r)+.06*sin(6*a)),.89*r*sin(a),.78+.22*h]
  },false);
  mesh(64,6,ivory,3,(u,v)=>{
   const a=PI*(1+u),r=outer(1)*v;
   return [r*cos(a),-5.93,r*sin(a)*.89,.8]
  },false);
  for(const s of [-1,1])mesh(16,6,ivory,3,(u,v)=>[s*u*inner(1),-5.93+.49*v,0,.91],false)
 }
 function implant(){
  const place=kind==='placement',sep=place?0:t;
  const lift=place?5.94*(1-ease(t*2.5)):0;
  const abut=place?8.6*(1-ease((t-.6)/.22)):2.15*sep;
  const seat=place?11*(1-ease((t-.82)/.18)):4.57*sep;
  size=10.4+4.4*sep;cy=-.32+2.18*sep;roll=-.36+sep*.18;
  if(place){
   size=12.25+lift*.46;cy=-2.56+lift*.434+1.94*ease((t-.58)/.25);roll=-.056;pitch=.21-.13*ease(t*2);yaw=-.26+.32*t;
   ridge(ease((t-.4)/.26));
  }
  if(!place||t>.82)molar(1.02+seat,place?ease((t-.82)/.055):1);
  const a=abut;
  if(!place||t>.6){
  const offset=data.length;
  profile([[-1.52,0],[-1.52,.146],[-.66,.155],[-.618,.46],[-.54,.5],[-.09,.53],[0,.8],[.04,.846],[.086,.81],[.14,.794],[.3,.81],[.47,.872],[.74,1.01],[.83,1.09],[.91,1.087],[.96,1.04,.6],[.98,.758,.44],[1.16,.71],[2.43,.57],[2.5,.51],[2.5,.266],[2.21,.218,.36],[2.21,0,.26]].map(([h,r,k])=>[a+h,r,k??1]),steel);
  profile([[a+.077,.79],[a+.09,.836],[a+.141,.837],[a+.151,.791]],0x235ed7);
  if(place)for(let k=offset;k<data.length;k+=10){const fade=ease((t-.6)/.055);data[k]*=fade;data[k+2]*=fade}
  }
  const first=data.length;
  profile([[-.24,.906],[-.175,.97],[-.154,.95,.75],[-.125,.953],[-.09,.97],[-.046,.97],[0,.896],[0,.63],[-.054,.565,.7],[-.715,.492,.35],[-1.5,0,.18]],steel);
  mesh(108,342,steel,2,(u,v)=>{
   const z=.16+(1-v)*5.02,a=tau*u,major=ease((z-.57)/.28);
   const phase=(n:number)=>n-Math.floor(n+.5);
   const thread=(n:number)=>curve([0,.035,.23,.49,.79,1,.95,.59,.22,.031,0],n+.5);
   const ridge=thread(phase((z-.77)/.405+u))*major+thread(phase((z-.18)/.12+u))*(1-major);
   const cut=phase(u*3+z*.189+.18),flute=ease((z-3.23)/1.31)*ease((cut+.16)/.23)*ease((.15-cut)/.044);
   const end=ease((5.18-z)/.206)**.42;
   const r=(.89-.105*major-.27*(z/5.18)**2.7+(.087+.222*major)*ridge*ease((5.15-z)/.51)*(1-flute)-flute*.145)*end;
   return [r*cos(a),-z,r*sin(a),(.56+.44*sqrt(max(0,ridge)))*(1-.22*flute)]
  });
  if(place){
   const angle=lift*tau/.405,C=cos(angle),S=sin(angle);
   for(let i=first;i<data.length;i+=10){
    data[i+1]+=lift;
    for(const k of [i,i+3]){const x=data[k],z=data[k+2];data[k]=x*C-z*S;data[k+2]=x*S+z*C}
   }
  }
 }
 // Anatomical frontal section with paired canals following the root axes.
 function anatomy(){
  const abscess=kind==='abscess',endo=kind==='endo';
  size=10.2;pitch=.06;yaw=-.15;roll=0;
  const front=kind==='anatomy'?1-ease(t*1.45):0;
  const side=(s:number,q:number)=>s*(.67+.78*q+.12*sin(PI*q));
  for(const s of [-1,1]){
   mesh(62,42,ivory,0,(u,v)=>{
    const a=PI+(PI+front*PI)*u,q=1-v,r=curve([.966,.88,.69,.59,.42,.25,.01],q);
    return [side(s,q)+r*cos(a),.34-q*5.2,r*1.27*sin(a),.94]
   },false);
   mesh(16,54,ivory,3,(u,v)=>{
    const q=1-v,r=curve([.966,.88,.69,.59,.42,.25,.01],q);return [side(s,q)+(u*2-1)*r,.34-q*5.2,-.004,1-.095*abs(2*u-1)]
   },false);
   tube(q=>[side(s,q),.67-5.46*q,.015],q=>(.207-.19*q)*(.95+.05*cos(q*8)),endo?blend(blend(coral,0x714b38,ease(t*2)),0xed8d4a,ease(t*2-1)):0xae3442,3);
  }
  mesh(84,46,pearl,0,(u,v)=>{
   const a=PI+(PI+front*PI)*u,b=cl(v*1.31),r=curve([1.52,1.73,1.94,2.08,2.03,1.83],b)*(1-cl((v-.763)/.237));
   return [r*cos(a),.13+2.64*b+(surface(r*cos(a),r*sin(a))-2.8)*b**4,r*sin(a),.82+.17*b]
  },false);
  for(const layer of [0,1]){
   mesh(85,31,layer?ivory:pearl,3,(u,v)=>{
    const x=(u*2-1)*curve(layer?[1.5,1.53,1.65,1.56,1.24]:[1.52,1.73,1.94,2.08,1.93],v);
    return [x,.117+v*((layer?1.83:2.52)+(.64*g((abs(x)-1.12)/.59))-.16*g(x/.22)),layer?.025:.006,.92+.08*g(x)]
   },false);
  }
  const chamber=endo?blend(blend(0xbc3133,0x714b38,ease(t*2)),0xf2e5c6,ease(t*2-1)):coral;
  mesh(52,30,chamber,3,(u,v)=>{const x=(2*u-1)*curve([.81,.95,.93,.8],v);return [x,.36+.78*v+.48*g((abs(x)-.67)/.17)*v,.066,.83+.17*v]},false);
  if(endo)mesh(28,18,0xf4f2dc,3,(u,v)=>{
    const x=(u-.5)*(.72+.24*v+.075*cos(8*v));
    return [x,1.12+v*(1.38-.18*g(x/.22)+.12*abs(x)),.09,.92+.08*v,blend(0x714b38,0xf4f2dc,ease(t*2-1))]
   },false);
  if(abscess)blob(-1.45,-4.91,.013,.59*t+.096,.53*t+.085,.46*t+.09,0xd66a48,4,2,.065);
 }
 // Natural anterior arch, a soft tissue crest and treatment-specific geometry.
 function frontTeeth(){
  const veneer=kind==='veneer',chip=kind==='composite',single=veneer||chip||kind==='sensitivity',floss=kind==='floss',ortho=kind==='braces'||kind==='aligner';
  const n=single?1:floss?2:ortho?6:4,span=1.99*n;
  size=single?7.88:floss?6.8:span+1.25;pitch=.06;yaw=single?-.58:-.15;cy=single?-1.57:-.45;
  if(veneer)yaw=-.71;
  if(kind==='braces')yaw=-.55+.38*t;roll=single?-.09:0;
  const gumChange=kind==='gums',calc=kind==='hygiene';
  const arch=(x:number)=>-.062*x*x;
  const pos=(x:number)=>arch(x)+.824;
  const pad=(x:number)=>.37+.245*cos(tau*(x/1.99+(n===1?.5:0)));
  const tone=kind==='whitening'?blend(0xe6c188,0xfffcf6,t):veneer?0xeed29d:pearl;
  if(!single){
   mesh(108,48,gumChange?blend(rose,0xc03b54,t):rose,4,(u,v)=>{
    const x=(u-.5)*(span+.34),a=tau*v,roof=-1.52+pad(x)+(gumChange?.26*t:0);
    const y=-2.9+(roof+2.9)*(.5+.5*Math.sign(sin(a))*pow(abs(sin(a)),.52));
    return [x,y,arch(x)+Math.sign(cos(a))*pow(abs(cos(a)),.52)*(.96-.078*cos(x*PI)+.028*sin(7*x+y*5))*(1-.38*pow(abs(2*u-1),18)),.89+.084*sin(a)+.018*sin(y*13+x*4)]
   },false);
  }
  const dent=(u:number,v:number,i:number,shell=0)=>{
   const x0=(i-(n-1)/2)*1.99,a=u*tau,lateral=abs(x0)>1.1,k=curve([.56,.69,.81,.912,.985,1,.993,.969,.916],v)+shell;
   const x=x0+k*Math.sign(cos(a))*pow(abs(cos(a)),.649);
   let y=-1.96+v*(lateral?3.13:3.47)+.087*abs(cos(a))**4-.07*g((v-.95)/.2)*cos(5*a)+shell;
   if(chip)y-=.86*ease((x-.135)/.84)*ease((v-.61)/.3)*(1-t);
   const z=arch(x)+(.56+.22*g((v-.47)/.4)-.21*v**6+shell)*Math.sign(sin(a))*pow(abs(sin(a)),.83)+.044*cos(7*a)*sin(v*PI)+.15*v;
   return [x,y,z,.77+.227*ease(v*2)+.014*cos(9*a),blend(0xe4c49b,tone,ease(v*1.73))]
  };
  for(let i=0;i<n;i++){
   const X=(i-(n-1)/2)*1.99;
   mesh(72,40,tone,0,(u,v)=>{
    const b=cl(v/.93),p=dent(u,b,i),k=cos(cl((v-.93)/.07)*PI/2);
    p[0]=X+(p[0]-X)*k;p[2]=arch(X)+.12+(p[2]-arch(X)-.12)*k;p[1]+=.083*sin(cl((v-.93)/.07)*PI/2);
    return p;
   });
   if(single)mesh(55,23,ivory,0,(u,v)=>[.16*(1-v)+.575*cos(u*tau)*sqrt(v),-1.92-3.1*(1-v),.61*sin(u*tau)*sqrt(v),.83+.1*v]);
   if(veneer||kind==='aligner'){
    const slim=veneer?.115:.075;
    mesh(62,30,pearl,veneer?0:5,(u,v)=>{
      const p=dent(veneer?.025+.45*u:u,.127+.873*v,i,slim);
      return [p[0],p[1]+(veneer?.27:2.08)*(1-t),p[2]+(veneer?2.54:.23)*(1-t),.88+.12*v,veneer?0xfffcfa:0xb4e3fa]
    },!veneer);
    if(!veneer){
     cy=.44;pitch=.22;
     mesh(62,9,0xb4e3fa,5,(u,v)=>{
      const p=dent(u,1,i,slim),k=cos(v*PI/2);
      return [X+(p[0]-X)*k,p[1]+2.08*(1-t)+.115*sin(v*PI/2),arch(X)+.12+(p[2]-arch(X)-.12)*k+.23*(1-t)]
     })
    }
   }
   if(kind==='fluoride'&&t>0){
    const sweep=cl(t*n-i);
    if(sweep>0)mesh(55,30,0x89cfee,5,(u,v)=>{
     const p=dent(.021+.458*u*sweep,.236+.74*v+.015*sin(15*u)*v,i,.023);
     return [p[0],p[1],p[2],.87+.11*v]
    },false)
   }
   if(calc||gumChange){
    const amount=calc?1-t:t;
    if(amount>.01)mesh(56,15,0xc59749,3,(u,v)=>{
      const a=.27+u*2.61,y=.24+v*(.1+.074*cos(5*a+i)+.028*sin(14*a+i)+.015*cos(25*a))*amount;
      const p=dent(a/tau,y,i);return [p[0],p[1],p[2]+.16*sin(v*PI)*amount,.84+.1*sin(3*a+8*v),blend(0xb78a45,0xf0d896,v)]
    },false)
   }
   if(kind==='braces'){
    const z=pos(X)+.13+(1-t)*1.36;
    blob(X,.044,z,.433,.34,.1,steel,1,5);
    for(const dx of [-.21,.21])for(const dy of [-.16,.16])blob(X+dx,.044+dy,z+.13,.158,.138,.145,steel,1,4.6);
    tube(q=>[X+.325*cos(tau*q),.044+.296*sin(tau*q),z+.23],.038,blue,0,32,8)
   }
  }
  if(kind==='braces')tube(q=>{const x=(q-.5)*span;return [x,.044,pos(x)+.336+(1-t)*1.36]},.052,steel,1,70);
  if(floss){pitch=.84; yaw=-.34;const h=1.99-2.6*t;
   tube(q=>[-.95*ease((abs(q-.5)*4.37-.42)/.76),h+.38*(2*q-1)**2,(q-.5)*4.37],.044,0x1689cb,0,64);
  }
  if(kind==='sensitivity'){
    mesh(52,12,dentin,3,(u,v)=>{const p=dent(.085+.33*u,.092+v*(.036+.126*t)*sin(u*PI),0);return [p[0],p[1],p[2]+.024,.82+.16*v]},false);
    for(let i=0;i<9;i++){const p=dent(.128+.03*i,.124,0);tube(q=>[p[0],p[1]+.07*q,p[2]+.03+q*.57*t],.019,0x559aca,0,6,6)}
  }
  if(kind==='brush'){
    const x=-1.24+2.41*t,y=-.6+.26*sin(t*4*PI),z=1.66;
    blob(x,y,z,1.52,.48,.156,0x639ec1,0,3.6);
    tube(q=>[x+1.23+q*3.4,y+.12*q,z-.31*sin(PI*q)],q=>.19+.114*q,0x5b8dac,0);
    for(let i=-5;i<6;i++)for(let j=-1;j<2;j++)tube(q=>[x+i*.221,y+j*.22+.159*q,z-.08-q*(.691+.04*cos(i*2))],.092,i%3?0xf9fcff:0x84d0e7,0,4,8);
    yaw=-.62;pitch=.36;
  }
 }
 if(kind==='implant'||kind==='placement')implant();
 else if(['endo','anatomy','abscess'].includes(kind))anatomy();
 else if(['caries','crown','filling','sealant','dam','extraction'].includes(kind)){
  if(kind==='crown'){
   root(1);root(-1);
   profile([[0,1.34],[.24,1.43],[.38,1.24],[1.92,1.04],[2.08,.96],[2.14,.78],[2.19,0]],ivory,0);
   molar(.19+(1-t)*2.68);size=12.4-2.05*t;cy=.56-1.02*t;
  }else if(kind==='extraction'){
   const shift=5.28*t;
   const a=data.length;root(1);root(-1);molar(0);
   for(let i=a;i<data.length;i+=10)data[i+1]+=shift;
   mesh(94,59,rose,4,(u,v)=>{
    const a=tau*u,r=curve([0,2.36,2.59,2.67,2.63,2.4,1.93,1.58,1.56,1.44,1.34,.0],v);
    const y=curve([-5.27,-5.27,-4.11,-2.62,-.52,.23,.46,.31,-.34,-2.89,-4.98,-5.12],v);
    return [1.32*r*cos(a),y+g((y-.21)/.85)*(.27*cos(a*2)+.06*sin(5*a)),r*sin(a),.95-.64*ease((v-.65)*4),blend(rose,0xcaaa82,ease((-y-.52)/.36))]
   });
   size=11.4+shift;cy=-.82+shift/2;pitch=.49
  }else{
   molar(0);root(1,0,1,.66);root(-1,0,1,.66);
   pitch=kind==='dam'?.81:1.18;size=kind==='dam'?8.55:6.96;cy=kind==='dam'?1.5:1;
   if(kind==='dam'){
    const f=1-t;
    mesh(96,32,0x428797,4,(u,v)=>{const a=tau*u,r=1.6+.56*sin(t*PI)+v*2.22;return [r*cos(a),.28+f*3.95-.68*sin(v*PI)+.14*sin(9*a)*v,.9*r*sin(a),.82+.18*v]});
    tube(q=>[(1.77+.47*sin(PI*t))*cos(q*tau),.39+f*3.95+.2*cos(q*tau)**8,(1.52+.45*sin(PI*t))*sin(q*tau)],.101,steel,1,70)
   }
  }
 }else frontTeeth();
 return {v:new Float32Array(data),f:new Uint32Array(faces),size,pitch,yaw,roll,cy};
}
