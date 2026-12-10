dash.loader('titik_koordinat', {
fn: ({ answer }) => {
const v = Array.isArray(answer.values) ? answer.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
const koord = (c) => { let s = c.replace(/\s/g, ''); if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.'); const n = Number(s); return s === '' || isNaN(n) ? null : n; };
const iso = (s) => { let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); return s; };
const rows = v.slice(1).filter((r) => r.some((c) => String(c).trim() !== '')).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : (h === 'Latitude' || h === 'Longitude') ? koord(c) : h === 'Tanggal' ? iso(c) : c; }); return o; });
return { columns: head, rows };
},
});
dash.calc('titik_peta', {
inputs: ['titik_koordinat', 'laporan_kejadian'],
fn: (titik, kejadian) => {
const th = String(dash.params().tahun || '');
const grup = (j) => (/kebakaran/i.test(j || '') ? 'Kebakaran Hutan' : /illegal logging/i.test(j || '') ? 'Illegal Logging' : /perburuan/i.test(j || '') ? 'Perburuan Liar' : /kematian satwa/i.test(j || '') ? 'Kematian Satwa' : 'Kejadian lainnya');
const a = titik.filter((r) => typeof r['Latitude'] === 'number' && typeof r['Longitude'] === 'number' && Math.abs(r['Latitude']) <= 90 && Math.abs(r['Longitude']) <= 180);
const b = kejadian.filter((r) => r['Tanggal'].slice(0, 4) === th && r['Latitude'] != null && r['Longitude'] != null).map((r) => ({
'Nama Titik': r['Nomor LK'] || 'Laporan kejadian', Kategori: grup(r['Jenis Kejadian']), Latitude: r['Latitude'], Longitude: r['Longitude'], Tanggal: r['Tanggal'], SPTN: r['SPTN'], Resort: r['Resort'],
Keterangan: [r['Jenis Kejadian'], r['Grid'] ? 'Grid ' + r['Grid'] : '', r['Luas (ha)'] != null ? String(r['Luas (ha)']).replace('.', ',') + ' ha' : ''].filter(Boolean).join(' · '),
}));
return a.concat(b).map((r, i) => ({ No: i + 1, ...r }));
},
});
dash.calc('titik_kategori', {
inputs: ['titik_peta'],
fn: (titik) => { const m = new Map(); titik.forEach((r) => { const k = r['Kategori'] || 'Lainnya'; m.set(k, (m.get(k) || 0) + 1); }); return [...m.entries()].map(([k, v]) => ({ Kategori: k, Jumlah: v })); },
});
(function () {
const PT = { hiddenKat: new Set(), lapisan: new Map() };
const WARNA = { 'Karhutla': '#d7301f', 'Konflik Satwa': '#f28e2b', 'Pelanggaran': '#8e44ad', 'Pos Jaga': '#1f5e3f', 'Sumber Air': '#1f78b4', 'Kamera Jebak': '#8c6d31', 'Objek Wisata': '#13a89e', 'Kejadian lainnya': '#7f8c8d' };
PT.warna = (k) => { if (WARNA[k]) return WARNA[k]; const i = ['Kebakaran Hutan', 'Illegal Logging', 'Perburuan Liar', 'Kematian Satwa'].indexOf(k); return i >= 0 ? dash.colors[i] : '#7f8c8d'; };
window.PT = PT;
const el = document.getElementById('lmap');
if (!el || !window.L) return;
const map = L.map(el, { zoomControl: true, attributionControl: true }).fitBounds([[-7.99, 114.27], [-7.70, 114.53]]);
  PT.awal = () => { map.invalidateSize(); if (el.clientWidth > 0 && !PT.dipas) { PT.dipas = true; map.fitBounds([[-7.99, 114.27], [-7.70, 114.53]]); } };
PT.lmap = map;
GEO.klikTetap(map);
GEO.logo(map);
map.createPane('titik'); map.getPane('titik').style.zIndex = 450;
const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">kontributor OpenStreetMap</a>' });
const esri = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Citra &copy; Esri, Maxar, Earthstar Geographics, dan komunitas pengguna GIS' });
const esriLabel = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Label &copy; Esri' });
const topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: 'Peta &copy; OpenTopoMap (CC-BY-SA), data &copy; OpenStreetMap' });
esri.addTo(map);
const satLabel = L.layerGroup([L.tileLayer(esri._url, esri.options), L.tileLayer(esriLabel._url, esriLabel.options)]);
const bases = { 'Citra satelit (Esri)': esri, 'Citra satelit + label': satLabel, 'OpenStreetMap': osm, 'Topografi (OpenTopoMap)': topo };
const overlays = {};
const titik = L.layerGroup().addTo(map);
overlays['Titik koordinat dan LK'] = titik;
const ctl = L.control.layers(bases, overlays, { collapsed: false, position: 'topright' }).addTo(map);
L.control.scale({ imperial: false }).addTo(map);
(window.PETA_LAPISAN || []).forEach((cfg) => {
fetch(cfg.berkas).then((r) => r.json()).then((gj) => {
const lyr = L.geoJSON(gj, {
style: (f) => ({ color: window.warnaLapisan(cfg, f), weight: cfg.grid ? 1 : cfg.tebal || 2.5, fill: !cfg.warnaFitur, fillOpacity: cfg.grid ? 0.02 : 0.08 }),
onEachFeature: (f, l) => { const p = f.properties || {}; if (cfg.grid) { l.bindTooltip(() => '<b>Grid ' + esc(p.name) + '</b>' + (GEO.resorPetak(l) ? '<br>' + esc(GEO.resorPetak(l)) : ''), { sticky: true }); return; } const t = Object.entries(p).filter(([, v]) => v).slice(0, 5).map(([k, v]) => k + ': ' + v).join('<br>'); if (t) l.bindTooltip('<b>' + esc(cfg.nama) + '</b><br>' + esc2(t), { sticky: true }); },
});
if (cfg.tampil) lyr.addTo(map);
if (cfg.warnaFitur) lyr.bringToFront();
ctl.addOverlay(lyr, cfg.nama);
if (cfg.warnaFitur) legendaLapisan(map, cfg);
PT.lapisan.set(cfg.id, lyr);
}).catch((e) => console.warn('Lapisan gagal dimuat', cfg.berkas, e));
});
function legendaLapisan(m, cfg) {
const c = L.control({ position: 'bottomright' });
c.onAdd = () => { const d = L.DomUtil.create('div', 'lg-resor'); d.innerHTML = '<b>' + esc(cfg.nama) + '</b>' + Object.entries(cfg.warnaFitur).map(([n, w]) => '<span><i style="border-color:' + w + '"></i>' + esc(n) + '</span>').join(''); return d; };
c.addTo(m);
}
window.legendaLapisan = legendaLapisan;
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function esc2(s) { return s.split('<br>').map(esc).join('<br>'); }
PT.esc = esc;
PT.titik = titik;
})();
dash.draw('peta', (el) => {
const PT = window.PT; if (!PT || !PT.titik) return;
const s = dash.data('titik_peta');
PT.titik.clearLayers();
if (s.status !== 'ok') return;
s.data.filter((r) => !PT.hiddenKat.has(r['Kategori'] || 'Lainnya')).forEach((r) => {
const m = L.circleMarker([r['Latitude'], r['Longitude']], { pane: 'titik', radius: 6, color: '#fff', weight: 1.5, fillColor: PT.warna(r['Kategori']), fillOpacity: 0.95 });
const lines = [r['Nama Titik'] || '(tanpa nama)', (r['Kategori'] || '') + (r['Tanggal'] ? ' · ' + r['Tanggal'] : ''), r['Latitude'].toFixed(5) + ', ' + r['Longitude'].toFixed(5), r['Resort'], r['Keterangan']].filter(Boolean);
m.bindTooltip(lines.map((t, i) => (i === 0 ? '<b>' + PT.esc(t) + '</b>' : PT.esc(t))).join('<br>'));
m.addTo(PT.titik);
});
});
dash.draw('peta_legenda', (el) => {
const PT = window.PT; const s = dash.data('titik_kategori');
if (s.status !== 'ok') { el.textContent = s.status === 'error' ? 'Data titik gagal dimuat.' : 'Memuat…'; return; }
if (!s.data.length) { el.textContent = 'Belum ada titik. Isi tab Titik Koordinat di spreadsheet.'; return; }
el.replaceChildren(...s.data.map((r) => {
const lab = document.createElement('label'); lab.className = 'pt-row';
const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !PT.hiddenKat.has(r.Kategori);
cb.onchange = () => { if (cb.checked) PT.hiddenKat.delete(r.Kategori); else PT.hiddenKat.add(r.Kategori); dash.draw('peta'); };
const dot = document.createElement('i'); dot.className = 'pt-dot'; dot.style.background = PT.warna(r.Kategori);
const nm = document.createElement('span'); nm.textContent = r.Kategori;
const n = document.createElement('b'); n.textContent = r.Jumlah;
lab.append(cb, dot, nm, n); return lab;
}));
});
dash.draw('t_titik', (tb) => {
const B = window.BTN; const rows = B.tableStatus(tb, 'titik_peta', 8); if (!rows) return;
if (!rows.length) { const tr = document.createElement('tr'); B.cell(tr, 'Belum ada titik dengan koordinat lengkap.').colSpan = 8; tb.replaceChildren(tr); return; }
tb.replaceChildren(...rows.map((r) => { const tr = document.createElement('tr');
B.cell(tr, r.No, 'n'); B.cell(tr, r['Nama Titik']); const k = B.cell(tr, ''); const d = document.createElement('i'); d.className = 'pt-dot'; d.style.background = window.PT.warna(r['Kategori']); k.append(d, document.createTextNode(r['Kategori'] || ''));
B.cell(tr, r['Latitude'].toFixed(6), 'n'); B.cell(tr, r['Longitude'].toFixed(6), 'n'); B.cell(tr, r['Tanggal']); B.cell(tr, r['Resort']); B.cell(tr, r['Keterangan']); return tr; }));
});
