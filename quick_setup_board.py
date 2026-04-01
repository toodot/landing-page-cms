#!/usr/bin/env python3
import os, requests, json, time
print("Creating board...")
API_KEY = os.getenv('TRELLO_API_KEY')
TOKEN = os.getenv('TRELLO_TOKEN')
BASE = 'https://api.trello.com/1'

# Create board
board_resp = requests.post(f'{BASE}/boards', params={
    'key': API_KEY, 'token': TOKEN,
    'name': "Landing Page CMS - 2-Day 24/7 Sprint",
    'prefs_permissionLevel': 'private',
    'defaultLists': 'false'
})
if board_resp.status_code != 200:
    print("Failed:", board_resp.status_code, board_resp.text)
    exit(1)
board = board_resp.json()
board_id = board['id']
board_url = board['url']
print(f"Board: {board_url}")
print(f"Board ID (use this): {board_id}")

# Create lists
list_names = [
    "Backlog", "In Progress", "In Review", "Done",
    "🐛 Bugs", "📊 Test Coverage", "📚 Documentation", "🚨 Blockers",
    "🎯 Milestone H6", "🎯 Milestone H12", "🎯 Milestone H24", "🎯 Milestone H36", "🎯 Milestone H48"
]
list_ids = {}
for name in list_names:
    r = requests.post(f'{BASE}/lists', params={'key': API_KEY, 'token': TOKEN, 'idBoard': board_id, 'name': name})
    if r.status_code == 200:
        lst = r.json()
        list_ids[name] = lst['id']
        print(f"List: {name}")
    else:
        print(f"Failed list {name}: {r.status_code}")
    time.sleep(0.1)

# Load tasks from all_trello_tasks.json
with open('all_trello_tasks.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

crew_to_crew_label = {
    'Alpha': 'crew:alpha', 'Beta': 'crew:beta', 'Gamma': 'crew:gamma',
    'Delta': 'crew:delta', 'Epsilon': 'crew:epsilon'
}
crew_to_shift_label = {
    'Alpha': 'shift:A', 'Beta': 'shift:A', 'Epsilon': 'shift:A',
    'Gamma': 'shift:B', 'Delta': 'shift:B'
}
label_ids = {}  # We'll create labels too (skip for speed?) Actually we need labels for proper assignment. Let's create a few minimal labels.

# Create some labels (priority, crew, shift)
label_defs = [
    ('priority:critical', 'red'), ('priority:high', 'orange'), ('priority:normal', 'yellow'), ('priority:low', 'green'),
    ('shift:A', 'blue'), ('shift:B', 'purple'),
    ('crew:alpha', 'black'), ('crew:beta', 'green'), ('crew:gamma', 'blue'), ('crew:delta', 'purple'), ('crew:epsilon', 'red'),
]
for name, color in label_defs:
    r = requests.post(f'{BASE}/boards/{board_id}/labels', params={'key': API_KEY, 'token': TOKEN, 'name': name, 'color': color})
    if r.status_code == 200:
        label_ids[name] = r.json()['id']

backlog_id = list_ids.get('Backlog')
if not backlog_id:
    print("ERROR: No Backlog list")
    exit(1)

# Create cards (only top priority tasks to save time)
priority_task_names = [
    # Alpha
    'MongoDB connection + User schema',
    'Registration API (email + password)',
    'Login API (JWT)',
    # Beta
    'Component library scaffolding',
    'Button component',
    'Input component',
    'Card component',
    'Modal component',
    # Gamma
    'Canvas setup with react-dnd backend',
    'Component palette sidebar (draggable items)',
    'Drop zones + selection',
    'Property panel (text, color, image)',
    # Delta
    'Template schema + CRUD API',
    'Business template: Corporate',
    'Business template: Agency',
    # Epsilon
    'Dashboard layout + routing',
    'User management (list, view) - superadmin only',
    # TechTeam1
    'Windows Server 2025 VPS provisioning',
    'Install Node.js, Docker (MongoDB+Redis)',
    'Configure IIS + ARR + URL Rewrite',
    # TechTeam2
    'MongoDB indexes',
    'Redis cache strategy',
    # TechTeam3
    'Jest + React Testing Library setup',
    'Playwright E2E test framework',
]
print(f"Priority tasks count: {len(priority_task_names)}")
moved = 0
for crew_name, crew_info in data['crews'].items():
    for task in crew_info['tasks']:
        task_name = task['name']
        if task_name not in priority_task_names:
            continue
        # Build labels
        lbls = []
        if 'priority:high' in label_ids:
            lbls.append(label_ids['priority:high'])
        if crew_name in crew_to_crew_label and crew_to_crew_label[crew_name] in label_ids:
            lbls.append(label_ids[crew_to_crew_label[crew_name]])
        if crew_name in crew_to_shift_label and crew_to_shift_label[crew_name] in label_ids:
            lbls.append(label_ids[crew_to_shift_label[crew_name]])
        params = {
            'key': API_KEY, 'token': TOKEN,
            'idList': backlog_id,
            'name': task_name,
            'desc': f"Crew: {crew_name}\nLead: {crew_info.get('lead','N/A')}\nDue: {task.get('due','')}",
            'idLabels': ','.join(lbls) if lbls else None
        }
        r = requests.post(f'{BASE}/cards', params=params)
        if r.status_code == 200:
            moved += 1
            print(f"Card: {task_name}")
        else:
            print(f"Failed card {task_name}: {r.status_code} {r.text}")
        time.sleep(0.2)

print(f"\n=== Board ready ===")
print(f"Board URL: {board_url}")
print(f"Board ID: {board_id}")
print(f"Priority cards created: {moved}")

# Also write board_id to a file for later use
with open('current_board_id.txt', 'w') as f:
    f.write(board_id)
