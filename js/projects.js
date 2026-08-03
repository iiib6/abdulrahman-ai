/* ============================================================
   عبود | Portfolio — Projects: Data + Rendering
   ============================================================ */

const FALLBACK_PROJECTS = [
  {
    id: "d1",
    title: "لوحة التحكم الذكية",
    description: "لوحة تحكم تحليلية لعرض الإحصائيات والمؤشرات لحظيًا مع رسوم بيانية تفاعلية ووضع ليلي كامل.",
    tags: ["React", "Node.js", "MongoDB", "Tailwind"],
    image: "assets/img/dashboard.svg",
  },
  {
    id: "d2",
    title: "مساعد AI للكتابة",
    description: "أداة توليد وتحسين النصوص بالذكاء الاصطناعي تدعم اللغة العربية، مع محرر فوري وتصدير متعدد الصيغ.",
    tags: ["Python", "OpenAI API", "Next.js", "LangChain"],
    image: "assets/img/ai-writer.svg",
  },
  {
    id: "d3",
    title: "متجر التجارة الإلكترونية",
    description: "منصة تسوق متكاملة بواجهة عربية أنيقة، سلة مشتريات، دفع آمن، ولوحة تحكم للبائع.",
    tags: ["Next.js", "Stripe", "Prisma", "PostgreSQL"],
    image: "assets/img/ecommerce.svg",
  },
  {
    id: "d4",
    title: "محلل البيانات المرئي",
    description: "منصة لتحليل البيانات السحابية وتحويلها إلى رسوم بيانية تفاعلية قابلة للمشاركة في ثوانٍ.",
    tags: ["Python", "D3.js", "AWS", "FastAPI"],
    image: "assets/img/data-viz.svg",
  },
  {
    id: "d5",
    title: "منصة إدارة المهام",
    description: "تطبيق ويب لإدارة المهام والمشاريع بفريق العمل، مع إشعارات فورية ومزامنة لحظية.",
    tags: ["Vue", "Firebase", "Tailwind"],
    image: "assets/img/task-app.svg",
  },
  {
    id: "d6",
    title: "مكتبة مكوّنات UI",
    description: "مكتبة مكوّنات مفتوحة المصدر بمعايير حديثة، متوافقة مع RTL وموثّقة بالكامل مع Storybook.",
    tags: ["TypeScript", "React", "Storybook", "Vite"],
    image: "assets/img/ui-library.svg",
  },
  {
    id: "d7",
    title: "محرر الصور أونلاين",
    description: "محرر صور يعمل بالكامل داخل المتصفح: قص، فلاتر، نص على الصور، وتصدير عالي الجودة.",
    tags: ["JavaScript", "Canvas API", "WebAssembly"],
    image: "assets/img/image-editor.svg",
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

function createProjectCard(project) {
  const article = document.createElement("article");
  article.className = "project-card group";
  article.dataset.reveal = "";
  article.setAttribute("aria-label", project.title);

  const tags = (project.tags || [])
    .map((tag) => `<span class="tech-tag">${tag}</span>`)
    .join("");

  article.innerHTML = `
    <button type="button" class="cover aspect-[16/10] w-full" data-lightbox="${project.id}" aria-label="شوف صورة ${project.title}">
      <img src="${project.image}" alt="${project.title}" loading="lazy">
      <span class="cover-overlay">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
        شوف الصورة
      </span>
    </button>
    <div class="p-5 sm:p-6 flex flex-col gap-4">
      <div>
        <h3 class="font-display text-lg font-bold">${project.title}</h3>
        <p class="text-sm text-[var(--ink-soft)] leading-relaxed mt-2">${project.description}</p>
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
