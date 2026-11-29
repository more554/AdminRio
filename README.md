# Gestión del local — demo Electron

## Instalar dependencias
```bash
npm install
```

## Ejecutar
```bash
npm start
```

## Qué incluye
- Ventana Electron (`main.cjs`).
- API limitada mediante `preload.cjs`.
- Interfaz HTML, CSS y JavaScript.
- Formulario para registrar gastos.
- IPC con `ipcRenderer.invoke()` e `ipcMain.handle()`.
- Persistencia en `gastos.json` dentro de la carpeta `userData` de Electron.

no incluye  sqllite copias de seguridad ni sincronizacio
