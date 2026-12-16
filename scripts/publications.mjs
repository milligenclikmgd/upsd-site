import { cp, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const byOrder = (a,b) => (a.order ?? Infinity) - (b.order ?? Infinity) || String(b.createdAt ?? '').localeCompare(a.createdAt ?? '');
const safeId = /^[a-z0-9][a-z0-9-]*$/;
const validFile = /^(?:[a-f0-9]{64}|[a-f0-9-]{36})\.(pdf|webp|png|jpg)$/;

export function loadLibrary({categories, publications}) {
  const active = categories.filter(category => category.status === 'published').sort(byOrder);
  const byId = new Map(active.map(category => [category.id, category]));
  if (byId.size !== active.length || new Set(active.map(category => category.url)).size !== active.length) throw Error('Yayın kategorileri tekrar ediyor.');
  const pages = active.filter(category => !category.parentId || byId.has(category.parentId));
  for (const category of pages) {
    if (!safeId.test(category.id) || !/^[a-z0-9-]+\.html$/.test(category.url) || !safeId.test(category.hero) || byId.get(category.parentId)?.parentId) throw Error('Geçersiz yayın kategorisi.');
  }
  const ids = new Set(pages.map(page => page.id));
  const visible = publications.filter(item => item.status === 'published' && ids.has(item.categoryId)).sort(byOrder);
  for (const item of visible) {
    if (!item.title || !safeId.test(item.id) || !validFile.test(item.pdf) || !item.pdf.endsWith('.pdf') ||
        [item.autoCover, item.customCover].some(cover => cover && (!validFile.test(cover) || cover.endsWith('.pdf')))) throw Error('Geçersiz yayın dosyası: ' + item.id);
  }
  return {pages, visible};
}

export function applyPublicationMenu(source, pages) {
  const columns = pages.filter(page => !page.parentId).map(page => `
    <div class="mega-column">
      <h3 class="mega-title"><a href="${page.url}">${escape(page.name)}</a></h3>
      ${pages.filter(child => child.parentId === page.id).map(child => `<a href="${child.url}">${escape(child.name)}</a>`).join('')}
    </div>`).join('');
  return source.replace(/(<button class="menu-trigger">)Kütüphane( <span class="caret">[\s\S]*?<div class="mega cols-2 library-menu">)[\s\S]*?(?=<\/div>\s*<\/div>\s*<div class="menu-item">)/,
    (_, start, panel) => start + 'Yayınlarımız' + panel + columns + '\n');
}

export async function copyLibraryFiles(root, dist, visible) {
  const files = new Set(visible.flatMap(item => [item.pdf,item.customCover,item.autoCover]).filter(Boolean));
  if (!files.size) return;
  const target = resolve(dist,'assets/publications');
  await mkdir(target,{recursive:true});
  for (const file of files) await cp(file.length===40 && process.env.UPSD_DATA_DIR ? resolve(process.env.UPSD_DATA_DIR,'media',file) : resolve(root,'content/publication-files',file),resolve(target,file));
}

export function renderPublicationPage(page, {pages,visible}, base) {
  const parent = pages.find(category => category.id === page.parentId);
  const ids = new Set([page.id,...pages.filter(child => child.parentId === page.id).map(child => child.id)]);
  const data = visible.filter(item => ids.has(item.categoryId)).map(({title,info1,info2,pdf,autoCover,customCover}) => ({
    title,info1,info2,pdf,cover:customCover || autoCover
  }));
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(page.title)} | UPSD</title><meta name="description" content="${escape(page.description)}">
<link rel="canonical" href="${base+page.url}"><link rel="stylesheet" href="assets/upsd-publications.css"></head><body>
<!-- global-header -->
<main class="publications" lang="tr" dir="ltr">
  <section class="pub-hero">
    <div class="pub-copy"><nav aria-label="Sayfa yolu"><a href="index.html">Ana Sayfa</a><span>Yayınlarımız</span>${parent ? `<a href="${parent.url}">${escape(parent.name)}</a>` : ''}<span aria-current="page">${escape(page.name)}</span></nav>
    <h1>${escape(page.title)}</h1><p>${escape(page.description)}</p></div>
    <figure><img src="assets/editorial/${page.hero}.webp" srcset="assets/editorial/${page.hero}-700.webp 700w, assets/editorial/${page.hero}.webp 1440w" sizes="(max-width: 700px) 100vw, 48vw" fetchpriority="high" alt=""></figure>
    <svg class="pub-wave" viewBox="0 0 1440 76" preserveAspectRatio="none" aria-hidden="true"><path d="M0 32C160 -25 231 83 399 49S574 4 734 39 942 82 1098 39 1325 17 1440 35V76H0Z" fill="#fff"/><path d="M0 32C160 -25 231 83 399 49S574 4 734 39 942 82 1098 39 1325 17 1440 35" fill="none" stroke="#dbe7f2" stroke-width="3"/></svg>
  </section>
  <section class="pub-catalog" aria-label="Yayın arşivi">
    <label class="pub-search"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg><input type="search" id="publication-search" aria-label="Yayın ismi" placeholder="Yayın ismi ile arama yapınız..."></label>
    <p id="publication-status" role="status">${data.length ? '' : 'Bu arşive henüz yayın eklenmedi.'}</p>
    <ul id="publication-grid" class="pub-grid"></ul><nav id="publication-pages" class="pub-pages" aria-label="Arşiv sayfaları"></nav>
  </section>
  <dialog class="pub-dialog" id="publication-reader" aria-labelledby="publication-title">
    <div class="pub-bar"><h2 id="publication-title"></h2><div class="pub-actions"><a id="publication-download" download>↓ PDF İndir</a><button type="button" id="publication-full" aria-label="Tam ekran" aria-pressed="false">⛶</button><button type="button" id="publication-close" aria-label="Kapat">×</button></div></div>
    <div class="pub-controls"><button type="button" id="publication-out" aria-label="Uzaklaştır">−</button><output id="publication-zoom">100%</output><button type="button" id="publication-in" aria-label="Yakınlaştır">+</button><output id="publication-count" aria-label="Sayfa numarası"></output></div>
    <div id="publication-scroll" class="pub-scroll" tabindex="0"><p id="publication-reader-status" role="status"></p><div id="publication-sheets"></div></div>
  </dialog>
</main>
<script id="publication-data" type="application/json">${JSON.stringify(data).replace(/</g,'\\u003c')}</script>
<script src="assets/upsd-publications.js" type="module"></script>
<!-- global-footer -->
</body></html>`;
}

