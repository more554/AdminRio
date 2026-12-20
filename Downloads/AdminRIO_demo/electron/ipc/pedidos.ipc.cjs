const { ipcMain } = require("electron");

const pedidos = require("../database/repositories/pedidos.repository.cjs");
const proveedores = require("../database/repositories/proveedores.repository.cjs");

const estadosValidos = ["pendiente", "recibido", "cancelado"];

function registrarPedidosHandlers() {
    ipcMain.handle("pedidos:obtener", (event, proveedorId) => {
        if (!Number.isInteger(proveedorId) || proveedorId <= 0) {
            throw new Error("ID de proveedor inválido");
        }

        return pedidos.obtenerPorProveedor(proveedorId);
    });

    ipcMain.handle("pedidos:resumen", (event, proveedorId) => {
        if (!Number.isInteger(proveedorId) || proveedorId <= 0) {
            throw new Error("ID de proveedor inválido");
        }

        return pedidos.obtenerResumenPorProveedor(proveedorId);
    });

    ipcMain.handle("pedidos:crear", (event, datos) => {
        if (!datos || !Number.isInteger(datos.proveedor_id)) {
            throw new Error("Proveedor inválido");
        }

        if (!proveedores.obtenerPorId(datos.proveedor_id)) {
            throw new Error("El proveedor no existe");
        }

        if (typeof datos.descripcion !== "string" || !datos.descripcion.trim()) {
            throw new Error("La descripción es obligatoria");
        }

        if (!Number.isFinite(datos.importe) || datos.importe < 0) {
            throw new Error("El importe no es válido");
        }

        if (!estadosValidos.includes(datos.estado)) {
            throw new Error("Estado de pedido inválido");
        }

        if (typeof datos.fecha !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha)) {
            throw new Error("La fecha no es válida");
        }

        return pedidos.crear({
            proveedor_id: datos.proveedor_id,
            descripcion: datos.descripcion.trim(),
            fecha: datos.fecha,
            importe: datos.importe,
            estado: datos.estado
        });
    });

    ipcMain.handle("pedidos:actualizarEstado", (event, datos) => {
        if (!datos || !Number.isInteger(datos.id) || datos.id <= 0) {
            throw new Error("ID de pedido inválido");
        }

        if (!estadosValidos.includes(datos.estado)) {
            throw new Error("Estado de pedido inválido");
        }

        const resultado = pedidos.actualizarEstado(datos.id, datos.estado);

        if (resultado.changes === 0) {
            throw new Error("No se encontró el pedido");
        }

        return resultado;
    });

    ipcMain.handle("pedidos:eliminar", (event, id) => {
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error("ID de pedido inválido");
        }

        const resultado = pedidos.eliminar(id);

        if (resultado.changes === 0) {
            throw new Error("No se encontró el pedido");
        }

        return resultado;
    });
}

module.exports = { registrarPedidosHandlers };
