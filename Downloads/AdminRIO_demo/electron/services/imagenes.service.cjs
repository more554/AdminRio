const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { app } = require("electron");

const formatos = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

const carpetaImagenes = path.join(
  app.getPath("userData"),
  "uploads",
  "proveedores"
);

function validarImagen(origen) {
  const extension = path.extname(origen).toLowerCase();

  if (!formatos[extension]) {
    throw new Error("Formato no permitido");
  }

  if (!fs.existsSync(origen)) {
    throw new Error("El archivo no existe");
  }

  const informacion = fs.statSync(origen);

  if (!informacion.isFile() || informacion.size > 5 * 1024 * 1024) {
    throw new Error("La imagen supera el límite de 5 MB");
  }

  const buffer = fs.readFileSync(origen);
  let formatoValido = false;

  if (extension === ".png") {
    formatoValido = buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );
  }

  if (extension === ".jpg" || extension === ".jpeg") {
    formatoValido =
      buffer[0] === 0xFF &&
      buffer[1] === 0xD8 &&
      buffer[2] === 0xFF;
  }

  if (extension === ".webp") {
    formatoValido =
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP";
  }

  if (!formatoValido) {
    throw new Error("El archivo no contiene una imagen válida");
  }

  return {
    extension,
    mime: formatos[extension]
  };
}

function guardarImagenProveedor(origen) {
  const { extension } = validarImagen(origen);

  fs.mkdirSync(carpetaImagenes, { recursive: true });

  const nombre = `${crypto.randomUUID()}${extension}`;
  const destino = path.join(carpetaImagenes, nombre);

  fs.copyFileSync(origen, destino);

  return path.join("uploads", "proveedores", nombre);
}

function obtenerRutaSegura(rutaRelativa) {
  if (typeof rutaRelativa !== "string") {
    return null;
  }

  const carpetaBase = path.resolve(carpetaImagenes);
  const destino = path.resolve(app.getPath("userData"), rutaRelativa);
  const relativa = path.relative(carpetaBase, destino);

  if (
    relativa.startsWith("..") ||
    path.isAbsolute(relativa) ||
    relativa === ""
  ) {
    return null;
  }

  return destino;
}

function obtenerImagenProveedor(rutaRelativa) {
  const ruta = obtenerRutaSegura(rutaRelativa);

  if (!ruta || !fs.existsSync(ruta)) {
    return null;
  }

  const extension = path.extname(ruta).toLowerCase();
  const mime = formatos[extension];

  if (!mime) {
    return null;
  }

  const contenido = fs.readFileSync(ruta);

  return `data:${mime};base64,${contenido.toString("base64")}`;
}

function borrarImagenProveedor(rutaRelativa) {
  const ruta = obtenerRutaSegura(rutaRelativa);

  if (ruta && fs.existsSync(ruta)) {
    fs.unlinkSync(ruta);
  }
}

module.exports = {
  guardarImagenProveedor,
  obtenerImagenProveedor,
  borrarImagenProveedor
};
