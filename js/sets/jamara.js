import { dashain, flowers } from '../props.js';
import { stage, put, lamp, burst, band } from './stage.js';

export default function jamara(film) {
  const set=stage(film,'room'), { scene }=set, altar=put(scene,dashain(),0,.105);
  const stems=altar.barley(310), tray=flowers(), seeds=put(scene,tray.grains(84),0,.11,0,1.5);
  put(scene,tray.dish(),0,.045,0,2);
  band(scene,'#b97130',.6,.022,.098);
  lamp(set,-.74,0,.24); lamp(set,.75,0,-.27);
  const scatter=burst(set,.48);
  set.do.hit=()=>scatter('#ffe0a2',0,.45,.27);
  set.do.run=(_,p)=>{
    seeds.visible=p>0;
    seeds.position.y=.11+.23*(1-p);
    stems.material.color.set('#9abb42').lerp(film.tint,p);
    stems.grow(p,Math.sin(p*6)*.25);
  };
  return set;
}
