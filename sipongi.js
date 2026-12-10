// Tab Peta SiPongi: titik panas (hotspot) langsung dari layanan data SiPongi Kementerian Kehutanan.
// Dimuat ulang otomatis setiap 10 menit selama halaman terbuka.
(function () {
const API = 'https://opsroom.sipongidata.my.id/api/opsroom/indoHotspot';
const SAT = ['NASA-MODIS', 'NASA-NOAA20', 'NASA-NOAA21'];
const KONF = { low: { nama: 'Rendah', warna: '#2ecc71' }, medium: { nama: 'Sedang', warna: '#f1c40f' }, high: { nama: 'Tinggi', warna: '#e74c3c' } };
// Sekitar kawasan TN Baluran (batas grid kerja + sekitar 5 km)
const BALURAN = [[-8.04, 114.22], [-7.65, 114.58]];
const el = document.getElementById('smap');
if (!el || !window.L) return;
const S = { wilayah: '10', late: '24', konf: new Set(['low', 'medium', 'high']), data: [], waktu: null, dipas: false };
const map = L.map(el).fitBounds(BALURAN);
L.control.scale({ imperial: false }).addTo(map);
const esri = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Citra &copy; Esri, Maxar, Earthstar Geographics' }).addTo(map);
const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; kontributor OpenStreetMap' });
const label = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 });
map.createPane('hs'); map.getPane('hs').style.zIndex = 450;
const titik = L.layerGroup().addTo(map);
const ctl = L.control.layers({ 'Citra satelit (Esri)': esri, 'OpenStreetMap': osm }, { 'Label wilayah': label, 'Titik panas SiPongi': titik }, { collapsed: false }).addTo(map);
// Lapisan kawasan dari config.js (grid kerja, batas kawasan bila sudah ditambahkan)
(window.PETA_LAPISAN || []).forEach((cfg) => {
fetch(cfg.berkas).then((r) => r.json()).then((gj) => {
const lyr = L.geoJSON(gj, { interactive: false, style: { color: cfg.warna || '#d6127e', weight: cfg.grid ? 0.8 : 2.5, fill: false, opacity: cfg.grid ? 0.6 : 1 } });
if (cfg.tampil || cfg.batas) lyr.addTo(map);
ctl.addOverlay(lyr, cfg.nama);
}).catch(() => {});
});
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const diBaluran = (p) => p.lat >= BALURAN[0][0] && p.lat <= BALURAN[1][0] && p.long >= BALURAN[0][1] && p.long <= BALURAN[1][1];
const $ = (id) => document.getElementById(id);
async function muat() {
const st = $('sp-status');
st.textContent = 'Memuat titik panas dari SiPongi…';
const q = new URLSearchParams({ wilayah: 'IN', filterperiode: 'false', from: '', to: '', late: S.late, provinsi: S.wilayah, kabkota: '' });
SAT.forEach((s) => q.append('satelit[]', s));
['low', 'medium', 'high'].forEach((c) => q.append('confidence[]', c));
try {
const r = await fetch(API + '?' + q.toString(), { cache: 'no-store' });
if (!r.ok) throw new Error('HTTP ' + r.status);
const gj = await r.json();
S.data = (gj.features || []).map((f) => f.properties).filter((p) => typeof p.lat === 'number' && typeof p.long === 'number');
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
.bindTooltip(['<b>Titik panas · kepercayaan ' + esc(k.nama) + '</b>', esc(p.date_hotspot) + ' WIB', esc(p.sumber), esc([p.desa, p.kecamatan, p.kabkota].filter(Boolean).join(', ')), p.kawasan ? 'Kawasan: ' + esc(p.kawasan) : '', p.lat.toFixed(5) + ', ' + p.long.toFixed(5)].filter(Boolean).join('<br>'))
.addTo(titik);
});
const dekat = rows.filter(diBaluran);
$('sp-total').textContent = rows.length.toLocaleString('id-ID');
$('sp-baluran').textContent = dekat.length.toLocaleString('id-ID');
['low', 'medium', 'high'].forEach((c) => { $('sp-n-' + c).textContent = S.data.filter((p) => p.confidence_level === c).length.toLocaleString('id-ID'); });
$('sp-status').textContent = 'Diperbarui ' + S.waktu.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) + '. Dimuat ulang otomatis setiap 10 menit.';
const tb = $('sp-tabel');
if (!dekat.length) { const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 6; td.className = 'btn-empty'; td.textContent = 'Tidak ada titik panas di sekitar TN Baluran pada periode ini.'; tr.append(td); tb.replaceChildren(tr); return; }
tb.replaceChildren(...dekat.sort((a, b) => String(b.date_hotspot_ori).localeCompare(String(a.date_hotspot_ori))).map((p, i) => {
const tr = document.createElement('tr');
const td = (t, c) => { const d = document.createElement('td'); d.textContent = t; if (c) d.className = c; tr.append(d); return d; };
td(i + 1, 'n'); td(p.date_hotspot); const k = KONF[p.confidence_level] || { nama: p.confidence_level, warna: '#999' };
const kc = td(''); const dot = document.createElement('i'); dot.className = 'pt-dot'; dot.style.background = k.warna; kc.append(dot, document.createTextNode(' ' + k.nama));
td(p.sumber); td([p.desa, p.kecamatan, p.kabkota].filter(Boolean).join(', ')); td(p.lat.toFixed(5) + ', ' + p.long.toFixed(5), 'n');
tr.style.cursor = 'pointer'; tr.onclick = () => { map.setView([p.lat, p.long], 14); el.scrollIntoView({ block: 'center' }); };
return tr;
}));
}
$('sp-wilayah').onchange = (e) => { S.wilayah = e.target.value; muat(); };
$('sp-late').onchange = (e) => { S.late = e.target.value; muat(); };
['low', 'medium', 'high'].forEach((c) => { $('sp-k-' + c).onchange = (e) => { if (e.target.checked) S.konf.add(c); else S.konf.delete(c); gambar(); }; });
$('sp-baluran-btn').onclick = () => map.fitBounds(BALURAN);
$('sp-semua-btn').onclick = () => { const b = titik.getLayers().map((m) => m.getLatLng()); if (b.length) map.fitBounds(L.latLngBounds(b).pad(0.1)); };
$('sp-muat').onclick = muat;
window.SP = { awal: () => { map.invalidateSize(); if (!S.dipas && el.clientWidth > 0) { S.dipas = true; map.fitBounds(BALURAN); } } };
muat();
setInterval(muat, 10 * 60 * 1000);
})();
