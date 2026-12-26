// Run from the repository root with Node 22+ using node --test tests/films.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { STORIES } from '../js/stories.js';
import { FESTIVALS } from '../js/festivals.js';
import { at } from '../js/dates.js';

const data = path => readFile(new URL('../assets/' + path, import.meta.url));
const image = async path => {
  const bytes = await data(path + '.webp');
  assert.equal(bytes.toString('ascii',8,12),'WEBP',path);
  return bytes.toString('base64');
};

for (const [id, story] of Object.entries(STORIES)) {
  test(id+' preserves all captions, calendar links and chapter interactions', async () => {
    const {sets,shots} = await import('../js/films/'+id+'.js');
    assert.deepEqual(Object.keys(sets), story.chapters.map(c=>c.scene));
    assert.deepEqual([...new Set(shots.map(s=>s.set))],Object.keys(sets));
    for (const c of story.chapters) {
      const part=shots.filter(s=>s.set===c.scene);
      for (const lang of [0,1]) assert.equal(part.map(s=>s.say[1][lang]).join(' '),c.text[lang]);
      assert.deepEqual(part.filter(s=>s.do).map(s=>s.do.hint),[c.hint]);
      if (c.day) assert.ok(at(...c.day));
      for (const [i,s] of part.entries()) {
        assert.deepEqual(s.tag,c.tag);
        assert.deepEqual(s.day,c.day);
        assert.ok(s.dur>0);
        assert.notDeepEqual(s.cam,s.to);
        for (const v of [...s.cam,...s.to]) assert.ok(v.length===3 && v.every(Number.isFinite));
        if (i) assert.deepEqual(s.cam,part[i-1].to);
        if (s.do) assert.ok(s.do.wait>=0 && s.do.wait<1);
      }
      const src=await readFile(new URL('../js/sets/'+c.scene+'.js',import.meta.url),'utf8');
      assert.match(src,/export default/);
    }
  });
}
test('All festival paintings and thumbnails exist and are distinct within each collection',async()=>{
  const chapters=Object.values(STORIES).flatMap(s=>s.chapters.map(c=>c.art));
  for (const [prefix,keys,suffix] of [
    ['stories/',chapters,''], ['stories/',chapters,'-small'], ['stories/',chapters,'-medium'],
    ['festivals/',FESTIVALS.map(f=>f.id),''], ['festivals/small/',FESTIVALS.map(f=>f.id),''],
  ]) {
    const files=await Promise.all(keys.map(k=>image(prefix+k+suffix)));
    assert.equal(new Set(files).size,keys.length);
  }
});
test('Packed GLBs are self-contained and the texture triplets are present',async()=>{
  for (const name of ['dog','cow','crow','buffalo','sword','plate','firepit','bowl','lantern','shell']) {
    const glb=await data('models/'+name+'.glb');
    assert.equal(glb.toString('ascii',0,4),'glTF');
    assert.equal(glb.readUInt32LE(8),glb.length);
    const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
    assert.ok(doc.meshes.length);
    for (const file of [...doc.buffers,...(doc.images||[])]) assert.ok(!file.uri);
  }
  for (const name of ['brick','tiles','paving','sand','darkwood','wood','cloth']) {
    for(const suffix of ['d','n','a']) await image('textures/'+name+'-'+suffix);
  }
});
