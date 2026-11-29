const yearSelect = document.querySelector("#annual-year");
const status = document.querySelector("#annual-status");
const article = document.querySelector("#annual-article");
const title = document.querySelector("#annual-report-title");
const paragraphs = document.querySelector("#annual-paragraphs");
const gallery = document.querySelector("#annual-gallery");
const photosList = document.querySelector("#annual-photos");
const lightbox = document.querySelector("#annual-lightbox");
const largePhoto = document.querySelector("#annual-large-photo");
const photoTitle = document.querySelector("#annual-photo-title");
const position = document.querySelector("#annual-position");
const steps = [...lightbox.querySelectorAll("[data-step]")];
let photos = [];
let current = 0;
let opener;

function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  const photo = photos[current];
  largePhoto.src = photo.src;
  largePhoto.alt = photo.alt || photo.title;
  photoTitle.textContent = photo.title;
  position.textContent = (current + 1) + " / " + photos.length;
  steps.forEach(button => { button.hidden = photos.length < 2; });
}

function createPhoto(photo, index) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", photo.title + " fotoğrafını büyüt");
  const img = new Image();
  img.src = photo.thumbnail || photo.src;
  img.alt = photo.alt || photo.title;
  img.loading = "lazy";
  img.decoding = "async";
  const caption = document.createElement("span");
  caption.textContent = photo.title;
  button.append(img, caption);
  button.addEventListener("click", () => {
    opener = button;
    showPhoto(index);
    lightbox.showModal();
  });
  item.append(button);
  return item;
}

function showReport(report) {
  if (lightbox.open) lightbox.close();
  photos = report.photos;
  title.textContent = report.title || report.year + " Yılı Faaliyet Raporu";
  paragraphs.replaceChildren(...report.paragraphs.map(text => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    return paragraph;
  }));
  status.textContent = report.status === "published" ? "" : "Taslak önizleme · Metin ve fotoğraflar temsili olarak hazırlanmıştır.";
  status.hidden = !status.textContent;
  photosList.replaceChildren(...photos.map(createPhoto));
  gallery.hidden = photos.length === 0;
  article.hidden = false;
}

document.querySelector("#annual-close").addEventListener("click", () => lightbox.close());
for (const button of steps) button.addEventListener("click", () => showPhoto(current + Number(button.dataset.step)));
lightbox.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPhoto(current + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
lightbox.addEventListener("click", event => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener("close", () => opener?.focus());

try {
  const response = await fetch(new URL("./upsd-annual-reports.json", import.meta.url));
  if (!response.ok) throw new Error("Rapor verisi yüklenemedi");
  const reports = new Map((await response.json()).sort((a,b) => b.year - a.year).map(report => [String(report.year), report]));
  if (!reports.size) {
    status.textContent = "Bu arşive henüz faaliyet raporu eklenmedi.";
    yearSelect.options[0].textContent = "Rapor bulunmuyor";
  } else {
    yearSelect.replaceChildren(...[...reports.keys()].map(year => new Option(year, year)));
    yearSelect.disabled = false;
    showReport(reports.get(yearSelect.value));
    yearSelect.addEventListener("change", () => showReport(reports.get(yearSelect.value)));
  }
} catch (error) {
  status.textContent = "Faaliyet raporları şu anda yüklenemiyor.";
  yearSelect.options[0].textContent = "Yıllar yüklenemedi";
  console.error(error);
}
