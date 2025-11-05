# ⚙️ GUÍA DE CONFIGURACIÓN Y PROPIEDADES

## 📋 ÍNDICE
1. [Archivo application.properties](#archivo-applicationproperties)
2. [Configuración de Base de Datos](#configuración-de-base-de-datos)
3. [Configuración de Spring Security](#configuración-de-spring-security)
4. [Configuración de JPA/Hibernate](#configuración-de-jpahibernate)
5. [Configuración de Email](#configuración-de-email)
6. [Configuración de Archivos Estáticos](#configuración-de-archivos-estáticos)

---

## 📄 ARCHIVO application.properties

**Ubicación**: `src/main/resources/application.properties`

Este archivo contiene **todas las configuraciones** del sistema Spring Boot.

---

## 🗄️ CONFIGURACIÓN DE BASE DE DATOS

### Conexión MySQL

```properties
# URL de conexión
spring.datasource.url=jdbc:mysql://localhost:3306/colombiarepas?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true

# Usuario y contraseña
spring.datasource.username=root
spring.datasource.password=tu_password

# Driver JDBC
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```

**Explicación línea por línea**:

1. `spring.datasource.url` → **URL de conexión JDBC**
   - `jdbc:mysql://` → Protocolo JDBC para MySQL
   - `localhost:3306` → Servidor y puerto MySQL
   - `colombiarepas` → Nombre de la base de datos
   - `useSSL=false` → No usar SSL (desarrollo)
   - `serverTimezone=UTC` → Zona horaria UTC
   - `allowPublicKeyRetrieval=true` → Permite recuperar clave pública

2. `spring.datasource.username` → Usuario de MySQL
3. `spring.datasource.password` → Contraseña de MySQL
4. `spring.datasource.driver-class-name` → Clase del driver JDBC

---

## 🔐 CONFIGURACIÓN DE SPRING SECURITY

### Configuración Básica

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/admin/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/carrito/**", "/mis-pedidos/**").authenticated()
                .anyRequest().permitAll()
            )
            .formLogin(form -> form
                .loginPage("/login")
                .defaultSuccessUrl("/")
            )
            .logout(logout -> logout
                .logoutUrl("/logout")
                .logoutSuccessUrl("/")
            );
        return http.build();
    }
}
```

**Explicación**:

1. `@Configuration` → Marca como clase de configuración Spring
2. `@EnableWebSecurity` → Habilita Spring Security
3. `authorizeHttpRequests` → Define reglas de autorización:
   - `/admin/**` → Solo ADMIN puede acceder
   - `/carrito/**` → Solo usuarios autenticados
   - `anyRequest().permitAll()` → Todo lo demás es público

4. `formLogin` → Configuración de login:
   - `loginPage("/login")` → Página de login personalizada
   - `defaultSuccessUrl("/")` → Redirige a inicio después de login

5. `logout` → Configuración de logout:
   - `logoutUrl("/logout")` → URL para cerrar sesión
   - `logoutSuccessUrl("/")` → Redirige a inicio después de logout

---

## 🗄️ CONFIGURACIÓN DE JPA/HIBERNATE

### application.properties

```properties
# Dialecto de Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

**Explicación línea por línea**:

1. `spring.jpa.hibernate.ddl-auto=update`
   - **Valores posibles**:
     - `create` → Crea tablas, elimina existentes (⚠️ peligroso)
     - `create-drop` → Crea al inicio, elimina al final (solo testing)
     - `update` → **Actualiza esquema** (agrega columnas, no elimina)
     - `validate` → Solo valida, no modifica
     - `none` → No hace nada

2. `spring.jpa.show-sql=true`
   - Muestra SQL en consola (útil para debugging)

3. `spring.jpa.properties.hibernate.format_sql=true`
   - Formatea SQL para que sea legible

4. `spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect`
   - Especifica dialecto SQL de MySQL

---

### Cómo Funciona Hibernate

```
1. Spring Boot inicia
   ↓
2. Hibernate lee entidades (@Entity)
   ↓
3. Compara esquema de BD con entidades
   ↓
4. Si falta columna → ALTER TABLE agrega columna
   ↓
5. Si falta tabla → CREATE TABLE crea tabla
   ↓
6. Listo para usar
```

**Ejemplo**:
```java
@Entity
public class Product {
    private String nombre;  // ← Ya existe en BD, no hace nada
    private String nuevaColumna;  // ← NO existe en BD, Hibernate agrega
}
```

**SQL Generado**:
```sql
ALTER TABLE productos ADD COLUMN nueva_columna VARCHAR(255);
```

---

## 📧 CONFIGURACIÓN DE EMAIL

### application.properties

```properties
# Configuración SMTP Gmail
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=colombiarepas622@gmail.com
spring.mail.password=tu_app_password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

**Explicación**:

1. `spring.mail.host=smtp.gmail.com` → Servidor SMTP de Gmail
2. `spring.mail.port=587` → Puerto TLS
3. `spring.mail.username` → Email emisor
4. `spring.mail.password` → **Contraseña de aplicación** (no contraseña normal)
5. `mail.smtp.auth=true` → Requiere autenticación
6. `mail.smtp.starttls.enable=true` → Habilita TLS

**Cómo obtener App Password de Gmail**:
1. Ve a Google Account → Security
2. Habilita "2-Step Verification"
3. Genera "App Password"
4. Usa esa contraseña (no tu contraseña normal)

---

### Servicio de Email

```java
@Service
@RequiredArgsConstructor
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    public void enviarEmail(String to, String subject, String body) {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);
        
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(body, true);  // true = HTML
        
        mailSender.send(message);
    }
}
```

**Explicación**:
- `JavaMailSender` → Inyectado automáticamente por Spring
- `MimeMessageHelper` → Facilita creación de emails con HTML
- `mailSender.send()` → Envía email

---

## 📁 CONFIGURACIÓN DE ARCHIVOS ESTÁTICOS

### Ubicación de Archivos

```
src/main/resources/
├── static/          ← Archivos estáticos (CSS, JS, imágenes)
│   ├── css/
│   ├── js/
│   └── images/
└── templates/       ← Plantillas Thymeleaf
    └── *.html
```

**Acceso desde HTML**:
```html
<!-- Archivo: /static/css/style.css -->
<link rel="stylesheet" th:href="@{/css/style.css}">

<!-- Archivo: /static/images/logo.png -->
<img th:src="@{/images/logo.png}">
```

**Explicación**:
- `@{/css/style.css}` → Thymeleaf busca en `/static/css/style.css`
- Spring Boot sirve automáticamente archivos de `/static/`

---

### Configuración de Subida de Archivos

```java
@Configuration
public class FileUploadConfig {
    
    @Value("${app.upload.dir:./uploads}")
    private String uploadDir;
    
    @Bean
    public MultipartResolver multipartResolver() {
        CommonsMultipartResolver resolver = new CommonsMultipartResolver();
        resolver.setMaxUploadSize(10485760);  // 10MB
        return resolver;
    }
}
```

**application.properties**:
```properties
# Tamaño máximo de archivo
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB
```

---

## 🌐 CONFIGURACIÓN DE URL BASE

### Para Emails y Links

```properties
# URL base de la aplicación
app.url-base=http://localhost:8080
```

**Uso en Código**:
```java
@Service
public class EmailService {
    
    @Value("${app.url-base}")
    private String urlBase;
    
    public void enviarConfirmacionPedido(Order pedido) {
        String urlConfirmacion = urlBase + "/pedidos/confirmar/" + pedido.getTokenConfirmacion();
        // ...
    }
}
```

**Explicación**:
- `@Value("${app.url-base}")` → Inyecta valor de properties
- Útil para generar URLs absolutas en emails

---

## 🔧 CONFIGURACIÓN DE LOGGING

### application.properties

```properties
# Nivel de logging
logging.level.root=INFO
logging.level.com.colombiarepas.arepas=DEBUG
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE
```

**Niveles**:
- `TRACE` → Muy detallado (solo desarrollo)
- `DEBUG` → Detallado (desarrollo)
- `INFO` → Informativo (producción)
- `WARN` → Advertencias
- `ERROR` → Solo errores

---

## 🎯 CONFIGURACIÓN DE PUERTO Y CONTEXO

```properties
# Puerto del servidor
server.port=8080

# Context path (ruta base)
server.servlet.context-path=/arepas
```

**Ejemplo**:
- Sin context-path: `http://localhost:8080/admin/reportes`
- Con context-path: `http://localhost:8080/arepas/admin/reportes`

---

## 📊 RESUMEN DE CONFIGURACIONES IMPORTANTES

### Para Desarrollo:

```properties
# BD
spring.datasource.url=jdbc:mysql://localhost:3306/colombiarepas
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# Email
spring.mail.host=smtp.gmail.com
spring.mail.port=587

# Logging
logging.level.com.colombiarepas.arepas=DEBUG
```

### Para Producción:

```properties
# BD
spring.jpa.hibernate.ddl-auto=validate  # No modifica esquema
spring.jpa.show-sql=false  # No mostrar SQL

# Logging
logging.level.root=INFO
logging.level.com.colombiarepas.arepas=INFO
```

---

## 🔒 VARIABLES DE ENTORNO

### Usar Variables en lugar de Valores Hardcodeados

**application.properties**:
```properties
spring.datasource.password=${DB_PASSWORD:defaultPassword}
```

**Significado**:
- `${DB_PASSWORD}` → Busca variable de entorno `DB_PASSWORD`
- `:defaultPassword` → Si no existe, usa `defaultPassword`

**Ejemplo**:
```bash
# Windows PowerShell
$env:DB_PASSWORD="mi_password_secreto"

# Linux/Mac
export DB_PASSWORD="mi_password_secreto"
```

---

## 📝 ÍNDICE GENERAL DE GUÍAS

1. **GUIA_ARQUITECTURA_SISTEMA.md**
   - Arquitectura general
   - Capas del sistema
   - Tecnologías utilizadas
   - Estructura de paquetes

2. **GUIA_CODIGO_REPORTES_FINANCIEROS.md**
   - Código paso a paso
   - Explicación línea por línea
   - DTOs, Repositorios, Servicios, Controladores

3. **GUIA_FLUJOS_DATOS.md**
   - Flujo completo de datos
   - Conexión entre componentes
   - Ciclo de vida de peticiones
   - Inyección de dependencias

4. **GUIA_ENTIDADES_RELACIONES.md**
   - Modelo de datos
   - Entidades JPA
   - Relaciones entre tablas
   - Mapeo de base de datos

5. **GUIA_REPORTES_FINANCIEROS.md**
   - Cálculos financieros
   - Fórmulas detalladas
   - Ejemplos prácticos

6. **GUIA_CONFIGURACION.md** (esta guía)
   - Configuración de Spring Boot
   - Propiedades del sistema
   - Configuración de BD, Email, Security

---

**Fin de las Guías Técnicas**



