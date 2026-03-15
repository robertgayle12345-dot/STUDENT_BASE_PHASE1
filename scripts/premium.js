// ===== STUDENTBASE PREMIUM SYSTEM =====

import { getCurrentUser } from './auth.js';

const PREMIUM_LIMITS = {
  free: {
    quizzesPerDay: 3,
    questionsPerQuiz: 45,
    canUpload: false,
    canViewPaper: 1 // 1 paper if not logged in
  },
  premium: {
    quizzesPerDay: Infinity,
    questionsPerQuiz: Infinity,
    canUpload: true,
    canViewPaper: Infinity
  }
};

async function getUserPlan() {
  const user = await getCurrentUser();
  if (!user) return 'guest';
  return user.plan || 'free';
}

async function isPremium() {
  const plan = await getUserPlan();
  return plan === 'premium';
}

// ===== QUIZ LIMIT =====
function getQuizUsageToday() {
  const raw = localStorage.getItem('sb_quiz_usage');
  if (!raw) return { count: 0, date: getTodayDate() };
  const usage = JSON.parse(raw);
  // Reset at midnight
  if (usage.date !== getTodayDate()) {
    return { count: 0, date: getTodayDate() };
  }
  return usage;
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0]; // YYYY-MM-DD
}

function incrementQuizUsage() {
  const usage = getQuizUsageToday();
  usage.count++;
  usage.date = getTodayDate();
  localStorage.setItem('sb_quiz_usage', JSON.stringify(usage));
}

function canStartQuiz() {
  return true; // Quiz limits disabled during launch period
}

function getQuizzesRemaining() {
  return Infinity; // Unlimited during launch period
}

// ===== PAYWALL MODAL =====
function showPaywallModal(reason = 'quiz_limit') {
  if (document.getElementById('sb-paywall-modal')) return;

  const messages = {
    quiz_limit: {
      icon: '🔒',
      title: 'Daily Quiz Limit Reached',
      body: "You've used all 3 of your free quizzes today. Upgrade to Premium for unlimited quizzes.",
      resetMsg: 'Your free quizzes reset at midnight.'
    },
    not_logged_in: {
      icon: '👤',
      title: 'Sign In Required',
      body: 'Create a free account to access more quizzes and track your progress.',
      resetMsg: ''
    }
  };

  const msg = messages[reason] || messages.quiz_limit;
  const timeToMidnight = getTimeToMidnight();

  const modal = document.createElement('div');
  modal.id = 'sb-paywall-modal';
  modal.innerHTML = `
    <div style="
      position:fixed;inset:0;
      background:rgba(0,0,0,0.6);
      z-index:9999;
      display:flex;align-items:center;justify-content:center;
      padding:1rem;
      font-family:'Inter',sans-serif;
    ">
      <div style="
        background:#fff;
        border-radius:20px;
        padding:2rem 1.75rem;
        max-width:380px;width:100%;
        text-align:center;
        box-shadow:0 20px 60px rgba(0,0,0,0.2);
      ">
        <div style="font-size:3rem;margin-bottom:0.75rem;">${msg.icon}</div>
        <h2 style="font-size:1.2rem;font-weight:800;color:#0f172a;margin-bottom:0.5rem;">${msg.title}</h2>
        <p style="font-size:0.88rem;color:#64748b;line-height:1.6;margin-bottom:0.5rem;">${msg.body}</p>
        ${msg.resetMsg ? `<p style="font-size:0.78rem;color:#94a3b8;margin-bottom:1.25rem;">⏰ ${msg.resetMsg} <strong style="color:#003366;">${timeToMidnight}</strong></p>` : '<div style="margin-bottom:1.25rem;"></div>'}

        <!-- Premium card -->
        <div style="
          background:linear-gradient(135deg,#003366,#0ea5e9);
          border-radius:14px;padding:1.25rem;
          color:#fff;margin-bottom:1rem;
          text-align:left;
        ">
          <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:1px;opacity:0.8;margin-bottom:0.25rem;">StudentBase Premium</div>
          <div style="font-size:1.5rem;font-weight:800;margin-bottom:0.75rem;">Unlimited Access</div>
          <div style="font-size:0.82rem;opacity:0.9;display:flex;flex-direction:column;gap:0.3rem;">
            <span>✓ Unlimited quizzes daily</span>
            <span>✓ Unlimited questions per quiz</span>
            <span>✓ Upload papers & SBAs</span>
            <span>✓ Priority support</span>
          </div>
        </div>

        <button onclick="window.location.href='premium.html'" style="
          width:100%;padding:0.85rem;
          background:#ff6600;border:none;
          border-radius:50px;color:#fff;
          font-size:0.95rem;font-weight:800;
          cursor:pointer;font-family:'Inter',sans-serif;
          margin-bottom:0.6rem;
          transition:all 0.2s;
        ">Upgrade to Premium</button>

        ${reason === 'not_logged_in' ? `
        <button onclick="window.location.href='login.html'" style="
          width:100%;padding:0.75rem;
background:#f8fafc;border:none;
border-radius:50px;color:#0f172a;
          font-size:0.88rem;font-weight:700;
          cursor:pointer;font-family:'Inter',sans-serif;
          margin-bottom:0.6rem;
        ">Sign In / Register</button>
        ` : ''}

        <button onclick="closePaywallModal()" style="
          background:none;border:none;
          color:#94a3b8;font-size:0.82rem;
          cursor:pointer;font-family:'Inter',sans-serif;
        ">Maybe later</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function closePaywallModal() {
  const modal = document.getElementById('sb-paywall-modal');
  if (modal) modal.remove();
}

function getTimeToMidnight() {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight - now;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

// ===== GUEST PAPER LIMIT =====
function checkGuestPaperAccess() {
  return true; // Paper access is free for all users during launch period
}
