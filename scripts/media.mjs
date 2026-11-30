const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const newsUrl = 'haberler-ve-duyurular.html';
const dateFormat = new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'long',year:'numeric',timeZone:'UTC'});
const dateText = date => date ? dateFormat.format(new Date(date)).toLocaleUpperCase('tr') : '';
const order = (a,b) => (a.order ?? 0) - (b.order ?? 0);
const published = items => items.filter(item => item.status === 'published');
const localFile = /^assets\/[a-zA-Z0-9_./-]+$/;
function image(photo, eager = false) {
  return `<img src="${esc(photo.thumbnail || photo.file)}" alt="${esc(photo.alt)}" decoding="async"${eager ? '' : ' loading="lazy"'}>`;
}

export function newsCard(item) {
  const date = dateText(item.date);
  return `<article class="news-card"><a href="${esc(item.url)}">${image(item.cover,item.onHome)}${date ? `<time class="news-date" datetime="${esc(item.date)}" aria-hidden="true">${esc(date.split(' ').join('\n'))}</time>` : ''}
  <small>${date ? `<time datetime="${esc(item.date)}">${date}</time>${item.label ? ' · ':''}` : ''}${esc(item.label)}</small><h3>${esc(item.title)}</h3>${item.summary ? `<p>${esc(item.summary)}</p>` : ''}</a></article>`;
}

