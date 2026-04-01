#!/usr/bin/env python3
import os
import sys
import requests
import json
import time

# Ensure stdout can handle Unicode (emojis)
sys.stdout.reconfigure(encoding='utf-8')
print("DEBUG: Script started", flush=True)

API_KEY = os.getenv('TRELLO_API_KEY')
TOKEN = os.getenv('TRELLO_TOKEN')
print(f"DEBUG: API_KEY present: {bool(API_KEY)}, TOKEN present: {bool(TOKEN)}", flush=True)
if not API_KEY or not TOKEN:
    raise SystemExit("ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables")

BASE = 'https://api.trello.com/1'

# 1. Create board
board_name = "Landing Page CMS - 2-Day 24/7 Sprint"
print(f"Creating board: {board_name}")
board_resp = requests.post(f'{BASE}/boards', params={
    'key': API_KEY,
    'token': TOKEN,
    'name': board_name,
    'prefs_permissionLevel': 'private',
    'defaultLists': 'false'
})
if board_resp.status_code != 200:
    raise SystemExit(f"Failed to create board: {board_resp.status_code} {board_resp.text}")
board = board_resp.json()
board_id = board['id']
board_url = board['url']
print(f"Board created: {board_url} (ID: {board_id})")

# 2. Create lists
list_names = [
    "Backlog", "In Progress", "In Review", "Done",
    "🐛 Bugs", "📊 Test Coverage", "📚 Documentation", "🚨 Blockers",
    "🎯 Milestone H6", "🎯 Milestone H12", "🎯 Milestone H24", "🎯 Milestone H36", "🎯 Milestone H48"
]
list_ids = {}
for name in list_names:
    resp = requests.post(f'{BASE}/lists', params={
        'key': API_KEY,
        'token': TOKEN,
        'idBoard': board_id,
        'name': name
    })
    if resp.status_code != 200:
        print(f"WARNING: Failed to create list '{name}': {resp.status_code}")
        continue
    lst = resp.json()
    list_ids[name] = lst['id']
    print(f"Created list: {name}")
    time.sleep(0.1)

# 3. Create labels
label_defs = [
    ('priority:critical', 'red'),
    ('priority:high', 'orange'),
    ('priority:normal', 'yellow'),
    ('priority:low', 'green'),
    ('shift:A', 'blue'),
    ('shift:B', 'purple'),
    ('crew:alpha', 'black'),
    ('crew:beta', 'green'),
    ('crew:gamma', 'blue'),
    ('crew:delta', 'purple'),
    ('crew:epsilon', 'red'),
    ('status:todo', 'white'),
    ('status:inprogress', 'blue'),
    ('status:review', 'yellow'),
    ('status:done', 'green'),
    ('blocker:true', 'red')
]
label_ids = {}
for name, color in label_defs:
    resp = requests.post(f'{BASE}/boards/{board_id}/labels', params={
        'key': API_KEY,
        'token': TOKEN,
        'name': name,
        'color': color
    })
    if resp.status_code != 200:
        print(f"WARNING: Failed to create label '{name}': {resp.status_code}")
        continue
    label = resp.json()
    label_ids[name] = label['id']
    print(f"Created label: {name} (color: {color})")
    time.sleep(0.1)

# 4. Load tasks from all_trello_tasks.json
tasks_file = 'all_trello_tasks.json'
if not os.path.exists(tasks_file):
    raise SystemExit(f"Tasks file not found: {tasks_file}")
with open(tasks_file, 'r', encoding='utf-8') as f:
    data = json.load(f)

# Mapping crew to labels
crew_to_crew_label = {
    'Alpha': 'crew:alpha',
    'Beta': 'crew:beta',
    'Gamma': 'crew:gamma',
    'Delta': 'crew:delta',
    'Epsilon': 'crew:epsilon'
}
crew_to_shift_label = {
    'Alpha': 'shift:A',
    'Beta': 'shift:A',
    'Epsilon': 'shift:A',
    'Gamma': 'shift:B',
    'Delta': 'shift:B'
}

# 5. Create cards
card_count = 0
backlog_list_id = list_ids.get('Backlog')
if not backlog_list_id:
    raise SystemExit("Backlog list not found")

for crew_name, crew_info in data['crews'].items():
    for task in crew_info['tasks']:
        task_name = task['name']
        # Build labels
        label_ids_to_apply = []
        # Always add status:todo
        if 'status:todo' in label_ids:
            label_ids_to_apply.append(label_ids['status:todo'])
        # Add priority:high for all
        if 'priority:high' in label_ids:
            label_ids_to_apply.append(label_ids['priority:high'])
        # Add crew label if applicable
        if crew_name in crew_to_crew_label:
            cl = crew_to_crew_label[crew_name]
            if cl in label_ids:
                label_ids_to_apply.append(label_ids[cl])
        # Add shift label if applicable
        if crew_name in crew_to_shift_label:
            sl = crew_to_shift_label[crew_name]
            if sl in label_ids:
                label_ids_to_apply.append(label_ids[sl])
        # Create card
        params = {
            'key': API_KEY,
            'token': TOKEN,
            'idList': backlog_list_id,
            'name': task_name,
            'desc': f"Crew: {crew_name}\nLead: {crew_info.get('lead','N/A')}\nDue: {task.get('due','')}",
            'due': task.get('due', None)  # if due is None, Trello ignores
        }
        if label_ids_to_apply:
            params['idLabels'] = ','.join(label_ids_to_apply)
        resp = requests.post(f'{BASE}/cards', params=params)
        if resp.status_code == 200:
            card_count += 1
            print(f"Created card: {task_name}")
        else:
            print(f"ERROR: Failed to create card '{task_name}': {resp.status_code} {resp.text}")
        time.sleep(0.25)  # rate limit friendly

print(f"\n=== Summary ===")
print(f"Board URL: {board_url}")
print(f"Total cards created: {card_count}")
print(f"Board ID: {board_id}")
print("Done.")
