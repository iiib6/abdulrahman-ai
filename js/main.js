/* ============================================================
   عبود | Portfolio — Theme, Typing, Navigation, Reveals, Form
   ============================================================ */

/* ---------- Theme toggle (dark by default) ---------- */
const themeToggle = document.getElementById("theme-toggle");
const sunIcon = document.getElementById("icon-sun");
const moonIcon = document.getElementById("icon-moon");

function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  sunIcon.classList.toggle("hidden", theme !== "dark");
  moonIcon.classList.toggle("hidden", theme === "dark");
}

function initTheme() {
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved ? saved : prefersDark ? "dark" : "light");
}

/* ---------- Live Font Switcher ---------- */
function setSiteFont(fontName) {
  document.body.style.fontFamily = `"${fontName}", "Plus Jakarta Sans", sans-serif`;
  document.querySelectorAll(".font-display").forEach((el) => {
    el.style.fontFamily = `"${fontName}", "Plus Jakarta Sans", sans-serif`;
  });
  document.querySelectorAll(".font-btn").forEach((btn) => {
    const isTarget = btn.getAttribute("onclick")?.includes(fontName);
    btn.classList.toggle("bg-[var(--accent-1)]", isTarget);
    btn.classList.toggle("text-white", isTarget);
  });
  localStorage.setItem("activeFont", fontName);
}

function initSiteFont() {
  localStorage.removeItem("activeFont");
}

themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.classList.contains("dark");
  applyTheme(isDark ? "light" : "dark");
  localStorage.setItem("theme", isDark ? "light" : "dark");
});

/* ---------- Typing effect ---------- */
let typingText = null;
let WORDS = [
  "مبرمج مواقع إلكترونية",
  "مطور ذكاء اصطناعي",
  "بمجال الأتمتة (AI Automation)",
  "أبني أنظمة ذكية للشركات",
  "أصمم بوتات وخدمات تفاعلية"
];

let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeLoop() {
  if (!typingText) {
    typingText = document.getElementById("typing-text");
  }
  if (!typingText || !WORDS || !WORDS.length) return;

  const currentWord = WORDS[wordIndex];
  const characters = Array.from(currentWord);

  charIndex += isDeleting ? -1 : 1;
  typingText.textContent = characters.slice(0, charIndex).join("");

  let delay = isDeleting ? 35 : 90;

  if (!isDeleting && charIndex >= characters.length) {
    delay = 1800;
    isDeleting = true;
  } else if (isDeleting && charIndex <= 0) {
    isDeleting = false;
    wordIndex = (wordIndex + 1) % WORDS.length;
    delay = 350;
  }

  setTimeout(typeLoop, delay);
}

/* ---------- Mobile menu ---------- */
const menuBtn = document.getElementById("menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
const menuCloseBtn = document.getElementById("menu-close");

function toggleMobileMenu(force) {
  const open = force !== undefined ? force : mobileMenu.classList.contains("hidden");
  mobileMenu.classList.toggle("hidden", !open);
  document.body.style.overflow = open ? "hidden" : "";
}

menuBtn.addEventListener("click", () => toggleMobileMenu(true));
menuCloseBtn.addEventListener("click", () => toggleMobileMenu(false));
mobileMenu.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => toggleMobileMenu(false))
);

/* ---------- Header scrolled state + scroll-top ---------- */
const header = document.getElementById("header");
const scrollTopBtn = document.getElementById("scroll-top");

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 24);
  scrollTopBtn.classList.toggle("show", y > 600);
}

window.addEventListener("scroll", onScroll, { passive: true });
scrollTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Reveal on scroll (shared with projects.js) ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

function observeReveals() {
  document.querySelectorAll("[data-reveal]:not(.visible)").forEach((el, index) => {
    el.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 90}ms`);
    revealObserver.observe(el);
  });
}

/* ---------- Active nav link on scroll ---------- */
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const link = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (!link) return;
      document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);

["home", "about", "services", "projects", "contact"].forEach((id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});

/* ---------- Contact form ---------- */
const contactForm = document.getElementById("contact-form");
const toast = document.getElementById("toast");
let toastTimer = null;

const DEFAULT_EMAIL = "aboody.alfaloje20@gmail.com";
let siteEmail = DEFAULT_EMAIL;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3800);
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("contact-name");
  const email = document.getElementById("contact-email");
  const message = document.getElementById("contact-message");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (name.value.trim().length < 2) {
    showToast("اكتب اسمك الكامل");
    name.focus();
    return;
  }
  if (!emailPattern.test(email.value.trim())) {
    showToast("اكتب بريد إلكتروني صحيح");
    email.focus();
    return;
  }
  if (message.value.trim().length < 5) {
    showToast("اكتب رسالة أطول");
    message.focus();
    return;
  }

  const subject = encodeURIComponent(`رسالة من ${name.value.trim()} — عن طريق الموقع`);
  const body = encodeURIComponent(
    `${message.value.trim()}\n\n——————————\nالاسم: ${name.value.trim()}\nالبريد: ${email.value.trim()}`
  );

  window.location.href = `mailto:${siteEmail}?subject=${subject}&body=${body}`;

  showToast("شكراً تواصلت وياي! رسالتك صارت جاهزة بالبريد.");
  contactForm.reset();
});

/* ---------- نصوص الموقع (تعديل من لوحة التحكم) ---------- */

async function loadSite() {
  try {
    const response = await fetch("/api/site?t=" + Date.now());
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

function applySiteContent(content) {
  if (!content) return;
  if (content.contactEmail) siteEmail = content.contactEmail;

  document.querySelectorAll("[data-text]").forEach((el) => {
    const value = content[el.dataset.text];
    if (value !== undefined) el.textContent = value;
  });

  document.querySelectorAll("[data-text-ph]").forEach((el) => {
    const value = content[el.dataset.textPh];
    if (value !== undefined) el.placeholder = value;
  });

  document.querySelectorAll("[data-mailto]").forEach((el) => {
    el.setAttribute("href", `mailto:${siteEmail}`);
  });

  if (Array.isArray(content.typingWords) && content.typingWords.length) {
    WORDS = content.typingWords;
  }

  const statsWrap = document.getElementById("hero-stats");
  if (statsWrap && Array.isArray(content.stats)) {
    statsWrap.innerHTML = content.stats
      .map(
        (s) => `
      <div>
        <p class="font-display text-3xl sm:text-4xl font-extrabold gradient-text">${s.value}</p>
        <p class="text-sm text-[var(--muted)] mt-1 font-semibold">${s.label}</p>
      </div>`
      )
      .join("");
  }

  const toolsWrap = document.getElementById("tools-list");
  if (toolsWrap && Array.isArray(content.tools)) {
    toolsWrap.innerHTML = content.tools.map((t) => `<span class="tech-tag">${t}</span>`).join("");
  }

  const skillsWrap = document.getElementById("skills-list");
  if (skillsWrap && Array.isArray(content.skills)) {
    skillsWrap.innerHTML = content.skills
      .map((s) => {
        const tagsList = (s.sub || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
          .map((t) => `<span class="tech-tag">${t}</span>`)
          .join("");

        return `
      <div class="p-4 rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] flex flex-col gap-3">
        <h4 class="font-bold text-base text-[var(--fg)]">${s.name}</h4>
        <div class="flex flex-wrap gap-2">${tagsList}</div>
      </div>`;
      })
      .join("");
  }
}

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  initTheme();
  initSiteFont();
  onScroll();
  observeReveals();
  const [content, list] = await Promise.all([loadSite(), loadProjects()]);
  applySiteContent(content);
  renderProjects(list);
  typeLoop();
});
