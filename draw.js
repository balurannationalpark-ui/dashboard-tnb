(function () {
const L = d3.formatLocale({ decimal: ',', thousands: '.', grouping: [3], currency: ['Rp ', ''] });
const fInt = L.format(',d');
const f1 = L.format(',.1f');
const f2 = L.format(',.2f');
const B = {};
B.int = (v) => (v == null || isNaN(v) ? '—' : fInt(Math.round(v)));
B.dec = (v) => (v == null || isNaN(v) ? '—' : f1(v));
B.pct = (v) => (v == null || isNaN(v) ? '—' : f1(v) + '%');
B.signedPct = (v) => (v == null || isNaN(v) ? '—' : (v > 0 ? '+' : '') + f1(v) + '%');
B.rp = (v) => {
if (v == null || isNaN(v)) return '—';
if (Math.abs(v) >= 1e9) return 'Rp ' + f2(v / 1e9) + ' miliar';
if (Math.abs(v) >= 1e6) return 'Rp ' + f1(v / 1e6) + ' juta';
return 'Rp ' + fInt(v);
};
B.rpFull = (v) => (v == null || isNaN(v) ? '—' : 'Rp ' + fInt(v));
B.juta = (v) => f1(v / 1e6);
B.bulanNama = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
B.tip = (el) => {
let t = el.querySelector('.btn-tip');
if (!t) { t = document.createElement('div'); t.className = 'btn-tip'; t.hidden = true; el.appendChild(t); }
return {
show(ev, lines) {
t.replaceChildren(...lines.map((l, i) => { const d = document.createElement('div'); d.textContent = l; if (i === 0) d.style.fontWeight = '600'; return d; }));
t.hidden = false;
const r = el.getBoundingClientRect();
let x = ev.clientX - r.left + 12, y = ev.clientY - r.top + 12;
if (x + t.offsetWidth > el.clientWidth) x = Math.max(0, ev.clientX - r.left - t.offsetWidth - 12);
t.style.left = x + 'px'; t.style.top = y + 'px';
},
hide() { t.hidden = true; },
};
};
B.message = (el, text) => {
const p = document.createElement('p'); p.className = 'btn-empty'; p.textContent = text; el.replaceChildren(p);
};
B.ready = (el, ids) => {
const st = ids.map((id) => dash.data(id));
if (st.some((s) => s.status === 'error')) { el.classList.remove('dash-skeleton'); B.message(el, 'Data gagal dimuat dari Google Sheets.'); return null; }
if (st.some((s) => s.status !== 'ok')) { el.replaceChildren(); return null; }
el.classList.remove('dash-skeleton');
return st.map((s) => s.data);
};
B.hbar = (el, rows, o) => {
if (!rows.length) { B.message(el, 'Belum ada data untuk tahun ini.'); return; }
const W = el.clientWidth || 320, bh = 22, gap = 8;
const svg = d3.create('svg').attr('role', 'img').attr('aria-label', o.aria);
el.replaceChildren(svg.node());
const meas = svg.append('g');
const lw = Math.min(W * 0.45, d3.max(rows, (r) => { const t = meas.append('text').text(r[o.label]); const w = t.node().getComputedTextLength(); t.remove(); return w; }) + 8);
meas.remove();
const vw = 64;
const x = d3.scaleLinear().domain([0, d3.max(rows, (r) => r[o.value]) || 1]).range([0, Math.max(40, W - lw - vw)]);
const H = rows.length * (bh + gap);
svg.attr('viewBox', `0 0 ${W} ${H}`).attr('height', H);
const tip = B.tip(el);
const g = svg.selectAll('g.r').data(rows).join('g').attr('class', 'r').attr('transform', (d, i) => `translate(0,${i * (bh + gap)})`);
g.append('text').attr('x', lw - 8).attr('y', bh / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text((d) => d[o.label]);
g.append('rect').attr('x', lw).attr('height', bh).attr('rx', 3).attr('width', (d) => Math.max(1, x(d[o.value]))).style('fill', o.color || dash.colors[0])
.on('mousemove', (ev, d) => tip.show(ev, [d[o.label], ...(o.tipLines ? o.tipLines(d) : [o.fmt(d[o.value])])]))
.on('mouseleave', () => tip.hide());
g.append('text').attr('x', (d) => lw + x(d[o.value]) + 6).attr('y', bh / 2).attr('dy', '0.35em').style('fill', 'var(--color-fg)').text((d) => o.fmt(d[o.value]));
};
B.vbars = (el, rows, o) => {
const W = el.clientWidth || 320, H = 240, m = { t: 10, r: 8, b: 24, l: 40 };
const svg = d3.create('svg').attr('role', 'img').attr('aria-label', o.aria).attr('viewBox', `0 0 ${W} ${H}`).attr('height', H);
el.replaceChildren(svg.node());
const x0 = d3.scaleBand().domain(rows.map((r) => r[o.x])).range([m.l, W - m.r]).padding(0.2);
const x1 = d3.scaleBand().domain(o.series.map((s) => s.key)).range([0, x0.bandwidth()]).padding(0.08);
const ymax = d3.max(rows, (r) => d3.max(o.series, (s) => r[s.key] || 0)) || 1;
const y = d3.scaleLinear().domain([0, ymax]).nice().range([H - m.b, m.t]);
const yAxis = svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat(o.yfmt || B.int));
yAxis.select('.domain').remove();
const xAxis = svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x0).tickSizeOuter(0));
if (W < 460) xAxis.selectAll('.tick text').text((d, i) => (i % 2 === 0 ? d : ''));
const tip = B.tip(el);
const g = svg.append('g').selectAll('g').data(rows).join('g').attr('transform', (d) => `translate(${x0(d[o.x])},0)`);
g.selectAll('rect').data((d) => o.series.map((s) => ({ s, d, v: d[s.key] || 0 }))).join('rect')
.attr('x', (e) => x1(e.s.key)).attr('width', x1.bandwidth()).attr('y', (e) => y(e.v)).attr('height', (e) => y(0) - y(e.v)).attr('rx', 2)
.style('fill', (e) => e.s.color)
.on('mousemove', (ev, e) => tip.show(ev, [e.d[o.x], ...o.series.map((s) => s.label + ': ' + o.fmt(e.d[s.key] || 0))]))
.on('mouseleave', () => tip.hide());
};
B.kumulatif = (el, rows, target) => {
const W = el.clientWidth || 320, H = 240, m = { t: 14, r: 8, b: 24, l: 54 };
const pts = rows.filter((r) => r['PNBP kumulatif'] != null);
const svg = d3.create('svg').attr('role', 'img').attr('aria-label', 'Garis realisasi PNBP kumulatif per bulan dibanding target tahunan').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H);
el.replaceChildren(svg.node());
if (!pts.length) { B.message(el, 'Belum ada data PNBP untuk tahun ini.'); return; }
const x = d3.scalePoint().domain(rows.map((r) => r.Bulan)).range([m.l, W - m.r]).padding(0.3);
const ymax = Math.max(target || 0, d3.max(pts, (r) => r['PNBP kumulatif'])) * 1.05;
const y = d3.scaleLinear().domain([0, ymax]).nice().range([H - m.b, m.t]);
const yAxis = svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => (v >= 1e9 ? f1(v / 1e9) + ' M' : f1(v / 1e6) + ' jt')));
yAxis.select('.domain').remove();
const xAxis = svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickSizeOuter(0));
if (W < 460) xAxis.selectAll('.tick text').text((d, i) => (i % 2 === 0 ? d : ''));
if (target) {
svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(target)).attr('y2', y(target)).style('stroke', 'var(--cds-chart-reference)').attr('stroke-dasharray', '4 3');
svg.append('text').attr('x', W - m.r).attr('y', y(target) - 5).attr('text-anchor', 'end').text('Target ' + B.rp(target));
}
svg.append('path').datum(pts).attr('fill', 'none').style('stroke', dash.colors[0]).attr('stroke-width', 2.5)
.attr('d', d3.line().x((d) => x(d.Bulan)).y((d) => y(d['PNBP kumulatif'])));
const tip = B.tip(el);
svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', (d) => x(d.Bulan)).attr('cy', (d) => y(d['PNBP kumulatif'])).attr('r', 4).style('fill', dash.colors[0])
.on('mousemove', (ev, d) => tip.show(ev, [d.Bulan, 'Kumulatif: ' + B.rpFull(d['PNBP kumulatif']), 'Bulan ini: ' + B.rpFull(d.PNBP)]))
.on('mouseleave', () => tip.hide());
};
B.JENIS = ['Kebakaran Hutan', 'Illegal Logging', 'Perburuan Liar', 'Kematian Satwa', 'Lainnya'];
B.warnaJenis = (k) => { const i = B.JENIS.indexOf(k); return i < 0 || i > 3 ? 'var(--cds-chart-muted)' : dash.colors[i]; };
B.stack = (el, rows, o) => {
const W = el.clientWidth || 320, H = 240, m = { t: 10, r: 8, b: 24, l: 36 };
const svg = d3.create('svg').attr('role', 'img').attr('aria-label', o.aria).attr('viewBox', `0 0 ${W} ${H}`).attr('height', H);
el.replaceChildren(svg.node());
const keys = o.series.map((s) => s.key);
const st = d3.stack().keys(keys).value((d, k) => d[k] || 0)(rows);
const x = d3.scaleBand().domain(rows.map((r) => r[o.x])).range([m.l, W - m.r]).padding(0.2);
const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => d3.sum(keys, (k) => r[k] || 0)) || 1]).nice().range([H - m.b, m.t]);
const yAxis = svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat(B.int));
yAxis.select('.domain').remove();
const xAxis = svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickSizeOuter(0));
if (W < 460) xAxis.selectAll('.tick text').text((d, i) => (i % 2 === 0 ? d : ''));
const tip = B.tip(el);
const col = new Map(o.series.map((s) => [s.key, s.color]));
svg.append('g').selectAll('g').data(st).join('g').style('fill', (s) => col.get(s.key))
.selectAll('rect').data((s) => s.map((p) => ({ p, k: s.key }))).join('rect')
.attr('x', (e) => x(e.p.data[o.x])).attr('width', x.bandwidth()).attr('y', (e) => y(e.p[1])).attr('height', (e) => Math.max(0, y(e.p[0]) - y(e.p[1])))
.on('mousemove', (ev, e) => tip.show(ev, [e.p.data[o.x] + ': ' + B.int(d3.sum(keys, (k) => e.p.data[k] || 0)) + ' kejadian', ...o.series.filter((s) => e.p.data[s.key]).map((s) => s.label + ': ' + B.int(e.p.data[s.key]))]))
.on('mouseleave', () => tip.hide());
};
B.cell = (tr, text, cls) => { const td = document.createElement('td'); td.textContent = text == null ? '' : String(text); if (cls) td.className = cls; tr.appendChild(td); return td; };
// Tabel daftar: 20 baris per halaman, tombol kiri, nomor halaman, tombol kanan
B.PER = 20;
B.paginate = (tb, data) => {
const key = JSON.stringify(dash.params()) + '|' + data.length;
if (tb._key !== key) { tb._key = key; tb._page = 0; }
const n = Math.max(1, Math.ceil(data.length / B.PER));
tb._page = Math.min(tb._page || 0, n - 1);
B.pager(tb, tb._page, n, data.length);
return data.slice(tb._page * B.PER, (tb._page + 1) * B.PER);
};
B.pager = (tb, page, n, total) => {
const table = tb.closest('table'); if (!table) return;
let nav = table._pager;
if (!nav) { nav = document.createElement('nav'); nav.className = 'btn-pager'; nav.setAttribute('aria-label', 'Halaman tabel'); (table.parentElement.classList.contains('btn-tablewrap') ? table.parentElement : table).after(nav); table._pager = nav; }
if (n <= 1) { nav.replaceChildren(); nav.hidden = true; return; }
nav.hidden = false;
const go = (p) => { tb._page = p; dash.draw(tb.dataset.draw); table.scrollIntoView({ block: 'nearest' }); };
const btn = (label, p, opt = {}) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.className = 'btn-pg' + (opt.cur ? ' cur' : ''); if (opt.aria) b.setAttribute('aria-label', opt.aria); if (opt.cur) b.setAttribute('aria-current', 'page'); b.disabled = !!opt.dis; if (!opt.dis && !opt.cur) b.onclick = () => go(p); return b; };
const nums = document.createElement('span'); nums.className = 'btn-pgnums';
const show = new Set([0, n - 1, page - 1, page, page + 1].filter((i) => i >= 0 && i < n));
let last = -1;
[...show].sort((a, b) => a - b).forEach((i) => { if (i - last > 1) { const e = document.createElement('span'); e.className = 'btn-pgdots'; e.textContent = '…'; nums.append(e); } nums.append(btn(String(i + 1), i, { cur: i === page, aria: 'Halaman ' + (i + 1) })); last = i; });
const info = document.createElement('span'); info.className = 'btn-pginfo'; info.textContent = (page * B.PER + 1) + '–' + Math.min((page + 1) * B.PER, total) + ' dari ' + total;
nav.replaceChildren(btn('‹ Sebelumnya', page - 1, { dis: page === 0, aria: 'Halaman sebelumnya' }), nums, btn('Berikutnya ›', page + 1, { dis: page === n - 1, aria: 'Halaman berikutnya' }), info);
};
B.tableStatus = (tb, id, cols) => {
const s = dash.data(id);
if (s.status === 'ok') return B.paginate(tb, s.data);
B.pager(tb, 0, 0);
const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = cols; td.className = 'btn-empty';
td.textContent = s.status === 'error' ? 'Data gagal dimuat dari Google Sheets.' : 'Memuat data…';
tr.appendChild(td); tb.replaceChildren(tr); return null;
};
window.BTN = B;
})();
document.querySelectorAll('.btn-wrap').forEach((w) => {
w.style.setProperty('--btn-c0', dash.colors[0]);
w.style.setProperty('--btn-c1', dash.colors[1]);
w.style.setProperty('--btn-c2', dash.colors[2]);
w.style.setProperty('--btn-c3', dash.colors[3]);
});
function btnOpenTab(id) {
document.querySelectorAll('.btn-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
document.querySelectorAll('.btn-sec').forEach((s) => { s.hidden = s.id !== id; });
if (id === 'sipongi' && window.SP) setTimeout(() => window.SP.awal(), 0);
if (id === 'peta' && window.PT && window.PT.lmap) setTimeout(() => window.PT.awal ? window.PT.awal() : window.PT.lmap.invalidateSize(), 0);
}
document.querySelectorAll('.btn-tab').forEach((b) => {
b.addEventListener('click', () => { btnOpenTab(b.dataset.tab); dash.setLink(b.dataset.tab); });
});
(function () {
const h = (location.hash || '').slice(1);
if (['ringkasan', 'potensi', 'kejadian', 'pelanggaran', 'pnbp', 'peta', 'sipongi'].includes(h)) btnOpenTab(h);
})();
window.addEventListener('beforeprint', () => document.querySelectorAll('.btn-sec').forEach((s) => { s.dataset.wasHidden = s.hidden ? '1' : ''; s.hidden = false; }));
window.addEventListener('afterprint', () => document.querySelectorAll('.btn-sec').forEach((s) => { if (s.dataset.wasHidden === '1') s.hidden = true; }));
const B = window.BTN;
dash.draw('tahun', (sel) => {
const ys = new Set();
const k = dash.data('laporan_kejadian'), p = dash.data('pelanggaran'), n = dash.data('pnbp');
(k.status === 'ok' ? k.data : []).forEach((r) => { const y = String(r['Tanggal'] || '').slice(0, 4); if (/^\d{4}$/.test(y)) ys.add(y); });
(p.status === 'ok' ? p.data : []).forEach((r) => { const y = String(r['Tanggal'] || '').slice(0, 4); if (/^\d{4}$/.test(y)) ys.add(y); });
(n.status === 'ok' ? n.data : []).forEach((r) => { if (r['Tahun']) ys.add(String(r['Tahun'])); });
const cur = String(dash.params().tahun || '');
if (cur) ys.add(cur);
const list = [...ys].sort().reverse();
if (document.activeElement !== sel) {
sel.replaceChildren(...list.map((y) => new Option(y, y)));
sel.value = cur;
}
sel.onchange = () => dash.setParams({ tahun: sel.value });
});
dash.draw('tahunlabel', (el) => { el.textContent = String(dash.params().tahun || '—'); });
const R = () => { const s = dash.data('ringkasan'); return s.status === 'ok' && s.data && s.data[0] ? s.data[0] : null; };
const kpi = (name, fn) => dash.draw(name, (el) => {
const s = dash.data('ringkasan');
if (s.status === 'loading') { el.textContent = ''; return; }
el.classList.remove('dash-skeleton');
const r = R();
el.textContent = r ? fn(r) : '—';
});
kpi('k_pnbp', (r) => B.rp(r.pnbp_total));
kpi('k_pnbp_pct', (r) => B.pct(r.pnbp_persen));
kpi('k_pnbp_target', (r) => B.rp(r.pnbp_target));
kpi('k_kej', (r) => B.int(r.kejadian_n));
kpi('k_karhutla', (r) => B.int(r.karhutla_n));
kpi('k_ha', (r) => B.dec(r.karhutla_ha));
kpi('k_pel', (r) => B.int(r.pelanggaran_n));
kpi('k_pelaku', (r) => B.int(r.pelaku_n));
kpi('k_hukum', (r) => B.int(r.proses_hukum_n));
kpi('k_dilindungi', (r) => B.int(r.fauna_dilindungi));
kpi('k_potensi', (r) => B.int(r.potensi_n));
kpi('k_potensi_th', (r) => (r.potensi_tahun == null ? '—' : String(r.potensi_tahun)));
kpi('pot_tahun', (r) => (r.potensi_tahun == null ? '—' : String(r.potensi_tahun)));
kpi('p_total', (r) => B.rp(r.pnbp_total));
kpi('p_bulan', (r) => (r.pnbp_bulan_terakhir ? B.bulanNama[r.pnbp_bulan_terakhir - 1] : '—'));
kpi('p_pct', (r) => B.pct(r.pnbp_persen));
kpi('p_target', (r) => B.rp(r.pnbp_target));
kpi('p_yoy', (r) => B.signedPct(r.pnbp_yoy));
kpi('p_prev', (r) => B.rp(r.pnbp_prev));
kpi('p_wisatawan', (r) => B.int(r.wisatawan));
dash.draw('k_pnbp_bar', (el) => {
const r = R();
el.style.width = r && r.pnbp_persen != null ? Math.min(100, r.pnbp_persen) + '%' : '0%';
});
dash.draw('takeaway', (el) => {
const r = R();
if (!r) { el.textContent = dash.data('ringkasan').status === 'loading' ? 'Memuat data dari Google Sheets…' : '—'; return; }
const parts = [];
parts.push(`Sampai ${r.pnbp_bulan_terakhir ? B.bulanNama[r.pnbp_bulan_terakhir - 1] : 'saat ini'} ${r.tahun}, PNBP terkumpul ${B.rp(r.pnbp_total)}` + (r.pnbp_persen != null ? `, atau ${B.pct(r.pnbp_persen)} dari target.` : '.'));
parts.push(`Tercatat ${B.int(r.kejadian_n)} kejadian (${B.int(r.karhutla_n)} di antaranya karhutla seluas ${B.dec(r.karhutla_ha)} ha) dan ${B.int(r.pelanggaran_n)} kasus pelanggaran.`);
el.textContent = parts.join(' ');
});
dash.draw('ch_bulanan', (el) => {
const d = B.ready(el, ['bulanan']); if (!d) return;
B.vbars(el, d[0], { x: 'Bulan', aria: 'Batang jumlah kejadian dan pelanggaran per bulan', fmt: B.int,
series: [{ key: 'Kejadian', label: 'Kejadian', color: dash.colors[0] }, { key: 'Pelanggaran', label: 'Pelanggaran', color: dash.colors[1] }] });
});
dash.draw('ch_kumulatif', (el) => {
const d = B.ready(el, ['bulanan', 'ringkasan']); if (!d) return;
B.kumulatif(el, d[0], d[1][0] ? d[1][0].pnbp_target : null);
});
dash.draw('ch_karhutla', (el) => {
const d = B.ready(el, ['bulanan']); if (!d) return;
B.vbars(el, d[0], { x: 'Bulan', aria: 'Batang luas karhutla per bulan dalam hektare', fmt: (v) => B.dec(v) + ' ha', yfmt: B.int,
series: [{ key: 'Karhutla (ha)', label: 'Luas karhutla', color: 'var(--cds-chart-status-critical)' }] });
});
dash.draw('ch_pnbp_bulan', (el) => {
const d = B.ready(el, ['bulanan']); if (!d) return;
B.vbars(el, d[0], { x: 'Bulan', aria: 'Batang PNBP per bulan tahun dipilih dan tahun sebelumnya', fmt: B.rpFull, yfmt: (v) => B.juta(v),
series: [{ key: 'PNBP', label: 'Tahun dipilih', color: dash.colors[0] }, { key: 'PNBP tahun lalu', label: 'Tahun sebelumnya', color: 'var(--cds-chart-muted)' }] });
});
dash.draw('ch_pnbp_jenis', (el) => {
const d = B.ready(el, ['pnbp_jenis']); if (!d) return;
B.hbar(el, d[0], { label: 'Jenis Penerimaan', value: 'Nilai (Rp)', fmt: B.juta, aria: 'Batang PNBP per jenis penerimaan',
tipLines: (r) => [B.rpFull(r['Nilai (Rp)']), B.int(r.Volume) + ' ' + (r.Satuan || '')] });
});
dash.draw('ch_kej_jenis', (el) => {
const d = B.ready(el, ['kejadian_jenis']); if (!d) return;
B.hbar(el, d[0], { label: 'Jenis Kejadian', value: 'Jumlah', fmt: B.int, aria: 'Batang jumlah kejadian per jenis',
tipLines: (r) => [B.int(r.Jumlah) + ' kejadian', ...(r['Luas (ha)'] ? [B.dec(r['Luas (ha)']) + ' ha'] : [])] });
});
dash.draw('ch_pel_jenis', (el) => {
const d = B.ready(el, ['pelanggaran_jenis']); if (!d) return;
B.hbar(el, d[0], { label: 'Jenis Pelanggaran', value: 'Kasus', fmt: B.int, color: dash.colors[1], aria: 'Batang jumlah kasus per jenis pelanggaran',
tipLines: (r) => [B.int(r.Kasus) + ' kasus', B.int(r.Pelaku) + ' pelaku'] });
});
dash.draw('ch_tindak', (el) => {
const d = B.ready(el, ['tindak_lanjut']); if (!d) return;
B.hbar(el, d[0], { label: 'Tindak Lanjut', value: 'Kasus', fmt: B.int, color: dash.colors[2], aria: 'Batang jumlah kasus per tahap tindak lanjut' });
});
dash.draw('ch_pot_kat', (el) => {
const d = B.ready(el, ['potensi_kategori']); if (!d) return;
B.hbar(el, d[0], { label: 'Kategori', value: 'Jumlah', fmt: B.int, aria: 'Batang jumlah potensi per kategori' });
});
dash.draw('ch_populasi', (el) => {
const d = B.ready(el, ['daftar_potensi']); if (!d) return;
const rows = d[0].filter((r) => r['Kategori'] === 'Fauna' && r['Jumlah'] != null && /individu/i.test(r['Satuan'] || '')).sort((a, b) => b['Jumlah'] - a['Jumlah']);
B.hbar(el, rows, { label: 'Nama Lokal', value: 'Jumlah', fmt: B.int, color: dash.colors[3], aria: 'Batang populasi satwa per jenis',
tipLines: (r) => [B.int(r['Jumlah']) + ' individu', r['Status Perlindungan'] || ''] });
});
dash.draw('t_resort', (tb) => {
const rows = B.tableStatus(tb, 'per_resort', 5); if (!rows) return;
if (!rows.length) { const tr = document.createElement('tr'); B.cell(tr, 'Belum ada data untuk tahun ini.').colSpan = 5; tb.replaceChildren(tr); return; }
tb.replaceChildren(...rows.map((r) => { const tr = document.createElement('tr');
B.cell(tr, r.SPTN); B.cell(tr, r.Resort); B.cell(tr, B.int(r.Kejadian), 'n'); B.cell(tr, B.dec(r['Karhutla (ha)']), 'n'); B.cell(tr, B.int(r.Pelanggaran), 'n'); return tr; }));
});
dash.draw('t_potensi', (tb) => {
const rows = B.tableStatus(tb, 'daftar_potensi', 7); if (!rows) return;
if (!rows.length) { const tr = document.createElement('tr'); B.cell(tr, 'Belum ada data inventarisasi sampai tahun ini.').colSpan = 7; tb.replaceChildren(tr); return; }
tb.replaceChildren(...rows.map((r) => { const tr = document.createElement('tr');
B.cell(tr, r['Kategori']); B.cell(tr, r['Nama Lokal']); const ni = B.cell(tr, r['Nama Ilmiah']); ni.style.fontStyle = 'italic';
const st = B.cell(tr, ''); if (r['Status Perlindungan'] && r['Status Perlindungan'] !== '-') { const s = document.createElement('span'); s.className = 'btn-pill' + (/^dilindungi$/i.test(r['Status Perlindungan']) ? ' ok' : /invasif/i.test(r['Status Perlindungan']) ? ' warn' : ''); s.textContent = r['Status Perlindungan']; st.appendChild(s); }
B.cell(tr, r['Jumlah'] == null ? '' : B.int(r['Jumlah']), 'n'); B.cell(tr, r['Satuan']); B.cell(tr, r['Resort']); return tr; }));
});
dash.draw('t_kejadian', (tb) => {
const rows = B.tableStatus(tb, 'daftar_kejadian', 9); if (!rows) return;
if (!rows.length) { const tr = document.createElement('tr'); B.cell(tr, 'Belum ada kejadian tercatat pada tahun ini.').colSpan = 9; tb.replaceChildren(tr); return; }
const fl = L2();
tb.replaceChildren(...rows.map((r) => { const tr = document.createElement('tr');
B.cell(tr, r.No, 'n'); B.cell(tr, r['Tanggal']); B.cell(tr, r['Nomor LK']);
const j = B.cell(tr, ''); const d = document.createElement('i'); d.className = 'pt-dot'; d.style.background = B.warnaJenis(B.grup(r['Jenis Kejadian'])); j.append(d, document.createTextNode(r['Jenis Kejadian'] || ''));
B.cell(tr, r['SPTN']); B.cell(tr, r['Resort']); B.cell(tr, r['Grid']); B.cell(tr, r['Luas (ha)'] == null ? '' : fl(r['Luas (ha)']), 'n');
const st = B.cell(tr, ''); if (r['Pro Justisia']) { const s = document.createElement('span'); s.className = 'btn-pill' + (r['Pro Justisia'] === 'Ya' ? ' warn' : ''); s.textContent = r['Pro Justisia'] === 'Ya' ? 'Pro justisia' : 'Bukan'; st.appendChild(s); } return tr; }));
});
function L2() { const f = d3.formatLocale({ decimal: ',', thousands: '.', grouping: [3] }).format(',.2f'); return (v) => f(v); }
B.grup = (j) => (/kebakaran/i.test(j || '') ? 'Kebakaran Hutan' : /illegal logging/i.test(j || '') ? 'Illegal Logging' : /perburuan/i.test(j || '') ? 'Perburuan Liar' : /kematian satwa/i.test(j || '') ? 'Kematian Satwa' : 'Lainnya');
const KR = () => { const s = dash.data('kejadian_ringkas'); return s.status === 'ok' && s.data && s.data[0] ? s.data[0] : null; };
const kpiK = (name, fn) => dash.draw(name, (el) => {
const s = dash.data('kejadian_ringkas');
if (s.status === 'loading') { el.textContent = ''; return; }
el.classList.remove('dash-skeleton');
const r = KR();
el.textContent = r ? fn(r) : '—';
});
kpiK('kj_total', (r) => B.int(r.total));
kpiK('kj_ubah', (r) => B.signedPct(r.perubahan_pct));
kpiK('kj_lalu', (r) => B.int(r.total_lalu));
kpiK('kj_karh', (r) => B.int(r.karhutla_n));
kpiK('kj_ha', (r) => L2()(r.karhutla_ha));
kpiK('kj_log', (r) => B.int(r.logging_n));
kpiK('kj_buru', (r) => B.int(r.buru_n));
kpiK('kj_mati', (r) => B.int(r.satwa_mati_n));
kpiK('kj_pj', (r) => B.int(r.projustisia_n));
kpiK('kj_sampai', (r) => (r.sampai ? r.sampai.split('-').reverse().join('/') : '—'));
dash.draw('ch_kej_bulan', (el) => {
const d = B.ready(el, ['kejadian_bulan_jenis']); if (!d) return;
B.stack(el, d[0], { x: 'Bulan', aria: 'Batang bertumpuk jumlah laporan kejadian per bulan menurut jenis', series: B.JENIS.map((k) => ({ key: k, label: k, color: B.warnaJenis(k) })) });
});
dash.draw('ch_kej_tahun', (el) => {
const d = B.ready(el, ['kejadian_tahunan']); if (!d) return;
if (!d[0].length) { B.message(el, 'Belum ada data.'); return; }
B.vbars(el, d[0], { x: 'Tahun', aria: 'Batang jumlah laporan kejadian per tahun menurut jenis', fmt: B.int, series: B.JENIS.map((k) => ({ key: k, label: k, color: B.warnaJenis(k) })) });
});
dash.draw('ch_kej_rptn', (el) => {
const d = B.ready(el, ['kejadian_rptn']); if (!d) return;
B.hbar(el, d[0], { label: 'RPTN', value: 'Jumlah', fmt: B.int, color: dash.colors[1], aria: 'Batang jumlah laporan kejadian per RPTN',
tipLines: (r) => [B.int(r.Jumlah) + ' kejadian', r.SPTN || '', ...(r.Kebakaran ? [B.int(r.Kebakaran) + ' kebakaran, ' + L2()(r['Luas (ha)']) + ' ha'] : [])] });
});
dash.draw('t_pelanggaran', (tb) => {
const rows = B.tableStatus(tb, 'daftar_pelanggaran', 7); if (!rows) return;
if (!rows.length) { const tr = document.createElement('tr'); B.cell(tr, 'Belum ada pelanggaran tercatat pada tahun ini.').colSpan = 7; tb.replaceChildren(tr); return; }
tb.replaceChildren(...rows.map((r) => { const tr = document.createElement('tr');
B.cell(tr, r.No, 'n'); B.cell(tr, r['Tanggal']); B.cell(tr, r['Jenis Pelanggaran']); B.cell(tr, r['Resort']); B.cell(tr, B.int(r['Jumlah Pelaku']), 'n'); B.cell(tr, r['Barang Bukti']); B.cell(tr, r['Tindak Lanjut']); return tr; }));
});
