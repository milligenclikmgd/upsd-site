import provinces from '../assets/upsd-provinces.json';
import { contentEditor, uploadFile } from './content-editor.js';
import { hostingClient } from './hosting-client.js';
import { createClient } from '@supabase/supabase-js';
import config from '/admin/config.js';
const byId = id => document.getElementById(id);
const view = byId('view');
const notice = message => { byId('notice').textContent = message; };
const modules = {
  slider:'Slider Yönetimi', media:'Haberler, Galeri ve Basın', projects:'Projelerimiz',
  activities:'Faaliyetlerimiz', organization:'Organizasyon', directory:'Temsilcilikler ve Kurumlar',
  settings:'Site Ayarları', reports:'Faaliyet Raporları', statistics:'Rakamlarla UPSD', publications:'Yayın Arşivi'
};

function element(tag,text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}
function button(text,action) {
  const node = element('button',text);
  node.type = 'button';
  node.addEventListener('click',async()=>{
    node.disabled = true;
    try { await action(); } catch(error) { notice(error.message); }
    finally { node.disabled = false; }
  });
  return node;
}
function result(response) {
  if (response.error) throw new Error(response.error.message);
  return response.data;
}
let dirty = false;
let staff;
let client;
let request = 0;
window.addEventListener('beforeunload',event=>{
  if (dirty) { event.preventDefault(); event.returnValue = ''; }
});
const leave = () => !dirty || confirm('Kaydedilmemiş değişiklikler bırakılacak. Devam edilsin mi?');
const writable = () => staff.role !== 'viewer';
const publishable = () => ['super','manager'].includes(staff.role) || (staff.role === 'editor' && staff.can_publish);

async function open(key) {
  if (!leave()) return;
  const id = ++request;
  dirty = false;
  notice('İçerik yükleniyor…');
  const row = result(await (config.hosting ? client.document(key) : client.from('upsd_documents').select('draft,revision').eq('module',key).maybeSingle()));
  if (!row && key !== 'slider') throw new Error('Bu modülün başlangıç verisi henüz aktarılmadı.');
  const data = row?.draft ?? [];
  if (id !== request) return;
  notice('');
  view.replaceChildren(element('h1',modules[key]));
  for (const item of byId('modules').querySelectorAll('button')) item.setAttribute('aria-current',String(item.textContent === modules[key]));
  let read;
  if (key === 'slider') read = sliderEditor(data);
  else read = contentEditor(view,key,data,{writable,client,result,provinces,changed:()=>{dirty=true},notice});
  const toolbar = element('div');
  toolbar.className = 'toolbar';
  let revision = row?.revision ?? 0;
  let saving = false;
  const save = async publish => {
    if (saving) return;
    saving = true;
    const scope = view.querySelectorAll('input, textarea, select, button');
    const enabled = [...scope].filter(node=>!node.disabled);
    enabled.forEach(node=>{node.disabled=true;});
    try {
      revision = result(await client.rpc('upsd_save',{p_module:key,p_data:read(),p_revision:revision,p_publish:publish}));
      if (id === request) {
        dirty = false;
        notice(publish ? (key === 'slider' ? 'Slider yayımlandı.' : config.hosting ? 'İçerik sitede yayımlandı.' : 'Yayın verisi kaydedildi. Ziyaretçi sayfası yeni dağıtımda güncellenir.') : 'Taslak kaydedildi.');
      }
    } finally {
      saving = false;
      enabled.forEach(node=>{node.disabled=false;});
    }
  };
  if (writable()) toolbar.append(button('Taslak Olarak Kaydet',()=>save(false)));
  if (publishable()) toolbar.append(button('Kaydet ve Yayımla',()=>save(true)));
  toolbar.append(button('Vazgeç',()=>open(key)));
  view.append(toolbar);
}

