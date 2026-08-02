/* ============================================================
   عبود | Portfolio — Server (Node.js + Express)
   تشغيل: npm start  →  http://localhost:3000
   لوحة التحكم: http://localhost:3000/admin.html
   الباسورد: غيّره من المتغير ADMIN_PASSCODE أو من الافتراضي
   ============================================================ */

const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const multer = require("multer");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "projects.json");
const SITE_FILE = path.join(DATA_DIR, "site.json");
const IMG_DIR = path.join(ROOT, "assets", "img");

const PORT = process.env.PORT || 3000;
const PASSCODE = process.env.ADMIN_PASSCODE || "aabbddaA1";

const DEFAULT_SITE = require("./siteDefaults");

const app = express();
app.use(express.json());
app.use(express.static(ROOT));

/* ---------- Data ---------- */

const DEFAULT_PROJECTS = [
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

function loadProjects() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_PROJECTS, null, 2), "utf-8");
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch {
    return [];
  }
}

function saveProjects(projects) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(projects, null, 2), "utf-8");
}

let projects = loadProjects();

/* ---------- نصوص الموقع ---------- */

function cloneSite(defaults) {
  return JSON.parse(JSON.stringify(defaults));
}

function loadSite() {
  if (!fs.existsSync(SITE_FILE)) return cloneSite(DEFAULT_SITE);
  try {
    const data = JSON.parse(fs.readFileSync(SITE_FILE, "utf-8"));
    return { ...cloneSite(DEFAULT_SITE), ...data };
  } catch {
    return cloneSite(DEFAULT_SITE);
  }
}

function saveSite(content) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SITE_FILE, JSON.stringify(content, null, 2), "utf-8");
}

let siteContent = loadSite();

/* ---------- Auth (باسورد بسيط + توكن مؤقت) ---------- */

const sessions = new Map();
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function issueToken() {
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, Date.now() + TOKEN_TTL_MS);
  return token;
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const expires = sessions.get(token);
  if (!expires || expires < Date.now()) {
    return res.status(401).json({ error: "ما مأذون — سجل دخول أول شي" });
  }
  next();
}

/* ---------- رفع الصور ---------- */

const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".avif", ".bmp"];

const upload = multer({
  storage: multer.diskStorage({
    destination: IMG_DIR,
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `upload-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`);
    },
  }),
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new Error("الملف المرفوع ما هوة صورة"));
  },
});

function cleanTags(raw) {
  if (Array.isArray(raw)) return raw.map((t) => String(t).trim()).filter(Boolean).slice(0, 10);
  return String(raw || "")
    .split(/[,،]/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 10);
}

/* ---------- API ---------- */

app.get("/api/projects", (req, res) => {
  res.json(projects);
});

/* ---------- نصوص الموقع ---------- */

app.get("/api/site", (req, res) => {
  res.json(siteContent);
});

app.put("/api/site", requireAuth, (req, res) => {
  try {
    const body = req.body || {};
    const merged = cloneSite(DEFAULT_SITE);

    Object.keys(DEFAULT_SITE).forEach((key) => {
      if (key === "typingWords" || key === "tools") {
        merged[key] = Array.isArray(body[key]) ? body[key].map(String).filter(Boolean) : siteContent[key];
      } else if (key === "stats") {
        merged[key] = Array.isArray(body[key])
          ? body[key]
              .map((s) => ({ value: String(s.value || ""), label: String(s.label || "") }))
              .filter((s) => s.value && s.label)
          : siteContent[key];
      } else if (key === "skills") {
        merged[key] = Array.isArray(body[key])
          ? body[key]
              .map((s) => ({ name: String(s.name || ""), sub: String(s.sub || ""), value: Number(s.value) || 0 }))
              .filter((s) => s.name)
          : siteContent[key];
      } else if (key === "contactEmail") {
        merged[key] = String(body[key] || "").trim() || siteContent[key];
      } else {
        merged[key] = body[key] !== undefined && body[key] !== null ? String(body[key]) : siteContent[key];
      }
    });

    siteContent = merged;
    saveSite(siteContent);
    res.json(siteContent);
  } catch (err) {
    res.status(500).json({ error: "صار خطأ بحفظ النصوص" });
  }
});

app.post("/api/site/reset", requireAuth, (req, res) => {
  siteContent = cloneSite(DEFAULT_SITE);
  saveSite(siteContent);
  res.json(siteContent);
});

app.post("/api/login", (req, res) => {
  if (req.body && req.body.passcode === PASSCODE) {
    res.json({ token: issueToken() });
  } else {
    res.status(401).json({ error: "الباسورد غلط" });
  }
});

app.post("/api/projects", requireAuth, upload.single("image"), (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();

    if (!title || !description) {
      return res.status(400).json({ error: "العنوان والوصف مطلوبين" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "صورة المشروع مطلوبة" });
    }

    const project = {
      id: crypto.randomUUID(),
      title,
      description,
      tags: cleanTags(req.body.tags),
      image: `assets/img/${req.file.filename}`,
    };

    projects.push(project);
    saveProjects(projects);
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: "صار خطأ بالحفظ" });
  }
});

app.put("/api/projects/:id", requireAuth, upload.single("image"), (req, res) => {
  try {
    const index = projects.findIndex((p) => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "المشروع ما موجود" });

    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();
    if (!title || !description) {
      return res.status(400).json({ error: "العنوان والوصف مطلوبين" });
    }

    const project = { ...projects[index] };
    project.title = title;
    project.description = description;
    project.tags = cleanTags(req.body.tags);

    if (req.file) {
      project.image = `assets/img/${req.file.filename}`;
      deleteImageFile(projects[index].image);
    }

    projects[index] = project;
    saveProjects(projects);
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: "صار خطأ بالتحديث" });
  }
});

app.delete("/api/projects/:id", requireAuth, (req, res) => {
  const index = projects.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "المشروع ما موجود" });

  const [removed] = projects.splice(index, 1);
  saveProjects(projects);
  deleteImageFile(removed.image);
  res.json({ ok: true });
});

function deleteImageFile(imagePath) {
  if (!imagePath || !imagePath.startsWith("assets/img/")) return;
  const filePath = path.join(ROOT, imagePath);
  if (fs.existsSync(filePath) && path.basename(filePath).startsWith("upload-")) {
    fs.unlink(filePath, () => {});
  }
}

/* ---------- تشغيل ---------- */

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "الصورة أكبر من 6 ميغا" });
  }
  if (err && err.message) return res.status(400).json({ error: err.message });
  res.status(500).json({ error: "خطأ بالسيرفر" });
});

app.listen(PORT, () => {
  console.log("==========================================");
  console.log("  عبود | Portfolio");
  console.log("  الموقع:        http://localhost:" + PORT);
  console.log("  لوحة التحكم:   http://localhost:" + PORT + "/orthodontics.html");
  console.log("==========================================");
});
