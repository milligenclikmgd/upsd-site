import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../content/',import.meta.url));
const manifest = resolve(root,'publications.json');
const storage = resolve(root,'publication-files');
const lock = resolve(root,'.publications.lock');
const [file, metadataPath] = process.argv.slice(2);
if (!file || !metadataPath) throw Error('Kullanım: node scripts/import-publication.mjs dosya.pdf kayit.json');
const metadata = JSON.parse(await readFile(metadataPath,'utf8'));
const limit = Number(process.env.UPSD_PUBLICATION_MAX_BYTES ?? 50 * 1024 * 1024);
const {size} = await stat(file);
if (!Number.isSafeInteger(limit) || size > limit || size < 8 || extname(file).toLowerCase() !== '.pdf') throw Error('PDF uzantısı veya boyutu geçersiz.');
const bytes = await readFile(file);
if (bytes.length > limit || !bytes.subarray(0,8).toString('ascii').startsWith('%PDF-')) throw Error('Dosya PDF imzası taşımıyor.');
if (!/^[a-z0-9][a-z0-9-]*$/.test(metadata.id) || typeof metadata.title !== 'string' || !metadata.title.trim() ||
    !['draft','published'].includes(metadata.status ?? 'draft') ||
    [metadata.info1, metadata.info2].some(value => value != null && typeof value !== 'string') ||
    (metadata.order != null && !Number.isFinite(metadata.order))) throw Error('Yayın bilgileri geçersiz.');

const temp = await mkdtemp(join(tmpdir(),'upsd-publication-'));
try {
  const input = join(temp,'input.pdf');
  await writeFile(input,bytes);
  const {stdout} = await run('pdfinfo',[input],{timeout:15000,env:{...process.env,LC_ALL:'C'}});
  const pageCount = Number(stdout.match(/^Pages:\s+(\d+)/m)?.[1]);
  if (!Number.isSafeInteger(pageCount) || pageCount < 1 || !/^Encrypted:\s+no\b/m.test(stdout) ||
      /^JavaScript:\s+yes\b/m.test(stdout)) throw Error('PDF bozuk, şifreli veya JavaScript içeriyor.');
  const digest = createHash('sha256').update(bytes).digest('hex');
  let autoCover;
  try {
    await run('pdftocairo',['-jpeg','-jpegopt','quality=84','-f','1','-l','1','-singlefile','-scale-to','720',input,join(temp,'cover')],{timeout:30000});
    autoCover = digest+'.jpg';
  } catch (error) {
    console.warn('İlk sayfa kapağı üretilemedi. Yayın kartı metinli PDF kapağı gösterecek.', error.message);
  }
  await mkdir(lock);
  try {
    const data = JSON.parse(await readFile(manifest,'utf8'));
    if (!data.categories.some(category => category.id === metadata.categoryId)) throw Error('Yayın kategorisi bulunamadı.');
    const previous = data.publications.find(item => item.id === metadata.id);
    const now = new Date().toISOString();
    const customCover = metadata.customCover === undefined ? previous?.customCover : metadata.customCover;
    if (customCover) {
      if (!/^[a-f0-9]{64}\.(webp|png|jpg)$/.test(customCover)) throw Error('Özel kapak dosya adı geçersiz.');
      await stat(resolve(storage,customCover));
    }
    const record = {
      id:metadata.id, categoryId:metadata.categoryId,title:metadata.title.trim(),
      info1:metadata.info1,info2:metadata.info2,order:metadata.order,status:metadata.status ?? 'draft',
      pdf:digest+'.pdf',originalFilename:basename(file),autoCover,customCover,pageCount,byteSize:bytes.length,
      createdAt:previous?.createdAt ?? now,updatedAt:now
    };
    await mkdir(storage,{recursive:true});
    await copyFile(input,resolve(storage,record.pdf));
    if (autoCover) await copyFile(join(temp,'cover.jpg'),resolve(storage,autoCover));
    data.publications = [...data.publications.filter(item => item.id !== record.id),record];
    const next = resolve(lock,'manifest.json');
    await writeFile(next,JSON.stringify(data,null,2)+'\n');
    await rename(next,manifest);
  } finally {
    await rm(lock,{recursive:true,force:true});
  }
} finally {
  await rm(temp,{recursive:true,force:true});
}
