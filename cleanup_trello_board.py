#!/usr/bin/env python3
import os
import requests
import sys

sys.stdout.reconfigure(encoding='utf-8')

API_KEY = os.getenv('TRELLO_API_KEY')
TOKEN = os.getenv('TRELLO_TOKEN')
if not API_KEY or not TOKEN:
    raise SystemExit("ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables")

BASE = 'https://api.trello.com/1'

# Find existing boards with the project name
target_name = "Landing Page CMS - 2-Day 24/7 Sprint"
print(f"Searching for existing board: {target_name}")
resp = requests.get(f'{BASE}/members/me/boards', params={
    'key': API_KEY,
    'token': TOKEN,
    'fields': 'name,url,id'
})
if resp.status_code != 200:
    raise SystemExit(f"Failed to fetch boards: {resp.status_code}")

boards = resp.json()
found = [b for b in boards if target_name in b.get('name', '')]

if found:
    for board in found:
        board_id = board['id']
        board_url = board['url']
        print(f"Found board: {board_url} (ID: {board_id}) - deleting...")
        del_resp = requests.delete(f'{BASE}/boards/{board_id}', params={
            'key': API_KEY,
            'token': TOKEN
        })
        if del_resp.status_code == 200:
            print(f"Deleted board: {board_url}")
        else:
            print(f"WARNING: Failed to delete board {board_id}: {del_resp.status_code} {del_resp.text}")
else:
    print("No existing board found with that name. Will create fresh.")

print("Cleanup complete.")
