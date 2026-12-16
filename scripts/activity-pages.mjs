const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const icons = {
  people: '<circle cx="12" cy="7" r="3"/><path d="M6 20v-2a6 6 0 0 1 12 0v2ZM4 10a2 2 0 1 1 0-4m16 4a2 2 0 1 0 0-4M4 13a3 3 0 0 0-3 3v2h2m17-5a3 3 0 0 1 3 3v2h-2"/>',
  layers: '<path d="m2 8 10-5 10 5-10 5Zm0 4 10 5 10-5M2 16l10 5 10-5"/>',
  link: '<path d="m10 13 4-4m-5 7-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>',
  gallery: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m3 17 5-4 3 2 4-4 6 6"/>',
};
const icon = name => `<svg class="activity-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.layers}</svg>`;

export function loadActivityPages({ activities, features, photos }) {
  const distinct = rows => new Set(rows.map(row => row.id)).size === rows.length;
  const ids = new Set(activities.map(row => row.id));
  if (![activities,features,photos].every(distinct) ||
      new Set(activities.map(row => row.url)).size !== activities.length ||
      [...features,...photos].some(row => !ids.has(row.activityId))) throw new Error('Geçersiz faaliyet ilişkisi veya tekrarlı kayıt.');
  for (const row of activities.filter(row=>row.status==='published')) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(row.url) || !row.name || !row.pageTitle ||
        !row.intro || !row.hero?.file || !row.paragraphs?.length) throw new Error('Eksik faaliyet kaydı: ' + row.id);
  }
  const byOrder = (a,b) => a.order - b.order;
  return activities.filter(row => row.status === 'published').sort(byOrder).map(row => ({
    ...row,
    features: features.filter(feature => feature.activityId === row.id && feature.active).sort(byOrder),
    photos: photos.filter(photo => photo.activityId === row.id && photo.status === 'published').sort(byOrder),
  }));
}

export function applyActivityMenu(header, activities) {
  const pattern = /(<button class="menu-trigger">Faaliyetlerimiz <span class="caret">[^<]+<\/span><\/button>\s*<div class="mega cols-1">\s*<div class="mega-column">\n)[\s\S]*?(?=            <\/div>)/;
  if (!pattern.test(header)) throw new Error('Faaliyetlerimiz menüsü bulunamadı.');
  return header.replace(pattern, (_, start) => start + activities.map(row =>
    `              <a href="${escape(row.url)}">${escape(row.name)}</a>\n`).join(''));
}

function gallery(activity) {
  if (!activity.photos.length) return '';
  const slides = activity.photos.map(photo => `<li><figure><a href="${escape(photo.file)}" aria-label="${escape(photo.caption)} · Fotoğrafı büyüt"><img src="${escape(photo.thumbnail || photo.file)}" width="700" height="440" alt="${escape(photo.alt)}" loading="lazy" decoding="async"></a><figcaption>${escape(photo.caption)}</figcaption></figure></li>`).join('');
  return `<section class="project-gallery activity-gallery" aria-labelledby="activity-gallery-title">
    <div class="project-gallery-head"><h2 id="activity-gallery-title">${icon('gallery')}${escape(activity.galleryTitle)}</h2>
      <div class="project-arrows" hidden><button type="button" data-step="-1" aria-label="Önceki galeri fotoğrafı" aria-controls="project-track">‹</button><button type="button" data-step="1" aria-label="Sonraki galeri fotoğrafı" aria-controls="project-track">›</button></div>
    </div>
    ${activity.photos.some(photo => photo.representative) ? '<p class="project-note">Galeride temsili görseller kullanılmıştır.</p>' : ''}
    <ul id="project-track" tabindex="0" aria-label="Kaydırılabilir faaliyet galerisi">${slides}</ul>
    <div class="project-dots" aria-label="Galeri konumu"></div>
    <dialog class="project-dialog" aria-labelledby="project-caption"><button type="button" class="project-close" aria-label="Galeriyi kapat" autofocus>×</button><figure><img alt=""><figcaption id="project-caption"></figcaption></figure><div class="project-dialog-controls"><button type="button" data-step="-1" aria-label="Önceki büyük fotoğraf">‹</button><button type="button" data-step="1" aria-label="Sonraki büyük fotoğraf">›</button></div></dialog>
  </section>`;
}

export function renderActivity(activity, base) {
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(activity.pageTitle)} | UPSD</title><meta name="description" content="${escape(activity.intro)}">
<link rel="canonical" href="${base + escape(activity.url)}">
<link rel="stylesheet" href="assets/upsd-projects.css"><link rel="stylesheet" href="assets/upsd-activity-pages.css">
<script src="assets/upsd-projects.js" defer></script>
</head><body>
<!-- global-header -->
<main class="entry project-page activity-page" lang="tr" dir="ltr">
  <section class="activity-hero" aria-labelledby="activity-title">
    <figure class="activity-hero-image"><img src="${escape(activity.hero.file)}"${activity.hero.thumbnail ? ` srcset="${escape(activity.hero.thumbnail)} 700w, ${escape(activity.hero.file)} 1440w" sizes="(max-width: 700px) 100vw, 54vw"` : ''} alt="${escape(activity.hero.alt)}" decoding="async" fetchpriority="high">${activity.hero.representative ? '<figcaption>Temsili görsel</figcaption>' : ''}</figure>
    <div class="activity-hero-copy">
      <nav aria-label="Sayfa yolu"><a href="index.html">Ana Sayfa</a><span aria-hidden="true">›</span><span>Faaliyetlerimiz</span><span aria-hidden="true">›</span><span aria-current="page">${escape(activity.pageTitle)}</span></nav>
      <h1 id="activity-title">${escape(activity.pageTitle)}</h1><p>${escape(activity.intro)}</p>
    </div>
  </section>
  <section class="activity-content${activity.features.length ? ' activity-content--split' : ''}" aria-labelledby="activity-description-title">
    <div class="activity-description"><h2 id="activity-description-title">${escape(activity.descriptionTitle)}</h2>
      ${activity.paragraphs.map(text => `<p>${escape(text)}</p>`).join('')}
    </div>
    ${activity.features.length ? `<ul class="activity-highlights" aria-label="Öne çıkan özellikler">${activity.features.map(feature => `<li><span>${icon(feature.icon)}</span>${escape(feature.title)}</li>`).join('')}</ul>` : ''}
  </section>
  ${gallery(activity)}
</main>
<!-- global-footer -->
</body></html>`;
}

