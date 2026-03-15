import os
import re

def add_mobile_css():
    root_dir = "c:/Users/Bjero/Desktop/StudentBase_Phase1"
    
    # Comprehensive patterns to find and replace
    patterns = [
        # Root level with 2-space indent before <style>
        ('<link rel="stylesheet" href="styles/styles.css">\n  <style>', 
         '<link rel="stylesheet" href="styles/styles.css">\n  <link rel="stylesheet" href="styles/mobile.css">\n  <style>'),
        # Root level with </head>
        ('<link rel="stylesheet" href="styles/styles.css">\n</head>', 
         '<link rel="stylesheet" href="styles/styles.css">\n  <link rel="stylesheet" href="styles/mobile.css">\n</head>'),
        # Subfolder with 2-space indent before <style>
        ('<link rel="stylesheet" href="../styles/styles.css">\n  <style>', 
         '<link rel="stylesheet" href="../styles/styles.css">\n  <link rel="stylesheet" href="../styles/mobile.css">\n  <style>'),
        # Subfolder with </head>
        ('<link rel="stylesheet" href="../styles/styles.css">\n</head>', 
         '<link rel="stylesheet" href="../styles/styles.css">\n  <link rel="stylesheet" href="../styles/mobile.css">\n</head>'),
        # With Google Fonts link after (2 space indent)
        ('<link rel="stylesheet" href="styles/styles.css">\n  <link href="https://fonts.googleapis.com', 
         '<link rel="stylesheet" href="styles/styles.css">\n  <link rel="stylesheet" href="styles/mobile.css">\n  <link href="https://fonts.googleapis.com'),
        # Subfolder with Google Fonts after
        ('<link rel="stylesheet" href="../styles/styles.css">\n  <link href="https://fonts.googleapis.com', 
         '<link rel="stylesheet" href="../styles/styles.css">\n  <link rel="stylesheet" href="../styles/mobile.css">\n  <link href="https://fonts.googleapis.com'),
        # With Font Awesome after (2 space indent) and <style>
        ('<link rel="stylesheet" href="styles/styles.css">\n  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome', 
         '<link rel="stylesheet" href="styles/styles.css">\n  <link rel="stylesheet" href="styles/mobile.css">\n  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome'),
        # Subfolder with Font Awesome after
        ('<link rel="stylesheet" href="../styles/styles.css">\n  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome', 
         '<link rel="stylesheet" href="../styles/styles.css">\n  <link rel="stylesheet" href="../styles/mobile.css">\n  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome'),
        # Admin.html pattern - add after Font Awesome, before <style>
        ('<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">\n  <style>', 
         '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">\n  <link rel="stylesheet" href="styles/mobile.css">\n  <style>'),
        # Login.html pattern - add after Font Awesome, before <style>
        ('<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">\n  <link rel="stylesheet" href="login-signup.css">\n  <style>',
         '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">\n  <link rel="stylesheet" href="styles/mobile.css">\n  <link rel="stylesheet" href="login-signup.css">\n  <style>'),
        # Practice/index.html pattern - with Google Fonts
        ('<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">\n  <link rel="stylesheet" href="../styles/styles.css">',
         '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">\n  <link rel="stylesheet" href="../styles/mobile.css">\n  <link rel="stylesheet" href="../styles/styles.css">'),
    ]
    
    # Files already processed
    processed = ['index.html', 'practice.html', 'past-papers.html', 'community.html', 'create-quiz.html', 
                 'dashboard.html', 'feedback.html', 'help.html', 'index-updated.html', 'notifications.html',
                 'premium.html', 'reset-password.html', 'sba-library.html', 'subjects.html', 'tutor.html',
                 'upload-paper.html', 'upload-sba-final.html', 'upload-sba-fixed.html', 'upload-sba-updated.html',
                 'upload-sba.html', 'papers/accounts.html', 'papers/biology.html', 'papers/business.html',
                 'papers/chemistry.html', 'papers/english.html', 'papers/geography.html', 'papers/history.html',
                 'papers/it.html', 'papers/math.html', 'papers/physics.html', 'papers/social.html', 'papers/spanish.html',
                 '404.html', 'about.html', 'privacy.html', 'sba-disclaimer.html', 'terms.html', 'upload-rules.html',
                 'view-paper.html', 'papers/subject.html']
    
    for root, dirs, files in os.walk(root_dir):
        for file in files:
            if file.endswith('.html'):
                filepath = os.path.join(root, file)
                rel_path = os.path.relpath(filepath, root_dir)
                
                # Skip if already processed
                if rel_path in processed:
                    print(f"Skipping (already processed): {rel_path}")
                    continue
                
                try:
                    with open(filepath, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    original = content
                    
                    # Try each pattern
                    for old_pattern, new_pattern in patterns:
                        if old_pattern in content:
                            content = content.replace(old_pattern, new_pattern)
                            break
                    
                    if content != original:
                        with open(filepath, 'w', encoding='utf-8') as f:
                            f.write(content)
                        print(f"Updated: {rel_path}")
                    else:
                        print(f"No match found: {rel_path}")
                        
                except Exception as e:
                    print(f"Error processing {rel_path}: {e}")

if __name__ == "__main__":
    add_mobile_css()
    print("Done!")

