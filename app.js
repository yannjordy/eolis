/* =========================================
   EOLISCARD — app.js v2
   Animations + Toasts + Counter + UX Pro
   ========================================= */

/* ==========================================
   DONNÉES
   ========================================== */
let currentUser = null;
const USERS_INIT = [
  { id:1, username:'admin', password:'admin123', role:'admin'  },
  { id:2, username:'user1', password:'user123',  role:'user'   },
];
let users    = [...USERS_INIT];
let employes = [
  { id:1, matricule:'EMP-001', nom:'NGUEMA',  prenom:'Paul',    poste:'Responsable Logistique', dept:'Logistique', sport:true,  photo:null },
  { id:2, matricule:'EMP-002', nom:'BIDIÉ',   prenom:'Marie',   poste:'Comptable Senior',       dept:'Finance',    sport:false, photo:null },
  { id:3, matricule:'EMP-003', nom:'EWANÉ',   prenom:'Luc',     poste:'Technicien Réfrigéré',   dept:'Technique',  sport:true,  photo:null },
  { id:4, matricule:'EMP-004', nom:'AMOUGOU', prenom:'Carine',  poste:'Chargée RH',             dept:'RH',         sport:false, photo:null },
];
let editingEmployeId = null;

/* ==========================================
   PARTICULES LOGIN
   ========================================== */
function createParticles() {
  const wrap = document.querySelector('.particles');
  if (!wrap) return;
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 14 + 4;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      animation-duration:${Math.random()*10+8}s;
      animation-delay:${Math.random()*8}s;
      opacity:${Math.random()*.4+.1};
    `;
    wrap.appendChild(p);
  }
}

/* ==========================================
   TOASTS
   ========================================== */
function showToast(msg, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  const icons = { success:'✅', danger:'❌', info:'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]||'💬'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut .35s ease both';
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

/* ==========================================
   COUNTER ANIMATION
   ========================================== */
function animateCount(el, to, duration = 700) {
  const from = parseInt(el.textContent) || 0;
  const start = performance.now();
  const update = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(from + (to - from) * ease);
    if (t < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function updateStats() {
  const total  = employes.length;
  const sports = employes.filter(e => e.sport).length;
  const cartes = employes.length + sports; // employe + sport
  const vus    = users.length;

  const elTotal  = document.getElementById('stat-total');
  const elSport  = document.getElementById('stat-sport');
  const elCartes = document.getElementById('stat-cartes');
  const elUsers  = document.getElementById('stat-users');

  if (elTotal)  animateCount(elTotal,  total);
  if (elSport)  animateCount(elSport,  sports);
  if (elCartes) animateCount(elCartes, cartes);
  if (elUsers)  animateCount(elUsers,  vus);
}

/* ==========================================
   AUTH
   ========================================== */
function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const errEl    = document.getElementById('login-error');
  const btn      = document.querySelector('#page-login .btn-primary');

  // Loader effect
  btn.textContent = '⏳ Connexion...';
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = 'Se connecter';
    btn.disabled = false;

    const found = users.find(u => u.username === username && u.password === password);
    if (!found) {
      errEl.classList.remove('hidden');
      errEl.style.animation = 'none';
      void errEl.offsetWidth;
      errEl.style.animation = 'shake .4s ease';
      return;
    }

    errEl.classList.add('hidden');
    currentUser = found;

    // User badge
    const initiale = found.username[0].toUpperCase();
    document.getElementById('user-avatar-letter').textContent = initiale;
    document.getElementById('user-name-text').textContent    = found.username;
    document.getElementById('user-role-text').textContent    = found.role === 'admin' ? '🛡️ Administrateur' : '👤 Utilisateur';

    applyRolePermissions();
    showPage('page-app');
    showSection('employes');
    showToast(`Bienvenue, ${found.username} !`, 'success');
  }, 700);
}

/* Shake animation (inline) */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
@keyframes shake{
  0%,100%{transform:translateX(0)}
  20%{transform:translateX(-6px)}
  40%{transform:translateX(6px)}
  60%{transform:translateX(-4px)}
  80%{transform:translateX(4px)}
}`;
document.head.appendChild(shakeStyle);

function logout() {
  currentUser = null;
  showPage('page-login');
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
}

function applyRolePermissions() {
  document.querySelectorAll('.admin-only').forEach(el => {
    el.style.display = currentUser?.role === 'admin' ? '' : 'none';
  });
}

/* ==========================================
   NAVIGATION
   ========================================== */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const sec = document.getElementById('section-' + name);
  if (sec) {
    sec.classList.remove('active');
    void sec.offsetWidth;
    sec.classList.add('active');
  }
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.section === name);
  });
  const actions = { employes: renderEmployes, cartes: renderCards, visiteurs: renderVisiteurCard, params: renderUsers };
  if (actions[name]) actions[name]();
  if (name === 'employes') setTimeout(updateStats, 100);
}

