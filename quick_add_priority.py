import requests, os, json

API_KEY = os.getenv('TRELLO_API_KEY')
TOKEN = os.getenv('TRELLO_TOKEN')
BOARD_ID = '69cb34e030f13d5afb20c1fa'

# Get lists to find Backlog
lists = requests.get(f'https://api.trello.com/1/boards/{BOARD_ID}/lists', params={'key': API_KEY, 'token': TOKEN}).json()
backlog_id = None
for lst in lists:
    if 'backlog' in lst['name'].lower():
        backlog_id = lst['id']
        print(f"Found Backlog: {lst['name']} -> {backlog_id}")
        break
if not backlog_id:
    print("ERROR: No Backlog list found")
    exit(1)

# Load priority tasks
with open('all_trello_tasks.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

priority_crews = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'TechTeam1', 'TechTeam2', 'TechTeam3']
crew_to_crew_label = {
    'Alpha': 'crew:alpha', 'Beta': 'crew:beta', 'Gamma': 'crew:gamma',
    'Delta': 'crew:delta', 'Epsilon': 'crew:epsilon'
}
crew_to_shift_label = {
    'Alpha': 'shift:A', 'Beta': 'shift:A', 'Epsilon': 'shift:A',
    'Gamma': 'shift:B', 'Delta': 'shift:B'
}

# For labels, we need to get or create them on the board. We'll try to get existing labels.
labels = requests.get(f'https://api.trello.com/1/boards/{BOARD_ID}/labels', params={'key': API_KEY, 'token': TOKEN}).json()
label_map = {}
for lbl in labels:
    label_map[lbl['name']] = lbl['id']
print(f"Existing labels: {list(label_map.keys())}")

# Create missing labels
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

# Collect priority tasks (first tasks from each crew)
priority_tasks = []
for crew in priority_crews:
    if crew in data['crews']:
        tasks = data['crews'][crew]['tasks'][:5]  # first 5 tasks
        for t in tasks:
            t['crew'] = crew
            t['lead'] = data['crews'][crew]['lead']
        priority_tasks.extend(tasks)
print(f"Priority tasks to add: {len(priority_tasks)}")

# Create cards
moved = 0
for t in priority_tasks:
    name = t['name']
    crew = t['crew']
    lead = t.get('lead', 'N/A')
    due = t.get('due', '')
    desc = f"Crew: {crew}\nLead: {lead}\nDue: {due}"
    lbl_ids = []
    # Add priority:high
    if 'priority:high' in label_map:
        lbl_ids.append(label_map['priority:high'])
    # Add crew label
    cl = crew_to_crew_label.get(crew)
    if cl and cl in label_map:
        lbl_ids.append(label_map[cl])
    # Add shift label
    sl = crew_to_shift_label.get(crew)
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
        moved += 1
        print(f"Card: {name}")
    else:
        print(f"Failed card {name}: {r.status_code} {r.text}")
    # No sleep? Might hit rate limit, but small number (~40) should be okay. Sleep 0.2 anyway.
    import time; time.sleep(0.2)

print(f"\nBoard ID: {BOARD_ID}")
print(f"Added {moved} priority cards to Backlog")
print(f"Board URL: https://trello.com/b/{BOARD_ID}/landing-page-cms-48h-sprint-launch-2024-04-02-1930")
