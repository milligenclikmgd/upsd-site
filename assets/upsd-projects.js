const track = document.querySelector('#project-track');

if (track) {
  const gallery = track.closest('.project-gallery');
  const slides = [...track.children];
  const arrows = gallery.querySelector('.project-arrows');
  const [previous,next] = arrows.querySelectorAll('button');
  const dots = gallery.querySelector('.project-dots');
  const dialog = gallery.querySelector('.project-dialog');
  const fullPhoto = dialog.querySelector('img');
  let positions = [];
  let selected = 0;
  let openIndex = 0;
  let opener;

  function sync() {
    selected = positions.reduce((closest, offset, index) =>
      Math.abs(offset - track.scrollLeft) < Math.abs(positions[closest] - track.scrollLeft) ? index : closest, 0);
    previous.disabled = selected === 0;
    next.disabled = selected === positions.length - 1;
    [...dots.children].forEach((button,index) => button.setAttribute('aria-current', String(index === selected)));
  }

  function go(index) {
    const target = positions[Math.max(0, Math.min(positions.length - 1,index))];
    track.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }

  function measure() {
    const max = track.scrollWidth - track.clientWidth;
    const origin = slides[0].offsetLeft;
    positions = [...new Set(slides.map(slide => Math.min(max,slide.offsetLeft-origin)))];
    if (!max) positions = [0];
    arrows.hidden = positions.length < 2;
    const buttons = positions.length > 1 ? positions.map((_,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Galeri konumu ' + (index + 1));
      button.addEventListener('click', () => go(index));
      return button;
    }) : [];
    dots.replaceChildren(...buttons);
    sync();
  }

  function show(index) {
    openIndex = (index + slides.length) % slides.length;
    const slide = slides[openIndex];
    fullPhoto.src = slide.querySelector('a').href;
    fullPhoto.alt = slide.querySelector('img').alt;
    dialog.querySelector('figcaption').textContent = slide.querySelector('figcaption').textContent;
  }

  previous.addEventListener('click', () => go(selected - 1));
  next.addEventListener('click', () => go(selected + 1));
  track.addEventListener('scroll',sync,{passive:true});
  slides.forEach((slide,index) => slide.querySelector('a').addEventListener('click',event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = event.currentTarget;
    show(index);
    dialog.showModal();
  }));
  dialog.querySelector('.project-close').addEventListener('click', () => dialog.close());
  const dialogControls = dialog.querySelector('.project-dialog-controls');
  if (slides.length < 2) dialogControls.remove();
  else for (const button of dialogControls.querySelectorAll('button')) {
    button.addEventListener('click', () => show(openIndex + Number(button.dataset.step)));
  }
  dialog.addEventListener('keydown',event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(openIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('click',event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close',() => opener?.focus());
  new ResizeObserver(measure).observe(track);
  measure();
}
