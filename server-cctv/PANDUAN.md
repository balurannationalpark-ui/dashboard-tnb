# Menyambungkan CCTV Kantor Batangan ke halaman EWS

Tujuan: siaran 4 kamera kantor Batangan tampil di tab **EWS** dashboard, tanpa mengganggu CCTV Wisata TN Baluran dan tanpa membuka sandi NVR ke internet.

## Kenapa aman dan ringan
- **Hanya membaca** siaran, seperti satu penonton tambahan di Hik-Connect. Pengaturan NVR, rekaman dan CCTV Wisata tidak disentuh.
- **Sub-stream** (resolusi kecil) dipakai, bukan siaran utama.
- **Satu koneksi per kamera** ke NVR, berapa pun orang yang menonton dashboard. Siaran hanya ditarik saat ada yang menonton dan berhenti saat tidak ada.
- **Sandi NVR hanya tersimpan di PC kantor** (berkas `C:\go2rtc\go2rtc.yaml`). Situs dashboard hanya tahu alamat siaran.
- Halaman admin go2rtc tertutup dari internet (`allow_paths: [/api/ws]`).

## Yang dibutuhkan
- Satu PC Windows di kantor Batangan, **satu jaringan dengan NVR** dan **menyala 24 jam**.
- Akun NVR khusus penonton (Live View saja). Buat di NVR: Configuration → User Management → Add, level *Operator*/*User*, centang hanya *Live View*.

## Langkah
1. **Unduh** folder `server-cctv` dari repo ini ke PC kantor (atau minta berkasnya ke admin dashboard).
2. Buka **PowerShell sebagai Administrator** di folder itu, lalu jalankan:
   `powershell -ExecutionPolicy Bypass -File .\pasang-go2rtc.ps1`
3. Buka `C:\go2rtc\go2rtc.yaml` dengan Notepad. Ganti `PENGGUNA`, `SANDI`, `IP_NVR`, dan nomor kanal (102, 202, …) sesuai 4 kamera yang ingin ditampilkan. Simpan.
4. Jalankan: `Start-ScheduledTask -TaskName 'go2rtc CCTV EWS'`
5. **Uji di PC itu**: buka browser ke `http://127.0.0.1:1984/stream.html?src=batangan1`. Karena halaman admin ditutup, uji sementara dengan menghapus baris `allow_paths` dulu, lalu kembalikan setelah gambar tampil dan jalankan ulang tugasnya.
6. **Pasang Tailscale**: unduh dari https://tailscale.com/download/windows, masuk dengan akun kantor. Di https://login.tailscale.com/admin → *Access controls*, aktifkan **Funnel** bila diminta.
7. Di PowerShell (Administrator): `tailscale funnel --bg 1984`
   Akan muncul alamat seperti `https://nama-pc.tailXXXX.ts.net`. **Kirim alamat itu saja** ke admin dashboard (tanpa sandi). Alamat ini akan dipasang di `config.js` → `EWS_CCTV`.

## Mematikan sementara
- Hentikan siaran ke internet: `tailscale funnel --bg off` (atau `tailscale funnel reset`).
- Hentikan go2rtc: `Stop-ScheduledTask -TaskName 'go2rtc CCTV EWS'`.

## Kantor Karangtekok (menyusul)
Ulangi langkah yang sama di PC kantor Karangtekok, dengan nama kamera `karangtekok1` di `go2rtc.yaml`.
