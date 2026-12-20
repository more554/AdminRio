CREATE TABLE IF NOT EXISTS gastos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    proveedor_id INTEGER,
    descripcion TEXT NOT NULL,
    categoria TEXT NOT NULL,
    monto REAL NOT NULL CHECK (monto > 0),
    fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    creado_en TEXT DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (proveedor_id)
        REFERENCES proveedores(id)
        ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_gastos_proveedor
ON gastos(proveedor_id);

CREATE INDEX IF NOT EXISTS idx_gastos_fecha
ON gastos(fecha);
