const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function loadProjects({ projects, photos }) {
  const ids = new Set(projects.map(project => project.id));
  const groups = new Set(['sanat-markalari', 'spor-markalari']);
  if (ids.size !== projects.length || new Set(projects.map(p => p.url)).size !== projects.length ||
      new Set(photos.map(photo => photo.id)).size !== photos.length ||
      photos.some(photo => !ids.has(photo.projectId))) throw new Error('Geçersiz proje veya galeri kimliği.');
  for (const project of projects.filter(project=>project.status==='published')) {
    if (!groups.has(project.menuGroup) || !/^[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(project.url) ||
        !project.name || !project.pageTitle || !project.paragraphs.length) throw new Error('Geçersiz proje kaydı: ' + project.id);
  }
  return projects.filter(project => project.status === 'published')
    .sort((a,b) => a.order - b.order)
    .map(project => ({
      ...project,
      photos: photos.filter(photo => photo.projectId === project.id && photo.status === 'published').sort((a,b) => a.order - b.order),
    }));
}

export function applyProjectMenu(header, projects) {
  const start = header.indexOf('projects-menu">');
  const end = header.indexOf('<div class="menu-item">', start);
  if (start < 0 || end < 0) throw new Error('Projeler menüsü bulunamadı.');
  const panel = header.slice(start,end);
  const updated = panel.replace(/(<h3 class="mega-title"><a href="(sanat-markalari|spor-markalari)\.html">[^<]+<\/a><\/h3>\n)([\s\S]*?)(?=              <span class="mega-image)/g,
    (_, heading, group) => (projects.some(project => project.url === group + '.html') ? heading : heading.replace(/<a[^>]+>([^<]+)<\/a>/, '$1')) + projects.filter(project => project.menuGroup === group && project.url !== group + '.html')
      .map(project => `              <a href="${escape(project.url)}">${escape(project.name)}</a>\n`).join(''));
  return header.slice(0,start) + updated + header.slice(end);
}

export function renderProject(project, base) {
  const children = project.children || [];
  const group = project.menuGroup === 'sanat-markalari' ? 'Sanat Markalarımız' : 'Spor Markalarımız';
  const photo = (item) => `<li><figure><a href="${escape(item.file)}" aria-label="${escape(item.caption)} · Fotoğrafı büyüt"><img src="${escape(item.thumbnail || item.file)}" alt="${escape(item.alt)}" width="700" height="525" loading="lazy" decoding="async"></a><figcaption>${escape(item.caption)}</figcaption></figure></li>`;
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(project.pageTitle)} | UPSD</title>
<meta name="description" content="${escape(project.paragraphs[0])}">
<link rel="canonical" href="${base + escape(project.url)}">
<link rel="stylesheet" href="assets/upsd-projects.css">
<script src="assets/upsd-projects.js" defer></script>
</head><body>
<!-- global-header -->
<main class="entry project-page" lang="tr" dir="ltr">
  <nav class="project-breadcrumb" aria-label="Sayfa yolu"><a href="index.html">Ana Sayfa</a><span>Projeler</span>${project.id === project.menuGroup ? '' : project.groupPublished ? `<a href="${project.menuGroup}.html">${group}</a>` : `<span>${group}</span>`}<span aria-current="page">${escape(project.name)}</span></nav>
  <section class="project-intro${project.logo ? ' project-intro--logo' : ''}" aria-labelledby="project-title">
    ${project.logo ? `<div class="project-logo"><img src="${escape(project.logo)}" alt="${escape(project.name)} logosu" width="360" height="190"></div>` : ''}
    <div class="project-copy"><h1 id="project-title">${escape(project.name)}</h1>
    ${project.paragraphs.map(paragraph => `<p>${escape(paragraph)}</p>`).join('')}
    ${children.length ? `<nav class="project-children" aria-label="Bu gruptaki projeler">${children.map(child => `<a href="${escape(child.url)}">${escape(child.name)}</a>`).join('')}</nav>` : ''}
    </div>
  </section>
  <div class="project-wave" aria-hidden="true"><svg viewBox="0 0 1200 130" preserveAspectRatio="none">${Array.from({length:13},(_,i)=>`<path d="M-30 ${12+i*5} C190 ${-14+i*10},230 ${147-i*3},462 ${76+i*5} S733 ${158-i*2},909 ${108-i*2} S1140 ${67+i*2},1230 ${21+i*6}"/>`).join('')}</svg></div>
  ${project.photos.length ? `<section class="project-gallery" aria-labelledby="project-gallery-title">
    <div class="project-gallery-head"><h2 id="project-gallery-title">Projeden Kareler</h2><div class="project-arrows" hidden><button type="button" data-step="-1" aria-label="Önceki galeri fotoğrafı" aria-controls="project-track">‹</button><button type="button" data-step="1" aria-label="Sonraki galeri fotoğrafı" aria-controls="project-track">›</button></div></div>
    ${project.photos.some(item => item.representative) ? '<p class="project-note">Galeride temsili görseller kullanılmıştır.</p>' : ''}
    <ul id="project-track" tabindex="0" aria-label="Kaydırılabilir proje galerisi">${project.photos.map(photo).join('')}</ul>
    <div class="project-dots" aria-label="Galeri konumu"></div>
    <dialog class="project-dialog" aria-labelledby="project-caption"><button type="button" class="project-close" aria-label="Galeriyi kapat" autofocus>×</button><figure><img alt=""><figcaption id="project-caption"></figcaption></figure><div class="project-dialog-controls"><button type="button" data-step="-1" aria-label="Önceki büyük fotoğraf">‹</button><button type="button" data-step="1" aria-label="Sonraki büyük fotoğraf">›</button></div></dialog>
  </section>` : ''}
</main>
<!-- global-footer -->
</body></html>`;
}

