const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=path.join(__dirname,'backup-media');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
const outDir=path.join(__dirname,'restored-media');
fs.mkdirSync(outDir,{recursive:true});
const out=path.join(outDir,manifest.filename);
const handle=fs.openSync(out,'w'), total=crypto.createHash('sha256');
try {
 for(const part of manifest.parts){
  const data=fs.readFileSync(path.join(dir,part.name));
  if(data.length!==part.bytes||crypto.createHash('sha256').update(data).digest('hex')!==part.sha256)throw Error('Invalid part '+part.name);
  fs.writeSync(handle,data);total.update(data);
 }
 if(total.digest('hex')!==manifest.sha256)throw Error('Banner checksum mismatch');
} finally {fs.closeSync(handle);}
console.log('Verified '+out);
