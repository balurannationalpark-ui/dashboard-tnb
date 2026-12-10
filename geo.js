// Bantuan geometri bersama: titik di dalam poligon, dan resor tempat sebuah titik/petak berada.
(function () {
function poligon(gj) {
const out = [];
const add = (g, name) => { if (!g) return; if (g.type === 'Polygon') out.push({ rings: g.coordinates, name }); else if (g.type === 'MultiPolygon') g.coordinates.forEach((c) => out.push({ rings: c, name })); else if (g.type === 'GeometryCollection') g.geometries.forEach((x) => add(x, name)); };
(gj.features || [gj]).forEach((f) => add(f.geometry || f, (f.properties || {}).name));
return out.map(({ rings, name }) => { let a = 180, b = -180, c = 90, d = -90; rings[0].forEach(([x, y]) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }); return { rings, name, bb: [a, b, c, d] }; });
}
function diRing(x, y, r) { let ins = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins; } return ins; }
function diPoli(list, lat, lon) { return (list || []).find(({ rings, bb }) => lon >= bb[0] && lon <= bb[1] && lat >= bb[2] && lat <= bb[3] && diRing(lon, lat, rings[0]) && !rings.slice(1).some((h) => diRing(lon, lat, h))); }
const cfgResor = (window.PETA_LAPISAN || []).find((c) => c.warnaFitur);
const GEO = { poligon, diPoli, resor: null };
GEO.siap = cfgResor ? fetch(cfgResor.berkas).then((r) => r.json()).then((gj) => { GEO.resor = poligon(gj); }).catch(() => {}) : Promise.resolve();
// nama resor untuk sebuah titik
GEO.resorDi = (lat, lon) => { const r = diPoli(GEO.resor, lat, lon); return r ? r.name : null; };
// nama resor untuk sebuah petak grid (dari titik tengah petak)
GEO.resorPetak = (layer) => { if (!layer._resor && GEO.resor) { const c = layer.getBounds().getCenter(); layer._resor = GEO.resorDi(c.lat, c.lng) || '-'; } return layer._resor && layer._resor !== '-' ? layer._resor : null; };
// Klik pada objek peta: informasi tooltip ditampilkan sebagai popup yang tetap terbuka sampai ditutup
if (window.L && !L.Layer.prototype._klikTetapPasang) {
const asli = L.Layer.prototype.bindTooltip;
L.Layer.prototype._klikTetapPasang = true;
L.Layer.prototype.bindTooltip = function (isi, opsi) {
const hasil = asli.call(this, isi, opsi);
if (!this._klikTetap) {
this._klikTetap = true;
this.on('click', (e) => {
const t = this.getTooltip(); if (!t || !this._map) return;
L.DomEvent.stop(e);
const teks = typeof t._content === 'function' ? t._content(this) : t._content;
this.closeTooltip();
L.popup({ maxWidth: 320, autoPan: true }).setLatLng(e.latlng).setContent(teks).openOn(this._map);
});
}
return hasil;
};
}
GEO.klikTetap = () => {};
// Logo Balai TN Baluran di pojok kiri atas peta; tombol zoom dipindah ke bawah logo
GEO.logo = (map) => {
const c = L.control({ position: 'topleft' });
c.onAdd = () => { const d = L.DomUtil.create('div', 'map-logo'); d.innerHTML = '<img src="logo_peta.png?v=1" alt="Balai Taman Nasional Baluran">'; L.DomEvent.disableClickPropagation(d); return d; };
c.addTo(map);
if (map.zoomControl) { map.zoomControl.remove(); map.zoomControl.addTo(map); }
};
window.GEO = GEO;
})();
