import * as T from '../vendor/three.js';
import { dashain, dolls, metal } from '../props.js';
import { stage, put, model, burst, ball, circle } from './stage.js';

export default async function storm(film) {
  const set=stage(film,'night'), {scene}=set, gifts=dashain();
  const [head,sword,shell]=await Promise.all([model('buffalo',1.45),model('sword',1.2),model('shell',.38)]);
  put(scene,head,.87,.55,.48);
  set.portraitScale=1.22;
  const durga=put(scene,dolls('mother'),-.48,.18,0);
  durga.reach(1);
  put(scene,new T.PointLight('#ffba56',4,4),-.5,2.2,1.1);
  put(scene,new T.PointLight('#ff4a29',2,3),1.75,1.22,1.32);
  const halo=put(durga,new T.Mesh(new T.TorusGeometry(.68,.026,10,72),metal('#ffc343')),0,1.52,-.26);
  const nights=Array.from({length:9},(_,i)=>{
    const a=i*circle/9;
    return ball(halo,'#fef1bd',.68*Math.sin(a),.68*Math.cos(a),0,.065);
  });
  for(let i=-2;i<=2;i++) put(durga,new T.Mesh(new T.ConeGeometry(.055,.24-.05*Math.abs(i),8),metal('#ffbf24')),i*.057,1.87,0);
  sword.rotation.z=1.25;
  gifts.discus.rotation.x=1;
  const weapons=[gifts.bow,gifts.trident,sword,gifts.discus,shell,gifts.thunderbolt];
  const orbit=put(durga,new T.Group(),0,1.26,-.12);
  weapons.forEach((item,i)=>{
    const a=(i+.5)*circle/6;
    put(orbit,item,Math.cos(a)*1.15,Math.sin(a)*.98,0);
  });
  // Start at Mahishasur. Let the gifts converge before the first offering.
  set.gather=p=>{
    orbit.visible=p>0;
    orbit.scale.setScalar(1+1.5*(1-p));
    orbit.position.z=-.12-1.4*(1-p);
    durga.position.y=.18-.6*(1-p);
    durga.visible=p>0;
  };
  const petals=burst(set,1.3);
  set.do.hit=()=>petals('#ff9d24',-.5,1.35,.38);
  set.do.run=(_,p)=>{
    orbit.rotation.z=p*circle;
    head.rotation.z=-p*p*.62; head.position.y=.55-.46*p*p;
    nights.forEach((orb,i)=>orb.material.emissive.set(i<Math.round(p*9)?'#ff8518':'#33102a').multiplyScalar(2));
  };
  set.updates.push(t=>{orbit.rotation.y=Math.sin(t)*.23;});
  return set;
}
