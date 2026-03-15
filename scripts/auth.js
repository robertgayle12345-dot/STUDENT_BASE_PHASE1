import { supabase } from './supabase.js';

// ===== GET CURRENT USER =====
// Use this instead of sessionStorage.getItem('sb_logged_in_user') everywhere
export async function getCurrentUser() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  return profile ? { ...profile, email: session.user.email } : null;
}

// ===== AUTH GUARD =====
// Use this on protected pages instead of:
// if (!sessionStorage.getItem('sb_logged_in_user')) window.location.href = 'login.html'
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

// ===== ADMIN GUARD =====
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

// ===== LOGOUT =====
export async function logout() {
  await supabase.auth.signOut();
  window.location.href = 'login.html';
}

// ===== UPDATE HEADER ACCOUNT BUTTON =====
export async function updateAccountBtn() {
  const btn = document.getElementById('accountBtn');
  if (!btn) return;

  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    btn.innerHTML = `
      <a href="login.html" style="
        display:flex;align-items:center;gap:0.4rem;
        color:#ffffff;text-decoration:none;
        font-size:0.85rem;font-weight:700;
        padding:0.45rem 1rem;
        border:1.5px solid rgba(255,255,255,0.4);
        border-radius:50px;
        transition:all 0.2s;
        font-family:'Inter',sans-serif;
      "
      onmouseover="this.style.background='rgba(255,255,255,0.12)'"
      onmouseout="this.style.background='none'">
        <i class="fas fa-user-circle"></i> Login
      </a>`;
    return;
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('name, username, avatar_url')
    .eq('id', session.user.id)
    .single();

  const name = profile?.name || profile?.username || 'Account';
  const avatar = profile?.avatar_url;
  const initials = name.charAt(0).toUpperCase();

  const colors = ['#003366','#0ea5e9','#8b5cf6','#10b981','#f59e0b'];
  const bgColor = colors[name.charCodeAt(0) % colors.length];

  btn.innerHTML = `
    <a href="dashboard.html" style="
      display:flex;align-items:center;gap:0.5rem;
      text-decoration:none;
      transition:opacity 0.2s;
    "
    onmouseover="this.style.opacity='0.85'"
    onmouseout="this.style.opacity='1'">
      <div style="
        width:34px;height:34px;border-radius:50%;
        background:${avatar ? 'transparent' : bgColor};
        display:flex;align-items:center;justify-content:center;
        font-size:0.85rem;font-weight:800;color:#fff;
        border:2px solid rgba(255,255,255,0.4);
        overflow:hidden;flex-shrink:0;
      ">
        ${avatar
          ? `<img src="${avatar}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'">`
          : initials}
      </div>
      <span style="
        font-size:0.85rem;font-weight:700;
        color:#ffffff;
        max-width:100px;
        overflow:hidden;
        text-overflow:ellipsis;
        white-space:nowrap;
      ">${name}</span>
    </a>`;
}

// ===== SYNC USER TO LOCALSTORAGE (temporary bridge) =====
// Keeps old localStorage code working during migration
export async function syncUserToSession() {
  const user = await getCurrentUser();
  if (user) {
    sessionStorage.setItem('sb_logged_in_user', JSON.stringify(user));
  } else {
    sessionStorage.removeItem('sb_logged_in_user');
  }
  return user;
}
