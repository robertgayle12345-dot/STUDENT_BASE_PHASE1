#!/usr/bin/env python3
"""
Fix 1: Move hamburger to the LEFT in the header HTML
Fixes duplicate closing div tags in header
"""

import re
import glob


def is_subfolder(filepath):
    return '/' in filepath or '\\' in filepath


def fix_file(filepath):
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    
    original_content = content
    subfolder = is_subfolder(filepath)
    
    # Fix 1: Remove duplicate/misplaced closing div before </header>
    # Pattern: </div></header> -> </div></header>
    content = re.sub(r'(\s*)</div>(\s*)</div>(\s*)</header>', r'\1</div>\3</header>', content)
    
    # Also fix: </div>\n</div>\n</header>
    content = re.sub(r'</div>\s+</div>\s+</header>', '</div>\n  </header>', content)
    
    # Fix 2: Check if hamburger exists and needs to be moved
    # Find hamburger with aria-label already added
    hamburger_pattern = r'<div class="hamburger"[^>]*>.*?</div>\s*(?=<div id="accountBtn"|<div class="account-btn"|</nav>)'
    
    hamburger_match = re.search(hamburger_pattern, content, re.DOTALL)
    
    if hamburger_match:
        hamburger_html = hamburger_match.group(0).strip()
        
        # Remove hamburger from current position
        content = content[:hamburger_match.start()] + content[hamburger_match.end():]
        
        # Insert hamburger at beginning of header-container
        header_container_pattern = r'(<div class="header-container">)'
        
        if re.search(header_container_pattern, content):
            replacement = r'\1\n      ' + hamburger_html + '\n      '
            content = re.sub(header_container_pattern, replacement, content, count=1)
    
    # Fix 3: Ensure aria-label is present on hamburger
    if 'aria-label="Menu"' not in content and '<div class="hamburger"' in content:
        content = re.sub(
            r'<div class="hamburger"',
            r'<div class="hamburger" aria-label="Menu"',
            content
        )
    
    # Fix 4: Ensure proper href prefix for subfolders
    if subfolder:
        # Fix logo links that don't have ../
        content = re.sub(r'href="index\.html"', r'href="../index.html"', content)
        content = re.sub(r'src="images/logo1\.png"', r'src="../images/logo1.png"', content)
        content = re.sub(r'href="styles/', r'href="../styles/', content)
        content = re.sub(r'src="scripts/', r'src="../scripts/', content)
        content = re.sub(r'href="practice\.html"', r'href="../practice.html"', content)
        content = re.sub(r'href="past-papers\.html"', r'href="../past-papers.html"', content)
        content = re.sub(r'href="sba-library\.html"', r'href="../sba-library.html"', content)
        content = re.sub(r'href="community\.html"', r'href="../community.html"', content)
        content = re.sub(r'href="tutor\.html"', r'href="../tutor.html"', content)
    
    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed: {filepath}")
        return True
    return False


def main():
    html_files = []
    
    # Root files
    html_files.extend(glob.glob('*.html'))
    
    # Subdirectories  
    html_files.extend(glob.glob('**/*.html', recursive=True))
    
    # Remove duplicates
    html_files = list(set(html_files))
    html_files = [f for f in html_files if not any(x in f.lower() for x in ['node_modules', 'vendor', '.git'])]
    html_files.sort()
    
    print(f"Found {len(html_files)} HTML files")
    
    fixed_count = 0
    for filepath in html_files:
        try:
            if fix_file(filepath):
                fixed_count += 1
        except Exception as e:
            print(f"Error: {filepath}: {e}")
    
    print(f"\nFixed {fixed_count} files")


if __name__ == '__main__':
    main()
