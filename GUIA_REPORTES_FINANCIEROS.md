# 📊 GUÍA DETALLADA: SISTEMA DE REPORTES FINANCIEROS - COLOMBIAREPAS

## 📋 ÍNDICE
1. [Visión General](#visión-general)
2. [Flujo de Datos](#flujo-de-datos)
3. [Cálculos Detallados](#cálculos-detallados)
4. [Operaciones por Producto](#operaciones-por-producto)
5. [Resumen Consolidado](#resumen-consolidado)
6. [Ejemplo Práctico](#ejemplo-práctico)

---

## 🎯 VISIÓN GENERAL

El sistema de reportes financieros integra **ventas** y **costos de producción** para calcular:
- **Ingresos totales** por producto
- **Costos de producción** proporcionales
- **Utilidades** (ingresos - costos)
- **Márgenes de rentabilidad** (utilidad / ingreso × 100)

---

## 🔄 FLUJO DE DATOS

```
┌─────────────────┐
│   PEDIDOS       │  →  OrderItem (cantidad vendida, subtotal)
└─────────────────┘
         │
         ▼
┌─────────────────┐
│   PRODUCTOS     │  →  Precio unitario, nombre
└─────────────────┘
         │
         ▼
┌─────────────────┐
│   PRODUCCIONES  │  →  Costo total de producción, cantidad producida
└─────────────────┘
         │
         ▼
┌─────────────────┐
│   CÁLCULOS      │  →  Utilidad, Margen, Totales
└─────────────────┘
         │
         ▼
┌─────────────────┐
│   EXCEL         │  →  Reporte final generado
└─────────────────┘
```

---

## 🔢 CÁLCULOS DETALLADOS

### 1. **OBTENCIÓN DE VENTAS POR PRODUCTO**

#### Consulta SQL Base:
```sql
SELECT 
    oi.producto_id,
    SUM(oi.cantidad) as cantidadTotal,
    SUM(oi.subtotal) as ingresoTotal
FROM pedido_items oi
JOIN pedidos p ON oi.pedido_id = p.id
WHERE p.fecha >= :fechaInicio AND p.fecha <= :fechaFin
GROUP BY oi.producto_id
```

#### Ejemplo:
```
Producto: Arepa Rellena de Queso
- Pedido 1: 5 unidades × $3,000 = $15,000
- Pedido 2: 3 unidades × $3,000 = $9,000
- Pedido 3: 2 unidades × $3,000 = $6,000

Total Vendido: 10 unidades
Ingreso Total: $30,000
```

---

### 2. **OBTENCIÓN DE COSTOS DE PRODUCCIÓN**

#### Consulta SQL Base:
```sql
SELECT 
    COALESCE(SUM(p.costo_total), 0) as costoTotalProduccion,
    COALESCE(SUM(p.cantidad_producida), 0) as cantidadProducida
FROM producciones p
WHERE p.producto_id = :productoId
  AND p.fecha_produccion >= :fechaInicio 
  AND p.fecha_produccion <= :fechaFin
```

#### Ejemplo:
```
Producto: Arepa Rellena de Queso
- Producción 1: 50 unidades, costo total: $100,000
- Producción 2: 30 unidades, costo total: $60,000

Costo Total Producción: $160,000
Cantidad Total Producida: 80 unidades
```

---

### 3. **CÁLCULO DE COSTO UNITARIO DE PRODUCCIÓN**

#### Fórmula:
```
Costo Unitario = Costo Total Producción ÷ Cantidad Producida
```

#### Ejemplo:
```
Costo Unitario = $160,000 ÷ 80 unidades = $2,000 por unidad
```

---

### 4. **CÁLCULO DE COSTO PROPORCIONAL (COSTO DE LO VENDIDO)**

#### ⚠️ **IMPORTANTE**: 
No podemos usar el costo total de producción directamente porque solo debemos asignar el costo de las unidades **realmente vendidas**, no de todas las producidas.

#### Fórmula:
```
Costo Proporcional = (Costo Total Producción × Cantidad Vendida) ÷ Cantidad Producida
```

#### Ejemplo:
```
Costo Total Producción: $160,000
Cantidad Vendida: 10 unidades
Cantidad Producida: 80 unidades

Costo Proporcional = ($160,000 × 10) ÷ 80 = $20,000
```

**Interpretación**: De las 80 unidades producidas con un costo de $160,000, solo asignamos el costo de las 10 unidades vendidas.

---

### 5. **CÁLCULO DE COSTO UNITARIO PROMEDIO**

#### Fórmula:
```
Costo Unitario Promedio = Costo Proporcional ÷ Cantidad Vendida
```

#### Ejemplo:
```
Costo Unitario Promedio = $20,000 ÷ 10 = $2,000 por unidad
```

---

### 6. **CÁLCULO DE UTILIDAD TOTAL**

#### Fórmula:
```
Utilidad Total = Ingreso Total - Costo Proporcional
```

#### Ejemplo:
```
Ingreso Total: $30,000
Costo Proporcional: $20,000

Utilidad Total = $30,000 - $20,000 = $10,000
```

**Interpretación**: Por cada unidad vendida, ganamos $1,000 después de cubrir los costos.

---

### 7. **CÁLCULO DE MARGEN PORCENTUAL**

#### Fórmula:
```
Margen (%) = (Utilidad Total ÷ Ingreso Total) × 100
```

#### Ejemplo:
```
Utilidad Total: $10,000
Ingreso Total: $30,000

Margen (%) = ($10,000 ÷ $30,000) × 100 = 33.33%
```

**Interpretación**: Por cada $100 vendidos, $33.33 es ganancia neta después de costos.

---

## 📊 OPERACIONES POR PRODUCTO

### Pseudocódigo del Proceso:

```
PARA CADA producto vendido:
    1. Obtener cantidad vendida y ingreso total
    2. Obtener costo total de producción y cantidad producida
    3. Calcular costo proporcional = (costo_total × cantidad_vendida) ÷ cantidad_producida
    4. Calcular costo unitario = costo_proporcional ÷ cantidad_vendida
    5. Calcular utilidad = ingreso_total - costo_proporcional
    6. Calcular margen = (utilidad ÷ ingreso_total) × 100
    7. Agregar a lista de productos financieros
FIN PARA
```

---

## 📈 RESUMEN CONSOLIDADO

### 1. **TOTAL DE VENTAS**

#### Fórmula:
```
Total Ventas = Σ(ingreso_total de todos los productos)
```

#### Ejemplo:
```
Producto A: $30,000
Producto B: $50,000
Producto C: $20,000

Total Ventas = $100,000
```

---

### 2. **TOTAL DE COSTOS**

#### Fórmula:
```
Total Costos = Σ(costo_proporcional de todos los productos)
```

#### Ejemplo:
```
Producto A: $20,000
Producto B: $35,000
Producto C: $15,000

Total Costos = $70,000
```

---

### 3. **UTILIDAD NETA GLOBAL**

#### Fórmula:
```
Utilidad Neta = Total Ventas - Total Costos
```

#### Ejemplo:
```
Total Ventas: $100,000
Total Costos: $70,000

Utilidad Neta = $30,000
```

---

### 4. **RENTABILIDAD PORCENTUAL GLOBAL**

#### Fórmula:
```
Rentabilidad (%) = (Utilidad Neta ÷ Total Ventas) × 100
```

#### Ejemplo:
```
Utilidad Neta: $30,000
Total Ventas: $100,000

Rentabilidad (%) = ($30,000 ÷ $100,000) × 100 = 30%
```

**Interpretación**: El negocio tiene un margen de rentabilidad del 30% globalmente.

---

## 💡 EJEMPLO PRÁCTICO COMPLETO

### Datos Iniciales:

#### **Producto: Arepa Rellena de Queso**

**VENTAS (último mes):**
- Pedido 1: 5 unidades × $3,000 = $15,000
- Pedido 2: 3 unidades × $3,000 = $9,000
- Pedido 3: 2 unidades × $3,000 = $6,000

**PRODUCCIONES (último mes):**
- Producción 1: 50 unidades, costo total: $100,000
- Producción 2: 30 unidades, costo total: $60,000

---

### CÁLCULOS PASO A PASO:

#### **Paso 1: Consolidar Ventas**
```
Cantidad Vendida = 5 + 3 + 2 = 10 unidades
Ingreso Total = $15,000 + $9,000 + $6,000 = $30,000
```

#### **Paso 2: Consolidar Producciones**
```
Cantidad Producida = 50 + 30 = 80 unidades
Costo Total Producción = $100,000 + $60,000 = $160,000
```

#### **Paso 3: Calcular Costo Proporcional**
```
Costo Proporcional = ($160,000 × 10) ÷ 80 = $20,000
```

#### **Paso 4: Calcular Costo Unitario**
```
Costo Unitario = $20,000 ÷ 10 = $2,000 por unidad
```

#### **Paso 5: Calcular Utilidad**
```
Utilidad Total = $30,000 - $20,000 = $10,000
```

#### **Paso 6: Calcular Margen**
```
Margen (%) = ($10,000 ÷ $30,000) × 100 = 33.33%
```

---

### RESULTADO EN EL REPORTE EXCEL:

| Producto | Cantidad Vendida | Ingreso Total | Costo Unitario | Costo Total Producción | Utilidad Total | Margen (%) |
|----------|------------------|--------------|----------------|------------------------|----------------|------------|
| Arepa Rellena de Queso | 10 | $30,000 | $2,000 | $20,000 | $10,000 | 33.33% |

---

## 🔍 CASOS ESPECIALES

### Caso 1: **Producto sin producción registrada**
```
Costo Total Producción: $0
Cantidad Producida: 0

Costo Proporcional = ($0 × cantidad_vendida) ÷ 0 = $0
Utilidad = Ingreso Total - $0 = Ingreso Total
Margen = 100% (si no hay costos, toda la venta es ganancia)
```

### Caso 2: **Producto vendido pero no producido en el período**
```
Si el período es "mes" y no hubo producciones en ese mes:
- Se busca el costo total histórico del producto
- Se calcula proporcionalmente basado en cantidad vendida vs cantidad producida histórica
```

### Caso 3: **Cantidad vendida > cantidad producida**
```
Ejemplo:
- Vendido: 100 unidades
- Producido: 80 unidades

Costo Proporcional = (Costo Total × 100) ÷ 80
                    = Costo Total × 1.25

Esto significa que estamos vendiendo más de lo producido, 
posiblemente usando stock anterior o hay un error en los datos.
```

---

## 📝 NOTAS IMPORTANTES

### ✅ **Puntos Clave:**

1. **Costo Proporcional**: Solo asignamos el costo de las unidades vendidas, no de todas las producidas.

2. **Períodos**: El sistema puede filtrar por día, semana, mes, año o todo el tiempo histórico.

3. **Precisión**: Todos los cálculos usan `BigDecimal` para evitar errores de redondeo en moneda.

4. **Redondeo**: Los márgenes se redondean a 2 decimales usando `RoundingMode.HALF_UP`.

5. **Validaciones**: Si no hay datos de producción, el costo se considera $0 y toda la venta es ganancia.

---

## 🎯 RESUMEN FINAL

El sistema de reportes financieros:

1. ✅ Agrupa ventas por producto
2. ✅ Calcula costos de producción proporcionales
3. ✅ Determina utilidades por producto
4. ✅ Calcula márgenes de rentabilidad
5. ✅ Consolida totales globales
6. ✅ Genera reporte Excel profesional

**Objetivo**: Proporcionar una visión clara y precisa de la rentabilidad del negocio por producto y globalmente.

---

## 📞 SOPORTE TÉCNICO

Si tienes dudas sobre los cálculos o encuentras inconsistencias:
- Revisa que las producciones estén registradas correctamente
- Verifica que los costos de producción incluyan todos los insumos
- Asegúrate de que los períodos de ventas y producciones coincidan

---

**Fecha de creación**: 2025-01-27
**Versión**: 1.0
**Autor**: Sistema ColombiArepas



