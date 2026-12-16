import { buildAdmin, cmsSources, publishedOverrides } from './cms.mjs';
import { buildMedia } from './media.mjs';
import { loadLibrary, applyPublicationMenu, copyLibraryFiles, renderPublicationPage } from './publications.mjs';
import { loadActivityPages, applyActivityMenu, renderActivity } from './activity-pages.mjs';
import { loadProjects, applyProjectMenu, renderProject } from './projects.mjs';
import { directoryPages, publicRepresentatives, representativeMap } from './organization-directory.mjs';
import { organizationPages, renderOrganization } from './organization.mjs';
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = process.env.UPSD_BUILD_DIR ? resolve(process.env.UPSD_BUILD_DIR) : resolve(root, 'dist');
const overrides = await publishedOverrides();
const read = name => overrides.get(cmsSources[name]) ?? readFile(resolve(root, name), 'utf8');
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const base = process.env.UPSD_ORIGIN
  ? new URL('/',process.env.UPSD_ORIGIN).href : 'https://upsd-site.vercel.app/';
const settings=JSON.parse(await read('content/site-settings.json'));
const media = buildMedia(JSON.parse(await read('content/media.json')),base);
const projects = loadProjects(JSON.parse(await read('content/projects.json')));
const activityPages = loadActivityPages(JSON.parse(await read('content/activity-pages.json')));
const library = loadLibrary(JSON.parse(await read('content/publications.json')));
const header = applyPublicationMenu(applyActivityMenu(applyProjectMenu(await read('assets/upsd-shared-header.js'), projects), activityPages), library.pages);
const version = header.match(/upsd-shared-header\.css\?v=(\d+)/)[1];
const menuMarkup = header.slice(header.indexOf('<nav class="header-left"'), header.indexOf('<button class="hamb"'));
const categories = [...menuMarkup.matchAll(/<button class="menu-trigger">([^<]+)<span class="caret">[\s\S]*?<\/span><\/button>([\s\S]*?)(?=<div class="menu-item">|<\/nav>)/g)].map(([, name, panel]) => {
  const pages = [];
  for (const [, column] of panel.matchAll(/<div class="mega-column">([\s\S]*?)<\/div>/g)) {
    const heading = column.match(/<h3 class="mega-title"><a href="([^"]+)">([^<]+)<\/a><\/h3>/);
    if (heading) pages.push({url: heading[1], title: heading[2], children: []});
    for (const [, href, contentUrl, title] of column.replace(/<h3[\s\S]*?<\/h3>/g, '').matchAll(/<a href="([^"]+)"(?: data-content-url="([^"]+)")?>([^<]+)<\/a>/g)) {
      const item = {url: contentUrl ?? href, title, ...(contentUrl ? {href} : {})};
      if (heading) pages.at(-1).children.push(item);
      else pages.push(item);
    }
  }
  return {name: name.trim(), pages};
});
const inventory = categories.flatMap(group => group.pages.flatMap(page => [
  {...page, category: group.name},
  ...(page.children ?? []).map(child => ({...child, category: group.name, parent: page})),
]));
const route = new Map(inventory.map(page => [page.url, page]));
if (!categories.length || !inventory.length) {
  throw new Error('Menü envanteri değişti. Yeni hedefleri ve sayfa içeriklerini doğrulayın.');
}

const photoDescriptions = {
  festival: 'Sahne ışıkları altında izleyici topluluğu', classroom: 'Sınıfta grup çalışması yapan öğrenciler',
  basketball: 'Çembere doğru ilerleyen basketbol topu', team: 'Bir masa etrafında birlikte çalışan ekip', meeting: 'Toplantı masasında görüşen iş birliği ekibi',
  conference: 'Konferans salonunda konuşmayı dinleyen katılımcılar', research: 'Araştırma notlarını değerlendiren çalışma ekibi',
  books: 'Bir çalışma defterine not alan kişi', workshop: 'Bilgisayar başında birlikte öğrenen atölye katılımcıları',
  art: 'Sahne ışıkları altında canlı gösteri',
  'empty-theatre': 'Kırmızı perdeli tiyatro sahnesi ve boş salon',
  'sports-hall': 'Boş kapalı spor salonu',
};

