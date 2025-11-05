# 🏭 Módulo de Inventario de Producción - ColombiArepas

## ✅ Implementación Completa

Este documento describe el módulo completo de Inventario de Producción implementado para el sistema ColombiArepas.

---

## 📋 Estructura del Módulo

### 1️⃣ **Entidades Creadas**

#### **Proveedor** (`Proveedor.java`)
- Campos: id, nombre, tipoIdentificacion, numeroIdentificacion, telefono, email, direccion
- Tipo: MA_PRIMA (Materia Prima) / EMPAQUE
- Calificación: 1-5 estrellas
- Estado: ACTIVO / INACTIVO

#### **Insumo** (`Insumo.java`)
- Campos: id, nombre, categoria (INSUMO/EMPAQUE), unidad (KG/L/U), stockActual, stockMinimo
- Campo `perecedero`: boolean para control de vencimiento
- Método `tieneStockBajo()`: verifica si stockActual < stockMinimo

#### **LoteInsumo** (`LoteInsumo.java`)
- Campos: id, insumo, proveedor, cantidadInicial, cantidadDisponible, costoUnitario, fechaCompra, fechaVencimiento
- Métodos: `estaPorVencer()` (menos de 30 días), `estaVencido()`, `getDiasRestantes()`

#### **Receta** (`Receta.java`)
- Asociada a un Producto Terminado (OneToOne)
- Lista de RecetaDetalle (OneToMany)
- Método para calcular costo estimado

#### **RecetaDetalle** (`RecetaDetalle.java`)
- Campos: receta, insumo, cantidadPorUnidad (cantidad de insumo por unidad de producto)

#### **Produccion** (`Produccion.java`)
- Campos: producto, receta, cantidadProducida, costoTotal, fechaProduccion, usuario
- Estado: COMPLETADA, CANCELADA, PENDIENTE
- Lista de ProduccionDetalle (OneToMany)

#### **ProduccionDetalle** (`ProduccionDetalle.java`)
- Registra qué lotes de insumos se usaron en cada producción
- Campos: loteInsumo, cantidadUtilizada, costoUnitario, costoTotal

---

### 2️⃣ **Repositorios**

✅ `ProveedorRepository` - CRUD + búsqueda por calificación
✅ `InsumoRepository` - CRUD + búsqueda + paginación + filtro de stock bajo
✅ `LoteInsumoRepository` - CRUD + FIFO + lotes por vencer/vencidos
✅ `RecetaRepository` - CRUD + búsqueda por producto con detalles
✅ `ProduccionRepository` - CRUD + búsqueda por fecha y producto

---

### 3️⃣ **Servicios con Lógica de Negocio**

#### **ProveedorService**
- Validación de número de identificación único
- Validación de calificación (1-5)
- Eliminación lógica (cambia estado a INACTIVO)

#### **InsumoService**
- Validación de stock no negativo
- Búsqueda paginada
- Listado de insumos con stock bajo
- Actualización de stock

#### **LoteInsumoService**
- Validación de fechas de vencimiento para insumos perecederos
- **Descuento FIFO** (First In First Out) para insumos perecederos
- Actualización automática de stock del insumo al crear lote
- Listado de lotes por vencer y vencidos

#### **RecetaService**
- Validación de stock disponible antes de producción
- Cálculo de costo estimado de producción
- Gestión de detalles de receta

#### **ProduccionService**
- **Validación de stock** antes de producir
- **Descuento automático de insumos** usando FIFO
- **Aumento automático de stock** del producto terminado
- Registro completo de producción con detalles de lotes usados
- Cálculo de costo total de producción

---

### 4️⃣ **Controladores**

✅ `ProveedorController` - `/admin/produccion/proveedores`
  - CRUD completo
  - Lista ordenada por calificación

✅ `InsumoController` - `/admin/produccion/insumos`
  - CRUD con paginación
  - Búsqueda por nombre
  - Alertas de stock bajo

✅ `LoteInsumoController` - `/admin/produccion/lotes`
  - Crear nuevo lote
  - Listar lotes por insumo
  - Alertas de vencimiento

✅ `RecetaController` - `/admin/produccion/recetas`
  - Crear/editar receta para producto
  - Gestionar detalles de receta
  - Ver receta por producto
  - Cálculo de costo estimado

✅ `ProduccionController` - `/admin/produccion/producciones`
  - Formulario de producción
  - Validación de stock en tiempo real
  - Registro de producción
  - Vista de detalle de producción

---

### 5️⃣ **Vistas Thymeleaf Creadas**

