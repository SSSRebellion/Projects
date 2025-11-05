# 🗄️ GUÍA DE ENTIDADES Y RELACIONES DE BASE DE DATOS

## 📋 ÍNDICE
1. [Modelo de Datos General](#modelo-de-datos-general)
2. [Entidades Principales](#entidades-principales)
3. [Relaciones entre Entidades](#relaciones-entre-entidades)
4. [Mapeo JPA](#mapeo-jpa)
5. [Consultas y Relaciones](#consultas-y-relaciones)

---

## 🗄️ MODELO DE DATOS GENERAL

### Diagrama ER (Entidad-Relación)

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│    USER     │         │    ORDER     │         │ ORDER_ITEM  │
│  (usuarios) │────1:N──│  (pedidos)   │────1:N──│(items_pedido)│
└─────────────┘         └──────────────┘         └─────────────┘
                                                          │
                                                          │ N:1
                                                          ↓
                                                  ┌─────────────┐
                                                  │   PRODUCT   │
                                                  │  (productos)│
                                                  └─────────────┘
                                                          │
                                                          │ 1:N
                                                          ↓
                                                  ┌─────────────┐
                                                  │ PRODUCCION  │
                                                  │(producciones)│
                                                  └─────────────┘
                                                          │
                                                          │ 1:N
                                                          ↓
                                                  ┌─────────────┐
                                                  │PRODUCCION_  │
                                                  │  DETALLE    │
                                                  │(detalles)   │
                                                  └─────────────┘
                                                          │
                                                          │ N:1
                                                          ↓
                                                  ┌─────────────┐
                                                  │LOTE_INSUMO  │
                                                  │(lotes_insumos)│
                                                  └─────────────┘
```

---

## 📦 ENTIDADES PRINCIPALES

### 1. USER (Usuario)

**Tabla**: `users`

```java
@Entity
@Table(name = "users")
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String email;
    private String password;
    private String nombre;
    
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "user_roles",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    private Set<Role> roles;
}
```

**Explicación**:
- `@Id` → Clave primaria
- `@GeneratedValue(strategy = GenerationType.IDENTITY)` → Auto-incremento en MySQL
- `@ManyToMany` → Un usuario puede tener varios roles, un rol puede tener varios usuarios
- `@JoinTable` → Tabla intermedia `user_roles` que conecta usuarios y roles

**Tabla en BD**:
```sql
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(255),
    ...
);
```

---

### 2. ORDER (Pedido)

**Tabla**: `pedidos`

```java
@Entity
@Table(name = "pedidos")
@Data
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private LocalDateTime fecha = LocalDateTime.now();
    private BigDecimal total;
    
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User usuario;
    
    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    private List<OrderItem> items;
}
```

**Explicación**:
- `@ManyToOne` → Muchos pedidos pertenecen a UN usuario
- `@JoinColumn(name = "user_id")` → Columna en tabla `pedidos` que referencia `users.id`
- `@OneToMany` → Un pedido tiene MUCHOS items
- `mappedBy = "pedido"` → La relación está mapeada desde `OrderItem.pedido`
- `cascade = CascadeType.ALL` → Si eliminas pedido, elimina items automáticamente

**Tabla en BD**:
```sql
CREATE TABLE pedidos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10,2) NOT NULL,
    user_id BIGINT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

**Relación**:
```
User (1) ────────< (N) Order
```

---

### 3. ORDER_ITEM (Item de Pedido)

**Tabla**: `pedido_items`

```java
@Entity
@Table(name = "pedido_items")
@Data
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private int cantidad;
    private BigDecimal subtotal;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = true)
    private Product producto;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pedido_id")
    private Order pedido;
}
```

**Explicación**:
- `@ManyToOne` → Muchos items pertenecen a UN pedido y UN producto
- `fetch = FetchType.LAZY` → No carga producto/pedido hasta que se acceda (más eficiente)
- `nullable = true` → Permite items sin producto (por si se elimina producto después)

**Tabla en BD**:
```sql
CREATE TABLE pedido_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cantidad INT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    producto_id BIGINT,
    pedido_id BIGINT NOT NULL,
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
);
```

**Relaciones**:
```
Order (1) ────────< (N) OrderItem ────────> (N) Product (1)
```

---

### 4. PRODUCT (Producto)

**Tabla**: `productos`

```java
@Entity
@Table(name = "productos")
@Data
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String nombre;
    private BigDecimal precio;
    private Integer stock = 0;
    
    @OneToMany(mappedBy = "producto", fetch = FetchType.LAZY)
    private List<OrderItem> items;
    
    @OneToMany(mappedBy = "producto", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Produccion> producciones;
}
```

**Explicación**:
- `@OneToMany` → Un producto tiene muchos items de pedido y muchas producciones
- `mappedBy` → La relación está mapeada desde el lado opuesto (`OrderItem.producto`)
- `fetch = FetchType.LAZY` → No carga automáticamente (solo cuando se accede)

**Tabla en BD**:
```sql
CREATE TABLE productos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    stock INT DEFAULT 0,
    ...
);
```

---

### 5. PRODUCCION (Producción)

**Tabla**: `producciones`

```java
@Entity
@Table(name = "producciones")
@Data
public class Produccion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = false)
    private Product producto;
    
    private Integer cantidadProducida;
    private BigDecimal costoTotal = BigDecimal.ZERO;
    private LocalDateTime fechaProduccion = LocalDateTime.now();
    
    @OneToMany(mappedBy = "produccion", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProduccionDetalle> detalles;
}
```

**Explicación**:
- `@ManyToOne` → Muchas producciones pertenecen a UN producto
- `cascade = CascadeType.ALL` → Si eliminas producción, elimina detalles
- `orphanRemoval = true` → Si quitas un detalle de la lista, se elimina de BD

**Tabla en BD**:
```sql
CREATE TABLE producciones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    producto_id BIGINT NOT NULL,
    cantidad_producida INT NOT NULL,
    costo_total DECIMAL(10,2) DEFAULT 0,
    fecha_produccion DATETIME NOT NULL,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);
```

**Relación**:
```
Product (1) ────────< (N) Produccion
```

---

### 6. PRODUCCION_DETALLE (Detalle de Producción)

**Tabla**: `produccion_detalles`

```java
@Entity
@Table(name = "produccion_detalles")
@Data
public class ProduccionDetalle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "produccion_id", nullable = false)
    private Produccion produccion;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lote_insumo_id", nullable = false)
    private LoteInsumo loteInsumo;
    
    private Double cantidadUtilizada;
    private BigDecimal costoUnitario;
    private BigDecimal costoTotal;
}
```

**Explicación**:
- `@ManyToOne` → Muchos detalles pertenecen a UNA producción y UN lote de insumo
- Guarda histórico: qué lotes se usaron y cuánto costó cada uno

**Tabla en BD**:
```sql
CREATE TABLE produccion_detalles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    produccion_id BIGINT NOT NULL,
    lote_insumo_id BIGINT NOT NULL,
    cantidad_utilizada DOUBLE NOT NULL,
    costo_unitario DECIMAL(10,2),
    costo_total DECIMAL(10,2),
    FOREIGN KEY (produccion_id) REFERENCES producciones(id),
    FOREIGN KEY (lote_insumo_id) REFERENCES lotes_insumos(id)
);
```

**Relaciones**:
```
Produccion (1) ────────< (N) ProduccionDetalle ────────> (N) LoteInsumo (1)
```

---

## 🔗 RELACIONES ENTRE ENTIDADES

### Tipos de Relaciones JPA

#### 1. @OneToMany (Uno a Muchos)

```java
@OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
private List<OrderItem> items;
```

**Significado**:
- **Un** pedido tiene **muchos** items
- `mappedBy` → La relación está controlada desde `OrderItem.pedido`
- `cascade` → Operaciones en pedido se propagan a items

**Ejemplo**:
```java
Order pedido = new Order();
pedido.setItems(Arrays.asList(item1, item2, item3));
orderRepository.save(pedido);  // Guarda pedido E items automáticamente
```

---

#### 2. @ManyToOne (Muchos a Uno)

```java
@ManyToOne
@JoinColumn(name = "pedido_id")
private Order pedido;
```

**Significado**:
- **Muchos** items pertenecen a **un** pedido
- `@JoinColumn` → Columna en tabla `pedido_items` que referencia `pedidos.id`

**Ejemplo**:
```java
OrderItem item = new OrderItem();
item.setPedido(pedido);  // Establece relación
item.setCantidad(5);
orderItemRepository.save(item);  // Guarda item con referencia a pedido
```

---

#### 3. @ManyToMany (Muchos a Muchos)

```java
@ManyToMany
@JoinTable(
    name = "user_roles",
    joinColumns = @JoinColumn(name = "user_id"),
    inverseJoinColumns = @JoinColumn(name = "role_id")
)
private Set<Role> roles;
```

**Significado**:
- Un usuario tiene muchos roles
- Un rol pertenece a muchos usuarios
- Se necesita tabla intermedia `user_roles`

**Tabla Intermedia**:
```sql
CREATE TABLE user_roles (
    user_id BIGINT,
    role_id BIGINT,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (role_id) REFERENCES roles(id)
);
```

---

## 🗺️ MAPEO JPA

### Anotaciones de Mapeo

#### @Entity
```java
@Entity
@Table(name = "pedidos")
public class Order { ... }
```

**Significado**:
- Marca la clase como entidad JPA
- `@Table(name = "pedidos")` → Nombre de tabla en BD (opcional, usa nombre de clase si no se especifica)

---

#### @Id y @GeneratedValue

```java
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;
```

**Significado**:
- `@Id` → Clave primaria
- `GenerationType.IDENTITY` → Usa AUTO_INCREMENT de MySQL

**Otras estrategias**:
- `GenerationType.SEQUENCE` → Usa secuencia (Oracle, PostgreSQL)
- `GenerationType.TABLE` → Usa tabla de secuencias

---

#### @Column

```java
@Column(name = "costo_total", precision = 10, scale = 2, nullable = false)
private BigDecimal costoTotal;
```

**Significado**:
- `name` → Nombre de columna en BD
- `precision` → Total de dígitos (10)
- `scale` → Decimales (2) → DECIMAL(10,2)
- `nullable` → Si permite NULL

---

#### @JoinColumn

```java
@ManyToOne
@JoinColumn(name = "producto_id", nullable = false)
private Product producto;
```

**Significado**:
- `name` → Nombre de columna FK en BD
- `nullable` → Si permite NULL

**Resultado en BD**:
```sql
CREATE TABLE pedido_items (
    ...
    producto_id BIGINT NOT NULL,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);
```

---

## 🔍 CONSULTAS Y RELACIONES

### Fetch Types

#### EAGER (Ansioso)

```java
@ManyToOne(fetch = FetchType.EAGER)
private Product producto;
```

**Significado**:
- Carga el producto **inmediatamente** cuando cargas OrderItem
- **Ventaja**: Siempre disponible
- **Desventaja**: Más lento, carga datos innecesarios

**SQL Generado**:
```sql
SELECT oi.*, p.* 
FROM pedido_items oi
LEFT JOIN productos p ON oi.producto_id = p.id
WHERE oi.id = 1;
```

---

#### LAZY (Perezoso)

```java
@ManyToOne(fetch = FetchType.LAZY)
private Product producto;
```

**Significado**:
- Carga el producto **solo cuando lo accedes**
- **Ventaja**: Más rápido, carga solo lo necesario
- **Desventaja**: Puede lanzar `LazyInitializationException` si accedes fuera de transacción

**Ejemplo**:
```java
OrderItem item = orderItemRepository.findById(1L);  // No carga producto
Product producto = item.getProducto();  // ← Aquí carga producto (si está en transacción)
```

---

### Consultas con JOIN

#### Consulta Simple

```java
@Query("SELECT o FROM Order o")
List<Order> findAll();
```

**SQL Generado**:
```sql
SELECT * FROM pedidos;
```

---

#### Consulta con JOIN

```java
@Query("SELECT o FROM Order o JOIN FETCH o.items")
List<Order> findAllWithItems();
```

**Significado**:
- `JOIN FETCH` → Carga items **eagerly** (fuerza carga LAZY)
- Carga pedido E items en una sola consulta

**SQL Generado**:
```sql
SELECT o.*, oi.*
FROM pedidos o
LEFT JOIN pedido_items oi ON o.id = oi.pedido_id;
```

---

#### Consulta con Múltiples JOINs

```java
@Query("SELECT oi FROM OrderItem oi " +
       "JOIN FETCH oi.pedido p " +
       "JOIN FETCH oi.producto pr " +
       "WHERE p.fecha >= :fechaInicio")
List<OrderItem> findWithPedidoAndProducto(@Param("fechaInicio") LocalDateTime fecha);
```

**SQL Generado**:
```sql
SELECT oi.*, p.*, pr.*
FROM pedido_items oi
JOIN pedidos p ON oi.pedido_id = p.id
JOIN productos pr ON oi.producto_id = pr.id
WHERE p.fecha >= '2025-01-01';
```

---

## 📊 EJEMPLO COMPLETO DE RELACIONES

### Escenario: Crear Pedido con Items

```java
// 1. Obtener usuario
User usuario = userRepository.findById(1L).orElseThrow();

// 2. Obtener productos
Product producto1 = productRepository.findById(1L).orElseThrow();
Product producto2 = productRepository.findById(2L).orElseThrow();

// 3. Crear pedido
Order pedido = new Order();
pedido.setUsuario(usuario);
pedido.setFecha(LocalDateTime.now());

// 4. Crear items
OrderItem item1 = new OrderItem();
item1.setPedido(pedido);           // ← Establece relación
item1.setProducto(producto1);      // ← Establece relación
item1.setCantidad(5);
item1.setSubtotal(producto1.getPrecio().multiply(BigDecimal.valueOf(5)));

OrderItem item2 = new OrderItem();
item2.setPedido(pedido);           // ← Establece relación
item2.setProducto(producto2);      // ← Establece relación
item2.setCantidad(3);
item2.setSubtotal(producto2.getPrecio().multiply(BigDecimal.valueOf(3)));

// 5. Agregar items al pedido
pedido.setItems(Arrays.asList(item1, item2));

// 6. Calcular total
BigDecimal total = item1.getSubtotal().add(item2.getSubtotal());
pedido.setTotal(total);

// 7. Guardar (cascade guarda items automáticamente)
orderRepository.save(pedido);
```

**SQL Ejecutado**:
```sql
-- 1. INSERT pedido
INSERT INTO pedidos (fecha, total, user_id) VALUES (NOW(), 30000, 1);

-- 2. INSERT items (automático por cascade)
INSERT INTO pedido_items (cantidad, subtotal, producto_id, pedido_id) 
VALUES (5, 15000, 1, LAST_INSERT_ID());

INSERT INTO pedido_items (cantidad, subtotal, producto_id, pedido_id) 
VALUES (3, 15000, 2, LAST_INSERT_ID());
```

---

## 🎯 RESUMEN DE RELACIONES

### Para Reportes Financieros:

```
Order (pedidos)
  ↓ 1:N
OrderItem (pedido_items)
  ↓ N:1
Product (productos)
  ↓ 1:N
Produccion (producciones)
  ↓ 1:N
ProduccionDetalle (produccion_detalles)
```

**Flujo de Consulta**:
1. Buscar ventas en `OrderItem` agrupadas por `Product`
2. Buscar costos en `Produccion` filtradas por `Product`
3. Calcular proporciones y utilidades

---

**Próxima Guía**: "Guía de Configuración y Propiedades"



