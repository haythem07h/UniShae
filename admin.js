// ============================================================
//  admin.js  —  UniShare Admin Page
// ============================================================

// ── 1. View toggle: list ↔ grid (Posts) ──────────────────────
function switchPostsView(view) {
  const listView = document.getElementById('postsList');
  const gridView = document.getElementById('postsGrid');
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

// ── 2. Delete posts ───────────────────────────────────────────
function deletePost(btn) {
  const postItem = btn.closest('.post-item, .card');
  if (!postItem) return;
  if (confirm('Delete this post? This action cannot be undone.')) {
    postItem.style.transition = 'opacity 0.3s';
    postItem.style.opacity    = '0';
    setTimeout(() => { postItem.remove(); showToast('Post deleted.'); }, 300);
  }
}

document.querySelectorAll('.delete-btn').forEach(btn => {
  btn.addEventListener('click', function () { deletePost(this); });
});

// ── 3. Remove users ───────────────────────────────────────────
function removeUser(btn) {
  const userItem = btn.closest('.user-item');
  if (!userItem) return;
  const name = userItem.querySelector('strong, span')?.textContent.trim() || 'this user';
  if (confirm(`Remove ${name} from the platform?`)) {
    userItem.style.transition = 'opacity 0.3s';
    userItem.style.opacity    = '0';
    setTimeout(() => { userItem.remove(); showToast(`User removed.`); }, 300);
  }
}

document.querySelectorAll('.remove-btn').forEach(btn => {
  btn.addEventListener('click', function () { removeUser(this); });
});

// ── 4. Search / filter posts ──────────────────────────────────
const postsKeyword  = document.querySelector('.posts-search-input');   // fallback: header search
const postsCategory = document.getElementById('postsCategory');
const postsSpecialty= document.getElementById('postsSpecialty');
const postsLevel    = document.getElementById('postsLevel');
const postsSearchBtn= document.querySelector('.search-btn');

function filterPosts() {
  const kw  = (document.querySelector('#postsList')?.previousElementSibling
               ?.querySelector('input')?.value || '').toLowerCase();
  const cat = postsCategory?.value.toLowerCase()  || '';
  const sp  = postsSpecialty?.value.toLowerCase() || '';
  const lv  = postsLevel?.value.toLowerCase()     || '';

  document.querySelectorAll('#postsList .post-item, #postsList .card').forEach(item => {
    const text = item.innerText.toLowerCase();
    const show =
      (!kw  || text.includes(kw))  &&
      (!cat || text.includes(cat)) &&
      (!sp  || text.includes(sp))  &&
      (!lv  || text.includes(lv));
    item.style.display = show ? '' : 'none';
  });
}

postsSearchBtn?.addEventListener('click', filterPosts);

// ── 5. Search / filter users ──────────────────────────────────
const usersKeyword  = document.querySelector('input[placeholder="Search users..."]');
const usersCategory = document.getElementById('usersCategory');
const usersSpecialty= document.getElementById('usersSpecialty');
const usersLevel    = document.getElementById('usersLevel');
const usersSearchBtn= document.querySelector('.users-panel .search-btn,
                        .left-sidebar .search-btn');

function filterUsers() {
  const kw  = usersKeyword?.value.toLowerCase()   || '';
  const cat = usersCategory?.value.toLowerCase()  || '';
  const sp  = usersSpecialty?.value.toLowerCase() || '';
  const lv  = usersLevel?.value.toLowerCase()     || '';

  document.querySelectorAll('#usersList .user-item').forEach(item => {
    const text = item.innerText.toLowerCase();
    const show =
      (!kw  || text.includes(kw))  &&
      (!cat || text.includes(cat)) &&
      (!sp  || text.includes(sp))  &&
      (!lv  || text.includes(lv));
    item.style.display = show ? '' : 'none';
  });
}

usersKeyword?.addEventListener('input', filterUsers);
[usersCategory, usersSpecialty, usersLevel].forEach(el =>
  el?.addEventListener('change', filterUsers)
);

// ── 6. Sort posts ─────────────────────────────────────────────
const sortPosts = document.getElementById('sortPosts');
sortPosts?.addEventListener('change', () => {
  const list = document.getElementById('postsList');
  if (!list) return;
  const items = [...list.querySelectorAll('.post-item, .card')];

  items.sort((a, b) => {
    const dateA = a.querySelector('.post-date')?.textContent || '';
    const dateB = b.querySelector('.post-date')?.textContent || '';
    return sortPosts.value === 'oldest'
      ? dateA.localeCompare(dateB)
      : dateB.localeCompare(dateA);
  });

  items.forEach(i => list.appendChild(i));
});

// ── 7. View post detail (eye icon) ───────────────────────────
document.querySelectorAll('.action-icon-btn .fa-eye, .fa-eye').forEach(icon => {
  icon.closest('button')?.addEventListener('click', function () {
    const card = this.closest('.post-item, .card');
    const title = card?.querySelector('.post-title strong, .post-title')?.textContent || 'Post';
    showToast(`Viewing: ${title}`);
    // In a real app, open a detail modal here
  });
});

// ── 8. Inline comment for admin ───────────────────────────────
document.querySelectorAll('.fa-comment-dots').forEach(icon => {
  icon.style.cursor = 'pointer';
  icon.addEventListener('click', function () {
    const card = this.closest('.post-item, .card');
    let box = card.querySelector('.inline-comment-box');
    if (!box) {
      box = document.createElement('div');
      box.className = 'inline-comment-box';
      box.style.cssText = 'margin-top:10px;display:flex;gap:8px;';
      box.innerHTML = `
        <input type="text" placeholder="Admin comment…"
          style="flex:1;padding:7px;border:1px solid #ccc;border-radius:5px;font-size:13px;">
        <button style="padding:7px 14px;background:#2c4d8c;color:#fff;border:none;border-radius:5px;cursor:pointer;">Post</button>`;
      card.appendChild(box);

      box.querySelector('button').addEventListener('click', () => {
        const val = box.querySelector('input').value.trim();
        if (!val) return;
        const p = document.createElement('p');
        p.style.cssText = 'font-size:13px;color:#333;margin-top:6px;border-top:1px solid #eee;padding-top:6px;';
        p.innerHTML = `<strong>[Admin]:</strong> ${escapeHTML(val)}`;
        card.insertBefore(p, box);
        box.querySelector('input').value = '';
        showToast('Comment posted as Admin.');
      });
    } else {
      box.style.display = box.style.display === 'none' ? 'flex' : 'none';
    }
  });
});

// ── 9. Expandable search bar in header ───────────────────────
const headerSearchInput = document.querySelector('.search-container input');
const headerSearchIcon  = document.querySelector('.search-container i');
if (headerSearchInput && headerSearchIcon) {
  headerSearchIcon.style.cursor = 'pointer';
  let expanded = false;
  headerSearchIcon.addEventListener('click', () => {
    expanded = !expanded;
    headerSearchInput.style.width      = expanded ? '200px' : '40px';
    headerSearchInput.style.transition = 'width 0.3s';
    if (expanded) headerSearchInput.focus();
  });
}

// ── 10. Helpers ───────────────────────────────────────────────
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
