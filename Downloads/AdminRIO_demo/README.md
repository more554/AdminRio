# AdminRIO

Sistema local de gestión comercial desarrollado con Electron y SQLite.

## Requisitos
- Node.js y npm.
- Dependencias del proyecto instaladas con `npm install`.

## Ejecutar
```bash
npm install
npm start
```

## Verificar sintaxis
```bash
npm run check
```

## Caja rápida
La sección **Cobrar** permite cargar importes manualmente sin seleccionar productos del catálogo ni modificar el inventario. Cada línea puede tener una descripción opcional, cantidad y precio unitario. El sistema calcula el total, recibe efectivo, calcula el vuelto y almacena la venta, sus líneas y el pago en SQLite.

Atajos: `F2` abre el cobro y `F4` inicia una nueva venta.

La migración `006_ventas_caja_rapida.sql` se aplica automáticamente al iniciar la aplicación. Antes de reemplazar archivos de una instalación existente, realizá una copia de seguridad de la base de datos.