const fields = [
  ['name','Yönetim adı'],['title','Ana başlık'],['subtitle','İkinci başlık'],['description','Açıklama'],
  ['titleColor','Başlık rengi','color'],['descriptionColor','Açıklama rengi','color'],['textPosition','Metin konumu (sol / orta / sağ)'],
  ['alt','Görsel alternatif metni'],['url','Görsel bağlantısı'],['buttonText','Buton yazısı'],['buttonUrl','Buton bağlantısı'],
  ['secondText','İkinci buton yazısı'],['secondUrl','İkinci buton bağlantısı'],
  ['start','Başlangıç (Türkiye saati)','datetime-local'],['end','Bitiş (Türkiye saati)','datetime-local'],
  ['seconds','Gösterim süresi (saniye)','number'],['active','Aktif','checkbox'],
  ['showText','Metni göster','checkbox'],['showButtons','Butonları göster','checkbox'],['newTab','Yeni sekmede aç','checkbox']
];
function safeLink(value) {
  return !value || (/^\/(?![\/\\])/.test(value) || /^https?:\/\/[^\s\\]+$/i.test(value));
}
function localDate(value) {
  return value ? new Date(Date.parse(value+'Z')+10800000).toISOString().slice(0,16) : '';
}
function utcDate(value) {
  return value ? new Date(Date.parse(value+'+03:00')).toISOString().slice(0,16) : '';
}
async function mediaFile(file) {
  if (!file || file.size > 10485760) throw Error('Görsel boyutu 10 MB’ı aşamaz.');
  const bytes = new Uint8Array(await file.slice(0,16).arrayBuffer());
  const header = new TextDecoder().decode(bytes);
  const extension = bytes[0]===255 && bytes[1]===216 && bytes[2]===255 ? 'jpg'
    : bytes[0]===137 && header.slice(1,4)==='PNG' ? 'png'
    : header.startsWith('RIFF') && header.slice(8,12)==='WEBP' ? 'webp' : '';
  if (!extension) throw Error('JPEG, PNG veya WebP görseli seçin.');
  const decoded = await createImageBitmap(file);
  decoded.close();
  const name = crypto.randomUUID()+'.'+extension;
  result(await client.storage.from('upsd-media').upload(name,file,{contentType:'image/'+(extension==='jpg'?'jpeg':extension)}));
  return name;
}
async function sliderMediaFile(file) {
  if (!file) throw Error('Bir görsel veya video seçin.');
  const head = new Uint8Array(await file.slice(0,16).arrayBuffer());
  const header = new TextDecoder().decode(head);
  const extension = head[4]===0x66 && header.slice(5,8)==='typ' ? 'mp4'
    : head[0]===0x1a && head[1]===0x45 && head[2]===0xdf && head[3]===0xa3 ? 'webm' : '';
  if (extension) {
    if (file.size > 100*1024*1024) throw Error('Video boyutu 100 MB’ı aşamaz.');
    const type=extension==='mp4'?'video/mp4':'video/webm';
    const name=crypto.randomUUID()+'.'+extension;
    result(await client.storage.from('upsd-media').upload(name,file,{contentType:type}));
    return name;
  }
  return mediaFile(file);
}

function organizationPhotoUpload(textarea, read, requestId) {
  const personLabel = element('label', 'Fotoğrafı yüklenecek kişi');
  const personSelect = element('select');
  personLabel.append(personSelect);
  const photoLabel = element('label', 'Boy fotoğrafı (JPEG, PNG veya WebP)');
  const photoInput = element('input');
  photoInput.type = 'file';
  photoInput.accept = 'image/jpeg,image/png,image/webp';
  photoLabel.append(photoInput);

  function refreshPeople() {
    const selected = personSelect.value;
    let people;
    try { people = read()?.people; }
    catch { people = []; }
    personSelect.replaceChildren(new Option('Kişi seçin', ''));
    for (const person of Array.isArray(people) ? people : []) {
      if (person?.id && !person.sample) personSelect.append(new Option(person.name || person.id, person.id));
    }
    if ([...personSelect.options].some(option => option.value === selected)) personSelect.value = selected;
  }

  textarea.addEventListener('input', refreshPeople);
  refreshPeople();
  view.append(personLabel, photoLabel, button('Fotoğrafı Yükle', async () => {
    const personId = personSelect.value;
    const file = photoInput.files[0];
    if (!personId || !file) throw new Error('Bir kişi ve boy fotoğrafı seçin.');
    const name = await mediaFile(file);
    if (requestId !== request) return;
    const data = read();
    const person = data.people?.find(item => item?.id === personId && !item.sample);
    if (!person) throw new Error('Seçilen kişi kaydı bulunamadı.');
    person.photo = 'assets/organization/uploads/' + name;
    person.alt = person.name;
    textarea.value = JSON.stringify(data, null, 2);
    photoInput.value = '';
    dirty = true;
    notice('Fotoğraf kişi kaydına eklendi. Değişikliği kaydedebilirsiniz.');
  }));
}

