// Sumber data dashboard: spreadsheet harus bisa dilihat siapa saja yang memiliki link
// (atau dipublikasikan ke web). Dari sheet LK, situs hanya membaca tab "Dashboard Publik".
(function () {
const DB = '1Tkt_9ensxgknpEPvfeQvmy8i3PaMcq0ztl-8dXfiL_g'; // Database Dashboard BTN Baluran
const LK = '1CUKzNlGzvAjka203eIgNjbe61Ve1rDdWaAgY_kbPZ9g'; // Pengendalian Laporan Kejadian (LK)
// Dicoba berurutan: ekspor CSV (sheet dibagikan "siapa saja yang memiliki link"), lalu alamat "Publikasikan ke web".
const pub = (id, gid) => ['https://docs.google.com/spreadsheets/d/' + id + '/export?format=csv&gid=' + gid,
  'https://docs.google.com/spreadsheets/d/' + id + '/pub?gid=' + gid + '&single=true&output=csv'];
const LKPUB = pub(LK, 2026120801); // tab "Dashboard Publik": kolom LK tanpa data pribadi
window.DASH_SOURCES = {
potensi: { csv: pub(DB, 1) },
pelanggaran: { csv: pub(DB, 3) },
pnbp: { csv: pub(DB, 4) },
target_pnbp: { csv: pub(DB, 5) },
titik_koordinat: { csv: pub(DB, 6) },
// Tab "Dashboard Publik": A-C nomor/SPTN/RPTN, D waktu, E-G grid+koordinat, H jenis, I luas, J pro justisia
lk_nomor: { csv: LKPUB, cols: [0, 1, 2] },
kejadian: { csv: LKPUB, cols: [3] },
lk_lokasi: { csv: LKPUB, cols: [4, 5, 6] },
lk_jenis: { csv: LKPUB, cols: [7] },
lk_luas: { csv: LKPUB, cols: [8] },
lk_proses: { csv: LKPUB, cols: [9] },
};
// Lapisan peta (file di folder data/). Tambahkan GeoJSON lain di sini.
window.PETA_LAPISAN = [
{ id: 'grid', nama: 'Grid Kerja TNB', berkas: 'data/grid_kerja_tnb.geojson', warna: '#9012d3', grid: true, tampil: true },
// batas: true -> dipakai sebagai batas kawasan (penyaring titik panas SiPongi). warnaFitur: warna garis per nama fitur.
{ id: 'resor', nama: 'Batas Resor 2026', berkas: 'data/batas_resor_2026.geojson?v=2', warna: '#ffffff', tampil: true, batas: true, tebal: 3,
  warnaFitur: { 'Resor Merak Banyuputih': '#ff3b30', 'Resor Perengan Banyuputih': '#ffcc00', 'Resor Watunumpuk Banyuputih': '#00e5ff', 'Resor Bitakol Banyuputih': '#ff9500', 'Resor Randuagung Banyuputih': '#7dff3c', 'Resor Balanan Banyuputih': '#ff4fd8', 'Resor Bama Banyuputih': '#ffffff' } },
];
// Kamera CCTV untuk halaman EWS. JANGAN menulis IP/kata sandi kamera di sini (repo publik).
// url: alamat siaran https (jenis 'hls' untuk .m3u8, 'iframe' untuk halaman pemutar, 'mjpeg', atau 'snapshot' gambar diam yang disegarkan).
window.EWS_CCTV = [
// Kantor Batangan: satu server go2rtc (alamat Tailscale Funnel), src = nama kamera di go2rtc.yaml
{ nama: 'Batangan 1', jenis: 'go2rtc', url: '', src: 'batangan1' },
{ nama: 'Batangan 2', jenis: 'go2rtc', url: '', src: 'batangan2' },
{ nama: 'Batangan 3', jenis: 'go2rtc', url: '', src: 'batangan3' },
{ nama: 'Batangan 4', jenis: 'go2rtc', url: '', src: 'batangan4' },
// Kantor Karangtekok: menyusul
{ nama: 'Karangtekok', jenis: 'go2rtc', url: '', src: 'karangtekok1', catatan: 'Menyusul' },
];
// Warna garis untuk satu fitur lapisan
window.warnaLapisan = (cfg, f) => (cfg.warnaFitur && f && f.properties && cfg.warnaFitur[f.properties.name]) || cfg.warna || '#d6127e';
})();
