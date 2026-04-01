#!/usr/bin/env python3
import os
import requests, json, re, time

apiKey = os.getenv('TRELLO_API_KEY')
token = os.getenv('TRELLO_TOKEN')
boardId = "69c9d397be87231f429b2f30"
if not apiKey or not token:
    raise SystemExit("ERROR: Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables")

# Get board labels
labels_resp = requests.get(f"https://api.trello.com/1/boards/{boardId}/labels?fields=name,id&key={apiKey}&token={token}")
labels = labels_resp.json()
label_map = {}
for lbl in labels:
    label_map[lbl['name']] = lbl['id']
print(f"Fetched {len(label_map)} labels: {list(label_map.keys())}")

# Get all cards on board
cards_resp = requests.get(f"https://api.trello.com/1/boards/{boardId}/cards?fields=name,idList,idLabels&key={apiKey}&token={token}")
cards = cards_resp.json()
print(f"Total cards: {len(cards)}")

backlog_list_id = "69c9d3a8c004fbc9415dc516"
other_lists = ["69c9d83a83ec0eb5015e47dd9", "69c9d96533a3702418c517", "69c9d3aa696903902a923ac8", "69c9d3abfeac24fba28c0edb"]  # placeholder actual IDs from earlier

# Step 1: Move all cards to Backlog (if not already)
move_count = 0
for card in cards:
    if card['idList'] != backlog_list_id:
        resp = requests.put(f"https://api.trello.com/1/cards/{card['id']}?key={apiKey}&token={token}", data={'idList': backlog_list_id})
        if resp.status_code == 200:
            move_count += 1
        time.sleep(0.05)
print(f"Moved {move_count} cards to Backlog")

# Step 2: Add crew and status labels to all cards
status_label_name = "To Do"  # we created this
status_label_id = label_map.get(status_label_name)
if not status_label_id:
    print(f"WARNING: Status label '{status_label_name}' not found in label_map!")

