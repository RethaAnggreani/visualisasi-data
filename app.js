import { years, quarters, quarterNames, months, parseCSV, validateDataset, selectRows, sumPassengers, meanPassengers, composition, annualChange, toCSV } from './data.js';

const $ = id => document.getElementById(id);
const fmt = (n, digits = 0) => new Intl.NumberFormat('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
const compact = n => n >= 1e6 ? `${fmt(n / 1e6, 2)} juta` : `${fmt(n / 1000, 1)} ribu`;
const style = getComputedStyle(document.documentElement);
const colors = Object.fromEntries(quarters.map(q => [q, style.getPropertyValue('--' + q.toLowerCase()).trim()]));
const muted = style.getPropertyValue('--muted').trim();
const grid = style.getPropertyValue('--line').trim();
const params = new URLSearchParams(location.search);
let selectedYear = years.includes(Number(params.get('year'))) ? Number(params.get('year')) : 1960;
let selectedQuarter = quarters.includes(params.get('quarter')) ? params.get('quarter') : 'all';
let rows = [], scoped = [], charts = [], page = 1, sortKey = 'month', ascending = true;
const pageSize = 8;
const scopeName = () => selectedQuarter === 'all' ? 'Semua triwulan' : quarterNames[selectedQuarter];
const controls = ['download', 'year', 'quarter', 'reset', 'year-range', 'bar-metric', 'search'];
function cell(text, tag = 'td') { const el = document.createElement(tag); el.textContent = text; return el; }
function swatch(color) { const el = document.createElement('span'); el.className = 'swatch'; el.style.backgroundColor = color; el.setAttribute('aria-hidden', 'true'); return el; }
function baseOptions() {
  return { responsive: true, maintainAspectRatio: false, animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 180 }, plugins: { legend: { display: false }, tooltip: { backgroundColor: '#203b30', padding: 12, titleFont: { size: 12 }, bodyFont: { size: 12 } } } };
}
const axis = (title, extra = {}) => ({ title: { display: true, text: title, color: muted, font: { size: 11 } }, border: { display: false }, ticks: { color: muted, font: { size: 11 } }, grid: { color: grid, drawTicks: false }, ...extra });
function syncURL() {
  const url = new URL(location.href);
  url.search = '';
  url.searchParams.set('year', selectedYear);
  url.searchParams.set('quarter', selectedQuarter);
  if ($('bar-metric').value === 'share') url.searchParams.set('metric', 'share');
  history.replaceState(null, '', url);
}
function renderCharts() {
  charts.forEach(chart => chart.destroy()); charts = [];
  const visible = selectedQuarter === 'all' ? quarters : [selectedQuarter];
  const lineOptions = baseOptions();
  lineOptions.scales = {
    x: axis('Tahun', { grid: { display: false }, ticks: { color: muted, font: { size: 11 }, autoSkip: false, maxRotation: 0, callback: (_, i) => i % 3 === 0 || i === 11 ? years[i] : null } }),
    y: axis('Ribu penumpang', { beginAtZero: true, ticks: { color: muted, font: { size: 11 }, callback: v => fmt(v), maxTicksLimit: 5 } }),
  };
  lineOptions.interaction = { intersect: false, mode: 'index' };
  lineOptions.plugins.tooltip.callbacks = { label: ctx => `${ctx.dataset.label}: ${fmt(ctx.parsed.y)} ribu penumpang` };
  const marker = { id: 'selectedYear', beforeDatasetsDraw(chart) {
    const x = chart.scales.x.getPixelForValue(years.indexOf(selectedYear));
    const { ctx, chartArea } = chart;
    ctx.save(); ctx.beginPath(); ctx.setLineDash([4, 4]); ctx.strokeStyle = muted;
    ctx.moveTo(x, chartArea.top); ctx.lineTo(x, chartArea.bottom); ctx.stroke(); ctx.restore();
  } };
  charts.push(new Chart($('line-chart'), { type: 'line', data: { labels: years, datasets: visible.map(q => ({ label: quarterNames[q], data: years.map(y => sumPassengers(selectRows(rows, y, q)) / 1000), borderColor: colors[q], backgroundColor: colors[q], pointRadius: ctx => years[ctx.dataIndex] === selectedYear ? 4 : 0, pointHoverRadius: 5, borderWidth: 2.2, tension: 0 })) }, options: lineOptions, plugins: [marker] }));
  $('line-legend').replaceChildren(...visible.map(q => { const el = document.createElement('span'); el.className = 'legend-item'; el.append(swatch(colors[q]), quarterNames[q]); return el; }));
  const tr = document.createElement('tr');
  tr.append(cell('Tahun', 'th'), ...visible.map(q => cell(`${quarterNames[q]} (ribu)`, 'th')));
  [...tr.children].forEach(th => th.scope = 'col'); $('trend-head').replaceChildren(tr);
  $('trend-body').replaceChildren(...years.map(y => { const tr = document.createElement('tr'); tr.append(cell(y), ...visible.map(q => cell(fmt(sumPassengers(selectRows(rows, y, q)) / 1000)))); return tr; }));

  const share = $('bar-metric').value === 'share';
  const annualTotal = sumPassengers(selectRows(rows, selectedYear));
  const barValues = scoped.map(r => share ? r.passengers / annualTotal * 100 : r.passengers / 1000);
  const barOptions = baseOptions(); barOptions.indexAxis = 'y';
  barOptions.scales = { x: axis(share ? 'Persen dari total tahunan (%)' : 'Ribu penumpang', { beginAtZero: true, ticks: { color: muted, font: { size: 11 }, maxTicksLimit: 5, callback: v => fmt(v, share ? 1 : 0) } }), y: axis('', { title: { display: false }, grid: { display: false }, ticks: { color: muted, font: { size: 11 }, autoSkip: false } }) };
  barOptions.plugins.tooltip.callbacks = { label: ctx => `${fmt(ctx.parsed.x, share ? 2 : 0)} ${share ? '% dari tahun tersebut' : 'ribu penumpang'}` };
  $('bar-chart').parentElement.style.height = `${Math.max(280, scoped.length * 27 + 54)}px`;
  charts.push(new Chart($('bar-chart'), { type: 'bar', data: { labels: scoped.map(r => months[r.month - 1]), datasets: [{ label: share ? 'Porsi tahunan' : 'Penumpang', data: barValues, backgroundColor: scoped.map(r => colors[r.quarter]), borderRadius: 2, maxBarThickness: 23 }] }, options: barOptions }));
  $('bar-title').textContent = share ? 'Porsi bulanan dalam setahun' : 'Penumpang per bulan';
  $('bar-subtitle').textContent = `${scopeName()} · ${selectedYear} · ${share ? '% dari total tahunan' : 'ribu penumpang'}`;
  $('bar-unit').textContent = share ? 'Porsi tahunan (%)' : 'Penumpang (ribu)';
  $('bar-chart').setAttribute('aria-label', `${$('bar-title').textContent}, ${selectedYear}. Angka tersedia pada tabel perbandingan.`);
  $('bar-body').replaceChildren(...scoped.map((r, i) => { const tr = document.createElement('tr'); tr.append(cell(months[r.month - 1]), cell(fmt(barValues[i], share ? 2 : 0))); return tr; }));

  const slices = composition(scoped, selectedQuarter);
  const palette = selectedQuarter === 'all' ? slices.map(s => colors[s.key]) : [colors[selectedQuarter], '#62858b', '#b38b54'];
  const total = sumPassengers(scoped);
  const pieOptions = baseOptions();
  pieOptions.plugins.tooltip.callbacks = { label: ctx => `${fmt(ctx.parsed / 1000)} ribu (${fmt(ctx.parsed / total * 100, 2)}%)` };
  charts.push(new Chart($('pie-chart'), { type: 'pie', data: { labels: slices.map(s => s.label), datasets: [{ data: slices.map(s => s.value), backgroundColor: palette, borderColor: style.getPropertyValue('--bg').trim(), borderWidth: 3, hoverOffset: 5 }] }, options: pieOptions }));
  $('pie-legend').replaceChildren(...slices.map((s, i) => { const li = document.createElement('li'); const line = document.createElement('div'); line.className = 'legend-row'; const percent = cell(`${fmt(s.value / total * 100, 1)}%`, 'strong'); line.append(swatch(palette[i]), s.label, percent); const count = cell(`${fmt(s.value / 1000)} ribu penumpang`, 'div'); count.className = 'legend-pop'; li.append(line, count); return li; }));
  $('pie-subtitle').textContent = `${selectedQuarter === 'all' ? 'Komposisi menurut triwulan' : 'Komposisi menurut bulan'} · ${selectedYear}`;
  $('pie-note').textContent = selectedQuarter === 'all' ? 'Setiap irisan menunjukkan bagian dari total penumpang dalam satu tahun.' : 'Tiga bulan dalam triwulan terpilih membentuk 100% total grafik ini.';
  syncURL();
}
function renderTable() {
  const annualTotal = sumPassengers(selectRows(rows, selectedYear));
  const term = $('search').value.trim().toLocaleLowerCase('id-ID');
  const filtered = scoped.map(r => ({ ...r, share: r.passengers / annualTotal * 100, change: annualChange(rows, r) })).filter(r => `${months[r.month - 1]} ${quarterNames[r.quarter]}`.toLocaleLowerCase('id-ID').includes(term));
  filtered.sort((a, b) => { const av = a[sortKey] ?? -Infinity, bv = b[sortKey] ?? -Infinity; const order = typeof av === 'string' ? av.localeCompare(bv) : av === bv ? 0 : av - bv; return ascending ? order : -order; });
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize)); page = Math.min(page, pages);
  const start = (page - 1) * pageSize;
  $('monthly-body').replaceChildren(...filtered.slice(start, start + pageSize).map(r => {
    const tr = document.createElement('tr'); const quarter = cell(''); const badge = cell('', 'span'); badge.className = 'quarter-cell'; badge.append(swatch(colors[r.quarter]), quarterNames[r.quarter]); quarter.append(badge);
    tr.append(cell(months[r.month - 1]), quarter, cell(fmt(r.passengers)), cell(`${fmt(r.share, 2)}%`), cell(r.change === null ? '—' : `${r.change > 0 ? '+' : ''}${fmt(r.change, 2)}%`)); return tr;
  }));
  $('empty').hidden = filtered.length > 0;
  $('table-count').textContent = filtered.length ? `${start + 1}–${Math.min(start + pageSize, filtered.length)} dari ${filtered.length} bulan · ${selectedYear}` : '0 bulan ditemukan';
  $('page-label').textContent = `${page} / ${pages}`; $('previous').disabled = page === 1; $('next').disabled = page === pages;
  document.querySelectorAll('[data-sort]').forEach(button => { const selected = button.dataset.sort === sortKey; button.closest('th').setAttribute('aria-sort', selected ? ascending ? 'ascending' : 'descending' : 'none'); button.querySelector('span').textContent = selected ? ascending ? '↑' : '↓' : '↕'; });
}
function render() {
  scoped = selectRows(rows, selectedYear, selectedQuarter);
  const baseline = sumPassengers(selectRows(rows, 1949, selectedQuarter));
  const total = sumPassengers(scoped), growth = (total / baseline - 1) * 100;
  $('month-count').textContent = fmt(scoped.length);
  $('month-note').textContent = selectedQuarter === 'all' ? '4 triwulan dalam setahun' : `${quarterNames[selectedQuarter]} dalam cakupan`;
  $('total-passengers').textContent = compact(total); $('total-passengers').title = `${fmt(total)} penumpang`;
  $('monthly-average').textContent = fmt(meanPassengers(scoped) / 1000, 1);
  $('passenger-change').textContent = `${growth > 0 ? '+' : ''}${fmt(growth, 1)}%`;
  $('passenger-change').className = growth >= 0 ? 'positive' : 'negative';
  $('baseline-total').textContent = fmt(baseline / 1e6, 2); $('current-total').textContent = fmt(total / 1e6, 2); $('comparison-year').textContent = selectedYear;
  $('year').value = selectedYear; $('year-range').value = selectedYear; $('year-range').setAttribute('aria-valuetext', `Tahun ${selectedYear}`); $('year-output').value = selectedYear;
  $('scope-label').textContent = `${scopeName()} · ${selectedYear}`;
  $('status').textContent = `${scoped.length} catatan bulanan · ${selectedYear} · Arsip penerbangan internasional`;
  $('insight-title').textContent = selectedYear === 1949 ? 'Titik awal pengamatan.' : `${fmt(Math.abs(growth), 1)}% ${growth >= 0 ? 'lebih banyak.' : 'lebih sedikit.'}`;
  $('insight-copy').textContent = selectedYear === 1949 ? `Total ${scopeName().toLowerCase()} pada 1949 adalah ${fmt(baseline / 1000)} ribu penumpang. Pilih tahun lain untuk membandingkan periode yang sama.` : `Total ${scopeName().toLowerCase()} berubah dari ${fmt(baseline / 1000)} ribu penumpang pada 1949 menjadi ${fmt(total / 1000)} ribu pada ${selectedYear}. Perbandingan selalu memakai cakupan bulan yang sama.`;
  renderCharts(); renderTable();
}
async function load() {
  $('error').hidden = true; $('dashboard').hidden = false; $('dashboard').setAttribute('aria-busy', 'true'); $('status').textContent = 'Memuat dataset penerbangan…';
  controls.forEach(id => $(id).disabled = true);
  try {
    if (typeof Chart === 'undefined') throw new Error('Chart.js tidak tersedia. Muat ulang halaman.');
    const response = await fetch('data/flights.csv');
    if (!response.ok) throw new Error(`Dataset tidak tersedia (HTTP ${response.status}).`);
    rows = parseCSV(await response.text()); validateDataset(rows); await document.fonts.ready;
    Chart.defaults.font.family = '"Instrument Sans", "Segoe UI", sans-serif'; Chart.defaults.color = muted;
    $('year').replaceChildren(...years.map(y => new Option(y, y))); $('year').value = selectedYear;
    $('quarter').replaceChildren(new Option('Semua triwulan', 'all'), ...quarters.map(q => new Option(quarterNames[q], q))); $('quarter').value = selectedQuarter;
    render(); controls.forEach(id => $(id).disabled = false);
  } catch (error) {
    charts.forEach(chart => chart.destroy()); charts = []; $('dashboard').hidden = true; $('error').hidden = false;
    $('error-detail').textContent = `${error.message} Buka aplikasi melalui server web, lalu pilih Coba lagi.`; $('status').textContent = 'Gagal memuat dashboard.';
  } finally { $('dashboard').setAttribute('aria-busy', 'false'); }
}
$('bar-metric').value = params.get('metric') === 'share' ? 'share' : 'passengers';
$('year').addEventListener('change', () => { selectedYear = Number($('year').value); page = 1; render(); });
$('year-range').addEventListener('input', () => { selectedYear = Number($('year-range').value); page = 1; render(); });
$('quarter').addEventListener('change', () => { selectedQuarter = $('quarter').value; page = 1; render(); });
$('bar-metric').addEventListener('change', renderCharts);
$('search').addEventListener('input', () => { page = 1; renderTable(); });
$('previous').addEventListener('click', () => { page--; renderTable(); });
$('next').addEventListener('click', () => { page++; renderTable(); });
document.querySelectorAll('[data-sort]').forEach(button => button.addEventListener('click', () => { const key = button.dataset.sort; ascending = key === sortKey ? !ascending : ['month', 'quarter'].includes(key); sortKey = key; page = 1; renderTable(); }));
$('reset').addEventListener('click', () => { selectedYear = 1960; selectedQuarter = 'all'; page = 1; sortKey = 'month'; ascending = true; $('quarter').value = 'all'; $('bar-metric').value = 'passengers'; $('search').value = ''; render(); });
$('download').addEventListener('click', () => { const url = URL.createObjectURL(new Blob([toCSV(scoped)], { type: 'text/csv;charset=utf-8;' })); const a = document.createElement('a'); a.href = url; a.download = `airpassengers-jeje-${selectedYear}-${selectedQuarter}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
$('retry').addEventListener('click', load);
const navLinks = [...document.querySelectorAll('.nav-link')];
const observer = new IntersectionObserver(entries => { const visible = entries.find(e => e.isIntersecting); if (visible) navLinks.forEach(link => { const active = link.hash === '#' + visible.target.id; link.classList.toggle('active', active); if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); }); }, { rootMargin: '-5% 0px -65% 0px' });
['ringkasan', 'visualisasi', 'data-bulanan', 'tentang'].forEach(id => observer.observe($(id)));
load();