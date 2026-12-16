import { createServer } from 'node:http';
import { scryptSync, randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFile, readdir, mkdir, mkdtemp, writeFile, rm, stat, rename } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { cmsSources } from './cms.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
const {UPSD_DATA_DIR,UPSD_ADMIN_EMAIL,UPSD_ADMIN_PASSWORD,UPSD_ORIGIN}=process.env;
if(!UPSD_DATA_DIR || !UPSD_ORIGIN) throw Error('UPSD_DATA_DIR ve UPSD_ORIGIN gereklidir.');
const credentialPath=join(resolve(UPSD_DATA_DIR),'admin-credentials.json');
const storedCredentials=await readFile(credentialPath,'utf8').then(JSON.parse).catch(error=>{
  if(error.code==='ENOENT')return null;
  throw error;
});
const adminName=storedCredentials?.username || UPSD_ADMIN_EMAIL;
let salt=storedCredentials ? Buffer.from(storedCredentials.salt,'hex') : randomBytes(32);
let passwordHash=storedCredentials ? Buffer.from(storedCredentials.hash,'hex') :
  UPSD_ADMIN_PASSWORD?.length>=16 ? scryptSync(UPSD_ADMIN_PASSWORD,salt,64) : null;
if(!adminName || !passwordHash || passwordHash.length!==64 || salt.length<16) {
  throw Error('Yönetici hesabını node scripts/set-admin.mjs ile oluşturun veya hosting ortam değişkenlerini ayarlayın.');
}
const origin=new URL(UPSD_ORIGIN);
const secure=origin.protocol==='https:';
if(!secure && !['localhost','127.0.0.1'].includes(origin.hostname))throw Error('Canlı hosting için HTTPS zorunludur.');
const dataDir=resolve(UPSD_DATA_DIR);
if(dataDir===resolve(root) || dataDir.startsWith(resolve(root)+sep)) throw Error('UPSD_DATA_DIR proje klasörü dışında olmalıdır.');
process.umask(0o077);
const mediaDir=join(dataDir,'media');
await mkdir(mediaDir,{recursive:true,mode:0o700});
const db=new DatabaseSync(join(dataDir,'upsd.sqlite'));
db.exec(`
pragma journal_mode = wal;
create table if not exists docs(module text primary key,draft text not null,published text,revision integer not null);
create table if not exists sessions(token text primary key,expires integer not null);
create table if not exists audit(id integer primary key,module text not null,action text not null,happened_at text not null);
create table if not exists login_window(id integer primary key check(id=1),until integer not null,attempts integer not null);
create table if not exists files(name text primary key);
create table if not exists file_meta(name text primary key,alt text not null default '');
create table if not exists settings(key text primary key,value text not null);
`);

