const report = document.querySelector(".report");
const num = new Intl.NumberFormat("tr-TR");
const format = (value, suffix = "") => num.format(value) + suffix;
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const icon = name => `<svg class="report-icon" aria-hidden="true" viewBox="0 0 32 32"><use href="#report-${esc(name)}"></use></svg>`;
const isNumber = value => Number.isFinite(value) && value >= 0;
const verified = item => item.status === "verified" && Boolean(item.source?.trim()) && Boolean(item.updatedAt?.trim());
const supported = item => item.visible !== false && isNumber(item.value) && (verified(item) || item.status === "sample");
const latest = records => {
  const eligible = records.filter(supported);
  const confirmed = eligible.filter(verified);
  return confirmed.length ? confirmed : eligible;
};
const note = records => records.some(item => item.status === "sample") ? "Taslak önizleme · Örnek veri" : "";
const missing = "Veri bekleniyor";
const get = selector => report.querySelector(selector);

function metricMarkup(metric) {
  const range = [metric.year, metric.source, metric.updatedAt].filter(Boolean).join(" · ");
  const value = supported(metric)
    ? `<strong class="report-number" data-count="${metric.value}" data-suffix="${esc(metric.suffix)}">${format(metric.value, metric.suffix)}</strong>`
    : `<strong class="report-number" aria-label="${missing}">—</strong>`;
  const tag = !supported(metric) ? missing : metric.status === "sample" ? "Örnek veri" : range;
  return `<li title="${esc([metric.description, range].filter(Boolean).join(" · "))}">
    ${icon(metric.icon)}
    <div>${value}<span class="report-metric-title">${esc(metric.title)}</span>
    ${tag ? `<small>${esc(tag)}</small>` : ""}</div>
  </li>`;
}

function renderDistribution(records) {
  const container = get("#report-distribution");
  const total = records.reduce((sum, row) => sum + row.value, 0);
  if (!total) {
    container.textContent = "Etkinlik dağılımı için veri bekleniyor.";
    return;
  }
  let start = 0;
  const circles = records.map((row, i) => {
    const length = row.value / total * 100;
    const arc = `<circle class="report-arc report-color-${i % 5}" cx="110" cy="110" r="94" pathLength="100" stroke-dasharray="${length} ${100-length}" stroke-dashoffset="${-start}"><title>${esc(row.title)}: ${format(row.value)}</title></circle>`;
    start += length;
    return arc;
  }).join("");
  container.innerHTML = `<div class="report-donut">
    <svg viewBox="0 0 220 220" role="img" aria-label="${format(total)} etkinliğin alanlara göre dağılımı">${circles}</svg>
    <div><span>Toplam</span><strong class="report-number" data-count="${total}">${format(total)}</strong><span>Etkinlik</span></div>
  </div>
  <div class="report-legend"><ul>${records.map((row,i)=>`<li><i class="report-color-${i%5}"></i><strong>${format(row.value)}</strong><span>${esc(row.title)}</span></li>`).join("")}</ul>
  <small>${esc(note(records))}</small></div>`;
}

function renderHistory(metrics, history) {
  const controls = get("#report-series-controls");
  const container = get("#report-history");
  const keys = Object.keys(history).filter(key => metrics[key]?.visible !== false && metrics[key]);
  const draw = key => {
    const series = history[key];
    const points = latest(series.points.filter(point => Number.isInteger(point.year))).sort((a,b) => a.year - b.year);
    for (const button of controls.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset.series === key));
    if (!points.length) {
      container.textContent = "Bu gösterge için yıllık seri bekleniyor.";
      return;
    }
    const max = Math.max(1, ...points.map(p => p.value));
    const step = 700 / Math.max(1, points.length);
    const xy = points.map((p,i) => [50 + step * (i+.5), 210 - 158*p.value/max]);
    const marks = points.map((p,i) => {
      const [x,y] = xy[i];
      const width = Math.min(72,step*.55);
      const shape = series.type === "bar"
        ? `<rect x="${x-width/2}" y="${y}" width="${width}" height="${210-y}" rx="5"/>`
        : `<circle cx="${x}" cy="${y}" r="6"/>`;
      const label = `${p.year} · ${format(p.value)}`;
      return `<g class="report-chart-point" tabindex="0" role="img" aria-label="${label}" data-label="${label}">
        <title>${label}</title><rect class="report-chart-hit" x="${x-step/2}" y="24" width="${step}" height="186"/>
        ${shape}<text class="report-chart-value" x="${x}" y="${y-13}" text-anchor="middle">${format(p.value)}</text>
      </g><text class="report-chart-year" x="${x}" y="238" text-anchor="middle">${p.year}</text>`;
    }).join("");
    container.innerHTML = `<div class="report-chart-caption"><span>${esc(note(points))}</span><output>${esc(metrics[key].title)}</output></div>
      <svg viewBox="0 0 800 254" aria-label="${esc(metrics[key].title)}">
        ${[52,105,157,210].map(y=>`<path class="report-chart-guide" d="M50 ${y}H750"/>`).join("")}
        ${series.type !== "bar" ? `<polyline class="report-chart-line" points="${xy.map(pair=>pair.join(",")).join(" ")}"/>` : ""}
        ${marks}
      </svg>`;
    const output = container.querySelector("output");
    for (const mark of container.querySelectorAll(".report-chart-point")) {
      const update = () => { output.value = mark.dataset.label; };
      mark.addEventListener("pointerenter", update);
      mark.addEventListener("focus", update);
    }
  };
  controls.innerHTML = keys.map(key => `<button type="button" data-series="${esc(key)}">${esc(metrics[key].title)}</button>`).join("");
  controls.addEventListener("click", event => {
    const button = event.target.closest("[data-series]");
    if (button) draw(button.dataset.series);
  });
  if (keys.length) draw(keys[0]);
  else container.textContent = "Yıllık seri bekleniyor.";
}

