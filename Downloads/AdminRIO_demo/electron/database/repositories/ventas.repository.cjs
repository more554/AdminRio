const db = require('../connection.cjs');

function listar({ desde = '', hasta = '' } = {}) {
  return db.prepare(`SELECT v.*, e.nombre || ' ' || e.apellido AS empleado_nombre,
      (SELECT COUNT(*) FROM venta_detalles d WHERE d.venta_id = v.id) AS cantidad_lineas,
      p.metodo AS metodo_pago, p.recibido_centavos, p.vuelto_centavos
    FROM ventas v
    LEFT JOIN empleados e ON e.id=v.empleado_id
    LEFT JOIN venta_pagos p ON p.venta_id=v.id
    WHERE (@desde='' OR v.fecha>=@desde) AND (@hasta='' OR v.fecha<=@hasta)
    ORDER BY v.fecha DESC, v.id DESC`).all({ desde, hasta });
}

function crear(v) {
  return db.prepare('INSERT INTO ventas (fecha, importe, empleado_id, observaciones) VALUES (@fecha,@importe,@empleado_id,@observaciones)').run(v);
}

function crearCajaRapida(venta) {
  const insertarVenta = db.prepare(`INSERT INTO ventas (fecha, importe, empleado_id, observaciones)
    VALUES (@fecha, @importe, NULL, @observaciones)`);
  const insertarDetalle = db.prepare(`INSERT INTO venta_detalles
    (venta_id, descripcion, cantidad, precio_unitario_centavos, importe_centavos)
    VALUES (@venta_id, @descripcion, @cantidad, @precio_unitario_centavos, @importe_centavos)`);
  const insertarPago = db.prepare(`INSERT INTO venta_pagos
    (venta_id, metodo, recibido_centavos, vuelto_centavos)
    VALUES (@venta_id, 'efectivo', @recibido_centavos, @vuelto_centavos)`);

  const ejecutar = db.transaction(() => {
    const importe = venta.total_centavos / 100;
    const resultado = insertarVenta.run({
      fecha: venta.fecha,
      importe,
      observaciones: venta.observaciones || null
    });
    const ventaId = Number(resultado.lastInsertRowid);

    for (const item of venta.items) {
      insertarDetalle.run({
        venta_id: ventaId,
        descripcion: item.descripcion,
        cantidad: item.cantidad,
        precio_unitario_centavos: item.precio_unitario_centavos,
        importe_centavos: item.importe_centavos
      });
    }

    insertarPago.run({
      venta_id: ventaId,
      recibido_centavos: venta.recibido_centavos,
      vuelto_centavos: venta.recibido_centavos - venta.total_centavos
    });

    return { id: ventaId, importe, vuelto_centavos: venta.recibido_centavos - venta.total_centavos };
  });

  return ejecutar();
}

function obtenerDetalle(id) {
  const venta = db.prepare(`SELECT v.*, p.metodo AS metodo_pago, p.recibido_centavos, p.vuelto_centavos
    FROM ventas v LEFT JOIN venta_pagos p ON p.venta_id = v.id WHERE v.id = ?`).get(id);
  if (!venta) return null;
  venta.detalles = db.prepare('SELECT * FROM venta_detalles WHERE venta_id = ? ORDER BY id').all(id);
  return venta;
}

function resumenDia(fecha) {
  return db.prepare('SELECT COUNT(*) AS cantidad, COALESCE(SUM(importe),0) AS total FROM ventas WHERE fecha=?').get(fecha);
}

module.exports = { listar, crear, crearCajaRapida, obtenerDetalle, resumenDia };
