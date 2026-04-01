import requests, os, sys

# Ensure stdout can handle UTF-8
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
else:
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'ignore')

API_KEY = os.getenv('TRELLO_API_KEY')
TOKEN = os.getenv('TRELLO_TOKEN')
BOARD_ID = 'KwQY1PNi'  # The board we just created

# Get board details
cards = requests.get(f'https://api.trello.com/1/boards/{BOARD_ID}/cards', params={'key': API_KEY, 'token': TOKEN}).json()
lists = requests.get(f'https://api.trello.com/1/boards/{BOARD_ID}/lists', params={'key': API_KEY, 'token': TOKEN}).json()

print(f'Board ID: {BOARD_ID}')
print(f'Total cards: {len(cards)}')
print(f'Total lists: {len(lists)}')
print('\nLists:')
for lst in lists:
    name = lst["name"].encode('utf-8', errors='ignore').decode('utf-8')
    print(f'  - {name} (id: {lst["id"]})')

# Count cards per list
list_counts = {}
for lst in lists:
    safe_name = lst["name"].encode('utf-8', errors='ignore').decode('utf-8')
    list_counts[lst['id']] = {'name': safe_name, 'count': 0}
for card in cards:
    if card['idList'] in list_counts:
        list_counts[card['idList']]['count'] += 1

print('\nCard counts per list:')
for info in list_counts.values():
    print(f'  {info["name"]}: {info["count"]} cards')

# Check if we have all expected tasks
expected_crews = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'TechTeam1', 'TechTeam2', 'TechTeam3', 'Infrastructure', 'Tech_Integration', 'TechDocs', 'TechDevOps', 'FreelanceLead']
crew_cards = {}
for card in cards:
    desc = card.get('desc', '').lower()
    name = card.get('name', '').lower()
    for crew in expected_crews:
        if crew.lower() in desc or crew.lower() in name:
            crew_cards[crew] = crew_cards.get(crew, 0) + 1

print('\nCards per crew (estimated):')
for crew, count in sorted(crew_cards.items()):
    print(f'  {crew}: {count}')
