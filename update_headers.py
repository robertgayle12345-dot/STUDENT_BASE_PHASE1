#!/usr/bin/env python3
"""
Header Update Script for StudentBase
Updates all HTML files with new header, nav-overlay, and scroll script
"""

import os
import re
from pathlib import Path

# Base directories
BASE_DIR = Path("c:/Users/Bjero/Desktop/StudentBase_Phase1")

# Root header template (for files in root folder)
ROOT_HEADER = '''<header class="site-header" id="siteHeader">
  <div class="header-inner">
    <a href="index.html" class="header-logo">
      <img src="images/logo1.png" alt="SB">
      <span class="header-logo-name">StudentBase</span>
    </a>
    <nav class="navbar" id="navbar">
      <ul class="nav-menu">
        <li><a href="index.html">Home</a></li>
        <li><a href="practice.html">Practice</a></li>
        <li><a href="past-papers.html">Past Papers</a></li>
        <li><a href="sba-library.html">SBA Library</a></li>
        <li class="nav-dropdown">
          <a href="community.html" class="nav-dropdown-toggle">Community <i class="fas fa-chevron-down" style="font-size:0.6rem;margin-left:3px;"></i></a>
          <ul class="nav-dropdown-menu">
            <li><a href="community.html">Community Hub</a></li>
            <li><a href="community.html#quizzes">Quizzes</a></li>
            <li><a href="community.html#papers">Past Papers</a></li>
            <li><a href="community.html#sbas">SBAs</a></li>
          </ul>
        </li>
        <li><a href="tutor.html">AI Tutor</a></li>
      </ul>
    </nav>
    <div class="header-actions">
      <div id="accountBtn" class="account-btn"></div>
      <button class="hamburger" id="hamburger" aria-label="Open menu">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </button>
    </div>
  </div>
</header>
<div class="nav-overlay" id="navOverlay"></div>'''

# Subfolder header template (for files in papers/ and practice/ folders)
SUBFOLDER_HEADER = '''<header class="site-header" id="siteHeader">
  <div class="header-inner">
    <a href="../index.html" class="header-logo">
      <img src="../images/logo1.png" alt="SB">
      <span class="header-logo-name">StudentBase</span>
    </a>
    <nav class="navbar" id="navbar">
      <ul class="nav-menu">
        <li><a href="../index.html">Home</a></li>
        <li><a href="../practice.html">Practice</a></li>
        <li><a href="../past-papers.html">Past Papers</a></li>
        <li><a href="../sba-library.html">SBA Library</a></li>
        <li class="nav-dropdown">
          <a href="../community.html" class="nav-dropdown-toggle">Community <i class="fas fa-chevron-down" style="font-size:0.6rem;margin-left:3px;"></i></a>
          <ul class="nav-dropdown-menu">
            <li><a href="../community.html">Community Hub</a></li>
            <li><a href="../community.html#quizzes">Quizzes</a></li>
            <li><a href="../community.html#papers">Past Papers</a></li>
            <li><a href="../community.html#sbas">SBAs</a></li>
          </ul>
        </li>
        <li><a href="../tutor.html">AI Tutor</a></li>
      </ul>
    </nav>
    <div class="header-actions">
      <div id="accountBtn" class="account-btn"></div>
      <button class="hamburger" id="hamburger" aria-label="Open menu">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </button>
    </div>
  </div>
</header>
<div class="nav-overlay" id="navOverlay"></div>'''

# Scroll script to add before </body>
SCROLL_SCRIPT = '''<script>
  const hdr = document.getElementById('siteHeader');
  if (hdr) {
    window.addEventListener('scroll', () => {
      hdr.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }
</script>'''

