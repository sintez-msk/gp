# Публикация табло: положите свежий data.json в эту папку и запустите скрипт.
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path -LiteralPath ".\data.json")) {
  Write-Host "Нет файла data.json в папке сайта."
  exit 1
}
git add data.json
git commit -m "Update reading board data"
git push origin main
Write-Host "Готово: https://sintez-msk.github.io/gp/"
