import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { mkdtemp,writeFile,rm } from 'node:fs/promises';
import { scryptSync,randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const dir=await mkdtemp(join(tmpdir(),'upsd-browser-')), salt=randomBytes(32), password='browser-test-password';
await writeFile(join(dir,'admin-credentials.json'),JSON.stringify({username:'admin',salt:salt.toString('hex'),hash:scryptSync(password,salt,64).toString('hex')}));
const port=28000+Math.floor(Math.random()*1000),origin='http://127.0.0.1:'+port;
const child=spawn(process.execPath,['scripts/hosting.mjs'],{env:{...process.env,UPSD_DATA_DIR:dir,UPSD_ORIGIN:origin,PORT:String(port)}});
let browser;
try{
 await new Promise((resolve,reject)=>{child.stdout.on('data',d=>{if(String(d).includes('hazır'))resolve()});child.on('exit',c=>reject(Error('Sunucu '+c)));child.stderr.on('data',d=>process.stderr.write(d))});
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/admin/');await page.getByLabel('Kullanıcı adı').fill('admin');await page.getByLabel('Şifre',{exact:true}).fill(password);await page.getByRole('button',{name:'Giriş Yap'}).click();
 await page.getByRole('heading',{name:'Kontrol Paneli'}).waitFor();
 for(const name of ['Haberler, Galeri ve Basın','Projelerimiz','Faaliyetlerimiz','Organizasyon','Temsilcilikler ve Kurumlar','Rakamlarla UPSD','Faaliyet Raporları','Yayın Arşivi','Site Ayarları','Medya Kütüphanesi','Hesap ve Güvenlik','Slider Yönetimi']){
  await page.getByRole('button',{name,exact:true}).click();await page.getByRole('heading',{name,exact:true}).waitFor();
 }
 await page.getByRole('button',{name:'Haberler, Galeri ve Basın',exact:true}).click();
 await page.getByRole('button',{name:'＋ Yeni Ekle'}).click();
 await page.getByLabel('Başlık *').fill('Deneme Haberi');
 await page.getByRole('button',{name:'Kaydı Uygula'}).click();
 await page.getByRole('button',{name:'Taslak Olarak Kaydet'}).click();
 await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Taslak kaydedildi'));
 assert.deepEqual(errors,[]);
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Panel menüsü'}).click();
 console.log('Tarayıcı testi başarılı: tüm modüller, haber formu, taslak ve mobil menü.');
}finally{await browser?.close();child.kill();await new Promise(r=>child.exitCode!==null?r():child.once('exit',r));await rm(dir,{recursive:true,force:true})}