# Active link mappings - file: (link to mark active, href value)
ACTIVE_LINK_MAPPINGS = {
    'dashboard.html': ('Home', 'index.html'),
    'tutor.html': ('AI Tutor', 'tutor.html'),
    'create-quiz.html': ('Community', 'community.html'),
    'community.html': ('Community', 'community.html'),
    'community-quizzes.html': ('Community', 'community.html'),
    'practice.html': ('Practice', 'practice.html'),
    'past-papers.html': ('Past Papers', 'past-papers.html'),
    'sba-library.html': ('SBA Library', 'sba-library.html'),
    'login.html': ('Home', 'index.html'),
    'about.html': ('Home', 'index.html'),
    'privacy.html': ('Home', 'index.html'),
    'terms.html': ('Home', 'index.html'),
    'feedback.html': ('Home', 'index.html'),
    'premium.html': ('Home', 'index.html'),
    'notifications.html': ('Home', 'index.html'),
    'admin.html': ('Home', 'index.html'),
    'subjects.html': ('Home', 'index.html'),
    'favourites.html': ('Community', 'community.html'),
    'upload-paper.html': ('Past Papers', 'past-papers.html'),
    'upload-sba.html': ('SBA Library', 'sba-library.html'),
    'view-paper.html': ('Past Papers', 'past-papers.html'),
    '404.html': ('Home', 'index.html'),
    'help.html': ('Home', 'index.html'),
    'sba-disclaimer.html': ('SBA Library', 'sba-library.html'),
}

# Subfolder mappings (file: (link to mark active, href value))
SUBFOLDER_MAPPINGS = {
    'practice/index.html': ('Practice', '../practice.html'),
    'practice/quiz.html': ('Practice', '../practice.html'),
    'practice/index_new.html': ('Practice', '../practice.html'),
}


def add_active_class(html_content, active_link_text, href_value):
    """Add class='active' to the appropriate nav link"""
    
    # For community dropdown, we need to handle the toggle
    if active_link_text == 'Community':
        # Find the community dropdown toggle and add class="active" 
        # but make sure we don't add it to header-logo
        pattern = rf'(<a href="{re.escape(href_value)}" class="nav-dropdown-toggle")'
        replacement = r'\1 class="active"'
        html_content = re.sub(pattern, replacement, html_content)
    else:
        # For regular links - match only in nav-menu context
        # Use negative lookbehind to avoid matching header-logo
        pattern = rf'(<li><a href="{re.escape(href_value)}")([^>]*>)'
        replacement = r'\1 class="active"\2'
        html_content = re.sub(pattern, replacement, html_content)
    
    return html_content


def update_file(filepath, is_subfolder=False, active_info=None):
    """Update a single HTML file with new header"""
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original_content = content
    
    # Pattern to match old header - from <header> to </header> followed by content
    # The old header has form: <header>\n  <div class="header-container">...
    # or <header>\n    <div class="header-container">
    old_header_pattern = r'<!--\s*HEADER\s*-->\s*<header>.*?</header>'
    
    # Try multiple patterns to match old header
    patterns = [
        r'<!--\s*HEADER\s*-->\s*<header>.*?</header>',  # With comment
        r'<header>\s*<div class="header-container">.*?</div>\s*</header>',  # Direct div
    ]
    
    new_header = SUBFOLDER_HEADER if is_subfolder else ROOT_HEADER
    header_found = False
    
    for pattern in patterns:
        match = re.search(pattern, content, re.DOTALL)
        if match:
            # Replace the old header with new one
            content = content[:match.start()] + new_header + content[match.end():]
            header_found = True
            break
    
    # If standard patterns didn't work, try simpler approach
    if not header_found:
        # Find <header> tag and replace until </header>
        header_start = content.find('<header>')
        if header_start != -1:
            # Find the closing </header>
            header_end = content.find('</header>')
            if header_end != -1:
                header_end += len('</header>')
                content = content[:header_start] + new_header + content[header_end:]
                header_found = True
    
    # Check if nav-overlay already exists after header
    if '<div class="nav-overlay" id="navOverlay"></div>' not in content:
        # Add nav-overlay after header
        nav_overlay = '<div class="nav-overlay" id="navOverlay"></div>'
        # Find the position after </header>
        header_close = content.find('</header>')
        if header_close != -1:
            insert_pos = header_close + len('</header>')
            # Insert nav-overlay right after </header>
            content = content[:insert_pos] + '\n' + nav_overlay + content[insert_pos:]
    
    # Add scroll script before </body>
    if SCROLL_SCRIPT not in content:
        body_close = content.rfind('</body>')
        if body_close != -1:
            content = content[:body_close] + SCROLL_SCRIPT + '\n' + content[body_close:]
    
    # Add active class if mapping exists
    if active_info:
        active_link_text, href_value = active_info
        content = add_active_class(content, active_link_text, href_value)
    
    # Write back if changed
    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    return False


