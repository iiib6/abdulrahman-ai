/* ============================================================
   عبود | Portfolio — Admin Panel Logic
   ============================================================ */

const TOKEN_KEY = "aboud_admin_token";

const loginScreen = document.getElementById("login-screen");
const loginForm = document.getElementById("login-form");
const passcodeInput = document.getElementById("passcode");
const dashboard = document.getElementById("dashboard");
const logoutBtn = document.getElementById("logout-btn");
const toast = document.getElementById("toast");
const projectsList = document.getElementById("projects-list");
const formWrap = document.getElementById("project-form-wrap");
const formTitle = document.getElementById("form-title");
const projectForm = document.getElementById("project-form");
const projectIdInput = document.getElementById("project-id");
const titleInput = document.getElementById("p-title");
const descInput = document.getElementById("p-desc");
const tagsInput = document.getElementById("p-tags");
const imageInput = document.getElementById("p-image");
const imagePreview = document.getElementById("image-preview");
const previewImg = document.getElementById("preview-img");
const removeImageBtn = document.getElementById("remove-image-btn");
const dropZone = document.getElementById("drop-zone");
const newProjectBtn = document.getElementById("new-project-btn");
const cancelBtn = document.getElementById("cancel-btn");

let token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || "";
let editingId = null;
let selectedImageFile = null;
let toastTimer = null;

/* ---------- Utilities ---------- */

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
}

function handleAuthExpired(message = "انتهت الجلسة — سجل دخول من جديد") {
  token = "";
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  dashboard.classList.add("hidden");
  loginScreen.classList.add("flex");
  loginScreen.classList.remove("hidden");
  showToast(message);
}

async function api(path, options = {}) {
  const headers = options.headers || {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(path, { ...options, headers });
  
  if (response.status === 401) {
    handleAuthExpired("ما مأذون — سجل دخول أول شي");
    throw new Error("ما مأذون — سجل دخول أول شي");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "صار خطأ بالسيرفر");
  return data;
}

/* ---------- Login / Logout ---------- */

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const btn = loginForm.querySelector("button[type=submit]");
  btn.textContent = "بس لحظة...";
  btn.disabled = true;
  try {
    const data = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: passcodeInput.value.trim() }),
    }).then((r) => r.json());
    if (!data.token) throw new Error(data.error || "الباسورد غلط");
    token = data.token;
    localStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(TOKEN_KEY, token);
    enterDashboard();
    showToast("أهلاً بيك! تم الدخول بنجاح");
  } catch (err) {
    showToast(err.message);
    passcodeInput.value = "";
    passcodeInput.focus();
  } finally {
    btn.textContent = "دخول";
    btn.disabled = false;
  }
});

logoutBtn.addEventListener("click", () => {
  token = "";
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  loginScreen.classList.add("flex");
  loginScreen.classList.remove("hidden");
  dashboard.classList.add("hidden");
  showToast("طلعت من اللوحة");
});

function enterDashboard() {
  loginScreen.classList.add("hidden");
  loginScreen.classList.remove("flex");
  dashboard.classList.remove("hidden");
  loadProjects();
  loadTexts();
}

/* ---------- Projects list ---------- */

async function loadProjects() {
  try {
    const list = await api("/api/projects");
    renderList(list);
  } catch (err) {
    if (err.message.includes("مأذون")) return logoutBtn.click();
    showToast(err.message);
  }
}

function renderList(list) {
  projectsList.innerHTML = "";

  if (!list.length) {
    projectsList.innerHTML = `
      <p class="text-center text-[var(--ink-soft)] py-14 glass rounded-2xl">
        ما عندك أي مشروع — انكب على "مشروع جديد" وبلش!
      </p>
    `;
    return;
  }

  list.forEach((project, index) => {
    const row = document.createElement("div");
    row.className = "glass rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center";

    row.innerHTML = `
      <img src="${project.image}" alt="${project.title}" class="w-full sm:w-40 h-28 object-cover rounded-xl border border-[var(--rule)]" loading="lazy">
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-[var(--ink-soft)]">#${index + 1}</span>
          <h3 class="font-display font-extrabold truncate">${project.title}</h3>
        </div>
        <p class="text-sm text-[var(--ink-soft)] leading-relaxed mt-1 line-clamp-2">${project.description}</p>
        <div class="flex flex-wrap gap-1.5 mt-2">
          ${(project.tags || []).map((t) => `<span class="tech-tag">${t}</span>`).join("")}
        </div>
      </div>
      <div class="flex gap-2 shrink-0">
        <button class="icon-btn edit-btn" data-id="${project.id}" title="تعديل" aria-label="تعديل">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>
        </button>
        <button class="icon-btn !border-red-400/40 !text-red-400 delete-btn" data-id="${project.id}" title="حذف" aria-label="حذف">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
        </button>
      </div>
    `;

    row.querySelector(".edit-btn").addEventListener("click", () => openEditForm(project));
    row.querySelector(".delete-btn").addEventListener("click", () => deleteProject(project));
    projectsList.appendChild(row);
  });
}

