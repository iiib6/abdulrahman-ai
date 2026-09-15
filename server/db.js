/* ============================================================
   PostgreSQL Database Adapter (Neon / Supabase / Standard PG)
   مع دعم التبديل التلقائي إلى JSON في حال عدم وجود DATABASE_URL
   ============================================================ */

const { Pool } = require("pg");

const DATABASE_URL = process.env.DATABASE_URL;

let pool = null;

if (DATABASE_URL) {
  pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: {
      rejectUnauthorized: false, // مطلوب في Neon و Render
    },
  });
}

async function initDb() {
  if (!pool) return false;
  try {
    const client = await pool.connect();
    try {
      // إنشاء جدول المشاريع
      await client.query(`
        CREATE TABLE IF NOT EXISTS projects (
          id VARCHAR(100) PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          tags JSONB NOT NULL DEFAULT '[]'::jsonb,
          image TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // إنشاء جدول نصوص الموقع
      await client.query(`
        CREATE TABLE IF NOT EXISTS site_content (
          id VARCHAR(50) PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      console.log("  [Database] متصل بنجاح مع PostgreSQL وتم التحقق من الجداول.");
      return true;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error("  [Database Error] فشل الاتصال بـ PostgreSQL:", err.message);
    return false;
  }
}

async function getDbProjects() {
  if (!pool) return null;
  try {
    const res = await pool.query("SELECT id, title, description, tags, image FROM projects ORDER BY created_at ASC");
    return res.rows;
  } catch (err) {
    console.error("  [Database Error] فشل جلب المشاريع من PG:", err.message);
    return null;
  }
}

async function saveDbProject(project) {
  if (!pool) return false;
  try {
    await pool.query(
      `INSERT INTO projects (id, title, description, tags, image)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO UPDATE 
       SET title = $2, description = $3, tags = $4, image = $5;`,
      [project.id, project.title, project.description, JSON.stringify(project.tags), project.image]
    );
    return true;
  } catch (err) {
    console.error("  [Database Error] فشل حفظ المشروع في PG:", err.message);
    return false;
  }
}

async function deleteDbProject(id) {
  if (!pool) return false;
  try {
    await pool.query("DELETE FROM projects WHERE id = $1", [id]);
    return true;
  } catch (err) {
    console.error("  [Database Error] فشل حذف المشروع من PG:", err.message);
    return false;
  }
}

async function getDbSiteContent() {
  if (!pool) return null;
  try {
    const res = await pool.query("SELECT data FROM site_content WHERE id = 'main'");
    if (res.rows.length > 0) return res.rows[0].data;
    return null;
  } catch (err) {
    console.error("  [Database Error] فشل جلب نصوص الموقع من PG:", err.message);
    return null;
  }
}

async function saveDbSiteContent(data) {
  if (!pool) return false;
  try {
    await pool.query(
      `INSERT INTO site_content (id, data, updated_at)
       VALUES ('main', $1, CURRENT_TIMESTAMP)
       ON CONFLICT (id) DO UPDATE 
       SET data = $1, updated_at = CURRENT_TIMESTAMP;`,
      [JSON.stringify(data)]
    );
    return true;
  } catch (err) {
    console.error("  [Database Error] فشل حفظ نصوص الموقع في PG:", err.message);
    return false;
  }
}

module.exports = {
  isPgEnabled: () => Boolean(pool),
  initDb,
  getDbProjects,
  saveDbProject,
  deleteDbProject,
  getDbSiteContent,
  saveDbSiteContent,
};
