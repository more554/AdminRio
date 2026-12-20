# Próximas etapas

Estas funciones fueron mencionadas como ideas del sistema, pero no forman parte de la versión integrada actual:

- Registro de facturas y comprobantes asociados a compras/proveedores.
- Módulo de ingresos extraordinarios separado de las ventas.
- Registro de inversiones y aportes de capital.
- Conciliación de cuentas corrientes de proveedores (pagado, adeudado y vencimientos).
- Reportes mensuales/anuales y exportación PDF/CSV.
- Integración con WhatsApp: requiere definir proveedor/API, número comercial y credenciales; no se simula como conexión activa.
- Sincronización multiusuario o entre dispositivos.
- Integración con facturación electrónica y servicios bancarios, sujeta a proveedor y credenciales.

La base actual deja separadas las capas para sumar esos módulos sin trasladar las consultas SQL al renderer.
