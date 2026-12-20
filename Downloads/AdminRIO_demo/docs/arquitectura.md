# Arquitectura

La aplicación mantiene una separación por capas:

1. `src/index.html`, `style.css` y `src/renderer.js`: interfaz y eventos.
2. `electron/preload.cjs`: API explícita expuesta al proceso de interfaz.
3. `electron/ipc/`: validación de los datos recibidos y coordinación de operaciones.
4. `electron/database/repositories/`: consultas y escrituras SQLite.
5. `electron/database/migrations/`: cambios incrementales del esquema.

El renderer no accede directamente a Node.js ni a SQLite. La ventana usa `contextIsolation: true` y `nodeIntegration: false`.
