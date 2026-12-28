import { STORIES } from '../stories.js';
import { direct } from './direct.js';

export const { sets, shots } = direct(STORIES.dashain, {
  jamara: [
    [-1.2, 1.55, 1.55, 0, .18, 0],
    [8, [.32, .88, 1.64, 0, .31, 0], 1, { drag: true, wait: .52 }],
    [7, [.85, .47, .95, .04, .31, .12], 2],
  ],
  storm: [
    [1.8, 1, 3, .74, 1, .48],
    [5, [1, 1.6, 4.9, 0, 1.35, 0], 1],
    [5, [-.8, 1.8, 4.4, -.3, 1.55, 0], 1],
    [7, [0, 1.2, 5.6, 0, 1.3, 0], 1, { n: 9, drag: true }],
  ],
  kites: [
    [-4, 1.5, 7, 0, 2.3, 0],
    [6, [0, 2.6, 8, 0, 2.4, 0], 1],
    [7, [3, 3, 8, .5, 4.1, 0], 1, { wait: .22 }],
  ],
  tika: [
    [.4, .8, 1.6, 0, .26, .48],
    [4, [-.55, 1.55, 2.6, 0, .98, 0], 1],
    [6, [.58, 1.37, 1.24, .15, 1.07, .1], 1, { wait: .58 }],
    [5, [1, 1.68, 3.65, 0, .85, 0], 1],
  ],
  moon: [
    [-1.3, 1, 3.4, 0, .46, 0],
    [6, [0, 1.9, 4, 0, .5, 0], 1, { n: 3, targets: true }],
    [7, [1.2, 2.6, 6, 0, 2.85, -3], 1],
  ],
});
const battle=shots.filter(s=>s.set==='storm');
battle[0].run=set=>set.gather(0);
battle[1].run=(set,p)=>set.gather(1-Math.pow(1-p,3));
battle[2].run=set=>set.gather(1);
export default { sets, shots };
