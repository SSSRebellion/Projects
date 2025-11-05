# 📚 GUÍA COMPLETA: SISTEMA DE INVENTARIO DE PRODUCCIÓN

## 🎯 ¿Qué es este sistema?

Este sistema te permite gestionar **todo el proceso de producción de arepas**, desde la compra de materias primas hasta la fabricación del producto terminado. Es como tener un "libro de cocina digital" que también controla tus ingredientes.

---

## 📋 PARTES DEL SISTEMA (4 componentes principales)

### 1️⃣ **PROVEEDORES** 🏭
**¿Qué es?** Las empresas o personas de las que compras tus ingredientes y empaques.

**Ejemplo:**
- Proveedor: "Distribuidora de Maíz S.A."
- Tipo: Materia Prima
- Calificación: 5 estrellas
- Teléfono: 300-123-4567

**¿Para qué sirve?**
- Registrar quién te vende los ingredientes
- Calificar proveedores (1-5 estrellas)
- Contactar fácilmente cuando necesites comprar

**Cómo funciona:**
1. Vas a **Admin → Producción → Proveedores**
2. Haces clic en **"+ Nuevo Proveedor"**
3. Llenas: nombre, teléfono, email, tipo (Materia Prima o Empaque)
4. Le das una calificación (1-5 estrellas)
5. Guardas

---

### 2️⃣ **INSUMOS** 🧴
**¿Qué es?** Los ingredientes y materiales que necesitas para hacer arepas.

**Ejemplos de INSUMOS:**
- Maíz (categoría: INSUMO, unidad: KG)
- Sal (categoría: INSUMO, unidad: KG)
- Agua (categoría: INSUMO, unidad: L)

**Ejemplos de EMPAQUES:**
- Bolsas plásticas (categoría: EMPAQUE, unidad: U)
- Cajas de cartón (categoría: EMPAQUE, unidad: U)

**Campos importantes:**
- **Stock Actual**: Cuánto tienes ahora
- **Stock Mínimo**: El mínimo que debes tener (si bajas de esto, el sistema te avisa)
- **Perecedero**: Si se puede vencer (ej: maíz SÍ, bolsas NO)

**Cómo funciona:**
1. Vas a **Admin → Producción → Insumos**
2. Haces clic en **"+ Nuevo Insumo"**
3. Llenas: nombre, categoría (INSUMO o EMPAQUE), unidad (KG, L, U)
4. Defines stock mínimo (ej: 50 KG)
5. Marcas si es perecedero (SÍ para maíz, NO para bolsas)
6. Guardas

---

### 3️⃣ **LOTES DE INSUMOS** 📦
**¿Qué es?** Cada compra que haces de un insumo se registra como un "lote" separado.

**Ejemplo práctico:**
- **Fecha**: 15 de enero de 2024
- **Compraste**: 100 KG de maíz
- **Proveedor**: Distribuidora de Maíz S.A.
- **Costo**: $5,000 por KG
- **Fecha de vencimiento**: 15 de marzo de 2024
- **Número de lote**: LOTE-MAIZ-001

**¿Por qué se registran por lotes?**
- Para saber cuándo vence cada compra
- Para usar primero lo que está por vencer (FIFO)
- Para calcular el costo de producción

**Cómo funciona:**
1. Vas a **Admin → Producción → Lotes**
2. Haces clic en **"+ Nuevo Lote"**
3. Seleccionas el insumo (ej: Maíz)
4. Seleccionas el proveedor (ej: Distribuidora de Maíz S.A.)
5. Llenas: cantidad, costo por unidad, fecha de compra
6. Si es perecedero, pones fecha de vencimiento
7. Guardas

**⚠️ IMPORTANTE:** Cuando guardas un lote, el sistema **automáticamente aumenta** el stock del insumo.

**Ejemplo:**
- Tenías 50 KG de maíz
- Registras un lote de 100 KG
- Ahora tienes 150 KG de maíz

---

### 4️⃣ **RECETAS** 📑
**¿Qué es?** La "receta de cocina" que define qué insumos necesitas para hacer un producto.

**Ejemplo: Receta de "Arepa de Maíz"**
- **Producto**: Arepa de Maíz
- **Insumos necesarios:**
  - Maíz: 150 gramos por arepa
  - Sal: 2 gramos por arepa
  - Agua: 50 ml por arepa
  - Bolsa plástica: 1 unidad por arepa

**¿Cómo se usa?**
Cuando quieras producir 100 arepas, el sistema calcula:
- Maíz: 150g × 100 = 15,000g = 15 KG
- Sal: 2g × 100 = 200g = 0.2 KG
- Agua: 50ml × 100 = 5,000ml = 5 L
- Bolsas: 1 × 100 = 100 unidades