function shell(title, intro, url, base, body) {
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | UPSD</title><meta name="description" content="${esc(intro)}"><link rel="canonical" href="${base+url}">
<link rel="stylesheet" href="assets/upsd-media.css"></head><body class="upsd-media-body"><!-- global-header -->
${body}<!-- global-footer --></body></html>`;
}

function headline(title) {
  return `<h1 class="media-title">${esc(title)}</h1>`;
}

function pagination(index, total, url) {
  if (total < 2) return '';
  const link = (number,label) => `<a href="${url(number)}"${number === index ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<nav class="media-pagination" aria-label="Sayfalama">${index > 1 ? link(index-1,'Önceki') : ''}
    ${Array.from({length:total},(_,i)=>link(i+1,i+1)).join('')}${index < total ? link(index+1,'Sonraki') : ''}</nav>`;
}

function listPages({title,slug,items,size,base,tone='',intro='',itemMarkup,gridClass,empty='',after=''}) {
  const count = Math.max(1,Math.ceil(items.length / size));
  const url = page => slug + (page > 1 ? '-sayfa-' + page : '') + '.html';
  return Array.from({length:count},(_,i)=>({
    url:url(i+1),
    html:shell(title,intro,url(i+1),base,`<main class="media-main ${tone}" lang="tr" dir="ltr"><div class="media-wrap">${headline(title)}
    ${intro ? `<p class="media-intro">${esc(intro)}</p>`:''}
    ${items.length ? `<div class="${gridClass}">${items.slice(i*size,(i+1)*size).map(itemMarkup).join('')}</div>` : empty}
    ${pagination(i+1,count,url)}${after}</div></main>`)
  }));
}

function bodyText(body) {
  return body.map(section => typeof section === 'string' ? `<p>${esc(section)}</p>` :
    `<h2>${esc(section.title)}</h2><p>${esc(section.text)}</p>`).join('');
}

function detail(item,base) {
  const press = item.type === 'press';
  const source = typeof item.sourceUrl === 'string' && /^https?:\/\/[^\s]+$/i.test(item.sourceUrl);
  const photos = published(item.gallery ?? []).sort(order);
  return {url:item.url,html:shell(item.title,item.summary,item.url,base,`<main class="media-main" lang="tr" dir="ltr"><article class="media-wrap media-detail">
    <a href="${press ? 'basinda-biz.html' : newsUrl}">${press ? 'Basında Biz' : 'Haberler ve Duyurular'}</a>${headline(item.title)}
    <p class="media-detail-meta">${item.date ? `<time datetime="${esc(item.date)}">${dateText(item.date)}</time>` : ''}${press && item.outlet ? `<span>${esc(item.outlet)}</span>` : ''}</p>
    <figure class="media-cover">${image({...item.cover,thumbnail:undefined},true)}</figure>
    <div class="media-prose">${bodyText(item.body)}</div>
    ${photos.length ? `<section aria-label="Ek fotoğraflar" class="media-detail-gallery" tabindex="0">${photos.map(photo=>`<figure>${image(photo)}<figcaption>${esc(photo.caption)}</figcaption></figure>`).join('')}</section>` : ''}
    ${press && source ? `<a class="media-source" href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Haberi Kaynağında Oku</a>` : ''}
    </article></main>`)};
}

const dialog = `<dialog id="media-lightbox" aria-labelledby="media-caption"><div class="media-lightbox-inner">
<button type="button" data-close aria-label="Kapat">×</button>
<button type="button" data-step="-1" aria-label="Önceki fotoğraf">‹</button>
<figure><img alt=""><figcaption id="media-caption"></figcaption><span data-position aria-live="polite"></span></figure>
<button type="button" data-step="1" aria-label="Sonraki fotoğraf">›</button></div></dialog><script src="assets/upsd-media-gallery.js" defer></script>`;

export function buildMedia(data,base) {
  const items = published(data.contents).sort((a,b)=>String(b.date ?? '').localeCompare(String(a.date ?? '')) || order(a,b));
  const photos = published(data.gallery.photos).sort(order);
  for (const item of items) {
    if (!/^[a-z0-9-]+\.html$/.test(item.url) || !['news','announcement','press'].includes(item.type) ||
        (item.date && (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !Number.isFinite(Date.parse(item.date))))) throw Error('Geçersiz medya kaydı: '+item.id);
  }
  for (const photo of [...photos,...items.flatMap(item=>[item.cover,...published(item.gallery ?? [])])]) {
    if ((!localFile.test(photo.file) && !/^https:\/\/images\.unsplash\.com\/photo-[\w-]+(?:\?[\w=&-]+)?$/.test(photo.file)) || photo.file.includes('..') || (photo.thumbnail && (!localFile.test(photo.thumbnail) || photo.thumbnail.includes('..')))) throw Error('Geçersiz medya görseli.');
  }
  const headlines = items.filter(item=>item.type !== 'press');
  const press = items.filter(item=>item.type === 'press');
  const emptyPress = `<p>Henüz yayımlanmış basın kaydı bulunmuyor.</p><div class="media-press-info"><p>${esc(data.press.intro)}</p>${bodyText(data.press.sections.map(([title,text])=>({title,text})))}</div>`;
  const pages = [
    ...listPages({title:'Haberler ve Duyurular',slug:'haberler-ve-duyurular',items:headlines,size:12,base,tone:'media-news',itemMarkup:newsCard,gridClass:'news-grid',empty:'<p>Henüz yayımlanmış içerik bulunmuyor.</p>'}),
    ...listPages({title:'Basında Biz',slug:'basinda-biz',items:press,size:12,base,tone:'media-news',itemMarkup:newsCard,gridClass:'news-grid',empty:emptyPress}),
    ...listPages({title:data.gallery.title,slug:'galeri',intro:data.gallery.intro,items:photos,size:20,base,gridClass:'media-photos',
      itemMarkup:photo=>`<figure><button type="button" data-photo="${esc(photo.file)}" aria-label="${esc(photo.caption)} fotoğrafını büyüt">${image(photo)}</button><figcaption>${esc(photo.caption)}</figcaption></figure>`,
      empty:'<p>Henüz yayımlanmış fotoğraf bulunmuyor.</p>',after:dialog}),
    ...items.map(item=>detail(item,base))
  ];
  if (new Set(pages.map(page=>page.url)).size !== pages.length) throw Error('Medya sayfalarında tekrarlanan adres.');
  const home = headlines.filter(item=>item.onHome).sort((a,b)=>Number(Boolean(b.featured))-Number(Boolean(a.featured)) || order(a,b)).slice(0,3).map(newsCard).join('');
  return {pages,home};
}
