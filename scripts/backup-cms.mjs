import { DatabaseSync } from 'node:sqlite';
import { mkdir, cp } from 'node:fs/promises';
import { resolve, join, sep } from 'node:path';
const source=process.env.UPSD_DATA_DIR, destination=process.argv[2];
if(!source||!destination)throw Error('UPSD_DATA_DIR ve proje dışındaki yedek dizini gereklidir.');
const src=resolve(source), dest=resolve(destination);
if(dest===src||dest.startsWith(src+sep))throw Error('Yedek dizini veri dizininin dışında olmalıdır.');
await mkdir(dest,{recursive:true,mode:0o700});
const target=join(dest,'upsd-'+new Date().toISOString().replace(/[:.]/g,'-'));
await mkdir(target,{mode:0o700});
const db=new DatabaseSync(join(src,'upsd.sqlite'),{readOnly:true});
try{db.exec("VACUUM INTO '"+join(target,'upsd.sqlite').replace(/'/g,"''")+"'")}finally{db.close()}
for(const name of ['media','admin-credentials.json']){
 try{await cp(join(src,name),join(target,name),{recursive:true})}catch(e){if(e.code!=='ENOENT')throw e}
}
console.log('Yedek: '+target);
