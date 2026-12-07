/* ============================================================
   عبود | Portfolio — Server (Node.js + Express)
   تشغيل: npm start  →  http://localhost:3000
   لوحة التحكم: http://localhost:3000/admin.html
   الباسورد: يُضبط حصراً من متغير البيئة ADMIN_PASSCODE (لا توجد قيمة افتراضية بالكود)
   ============================================================ */

require("dotenv").config();

const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const multer = require("multer");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "projects.json");
const SITE_FILE = path.join(DATA_DIR, "site.json");
const IMG_DIR = path.join(ROOT, "assets", "img");

const PORT = process.env.PORT || 3000;
const PASSCODE = process.env.ADMIN_PASSCODE || crypto.randomBytes(8).toString("hex");
const PASSCODE_IS_TEMP = !process.env.ADMIN_PASSCODE;

const DEFAULT_SITE = require("./siteDefaults");

const app = express();

// إعداد ترويسات الأمان Helmet + سياسة CSP مضبوطة على مصادر الموقع الفعلية
// scriptSrc تتضمن unsafe-inline لأن المتجر ولوحة التحكم يولّدان أزراراً بمعالجات onclick داخل القوالب
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        scriptSrcAttr: ["'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.jsdelivr.net"],
        fontSrc: ["'self'", "data:", "https://fonts.gstatic.com", "https://cdn.jsdelivr.net"],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'self'"],
        workerSrc: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// تقييد محاولات تسجيل الدخول (حماية قوية ضد التخمين Brute-Force)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 5, // 5 محاولات فقط لكل IP
  message: { error: "محاولات كثيرة خاطئة — يرجى الانتظار 15 دقيقة ثم المحاولة مجدداً" },
  standardHeaders: true,
  legacyHeaders: false,
});

// تقييد عام للطلبات لحماية السيرفر من هجمات DoS
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300, // 300 طلب لكل 15 دقيقة للـ IP
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", generalLimiter);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(ROOT));

/* ---------- Data ---------- */

const DEFAULT_PROJECTS = [
  {
    id: "19d99678-7eff-4914-89cd-bf793d5e2b60",
    title: "جاوبني",
    description: "نظام متكامل مصمم لأتمتة خدمة العملاء والرد على الاستفسارات بشكل فوري وذكي. يتضمن النظام ربط الـ Webhooks وإدارة الـ Prompts المخصصة لتحديد هبيّة الذكاء الاصطناعي وطريقة رده على الزبائن، مع واجهة مستخدم حديثة ومظلمة (Dark Theme) تتيح للمستخدمين ضبط الإعدادات ومتابعة سير العمل بسهولة.",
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

const db = require("./db");

let projects = loadProjects();

async function syncFromDb() {
  if (db.isPgEnabled()) {
    const isReady = await db.initDb();
    if (isReady) {
      const dbProjects = await db.getDbProjects();
      if (Array.isArray(dbProjects) && dbProjects.length > 0) {
        projects = dbProjects;
      } else {
        // أول مرة تتصل بالقاعدة: نرفع المشاريع الحالية لقاعدة البيانات تلقائياً
        for (const p of projects) {
          await db.saveDbProject(p);
        }
      }

      const dbSite = await db.getDbSiteContent();
      if (dbSite) {
        siteContent = dbSite;
      } else {
        await db.saveDbSiteContent(siteContent);
      }
    }
  }
}
syncFromDb();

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

function saveProjects(projectsList) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(projectsList, null, 2), "utf-8");
}

async function persistProject(project) {
  saveProjects(projects);
  if (db.isPgEnabled()) {
    await db.saveDbProject(project);
  }
}

async function persistDeleteProject(id) {
  saveProjects(projects);
  if (db.isPgEnabled()) {
    await db.deleteDbProject(id);
  }
}

async function persistSite(content) {
  saveSite(content);
  if (db.isPgEnabled()) {
    await db.saveDbSiteContent(content);
  }
}

let siteContent = loadSite();

/* ---------- Auth (توكن مشفّر وموقّع HMAC يبقى شغال حتى بعد إعادة تشغيل السيرفر) ---------- */

const AUTH_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const sessions = new Map();
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // صلاحية أسبوع كامل

// تنظيف دوري للجلسات المنتهية كل ساعة لمنع تراكمها في الذاكرة
setInterval(() => {
  const now = Date.now();
  for (const [token, expires] of sessions.entries()) {
    if (expires < now) sessions.delete(token);
  }
}, 60 * 60 * 1000);