function sliderEditor(slides) {
  const list = element('div');
  view.append(element('p','Önerilen ölçüler. Masaüstü 1920 × 800, mobil 1080 × 1350 piksel. Mobil görsel boşsa masaüstü görseli kullanılır.'),list);
  const changed = () => { dirty = true; };
  function render() {
    list.replaceChildren();
    slides.forEach((slide,index)=>{
      const card = element('fieldset');
      card.append(element('legend',(index+1)+'. '+(slide.name || 'Slider')));
      for (const [key,label,type] of fields) {
        const row = element('label',label);
        const input = element('input');
        input.disabled = !writable();
        input.type=type || 'text';
        if (type === 'number') {input.min=3;input.max=60;}
        if (type === 'checkbox') {row.className='check';input.checked=Boolean(slide[key]);}
        else input.value=type==='datetime-local' ? localDate(slide[key]) : slide[key] ?? (type==='color'?'#ffffff':'');
        input.addEventListener('input',()=>{
          slide[key]=type==='checkbox' ? input.checked : type==='datetime-local' ? utcDate(input.value) : input.value;
          changed();
        });
        row.append(input);
        card.append(row);
      }
      for (const [key,label] of [['desktop','Masaüstü görseli veya videosu'],['mobile','Mobil görseli veya videosu']]) {
        const row = element('label',label);
        const currentPath=slide[key] || (key==='mobile'?slide.desktop:'');
        const preview=element(/\.(mp4|webm)$/i.test(currentPath)?'video':'img');
        preview.className='preview';
        if(preview.tagName==='VIDEO'){preview.controls=true;preview.muted=true;preview.playsInline=true;preview.preload='metadata';}
        else preview.alt=label+' önizleme';
        preview.hidden=true;
        async function refresh() {
          const path = slide[key] || (key==='mobile' ? slide.desktop : '');
          preview.hidden = true;
          if (path) {
            preview.src = result(await client.storage.from('upsd-media').createSignedUrl(path,300)).signedUrl;
            preview.hidden = false;
          }
        }
        void refresh().catch(error=>notice(error.message));
        row.append(preview);
        if (writable()) {
          const input=element('input');
          input.type='file';
          input.accept='image/jpeg,image/png,image/webp,video/mp4,video/webm';
          input.addEventListener('change',async()=>{
            if(!input.files.length)return;
            input.disabled=true;
            try {slide[key]=config.hosting ? await uploadFile(client,result,input.files[0]) : await sliderMediaFile(input.files[0]);changed(); render();}
            catch(error){notice('Medya yüklenemedi. '+error.message);}
            finally{input.disabled=false;}
          });
          row.append(input);
          const tools=element('div');
          tools.className='toolbar';
          tools.append(button('Kütüphaneden Seç',async()=>{
            const files=result(await client.storage.from('upsd-media').list('',{limit:100,sortBy:{column:'created_at',order:'desc'}}));
            const picker=element('select');
            picker.append(new Option('Bir medya seçin',''));
            for(const file of files)picker.append(new Option(file.name,file.name));
            picker.addEventListener('change',()=>{if(picker.value){slide[key]=picker.value;changed();render();}});
            tools.append(picker);
          }),button('Görseli Kaldır',()=>{slide[key]='';changed();render();}));
          row.append(tools);
        }
        card.append(row);
      }
      if (writable()) {
        const move = target => {
          if(target===index || target<0 || target>=slides.length)return;
          slides.splice(target,0,slides.splice(index,1)[0]);changed();render();
        };
        const controls=element('div');
        controls.className='toolbar';
        const handle=element('span','↕ Sırala');
        handle.draggable=true;
        handle.addEventListener('dragstart',event=>event.dataTransfer.setData('text/plain',String(index)));
        card.addEventListener('dragover',event=>event.preventDefault());
        card.addEventListener('drop',event=>{
          event.preventDefault();
          const source=event.dataTransfer.getData('text/plain');
          if(!/^\d+$/.test(source)||!slides[Number(source)]||Number(source)===index)return;
          slides.splice(index,0,slides.splice(Number(source),1)[0]);changed();render();
        });
        controls.append(handle,button('Yukarı',()=>move(index-1)),button('Aşağı',()=>move(index+1)),
          button('Kopyala',()=>{slides.splice(index+1,0,{...slide,id:crypto.randomUUID()});changed();render();}),
          button('Sil',()=>{if(confirm('Bu slider silinsin mi?')){slides.splice(index,1);changed();render();}}));
        card.append(controls);
      }
      list.append(card);
    });
    if(writable())list.append(button('Slider Ekle',()=>{slides.push({id:crypto.randomUUID(),active:true,seconds:6});changed();render();}));
  }
  render();
  return ()=>{
    for(const slide of slides) {
      if(!slide.desktop)throw Error('Her slider için bir masaüstü görseli seçin.');
      if(!['url','buttonUrl','secondUrl'].every(key=>safeLink(slide[key])))throw Error('Yalnızca site içi veya HTTP/HTTPS bağlantıları kullanılabilir.');
      if(slide.start && slide.end && slide.start>=slide.end) throw Error('Bitiş, başlangıçtan sonra olmalıdır.');
    }
    return slides;
  };
}

