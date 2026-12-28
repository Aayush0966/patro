import * as T from '../vendor/three.js';
import { house,moon,dolls,plain } from '../props.js';
import { stage,put,lamp,band,ball,colours,circle,model } from './stage.js';
export async function path(film,full) {
  const set=stage(film,'night'), {scene}=set;
  const home=put(scene,house(),0,0,-3.8,1.28);
  if (full) put(scene,moon(),-1,5.8,-8,1.25);
  else {
    const lantern=await model('lantern',.63);
    put(scene,lantern,.76,.05,-1.75);
    const dots = new T.InstancedMesh(new T.SphereGeometry(.027,8,6),plain('#ffe1a9'),92);
    const point = new T.Matrix4().makeScale(1,.3,1);
    for(let i=0;i<dots.count;i++) {
      dots.setMatrixAt(i,point.setPosition(i % 2 ? .32 : -.32,.008,2.4-.1*Math.floor(i/2)));
    }
    scene.add(dots);
    for(let i=0;i<16;i++){
      const a=i*circle/16;
      ball(scene,colours[i%4],.18*Math.sin(a),.014,.18*Math.cos(a),.038,.012,.075).rotation.y=a;
    }
    band(scene,'#fbde52',.29,.013,.014);
  }
  for(const s of [-1,1]) put(scene,dolls(s===1?'boy':'girl'),s*1.25,0,-1.65).rotation.y=-s*.56;
  const lamps=full?[-.65,0,.65].map(x=>lamp(set,x,0,0,1.65,false)):
    [1.28,.04,-1.2].flatMap(z=>[-.63,.63].map(x=>lamp(set,x,0,z,1.6,false)));
  set.do.targets=lamps.map(l=>l.goal);
  set.do.run=(_,p,done)=>{
    lamps.forEach((l,i)=>l.lit=+(done?done.has(i):p===1));
    home.children[2].material.emissiveIntensity=.24+p*2;
  };
  return set;
}
