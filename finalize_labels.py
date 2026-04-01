#!/usr/bin/env python3
import os
import requests, re, time

apiKey = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
boardId = "69c9d397be87231f429b2f30"
if not apiKey or not token:
    raise SystemExit("ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables")

# Load all labels
labels_resp = requests.get(f"https://api.trello.com/1/boards/{boardId}/labels?fields=name,id&key={apiKey}&token={token}")
labels = labels_resp.json()
label_map = {lbl['name']: lbl['id'] for lbl in labels}
print(f"Loaded {len(label_map)} labels")

# Status labels set
status_labels = ["To Do", "In Progress", "Done"]
status_label_ids = [label_map[s] for s in status_labels if s in label_map]

# Mapping from crew prefix to label name
crew_label_map = {
    "Alpha": "Alpha", "Beta": "Beta", "Gamma": "Gamma", "Delta": "Delta", "Epsilon": "Epsilon",
    "TechTeam1": "Tech1", "TechTeam2": "Tech2", "TechTeam3": "Tech3",
    "Tech_Integration": "Integration", "Integration": "Integration",
    "TechDocs": "Docs", "TechDevOps": "DevOps", "FreelanceLead": "FreelanceLead",
    "Infrastructure": "Infrastructure", "AI_Agents": "AI_Agents", "AI_ Agents": "AI_Agents",
    "Docs": "Docs", "DevOps": "DevOps"
}

# Get all cards
cards_resp = requests.get(f"https://api.trello.com/1/boards/{boardId}/cards?fields=name,idLabels&key={apiKey}&token={token}")
cards = cards_resp.json()
print(f"Total cards: {len(cards)}")

# Counters
additions = 0
for card in cards:
    card_id = card['id']
    name = card['name']
    current = set(card.get('idLabels', []))
    new_labels = []

    # Determine crew label
    m = re.match(r'^\[([^\]]+)\]', name)
    if m:
        crew_prefix = m.group(1)
        crew_label_name = crew_label_map.get(crew_prefix, crew_prefix)  # fallback to same
        # Ensure label exists
        if crew_label_name not in label_map:
            resp = requests.post(f"https://api.trello.com/1/boards/{boardId}/labels?key={apiKey}&token={token}", data={'name': crew_label_name, 'color': 'orange'})
            if resp.status_code == 200:
                new_lbl = resp.json()
                label_map[crew_label_name] = new_lbl['id']
                print(f"Created crew label: {crew_label_name}")
            else:
                print(f"Failed create label {crew_label_name}: {resp.text}")
                continue
        crew_label_id = label_map[crew_label_name]
        if crew_label_id not in current:
            new_labels.append(crew_label_id)
    else:
        # No crew prefix; skip crew label (or could assign "Unassigned")
        pass

    # Ensure exactly one status label: add "To Do" if no status present
    has_status = any(lbl in current for lbl in status_label_ids)
    if not has_status:
        if "To Do" in label_map:
            new_labels.append(label_map["To Do"])
        else:
            print("WARNING: To Do label missing")

    if not new_labels:
        continue

    # Update card with combined labels
    all_labels = list(current | set(new_labels))
    resp = requests.put(f"https://api.trello.com/1/cards/{card_id}?key={apiKey}&token={token}", data={'idLabels': ','.join(all_labels)})
    if resp.status_code == 200:
        additions += 1
    else:
        print(f"Failed to update {name}: {resp.status_code} {resp.text[:50]}")
    time.sleep(0.1)

print(f"Added labels to {additions} cards")