async function mediaLibrary(){
  if(!leave())return;dirty=false;++request;
  view.replaceChildren(element('h1','Medya Kütüphanesi'));
  const upload=element('input');upload.type='file';upload.multiple=true;upload.accept='image/jpeg,image/png,image/webp,video/mp4,video/webm,application/pdf';
  const drop=element('div','Dosyaları buraya sürükleyin veya seçin.');drop.className='record';
  const list=element('div');const search=element('input');search.type='search';search.placeholder='Dosya ara';
  const filter=element('select');for(const [v,t] of [['','Tüm dosyalar'],['image','Görseller'],['video','Videolar'],['pdf','PDF']])filter.add(new Option(t,v));
  let files=[];
  async function refresh(){files=result(await client.storage.from('upsd-media').list());render()}
  function render(){list.replaceChildren();for(const f of files){const kind=/\.pdf$/.test(f.name)?'pdf':/\.(mp4|webm)$/.test(f.name)?'video':'image';if(!f.name.includes(search.value)||filter.value&&filter.value!==kind)continue;
    const row=element('div');row.className='record';row.append(element('strong',f.name),element('small',Math.ceil((f.size||0)/1024)+' KB'));const url='/upsd-api/file/'+encodeURIComponent(f.name);
    if(kind==='image'){const img=element('img');img.src=url;img.className='preview';img.alt='Dosya önizlemesi';row.append(img)}
    const link=element('a','Görüntüle');link.href=url;link.target='_blank';link.rel='noopener';const alt=element('input');alt.placeholder='Alternatif metin';alt.value=f.alt||'';
    row.append(alt,button('Metni kaydet',async()=>{result(await client.fileMeta(f.name,alt.value));notice('Alternatif metin kaydedildi.')}),link,button('Bağlantıyı kopyala',()=>navigator.clipboard.writeText(new URL(url,location.origin).href)),button('Sil',async()=>{if(confirm('Dosya silinsin mi?')){result(await client.deleteFile(f.name));await refresh()}}));list.append(row)
  }if(!list.children.length)list.append(element('p','Dosya bulunamadı.'))}
  async function add(files){for(const f of files){await uploadFile(client,result,f);notice(f.name+' yüklendi.')}await refresh()}
  upload.onchange=()=>void add(upload.files).catch(e=>notice(e.message));
  drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();void add(e.dataTransfer.files).catch(e=>notice(e.message))};
  search.oninput=render;filter.onchange=render;drop.append(upload);view.append(drop,search,filter,list);await refresh();
}
function accountScreen(){
  if(!leave())return;dirty=false;++request;
  view.replaceChildren(element('h1','Hesap ve Güvenlik'));
  const form=element('form');form.className='editor';
  for(const [name,label] of [['current','Mevcut parola'],['next','Yeni parola (en az 12 karakter)']]){const row=element('label',label);const input=element('input');input.name=name;input.type='password';input.autocomplete=name==='current'?'current-password':'new-password';input.required=true;row.append(input);form.append(row)}
  const submit=element('button','Parolayı değiştir');form.append(submit);
  form.onsubmit=async e=>{e.preventDefault();const data=new FormData(form);try{result(await client.password(data.get('current'),data.get('next')));form.reset();await enter();notice('Parola değiştirildi. Yeniden giriş yapın.')}catch(error){notice(error.message)}};
  view.append(form);
}

async function dashboard() {
  ++request;
  view.replaceChildren(element('h1','Kontrol Paneli'),element('p','UPSD içerik yönetimine hoş geldiniz.'));
  for(const item of byId('modules').querySelectorAll('button'))item.setAttribute('aria-current','false');
  const keys=['media','activities','projects','slider','directory','publications','reports'];
  const rows=await Promise.all(keys.map(k=>client.document(k).then(result)));
  const [m,a,p,s,d,pu,r]=rows.map(x=>x?.draft);
  const counts=[['Toplam haber',m?.contents?.length??0],['Yayındaki haber',m?.contents?.filter(x=>x.status==='published').length??0],['Taslaklar',m?.contents?.filter(x=>x.status==='draft').length??0],['Faaliyet',a?.activities?.length??0],['Proje',p?.projects?.length??0],['Aktif slider',s?.filter?.(x=>x.active).length??0],['Temsilcilik',d?.representatives?.length??0],['Yayın ve rapor',(pu?.publications?.length??0)+(r?.length??0)]];
  const grid=element('div');grid.className='dashboard-grid';
  for(const [label,count] of counts){const card=element('article');card.append(element('small',label),element('strong',String(count)));grid.append(card)}
  view.append(grid,element('h2','Hızlı işlemler'));
  const actions=element('div');actions.className='toolbar';
  for(const [label,key] of [['Haber Ekle','media'],['Faaliyet Ekle','activities'],['Proje Ekle','projects'],['Slider Ekle','slider'],['Galeri','media'],['Yayın Ekle','publications']])actions.append(button(label,()=>open(key)));
  view.append(actions,element('h2','Son işlemler'));
  const audit=result(await client.audit());for(const x of audit.slice(0,8))view.append(element('p',new Date(x.happened_at).toLocaleString('tr-TR')+' · '+(modules[x.module]||x.module)+' · '+x.action));
}

