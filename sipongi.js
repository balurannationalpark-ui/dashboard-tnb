// Tab Peta SiPongi: titik panas (hotspot) langsung dari layanan data SiPongi Kementerian Kehutanan.
// Dimuat ulang otomatis setiap 10 menit selama halaman terbuka.
(function () {
const API = 'https://opsroom.sipongidata.my.id/api/opsroom/indoHotspot';
const SAT = ['NASA-MODIS', 'NASA-NOAA20', 'NASA-NOAA21'];
const KONF = { low: { nama: 'Rendah', warna: '#2ecc71' }, medium: { nama: 'Sedang', warna: '#f1c40f' }, high: { nama: 'Tinggi', warna: '#e74c3c' } };
// Tampilan awal peta: kawasan TN Baluran
const BALURAN = [[-7.99, 114.27], [-7.70, 114.53]];
const el = document.getElementById('smap');
if (!el || !window.L) return;
const S = { wilayah: '10', periode: 'late:24', batas: null, konf: new Set(['low', 'medium', 'high']), data: [], waktu: null, dipas: false };
const map = L.map(el).fitBounds(BALURAN);
L.control.scale({ imperial: false }).addTo(map);
window.GEO && GEO.klikTetap(map);
window.GEO && GEO.logo(map);
const esri = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Citra &copy; Esri, Maxar, Earthstar Geographics' }).addTo(map);
const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; kontributor OpenStreetMap' });
const label = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 });
map.createPane('hs'); map.getPane('hs').style.zIndex = 450;
const titik = L.layerGroup().addTo(map);
const ctl = L.control.layers({ 'Citra satelit (Esri)': esri, 'OpenStreetMap': osm }, { 'Label wilayah': label, 'Titik panas SiPongi': titik }, { collapsed: false }).addTo(map);
// Lapisan kawasan dari config.js. Batas penyaring titik: lapisan dengan batas:true (KML batas kawasan),
// selama belum ada dipakai gabungan petak grid kerja.
const lapisan = window.PETA_LAPISAN || [];
const sumberBatas = lapisan.find((c) => c.batas) || lapisan.find((c) => c.grid);
const siapBatas = Promise.all(lapisan.map((cfg) => fetch(cfg.berkas).then((r) => r.json()).then((gj) => {
const lyr = L.geoJSON(gj, {
interactive: !!cfg.grid,
style: (f) => ({ color: window.warnaLapisan(cfg, f), weight: cfg.grid ? 0.8 : cfg.tebal || 2.5, fill: !!cfg.grid, fillOpacity: 0, opacity: cfg.grid ? 0.6 : 1 }),
onEachFeature: cfg.grid ? (f, l) => { const n = (f.properties || {}).name; if (n != null) l.bindTooltip(() => '<b>Grid ' + esc(n) + '</b>' + (window.GEO && GEO.resorPetak(l) ? '<br>' + esc(GEO.resorPetak(l)) : ''), { sticky: true, direction: 'top' }); l.on('mouseover', () => l.setStyle({ weight: 2.5, opacity: 1 })); l.on('mouseout', () => l.setStyle({ weight: 0.8, opacity: 0.6 })); } : undefined,
});
if (cfg.grid) S.grid = poligon(gj);
if (cfg.warnaFitur) { S.resor = poligon(gj); if (window.legendaLapisan) window.legendaLapisan(map, cfg); }
if (cfg.tampil || cfg.batas) lyr.addTo(map);
if (cfg.warnaFitur) lyr.bringToFront();
ctl.addOverlay(lyr, cfg.nama);
if (cfg === sumberBatas) S.batas = poligon(gj);
}).catch(() => {})));
function poligon(gj) {
const out = [];
const add = (g) => { if (!g) return; if (g.type === 'Polygon') out.push(g.coordinates); else if (g.type === 'MultiPolygon') g.coordinates.forEach((c) => out.push(c)); else if (g.type === 'GeometryCollection') g.geometries.forEach(add); };
(gj.features || [gj]).forEach((f) => { const n0 = out.length; add(f.geometry || f); for (let i = n0; i < out.length; i++) out[i] = { rings: out[i], name: (f.properties || {}).name }; });
return out.map(({ rings, name }) => { let a = 180, b = -180, c = 90, d = -90; rings[0].forEach(([x, y]) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }); return { rings, name, bb: [a, b, c, d] }; });
}
function diRing(x, y, r) { let ins = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins; } return ins; }
function diPoli(list, p) { return (list || []).find(({ rings, bb }) => p.long >= bb[0] && p.long <= bb[1] && p.lat >= bb[2] && p.lat <= bb[3] && diRing(p.long, p.lat, rings[0]) && !rings.slice(1).some((h) => diRing(p.long, p.lat, h))); }
function gridDari(p) { const g = diPoli(S.grid, p); return g ? g.name : null; }
function diKawasan(p) {
if (!S.batas) return false;
return S.batas.some(({ rings, bb }) => p.long >= bb[0] && p.long <= bb[1] && p.lat >= bb[2] && p.lat <= bb[3] && diRing(p.long, p.lat, rings[0]) && !rings.slice(1).some((h) => diRing(p.long, p.lat, h)));
}
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (id) => document.getElementById(id);
async function muat() {
const st = $('sp-status');
st.textContent = 'Memuat titik panas dari SiPongi…';
const [jenis, a, b] = S.periode.split(':');
const q = new URLSearchParams(jenis === 'late' ? { wilayah: 'IN', filterperiode: 'false', from: '', to: '', late: a, provinsi: S.wilayah, kabkota: '' } : { wilayah: 'IN', filterperiode: '1', from: a, to: b, late: '0', provinsi: S.wilayah, kabkota: '' });
SAT.forEach((s) => q.append('satelit[]', s));
['low', 'medium', 'high'].forEach((c) => q.append('confidence[]', c));
try {
const r = await fetch(API + '?' + q.toString(), { cache: 'no-store' });
if (!r.ok) throw new Error('HTTP ' + r.status);
const gj = await r.json();
await siapBatas;
S.data = (gj.features || []).map((f) => f.properties).filter((p) => typeof p.lat === 'number' && typeof p.long === 'number' && diKawasan(p));
S.data.forEach((p) => { p.grid = gridDari(p); const r = diPoli(S.resor, p); p.resor = r ? r.name : null; });
S.waktu = new Date();
gambar();
} catch (e) {
console.error('SiPongi', e);
st.textContent = 'Gagal memuat data SiPongi. Layanan mungkin sedang sibuk; dicoba lagi otomatis dalam 10 menit.';
}
}
function gambar() {
const rows = S.data.filter((p) => S.konf.has(p.confidence_level));
titik.clearLayers();
rows.forEach((p) => {
const k = KONF[p.confidence_level] || { nama: p.confidence_level, warna: '#999' };
L.circleMarker([p.lat, p.long], { pane: 'hs', radius: 6, color: '#fff', weight: 1.2, fillColor: k.warna, fillOpacity: 0.95 })
.bindTooltip(['<b>Titik panas · kepercayaan ' + esc(k.nama) + '</b>', esc(p.date_hotspot) + ' WIB', p.grid != null || p.resor ? '<b>' + esc([p.resor, p.grid != null ? 'Grid ' + p.grid : ''].filter(Boolean).join(' · ')) + '</b>' : '', esc(p.sumber), esc([p.desa, p.kecamatan, p.kabkota].filter(Boolean).join(', ')), p.kawasan ? 'Kawasan: ' + esc(p.kawasan) : '', p.lat.toFixed(5) + ', ' + p.long.toFixed(5)].filter(Boolean).join('<br>'))
.addTo(titik);
});
$('sp-total').textContent = rows.length.toLocaleString('id-ID');
['low', 'medium', 'high'].forEach((c) => { $('sp-n-' + c).textContent = S.data.filter((p) => p.confidence_level === c).length.toLocaleString('id-ID'); });
const sel = $('sp-periode'); $('sp-periode-lbl').textContent = sel.options[sel.selectedIndex].text.toLowerCase();
$('sp-status').textContent = 'Diperbarui ' + S.waktu.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) + '. Dimuat ulang otomatis setiap 10 menit.' + (lapisan.some((c) => c.batas) ? '' : ' Sementara batas kawasan memakai gabungan petak grid kerja.');
S.rows = rows.slice().sort((a, b) => String(b.date_hotspot_ori).localeCompare(String(a.date_hotspot_ori)));
dash.draw('sp_tabel');
}
dash.draw('sp_tabel', (tb) => {
const rows = S.rows;
if (!rows) return;
if (!rows.length) { window.BTN.pager(tb, 0, 0); const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 8; td.className = 'btn-empty'; td.textContent = 'Tidak ada titik panas di dalam kawasan TN Baluran pada periode ini.'; tr.append(td); tb.replaceChildren(tr); return; }
const awal = rows.length;
const hal = window.BTN.paginate(tb, rows);
const off = rows.indexOf(hal[0]);
tb.replaceChildren(...hal.map((p, i) => {
const tr = document.createElement('tr');
const td = (t, c) => { const d = document.createElement('td'); d.textContent = t; if (c) d.className = c; tr.append(d); return d; };
td(off + i + 1, 'n'); td(p.date_hotspot); td(p.resor || '–'); td(p.grid != null ? p.grid : '–', 'n'); const k = KONF[p.confidence_level] || { nama: p.confidence_level, warna: '#999' };
const kc = td(''); const dot = document.createElement('i'); dot.className = 'pt-dot'; dot.style.background = k.warna; kc.append(dot, document.createTextNode(' ' + k.nama));
td(p.sumber); td([p.desa, p.kecamatan, p.kabkota].filter(Boolean).join(', ')); td(p.lat.toFixed(5) + ', ' + p.long.toFixed(5), 'n');
tr.style.cursor = 'pointer'; tr.onclick = () => { map.setView([p.lat, p.long], 15); el.scrollIntoView({ block: 'center' }); };
return tr;
}));
});
// Pilihan periode: 24 jam s.d. 30 hari, tiap bulan tahun ini dan tahun lalu, dan setahun penuh
(function () {
const sel = $('sp-periode'); const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const now = new Date(); const th = now.getFullYear();
const pad = (n) => String(n).padStart(2, '0');
const grp = (label, opts) => { const g = document.createElement('optgroup'); g.label = label; opts.forEach(([v, t]) => g.append(new Option(t, v))); sel.append(g); };
grp('Terkini', [['late:24', '24 jam terakhir'], ['late:72', '3 hari terakhir'], ['late:168', '7 hari terakhir'], ['late:720', '30 hari terakhir']]);
[th, th - 1].forEach((y) => {
const akhirBln = y === th ? now.getMonth() : 11;
const opts = [['range:' + y + '-01-01:' + y + '-12-31', 'Sepanjang tahun ' + y]];
for (let m = akhirBln; m >= 0; m--) opts.push(['range:' + y + '-' + pad(m + 1) + '-01:' + y + '-' + pad(m + 1) + '-' + pad(new Date(y, m + 1, 0).getDate()), BLN[m] + ' ' + y]);
grp('Tahun ' + y, opts);
});
sel.value = S.periode;
sel.onchange = () => { S.periode = sel.value; muat(); };
})();
['low', 'medium', 'high'].forEach((c) => { $('sp-k-' + c).onchange = (e) => { if (e.target.checked) S.konf.add(c); else S.konf.delete(c); gambar(); }; });
$('sp-baluran-btn').onclick = () => map.fitBounds(BALURAN);
$('sp-muat').onclick = muat;
// Notifikasi titik panas baru di dalam kawasan (24 jam terakhir), dicek setiap 10 menit.
// Titik yang sudah pernah dilihat di peramban ini diingat, jadi lencana merah hanya muncul untuk titik baru.
const KUNCI = 'sp_dilihat';
const kunci = (p) => p.date_hotspot_ori + '|' + p.lat.toFixed(4) + '|' + p.long.toFixed(4);
const tab = document.querySelector('.btn-tab[data-tab="sipongi"]');
const lencana = document.createElement('span'); lencana.className = 'sp-badge'; lencana.hidden = true; tab && tab.append(lencana);
const judulAsli = document.title;
const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch (e) { return null; } };
const tulis = (arr) => { try { localStorage.setItem(KUNCI, JSON.stringify(arr.slice(-500))); } catch (e) {} };
S.baru = new Set();
const lingkar = L.layerGroup().addTo(map);
function tandaiBaru(list) {
lingkar.clearLayers();
list.forEach((p) => L.circleMarker([p.lat, p.long], { pane: 'hs', radius: 13, color: '#e74c3c', weight: 3, fill: false, className: 'sp-pulse', interactive: false }).addTo(lingkar));
}
function lencanaTampil(n) {
lencana.hidden = !n; lencana.textContent = n > 99 ? '99+' : String(n);
lencana.title = n + ' titik panas baru di dalam kawasan TN Baluran';
document.title = n ? '(' + n + ') Titik panas baru · ' + judulAsli : judulAsli;
const info = $('sp-baru');
if (info) { info.hidden = !n; info.textContent = n ? '🔴 ' + n + ' titik panas baru terdeteksi di dalam kawasan dalam 24 jam terakhir (ditandai lingkaran merah di peta).' : ''; }
}
function sedangDilihat() { const sec = document.getElementById('sipongi'); return sec && !sec.hidden && document.visibilityState === 'visible'; }
async function cekBaru() {
const q = new URLSearchParams({ wilayah: 'IN', filterperiode: 'false', from: '', to: '', late: '24', provinsi: S.wilayah, kabkota: '' });
SAT.forEach((x) => q.append('satelit[]', x)); ['low', 'medium', 'high'].forEach((c) => q.append('confidence[]', c));
try {
const gj = await (await fetch(API + '?' + q.toString(), { cache: 'no-store' })).json();
await siapBatas;
const kini = (gj.features || []).map((f) => f.properties).filter((p) => typeof p.lat === 'number' && typeof p.long === 'number' && diKawasan(p));
const lama = baca();
if (lama === null) { tulis(kini.map(kunci)); return; } // kunjungan pertama: anggap semua sudah dilihat
const seen = new Set(lama);
const baru = kini.filter((p) => !seen.has(kunci(p)));
baru.forEach((p) => S.baru.add(kunci(p)));
const aktif = kini.filter((p) => S.baru.has(kunci(p)));
tandaiBaru(aktif);
lencanaTampil(aktif.length);
if (baru.length && window.Notification && Notification.permission === 'granted' && !sedangDilihat()) new Notification('Titik panas baru di TN Baluran', { body: baru.length + ' titik panas baru terdeteksi SiPongi di dalam kawasan.', icon: 'favicon.png' });
if (sedangDilihat()) sudahDilihat(kini);
} catch (e) { console.warn('Cek titik baru gagal', e); }
}
function sudahDilihat(kini) {
const lama = new Set(baca() || []); (kini || []).forEach((p) => lama.add(kunci(p))); S.baru.forEach((k) => lama.add(k)); tulis([...lama]);
lencana.hidden = true; document.title = judulAsli;
// lingkaran merah dan keterangan tetap terlihat sampai pemeriksaan berikutnya
setTimeout(() => { if (sedangDilihat()) { S.baru.clear(); } }, 60 * 1000);
}
window.SP = { awal: () => { map.invalidateSize(); if (!S.dipas && el.clientWidth > 0) { S.dipas = true; map.fitBounds(BALURAN); } if (S.baru.size) sudahDilihat([]); }, cek: () => cekBaru() };
const nb = $('sp-notif');
if (nb) {
if (!window.Notification || Notification.permission !== 'default') nb.hidden = true;
nb.onclick = () => Notification.requestPermission().then(() => { nb.hidden = true; });
}
document.addEventListener('visibilitychange', () => { if (sedangDilihat() && S.baru.size) sudahDilihat([]); });
muat();
cekBaru();
setInterval(() => { muat(); cekBaru(); }, 10 * 60 * 1000);
})();
