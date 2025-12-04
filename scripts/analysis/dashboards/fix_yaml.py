#!/usr/bin/env python3

def fix_yaml_file():
    with open('master/Master_dashboard OpenAPI.yaml', 'r', encoding='utf-8') as f:
        lines = f.readlines()

    # Find all misplaced paths (inside requestBody)
    misplaced_paths = []
    i = 0
    while i < len(lines):
        if 'requestBody:' in lines[i]:
            # Look for paths inside this requestBody
            j = i + 1
            path_start = -1
            path_end = -1
            while j < len(lines):
                if lines[j].startswith('  /api/'):
                    if path_start == -1:
                        path_start = j
                    path_end = j
                elif lines[j].strip() == '' and path_start != -1:
                    # End of path block
                    break
                elif not lines[j].startswith(' ') and path_start != -1:
                    # End of path block
                    break
                j += 1

            if path_start != -1:
                # Found a misplaced path block
                path_block = lines[path_start:path_end+1]
                misplaced_paths.append((path_start, path_end, path_block))
                i = j
            else:
                i += 1
        else:
            i += 1

    print(f"Found {len(misplaced_paths)} misplaced path blocks")

    # Remove misplaced paths from their current locations
    lines_to_remove = set()
    for start, end, _ in misplaced_paths:
        for k in range(start, end + 1):
            lines_to_remove.add(k)

    # Create new lines without misplaced paths
    new_lines = []
    for i, line in enumerate(lines):
        if i not in lines_to_remove:
            new_lines.append(line)

    # Add misplaced paths at the end before components
    components_index = -1
    for i, line in enumerate(new_lines):
        if line.startswith('components:'):
            components_index = i
            break

    if components_index != -1:
        # Insert paths before components
        for _, _, path_block in misplaced_paths:
            new_lines.insert(components_index, '\n')
            for path_line in reversed(path_block):
                new_lines.insert(components_index, path_line)

    # Write back the fixed file
    with open('master/Master_dashboard OpenAPI.yaml', 'w', encoding='utf-8') as f:
        f.writelines(new_lines)

    print("Fixed YAML file structure")

if __name__ == "__main__":
    fix_yaml_file()

