const { ipcMain } = require("electron");
const db = require("../database/connection.cjs");

function registerSystemHandlers() {

    ipcMain.handle("system:status", () => {

        const tablas = db.prepare(`
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
        `).all();

        return {
            electron: true,
            database: true,
            tablas: tablas.map(tabla => tabla.name)
        };

    });

}

module.exports = { registerSystemHandlers };