/* ---------- Add / Edit form ---------- */

function openNewForm() {
  editingId = null;
  projectIdInput.value = "";
  titleInput.value = "";
  descInput.value = "";
  tagsInput.value = "";
  imageInput.value = "";
  selectedImageFile = null;
  previewImg.src = "";
  imagePreview.classList.add("hidden");
  dropZone.classList.remove("hidden");
  formTitle.textContent = "مشروع جديد";
  formWrap.classList.remove("hidden");
  formWrap.scrollIntoView({ behavior: "smooth", block: "start" });
  titleInput.focus();
}

function openEditForm(project) {
  editingId = project.id;
  projectIdInput.value = project.id;
  titleInput.value = project.title;
  descInput.value = project.description;
  tagsInput.value = (project.tags || []).join("، ");
  imageInput.value = "";
  selectedImageFile = null;

  previewImg.src = project.image;
  imagePreview.classList.remove("hidden");
  dropZone.classList.add("hidden");
  formTitle.textContent = `تعديل: ${project.title}`;
  formWrap.classList.remove("hidden");
  formWrap.scrollIntoView({ behavior: "smooth", block: "start" });
  titleInput.focus();
}

function closeForm() {
  formWrap.classList.add("hidden");
  editingId = null;
}

newProjectBtn.addEventListener("click", openNewForm);
cancelBtn.addEventListener("click", closeForm);

/* ---------- Image handling ---------- */

dropZone.addEventListener("click", () => imageInput.click());
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragging");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragging"));
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragging");
  if (e.dataTransfer.files[0]) setImageFile(e.dataTransfer.files[0]);
});
imageInput.addEventListener("change", () => {
  if (imageInput.files[0]) setImageFile(imageInput.files[0]);
});

function setImageFile(file) {
  if (!file.type.startsWith("image/")) {
    showToast("الملف هذا ما هوة صورة");
    return;
  }
  if (file.size > 6 * 1024 * 1024) {
    showToast("الصورة أكبر من 6 ميغا");
    return;
  }
  selectedImageFile = file;
  previewImg.src = URL.createObjectURL(file);
  imagePreview.classList.remove("hidden");
  dropZone.classList.add("hidden");
}

removeImageBtn.addEventListener("click", () => {
  selectedImageFile = null;
  imageInput.value = "";
  previewImg.src = "";
  imagePreview.classList.add("hidden");
  if (!editingId) dropZone.classList.remove("hidden");
});

/* ---------- Save ---------- */

projectForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!editingId && !selectedImageFile) {
    showToast("اختر صورة المشروع أول شي");
    return;
  }

  const formData = new FormData();
  formData.append("title", titleInput.value.trim());
  formData.append("description", descInput.value.trim());
  formData.append("tags", tagsInput.value.trim());
  if (selectedImageFile) formData.append("image", selectedImageFile);

  const btn = document.getElementById("save-btn");
  btn.textContent = "بس لحظة...";
  btn.disabled = true;

  try {
    if (editingId) {
      await api(`/api/projects/${editingId}`, { method: "PUT", body: formData });
      showToast("تم تحديث المشروع");
    } else {
      await api("/api/projects", { method: "POST", body: formData });
      showToast("تمت إضافة المشروع — راح يظهر على الموقع فوراً");
    }
    closeForm();
    loadProjects();
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.textContent = "حفظ المشروع";
    btn.disabled = false;
  }
});

/* ---------- Delete ---------- */

