for (const carousel of document.querySelectorAll('[data-person-carousel]')) {
  const viewport = carousel.querySelector('.board-viewport');
  const track = carousel.querySelector('.board-track');
  const cards = [...carousel.querySelectorAll('.board-card')];
  let index = 0;

  function position(target) {
    index = Math.max(0, Math.min(target, cards.length - 1));
    const card = cards[index];
    const center = card.offsetLeft + card.offsetWidth / 2;
    track.style.transform = `translateX(${viewport.clientWidth / 2 - center}px)`;
    cards.forEach((item, i) => item.classList.toggle('active', i === index));
  }

  cards.forEach((card, i) => card.querySelector('button')?.addEventListener('click', () => position(i)));
  carousel.querySelector('[data-prev]')?.addEventListener('click', () => position(index - 1));
  carousel.querySelector('[data-next]')?.addEventListener('click', () => position(index + 1));
  carousel.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    position(index + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  let start;
  viewport.addEventListener('touchstart', event => {
    const touch = event.touches[0];
    start = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  viewport.addEventListener('touchcancel', () => { start = null; });
  viewport.addEventListener('touchend', event => {
    if (!start) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - start.x;
    const y = touch.clientY - start.y;
    start = null;
    if (Math.abs(x) >= 40 && Math.abs(x) > Math.abs(y)) position(index + (x < 0 ? 1 : -1));
  }, { passive: true });

  new ResizeObserver(() => position(index)).observe(viewport);
  position(0);
}
