/* ============================================================
   عبود | Portfolio — Theme, Typing, Navigation, Reveals, Form
   ============================================================ */

/* ---------- تنظيف مخلفات الإصدارات السابقة ----------
   الموقع صار بهوية وحدة وضع واحد — ماكو مبدّل ثيم ولا مبدّل خط.
   نمسح المحفوظ عشان ما يبقى ساكن بمتصفح أي زائر قديم.
------------------------------------------------------ */
function initSiteFont() {
  localStorage.removeItem("activeFont");
  localStorage.removeItem("theme");
}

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
let scrollTicking = false;

function onScroll() {
  if (!scrollTicking) {
    window.requestAnimationFrame(() => {
      const y = window.scrollY;
      header.classList.toggle("scrolled", y > 24);
      scrollTopBtn.classList.toggle("show", y > 600);
      scrollTicking = false;
    });
    scrollTicking = true;
  }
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
        <p class="text-sm text-[var(--ink-soft)] mt-1 font-semibold">${s.label}</p>
      </div>`
      )
      .join("");
  }

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

  const toolsWrap = document.getElementById("tools-list");
  if (toolsWrap && Array.isArray(content.tools)) {
    toolsWrap.innerHTML = content.tools.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join("");
  }

  const skillsWrap = document.getElementById("skills-list");
  if (skillsWrap && Array.isArray(content.skills)) {
    skillsWrap.innerHTML = content.skills
      .map((s) => {
        const tagsList = (s.sub || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
          .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
          .join("");

        return `
      <div class="p-4 rounded-xl border border-[var(--rule)] bg-[color-mix(in_srgb,var(--paper)_60%,transparent)] flex flex-col gap-3">
        <h4 class="font-bold text-base text-[var(--ink)]">${escapeHtml(s.name)}</h4>
        <div class="flex flex-wrap gap-2">${tagsList}</div>
      </div>`;
      })
      .join("");
  }
}

/* ---------- Subtle 3D Card Tilt & Magnetic Effect ---------- */
function initTiltEffect() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  
  const targets = document.querySelectorAll(".project-card, .hero-portrait-frame, .glass.rounded-2xl");
  targets.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotX = (-y / (rect.height / 2)) * 5;
      const rotY = (x / (rect.width / 2)) * 5;
      card.style.transform = `perspective(800px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  /* Mouse Parallax for Background Watermarks */
  const watermarks = document.querySelectorAll(".section-watermark");
  window.addEventListener("mousemove", (e) => {
    const moveX = (e.clientX - window.innerWidth / 2) * 0.035;
    const moveY = (e.clientY - window.innerHeight / 2) * 0.035;
    watermarks.forEach((wm) => {
      wm.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
    });
  });
}

/* ---------- Advanced Motion Functions ---------- */

/* 1. Magnetic Pull Buttons */
function initMagneticButtons() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  
  const buttons = document.querySelectorAll(".btn-primary, .btn-ghost, .social-link, .brand-mark");
  buttons.forEach((btn) => {
    btn.classList.add("magnetic-item");
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate3d(${x * 0.28}px, ${y * 0.28}px, 0)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

/* 2. Staggered Text Reveal */
function initStaggeredText() {
  document.querySelectorAll(".section-title, .font-quote").forEach((el) => {
    if (el.children.length > 0) return; // avoid breaking links/tags inside
    el.setAttribute("data-stagger-words", "");
    const words = el.textContent.split(/\s+/).filter(Boolean);
    el.innerHTML = words.map((w, i) => `<span style="--word-index: ${i}">${w}</span>`).join(" ");
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll("[data-stagger-words]").forEach((el) => observer.observe(el));
}

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  initSiteFont();
  onScroll();
  observeReveals();
  const [content, list] = await Promise.all([loadSite(), loadProjects()]);
  applySiteContent(content);
  renderProjects(list);
  initTiltEffect();
  initMagneticButtons();
  initStaggeredText();
  typeLoop();
});
