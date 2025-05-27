
import json
import random
import sys

def process_menu_items(items_json_str):
    try:
        items = json.loads(items_json_str)
        processed_items = []

        for item in items:
            # Add popularity score
            item['popularityScore'] = random.randint(60, 100)

            # Add tags (e.g., Chef Special, Seasonal)
            item['tags'] = []
            if random.random() < 0.2: # 20% chance of being a Chef Special
                item['tags'].append("Chef Special")
            if random.random() < 0.3: # 30% chance of being Seasonal
                item['tags'].append("Seasonal")
            
            if not item['tags']: # ensure tags is not empty for schema if nothing was added
                 del item['tags'] # or item['tags'] = [] if schema requires it always present

            # Mock dynamic pricing adjustment
            # Example: if seasonal and a drink, increase price slightly
            if 'Seasonal' in item.get('tags', []) and item.get('itemType') == 'drink':
                item['priceInRupees'] = round(item['priceInRupees'] * 1.1, 0) # 10% increase, rounded

            # Example: if very popular, slight discount as a promotion
            if item['popularityScore'] > 95 and random.random() < 0.5 :
                 item['priceInRupees'] = round(item['priceInRupees'] * 0.95, 0) # 5% discount
                 if 'tags' not in item: item['tags'] = []
                 item['tags'].append("Popular Pick Discount!")


            # Ensure imageUrl is present, if not, add placeholder hint for frontend (though frontend handles placeholder)
            if 'imageUrl' not in item or not item['imageUrl']:
                # Python script doesn't add placeholder URLs, it might just note its absence
                # or the schema definition for the AI should make it optional.
                # The AI prompt already makes it optional.
                pass
            
            processed_items.append(item)
        
        return json.dumps(processed_items)

    except Exception as e:
        # Log error to stderr for the Node.js process to potentially capture
        print(f"Python script error: {e}", file=sys.stderr)
        # Return original items or empty list on error to avoid breaking the flow entirely
        # For robustness, could return items_json_str or an empty list
        return json.dumps([]) 

if __name__ == "__main__":
    input_json = sys.stdin.read()
    output_json = process_menu_items(input_json)
    print(output_json)
    sys.exit(0)
