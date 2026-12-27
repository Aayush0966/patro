import * as T from '../vendor/three.js';
import {flowers} from '../props.js';
import {stage,model,put,street,burst,ball} from './stage.js';
export default async function marigold(film) {
  const set=stage(film),{scene}=set;
  street(scene);
  const [dog,bowl]=await Promise.all([model('dog',1.12),model('bowl',.37)]);
  put(scene,dog,.093,0,-.04); put(scene,bowl,.37,0,.42);
  put(scene,flowers().grains(),.37,.095,.42,.48);
  const garland=put(scene,new T.Group()), petals=burst(set,.7);
  for(let i=-7;i<=7;i++){
    const y=.455+.004*i*i;
    ball(garland,i%2?'#ffb116':'#ee5704',i*.036,y,.313-.0027*i*i,.051);
  }
  const dot=ball(scene,'#cf1424',0,.983,.251,.035,.045,.022);
  set.do.hit=()=>petals('#ff9d00',0,.86,.26);
  set.do.run=(_,p)=>{
    garland.visible=p>0; garland.position.y=.78*(1-p);
    dot.visible=p>.65;
  };
  return set;
}
