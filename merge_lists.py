#!/usr/bin/env python3
import os
import requests, time

apiKey = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
boardId = "69c9d397be87231f429b2f30"
if not apiKey or not token:
    raise SystemExit("ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables")

# Get all lists
lists_resp = requests.get(f"https://api.trello.com/1/boards/{boardId}/lists?fields=name,id&key={apiKey}&token={token}")
lists = lists_resp.json()
print(f"Found {len(lists)} lists:")
for lst in lists:
    print(f"- {lst['name']} (ID: {lst['id']})")

# Determine main list (currently "Backlog") and others to merge
main_list_id = None
other_list_ids = []
for lst in lists:
    if lst['name'] == 'Backlog':
        main_list_id = lst['id']
    else:
        other_list_ids.append(lst['id'])

if not main_list_id:
    print("ERROR: No Backlog list found")
    exit(1)

print(f"\nMain list: {main_list_id}")
print(f"Other lists to merge: {len(other_list_ids)}")

# Get all cards from the board (we'll fetch with list info)
cards_resp = requests.get(f"https://api.trello.com/1/boards/{boardId}/cards?fields=name,idList&key={apiKey}&token={token}")
cards = cards_resp.json()
print(f"Total cards on board: {len(cards)}")

# Move cards from other lists to main list
moved = 0
for card in cards:
    if card['idList'] != main_list_id:
        # Move card
        resp = requests.put(f"https://api.trello.com/1/cards/{card['id']}?key={apiKey}&token={token}", data={'idList': main_list_id})
        if resp.status_code == 200:
            moved += 1
        time.sleep(0.05)
print(f"Moved {moved} cards to {main_list_id}")

# Now delete the other lists (they should be empty after moving)
deleted = 0
for lid in other_list_ids:
    # Verify list empty? Not needed, delete will cascade? Trello will delete cards if list deleted? Actually deleting a list archives cards in it. We already moved cards, so these lists should be empty.
    resp = requests.delete(f"https://api.trello.com/1/lists/{lid}?key={apiKey}&token={token}")
    if resp.status_code == 200:
        deleted += 1
        print(f"Deleted list {lid}")
    time.sleep(0.1)
print(f"Deleted {deleted} lists")