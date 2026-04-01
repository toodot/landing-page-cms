import requests, os
key = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
r = requests.get('https://api.trello.com/1/members/me/boards', params={'key': key, 'token': token, 'fields': 'name,id'})
print('Status:', r.status_code)
if r.status_code == 200:
    boards = r.json()
    print('Boards count:', len(boards))
    for b in boards:
        print(f"{b['name']} - {b['id']}")
else:
    print('Error:', r.text[:200])
