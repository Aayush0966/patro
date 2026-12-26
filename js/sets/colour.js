import * as T from '../vendor/three.js';
import {dolls,temple,wood,plain} from '../props.js';
import {stage,put,ball,street,colours,burst} from './stage.js';

export function colour(film, evening) {
  const set=stage(film),{scene}=set;
  set.portraitScale=1.15;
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
  const explosions=Array.from({length:3},()=>powder(set,film));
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

// A second, softer layer expands behind the individually tumbling grains.
// One draw call per throw, with the same fixed-size pool reused on replay.
function powder(set,film) {
  const emit = burst(set,1.2);
  const count = film.small ? 45 : 80;
  const geometry = new T.PlaneGeometry(1,1);
  const material = new T.ShaderMaterial({
    uniforms: { pigment: {value:new T.Color()}, density: {value:0} },
    transparent:true, depthWrite:false,
    vertexShader:`
      varying vec2 local;
      void main(){
        local=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 local;
      uniform vec3 pigment;
      uniform float density;
      void main(){
        float alpha=pow(max(0.,1.-dot(local,local)),2.);
        gl_FragColor=vec4(pigment,density*alpha);
        #include <colorspace_fragment>
      }`,
  });
  const cloud=put(set.scene,new T.InstancedMesh(geometry,material,count));
  cloud.visible=false; cloud.frustumCulled=false;
  const seeds=Array.from({length:count},()=>[Math.random()-.5,Math.random(),Math.random()-.5]);
  const m=new T.Object3D();
  let age=0;
  set.updates.push((t,dt)=>{
    if(!cloud.visible)return;
    age+=dt;
    if(age>2.1){cloud.visible=false;return;}
    material.uniforms.density.value=.55*Math.pow(1-age/2.1,2);
    const spread=1-Math.exp(-2.4*age);
    seeds.forEach(([x,y,z],i)=>{
      m.position.set(x*1.8*spread,spread*(y*1.45-.24)-.23*age*age,z*.9*spread);
      m.quaternion.copy(film.camera.quaternion);
      m.scale.setScalar((.12+.61*spread)*(.65+y));
      m.updateMatrix(); cloud.setMatrixAt(i,m.matrix);
    });
    cloud.instanceMatrix.needsUpdate=true;
  });
  return (color,x,y,z)=>{
    emit(color,x,y,z); age=0;
    material.uniforms.pigment.value.set(color).multiplyScalar(1.3);
    cloud.position.set(x,y,z); cloud.visible=true;
  };
}
