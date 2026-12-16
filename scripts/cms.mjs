import { mkdir, cp, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';

export const cmsSources = {
  'content/site-settings.json':'settings', 'content/media.json':'media', 'content/projects.json':'projects',
  'content/activity-pages.json':'activities', 'content/organization.json':'organization',
  'content/organization-directory.json':'directory', 'assets/upsd-annual-reports.json':'reports',
  'assets/upsd-statistics.json':'statistics', 'content/publications.json':'publications'
};

export function cmsConfig() {
  if (process.env.UPSD_HOSTING === "1") return {hosting:true};
  const {UPSD_SUPABASE_URL:url,UPSD_SUPABASE_PUBLISHABLE_KEY:key} = process.env;
  if (!url && !key) return null;
  if (!url || !key || new URL(url).protocol !== 'https:') throw Error('UPSD Supabase bağlantısı geçersiz.');
  if (!key.startsWith('sb_publishable_')) {
    const role = JSON.parse(Buffer.from(key.split('.')[1] ?? '','base64url').toString()).role;
    if (role !== 'anon') throw Error('Panel yalnızca yayımlanabilir bir anahtar kullanabilir.');
  }
  return {url:new URL(url).origin,key};
}

export async function publishedOverrides() {
  if (process.env.UPSD_HOSTING === "1") return new Map(process.env.UPSD_CMS_SNAPSHOT ? JSON.parse(await readFile(process.env.UPSD_CMS_SNAPSHOT,"utf8")) : []);
  const key=process.env.UPSD_SUPABASE_SERVICE_ROLE_KEY;
  const config=cmsConfig();
  if (!config || !key) return new Map();
  const response=await fetch(config.url+'/rest/v1/upsd_documents?select=module,published&published=not.is.null&module=neq.slider',{
    headers:{apikey:key,Authorization:'Bearer '+key},signal:AbortSignal.timeout(10000)
  });
  if (!response.ok) throw Error('Yayımlanmış UPSD içerikleri alınamadı ('+response.status+').');
  return new Map((await response.json()).map(row=>[row.module,JSON.stringify(row.published)]));
}

export async function buildAdmin(root,dist) {
  const target=resolve(dist,'admin');
  await mkdir(target,{recursive:true});
  for(const file of ['index.html','panel.css'])await cp(resolve(root,'admin',file),resolve(target,file));
  await writeFile(resolve(target,'config.js'),'export default '+JSON.stringify(cmsConfig())+';\n');
  for(const [entry,output] of [['admin/panel-entry.js','admin/panel.js'],['admin/slider-entry.js','assets/upsd-managed-slider.js']]) {
    await build({entryPoints:[resolve(root,entry)],outfile:resolve(dist,output),bundle:true,external:['/admin/config.js'],format:'esm',minify:true});
  }
}

