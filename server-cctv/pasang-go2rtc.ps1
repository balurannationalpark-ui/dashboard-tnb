# Pasang go2rtc sebagai program yang berjalan otomatis saat PC menyala.
# Jalankan di PowerShell "Run as Administrator":
#   powershell -ExecutionPolicy Bypass -File .\pasang-go2rtc.ps1
$ErrorActionPreference = 'Stop'
$dir = 'C:\go2rtc'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

# 1. Unduh go2rtc resmi (GitHub AlexxIT/go2rtc) versi terbaru untuk Windows 64-bit
$zip = Join-Path $env:TEMP 'go2rtc_win64.zip'
Invoke-WebRequest -Uri 'https://github.com/AlexxIT/go2rtc/releases/latest/download/go2rtc_win64.zip' -OutFile $zip
Expand-Archive -Path $zip -DestinationPath $dir -Force
Remove-Item $zip

# 2. Salin contoh pengaturan bila belum ada
$cfg = Join-Path $dir 'go2rtc.yaml'
if (-not (Test-Path $cfg)) {
  Copy-Item (Join-Path $PSScriptRoot 'go2rtc.yaml.contoh') $cfg
  Write-Host "Berkas $cfg dibuat. Buka dengan Notepad dan isi PENGGUNA, SANDI, IP_NVR." -ForegroundColor Yellow
}

# 3. Jalankan otomatis saat PC menyala (Task Scheduler, akun SYSTEM, ulang bila berhenti)
$exe = Join-Path $dir 'go2rtc.exe'
$act = New-ScheduledTaskAction -Execute $exe -Argument "-config `"$cfg`"" -WorkingDirectory $dir
$trg = New-ScheduledTaskTrigger -AtStartup
$set = New-ScheduledTaskSettingsSet -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName 'go2rtc CCTV EWS' -Action $act -Trigger $trg -Settings $set -User 'SYSTEM' -RunLevel Highest -Force | Out-Null
Write-Host "Selesai. Setelah go2rtc.yaml diisi, jalankan:  Start-ScheduledTask -TaskName 'go2rtc CCTV EWS'" -ForegroundColor Green
