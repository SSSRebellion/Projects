-- Script para actualizar la columna descripcion en la tabla productos
-- Ejecutar este script en MySQL Workbench o desde la línea de comandos

USE colombiarepa_db;

-- Modificar la columna descripcion para que acepte textos largos
ALTER TABLE productos MODIFY COLUMN descripcion TEXT;

-- Verificar el cambio
DESCRIBE productos;



