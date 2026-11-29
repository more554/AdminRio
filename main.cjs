const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');

const archivoGastos = () => path.join(app.getPath('userData'), 'gastos.json');

async function leerGastos() {
    try {
        const contenido = await fs.readFile(archivoGastos(), 'utf8');
        const datos = JSON.parse(contenido);
        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

async function escribirGastos(gastos) {
    await fs.mkdir(path.dirname(archivoGastos()), { recursive: true });
    await fs.writeFile(archivoGastos(), JSON.stringify(gastos, null, 2), 'utf8');
}

function crearVentana() {
    const ventana = new BrowserWindow({
        width: 1100,
        height: 760,
        minWidth: 720,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    ventana.loadFile(path.join(__dirname, 'index.html'));
}

ipcMain.handle('gastos:listar', async () => {
    try {
        return { ok: true, gastos: await leerGastos() };
    } catch (error) {
        console.error(error);
        return { ok: false, mensaje: 'No se pudieron cargar los gastos.' };
    }
});

ipcMain.handle('gastos:guardar', async (event, datos) => {
    if (!datos || typeof datos !== 'object') {
        return { ok: false, mensaje: 'Datos inválidos.' };
    }

    const descripcion = String(datos.descripcion || '').trim();
    const categoria = String(datos.categoria || '').trim();
    const monto = Number(datos.monto);

    if (!descripcion || !categoria || !Number.isFinite(monto) || monto <= 0) {
        return { ok: false, mensaje: 'Completá todos los campos con un monto mayor que cero.' };
    }

    try {
        const gastos = await leerGastos();
        const nuevoGasto = {
            id: Date.now(),
            descripcion,
            categoria,
            monto,
            fecha: new Date().toISOString()
        };

        gastos.push(nuevoGasto);
        await escribirGastos(gastos);
        return { ok: true, gasto: nuevoGasto };
    } catch (error) {
        console.error(error);
        return { ok: false, mensaje: 'Ocurrió un error al guardar el gasto.' };
    }
});

app.whenReady().then(() => {
    crearVentana();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) crearVentana();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
