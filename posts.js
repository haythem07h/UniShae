// ============================================================
//  posts.js  —  UniShare Posts Page  (My Posts)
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

// ── 2. Search & filter posts ─────────────────────────────────
const keywordInput   = document.getElementById('keywordFilter');
const categorySelect = document.getElementById('categoryFilter');
const specialtySelect= document.getElementById('specialtyFilter');
const levelSelect    = document.getElementById('levelFilter');
const searchBtn      = document.querySelector('.search-btn');
const sortDropdown   = document.getElementById('sortDropdown');

function applyFilters() {
  const kw  = keywordInput?.value.toLowerCase()    || '';
  const cat = categorySelect?.value.toLowerCase()  || '';
  const sp  = specialtySelect?.value.toLowerCase() || '';
  const lv  = levelSelect?.value.toLowerCase()     || '';

  const allCards = document.querySelectorAll('#listView .card, #gridView .post-card');

  allCards.forEach(card => {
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

// ── 3. Sort posts ─────────────────────────────────────────────
sortDropdown?.addEventListener('change', () => {
  const listView = document.getElementById('listView');
  if (!listView) return;
  const cards = [...listView.querySelectorAll('.card')];

  cards.sort((a, b) => {
    const dateA = a.querySelector('.post-date')?.textContent || '';
    const dateB = b.querySelector('.post-date')?.textContent || '';
    if (sortDropdown.value === 'oldest') return dateA.localeCompare(dateB);
    return dateB.localeCompare(dateA); // most recent
  });

  cards.forEach(c => listView.appendChild(c));
});

// ── 4. Create / Edit post — Modal dialog ─────────────────────
// Build modal once
const modal = createModal();

function createModal() {
  const overlay = document.createElement('div');
  overlay.id = 'postModal';
  overlay.style.cssText = `
    display:none;position:fixed;inset:0;background:rgba(0,0,0,.5);
    z-index:1000;align-items:center;justify-content:center;`;

  overlay.innerHTML = `
    <div style="background:#fff;width:500px;max-width:95%;border-radius:8px;padding:25px;position:relative;">
      <button id="closeModal" style="position:absolute;top:10px;right:15px;
        background:none;border:none;font-size:20px;cursor:pointer;">✕</button>
      <h2 id="modalTitle" style="margin-bottom:15px;color:#2c4d8c;">New Post</h2>

      <label style="font-size:13px;color:#555;">Title</label>
      <input id="postTitle" type="text" placeholder="Post title"
        style="width:100%;padding:8px;border:1px solid #ccc;border-radius:5px;margin:4px 0 10px;">

      <label style="font-size:13px;color:#555;">Content</label>
      <textarea id="postContent" rows="4" placeholder="Write your post content…"
        style="width:100%;padding:8px;border:1px solid #ccc;border-radius:5px;margin:4px 0 10px;resize:vertical;"></textarea>

      <div style="display:flex;gap:10px;margin-bottom:10px;">
        <div style="flex:1;">
          <label style="font-size:13px;color:#555;">Category</label>
          <select id="postCategory" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:5px;margin-top:4px;">
            <option value="">-- Select --</option>
            <option>Course</option>
            <option>Exam</option>
            <option>Event</option>
            <option>Solution</option>
          </select>
        </div>
        <div style="flex:1;">
          <label style="font-size:13px;color:#555;">Audience</label>
          <select id="postAudience" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:5px;margin-top:4px;">
            <option value="">-- Select --</option>
            <option>Public</option>
            <option>Specialty</option>
            <option>Level</option>
          </select>
        </div>
      </div>

      <label style="font-size:13px;color:#555;">Attach file (optional)</label>
      <input id="postFile" type="file" accept="image/*,audio/*,video/*,.pdf"
        style="width:100%;padding:4px;margin:4px 0 15px;">

      <div id="modalError" style="color:red;font-size:13px;margin-bottom:8px;"></div>

      <button id="savePostBtn"
        style="width:100%;padding:10px;background:#2c4d8c;color:#fff;border:none;border-radius:5px;cursor:pointer;font-size:15px;">
        Save Post
      </button>
    </div>`;

  document.body.appendChild(overlay);

  // Close modal
  overlay.querySelector('#closeModal').addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

  // Save post
  overlay.querySelector('#savePostBtn').addEventListener('click', savePost);

  return overlay;
}

function openModal(editCard = null) {
  modal.style.display = 'flex';
  document.getElementById('modalError').textContent = '';

  if (editCard) {
    // Pre-fill for editing
    modal._editCard = editCard;
    document.getElementById('modalTitle').textContent   = 'Edit Post';
    document.getElementById('postTitle').value          =
      editCard.querySelector('.post-title strong, .post-title')?.textContent.trim() || '';
    document.getElementById('postContent').value        =
      editCard.querySelector('.post-text')?.textContent.trim() || '';
  } else {
    modal._editCard = null;
    document.getElementById('modalTitle').textContent = 'New Post';
    document.getElementById('postTitle').value        = '';
    document.getElementById('postContent').value      = '';
    document.getElementById('postCategory').value     = '';
    document.getElementById('postAudience').value     = '';
  }
}

function closeModal() {
  modal.style.display = 'none';
}

function savePost() {
  const title    = document.getElementById('postTitle').value.trim();
  const content  = document.getElementById('postContent').value.trim();
  const category = document.getElementById('postCategory').value;
  const audience = document.getElementById('postAudience').value;
  const errBox   = document.getElementById('modalError');

  if (!title || !content || !category || !audience) {
    errBox.textContent = 'Please fill in all required fields.';
    return;
  }

  if (modal._editCard) {
    // Update existing card
    const titleEl   = modal._editCard.querySelector('.post-title strong, .post-title');
    const contentEl = modal._editCard.querySelector('.post-text');
    if (titleEl)   titleEl.textContent   = title;
    if (contentEl) contentEl.textContent = content;
    showToast('Post updated successfully ✔');
  } else {
    // Create new card
    const listView = document.getElementById('listView');
    const card = document.createElement('div');
    card.className = 'card';
    card.style.marginBottom = '15px';
    card.innerHTML = `
      <div class="post-header" style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
        <div class="post-user-info" style="display:flex;gap:10px;align-items:center;">
          <img src="https://i.pravatar.cc/100?img=11" class="avatar" style="width:40px;height:40px;border-radius:50%;">
          <div>
            <strong>You</strong>
            <div class="post-date" style="font-size:12px;color:#999;">${new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</div>
          </div>
        </div>
      </div>
      <div class="post-title" style="font-size:15px;font-weight:600;margin-bottom:8px;">
        <strong>${escapeHTML(title)}</strong>
        <span style="color:#888;font-size:13px;"> [${category}]</span>
      </div>
      <div class="post-text" style="font-size:14px;color:#444;margin-bottom:12px;">${escapeHTML(content)}</div>
      <div class="post-actions" style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #eee;padding-top:10px;">
        <div style="display:flex;gap:12px;">
          <i class="fa-solid fa-comment-dots" style="font-size:18px;cursor:pointer;" title="Comment"></i>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="edit-btn" style="padding:5px 12px;border:1px solid #2c4d8c;background:#fff;color:#2c4d8c;border-radius:4px;cursor:pointer;">
            <i class="fa-solid fa-pen"></i> Edit
          </button>
          <button class="delete-btn" style="padding:5px 12px;border:none;background:#e74c3c;color:#fff;border-radius:4px;cursor:pointer;">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
        </div>
      </div>`;

    // Wire new buttons
    card.querySelector('.edit-btn').addEventListener('click', () => openModal(card));
    card.querySelector('.delete-btn').addEventListener('click', () => deletePost(card));

    listView?.prepend(card);
    showToast('Post created successfully ✔');
  }

  closeModal();
}

// ── 5. Create New Post button ─────────────────────────────────
document.querySelector('.create-post-btn')?.addEventListener('click', () => openModal());

// Also wire top "+ New Post" button if present
document.querySelector('[class*="new-post"]')?.addEventListener('click', () => openModal());

// ── 6. Delete posts ───────────────────────────────────────────
function deletePost(card) {
  if (confirm('Are you sure you want to delete this post?')) {
    card.style.transition = 'opacity 0.3s';
    card.style.opacity = '0';
    setTimeout(() => card.remove(), 300);
    showToast('Post deleted.');
  }
}

document.querySelectorAll('.delete-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    deletePost(this.closest('.card'));
  });
});

// ── 7. Edit posts ─────────────────────────────────────────────
document.querySelectorAll('.edit-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    openModal(this.closest('.card'));
  });
});

// ── 8. Comment icon ───────────────────────────────────────────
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

// ── 9. Helpers ────────────────────────────────────────────────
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
