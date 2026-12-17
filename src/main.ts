import './style.css'
import {sample,V,Y,X,Z} from './model'
import {camera,eye,draw,opening,overlay,pick} from './view'
import {home} from './home'
const ui=document.querySelector('#ui')!
let u=sample(),menu=true,start=performance.now()
ui.innerHTML=home(true,false,0)
document.querySelector('main')!.className='intro'
ui.addEventListener('click',()=>{menu=false;ui.innerHTML='';camera.clearViewOffset();eye.set(0,0,24000);u=sample()})
overlay.onpointermove=e=>{if(e.buttons){camera.rotateY(-e.movementX*.003);camera.rotateX(-e.movementY*.003)}}
overlay.onwheel=e=>eye.addScaledVector(Z.clone().applyQuaternion(camera.quaternion),e.deltaY*20)
overlay.onclick=e=>{const b=pick(u,e.clientX,e.clientY);ui.textContent=b?.name??''}
function frame(now:number){
 const t=(now-start)*.001
 if(menu)opening(u,t)
 draw(u,t,menu);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
