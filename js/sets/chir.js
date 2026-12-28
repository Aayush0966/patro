import * as T from '../vendor/three.js';
import {temple,wood,cloth} from '../props.js';
import {stage,put,street,colours,circle,band} from './stage.js';
export default function chir(film) {
  const set=stage(film),{scene}=set;
  street(scene); put(scene,temple(),-3.2,0,-2.5);
  const pole=put(scene,new T.Group()), strips=[];
  put(pole,new T.Mesh(new T.CylinderGeometry(.045,.093,5.5,12),wood('#91682a')),0,2.75);
  for(let j=0;j<3;j++){
    const r=1.05-.25*j,y=3.55+j*.85;
    band(pole,'#c98e39',r,.035,y);
    for(let i=0;i<24;i++){
      const a=circle*i/24;
      const ribbon=put(pole,new T.Mesh(new T.BoxGeometry(.1,.8,.02).translate(0,-.4,0),cloth(colours[(i+j)%7])),r*Math.sin(a),y,r*Math.cos(a));
      ribbon.rotation.y=a; strips.push(ribbon);
    }
  }
  let wind=0;
  set.do.run=(_,p)=>{pole.rotation.z=(1-p)*(film.camera.aspect<.85?-.29:-.8); wind=p;};
  set.updates.push(t=>strips.forEach((m,i)=>m.rotation.z=wind*.67+Math.sin(4*t+i*.73)*.23));
  return set;
}
