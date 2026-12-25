import {flowers} from '../props.js';
import {stage,model,street,put} from './stage.js';
export default async function crows(film) {
  const set=stage(film), {scene}=set, tray=flowers();
  street(scene);
  put(scene,tray.leafPlate(),0,.018,.25);
  put(scene,tray.grains(),0,.038,.25,.76);
  const crow=await model('crow',.72);
  const birds=[-1,1].map(s=>put(scene,crow.clone(),s*.32,0,0));
  set.do.run=(_,p)=>birds.forEach((bird,i)=>{
    const side=i?1:-1;
    bird.position.set(side*(.32+p*.35),2.85*p,-1.6*p);
    bird.rotation.set(-p*.65,-side*.7,side*p*.2);
  });
  return set;
}
