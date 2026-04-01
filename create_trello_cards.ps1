# Create Trello cards for all tasks
$apiKey = $env:TRELLO_API_KEY
$token = $env:TRELLO_TOKEN
$boardId = "69c9d397be87231f429b2f30"
if (-not $apiKey -or -not $token) {
    Write-Error "ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables"
    exit 1
}

# Map list names to IDs
$listIds = @{
  "Backlog" = "69c9d3a8c004fbc9415dc516"
  "Shift A - Doing" = "69c9d3a83ec0eb5015e47dd9"
  "Shift B - Doing" = "69c9d3a96533a3702418c517"
  "Review" = "69c9d3aa696903902a923ac8"
  "Done" = "69c9d3abfeac24fba28c0edb"
}

# Load tasks from JSON file
$tasksData = Get-Content "trello_cards.json" -Raw | ConvertFrom-Json

# Color labels mapping (Trello uses predefined colors)
$labelColors = @{
  "Alpha" = "red"
  "Beta" = "blue"
  "Gamma" = "green"
  "Delta" = "yellow"
  "Epsilon" = "purple"
  "TechTeam1" = "orange"
  "TechTeam2" = "orange"
  "TechTeam3" = "orange"
}

$cardCount = 0
$ErrorActionPreference = "Continue"

# Access crews as a hashtable
$crews = $tasksData.crews
foreach ($crewName in $crews.Keys) {
  $crewInfo = $crews[$crewName]
  $lead = $crewInfo.lead
  $color = $labelColors[$crewName]

  foreach ($task in $crewInfo.tasks) {
    $listId = $listIds[$task.list]
    # Convert to UTC for Trello due date (ISO 8601)
    $dueDt = [DateTime]::Parse($task.due)
    $dueDate = $dueDt.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.000Z")

    # Build card body as form data
    $params = @{
      idList = $listId
      name = "[$crewName] $($task.name)"
      desc = "Lead: $lead`n`n**Due:** $($task.due)`n`n**Crew:** $crewName`n**Sprint:** Landing Page CMS 48h 24/7"
      due = $dueDate
    }

    try {
      $card = Invoke-RestMethod -Uri "https://api.trello.com/1/cards?key=$apiKey&token=$token" -Method Post -Body $params
      Write-Host "✅ Created card: $($card.name) (ID: $($card.id))"
      $cardCount++

      # Rate limit compliance: small delay
      Start-Sleep -Milliseconds 300
    } catch {
      Write-Host "❌ Failed to create card: $($task.name) - Error: $($_.Exception.Message)"
    }
  }
}

Write-Host "`n🎉 Total cards created: $cardCount"