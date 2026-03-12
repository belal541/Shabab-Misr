// Data/Js/Master.js
document.addEventListener('DOMContentLoaded', function () {
  /********** DATA & STATE **********/
  let opportunities = [];
  let notifications = [];
  let currentLang = localStorage.getItem('shababLang') || 'en';
  let currentTheme = localStorage.getItem('shababTheme') || 'light';
  let editingId = null; // for update

  // ----- Translations -----
  const translations = {
    en: {
      initiativeName: 'Shabab Misr',
      heroTitle: 'Empowering youth, building future',
      heroSub: 'Courses · Training · Grants · Volunteering',
      coursesTitle: '📚 Courses',
      trainingTitle: '🏋️ Training Programs',
      grantsTitle: '💰 Grants',
      volunteeringTitle: '🤝 Volunteering',
      adsTitle: '📢 Partners & Ads',
      notificationsTitle: '🔔 Notifications',
      manageTitle: '⚙️ Manage Opportunities',
      clearBtn: 'Clear',
      addBtn: '➕ Add',
      cancelBtn: 'Cancel',
      openOpt: 'Open',
      closedOpt: 'Closed',
      upcomingOpt: 'Upcoming',
      courseOpt: 'Course',
      trainingOpt: 'Training',
      grantOpt: 'Grant',
      volunteerOpt: 'Volunteering',
      deleteConfirm: 'Are you sure?',
      notifNew: 'New opportunity added:',
      footerText: '© 2025 Shabab Misr — شباب مصر',
    },
    ar: {
      initiativeName: 'شباب مصر',
      heroTitle: 'تمكين الشباب، بناء المستقبل',
      heroSub: 'دورات · تدريب · منح · تطوع',
      coursesTitle: '📚 الدورات',
      trainingTitle: '🏋️ برامج تدريبية',
      grantsTitle: '💰 المنح',
      volunteeringTitle: '🤝 التطوع',
      adsTitle: '📢 إعلانات وشركاء',
      notificationsTitle: '🔔 الإشعارات',
      manageTitle: '⚙️ إدارة الفرص',
      clearBtn: 'مسح',
      addBtn: '➕ إضافة',
      cancelBtn: 'إلغاء',
      openOpt: 'مفتوح',
      closedOpt: 'مغلق',
      upcomingOpt: 'قادم',
      courseOpt: 'دورة',
      trainingOpt: 'تدريب',
      grantOpt: 'منحة',
      volunteerOpt: 'تطوع',
      deleteConfirm: 'هل أنت متأكد؟',
      notifNew: 'فرصة جديدة مضافة:',
      footerText: '© 2025 شباب مصر — Shabab Misr',
    }
  };

  /********** LOCALSTORAGE **********/
  function loadFromStorage() {
    const stored = localStorage.getItem('opportunities');
    if (stored) {
      opportunities = JSON.parse(stored);
    } else {
      // sample data
      opportunities = [
        { id: Date.now() + 1, title: 'Frontend basics', type: 'Course', description: 'HTML/CSS/JS', date: 'June 2025', status: 'Open' },
        { id: Date.now() + 2, title: 'Leadership camp', type: 'Training', description: 'Soft skills', date: 'July 2025', status: 'Upcoming' },
        { id: Date.now() + 3, title: 'Youth grant', type: 'Grant', description: 'For small projects', date: 'August 2025', status: 'Open' },
        { id: Date.now() + 4, title: 'Beach clean-up', type: 'Volunteering', description: 'Alexandria', date: 'Next week', status: 'Open' }
      ];
      saveToStorage();
    }
    // load notifications
    const notifStore = localStorage.getItem('notifications');
    if (notifStore) notifications = JSON.parse(notifStore);
    else notifications = [];
  }

  function saveToStorage() {
    localStorage.setItem('opportunities', JSON.stringify(opportunities));
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }

  /********** RENDERING (cards, management, notifications) **********/
  function renderAll() {
    renderCardsByType('Course', 'coursesContainer');
    renderCardsByType('Training', 'trainingContainer');
    renderCardsByType('Grant', 'grantsContainer');
    renderCardsByType('Volunteering', 'volunteeringContainer');
    renderManagementList();
    renderNotifications();
    applyLanguage(); // update static texts & placeholders
  }

  function renderCardsByType(type, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const filtered = opportunities.filter(op => op.type === type);
    container.innerHTML = filtered.map(op => `
      <div class="card" data-id="${op.id}">
        <h3>${op.title}</h3>
        <p>${op.description}</p>
        <p><i class="far fa-calendar"></i> ${op.date}</p>
        <span class="badge">${op.status}</span>
      </div>
    `).join('');
  }

  function renderManagementList() {
    const listDiv = document.getElementById('managementList');
    listDiv.innerHTML = opportunities.map(op => `
      <div class="manage-item" data-id="${op.id}">
        <div class="item-info">
          <strong>${op.title}</strong>
          <span>${op.type}</span>
          <span>${op.date}</span>
          <span>${op.status}</span>
        </div>
        <div class="item-actions">
          <button class="edit-btn" data-id="${op.id}"><i class="fas fa-edit"></i></button>
          <button class="delete-btn" data-id="${op.id}"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    `).join('');
  }

  function renderNotifications() {
    const notifDiv = document.getElementById('notificationsList');
    if (notifications.length === 0) {
      notifDiv.innerHTML = `<div class="notification-item"><i class="far fa-bell-slash"></i> <span data-i18n="noNotif">No new notifications</span></div>`;
    } else {
      notifDiv.innerHTML = notifications.slice(-5).reverse().map(n => `
        <div class="notification-item">
          <i class="fas fa-bell"></i>
          <span>${n.message} ${n.time ? new Date(n.time).toLocaleTimeString() : ''}</span>
        </div>
      `).join('');
    }
  }

  // ----- add notification (only when new opportunity added) -----
  function pushNotification(opportunityTitle) {
    const msg = currentLang === 'en' ? `New: ${opportunityTitle}` : `جديد: ${opportunityTitle}`;
    const notif = { message: msg, time: Date.now() };
    notifications.push(notif);
    if (notifications.length > 20) notifications.shift(); // keep recent
    saveToStorage();
    renderNotifications();
  }

  /********** CRUD **********/
  function addOpportunity(data) {
    const newOp = { ...data, id: Date.now() };
    opportunities.push(newOp);
    saveToStorage();
    pushNotification(data.title);
    renderAll();
  }

  function updateOpportunity(id, newData) {
    const index = opportunities.findIndex(op => op.id == id);
    if (index !== -1) {
      opportunities[index] = { ...newData, id: Number(id) };
      saveToStorage();
      renderAll();
    }
  }

  function deleteOpportunity(id) {
    if (!confirm(translations[currentLang].deleteConfirm)) return;
    opportunities = opportunities.filter(op => op.id != id);
    saveToStorage();
    renderAll();
  }

  /********** FORM HANDLING **********/
  const form = document.getElementById('opportunityForm');
  const submitBtn = document.getElementById('formSubmitBtn');
  const cancelBtn = document.getElementById('cancelEdit');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    const type = document.getElementById('type').value;
    const description = document.getElementById('description').value.trim();
    const date = document.getElementById('date').value.trim();
    const status = document.getElementById('status').value;

    if (!title || !type || !description || !date || !status) {
      alert('All fields required');
      return;
    }

    const formData = { title, type, description, date, status };

    if (editingId) {
      updateOpportunity(editingId, formData);
      editingId = null;
      submitBtn.textContent = currentLang === 'en' ? '➕ Add' : '➕ إضافة';
      cancelBtn.style.display = 'none';
    } else {
      addOpportunity(formData);
    }
    form.reset();
  });

  // edit & delete via delegation
  document.getElementById('managementList').addEventListener('click', function (e) {
    const target = e.target.closest('button');
    if (!target) return;
    const id = target.dataset.id;

    if (target.classList.contains('delete-btn')) {
      deleteOpportunity(id);
    } else if (target.classList.contains('edit-btn')) {
      const op = opportunities.find(o => o.id == id);
      if (!op) return;
      document.getElementById('title').value = op.title;
      document.getElementById('type').value = op.type;
      document.getElementById('description').value = op.description;
      document.getElementById('date').value = op.date;
      document.getElementById('status').value = op.status;
      editingId = op.id;
      submitBtn.textContent = currentLang === 'en' ? '✏️ Update' : '✏️ تحديث';
      cancelBtn.style.display = 'inline-block';
    }
  });

  cancelBtn.addEventListener('click', function () {
    form.reset();
    editingId = null;
    submitBtn.textContent = currentLang === 'en' ? '➕ Add' : '➕ إضافة';
    cancelBtn.style.display = 'none';
  });

  /********** LANGUAGE & THEME **********/
  function applyLanguage() {
    const lang = currentLang;
    const trans = translations[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    // update all data-i18n elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (trans[key]) {
        el.textContent = trans[key];
      }
    });

    // update placeholders / selects? (we set options text via JS)
    const typeSelect = document.getElementById('type');
    if (typeSelect) {
      const options = typeSelect.options;
      options[0].text = trans.courseOpt;
      options[1].text = trans.trainingOpt;
      options[2].text = trans.grantOpt;
      options[3].text = trans.volunteerOpt;
    }
    const statusSelect = document.getElementById('status');
    if (statusSelect) {
      const opts = statusSelect.options;
      opts[0].text = trans.openOpt;
      opts[1].text = trans.closedOpt;
      opts[2].text = trans.upcomingOpt;
    }

    // update submit button if not in edit mode
    if (!editingId) submitBtn.textContent = trans.addBtn;
    else submitBtn.textContent = currentLang === 'en' ? '✏️ Update' : '✏️ تحديث';
    cancelBtn.textContent = trans.cancelBtn;

    // re-render dynamic parts to reflect language (cards already have english titles, but we re-render anyway)
    renderCardsByType('Course', 'coursesContainer');
    renderCardsByType('Training', 'trainingContainer');
    renderCardsByType('Grant', 'grantsContainer');
    renderCardsByType('Volunteering', 'volunteeringContainer');
    renderManagementList();
    renderNotifications(); // notifications already have message in proper lang? we push with lang at creation, but older might mix.
    // We can keep as is.
  }

  function setTheme(theme) {
    document.body.className = theme === 'dark' ? 'dark-mode' : 'light-mode';
    currentTheme = theme;
    localStorage.setItem('shababTheme', theme);
  }

  // toggle theme
  document.getElementById('themeToggle').addEventListener('click', () => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  });

  // toggle language
  document.getElementById('langToggle').addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    localStorage.setItem('shababLang', currentLang);
    applyLanguage();
  });

  // clear notifications
  document.getElementById('clearNotifications').addEventListener('click', () => {
    notifications = [];
    localStorage.setItem('notifications', JSON.stringify(notifications));
    renderNotifications();
  });

  /********** INIT **********/
  loadFromStorage();
  setTheme(currentTheme);
  applyLanguage(); // also sets dir
  renderAll();
});