-- ============================================
-- SCRIPT PARA RECREAR LA BASE DE DATOS
-- Elimina todas las tablas y las recrea desde cero
-- ============================================

-- Eliminar todas las foreign keys primero
SET FOREIGN_KEY_CHECKS = 0;

-- Eliminar todas las tablas si existen
DROP TABLE IF EXISTS comentarios;
DROP TABLE IF EXISTS carrito_items;
DROP TABLE IF EXISTS cart;
DROP TABLE IF EXISTS facturas;
DROP TABLE IF EXISTS pedido_items;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS category;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;

-- Reactivar las foreign keys
SET FOREIGN_KEY_CHECKS = 1;

-- Recrear las tablas desde cero
-- (Hibernate las creará automáticamente con el esquema correcto)

-- ============================================
-- NOTA: Después de ejecutar este script,
-- reinicia la aplicación Spring Boot y
-- Hibernate creará automáticamente todas
-- las tablas con los nombres correctos.
-- ============================================



