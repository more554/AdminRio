const { app, BrowserWindow } = require("electron");
const path = require("path");

const { initializeDatabase } = require("./database/init.cjs");
const { registerSystemHandlers } = require("./ipc/system.ipc.cjs");

const {registrarGastosHandlers } = require("./ipc/gastos.ipc.cjs");

const { registrarPedidosHandlers } = require("./ipc/pedidos.ipc.cjs");

const { registrarProveedoresHandlers } = require("./ipc/proveedores.ipc.cjs");
const { registrarEmpleadosHandlers } = require("./ipc/empleados.ipc.cjs");
const { registrarVentasHandlers } = require("./ipc/ventas.ipc.cjs");
const { registrarSueldosHandlers } = require("./ipc/sueldos.ipc.cjs");
const { registrarProductosHandlers } = require("./ipc/productos.ipc.cjs");
const { registrarEstadisticasHandlers } = require("./ipc/estadisticas.ipc.cjs");
const { registrarBackupHandlers } = require("./ipc/backup.ipc.cjs");

let mainWindow;

function createWindow() {

    mainWindow = new BrowserWindow({
        width: 1360,
        height: 900,
        minWidth: 760,
        minHeight: 600,

        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.loadFile(
        path.join(__dirname, "../src/index.html")
    );

}

app.whenReady().then(() => {

    initializeDatabase();

    registerSystemHandlers();
     registrarProveedoresHandlers();
     registrarPedidosHandlers();
     registrarGastosHandlers();
     registrarEmpleadosHandlers();
     registrarVentasHandlers();
     registrarSueldosHandlers();
     registrarProductosHandlers();
     registrarEstadisticasHandlers();
     registrarBackupHandlers();
     
     
    createWindow();

    app.on("activate", () => {

        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }

    });

});

app.on("window-all-closed", () => {

    if (process.platform !== "darwin") {
        app.quit();
    }

});
