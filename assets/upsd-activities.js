const gallery = document.querySelector(".activities-gallery-track");
const controls = document.querySelector(".activities-gallery-controls");

if (gallery && controls) {
  const [previous, next] = controls.querySelectorAll("button");
  const sync = () => {
    previous.disabled = gallery.scrollLeft <= 2;
    next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
  };

  controls.hidden = false;
  controls.addEventListener("click", event => {
    const button = event.target.closest("[data-direction]");
    if (!button) return;
    const [first, second] = gallery.children;
    const step = second.offsetLeft - first.offsetLeft;
    gallery.scrollBy({
      left: step * Number(button.dataset.direction),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  });
  gallery.addEventListener("scroll", sync, { passive: true });
  new ResizeObserver(sync).observe(gallery);
  sync();
}
