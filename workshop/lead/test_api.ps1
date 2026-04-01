cd backend
$pid = Start-Process -NoNewWindow -PassThru -FilePath node -ArgumentList "server.js"
Start-Sleep -Seconds 3
try {
    Write-Host "Testing health endpoint..."
    $health = Invoke-RestMethod -Uri "http://localhost:3000/api_new/health" -Method Get -TimeoutSec 5
    Write-Host "Health: $($health.status)"
    
    Write-Host "`nTesting get_token (no auth)..."
    try {
        $tokenRes = Invoke-WebRequest -Uri "http://localhost:3000/api_new/get_token.php" -Method Post -Body '{}' -ContentType 'application/json' -ErrorAction Stop
        $status = $tokenRes.StatusCode
        Write-Host "Token response status: $status"
    } catch { Write-Host "Token error: $($_.Exception.Message)" }
    
    Write-Host "`nTesting resolve_url..."
    try {
        $resolveRes = Invoke-WebRequest -Uri "http://localhost:3000/api_new/resolve_url.php" -Method Post -Body '{"url":"https://facebook.com/profile.php?id=123"}' -ContentType 'application/json' -ErrorAction Stop
        Write-Host "Resolve status: $($resolveRes.StatusCode)"
    } catch { Write-Host "Resolve error: $($_.Exception.Message)" }
    
    Write-Host "`nTesting get_inbox..."
    try {
        $inboxRes = Invoke-WebRequest -Uri "http://localhost:3000/api_new/get_inbox.php?page=1&limit=10" -Method Get -ErrorAction Stop
        Write-Host "Inbox status: $($inboxRes.StatusCode)"
    } catch { Write-Host "Inbox error: $($_.Exception.Message)" }
    
    Write-Host "`nTesting analyze_sentiment..."
    try {
        $sentimentRes = Invoke-WebRequest -Uri "http://localhost:3000/api_new/analyze_sentiment" -Method Post -Body '{"text":"great"}' -ContentType 'application/json' -ErrorAction Stop
        Write-Host "Sentiment status: $($sentimentRes.StatusCode)"
    } catch { Write-Host "Sentiment error: $($_.Exception.Message)" }
} finally {
    Write-Host "`nStopping server (PID $($pid.Id))..."
    Stop-Process -Id $pid.Id -Force
}