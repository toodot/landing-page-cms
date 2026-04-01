import requests, os
key = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
board_id = '69cb34e030f13d5afb20c1fa'
cards = requests.get(f'https://api.trello.com/1/boards/{board_id}/cards', params={'key': key, 'token': token, 'fields': 'name,idList'}).json()
lists = requests.get(f'https://api.trello.com/1/boards/{board_id}/lists', params={'key': key, 'token': token}).json()
print(f'Board {board_id}: {len(cards)} cards, {len(lists)} lists')
list_counts = {}
for lst in lists:
    list_counts[lst['id']] = {'name': lst['name'], 'count': 0}
for card in cards:
    if card['idList'] in list_counts:
        list_counts[card['idList']]['count'] += 1
for info in sorted(list_counts.values(), key=lambda x: x['name']):
    print(f"  {info['name']}: {info['count']}")