/* ==========================================
   EMPLOYÉS
   ========================================== */
function renderEmployes(list) {
  list = list ?? employes;
  const tbody = document.getElementById('employe-list');
  if (!tbody) return;

  // Skeleton flash
  tbody.innerHTML = Array(3).fill(`
    <tr class="skeleton-row">
      <td><div class="skeleton-line" style="width:36px;height:36px;border-radius:50%"></div></td>
      <td><div class="skeleton-line" style="width:70px"></div></td>
      <td><div class="skeleton-line" style="width:120px"></div></td>
      <td><div class="skeleton-line" style="width:100px"></div></td>
      <td><div class="skeleton-line" style="width:40px"></div></td>
      <td><div class="skeleton-line" style="width:90px"></div></td>
    </tr>`).join('');

  setTimeout(() => {
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="padding:0">
        <div class="empty-state"><div class="empty-icon">👥</div><p>Aucun employé trouvé.</p></div>
      </td></tr>`;
      return;
    }
    tbody.innerHTML = list.map((e, i) => `
      <tr style="animation:fadeInUp .3s ${i*.04}s both">
        <td>${getAvatarHTML(e)}</td>
        <td><code>${e.matricule}</code></td>
        <td><strong>${e.nom}</strong> ${e.prenom}</td>
        <td style="color:var(--text-m)">${e.poste}</td>
        <td><span class="badge ${e.sport ? 'badge-oui' : 'badge-non'}">${e.sport ? 'Oui' : 'Non'}</span></td>
        <td>
          <div style="display:flex;gap:5px;align-items:center">
            <button class="btn btn-sm btn-outline" onclick="viewCard(${e.id})">🪪</button>
            ${currentUser?.role === 'admin' ? `
            <button class="btn btn-sm btn-outline" onclick="editEmploye(${e.id})">✏️</button>
            <button class="btn btn-sm btn-danger"  onclick="deleteEmploye(${e.id})">🗑️</button>
            ` : ''}
          </div>
        </td>
      </tr>
    `).join('');
    updateStats();
  }, 400);
}

function filterEmployes() {
  const q = document.getElementById('search-employe').value.toLowerCase();
  const filtered = employes.filter(e =>
    `${e.nom} ${e.prenom} ${e.matricule} ${e.poste}`.toLowerCase().includes(q)
  );
  renderEmployes(filtered);
}

function getAvatarHTML(e) {
  if (e.photo) return `<img src="${e.photo}" class="emp-avatar" alt="${e.nom}" />`;
  const ini = (e.nom[0] || '') + (e.prenom[0] || '');
  return `<div class="emp-avatar-placeholder">${ini}</div>`;
}

function previewPhoto(input) {
  const preview = document.getElementById('emp-photo-preview');
  const file = input.files[0];
  if (!file) { preview.classList.add('hidden'); return; }
  const reader = new FileReader();
  reader.onload = ev => { preview.src = ev.target.result; preview.classList.remove('hidden'); };
  reader.readAsDataURL(file);
}

function saveEmploye() {
  const fields = {
    matricule: document.getElementById('emp-matricule').value.trim(),
    nom:       document.getElementById('emp-nom').value.trim(),
    prenom:    document.getElementById('emp-prenom').value.trim(),
    poste:     document.getElementById('emp-poste').value.trim(),
    dept:      document.getElementById('emp-dept').value.trim(),
  };
  const sport  = document.getElementById('emp-sport').checked;
  const photoEl = document.getElementById('emp-photo-preview');
  const photo  = photoEl.src && !photoEl.classList.contains('hidden') ? photoEl.src : null;

  if (!fields.matricule || !fields.nom || !fields.prenom || !fields.poste) {
    showToast('Remplis tous les champs obligatoires (*)', 'danger');
    return;
  }

  if (editingEmployeId !== null) {
    const idx = employes.findIndex(e => e.id === editingEmployeId);
    if (idx !== -1) employes[idx] = { ...employes[idx], ...fields, sport, photo: photo || employes[idx].photo };
    showToast('Employé mis à jour ✔️', 'success');
    editingEmployeId = null;
  } else {
    const newId = Math.max(0, ...employes.map(e => e.id)) + 1;
    employes.push({ id: newId, ...fields, sport, photo });
    showToast('Employé ajouté ✔️', 'success');
  }

  closeModal('modal-employe');
  resetEmployeForm();
  renderEmployes();
}

function editEmploye(id) {
  const e = employes.find(e => e.id === id);
  if (!e) return;
  editingEmployeId = id;
  document.getElementById('modal-employe-title').textContent = 'Modifier l\'Employé';
  document.getElementById('emp-matricule').value = e.matricule;
  document.getElementById('emp-nom').value       = e.nom;
  document.getElementById('emp-prenom').value    = e.prenom;
  document.getElementById('emp-poste').value     = e.poste;
  document.getElementById('emp-dept').value      = e.dept;
  document.getElementById('emp-sport').checked   = e.sport;
  const preview = document.getElementById('emp-photo-preview');
  if (e.photo) { preview.src = e.photo; preview.classList.remove('hidden'); }
  else preview.classList.add('hidden');
  showModal('modal-employe');
}

function deleteEmploye(id) {
  const e = employes.find(e => e.id === id);
  if (!e) return;
  if (!confirm(`Supprimer ${e.nom} ${e.prenom} ?`)) return;
  employes = employes.filter(e => e.id !== id);
  showToast('Employé supprimé', 'danger');
  renderEmployes();
}

function resetEmployeForm() {
  document.getElementById('modal-employe-title').textContent = 'Nouvel Employé';
  ['emp-matricule','emp-nom','emp-prenom','emp-poste','emp-dept'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('emp-sport').checked = false;
  const p = document.getElementById('emp-photo-preview');
  p.src = ''; p.classList.add('hidden');
  editingEmployeId = null;
}

/* ==========================================
   CARTES
   ========================================== */
const CARD_LABELS = { EMPLOYE:'CARTE EMPLOYÉ', SPORT:'ASSOC. SPORTIVE', VISITEUR:'CARTE VISITEUR' };

function buildCard(e, type) {
  const photoHTML = e?.photo
    ? `<img src="${e.photo}" class="card-photo" alt="photo" />`
    : `<div class="card-photo-placeholder">👤</div>`;
  const nom  = e ? `${e.nom} ${e.prenom}` : 'VISITEUR';
  const post = e ? e.poste  : '— Visiteur —';
  const mat  = e ? e.matricule : 'VIS-' + String(Date.now()).slice(-4);

  return `
    <div class="pro-card type-${type}">
      <div class="card-band"></div>
      <div class="card-chip"></div>
      <div class="card-deco-1"></div>
      <div class="card-deco-2"></div>
      <div class="card-body">
        ${photoHTML}
        <div class="card-info">
          <div class="card-name">${nom}</div>
          <div class="card-poste">${post}</div>
          <div class="card-matricule">${mat}</div>
        </div>
      </div>
      <div class="card-footer">
        <span class="card-company-name">EOLIS&amp;TMFD</span>
        <span class="card-type-badge">${CARD_LABELS[type]}</span>
      </div>
    </div>`;
}

function renderCards() {
  const type = document.getElementById('filter-type')?.value || 'EMPLOYE';
  const grid = document.getElementById('cards-preview');
  if (!grid) return;

  const filtered = type === 'SPORT' ? employes.filter(e => e.sport) : employes;

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🪪</div><p>Aucune carte pour ce type.</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map((e, i) => `
    <div style="animation:fadeInUp .3s ${i*.06}s both" onclick="viewCardByType(${e.id},'${type}')">
      ${buildCard(e, type)}
    </div>`).join('');
}

function renderVisiteurCard() {
  const el = document.getElementById('visiteur-card-preview');
  if (el) el.innerHTML = buildCard(null, 'VISITEUR');
}

function viewCard(id) {
  const e = employes.find(e => e.id === id);
  if (!e) return;
  viewCardByType(id, e.sport ? 'SPORT' : 'EMPLOYE');
}

function viewCardByType(id, type) {
  const e = employes.find(e => e.id === id);
  const content = document.getElementById('modal-card-content');
  content.innerHTML = buildCard(e, type);
  showModal('modal-card');
}

function printCard() {
  const content = document.getElementById('modal-card-content').innerHTML;
  const d = document.createElement('div');
  d.id = 'print-area'; d.innerHTML = content;
  document.body.appendChild(d);
  window.print();
  document.body.removeChild(d);
  showToast('Impression lancée 🖨️', 'info');
}

function printVisiteurCard() {
  const qty = parseInt(document.getElementById('visiteur-qty').value) || 1;
  const d = document.createElement('div');
  d.id = 'print-area';
  d.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:10px';
  for (let i = 0; i < qty; i++) d.innerHTML += buildCard(null, 'VISITEUR');
  document.body.appendChild(d);
  window.print();
  document.body.removeChild(d);
  showToast(`${qty} carte(s) visiteur envoyée(s) 🖨️`, 'info');
}

/* ==========================================
   UTILISATEURS
   ========================================== */
function renderUsers() {
  const tbody = document.getElementById('users-list');
  if (!tbody) return;
  tbody.innerHTML = users.map(u => `
    <tr>
      <td><strong>${u.username}</strong></td>
      <td><span class="badge badge-${u.role}">${u.role}</span></td>
      <td>
        ${u.id !== 1
          ? `<button class="btn btn-sm btn-danger" onclick="deleteUser(${u.id})">🗑️</button>`
          : '<span style="font-size:.75rem;color:var(--text-l)">Protégé</span>'}
      </td>
    </tr>
  `).join('');
}

function saveUser() {
  const username = document.getElementById('new-username').value.trim();
  const password = document.getElementById('new-password').value.trim();
  const role     = document.getElementById('new-role').value;

  if (!username || !password) { showToast('Champs obligatoires manquants', 'danger'); return; }
  if (users.find(u => u.username === username)) { showToast('Ce nom d\'utilisateur existe déjà', 'danger'); return; }

  const newId = Math.max(0, ...users.map(u => u.id)) + 1;
  users.push({ id: newId, username, password, role });
  closeModal('modal-user');
  renderUsers();
  document.getElementById('new-username').value = '';
  document.getElementById('new-password').value = '';
  showToast('Utilisateur créé ✔️', 'success');
}

function deleteUser(id) {
  if (!confirm('Supprimer cet utilisateur ?')) return;
  users = users.filter(u => u.id !== id);
  renderUsers();
  showToast('Utilisateur supprimé', 'danger');
}

/* ==========================================
   MODALS
   ========================================== */
function showModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('hidden');
  m.style.animation = 'none';
  void m.offsetWidth;
  m.style.animation = 'modalBgIn .2s ease both';
  const box = m.querySelector('.modal-box');
  if (box) { box.style.animation = 'none'; void box.offsetWidth; box.style.animation = 'modalIn .3s cubic-bezier(.34,1.56,.64,1) both'; }
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('hidden');
  if (id === 'modal-employe') resetEmployeForm();
}

/* Click outside = close */
document.querySelectorAll('.modal').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) closeModal(m.id); });
});

/* Enter = login */
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.getElementById('page-login').classList.contains('active')) login();
});

/* ==========================================
   INIT
   ========================================== */
document.addEventListener('DOMContentLoaded', () => {
  createParticles();

  // Ajouter data-section aux nav-items
  document.querySelectorAll('.nav-item[onclick]').forEach(n => {
    const match = n.getAttribute('onclick').match(/showSection\('(\w+)'\)/);
    if (match) n.dataset.section = match[1];
  });
});