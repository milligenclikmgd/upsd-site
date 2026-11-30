const dialog = document.querySelector('#media-lightbox');
const buttons = Array.from(document.querySelectorAll('.media-photos [data-photo]'));
const image = dialog.querySelector('img');
const caption = document.querySelector('#media-caption');
const position = dialog.querySelector('[data-position]');
let current = 0;
let opener;
let touchStart;

function show(index) {
  current = (index + buttons.length) % buttons.length;
  const button = buttons[current];
  image.src = button.dataset.photo;
  image.alt = button.querySelector('img').alt;
  caption.textContent = button.nextElementSibling.textContent;
  position.textContent = (current + 1) + ' / ' + buttons.length;
}

buttons.forEach((button,index)=>button.addEventListener('click',()=>{
  opener = button;
  show(index);
  dialog.showModal();
}));
dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
for (const button of dialog.querySelectorAll('[data-step]')) {
  button.hidden = buttons.length < 2;
  button.addEventListener('click',()=>show(current+Number(button.dataset.step)));
}
dialog.addEventListener('keydown',event=>{
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    show(current+(event.key === 'ArrowRight' ? 1 : -1));
  }
});
image.addEventListener('touchstart',event=>{touchStart = event.touches.length === 1 ? event.touches[0].clientX : undefined;},{passive:true});
image.addEventListener('touchend',event=>{
  const delta = event.changedTouches[0].clientX - touchStart;
  if (Math.abs(delta) > 50) show(current+(delta < 0 ? 1 : -1));
  touchStart = undefined;
},{passive:true});
dialog.addEventListener('click',event=>{if(event.target === dialog) dialog.close();});
dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
