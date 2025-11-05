# 🏗️ GUÍA DE ARQUITECTURA DEL SISTEMA COLOMBIAREPAS

## 📋 ÍNDICE
1. [Arquitectura General](#arquitectura-general)
2. [Capas del Sistema](#capas-del-sistema)
3. [Tecnologías Utilizadas](#tecnologías-utilizadas)
4. [Estructura de Paquetes](#estructura-de-paquetes)
5. [Flujo de Peticiones](#flujo-de-peticiones)
6. [Base de Datos](#base-de-datos)

---

## 🏛️ ARQUITECTURA GENERAL

El sistema sigue el patrón **MVC (Model-View-Controller)** con una arquitectura en capas:

```
┌─────────────────────────────────────────────────────────┐
│                    CAPA DE PRESENTACIÓN                  │
│  (Thymeleaf Templates + HTML/CSS/JavaScript)            │
└─────────────────────────────────────────────────────────┘
                         ↕
┌─────────────────────────────────────────────────────────┐
│                    CAPA DE CONTROLADORES                 │
│  (@Controller - Maneja peticiones HTTP)                 │
└─────────────────────────────────────────────────────────┘
                         ↕
┌─────────────────────────────────────────────────────────┐
│                    CAPA DE SERVICIOS                      │
│  (@Service - Lógica de negocio)                         │
└─────────────────────────────────────────────────────────┘
                         ↕
┌─────────────────────────────────────────────────────────┐
│                    CAPA DE REPOSITORIOS                   │
│  (JPA Repository - Acceso a datos)                      │
└─────────────────────────────────────────────────────────┘
                         ↕
┌─────────────────────────────────────────────────────────┐
│                    BASE DE DATOS                          │
│  (MySQL - Almacenamiento persistente)                    │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 CAPAS DEL SISTEMA

### 1. **CAPA DE PRESENTACIÓN (View Layer)**

**Ubicación**: `src/main/resources/templates/`

**Responsabilidades**:
- Renderizar HTML usando Thymeleaf
- Mostrar formularios y datos al usuario
- Recibir interacciones del usuario

**Ejemplo**:
```html
<!-- templates/admin/reports.html -->
<div th:if="${notificaciones != null}">
    <span th:text="${contadorNotificaciones}"></span>
</div>
```

**Características**:
- Templates Thymeleaf con sintaxis `th:*`
- Integración con Spring Security (`sec:*`)
- Estilos CSS y JavaScript para interactividad

---

### 2. **CAPA DE CONTROLADORES (Controller Layer)**

**Ubicación**: `src/main/java/com/colombiarepas/arepas/controller/`

**Responsabilidades**:
- Recibir peticiones HTTP (GET, POST, PUT, DELETE)
- Validar datos de entrada
- Llamar a servicios apropiados
- Preparar datos para la vista
- Devolver respuestas (HTML, JSON, archivos)

**Ejemplo**:
```java
@Controller
@RequestMapping("/admin/reportes-financieros")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class FinancialReportController {
    
    private final FinancialReportService financialReportService;
    
    @GetMapping("/excel")
    public ResponseEntity<byte[]> generarReporteExcel(
            @RequestParam(required = false) String periodo) {
        // Lógica aquí
    }
}
```

**Anotaciones Clave**:
- `@Controller`: Marca la clase como controlador
- `@RequestMapping`: Define la ruta base
- `@GetMapping/@PostMapping`: Define el método HTTP y ruta específica
- `@PreAuthorize`: Control de acceso (Spring Security)
- `@RequiredArgsConstructor`: Genera constructor con dependencias (Lombok)

---

### 3. **CAPA DE SERVICIOS (Service Layer)**

**Ubicación**: `src/main/java/com/colombiarepas/arepas/service/`

**Responsabilidades**:
- Contener la lógica de negocio
- Orquestar operaciones complejas
- Validar reglas de negocio
- Manejar transacciones (`@Transactional`)

**Ejemplo**:
```java
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FinancialReportService {
    
    private final OrderItemRepository orderItemRepository;
    private final ProduccionRepository produccionRepository;
    
    public ResumenFinancieroDTO generarReporte(LocalDateTime inicio, 
                                              LocalDateTime fin, 
                                              String periodo) {
        // Lógica de negocio aquí
    }
}
```

**Características**:
- `@Service`: Marca como servicio Spring
- `@Transactional`: Maneja transacciones de base de datos
- `readOnly = true`: Para operaciones de solo lectura

---

### 4. **CAPA DE REPOSITORIOS (Repository Layer)**

**Ubicación**: `src/main/java/com/colombiarepas/arepas/repository/`

**Responsabilidades**:
- Abstraer acceso a base de datos
- Definir consultas personalizadas
- Mapear entidades a tablas

**Ejemplo**:
```java
@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    @Query("SELECT oi.producto.id, SUM(oi.cantidad), SUM(oi.subtotal) " +
           "FROM OrderItem oi JOIN oi.pedido p " +
           "WHERE p.fecha >= :fechaInicio AND p.fecha <= :fechaFin " +
           "GROUP BY oi.producto.id")
    List<Object[]> findVentasPorProducto(@Param("fechaInicio") LocalDateTime inicio,
                                         @Param("fechaFin") LocalDateTime fin);
}
```

**Características**:
- Extiende `JpaRepository<T, ID>`: Proporciona CRUD básico
- `@Query`: Consultas personalizadas con JPQL
- `@Param`: Parámetros nombrados en consultas

---

### 5. **CAPA DE MODELOS (Model Layer)**

**Ubicación**: `src/main/java/com/colombiarepas/arepas/model/`

**Responsabilidades**:
- Representar entidades de negocio
- Mapear a tablas de base de datos
- Definir relaciones entre entidades

**Ejemplo**:
```java
@Entity
@Table(name = "pedidos")
@Data
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    private List<OrderItem> items;
}
```

**Anotaciones JPA**:
- `@Entity`: Marca como entidad JPA
- `@Table`: Nombre de tabla en BD
- `@Id`: Clave primaria
- `@OneToMany/@ManyToOne`: Relaciones entre entidades
- `@Data`: Genera getters/setters (Lombok)

---

## 🛠️ TECNOLOGÍAS UTILIZADAS

### Backend:
- **Spring Boot 3.5.7**: Framework principal
- **Spring Data JPA**: Abstracción de acceso a datos
- **Spring Security**: Autenticación y autorización
- **Thymeleaf**: Motor de plantillas
- **MySQL**: Base de datos relacional
- **Lombok**: Reducción de código boilerplate

### Frontend:
- **HTML5/CSS3**: Estructura y estilos
- **JavaScript**: Interactividad
- **Bootstrap**: Framework CSS (opcional)
- **Chart.js**: Gráficos y visualizaciones

### Librerías Especializadas:
- **Apache POI**: Generación de Excel
- **iText7**: Generación de PDF
- **Spring Mail**: Envío de correos

---

## 📁 ESTRUCTURA DE PAQUETES

```
com.colombiarepas.arepas/
│
├── config/              # Configuraciones
│   ├── SecurityConfig.java
│   └── DataInit.java
│
├── controller/          # Controladores HTTP
│   ├── HomeController.java
│   ├── OrderController.java
│   ├── ProductController.java
│   ├── FinancialReportController.java
│   └── ...
│
├── service/            # Lógica de negocio
│   ├── ProductService.java
│   ├── OrderService.java
│   ├── FinancialReportService.java
│   └── ...
│
├── repository/         # Acceso a datos
│   ├── ProductRepository.java
│   ├── OrderRepository.java
│   ├── OrderItemRepository.java
│   └── ...
│
├── model/             # Entidades JPA
│   ├── Product.java
│   ├── Order.java
│   ├── OrderItem.java
│   └── ...
│
├── dto/               # Objetos de transferencia
│   ├── ProductoFinancieroDTO.java
│   └── ResumenFinancieroDTO.java
│
└── resources/
    ├── templates/     # Vistas Thymeleaf
    ├── static/        # Archivos estáticos
    └── application.properties
```

---

## 🔄 FLUJO DE PETICIONES

### Ejemplo: Generar Reporte Financiero

```
1. Usuario hace clic en "Generar Excel"
   ↓
2. Navegador envía GET /admin/reportes-financieros/excel?periodo=mes
   ↓
3. Spring Security valida autenticación y rol ADMIN
   ↓
4. FinancialReportController.generarReporteExcel() recibe la petición
   ↓
5. Controller llama a FinancialReportService.generarReporteMes()
   ↓
6. Service consulta OrderItemRepository.findVentasPorProducto()
   ↓
7. Service consulta ProduccionRepository.findCostoTotalProduccionPorProducto()
   ↓
8. Service realiza cálculos financieros
   ↓
9. Service retorna ResumenFinancieroDTO
   ↓
10. Controller genera Excel usando Apache POI
    ↓
11. Controller retorna ResponseEntity<byte[]> con archivo Excel
    ↓
12. Navegador descarga el archivo
```

---

## 🗄️ BASE DE DATOS

### Relaciones Principales:

```
users (Usuarios)
  ↓ 1:N
pedidos (Pedidos)
  ↓ 1:N
pedido_items (Items del Pedido)
  ↓ N:1
productos (Productos)

productos (Productos)
  ↓ 1:N
producciones (Producciones)
  ↓ 1:N
produccion_detalles (Detalles de Producción)
  ↓ N:1
lotes_insumos (Lotes de Insumos)
```

### Tablas Clave:

1. **pedidos**: Almacena información de compras
2. **pedido_items**: Detalle de productos en cada pedido
3. **producciones**: Registro de producciones realizadas
4. **produccion_detalles**: Costos detallados por lote usado
5. **productos**: Catálogo de productos

---

## 🔐 SEGURIDAD

### Roles del Sistema:
- **ROLE_ADMIN**: Acceso completo al sistema
- **ROLE_CLIENTE**: Acceso a compras y pedidos propios
- **ROLE_INVITADO**: Solo lectura del catálogo

### Protección de Rutas:
```java
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class FinancialReportController { ... }
```

---

## 📊 TRANSACCIONES

### Niveles de Transacción:

1. **ReadOnly**: Para consultas (más eficiente)
```java
@Transactional(readOnly = true)
public ResumenFinancieroDTO generarReporte() { ... }
```

2. **ReadWrite**: Para modificaciones
```java
@Transactional
public Product guardar(Product producto) { ... }
```

---

## 🎯 PRINCIPIOS DE DISEÑO

1. **Separación de Responsabilidades**: Cada capa tiene una función específica
2. **Inversión de Dependencias**: Los controladores dependen de servicios, no de repositorios directamente
3. **DRY (Don't Repeat Yourself)**: Uso de Lombok y anotaciones
4. **SOLID**: Principios aplicados en la estructura del código

---

**Próxima Guía**: "Guía de Código: Reportes Financieros - Paso a Paso"