added_count = 0
for card in cards:
    card_name = card['name']
    m = re.match(r'^\[([^\]]+)\]', card_name)
    if not m:
        # No crew prefix; skip labeling crew, but still add status
        new_labels = [status_label_id] if status_label_id else []
    else:
        crew_prefix = m.group(1)
        # Map crew prefix to label name
        # Our label names: Alpha, Beta, Gamma, Delta, Epsilon, Tech1, Tech2, Tech3, Integration, Docs, DevOps, FreelanceLead
        label_name = None
        if crew_prefix in ["Alpha", "Beta", "Gamma", "Delta", "Epsilon"]:
            label_name = crew_prefix
        elif crew_prefix in ["TechTeam1", "TechTeam2", "TechTeam3"]:
            # e.g., TechTeam1 -> Tech1
            label_name = crew_prefix.replace("TechTeam", "Tech")
        elif crew_prefix in ["Tech_Integration"]:
            label_name = "Integration"
        elif crew_prefix in ["TechDocs"]:
            label_name = "Docs"
        elif crew_prefix in ["TechDevOps"]:
            label_name = "DevOps"
        elif crew_prefix in ["FreelanceLead"]:
            label_name = "FreelanceLead"
        elif crew_prefix in ["Infrastructure"]:
            # Ensure Infrastructure label exists
            if "Infrastructure" not in label_map:
                # create label with a color (e.g., 'orange')
                resp = requests.post(f"https://api.trello.com/1/boards/{boardId}/labels?key={apiKey}&token={token}", data={'name': 'Infrastructure', 'color': 'orange'})
                if resp.status_code == 200:
                    new_lbl = resp.json()
                    label_map['Infrastructure'] = new_lbl['id']
                    print(f"Created Infrastructure label")
                else:
                    print(f"Failed to create Infrastructure label: {resp.text}")
                    continue
            label_name = "Infrastructure"
        elif crew_prefix in ["Integration"]:
            label_name = "Integration"
        elif crew_prefix in ["AI_Agents", "AI_ Agents"]:
            # For AI agents, we might want specific labels; they are under AI_Agents crew but tasks include specific AI agents: tech-qa, tech-security, etc.
            # Since our label set includes separate for each? Actually we have AI_Agents tasks like: tech-qa, tech-security, etc. They were under crew "AI_Agents". We don't have labels for these. We could create new labels for each agent type, but those tasks have names like "[AI_Agents] tech-qa: ...". The agent name is inside task name. Better approach: after adding crew label "AI_Agents", we could also agent-specific labels via regex. However maybe we want to treat each AI agent as separate crew? In missing_trello_tasks.json we had AI_Agents as a crew with many tasks. That means all those cards have prefix "[AI_Agents]". We haven't created a label for "AI_Agents". Let's create it (color maybe 'sky' but we used sky for FreelanceLead; use 'pink' maybe but used for Integration; use 'lime'? Use 'orange'? Already used many; we can use any. Let's create "AI_Agents" label with color 'black'? But black used for DevOps. Hmm. We have 10 colors only, but we can reuse. Let's assign 'purple' for AI_Agents? Purple used by Epsilon. It's fine to reuse.
            if "AI_Agents" not in label_map:
                resp = requests.post(f"https://api.trello.com/1/boards/{boardId}/labels?key={apiKey}&token={token}", data={'name': 'AI_Agents', 'color': 'purple'})
                if resp.status_code == 200:
                    new_lbl = resp.json()
                    label_map['AI_Agents'] = new_lbl['id']
                    print(f"Created AI_Agents label")
                else:
                    print(f"Failed to create AI_Agents label: {resp.text}")
                    continue
            label_name = "AI_Agents"
        else:
            # For any other prefix, create a label (default orange)
            if crew_prefix not in label_map:
                resp = requests.post(f"https://api.trello.com/1/boards/{boardId}/labels?key={apiKey}&token={token}", data={'name': crew_prefix, 'color': 'orange'})
                if resp.status_code == 200:
                    new_lbl = resp.json()
                    label_map[crew_prefix] = new_lbl['id']
                    print(f"Created label '{crew_prefix}'")
                else:
                    print(f"Failed to create label for {crew_prefix}: {resp.text}")
                    continue
            label_name = crew_prefix

        # Get crew label ID
        crew_label_id = label_map.get(label_name)
        if not crew_label_id:
            print(f"ERROR: No label ID for crew {label_name}")
            new_labels = [status_label_id] if status_label_id else []
        else:
            new_labels = [crew_label_id, status_label_id] if status_label_id else [crew_label_id]
    # Add labels to card
    # Use existing card labels to avoid duplicates
    current_labels = card.get('idLabels', [])
    # Merge, avoid duplicates
    combined = list(set(current_labels + (new_labels if new_labels else [])))
    if combined:
        # Update card labels (PUT card with idLabels)
        # Trello API: PUT /1/cards/[id] with idLabels=comma-separated
        resp = requests.put(f"https://api.trello.com/1/cards/{card['id']}?key={apiKey}&token={token}", data={'idLabels': ','.join(combined)})
        if resp.status_code == 200:
            added_count += 1
        else:
            print(f"Failed to update labels for {card_name}: {resp.status_code} {resp.text}")
    time.sleep(0.1)  # rate limit

print(f"Processed labels for {added_count} cards")

# Optional: Delete other lists (Shift A, Shift B, Review, Done) after moving all cards to Backlog
delete_lists = False
if delete_lists:
    # Map list name to IDs; we have these IDs: 
    list_ids_to_delete = [
        "69c9d3a83ec0eb5015e47dd9",  # Shift A - Doing
        "69c9d3a96533a3702418c517",  # Shift B - Doing
        "69c9d3aa696903902a923ac8",  # Review
        "69c9d3abfeac24fba28c0edb"   # Done
    ]
    for lid in list_ids_to_delete:
        resp = requests.delete(f"https://api.trello.com/1/lists/{lid}?key={apiKey}&token={token}")
        if resp.status_code == 200:
            print(f"Deleted list {lid}")
        time.sleep(0.1)

print("Done.")