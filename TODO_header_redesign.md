# Header Redesign Plan

## Information Gathered

### Current State:
1. **styles/styles.css** - Contains header CSS (~lines 94-230) that needs complete replacement
2. **scripts/main.js** - Contains hamburger handler code (~lines 172-187) that needs replacement
3. **index.html** - Contains inline `<style>` block with header overrides that need to be removed
4. **Multiple HTML files** - Need header replacement with new unified structure

### Files to Edit:
1. **styles/styles.css** - Replace header CSS section
2. **scripts/main.js** - Replace hamburger handler
3. **index.html** - Remove inline header styles, update header structure
4. **30+ HTML files** - Update header structure

## Plan

### STEP 1: Update styles/styles.css
Replace the entire header CSS section with new comprehensive styles including:
- Sticky header with shadow
- Header container with flexbox
- Logo styles
- Navbar and nav-menu
- Dropdown styles
- Mobile hamburger menu
- Responsive styles

### STEP 2: Update scripts/main.js
Replace hamburger handler with new code that includes:
- Click toggle with aria-expanded
- Document click listener for closing
- Nav link click handler for mobile

### STEP 3: Update all HTML files
Replace header block in:
- **Root level files** (28 files): Use relative paths like `index.html`, `images/logo1.png`
- **papers/ folder** (13 files): Use `../` prefix for paths
- **practice/ folder** (2-3 files): Use `../` prefix

### STEP 4: Remove inline styles
In index.html, remove the `<style>` block with header overrides

### STEP 5: Verify scroll behavior
Ensure `html { scroll-behavior: smooth; }` exists at top of CSS

## Followup Steps
1. Test responsive hamburger menu on mobile viewport
2. Test dropdown functionality
3. Verify all navigation links work correctly
4. Check that logo images load properly

