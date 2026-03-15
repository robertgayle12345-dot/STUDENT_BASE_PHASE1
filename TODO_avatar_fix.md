# Avatar Fix Implementation Plan

## Task Summary
Fix avatar to show real profile picture in community quizzes section.

## Changes Required in community.html

### 1. Update renderQuizzes function - Fetch creator profiles
- Find where quizzes are fetched from Supabase
- Add code to also fetch creator profile data (id, name, username, avatar_url)
- Map profiles to quizzes

### 2. Update renderQuizzes function - Avatar display
- Replace the avatar div with one that shows profile picture if available
- Add onerror handling for broken images
- Add proper border styling

### 3. Update viewCreatorProfile function
- Replace entire function with enhanced version
- Add quiz count stats
- Add subject count
- Add report button
- Improve styling

## Implementation Steps

- [x] Step 1: Update quiz fetching to include creator profiles
- [x] Step 2: Update avatar display in renderQuizzes  
- [x] Step 3: Replace viewCreatorProfile function

