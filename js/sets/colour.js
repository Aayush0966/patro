import * as T from '../vendor/three.js';
import {dolls,temple,wood,plain} from '../props.js';
import {stage,put,ball,street,colours,burst} from './stage.js';

export function colour(film, evening) {
  const set=stage(film),{scene}=set;
  if(evening) {
    const sky=set.skybox.material.uniforms;
    sky.top.value.set('#613272'); sky.bottom.value.set('#ff9567');
    scene.fog.color.set('#f28c74');
    set.ground.material.color.set('#d6b35e');
    for(let i=0;i<24;i++){
      const row=put(scene,new T.Mesh(new T.BoxGeometry(.36,.31,20),plain(i%2?'#c98636':'#8d8231')),(i-12)*.5,0,-12);
      row.rotation.y=-.16;
    }
    const drum=put(scene,new T.Group(),0,.49,.35);
    drum.rotation.z=Math.PI/2;
    put(drum,new T.Mesh(new T.CylinderGeometry(.22,.22,.62,24),wood('#852807')));
    for(const s of [-1,1])put(drum,new T.Mesh(new T.CylinderGeometry(.23,.23,.035,24),plain('#fce5ae')),0,s*.31);
    for(let i=0;i<12;i++)put(drum,new T.Mesh(new T.CylinderGeometry(.008,.008,.61,6),plain('#f5d89e')),.22*Math.sin(i*.524),0,.22*Math.cos(i*.524));
    set.updates.push(t=>drum.rotation.x=.1*Math.cos(8*t));
  } else {
    street(scene);
    put(scene,temple(),-2,0,-3.2);
  }
  const explosions=Array.from({length:3},()=>burst(set,1.35));
  const people=[0,-1,1,-2,2].map((n,i)=>{
    const person=put(scene,dolls(i%2?'whitew':'white'),n*.57,0,-Math.abs(n)*.32);
    person.rotation.y=-n*.26;
    const stain=ball(person,colours[i],0,.61,.092,.102,.32,.047);
    const cheek=ball(person,colours[i],.073,1.13,.106,.032,.017,.012);
    return {person,stain,cheek};
  });
  const n=evening?3:5;
  set.do.hit=i=>{
    const {position:v}=people[i].person;
    explosions[i%3](colours[i],v.x,.95,v.z+.23);
    film.sound.drum(.28);
  };
  set.do.run=(_,p)=>people.forEach(({person,stain,cheek},i)=>{
    stain.visible=cheek.visible=i<Math.round(n*p);
    person.reach(.25+Number(stain.visible));
  });
  set.updates.push(t=>people.forEach(({person},i)=>person.rotation.z=.06*Math.sin(3*t+i)));
  return set;
}