const entries = (await read('content/pages.txt')).trim().split(/\n\s*\n/).map(block => {
  const [settings, intro, ...sections] = block.split('\n');
  const [slug, layout, photo, eyebrow] = settings.split('|');
  const url = slug + '.html';
  const page = route.get(url);
  if (!page || !photoDescriptions[photo] || !intro || sections.length < 3 || sections.some(line => !line.includes('|'))) {
    throw new Error('Eksik sayfa içeriği: ' + url);
  }
  return {...page, layout, photo, eyebrow, intro, sections: sections.map(line => line.split('|'))};
});
const organizations = organizationPages(JSON.parse(await read('content/organization.json')));
const directoryData = JSON.parse(await read('content/organization-directory.json'));
const directories = directoryPages(directoryData, JSON.parse(await read('assets/upsd-provinces.json')));
const organizationUrls = new Set([...organizations, ...directories, ...projects, ...activityPages, ...library.pages, ...media.pages].map(page => page.url));
const existing = (await readdir(root)).filter(name => name.endsWith('.html'));
const entryByURL = new Map(entries.map(entry => [entry.url, entry]));
if (entryByURL.size !== entries.length || existing.some(url => entryByURL.has(url) || organizationUrls.has(url)) || entries.some(page => organizationUrls.has(page.url))) throw new Error('Tekrarlanan sayfa adresi');
for (const url of route.keys()) if (!entryByURL.has(url) && !existing.includes(url) && !organizationUrls.has(url)) throw new Error('Eksik menü adresi: ' + url);

const to = (url, text = route.get(url)?.title) => `<a href="${esc(route.get(url)?.href ?? url)}">${esc(text)}</a>`;
const links = paths => paths.map(url => to(url)).join('');
const footer = `<footer class="upsd-footer"><div class="upsd-footer-inner">
  <div class="upsd-footer-grid">
    <div class="upsd-footer-brand"><a href="index.html" aria-label="UPSD ana sayfa"><img src="${esc(settings.logo || "assets/upsd-yatay-header-trim.png")}" width="280" height="58" loading="lazy" alt="Uluslararası Performans Sanatları ve Spor Derneği"></a></div>
    <div><h4>KURUMSAL</h4>${links(['kurumsal.html','hikayemiz.html','etik-degerler.html','neler-yapabilirsiniz.html','rakamlarla-upsd.html','yonetim-kurulu.html','faaliyet-raporu.html','kurumsal-kimlik.html','sikca-sorulan-sorular.html'])}</div>
    <div><h4>ORGANİZASYON</h4>${links(['onursal-baskanlar.html','mutevelli-heyet.html','yonetim-kurulu.html','bilim-kurulu.html','genel-merkez-ekibi.html','temsilcilikler.html','is-ortaklari.html','sponsorlar.html'])}</div>
    <div><h4>KEŞFEDİN</h4>${to('neler-yapiyoruz.html','Faaliyetlerimiz')}${links(['sanat-markalari.html','spor-markalari.html','ulusal-yayinlar.html','haberler-ve-duyurular.html','galeri.html','basinda-biz.html'])}${to('iletisim.html','İletişim')}
      <h4 class="upsd-footer-subhead">İLETİŞİM</h4><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a><a href="tel:${esc(settings.phone.replace(/[^+\d]/g,''))}">${esc(settings.phone)}</a>${to('iletisim.html',settings.address)}</div>
    <div><h4>YASAL</h4>${to('iletisim.html#bilgi-talepleri','Kişisel Veri ve Bilgi Talepleri')}
      <h4 class="upsd-footer-subhead">HIZLI ERİŞİM</h4>${to('index.html?gonullu=1','Gönüllü Ol')}${to('iletisim.html','Bize Ulaşın')}</div>
  </div>
  <div class="upsd-footer-bottom"><span>${esc(settings.footer)}</span>${to('iletisim.html#bilgi-talepleri','Kişisel Veri ve Bilgi Talepleri')}</div>
</div></footer>`;

