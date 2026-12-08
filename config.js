// Sumber data dashboard. Setiap spreadsheet harus di-"Publish to web"
// (File > Bagikan > Publikasikan ke web). Untuk sheet LK, publikasikan HANYA tab "Dashboard Publik".
(function () {
const DB = '1Tkt_9ensxgknpEPvfeQvmy8i3PaMcq0ztl-8dXfiL_g'; // Database Dashboard BTN Baluran
const LK = '1CUKzNlGzvAjka203eIgNjbe61Ve1rDdWaAgY_kbPZ9g'; // Pengendalian Laporan Kejadian (LK)
// Dicoba berurutan: "Publikasikan ke web", lalu ekspor CSV (untuk sheet yang dibagikan "siapa saja yang memiliki link").
const pub = (id, gid) => ['https://docs.google.com/spreadsheets/d/' + id + '/pub?gid=' + gid + '&single=true&output=csv',
  'https://docs.google.com/spreadsheets/d/' + id + '/export?format=csv&gid=' + gid];
const LKPUB = pub(LK, 2026120801).reverse(); // tab "Dashboard Publik": kolom LK tanpa data pribadi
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
];
})();
