import { dolls, tika, flowers } from '../props.js';
import { stage,put,model,lamp,ball,colours,burst } from './stage.js';

export async function blessing(film,seven) {
  const set=stage(film,'room'), {scene}=set, plate=await model('plate',.82);
  put(scene,plate,0,0,.55);
  lamp(set,-.8,0,.27); lamp(set,.83,0,.17);
  const giver=put(scene,dolls(seven?'girl':'grandmother'),-.25,0,0,seven?1.14:1);
  const boy=put(scene,dolls('boy'),.22,0,.035);
  giver.rotation.y=1.12; boy.rotation.y=-.24;
  if (!seven) {
    put(scene,dolls('grandfather'),-.93,0,-.7);
    put(scene,dolls('mother'),.93,0,-.7);
    put(plate,tika(),0,.022);
  }
  const palette=seven?colours:['#c71314'];
  const dots=palette.map((c,i)=>{
    const a=i*Math.PI*2/palette.length;
    ball(scene,c,.235*Math.sin(a),.056,.55+.235*Math.cos(a),.088,.04,.088);
    return ball(boy,c,0,1.136+(i-3)*.009*+seven,.122,seven?.009:.028,seven?.006:.024,.008);
  });
  const ears=[];
  if (seven) {
    for(let i=-8;i<=8;i++) ball(boy,i%3?'#c40f74':'#ff699d',.018*i,.85+.002*i*i,.151-.0015*i*i,.024);
  } else {
    for(let i=0;i<5;i++) {
      const blade=put(boy,flowers().leaf(.12),.121,1.13,0);
      blade.material.color.set('#ffe174');
      blade.rotation.set(-1.24,.12+i*.12,.24); blade.scale.set(.1,.8,1.75);
      ears.push(blade);
    }
  }
  const scatter=burst(set,.36);
  set.do.hit=i=>scatter(palette[i],.2,1.14,.2);
  set.do.run=(_,p)=>{
    dots.forEach((dot,i)=>dot.visible=Math.round(p*dots.length)>i);
    ears.forEach(blade=>blade.visible=p>.6);
    giver.reach(.4+Math.sin(p*Math.PI)*1.56);
    boy.rotation.x=.12*Math.sin(p*Math.PI);
  };
  return set;
}
