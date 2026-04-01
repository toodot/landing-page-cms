import requests, os
key = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
url = 'https://api.trello.com/1/members/me/boards'
params = {'key': key, 'token': token, 'fields': 'name,id'}
r = requests.get(url, params=params)
print('Status:', r.status_code)
if r.status_code == 200:
    boards = r.json()
    print('Boards:')
    for b in boards:
        if 'Landing Page CMS' in b['name']:
            print(f"  {b['name']} - {b['id']}")
else:
    print('Error:', r.text)
