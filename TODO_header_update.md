# Header Update Implementation Plan

## Information Gathered

### Current Header Structure (OLD):
- Root pages: Uses `<header><div class="header-container">` with hamburger inside
- Subfolder pages: Uses `<header><div class="header-container">` with `../` paths
- No `<div class="nav-overlay" id="navOverlay">` exists after header

### New Header Structure (REQUIRED):
- Root pages: Uses `<header class="site-header" id="siteHeader"><div class="header-inner">` with hamburger in header-actions
- Subfolder pages: Same structure but with `../` paths
- Must add `<div class="nav-overlay" id="navOverlay"></div>` after header

## Plan

### Phase 1: ROOT folder files (href paths without ../)

1. **dashboard.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
2. **tutor.html** - Replace header, add nav-overlay, add scroll script, mark "AI Tutor" active
3. **create-quiz.html** - Replace header, add nav-overlay, add scroll script, mark "Community" active (since it's community-related)
4. **community.html** - Replace header, add nav-overlay, add scroll script, mark "Community" active
5. **community-quizzes.html** - Replace header, add nav-overlay, add scroll script, mark "Community" active
6. **practice.html** - Replace header, add nav-overlay, add scroll script, mark "Practice" active
7. **past-papers.html** - Replace header, add nav-overlay, add scroll script, mark "Past Papers" active
8. **sba-library.html** - Replace header, add nav-overlay, add scroll script, mark "SBA Library" active
9. **login.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active (no specific nav item)
10. **about.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
11. **privacy.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
12. **terms.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
13. **feedback.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
14. **premium.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
15. **notifications.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
16. **admin.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
17. **subjects.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
18. **favourites.html** - Replace header, add nav-overlay, add scroll script, mark "Community" active
19. **upload-paper.html** - Replace header, add nav-overlay, add scroll script, mark "Past Papers" active
20. **upload-sba.html** - Replace header, add nav-overlay, add scroll script, mark "SBA Library" active
21. **view-paper.html** - Replace header, add nav-overlay, add scroll script, mark "Past Papers" active
22. **404.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
23. **help.html** - Replace header, add nav-overlay, add scroll script, mark "Home" active
24. **sba-disclaimer.html** - Replace header, add nav-overlay, add scroll script, mark "SBA Library" active

### Phase 2: papers/ subfolder files (href paths with ../)

25. **papers/math.html**
26. **papers/english.html**
27. **papers/physics.html**
28. **papers/biology.html**
29. **papers/chemistry.html**
30. **papers/history.html**
31. **papers/geography.html**
32. **papers/accounts.html**
33. **papers/business.html**
34. **papers/it.html**
35. **papers/social.html**
36. **papers/spanish.html**

### Phase 3: practice/ subfolder files

37. **practice/index.html**
38. **practice/quiz.html**
39. **practice/index_new.html** (if exists)

## Implementation Notes

### Root Header Template:
```html
<header class="site-header" id="siteHeader">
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
<div class="nav-overlay" id="navOverlay"></div>
```

### Subfolder Header Template (papers/, practice/):
Same as above but:
- `href="index.html"` → `href="../index.html"`
- `href="practice.html"` → `href="../practice.html"`
- etc.
- `src="images/logo1.png"` → `src="../images/logo1.png"`

### Scroll Script (add before </body>):
```html
<script>
  const hdr = document.getElementById('siteHeader');
  if (hdr) {
    window.addEventListener('scroll', () => {
      hdr.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }
</script>
```

### Active Link Examples:
- `<a href="index.html" class="active">Home</a>`
- `<a href="practice.html" class="active">Practice</a>`
- `<a href="past-papers.html" class="active">Past Papers</a>`
- `<a href="sba-library.html" class="active">SBA Library</a>`
- `<a href="community.html" class="active">Community</a>` (use on the toggle link)
- `<a href="tutor.html" class="active">AI Tutor</a>`