**Cómo funciona:**
1. Vas a **Admin → Producción → Recetas**
2. Haces clic en **"+ Nueva Receta"**
3. Seleccionas el producto (ej: Arepa de Maíz)
4. Agregas los insumos uno por uno:
   - Insumo: Maíz
   - Cantidad por unidad: 0.150 (150 gramos = 0.15 KG)
5. Agregas más insumos (Sal, Agua, Bolsa)
6. Guardas

**⚠️ IMPORTANTE:** 
- Cada producto solo puede tener **UNA receta**
- Si quieres cambiar la receta, debes editarla

---

## ⚙️ PRODUCCIÓN (El proceso completo)

### 🎬 Paso a Paso: Cómo producir arepas

**Escenario:** Quieres producir 50 arepas de maíz.

#### **Paso 1: El sistema valida la receta**
- Busca la receta de "Arepa de Maíz"
- Verifica que tenga insumos definidos
- Si no existe, te dice: *"No existe una receta para este producto"*

#### **Paso 2: El sistema calcula cuánto necesitas**
Basado en la receta:
- Maíz: 0.150 KG × 50 = 7.5 KG
- Sal: 0.002 KG × 50 = 0.1 KG
- Agua: 0.05 L × 50 = 2.5 L
- Bolsas: 1 × 50 = 50 unidades

#### **Paso 3: El sistema verifica si tienes suficiente stock**
- Revisa el stock de cada insumo
- Si falta algo, te muestra un error:
  ```
  Stock insuficiente:
  - Maíz: Disponible 5.0 KG, Necesario 7.5 KG
  ```
- Si todo está bien, continúa

#### **Paso 4: El sistema descuenta los insumos (FIFO)**
**FIFO = First In First Out (Primero en entrar, primero en salir)**

**Ejemplo:**
- Tienes 3 lotes de maíz:
  - Lote 1: 10 KG comprado el 1 de enero (vence 1 de marzo)
  - Lote 2: 5 KG comprado el 15 de enero (vence 15 de marzo)
  - Lote 3: 3 KG comprado el 20 de enero (vence 20 de marzo)

**Necesitas 7.5 KG**

El sistema:
1. Toma primero del Lote 1 (el más antiguo): 7.5 KG
2. Lote 1 queda con: 10 - 7.5 = 2.5 KG
3. Actualiza el stock del insumo: 18 KG - 7.5 KG = 10.5 KG

**Si necesitaras 12 KG:**
1. Toma todo el Lote 1: 10 KG (queda 0)
2. Toma 2 KG del Lote 2: 5 - 2 = 3 KG
3. Stock total: 18 - 12 = 6 KG

**⚠️ Si el insumo es perecedero:**
- El sistema **NO usa** lotes vencidos
- Prioriza los que están por vencer primero

#### **Paso 5: El sistema calcula el costo**
- Revisa cuánto costó cada lote usado
- Multiplica: cantidad usada × costo unitario
- Suma todos los costos

**Ejemplo:**
- Lote 1: 7.5 KG × $5,000 = $37,500
- Sal: 0.1 KG × $2,000 = $200
- Agua: 2.5 L × $500 = $1,250
- Bolsas: 50 × $100 = $5,000
- **Costo total: $43,950**

#### **Paso 6: El sistema aumenta el stock del producto terminado**
- Aumenta el stock de "Arepa de Maíz" en 50 unidades
- Si tenías 20 arepas, ahora tienes 70

#### **Paso 7: El sistema guarda el registro de producción**
- Guarda quién hizo la producción
- Guarda la fecha y hora
- Guarda cuánto costó
- Guarda qué lotes se usaron

---

## 🔄 FLUJO COMPLETO (Ejemplo Real)

### **Escenario:** Quieres hacer 100 arepas de maíz

#### **1. Configuración inicial (Solo una vez)**

**a) Crear Proveedor:**
- Nombre: "Distribuidora de Maíz S.A."
- Tipo: Materia Prima
- Calificación: 5 estrellas

**b) Crear Insumos:**
- Maíz (INSUMO, KG, Stock mínimo: 50, Perecedero: SÍ)
- Sal (INSUMO, KG, Stock mínimo: 5, Perecedero: NO)
- Agua (INSUMO, L, Stock mínimo: 20, Perecedero: NO)
- Bolsas (EMPAQUE, U, Stock mínimo: 200, Perecedero: NO)

**c) Registrar Lotes (Compras):**
- Lote 1: 100 KG de Maíz, $5,000/KG, vence 15/03/2024
- Lote 2: 10 KG de Sal, $2,000/KG
- Lote 3: 50 L de Agua, $500/L
- Lote 4: 500 Bolsas, $100/unidad

