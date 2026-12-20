const db = require("./connection.cjs");
const fs = require("fs");
const path = require("path");

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      version TEXT NOT NULL UNIQUE,
      ejecutada_en TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const migrationsPath = path.join(__dirname, "migrations");

  const archivos = fs.readdirSync(migrationsPath)
    .filter(archivo => /^\d+.*\.sql$/.test(archivo))
    .sort();

  for (const archivo of archivos) {
    const version = archivo;

    const migracionAplicada = db.prepare(`
      SELECT version
      FROM schema_migrations
      WHERE version = ?
    `).get(version);

    if (migracionAplicada) {
      continue;
    }

    const rutaMigracion = path.join(migrationsPath, archivo);
    const sql = fs.readFileSync(rutaMigracion, "utf8");

    const ejecutarMigracion = db.transaction(() => {
      db.exec(sql);

      db.prepare(`
        INSERT INTO schema_migrations (version)
        VALUES (?)
      `).run(version);
    });

    ejecutarMigracion();

    console.log(`Migración aplicada: ${version}`);
  }

  console.log("Base de datos inicializada correctamente");
}

module.exports = { initializeDatabase };
