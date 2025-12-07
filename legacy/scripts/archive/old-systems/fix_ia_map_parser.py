#!/usr/bin/env python3
"""
Fix IA_MAP.json parser - Handle comments and create clean JSON
"""

import json
import re

def clean_json_with_comments(filepath):
    """Remove // comments from JSON file and return clean JSON"""

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove // comments (lines that start with // after whitespace)
    lines = content.split('\n')
    clean_lines = []

    for line in lines:
        # Remove inline comments (// followed by anything until end of line)
        line = re.sub(r'\s*//.*$', '', line)

        # Only keep non-empty lines
        if line.strip():
            clean_lines.append(line)

    # Join back to string
    clean_content = '\n'.join(clean_lines)

    # Test if it's valid JSON
    try:
        parsed = json.loads(clean_content)
        print("SUCCESS: Successfully parsed clean JSON")
        return parsed, clean_content
    except json.JSONDecodeError as e:
        print(f"ERROR: JSON parsing failed: {e}")
        print("Clean content preview:")
        print(clean_content[:1000])
        return None, None

def create_clean_ia_map():
    """Create a clean version of IA_MAP.json without comments"""

    original_file = "contracts/ia/IA_MAP.json"
    clean_file = "contracts/ia/IA_MAP_clean.json"

    print("Processing IA_MAP.json...")

    # Clean the JSON
    parsed_data, clean_content = clean_json_with_comments(original_file)

    if parsed_data is None:
        print("Failed to create clean JSON")
        return False

    # Save clean version
    with open(clean_file, 'w', encoding='utf-8') as f:
        json.dump(parsed_data, f, indent=2, ensure_ascii=False)

        print(f"SUCCESS: Created clean JSON: {clean_file}")

    # Test loading the clean file
    try:
        with open(clean_file, 'r', encoding='utf-8') as f:
            test_data = json.load(f)
        print(f"SUCCESS: Clean file loads successfully: {len(test_data)} keys")
        return True
    except Exception as e:
        print(f"ERROR: Clean file test failed: {e}")
        return False

def analyze_ia_structure(ia_data):
    """Analyze the structure of IA_MAP to understand screen references"""

    print("\nAnalyzing IA structure...")

    # Look for screen references in different parts
    screen_references = set()

    def find_screen_refs(obj, path=""):
        """Recursively find screen references"""
        if isinstance(obj, dict):
            for key, value in obj.items():
                current_path = f"{path}.{key}" if path else key

                # Look for screen-related keys
                if any(screen_word in key.lower() for screen_word in ['screen', 'page', 'view', 'ui']):
                    if isinstance(value, str):
                        screen_references.add(value.strip())
                    elif isinstance(value, list):
                        for item in value:
                            if isinstance(item, str):
                                screen_references.add(item.strip())

                # Continue recursion
                if isinstance(value, (dict, list)):
                    find_screen_refs(value, current_path)

        elif isinstance(obj, list):
            for item in obj:
                if isinstance(item, (dict, list)):
                    find_screen_refs(item, path)

    find_screen_refs(ia_data)

    print(f"Found {len(screen_references)} potential screen references in IA_MAP")

    # Show sample references
    sample_refs = list(screen_references)[:10]
    print("Sample screen references:")
    for ref in sample_refs:
        print(f"  - {ref}")

    return screen_references

if __name__ == "__main__":
    # Create clean IA_MAP
    success = create_clean_ia_map()

    if success:
        # Load and analyze the clean data
        with open("contracts/ia/IA_MAP_clean.json", 'r', encoding='utf-8') as f:
            ia_data = json.load(f)

        screen_refs = analyze_ia_structure(ia_data)

        print(f"\nSUCCESS: IA_MAP processing complete!")
        print(f"   - Clean JSON created: contracts/ia/IA_MAP_clean.json")
        print(f"   - Screen references found: {len(screen_refs)}")
    else:
        print("\nERROR: IA_MAP processing failed!")
