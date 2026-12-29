// Panel CCTV di halaman EWS. Daftar kamera di config.js (EWS_CCTV).
// PENTING: jangan menulis IP, nama pengguna atau kata sandi kamera di sini; repo ini publik.
// Isi "url" dengan alamat siaran HTTPS dari server perantara (mis. go2rtc/MediaMTX lewat Cloudflare Tunnel)
// atau tautan bagikan resmi dari aplikasi kamera.
(function () {
const wadah = document.getElementById('ews-cctv');
if (!wadah) return;
const daftar = window.EWS_CCTV || [];
const muatHls = () => window.Hls ? Promise.resolve() : new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.13/hls.min.js'; s.onload = ok; s.onerror = gagal; document.head.append(s); });
wadah.replaceChildren(...daftar.map((k, i) => {
const kartu = document.createElement('div'); kartu.className = 'cctv-card';
const judul = document.createElement('div'); judul.className = 'cctv-judul';
const titik = document.createElement('i'); titik.className = 'cctv-dot'; judul.append(titik, document.createTextNode(k.nama || 'CCTV ' + (i + 1)));
const layar = document.createElement('div'); layar.className = 'cctv-layar';
kartu.append(judul, layar);
const kosong = (t) => { const p = document.createElement('p'); p.className = 'cctv-kosong'; p.textContent = t; layar.replaceChildren(p); titik.classList.remove('on'); };
if (!k.url) { kosong(k.catatan || 'Belum tersambung'); return kartu; }
if (!/^https:\/\//i.test(k.url)) { kosong('Alamat harus https:// (browser memblokir siaran http di situs https)'); return kartu; }
const jenis = k.jenis || (/\.m3u8(\?|$)/i.test(k.url) ? 'hls' : 'iframe');
if (jenis === 'go2rtc') {
// Pemutar go2rtc (MSE lewat WebSocket). Hanya mengalir saat terlihat di layar, berhenti saat tab ditutup.
customElements.whenDefined('video-stream').then(() => {
const v = document.createElement('video-stream');
v.mode = 'mse,mjpeg'; v.media = 'video'; v.background = false; v.visibilityThreshold = 0.1;
layar.append(v);
v.src = k.url.replace(/\/+$/, '') + '/api/ws?src=' + encodeURIComponent(k.src || '');
const cek = setInterval(() => { const vid = v.querySelector('video'); if (vid && vid.readyState >= 2) { titik.classList.add('on'); } }, 2000);
});
} else if (jenis === 'iframe') {
const f = document.createElement('iframe'); f.src = k.url; f.allow = 'autoplay; fullscreen'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer'; layar.append(f); titik.classList.add('on');
} else if (jenis === 'mjpeg' || jenis === 'snapshot') {
const img = document.createElement('img'); img.alt = k.nama || 'CCTV'; layar.append(img);
const segar = () => { img.src = k.url + (jenis === 'snapshot' ? (k.url.includes('?') ? '&' : '?') + 't=' + Date.now() : ''); };
img.onload = () => titik.classList.add('on'); img.onerror = () => kosong('Siaran tidak dapat dimuat');
segar(); if (jenis === 'snapshot') setInterval(segar, (k.detik || 5) * 1000);
} else if (jenis === 'hls') {
const v = document.createElement('video'); v.muted = true; v.autoplay = true; v.playsInline = true; v.controls = true; layar.append(v);
v.onplaying = () => titik.classList.add('on');
if (v.canPlayType('application/vnd.apple.mpegurl')) v.src = k.url;
else muatHls().then(() => { const h = new Hls(); h.loadSource(k.url); h.attachMedia(v); h.on(Hls.Events.ERROR, (e, d) => { if (d.fatal) kosong('Siaran tidak dapat dimuat'); }); }).catch(() => kosong('Pemutar siaran gagal dimuat'));
}
return kartu;
}));
})();
