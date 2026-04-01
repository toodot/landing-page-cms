#!/usr/bin/env python3
import os
import requests
import json
import time

# Trello credentials from environment
apiKey = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
boardId = "69c9d397be87231f429b2f30"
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

# Load tasks
with open('trello_cards.json', 'r', encoding='utf-8') as f:
  tasksData = json.load(f)

labelColors = {
  "Alpha": "red",
  "Beta": "blue",
  "Gamma": "green",
  "Delta": "yellow",
  "Epsilon": "purple",
  "TechTeam1": "orange",
  "TechTeam2": "orange",
  "TechTeam3": "orange"
}

cardCount = 0
for crewName, crewInfo in tasksData['crews'].items():
  lead = crewInfo['lead']
  color = labelColors.get(crewName, "blue")
  for task in crewInfo['tasks']:
    listId = listIds[task['list']]
    # Parse due date (already in local timezone string) -> convert to UTC ISO8601
    # Task due is like "2025-04-02T12:00:00+07:00"
    due_str = task['due']
    # Simple: keep as is, Trello accepts timezone offset? Use local as provided.
    dueUtc = due_str

    params = {
      'key': apiKey,
      'token': token,
      'idList': listId,
      'name': f"[{crewName}] {task['name']}",
      'desc': f"Lead: {lead}\n\nDue: {task['due']}\n\nCrew: {crewName}\nSprint: Landing Page CMS 48h 24/7",
      'due': dueUtc
    }

    try:
      resp = requests.post('https://api.trello.com/1/cards', data=params, timeout=10)
      if resp.status_code == 200:
        card = resp.json()
        print(f"[OK] Created: {card['name']} (ID: {card['id']})")
        cardCount += 1
        time.sleep(0.25)  # rate limit friendly (4 per second)
      else:
        print(f"[ERR] Failed: {task['name']} - {resp.status_code} {resp.text[:100]}")
    except Exception as e:
      print(f"[ERR] Error: {task['name']} - {e}")

print(f"\n== Total cards created: {cardCount} ==")