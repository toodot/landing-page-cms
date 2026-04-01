$key = $env:TRELLO_API_KEY
$token = $env:TRELLO_TOKEN
if (-not $key -or -not $token) {
    Write-Error "ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables"
    exit 1
}

$cards = @{
  '69cb3bcd0a37c8e1f43734ce' = 'Template schema + CRUD API'
  '69cb3bce48b29f55af68605b' = 'Create first 10 templates (seeded)'
  '69cb3bd377d64f166c8b3d29' = 'Template preview generation (frontend preview)'
  '69cb3bd4a9c88be8c30d5665' = 'SEO meta tags per template'
  '69cb3bd28b90e952bf5dd2ba' = 'Export bundle as ZIP'
}

foreach ($cardId in $cards.Keys) {
  $message = "✅ DONE by Beta - $($cards[$cardId])"
  $uri = "https://api.trello.com/1/cards/$cardId/actions/comments?key=$key&token=$token"
  try {
    Invoke-RestMethod -Uri $uri -Method Post -Body @{ text = $message }
    Write-Host "Commented on card $cardId"
  } catch {
    Write-Host "Error on $cardId : $($_.Exception.Message)"
  }
}