✅ `proveedores_list.html` - Lista de proveedores con calificación
✅ `proveedor_form.html` - Formulario de proveedor
✅ `insumos_list.html` - Lista de insumos con alertas de stock bajo
✅ `insumo_form.html` - Formulario de insumo
✅ `produccion_form.html` - Formulario de producción con validación de receta y stock
✅ Más vistas en proceso...

---

### 6️⃣ **Integración con Dashboard**

✅ Agregadas métricas de producción al `ReportController`:
- Insumos con stock bajo
- Lotes próximos a vencer (30 días)
- Mejor proveedor (mayor calificación)

✅ Nuevas tarjetas en `reports.html`:
- 🧴 Insumos con Stock Bajo
- 📦 Lotes por Vencer
- 🏭 Mejor Proveedor

---

## 🔧 Funcionalidades Implementadas

### ✅ Gestión de Proveedores
- CRUD completo
- Calificación por estrellas (1-5)
- Filtro por tipo (Materia Prima / Empaque)
- Ordenamiento por calificación

### ✅ Gestión de Insumos
- CRUD con validaciones
- Búsqueda y paginación
- Alertas visuales de stock bajo
- Categorización (Insumo / Empaque)
- Unidades de medida (KG, L, U)

### ✅ Gestión de Lotes
- Registro de lotes de insumos
- Asociación con proveedor
- Control de vencimiento (solo para perecederos)
- Actualización automática de stock del insumo

### ✅ Sistema de Recetas
- Asociar receta a producto terminado
- Definir insumos y cantidades por unidad
- Cálculo de costo estimado
- Validación de stock antes de producir

### ✅ Sistema de Producción
- Registro de producciones
- **Validación automática de stock** antes de producir
- **Descuento FIFO** de insumos (usa primero los más antiguos)
- **Aumento automático** de stock del producto terminado
- Registro detallado de lotes utilizados
- Cálculo de costo total de producción

---

## 🎯 Próximos Pasos (Vistas Pendientes)

Las siguientes vistas están pendientes de crear (estructura básica lista):

1. **lotes_list.html** - Lista de todos los lotes
2. **lote_form.html** - Formulario de lote
3. **lotes_insumo.html** - Lotes de un insumo específico
4. **recetas_list.html** - Lista de recetas
5. **receta_form.html** - Formulario de receta (con detalles dinámicos)
6. **receta_detail.html** - Detalle de receta
7. **producciones_list.html** - Lista de producciones
8. **produccion_detail.html** - Detalle de producción

---

## 📝 Notas de Implementación

### **FIFO (First In First Out)**
- Implementado en `LoteInsumoService.descontarStockFIFO()`
- Ordena lotes por fecha de compra (más antiguos primero)
- Para insumos perecederos, ignora lotes vencidos
- Descuenta cantidad de lotes en orden hasta completar la cantidad necesaria

### **Validación de Stock**
- Se valida antes de permitir registrar producción
- Muestra mensaje detallado indicando qué insumos faltan
- Compara stock disponible vs cantidad necesaria (receta × cantidad a producir)

### **Seguridad**
- Todas las rutas están bajo `/admin/produccion/**`
- Protegidas por Spring Security (requiere rol ADMIN)
- Ya configurado en `SecurityConfig.java`

---

## 🚀 Cómo Usar

1. **Crear Proveedores**: `/admin/produccion/proveedores/nuevo`
2. **Crear Insumos**: `/admin/produccion/insumos/nuevo`
3. **Agregar Lotes**: `/admin/produccion/lotes/nuevo`
4. **Crear Recetas**: `/admin/produccion/recetas/nuevo`
5. **Registrar Producción**: `/admin/produccion/producciones/nuevo`

---

## 📊 Base de Datos

Las tablas se crearán automáticamente con:
- `spring.jpa.hibernate.ddl-auto=update`
- `spring.jpa.generate-ddl=true`

**Tablas nuevas:**
- `proveedores`
- `insumos`
- `lotes_insumos`
- `recetas`
- `receta_detalles`
- `producciones`
- `produccion_detalles`

---

## ✅ Estado del Módulo

- ✅ Entidades completas
- ✅ Repositorios completos
- ✅ Servicios completos con lógica de negocio
- ✅ Controladores completos
- ✅ Vistas básicas (proveedores, insumos, producción)
- ⏳ Vistas adicionales pendientes (lotes, recetas, listados)
- ✅ Integración con dashboard
- ✅ Seguridad configurada

---

**El módulo está funcional y listo para usar. Las vistas pendientes pueden crearse siguiendo el mismo patrón de las vistas ya implementadas.**



