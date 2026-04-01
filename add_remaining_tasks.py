#!/usr/bin/env python3
import os, requests, json, time, sys
sys.stdout.reconfigure(encoding='utf-8')

API_KEY = os.getenv('TRELLO_API_KEY')
TOKEN = os.getenv('TRELLO_TOKEN')
BOARD_ID = '69cb34e030f13d5afb20c1fa'

# 1) Verify board and get lists
lists_resp = requests.get(f'https://api.trello.com/1/boards/{BOARD_ID}/lists', params={'key': API_KEY, 'token': TOKEN})
if lists_resp.status_code != 200:
    print(f"ERROR: Cannot fetch board lists: {lists_resp.status_code}")
    exit(1)
lists = lists_resp.json()
list_map = {}
for lst in lists:
    list_map[lst['name'].lower()] = lst['id']
print(f"✓ Lists: {list(list_map.keys())}")

backlog_id = list_map.get('backlog')
if not backlog_id:
    print("ERROR: No 'Backlog' list")
    exit(1)

# 2) Get existing cards in Backlog to avoid duplicates
cards_resp = requests.get(f'https://api.trello.com/1/lists/{backlog_id}/cards', params={'key': API_KEY, 'token': TOKEN, 'fields': 'name'})
existing_names = set()
if cards_resp.status_code == 200:
    for card in cards_resp.json():
        existing_names.add(card['name'])
print(f"✓ Backlog already has {len(existing_names)} cards")

# 3) Load all tasks
with open('all_trello_tasks.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# 4) Get or create labels
labels = requests.get(f'https://api.trello.com/1/boards/{BOARD_ID}/labels', params={'key': API_KEY, 'token': TOKEN}).json()
label_map = {}
for lbl in labels:
    label_map[lbl['name']] = lbl['id']
label_defs = [
    ('priority:critical', 'red'), ('priority:high', 'orange'), ('priority:normal', 'yellow'), ('priority:low', 'green'),
    ('shift:A', 'blue'), ('shift:B', 'purple'),
    ('crew:alpha', 'black'), ('crew:beta', 'green'), ('crew:gamma', 'blue'), ('crew:delta', 'purple'), ('crew:epsilon', 'red'),
]
for name, color in label_defs:
    if name not in label_map:
        r = requests.post(f'https://api.trello.com/1/boards/{BOARD_ID}/labels', params={'key': API_KEY, 'token': TOKEN, 'name': name, 'color': color})
        if r.status_code == 200:
            label_map[name] = r.json()['id']
            print(f"Created label: {name}")

crew_to_crew_label = {
    'Alpha': 'crew:alpha', 'Beta': 'crew:beta', 'Gamma': 'crew:gamma',
    'Delta': 'crew:delta', 'Epsilon': 'crew:epsilon'
}
crew_to_shift_label = {
    'Alpha': 'shift:A', 'Beta': 'shift:A', 'Epsilon': 'shift:A',
    'Gamma': 'shift:B', 'Delta': 'shift:B'
}

# 5) Add missing tasks to Backlog
added = 0
for crew_name, crew_info in data['crews'].items():
    for task in crew_info['tasks']:
        name = task['name']
        if name in existing_names:
            continue  # skip already added
        due = task.get('due', '')
        desc = f"Crew: {crew_name}\nLead: {crew_info.get('lead','N/A')}\nDue: {due}"
        lbl_ids = []
        if 'priority:high' in label_map:
            lbl_ids.append(label_map['priority:high'])
        cl = crew_to_crew_label.get(crew_name)
        if cl and cl in label_map:
            lbl_ids.append(label_map[cl])
        sl = crew_to_shift_label.get(crew_name)
        if sl and sl in label_map:
            lbl_ids.append(label_map[sl])
        params = {
            'key': API_KEY, 'token': TOKEN,
            'idList': backlog_id,
            'name': name,
            'desc': desc,
            'idLabels': ','.join(lbl_ids) if lbl_ids else None
        }
        r = requests.post('https://api.trello.com/1/cards', params=params)
        if r.status_code == 200:
            added += 1
            print(f"Added: {name}")
        else:
            print(f"Failed: {name} ({r.status_code})")
        time.sleep(0.1)  # rate limit friendly

print(f"\n✓ Added {added} new cards to Backlog")
print(f"Board URL: https://trello.com/b/{BOARD_ID}/landing-page-cms-48h-sprint-launch-2024-04-02-1930")
