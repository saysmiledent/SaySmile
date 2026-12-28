// Blender mesh: uint32 count, interleaved signed positions and normals, uint16 indices.
export async function showTooth(canvas) {
  const gl = canvas.getContext('webgl', { alpha:true, antialias:true });
  if (!gl) return;
  const response = await fetch(canvas.dataset.mesh);
  if (!response.ok) return;
  const data = await response.arrayBuffer();
  const count = new DataView(data).getUint32(0,true);
  const indices = new Uint16Array(data,4+12*count);
  const program = gl.createProgram();
  function shader(type, source) {
    const sh=gl.createShader(type);
    gl.shaderSource(sh,source);
    gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 pos, normal;
    uniform vec3 angles;
    uniform vec4 layoutBox;
    varying vec3 n,p;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 rotate(vec3 v){
      v.xz=rot(angles.x)*v.xz;
      v.yz=rot(angles.y)*v.yz;
      v.xy=rot(angles.z)*v.xy;
      return v;
    }
    void main(){
      p=pos.xzy*vec3(1.,1.,-1.)/2000.;
      n=rotate(normal.xzy*vec3(1.,1.,-1.)/32000.);
      vec3 v=rotate(p+vec3(0.,.75,0.));
      gl_Position=vec4(layoutBox.xy+v.xy*layoutBox.zw/(1.-v.z*.014),-v.z*.055,1.);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 n,p;
    void main(){
      vec3 N=normalize(n),V=vec3(0.,0.,1.);
      float e=smoothstep(1.75,1.9,p.y-.25*cos(p.x*.67));
      N=normalize(N+.013*vec3(sin(18.*p.x+cos(23.*p.y)),cos(24.*p.z+sin(32.*p.x)),0.));
      float edge=pow(1.-clamp(N.z,0.,1.),2.);
      float grain=sin(21.*p.x+sin(4.*p.y))*sin(37.*p.y+3.*p.z);
      vec3 base=mix(vec3(.87,.731,.654),vec3(.973,.932,.838),e);
      base=mix(base,vec3(.992,.965,.953),.58*smoothstep(3.,9.,p.y)+edge*.3);
      float ao=mix(.65,1.,smoothstep(.2,2.6,abs(p.x)+.33*abs(p.y+2.))+.0);
      vec3 L=normalize(vec3(-.48,.55,.95));
      float key=.5+.5*dot(L,N);
      vec3 c=base*(vec3(.54,.51,.49)+.39*key*key+.075*N.z)*ao;
      c+=vec3(.17,.18,.19)*pow(max(0.,dot(N,normalize(vec3(.85,.36,-.38)))),3.);
      vec3 R=reflect(-V,N);
      float occ=clamp(length(n),.28,1.);
      float stain=smoothstep(5.8,7.5,p.y)*(1.-occ);
      c*=mix(vec3(.64,.36,.15),vec3(1.),1.-stain);
      float soft=pow(max(0.,dot(R,L)),12.);
      float strip=exp(-55.*pow(abs(R.x+.52),2.)-5.*pow(abs(R.y-.52),2.))*smoothstep(0.,.42,R.z);
      c+=(.096+.012*e)*(soft+1.48*strip)+edge*.074+grain*.006;
      float line=sin(93.*p.y+3.*sin(p.x*1.5)+1.4*sin(4.*p.z)+sin(9.*p.x));
      float fine=sin(55.*p.x+sin(26.*p.z)+2.*p.y);
      c+=.009*mix(sin(53.*p.x+sin(7.*p.y)+sin(24.*p.z)+4.*sin(1.7*p.y+p.x)),line,e)+.022*pow(max(0.,dot(R,normalize(vec3(.64,.2,.7)))),22.);
      float spec=exp(-100.*abs(R.x-.61)-4.*abs(R.y-.24))*smoothstep(.0,.3,R.z);
      c+=spec*e*.18;
      gl_FragColor=vec4(c*pow(occ,.76),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(data,4,count*6),gl.STATIC_DRAW);
  for(const [i,name] of ['pos','normal'].entries()){
    const a=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a,3,gl.SHORT,false,12,i*6);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  const angles=gl.getUniformLocation(program,'angles'), box=gl.getUniformLocation(program,'layoutBox');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let x=0,y=0,tx=0,ty=0,frame=0,visible=true;
  function draw(){
    frame=0;
    if(!visible)return;
    const {width:w,height:h}=canvas.getBoundingClientRect();
    if(!w||!h)return;
    const d=Math.min(1.75,devicePixelRatio,2100/w);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
      gl.viewport(0,0,canvas.width,canvas.height);
    }
    x=reduce.matches?0:x+(tx-x)*.13;
    y=reduce.matches?0:y+(ty-y)*.13;
    const t=reduce.matches?0:Math.min(1,Math.max(0,window.scrollY/Math.max(h,innerHeight*.8)));
    const small=w<860, rtl=document.documentElement.dir==='rtl';
    const size=Math.min(h*(small ? .73:.7),w*(small ? .94:.54))*(1+.19*Math.sin(t*5.2)+.052*x);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(angles,.28+x*1.35+t*3.6,.23+y*.71+.38*t,-.097+.12*x+.26*t);
    gl.uniform4f(box,small?0:rtl?-.43:.43,(small?-.05:-.04)+(small?0:.26*t),size/(10*w),size/(10*h));
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    canvas.style.backgroundImage='none';
    if(!reduce.matches && Math.abs(tx-x)+Math.abs(ty-y)>.002) request();
  }
  function request(){if(!frame&&visible) frame=requestAnimationFrame(draw);}
  function reset(){tx=ty=0;request();}
  window.addEventListener('pointermove',ev=>{
    if(!visible||reduce.matches)return;
    const r=canvas.getBoundingClientRect();
    if(ev.clientY>r.bottom)return reset();
    tx=2*ev.clientX/r.width-1;ty=2*(ev.clientY-r.top)/r.height-1;request();
  },{passive:true});
  document.addEventListener('pointerleave',reset);
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse') reset()});
  window.addEventListener('scroll',request,{passive:true});
  reduce.addEventListener('change',reset);
  new ResizeObserver(request).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(canvas);
  request();
}
