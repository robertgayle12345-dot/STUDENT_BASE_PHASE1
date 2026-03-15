// ===== HELPER FUNCTIONS FOR TRACKING =====
// Global auth header update
import { supabase } from './supabase.js';
import { updateAccountBtn, syncUserToSession } from './auth.js';

function getDeviceType() {
  const ua = navigator.userAgent;
  if (/mobile/i.test(ua)) return 'Mobile';
  if (/tablet/i.test(ua)) return 'Tablet';
  return 'Desktop';
}

function getBrowserType() {
  const ua = navigator.userAgent;
  if (/chrome/i.test(ua)) return 'Chrome';
  if (/firefox/i.test(ua)) return 'Firefox';
  if (/safari/i.test(ua)) return 'Safari';
  if (/edge/i.test(ua)) return 'Edge';
  return 'Other';
}

// ===== ESSENTIAL TRACKING (always on) =====
function initEssentialTracking() {
  const sessionData = {
    page: window.location.pathname,
    title: document.title,
    device: getDeviceType(),
    browser: getBrowserType(),
    screenWidth: window.screen.width,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timestamp: new Date().toISOString(),
    timeSpent: 0
  };

  // Generate or retrieve persistent device fingerprint
  let fingerprint = localStorage.getItem('sb_device_id');
  if (!fingerprint) {
    fingerprint = generateFingerprint();
    localStorage.setItem('sb_device_id', fingerprint);
  }
  sessionData.deviceId = fingerprint;

  // Track time spent before leaving
  const startTime = Date.now();
  window.addEventListener('beforeunload', () => {
    sessionData.timeSpent = Math.round((Date.now() - startTime) / 1000);
    saveEssentialEvent('pageview', sessionData);
  });

  saveEssentialEvent('pageview', sessionData);
}

function generateFingerprint() {
  const raw = [
    navigator.userAgent,
    navigator.language,
    window.screen.width + 'x' + window.screen.height,
    window.screen.colorDepth,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    navigator.hardwareConcurrency || 0
  ].join('|');

  // Simple hash
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash) + raw.charCodeAt(i);
    hash |= 0;
  }
  return 'fp_' + Math.abs(hash).toString(36) + '_' + Date.now().toString(36);
}

async function saveEssentialEvent(type, data) {
  try {
    const { error } = await supabase.from('analytics').insert({
      type,
      page: data.page || '',
      subject: data.subject || null,
      device: data.device || null,
      browser: data.browser || null,
      time_spent: data.timeSpent || 0,
      device_id: data.deviceId || null
    });
    if (error) return; // Fail silently
  } catch(e) {
    return; // Fail silently
  }
}

// ===== ABUSE DETECTION =====
function checkDeviceAbuse() {
  const deviceId = localStorage.getItem('sb_device_id');
  const users = JSON.parse(localStorage.getItem('sb_users') || '[]');
  const currentRaw = sessionStorage.getItem('sb_logged_in_user');
  if (!currentRaw || !deviceId) return;

  const currentUser = JSON.parse(currentRaw);

  // Record device ID on current user
  if (!currentUser.deviceIds) currentUser.deviceIds = [];
  if (!currentUser.deviceIds.includes(deviceId)) {
    currentUser.deviceIds.push(deviceId);
    // Sync back
    sessionStorage.setItem('sb_logged_in_user', JSON.stringify(currentUser));
    const idx = users.findIndex(u => u.id === currentUser.id);
    if (idx > -1) { users[idx] = currentUser; localStorage.setItem('sb_users', JSON.stringify(users)); }
  }

  // Check how many accounts share this device
  const accountsOnDevice = users.filter(u =>
    u.deviceIds && u.deviceIds.includes(deviceId) && u.id !== currentUser.id
  );

  if (accountsOnDevice.length >= 3) {
    // Flag this device
    saveEssentialEvent('abuse_flag', {
      deviceId,
      userId: currentUser.id,
      accountCount: accountsOnDevice.length + 1
    });
  }
}

