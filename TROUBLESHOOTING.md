# 🔧 Guía de Solución de Problemas

## ❌ Error: No se puede iniciar la aplicación

### Problema 1: Error de conexión a MySQL

**Síntomas:**
```
CommunicationsException: Communications link failure
o
Access denied for user 'root'@'localhost'
```

**Solución:**

1. **Verifica que MySQL esté corriendo:**
   ```bash
   # Windows
   net start MySQL80
   
   # Linux/Mac
   sudo systemctl start mysql
   ```

2. **Verifica las credenciales en `application.properties`:**
   ```properties
   spring.datasource.username=root
   spring.datasource.password=TU_PASSWORD_AQUI
   ```
   Asegúrate de que la contraseña sea correcta.

3. **Crea la base de datos manualmente:**
   ```sql
   CREATE DATABASE IF NOT EXISTS colombiarepa_db;
   ```

4. **Verifica la URL de conexión:**
   Si MySQL no está en el puerto 3306, ajusta la URL:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/colombiarepa_db?useSSL=false&serverTimezone=America/Bogota
   ```

---

### Problema 2: Error de dependencias Maven

**Síntomas:**
```
Could not resolve dependencies
o
Package not found
```

**Solución:**

1. **Actualiza las dependencias de Maven:**
   ```bash
   mvn clean install
   mvn dependency:resolve
   ```

2. **Si usas un IDE:**
   - **IntelliJ IDEA**: File > Invalidate Caches / Restart
   - **Eclipse**: Project > Clean > Clean all projects
   - **VS Code**: F1 > Java: Clean Java Language Server Workspace

3. **Verifica que tengas conexión a internet** (Maven descarga dependencias)

---

### Problema 3: Puerto 8080 ya en uso

**Síntomas:**
```
Port 8080 is already in use
```

**Solución:**

1. **Cambia el puerto en `application.properties`:**
   ```properties
   server.port=8081
   ```

2. **O cierra el proceso que usa el puerto:**
   ```bash
   # Windows
   netstat -ano | findstr :8080
   taskkill /PID [PID_NUMBER] /F
   
   # Linux/Mac
   lsof -ti:8080 | xargs kill -9
   ```

---

### Problema 4: Error de compilación Java

**Síntomas:**
```
Java compiler not found
o
Unsupported class file major version
```

**Solución:**

1. **Verifica que tengas Java 21 instalado:**
   ```bash
   java -version
   ```
   Debe mostrar versión 21 o superior.

2. **Configura JAVA_HOME:**
   - **Windows:** Variables de entorno > JAVA_HOME = ruta a tu JDK 21
   - **Linux/Mac:** `export JAVA_HOME=/ruta/a/jdk21`

3. **En el IDE, verifica el JDK:**
   - **IntelliJ:** File > Project Structure > Project SDK
   - **Eclipse:** Window > Preferences > Java > Installed JREs

---

### Problema 5: Error con Thymeleaf Security

**Síntomas:**
```
Could not parse as expression: "sec:authorize"
```

**Solución:**

Ya está agregada la dependencia en `pom.xml`. Si sigue fallando:

1. **Actualiza Maven:**
   ```bash
   mvn clean install -U
   ```

2. **Verifica que el namespace esté en las vistas:**
   ```html
   <html xmlns:th="http://www.thymeleaf.org" 
         xmlns:sec="http://www.thymeleaf.org/extras/spring-security">
   ```

---

### Problema 6: Error al iniciar - Bean creation failed

**Síntomas:**
```
Error creating bean with name 'xxx'
```

**Solución:**

1. **Verifica que todas las entidades tengan anotaciones correctas:**
   - `@Entity`
   - `@Table(name = "...")`
   - `@Id` y `@GeneratedValue`

2. **Verifica los repositorios:**
   - Deben extender `JpaRepository<Entity, Long>`

3. **Revisa los logs completos** para identificar qué bean está fallando

---

### Problema 7: Error de permisos en directorio invoices

**Síntomas:**
```
Permission denied: ./invoices
```

**Solución:**

1. **Crea el directorio manualmente:**
   ```bash
   mkdir invoices
   ```

2. **En Windows, da permisos de escritura al directorio**

---

## ✅ Checklist antes de ejecutar

Antes de ejecutar `Run`, verifica:

- [ ] MySQL está corriendo
- [ ] La base de datos `colombiarepa_db` existe (o se creará automáticamente)
- [ ] Las credenciales de MySQL en `application.properties` son correctas
- [ ] Java 21 está instalado y configurado
- [ ] Las dependencias Maven están descargadas
- [ ] El puerto 8080 está libre

---

## 📋 Pasos para reiniciar desde cero

Si nada funciona, sigue estos pasos:

1. **Detén la aplicación** (si está corriendo)

2. **Limpia el proyecto:**
   ```bash
   mvn clean
   ```

3. **Elimina la base de datos y créala de nuevo:**
   ```sql
   DROP DATABASE IF EXISTS colombiarepa_db;
   CREATE DATABASE colombiarepa_db;
   ```

4. **Vuelve a compilar:**
   ```bash
   mvn clean install
   ```

5. **Ejecuta:**
   ```bash
   mvn spring-boot:run
   ```

---

## 🆘 Si aún no funciona

**Comparte estos detalles:**

1. El mensaje de error completo de la consola
2. Tu versión de Java (`java -version`)
3. Tu versión de MySQL
4. El sistema operativo que usas
5. Los últimos 50 líneas del log de error

---

## 📞 Errores Comunes Específicos

### "Could not open JDBC Connection"
- MySQL no está corriendo o las credenciales son incorrectas

### "Table doesn't exist"
- Ejecuta el script `database_setup.sql` o deja que JPA cree las tablas automáticamente

### "ClassNotFoundException"
- Las dependencias no se descargaron. Ejecuta `mvn clean install`

### "UnsatisfiedDependencyException"
- Falta alguna dependencia o hay un error en la configuración de Spring



