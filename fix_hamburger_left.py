#!/usr/bin/env python3
"""
Fix 1: Move hamburger to the LEFT in the header HTML
Changes hamburger from last position to first position in header-container
FIXES: Also removes any duplicate/misplaced closing div tags in header
"""

import os
import re
import glob


def is_subfolder(filepath):
    """Check if file is in a subfolder"""
    return '/' in filepath or '\\' in filepath


def fix_hamburger_position(filepath):
    """Move hamburger to first position in header-container"""
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    
    original_content = content
    subfolder = is_subfolder(filepath)
    
    # Step 1: Fix duplicate/misplaced closing div tags in header
    # Pattern: </div></div></header> -> </div></header>
    content = re.sub(r'</div>\s*</div>\s*</header>', '</div>\n  </header>', content)
    
    # Also fix case where there's space: </div> \n </div></header>
    content = re.sub(r'</div>\s*\n\s*</div>\s*</header>', '</div>\n  </header>', content)
    
    # Step 2: Find and move hamburger to beginning
    # Pattern to find hamburger div
    hamburger_pattern = r'<div class="hamburger"[^>]*>.*?</div>\s*(</div>)'
    
    # Find hamburger
    hamburger_match = re.search(hamburger_pattern, content, re.DOTALL)
    
    if hamburger_match:
        hamburger_full = hamburger_match.group(0)  # Full match including closing div
        hamburger_html = hamburger_match.group(0).rstrip()  # The hamburger itself
        
        # Add aria-label="Menu" if not present
        if 'aria-label' not in hamburger_html:
            hamburger_html = hamburger_html.replace(
                '<div class="hamburger"',
                '<div class="hamburger" aria-label="Menu"',
                1
            )
        
        # Remove hamburger from current position (including the trailing </div>)
        content = content[:hamburger_match.start()] + content[hamburger_match.end():]
        
        # Now insert hamburger at the beginning of header-container
        header_container_pattern = r'(<div class="header-container">)'
        
        # Insert hamburger after header-container opening tag
        replacement = r'\1\n      ' + hamburger_html + '\n      '
        
        content = re.sub(header_container_pattern, replacement, content, count=1)
        
        # Fix the logo href if in subfolder
        if subfolder:
            content = re.sub(
                r'<a href="index\.html">',
                r'<a href="../index.html">',
                content
            )
        
        # Write back if changed
        if content != original_content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"Fixed: {filepath}")
            return True
    
    return False


def main():
    """Main function to process all HTML files"""
    # Find all HTML files in root and subdirectories
    html_files = []
    
    # Root directory files
    for pattern in ['*.html']:
        html_files.extend(glob.glob(pattern))
    
    # Subdirectories
    for pattern in ['**/*.html', 'papers/*.html', 'practice/*.html']:
        html_files.extend(glob.glob(pattern, recursive=True))
    
    # Remove duplicates and filter
    html_files = list(set(html_files))
    html_files = [f for f in html_files if not any(x in f.lower() for x in ['node_modules', 'vendor', '.git'])]
    
    # Sort for consistent processing
    html_files.sort()
    
    print(f"Found {len(html_files)} HTML files")
    
    fixed_count = 0
    for filepath in html_files:
        try:
            if fix_hamburger_position(filepath):
                fixed_count += 1
        except Exception as e:
            print(f"Error processing {filepath}: {e}")
    
    print(f"\nFixed {fixed_count} files")


if __name__ == '__main__':
    main()

