const byId = id => document.getElementById('publication-' + id);
const data = JSON.parse(byId('data').textContent);
const grid = byId('grid');
const search = byId('search');
const pages = byId('pages');
const reader = byId('reader');
const scroll = byId('scroll');
const sheets = byId('sheets');
const status = byId('reader-status');
const files = 'assets/publications/';
const perPage = 12;
const normalize = text => text.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{Mark}/gu,'').replace(/ı/g, 'i');
let selectedPage = 1;
let session;
let opener;

function card(item) {
  const li = document.createElement('li');
  const button = document.createElement('button');
  const cover = document.createElement('span');
  cover.className = 'pub-cover';
  if (item.cover) {
    const image = new Image();
    image.src = files + item.cover;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    cover.append(image);
  } else {
    const fallback = document.createElement('strong');
    fallback.textContent = item.title;
    cover.append(fallback);
  }
  const badge = document.createElement('span');
  badge.textContent = 'PDF';
  badge.className = 'pub-badge';
  cover.append(badge);
  const title = document.createElement('strong');
  title.textContent = item.title;
  button.append(cover,title);
  const metadata = [item.info1,item.info2].filter(value => value?.trim());
  if (metadata.length) {
    const row = document.createElement('span');
    row.className = 'pub-meta';
    for (const value of metadata) {
      const field = document.createElement('span');
      field.textContent = value;
      row.append(field);
    }
    button.append(row);
  }
  button.addEventListener('click', () => open(item,button));
  li.append(button);
  return li;
}

function renderCatalog(moveFocus = false) {
  const query = normalize(search.value.trim());
  const filtered = data.filter(item => normalize(item.title).includes(query));
  const total = Math.ceil(filtered.length / perPage);
  const start = (selectedPage - 1) * perPage;
  grid.replaceChildren(...filtered.slice(start,start+perPage).map(card));
  byId('status').textContent = filtered.length ? '' : query ? 'Bu isimle eşleşen yayın bulunamadı.' : 'Bu arşive henüz yayın eklenmedi.';
  pages.replaceChildren();
  if (total > 1) {
    const add = (text, label, number, disabled = false) => {
      const button = document.createElement('button');
      button.textContent = text;
      button.setAttribute('aria-label',label);
      button.disabled = disabled;
      if (number === selectedPage && !disabled) button.setAttribute('aria-current','page');
      button.addEventListener('click', () => { selectedPage = number; renderCatalog(true); });
      pages.append(button);
    };
    add('‹','Önceki sayfa',selectedPage-1,selectedPage===1);
    for (let number=1;number<=total;number++) add(number,'Sayfa '+number,number);
    add('›','Sonraki sayfa',selectedPage+1,selectedPage===total);
  }
  if (moveFocus) grid.querySelector('button')?.focus();
}
search.addEventListener('input', () => { selectedPage = 1; renderCatalog(); });
renderCatalog();

async function renderSheet(state, element) {
  const width = Math.min(scroll.clientWidth - 28, 920) * state.zoom;
  if (element.rendering || element.renderWidth === width || !state.document) return;
  element.rendering = true;
  try {
    const page = await state.document.getPage(Number(element.dataset.page));
    if (session !== state) return;
    const natural = page.getViewport({scale:1});
    element.style.aspectRatio = natural.width + ' / ' + natural.height;
    const density = Math.min(window.devicePixelRatio || 1, 2, 2600/width, 3200/(width*natural.height/natural.width));
    const viewport = page.getViewport({scale:width*density/natural.width});
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const task = page.render({canvas,viewport});
    element.task = task;
    await task.promise;
    if (session !== state) return;
    element.replaceChildren(canvas);
    element.renderWidth = width;
  } catch {
    if (session === state) element.textContent = 'Bu sayfa görüntülenemedi.';
  } finally {
    element.rendering = false;
    element.task = null;
    if (session === state && state.zoom !== Number(element.dataset.zoom)) {
      element.dataset.zoom = state.zoom;
      void renderSheet(state,element);
    }
  }
}