async function deleteProject(project) {
  if (!confirm(`متأكد تريد تحذف "${project.title}"؟ الصورة تنحذف همّ.`)) return;
  try {
    await api(`/api/projects/${project.id}`, { method: "DELETE" });
    showToast("انحذف المشروع");
    loadProjects();
  } catch (err) {
    showToast(err.message);
  }
}

/* ---------- Init ---------- */

/* ============================================================
   نصوص الموقع — تعديل من اللوحة
   ============================================================ */

const adminTabs = document.getElementById("admin-tabs");
const tabProjects = document.getElementById("tab-projects");
const tabTexts = document.getElementById("tab-texts");
const textsForm = document.getElementById("texts-form");
const saveTextsBtn = document.getElementById("save-texts-btn");
const resetTextsBtn = document.getElementById("reset-texts-btn");

const SECTIONS = [
  {
    title: "الهيرو (الواجهة الرئيسية)",
    fields: [
      { key: "heroGreeting", label: "الترحيب", type: "text" },
      { key: "heroName", label: "الاسم", type: "text" },
      { key: "typingPrefix", label: "بداية الجملة الكتابية", type: "text" },
      { key: "typingWords", label: "الكلمات الكتابية (كل كلمة بسطر)", type: "multiline" },
      { key: "heroBio", label: "النص التعريفي", type: "multiline" },
      { key: "ctaPrimary", label: "نص زر «شوف شغلي»", type: "text" },
      { key: "ctaSecondary", label: "نص زر «تواصل وياي»", type: "text" },
    ],
  },
  {
    title: "قسم المشاريع",
    fields: [
      { key: "projectsLabel", label: "اللقب الصغير", type: "text" },
      { key: "projectsTitle", label: "العنوان", type: "text" },
      { key: "projectsSubtitle", label: "الوصف", type: "multiline" },
    ],
  },
  {
    title: "قسم عني",
    fields: [
      { key: "aboutLabel", label: "اللقب الصغير", type: "text" },
      { key: "aboutTitle", label: "العنوان", type: "text" },
      { key: "aboutName", label: "الاسم", type: "text" },
      { key: "aboutRole", label: "اللقب", type: "text" },
      { key: "aboutBio1", label: "الفقرة الأولى", type: "multiline" },
      { key: "aboutBio2", label: "الفقرة الثانية", type: "multiline" },
      { key: "toolsTitle", label: "عنوان الأدوات", type: "text" },
      { key: "tools", label: "الأدوات (كل أداة بسطر)", type: "multiline" },
      { key: "skillsTitle", label: "عنوان المهارات", type: "text" },
      { key: "skills", label: "المهارات (كل سطر: الاسم : النسبة، مثل: HTML & CSS : 95)", type: "skills" },
    ],
  },
  {
    title: "قسم التواصل",
    fields: [
      { key: "contactLabel", label: "اللقب الصغير", type: "text" },
      { key: "contactTitle", label: "العنوان", type: "text" },
      { key: "contactSubtitle", label: "الوصف", type: "multiline" },
      { key: "contactEmail", label: "البريد الإلكتروني", type: "text" },
      { key: "contactAvailability", label: "التوفر", type: "text" },
      { key: "contactChannelsTitle", label: "عنوان «طرق التواصل»", type: "text" },
      { key: "contactFollowTitle", label: "عنوان «راسلني على»", type: "text" },
    ],
  },
  {
    title: "نصوص الفورم",
    fields: [
      { key: "formNameLabel", label: "عنوان حقل الاسم", type: "text" },
      { key: "formNamePh", label: "مثال حقل الاسم", type: "text" },
      { key: "formEmailLabel", label: "عنوان حقل البريد", type: "text" },
      { key: "formEmailPh", label: "مثال حقل البريد", type: "text" },
      { key: "formMessageLabel", label: "عنوان حقل الرسالة", type: "text" },
      { key: "formMessagePh", label: "مثال حقل الرسالة", type: "text" },
      { key: "formButton", label: "نص زر الإرسال", type: "text" },
    ],
  },
  {
    title: "الفوتر",
    fields: [
      { key: "footerOwner", label: "الاسم", type: "text" },
      { key: "footerText", label: "النص", type: "text" },
    ],
  },
];

let siteContent = null;

async function loadTexts() {
  try {
    siteContent = await api("/api/site");
    buildTextsForm();
  } catch (err) {
    showToast(err.message);
  }
}

function autoHeight(el) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = Math.max(70, el.scrollHeight + 6) + "px";
}

