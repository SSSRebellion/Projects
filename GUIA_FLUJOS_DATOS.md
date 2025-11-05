# 🔄 GUÍA DE FLUJOS DE DATOS Y CONEXIONES

## 📋 ÍNDICE
1. [Flujo Completo de Datos](#flujo-completo-de-datos)
2. [Conexión entre Componentes](#conexión-entre-componentes)
3. [Ciclo de Vida de una Petición](#ciclo-de-vida-de-una-petición)
4. [Dependencias entre Capas](#dependencias-entre-capas)
5. [Inyección de Dependencias](#inyección-de-dependencias)

---

## 🔄 FLUJO COMPLETO DE DATOS

### Ejemplo: Generar Reporte Financiero Mensual

```
┌─────────────────────────────────────────────────────────┐
│  1. USUARIO (Navegador)                                 │
│  Accede a: /admin/reportes                             │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  2. SPRING SECURITY                                     │
│  Verifica: ¿Usuario autenticado?                       │
│  Verifica: ¿Tiene rol ROLE_ADMIN?                      │
│  ✓ Autorizado → Continúa                                │
│  ✗ No autorizado → Redirige a /login                   │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  3. REPORT CONTROLLER (reports.html)                    │
│  Renderiza vista con formulario de selección           │
│  Usuario selecciona: Periodo = "Mes", Mes = 1, Año = 2025│
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  4. JAVASCRIPT (generarReporteExcel())                 │
│  Construye URL:                                         │
│  /admin/reportes-financieros/excel?periodo=mes&mes=1&año=2025│
│  window.location.href = url;                            │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  5. SPRING MVC DISPATCHER                               │
│  Recibe: GET /admin/reportes-financieros/excel          │
│  Busca controlador que maneje esta ruta                 │
│  Encuentra: FinancialReportController                    │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  6. FINANCIAL REPORT CONTROLLER                          │
│  @GetMapping("/excel")                                  │
│  Parámetros: periodo="mes", mes=1, año=2025             │
│  Determina: generarReporteMes(2025, 1)                  │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  7. FINANCIAL REPORT SERVICE                            │
│  generarReporteMes(2025, 1)                             │
│  Calcula: fechaInicio = 2025-01-01 00:00:00            │
│  Calcula: fechaFin = 2025-01-31 23:59:59               │
│  Llama: generarReporte(inicio, fin, "Mes")             │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  8. ORDER ITEM REPOSITORY                               │
│  findVentasPorProducto(fechaInicio, fechaFin)          │
│  Ejecuta SQL:                                           │
│  SELECT producto_id, SUM(cantidad), SUM(subtotal)      │
│  FROM pedido_items ...                                  │
│  WHERE fecha BETWEEN '2025-01-01' AND '2025-01-31'       │
│  Retorna: List<Object[]>                                │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  9. BASE DE DATOS (MySQL)                               │
│  Ejecuta consulta SQL                                   │
│  Retorna resultados:                                    │
│  [1, 10, 30000]  ← producto 1, 10 unidades, $30,000   │
│  [2, 5, 15000]   ← producto 2, 5 unidades, $15,000    │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  10. FINANCIAL REPORT SERVICE                           │
│  Recibe: List<Object[]> con ventas                     │
│  PARA CADA producto vendido:                           │
│    - Obtiene Product de ProductRepository               │
│    - Consulta costos de ProduccionRepository            │
│    - Calcula costo proporcional                         │
│    - Calcula utilidad y margen                          │
│    - Crea ProductoFinancieroDTO                          │
│  Retorna: ResumenFinancieroDTO                          │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  11. FINANCIAL REPORT CONTROLLER                        │
│  Recibe: ResumenFinancieroDTO                           │
│  Llama: generarExcel(resumen)                           │
│  Crea archivo Excel con Apache POI                      │
│  Retorna: ResponseEntity<byte[]>                        │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│  12. NAVEGADOR                                          │
│  Recibe: HTTP 200 OK + archivo Excel                    │
│  Descarga automáticamente:                              │
│  Reporte_Financiero_Mes_20250127_143022.xlsx           │
└─────────────────────────────────────────────────────────┘
```

---

## 🔗 CONEXIÓN ENTRE COMPONENTES

### Diagrama de Dependencias

```
┌─────────────────────────────────────────────────────────┐
│                    VISTA (Thymeleaf)                    │
│  reports.html                                           │
│  - Renderiza formulario                                 │
│  - JavaScript construye URL                            │
└─────────────────────────────────────────────────────────┘
                         ↓ llama
┌─────────────────────────────────────────────────────────┐
│                  CONTROLADOR (Spring MVC)                │
│  FinancialReportController                             │
│  - Recibe petición HTTP                                 │
│  - Valida parámetros                                    │
│  - Llama a servicio                                     │
│  - Genera Excel                                         │
│  - Retorna respuesta                                    │
└─────────────────────────────────────────────────────────┘
         ↓ usa                    ↓ usa
┌─────────────────────┐  ┌─────────────────────┐
│     SERVICIO        │  │    SERVICIO          │
│ FinancialReport     │  │ Excel Generator      │
│ Service             │  │ (método privado)     │
│ - Orquesta lógica   │  │ - Crea Excel         │
│ - Calcula valores   │  │ - Aplica estilos     │
│ - Retorna DTOs      │  │ - Retorna bytes      │
└─────────────────────┘  └─────────────────────┘
         ↓ usa
┌─────────────────────────────────────────────────────────┐
│                 REPOSITORIOS (Spring Data JPA)          │
│  OrderItemRepository                                    │
│  ProduccionRepository                                  │
│  ProductRepository                                     │
│  - Consultas a BD                                       │
│  - Retorna entidades/DTOs                               │
└─────────────────────────────────────────────────────────┘
                         ↓ consulta
┌─────────────────────────────────────────────────────────┐
│                    BASE DE DATOS                        │
│  MySQL                                                  │
│  - Tablas: pedidos, pedido_items, producciones, etc.    │
└─────────────────────────────────────────────────────────┘
```

---

## 🔄 CICLO DE VIDA DE UNA PETICIÓN

### Fase 1: Inicialización (Al iniciar aplicación)

```
1. Spring Boot inicia
   ↓
2. Lee application.properties
   ↓
3. Configura conexión a MySQL
   ↓
4. Escanea @Component, @Service, @Controller, @Repository
   ↓
5. Crea instancias (beans) de cada clase
   ↓
6. Inyecta dependencias (@Autowired o @RequiredArgsConstructor)
   ↓
7. Aplicación lista para recibir peticiones
```

**Ejemplo de Inyección**:
```java
// Spring crea automáticamente:
FinancialReportService service = new FinancialReportService(
    orderItemRepository,    // ← Spring inyecta automáticamente
    produccionRepository,   // ← Spring inyecta automáticamente
    productRepository       // ← Spring inyecta automáticamente
);

FinancialReportController controller = new FinancialReportController(
    service  // ← Spring inyecta automáticamente
);
```

---

### Fase 2: Procesamiento de Petición

```
1. Usuario hace clic en botón
   ↓
2. JavaScript construye URL
   ↓
3. Navegador envía GET request
   ↓
4. Spring Security intercepta
   ↓
5. Verifica autenticación/autorización
   ↓
6. Spring MVC Dispatcher encuentra controlador
   ↓
7. Controlador ejecuta método
   ↓
8. Método llama a servicio
   ↓
9. Servicio llama a repositorios
   ↓
10. Repositorios ejecutan SQL
    ↓
11. Base de datos retorna resultados
    ↓
12. Resultados suben por las capas:
    BD → Repository → Service → Controller
    ↓
13. Controller genera respuesta (Excel)
    ↓
14. Navegador recibe archivo
    ↓
15. Descarga automática
```

---

### Fase 3: Transacciones

**Lectura (ReadOnly)**:
```java
@Transactional(readOnly = true)
public ResumenFinancieroDTO generarReporte() {
    // Spring abre conexión a BD
    // Ejecuta consultas SELECT
    // NO hace COMMIT (más eficiente)
    // Cierra conexión
}
```

**Escritura**:
```java
@Transactional
public Product guardar(Product producto) {
    // Spring abre conexión a BD
    // Ejecuta INSERT/UPDATE
    // Hace COMMIT automáticamente
    // Si hay error → ROLLBACK automático
    // Cierra conexión
}
```

---

## 📊 DEPENDENCIAS ENTRE CAPAS

### Regla de Dependencias (SOLID)

```
✅ PERMITIDO:
Vista → Controller → Service → Repository → BD

❌ PROHIBIDO:
Service → Controller  (Service no debe conocer Controller)
Repository → Service  (Repository no debe conocer Service)
Vista → Service       (Vista debe ir solo a Controller)
```

### Ejemplo Correcto:

```java
// ✅ CORRECTO
@Controller
public class FinancialReportController {
    private final FinancialReportService service;  // Controller depende de Service
}

@Service
public class FinancialReportService {
    private final OrderItemRepository repository;  // Service depende de Repository
}

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    // Repository NO depende de nadie (solo JPA)
}
```

### Ejemplo Incorrecto:

```java
// ❌ INCORRECTO
@Service
public class FinancialReportService {
    private final FinancialReportController controller;  // Service NO debe depender de Controller
}
```

---

## 💉 INYECCIÓN DE DEPENDENCIAS

### ¿Qué es?

**Inyección de Dependencias (DI)** = Spring proporciona automáticamente las dependencias necesarias sin que tú las crees manualmente.

### Sin Inyección (Manual):

```java
// ❌ MAL - Acoplamiento fuerte
public class FinancialReportService {
    private OrderItemRepository repository;
    
    public FinancialReportService() {
        this.repository = new OrderItemRepository();  // Creas manualmente
    }
}
```

**Problemas**:
- Difícil de testear (no puedes mockear)
- Acoplamiento fuerte
- Difícil cambiar implementaciones

---

### Con Inyección (Spring):

```java
// ✅ BIEN - Spring inyecta automáticamente
@Service
@RequiredArgsConstructor
public class FinancialReportService {
    private final OrderItemRepository repository;
    // Spring automáticamente crea e inyecta OrderItemRepository
}
```

**Ventajas**:
- Fácil de testear (puedes inyectar mocks)
- Bajo acoplamiento
- Fácil cambiar implementaciones

---

### Cómo Funciona la Inyección

```
1. Spring escanea @Service, @Repository, @Controller
   ↓
2. Detecta campos marcados con @Autowired o final
   ↓
3. Busca beans que coincidan con el tipo
   ↓
4. Crea instancia si no existe (Singleton por defecto)
   ↓
5. Inyecta en el constructor o campo
   ↓
6. Listo para usar
```

**Ejemplo**:
```java
// Spring ve esto:
@Service
public class FinancialReportService {
    private final OrderItemRepository repository;  // ← Necesita OrderItemRepository
}

// Spring busca:
@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    // ← Encuentra esta interfaz
}

// Spring crea proxy (implementación automática de JPA)
// Spring inyecta en FinancialReportService
```

---

## 🔄 FLUJO DE DATOS ENTRE CAPAS

### Capa 1: Vista → Controlador

```html
<!-- Vista (Thymeleaf) -->
<button onclick="generarReporteExcel()">Generar Excel</button>

<script>
function generarReporteExcel() {
    const url = '/admin/reportes-financieros/excel?periodo=mes&mes=1&año=2025';
    window.location.href = url;  // ← Envía GET request
}
</script>
```

```java
// Controlador recibe
@GetMapping("/excel")
public ResponseEntity<byte[]> generarReporteExcel(
    @RequestParam String periodo,  // ← Recibe "mes"
    @RequestParam Integer mes,      // ← Recibe 1
    @RequestParam Integer año       // ← Recibe 2025
) { ... }
```

---

### Capa 2: Controlador → Servicio

```java
// Controlador llama a servicio
ResumenFinancieroDTO resumen = financialReportService
    .generarReporteMes(año, mes);  // ← Pasa datos al servicio
```

```java
// Servicio recibe y procesa
public ResumenFinancieroDTO generarReporteMes(int año, int mes) {
    LocalDateTime inicio = LocalDateTime.of(año, mes, 1, 0, 0);
    LocalDateTime fin = inicio.plusMonths(1).minusDays(1).with(LocalTime.MAX);
    return generarReporte(inicio, fin, "Mes");
}
```

---

### Capa 3: Servicio → Repositorio

```java
// Servicio llama a repositorio
List<Object[]> ventas = orderItemRepository
    .findVentasPorProducto(fechaInicio, fechaFin);  // ← Consulta BD
```

```java
// Repositorio ejecuta SQL
@Query("SELECT ... FROM OrderItem ...")
List<Object[]> findVentasPorProducto(...);  // ← Retorna datos de BD
```

---

### Capa 4: Repositorio → Base de Datos

```sql
-- Repositorio genera SQL equivalente
SELECT oi.producto_id, SUM(oi.cantidad), SUM(oi.subtotal)
FROM pedido_items oi
JOIN pedidos p ON oi.pedido_id = p.id
WHERE p.fecha >= '2025-01-01' AND p.fecha <= '2025-01-31'
GROUP BY oi.producto_id
```

**Resultado en BD**:
```
producto_id | cantidad | subtotal
----------- | -------- | ---------
1           | 10       | 30000
2           | 5        | 15000
```

---

### Capa 5: Base de Datos → Repositorio

```java
// BD retorna resultados
// Repositorio los convierte a List<Object[]>
[
    [1L, 10, new BigDecimal("30000")],
    [2L, 5, new BigDecimal("15000")]
]
```

---

### Capa 6: Repositorio → Servicio

```java
// Servicio recibe datos
for (Object[] venta : ventasPorProducto) {
    Long productoId = ((Number) venta[0]).longValue();      // 1L
    Integer cantidad = ((Number) venta[1]).intValue();       // 10
    BigDecimal ingreso = (BigDecimal) venta[2];             // 30000
    
    // Procesa cada producto...
}
```

---

### Capa 7: Servicio → Controlador

```java
// Servicio retorna DTO completo
ResumenFinancieroDTO resumen = new ResumenFinancieroDTO(
    productosFinancieros,  // Lista de productos procesados
    totalVentas,           // Suma total
    totalCostos,           // Suma total
    utilidadNeta,          // Diferencia
    rentabilidadPorcentual,// Porcentaje
    periodo                // "Mes"
);

return resumen;  // ← Retorna al controlador
```

---

### Capa 8: Controlador → Vista/Navegador

```java
// Controlador genera Excel
byte[] excelBytes = generarExcel(resumen);

// Retorna archivo
return ResponseEntity.ok()
    .headers(headers)
    .body(excelBytes);  // ← Navegador descarga
```

---

## 🎯 RESUMEN DE CONEXIONES

### Flujo de Datos:
```
Vista → Controller → Service → Repository → BD
                                    ↓
                              BD → Repository → Service → Controller → Vista
```

### Flujo de Control:
```
Usuario → JavaScript → Controller → Service → Repository → BD
                                                              ↓
                                    Excel ← Controller ← Service ← Repository ← BD
```

### Inyección de Dependencias:
```
Spring Container
    ↓ crea
FinancialReportController
    ↓ necesita
FinancialReportService
    ↓ necesita
OrderItemRepository, ProduccionRepository, ProductRepository
    ↓ Spring crea automáticamente
Instancias listas para usar
```

---

**Próxima Guía**: "Guía de Entidades y Relaciones de Base de Datos"



