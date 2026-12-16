import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, readFile, rm, mkdir } from 'node:fs/promises';
import { scryptSync, randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const dir=await mkdtemp(join(tmpdir(),'upsd-test-'));
const salt=randomBytes(32), password='local-test-password-123';
await writeFile(join(dir,'admin-credentials.json'),JSON.stringify({username:'admin',salt:salt.toString('hex'),hash:scryptSync(password,salt,64).toString('hex')}));
const port=19000+Math.floor(Math.random()*10000), origin='http://127.0.0.1:'+port;
let child, cookie='';
async function start(){
 child=spawn(process.execPath,['scripts/hosting.mjs'],{env:{...process.env,UPSD_DATA_DIR:dir,UPSD_ORIGIN:origin,PORT:String(port)},stdio:['ignore','pipe','pipe']});
 let errors='';child.stderr.on('data',d=>errors+=d);
 await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('Başlatma zaman aşımı '+errors)),30000);child.stdout.on('data',d=>{if(String(d).includes('hazır')){clearTimeout(timer);resolve()}});child.on('exit',code=>{clearTimeout(timer);reject(Error('Sunucu kapandı '+code+' '+errors))})});
}
async function stop(){if(child&&child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r))}}
async function api(path,method='GET',body,auth=true){
 const headers={Origin:origin,...(auth&&cookie?{Cookie:cookie}:{}),...(body!==undefined?{'Content-Type':Buffer.isBuffer(body)?'application/octet-stream':'application/json'}:{})};
 return fetch(origin+'/upsd-api/'+path,{method,headers,body:body===undefined?undefined:Buffer.isBuffer(body)?body:JSON.stringify(body)});
}
try{
 await start();
 assert.equal((await api('document/media')).status,401);
 assert.equal((await api('login','POST',{username:'admin',password:'wrong'})).status,401);
 const login=await api('login','POST',{username:'admin',password});assert.equal(login.status,200);cookie=login.headers.get('set-cookie').split(';')[0];
 assert.equal((await api('session').then(r=>r.json())).session.user.email,'admin');
 const original=await api('document/media').then(r=>r.json());
 const png=await readFile('assets/editorial/empty-theatre.webp');
 const filename='12345678-1234-1234-1234-123456789abc.webp';
 assert.equal((await api('files/'+filename,'PUT',png)).status,201);
 assert.equal((await api('files/bad.pdf','PUT',Buffer.from('invalid'))).status,400);
 const data=original.draft;
 data.contents.unshift({id:'test-haber',type:'news',title:'Test Haber',summary:'Deneme',body:['İçerik'],cover:{file:'assets/cms-media/'+filename,alt:'Test'},date:'2026-12-16',url:'test-haber.html',status:'draft',order:0, gallery:[]});
 const save=(revision,publish)=>api('save','POST',{p_module:'media',p_data:data,p_revision:revision,p_publish:publish});
 assert.equal((await save(0,false)).status,200);
 assert.equal((await fetch(origin+'/test-haber.html')).status,404);
 assert.equal((await save(0,false)).status,409);
 data.contents[0].status='published';
 const published=await save(1,true);assert.equal(published.status,200,await published.text());
 assert.equal((await fetch(origin+'/test-haber.html')).status,200);
 assert.equal((await fetch(origin+'/assets/cms-media/'+filename)).status,200);
 assert.equal((await api('files/'+filename,'DELETE',{})).status,409);
 data.contents[0].status='draft';assert.equal((await save(2,true)).status,200);
 assert.equal((await fetch(origin+'/test-haber.html')).status,404);
 await stop();await start();
 const retained=await api('document/media').then(r=>r.json());assert.equal(retained.draft.contents[0].id,'test-haber');
 assert.equal((await api('logout','POST',{})).status,200);assert.equal((await api('document/media')).status,401);
 console.log('Başarılı: giriş, yetkisiz erişim, medya, taslak, yayın, çakışma, gizleme, yeniden başlatma ve çıkış.');
}finally{await stop();await rm(dir,{recursive:true,force:true})}
