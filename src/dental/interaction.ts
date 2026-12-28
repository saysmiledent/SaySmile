import type { Mesh } from './geometry';
import type { ImplantPart } from './implant-asset';
type Topic={ id:string;title:string;description:string;stages:string[] };
export function connect(root:HTMLElement){
 if(root.dataset.bound)return;
 root.dataset.bound='yes';
 const models:Topic[]=JSON.parse(root.dataset.models!);
 const el=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!;
 const canvas=el<HTMLCanvasElement>('canvas'),range=el<HTMLInputElement>('input'),select=el<HTMLSelectElement>('select');
 const play=el('[data-do=play]'),expand=el('[data-do=expand]'),dialog=el<HTMLDialogElement>('dialog'),body=el('.viewer');
 const view={pitch:0,yaw:0,scale:1};
 let topic=models.find(m=>m.id===root.dataset.id)!,progress=0,playing=false,stamp=0,frame=0,lastPaint=0;
 let visible=false,loaded=false,busy=false,previous='',mesh:Mesh,build:typeof import('./geometry').createModel,paint:ReturnType<typeof import('./render').renderer>;
 let settle=0;
 let realImplant:Awaited<ReturnType<typeof import('./implant-asset').loadImplant>>|undefined, implantLoading=false, implantFailed=false, selectedPart:ImplantPart='all';
 const partButtons=el('[data-implant-parts]'),implantStatus=el('[data-implant-status]');
 function syncImplant(){
  const active=topic.id==='implant';
  partButtons.hidden=!active||!realImplant;
  implantStatus.hidden=!active||(!implantLoading&&!implantFailed);
  implantStatus.textContent=implantFailed?root.dataset.implantError!:root.dataset.implantLoading!;
  partButtons.querySelectorAll<HTMLButtonElement>('[data-part]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.part===selectedPart)));
 }
 async function requestImplant(){
  if(realImplant||implantFailed||implantLoading)return;
  implantLoading=true;syncImplant();
  try{const asset=await import('./implant-asset');realImplant=await asset.loadImplant(root.dataset.implantUrl!)}
  catch(e){implantFailed=true;console.warn('SaySmile implant model:',e)}
  finally{implantLoading=false;previous='';syncImplant();redraw()}
 }
 const duration=()=>topic.id==='placement'?12600:5400;
 function labels(){
  const n=topic.stages.length-1;
  range.value=String(Math.round(progress*1000));
  range.setAttribute('aria-valuetext',topic.stages[Math.round(progress*n)]);
  el('.labels').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(i===Math.round(progress*n))));
 }
 function redraw(fast=false){
  if(!loaded||!visible)return;
  if(topic.id==='implant'&&!realImplant&&!implantFailed)void requestImplant();
  const imported=topic.id==='implant'&&realImplant;
  const key=topic.id+'/'+progress+'/'+(imported?'real/'+selectedPart:fast);
  if(previous!==key){mesh=imported?realImplant!(progress,selectedPart):build(topic.id,progress,fast);previous=key}
  paint(mesh,view,fast);
 }
 function move(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;redraw(true)});
  clearTimeout(settle);settle=window.setTimeout(()=>redraw(),140);
 }
 function pause(){
  playing=false;play.setAttribute('aria-pressed','false');play.setAttribute('aria-label',play.dataset.go!);
  cancelAnimationFrame(frame);frame=0;
 }
 function animate(now:number){
  frame=0;if(!playing)return;
  if(now-lastPaint>32){
   progress=Math.max(0,Math.min(1,(now-stamp)/duration()));lastPaint=now;
   labels();redraw(progress<1);
  }
  if(progress>=1)pause();else frame=requestAnimationFrame(animate)
 }
 function reset(){
  pause();progress=0;selectedPart='all';syncImplant();Object.assign(view,{pitch:0,yaw:0,scale:1});labels();redraw();
 }
 function choose(id:string,updateURL=true){
  const next=models.find(m=>m.id===id);if(!next)return;
  topic=next;if(select)select.value=topic.id;
  if(select&&updateURL){
   const url=new URL(location.href);
   url.searchParams.set('model',id);url.hash=root.id;
   history.replaceState(history.state,'',url);
  }
  el('h2').textContent=topic.title;el('.explain p').textContent=topic.description;
  canvas.setAttribute('aria-label',topic.title+' · '+el('.hint').textContent!.trim());
  const label=el('.labels'),old=label.firstElementChild!;
  label.replaceChildren(...topic.stages.map((s,i)=>{const b=old.cloneNode(false) as HTMLButtonElement;b.textContent=s;b.dataset.step=String(i);return b}));
  reset();
 }
 function zoom(mult:number){view.scale=Math.max(.56,Math.min(3.35,view.scale*mult));move()}
 function full(){
  if(dialog.open){dialog.close();return}
  dialog.append(body);dialog.showModal();expand.setAttribute('aria-label',expand.dataset.close!);expand.focus({preventScroll:true});redraw();
 }
 dialog.addEventListener('close',()=>{el('.dental-slot').append(body);expand.setAttribute('aria-label',expand.dataset.open!);expand.focus({preventScroll:true});redraw()});
 select?.addEventListener('change',()=>choose(select.value));
 root.addEventListener('click',ev=>{
  const btn=(ev.target as Element).closest('button');if(!btn)return;
  const action=btn.dataset.do;
  if(btn.dataset.part && topic.id==='implant' && realImplant){
   pause();selectedPart=btn.dataset.part as ImplantPart;syncImplant();redraw();return;
  }
  if(btn.dataset.step){pause();progress=Number(btn.dataset.step)/(topic.stages.length-1);labels();redraw()}
  if(action==='play'){
   if(playing){pause();redraw();return}
   pause();if(progress>=.999)progress=0;
   playing=true;stamp=performance.now()-progress*duration();play.setAttribute('aria-pressed','true');play.setAttribute('aria-label',play.dataset.pause!);
   frame=requestAnimationFrame(animate);
  }
  if(action==='prev'||action==='next')choose(models[(models.indexOf(topic)+models.length+(action==='next'?1:-1))%models.length].id);
  if(action==='reset')reset();
  if(action==='expand')full();
  if(action==='plus'||action==='minus')zoom(action==='plus'?1.22:1/1.22);
 });
 document.querySelectorAll<HTMLElement>('[data-dental-link]').forEach(a=>a.addEventListener('click',()=>{
   if(a.dataset.dentalLink)choose(a.dataset.dentalLink);
 }));
 range.addEventListener('input',()=>{pause();progress=+range.value/1000;labels();move()});
 const fingers=new Map<number,[number,number]>();
 const distance=()=>{const [a,b]=Array.from(fingers.values());return Math.hypot(a[0]-b[0],a[1]-b[1])};
 canvas.onpointerdown=e=>{pause();canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])};
 canvas.onpointermove=e=>{
  const old=fingers.get(e.pointerId);if(!old)return;
  const span=fingers.size===2?distance():0;
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(span>0){zoom(distance()/span);return}
  view.pitch+=.011*(e.clientY-old[1]);view.yaw+=.012*(e.clientX-old[0]);move()
 };
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{fingers.delete(e.pointerId)};
 canvas.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','-','Home'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home')reset();else if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.2:1/1.2);
  else {view.yaw+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;view.pitch+=e.key==='ArrowDown'?.2:e.key==='ArrowUp'?-.2:0;move()}
 };
 canvas.addEventListener('wheel',e=>{if(dialog.open&&!e.ctrlKey){e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))}},{passive:false});
 new ResizeObserver(()=>redraw()).observe(canvas);
 async function load(){
  if(loaded||busy)return;
  busy=true;
  const [shapes,graphics]=await Promise.all([import('./geometry'),import('./render')]);
  build=shapes.createModel;paint=graphics.renderer(canvas);loaded=true;redraw();
 }
 new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting||dialog.open;
   if(visible){if(loaded)redraw();else void load()}else pause()
 },{rootMargin:'280px'}).observe(root);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});
 canvas.addEventListener('webglcontextrestored',()=>{busy=loaded=false;void load()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 const requested=new URL(location.href).searchParams.get('model');
 if(select&&requested)choose(requested,false);
 if(location.hash==='#'+root.id){
  const align=()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    if(location.hash!=='#'+root.id)return;
    const scroller=(window as Window & {__lenis?:import('lenis').default}).__lenis;
    if(scroller)scroller.scrollTo(root,{offset:-80,immediate:true,force:true});
    else root.scrollIntoView({block:'start',behavior:'instant'});
  }));
  if(document.readyState==='complete')void align();
  else window.addEventListener('load',align,{once:true});
 }
 labels()
}
