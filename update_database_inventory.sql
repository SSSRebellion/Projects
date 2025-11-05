-- ============================================
-- ACTUALIZACIÓN DE BASE DE DATOS
-- AGREGAR TABLAS DE INVENTARIO MEJORADO
-- ============================================

USE colombiarepa_db;

-- Tabla de Lotes de Inventario
CREATE TABLE IF NOT EXISTS inventory_lots (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    producto_id BIGINT NOT NULL,
    numero_lote VARCHAR(100) NOT NULL UNIQUE,
    cantidad INT NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    fecha_ingreso DATE NOT NULL DEFAULT (CURRENT_DATE),
    notas TEXT,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de Movimientos de Inventario
CREATE TABLE IF NOT EXISTS inventory_movements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    producto_id BIGINT NOT NULL,
    lote_id BIGINT,
    usuario_id BIGINT,
    tipo VARCHAR(20) NOT NULL,
    cantidad INT NOT NULL,
    stock_anterior INT,
    stock_nuevo INT,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    motivo TEXT,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    FOREIGN KEY (lote_id) REFERENCES inventory_lots(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Índices para mejor rendimiento
CREATE INDEX idx_lotes_producto ON inventory_lots(producto_id);
CREATE INDEX idx_lotes_vencimiento ON inventory_lots(fecha_vencimiento);
CREATE INDEX idx_movimientos_producto ON inventory_movements(producto_id);
CREATE INDEX idx_movimientos_fecha ON inventory_movements(fecha);
CREATE INDEX idx_movimientos_lote ON inventory_movements(lote_id);



