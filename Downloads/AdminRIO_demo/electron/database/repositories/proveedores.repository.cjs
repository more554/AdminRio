const db = require("../connection.cjs");

function obtenerTodos() {
  return db.prepare(`
    SELECT * FROM proveedores
    ORDER BY nombre ASC
  `).all();
}

function obtenerPorId(id) {
  return db.prepare(`
    SELECT * FROM proveedores
    WHERE id = ?
  `).get(id);
}

function crear(proveedor) {
  return db.prepare(`
    INSERT INTO proveedores (nombre, telefono, direccion, email)
    VALUES (?, ?, ?, ?)
  `).run(
    proveedor.nombre,
    proveedor.telefono,
    proveedor.direccion,
    proveedor.email
  );
}

function actualizar(proveedor) {
  return db.prepare(`
    UPDATE proveedores
    SET nombre = ?, telefono = ?, direccion = ?, email = ?
    WHERE id = ?
  `).run(
    proveedor.nombre,
    proveedor.telefono,
    proveedor.direccion,
    proveedor.email,
    proveedor.id
  );
}

function actualizarImagen(id, logoPath) {
  return db.prepare(`
    UPDATE proveedores
    SET logo_path = ?
    WHERE id = ?
  `).run(logoPath, id);
}

function eliminar(id) {
  return db.prepare(`
    DELETE FROM proveedores
    WHERE id = ?
  `).run(id);
}

module.exports = {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  actualizarImagen,
  eliminar
};
