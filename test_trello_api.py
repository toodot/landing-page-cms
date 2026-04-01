import requests, os
key = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
BOARD_ID = 'KwQY1PNi'
url = f'https://api.trello.com/1/boards/{BOARD_ID}/cards'
params = {'key': key, 'token': token, 'fields': 'name,desc,idList'}
r = requests.get(url, params=params)
print('Status:', r.status_code)
print('Response preview:', r.text[:200])
if r.status_code == 200:
    cards = r.json()
    print('Cards count:', len(cards))
else:
    print('Error, response not JSON')
