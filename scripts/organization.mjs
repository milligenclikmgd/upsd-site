const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function organizationPages(data) {
  const people = new Map(data.people.map(person => [person.id, person]));
  const teams = new Map(data.teams.map(team => [team.id, team]));
  if (people.size !== data.people.length || teams.size !== data.teams.length ||
      new Set(data.memberships.map(member => member.id)).size !== data.memberships.length) {
    throw new Error('Organizasyon kayıtlarında tekrarlanan ID var.');
  }
  for (const member of data.memberships) {
    if (!teams.has(member.teamId) || !people.has(member.personId)) {
      throw new Error('Geçersiz ekip veya kişi bağlantısı: ' + member.id);
    }
  }
  const urls = new Set();
  for (const team of data.teams) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(team.url) || urls.has(team.url)) {
      throw new Error('Geçersiz veya tekrarlanan organizasyon adresi: ' + team.url);
    }
    urls.add(team.url);
  }
  return data.teams.filter(team => ['draft', 'published'].includes(team.status)).sort((a,b) => a.order - b.order).map(team => {
    const members = data.memberships
      .filter(member => member.teamId === team.id && member.active && people.get(member.personId).active)
      .map(member => ({ ...member, person: people.get(member.personId) }))
      .filter(member => team.status === 'draft' || !member.person.sample)
      .sort((a,b) => a.order - b.order || a.id.localeCompare(b.id));
    return { ...team, members };
  });
}

function profileCard({person, title, role}, index, count) {
  const name = [title || person.title, person.name].filter(Boolean).join(' ');
  const tag = count > 1 ? 'button' : 'div';
  return `<article class="board-card${index === 0 ? ' active' : ''}">
    <${tag} ${count > 1 ? 'type="button"' : 'class="board-card-content"'}>
      <span class="board-name">${escape(name)}</span>
      <span class="board-role">${escape(role)}</span>
      <span class="portrait">${person.photo
        ? `<img src="${escape(person.photo)}" alt="${escape(person.alt || person.name)}" decoding="async">`
        : ''}</span>
    </${tag}>
  </article>`;
}

export function renderOrganization(team) {
  const count = team.members.length;
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(team.pageTitle)} | UPSD</title>
<meta name="description" content="${escape('UPSD Organizasyon · ' + team.title)}">
${team.status === 'draft' ? '<meta name="robots" content="noindex">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;700&family=Poppins:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="assets/upsd-organization.css">
${count ? '<script src="assets/upsd-person-carousel.js" defer></script>' : ''}
</head><body>
<!-- global-header -->
<main class="organization-page board" aria-labelledby="organization-title"${count ? ' data-person-carousel' : ''}>
  <div class="wrap">
    <h1 id="organization-title">${escape(team.title)}</h1>
    ${team.status === 'draft' ? '<p class="board-lead">Taslak önizleme · Örnek profiller ve temsili portreler kullanılmıştır.</p>' : ''}
    ${count ? `<div class="board-viewport"><div class="board-track">${team.members.map((member,i) => profileCard(member,i,count)).join('')}</div></div>`
      : '<p class="board-lead">Yayımlanmış ekip üyesi bulunmuyor.</p>'}
    ${count > 1 ? `<div class="board-nav">
      <button type="button" data-prev aria-label="Önceki üye">‹</button>
      <button type="button" data-next aria-label="Sonraki üye">›</button>
    </div>` : ''}
  </div>
</main>
<!-- global-footer -->
</body></html>`;
}

