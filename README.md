# Dashboard Balai Taman Nasional Baluran

Dashboard publik potensi, kejadian, pelanggaran, PNBP dan peta Taman Nasional Baluran.

- Data dibaca langsung dari Google Sheets ("Publikasikan ke web", format CSV). Ubah sumber di `config.js`.
- Peta memakai Leaflet dengan latar citra satelit Esri World Imagery, OpenStreetMap dan OpenTopoMap.
- Lapisan grid kerja ada di `data/grid_kerja_tnb.geojson`; lapisan lain bisa ditambah lewat `PETA_LAPISAN` di `config.js`.
- Tahun tampilan bawaan adalah tahun berjalan; pakai `#tahun=2025` di akhir alamat untuk tahun lain.

Atribusi peta: Citra © Esri, Maxar, Earthstar Geographics; © kontributor OpenStreetMap (ODbL); OpenTopoMap (CC-BY-SA).
