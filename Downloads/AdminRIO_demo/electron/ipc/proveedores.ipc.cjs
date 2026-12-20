const { ipcMain, dialog } = require("electron");

const proveedores = require("../database/repositories/proveedores.repository.cjs");

const {
  guardarImagenProveedor,
  obtenerImagenProveedor,
  borrarImagenProveedor
} = require("../services/imagenes.service.cjs");

function normalizarTexto(valor) {
  return typeof valor === "string" ? valor.trim() || null : null;
}

function registrarProveedoresHandlers() {

  ipcMain.handle("proveedores:obtener", () => {
    return proveedores.obtenerTodos();
  });

  ipcMain.handle("proveedores:crear", (event, datos) => {
    if (!datos || typeof datos.nombre !== "string" || !datos.nombre.trim()) {
      throw new Error("El nombre del proveedor es obligatorio");
    }

    return proveedores.crear({
      nombre: datos.nombre.trim(),
      telefono: normalizarTexto(datos.telefono),
      direccion: normalizarTexto(datos.direccion),
      email: normalizarTexto(datos.email)
    });
  });

  ipcMain.handle("proveedores:actualizar", (event, datos) => {
    if (!datos || !Number.isInteger(datos.id) || datos.id <= 0) {
      throw new Error("ID de proveedor inválido");
    }

    if (typeof datos.nombre !== "string" || !datos.nombre.trim()) {
      throw new Error("El nombre del proveedor es obligatorio");
    }

    const resultado = proveedores.actualizar({
      id: datos.id,
      nombre: datos.nombre.trim(),
      telefono: normalizarTexto(datos.telefono),
      direccion: normalizarTexto(datos.direccion),
      email: normalizarTexto(datos.email)
    });

    if (resultado.changes === 0) {
      throw new Error("No existe un proveedor con ese ID");
    }

    return resultado;
  });

  ipcMain.handle("proveedores:eliminar", (event, id) => {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("ID de proveedor inválido");
    }

    const resultado = proveedores.eliminar(id);

    if (resultado.changes === 0) {
      throw new Error("No existe un proveedor con ese ID");
    }

    return resultado;
  });

  ipcMain.handle("proveedores:seleccionarImagen", async (event, id) => {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("ID de proveedor inválido");
    }

    const proveedor = proveedores.obtenerPorId(id);

    if (!proveedor) {
      throw new Error("Proveedor inexistente");
    }

    const seleccion = await dialog.showOpenDialog({
      title: "Seleccionar imagen del proveedor",
      properties: ["openFile"],
      filters: [
        {
          name: "Imágenes",
          extensions: ["png", "jpg", "jpeg", "webp"]
        }
      ]
    });

    if (seleccion.canceled || !seleccion.filePaths.length) {
      return { cancelado: true };
    }

    const nuevaRuta = guardarImagenProveedor(seleccion.filePaths[0]);

    try {
      const resultado = proveedores.actualizarImagen(id, nuevaRuta);

      if (resultado.changes === 0) {
        throw new Error("No se pudo actualizar el proveedor");
      }

      if (proveedor.logo_path) {
        borrarImagenProveedor(proveedor.logo_path);
      }

      return {
        cancelado: false,
        proveedor: proveedores.obtenerPorId(id)
      };

    } catch (error) {
      borrarImagenProveedor(nuevaRuta);
      throw error;
    }
  });

  ipcMain.handle("proveedores:obtenerImagen", (event, id) => {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("ID de proveedor inválido");
    }

    const proveedor = proveedores.obtenerPorId(id);

    if (!proveedor) {
      throw new Error("Proveedor inexistente");
    }

    return obtenerImagenProveedor(proveedor.logo_path);
  });
}

module.exports = { registrarProveedoresHandlers };