async function enter() {
  const {session} = result(await client.auth.getSession());
  if (!session) {
    ++request;
    byId('login').hidden=false;
    byId('modules').hidden=byId('logout').hidden=byId('menu').hidden=true;
    byId('account').textContent='';
    view.replaceChildren();
    return;
  }
  staff=result(await (config.hosting ? client.staff() : client.from('upsd_staff').select('role,modules,can_publish,active').eq('user_id',session.user.id).maybeSingle()));
  if(!staff?.active) {
    await client.auth.signOut();
    await enter();
    throw Error('Bu hesap için etkin panel yetkisi bulunamadı.');
  }
  byId('login').hidden=true;
  byId('logout').hidden=byId('menu').hidden=byId('modules').hidden=false;
  byId('account').textContent=session.user.email;
  const allowed=Object.keys(modules).filter(key=>staff.role==='super'||staff.modules.includes(key));
  byId('modules').replaceChildren(button('Kontrol Paneli',()=>{if(leave()){dirty=false;return dashboard()}}),...allowed.map(key=>button(modules[key],()=>open(key))),button('İşlem Geçmişi',async()=>{
    if(!leave())return;
    ++request;
    dirty=false;
    const entries=result(await (config.hosting ? client.audit() : client.from('upsd_audit').select('module,action,happened_at').order('happened_at',{ascending:false}).limit(30)));
    view.replaceChildren(element('h1','İşlem Geçmişi'),...entries.map(entry=>element('p',new Date(entry.happened_at).toLocaleString('tr-TR')+' · '+(modules[entry.module]??entry.module)+' · '+(entry.action==='published'?'Yayımlandı':'Kaydedildi'))));
  }));
  const nav=byId('modules');
  const groups=[['GENEL',['Kontrol Paneli']],['İÇERİK YÖNETİMİ',['Slider Yönetimi','Haberler, Galeri ve Basın','Projelerimiz','Faaliyetlerimiz']],['KURUMSAL YÖNETİM',['Organizasyon','Temsilcilikler ve Kurumlar','Rakamlarla UPSD']],['DOKÜMAN YÖNETİMİ',['Faaliyet Raporları','Yayın Arşivi','Medya Kütüphanesi']],['SİSTEM',['Site Ayarları','İşlem Geçmişi','Hesap ve Güvenlik']]];
  const existing=[...nav.querySelectorAll('button')];
  existing.push(button('Medya Kütüphanesi',mediaLibrary),button('Site Ayarları',()=>open('settings')),button('Hesap ve Güvenlik',accountScreen));
  nav.replaceChildren();
  for(const [label,names] of groups){const title=element('p',label);title.className='group-label';nav.append(title);for(const name of names){const node=existing.find(x=>x.textContent===name);if(node)nav.append(node)}}
  await dashboard();
}

if(!config)notice('Yönetim panelinin veritabanı bağlantısı henüz yapılandırılmadı.');
else {
  client=config.hosting ? hostingClient() : createClient(config.url,config.key);
  void enter().catch(error=>notice(error.message));
  byId('login').addEventListener('submit',async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const values=new FormData(form);
    const submit=form.querySelector('button');
    submit.disabled=true;
    try {
      result(await client.auth.signInWithPassword(config.hosting ? {username:values.get('email'),password:values.get('password')} : {email:values.get('email'),password:values.get('password')}));
      form.reset();notice('');await enter();
    } catch(error){notice('Giriş tamamlanamadı. '+error.message);}
    finally{submit.disabled=false;}
  });
  byId('logout').addEventListener('click',async()=>{
    if(!leave())return;
    try {result(await client.auth.signOut());dirty=false;notice('Oturum kapatıldı.');await enter();}
    catch(error){notice(error.message);}
  });
  byId('menu').addEventListener('click',()=>{
    const nav=byId('modules');nav.hidden=!nav.hidden;byId('menu').setAttribute('aria-expanded',String(!nav.hidden));
  });
}

