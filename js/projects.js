/* ============================================================
   عبد الرحمن | Portfolio — Projects: Data + Rendering
   ============================================================ */

const FALLBACK_PROJECTS = [
  {
    id: "19d99678-7eff-4914-89cd-bf793d5e2b60",
    title: "جاوبني",
    description: "منظومة وكلاء ذكاء اصطناعي (AI Sales Agents) مخصصة للأنشطة التجارية، تعمل كموظف مبيعات نخبة 24/7 على واتساب وإنستغرام. يفهم استفسارات الزبائن ويرد بلغة طبيعية ومقنعة لإغلاق الصفقات بثوانٍ، مع سحب تلقائي لبيانات الزبون وعنوانه وتثبيت الطلبات مباشرة في لوحة تحكم مخصصة لإدارتها بكل سهولة.",
    tags: [
      "Node.js",
      "AI Integration / LLMs",
      "Webhooks",
      "HTML5 / CSS3",
      "Automation Workflows"
    ],
    image: "assets/img/upload-1785691615341-704d2b92.jpg",
  },
  {
    id: "f9795c2f-b775-49cc-8524-67b37a9b2d99",
    title: "صياغة ومجوهرات الغيث",
    description: "نظام إدارة ذكي متكامل مصمم خصيصاً لمحلات الصياغة والمجوهرات. النظام يربط الواتساب بالذكاء الاصطناعي للرد الآلي على استفسارات الزباين، ويتميز بخاصية مزامنة أسعار الذهب لحظة بلحظة لتقديم أسعار دقيقة. يحتوي على لوحة تحكم متطورة لمتابعة إحصائيات الرسائل، ومحاكي واتساب مدمج لاختبار البوت قبل الإطلاق.",
    tags: [
      "React",
      "Node.js",
      "Tailwind CSS",
      "Gemini API",
      "WhatsApp Cloud API",
      "Webhooks"
    ],
    image: "assets/img/upload-1785698035422-11688dea.jpg",
  },
];

let visibleProjects = [];

async function loadProjects() {
  try {
    const response = await fetch("/api/projects");
    if (!response.ok) throw new Error("فشل جلب المشاريع");
    const data = await response.json();
    return Array.isArray(data) && data.length ? data : FALLBACK_PROJECTS;
  } catch {
    return FALLBACK_PROJECTS;
  }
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

function createProjectCard(project) {
  const article = document.createElement("article");
  article.className = "project-card group";
  article.dataset.reveal = "";
  article.setAttribute("aria-label", project.title);

  const safeId = escapeHtml(project.id);
  const safeTitle = escapeHtml(project.title);
  const safeDesc = escapeHtml(project.description);
  const safeImage = escapeHtml(project.image);

  const rawTags = Array.isArray(project.tags) ? project.tags : [];
  const tags = rawTags
    .flatMap((tag) => (typeof tag === "string" && tag.includes("•") ? tag.split("•") : tag))
    .map((tag) => (typeof tag === "string" ? tag.trim() : tag))
    .filter(Boolean)
    .map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`)
    .join("");

  article.innerHTML = `
    <button type="button" class="cover aspect-[16/10] w-full" data-lightbox="${safeId}" aria-label="شوف صورة ${safeTitle}">
      <img src="${safeImage}" alt="${safeTitle}" loading="lazy" decoding="async">
      <span class="cover-overlay">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
        شوف الصورة
      </span>
    </button>
    <div class="p-5 sm:p-6 flex flex-col gap-4">
      <div>
        <h3 class="font-display text-lg font-bold">${safeTitle}</h3>
        <p class="text-sm text-[var(--ink-soft)] leading-relaxed mt-2">${safeDesc}</p>
      </div>
      <div class="flex flex-wrap gap-2 mt-auto">${tags}</div>
    </div>
  `;

  return article;
}

function renderProjects(list) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  visibleProjects = list;
  grid.innerHTML = "";

  if (!list.length) {
    grid.innerHTML = `
      <p class="sm:col-span-2 lg:col-span-3 text-center text-[var(--ink-soft)] py-16">
        ما عندي مشاريع معروضة هسه — راح ينزلن قريب!
      </p>
    `;
    return;
  }

  list.forEach((project) => grid.appendChild(createProjectCard(project)));
  observeReveals();
  bindLightboxTriggers();
  if (typeof initTiltEffect === "function") initTiltEffect();
}