function applyLayout(html) {
  if (!/<body\b[^>]*>/i.test(html) || !/<\/body>/i.test(html)) throw new Error('HTML sayfasının body alanı eksik');
  if (!html.includes('<!-- global-header -->')) html = html.replace(/<body\b[^>]*>/i, '$&<!-- global-header -->');
  if (!html.includes('<!-- global-footer -->')) html = html.replace('</body>', '<!-- global-footer --></body>');
  html=html.replace('</head>','<link rel="icon" type="image/png" sizes="128x128" href="'+esc(settings.favicon || 'assets/upsd-favicon.png')+'"><link rel="apple-touch-icon" href="assets/upsd-favicon.png"></head>');
  if(settings.seoTitle)html=html.replace(/<title>[^<]*<\/title>/,'<title>'+esc(settings.seoTitle)+'</title>');
  if(settings.seoDescription)html=html.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(settings.seoDescription)+'">');
  return html.replace('<!-- global-header -->', '<upsd-site-header></upsd-site-header>')
    .replace('<!-- global-footer -->', footer)
    .replace('</head>', `<link rel="stylesheet" href="assets/upsd-shared-header.css?v=${version}">
<link rel="stylesheet" href="assets/upsd-shared-footer.css?v=${version}">
<script src="assets/upsd-shared-header.js?v=${version}" defer></script>
</head>`);
}

