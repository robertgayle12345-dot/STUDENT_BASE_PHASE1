# TODO: Tutor Page Redesign

## Task: Replace tutor.html with new sidebar-based layout

### Steps:
- [x] 1. Replace the <style> block in head with new CSS
- [x] 2. Replace body content (after </header>) with new sidebar layout HTML
- [x] 3. Replace selectMode function in script
- [x] 4. Replace clearChat function in script
- [x] 5. Add useChip function to script

### Files to edit:
- tutor.html

## Summary of Changes Made:
1. Added new sidebar-based layout with:
   - Sidebar with mode buttons (Ask the Tutor, Flashcard Mode, Explain This)
   - New Chat button in sidebar
   - Dashboard link in sidebar
   - Empty state with suggestion chips

2. Updated CSS with:
   - .tutor-layout (flexbox layout)
   - .tutor-sidebar (260px sidebar)
   - .tutor-main (main content area)
   - .msg-avatar, .msg-bubble styling
   - .chat-empty, .suggestion-chips, .chip for empty state
   - Mobile responsive styles

3. Updated JavaScript:
   - selectMode() - Updated to work with sidebar buttons
   - clearChat() - Updated to show empty state with chips
   - useChip() - New function to handle chip clicks

