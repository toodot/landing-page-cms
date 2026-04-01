import requests, os
key = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
boards = requests.get('https://api.trello.com/1/members/me/boards', params={'key': key, 'token': token, 'fields': 'name,id'}).json()
keep_id = 'KwQY1PNi'
target_substring = 'Landing Page CMS'
deleted = 0
for b in boards:
    if target_substring in b['name'] and b['id'] != keep_id:
        print(f'Deleting: {b["name"]} ({b["id"]})')
        r = requests.delete(f'https://api.trello.com/1/boards/{b["id"]}', params={'key': key, 'token': token})
        print(f'  Status: {r.status_code}')
        deleted += 1
print(f'Deleted {deleted} boards. Keep: {keep_id}')
