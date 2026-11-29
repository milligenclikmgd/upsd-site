const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const isPublished = record => record?.active === true && record.status === 'published';
function siteURL(value) {
  if (!value) return '';
  let url;
  try { url = new URL(value); } catch { return ''; }
  return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
}

export const representativeMap = `<div class="map turkey-map" data-province-map>
  <svg id="turkey-map" viewBox="0 0 1000 430" role="group" aria-label="Türkiye’nin 81 ili">
    <g class="province-layer"></g><g class="city-layer" aria-hidden="true"></g>
  </svg>
  <div class="map-legend"><i></i> <span data-map-legend>Temsilcilik ağı</span></div>
  <div class="map-tooltip" aria-hidden="true"></div>
</div>`;

function institutionCard(institution) {
  const url = siteURL(institution.website);
  const content = `${institution.logo ? `<img src="${escape(institution.logo)}" alt="${escape(institution.logoAlt || '')}" loading="lazy" decoding="async" width="150" height="62">` : ''}<span>${escape(institution.name)}</span>`;
  return `<li>${url ? `<a class="directory-card" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${content}</a>` : `<div class="directory-card">${content}</div>`}</li>`;
}

export function directoryPages(data, provinces) {
  const provinceByCode = new Map(provinces.map(province => [province.code, province]));
  const institutions = new Map(data.institutions.map(institution => [institution.id, institution]));
  for (const record of data.representatives) {
    if (!provinceByCode.has(record.provinceCode)) throw new Error('Geçersiz il kodu: ' + record.provinceCode);
  }
  for (const record of data.affiliations) {
    if (!institutions.has(record.institutionId) || !['partner', 'sponsor'].includes(record.type) ||
        (record.category && (record.type !== 'sponsor' || !Object.hasOwn(data.sponsorCategories, record.category)))) {
      throw new Error('Geçersiz kurum ilişkisi: ' + record.id);
    }
  }
  return Object.entries(data.pages).map(([type, page]) => {
    const records = data.affiliations
      .filter(record => record.type === type && isPublished(record) && isPublished(institutions.get(record.institutionId)))
      .sort((a,b) => a.order - b.order);
    const partners = [...new Set(records.map(record => record.institutionId))].map(id => institutions.get(id));
    const content = type === 'representatives'
      ? `<div class="directory-finder">
        <label for="province-search">İl adı yazınız veya seçiniz</label>
        <input id="province-search" type="search" autocomplete="off" placeholder="İl adı yazınız veya seçiniz" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="province-options">
        <ul id="province-options" role="listbox" hidden></ul>
      </div>
      <div class="directory-map-layout">${representativeMap}<aside id="branch-info" aria-live="polite">İlleri görüntülemek için haritadan veya arama alanından seçim yapın.</aside></div>`
      : partners.length
        ? `<ul class="directory-card-grid">${partners.map(institutionCard).join('')}</ul>`
        : `<div class="directory-empty"><p>Yayımlanmış ${type === 'sponsor' ? 'sponsor' : 'iş ortağı'} kaydı bulunmuyor.</p><a href="iletisim.html">Bizimle İletişime Geçin</a></div>`;
    return { url: page.url, html: `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(page.title)} | UPSD</title><meta name="description" content="${escape(page.intro)}">
<link rel="stylesheet" href="assets/upsd-organization.css"><link rel="stylesheet" href="assets/upsd-directory.css">
${type === 'representatives' ? '<link rel="stylesheet" href="assets/upsd-province-map.css"><script type="module" src="assets/upsd-representatives.js"></script>' : ''}
</head><body>
<!-- global-header -->
<main class="entry organization-page organization-directory" lang="tr" dir="ltr" ${type === 'representatives' ? 'data-representatives="directory"' : ''}>
  <section class="organization-heading"><p>Organizasyon</p><h1>${escape(page.title)}</h1></section>
  <p class="directory-intro">${escape(page.intro)}</p>
  ${content}
</main>
<!-- global-footer -->
</body></html>` };
  });
}

export function publicRepresentatives(data) {
  return data.representatives.filter(isPublished);
}
