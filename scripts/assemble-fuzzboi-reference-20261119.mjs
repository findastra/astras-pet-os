import {readFileSync,writeFileSync} from 'node:fs';
import {decodePng} from './sheet-to-sprites.mjs';
import {png} from './art-kit.mjs';
const paths=['fillB3.png','outlineB.png','eyes.png'];
const out=Buffer.alloc(256*256*4);
for(const path of paths){const src=decodePng(readFileSync('desktop-art/fuzzboi-friend/layers/'+path));for(let y=0;y<256;y++)for(let x=0;x<256;x++){const s=(Math.floor(y*src.height/256)*src.width+Math.floor(x*src.width/256))*4,d=(y*256+x)*4,a=src.rgba[s+3]/255,b=out[d+3]/255,alpha=a+b*(1-a);if(!alpha)continue;for(let c=0;c<3;c++)out[d+c]=Math.round(((path==='outlineB.png'?0:src.rgba[s+c])*a+out[d+c]*b*(1-a))/alpha);out[d+3]=Math.round(alpha*255);}}
writeFileSync('desktop-art/fuzzboi-friend/reference-20261119.png',png(256,256,out));