const credentialVersion=createHash('sha256').update(adminName).update(passwordHash).digest('hex');
const previousVersion=db.prepare("select value from settings where key='admin-credential'").get()?.value;
if(previousVersion!==credentialVersion){
  db.exec('delete from sessions; delete from login_window;');
  db.prepare("insert into settings values('admin-credential',?) on conflict(key) do update set value=excluded.value").run(credentialVersion);
}
const modules=new Set(['slider',...Object.values(cmsSources)]);
delete process.env.UPSD_ADMIN_PASSWORD;
const hash=value=>createHash('sha256').update(value).digest('hex');
const now=()=>Date.now();
const sessionAge=12*3600;
const cookieName=secure?'__Host-upsd_session':'upsd_local_session';
const filePattern=/^[a-z0-9-]+\.(jpg|png|webp|mp4|webm|pdf)$/;
const doc=module=>db.prepare('select * from docs where module=?').get(module);
const seeds=new Map(await Promise.all(Object.entries(cmsSources).map(async([path,module])=>[module,JSON.parse(await readFile(join(root,path),'utf8'))])));
const exec=promisify(execFile);
let release;
let publishing=false;
function fail(status,message){throw Object.assign(Error(message),{status});}
async function newRelease(module,publication) {
  const next=await mkdtemp(join(dataDir,'release-'));
  const snapshot=join(next,'snapshot.json');
  try {
    const values=new Map(db.prepare('select module,published from docs where published is not null').all().map(row=>[row.module,row.published]));
    if(module)values.set(module,publication);
    await writeFile(snapshot,JSON.stringify([...values]),{mode:0o600});
    const site=join(next,'site');
    await exec(process.execPath,['scripts/build.mjs'],{cwd:root,timeout:60000,env:{...process.env,UPSD_HOSTING:'1',UPSD_CMS_SNAPSHOT:snapshot,UPSD_BUILD_DIR:site}});
    await rm(snapshot);
    return {next,site};
  } catch(error) {
    await rm(next,{recursive:true,force:true});
    throw error;
  }
}
release=await newRelease();
for (const file of (await readdir(dataDir)).filter(name=>/^release-[a-zA-Z0-9]+$/.test(name))) {
  const path=join(dataDir,file);
  if(path!==release.next)await rm(path,{recursive:true,force:true});
}
function activeSlides() {
  const date=new Date().toISOString().slice(0,16);
  return JSON.parse(doc('slider')?.published ?? '[]').filter(slide=>slide.active===true && (!slide.start||slide.start<=date) && (!slide.end||slide.end>date));
}
function isAuthorized(req) {
  const match=(req.headers.cookie??'').split(';').map(part=>part.trim()).find(part=>part.startsWith(cookieName+'='));
  const token=match?.slice(cookieName.length+1);
  return token && /^[a-f0-9]{64}$/.test(token) && db.prepare('select token from sessions where token=? and expires>?').get(hash(token),now())?.token;
}
function cookie(value,age) {
  return cookieName+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'');
}
function json(res,data,status=200) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
async function bytes(req,limit) {
  const parts=[];
  let size=0;
  for await (const part of req) {
    size+=part.length;
    if(size>limit) { fail(413,'Dosya veya kayıt boyutu sınırı aşıldı.'); }
    parts.push(part);
  }
  return Buffer.concat(parts);
}
async function body(req,limit=1024*1024) {
  try {return JSON.parse(await bytes(req,limit));}
  catch(error){if(error.status)throw error;fail(400,'Geçersiz JSON isteği.');}
}
function validateSlides(items) {
  if(!Array.isArray(items)||items.length>50)fail(400,'En fazla 50 slider kaydedilebilir.');
  const exists=name=>typeof name==='string'&&filePattern.test(name)&&db.prepare('select 1 from files where name=?').get(name);
  for(const item of items){
    if(!item || !exists(item.desktop) || (item.mobile && !exists(item.mobile)))fail(400,'Slider görseli bulunamadı.');
    for(const key of ['url','buttonUrl','secondUrl']) {
      if(item[key] && (typeof item[key]!=='string' || !/^(\/[^/\\\s]*|https?:\/\/[^\s\\]+)$/.test(item[key]) && !/^\/(?![\/\\])[^\s\\]*$/.test(item[key])))fail(400,'Geçersiz slider bağlantısı.');
    }
    for(const key of ['start','end'])if(item[key] && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(item[key]))fail(400,'Geçersiz slider tarihi.');
    if(item.start && item.end && item.start>=item.end)fail(400,'Bitiş, başlangıçtan sonra olmalıdır.');
    for(const key of ['desktop','mobile','name','title','subtitle','description','alt','buttonText','secondText'])if(item[key]!=null && typeof item[key]!=='string')fail(400,'Geçersiz slider metni.');
  }
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.pdf':'application/pdf','.wasm':'application/wasm','.mp4':'video/mp4','.webm':'video/webm','.xml':'application/xml','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8'};
async function serve(req,res,path,isPrivate=false,publicMedia=false) {
  const metadata=await stat(path).catch(()=>null);
  if(!metadata?.isFile())fail(404,'Dosya bulunamadı.');
  const headers={'Content-Type':types[extname(path)]??'application/octet-stream','Content-Length':metadata.size,'Cache-Control':publicMedia?'public, max-age=300':isPrivate?'private, no-store':'no-cache'};
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range??'');
  let options;
  if(range){
    const start=Number(range[1]),end=Math.min(metadata.size-1,range[2]?Number(range[2]):metadata.size-1);
    if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+metadata.size});return res.end();}
    options={start,end};headers['Content-Length']=end-start+1;headers['Content-Range']=`bytes ${start}-${end}/${metadata.size}`;
  }
  headers['Accept-Ranges']='bytes';
  res.writeHead(options?206:200,headers);
  if(req.method==='HEAD')return res.end();
  const stream=createReadStream(path,options);
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
}
async function api(req,res,path) {
  const method=req.method;
  if(!['GET','HEAD'].includes(method) && req.headers.origin!==origin.origin)fail(403,'İstek kaynağı doğrulanamadı.');
  const token=isAuthorized(req);
  if(method==='GET'&&path==='session')return json(res,{session:token?{user:{email:adminName}}:null});
  if(method==='GET'&&path==='slider')return json(res,activeSlides().map(({name,...item})=>item));
  if((method==='GET'||method==='HEAD')&&path.startsWith('file/')){
    const name=path.slice(5);
    const publicSlide=activeSlides().some(slide=>slide.desktop===name||slide.mobile===name);
    if(!filePattern.test(name)||(!token&&!publicSlide))fail(404,'Görsel bulunamadı.');
    return serve(req,res,join(mediaDir,name),true,publicSlide);
  }
  if(method==='POST'&&path==='login'){
    const value=await body(req,8192);
    const previous=db.prepare('select until,attempts from login_window where id=1').get();
    if(previous?.until>now()&&previous.attempts>=8)fail(429,'Çok fazla giriş denemesi yapıldı. Birkaç dakika sonra tekrar deneyin.');
    const password=typeof value?.password==='string' ? value.password : '';
    const correct=timingSafeEqual(scryptSync(password,salt,64),passwordHash);
    if((value?.username ?? value?.email)!==adminName||!correct){
      db.prepare('insert into login_window values(1,?,?) on conflict(id) do update set until=excluded.until,attempts=excluded.attempts')
        .run(previous?.until>now()?previous.until:now()+10*60*1000,previous?.until>now()?previous.attempts+1:1);
      fail(401,'Kullanıcı adı veya şifre hatalı.');
    }
    if(token) db.prepare('delete from sessions where token=?').run(token);
    db.prepare('delete from sessions where expires<=?').run(now());
    db.exec('delete from login_window');
    const fresh=randomBytes(32).toString('hex');
    db.prepare('insert into sessions values(?,?)').run(hash(fresh),now()+sessionAge*1000);
    res.setHeader('Set-Cookie',cookie(fresh,sessionAge));
    return json(res,{ok:true});
  }
  if(!token)fail(401,'Yönetici girişi gerekli.');
  if(method==='POST'&&path==='logout'){
    db.prepare('delete from sessions where token=?').run(token);res.setHeader('Set-Cookie',cookie('',0));return json(res,{ok:true});
  }
  if(method==='POST'&&path==='password'){
    const value=await body(req,8192);
    if(typeof value?.current!=='string'||typeof value?.next!=='string'||value.next.length<12||value.next.length>256)fail(400,'Yeni parola 12–256 karakter olmalıdır.');
    if(!timingSafeEqual(scryptSync(value.current,salt,64),passwordHash))fail(403,'Mevcut parola hatalı.');
    const fresh=randomBytes(32), derived=scryptSync(value.next,fresh,64);
    const temporary=credentialPath+'.'+randomBytes(8).toString('hex')+'.tmp';
    await writeFile(temporary,JSON.stringify({username:adminName,salt:fresh.toString('hex'),hash:derived.toString('hex')}),{mode:0o600,flag:'wx'});
    await rename(temporary,credentialPath);
    salt=fresh;passwordHash=derived;
    db.exec('delete from sessions;');
    const version=createHash('sha256').update(adminName).update(passwordHash).digest('hex');
    db.prepare("insert into settings values('admin-credential',?) on conflict(key) do update set value=excluded.value").run(version);
    db.prepare('insert into audit(module,action,happened_at) values(?,?,?)').run('account','password-changed',new Date().toISOString());
    res.setHeader('Set-Cookie',cookie('',0));return json(res,{ok:true});
  }
  if(method==='DELETE'&&path.startsWith('files/')){
    const name=path.slice(6);
    if(!filePattern.test(name))fail(400,'Geçersiz dosya adı.');
    const records=db.prepare('select draft,published from docs').all();
    if(records.some(row=>[row.draft,row.published].some(v=>v&&v.includes(name)))||activeSlides().some(v=>v.desktop===name||v.mobile===name))fail(409,'Dosya içerikte kullanılıyor.');
    if(!db.prepare('select 1 from files where name=?').get(name))fail(404,'Dosya bulunamadı.');
    await rm(join(mediaDir,name));db.prepare('delete from files where name=?').run(name);db.prepare('delete from file_meta where name=?').run(name);
    db.prepare('insert into audit(module,action,happened_at) values(?,?,?)').run('media-library','deleted',new Date().toISOString());
    return json(res,{ok:true});
  }
  if(method==='GET'&&path==='audit')return json(res,db.prepare('select module,action,happened_at from audit order by id desc limit 500').all());
  if(method==='GET'&&path==='files'){
    const rows=db.prepare("select files.name,coalesce(file_meta.alt,'') alt from files left join file_meta using(name) order by files.rowid desc").all();
    for(const row of rows)row.size=await stat(join(mediaDir,row.name)).then(s=>s.size).catch(()=>0);
    return json(res,rows);
  }
  if(method==='POST'&&path==='file-meta'){
    const {name,alt}=await body(req,8192);
    if(!filePattern.test(name)||typeof alt!=='string'||alt.length>500||!db.prepare('select 1 from files where name=?').get(name))fail(400,'Geçersiz medya bilgisi.');
    db.prepare('insert into file_meta values(?,?) on conflict(name) do update set alt=excluded.alt').run(name,alt);
    return json(res,{ok:true});
  }
  if(method==='PUT'&&path.startsWith('files/')){
    const name=path.slice(6);
    if(!filePattern.test(name))fail(400,'Geçersiz dosya adı.');
    const video=/\.(mp4|webm)$/.exec(name);
    const pdf=name.endsWith('.pdf');
    const raw=await bytes(req,video?100*1024*1024:pdf?30*1024*1024:10*1024*1024);
    let output;
    if(pdf){
      if(raw.toString("ascii",0,5)!=="%PDF-")fail(400,"Geçersiz PDF.");
      output=raw;
    } else if(video){
      const valid=video[1]==='mp4'?raw.length>12&&raw.toString('ascii',4,8)==='ftyp':raw.length>4&&raw[0]===0x1a&&raw[1]===0x45&&raw[2]===0xdf&&raw[3]===0xa3;
      if(!valid)fail(400,'Video dosyası geçersiz veya bozuk.');
      output=raw;
    } else {
      try {
        const image=sharp(raw,{limitInputPixels:24_000_000,failOn:'error'});
        const {format}=await image.metadata();
        if(!['jpeg','png','webp'].includes(format))fail(400,'JPEG, PNG veya WebP dosyası seçin.');
        output=await image.rotate().resize({width:2400,height:2400,fit:'inside',withoutEnlargement:true}).toFormat(extname(name)==='.jpg'?'jpeg':extname(name).slice(1)).toBuffer();
      } catch(error) {if(error.status)throw error;fail(400,'Görsel geçersiz veya bozuk.');}
    }
    if(!isAuthorized(req))fail(401,'Yönetici girişi gerekli.');
    try{await writeFile(join(mediaDir,name),output,{flag:'wx',mode:0o600});}
    catch(error){if(error.code==='EEXIST')fail(409,'Bu dosya adı kullanılıyor.');throw error;}
    db.prepare('insert into files values(?)').run(name);
    db.prepare('insert into audit(module,action,happened_at) values(?,?,?)').run('media-library','uploaded',new Date().toISOString());
    return json(res,{path:name},201);
  }
  if(method==='GET'&&path.startsWith('document/')){
    const module=path.slice(9);
    if(!modules.has(module))fail(404,'Modül bulunamadı.');
    const row=doc(module);
    return json(res,row?{draft:JSON.parse(row.draft),revision:row.revision}:{draft:seeds.get(module)??[],revision:0});
  }
  if(method==='POST'&&path==='save'){
    const {p_module:module,p_data:content,p_revision:revision,p_publish:publish}=(await body(req))??{};
    if(!modules.has(module)||!Number.isInteger(revision)||typeof publish!=='boolean'||!content||typeof content!=='object')fail(400,'Yayın isteği geçersiz.');
    if(!isAuthorized(req))fail(401,'Yönetici girişi gerekli.');
    if(publishing)fail(409,'Başka bir yayın işlemi devam ediyor.');
    const existing=doc(module);
    if((existing?.revision??0)!==revision)fail(409,'Bu kayıt başka bir oturumda değişti. Yenileyip tekrar deneyin.');
    if(module==='slider')validateSlides(content);
    if(module==='reports' && (!Array.isArray(content) || content.some(report=>!Number.isInteger(report?.year)||!Array.isArray(report?.paragraphs)||!Array.isArray(report?.photos))))fail(400,'Faaliyet raporu kayıtları geçersiz.');
    if(module==='statistics' && Array.isArray(content)!==Array.isArray(seeds.get(module)))fail(400,'İstatistik verisinin biçimi geçersiz.');
    const payload=JSON.stringify(content);
    publishing=true;
    let replacement;
    try {
      if(publish&&module!=='slider'){
        try {replacement=await newRelease(module,payload);}
        catch(error){console.error('UPSD build:',error.stderr??error.message);fail(422,'İçerik derlenemedi. Önceki yayın korunuyor. Veri alanlarını ve dosya yollarını kontrol edin.');}
      }
      db.exec('begin');
      try {
        db.prepare('insert into docs values(?,?,?,?) on conflict(module) do update set draft=excluded.draft,published=excluded.published,revision=excluded.revision')
          .run(module,payload,publish?payload:existing?.published??null,revision+1);
        db.prepare('insert into audit(module,action,happened_at) values(?,?,?)').run(module,publish?'published':'saved',new Date().toISOString());
        db.exec('commit');
      } catch(error){db.exec('rollback');if(replacement)await rm(replacement.next,{recursive:true,force:true});throw error;}
      if(replacement){
        const old=release;release=replacement;
        const timer=setTimeout(()=>void rm(old.next,{recursive:true,force:true}).catch(console.error),30000);timer.unref();
      }
      return json(res,revision+1);
    }finally{publishing=false;}
  }
  fail(404,'İşlem bulunamadı.');
}

createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','same-origin');
  res.setHeader('X-Frame-Options','DENY');
  try{
    const path=decodeURIComponent(new URL(req.url,origin).pathname);
    if(path.startsWith('/upsd-api/'))return await api(req,res,path.slice(10));
    if(req.method!=='GET'&&req.method!=='HEAD')fail(405,'Yöntem desteklenmiyor.');
    if(/^\/(haberler|duyurular)(\.html)?$/.test(path)){res.writeHead(308,{Location:'/haberler-ve-duyurular.html'});return res.end();}
    if(path==='/admin'){res.writeHead(308,{Location:'/admin/'});return res.end();}
    if(path.startsWith('/admin/'))res.setHeader('X-Robots-Tag','noindex, nofollow');
    const target=resolve(release.site,'.'+(path.endsWith('/')?path+'index.html':path));
    if(!target.startsWith(release.site+sep))fail(404,'Sayfa bulunamadı.');
    return await serve(req,res,target,path.startsWith('/admin/'));
  }catch(error){
    if(!error.status)console.error(error);
    if(res.headersSent)return res.destroy();
    json(res,{message:error.status?error.message:'Sunucu işlemi tamamlanamadı.'},error.status??500);
  }
}).listen(Number(process.env.PORT??3000),()=>console.log('UPSD hosting uygulaması hazır.'));