def main():
    """Main function to update all files"""
    
    print("Starting header update process...")
    
    # Files in root folder (use ROOT_HEADER)
    root_files = [
        'dashboard.html',
        'tutor.html',
        'create-quiz.html',
        'community.html',
        'community-quizzes.html',
        'practice.html',
        'past-papers.html',
        'sba-library.html',
        'login.html',
        'about.html',
        'privacy.html',
        'terms.html',
        'feedback.html',
        'premium.html',
        'notifications.html',
        'admin.html',
        'subjects.html',
        'favourites.html',
        'upload-paper.html',
        'upload-sba.html',
        'view-paper.html',
        '404.html',
        'help.html',
        'sba-disclaimer.html',
    ]
    
    # Files in papers/ folder (use SUBFOLDER_HEADER)
    papers_files = [
        'papers/math.html',
        'papers/english.html',
        'papers/physics.html',
        'papers/biology.html',
        'papers/chemistry.html',
        'papers/history.html',
        'papers/geography.html',
        'papers/accounts.html',
        'papers/business.html',
        'papers/it.html',
        'papers/social.html',
        'papers/spanish.html',
    ]
    
    # Files in practice/ folder (use SUBFOLDER_HEADER)
    practice_files = [
        'practice/index.html',
        'practice/quiz.html',
    ]
    
    total_updated = 0
    
    # Update root files
    print("\n=== Updating ROOT folder files ===")
    for filename in root_files:
        filepath = BASE_DIR / filename
        if filepath.exists():
            active_info = ACTIVE_LINK_MAPPINGS.get(filename)
            if update_file(filepath, is_subfolder=False, active_info=active_info):
                print(f"  ✓ Updated: {filename}")
                total_updated += 1
            else:
                print(f"  - No changes: {filename}")
        else:
            print(f"  ✗ Not found: {filename}")
    
    # Update papers folder files
    print("\n=== Updating papers/ folder files ===")
    for filename in papers_files:
        filepath = BASE_DIR / filename
        if filepath.exists():
            # Papers don't have specific active links in the nav
            if update_file(filepath, is_subfolder=True, active_info=None):
                print(f"  ✓ Updated: {filename}")
                total_updated += 1
            else:
                print(f"  - No changes: {filename}")
        else:
            print(f"  ✗ Not found: {filename}")
    
    # Update practice folder files
    print("\n=== Updating practice/ folder files ===")
    for filename in practice_files:
        filepath = BASE_DIR / filename
        if filepath.exists():
            active_info = SUBFOLDER_MAPPINGS.get(filename)
            if update_file(filepath, is_subfolder=True, active_info=active_info):
                print(f"  ✓ Updated: {filename}")
                total_updated += 1
            else:
                print(f"  - No changes: {filename}")
        else:
            print(f"  ✗ Not found: {filename}")
    
    # Check for index_new.html
    practice_new = BASE_DIR / 'practice' / 'index_new.html'
    if practice_new.exists():
        active_info = SUBFOLDER_MAPPINGS.get('practice/index_new.html')
        if update_file(practice_new, is_subfolder=True, active_info=active_info):
            print(f"  ✓ Updated: practice/index_new.html")
            total_updated += 1
        else:
            print(f"  - No changes: practice/index_new.html")
    
    print(f"\n=== COMPLETED: {total_updated} files updated ===")


if __name__ == '__main__':
    main()

