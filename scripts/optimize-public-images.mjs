import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
const names=['demenagement-paris','demenagement-entreprises','demenagement-monte-meubles','garde-meubles','esprit-wemove','we-move-demenagement-paris-hero'];
const results=[];
for(const name of names){
 const file=`public/images/${name}.webp`,source=await readFile(file),metadata=await sharp(source).metadata();
 if([640,960,1280].filter(width=>width<metadata.width).every(width=>existsSync(`public/images/${name}-${width}.webp`))) {
  results.push({name,skipped:'Responsive variants already exist; originals left untouched.'});continue;
 }
 const variants=[];
 for(const width of [640,960,1280].filter(width=>width<metadata.width)){
  const image=await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:82,effort:6}).toBuffer();
  await writeFile(`public/images/${name}-${width}.webp`,image);variants.push({width,bytes:image.length});
 }
 const optimized=await sharp(source).webp({quality:82,effort:6}).toBuffer();
 if(optimized.length<source.length)await writeFile(file,optimized);
 results.push({name,before:source.length,after:Math.min(source.length,optimized.length),variants});
}
console.log(JSON.stringify(results,null,2));
