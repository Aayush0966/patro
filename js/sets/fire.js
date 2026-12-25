import * as T from '../vendor/three.js';
import {dolls,diyo} from '../props.js';
import {stage,put,model,circle,burst} from './stage.js';
export default async function fire(film) {
  const set=stage(film,'night'),{scene}=set;
  put(scene,await model('firepit',2),0,-.18,0);
  put(scene,dolls('king'),-1.52,0,-.9).rotation.y=.93;
  const sister=put(scene,dolls('holika'),.44,.22,-.17);
  const boy=put(scene,dolls('prahlad'),0,.32,.12);
  const glow=put(scene,new T.PointLight('#ff6014',5,5),0,1,.55);
  const flames=Array.from({length:24},(_,i)=>{
    const a=circle*i/24;
    const flame=put(scene,diyo().flame,.62*Math.cos(a),.4,.62*Math.sin(a));
    flame.material.uniforms.hot.value.set(i%2?'#ff6b08':'#ffba24').multiplyScalar(4);
    return flame;
  });
  let heat=0;
  const sparks=burst(set);
  set.do.hit=()=>sparks('#ff7a06',0,1,0);
  set.do.run=(_,p)=>{
    heat=Math.sin(Math.PI*p);
    sister.scale.setScalar(1-p*p); sister.visible=p<.99;
    boy.position.x=-.32*(1-p);
  };
  set.updates.push(t=>{
    glow.intensity=3+6*heat+.4*Math.sin(9*t);
    flames.forEach((m,i)=>{
      m.material.uniforms.time.value=t+i;
      const height=(.3+heat)*(.85+.3*Math.sin(6*t+i));
      m.scale.set(6,12*height,6); m.position.y=.34+height*.48;
    });
  });
  return set;
}
