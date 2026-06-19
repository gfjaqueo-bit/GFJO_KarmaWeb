# Libera el puerto 5050 si está ocupado, luego inicia el backend
$port = 5050
$pids = netstat -ano | Select-String ":$port " | ForEach-Object { ($_ -split '\s+')[-1] } | Sort-Object -Unique
foreach ($p in $pids) {
    if ($p -match '^\d+$') {
        Write-Host "Puerto $port ocupado por PID $p — liberando..." -ForegroundColor Yellow
        Stop-Process -Id $p -Force -ErrorAction SilentlyContinue
    }
}
Start-Sleep -Milliseconds 500
Write-Host "Iniciando backend en puerto $port..." -ForegroundColor Green
mvn spring-boot:run
