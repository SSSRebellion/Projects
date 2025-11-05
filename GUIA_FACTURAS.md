# 📄 Guía de Facturas Electrónicas

## 🔄 ¿Cómo Funcionan las Facturas Electrónicas?

El sistema genera automáticamente una factura en formato PDF cada vez que un cliente confirma un pedido.

---

## 📋 Flujo Completo

### **Paso 1: Cliente Realiza un Pedido** 🛒

1. El cliente agrega productos al carrito
2. Va a **"Carrito"** y revisa los productos
3. Hace clic en **"Confirmar Pedido"**
4. El sistema valida que haya suficiente stock disponible

### **Paso 2: Confirmación del Pedido** ✅

Cuando el cliente confirma el pedido:

1. ✅ Se crea el **Pedido** en la base de datos
2. ✅ Se actualiza el **inventario** (se resta el stock)
3. ✅ Se vacía el **carrito** del cliente
4. ✅ Se genera automáticamente la **Factura PDF**
5. ✅ Se guarda la factura en el servidor
6. ✅ Se guarda el registro de la factura en la base de datos

### **Paso 3: Visualización y Descarga** 📥

Después de confirmar el pedido, el cliente verá:

- ✅ Mensaje de confirmación
- ✅ Detalles del pedido
- ✅ **Botón "Descargar Factura PDF"**

---

## 📄 Contenido de la Factura

Cada factura PDF incluye:

1. **Encabezado:**
   - Nombre de la empresa: "COLOMBIAREPAS"
   - Título: "FACTURA ELECTRÓNICA"

2. **Información del Pedido:**
   - Número de factura (ID del pedido)
   - Fecha y hora del pedido
   - Nombre del cliente
   - Email del cliente

3. **Detalle de Productos:**
   - Tabla con:
     - Cantidad de cada producto
     - Nombre del producto
     - Precio unitario
     - Subtotal por producto

4. **Total:**
   - Suma total de todos los productos

5. **Pie de página:**
   - Mensaje: "Gracias por su compra!"

---

## 💾 Almacenamiento

### **En el Servidor:**

Los archivos PDF se guardan en:
```
./invoices/
```

Con el nombre:
```
factura_[ID_PEDIDO]_[TIMESTAMP].pdf
```

Ejemplo: `factura_1_1727891234567.pdf`

### **En la Base de Datos:**

Cada factura se guarda en la tabla `facturas` con:
- **ID** de la factura
- **Fecha** de creación
- **Ruta del archivo PDF** en el servidor
- **ID del pedido** asociado (relación OneToOne)

---

## 🔗 Relaciones en la Base de Datos

```
Pedido (1) ────── (1) Factura
   │
   └── Usuario (ManyToOne)
   └── Items (OneToMany)
```

- Cada pedido tiene **UNA** factura
- Cada factura pertenece a **UN** pedido
- La factura guarda la ruta del archivo PDF

---

## 📥 Cómo Descargar una Factura

### **Para el Cliente:**

1. Después de confirmar un pedido, ve a la página de confirmación
2. Haz clic en el botón **"Descargar Factura PDF"**
3. El navegador descargará el archivo PDF

### **URL de Descarga:**

```
/pedido/descargar-factura/{ID_DEL_PEDIDO}
```

Ejemplo: `http://localhost:8080/pedido/descargar-factura/1`

---

## 🛠️ Funcionamiento Técnico

### **Tecnología Utilizada:**

- **iText7** (biblioteca Java para generar PDFs)
- **Spring Boot** para la gestión de archivos
- **JPA/Hibernate** para persistencia en base de datos

### **Proceso de Generación:**

1. Se crea un nuevo documento PDF usando iText7
2. Se agregan los datos del pedido al PDF
3. Se formatea con tablas y estilos
4. Se guarda el archivo en el directorio `./invoices/`
5. Se guarda el registro en la base de datos con la ruta del archivo

### **Servicio Responsable:**

El servicio `InvoiceService` tiene el método:
```java
public Invoice generarFactura(Order pedido)
```

Este método:
- ✅ Crea el directorio si no existe
- ✅ Genera el PDF con todos los datos
- ✅ Guarda el archivo en el servidor
- ✅ Guarda el registro en la base de datos
- ✅ Retorna el objeto Invoice guardado

---

## 📍 Dónde se Generan las Facturas

### **En el Código:**

La factura se genera en el controlador `OrderController`, método `confirmarPedido()`:

```java
// Después de guardar el pedido
Invoice factura = invoiceService.generarFactura(pedido);
```

### **Ubicación Física:**

- **En desarrollo:** `C:\Users\nacio\Pictures\Arepas Proyecto\arepas\invoices\`
- **Configurable en:** `application.properties`:
  ```properties
  invoices.path=./invoices
  ```

---

## ⚠️ Manejo de Errores

Si hay un error al generar la factura:

1. ✅ El **pedido se guarda correctamente**
2. ✅ El inventario **se actualiza**
3. ❌ Se muestra un mensaje de error al cliente
4. ⚠️ El pedido queda **sin factura asociada**

**Solución:** El administrador puede regenerar la factura manualmente (función futura) o revisar los logs para identificar el problema.

---

## 🔐 Seguridad

- ✅ Solo el cliente que hizo el pedido puede descargar su factura
- ✅ Los administradores pueden ver todas las facturas desde el panel
- ✅ Las facturas se guardan de forma permanente en el servidor

---

## 📊 Consultas y Reportes

### **Desde el Panel de Admin:**

Los administradores pueden:
- Ver el total de ventas (incluye facturas generadas)
- Ver el historial de pedidos (cada uno con su factura)
- Acceder a los reportes de ventas

### **Desde la Base de Datos:**

```sql
-- Ver todas las facturas
SELECT * FROM facturas;

-- Ver facturas con información del pedido
SELECT f.*, p.fecha, p.total, u.nombre 
FROM facturas f
JOIN pedidos p ON f.pedido_id = p.id
JOIN users u ON p.user_id = u.id;
```

---

## ✨ Características Adicionales

### **Formato del PDF:**

- ✅ Diseño profesional y limpio
- ✅ Tabla organizada de productos
- ✅ Información completa del cliente
- ✅ Fecha y hora exactas
- ✅ Total calculado automáticamente

### **Nombres de Archivo:**

Cada factura tiene un nombre único basado en:
- ID del pedido
- Timestamp (para evitar duplicados)

Ejemplo: `factura_1_1727891234567.pdf`

---

## 🚀 Próximas Mejoras Posibles

- 📧 Envío automático de facturas por email
- 🖨️ Vista previa de factura antes de descargar
- 📊 Generación de reportes de facturas en Excel
- 🔄 Regenerar facturas desde el panel admin
- 📱 Facturas con código QR para verificación

---

## 📞 Soporte

Si tienes problemas con las facturas:

1. Verifica que el directorio `./invoices/` tenga permisos de escritura
2. Revisa los logs de la aplicación para errores
3. Asegúrate de que el pedido se haya guardado correctamente
4. Verifica que la ruta en `application.properties` sea correcta

---

**¡Las facturas se generan automáticamente con cada pedido confirmado!** 🎉