**d) Crear Receta:**
- Producto: Arepa de Maíz
- Maíz: 0.150 KG por unidad
- Sal: 0.002 KG por unidad
- Agua: 0.05 L por unidad
- Bolsa: 1 unidad por unidad

---

#### **2. Producción diaria**

**a) Vas a Producciones → Nueva Producción**

**b) Seleccionas:**
- Producto: Arepa de Maíz
- Cantidad: 100 unidades

**c) El sistema verifica:**
- ✅ Receta existe
- ✅ Stock disponible:
  - Maíz: 100 KG disponible, necesita 15 KG ✅
  - Sal: 10 KG disponible, necesita 0.2 KG ✅
  - Agua: 50 L disponible, necesita 5 L ✅
  - Bolsas: 500 disponible, necesita 100 ✅

**d) Haces clic en "Registrar Producción"**

**e) El sistema automáticamente:**
1. ✅ Descuenta 15 KG de maíz (del lote más antiguo)
2. ✅ Descuenta 0.2 KG de sal
3. ✅ Descuenta 5 L de agua
4. ✅ Descuenta 100 bolsas
5. ✅ Calcula el costo total: $76,900
6. ✅ Aumenta el stock de "Arepa de Maíz" en 100 unidades
7. ✅ Guarda el registro completo

**f) Resultado:**
- Stock de insumos actualizado
- Stock de producto aumentado
- Registro de producción guardado
- Costo calculado

---

## 📊 ALERTAS Y NOTIFICACIONES

El sistema te avisa cuando:

### **1. Stock Bajo** ⚠️
- Si el stock de un insumo está por debajo del mínimo
- Ejemplo: Tienes 40 KG de maíz, pero el mínimo es 50 KG
- Aparece en el dashboard con un badge amarillo

### **2. Lotes por Vencer** ⏰
- Si un lote de insumo perecedero vence en menos de 30 días
- Ejemplo: Lote de maíz vence el 20 de febrero (faltan 15 días)
- Aparece en el dashboard con un badge rojo

### **3. Sin Stock para Producción** ❌
- Si intentas producir pero no hay suficiente stock
- El sistema te muestra exactamente qué falta:
  ```
  Stock insuficiente:
  - Maíz: Disponible 5.0 KG, Necesario 15.0 KG
  ```

---

## 💡 CONCEPTOS CLAVE

### **FIFO (First In First Out)**
- **Significado:** Usar primero lo que se compró primero
- **¿Por qué?** Para evitar que los ingredientes se venzan
- **Cómo funciona:** El sistema siempre usa los lotes más antiguos primero

### **Stock Mínimo**
- **Significado:** La cantidad mínima que debes tener de un insumo
- **¿Por qué?** Para no quedarte sin ingredientes
- **Ejemplo:** Si defines 50 KG como mínimo, el sistema te avisa cuando tengas menos

### **Perecedero**
- **Significado:** Si un insumo se puede vencer
- **Ejemplos:**
  - ✅ Perecedero: Maíz, harina, leche
  - ❌ No perecedero: Sal, bolsas, cajas

### **Cantidad por Unidad**
- **Significado:** Cuánto de cada insumo necesitas para hacer 1 producto
- **Ejemplo:** Para 1 arepa necesitas 0.150 KG de maíz

---

## 🎓 RESUMEN SUPER SIMPLE

**Imagina que tienes una cocina:**

1. **PROVEEDORES** = Los supermercados donde compras
2. **INSUMOS** = Los ingredientes (maíz, sal, agua)
3. **LOTES** = Cada compra que haces (hoy compré 10 KG, ayer compré 5 KG)
4. **RECETA** = Tu libro de recetas (para 1 arepa necesitas X ingredientes)
5. **PRODUCCIÓN** = Cuando haces las arepas (el sistema descuenta los ingredientes y aumenta el producto)

**El sistema te ayuda a:**
- ✅ Saber cuánto tienes de cada ingrediente
- ✅ Saber qué está por vencer
- ✅ Saber cuánto cuesta hacer cada arepa
- ✅ No quedarte sin ingredientes
- ✅ Usar primero lo que está por vencer

---

## 🚀 PRÓXIMOS PASOS

1. **Crear tus proveedores** (Admin → Producción → Proveedores)
2. **Registrar tus insumos** (Admin → Producción → Insumos)
3. **Registrar tus compras** (Admin → Producción → Lotes)
4. **Crear recetas** (Admin → Producción → Recetas)
5. **¡Producir!** (Admin → Producción → Producciones)

---

**¿Tienes dudas?** El sistema te guía paso a paso en cada pantalla. ¡Solo sigue los formularios!



