// Pilihan filter bulan dan resor, label filter aktif, dan mode gelap.
(function () {
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
dash.draw('bulan', (sel) => {
const cur = String(dash.params().bulan || '');
if (!sel.options.length) {
sel.append(new Option('Semua bulan', ''), ...BULAN.map((b, i) => new Option(b, String(i + 1))));
sel.onchange = () => dash.setParams({ bulan: sel.value });
}
sel.value = cur;
});
dash.draw('resor', (sel) => {
const cur = String(dash.params().resor || '');
const list = dash.resorList();
const sig = list.map((r) => r.kunci).join('|');
if (sel.dataset.sig !== sig) {
sel.replaceChildren(new Option('Semua resor', ''), ...list.map((r) => new Option(r.nama, r.kunci)));
sel.dataset.sig = sig;
sel.onchange = () => dash.setParams({ resor: sel.value });
}
sel.value = cur;
});
dash.draw('filterlabel', (el) => {
const p = dash.params(); const bag = [];
if (p.bulan) bag.push('bulan ' + BULAN[Number(p.bulan) - 1]);
if (p.resor) { const r = dash.resorList().find((x) => x.kunci === p.resor); bag.push(r ? r.nama : p.resor); }
el.textContent = bag.length ? ' · ' + bag.join(' · ') : '';
});
// Mode gelap: ikut pengaturan perangkat, bisa diganti dan diingat di peramban ini
const root = document.documentElement;
const simpan = (() => { try { return localStorage.getItem('tema'); } catch (e) { return null; } })();
const awal = simpan || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
root.dataset.theme = awal;
const btn = document.getElementById('tema');
const tandai = () => { const g = root.dataset.theme === 'dark'; btn.textContent = g ? '☀ Mode terang' : '☾ Mode gelap'; btn.setAttribute('aria-pressed', String(g)); };
if (btn) {
tandai();
btn.onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('tema', root.dataset.theme); } catch (e) {} tandai(); setTimeout(() => dash.setParams({}), 0); };
}
})();
