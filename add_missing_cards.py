#!/usr/bin/env python3
import os
import requests
import json
import time

# Trello credentials from environment
apiKey = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
if not apiKey or not token:
    raise SystemExit("ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables")

# List IDs
listIds = {
  "Backlog": "69c9d3a8c004fbc9415dc516",
  "Shift A - Doing": "69c9d3a83ec0eb5015e47dd9",
  "Shift B - Doing": "69c9d3a96533a3702418c517",
  "Review": "69c9d3aa696903902a923ac8",
  "Done": "69c9d3abfeac24fba28c0edb"
}

# Load missing tasks
with open('missing_trello_tasks.json', 'r', encoding='utf-8') as f:
  tasksData = json.load(f)

cardCount = 0
for crewName, crewInfo in tasksData['crews'].items():
  lead = crewInfo.get('lead', crewName)
  for task in crewInfo['tasks']:
    listName = task.get('list', 'Backlog')
    listId = listIds.get(listName, listIds['Backlog'])
    due_str = task['due']  # Already in ISO with timezone

    params = {
      'key': apiKey,
      'token': token,
      'idList': listId,
      'name': f"[{crewName}] {task['name']}",
      'desc': f"Lead: {lead}\n\nDue: {task['due']}\n\nCrew: {crewName}\nSprint: Landing Page CMS 48h 24/7",
      'due': due_str
    }

    try:
      resp = requests.post('https://api.trello.com/1/cards', data=params, timeout=10)
      if resp.status_code == 200:
        card = resp.json()
        print(f"[OK] Created: {card['name']} (ID: {card['id']})")
        cardCount += 1
        time.sleep(0.3)
      else:
        print(f"[ERR] Failed: {task['name']} - {resp.status_code} {resp.text[:80]}")
    except Exception as e:
      print(f"[ERR] Error: {task['name']} - {e}")

print(f"\n== Total missing cards created: {cardCount} ==")