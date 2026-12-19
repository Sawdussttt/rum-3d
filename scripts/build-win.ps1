# Rum 3D — сборка Windows-релиза (установщик NSIS + portable).
# Запуск на Windows 10/11 x64 из PowerShell в корне репозитория:
#   powershell -ExecutionPolicy Bypass -File scripts/build-win.ps1
#
# Требуется только Node.js LTS (на машине сборки). Пользователю готовый .exe
# не требует ни Node.js, ни Java, ни VC++.

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot\..

Write-Host '== npm install ==' -ForegroundColor Cyan
npm install

Write-Host '== npm run build (tsc + vite) ==' -ForegroundColor Cyan
npm run build

Write-Host '== electron-builder --win ==' -ForegroundColor Cyan
npx electron-builder --win --x64

Write-Host ''
Write-Host 'Готово. Артефакты в папке release:' -ForegroundColor Green
Get-ChildItem -LiteralPath .\release -Filter *.exe | ForEach-Object {
    '  {0}  {1:N1} MB' -f $_.Name, ($_.Length / 1MB)
}
