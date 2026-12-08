dash.loader('potensi', {
description: 'Baris pertama tab menjadi nama kolom. Angka format Indonesia (titik ribuan, koma desimal) diubah menjadi angka. Baris kosong dilewati.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
const NUM = ['Tahun', 'Jumlah'], DATE = [];
const num = (c) => { let s = c.replace(/[^0-9,.\-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = Number(s); return s === '' || isNaN(n) ? null : n; };
const iso = (s) => { let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); return s; };
const rows = v.slice(1).filter((r) => r.some((c) => String(c).trim() !== '')).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : NUM.includes(h) ? num(c) : DATE.includes(h) ? iso(c) : c; }); return o; });
return { columns: head, rows };
},
});
dash.loader('lk_nomor', {
description: 'Baris pertama menjadi nama kolom. Semua baris dipertahankan (juga yang kosong) agar urutannya sejajar dengan kolom LK lain.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
return { columns: head, rows: v.slice(1).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : c; }); return o; }) };
},
});
dash.loader('kejadian', {
description: 'Baris pertama menjadi nama kolom. Semua baris dipertahankan (juga yang kosong) agar urutannya sejajar dengan kolom LK lain.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
return { columns: head, rows: v.slice(1).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : c; }); return o; }) };
},
});
dash.loader('lk_lokasi', {
description: 'Baris pertama menjadi nama kolom. Semua baris dipertahankan (juga yang kosong) agar urutannya sejajar dengan kolom LK lain.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
return { columns: head, rows: v.slice(1).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : c; }); return o; }) };
},
});
dash.loader('lk_jenis', {
description: 'Baris pertama menjadi nama kolom. Semua baris dipertahankan (juga yang kosong) agar urutannya sejajar dengan kolom LK lain.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
return { columns: head, rows: v.slice(1).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : c; }); return o; }) };
},
});
dash.loader('lk_luas', {
description: 'Baris pertama menjadi nama kolom. Semua baris dipertahankan (juga yang kosong) agar urutannya sejajar dengan kolom LK lain.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
return { columns: head, rows: v.slice(1).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : c; }); return o; }) };
},
});
dash.loader('lk_proses', {
description: 'Baris pertama menjadi nama kolom. Semua baris dipertahankan (juga yang kosong) agar urutannya sejajar dengan kolom LK lain.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
return { columns: head, rows: v.slice(1).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : c; }); return o; }) };
},
});
dash.calc('laporan_kejadian', {
title: 'Laporan Kejadian (gabungan kolom)',
description: 'Menyatukan kolom-kolom tab Form Responses 1 per baris: tanggal dari Waktu Kejadian (hh/bb/tttt), nomor LK, SPTN, RPTN (sebagai Resort), grid, koordinat, jenis kejadian, luas kebakaran dan status pro justisia. Baris tanpa tanggal dilewati. Koordinat di luar sekitar kawasan Baluran (lintang -8,1 s.d. -7,6; bujur 114,2 s.d. 114,6) dikosongkan.',
inputs: ['lk_nomor', 'kejadian', 'lk_lokasi', 'lk_jenis', 'lk_luas', 'lk_proses'],
fn: (nomor, waktu, lokasi, jenis, luas, proses) => {
const num = (c) => { if (c == null) return null; let s = String(c).replace(/[^0-9,.\-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = Number(s); return s === '' || s === '-' || isNaN(n) ? null : n; };
const koord = (c) => { if (c == null) return null; let s = String(c).replace(/\s/g, ''); if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.'); const n = Number(s); return s === '' || isNaN(n) ? null : n; };
const iso = (s) => { s = String(s || '').trim(); let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); return null; };
const bersih = (v) => { const t = String(v == null ? '' : v).trim(); return t === '' || /^#N\/A$/i.test(t) || t === '-' ? null : t; };
const out = [];
waktu.forEach((w, i) => {
const t = iso(w && w['Waktu Kejadian']);
if (!t || t < '2000') return;
const n = nomor[i] || {}, l = lokasi[i] || {}, j = jenis[i] || {}, z = luas[i] || {}, p = proses[i] || {};
const lat = koord(l['Titik Koordinat S']), lon = koord(l['Titik Koordinat E']);
const ok = lat != null && lon != null && lat > -8.1 && lat < -7.6 && lon > 114.2 && lon < 114.6;
const pj = bersih(p['PRO JUSTISIA']);
out.push({
Tanggal: t,
'Nomor LK': bersih(n['Nomor LK Final']),
SPTN: bersih(n['SPTN']),
Resort: bersih(n['RPTN']),
'Jenis Kejadian': bersih(j['Jenis Kejadian']) || '(tanpa jenis)',
'Luas (ha)': num(z['Luas Kebakaran (Ha)']),
Grid: bersih(l['Nomor Grid']),
Latitude: ok ? lat : null,
Longitude: ok ? lon : null,
'Pro Justisia': pj == null ? null : /^pro/i.test(pj) ? 'Ya' : 'Tidak',
});
});
return out;
},
});
dash.loader('pelanggaran', {
description: 'Baris pertama tab menjadi nama kolom. Angka format Indonesia (titik ribuan, koma desimal) diubah menjadi angka; tanggal hh/bb/tttt diubah ke tttt-bb-hh. Baris kosong dilewati.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
const NUM = ['Jumlah Pelaku'], DATE = ['Tanggal'];
const num = (c) => { let s = c.replace(/[^0-9,.\-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = Number(s); return s === '' || isNaN(n) ? null : n; };
const iso = (s) => { let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); return s; };
const rows = v.slice(1).filter((r) => r.some((c) => String(c).trim() !== '')).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : NUM.includes(h) ? num(c) : DATE.includes(h) ? iso(c) : c; }); return o; });
return { columns: head, rows };
},
});
dash.loader('pnbp', {
description: 'Baris pertama tab menjadi nama kolom. Angka format Indonesia (titik ribuan, koma desimal) diubah menjadi angka. Baris kosong dilewati.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
const NUM = ['Tahun', 'Bulan', 'Volume', 'Nilai (Rp)'], DATE = [];
const num = (c) => { let s = c.replace(/[^0-9,.\-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = Number(s); return s === '' || isNaN(n) ? null : n; };
const iso = (s) => { let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); return s; };
const rows = v.slice(1).filter((r) => r.some((c) => String(c).trim() !== '')).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : NUM.includes(h) ? num(c) : DATE.includes(h) ? iso(c) : c; }); return o; });
return { columns: head, rows };
},
});
dash.loader('target_pnbp', {
description: 'Baris pertama tab menjadi nama kolom. Angka format Indonesia (titik ribuan, koma desimal) diubah menjadi angka. Baris kosong dilewati.',
fn: ({ answer }) => {
const a = answer && answer.values ? answer : (answer && answer.content) || answer || {};
if (a.error) throw new Error(a.error.message || String(a.error));
const v = Array.isArray(a.values) ? a.values : [];
const head = (v[0] || []).map((h) => String(h).trim());
const NUM = ['Tahun', 'Target (Rp)'], DATE = [];
const num = (c) => { let s = c.replace(/[^0-9,.\-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = Number(s); return s === '' || isNaN(n) ? null : n; };
const iso = (s) => { let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); return s; };
const rows = v.slice(1).filter((r) => r.some((c) => String(c).trim() !== '')).map((r) => { const o = {}; head.forEach((h, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o[h] = c === '' ? null : NUM.includes(h) ? num(c) : DATE.includes(h) ? iso(c) : c; }); return o; });
return { columns: head, rows };
},
});
dash.calc('ringkasan', {
title: 'Ringkasan tahun terpilih',
description: 'Total PNBP, capaian target, kejadian, pelanggaran dan potensi untuk tahun yang dipilih.',
inputs: ['laporan_kejadian', 'pelanggaran', 'pnbp', 'target_pnbp', 'potensi'],
fn: (kejadian, pelanggaran, pnbp, target, potensi) => {
const th = String(dash.params().tahun || '');
const sum = (a, k) => a.reduce((s, r) => s + (Number(r[k]) || 0), 0);
const kj = kejadian.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th);
const karh = kj.filter((r) => /kebakaran/i.test(r['Jenis Kejadian'] || ''));
const pl = pelanggaran.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th);
const pn = pnbp.filter((r) => String(r['Tahun']) === th);
const lastM = pn.reduce((m, r) => Math.max(m, Number(r['Bulan']) || 0), 0);
const prev = pnbp.filter((r) => Number(r['Tahun']) === Number(th) - 1 && Number(r['Bulan']) <= lastM);
const total = sum(pn, 'Nilai (Rp)');
const prevTotal = sum(prev, 'Nilai (Rp)');
const t = target.find((r) => String(r['Tahun']) === th);
const tgt = t ? Number(t['Target (Rp)']) || null : null;
const potYears = potensi.map((r) => Number(r['Tahun'])).filter((y) => y && y <= Number(th));
const potTh = potYears.length ? Math.max(...potYears) : null;
const pot = potensi.filter((r) => Number(r['Tahun']) === potTh);
return [{
tahun: th,
pnbp_total: total,
pnbp_target: tgt,
pnbp_persen: tgt ? Math.round(total / tgt * 1000) / 10 : null,
pnbp_bulan_terakhir: lastM || null,
pnbp_prev: prevTotal,
pnbp_yoy: prevTotal ? Math.round((total / prevTotal - 1) * 1000) / 10 : null,
wisatawan: sum(pn.filter((r) => /^Karcis Wisatawan/i.test(r['Jenis Penerimaan'] || '')), 'Volume'),
kejadian_n: kj.length,
karhutla_n: karh.length,
karhutla_ha: Math.round(sum(karh, 'Luas (ha)') * 10) / 10,
pelanggaran_n: pl.length,
pelaku_n: sum(pl, 'Jumlah Pelaku'),
proses_hukum_n: pl.filter((r) => /hukum|vonis/i.test(r['Tindak Lanjut'] || '')).length,
potensi_tahun: potTh,
potensi_n: pot.length,
fauna_dilindungi: pot.filter((r) => r['Kategori'] === 'Fauna' && /^dilindungi$/i.test(r['Status Perlindungan'] || '')).length,
}];
},
});
dash.calc('bulanan', {
title: 'Rekap per bulan',
description: 'Jumlah kejadian, pelanggaran, luas karhutla dan PNBP per bulan untuk tahun yang dipilih, dengan PNBP tahun sebelumnya.',
inputs: ['laporan_kejadian', 'pelanggaran', 'pnbp'],
fn: (kejadian, pelanggaran, pnbp) => {
const th = String(dash.params().tahun || '');
const nama = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const ym = (r) => String(r['Tanggal'] || '');
const pnTh = pnbp.filter((r) => String(r['Tahun']) === th);
const lastM = pnTh.reduce((m, r) => Math.max(m, Number(r['Bulan']) || 0), 0);
let kum = 0;
return nama.map((n, i) => {
const mm = String(i + 1).padStart(2, '0');
const kj = kejadian.filter((r) => ym(r).slice(0, 7) === th + '-' + mm);
const pl = pelanggaran.filter((r) => ym(r).slice(0, 7) === th + '-' + mm);
const pn = pnTh.filter((r) => Number(r['Bulan']) === i + 1).reduce((s, r) => s + (Number(r['Nilai (Rp)']) || 0), 0);
const pv = pnbp.filter((r) => Number(r['Tahun']) === Number(th) - 1 && Number(r['Bulan']) === i + 1).reduce((s, r) => s + (Number(r['Nilai (Rp)']) || 0), 0);
kum += pn;
return {
Bulan: n,
Kejadian: kj.length,
Pelanggaran: pl.length,
'Karhutla (ha)': Math.round(kj.filter((r) => /kebakaran/i.test(r['Jenis Kejadian'] || '')).reduce((s, r) => s + (Number(r['Luas (ha)']) || 0), 0) * 10) / 10,
PNBP: pn,
'PNBP tahun lalu': pv,
'PNBP kumulatif': i + 1 <= lastM ? kum : null,
};
});
},
});
dash.calc('kejadian_jenis', {
title: 'Kejadian per jenis',
description: 'Jumlah kejadian dan luas karhutla per jenis kejadian untuk tahun yang dipilih.',
inputs: ['laporan_kejadian'],
fn: (kejadian) => {
const th = String(dash.params().tahun || '');
const m = new Map();
kejadian.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th).forEach((r) => {
const k = r['Jenis Kejadian'] || '(tanpa jenis)';
const o = m.get(k) || { 'Jenis Kejadian': k, Jumlah: 0, 'Luas (ha)': 0 };
o.Jumlah += 1; o['Luas (ha)'] = Math.round((o['Luas (ha)'] + (Number(r['Luas (ha)']) || 0)) * 10) / 10;
m.set(k, o);
});
return [...m.values()].sort((a, b) => b.Jumlah - a.Jumlah);
},
});
dash.calc('pelanggaran_jenis', {
title: 'Pelanggaran per jenis',
description: 'Jumlah kasus dan pelaku per jenis pelanggaran untuk tahun yang dipilih.',
inputs: ['pelanggaran'],
fn: (pelanggaran) => {
const th = String(dash.params().tahun || '');
const m = new Map();
pelanggaran.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th).forEach((r) => {
const k = r['Jenis Pelanggaran'] || '(tanpa jenis)';
const o = m.get(k) || { 'Jenis Pelanggaran': k, Kasus: 0, Pelaku: 0 };
o.Kasus += 1; o.Pelaku += Number(r['Jumlah Pelaku']) || 0;
m.set(k, o);
});
return [...m.values()].sort((a, b) => b.Kasus - a.Kasus);
},
});
dash.calc('tindak_lanjut', {
title: 'Pelanggaran per tindak lanjut',
description: 'Jumlah kasus pelanggaran menurut tahap tindak lanjut untuk tahun yang dipilih.',
inputs: ['pelanggaran'],
fn: (pelanggaran) => {
const th = String(dash.params().tahun || '');
const urutan = ['Pembinaan', 'Penyelidikan', 'Proses Hukum', 'Vonis'];
const m = new Map(urutan.map((k) => [k, 0]));
pelanggaran.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th).forEach((r) => {
const k = r['Tindak Lanjut'] || '(belum diisi)';
m.set(k, (m.get(k) || 0) + 1);
});
return [...m.entries()].map(([k, v]) => ({ 'Tindak Lanjut': k, Kasus: v }));
},
});
dash.calc('per_resort', {
title: 'Rekap per resort',
description: 'Jumlah kejadian, luas karhutla dan pelanggaran per resort untuk tahun yang dipilih.',
inputs: ['laporan_kejadian', 'pelanggaran'],
fn: (kejadian, pelanggaran) => {
const th = String(dash.params().tahun || '');
const m = new Map();
const get = (r) => {
const k = r['Resort'] || '(tanpa resort)';
if (!m.has(k)) m.set(k, { SPTN: r['SPTN'] || '', Resort: k, Kejadian: 0, 'Karhutla (ha)': 0, Pelanggaran: 0 });
return m.get(k);
};
kejadian.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th).forEach((r) => {
const o = get(r); o.Kejadian += 1;
if (/kebakaran/i.test(r['Jenis Kejadian'] || '')) o['Karhutla (ha)'] = Math.round((o['Karhutla (ha)'] + (Number(r['Luas (ha)']) || 0)) * 10) / 10;
});
pelanggaran.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th).forEach((r) => { get(r).Pelanggaran += 1; });
return [...m.values()].sort((a, b) => a.SPTN.localeCompare(b.SPTN) || a.Resort.localeCompare(b.Resort));
},
});
dash.calc('pnbp_jenis', {
title: 'PNBP per jenis penerimaan',
description: 'Total nilai dan volume PNBP per jenis penerimaan untuk tahun yang dipilih.',
inputs: ['pnbp'],
fn: (pnbp) => {
const th = String(dash.params().tahun || '');
const m = new Map();
pnbp.filter((r) => String(r['Tahun']) === th).forEach((r) => {
const k = r['Jenis Penerimaan'] || '(tanpa jenis)';
const o = m.get(k) || { 'Jenis Penerimaan': k, 'Nilai (Rp)': 0, Volume: 0, Satuan: r['Satuan'] || '' };
o['Nilai (Rp)'] += Number(r['Nilai (Rp)']) || 0; o.Volume += Number(r['Volume']) || 0;
m.set(k, o);
});
return [...m.values()].sort((a, b) => b['Nilai (Rp)'] - a['Nilai (Rp)']);
},
});
dash.calc('potensi_kategori', {
title: 'Potensi per kategori',
description: 'Jumlah jenis/objek potensi per kategori dari inventarisasi terbaru sampai tahun yang dipilih.',
inputs: ['potensi'],
fn: (potensi) => {
const th = Number(dash.params().tahun || 0);
const ys = potensi.map((r) => Number(r['Tahun'])).filter((y) => y && y <= th);
const potTh = ys.length ? Math.max(...ys) : null;
const m = new Map();
potensi.filter((r) => Number(r['Tahun']) === potTh).forEach((r) => {
const k = r['Kategori'] || '(tanpa kategori)';
m.set(k, (m.get(k) || 0) + 1);
});
return [...m.entries()].map(([k, v]) => ({ Kategori: k, Jumlah: v })).sort((a, b) => b.Jumlah - a.Jumlah);
},
});
dash.calc('daftar_potensi', {
title: 'Daftar potensi',
description: 'Baris potensi dari inventarisasi terbaru sampai tahun yang dipilih.',
inputs: ['potensi'],
fn: (potensi) => {
const th = Number(dash.params().tahun || 0);
const ys = potensi.map((r) => Number(r['Tahun'])).filter((y) => y && y <= th);
const potTh = ys.length ? Math.max(...ys) : null;
return potensi.filter((r) => Number(r['Tahun']) === potTh);
},
});
dash.calc('daftar_kejadian', {
title: 'Daftar kejadian',
description: 'Baris kejadian pada tahun yang dipilih, diurutkan dari yang terbaru, dengan nomor urut.',
inputs: ['laporan_kejadian'],
fn: (kejadian) => {
const th = String(dash.params().tahun || '');
return kejadian.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th)
.sort((a, b) => String(b['Tanggal']).localeCompare(String(a['Tanggal'])))
.map((r, i) => ({ No: i + 1, ...r }));
},
});
dash.calc('daftar_pelanggaran', {
title: 'Daftar pelanggaran',
description: 'Baris pelanggaran pada tahun yang dipilih, diurutkan dari yang terbaru, dengan nomor urut.',
inputs: ['pelanggaran'],
fn: (pelanggaran) => {
const th = String(dash.params().tahun || '');
return pelanggaran.filter((r) => String(r['Tanggal'] || '').slice(0, 4) === th)
.sort((a, b) => String(b['Tanggal']).localeCompare(String(a['Tanggal'])))
.map((r, i) => ({ No: i + 1, ...r }));
},
});
dash.calc('kejadian_ringkas', {
title: 'Ringkasan kejadian tahun terpilih',
description: 'Jumlah laporan kejadian, karhutla dan luasnya, illegal logging, perburuan liar, kematian satwa dan kasus pro justisia pada tahun yang dipilih, dibanding periode yang sama tahun sebelumnya.',
inputs: ['laporan_kejadian'],
fn: (kejadian) => {
const th = String(dash.params().tahun || '');
const kj = kejadian.filter((r) => r['Tanggal'].slice(0, 4) === th);
const akhir = kj.reduce((m, r) => (r['Tanggal'] > m ? r['Tanggal'] : m), '');
const batasLalu = akhir ? String(Number(th) - 1) + akhir.slice(4) : '';
const lalu = kejadian.filter((r) => r['Tanggal'].slice(0, 4) === String(Number(th) - 1) && r['Tanggal'] <= batasLalu);
const jn = (re) => kj.filter((r) => re.test(r['Jenis Kejadian'])).length;
const karh = kj.filter((r) => /kebakaran/i.test(r['Jenis Kejadian']));
return [{
tahun: th,
total: kj.length,
sampai: akhir || null,
total_lalu: lalu.length,
perubahan_pct: lalu.length ? Math.round((kj.length / lalu.length - 1) * 1000) / 10 : null,
karhutla_n: karh.length,
karhutla_ha: Math.round(karh.reduce((s, r) => s + (Number(r['Luas (ha)']) || 0), 0) * 100) / 100,
logging_n: jn(/illegal logging/i),
buru_n: jn(/perburuan/i),
satwa_mati_n: jn(/kematian satwa/i),
projustisia_n: kj.filter((r) => r['Pro Justisia'] === 'Ya').length,
}];
},
});
dash.calc('kejadian_bulan_jenis', {
title: 'Kejadian per bulan menurut jenis',
description: 'Jumlah laporan kejadian per bulan pada tahun yang dipilih, dipecah menjadi Kebakaran Hutan, Illegal Logging, Perburuan Liar, Kematian Satwa dan Lainnya (Lain-lain, Kayu Rencek, Pohon roboh dan sejenisnya).',
inputs: ['laporan_kejadian'],
fn: (kejadian) => {
const th = String(dash.params().tahun || '');
const nama = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const grup = (j) => (/kebakaran/i.test(j) ? 'Kebakaran Hutan' : /illegal logging/i.test(j) ? 'Illegal Logging' : /perburuan/i.test(j) ? 'Perburuan Liar' : /kematian satwa/i.test(j) ? 'Kematian Satwa' : 'Lainnya');
const rows = nama.map((n) => ({ Bulan: n, 'Kebakaran Hutan': 0, 'Illegal Logging': 0, 'Perburuan Liar': 0, 'Kematian Satwa': 0, Lainnya: 0, Total: 0 }));
kejadian.filter((r) => r['Tanggal'].slice(0, 4) === th).forEach((r) => { const o = rows[Number(r['Tanggal'].slice(5, 7)) - 1]; if (!o) return; o[grup(r['Jenis Kejadian'])] += 1; o.Total += 1; });
return rows;
},
});
dash.calc('kejadian_tahunan', {
title: 'Kejadian per tahun menurut jenis',
description: 'Jumlah laporan kejadian per tahun untuk semua tahun yang ada di sheet, dipecah menurut kelompok jenis kejadian.',
inputs: ['laporan_kejadian'],
fn: (kejadian) => {
const grup = (j) => (/kebakaran/i.test(j) ? 'Kebakaran Hutan' : /illegal logging/i.test(j) ? 'Illegal Logging' : /perburuan/i.test(j) ? 'Perburuan Liar' : /kematian satwa/i.test(j) ? 'Kematian Satwa' : 'Lainnya');
const m = new Map();
kejadian.forEach((r) => { const y = r['Tanggal'].slice(0, 4); if (!m.has(y)) m.set(y, { Tahun: y, 'Kebakaran Hutan': 0, 'Illegal Logging': 0, 'Perburuan Liar': 0, 'Kematian Satwa': 0, Lainnya: 0, Total: 0 }); const o = m.get(y); o[grup(r['Jenis Kejadian'])] += 1; o.Total += 1; });
return [...m.values()].sort((a, b) => a.Tahun.localeCompare(b.Tahun));
},
});
dash.calc('kejadian_rptn', {
title: 'Kejadian per RPTN',
description: 'Jumlah laporan kejadian, jumlah dan luas kebakaran hutan per RPTN pada tahun yang dipilih, diurutkan dari yang terbanyak.',
inputs: ['laporan_kejadian'],
fn: (kejadian) => {
const th = String(dash.params().tahun || '');
const m = new Map();
kejadian.filter((r) => r['Tanggal'].slice(0, 4) === th).forEach((r) => {
const k = r['Resort'] || '(RPTN tidak diisi)';
if (!m.has(k)) m.set(k, { RPTN: k, SPTN: r['SPTN'] || '', Jumlah: 0, Kebakaran: 0, 'Luas (ha)': 0 });
const o = m.get(k); o.Jumlah += 1;
if (/kebakaran/i.test(r['Jenis Kejadian'])) { o.Kebakaran += 1; o['Luas (ha)'] = Math.round((o['Luas (ha)'] + (Number(r['Luas (ha)']) || 0)) * 100) / 100; }
});
return [...m.values()].sort((a, b) => b.Jumlah - a.Jumlah);
},
});
