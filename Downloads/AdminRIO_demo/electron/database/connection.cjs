const Database = require("better-sqlite3");
const { app } = require("electron");
const path = require("path");

const databasePath = path.join(
    app.getPath("userData"),
    "gestion-local.db"
);

const db = new Database(databasePath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

module.exports = db;
