const db = require("../connection.cjs");

function obtenerPorProveedor(proveedorId) {
    return db.prepare(`
        SELECT *
        FROM pedidos_proveedores
        WHERE proveedor_id = ?
        ORDER BY fecha DESC, id DESC
    `).all(proveedorId);
}

function obtenerResumenPorProveedor(proveedorId) {
    return db.prepare(`
        SELECT
            COUNT(*) AS cantidad_pedidos,
            SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) AS pendientes,
            SUM(CASE WHEN estado = 'recibido' THEN 1 ELSE 0 END) AS recibidos,
            SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) AS cancelados,
            COALESCE(SUM(
                CASE WHEN estado = 'recibido' THEN importe ELSE 0 END
            ), 0) AS total_comprado,
            MAX(CASE WHEN estado != 'cancelado' THEN fecha END) AS ultimo_pedido
        FROM pedidos_proveedores
        WHERE proveedor_id = ?
    `).get(proveedorId);
}

function crear(pedido) {
    return db.prepare(`
        INSERT INTO pedidos_proveedores
            (proveedor_id, descripcion, fecha, importe, estado)
        VALUES (?, ?, ?, ?, ?)
    `).run(
        pedido.proveedor_id,
        pedido.descripcion,
        pedido.fecha,
        pedido.importe,
        pedido.estado
    );
}

function actualizarEstado(id, estado) {
    return db.prepare(`
        UPDATE pedidos_proveedores
        SET estado = ?
        WHERE id = ?
    `).run(estado, id);
}

function eliminar(id) {
    return db.prepare(`
        DELETE FROM pedidos_proveedores
        WHERE id = ?
    `).run(id);
}

module.exports = {
    obtenerPorProveedor,
    obtenerResumenPorProveedor,
    crear,
    actualizarEstado,
    eliminar
};
