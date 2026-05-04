// ============================================================
//  home.js  —  UniShare Home Page
// ============================================================

// ── 1. Hero auto-hide on scroll ──────────────────────────────
const hero = document.querySelector('.hero');
if (hero) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      hero.style.maxHeight = '0';
      hero.style.opacity  = '0';
      hero.style.padding  = '0';
      hero.style.overflow = 'hidden';
      hero.style.transition = 'all 0.5s ease';
    } else {
      hero.style.maxHeight = '200px';
      hero.style.opacity   = '1';
      hero.style.padding   = '20px 40px';
    }
  });
}

// ── 2. Expandable search bar in header ──────────────────────
const searchInput = document.querySelector('.search-container input');
const searchIcon  = document.querySelector('.search-container i');
if (searchInput && searchIcon) {
  searchIcon.style.cursor = 'pointer';
  let expanded = false;
  searchIcon.addEventListener('click', () => {
    expanded = !expanded;
    searchInput.style.width      = expanded ? '200px' : '40px';
    searchInput.style.padding    = expanded ? '8px 15px 8px 35px' : '8px 0 8px 35px';
    searchInput.style.transition = 'width 0.3s ease';
    if (expanded) searchInput.focus();
  });
  // Collapse when user clicks outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container') && expanded) {
      expanded = false;
      searchInput.style.width   = '40px';
      searchInput.style.padding = '8px 0 8px 35px';
    }
  });
}

// ── 3. Filter / Search posts ─────────────────────────────────
const filterKeyword  = document.querySelector('.left-sidebar .filter-group:nth-child(1) input');
const filterCategory = document.querySelector('.left-sidebar .filter-group:nth-child(2) select');
const filterSpecialty= document.querySelector('.left-sidebar .filter-group:nth-child(3) select');
const filterLevel    = document.querySelector('.left-sidebar .filter-group:nth-child(4) select');
const feedPosts      = document.querySelectorAll('.feed .card');

function filterPosts() {
  const kw  = filterKeyword  ? filterKeyword.value.toLowerCase()  : '';
  const cat = filterCategory ? filterCategory.value.toLowerCase() : '';
  const sp  = filterSpecialty? filterSpecialty.value.toLowerCase(): '';
  const lv  = filterLevel    ? filterLevel.value.toLowerCase()    : '';

  feedPosts.forEach(card => {
    const text = card.innerText.toLowerCase();
    const matchKw  = !kw  || text.includes(kw);
    const matchCat = !cat || text.includes(cat);
    const matchSp  = !sp  || text.includes(sp);
    const matchLv  = !lv  || text.includes(lv);
    card.style.display = (matchKw && matchCat && matchSp && matchLv) ? '' : 'none';
  });
}

[filterKeyword, filterCategory, filterSpecialty, filterLevel].forEach(el => {
  if (el) el.addEventListener('input', filterPosts);
});

// ── 4. Favorite (star) toggle ────────────────────────────────
document.querySelectorAll('.action-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    const icon = this.querySelector('i');
    if (!icon) return;
    const isActive = icon.style.color === 'gold';
    icon.style.color = isActive ? '' : 'gold';
    this.title = isActive ? 'Add to favorites' : 'Remove from favorites';
    showToast(isActive ? 'Removed from favorites' : 'Added to favorites ⭐');
  });
});

// Top star icons (inside post header)
document.querySelectorAll('.star-icon').forEach(icon => {
  icon.style.cursor = 'pointer';
  icon.addEventListener('click', function () {
    const isGold = this.style.color === 'gold';
    this.style.color = isGold ? '' : 'gold';
    showToast(isGold ? 'Removed from favorites' : 'Added to favorites ⭐');
  });
});

// ── 5. Comment post button ───────────────────────────────────
const commentInput = document.querySelector('.comment-input-area input');
const commentBtn   = document.querySelector('.comment-input-area button');
const commentsBox  = document.querySelector('.right-sidebar .card');

if (commentBtn && commentInput) {
  commentBtn.addEventListener('click', postComment);
  commentInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') postComment();
  });
}

function postComment() {
  const text = commentInput.value.trim();
  if (!text) return;

  const item = document.createElement('div');
  item.className = 'comment-item';
  item.style.cssText = 'display:flex;gap:8px;margin-bottom:12px;';
  item.innerHTML = `
    <img src="https://i.pravatar.cc/100?img=11" class="avatar" style="width:30px;height:30px;border-radius:50%;">
    <div class="comment-content">
      <strong>You</strong>
      <p style="font-size:13px;">${escapeHTML(text)}</p>
      <span style="font-size:11px;color:#999;">Just now · <span style="cursor:pointer;color:#2c4d8c;">Reply</span></span>
    </div>`;

  commentsBox.insertBefore(item, document.querySelector('.comment-input-area'));
  commentInput.value = '';
  showToast('Comment posted!');
}

// ── 6. Download icon click ───────────────────────────────────
document.querySelectorAll('.fa-download').forEach(icon => {
  icon.style.cursor = 'pointer';
  icon.addEventListener('click', () => showToast('Download started…'));
});

// ── 7. Comment icon — scroll to comment box ──────────────────
document.querySelectorAll('.fa-comment-dots').forEach(icon => {
  icon.style.cursor = 'pointer';
  icon.addEventListener('click', () => {
    if (commentInput) commentInput.focus();
    document.querySelector('.right-sidebar')?.scrollIntoView({ behavior: 'smooth' });
  });
});

// ── 8. Toast notification helper ─────────────────────────────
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

// ── 9. HTML escaping helper ───────────────────────────────────
function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
