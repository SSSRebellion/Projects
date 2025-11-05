# 🗄️ GUÍA: CREACIÓN AUTOMÁTICA DE BASE DE DATOS CON HIBERNATE/JPA

## 📋 ÍNDICE
1. [¿Qué es la Creación Automática?](#qué-es-la-creación-automática)
2. [Configuración Principal](#configuración-principal)
3. [Cómo Funciona el Proceso](#cómo-funciona-el-proceso)
4. [Modos de Operación](#modos-de-operación)
5. [Ejemplo Paso a Paso](#ejemplo-paso-a-paso)
6. [Cómo Hibernate Lee las Entidades](#cómo-hibernate-lee-las-entidades)
7. [Mapeo de Entidades a Tablas](#mapeo-de-entidades-a-tablas)
8. [Preguntas Frecuentes](#preguntas-frecuentes)

---

## 🎯 ¿QUÉ ES LA CREACIÓN AUTOMÁTICA?

**Creación Automática** = Hibernate/JPA lee tus clases Java (`@Entity`) y **crea/actualiza automáticamente** las tablas en la base de datos MySQL sin que tengas que escribir SQL manualmente.

---

## ⚙️ CONFIGURACIÓN PRINCIPAL

### Ubicación del Archivo

**Archivo**: `src/main/resources/application.properties`

### Configuración Clave

```properties
# Esta es la línea MÁGICA que activa la creación automática
spring.jpa.hibernate.ddl-auto=update
```

**¿Qué hace esta línea?**
- Le dice a Hibernate: "Lee las entidades y actualiza el esquema de la base de datos automáticamente"

---

## 🔄 CÓMO FUNCIONA EL PROCESO

### Flujo Completo:

```
┌─────────────────────────────────────────────────────────┐
│ 1. SPRING BOOT INICIA                                   │
│    - Lee application.properties                        │
│    - Detecta: spring.jpa.hibernate.ddl-auto=update     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 2. HIBERNATE ESCANEA ENTIDADES                          │
│    - Busca todas las clases con @Entity                 │
│    - Lee anotaciones (@Table, @Column, etc.)            │
│    - Construye modelo interno de esquema                │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 3. CONECTA A BASE DE DATOS                              │
│    - Usa configuración de spring.datasource.*          │
│    - Se conecta a MySQL                                 │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 4. COMPARA ESQUEMAS                                     │
│    - Esquema en BD (tablas existentes)                  │
│        vs                                               │
│    - Esquema esperado (de las entidades)                │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 5. GENERA Y EJECUTA SQL                                  │
│    - Si falta tabla → CREATE TABLE                     │
│    - Si falta columna → ALTER TABLE ADD COLUMN         │
│    - Si falta índice → CREATE INDEX                    │
│    - Si falta FK → ALTER TABLE ADD FOREIGN KEY         │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 6. APLICACIÓN LISTA                                     │
│    - Tablas creadas/actualizadas                        │
│    - Puedes usar las entidades normalmente              │
└─────────────────────────────────────────────────────────┘
```

---

## 📝 MODOS DE OPERACIÓN

### 1. `create` (Crear desde Cero)

```properties
spring.jpa.hibernate.ddl-auto=create
```

**¿Qué hace?**
- **Elimina** todas las tablas existentes
- **Crea** todas las tablas desde cero
- ⚠️ **CUIDADO**: Pierdes todos los datos

**Cuándo usar**:
- Desarrollo inicial
- Testing (base de datos limpia cada vez)

**SQL Generado**:
```sql
-- Primero elimina todo
DROP TABLE IF EXISTS pedido_items;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS productos;
-- ... más tablas

-- Luego crea todo
CREATE TABLE productos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255),
    precio DECIMAL(10,2),
    ...
);

CREATE TABLE pedidos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME,
    total DECIMAL(10,2),
    user_id BIGINT,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
-- ... más tablas
```

---

### 2. `update` (Actualizar - RECOMENDADO para Desarrollo)

```properties
spring.jpa.hibernate.ddl-auto=update
```

**¿Qué hace?**
- **Mantiene** datos existentes
- **Crea** tablas que no existen
- **Agrega** columnas que faltan
- **NO elimina** columnas ni tablas

**Cuándo usar**:
- ✅ Desarrollo activo
- ✅ Quieres agregar nuevas columnas sin perder datos

**Ejemplo Práctico**:

**Situación Inicial** (Tabla existe):
```sql
CREATE TABLE productos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255),
    precio DECIMAL(10,2)
);
```

**Agregas nueva columna en Java**:
```java
@Entity
public class Product {
    private Long id;
    private String nombre;
    private BigDecimal precio;
    private Integer stock;  // ← NUEVA COLUMNA
}
```

**SQL Generado** (Hibernate automáticamente):
```sql
ALTER TABLE productos ADD COLUMN stock INT;
```

**Resultado**: 
- ✅ Tabla existe
- ✅ Nueva columna agregada
- ✅ Datos anteriores se mantienen
- ✅ Nuevos registros pueden usar `stock`

---

### 3. `validate` (Solo Validar)

```properties
spring.jpa.hibernate.ddl-auto=validate
```

**¿Qué hace?**
- **NO modifica** la base de datos
- **Solo verifica** que el esquema coincida con las entidades
- Si hay diferencia → **Lanza error** y no inicia la aplicación

**Cuándo usar**:
- ✅ Producción (seguridad)
- ✅ Cuando quieres asegurar que esquema y código coinciden

**Ejemplo**:

**Tabla en BD**:
```sql
CREATE TABLE productos (
    id BIGINT,
    nombre VARCHAR(255)
    -- Falta: precio
);
```

**Entidad Java**:
```java
@Entity
public class Product {
    private Long id;
    private String nombre;
    private BigDecimal precio;  // ← Existe en código pero no en BD
}
```

**Resultado**:
```
❌ ERROR: Schema-validation: missing column [precio] in table [productos]
   Application failed to start
```

---

### 4. `create-drop` (Crear y Eliminar)

```properties
spring.jpa.hibernate.ddl-auto=create-drop
```

**¿Qué hace?**
- Al **iniciar**: Crea todas las tablas
- Al **cerrar**: Elimina todas las tablas

**Cuándo usar**:
- Testing (cada test empieza limpio)
- Demos temporales

---

### 5. `none` (No Hacer Nada)

```properties
spring.jpa.hibernate.ddl-auto=none
```

**¿Qué hace?**
- **NO hace nada** con la base de datos
- Asume que las tablas ya existen
- Si falta algo → Error en tiempo de ejecución

**Cuándo usar**:
- Producción con esquema manual
- Cuando tienes scripts SQL propios

---

## 🔍 EJEMPLO PASO A PASO

### Escenario: Primera Vez que Ejecutas la Aplicación

#### Paso 1: Tienes una Entidad

```java
// src/main/java/com/colombiarepas/arepas/model/Product.java

@Entity                    // ← Hibernate detecta esto
@Table(name = "productos") // ← Nombre de tabla en BD
@Data
public class Product {
    @Id                                                   // ← Clave primaria
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // ← AUTO_INCREMENT
    private Long id;
    
    @Column(nullable = false)  // ← NOT NULL
    private String nombre;
    
    @Column(precision = 10, scale = 2)  // ← DECIMAL(10,2)
    private BigDecimal precio;
    
    private Integer stock = 0;  // ← INT con valor por defecto
}
```

---

#### Paso 2: Configuración

```properties
# application.properties
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true  # Para ver el SQL generado
```

---

#### Paso 3: Ejecutas la Aplicación

```bash
mvn spring-boot:run
# o
java -jar arepas.jar
```

---

#### Paso 4: Hibernate Analiza la Entidad

Hibernate lee:
- `@Entity` → Es una entidad
- `@Table(name = "productos")` → Tabla se llama "productos"
- `@Id` → Columna "id" es clave primaria
- `@GeneratedValue(strategy = GenerationType.IDENTITY)` → AUTO_INCREMENT
- `@Column(nullable = false)` → NOT NULL
- `@Column(precision = 10, scale = 2)` → DECIMAL(10,2)
- `private Integer stock` → INT

---

#### Paso 5: Hibernate Consulta la BD

```sql
-- Hibernate ejecuta internamente:
SHOW TABLES LIKE 'productos';
```

**Resultado**: Tabla no existe

---

#### Paso 6: Hibernate Genera SQL

```sql
CREATE TABLE productos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    precio DECIMAL(10,2),
    stock INT DEFAULT 0
);
```

---

#### Paso 7: Hibernate Ejecuta SQL

```sql
-- Ejecuta el CREATE TABLE
-- Tabla creada exitosamente
```

---

#### Paso 8: Aplicación Continúa

La aplicación inicia normalmente y puedes usar:

```java
Product producto = new Product();
producto.setNombre("Arepa Rellena");
producto.setPrecio(new BigDecimal("3000"));
producto.setStock(50);
productRepository.save(producto);  // ✅ Funciona perfectamente
```

---

### Escenario: Agregas Nueva Columna

#### Situación Actual

**Tabla en BD**:
```sql
CREATE TABLE productos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    precio DECIMAL(10,2),
    stock INT DEFAULT 0
);
```

---

#### Agregas Campo en Java

```java
@Entity
@Table(name = "productos")
public class Product {
    private Long id;
    private String nombre;
    private BigDecimal precio;
    private Integer stock = 0;
    
    private String descripcion;  // ← NUEVO CAMPO
}
```

---

#### Ejecutas la Aplicación

Hibernate detecta:
- Tabla `productos` existe ✅
- Campo `descripcion` NO existe en BD ❌

---

#### Hibernate Genera y Ejecuta SQL

```sql
ALTER TABLE productos ADD COLUMN descripcion VARCHAR(255);
```

**Resultado**:
- ✅ Columna agregada
- ✅ Datos anteriores se mantienen
- ✅ Nuevos registros pueden usar `descripcion`

---

## 🔎 CÓMO HIBERNATE LEE LAS ENTIDADES

### Proceso de Escaneo

```
1. Spring Boot inicia
   ↓
2. Hibernate busca en el classpath
   ↓
3. Encuentra clases con @Entity
   ↓
4. Para cada @Entity:
   a. Lee @Table → nombre de tabla
   b. Lee @Id → clave primaria
   c. Lee @Column → columnas
   d. Lee @ManyToOne/@OneToMany → relaciones
   e. Lee tipos Java → tipos SQL
   ↓
5. Construye esquema esperado en memoria
   ↓
6. Compara con esquema real en BD
   ↓
7. Genera SQL de diferencias
   ↓
8. Ejecuta SQL
```

---

### Mapeo de Tipos Java → SQL

| Tipo Java | Tipo SQL MySQL | Ejemplo |
|-----------|---------------|---------|
| `Long` | `BIGINT` | `id` |
| `String` | `VARCHAR(255)` | `nombre` |
| `BigDecimal` | `DECIMAL(10,2)` | `precio` |
| `Integer` | `INT` | `stock` |
| `LocalDateTime` | `DATETIME` | `fecha` |
| `Boolean` | `BIT(1)` o `TINYINT(1)` | `activo` |
| `@Lob String` | `TEXT` | `descripcion` |

---

### Anotaciones que Afectan la Creación

#### @Table

```java
@Table(name = "productos")
```
- `name` → Nombre de tabla en BD
- Sin `@Table` → Usa nombre de clase (ej: `Product` → `product`)

---

#### @Column

```java
@Column(name = "nombre_producto", nullable = false, length = 100)
private String nombre;
```

**Genera**:
```sql
nombre_producto VARCHAR(100) NOT NULL
```

**Parámetros**:
- `name` → Nombre de columna
- `nullable` → NOT NULL o NULL
- `length` → Tamaño VARCHAR
- `precision` → Total dígitos (DECIMAL)
- `scale` → Decimales (DECIMAL)
- `unique` → UNIQUE constraint

---

#### @Id y @GeneratedValue

```java
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;
```

**Genera**:
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY
```

---

#### @OneToMany / @ManyToOne

```java
@ManyToOne
@JoinColumn(name = "producto_id")
private Product producto;
```

**Genera**:
```sql
producto_id BIGINT,
FOREIGN KEY (producto_id) REFERENCES productos(id)
```

---

## 🛠️ CONFIGURACIÓN COMPLETA

### application.properties Completo

```properties
# ============================================
# CONFIGURACIÓN DE BASE DE DATOS
# ============================================

# URL de conexión
spring.datasource.url=jdbc:mysql://localhost:3306/colombiarepas?useSSL=false&serverTimezone=UTC

# Usuario y contraseña
spring.datasource.username=root
spring.datasource.password=tu_password

# Driver JDBC
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# ============================================
# CONFIGURACIÓN DE HIBERNATE/JPA
# ============================================

# Modo de creación automática (update, create, validate, none)
spring.jpa.hibernate.ddl-auto=update

# Mostrar SQL generado en consola (útil para debugging)
spring.jpa.show-sql=true

# Formatear SQL para que sea legible
spring.jpa.properties.hibernate.format_sql=true

# Dialecto SQL (MySQL)
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# Mostrar estadísticas de Hibernate
spring.jpa.properties.hibernate.generate_statistics=false
```

---

## 📊 EJEMPLO COMPLETO: Creación de Tabla `pedidos`

### Entidad Java

```java
@Entity
@Table(name = "pedidos")
@Data
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private LocalDateTime fecha = LocalDateTime.now();
    
    @Column(precision = 10, scale = 2)
    private BigDecimal total;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User usuario;
    
    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    private List<OrderItem> items;
}
```

---

### SQL Generado por Hibernate

```sql
-- Crea tabla pedidos
CREATE TABLE pedidos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME NOT NULL,
    total DECIMAL(10,2),
    user_id BIGINT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Crea índice en foreign key (Hibernate lo hace automáticamente)
CREATE INDEX idx_pedidos_user_id ON pedidos(user_id);
```

---

## 🔍 VERIFICACIÓN EN CONSOLA

### Con `spring.jpa.show-sql=true`

Cuando ejecutas la aplicación, verás en consola:

```
Hibernate: 
    drop table if exists productos
Hibernate: 
    create table productos (
        id bigint not null auto_increment,
        nombre varchar(255) not null,
        precio decimal(10,2),
        stock integer,
        primary key (id)
    ) engine=InnoDB
```

---

### Con `spring.jpa.properties.hibernate.format_sql=true`

El SQL se ve más legible:

```
Hibernate: 
    CREATE TABLE productos (
        id BIGINT NOT NULL AUTO_INCREMENT,
        nombre VARCHAR(255) NOT NULL,
        precio DECIMAL(10,2),
        stock INT,
        PRIMARY KEY (id)
    ) ENGINE=InnoDB
```

---

## ⚠️ CONSIDERACIONES IMPORTANTES

### 1. Modo `update` NO Elimina Columnas

**Situación**:
```java
// Versión anterior
@Entity
public class Product {
    private Long id;
    private String nombre;
    private String descripcion;  // ← Esta columna existe en BD
}
```

```java
// Versión nueva (eliminaste descripcion)
@Entity
public class Product {
    private Long id;
    private String nombre;
    // descripcion eliminada
}
```

**Con `update`**:
- ❌ NO elimina la columna `descripcion` de la BD
- ✅ La columna sigue existiendo
- ⚠️ Si necesitas eliminarla, hazlo manualmente con SQL

---

### 2. Modo `create` Elimina TODO

**CUIDADO**: Con `create`, cada vez que inicias la aplicación:
- ❌ Elimina todas las tablas
- ❌ Pierdes todos los datos
- ✅ Crea tablas desde cero

**Solo usar en desarrollo inicial o testing**.

---

### 3. En Producción: Usar `validate` o `none`

**Producción**:
```properties
spring.jpa.hibernate.ddl-auto=validate
# o
spring.jpa.hibernate.ddl-auto=none
```

**Por qué**:
- ✅ No modifica esquema accidentalmente
- ✅ Protege datos existentes
- ✅ Fuerza cambios manuales controlados

---

## 🎯 RESUMEN

### ¿Cómo Funciona?

1. **Configuración**: `spring.jpa.hibernate.ddl-auto=update` en `application.properties`
2. **Escaneo**: Hibernate busca clases con `@Entity`
3. **Comparación**: Compara esquema esperado vs esquema real en BD
4. **Generación**: Genera SQL de diferencias
5. **Ejecución**: Ejecuta SQL automáticamente
6. **Resultado**: Base de datos sincronizada con código

### ¿Dónde se Configura?

**Archivo**: `src/main/resources/application.properties`

**Línea clave**:
```properties
spring.jpa.hibernate.ddl-auto=update
```

### ¿Qué Modo Usar?

- **Desarrollo**: `update` ✅
- **Testing**: `create-drop` ✅
- **Producción**: `validate` o `none` ✅

---

**Fin de la Guía**



