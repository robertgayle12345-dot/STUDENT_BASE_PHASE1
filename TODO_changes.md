# Fix Implementation Plan

## Information Gathered:
1. **community-quizzes.html**: Currently redirects to community.html#quizzes - quiz cards are rendered in community.html's `renderQuizzes` function
2. **favourites.html**: Has the correct header structure but missing main.js script (hamburger/account buttons won't work)
3. **community.html**: Has `toggleSaveQuiz` function but may have array handling issues
4. **dashboard.html**: Has proper structure but may have mobile scroll issues

## Plan:

### FIX 1 - community-quizzes.html/ community.html quiz card redesign
**Files to edit:** community.html
- Update the `renderQuizzes` function to use the new card HTML design
- Add `allQuizzes` variable to store quizzes for preview function
- Add `previewQuiz` function for preview modal
- Add `viewCreatorProfile` function for creator profile modal
- Update `toggleSaveQuiz` function with proper array handling

### FIX 2 - favourites.html hamburger and header
**Files to edit:** favourites.html
- Add `<script type="module" src="scripts/main.js"></script>` after the styles.css link

### FIX 3 - Favourites not saving
**Files to edit:** community.html (update toggleSaveQuiz function)
- Note: SQL changes require Supabase access (not possible to execute)
- Update toggleSaveQuiz function to properly handle arrays

### FIX 4 - Mobile dashboard scroll freeze
**Files to edit:** dashboard.html
- Add CSS to html, body for overflow handling
- Add -webkit-tap-highlight-color: transparent to all elements

## Dependent Files:
- community.html
- favourites.html
- dashboard.html

## Followup steps:
- Test the changes in browser
- Note: SQL fix for favorite_quizzes column needs to be run in Supabase SQL editor

