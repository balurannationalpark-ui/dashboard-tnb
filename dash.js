// Runtime kecil pengganti platform dashboard Claude: loader, calc, draw, params.
// Data dibaca langsung dari Google Sheets yang di-"Publish to web" (lihat config.js).
(function () {
const loaders = new Map(), calcs = new Map(), draws = [], state = new Map();
const params = { tahun: String(new Date().getFullYear()), bulan: '', resor: '' };
const h = (location.hash || '').match(/tahun=(\d{4})/); if (h) params.tahun = h[1];
// Filter bulan dan resor: diterapkan pada data sebelum dihitung oleh calc lain
const SARING = new Set(['laporan_kejadian', 'pelanggaran', 'pnbp', 'potensi', 'titik_koordinat']);
const utuh = new Map();
const resKey = (v) => String(v || '').toLowerCase().replace(/^(rptn|resort|resor)\s*/, '').replace(/[^a-z0-9]/g, '');
function saring(id, st) {
if (!SARING.has(id) || st.status !== 'ok' || !Array.isArray(st.data)) return st;
utuh.set(id, st.data);
const b = Number(params.bulan) || 0, rk = params.resor;
if (!b && !rk) return st;
const data = st.data.filter((r) => {
if (b) { const m = r.Tanggal ? Number(String(r.Tanggal).slice(5, 7)) : r.Bulan != null ? Number(r.Bulan) : null; if (m != null && m !== b) return false; }
if (rk && 'Resort' in r && resKey(r.Resort) !== rk) return false;
return true;
});
return { ...st, data };
}
const dash = {
colors: ['#2f8a5b', '#d17a22', '#3b6fb6', '#8e5bb5', '#c0504d', '#7a8b2f'],
loader(id, o) { loaders.set(id, o); },
calc(id, o) { calcs.set(id, o); },
draw(name, o) {
if (typeof o === 'function' || (o && (o.mount || o.update))) { draws.push({ name, o }); return; }
schedule(name);
},
params() { return { ...params }; },
setParams(p) { Object.assign(params, p); recalc(); },
setLink(tab) { try { history.replaceState(null, '', '#' + tab); } catch (e) {} },
data(id) { return state.get(id) || { status: 'loading', data: null }; },
resKey,
// daftar resor dari semua data (sebelum difilter): [{kunci, nama}]
resorList() {
const m = new Map();
['laporan_kejadian', 'pelanggaran', 'potensi', 'titik_koordinat'].forEach((id) => (utuh.get(id) || []).forEach((r) => {
const raw = String(r.Resort || '').trim(); const k = resKey(raw); if (!k) return;
const nama = /^rptn\s*/i.test(raw) ? 'Resort ' + raw.replace(/^rptn\s*/i, '') : raw;
if (!m.has(k) || (/^resort /i.test(nama) && nama.length > m.get(k).length)) m.set(k, nama);
}));
return [...m.entries()].map(([kunci, nama]) => ({ kunci, nama })).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
},
};
window.dash = dash;
// CSV -> array of arrays
function parseCSV(t) {
const rows = []; let row = [], cell = '', q = false;
for (let i = 0; i < t.length; i++) {
const c = t[i];
if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
else if (c === '"') q = true;
else if (c === ',') { row.push(cell); cell = ''; }
else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
else if (c !== '\r') cell += c;
}
if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
return rows;
}
const csvCache = new Map();
function fetchCSV(url) {
return fetch(url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then((t) => {
if (/^\s*</.test(t)) throw new Error('Sheet belum dipublikasikan ke web');
return parseCSV(t);
});
}
// url boleh berupa daftar alamat: dicoba berurutan sampai ada yang berhasil
function getCSV(url) {
const list = Array.isArray(url) ? url : [url];
const key = list.join(' | ');
if (!csvCache.has(key)) csvCache.set(key, list.slice(1).reduce((p, u) => p.catch(() => fetchCSV(u)), fetchCSV(list[0])));
return csvCache.get(key);
}
function sheetUrl(src) {
if (src.csv) return src.csv;
return 'https://docs.google.com/spreadsheets/d/' + src.id + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(src.sheet);
}
function trimRows(v) { let n = v.length; while (n > 1 && v[n - 1].every((c) => String(c).trim() === '')) n--; return v.slice(0, n); }
const raw = new Map();
async function load(id) {
const src = (window.DASH_SOURCES || {})[id];
const L = loaders.get(id);
try {
if (!src) throw new Error('Sumber data "' + id + '" belum diatur di config.js');
let v = await getCSV(sheetUrl(src));
if (src.cols) v = v.map((r) => src.cols.map((i) => (r[i] == null ? '' : r[i])));
v = trimRows(v);
const out = L.fn({ answer: { values: v } });
raw.set(id, { status: 'ok', data: out && out.rows ? out.rows : out });
} catch (e) {
console.error(id, e);
raw.set(id, { status: 'error', data: null, error: e });
}
}
function recalc() {
raw.forEach((v, k) => state.set(k, saring(k, v)));
const order = [...calcs.keys()];
let guard = 0, left = order.slice();
while (left.length && guard++ < 50) {
left = left.filter((id) => {
const c = calcs.get(id);
const ins = c.inputs.map((i) => state.get(i) || (calcs.has(i) && left.includes(i) ? null : { status: 'loading' }));
if (ins.some((s) => s === null)) return true;
if (ins.some((s) => s.status === 'error')) { state.set(id, { status: 'error', data: null }); return false; }
if (ins.some((s) => s.status !== 'ok')) { state.set(id, { status: 'loading', data: null }); return false; }
try { state.set(id, saring(id, { status: 'ok', data: c.fn(...ins.map((s) => s.data)) })); }
catch (e) { console.error(id, e); state.set(id, { status: 'error', data: null }); }
return false;
});
}
renderAll();
}
const made = new Map();
function render(d) {
document.querySelectorAll('[data-draw="' + d.name + '"]').forEach((el) => {
try {
if (typeof d.o === 'function') d.o(el);
else { if (!made.has(el)) made.set(el, d.o.mount ? d.o.mount(el) : null); d.o.update && d.o.update(el, made.get(el)); }
} catch (e) { console.error(d.name, e); }
});
}
function renderAll() { draws.forEach(render); }
const pending = new Set(); let raf = 0;
function schedule(name) { pending.add(name); if (!raf) raf = (document.hidden ? (f) => setTimeout(f, 0) : requestAnimationFrame)(() => { raf = 0; draws.filter((d) => pending.has(d.name)).forEach(render); pending.clear(); }); }
dash.start = async function () {
renderAll();
await Promise.all([...loaders.keys()].map((id) => load(id).then(recalc)));
let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(renderAll, 150); });
document.querySelectorAll('.btn-tab').forEach((b) => b.addEventListener('click', () => setTimeout(renderAll, 0)));
};
})();