function setupSheets(state) {
  const fragment = document.createDocumentFragment();
  for (let number=1;number<=state.document.numPages;number++) {
    const element = document.createElement('section');
    element.className = 'pub-sheet';
    element.dataset.page = number;
    element.dataset.zoom = state.zoom;
    element.setAttribute('aria-label','PDF sayfası '+number);
    element.textContent = 'Sayfa '+number;
    fragment.append(element);
  }
  sheets.append(fragment);
  state.observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const element = entry.target;
      if (entry.isIntersecting) {
        state.near.add(element);
        void renderSheet(state,element);
      } else {
        state.near.delete(element);
        if (!element.rendering && element.querySelector('canvas')) {
          element.textContent = 'Sayfa '+element.dataset.page;
          element.renderWidth = 0;
        }
      }
    }
  },{root:scroll,rootMargin:'500px 0px'});
  for (const element of sheets.children) state.observer.observe(element);
  updateCount();
}

async function open(item,button) {
  opener = button;
  const state = {zoom:1, near:new Set()};
  session = state;
  byId('title').textContent = item.title;
  const download = byId('download');
  download.href = files+item.pdf;
  download.download = item.title.replace(/[\\/:*?"<>|]/g,'-')+'.pdf';
  byId('count').textContent = '';
  byId('zoom').textContent = '100%';
  sheets.style.setProperty('--zoom',1);
  status.textContent = 'PDF yükleniyor…';
  reader.showModal();
  byId('close').focus();
  try {
    const pdfjs = await import('./pdfjs/pdf.mjs');
    if (session !== state) return;
    const url = path => new URL('./pdfjs/'+path,import.meta.url).href;
    pdfjs.GlobalWorkerOptions.workerSrc = url('pdf.worker.mjs');
    state.loading = pdfjs.getDocument({
      url:download.href, isEvalSupported:false, enableXfa:false, stopAtErrors:true,
      cMapUrl:url('cmaps/'), cMapPacked:true, standardFontDataUrl:url('standard_fonts/'), wasmUrl:url('wasm/')
    });
    state.document = await state.loading.promise;
    if (session !== state) return;
    status.textContent = '';
    setupSheets(state);
  } catch {
    if (session === state) status.textContent = 'PDF görüntülenemedi. Dosyayı indirmeyi deneyebilirsiniz.';
  }
}

function updateCount() {
  if (!session?.document || !sheets.children.length) return;
  const bounds = scroll.getBoundingClientRect();
  const current = document.elementFromPoint(bounds.left + scroll.clientWidth / 2,bounds.top + Math.min(40,scroll.clientHeight/2))?.closest('.pub-sheet');
  if (current) byId('count').textContent = current.dataset.page + ' / ' + session.document.numPages;
  else if (!byId('count').textContent) byId('count').textContent = '1 / ' + session.document.numPages;
}
scroll.addEventListener('scroll',updateCount,{passive:true});

function resizeSheets() {
  sheets.style.setProperty('--reader-width',Math.min(scroll.clientWidth-28,920)+'px');
  for (const element of session?.near ?? []) void renderSheet(session,element);
}
new ResizeObserver(resizeSheets).observe(scroll);
function zoom(delta) {
  if (!session?.document) return;
  const current = sheets.children[Number.parseInt(byId('count').textContent,10)-1];
  session.zoom = Math.max(.75,Math.min(2.5,session.zoom+delta));
  byId('zoom').textContent = Math.round(session.zoom*100)+'%';
  sheets.style.setProperty('--zoom',session.zoom);
  resizeSheets();
  current?.scrollIntoView({block:'start'});
}
byId('out').addEventListener('click',()=>zoom(-.25));
byId('in').addEventListener('click',()=>zoom(.25));
byId('full').addEventListener('click',event => {
  event.currentTarget.setAttribute('aria-pressed',String(reader.classList.toggle('pub-expanded')));
});
byId('close').addEventListener('click',()=>reader.close());
reader.addEventListener('close',() => {
  const state = session;
  session = null;
  state?.observer?.disconnect();
  void state?.loading?.destroy().catch(()=>{});
  sheets.replaceChildren();
  reader.classList.remove('pub-expanded');
  byId('full').setAttribute('aria-pressed','false');
  opener?.focus({preventScroll:true});
});
