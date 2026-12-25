import * as T from '../vendor/three.js';
import { lights } from '../film.js';
import { plain, sky, floor, house, surface, swarm, diyo } from '../props.js';

export const circle = Math.PI * 2;
export const colours = ['#ec1748','#ff8114','#ffdf24','#34bd63','#2287fd','#a946cf','#fff7dc'];
export function put(parent, item, x=0, y=0, z=0, size=1) {
  parent.add(item);
  item.position.set(x, y, z);
  item.scale.multiplyScalar(size);
  return item;
}
export function ball(parent, color, x, y, z, r, h=r, d=r) {
  const mesh = put(parent, new T.Mesh(new T.SphereGeometry(1, 18, 12), plain(color)), x, y, z);
  mesh.scale.set(r, h, d);
  mesh.castShadow = true;
  return mesh;
}
export function band(parent, color, radius, width, y) {
  const ring = put(parent, new T.Mesh(new T.TorusGeometry(radius, width, 8, 64), plain(color)), 0, y);
  ring.rotation.x = -Math.PI/2;
  return ring;
}
export function stage(film, mode='day') {
  const scene = new T.Scene(), night = mode === 'night', indoor = mode === 'room';
  scene.environment = film.air;
  scene.environmentIntensity = night ? .22 : .55;
  const skybox = sky(), palette = skybox.material.uniforms;
  palette.top.value.set(night ? '#100924' : '#347ad3');
  palette.bottom.value.set(night ? '#493766' : '#ffe3ba');
  skybox.stars.visible = night;
  scene.add(skybox);
  scene.fog = new T.FogExp2(night ? '#251831' : '#e8bda2', night ? .056 : .047);
  lights(scene, night ? {key:'#afbaff', power:1.2, fillPower:.5, rim:'#fd8048'} :
    {key:'#ffe2b8', at:[-4,6,4], power:2.65, rimPower:2});
  const ground = floor();
  if (indoor) {
    scene.background = new T.Color(film.story.night);
    skybox.visible = false;
    scene.fog.color.set('#411722');
    ground.material.dispose();
    ground.material = surface('darkwood', .7, {size: 34});
    put(scene, new T.Mesh(new T.BoxGeometry(18, 9, .16), surface('cloth', .8, {color:'#832135',size:6})), 0, 3, -3);
    for (let x=-6; x<=6; x+=.55) {
      put(scene, new T.Mesh(new T.BoxGeometry(.082,7,.14), plain('#512617')), x, 3, -2.88);
    }
  }
  scene.add(ground);
  const updates = [];
  const set = { scene, skybox, ground, updates, do: {}, update: (t, dt) => updates.forEach(fn => fn(t,dt)) };
  return set;
}
export function street(scene) {
  for (const x of [-4.4,0,4.4]) put(scene,house(),x,0,-6-Math.abs(x)*.25,1.04);
}
// Normalise Blender and Poly Haven objects to a common floor and centre.
export async function model(name, span) {
  const loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const { scene } = await loader.loadAsync('assets/models/'+name+'.glb');
  const box = new T.Box3().setFromObject(scene), center = box.getCenter(new T.Vector3());
  const size = box.getSize(new T.Vector3()), holder = new T.Group();
  scene.position.sub(center); scene.position.y += size.y/2;
  scene.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  holder.add(scene); holder.scale.setScalar(span / Math.max(size.x,size.y,size.z));
  return holder;
}
export function lamp(set, x, y, z, size=1, lit=true) {
  const l = put(set.scene, diyo(), x, y, z, size);
  const light = put(l, new T.PointLight('#ff8a28',0,2.3*size),0,.29);
  l.lit = +lit;
  l.flame.material.uniforms.hot.value.multiplyScalar(5);
  set.updates.push(t => {
    l.update(t);
    l.flame.scale.multiplyScalar(1.8);
    l.goal.visible = !l.lit;
    light.intensity = l.lit * (.5+.065*Math.sin(t*8+x*11))*size;
  });
  return l;
}
// Each impact has one bounded, reusable cloud with a ballistic arc.
export function burst(set, spread=1) {
  const cloud = swarm('#fff',160).children[0];
  cloud.visible = false; cloud.frustumCulled = false;
  set.scene.add(cloud);
  const particles = Array.from({length:cloud.count}, () => [Math.random()-.5, Math.random(), Math.random()-.5]);
  const node = new T.Object3D();
  let age=2;
  set.updates.push((t,dt) => {
    if (!cloud.visible) return;
    age+=dt;
    if (age>1.3) { cloud.visible=false; return; }
    cloud.material.opacity = Math.min(1, (1.3-age)*2);
    particles.forEach(([x,y,z],i) => {
      node.position.set(x*age*3, age*(y*2.5-2*age), z*age*2).multiplyScalar(spread);
      node.rotation.set(i+age*5,y*age*9,i); node.scale.setScalar(spread*(1+y));
      node.updateMatrix(); cloud.setMatrixAt(i,node.matrix);
    });
    cloud.instanceMatrix.needsUpdate=true;
  });
  return (color,x,y,z) => {
    cloud.position.set(x,y,z); cloud.material.color.set(color);
    cloud.visible=true; age=0;
  };
}
