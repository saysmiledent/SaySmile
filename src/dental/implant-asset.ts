import type { Mesh } from './geometry';

// Imported from the original SaySmile Blender export. Its untransformed mesh
// coordinates are assembled; the four node translations define its exploded pose.
type Primitive = { attributes: { POSITION:number; NORMAL:number; TEXCOORD_0?:number }; indices:number; material:number };
type Gltf = {
 scenes:{nodes?:number[]}[]; scene:number;
 nodes:{name:string;mesh:number;translation?:number[]}[];
 meshes:{primitives:Primitive[]}[];
 accessors:{bufferView:number;byteOffset?:number;componentType:number;count:number;type:string}[];
 bufferViews:{byteOffset?:number;byteLength:number;byteStride?:number}[];
 materials:{pbrMetallicRoughness:{baseColorFactor?:number[];baseColorTexture?:{index:number};metallicFactor?:number;roughnessFactor?:number}}[];
 textures:{source:number}[]; images:{bufferView:number;mimeType:string}[];
};
type Part = {v:Float32Array; f:Uint32Array; shift:number[]; id:string};
export type ImplantPart = 'all'|'crown'|'screw'|'abutment'|'fixture';
const partName = (name:string):ImplantPart => /crown/i.test(name)?'crown':/screw/i.test(name)?'screw':/abutment/i.test(name)?'abutment':'fixture';
export async function loadImplant(url:string) {
 const response=await fetch(url);
 if(!response.ok)throw Error('Implant asset HTTP '+response.status);
 const buffer=await response.arrayBuffer(), header=new DataView(buffer);
 if (header.getUint32(0,true)!==0x46546c67 || header.getUint32(4,true)!==2 || header.getUint32(8,true)!==buffer.byteLength)throw Error('Invalid GLB');
 const jsonLength=header.getUint32(12,true),binOffset=28+jsonLength;
 const doc:Gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,jsonLength)));
 function accessor(id:number) {
  const a=doc.accessors[id], b=doc.bufferViews[a.bufferView],offset=binOffset+(b.byteOffset||0)+(a.byteOffset||0);
  const width=a.type==='VEC3'?3:a.type==='VEC2'?2:1, count=a.count*width;
  if(b.byteStride && b.byteStride!==width*(a.componentType===5123?2:4))throw Error('Unsupported interleaved asset');
  if(a.componentType===5126)return new Float32Array(buffer,offset,count);
  if(a.componentType===5123)return new Uint16Array(buffer,offset,count);
  if(a.componentType===5125)return new Uint32Array(buffer,offset,count);
  throw Error('Unsupported GLB accessor');
 }
 const textures=await Promise.all(doc.images.map(async img=>{
  const v=doc.bufferViews[img.bufferView], blob=new Blob([buffer.slice(binOffset+(v.byteOffset||0),binOffset+(v.byteOffset||0)+v.byteLength)],{type:img.mimeType});
  const imageURL=URL.createObjectURL(blob);
  try{
   const image=new Image();image.src=imageURL;await image.decode();
   const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;
   const ctx=c.getContext('2d',{willReadFrequently:true})!;ctx.drawImage(image,0,0);
   return ctx.getImageData(0,0,c.width,c.height);
  }finally{URL.revokeObjectURL(imageURL)}
 }));
 const parts:Part[]=[];
 for(const nodeID of doc.scenes[doc.scene].nodes||[]){
  const node=doc.nodes[nodeID],shift=(node.translation||[0,0,0]).map(n=>n*1000),id=partName(node.name);
  for(const primitive of doc.meshes[node.mesh].primitives){
   const positions=accessor(primitive.attributes.POSITION), normals=accessor(primitive.attributes.NORMAL);
   const uv=primitive.attributes.TEXCOORD_0!==undefined?accessor(primitive.attributes.TEXCOORD_0):null;
   const mat=doc.materials[primitive.material].pbrMetallicRoughness, factor=mat.baseColorFactor||[1,1,1,1];
   const image=mat.baseColorTexture?textures[doc.textures[mat.baseColorTexture.index].source]:null;
   const kind=id==='crown'?0:(mat.roughnessFactor||0)>.35?2:1;
   const v=new Float32Array(positions.length/3*10);
   for(let i=0;i<positions.length/3;i++){
    const p=i*3, t=i*10;
    v[t]=positions[p]*1000;v[t+1]=positions[p+1]*1000;v[t+2]=positions[p+2]*1000;
    v[t+3]=normals[p];v[t+4]=normals[p+1];v[t+5]=normals[p+2];
    let pixel=-1;
    if(image&&uv){
      const u=uv[2*i]-Math.floor(uv[2*i]),w=uv[2*i+1]-Math.floor(uv[2*i+1]);
      pixel=(Math.min(image.height-1,Math.floor(w*image.height))*image.width+Math.min(image.width-1,Math.floor(u*image.width)))*4;
    }
    // glTF factors are linear; the existing renderer uses sRGB vertex colours.
    for(let k=0;k<3;k++){
      const c=factor[k],srgb=c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055;
      v[t+6+k]=(pixel>=0&&image?image.data[pixel+k]:255)*srgb;
    }
    v[t+9]=kind;
   }
   parts.push({v,f:Uint32Array.from(accessor(primitive.indices)),shift,id});
  }
 }
 if(new Set(parts.map(p=>p.id)).size!==4)throw Error('Missing implant component');
 return (t:number,selected:ImplantPart='all'):Mesh=>{
  const visible=selected==='all'?parts:parts.filter(p=>p.id===selected);
  const sizeV=visible.reduce((n,p)=>n+p.v.length,0),sizeF=visible.reduce((n,p)=>n+p.f.length,0);
  const v=new Float32Array(sizeV),f=new Uint32Array(sizeF);let a=0,b=0,minY=Infinity,maxY=-Infinity,maxX=0,maxZ=0;
  for(const p of visible){
   v.set(p.v,a);
   for(let n=0;n<p.v.length;n+=10){
    const i=a+n;
    v[i]+=p.shift[0]*t;v[i+1]+=p.shift[1]*t;v[i+2]+=p.shift[2]*t;
    minY=Math.min(minY,v[i+1]);maxY=Math.max(maxY,v[i+1]);maxX=Math.max(maxX,Math.abs(v[i]));maxZ=Math.max(maxZ,Math.abs(v[i+2]));
   }
   for(let i=0;i<p.f.length;i++)f[b+i]=p.f[i]+a/10;
   a+=p.v.length;b+=p.f.length;
  }
  return {v,f,size:Math.max(maxY-minY,2*maxX,2*maxZ)*1.12,cy:(maxY+minY)/2,pitch:.20,yaw:-.32,roll:-.08};
 };
}
