# 🍽️ ColombiArepas - Sistema E-commerce

Aplicación web completa para la gestión de ventas de arepas colombianas.

## 📋 Características

- ✅ Gestión completa de productos e inventario
- ✅ Sistema de usuarios con roles (ADMIN, CLIENTE, INVITADO)
- ✅ Carrito de compras persistente
- ✅ Proceso completo de pedidos con validación de inventario
- ✅ Generación automática de facturas en PDF
- ✅ Sistema de comentarios en productos
- ✅ Panel de reportes para administradores
- ✅ Catálogo público sin necesidad de login
- ✅ Diseño responsivo y moderno

## 🛠️ Tecnologías

- **Backend**: Spring Boot 3.5.7, Spring Security, Spring Data JPA
- **Frontend**: Thymeleaf, HTML5, CSS3
- **Base de Datos**: MySQL 8.0+
- **PDF**: iText7
- **Java**: 21

## 📦 Requisitos Previos

1. Java 21 o superior
2. Maven 3.6+
3. MySQL 8.0+
4. MySQL Workbench (opcional, para gestionar la BD)

## 🚀 Instalación y Configuración

### 1. Configurar MySQL

Ejecuta el script SQL en MySQL Workbench:

```sql
-- Abre el archivo database_setup.sql en MySQL Workbench
-- O copia y pega el contenido en una nueva query
```

O ejecuta manualmente:

1. Abre MySQL Workbench
2. Conéctate a tu servidor MySQL
3. Crea una nueva query (File > New Query Tab)
4. Copia y pega el contenido de `database_setup.sql`
5. Ejecuta el script (⚡ Execute)

### 2. Verificar Configuración

Verifica que el archivo `src/main/resources/application.properties` tenga la configuración correcta:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/colombiarepa_db?useSSL=false&serverTimezone=America/Bogota
spring.datasource.username=root
spring.datasource.password=juan1234
```

**Nota**: Ajusta el `username` y `password` según tu configuración de MySQL.

### 3. Compilar y Ejecutar

**Método 1: Desde Terminal (Recomendado)**

```bash
# Desde la raíz del proyecto
cd arepas

# Ejecutar directamente
mvn spring-boot:run
```

**Método 2: Compilar y luego ejecutar JAR**

```bash
cd arepas

# Compilar
mvn clean install

# Ejecutar JAR
java -jar target/arepas-0.0.1-SNAPSHOT.jar
```

**Método 3: Desde IDE**
- IntelliJ IDEA: Click derecho en `ArepasApplication.java` > Run
- VS Code: Abre `ArepasApplication.java` > F5 o Run
- Eclipse: Click derecho > Run As > Spring Boot App

⚠️ **IMPORTANTE**: Asegúrate de ejecutar desde la carpeta `arepas`, NO desde la carpeta padre.

### 4. Acceder a la Aplicación

Una vez iniciada, abre tu navegador en:

```
http://localhost:8080
```

## 👤 Credenciales por Defecto

### Administrador
- **Email**: `admin@admin.com`
- **Password**: `admin123`

### Cliente
Puedes crear tu propia cuenta desde la página de registro.

## 📁 Estructura del Proyecto

```
arepas/
├── src/
│   ├── main/
│   │   ├── java/com/colombiarepas/arepas/
│   │   │   ├── controller/    # Controladores REST
│   │   │   ├── model/         # Entidades JPA
│   │   │   ├── repository/    # Repositorios Spring Data
│   │   │   ├── service/       # Lógica de negocio
│   │   │   ├── config/        # Configuraciones
│   │   │   └── security/      # Seguridad
│   │   └── resources/
│   │       ├── templates/     # Vistas Thymeleaf
│   │       ├── static/        # CSS, JS, imágenes
│   │       └── application.properties
│   └── test/
├── invoices/                  # Directorio donde se guardan los PDFs
├── pom.xml
└── database_setup.sql         # Script SQL para MySQL
```

## 🔐 Roles y Permisos

### ADMIN
- CRUD completo de productos
- Gestión de usuarios
- Ver y eliminar comentarios
- Acceso a reportes de ventas e inventario

### CLIENTE
- Ver catálogo
- Agregar productos al carrito
- Realizar pedidos
- Ver sus facturas
- Comentar productos

### INVITADO
- Ver catálogo público
- Ver detalles de productos

## 📝 Notas Importantes

1. **Base de Datos**: La aplicación crea automáticamente las tablas si no existen (`ddl-auto=update`)

2. **Facturas PDF**: Se guardan en el directorio `./invoices` (se crea automáticamente)

3. **Seguridad**: Las contraseñas se encriptan automáticamente con BCrypt

4. **HTTPS**: Para producción, descomenta y configura las opciones HTTPS en `application.properties`

5. **Imágenes**: Coloca las imágenes de productos en `src/main/resources/static/images/`

## 🐛 Solución de Problemas

### Error de Conexión a MySQL
- Verifica que MySQL esté corriendo
- Confirma usuario y contraseña en `application.properties`
- Asegúrate de que la base de datos `colombiarepa_db` exista

### Error al Generar PDF
- Verifica que el directorio `invoices` tenga permisos de escritura
- Revisa los logs de la aplicación

### Error 403 (Acceso Denegado)
- Verifica que el usuario tenga el rol adecuado
- Revisa la configuración en `SecurityConfig.java`

## 📞 Soporte

Para más información, revisa los comentarios en el código fuente.

---

**Desarrollado con ❤️ para ColombiArepas**