// ===== LOAD FOOTER =====
function loadFooter() {
  const el = document.getElementById('footer');
  if (!el) return;
  el.innerHTML = `
      <footer style="
          background: var(--primary);
          color: rgba(255,255,255,0.8);
          padding: 2.5rem 0 1.5rem;
          font-family: 'Inter', sans-serif;
      ">
      <div class="container">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:2rem;margin-bottom:2rem;">
          
          <!-- Brand col -->
          <div>
              <div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:0.75rem;">
              <span style="background:var(--accent-orange);color:white;font-weight:800;font-size:0.85rem;padding:0.3rem 0.6rem;border-radius:6px;">SB</span>
              <span style="font-weight:800;font-size:1rem;color:white;">StudentBase</span>
              </div>
              <p style="font-size:0.82rem;line-height:1.6;color:rgba(255,255,255,0.6);margin:0;">
              A free study platform built for CSEC students.
              </p>
          </div>

          <!-- Links col -->
          <div>
              <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:rgba(255,255,255,0.4);margin-bottom:0.75rem;">Platform</div>
              <div style="display:flex;flex-direction:column;gap:0.5rem;">
              <a href="index.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;transition:color 0.2s;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">Home</a>
              <a href="practice.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">Practice</a>
              <a href="past-papers.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">Past Papers</a>
              <a href="sba-library.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">SBA Library</a>
              <a href="feedback.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">Feedback</a>
              </div>
          </div>

          <!-- Legal col -->
          <div>
              <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:rgba(255,255,255,0.4);margin-bottom:0.75rem;">Legal</div>
              <div style="display:flex;flex-direction:column;gap:0.5rem;">
              <a href="about.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">About Us</a>
              <a href="privacy.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">Privacy Policy</a>
              <a href="terms.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">Terms of Service</a>
              <a href="upload-rules.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">Upload Rules</a>
              <a href="sba-disclaimer.html" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.85rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.7)'">SBA Disclaimer</a>
              </div>
          </div>

          </div>

          <!-- Bottom bar -->
          <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:1.25rem;display:flex;flex-direction:column;gap:0.4rem;align-items:center;text-align:center;">
          <p style="font-size:0.75rem;color:rgba(255,255,255,0.4);margin:0;">
              StudentBase is an independent study platform and is not affiliated with or endorsed by the Caribbean Examinations Council (CXC).
          </p>
          <p style="font-size:0.75rem;color:rgba(255,255,255,0.35);margin:0;">
              © ${new Date().getFullYear()} StudentBase. All rights reserved.
          </p>
          </div>

      </div>
      </footer>
  `;
}

// ===== COOKIE CONSENT =====
function initCookieConsent() {
  // Cookie consent logic placeholder - to be implemented
}

// ===== ANALYTICS =====
function initAnalytics() {
  // Analytics logic placeholder - to be implemented
}

// ===== DOM CONTENT LOADED =====
document.addEventListener('DOMContentLoaded', async () => {
  await syncUserToSession();
  await updateAccountBtn();
  loadFooter();
  initCookieConsent();
  if (localStorage.getItem('sb_cookie_consent') === 'accepted') {
    initAnalytics();
  }

  // ── Hamburger / Mobile Nav ──────────────────────────────────
  var hamburger = document.querySelector('.hamburger');
  var navbar    = document.querySelector('.navbar');
  var overlay   = document.getElementById('navOverlay');

  if (hamburger && navbar) {

    function openNav() {
      navbar.classList.add('open');
      hamburger.classList.add('active');
      document.body.style.overflow = 'hidden';
      if (overlay) overlay.classList.add('open');
    }

    function closeNav() {
      navbar.classList.remove('open');
      hamburger.classList.remove('active');
      document.body.style.overflow = '';
      if (overlay) overlay.classList.remove('open');
    }

    hamburger.addEventListener('click', function(e) {
      e.stopPropagation();
      e.preventDefault();
      navbar.classList.contains('open') ? closeNav() : openNav();
    });

    // Click overlay to close
    if (overlay) {
      overlay.addEventListener('click', closeNav);
    }

    // Close on nav link click
    navbar.querySelectorAll('a:not(.nav-dropdown-toggle)').forEach(function(link) {
      link.addEventListener('click', closeNav);
    });

    // Mobile dropdown toggle
    navbar.querySelectorAll('.nav-dropdown-toggle').forEach(function(toggle) {
      toggle.addEventListener('click', function(e) {
        e.preventDefault();
        var parent = toggle.closest('.nav-dropdown');
        if (parent) parent.classList.toggle('open');
      });
    });

    // Escape key closes nav
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeNav();
    });
  }
  // ── End Hamburger ────────────────────────────────────────────

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    });
  });

  // Scroll effect on header
  const header = document.querySelector('header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.style.boxShadow = window.scrollY > 50
        ? '0 4px 20px rgba(0,0,0,0.15)'
        : 'var(--shadow-md)';
    });
  }

  // Subject card hover
  document.querySelectorAll('.subject-card').forEach(card => {
    card.addEventListener('mouseenter', function() { this.style.transform = 'translateY(-10px) scale(1.02)'; });
    card.addEventListener('mouseleave', function() { this.style.transform = 'translateY(0) scale(1)'; });
  });

  // Feature items animation
  const featureItems = document.querySelectorAll('.feature-item');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, index * 100);
      }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -50px 0px' });

  featureItems.forEach(item => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    item.style.transition = 'all 0.5s ease';
    observer.observe(item);
  });

  // SBA Modal
  const buttons = document.querySelectorAll(".view-sba");
  const modal = document.getElementById("sbaModal");
  const frame = document.getElementById("sbaFrame");
  const closeBtn = document.querySelector(".close-btn");
  if (buttons && modal && frame && closeBtn) {
    buttons.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const file = btn.getAttribute("data-file");
        if (file) { frame.src = file; modal.style.display = "block"; }
      });
    });
    closeBtn.onclick = () => { modal.style.display = "none"; frame.src = ""; };
    window.onclick = (e) => { if (e.target === modal) { modal.style.display = "none"; frame.src = ""; } };
  }

  console.log('StudentBase website loaded successfully!');
});

