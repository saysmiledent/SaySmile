import type { Mesh } from './geometry';
export type View = { pitch:number, yaw:number, scale:number };
const {sin,cos,hypot,exp,abs,round,min,max,atan2,sqrt}=Math;
const clamp=(x:number)=>max(0,min(1,x));
// Studio light responses indexed by view-space normal. Ceramic, titanium,
// blasted titanium, soft tissue and transparent polymer share the same rig.
let env:Uint8Array;
function studio(){
 if(env)return env;
 const out=env=new Uint8Array(256*256*4);
 const g=(v:number)=>exp(-v*v);
 for(let i=0;i<65536;i++){
  const x=(i%256-127.5)/127.5,y=((i>>8)-127.5)/127.5,z=sqrt(max(0,1-x*x-y*y));
  const a=atan2(2*x*z,2*z*z-1),b=2*y*z;
  const metal=(w:number)=>{
   const box=(c:number,l:number)=>clamp((l+w-abs(a-c))/(2*w));
   return 41+21*(1+y)+34*g((a+.5)*2)+141*box(-.59,.31)+57*box(.05,.06)+124*box(1.48,.185)+130*box(-2.01,.44)+86*g((a-2.67)*2)+79*g((b-.83)*5)+58*g((b+.92)*7)-42*g((b+.37)*6)+33*g((a-.78)*5);
  };
  out[4*i]=round(255*(.509+.44*clamp(.53-.235*x+.39*y+.253*z)+.039*(1-z)));
  out[4*i+1]=round(66*g((x+.41)/.126)*g((y-.37)/.19)+38*g((x-.62)/.055)*g((y-.08)/.37)+46*g((y-.77)/.085)*g((x+.05)/.49)+17*(1-z)**3);
  out[4*i+2]=round(min(255,metal(.033)));out[4*i+3]=round(min(255,metal(.153)));
 }
 return out;
}
function matrix(m:Mesh,p:View){
 const a=m.yaw+p.yaw,b=m.pitch+p.pitch,c=m.roll;
 const A=cos(a),B=sin(a),C=cos(b),D=sin(b),E=cos(c),F=sin(c);
 return new Float32Array([A*E-B*D*F,A*F+B*D*E,-B*C,-C*F,C*E,D,B*E+A*D*F,B*F-A*D*E,A*C]);
}
function gpu(gl:WebGL2RenderingContext){
 const program=gl.createProgram()!;
 function attach(type:number,src:string){
  const shader=gl.createShader(type)!;gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'Shader error');
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 attach(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 color;
 layout(location=3) in float kind;
 uniform mat3 rotation;
 uniform vec4 viewport;
 out vec3 nv,albedo;
 flat out float material;
 void main(){
   vec3 p=rotation*(position-vec3(0.,viewport.z,0.));
   gl_Position=vec4(p.xy*viewport.xy,-p.z*viewport.w*2.,1.-p.z*viewport.w);
   nv=rotation*normal;albedo=color/255.;material=kind;
 }`);
 attach(gl.FRAGMENT_SHADER,`
 in vec3 nv,albedo;
 flat in float material;
 uniform sampler2D studioMap;
 out vec4 pixel;
 void main(){
   vec3 n=normalize(nv);if(n.z<0.)n=-n;
   vec4 L=texture(studioMap,.5*n.xy+.5);
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
   vec3 rgb=albedo*L.r+(material==3.?0.16:material==4.?0.61:1.)*L.g+vec3(0.,.024,.093)*(1.-L.r);
   if(material==1.||material==2.)rgb=albedo*1.21*(material==1.?L.b:L.a+.1*grain);
   float alpha=material==5.?.29+.67*pow(1.-n.z,1.42):1.;
   pixel=vec4(rgb,alpha);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Link error');
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,studio());
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)}
 const rot=gl.getUniformLocation(program,'rotation'),vp=gl.getUniformLocation(program,'viewport');
 let last:Mesh;
 return (mesh:Mesh,r:Float32Array,w:number,h:number,unit:number)=>{
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(mesh!==last){
   gl.bufferData(gl.ARRAY_BUFFER,mesh.v,gl.DYNAMIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.f,gl.DYNAMIC_DRAW);last=mesh;
  }
  gl.uniformMatrix3fv(rot,false,r);gl.uniform4f(vp,2*unit/w,2*unit/h,mesh.cy,1/(mesh.size*4.75));
  gl.drawElements(gl.TRIANGLES,mesh.f.length,gl.UNSIGNED_INT,0);
 }
}
// Depth-buffered renderer for browsers with hardware acceleration disabled.
function cpu(ctx:CanvasRenderingContext2D){
 const lut=studio();
 let image:ImageData,buffer:Float32Array,s=new Float32Array(0);
 return (mesh:Mesh,r:Float32Array,w:number,h:number,unit:number)=>{
  const {v,f}=mesh;
  if(!image||image.width!==w||image.height!==h){image=ctx.createImageData(w,h);buffer=new Float32Array(w*h)}
  const out=image.data;out.fill(0);buffer.fill(-100);
  if(s.length<v.length)s=new Float32Array(v.length);
  for(let i=0;i<v.length;i+=10){
   const x=v[i],y=v[i+1]-mesh.cy,z=v[i+2],X=v[i+3],Y=v[i+4],Z=v[i+5];
   const d=s[i+2]=x*r[2]+y*r[5]+z*r[8],u=unit/(1-d/(mesh.size*4.75));
   s[i]=w/2+u*(x*r[0]+y*r[3]+z*r[6]);s[i+1]=h/2-u*(x*r[1]+y*r[4]+z*r[7]);
   s[i+3]=X*r[0]+Y*r[3]+Z*r[6];s[i+4]=X*r[1]+Y*r[4]+Z*r[7];s[i+5]=X*r[2]+Y*r[5]+Z*r[8];
  }
  for(let i=0;i<f.length;i+=3){
   const a=f[i]*10,b=f[i+1]*10,c=f[i+2]*10,mat=v[a+9];
   const x0=s[a],x1=s[b],x2=s[c],y0=s[a+1],y1=s[b+1],y2=s[c+1];
   const dx1=x1-x0,dx2=x2-x0,dy1=y1-y0,dy2=y2-y0,det=dx1*dy2-dx2*dy1;
   if(abs(det)<.00001)continue;
   const xmin=max(0,Math.ceil(min(x0,x1,x2))),xmax=min(w-1,Math.floor(max(x0,x1,x2))),ymin=max(0,Math.ceil(min(y0,y1,y2))),ymax=min(h-1,Math.floor(max(y0,y1,y2)));
   const inv=1/det;
   for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
    const j=((x-x0)*dy2-(y-y0)*dx2)*inv;
    if(j<0||j>1)continue;
    const k=((y-y0)*dx1-(x-x0)*dy1)*inv,l=1-k-j;
    if(k<0||l<0)continue;
    const o=y*w+x,d=s[a+2]*l+s[b+2]*j+s[c+2]*k;
    if(d<=buffer[o])continue;
    buffer[o]=d;
    const nx=s[a+3]*l+s[b+3]*j+s[c+3]*k,ny=s[a+4]*l+s[b+4]*j+s[c+4]*k,nz=s[a+5]*l+s[b+5]*j+s[c+5]*k;
    const m=(nz<0?-127.5:127.5)/sqrt(nx*nx+ny*ny+nz*nz+.0000001);
    const h0=(round(127.5+m*nx)+256*round(127.5+m*ny))*4;
    const metal=mat===1||mat===2;
    const grain=mat===2?(((o*48271^o*22731^(o>>3)*8731)>>>2)%127)/127-.5:0;
    const light=metal?1.21*(lut[h0+mat+1]/255+.10*grain):lut[h0]/255;
    const spec=metal?0:lut[h0+1]*(mat===3?.16:mat===4?.61:1);
    const alpha=mat===5?.29+.67*(1-abs(nz*m)/127.5)**1.42:1;
    const prev=(1-alpha)*out[o*4+3]/255;
    for(let n=0;n<3;n++){
     const C=(v[a+6+n]*l+v[b+6+n]*j+v[c+6+n]*k)*light+spec+(metal?0:(n===2?24:n===1?6:0)*(1-light));
     out[o*4+n]=(C*alpha+out[o*4+n]*prev)/(alpha+prev);
    }
    out[o*4+3]=255*(alpha+prev);
   }
  }
  ctx.putImageData(image,0,0);
 }
}
export function renderer(canvas:HTMLCanvasElement){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 const draw=gl?gpu(gl):cpu(canvas.getContext('2d')!);
 return (mesh:Mesh,p:View,moving=false)=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const d=min(gl?min(2,devicePixelRatio||1):moving?.87:1.75,1300/max(w,h));
  const W=round(w*d),H=round(h*d);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  draw(mesh,matrix(mesh,p),W,H,.89*min(W,H)*p.scale/mesh.size);
 }
}
