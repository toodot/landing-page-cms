import requests, os, json, time

API_KEY = os.getenv('TRELLO_API_KEY')
TOKEN = os.getenv('TRELLO_TOKEN')
BOARD_ID = '69cb34e030f13d5afb20c1fa'

# Get all lists
lists = requests.get(f'https://api.trello.com/1/boards/{BOARD_ID}/lists', params={'key': API_KEY, 'token': TOKEN}).json()
list_map = {}
for lst in lists:
    list_map[lst['name'].lower()] = lst['id']
print(f"Lists: {list(list_map.keys())}")

backlog_id = list_map.get('backlog')
inprogress_id = list_map.get('in progress')  # note space
if not backlog_id or not inprogress_id:
    print("ERROR: Missing Backlog or In Progress list")
    exit(1)

# Get all cards in Backlog
cards = requests.get(f'https://api.trello.com/1/lists/{backlog_id}/cards', params={'key': API_KEY, 'token': TOKEN, 'fields': 'name,id'}).json()
print(f"Backlog has {len(cards)} cards")

# Priority task names to move
priority_names = [
    'MongoDB connection + User schema',
    'Registration API (email + password)',
    'Login API (JWT)',
    'Protected routes middleware',
    'Rate limiting (Redis)',
    'Component library scaffolding',
    'Button component',
    'Input component',
    'Card component',
    'Modal component',
    'Canvas setup with react-dnd backend',
    'Component palette sidebar (draggable items)',
    'Drop zones + selection',
    'Property panel (text, color, image)',
    'Save to MongoDB',
    'Template schema + CRUD API',
    'Business template: Corporate',
    'Business template: Agency',
    'Business template: SaaS',
    'Business template: Consulting',
    'Dashboard layout + routing',
    'User management (list, view) - superadmin only',
    'Page management (list own pages, CRUD)',
    'Settings page (basic)',
    'Audit log (basic)',
    'Windows Server 2025 VPS provisioning',
    'Install Node.js, Docker (MongoDB+Redis)',
    'Configure IIS + ARR + URL Rewrite',
    'SSL via Let\'s Encrypt',
    'PM2-windows-startup',
    'MongoDB indexes',
    'Redis cache strategy',
    'Connection pooling',
    'Backup script',
    'MongoDB optimization (indexes, aggregation)',
    'Jest + React Testing Library setup',
    'Playwright E2E test framework',
    'Cross-browser testing matrix',
    'Accessibility audits (WCAG 2.1)',
    'Security scanning (OWASP ZAP, dependency audit)',
]

# Find card IDs to move
cards_to_move = []
for card in cards:
    if card['name'] in priority_names:
        cards_to_move.append(card['id'])
        print(f"Found: {card['name']}")

print(f"\nMoving {len(cards_to_move)} cards to In Progress...")
for cid in cards_to_move:
    url = f'https://api.trello.com/1/cards/{cid}'
    r = requests.put(url, params={'key': API_KEY, 'token': TOKEN, 'idList': inprogress_id})
    if r.status_code == 200:
        print(f"Moved: {cid[:8]}...")
    else:
        print(f"Failed {cid[:8]}: {r.status_code}")
    time.sleep(0.2)

print("Done.")