function buildTextsForm() {
  textsForm.innerHTML = "";
  SECTIONS.forEach((section) => {
    const fieldset = document.createElement("fieldset");
    const title = document.createElement("h3");
    title.className = "font-display font-extrabold text-base mb-5 pb-3 border-b border-[var(--rule)]";
    title.textContent = section.title;
    fieldset.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "grid sm:grid-cols-2 gap-5 mb-8";

    section.fields.forEach((field) => {
      const wrap = document.createElement("div");
      const label = document.createElement("label");
      label.className = "block text-sm font-bold mb-2";
      label.textContent = field.label;
      label.htmlFor = `site-${field.key}`;
      wrap.appendChild(label);

      let input;
      if (["multiline", "stats", "skills"].includes(field.type)) {
        input = document.createElement("textarea");
        input.rows = field.type === "multiline" ? 3 : 5;
        input.className = "form-textarea";
        input.value = arrayToText(siteContent[field.key], field.type);
        input.addEventListener("input", () => autoHeight(input));
        setTimeout(() => autoHeight(input), 60);
      } else {
        input = document.createElement("input");
        input.type = "text";
        input.className = "form-input";
        input.value = siteContent[field.key] || "";
      }
      input.id = `site-${field.key}`;
      input.dataset.key = field.key;
      input.dataset.kind = field.type;
      wrap.appendChild(input);
      grid.appendChild(wrap);
    });

    fieldset.appendChild(grid);
    textsForm.appendChild(fieldset);
  });
}

function arrayToText(value, type) {
  if (!Array.isArray(value)) return "";
  if (type === "stats") return value.map((s) => `${s.value} : ${s.label}`).join("\n");
  if (type === "skills") return value.map((s) => `${s.name} : ${s.value}`).join("\n");
  return value.join("\n");
}

function textToArray(text, type) {
  const lines = String(text).split("\n").map((l) => l.trim()).filter(Boolean);
  if (type === "stats") {
    return lines
      .map((line) => line.match(/^(.+?)\s*[:،]\s*(.+)$/))
      .filter(Boolean)
      .map((m) => ({ value: m[1].trim(), label: m[2].trim() }));
  }
  if (type === "skills") {
    return lines
      .map((line) => line.match(/^(.+?)\s*[:،]\s*(\d+)\s*$/))
      .filter(Boolean)
      .map((m) => ({ name: m[1].trim(), value: Math.min(100, Math.max(0, Number(m[2]))) }));
  }
  return lines;
}

saveTextsBtn.addEventListener("click", async () => {
  const payload = {};
  textsForm.querySelectorAll("[data-key]").forEach((el) => {
    const kind = el.dataset.kind;
    payload[el.dataset.key] =
      ["multiline", "stats", "skills"].includes(kind)
        ? textToArray(el.value, kind)
        : el.value.trim();
  });

  saveTextsBtn.textContent = "بس لحظة...";
  saveTextsBtn.disabled = true;
  try {
    await api("/api/site", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    showToast("انحفظت النصوص — الموقع يعرضها هسه");
  } catch (err) {
    showToast(err.message);
  } finally {
    saveTextsBtn.textContent = "حفظ النصوص";
    saveTextsBtn.disabled = false;
  }
});

resetTextsBtn.addEventListener("click", async () => {
  if (!confirm("متأكد تريد ترجع كل نصوص الموقع للافتراضي؟")) return;
  try {
    await api("/api/site/reset", { method: "POST" });
    showToast("رجعت النصوص للافتراضي");
    loadTexts();
  } catch (err) {
    showToast(err.message);
  }
});

adminTabs.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-tab]");
  if (!btn) return;
  adminTabs.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b === btn));
  const isTexts = btn.dataset.tab === "texts";
  tabProjects.classList.toggle("hidden", isTexts);
  tabTexts.classList.toggle("hidden", !isTexts);
});

/* ---------- Init ---------- */

async function initAuth() {
  if (!token) {
    loginScreen.classList.add("flex");
    loginScreen.classList.remove("hidden");
    return;
  }
  try {
    await api("/api/auth/verify");
    enterDashboard();
  } catch (err) {
    // التوكن غير صالح أو انتهت الجلسة
    handleAuthExpired("انتهت صلاحية الجلسة السابقة — يرجى تسجيل الدخول");
  }
}

initAuth();
