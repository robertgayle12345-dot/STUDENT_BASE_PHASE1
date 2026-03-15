#!/usr/bin/env python3
"""
Fix header inconsistencies and add logo preload hints across all HTML files.
"""

import os
import re
import glob

# Define the patterns
OLD_LOGO_PATTERN = r'<div class="logo"><img src="images/logo1\.png" alt="StudentBase" >StudentBase</div>'
NEW_LOGO = '<a href="index.html"><div class="logo"><img src="images/logo1.png" alt="SB"><span class="logo-name">StudentBase</span></div></a>'

OLD_LOGO_NO_LINK = r'<div class="logo"><img src="images/logo1\.png" alt="StudentBase" >StudentBase</div>'
NEW_LOGO_NO_LINK = '<a href="index.html"><div class="logo"><img src="images/logo1.png" alt="SB"><span class="logo-name">StudentBase</span></div></a>'

# Community dropdown to add
COMMUNITY_DROPDOWN = '''<li class="nav-dropdown">
            <a href="community.html" class="nav-dropdown-toggle">Community <i class="fas fa-chevron-down" style="font-size:0.65rem;"></i></a>
            <ul class="nav-dropdown-menu">
              <li><a href="community.html">All Community</a></li>
              <li><a href="community.html#quizzes">Quizzes</a></li>
              <li><a href="community.html#papers">Past Papers</a></li>
              <li><a href="community.html#sbas">SBAs</a></li>
            </ul>
          </li>'''

# Preload hint to add after <meta charset>
PRELOAD_TAG = '<link rel="preload" as="image" href="images/logo1.png">'
PRELOAD_TAG_SUBFOLDER = '<link rel="preload" as="image" href="../images/logo1.png">'

def is_subfolder(filepath):
    """Check if file is in a subfolder"""
    return '/' in filepath or '\\' in filepath

def fix_file(filepath):
    """Fix a single HTML file"""
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    
    original_content = content
    subfolder = is_subfolder(filepath)
    
    # 1. Add preload hint after <meta charset>
    preload = PRELOAD_TAG_SUBFOLDER if subfolder else PRELOAD_TAG
    if 'rel="preload"' not in content and 'logo1.png' in content:
        content = re.sub(
            r'(<meta charset="[^"]*">)',
            r'\1\n  ' + preload,
            content,
            flags=re.IGNORECASE
        )
    
    # 2. Replace old logo format
    # Pattern: <div class="logo"><img src="images/logo1.png" alt="StudentBase" >StudentBase</div>
    old_logo_pattern = r'<div class="logo"><img src="images/logo1\.png" alt="StudentBase" >StudentBase</div>'
    new_logo = '<a href="index.html"><div class="logo"><img src="images/logo1.png" alt="SB"><span class="logo-name">StudentBase</span></div></a>'
    
    if subfolder:
        new_logo = new_logo.replace('href="index.html"', 'href="../index.html"')
    
    content = re.sub(old_logo_pattern, new_logo, content)
    
    # Also handle case without space before >
    old_logo_pattern2 = r'<div class="logo"><img src="images/logo1\.png" alt="StudentBase">StudentBase</div>'
    content = re.sub(old_logo_pattern2, new_logo, content)
    
    # 3. Add Community dropdown if missing
    # Check if Community link exists but not as dropdown
    has_community_link = 'href="community.html">Community</a>' in content or "href='community.html'>Community</a>" in content
    has_dropdown = 'nav-dropdown' in content and 'Community' in content
    
    if has_community_link and not has_dropdown:
        # Find the nav-menu and add Community dropdown before the closing </ul>
        # Look for the pattern: <li><a href="community.html">Community</a></li>
        community_link_pattern = r'(<li><a href="community\.html">Community</a></li>)'
        
        # Check if there's a Community link without dropdown
        if re.search(community_link_pattern, content):
            dropdown_replacement = COMMUNITY_DROPDOWN
            if subfolder:
                dropdown_replacement = COMMUNITY_DROPDOWN.replace('href="community.html"', 'href="../community.html"')
                dropdown_replacement = dropdown_replacement.replace('href="community.html#', 'href="../community.html#')
            
            content = re.sub(community_link_pattern, dropdown_replacement, content)
    
    # Write back if changed
    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed: {filepath}")
        return True
    return False

def main():
    """Main function to process all HTML files"""
    # Find all HTML files
    html_files = glob.glob('**/*.html', recursive=True)
    
    # Filter out node_modules, vendor, etc.
    html_files = [f for f in html_files if not any(x in f.lower() for x in ['node_modules', 'vendor', '.git'])]
    
    print(f"Found {len(html_files)} HTML files")
    
    fixed_count = 0
    for filepath in html_files:
        try:
            if fix_file(filepath):
                fixed_count += 1
        except Exception as e:
            print(f"Error processing {filepath}: {e}")
    
    print(f"\nFixed {fixed_count} files")

if __name__ == '__main__':
    main()

