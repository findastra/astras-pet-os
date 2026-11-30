import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newestMoods } from '../scripts/build-mood-stickers-20261024.mjs';
import { decodePng, MOODS } from '../scripts/sheet-to-sprites.mjs';
import { desktopHeight } from '../scripts/pet-size-20261023.mjs';

const selected = ['linux-penguin','cluster-crab','door-dormouse','journal-jellyfish','osc-sealion','inference-iguana','piranesi-nessi','kernel-koala','proxy-axolotl','deck-duck','workflow-whale','packet-piranha','pole-puff'];
test('highlighted pets stand smaller without changing their source canvas', () => {
  for (const id of selected) {
    const frames = newestMoods(`desktop-art/${id}`);
    assert.equal(desktopHeight(id, {left:20,top:20,right:219,bottom:219,width:256,height:256}),47,id);
    for (const mood of MOODS) {
      const img=decodePng(readFileSync(frames[mood]));
      assert.deepEqual([img.width,img.height],[256,256],`${id}/${mood}`);
    }
  }
});
test('both redesigned pets select the complete new transparent nine-mood set', () => {
  for (const id of ['farmer','pole-puff']) {
    const frames=newestMoods(`desktop-art/${id}`);
    for (const mood of MOODS) {
      assert.ok(frames[mood].endsWith(`${mood}-20261128.png`));
      const img=decodePng(readFileSync(frames[mood]));
      assert.deepEqual([img.width,img.height],[256,256]);
      let ink=0,clear=0;
      for(let i=3;i<img.rgba.length;i+=4) { if(img.rgba[i]>=128) ink++; if(img.rgba[i]===0) clear++; }
      assert.ok(ink>1000&&clear>20000,`${id}/${mood}: visible art and transparent padding`);
      for(let p=0;p<256;p++) for(const [x,y] of [[p,0],[p,255],[0,p],[255,p]]) assert.equal(img.rgba[(y*256+x)*4+3],0,`${id}/${mood}: unclipped border`);
    }
  }
});
