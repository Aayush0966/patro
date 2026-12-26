import * as T from '../vendor/three.js';
import {dolls} from '../props.js';
import {stage,put,model,band,ball,circle,colours,lamp} from './stage.js';
export default async function mandala(film) {
  const set=stage(film),{scene}=set;
  const mat=new T.Group();
  for(let k=0;k<4;k++)band(mat,colours[k],.15*k+.07,.014,.012);
  for(let i=0;i<20;i++) {
    const a=circle*i/20;
    ball(mat,colours[i%2],.31*Math.sin(a),.013,.31*Math.cos(a),.039,.015,.146).rotation.y=a;
  }
  const row=['mother','girl','father'].map((kind,i)=>{
    const x=(i-1)*1.27;
    put(scene,dolls(kind),x,0,-.88);
    lamp(set,x-.45,0,.49);
    return put(scene,mat.clone(),x,0,0);
  });
  put(scene,await model('cow',1.65),2.55,0,-.87).rotation.y=-.76;
  set.do.run=(_,p)=>row.forEach(m=>m.rotation.y=p*circle*.6);
  return set;
}
