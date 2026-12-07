import path from 'node:path';
import {existsSync} from 'node:fs';

/** Only prebuilt public content; never compress private or dynamic responses. */
export function publicCompression(dist){
 return (req,res,next)=>{
  if(!['GET','HEAD'].includes(req.method)||/^\/(?:api|crm|demandes)(?:\/|$)/i.test(req.path))return next();
  const asset=/^\/assets\/[A-Za-z0-9_.-]+\.(?:js|css)$/.test(req.path);
  const page=/^\/(?:[a-z0-9-]+\/)*$/.test(req.path);
  const metadata=/^\/(?:robots\.txt|sitemap(?:-blog)?\.xml|favicon\.svg)$/.test(req.path);
  if(!asset&&!page&&!metadata)return next();
  const original=path.join(dist,req.path.slice(1),page?'index.html':'');
  if(!existsSync(original))return next();
  res.vary('Accept-Encoding');
  const encoding=req.acceptsEncodings('br','gzip','identity');
  if(!['br','gzip'].includes(encoding))return next();
  const file=original+(encoding==='br'?'.br':'.gz');
  if(!existsSync(file))return next();
  res.set('Content-Encoding',encoding).type(path.extname(original));
  res.sendFile(file,{immutable:asset,maxAge:asset?'1y':0},error=>error?next(error):undefined);
 };
}
