import { swing,kite,dolls } from '../props.js';
import { stage,put,street } from './stage.js';
export default function kites(film) {
  const set=stage(film), {scene}=set;
  street(scene);
  const ping=put(scene,swing(),-1,0,-.8);
  put(ping.seat,dolls('girl'),0,1.74);
  put(scene,dolls('boy'),1,0,0).reach(1.5);
  const paper=put(scene,kite(),1,1,0);
  paper.children[0].rotation.set(.1,0,Math.PI/4);
  set.do.run=(_,p)=>paper.position.set(1+.65*p,1.28+4.25*p,-p);
  set.updates.push(t=>{
    const angle=.36*Math.sin(1.85*t);
    ping.seat.rotation.x=angle;
    ping.seat.position.set(0,4.3*(1-Math.cos(angle)),-4.3*Math.sin(angle));
    paper.rotation.z=.22*Math.cos(2*t);
  });
  return set;
}
