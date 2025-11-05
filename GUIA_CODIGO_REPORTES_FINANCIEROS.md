# 💻 GUÍA DE CÓDIGO: REPORTES FINANCIEROS - PASO A PASO

## 📋 ÍNDICE
1. [Visión General del Código](#visión-general-del-código)
2. [DTOs - Objetos de Transferencia](#dtos-objetos-de-transferencia)
3. [Repositorios - Acceso a Datos](#repositorios-acceso-a-datos)
4. [Servicio - Lógica de Negocio](#servicio-lógica-de-negocio)
5. [Controlador - Manejo de Peticiones](#controlador-manejo-de-peticiones)
6. [Vista - Interfaz de Usuario](#vista-interfaz-de-usuario)

---

## 🎯 VISIÓN GENERAL DEL CÓDIGO

El módulo de reportes financieros está compuesto por:

```
FinancialReportController (Controlador)
    ↓ usa
FinancialReportService (Servicio)
    ↓ usa
OrderItemRepository + ProduccionRepository (Repositorios)
    ↓ consulta
Base de Datos MySQL
```

---

## 📦 DTOs - OBJETOS DE TRANSFERENCIA

### ¿Qué es un DTO?
**DTO (Data Transfer Object)** = Objeto que transporta datos entre capas sin exponer la estructura interna de las entidades.

### 1. ProductoFinancieroDTO.java

**Ubicación**: `src/main/java/com/colombiarepas/arepas/dto/ProductoFinancieroDTO.java`

**Propósito**: Representa los datos financieros de UN producto en el reporte.

```java
package com.colombiarepas.arepas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data                    // Genera getters, setters, toString, equals, hashCode
@NoArgsConstructor       // Constructor sin parámetros
@AllArgsConstructor      // Constructor con todos los parámetros
public class ProductoFinancieroDTO {
    private Long productoId;                    // ID del producto
    private String productoNombre;              // Nombre del producto
    private Integer cantidadVendida;           // Cuántas unidades se vendieron
    private BigDecimal ingresoTotal;           // Dinero total recibido
    private BigDecimal costoUnitario;          // Costo por unidad
    private BigDecimal costoTotalProduccion;   // Costo total de lo vendido
    private BigDecimal utilidadTotal;          // Ganancia (ingreso - costo)
    private BigDecimal margenPorcentual;       // Porcentaje de ganancia
}
```

**Explicación línea por línea**:

1. `package com.colombiarepas.arepas.dto;` → Paquete donde está la clase
2. `import lombok.AllArgsConstructor;` → Importa anotación de Lombok
3. `@Data` → **Lombok magic**: Genera automáticamente:
   - Getters: `getProductoId()`, `getProductoNombre()`, etc.
   - Setters: `setProductoId()`, `setProductoNombre()`, etc.
   - `toString()`, `equals()`, `hashCode()`
4. `private Long productoId;` → Campo que almacena el ID del producto
5. `private BigDecimal ingresoTotal;` → Usa `BigDecimal` en lugar de `double` para **precisión monetaria** (evita errores de redondeo)

**¿Por qué BigDecimal?**
```java
// ❌ MAL con double:
double precio = 0.1 + 0.2;  // Resultado: 0.30000000000000004

// ✅ BIEN con BigDecimal:
BigDecimal precio = new BigDecimal("0.1")
    .add(new BigDecimal("0.2"));  // Resultado: 0.3 exacto
```

---

### 2. ResumenFinancieroDTO.java

**Ubicación**: `src/main/java/com/colombiarepas/arepas/dto/ResumenFinancieroDTO.java`

**Propósito**: Contiene el reporte completo con todos los productos y resumen consolidado.

```java
package com.colombiarepas.arepas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResumenFinancieroDTO {
    private List<ProductoFinancieroDTO> productos;  // Lista de todos los productos
    private BigDecimal totalVentas;                  // Suma de todos los ingresos
    private BigDecimal totalCostos;                  // Suma de todos los costos
    private BigDecimal utilidadNeta;                 // Ganancia total global
    private BigDecimal rentabilidadPorcentual;       // Margen global en %
    private String periodo;                          // "Día", "Semana", "Mes", etc.
}
```

**Explicación**:
- `List<ProductoFinancieroDTO>` → Lista que contiene todos los productos del reporte
- `String periodo` → Describe el período del reporte ("Todo el tiempo", "Mes: Enero 2025", etc.)

---

## 🔍 REPOSITORIOS - ACCESO A DATOS

### 1. OrderItemRepository.java

**Ubicación**: `src/main/java/com/colombiarepas/arepas/repository/OrderItemRepository.java`

**Propósito**: Consultar ventas desde la base de datos.

```java
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    @Query("SELECT oi.producto.id, SUM(oi.cantidad) as cantidadTotal, SUM(oi.subtotal) as ingresoTotal " +
           "FROM OrderItem oi " +
           "JOIN oi.pedido p " +
           "WHERE p.fecha >= :fechaInicio AND p.fecha <= :fechaFin " +
           "GROUP BY oi.producto.id")
    List<Object[]> findVentasPorProducto(@Param("fechaInicio") LocalDateTime fechaInicio, 
                                         @Param("fechaFin") LocalDateTime fechaFin);
}
```

**Explicación línea por línea**:

1. `extends JpaRepository<OrderItem, Long>` → Hereda métodos CRUD básicos:
   - `save()`, `findAll()`, `findById()`, `delete()`, etc.

2. `@Query(...)` → **Consulta personalizada en JPQL** (Java Persistence Query Language)

3. `SELECT oi.producto.id, SUM(oi.cantidad), SUM(oi.subtotal)` → Selecciona:
   - `oi.producto.id` → ID del producto
   - `SUM(oi.cantidad)` → Suma de todas las cantidades vendidas
   - `SUM(oi.subtotal)` → Suma de todos los subtotales (dinero)

4. `FROM OrderItem oi` → Desde la tabla `pedido_items` (mapeada por `OrderItem`)

5. `JOIN oi.pedido p` → Hace JOIN con la tabla `pedidos` para acceder a la fecha

6. `WHERE p.fecha >= :fechaInicio AND p.fecha <= :fechaFin` → Filtra por rango de fechas

7. `GROUP BY oi.producto.id` → Agrupa por producto (suma todos los pedidos del mismo producto)

8. `List<Object[]>` → Retorna lista de arrays de objetos:
   - `Object[0]` = productoId (Long)
   - `Object[1]` = cantidadTotal (Integer)
   - `Object[2]` = ingresoTotal (BigDecimal)

9. `@Param("fechaInicio")` → Vincula el parámetro `:fechaInicio` con el argumento del método

**Ejemplo de SQL equivalente**:
```sql
SELECT 
    producto_id,
    SUM(cantidad) as cantidadTotal,
    SUM(subtotal) as ingresoTotal
FROM pedido_items oi
JOIN pedidos p ON oi.pedido_id = p.id
WHERE p.fecha >= '2025-01-01' AND p.fecha <= '2025-01-31'
GROUP BY producto_id
```

---

### 2. ProduccionRepository.java

**Ubicación**: `src/main/java/com/colombiarepas/arepas/repository/ProduccionRepository.java`

**Propósito**: Consultar costos de producción desde la base de datos.

```java
@Query("SELECT COALESCE(SUM(p.costoTotal), 0) FROM Produccion p " +
       "WHERE p.producto.id = :productoId " +
       "AND p.fechaProduccion >= :fechaInicio AND p.fechaProduccion <= :fechaFin")
BigDecimal findCostoTotalProduccionPorProductoYFecha(
    @Param("productoId") Long productoId,
    @Param("fechaInicio") LocalDateTime fechaInicio,
    @Param("fechaFin") LocalDateTime fechaFin);
```

**Explicación**:

1. `COALESCE(SUM(p.costoTotal), 0)` → Si no hay resultados, retorna `0` en lugar de `null`
   - Evita `NullPointerException`

2. `WHERE p.producto.id = :productoId` → Filtra por producto específico

3. `BigDecimal` → Retorna un solo valor (no lista)

**Consulta adicional**:
```java
@Query("SELECT COALESCE(SUM(p.cantidadProducida), 0) FROM Produccion p " +
       "WHERE p.producto.id = :productoId")
Integer findCantidadTotalProducidaPorProducto(@Param("productoId") Long productoId);
```

Esta consulta retorna cuántas unidades se produjeron en total.

---

## 🧮 SERVICIO - LÓGICA DE NEGOCIO

### FinancialReportService.java

**Ubicación**: `src/main/java/com/colombiarepas/arepas/service/FinancialReportService.java`

**Propósito**: Orquestar la obtención de datos y realizar cálculos financieros.

### Paso 1: Estructura de la Clase

```java
@Service                          // Marca como servicio Spring
@RequiredArgsConstructor           // Genera constructor con dependencias
@Slf4j                            // Logger automático
public class FinancialReportService {

    private final OrderItemRepository orderItemRepository;
    private final ProduccionRepository produccionRepository;
    private final ProductRepository productRepository;
}
```

**Explicación**:
- `@Service` → Spring lo registra como bean y puede inyectarse en otros componentes
- `@RequiredArgsConstructor` → Lombok genera constructor con campos `final`
- `@Slf4j` → Permite usar `log.info()`, `log.error()`, etc.

**Inyección de Dependencias**:
```java
// Spring automáticamente inyecta estas dependencias:
private final OrderItemRepository orderItemRepository;
// Equivale a:
// public FinancialReportService(OrderItemRepository orderItemRepository) {
//     this.orderItemRepository = orderItemRepository;
// }
```

---

### Paso 2: Método Principal - generarReporte()

```java
@Transactional(readOnly = true)  // Solo lectura, más eficiente
public ResumenFinancieroDTO generarReporte(
        LocalDateTime fechaInicio, 
        LocalDateTime fechaFin, 
        String periodo) {
    
    log.info("Generando reporte financiero - Periodo: {}, Desde: {}, Hasta: {}", 
             periodo, fechaInicio, fechaFin);
```

**Explicación**:
- `@Transactional(readOnly = true)` → Optimización: no bloquea escritura, solo lectura
- `log.info()` → Registra en consola para debugging

---

### Paso 3: Obtener Ventas

```java
// Obtener ventas por producto
List<Object[]> ventasPorProducto;
if (fechaInicio != null && fechaFin != null) {
    ventasPorProducto = orderItemRepository.findVentasPorProducto(fechaInicio, fechaFin);
} else {
    ventasPorProducto = orderItemRepository.findVentasPorProductoTodas();
}
```

**Explicación**:
- **Si hay fechas**: Consulta con filtro de fechas
- **Si no hay fechas**: Consulta todas las ventas históricas

**Resultado**: Lista de arrays donde cada array contiene:
```java
Object[0] = productoId (Long)
Object[1] = cantidadVendida (Integer) 
Object[2] = ingresoTotal (BigDecimal)
```

---

### Paso 4: Procesar Cada Producto

```java
List<ProductoFinancieroDTO> productosFinancieros = new ArrayList<>();
BigDecimal totalVentas = BigDecimal.ZERO;
BigDecimal totalCostos = BigDecimal.ZERO;

for (Object[] venta : ventasPorProducto) {
    Long productoId = ((Number) venta[0]).longValue();
    Integer cantidadVendida = ((Number) venta[1]).intValue();
    BigDecimal ingresoTotal = (BigDecimal) venta[2];
```

**Explicación línea por línea**:

1. `List<ProductoFinancieroDTO>` → Lista donde guardaremos el resultado final
2. `BigDecimal totalVentas = BigDecimal.ZERO` → Inicializamos acumulador en cero
3. `for (Object[] venta : ventasPorProducto)` → Iteramos sobre cada producto vendido
4. `((Number) venta[0]).longValue()` → **Casting**: Convierte `Object` a `Long`
   - `venta[0]` es un `Object` (podría ser cualquier tipo)
   - `(Number)` lo convierte a `Number` (superclase de Integer, Long, etc.)
   - `.longValue()` extrae el valor como `long`

**¿Por qué casting?**
```java
// La consulta retorna Object[], necesitamos convertir:
Object resultado = consulta();  // Puede ser cualquier tipo
Long id = ((Number) resultado).longValue();  // Convertimos a Long específico
```

---

### Paso 5: Obtener Datos del Producto

```java
Product producto = productRepository.findById(productoId).orElse(null);
if (producto == null) {
    continue;  // Saltar este producto si no existe
}
```

**Explicación**:
- `findById()` → Busca el producto por ID
- `.orElse(null)` → Si no existe, retorna `null` en lugar de lanzar excepción
- `continue` → Si el producto no existe, saltamos al siguiente

---

### Paso 6: Calcular Costos de Producción

```java
BigDecimal costoTotalProduccion;
if (fechaInicio != null && fechaFin != null) {
    // Obtener costo con filtro de fecha
    costoTotalProduccion = produccionRepository
        .findCostoTotalProduccionPorProductoYFecha(productoId, fechaInicio, fechaFin);
    
    Integer cantidadProducida = produccionRepository
        .findCantidadTotalProducidaPorProductoYFecha(productoId, fechaInicio, fechaFin);
} else {
    // Obtener costo total histórico
    costoTotalProduccion = produccionRepository
        .findCostoTotalProduccionPorProducto(productoId);
    
    Integer cantidadProducida = produccionRepository
        .findCantidadTotalProducidaPorProducto(productoId);
}
```

**Explicación**:
- **Con fechas**: Solo considera producciones del período
- **Sin fechas**: Considera todas las producciones históricas

---

### Paso 7: Calcular Costo Proporcional

```java
// Calcular costo proporcional basado en cantidad vendida
BigDecimal costoProporcional = cantidadProducida > 0
    ? costoTotalProduccion
        .multiply(BigDecimal.valueOf(cantidadVendida))
        .divide(BigDecimal.valueOf(cantidadProducida), 2, RoundingMode.HALF_UP)
    : BigDecimal.ZERO;
    
costoTotalProduccion = costoProporcional;
```

**Explicación línea por línea**:

1. `cantidadProducida > 0` → **Evita división por cero**

2. `costoTotalProduccion.multiply(BigDecimal.valueOf(cantidadVendida))` → 
   - Multiplica: `$160,000 × 10 unidades = $1,600,000`

3. `.divide(BigDecimal.valueOf(cantidadProducida), 2, RoundingMode.HALF_UP)` →
   - Divide: `$1,600,000 ÷ 80 unidades = $20,000`
   - `2` → Precisión de 2 decimales
   - `RoundingMode.HALF_UP` → Redondea 0.5 hacia arriba

4. `: BigDecimal.ZERO` → Si `cantidadProducida == 0`, retorna cero

**Fórmula completa**:
```
Costo Proporcional = (Costo Total × Cantidad Vendida) ÷ Cantidad Producida
```

---

### Paso 8: Calcular Costo Unitario

```java
BigDecimal costoUnitario = costoTotalProduccion.compareTo(BigDecimal.ZERO) > 0 
    && cantidadVendida > 0
    ? costoTotalProduccion.divide(BigDecimal.valueOf(cantidadVendida), 2, RoundingMode.HALF_UP)
    : BigDecimal.ZERO;
```

**Explicación**:
- `compareTo(BigDecimal.ZERO) > 0` → Verifica si es mayor que cero
- Divide el costo proporcional entre la cantidad vendida

---

### Paso 9: Calcular Utilidad y Margen

```java
BigDecimal utilidadTotal = ingresoTotal.subtract(costoTotalProduccion);

BigDecimal margenPorcentual = BigDecimal.ZERO;
if (ingresoTotal.compareTo(BigDecimal.ZERO) > 0) {
    margenPorcentual = utilidadTotal
        .multiply(BigDecimal.valueOf(100))
        .divide(ingresoTotal, 2, RoundingMode.HALF_UP);
}
```

**Explicación**:
- `utilidadTotal = ingresoTotal - costoTotalProduccion`
- `margen = (utilidad ÷ ingreso) × 100`
- Verifica que `ingresoTotal > 0` para evitar división por cero

---

### Paso 10: Crear DTO y Agregar a Lista

```java
ProductoFinancieroDTO dto = new ProductoFinancieroDTO(
    productoId,
    producto.getNombre(),
    cantidadVendida,
    ingresoTotal,
    costoUnitario,
    costoTotalProduccion,
    utilidadTotal,
    margenPorcentual
);

productosFinancieros.add(dto);
totalVentas = totalVentas.add(ingresoTotal);
totalCostos = totalCostos.add(costoTotalProduccion);
```

**Explicación**:
- Crea el DTO con todos los datos calculados
- Agrega a la lista
- **Acumula** totales para el resumen final

---

### Paso 11: Calcular Totales Globales

```java
BigDecimal utilidadNeta = totalVentas.subtract(totalCostos);

BigDecimal rentabilidadPorcentual = BigDecimal.ZERO;
if (totalVentas.compareTo(BigDecimal.ZERO) > 0) {
    rentabilidadPorcentual = utilidadNeta
        .multiply(BigDecimal.valueOf(100))
        .divide(totalVentas, 2, RoundingMode.HALF_UP);
}
```

**Explicación**:
- `utilidadNeta = totalVentas - totalCostos`
- `rentabilidad = (utilidadNeta ÷ totalVentas) × 100`

---

### Paso 12: Retornar Resultado

```java
return new ResumenFinancieroDTO(
    productosFinancieros,
    totalVentas,
    totalCostos,
    utilidadNeta,
    rentabilidadPorcentual,
    periodo
);
```

**Resultado**: Objeto completo con todos los productos y resumen consolidado.

---

## 🎮 CONTROLADOR - MANEJO DE PETICIONES

### FinancialReportController.java

**Ubicación**: `src/main/java/com/colombiarepas/arepas/controller/FinancialReportController.java`

### Paso 1: Estructura de la Clase

```java
@Controller                                      // Marca como controlador Spring
@RequestMapping("/admin/reportes-financieros")  // Ruta base
@RequiredArgsConstructor                         // Inyección de dependencias
@PreAuthorize("hasAuthority('ROLE_ADMIN')")      // Solo ADMIN puede acceder
public class FinancialReportController {

    private final FinancialReportService financialReportService;
}
```

**Explicación**:
- `@Controller` → Maneja peticiones HTTP y retorna vistas/respuestas
- `@RequestMapping` → Todas las rutas empiezan con `/admin/reportes-financieros`
- `@PreAuthorize` → **Seguridad**: Si no eres ADMIN, Spring rechaza la petición

---

### Paso 2: Método para Generar Excel

```java
@GetMapping("/excel")
public ResponseEntity<byte[]> generarReporteExcel(
        @RequestParam(required = false) String periodo,
        @RequestParam(required = false) String fecha,
        @RequestParam(required = false) Integer año,
        @RequestParam(required = false) Integer mes) throws IOException {
```

**Explicación**:
- `@GetMapping("/excel")` → Responde a `GET /admin/reportes-financieros/excel`
- `@RequestParam` → Extrae parámetros de la URL:
  - `periodo=todo` → `periodo = "todo"`
  - `fecha=2025-01-15` → `fecha = "2025-01-15"`
- `required = false` → Los parámetros son opcionales
- `ResponseEntity<byte[]>` → Retorna bytes del archivo Excel

**Ejemplo de URL**:
```
GET /admin/reportes-financieros/excel?periodo=mes&mes=1&año=2025
```

---

### Paso 3: Determinar Tipo de Reporte

```java
ResumenFinancieroDTO resumen;

if (periodo == null || periodo.isEmpty() || periodo.equals("todo")) {
    resumen = financialReportService.generarReporteTodo();
} else {
    switch (periodo.toLowerCase()) {
        case "dia":
            if (fecha != null) {
                LocalDateTime fechaDia = LocalDateTime.parse(fecha + "T00:00:00");
                resumen = financialReportService.generarReporteDia(fechaDia);
            } else {
                resumen = financialReportService.generarReporteDia(LocalDateTime.now());
            }
            break;
        // ... más casos
    }
}
```

**Explicación**:
- **Si no hay período**: Genera reporte de todo el tiempo
- **Si hay período**: Llama al método correspondiente según el tipo

---

### Paso 4: Generar Excel

```java
byte[] excelBytes = generarExcel(resumen);
```

Llama al método privado que crea el archivo Excel.

---

### Paso 5: Configurar Headers HTTP

```java
HttpHeaders headers = new HttpHeaders();
headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
String nombreArchivo = "Reporte_Financiero_" + resumen.getPeriodo().replace(" ", "_") + "_" +
        LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".xlsx";
headers.setContentDispositionFormData("attachment", nombreArchivo);
```

**Explicación**:
- `APPLICATION_OCTET_STREAM` → Tipo MIME para archivos binarios
- `Content-Disposition: attachment` → Indica que debe descargarse, no abrirse en navegador
- Nombre del archivo: `Reporte_Financiero_Mes_20250127_143022.xlsx`

---

### Paso 6: Retornar Respuesta

```java
return ResponseEntity.ok()
        .headers(headers)
        .body(excelBytes);
```

**Explicación**:
- `ResponseEntity.ok()` → Código HTTP 200 (éxito)
- `.headers(headers)` → Incluye los headers configurados
- `.body(excelBytes)` → El contenido del archivo

---

## 📊 GENERACIÓN DE EXCEL (Método Privado)

### Paso 1: Crear Workbook

```java
Workbook workbook = new XSSFWorkbook();  // Crea libro Excel nuevo
Sheet sheet = workbook.createSheet("Reporte Financiero");  // Crea hoja
```

---

### Paso 2: Definir Estilos

```java
CellStyle headerStyle = workbook.createCellStyle();
Font headerFont = workbook.createFont();
headerFont.setBold(true);
headerFont.setColor(IndexedColors.WHITE.getIndex());
headerStyle.setFont(headerFont);
headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
```

**Explicación**:
- Crea estilos reutilizables para celdas
- `headerStyle` → Fondo azul oscuro, texto blanco, negrita

---

### Paso 3: Crear Filas y Celdas

```java
int rowNum = 0;

// Título
Row titleRow = sheet.createRow(rowNum++);
Cell titleCell = titleRow.createCell(0);
titleCell.setCellValue("REPORTE FINANCIERO - COLOMBIAREPAS");
titleCell.setCellStyle(titleStyle);
sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 6));  // Une celdas
```

**Explicación**:
- `rowNum++` → Incrementa número de fila automáticamente
- `setCellValue()` → Establece el texto
- `addMergedRegion()` → Une varias celdas en una

---

### Paso 4: Iterar Sobre Productos

```java
for (var producto : resumen.getProductos()) {
    Row row = sheet.createRow(rowNum++);
    
    row.createCell(0).setCellValue(producto.getProductoNombre());
    row.createCell(1).setCellValue(producto.getCantidadVendida());
    row.createCell(2).setCellValue(producto.getIngresoTotal().doubleValue());
    // ... más celdas
}
```

**Explicación**:
- Crea una fila por cada producto
- `.doubleValue()` → Convierte `BigDecimal` a `double` (requerido por Apache POI)

---

### Paso 5: Convertir a Bytes

```java
ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
workbook.write(outputStream);
workbook.close();
return outputStream.toByteArray();
```

**Explicación**:
- `ByteArrayOutputStream` → Buffer en memoria
- `workbook.write()` → Escribe Excel al buffer
- `.toByteArray()` → Convierte a array de bytes para enviar por HTTP

---

**Próxima Guía**: "Guía de Flujos de Datos y Conexiones"



