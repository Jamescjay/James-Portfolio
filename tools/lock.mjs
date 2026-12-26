// Locks the Microsoft case study. Usage:  node tools/lock.mjs
//  - reads the readable page from  private/microsoft.html   (never pushed: private/ is git-ignored)
//  - every image inside  private/img/  that the page uses is encrypted too
//  - writes the public, locked page to  microsoft.html  and the encrypted images to  locked/
// The password is typed when you run this, and is never saved anywhere.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync,existsSync} from 'node:fs';
import {pbkdf2Sync,randomBytes,createCipheriv,createHash} from 'node:crypto';
import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),ITER=600000;
const ask=q=>new Promise(res=>{process.stdout.write(q);const i=process.stdin;let s='';
  if(!i.isTTY){let d='';i.on('data',c=>d+=c).on('end',()=>res(d.split('\n')[0]));return}
  i.setRawMode(true);i.resume();i.setEncoding('utf8');
  i.on('data',function f(c){for(const ch of c){if(ch==='\r'||ch==='\n'){i.setRawMode(false);i.pause();i.removeListener('data',f);process.stdout.write('\n');return res(s)}
    if(ch==='\u0003')process.exit(1);if(ch==='\u007f'||ch==='\b')s=s.slice(0,-1);else s+=ch}})});
const norm=p=>p.trim().toLowerCase();
let pw=process.env.LOCK_PASSWORD??await ask('Password: ');
if(!process.env.LOCK_PASSWORD&&await ask('Type it again: ')!==pw){console.error('Passwords did not match.');process.exit(1)}
pw=norm(pw);if(pw.length<12){console.error('Use at least 12 characters. A long phrase is much safer.');process.exit(1)}
const src=join(root,'private','microsoft.html');if(!existsSync(src)){console.error('Missing private/microsoft.html');process.exit(1)}
let html=readFileSync(src,'utf8');
const salt=randomBytes(16),key=pbkdf2Sync(pw,salt,ITER,32,'sha256');
const seal=buf=>{const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);return Buffer.concat([iv,c.update(buf),c.final(),c.getAuthTag()])};
const mime={webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',svg:'image/svg+xml',avif:'image/avif'};
rmSync(join(root,'locked'),{recursive:true,force:true});mkdirSync(join(root,'locked'));
const images={},dir=join(root,'private','img');
for(const f of existsSync(dir)?readdirSync(dir):[]){const name='img/'+f;if(!html.includes(name))continue;
  const file='locked/'+createHash('sha256').update(randomBytes(8)).digest('hex').slice(0,16)+'.bin';
  writeFileSync(join(root,file),seal(readFileSync(join(dir,f))));images[name]={file,type:mime[f.split('.').pop().toLowerCase()]||'application/octet-stream'}}
const data=seal(Buffer.from(JSON.stringify({html,images}))).toString('base64');
const payload=JSON.stringify({salt:salt.toString('base64'),iter:ITER,data});
writeFileSync(join(root,'microsoft.html'),readFileSync(join(root,'tools','lock-template.html'),'utf8').replace('__PAYLOAD__',()=>payload));
console.log(`Locked microsoft.html and ${Object.keys(images).length} image(s). Now: git add microsoft.html locked`);
