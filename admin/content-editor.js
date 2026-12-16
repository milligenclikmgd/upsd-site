const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n};
const btn=(text,fn)=>{const n=el('button',text);n.type='button';n.onclick=()=>Promise.resolve().then(fn).catch(e=>alert(e.message));return n};
const slug=s=>String(s).toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fields=s=>s.split('|').map(x=>{const [key,label,type='text']=x.split(':');return {key,label,type}});
const schemas={
 settings:[['','Site Ayarları','name:Kurum adı:req|phone:Telefon|email:E-posta|address:Adres|footer:Footer metni:long|logo:Logo:image|favicon:Favicon:image|seoTitle:SEO başlığı|seoDescription:SEO açıklaması:long|mapUrl:Harita bağlantısı|socialX:X bağlantısı|socialFacebook:Facebook bağlantısı|socialInstagram:Instagram bağlantısı|socialYoutube:YouTube bağlantısı|socialTiktok:TikTok bağlantısı','single']],
 media:[
 ['contents','Haberler ve Duyurular','title:Başlık:req|type:Tür:newsType|label:Kategori|summary:Kısa açıklama:long|body:İçerik:paragraphs|cover:Kapak:cover|date:Yayın tarihi:date|url:URL adresi:url|seoTitle:SEO başlığı|seoDescription:SEO açıklaması:long|onHome:Ana sayfada göster:check|featured:Öne çıkar:check|sourceUrl:Özgün haber / video bağlantısı|status:Durum:status'],
 ['gallery.photos','Fotoğraf Galerisi','caption:Açıklama:req|file:Fotoğraf:image|alt:Alternatif metin|status:Durum:status'],
 ['gallery','Galeri Bilgileri','title:Başlık|intro:Açıklama:long','single'],
 ['press','Basın Bilgileri','intro:Açıklama:long|sections:Bölümler:sections','single']],
 projects:[['projects','Projeler','name:Proje adı:req|pageTitle:Sayfa başlığı|url:URL adresi:url|menuGroup:Kategori:projectGroup|paragraphs:Detaylı içerik:paragraphs|logo:Kapak:image|status:Durum:status'],['photos','Proje Fotoğrafları','projectId:Proje:projectRef|file:Fotoğraf:image|caption:Açıklama:req|alt:Alternatif metin|status:Durum:status']],
 activities:[['activities','Faaliyetler','name:Faaliyet adı:req|pageTitle:Sayfa başlığı|url:URL adresi:url|hero:Kapak:cover|intro:Kısa açıklama:long|descriptionTitle:Açıklama başlığı|paragraphs:Detaylı içerik:paragraphs|status:Durum:status'],['features','Faaliyet Başlıkları','activityId:Faaliyet:activityRef|title:Başlık:req|icon:İkon|active:Aktif:check'],['photos','Faaliyet Fotoğrafları','activityId:Faaliyet:activityRef|file:Fotoğraf:image|caption:Açıklama:req|alt:Alternatif metin|status:Durum:status']],
 organization:[['teams','Organizasyon Birimleri','title:Birlik adı:req|pageTitle:Sayfa başlığı|url:URL adresi:url|status:Durum:status'],['people','Kişiler','name:Ad soyad:req|title:Unvan|photo:Fotoğraf:image|alt:Alternatif metin|bio:Öz geçmiş:long|email:E-posta|phone:Telefon|active:Aktif:check'],['memberships','Görevlendirmeler','teamId:Birim:teamRef|personId:Kişi:personRef|role:Görev:req|title:Unvan|active:Aktif:check']],
 directory:[['representatives','Temsilcilikler','name:Ad:req|provinceCode:İl:provinceRef|district:İlçe|representativeName:Temsilci|photo:Fotoğraf:image|phone:Telefon|email:E-posta|address:Adres|website:Web sitesi|description:Açıklama:long|active:Aktif:check|status:Durum:status'],['institutions','Kurumlar','name:Kurum adı:req|logo:Logo:image|phone:Telefon|email:E-posta|address:Adres|website:Web sitesi|active:Aktif:check|status:Durum:status'],['affiliations','İş Ortakları ve Sponsorlar','institutionId:Kurum:institutionRef|type:Tür:affiliationType|category:Kategori:sponsorRef|active:Aktif:check|status:Durum:status'],['pages','Sayfa Başlıkları','title:Başlık|intro:Açıklama:long','map'],['sponsorCategories','Sponsor Kategorileri','value:Kategori adı:req','map']],
 reports:[['','Faaliyet Raporları','title:Rapor adı:req|year:Yıl:number|period:Dönem|pdf:PDF:pdf|cover:Kapak:image|paragraphs:Açıklama:paragraphs|status:Durum:status','array']],
 publications:[['categories','Yayın Kategorileri','name:Ad:req|title:Başlık|url:URL adresi:url|hero:Görsel teması:hero|description:Açıklama:long|parentId:Üst kategori:categoryRef|status:Durum:status'],['publications','Yayınlar','title:Yayın adı:req|categoryId:Kategori:categoryRef|pdf:PDF:pdf|customCover:Kapak dosyası:pubImage|info1:Bilgi 1|info2:Bilgi 2|status:Durum:status']],
 statistics:[['metrics','Sayaçlar','title:Başlık:req|value:Değer:number|prefix:Ön ek|suffix:Son ek|icon:İkon|description:Açıklama:long|year:Yıl:number|visible:Görünür:check|status:Durum:statStatus','map'],['distribution','Dağılım','title:Başlık:req|value:Değer:number|visible:Görünür:check|status:Durum:statStatus'],['partnerships','İş Birlikleri','title:Başlık:req|value:Değer:number|visible:Görünür:check|status:Durum:statStatus']]
};
export function contentEditor(view,key,data,{writable,client,result,changed,notice,provinces=[]}){
 const defs=schemas[key];if(!defs)throw Error('Modül bulunamadı.');
 let tab=0,editing=null,filter='',state='all',page=0;
 const host=el('div');view.append(host);
 const get=(path)=>path?path.split('.').reduce((a,b)=>a[b],data):data;
 const name=r=>r.title||r.name||r.caption||r.id||'İçerik';
 function draw(){
  host.replaceChildren();
  const tabs=el('div');tabs.className='tabs';
  defs.forEach((d,i)=>{let b=btn(d[1],()=>{tab=i;editing=null;filter='';state='all';page=0;draw()});b.className=i===tab?'selected':'secondary';tabs.append(b)});host.append(tabs);
  const [path,label,spec,mode]=defs[tab], collection=get(path);
  if(editing){form(collection,path,mode,spec,editing);return}
  if(mode==='single'){form(collection,path,mode,spec,{index:null,record:collection});return}
  const bar=el('div');bar.className='toolbar';
  const search=el('input');search.type='search';search.placeholder='İçerik ara…';search.value=filter;
  const select=el('select');[['all','Tüm durumlar'],['published','Yayında'],['draft','Taslak'],['trash','Çöp kutusu']].forEach(([v,t])=>select.add(new Option(t,v)));select.value=state;
  bar.append(search,select);
  if(writable())bar.append(btn('＋ Yeni Ekle',()=>{
   const id=crypto.randomUUID(), record={id,order:Object.values(collection).length*10+10,status:'draft',active:true,visible:true};
   if(key==='media'&&path==='contents')record.type='news';
   editing={index:null,record};draw();
  }));
  host.append(bar);
  const list=el('div');host.append(list);
  function rows(){
   list.replaceChildren();
   let entries=mode==='map'?Object.entries(collection).map(([index,record])=>({index,record:typeof record==='object'&&record!==null?record:{value:record}})):collection.map((record,index)=>({record,index}));
   entries=entries.filter(({record:r,index})=>String(name(r)+' '+index).toLocaleLowerCase('tr').includes(filter.toLocaleLowerCase('tr'))&&(state==='all'||(state==='trash'?r._trash:!r._trash&&r.status===state)));
   const count=entries.length;entries=entries.slice(page*20,page*20+20);
   if(!count)list.append(el('p','Bu filtreye uygun kayıt bulunamadı.'));
   entries.forEach(({index,record:r})=>{
    const card=el('div');card.className='record';
    const title=el('strong',name(r));card.append(title,el('small',r._trash?'Çöp kutusu':r.status==='published'?'Yayında':r.status==='draft'?'Taslak':r.active===false?'Pasif':'Kayıt'));
    const actions=el('div');actions.className='toolbar';
    actions.append(btn(writable()?'Düzenle':'Görüntüle',()=>{editing={index,record:structuredClone(r)};draw()}));
    if(writable()){
     if(mode!=='map')actions.append(btn('Kopyala',()=>{let copy=structuredClone(r);copy.id=crypto.randomUUID();if(copy.url)copy.url=slug(name(r))+'-'+copy.id.slice(0,6)+'.html';copy.status='draft';delete copy._trash;collection.splice(index+1,0,copy);changed();draw()}));
     if(Array.isArray(collection))for(const [step,t] of [[-1,'↑'],[1,'↓']])actions.append(btn(t,()=>{let j=index+step;if(j<0||j>=collection.length)return;[collection[index],collection[j]]=[collection[j],collection[index]];collection.forEach((x,i)=>x.order=i*10);changed();draw()}));
     actions.append(btn(r._trash?'Geri Yükle':'Çöp Kutusu',()=>{if(!r._trash&&!confirm('Bu kayıt çöp kutusuna taşınsın mı?'))return;r._trash=!r._trash;if(r._trash){r.status='draft';r.active=false}if(mode==='map')collection[index]=r;changed();draw()}));
     if(r._trash)actions.append(btn('Kalıcı Sil',()=>{if(!confirm('Bu kayıt kalıcı olarak silinsin mi?'))return;if(mode==='map')delete collection[index];else collection.splice(index,1);changed();draw()}));
    }
    card.append(actions);list.append(card);
   });
   if(count>20){const controls=el('div');controls.className='toolbar';controls.append(btn('Önceki',()=>{page=Math.max(0,page-1);rows()}),el('span',(page+1)+' / '+Math.ceil(count/20)),btn('Sonraki',()=>{page=Math.min(Math.ceil(count/20)-1,page+1);rows()}));list.append(controls)}
  }
  search.oninput=()=>{filter=search.value;page=0;rows()};select.onchange=()=>{state=select.value;page=0;rows()};rows();
 }
 function form(collection,path,mode,spec,item){
  const record=structuredClone(item.record);const box=el('form');box.className='editor';box.addEventListener('input',changed);host.append(box);
  box.append(el('h2',item.index===null?'İçerik Düzenle':name(record)));
  const inputs={};
  for(const {key:k,label,type} of fields(spec)){
   const row=el('label',label+(type==='req'?' *':''));let input;
   const opts={status:[['draft','Taslak'],['published','Yayında']],statStatus:[['sample','Örnek'],['verified','Doğrulandı']],newsType:[['news','Haber'],['announcement','Duyuru'],['press','Basın']],projectGroup:[['sanat-markalari','Sanat Markaları'],['spor-markalari','Spor Markaları']]};
   if(type.endsWith('Ref')){
    const ref={projectRef:'projects',activityRef:'activities',teamRef:'teams',personRef:'people',categoryRef:'categories'}[type];
    opts[type]=[['','Seçin'],...(data[ref]||[]).map(x=>[x.id,name(x)])];
   }
   if(type==='provinceRef')opts[type]=[['','İl seçin'],...provinces.map(x=>[x.code,x.name])];
   if(type==='institutionRef')opts[type]=[['','Kurum seçin'],...data.institutions.map(x=>[x.id,name(x)])];
   if(type==='sponsorRef')opts[type]=[['','Kategori yok'],...Object.entries(data.sponsorCategories)];
   if(type==='affiliationType')opts[type]=[['partner','İş ortağı'],['sponsor','Sponsor']];
   if(type==='hero')opts.hero=['books','theatre','meeting','research'].map(x=>[x,x]);
   if(opts[type]){input=el('select');opts[type].forEach(([v,t])=>input.add(new Option(t,v)))}
   else if(['long','paragraphs','sections'].includes(type)){input=el('textarea');input.rows=type==='long'?3:8}
   else {input=el('input');input.type=type==='check'?'checkbox':type==='number'?'number':type==='date'?'date':'text'}
   if(type==='check')input.checked=record[k]??false;
   else if(type==='cover')input.value=record[k]?.file||'';
   else if(type==='paragraphs')input.value=(record[k]||[]).map(x=>typeof x==='string'?x:JSON.stringify(x)).join('\n\n');
   else if(type==='sections')input.value=(record[k]||[]).map(x=>Array.isArray(x)?x.join(' — '):String(x)).join('\n');
   else input.value=record[k]??(type==='status'?'draft':'');
   input.disabled=!writable();if(type==='req'||type==='cover'||type==='image'&&key==='media')input.required=true;
   inputs[k]={input,type};row.append(input);
   if(type==='paragraphs'&&writable()){
    const tools=el('div');tools.className='toolbar';
    for(const [label,before,after] of [['Yeni paragraf','\n\n',''],['Başlık','\n\n## ',''],['Madde','\n• ','']]){
     tools.append(btn(label,()=>{const start=input.selectionStart,end=input.selectionEnd,selected=input.value.slice(start,end);input.setRangeText(before+selected+after,start,end,'end');input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()}));
    }
    row.prepend(tools);
   }
   if(['image','cover','pdf','pubImage'].includes(type)&&writable()){
    input.readOnly=true;
    const tools=el('div');tools.className='toolbar';
    const upload=el('input');upload.type='file';upload.accept=type==='pdf'?'.pdf,application/pdf':'image/jpeg,image/png,image/webp';
    const choose=btn('Kütüphaneden Seç',async()=>{
     const files=result(await client.storage.from('upsd-media').list());
     const dialog=el('dialog');dialog.append(el('h3','Medya Kütüphanesi'));
     for(const f of files.filter(f=>type==='pdf'?f.name.endsWith('.pdf'):/\.(jpg|png|webp)$/.test(f.name))){
      dialog.append(btn(f.name,()=>{input.value=mediaPath(f.name,type);input.dispatchEvent(new Event('change'));dialog.close();dialog.remove()}));
     }
     dialog.append(btn('Kapat',()=>{dialog.close();dialog.remove()}));document.body.append(dialog);dialog.showModal();
    });
    upload.onchange=async()=>{try{const f=upload.files[0];if(!f)return;const n=await uploadFile(client,result,f);input.value=mediaPath(n,type);input.dispatchEvent(new Event('change'));notice('Dosya yüklendi. Kaydı kaydetmeyi unutmayın.')}catch(e){alert(e.message)}};
    const preview=el('div');
    const show=()=>{preview.replaceChildren();const path=input.value;if(!path)return;
     const src=/^[a-f0-9-]{36}\./.test(path)?'/upsd-api/file/'+path:path.startsWith('assets/cms-media/')?'/upsd-api/file/'+path.split('/').pop():'/'+path;
     if(type==='pdf'){const a=el('a','PDF görüntüle');a.href=src;a.target='_blank';a.rel='noopener';preview.append(a)}
     else if(type==='image'||type==='cover'){const img=el('img');img.src=src;img.className='preview';img.alt='Önizleme';preview.append(img)}
    };
    input.addEventListener('change',show);show();upload.addEventListener('change',()=>setTimeout(show,500));
    tools.append(upload,choose);row.append(tools,preview);
   }
   box.append(row);
  }
  if(item.index===null){
   const primary=inputs.title||inputs.name;
   if(primary)primary.input.addEventListener('input',()=>{if(!record._manualId)record.id=slug(primary.input.value)||record.id});
  }
  if(inputs.url&&item.index===null){const title=inputs.title||inputs.name;if(title)title.input.addEventListener('input',()=>{if(!inputs.url.input.dataset.manual){inputs.url.input.value=slug(title.input.value)+'.html';record.id=slug(title.input.value)||record.id}});inputs.url.input.oninput=()=>inputs.url.input.dataset.manual='1'}
  let gallery=structuredClone(record.gallery||[]);
  if(key==='media'&&path==='contents'){
   const panel=el('div');panel.className='toolbar';panel.style.gridColumn='1/-1';
   const files=el('input');files.type='file';files.multiple=true;files.accept='image/jpeg,image/png,image/webp';files.disabled=!writable();
   const previews=el('div');panel.append(el('strong','Haber galerisi'),files,previews);
   function showGallery(){previews.replaceChildren();gallery.forEach((p,i)=>{const line=el('div',p.alt||p.caption||p.file);line.append(btn('Kaldır',()=>{gallery.splice(i,1);changed();showGallery()}));previews.append(line)})}
   files.onchange=async()=>{try{for(const f of files.files){const n=await uploadFile(client,result,f);gallery.push({file:'assets/cms-media/'+n,alt:f.name,status:'published',order:gallery.length*10})}changed();showGallery()}catch(e){alert(e.message)}};
   showGallery();box.append(panel);
  }
  const controls=el('div');controls.className='toolbar';
  if(writable()){
   const apply=el('button','Kaydı Uygula');apply.type='submit';controls.append(apply);
  }
  if(writable())controls.append(btn('Ön İzle',()=>{
   const dialog=el('dialog');dialog.append(el('h2',inputs.title?.input.value||inputs.name?.input.value||name(record)));
   for(const v of Object.values(inputs))if(['long','paragraphs'].includes(v.type))dialog.append(el('p',v.input.value));
   dialog.append(btn('Kapat',()=>{dialog.close();dialog.remove()}));document.body.append(dialog);dialog.showModal();
  }));
  controls.append(btn('Geri Dön',()=>{editing=null;draw()}));box.append(controls);
  box.onsubmit=e=>{
   e.preventDefault();if(!writable())return;
   for(const [k,{input,type}] of Object.entries(inputs)){
    let v=input.value;
    if(type==='check')v=input.checked;
    else if(type==='number')v=v===''?null:Number(v);
    else if(type==='paragraphs'){
     const original=record[k];const text=(original||[]).map(x=>typeof x==='string'?x:JSON.stringify(x)).join('\n\n');
     v=v===text?original:v.split(/\n\s*\n/).filter(Boolean);
    }else if(type==='sections')v=v.split('\n').filter(Boolean).map(s=>s.split(' — '));
    else if(type==='cover')v=v===(record[k]?.file||'')?record[k]:{file:v,alt:record[k]?.alt||record.title||record.name||''};
    if(type==='url'&&v&&!/^[a-z0-9-]+\.html$/.test(v))return alert('URL yalnızca küçük harf, rakam, tire ve .html içermelidir.');
    record[k]=v;
   }
   if(item.index===null&&!record.id)record.id=slug(name(record))||crypto.randomUUID();
   if(key==='media'&&path==='contents')record.gallery=gallery;
   if(record._trash)delete record._trash;
   if(!record.id&&mode!=='single'&&mode!=='map')record.id=slug(name(record))||crypto.randomUUID();
   if(key==='projects'&&path==='projects'&&!record.pageTitle)record.pageTitle=record.name;
   if(key==='activities'&&path==='activities'&&!record.pageTitle)record.pageTitle=record.name;
   if(key==='organization'&&path==='teams'&&!record.pageTitle)record.pageTitle=record.title;
   if(mode==='single')Object.assign(collection,record);
   else if(mode==='map'){
    if(item.index===null){const id=slug(record.value||record.title)||crypto.randomUUID();collection[id]=spec.startsWith('value:')?record.value:record}
    else collection[item.index]=spec.startsWith('value:')?record.value:record;
   }else if(item.index===null)collection.push(record);else collection[item.index]=record;
   changed();editing=null;draw();notice('Değişiklik hazır. Taslak kaydedin veya yayımlayın.');
  };
 }
 draw();return ()=>data;
}
function mediaPath(name,type){return type==='pdf'||type==='pubImage'?name:'assets/cms-media/'+name}
export async function uploadFile(client,result,file,progress){
 const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm','application/pdf':'pdf'})[file.type]||(/\.pdf$/i.test(file.name)?'pdf':'');
 if(!ext)throw Error('Desteklenmeyen dosya türü.');
 if(file.size>(ext==='pdf'?30:['mp4','webm'].includes(ext)?100:10)*1024*1024)throw Error('Dosya boyutu sınırı aşıldı.');
 const name=crypto.randomUUID()+'.'+ext;
 result(await client.storage.from('upsd-media').upload(name,file));if(progress)progress(100);return name;
}
export {slug};
