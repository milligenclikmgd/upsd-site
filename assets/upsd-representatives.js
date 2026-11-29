const region = document.querySelector('[data-representatives]');
const map = region.querySelector('[data-province-map]');
const info = region.querySelector('#branch-info');
const tooltip = map.querySelector('.map-tooltip');
const search = region.querySelector('#province-search');
const options = region.querySelector('#province-options');
const ns = 'http://www.w3.org/2000/svg';
const contactIcons = {
  Adres: 'M3 10 12 3l9 7v10H3zM9 20v-7h6v7',
  Telefon: 'M8 3H4C2 13 11 22 21 20v-4l-5-2-2 2a13 13 0 0 1-6-6l2-2z',
  'E-posta': 'M3 5h18v14H3zM3 6l9 7 9-7',
  WhatsApp: 'M20 11a8 8 0 0 1-8 8H5l1-4a8 8 0 1 1 14-4zM9 11h6',
  Konum: 'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0zM12 10h.01',
};
const normalize = value => value.trim().toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');

function append(parent, tag, value, href) {
  const item = document.createElement(tag);
  item.textContent = value;
  if (href) item.href = href;
  parent.append(item);
  return item;
}

function draw(tag, parent, attributes) {
  const element = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  parent.append(element);
  return element;
}

async function load(name) {
  const res = await fetch(new URL(name, import.meta.url));
  if (!res.ok) throw new Error(name);
  return res.json();
}

