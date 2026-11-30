import { readFile } from 'node:fs/promises';
import { cmsConfig,cmsSources } from './cms.mjs';
const config=cmsConfig();
const key=process.env.UPSD_SUPABASE_SERVICE_ROLE_KEY;
if(!config || !key)throw Error('UPSD Supabase sunucu bağlantısını tanımlayın.');
const entries=await Promise.all(Object.entries(cmsSources).map(async([path,module])=>({
  module,draft:JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'))
})));
const response=await fetch(config.url+'/rest/v1/upsd_documents?on_conflict=module',{
  method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates'},
  body:JSON.stringify(entries)
});
if(!response.ok)throw Error('İçerik aktarımı başarısız ('+response.status+').');
console.log('Başlangıç kayıtları yüklendi. Mevcut panel kayıtları korundu.');