function issueToken() {
  const payload = {
    exp: Date.now() + TOKEN_TTL_MS,
    created: Date.now(),
    nonce: crypto.randomBytes(8).toString("hex"),
  };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", AUTH_SECRET).update(data).digest("base64url");
  const token = `${data}.${sig}`;
  sessions.set(token, payload.exp);
  return token;
}

function verifyAuthToken(token) {
  if (!token || typeof token !== "string") return false;
  // التحقق من التوكن الموقّع بـ HMAC (يعمل حتى بعد ريستارت السيرفر)
  const parts = token.split(".");
  if (parts.length === 2) {
    const [data, sig] = parts;
    try {
      const expectedSig = crypto.createHmac("sha256", AUTH_SECRET).update(data).digest("base64url");
      const sigBuf = Buffer.from(sig);
      const expBuf = Buffer.from(expectedSig);
      if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
        const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf-8"));
        if (payload.exp && payload.exp >= Date.now()) {
          return true;
        }
      }
    } catch {
      // إذا فشل فك الترميز يتم التحقق من الماب
    }
  }
  // التوافق مع التوكنات المخزنة في الذاكرة
  const expires = sessions.get(token);
  if (expires && expires >= Date.now()) return true;
  return false;
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!verifyAuthToken(token)) {
    return res.status(401).json({ error: "ما مأذون — سجل دخول أول شي" });
  }
  next();
}

/* ---------- رفع الصور ---------- */

const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".avif"];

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
    const ext = path.extname(file.originalname).toLowerCase();
    if (IMAGE_EXTS.includes(ext) && file.mimetype.startsWith("image/")) {
      return cb(null, true);
    }
    cb(new Error("الملف المرفوع يجب أن يكون صورة بصيغة صالحة (PNG, JPG, WEBP, GIF, SVG)"));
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

app.put("/api/site", requireAuth, async (req, res) => {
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
    await persistSite(siteContent);
    res.json(siteContent);
  } catch (err) {
    res.status(500).json({ error: "صار خطأ بحفظ النصوص" });
  }
});

app.post("/api/site/reset", requireAuth, async (req, res) => {
  siteContent = cloneSite(DEFAULT_SITE);
  await persistSite(siteContent);
  res.json(siteContent);
});

app.post("/api/login", loginLimiter, (req, res) => {
  if (req.body && req.body.passcode === PASSCODE) {
    res.json({ token: issueToken() });
  } else {
    res.status(401).json({ error: "الباسورد غلط" });
  }
});

app.get("/api/auth/verify", requireAuth, (req, res) => {
  res.json({ ok: true });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: Date.now() });
});

function getUploadedImageUrl(file) {
  if (!file) return null;
  // في بيئة الاستضافة السحابية (Render) السيرفر يحذف الملفات المحلية عند كل Build/Deploy
  // لذلك نحفظ الصورة مباشرة داخل قاعدة البيانات PostgreSQL لتبقى للأبد ولا تضيع
  if (db.isPgEnabled() && file.path && fs.existsSync(file.path)) {
    try {
      const mime = file.mimetype || "image/jpeg";
      const base64 = fs.readFileSync(file.path).toString("base64");
      return `data:${mime};base64,${base64}`;
    } catch {
      // fallback
    }
  }
  return `assets/img/${file.filename}`;
}

app.post("/api/projects", requireAuth, upload.single("image"), async (req, res) => {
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
      image: getUploadedImageUrl(req.file),
    };

    projects.push(project);
    await persistProject(project);
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: "صار خطأ بالحفظ" });
  }
});

app.put("/api/projects/:id", requireAuth, upload.single("image"), async (req, res) => {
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
      const oldImage = projects[index].image;
      project.image = getUploadedImageUrl(req.file);
      deleteImageFile(oldImage);
    }

    projects[index] = project;
    await persistProject(project);
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: "صار خطأ بالتحديث" });
  }
});

app.delete("/api/projects/:id", requireAuth, async (req, res) => {
  const index = projects.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "المشروع ما موجود" });

  const [removed] = projects.splice(index, 1);
  await persistDeleteProject(removed.id);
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
  console.log("  عبد الرحمن | Portfolio");
  console.log("  الموقع:        http://localhost:" + PORT);
  console.log("  لوحة التحكم:   http://localhost:" + PORT + "/orthodontics.html");
  if (PASSCODE_IS_TEMP) {
    console.log("  تنبيه: ADMIN_PASSCODE غير مضبوط بالبيئة — باسورد مؤقت لهذه الجلسة فقط: " + PASSCODE);
  }
  console.log("==========================================");
});
