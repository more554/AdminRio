CREATE TABLE IF NOT EXISTS pedidos_proveedores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    proveedor_id INTEGER NOT NULL,
    descripcion TEXT NOT NULL,
    fecha TEXT NOT NULL DEFAULT (date('now')),
    importe REAL NOT NULL CHECK (importe >= 0),
    estado TEXT NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'recibido', 'cancelado')),
    creado_en TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (proveedor_id)
        REFERENCES proveedores(id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_pedidos_proveedor
ON pedidos_proveedores(proveedor_id);
