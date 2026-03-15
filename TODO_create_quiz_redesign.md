# Create-Quiz.html Redesign Plan

## Information Gathered:
- The current `create-quiz.html` has a single-column layout with AI generation, manual question creation, and ChatGPT import as separate UI elements
- The new design organizes content into 4 numbered steps with a tab switcher for question generation
- Need to add badge counter for questions, tab switching function, and fix AI fetch timeout

## Plan:

### STEP 1: Replace entire section content
- Replace `<section style="padding: 2rem 0;">...</section>` with the new modern layout
- This includes: back button, page title, 4 numbered step cards (Quiz Details, Add Questions with tabs, Your Questions, Save & Publish), and My Quizzes section

### STEP 2: Add tab switcher function
- Add `switchTab()` function to the script section
- Function toggles between 'ai', 'manual', and 'import' tabs

### STEP 3: Update renderQuestions to update badge
- Find `renderQuestions()` function and add badge update at the top:
```js
const badge = document.getElementById('questionCountBadge');
if (badge) badge.textContent = `${questions.length} question${questions.length !== 1 ? 's' : ''}`;
```

### STEP 4: Remove old userPasteImportModal
- Delete the entire `<div id="userPasteImportModal">...</div>` element

### STEP 5: Fix AI fetch with timeout
- In `generateAIQuestions()`, add AbortController timeout (15 seconds) to the fetch call

## Files to Edit:
- `create-quiz.html` - The only file that needs changes

