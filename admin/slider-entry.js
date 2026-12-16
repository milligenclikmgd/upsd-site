import { hostingClient } from './hosting-client.js';
import { createClient } from '@supabase/supabase-js';
import config from '/admin/config.js';
const hero=document.querySelector('#ana > .hero');
const safe=value=>typeof value==='string' && (/^\/(?![\/\\])/.test(value)||/^https?:\/\/[^\s\\]+$/i.test(value));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile=window.matchMedia('(max-width: 700px)');
function link(node,url,slide) {
  if (!safe(url)) return;
  node.href=url;
  if(slide.newTab){node.target='_blank';node.rel='noopener noreferrer';}
}
async function mount() {
  if(!config || !hero)return;
  const client=config.hosting ? hostingClient() : createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data,error}=await client.rpc('upsd_live_slider');
  if(error || !Array.isArray(data) || !data.length)return;
  const keys=[...new Set(data.flatMap(slide=>[slide.desktop,slide.mobile]).filter(Boolean))];
  const signed=await client.storage.from('upsd-media').createSignedUrls(keys,3600);
  if(signed.error)return;
  const files=new Map(signed.data.filter(row=>row.signedUrl).map(row=>[row.path,row.signedUrl]));
  const slides=data.filter(slide=>files.has(slide.desktop));
  if(!slides.length)return;
  const frame=document.createElement('div');
  frame.className='managed-slider-frame';
  frame.setAttribute('aria-label','Ana sayfa slider');
  const content=document.createElement('div');
  const controls=document.createElement('div');
  controls.className='managed-slider-controls';
  let active=0;
  let timer;
  let paused=reduced.matches;
  let focused=false;
  let hovered=false;
  function show(index) {
    active=(index+slides.length)%slides.length;
    const slide=slides[active];
    const path=mobile.matches && slide.mobile && files.has(slide.mobile) ? slide.mobile : slide.desktop;
    const source=files.get(path);
    const media=document.createElement(/\.(mp4|webm)$/i.test(path)?'video':'img');
    if(media.tagName==='VIDEO'){media.autoplay=true;media.muted=true;media.loop=true;media.playsInline=true;media.preload='metadata';media.setAttribute('aria-label',slide.alt||slide.title||'Ana sayfa videosu');media.src=source;}
    else {media.alt=slide.alt||'';media.src=source;}
    const cover=document.createElement(safe(slide.url)?'a':'div');
    cover.className='managed-slider-image';
    link(cover,slide.url,slide);
    if(cover.tagName==='A' && !slide.alt)cover.setAttribute('aria-label',slide.title || 'Slider bağlantısı');
    cover.append(media);
    const description=document.createElement('div');
    description.className='managed-slider-text wrap';
    if(slide.textPosition==='orta')description.style.textAlign='center';
    if(slide.textPosition==='sağ')description.style.textAlign='right';
    if(slide.showText){
      for(const [key,tag] of [['title','h1'],['subtitle','h2'],['description','p']]){
        if(!slide[key])continue;
        const text=document.createElement(tag);text.textContent=slide[key];
        const color=key==='title'?slide.titleColor:slide.descriptionColor;
        if(/^#[0-9a-f]{6}$/i.test(color||''))text.style.color=color;
        description.append(text);
      }
    }
    if(slide.showButtons){
      for(const [label,url] of [[slide.buttonText,slide.buttonUrl],[slide.secondText,slide.secondUrl]]){
        if(!label||!safe(url))continue;
        const a=document.createElement('a');a.className='btn';a.textContent=label;link(a,url,slide);description.append(a);
      }
    }
    content.replaceChildren(cover,description);
    schedule();
  }
  function schedule(){
    clearTimeout(timer);
    if(slides.length>1 && !paused && !focused && !hovered)timer=setTimeout(()=>show(active+1),Math.max(3,Math.min(60,Number(slides[active].seconds)||6))*1000);
  }
  if(slides.length>1){
    for(const [label,move] of [['Önceki',-1],['Sonraki',1]]){
      const btn=document.createElement('button');btn.type='button';btn.textContent=label;
      btn.addEventListener('click',()=>show(active+move));controls.append(btn);
    }
    const toggle=document.createElement('button');toggle.type='button';
    const text=()=>{toggle.textContent=paused?'Oynat':'Duraklat';};
    toggle.addEventListener('click',()=>{paused=!paused;text();schedule();});text();controls.append(toggle);
    frame.addEventListener('focusin',()=>{focused=true;schedule();});
    frame.addEventListener('focusout',event=>{focused=frame.contains(event.relatedTarget);schedule();});
    frame.addEventListener('mouseenter',()=>{hovered=true;schedule();});
    frame.addEventListener('mouseleave',()=>{hovered=false;schedule();});
  }
  frame.append(content,controls);
  show(0);
  hero.classList.add('managed-slider');
  hero.replaceChildren(frame);
  mobile.addEventListener('change',()=>{
    show(active);
  });
}
void mount().catch(()=>{ /* Keep the existing hero when live content is unavailable. */ });