function renderNetwork(records) {
  const links = get("#report-map-links");
  for (const country of records) {
    const x = (country.longitude + 180) * 2;
    const y = 180 - country.latitude * 2;
    links.insertAdjacentHTML("beforeend", `<path class="report-map-route" d="M430 98 Q${(x+430)/2} ${Math.min(98,y)-32} ${x} ${y}"/>
      <circle class="report-map-pin" cx="${x}" cy="${y}" r="5"><title>${esc(country.name)} · ${esc(country.source)}</title></circle>`);
  }
  get("#report-map-desc").textContent = records.length
    ? "Türkiye’den doğrulanmış iş birliği ülkelerine uzanan bağlantılar: " + records.map(row=>row.name).join(", ")
    : "Türkiye UPSD ağının başlangıç noktasıdır. Doğrulanmış ülke kayıtları eklenmedikçe bağlantılar gösterilmez.";
  get("#report-network-note").textContent = records.length
    ? records.map(row=>row.name).join(" · ")
    : "Doğrulanmış ülke kayıtları bekleniyor.";
}

function animateCounts() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const end = Number(target.dataset.count);
      const suffix = target.dataset.suffix || "";
      const start = performance.now();
      target.setAttribute("aria-label", format(end, suffix));
      const frame = now => {
        const progress = Math.min(1, (now-start)/820);
        target.textContent = format(Math.round(end*(1-(1-progress)**3)), suffix);
        if (progress < 1) requestAnimationFrame(frame);
      };
      target.textContent = format(0,suffix);
      requestAnimationFrame(frame);
    }
  }, { threshold: .25 });
  report.querySelectorAll("[data-count]").forEach(node => observer.observe(node));
}

try {
  const response = await fetch(new URL("./upsd-statistics.json", import.meta.url));
  if (!response.ok) throw new Error("İstatistik verisi yüklenemedi");
  const { metrics, groups, history, distribution, partnerships } = await response.json();
  const records = latest(distribution);
  const countries = [...new Map(partnerships.filter(row =>
    row.visible !== false && verified(row) && row.name && Number.isFinite(row.latitude) &&
    Math.abs(row.latitude) <= 89 && Number.isFinite(row.longitude) && Math.abs(row.longitude) <= 180
  ).map(row => [row.name,row])).values()];
  if (records.length) {
    metrics.events = { ...metrics.events, value: records.reduce((sum, row) => sum+row.value,0),
      status: records.every(verified) ? "verified" : "sample",
      source: records.every(verified) ? [...new Set(records.map(row=>row.source))].join(", ") : null,
      updatedAt: records.every(verified) ? records.map(row=>row.updatedAt).sort().at(-1) : null,
    };
  }
  if (countries.length) metrics.countries = { ...metrics.countries, value: countries.length, status: "verified",
    source: "Doğrulanmış ülke kayıtları", updatedAt: countries.map(row=>row.updatedAt).sort().at(-1) };
  const samples = Object.values(metrics).some(item=>item.visible!==false && supported(item) && item.status==="sample") ||
    records.some(item=>item.status==="sample") || Object.entries(history).some(([key, series])=>metrics[key]?.visible!==false && latest(series.points).some(item=>item.status==="sample"));
  get("#report-data-note").textContent = samples
    ? "Taslak önizleme · Örnek veriler UPSD’nin doğrulanmış faaliyet sonuçlarını temsil etmez."
    : "Faaliyet göstergeleri · Kaynak ve dönem bilgileri ilgili göstergelerde yer alır.";
  for (const list of report.querySelectorAll("[data-metrics]")) {
    const items = groups[list.dataset.metrics].map(key=>metrics[key]).filter(item=>item?.visible!==false && item).sort((a,b)=>a.order-b.order);
    list.innerHTML = items.map(metricMarkup).join("");
  }
  const survey = metrics.satisfaction;
  const hasSurvey = verified(survey) && isNumber(survey.percentage) && survey.percentage <= 100;
  const surveyPanel = get("#report-satisfaction");
  surveyPanel.hidden = survey.visible === false;
  surveyPanel.innerHTML = `${icon(survey.icon)}<strong>${hasSurvey ? new Intl.NumberFormat("tr-TR", { style: "percent", maximumFractionDigits: 1 }).format(survey.percentage / 100) : "—"}</strong>
    <span>${esc(survey.title)}</span><small>${hasSurvey ? esc([survey.year,survey.source,survey.updatedAt].filter(Boolean).join(" · ")) : "Doğrulanmış anket verisi bekleniyor"}</small>`;
  renderDistribution(records);
  renderHistory(metrics, history);
  renderNetwork(countries);
  animateCounts();
} catch (error) {
  get("#report-data-note").textContent = "Göstergeler şu anda yüklenemiyor.";
  console.error(error);
}