// ===== REPORT ITEM FUNCTION =====
function reportItem(type, id) {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.6);
    z-index:9999;display:flex;align-items:center;
    justify-content:center;padding:1rem;
  `;

  const labels = {
    quiz: 'Quiz',
    paper: 'Past Paper',
    sba: 'SBA',
    user: 'User'
  };

  overlay.innerHTML = `
    <div style="
      background:#fff;border-radius:20px;
      width:100%;max-width:360px;
      padding:1.75rem;
    ">
      <div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:0.5rem;">
        <i class="fas fa-flag" style="color:#ef4444;font-size:1.1rem;"></i>
        <h3 style="font-size:1rem;font-weight:800;color:#0f172a;margin:0;">
          Report ${labels[type] || 'Content'}
        </h3>
      </div>
      <p style="font-size:0.82rem;color:#64748b;margin-bottom:1rem;line-height:1.5;">
        Why are you reporting this ${labels[type] || 'content'}?
      </p>
      <div style="display:flex;flex-direction:column;gap:0.5rem;margin-bottom:1.25rem;">
        ${[
          'Inappropriate content',
          'Spam or misleading',
          'Harassment or bullying',
          'Copyright violation',
          'Other'
        ].map(reason => `
          <label style="
            display:flex;align-items:center;gap:0.6rem;
            background:#f8fafc;border-radius:10px;
            padding:0.65rem 0.85rem;cursor:pointer;
            font-size:0.85rem;color:#0f172a;font-weight:500;
            border:1.5px solid transparent;
            transition:border-color 0.15s;
          "
          onmouseover="this.style.borderColor='#003366'"
          onmouseout="this.style.borderColor='transparent'">
            <input type="radio" name="reportReason" value="${reason}" style="accent-color:#003366;">
            ${reason}
          </label>
        `).join('')}
      </div>
      <div style="display:flex;gap:0.6rem;">
        <button onclick="this.closest('div[style*=fixed]').remove()" style="
          flex:1;padding:0.7rem;
          background:#f1f5f9;color:#0f172a;
          border:none;border-radius:50px;
          font-size:0.85rem;font-weight:700;
          cursor:pointer;font-family:'Inter',sans-serif;
        ">Cancel</button>
        <button onclick="submitReport('${type}','${id}',this)" style="
          flex:2;padding:0.7rem;
          background:#ef4444;color:#fff;
          border:none;border-radius:50px;
          font-size:0.85rem;font-weight:700;
          cursor:pointer;font-family:'Inter',sans-serif;
        ">Submit Report</button>
      </div>
    </div>
  `;

  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}

function submitReport(type, id, btn) {
  // Will be wired to Supabase reports table later
  const reason = document.querySelector('input[name="reportReason"]:checked')?.value;
  if (!reason) { alert('Please select a reason'); return; }
  btn.textContent = 'Reported ✓';
  btn.style.background = '#10b981';
  btn.disabled = true;
  setTimeout(() => {
    btn.closest('div[style*=fixed]')?.remove();
  }, 1200);
}

window.reportItem = reportItem;
window.submitReport = submitReport;

// Always call essential tracking on every page
document.addEventListener('DOMContentLoaded', initEssentialTracking);
document.addEventListener('DOMContentLoaded', checkDeviceAbuse);