const picture = (name, eager = false) => `<img src="assets/editorial/${name}.webp" srcset="assets/editorial/${name}-700.webp 700w, assets/editorial/${name}.webp 1440w" sizes="(max-width: 740px) 100vw, 55vw" alt="${esc(photoDescriptions[name])}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
const figure = (name, eager = false) => `<figure>${picture(name,eager)}<figcaption>Temsili görsel</figcaption></figure>`;
const textBlock = ([heading, body], index) => `<article><span class="entry-ordinal" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><h2>${esc(heading)}</h2><p>${esc(body)}</p></article>`;
const contextual = {
  'yonetim-kurulu.html': ['kurumsal.html#yonetim', 'Mevcut yönetim profillerini inceleyin'],
  'temsilcilikler.html': ['index.html#subeler', 'Şehir haritasını açın'],
  'hikayemiz.html': ['kurumsal.html#hikayemiz', 'Kurumsal zaman çizelgesini inceleyin'],
  'etik-degerler.html': ['kurumsal.html#etik-degerler','Kurumsal etik beyanını inceleyin'],
  'kurumsal-kimlik.html': ['assets/upsd-yatay-header-trim.png','UPSD yatay logosunu görüntüleyin'],
  'rakamlarla-upsd.html': ['index.html#sayilar', 'Ana sayfadaki gösterge panosunu açın'],
};
const titleFor = page => page.parent && page.category === 'Kütüphane' ? `${page.title} · ${page.parent.title}` : page.title;

function render(page) {
  const title = titleFor(page);
  const siblings = inventory.filter(other => other.url !== page.url && (page.parent ? other.parent?.url === page.parent.url : other.category === page.category));
  const related = page.children ?? (page.parent ? [page.parent, ...siblings] : siblings).slice(0, 4);
  const breadcrumb = `<nav class="entry-breadcrumb" aria-label="Sayfa yolu">${to('index.html','Ana Sayfa')}<span>${esc(page.category)}</span>${page.parent ? to(page.parent.url,page.parent.title) : ''}<span aria-current="page">${esc(page.title)}</span></nav>`;
  const hero = `<header class="entry-hero"><div class="entry-copy"><p class="entry-kicker">${esc(page.eyebrow)}</p><h1>${esc(title)}</h1><p class="entry-lead">${esc(page.intro)}</p></div>${figure(page.photo,true)}</header>`;
  let body = `<section class="entry-body">${page.sections.map(textBlock).join('')}</section>`;
  if (page.layout === 'faq') {
    body = `<section class="entry-faq"><h2>Katılım hakkında</h2>${page.sections.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
  }
  if (page.layout === 'gallery') {
    body = `<section class="entry-gallery">${page.sections.map(([heading,text],i)=>`<article>${figure(['empty-theatre','basketball','classroom'][i])}<h2>${esc(heading)}</h2><p>${esc(text)}</p></article>`).join('')}</section>`;
  }
  if (page.layout === 'identity') {
    body = `<div class="brand-kit"><img src="assets/upsd-yatay-header-trim.png" alt="UPSD yatay logosu" width="360" height="80"><div><span style="--swatch:#0057b8">#0057B8</span><span style="--swatch:#071e3b">#071E3B</span></div></div>`+body;
  }
  if (page.layout === 'metrics') {
    body = `<div class="entry-metrics"><div><b>${categories.length}</b><span>Menü kategorisi</span></div><div><b>${inventory.length}</b><span>Alt menü sayfası</span></div><div><b>3</b><span>Temel çalışma alanı</span></div></div>`+body;
  }
  const relatedSection = related.length ? `<section class="entry-related"><h2>${page.children ? 'Bu başlıktaki sayfalar' : 'İlgili sayfalar'}</h2><div>${related.map(item=>to(item.url,item.title)).join('')}</div></section>` : '';
  const next = contextual[page.url];
  const contact = page.layout === 'press' ? 'Medya talebi iletin' : 'UPSD ile iletişime geçin';
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | UPSD</title><meta name="description" content="${esc(page.intro)}">
<link rel="canonical" href="${base+page.url}"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="assets/upsd-editorial.css"></head><body>
<!-- global-header -->
<main lang="tr" dir="ltr" class="entry entry--${page.layout}">${breadcrumb}${hero}${body}${relatedSection}
<div class="entry-actions">${next ? to(...next) : ''}${to('iletisim.html',contact)}</div></main>
<!-- global-footer -->
</body></html>`;
}

const descriptions = {
  'index.html': 'Uluslararası Performans Sanatları ve Spor Derneği. UPSD’nin sanat, spor, eğitim ve gençlik çalışmalarını keşfedin.',
  'kurumsal.html': 'UPSD’nin kuruluş öyküsü, kurumsal yaklaşımı ve yönetim yapısı hakkında bilgi edinin.',
  'iletisim.html': 'UPSD ile program, gönüllülük, basın ve kurumsal iş birliği konularında iletişime geçin.',
  'neler-yapabilirsiniz.html': 'Sanat, spor ve eğitim alanlarında deneyiminizle UPSD çalışmalarına nasıl katkı sağlayabileceğinizi keşfedin.',
};

await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
await cp(resolve(root,'assets'),resolve(dist,'assets'),{recursive:true});
await cp(resolve(root,'assets/upsd-favicon.ico'),resolve(dist,'favicon.ico'));
// Only copy uploaded files actually referenced by published site content.
const uploadedNames=new Set();
function collectUploads(value){
  if(!value||typeof value!=='object')return;
  if(value._trash || value.status==='draft' || value.active===false || value.visible===false)return;
  for(const v of Object.values(value)){
    if(typeof v==='string'){
      const match=/^assets\/(?:cms-media|organization\/uploads)\/([a-f0-9-]{36}\.(?:jpg|png|webp|mp4|webm|pdf))$/.exec(v);
      if(match)uploadedNames.add(match[1]);
    }else collectUploads(v);
  }
}
for(const value of overrides.values())collectUploads(JSON.parse(value));
if(process.env.UPSD_DATA_DIR&&uploadedNames.size){
  const target=resolve(dist,'assets/cms-media');await mkdir(target,{recursive:true});
  for(const name of uploadedNames)await cp(resolve(process.env.UPSD_DATA_DIR,'media',name),resolve(target,name));
}
const sourceFile=async file=>file.startsWith('assets/cms-media/') ? resolve(dist,file) : resolve(root,file);

await writeFile(resolve(dist,'assets/upsd-shared-header.js'), header);
for (const name of ['assets/upsd-annual-reports.json','assets/upsd-statistics.json']) {
  if (overrides.has(cmsSources[name])) await writeFile(resolve(dist,name),name==='assets/upsd-annual-reports.json' ? JSON.stringify(JSON.parse(await read(name)).filter(r=>r.status==='published')) : await read(name));
}
await buildAdmin(root,dist);
for (const url of existing) {
  let html = (await read(url)).replace('<!-- upsd-province-map -->', representativeMap).replace('<!-- upsd-home-news -->', media.home);
  if(url==='iletisim.html')html=html.replaceAll('info@upsd.org.tr',esc(settings.email)).replaceAll('0850 303 89 57',esc(settings.phone)).replaceAll('08503038957',settings.phone.replace(/[^\d]/g,'')).replaceAll('Çankaya / Ankara',esc(settings.address));
  if (url === 'index.html') html = html.replace('</head>','<link rel="stylesheet" href="assets/upsd-managed-slider.css"><script type="module" src="assets/upsd-managed-slider.js"></script></head>');
  if (!html.includes('<meta name="description"') && descriptions[url]) {
    html = html.replace('</head>', `<meta name="description" content="${esc(descriptions[url])}"></head>`);
  }
  if (!html.includes('rel="canonical"')) html = html.replace('</head>',`<link rel="canonical" href="${base+(url==='index.html'?'':url)}"></head>`);
  await writeFile(resolve(dist,url), applyLayout(html));
}
for (const page of entries) {
  await stat(resolve(root,`assets/editorial/${page.photo}.webp`));
  await stat(resolve(root,`assets/editorial/${page.photo}-700.webp`));
  await writeFile(resolve(dist,page.url), applyLayout(render(page)));
}
const uploadedPortraits = 'assets/organization/uploads/';
const copiedPortraits = new Set();
for (const team of organizations) {
  for (const {person} of team.members) {
    const photo = person.photo;
    if (!photo || /^https?:\/\//.test(photo)) continue;
    if (!photo.startsWith(uploadedPortraits)) {
      await stat(resolve(root, photo));
      continue;
    }
    const name = photo.slice(uploadedPortraits.length);
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name) || process.env.UPSD_HOSTING !== '1' || !process.env.UPSD_DATA_DIR) {
      throw new Error('Geçersiz kişi fotoğrafı: ' + photo);
    }
    if (team.status === 'published' && !copiedPortraits.has(name)) {
      await mkdir(resolve(dist, uploadedPortraits), {recursive:true});
      await cp(resolve(process.env.UPSD_DATA_DIR, 'media', name), resolve(dist, photo));
      copiedPortraits.add(name);
    }
  }
  const visibleTeam = team.status === 'draft' ? {...team, members:team.members.map(member =>
    member.person.photo?.startsWith(uploadedPortraits)
      ? {...member, person:{...member.person, photo:''}}
      : member)} : team;
  await writeFile(resolve(dist,team.url), applyLayout(renderOrganization(visibleTeam)));
}
for (const page of directories) {
  await writeFile(resolve(dist,page.url), applyLayout(page.html.replace('</head>', `<link rel="canonical" href="${base+page.url}"></head>`)));
}
await writeFile(resolve(dist,'assets/upsd-representatives-data.json'), JSON.stringify(publicRepresentatives(directoryData)));
for (const project of projects) {
  for (const file of [project.logo, ...project.photos.flatMap(photo => [photo.file, photo.thumbnail])].filter(Boolean)) await stat(await sourceFile(file));
  const children = projects.filter(child => child.menuGroup === project.id && child.id !== project.id);
  await writeFile(resolve(dist,project.url), applyLayout(renderProject({...project,children,groupPublished:projects.some(page => page.url === project.menuGroup + '.html')},base)));
}
for (const activity of activityPages) {
  for (const image of [activity.hero, ...activity.photos]) {
    await stat(await sourceFile(image.file));
    if (image.thumbnail) await stat(await sourceFile(image.thumbnail));
  }
  await writeFile(resolve(dist,activity.url), applyLayout(renderActivity(activity,base)));
}
await copyLibraryFiles(root, dist, library.visible);
const pdfRuntime = resolve(root,'node_modules/pdfjs-dist');
const pdfTarget = resolve(dist,'assets/pdfjs');
await mkdir(pdfTarget,{recursive:true});
for (const name of ['pdf.mjs','pdf.worker.mjs']) await cp(resolve(pdfRuntime,'legacy/build',name),resolve(pdfTarget,name));
for (const name of ['LICENSE','cmaps','standard_fonts','wasm']) await cp(resolve(pdfRuntime,name),resolve(pdfTarget,name),{recursive:true});
for (const page of library.pages) {
  await stat(resolve(root,'assets/editorial',page.hero + '.webp'));
  await writeFile(resolve(dist,page.url),applyLayout(renderPublicationPage(page,library,base)));
}
for (const page of media.pages) await writeFile(resolve(dist,page.url),applyLayout(page.html));
const organizationDrafts = new Set(organizations.filter(team => team.status === 'draft').map(team => team.url));
const allUrls = [...new Set([...existing,...route.keys(),...organizationUrls])].filter(url => !organizationDrafts.has(url));
await writeFile(resolve(dist,'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${allUrls.map(url=>`<url><loc>${base+(url==='index.html'?'':url)}</loc></url>`).join('')}</urlset>\n`);
await writeFile(resolve(dist,'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
await writeFile(resolve(dist,'menu-inventory.json'), JSON.stringify(categories,null,2)+'\n');
console.log(`${categories.length} ana kategori · ${inventory.length} alt menü · ${entries.length} yeni sayfa · ${existing.length} mevcut sayfa`);

