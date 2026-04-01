#!/usr/bin/env python3
import os
import requests, re, time

apiKey = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
boardId = "69c9d397be87231f429b2f30"
if not apiKey or not token:
    raise SystemExit("ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables")

# Get all labels into a dict name->id
labels_resp = requests.get(f"https://api.trello.com/1/boards/{boardId}/labels?fields=name,id&key={apiKey}&token={token}")
labels = labels_resp.json()
label_map = {lbl['name']: lbl['id'] for lbl in labels}
print(f"Loaded {len(label_map)} labels")

# Ensure we have status labels: To Do, In Progress, Done
status_labels = ["To Do", "In Progress", "Done"]
for s in status_labels:
    if s not in label_map:
        print(f"Missing status label: {s}")

# Get all cards
cards_resp = requests.get(f"https://api.trello.com/1/boards/{boardId}/cards?fields=name,idLabels&key={apiKey}&token={token}")
cards = cards_resp.json()
print(f"Total cards: {len(cards)}")

# Mapping function: crew prefix (from card name) -> label name
def map_crew_to_label(crew_prefix):
    mapping = {
        "Alpha": "Alpha", "Beta": "Beta", "Gamma": "Gamma", "Delta": "Delta", "Epsilon": "Epsilon",
        "TechTeam1": "Tech1", "TechTeam2": "Tech2", "TechTeam3": "Tech3",
        "Tech_Integration": "Integration", "Integration": "Integration",
        "TechDocs": "Docs", "TechDevOps": "DevOps", "FreelanceLead": "FreelanceLead",
        "Infrastructure": "Infrastructure", "AI_Agents": "AI_Agents", "AI_ Agents": "AI_Agents",
        "Docs": "Docs", "DevOps": "DevOps", "Integration": "Integration"
    }
    return mapping.get(crew_prefix, crew_prefix)  # fallback to same name

added = 0
for card in cards:
    card_name = card['name']
    card_id = card['id']
    current_labels = card.get('idLabels', [])
    # Find crew
    m = re.match(r'^\[([^\]]+)\]', card_name)
    labels_to_add = []
    if m:
        crew_prefix = m.group(1)
        label_name = map_crew_to_label(crew_prefix)
        if label_name not in label_map:
            # Create label on the fly with default color 'orange'
            resp = requests.post(f"https://api.trello.com/1/boards/{boardId}/labels?key={apiKey}&token={token}", data={'name': label_name, 'color': 'orange'})
            if resp.status_code == 200:
                new_lbl = resp.json()
                label_map[label_name] = new_lbl['id']
                print(f"Created label: {label_name}")
            else:
                print(f"Failed to create label {label_name}: {resp.text}")
                continue
        crew_label_id = label_map[label_name]
        if crew_label_id not in current_labels:
            labels_to_add.append(crew_label_id)
    # Add status "To Do"
    if "To Do" in label_map:
        status_id = label_map["To Do"]
        if status_id not in current_labels:
            labels_to_add.append(status_id)
    # Apply labels if any
    if labels_to_add:
        all_labels = list(set(current_labels + labels_to_add))
        # Update card's labels
        resp = requests.put(f"https://api.trello.com/1/cards/{card_id}?key={apiKey}&token={token}", data={'idLabels': ','.join(all_labels)})
        if resp.status_code == 200:
            added += 1
        else:
            print(f"Failed update {card_name}: {resp.status_code}")
        time.sleep(0.1)  # be gentle

print(f"Added labels to {added} cards")