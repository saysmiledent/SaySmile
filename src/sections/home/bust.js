// Fixed layout of the bundled Seivan GLB. Keep the portrait visible until the first draw.
async function mount(el) {
 const canvas=el.querySelector('canvas'), gl=canvas.getContext('webgl',{alpha:true,antialias:true})
 if(!gl)return
 const response=await fetch(el.dataset.bust)
 if(!response.ok)return
 const bytes=await response.arrayBuffer()
 const length=new DataView(bytes).getUint32(12,true)
 const {bufferViews:v,accessors}=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)))
 const view=i=>new Uint8Array(bytes,28+length+v[i].byteOffset,v[i].byteLength)
 const img=new Image()
 img.src=URL.createObjectURL(new Blob([view(3)],{type:'image/jpeg'}))
 try {await img.decode()} finally {URL.revokeObjectURL(img.src)}
 const program=gl.createProgram()
 function shader(type,code){
  const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pos; attribute vec2 uv; varying vec2 coord; uniform float yaw;
 void main(){
  float c=cos(yaw),s=sin(yaw);
  vec3 p=vec3(c*pos.x+s*pos.z,pos.y,c*pos.z-s*pos.x);
  gl_Position=vec4(p.x/.30,p.y/.36-1.,-p.z*2.,1.);coord=uv;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float; varying vec2 coord; uniform sampler2D photo;
 void main(){gl_FragColor=texture2D(photo,coord);}`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
 gl.useProgram(program)
 for(const [i,name,n] of [[0,'pos',3],[1,'uv',2]]){
  const loc=gl.getAttribLocation(program,name)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,view(i),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,view(2),gl.STATIC_DRAW)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
 gl.enable(gl.DEPTH_TEST)
 const yaw=gl.getUniformLocation(program,'yaw')
 let current=0,target=0,frame=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function draw(){
  frame=0;current+=reduced.matches?target-current:(target-current)*.17
  if(Math.abs(target-current)<.001)current=target
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(yaw,current)
  gl.drawElements(gl.TRIANGLES,accessors[2].count,gl.UNSIGNED_SHORT,0)
  if(current!==target)frame=requestAnimationFrame(draw)
 }
 function turn(x){target=Math.max(-1,Math.min(1,x))*.42;if(!frame)frame=requestAnimationFrame(draw)}
 draw()
 if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())return
 el.classList.add('ready')
 canvas.addEventListener('webglcontextlost',()=>el.classList.remove('ready'))
 let drag=null
 const zoom=el.querySelector('.zoom')
 zoom.addEventListener('click',()=>{
  const big=el.classList.toggle('expanded')
  zoom.setAttribute('aria-pressed',String(big))
  zoom.textContent=big?'−':'⤢'
  turn(0)
 })
 el.addEventListener('pointerdown',e=>{
  if(e.target===zoom)return
  drag={id:e.pointerId,x:e.clientX,angle:current/.42}
  el.setPointerCapture(e.pointerId)
 })
 window.addEventListener('pointermove',e=>{
  const r=el.getBoundingClientRect()
  if(!r.width||r.bottom<0||r.top>innerHeight)return
  if(drag && drag.id===e.pointerId)turn(drag.angle+2.6*(e.clientX-drag.x)/r.width)
  else if(!drag&&e.pointerType==='mouse'&&!reduced.matches)turn((e.clientX-r.left-r.width/2)/Math.max(r.width*.7,innerWidth*.45))
 },{passive:true})
 el.addEventListener('lostpointercapture',()=>{drag=null})
 document.documentElement.addEventListener('pointerleave',()=>{if(!drag)turn(0)})
 el.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','Home','Escape'].includes(e.key)){
   e.preventDefault();turn(e.key==='ArrowLeft'?target/.42-.33:e.key==='ArrowRight'?target/.42+.33:0)
  }
 })
 el.addEventListener('dblclick',()=>turn(0))
}
for(const el of document.querySelectorAll('[data-bust]'))mount(el).catch(()=>el.classList.remove('ready'))
