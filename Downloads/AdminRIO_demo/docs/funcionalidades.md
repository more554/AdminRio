# Funcionalidades de la versión integrada

- Resumen diario: ventas, gastos, balance y movimientos.
- Gastos: alta, consulta por período, asociación opcional con proveedor y empleado e importación CSV.
- Ventas: varios registros por día, historial y empleado responsable.
- Proveedores: alta, edición, eliminación, búsqueda, imagen, pedidos y estados de pedido.
- Empleados: alta, edición, búsqueda, contacto, fecha de ingreso, puesto y estado.
- Sueldos: registro por empleado y período, estado pendiente/pagado e historial.
- Productos: catálogo, precios, stock, stock mínimo y movimientos de entrada/salida/ajuste.
- Estadísticas diarias: ventas, gastos y balance.
- Copia de seguridad SQLite.

## Caja rápida
- Permite ingresar importes manualmente sin seleccionar productos del inventario.
- Cada importe se conserva como una línea de la venta con descripción opcional, cantidad y precio unitario.
- Calcula el total en centavos para evitar errores de redondeo.
- El cobro en efectivo calcula el vuelto y bloquea la confirmación si el dinero recibido es insuficiente.
- Al confirmar, registra la venta, sus líneas y el pago en una transacción SQLite.
- No modifica el stock de productos.
