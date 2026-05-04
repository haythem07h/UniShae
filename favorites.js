// ============================================================
//  favorites.js  —  UniShare Favorites Page
// ============================================================

// ── 1. View toggle: list ↔ grid ──────────────────────────────
function switchView(view) {
  const listView = document.getElementById('listView');
  const gridView = document.getElementById('gridView');
  const buttons  = document.querySelectorAll('.view-btn');

  if (view === 'list') {
    listView?.classList.remove('hidden');
    gridView?.classList.add('hidden');
    buttons[0]?.classList.add('active');
    buttons[1]?.classList.remove('active');
  } else {
    listView?.classList.add('hidden');
    gridView?.classList.remove('hidden');
    buttons[0]?.classList.remove('active');
    buttons[1]?.classList.add('active');
  }
}

// ── 2. Remove from favorites ──────────────────────────────────
function removeFavorite(btn) {
  const card = btn.closest('.card');
  if (!card) return;

  if (confirm('Remove this post from your favorites?')) {
    card.style.transition = 'opacity 0.3s';
    card.style.opacity    = '0';
    setTimeout(() => {
      card.remove();
      showToast('Post removed from favorites.');
      checkEmpty();
    }, 300);
  }
}

function checkEmpty() {
  const listView = document.getElementById('listView');
  if (!listView) return;
  const remaining = listView.querySelectorAll('.card');
  if (remaining.length === 0) {
    listView.innerHTML = `
      <div style="text-align:center;padding:50px;color:#aaa;">
        <i class="fa-solid fa-star" style="font-size:40px;margin-bottom:15px;"></i>
        <p style="font-size:16px;">No favorite posts yet.</p>
        <p style="font-size:13px;">Go to the home page and star posts you like!</p>
      </div>`;
  }
}

// Wire existing remove buttons
document.querySelectorAll('.remove-favorite-btn').forEach(btn => {
  btn.addEventListener('click', function () { removeFavorite(this); });
});

// ── 3. Search & filter favorites ─────────────────────────────
const keywordInput    = document.getElementById('keywordFilter');
const categorySelect  = document.getElementById('categoryFilter');
const specialtySelect = document.getElementById('specialtyFilter');
const levelSelect     = document.getElementById('levelFilter');
const searchBtn       = document.querySelector('.search-btn');

function applyFilters() {
  const kw  = keywordInput?.value.toLowerCase()    || '';
  const cat = categorySelect?.value.toLowerCase()  || '';
  const sp  = specialtySelect?.value.toLowerCase() || '';
  const lv  = levelSelect?.value.toLowerCase()     || '';

  document.querySelectorAll('#listView .card, #gridView .post-card').forEach(card => {
    const text = card.innerText.toLowerCase();
    const show =
      (!kw  || text.includes(kw))  &&
      (!cat || text.includes(cat)) &&
      (!sp  || text.includes(sp))  &&
      (!lv  || text.includes(lv));
    card.style.display = show ? '' : 'none';
  });
}

searchBtn?.addEventListener('click', applyFilters);
keywordInput?.addEventListener('keydown', e => { if (e.key === 'Enter') applyFilters(); });

// ── 4. Sort favorites ─────────────────────────────────────────
const sortDropdown = document.getElementById('sortDropdown');
sortDropdown?.addEventListener('change', () => {
  const listView = document.getElementById('listView');
  if (!listView) return;
  const cards = [...listView.querySelectorAll('.card')];

  cards.sort((a, b) => {
    const dateA = a.querySelector('.post-date')?.textContent || '';
    const dateB = b.querySelector('.post-date')?.textContent || '';
    return sortDropdown.value === 'oldest'
      ? dateA.localeCompare(dateB)
      : dateB.localeCompare(dateA);
  });

  cards.forEach(c => listView.appendChild(c));
});

// ── 5. Download attached files ────────────────────────────────
document.querySelectorAll('.fa-download').forEach(icon => {
  icon.style.cursor = 'pointer';
  icon.addEventListener('click', () => showToast('Download started…'));
});

// ── 6. Comment on a favorite post ────────────────────────────
document.querySelectorAll('.fa-comment-dots').forEach(icon => {
  icon.style.cursor = 'pointer';
  icon.addEventListener('click', function () {
    const card = this.closest('.card');
    let commentBox = card.querySelector('.inline-comment-box');

    if (!commentBox) {
      commentBox = document.createElement('div');
      commentBox.className = 'inline-comment-box';
      commentBox.style.cssText = 'margin-top:10px;display:flex;gap:8px;';
      commentBox.innerHTML = `
        <input type="text" placeholder="Write a comment…"
          style="flex:1;padding:7px;border:1px solid #ccc;border-radius:5px;font-size:13px;">
        <button style="padding:7px 14px;background:#2c4d8c;color:#fff;border:none;border-radius:5px;cursor:pointer;">Post</button>`;
      card.appendChild(commentBox);

      commentBox.querySelector('button').addEventListener('click', () => {
        const val = commentBox.querySelector('input').value.trim();
        if (!val) return;
        const p = document.createElement('p');
        p.style.cssText = 'font-size:13px;color:#333;margin-top:6px;border-top:1px solid #eee;padding-top:6px;';
        p.innerHTML = `<strong>You:</strong> ${escapeHTML(val)}`;
        card.insertBefore(p, commentBox);
        commentBox.querySelector('input').value = '';
        showToast('Comment posted!');
      });
    } else {
      commentBox.style.display = commentBox.style.display === 'none' ? 'flex' : 'none';
    }
  });
});

// ── 7. Helpers ────────────────────────────────────────────────
function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(message) {
  let toast = document.getElementById('unishare-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'unishare-toast';
    toast.style.cssText = `
      position:fixed;bottom:30px;right:30px;background:#2c4d8c;color:#fff;
      padding:12px 22px;border-radius:8px;font-size:14px;
      opacity:0;transition:opacity 0.3s;z-index:9999;`;
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 2500);
}
