// ============================================================
//  login.js  —  UniShare Login / Subscribe Page
// ============================================================

// ── 1. Toggle Subscribe section visibility ───────────────────
// The spec says: initially only login is visible; clicking
// "or Subscribe" reveals the registration fields.
const orSubscribeP   = document.querySelector('p');           // "or Subscribe"
const subscribeFields = document.querySelectorAll(
  // All elements AFTER the Login button and "or Subscribe" paragraph
  // We'll group them under a wrapper id we'll create dynamically
  '.form-card .row, .form-card select, .form-card input[placeholder="Student ID"], .btn-subscribe'
);

// Wrap subscribe fields in a collapsible div
let subscribeSection = document.getElementById('subscribe-section');
if (!subscribeSection && orSubscribeP) {
  subscribeSection = document.createElement('div');
  subscribeSection.id = 'subscribe-section';
  subscribeSection.style.cssText = 'max-height:0;overflow:hidden;transition:max-height 0.5s ease;';

  // Move all nodes after "or Subscribe" into the new section
  let node = orSubscribeP.nextElementSibling;
  while (node) {
    const next = node.nextElementSibling;
    subscribeSection.appendChild(node);
    node = next;
  }
  orSubscribeP.insertAdjacentElement('afterend', subscribeSection);

  // Make "or Subscribe" clickable
  orSubscribeP.style.cursor = 'pointer';
  orSubscribeP.style.color  = '#203a7a';
  orSubscribeP.style.fontWeight = 'bold';
  orSubscribeP.style.margin = '10px 0';
  orSubscribeP.title = 'Click to expand registration form';

  let open = false;
  orSubscribeP.addEventListener('click', () => {
    open = !open;
    subscribeSection.style.maxHeight = open ? '600px' : '0';
    orSubscribeP.textContent = open ? '▲ or Subscribe' : '▼ or Subscribe';
  });
}

// ── 2. Login form validation ─────────────────────────────────
const loginBtn      = document.querySelector('.btn-login');
const loginEmail    = document.querySelector('input[type="email"]:not([placeholder="Email"]+*)');
const loginPassword = document.querySelector('input[type="password"]');

// Grab the FIRST email and password (login ones)
const allEmails    = document.querySelectorAll('input[type="email"]');
const allPasswords = document.querySelectorAll('input[type="password"]');
const loginEmailEl = allEmails[0];
const loginPassEl  = allPasswords[0];

if (loginBtn) {
  loginBtn.addEventListener('click', () => {
    const email = loginEmailEl?.value.trim();
    const pass  = loginPassEl?.value.trim();

    if (!email || !pass) {
      showError('Please enter your email and password.');
      return;
    }
    if (!isValidEmail(email)) {
      showError('Please enter a valid email address.');
      return;
    }
    // Simulate login — in real app this calls PHP backend
    showToast('Logging in… Redirecting to Home.');
    setTimeout(() => { window.location.href = '00-Home-Page.html'; }, 1500);
  });
}

// ── 3. Subscribe form validation ─────────────────────────────
const subscribeBtn = document.querySelector('.btn-subscribe');

if (subscribeBtn) {
  subscribeBtn.addEventListener('click', () => {
    const username  = document.querySelector('input[placeholder="User Name"]')?.value.trim();
    const family    = document.querySelector('input[placeholder="Family Name"]')?.value.trim();
    const email     = allEmails[1]?.value.trim();
    const password  = allPasswords[1]?.value.trim();
    const specialty = document.querySelectorAll('select')[0]?.value;
    const level     = document.querySelectorAll('select')[1]?.value;
    const studentId = document.querySelector('input[placeholder="Student ID"]')?.value.trim();

    if (!username || !family || !email || !password || !studentId) {
      showError('Please fill in all required fields.');
      return;
    }
    if (!isValidEmail(email)) {
      showError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      showError('Password must be at least 6 characters.');
      return;
    }
    if (!specialty || specialty === 'Specialty') {
      showError('Please select your specialty.');
      return;
    }
    if (!level || level === 'Level') {
      showError('Please select your academic level.');
      return;
    }

    showToast('Account created! Redirecting…');
    setTimeout(() => { window.location.href = '00-Home-Page.html'; }, 1500);
  });
}

// ── 4. Photo / Card buttons (file picker simulation) ─────────
document.querySelectorAll('.form-card .row button').forEach(btn => {
  btn.style.cursor = 'pointer';
  const input = document.createElement('input');
  input.type   = 'file';
  input.accept = btn.textContent.trim() === 'Photo' ? 'image/*' : 'image/*,application/pdf';
  input.style.display = 'none';
  document.body.appendChild(input);

  btn.addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    if (input.files.length) {
      btn.textContent = '✔ ' + input.files[0].name.substring(0, 12) + '…';
      btn.style.background = '#27ae60';
      btn.style.color = 'white';
    }
  });
});

// ── 5. Real-time input highlight ─────────────────────────────
document.querySelectorAll('input, select').forEach(el => {
  el.addEventListener('focus', () => el.style.borderColor = '#203a7a');
  el.addEventListener('blur',  () => el.style.borderColor = '#6c7ea3');
});

// ── 6. Helpers ────────────────────────────────────────────────
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showError(msg) {
  let box = document.getElementById('login-error');
  if (!box) {
    box = document.createElement('div');
    box.id = 'login-error';
    box.style.cssText = 'color:red;font-size:13px;margin:6px 0;text-align:center;';
    document.querySelector('.form-card')?.prepend(box);
  }
  box.textContent = msg;
  setTimeout(() => { box.textContent = ''; }, 3000);
}

function showToast(message) {
  let toast = document.getElementById('unishare-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'unishare-toast';
    toast.style.cssText = `
      position:fixed;bottom:30px;right:30px;background:#203a7a;color:#fff;
      padding:12px 22px;border-radius:8px;font-size:14px;
      opacity:0;transition:opacity 0.3s;z-index:9999;`;
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 2500);
}
