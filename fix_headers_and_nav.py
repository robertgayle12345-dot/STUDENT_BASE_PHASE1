"""
Script to fix headers in all HTML files to match index.html exactly.
Also adds AI Tutor link to nav menu in every file.

For files in subfolders (practice/, papers/), it adds ../ prefix to:
- href="index.html" → href="../index.html"
- src="images/logo1.png" → src="../images/logo1.png"
- All nav href values add ../ prefix
"""

import os
import re
import shutil
from pathlib import Path

# Base directory
BASE_DIR = Path("c:/Users/Bjero/Desktop/StudentBase_Phase1")

# The header template from index.html (without the AI Tutor link - will add separately)
# Root folder header template
ROOT_HEADER = '''  <header>
    <div class="header-container">
      <a href="index.html"><div class="logo"><img src="images/logo1.png" alt="SB"><span class="logo-name">StudentBase</span></div></a>
      <nav class="navbar">
        <ul class="nav-menu">
          <li><a href="index.html">Home</a></li>
          <li><a href="practice.html">Practice</a></li>
          <li><a href="past-papers.html">Past Papers</a></li>
          <li><a href="sba-library.html">SBA Library</a></li>
          <li class="nav-dropdown">
            <a href="community.html" class="nav-dropdown-toggle">Community <i class="fas fa-chevron-down" style="font-size:0.65rem;"></i></a>
            <ul class="nav-dropdown-menu">
              <li><a href="community.html">All Community</a></li>
              <li><a href="community.html#quizzes">Quizzes</a></li>
              <li><a href="community.html#papers">Past Papers</a></li>
              <li><a href="community.html#sbas">SBAs</a></li>
            </ul>
          </li>
          <li><a href="tutor.html">AI Tutor</a></li>
        </ul>
      </nav>
      <div id="accountBtn" class="account-btn"></div>
      <div class="hamburger">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </div>
    </div>
  </header>'''

# Subfolder header template (with ../ prefix)
SUBFOLDER_HEADER = '''  <header>
    <div class="header-container">
      <a href="../index.html"><div class="logo"><img src="../images/logo1.png" alt="SB"><span class="logo-name">StudentBase</span></div></a>
      <nav class="navbar">
        <ul class="nav-menu">
          <li><a href="../index.html">Home</a></li>
          <li><a href="../practice.html">Practice</a></li>
          <li><a href="../past-papers.html">Past Papers</a></li>
          <li><a href="../sba-library.html">SBA Library</a></li>
          <li class="nav-dropdown">
            <a href="../community.html" class="nav-dropdown-toggle">Community <i class="fas fa-chevron-down" style="font-size:0.65rem;"></i></a>
            <ul class="nav-dropdown-menu">
              <li><a href="../community.html">All Community</a></li>
              <li><a href="../community.html#quizzes">Quizzes</a></li>
              <li><a href="../community.html#papers">Past Papers</a></li>
              <li><a href="../community.html#sbas">SBAs</a></li>
            </ul>
          </li>
          <li><a href="../tutor.html">AI Tutor</a></li>
        </ul>
      </nav>
      <div id="accountBtn" class="account-btn"></div>
      <div class="hamburger">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </div>
    </div>
  </header>'''

def get_header(is_subfolder):
    """Get the appropriate header based on whether it's a subfolder file"""
    return SUBFOLDER_HEADER if is_subfolder else ROOT_HEADER

def is_subfolder_file(filepath):
    """Check if the file is in a subfolder (practice/, papers/)"""
    rel_path = filepath.relative_to(BASE_DIR)
    return len(rel_path.parts) > 1

def fix_header_in_file(filepath):
    """Fix the header in a single HTML file"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Check if file has a header
        if '<header>' not in content:
            print(f"  Skipping {filepath.name} - no header found")
            return False
        
        # Determine if this is a subfolder file
        subfolder = is_subfolder_file(filepath)
        
        # Get the appropriate header
        new_header = get_header(subfolder)
        
        # Pattern to match the entire header block
        # This handles various header formats with different whitespace
        header_pattern = re.compile(
            r'\s*<header>.*?</header>\s*',
            re.DOTALL | re.IGNORECASE
        )
        
        # Replace the header
        new_content = header_pattern.sub(new_header, content, count=1)
        
        # Check if replacement was successful
        if new_content == content:
            print(f"  Warning: Header pattern not matched in {filepath.name}")
            return False
        
        # Write the updated content
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        
        print(f"  Updated: {filepath.name}" + (" (subfolder)" if subfolder else ""))
        return True
        
    except Exception as e:
        print(f"  Error processing {filepath}: {e}")
        return False

def main():
    """Main function to fix all HTML files"""
    
    # Find all HTML files
    html_files = list(BASE_DIR.glob("**/*.html"))
    
    # Exclude these files/directories
    exclude_dirs = {'node_modules', '.git', 'assets'}
    exclude_files = {
        'index-updated.html',  # Keep as backup
    }
    
    print(f"Found {len(html_files)} HTML files\n")
    
    # Track statistics
    updated = 0
    skipped = 0
    errors = 0
    
    for filepath in html_files:
        # Skip excluded directories
        if any(excluded in filepath.parts for excluded in exclude_dirs):
            skipped += 1
            continue
        
        # Skip excluded files
        if filepath.name in exclude_files:
            print(f"Skipping excluded file: {filepath.name}")
            skipped += 1
            continue
        
        # Skip index.html (it's the reference)
        if filepath.name == 'index.html' and filepath.parent == BASE_DIR:
            print(f"Skipping reference file: {filepath.name}")
            skipped += 1
            continue
        
        # Process the file
        if fix_header_in_file(filepath):
            updated += 1
        else:
            errors += 1
    
    print(f"\n{'='*50}")
    print(f"Summary:")
    print(f"  Updated: {updated}")
    print(f"  Skipped: {skipped}")
    print(f"  Errors: {errors}")
    print(f"{'='*50}")

if __name__ == "__main__":
    main()

