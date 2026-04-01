import requests, os, json

API_KEY = os.getenv('TRELLO_API_KEY')
TOKEN = os.getenv('TRELLO_TOKEN')
BOARD_ID = 'KwQY1PNi'
IN_PROGRESS_LIST_ID = '69cb3248133736befc89f9eb'

# Get all cards
cards = requests.get(f'https://api.trello.com/1/boards/{BOARD_ID}/cards', params={'key': API_KEY, 'token': TOKEN, 'fields': 'name,desc,idList'}).json()

# High-priority tasks to move (first tasks from each crew's timeline)
priority_task_names = [
    # Alpha - first 3 tasks (H0-6)
    'MongoDB connection + User schema',
    'Registration API (email + password)',
    'Login API (JWT)',
    # Beta - first 5 tasks
    'Component library scaffolding',
    'Button component',
    'Input component',
    'Card component',
    'Modal component',
    # Gamma - first 4 tasks
    'Canvas setup with react-dnd backend',
    'Component palette sidebar (draggable items)',
    'Drop zones + selection',
    'Property panel (text, color, image)',
    # Delta - first 3
    'Template schema + CRUD API',
    'Business template: Corporate',
    'Business template: Agency',
    # Epsilon - first 2
    'Dashboard layout + routing',
    'User management (list, view) - superadmin only',
    # TechTeam1 - first 3
    'Windows Server 2025 VPS provisioning',
    'Install Node.js, Docker (MongoDB+Redis)',
    'Configure IIS + ARR + URL Rewrite',
    # TechTeam2 - first 2
    'MongoDB indexes',
    'Redis cache strategy',
    # TechTeam3 - first 2
    'Jest + React Testing Library setup',
    'Playwright E2E test framework',
]

# Find card IDs by name
cards_to_move = []
for card in cards:
    if card['name'] in priority_task_names:
        cards_to_move.append(card['id'])
        print(f"Found: {card['name']}")

print(f'\nTotal priority cards to move: {len(cards_to_move)}')

# Move each card to In Progress
for card_id in cards_to_move:
    url = f'https://api.trello.com/1/cards/{card_id}'
    params = {'key': API_KEY, 'token': TOKEN, 'idList': IN_PROGRESS_LIST_ID}
    r = requests.put(url, params=params)
    if r.status_code == 200:
        print(f'Moved: {card_id[:8]}...')
    else:
        print(f'Failed to move {card_id[:8]}: {r.status_code} {r.text}')

print('Done.')
