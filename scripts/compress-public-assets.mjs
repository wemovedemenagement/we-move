import {readdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {promisify} from 'node:util';
import {brotliCompress,gzip,constants} from 'node:zlib';
const brotli=promisify(brotliCompress),zip=promisify(gzip);

export async function compressPublicAssets(directory){
 let files=0,originalBytes=0,brotliBytes=0,gzipBytes=0;
 async function visit(folder){
  for(const entry of await readdir(folder,{withFileTypes:true})){
   if(entry.name.startsWith('.')||['crm','demandes'].includes(entry.name))continue;
   const file=path.join(folder,entry.name);
   if(entry.isDirectory()){await visit(file);continue;}
   if(!/\.(?:html|css|js|xml|txt|svg)$/.test(entry.name))continue;
   const source=await readFile(file);if(source.length<1024)continue;
   const br=await brotli(source,{params:{[constants.BROTLI_PARAM_QUALITY]:9}}),gz=await zip(source,{level:9});
   if(br.length>=source.length||gz.length>=source.length)continue;
   await writeFile(file+'.br',br);await writeFile(file+'.gz',gz);
   files++;originalBytes+=source.length;brotliBytes+=br.length;gzipBytes+=gz.length;
  }
 }
 await visit(directory);
 return {files,originalBytes,brotliBytes,gzipBytes};
}
