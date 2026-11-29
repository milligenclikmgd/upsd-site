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

function profileCard({person, title, role}) {
  const focus = [person.focus?.x, person.focus?.y].map(value =>
    Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50);
  return `<li class="organization-card">
    <div class="organization-portrait">${person.photo
      ? `<img src="${escape(person.photo)}" alt="${escape(person.alt || person.name)}" width="560" height="480" loading="lazy" decoding="async" style="object-position:${focus[0]}% ${focus[1]}%">`
      : ''}</div>
    <div class="organization-card-copy">
      <h2>${escape([title || person.title, person.name].filter(Boolean).join(' '))}</h2>
      <p>${escape(role)}</p>
    </div>
  </li>`;
}

export function renderOrganization(team) {
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(team.pageTitle)} | UPSD</title>
<meta name="description" content="${escape('UPSD Organizasyon · ' + team.title)}">
${team.status === 'draft' ? '<meta name="robots" content="noindex">' : ''}
<link rel="stylesheet" href="assets/upsd-organization.css">
</head><body>
<!-- global-header -->
<main class="entry organization-page" lang="tr" dir="ltr" aria-labelledby="organization-title">
  <section class="organization-heading">
    <p>Organizasyon</p>
    <h1 id="organization-title">${escape(team.title)}</h1>
  </section>
  ${team.status === 'draft' ? '<p class="organization-note">Taslak önizleme · Örnek profiller ve temsili portreler kullanılmıştır.</p>' : ''}
  ${team.members.length ? `<ul class="organization-grid">${team.members.map(profileCard).join('')}</ul>`
    : '<p class="organization-note">Yayımlanmış ekip üyesi bulunmuyor.</p>'}
</main>
<!-- global-footer -->
</body></html>`;
}