function webURL(value) {
  try {
    const url = new URL(value, location.href);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function showProvince(province, records) {
  info.replaceChildren();
  append(info, 'h3', province.name);
  if (!records.length) {
    append(info, 'p', 'Bu il için yayımlanmış temsilcilik kaydı bulunmuyor.');
    append(info, 'a', 'Bizimle İletişime Geçin', 'iletisim.html');
    return;
  }
  for (const record of records) {
    const card = append(info, 'article', '');
    if (record.photo && webURL(record.photo)) {
      const image = document.createElement('img');
      image.src = webURL(record.photo);
      image.alt = record.photoAlt || record.representativeName || '';
      image.loading = 'lazy';
      card.append(image);
    }
    append(card, 'h4', record.name);
    if (record.representativeName) append(card, 'p', record.representativeName);
    if (record.role) append(card, 'p', record.role);
    const details = append(card, 'dl', '');
    const phone = String(record.phone || '').replace(/[^+0-9]/g, '');
    const whatsapp = String(record.whatsapp || '').replace(/[^0-9]/g, '');
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email || '') ? record.email : '';
    for (const [label, text, href] of [
      ['Adres',record.address], ['Telefon',phone && record.phone, 'tel:' + phone],
      ['E-posta',email, 'mailto:' + email], ['WhatsApp',whatsapp && 'Mesaj gönder', 'https://wa.me/' + whatsapp],
      ['Konum',record.locationURL && webURL(record.locationURL) && 'Yol tarifi', webURL(record.locationURL)],
    ]) {
      if (!text) continue;
      const term = append(details, 'dt', label);
      const icon = draw('svg', term, { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
      draw('path', icon, { d: contactIcons[label] });
      term.prepend(icon);
      const value = append(details, 'dd', href ? '' : text);
      if (href) append(value, 'a', text, href);
    }
  }
}

try {
  const [provinces, records, dots] = await Promise.all([
    load('./upsd-provinces.json'), load('./upsd-representatives-data.json'),
    region.dataset.representatives === 'home' ? load('./upsd-map-dots.json') : [],
  ]);
  const byCode = new Map(provinces.map(province => [province.code, province]));
  const byRecord = new Map();
  for (const record of records) {
    if (!byRecord.has(record.provinceCode)) byRecord.set(record.provinceCode, []);
    byRecord.get(record.provinceCode).push(record);
  }
  const paths = new Map();
  const buttons = [...region.querySelectorAll('[data-province]')];
  let selected;
  const close = () => {
    if (!options) return;
    options.hidden = true;
    search.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
  };
  const select = code => {
    const province = byCode.get(code);
    if (!province) return;
    paths.get(selected)?.setAttribute('aria-pressed', 'false');
    paths.get(code).setAttribute('aria-pressed', 'true');
    selected = code;
    buttons.forEach(button => {
      button.classList.toggle('active', button.dataset.province === code);
      button.setAttribute('aria-pressed', String(button.dataset.province === code));
    });
    if (search) search.value = province.name;
    close();
    showProvince(province, byRecord.get(code) || []);
  };
  const layer = map.querySelector('.province-layer');
  for (const province of provinces) {
    const path = draw('path', layer, {
      d: province.path, tabindex: '0', role: 'button', 'aria-label': province.name, 'aria-pressed': 'false',
      'data-has-office': String(byRecord.has(province.code)),
    });
    paths.set(province.code, path);
    draw('title', path, {}).textContent = province.name;
    path.addEventListener('click', () => select(province.code));
    path.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        select(province.code);
      }
    });
    path.addEventListener('pointermove', event => {
      const box = map.getBoundingClientRect();
      tooltip.textContent = province.name;
      tooltip.style.left = (event.clientX - box.left) + 'px';
      tooltip.style.top = (event.clientY - box.top) + 'px';
      tooltip.classList.add('is-visible');
    });
    path.addEventListener('pointerleave', () => tooltip.classList.remove('is-visible'));
  }
  for (const [x,y,major] of dots) {
    draw('circle', map.querySelector('.city-layer'), {cx:x,cy:y,r:major?5:3.3,class:major?'major':''});
  }
  map.querySelector('[data-map-legend]').textContent = byRecord.size
    ? byRecord.size + ' ilde yayımlanmış temsilcilik'
    : 'Türkiye · 81 il';
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.province));
  if (buttons.length) select(buttons[0].dataset.province);

  if (search) {
    const ordered = [...provinces].sort((a,b) => a.name.localeCompare(b.name,'tr'));
    let active = -1;
    let matches = [];
    const renderOptions = () => {
      active = -1;
      matches = ordered.filter(province => normalize(province.name).includes(normalize(search.value)));
      options.replaceChildren();
      for (const province of matches) {
        const item = append(options,'li',province.name);
        item.id = 'province-option-' + province.code;
        item.setAttribute('role','option');
        item.setAttribute('aria-selected','false');
        item.addEventListener('mousedown', event => event.preventDefault());
        item.addEventListener('click', () => select(province.code));
      }
      if (!matches.length) append(options,'li','Eşleşen il bulunamadı.').setAttribute('role','presentation');
      search.removeAttribute('aria-activedescendant');
      options.hidden = false;
      search.setAttribute('aria-expanded','true');
    };
    search.addEventListener('focus',renderOptions);
    search.addEventListener('click',() => { if (options.hidden) renderOptions(); });
    search.addEventListener('input',renderOptions);
    search.addEventListener('blur',close);
    search.addEventListener('keydown',event => {
      if (event.key === 'Escape') close();
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        if (options.hidden) renderOptions();
        if (!matches.length) return;
        active = Math.min(matches.length-1,Math.max(0,active+(event.key==='ArrowDown'?1:-1)));
        const focused = options.children[active];
        for (const item of options.children) item.setAttribute('aria-selected',String(item===focused));
        search.setAttribute('aria-activedescendant',focused.id);
        focused.scrollIntoView({block:'nearest'});
      }
      if (event.key === 'Enter' && !options.hidden && matches.length) {
        event.preventDefault();
        select(matches[Math.max(0,active)].code);
      }
    });
  }
} catch (error) {
  info.replaceChildren();
  append(info,'p','İl bilgileri şu anda yüklenemedi.');
  append(info,'a','Bizimle İletişime Geçin','iletisim.html');
  console.error(error);
}
