# 📘 Manual de Usuario - Sistema ColombiArepas

**Versión:** 2.1  
**Fecha:** 2024  
**Audiencia:** Usuarios finales del portal de e-commerce

---

## 📋 Índice

1. [Introducción y Objetivo del Sistema](#1-introducción-y-objetivo-del-sistema)
2. [Requerimientos del Sistema](#2-requerimientos-del-sistema)
3. [Acceso e Inicio del Sistema](#3-acceso-e-inicio-del-sistema)
4. [Navegación General](#4-navegación-general)
5. [Registro de Usuario](#5-registro-de-usuario)
6. [Inicio de Sesión](#6-inicio-de-sesión)
7. [Exploración de Productos y Catálogo](#7-exploración-de-productos-y-catálogo)
8. [Carrito de Compras](#8-carrito-de-compras)
9. [Proceso de Compra (Checkout)](#9-proceso-de-compra-checkout)
10. [Gestión de Pedidos](#10-gestión-de-pedidos)
11. [Sistema de Favoritos](#11-sistema-de-favoritos)
12. [Comentarios en Productos](#12-comentarios-en-productos)
13. [Accesibilidad y Usabilidad](#13-accesibilidad-y-usabilidad)
14. [Seguridad del Sistema](#14-seguridad-del-sistema)
15. [Preguntas Frecuentes](#15-preguntas-frecuentes)
16. [Soporte Técnico](#16-soporte-técnico)
17. [Registro de Actualizaciones](#17-registro-de-actualizaciones)

---

## 1. Introducción y Objetivo del Sistema

### 1.1 Propósito

**ColombiArepas** es un sistema de comercio electrónico (e-commerce) diseñado para la venta online de arepas colombianas artesanales. Este portal permite a los usuarios:

- Explorar el catálogo completo de productos disponibles
- Agregar productos al carrito de compras
- Realizar pedidos de manera segura
- Gestionar sus compras y descargar facturas
- Comentar y calificar productos
- Guardar productos favoritos para compras futuras

### 1.2 Alcance del Manual

Este manual está dirigido a los **usuarios finales** (clientes) del portal ColombiArepas y cubre todas las funcionalidades disponibles para la realización de compras en línea. Incluye:

- Pasos detallados para cada operación
- Capturas de pantalla descriptivas (a agregar)
- Solución de problemas comunes
- Buenas prácticas de uso

**Nota:** Este documento se complementa con el Manual del Administrador y el Manual Técnico, que cubren aspectos de gestión y configuración del sistema.

---

## 2. Requerimientos del Sistema

### 2.1 Requerimientos de Hardware

| Componente | Mínimo | Recomendado |
|------------|--------|-------------|
| **Procesador** | Dual Core 1.5 GHz | Quad Core 2.0 GHz o superior |
| **Memoria RAM** | 2 GB | 4 GB o superior |
| **Espacio en disco** | 100 MB libre | 500 MB libre |
| **Resolución de pantalla** | 1024x768 píxeles | 1920x1080 píxeles o superior |
| **Conexión a Internet** | 1 Mbps | 5 Mbps o superior |

### 2.2 Requerimientos de Software

#### 2.2.1 Navegadores Web Compatibles

| Navegador | Versión Mínima | Versión Recomendada |
|-----------|----------------|---------------------|
| **Google Chrome** | 90+ | Última versión |
| **Mozilla Firefox** | 88+ | Última versión |
| **Microsoft Edge** | 90+ | Última versión |
| **Safari** | 14+ | Última versión |
| **Opera** | 76+ | Última versión |

#### 2.2.2 Configuración del Navegador

- **JavaScript:** Debe estar habilitado (requerido para funcionalidad completa)
- **Cookies:** Deben estar habilitadas (requerido para sesión de usuario y carrito)
- **Pop-ups:** Permitir para ventanas emergentes (necesario para algunas funciones)
- **Caché:** Recomendado activar para mejor rendimiento

### 2.3 Requerimientos de Conexión

- **Internet:** Conexión estable de banda ancha recomendada
- **Velocidad mínima:** 1 Mbps para navegación fluida
- **Firewall:** Asegurar que el puerto 80 (HTTP) y 443 (HTTPS) no estén bloqueados

### 2.4 Pautas de Accesibilidad Mínimas

El sistema cumple con los estándares WCAG 2.1 nivel AA y proporciona:

- **Navegación por teclado:** Todas las funciones principales accesibles mediante teclado
- **Contraste adecuado:** Relación de contraste mínima de 4.5:1 para texto normal
- **Textos alternativos:** Todas las imágenes tienen descripciones alternativas
- **Etiquetas de formulario:** Todos los campos de formulario tienen etiquetas asociadas
- **Tamaños de fuente:** Tamaños ajustables mediante zoom del navegador (hasta 200% sin pérdida de funcionalidad)

---

## 3. Acceso e Inicio del Sistema

### 3.1 URL del Portal

Para acceder al portal ColombiArepas, ingresa la siguiente dirección en tu navegador:

```
http://localhost:8080
```

**Nota:** En producción, la URL será proporcionada por el administrador del sistema.

### 3.2 Página Principal

Al acceder al portal, verás la **página principal (Home)** que incluye:

#### 3.2.1 Elementos Visibles

1. **Barra de navegación superior:**
   - Logo de ColombiArepas (izquierda)
   - Menú de navegación (centro/izquierda)
   - Iconos de acciones: Carrito, Favoritos, Modo Oscuro, Iniciar Sesión (derecha)

2. **Sección de bienvenida:**
   - Título principal
   - Descripción de la marca
   - Botones de acción rápida

3. **Productos destacados:**
   - Hasta 5 productos disponibles
   - Imagen, nombre, precio y botón "Agregar al carrito" para cada producto

4. **Ofertas especiales:**
   - Banner flotante con ofertas (si están disponibles)

5. **Pie de página:**
   - Enlaces legales (Políticas de privacidad, Términos y condiciones)
   - Información de contacto
   - Enlace "Nosotros"

### 3.3 Primera Visita

**Como usuario nuevo, puedes:**
- ✅ Explorar el catálogo completo de productos (sin registro)
- ✅ Ver detalles de cada producto
- ⚠️ Para realizar compras necesitas crear una cuenta (gratuita) o iniciar sesión

---

## 4. Navegación General

### 4.1 Estructura del Menú

La barra de navegación principal contiene:

| Opción | Descripción | Acceso |
|--------|-------------|--------|
| **Inicio** | Vuelve a la página principal | Todos |
| **Catálogo** | Muestra todos los productos disponibles | Todos |
| **Mis Pedidos** | Historial de pedidos realizados | Solo usuarios autenticados |
| **Carrito** 🛒 | Ver y gestionar productos en el carrito | Solo usuarios autenticados |
| **Favoritos** ❤️ | Lista de productos favoritos | Solo usuarios autenticados |
| **Iniciar Sesión** | Acceso para usuarios registrados | Solo usuarios no autenticados |
| **Registrarse** | Crear nueva cuenta de usuario | Solo usuarios no autenticados |

### 4.2 Iconos y Acciones Rápidas

- **🛒 Carrito:** Acceso directo al carrito, muestra badge con cantidad de productos
- **❤️ Favoritos:** Acceso a lista de productos favoritos
- **🌙 Modo Oscuro:** Alternar entre tema claro y oscuro
- **Cerrar Sesión:** Disponible solo para usuarios autenticados

### 4.3 Navegación Responsiva

En dispositivos móviles, el menú se colapsa en un botón hamburguesa (☰) y se despliega al hacer clic.

---

## 5. Registro de Usuario

### 5.1 ¿Por qué registrarse?

El registro es **gratuito** y te permite:
- ✅ Realizar pedidos de productos
- ✅ Guardar productos en favoritos
- ✅ Comentar productos
- ✅ Acceder al historial de pedidos
- ✅ Descargar facturas
- ✅ Recibir confirmaciones por correo

### 5.2 Acceso al Formulario

**Pasos:**
1. Haz clic en **"Registrarse"** en la barra de navegación
2. O accede a: `http://localhost:8080/register`

**Nota:** Si intentas agregar un producto al carrito sin estar registrado, serás redirigido automáticamente al registro.

### 5.3 Proceso de Registro

#### 5.3.1 Campos Requeridos

| Campo | Descripción | Requisitos | Ejemplo |
|-------|-------------|------------|---------|
| **Nombre Completo** | Tu nombre y apellidos | Obligatorio, mínimo 2 caracteres | "Juan Pérez" |
| **Email** | Correo electrónico único | Obligatorio, formato válido | "juan@email.com" |
| **Contraseña** | Contraseña para tu cuenta | Obligatorio, mínimo 6 caracteres | "mipassword123" |

#### 5.3.2 Validaciones

El sistema valida automáticamente:
- ✅ Email único (no duplicado)
- ✅ Formato de email válido
- ✅ Contraseña mínimo 6 caracteres
- ✅ Nombre no vacío

#### 5.3.3 Confirmación

1. Completa todos los campos
2. Haz clic en **"Registrarse"**
3. Si los datos son válidos:
   - ✅ Se crea tu cuenta automáticamente
   - ✅ Se asigna el rol de **CLIENTE**
   - ✅ Redirección a página principal
   - ✅ Sesión iniciada automáticamente

#### 5.3.4 Manejo de Errores

| Error | Causa | Solución |
|-------|-------|----------|
| "El email ya está registrado" | Email duplicado | Usa otro email o inicia sesión |
| "Formato de email no válido" | Email mal formateado | Verifica formato (ejemplo@dominio.com) |
| "Contraseña debe tener al menos 6 caracteres" | Contraseña muy corta | Ingresa mínimo 6 caracteres |
| "El nombre es requerido" | Campo vacío | Completa el campo nombre |

---

## 6. Inicio de Sesión

### 6.1 Acceso al Formulario

**Pasos:**
1. Haz clic en **"Iniciar Sesión"** en la barra de navegación
2. O accede a: `http://localhost:8080/login`

### 6.2 Proceso de Inicio de Sesión

#### 6.2.1 Credenciales

| Campo | Descripción | Requisitos |
|-------|-------------|------------|
| **Email** | Correo con el que te registraste | Obligatorio, formato válido |
| **Contraseña** | Contraseña de tu cuenta | Obligatorio |

#### 6.2.2 Pasos

1. Ingresa email y contraseña
2. Haz clic en **"Ingresar"**
3. Si las credenciales son correctas:
   - ✅ Redirección a página principal
   - ✅ Sesión activa
   - ✅ Botones de usuario autenticado visibles

#### 6.2.3 Errores Comunes

| Error | Causa | Solución |
|-------|-------|----------|
| Mensaje de error | Email o contraseña incorrectos | Verifica ambos campos |
| "Usuario no encontrado" | Email no registrado | Regístrate primero |

**Solución de problemas:**
1. Verifica email sin espacios
2. Verifica contraseña (mayúsculas/minúsculas)
3. Asegura cookies habilitadas
4. Contacta administrador si olvidaste contraseña

### 6.3 Cerrar Sesión

1. Haz clic en **"Cerrar Sesión"** en la barra superior derecha
2. Redirección a página de inicio de sesión
3. Sesión cerrada

**Nota:** El carrito se mantiene guardado y estará disponible al volver a iniciar sesión.

---

## 7. Exploración de Productos y Catálogo

### 7.1 Acceso al Catálogo

**Opciones para ver productos:**

1. **Desde la página principal:** Haz clic en el botón "Ver Catálogo" en cualquier producto destacado
2. **Desde el menú:** Haz clic en **"Catálogo"** en la barra de navegación
3. **URL directa:** `http://localhost:8080/productos`

**[CAPTURA DE PANTALLA 1: Página del Catálogo]**
*Descripción: Captura de pantalla completa de la página del catálogo mostrando la barra de búsqueda, filtros a la izquierda, y la cuadrícula de productos con imágenes, nombres y precios.*

### 7.2 Vista del Catálogo

El catálogo muestra todos los productos disponibles con:

- **Imagen del producto**
- **Nombre del producto**
- **Precio** (formato: $XX.XXX)
- **Stock disponible** (si está habilitado)
- **Botón "Agregar al Carrito"** (solo usuarios autenticados)
- **Botón "Ver Detalles"**

### 7.3 Filtros y Búsqueda

#### 7.3.1 Barra de Búsqueda

**Ubicación:** Parte superior del catálogo

**Uso:**

1. Escribe el nombre o palabras clave del producto que buscas
2. Presiona **Enter** o haz clic en el botón de búsqueda
3. El sistema mostrará productos que coincidan con tu búsqueda

**Ejemplo:** Buscar "arepa de queso" mostrará todos los productos relacionados.

**[CAPTURA DE PANTALLA 2: Barra de Búsqueda]**
*Descripción: Captura mostrando la barra de búsqueda en la parte superior del catálogo con un ejemplo de búsqueda ingresado (ej: "arepa").*

#### 7.3.2 Filtro por Categoría

**Ubicación:** Panel lateral izquierdo o sección de filtros

**Opciones:**
- Todas las categorías (predeterminado)
- Arepas Clásicas
- Arepas Especiales
- Bebidas
- (Otras categorías disponibles según el catálogo)

**Uso:**
1. Selecciona una categoría del menú desplegable
2. El catálogo se filtrará automáticamente
3. Para ver todos los productos nuevamente, selecciona "Todas las categorías"

**[CAPTURA DE PANTALLA 3: Filtro por Categoría]**
*Descripción: Captura del panel de filtros mostrando el menú desplegable de categorías con opciones visibles.*

#### 7.3.3 Filtro por Rango de Precio

**Campos disponibles:**
- **Precio mínimo:** Ingresa el precio más bajo deseado
- **Precio máximo:** Ingresa el precio más alto deseado

**Uso:**
1. Completa los campos de precio mínimo y máximo
2. Haz clic en **"Aplicar Filtros"**
3. El catálogo mostrará solo productos dentro del rango seleccionado

**Ejemplo:** Precio mínimo: $5.000 - Precio máximo: $15.000

**[CAPTURA DE PANTALLA 4: Filtro por Precio]**
*Descripción: Captura del formulario de filtros mostrando los campos de precio mínimo y máximo con valores ejemplo ingresados.*

#### 7.3.4 Ordenamiento

**Opciones de ordenamiento:**
- **Por defecto:** Sin ordenamiento específico
- **Precio: Menor a Mayor**
- **Precio: Mayor a Menor**
- **Nombre: A-Z**
- **Nombre: Z-A**

**Uso:**
1. Selecciona el criterio de ordenamiento del menú desplegable
2. El catálogo se reorganizará automáticamente

#### 7.3.5 Combinar Filtros

Puedes combinar múltiples filtros simultáneamente. Todos los filtros se aplican de forma conjunta.

### 7.4 Vista de Detalles del Producto

#### 7.4.1 Acceso a Detalles

**Para ver los detalles completos de un producto:**

1. Haz clic en la imagen del producto o en el botón **"Ver Detalles"**
2. O accede directamente a: `http://localhost:8080/productos/{id}`

**[CAPTURA DE PANTALLA 5: Página de Detalles del Producto]**
*Descripción: Captura completa de la página de detalles mostrando las imágenes del producto (principal y miniaturas), nombre, descripción, precio, stock, botones de acción (Agregar al Carrito, Favoritos), y sección de comentarios.*

#### 7.4.2 Información Disponible

La página de detalles incluye:

**Sección de Imágenes:**
- **Imagen principal:** Imagen destacada del producto
- **Imagen de muestra:** Vista adicional del producto (si está disponible)
- **Tabla nutricional:** Información nutricional del producto (si está disponible)
- **Miniaturas:** Navegación entre imágenes

**Información del Producto:**
- **Nombre completo**
- **Descripción corta:** Resumen del producto
- **Descripción detallada:** Información completa (ingredientes, características, etc.)
- **Unidades por paquete:** Cantidad de arepas incluidas (ejemplo: "5 unidades")
- **Precio:** Precio unitario
- **Stock disponible:** Cantidad de productos en inventario

**Acciones Disponibles:**
- **Botón "Agregar al Carrito"** (solo usuarios autenticados)
- **Botón "Agregar a Favoritos"** ❤️ (solo usuarios autenticados)
- **Campo de cantidad:** Para seleccionar cuántas unidades agregar

**Sección de Comentarios:**
- Lista de comentarios de otros usuarios
- Formulario para agregar tu propio comentario (solo usuarios autenticados)

### 7.5 Agregar Producto al Carrito desde el Catálogo

**Pasos:**

1. Navega hasta el producto que deseas agregar
2. Haz clic en el botón **"Agregar al Carrito"**
3. Si no estás autenticado:
   - ⚠️ Serás redirigido al inicio de sesión
   - 📝 Un mensaje te indicará que necesitas iniciar sesión
4. Si estás autenticado:
   - ✅ El producto se agregará al carrito
   - ✅ Verás una notificación de confirmación (toast)
   - ✅ El contador del carrito se actualizará

**[CAPTURA DE PANTALLA 6: Notificación de Producto Agregado]**
*Descripción: Captura mostrando la notificación toast/emergente que aparece cuando se agrega un producto al carrito exitosamente, mostrando el mensaje de confirmación.*

**Nota:** Si agregas el mismo producto múltiples veces, la cantidad se sumará en el carrito.

---

## 8. Carrito de Compras

### 8.1 Acceso al Carrito

**Opciones para acceder:**

1. **Desde el menú:** Haz clic en el icono 🛒 **"Carrito"** en la barra de navegación
2. **Desde el catálogo:** Después de agregar un producto, haz clic en el icono del carrito
3. **URL directa:** `http://localhost:8080/carrito`

**Requisito:** Debes estar autenticado para ver y gestionar tu carrito.

**[CAPTURA DE PANTALLA 7: Vista del Carrito con Productos]**
*Descripción: Captura completa de la página del carrito mostrando la lista de productos agregados, con imagen, nombre, precio unitario, controles de cantidad (+/-), subtotal por producto, y el resumen total a la derecha con el botón "Proceder al Pago".*

### 8.2 Vista del Carrito

El carrito muestra:

#### 8.2.1 Lista de Productos

Para cada producto en el carrito verás:

- **Imagen del producto** (thumbnail)
- **Nombre del producto**
- **Precio unitario**
- **Cantidad:** Campo editable con botones +/-
- **Subtotal:** Precio unitario × Cantidad
- **Botón eliminar:** Para quitar el producto del carrito

#### 8.2.2 Resumen de Compra

**Panel lateral derecho (en pantallas grandes) o inferior (en móviles):**

- **Subtotal:** Suma de todos los productos
- **Total a Pagar:** Monto final (incluye todos los productos)
- **Botón "Proceder al Pago"** o **"Confirmar Pedido"**

**[CAPTURA DE PANTALLA 8: Carrito Vacío]**
*Descripción: Captura del carrito cuando está vacío, mostrando el mensaje "Tu carrito está vacío" y el botón "Ver Catálogo".*

### 8.3 Gestión del Carrito

#### 8.3.1 Modificar Cantidad

**Opción 1: Usando botones + y -**

1. Localiza el producto cuya cantidad deseas modificar
2. Haz clic en el botón **"+"** para aumentar
3. Haz clic en el botón **"-"** para disminuir
4. El subtotal y el total se actualizarán automáticamente

**Opción 2: Escribiendo directamente**

1. Haz clic en el campo de cantidad
2. Ingresa el número deseado
3. Presiona **Enter** o haz clic fuera del campo
4. El sistema actualizará automáticamente

**Validaciones:**

- ⚠️ **Cantidad mínima:** 1 unidad
- ⚠️ **Stock disponible:** No puedes exceder el stock disponible del producto
- ✅ Si intentas agregar más de lo disponible, verás un mensaje de error

**[CAPTURA DE PANTALLA 9: Modificar Cantidad en Carrito]**
*Descripción: Captura detallada de un producto en el carrito mostrando los botones + y -, el campo de cantidad editable, y cómo se actualiza el subtotal.*

#### 8.3.2 Eliminar Producto

**Para eliminar un producto del carrito:**

1. Localiza el producto que deseas eliminar
2. Haz clic en el botón **"Eliminar"** o **"🗑️"** junto al producto
3. El producto se eliminará inmediatamente
4. El total se recalculará automáticamente

### 8.4 Verificación de Stock

**Antes de proceder al pago:**

- ✅ El sistema verifica automáticamente que todos los productos tengan stock suficiente
- ⚠️ Si algún producto no tiene stock suficiente, verás un mensaje de error
- 💡 Se te sugerirá ajustar las cantidades o eliminar productos sin stock

---

## 9. Proceso de Compra (Checkout)

### 9.1 Acceso al Checkout

**Pasos para iniciar el proceso de compra:**

1. Asegúrate de tener productos en tu carrito
2. Revisa las cantidades y productos
3. Haz clic en el botón **"Proceder al Pago"** o **"Confirmar Pedido"** en el carrito
4. Serás redirigido a la página de resumen y confirmación

**URL:** `http://localhost:8080/pedido/resumen`

**[CAPTURA DE PANTALLA 10: Página de Resumen y Checkout]**
*Descripción: Captura completa de la página de checkout mostrando la tabla de resumen de productos en la parte superior, y el formulario de datos del cliente (información personal y de domicilio) debajo.*

### 9.2 Resumen de Compra

#### 9.2.1 Revisión de Productos

La página de resumen muestra:

**Tabla de productos:**
- Nombre de cada producto
- Cantidad
- Precio unitario
- Subtotal por producto
- **Total a Pagar:** Monto final destacado

**Recomendación:** Revisa cuidadosamente esta información antes de continuar.

**[CAPTURA DE PANTALLA 11: Tabla de Resumen de Productos]**
*Descripción: Captura detallada de la tabla de resumen mostrando todos los productos del pedido con sus cantidades, precios unitarios, subtotales y el total destacado al final.*

### 9.3 Formulario de Datos del Cliente

#### 9.3.1 Información Personal (Obligatoria)

| Campo | Descripción | Requisitos | Ejemplo |
|-------|-------------|------------|---------|
| **Nombre*** | Tu nombre de pila | Obligatorio, mínimo 2 caracteres | "Juan" |
| **Apellidos*** | Tus apellidos | Obligatorio, mínimo 2 caracteres | "Pérez García" |
| **Email de Contacto*** | Correo para notificaciones | Obligatorio, formato válido | "juan@email.com" |
| **Documento de Identidad*** | CC, TI, Pasaporte, etc. | Obligatorio | "1234567890" |
| **Teléfono*** | Número de contacto | Obligatorio | "3001234567" |

#### 9.3.2 Información de Domicilio (Obligatoria)

| Campo | Descripción | Requisitos | Ejemplo |
|-------|-------------|------------|---------|
| **Dirección*** | Calle, carrera, número | Obligatorio | "Calle 123 #45-67" |
| **Apartamento/Oficina** | (Opcional) | Opcional | "Apto 201" |
| **Barrio*** | Barrio o sector | Obligatorio | "Centro" |
| **Ciudad*** | Ciudad de entrega | Obligatorio | "Bogotá" |

**Nota:** Los campos marcados con * son obligatorios.

**[CAPTURA DE PANTALLA 12: Formulario de Datos del Cliente]**
*Descripción: Captura del formulario completo mostrando todos los campos de información personal y de domicilio, con ejemplos de datos ingresados y los campos marcados con asterisco (*) para indicar que son obligatorios.*

#### 9.3.3 Servicio de Domicilio

- **Checkbox:** "Solicitar servicio de domicilio"
- Si lo marcas, el administrador contactará para coordinar la entrega

### 9.4 Información de Pago

#### 9.4.1 Método de Pago

**Opciones disponibles:**

- **Tarjeta de Crédito**
- **Tarjeta de Débito**
- **Transferencia Bancaria**
- **Pago Contra Entrega** (si está habilitado)
- **Otros métodos** (según configuración)

**Selección:**

1. Selecciona tu método de pago preferido del menú desplegable
2. Dependiendo del método, aparecerán campos adicionales

**[CAPTURA DE PANTALLA 13: Selección de Método de Pago]**
*Descripción: Captura del menú desplegable de métodos de pago con las opciones visibles (Tarjeta de Crédito, Tarjeta de Débito, Transferencia Bancaria, etc.).*

#### 9.4.2 Datos de Tarjeta (Para pagos con tarjeta)

**Si seleccionas Tarjeta de Crédito o Débito:**

| Campo | Descripción | Requisitos | Ejemplo |
|-------|-------------|------------|---------|
| **Tipo de Tarjeta*** | Visa, Mastercard, etc. | Obligatorio | "Visa" |
| **Número de Tarjeta*** | 13-19 dígitos | Obligatorio, sin espacios | "1234567890123456" |
| **Nombre del Titular*** | Nombre en la tarjeta | Obligatorio | "JUAN PEREZ" |
| **Fecha de Vencimiento*** | MM/AA | Obligatorio | "12/25" |
| **CVV*** | Código de seguridad | Obligatorio, 3-4 dígitos | "123" |

**Nota:** Esta información se procesa de forma segura y encriptada.

**[CAPTURA DE PANTALLA 14: Formulario de Datos de Tarjeta]**
*Descripción: Captura del formulario de pago con tarjeta mostrando todos los campos (tipo de tarjeta, número, titular, fecha de vencimiento, CVV) con ejemplos de datos ingresados (números enmascarados para seguridad).*

#### 9.4.3 Transferencia Bancaria

**Si seleccionas Transferencia Bancaria:**

1. Selecciona el **Banco** del menú desplegable
2. Se te proporcionará una referencia de pago única
3. Deberás realizar la transferencia con esa referencia
4. El pago se verificará manualmente por el administrador

**[CAPTURA DE PANTALLA 15: Formulario de Transferencia Bancaria]**
*Descripción: Captura mostrando el menú desplegable de bancos y el campo donde aparece la referencia de pago generada.*

### 9.5 Confirmación del Pedido

#### 9.5.1 Revisión Final

**Antes de confirmar, verifica:**

- ✅ Todos los productos y cantidades son correctos
- ✅ Los datos personales están completos y correctos
- ✅ La dirección de entrega es la correcta
- ✅ El método de pago está seleccionado
- ✅ Los datos de pago están completos (si aplica)

#### 9.5.2 Proceso de Confirmación

**Pasos:**

1. Revisa toda la información
2. Haz clic en el botón **"Confirmar Pedido"** o **"Finalizar Compra"**
3. El sistema procesará:
   - ✅ Validación de stock
   - ✅ Procesamiento del pago
   - ✅ Creación del pedido
   - ✅ Actualización del inventario
   - ✅ Generación de la factura PDF
   - ✅ Envío de correo de confirmación

#### 9.5.3 Manejo de Errores Durante el Checkout

**Errores comunes:**

| Error | Causa | Solución |
|-------|-------|----------|
| "Por favor, completa todos los campos requeridos marcados con *" | Faltan campos obligatorios | Completa todos los campos marcados con * |
| "El formato del email de contacto no es válido" | Email mal formateado | Verifica que el email tenga formato válido |
| "No hay suficiente stock de [Producto]" | Producto agotado | Ajusta la cantidad o elimina el producto |
| "El número de tarjeta debe tener entre 13 y 19 dígitos" | Número de tarjeta incorrecto | Verifica el número de tarjeta |
| "El CVV debe tener 3 o 4 dígitos numéricos" | CVV incorrecto | Verifica el código CVV |

**[CAPTURA DE PANTALLA 16: Mensaje de Error en Checkout]**
*Descripción: Captura mostrando un mensaje de error típico en el formulario de checkout (ej: "Por favor, completa todos los campos requeridos"), destacando visualmente qué campos faltan.*

### 9.6 Página de Confirmación

#### 9.6.1 Después de Confirmar el Pedido

Una vez confirmado exitosamente, verás la **página de confirmación** con:

**Mensaje de éxito:**
- ✅ "Pedido Confirmado Exitosamente"
- 📧 "Se ha enviado un correo de confirmación a tu email"

**Información del Pedido:**
- **Número de Pedido:** ID único del pedido (ejemplo: #123)
- **Fecha y Hora:** Fecha de creación del pedido
- **Total Pagado:** Monto total del pedido

**Información de Pago:**
- Método de pago utilizado
- Tipo de tarjeta (si aplica)
- Últimos dígitos de la tarjeta (enmascarados)
- Referencia de pago (si aplica)
- Estado del pago: ✅ Aprobado / ⏳ Pendiente

**Información de Domicilio:**
- Dirección completa
- Ciudad y barrio
- Teléfono de contacto

**Lista de Productos:**
- Tabla con todos los productos del pedido
- Cantidad y subtotal de cada uno

**Acciones Disponibles:**
- **Botón "Descargar Factura PDF"**: Descarga la factura en formato PDF
- **Botón "Ver Mis Pedidos"**: Accede al historial de pedidos
- **Botón "Continuar Comprando"**: Vuelve al catálogo

**[CAPTURA DE PANTALLA 17: Página de Confirmación de Pedido]**
*Descripción: Captura completa de la página de confirmación mostrando el mensaje de éxito, número de pedido, información de pago, dirección de entrega, lista de productos, y los botones de acción (Descargar Factura, Ver Mis Pedidos, Continuar Comprando).*

#### 9.6.2 Descarga de Factura

**Para descargar la factura:**

1. Haz clic en el botón **"Descargar Factura PDF"**
2. El archivo PDF se descargará automáticamente
3. El nombre del archivo será: `factura_[ID_PEDIDO]_[TIMESTAMP].pdf`

**Contenido de la factura:**

- Encabezado con logo y datos de la empresa
- Número de factura y fecha
- Datos del cliente
- Detalle de productos (cantidad, nombre, precio, subtotal)
- Total a pagar
- Pie de página con información legal

**[CAPTURA DE PANTALLA 18: Factura PDF Descargada]**
*Descripción: Captura de la factura PDF abierta mostrando el formato completo del documento con todos los detalles mencionados (se puede mostrar la vista previa del PDF en el navegador o una captura del PDF abierto).*

**Nota:** También recibirás la factura adjunta en el correo de confirmación.

#### 9.6.3 Correo de Confirmación

**Después de confirmar el pedido, recibirás un correo electrónico con:**

- ✅ Confirmación del pedido
- ✅ Número de pedido
- ✅ Resumen de productos
- ✅ Total pagado
- ✅ Factura PDF adjunta
- ✅ Información de contacto para consultas

**[CAPTURA DE PANTALLA 19: Correo de Confirmación]**
*Descripción: Captura del correo electrónico de confirmación recibido en la bandeja de entrada, mostrando el asunto, el contenido del correo con los detalles del pedido, y el archivo PDF adjunto visible.*

**Nota:** Verifica tu bandeja de entrada y carpeta de spam si no recibes el correo en unos minutos.

---

## 10. Gestión de Pedidos

### 10.1 Acceso a Mis Pedidos

**Opciones para acceder:**

1. **Desde el menú:** Haz clic en **"Mis Pedidos"** en la barra de navegación
2. **URL directa:** `http://localhost:8080/mis-pedidos`

**Requisito:** Debes estar autenticado.

**[CAPTURA DE PANTALLA 20: Página Mis Pedidos]**
*Descripción: Captura completa de la página "Mis Pedidos" mostrando la lista de pedidos ordenados por fecha (más recientes primero), con número de pedido, fecha, total, estado, y botones de acción (Ver Detalles, Descargar Factura) para cada pedido.*

### 10.2 Vista del Historial

La página "Mis Pedidos" muestra:

**Lista de pedidos ordenados por fecha** (más recientes primero):

Para cada pedido verás:

- **Número de Pedido:** ID único (ejemplo: #123)
- **Fecha:** Fecha y hora de creación
- **Total:** Monto pagado
- **Estado:** Estado actual del pedido
- **Botón "Ver Detalles"**: Acceso a información completa
- **Botón "Descargar Factura"**: Descarga la factura PDF

### 10.3 Detalles de un Pedido

**Al hacer clic en "Ver Detalles" o en el número de pedido:**

Verás la información completa:

**Información General:**
- Número de pedido
- Fecha y hora
- Estado del pedido

**Productos:**
- Lista completa con imágenes
- Cantidad de cada producto
- Precio unitario
- Subtotal por producto

**Información de Entrega:**
- Dirección completa
- Ciudad y barrio
- Teléfono de contacto

**Información de Pago:**
- Método de pago
- Referencia (si aplica)
- Estado del pago

**Acciones:**
- **Descargar Factura PDF**
- **Contactar Soporte** (si está habilitado)

**[CAPTURA DE PANTALLA 21: Detalles de un Pedido]**
*Descripción: Captura de la página de detalles de un pedido específico mostrando toda la información detallada: información general, lista de productos con imágenes, información de entrega, información de pago, y botones de acción.*

### 10.4 Estados del Pedido

Los pedidos pueden tener los siguientes estados:

| Estado | Descripción | Acciones Disponibles |
|--------|-------------|----------------------|
| **Pendiente** | Pedido creado, en proceso | Ver detalles, descargar factura |
| **En Preparación** | El pedido está siendo preparado | Ver detalles, descargar factura |
| **En Camino** | Pedido enviado/entregándose | Ver detalles, rastrear (si aplica) |
| **Entregado** | Pedido entregado al cliente | Ver detalles, confirmar entrega, descargar factura |
| **Cancelado** | Pedido cancelado | Ver detalles, contactar soporte |

### 10.5 Confirmación de Entrega

**Si tu pedido fue marcado como "Entregado":**

1. 📧 Recibirás un correo electrónico con un botón de confirmación
2. 🔗 Haz clic en el botón **"Confirmo Entrega de las Arepas"**
3. ✅ Se confirmará que recibiste el pedido correctamente
4. 📝 El estado del pedido se actualizará

**[CAPTURA DE PANTALLA 22: Correo de Confirmación de Entrega]**
*Descripción: Captura del correo electrónico de confirmación de entrega mostrando el mensaje y el botón para confirmar la recepción del pedido.*

**También puedes confirmar desde "Mis Pedidos":**

1. Ve a "Mis Pedidos"
2. Localiza el pedido entregado
3. Haz clic en **"Confirmar Entrega"** (si está disponible)

---

## 11. Sistema de Favoritos

### 11.1 ¿Qué son los Favoritos?

Los favoritos te permiten:

- ✅ Guardar productos que te interesan para compras futuras
- ✅ Acceder rápidamente a tus productos preferidos
- ✅ Organizar tu lista de deseos

### 11.2 Agregar a Favoritos

**Desde el catálogo o página de detalles:**

1. Localiza el producto que deseas agregar
2. Haz clic en el icono ❤️ **"Agregar a Favoritos"** o el botón correspondiente
3. Si no estás autenticado:
   - ⚠️ Serás redirigido al inicio de sesión
4. Si estás autenticado:
   - ✅ El producto se agregará a tus favoritos
   - ✅ Verás una confirmación visual
   - ✅ El icono cambiará a ❤️ (relleno) indicando que está en favoritos

**[CAPTURA DE PANTALLA 23: Botón de Favoritos en Producto]**
*Descripción: Captura de un producto en el catálogo o página de detalles mostrando el botón/icono de favoritos (❤️) tanto en estado vacío como relleno para indicar que está agregado a favoritos.*

### 11.3 Ver Favoritos

**Para acceder a tu lista de favoritos:**

1. Haz clic en **"Favoritos ❤️"** en la barra de navegación
2. O accede a: `http://localhost:8080/favoritos`

**La página mostrará:**

- Lista de todos tus productos favoritos
- Imagen, nombre y precio de cada producto
- Botón "Agregar al Carrito" para cada producto
- Botón "Eliminar de Favoritos" ❤️

**[CAPTURA DE PANTALLA 24: Página de Favoritos]**
*Descripción: Captura completa de la página de favoritos mostrando la lista de productos guardados, con imágenes, nombres, precios, y botones para agregar al carrito o eliminar de favoritos.*

### 11.4 Eliminar de Favoritos

**Opciones para eliminar:**

1. **Desde la lista de favoritos:**
   - Haz clic en el icono ❤️ o botón "Eliminar de Favoritos"
   - El producto se eliminará de la lista

2. **Desde el catálogo o detalles:**
   - Haz clic nuevamente en el icono ❤️ (que estará relleno)
   - El producto se eliminará de favoritos

### 11.5 Usar Favoritos para Comprar

**Desde tu lista de favoritos:**

1. Revisa los productos guardados
2. Haz clic en **"Agregar al Carrito"** en el producto deseado
3. El producto se agregará directamente al carrito
4. Puedes continuar agregando más productos o ir al carrito para finalizar la compra

---

## 12. Comentarios en Productos

### 12.1 Ver Comentarios

**Los comentarios están disponibles en:**

- La página de detalles de cada producto
- Sección "Comentarios" al final de la página de detalles

**Información mostrada:**

- Nombre del usuario que comentó
- Fecha del comentario
- Texto del comentario

**[CAPTURA DE PANTALLA 25: Sección de Comentarios]**
*Descripción: Captura de la sección de comentarios en la página de detalles de un producto, mostrando la lista de comentarios existentes con nombres de usuarios, fechas y textos, y el formulario para agregar un nuevo comentario.*

### 12.2 Agregar Comentario

**Pasos para comentar:**

1. Navega a la página de detalles del producto
2. Desplázate hasta la sección "Comentarios"
3. **Requisito:** Debes estar autenticado
4. En el campo de texto, escribe tu comentario
5. Haz clic en el botón **"Agregar Comentario"** o **"Enviar"**
6. Tu comentario aparecerá inmediatamente en la lista

**Nota:** Los comentarios son públicos y visibles para todos los usuarios.

### 12.3 Reglas y Recomendaciones

**Para mantener un ambiente respetuoso:**

- ✅ Escribe comentarios constructivos y útiles
- ✅ Menciona aspectos del producto (sabor, calidad, presentación)
- ✅ Evita lenguaje ofensivo o inapropiado
- ✅ No compartas información personal
- ⚠️ Los administradores pueden eliminar comentarios inapropiados

---

## 13. Accesibilidad y Usabilidad

### 13.1 Características de Accesibilidad Implementadas

El sistema ColombiArepas incluye las siguientes características de accesibilidad:

#### 13.1.1 Navegación por Teclado

**Atajos de teclado principales:**

- **Tab:** Navegar entre elementos interactivos (campos, botones, enlaces)
- **Enter/Space:** Activar botones y enlaces
- **Escape:** Cerrar modales o ventanas emergentes
- **Flechas:** Navegar en menús desplegables

**Todas las funciones principales son accesibles mediante teclado.**

#### 13.1.2 Textos Alternativos

- ✅ Todas las imágenes tienen atributos `alt` descriptivos
- ✅ Los iconos tienen etiquetas de texto o atributos `aria-label`
- ✅ Los botones tienen textos descriptivos o atributos `title`

#### 13.1.3 Contraste y Legibilidad

- ✅ Relación de contraste mínima de 4.5:1 para texto normal
- ✅ Relación de contraste de 3:1 para textos grandes
- ✅ Fuentes legibles y tamaños ajustables mediante zoom del navegador

#### 13.1.4 Etiquetas de Formularios

- ✅ Todos los campos de formulario tienen etiquetas asociadas (`<label>`)
- ✅ Campos obligatorios están marcados claramente (*)
- ✅ Mensajes de error descriptivos y accesibles

#### 13.1.5 Navegación por Lectores de Pantalla

El sistema es compatible con lectores de pantalla como:

- NVDA (Windows)
- JAWS (Windows)
- VoiceOver (macOS/iOS)
- TalkBack (Android)

**Características:**

- Estructura semántica HTML5 (headers, nav, main, footer)
- Atributos ARIA cuando es necesario
- Orden lógico de lectura

### 13.2 Modo Oscuro

**Para activar/desactivar el modo oscuro:**

1. Haz clic en el icono 🌙 en la barra de navegación
2. El tema cambiará entre claro y oscuro
3. La preferencia se guarda automáticamente en tu navegador

**[CAPTURA DE PANTALLA 26: Modo Oscuro Activado]**
*Descripción: Captura de la página principal o catálogo mostrando el modo oscuro activado, contrastando con el modo claro para mostrar la diferencia visual.*

**Beneficios:**

- Reduce la fatiga visual en ambientes con poca luz
- Mejora la legibilidad para algunos usuarios
- Personalización según preferencias

### 13.3 Diseño Responsivo

**El sistema se adapta a diferentes tamaños de pantalla:**

| Dispositivo | Características |
|-------------|-----------------|
| **Desktop** (>1024px) | Vista completa con todas las funcionalidades visibles |
| **Tablet** (768px-1024px) | Menú colapsable, diseño adaptado |
| **Smartphone** (<768px) | Menú hamburguesa, diseño vertical optimizado |

**[CAPTURA DE PANTALLA 27: Vista Móvil del Sitio]**
*Descripción: Captura del sitio en un dispositivo móvil o simulación de móvil, mostrando el menú hamburguesa desplegado y cómo se adapta el diseño a pantallas pequeñas.*

**Elementos adaptativos:**

- Menú de navegación (se colapsa en móviles)
- Imágenes (se redimensionan automáticamente)
- Tablas (se convierten en lista en móviles)
- Formularios (campos apilados verticalmente)

### 13.4 Zoom del Navegador

**Puedes aumentar el tamaño de la interfaz:**

- **Chrome/Edge:** `Ctrl + +` (aumentar) / `Ctrl + -` (disminuir)
- **Firefox:** `Ctrl + +` / `Ctrl + -`
- **Safari:** `Cmd + +` / `Cmd + -`

**El sistema mantiene la funcionalidad hasta 200% de zoom.**

### 13.5 Validaciones de Formularios

**Todas las validaciones son claras y accesibles:**

- ✅ Mensajes de error en tiempo real
- ✅ Indicadores visuales (campos en rojo para errores)
- ✅ Mensajes de éxito para confirmaciones
- ✅ Instrucciones claras para cada campo

---

## 14. Seguridad del Sistema

### 14.1 Medidas de Seguridad Implementadas

#### 14.1.1 Autenticación Segura

- ✅ **Encriptación de contraseñas:** Las contraseñas se almacenan encriptadas (BCrypt)
- ✅ **Sesiones seguras:** Las sesiones se gestionan de forma segura
- ✅ **Protección CSRF:** Protección contra ataques Cross-Site Request Forgery
- ✅ **Logout seguro:** Al cerrar sesión, la sesión se invalida completamente

#### 14.1.2 Validación de Datos

**Validaciones en formularios:**

- ✅ **Validación del lado del cliente:** Verificación inmediata en el navegador
- ✅ **Validación del lado del servidor:** Verificación adicional en el servidor
- ✅ **Sanitización de entradas:** Prevención de inyección de código
- ✅ **Validación de tipos de datos:** Verificación de formatos (email, números, etc.)

#### 14.1.3 Protección de Información Personal

- ✅ **Datos encriptados:** Información sensible se maneja de forma segura
- ✅ **Acceso restringido:** Solo el usuario puede ver sus propios pedidos
- ✅ **Facturas privadas:** Solo el cliente que hizo el pedido puede descargar su factura

#### 14.1.4 Seguridad en Pagos

- ✅ **Validación de tarjetas:** Verificación de formato y validez
- ✅ **Datos enmascarados:** Números de tarjeta se muestran parcialmente enmascarados
- ✅ **Procesamiento seguro:** Los datos de pago se procesan de forma segura

### 14.2 Buenas Prácticas de Seguridad para el Usuario

#### 14.2.1 Contraseñas Seguras

**Recomendaciones:**

- ✅ Usa al menos 8 caracteres (el sistema requiere mínimo 6)
- ✅ Combina letras mayúsculas, minúsculas, números y símbolos
- ✅ No uses información personal (nombres, fechas)
- ✅ No compartas tu contraseña con nadie
- ✅ Cambia tu contraseña periódicamente

**Ejemplo de contraseña segura:** `MiAr3p@F@vorit@2024!`

#### 14.2.2 Protección de Sesión

- ✅ **Cierra sesión:** Siempre cierra sesión si usas un equipo compartido
- ✅ **No compartas tu cuenta:** Cada usuario debe tener su propia cuenta
- ✅ **Verifica la URL:** Asegúrate de estar en el sitio oficial

#### 14.2.3 Datos de Pago

- ✅ **Verifica el sitio:** Confirma que estás en el sitio oficial antes de ingresar datos de pago
- ✅ **No compartas información:** Nunca compartas tu número de tarjeta o CVV por email o teléfono
- ✅ **Revisa tus pedidos:** Verifica regularmente tus pedidos y facturas

### 14.3 Privacidad de Datos

**El sistema respeta tu privacidad:**

- ✅ **Datos personales:** Se usan únicamente para procesar pedidos y comunicaciones
- ✅ **Datos de pago:** Se procesan de forma segura y no se almacenan completos
- ✅ **Cookies:** Se usan solo para funcionalidad del sitio (sesión, carrito, preferencias)

**Para más información, consulta las Políticas de Privacidad del sitio.**

---

## 15. Preguntas Frecuentes

### 15.1 Registro y Cuenta

**P: ¿El registro es gratuito?**  
R: Sí, el registro es completamente gratuito y solo toma unos minutos.

**P: ¿Puedo cambiar mi email después de registrarme?**  
R: Actualmente, el cambio de email debe realizarse contactando al administrador. Esta funcionalidad está planificada para futuras versiones.

**P: ¿Qué hago si olvidé mi contraseña?**  
R: Contacta al administrador del sistema o al soporte técnico para restablecer tu contraseña.

**P: ¿Puedo tener múltiples cuentas?**  
R: Técnicamente sí, pero recomendamos una cuenta por usuario para evitar confusiones en los pedidos.

### 15.2 Productos y Catálogo

**P: ¿Cómo sé si un producto está disponible?**  
R: Los productos disponibles se muestran en el catálogo. Si un producto está agotado, puede no aparecer o mostrar "Agotado".

**P: ¿Puedo reservar un producto?**  
R: Actualmente no hay sistema de reservas. Los productos se venden según disponibilidad de stock.

**P: ¿Los precios incluyen IVA?**  
R: Los precios mostrados son los precios finales. Consulta la factura para ver el desglose de impuestos si aplica.

**P: ¿Hay descuentos por compras al por mayor?**  
R: Contacta directamente al administrador para consultar sobre descuentos por volumen.

### 15.3 Carrito y Compras

**P: ¿Cuánto tiempo se guarda mi carrito?**  
R: Tu carrito se mantiene mientras tu sesión esté activa. Si cierras sesión y vuelves a iniciar, tu carrito debería persistir (según configuración).

**P: ¿Puedo modificar un pedido después de confirmarlo?**  
R: Una vez confirmado, un pedido no puede ser modificado por el cliente. Contacta al soporte si necesitas cambios.

**P: ¿Puedo cancelar un pedido?**  
R: Contacta al soporte técnico lo antes posible. Los pedidos pueden cancelarse según políticas de la empresa.

**P: ¿Cuál es el tiempo de entrega?**  
R: El tiempo de entrega varía según la ubicación y disponibilidad. Consulta la información en el checkout o contacta al soporte.

### 15.4 Pagos

**P: ¿Qué métodos de pago aceptan?**  
R: El sistema acepta tarjetas de crédito, débito, transferencia bancaria y pago contra entrega (según disponibilidad).

**P: ¿Es seguro ingresar mi información de tarjeta?**  
R: Sí, el sistema procesa los datos de pago de forma segura y encriptada. Sin embargo, siempre verifica que estés en el sitio oficial.

**P: ¿Recibiré un comprobante de pago?**  
R: Sí, recibirás una factura PDF por correo electrónico y podrás descargarla desde "Mis Pedidos".

**P: ¿Qué pasa si mi pago no se procesa?**  
R: Verifica los datos ingresados. Si el problema persiste, contacta a tu banco o al soporte técnico.

### 15.5 Facturas y Comprobantes

**P: ¿Cómo descargo mi factura?**  
R: Puedes descargarla desde la página de confirmación del pedido o desde "Mis Pedidos" haciendo clic en "Descargar Factura PDF".

**P: ¿La factura tiene validez fiscal?**  
R: Las facturas generadas por el sistema son facturas electrónicas válidas según la normativa colombiana.

**P: ¿Puedo solicitar una copia de mi factura?**  
R: Sí, puedes descargar tu factura las veces que necesites desde "Mis Pedidos".

### 15.6 Problemas Técnicos

**P: La página no carga correctamente**  
R: Verifica tu conexión a Internet, actualiza la página (F5) o limpia la caché del navegador.

**P: No puedo agregar productos al carrito**  
R: Verifica que hayas iniciado sesión. Si el problema persiste, contacta al soporte.

**P: No recibo el correo de confirmación**  
R: Verifica tu carpeta de spam. Si no lo encuentras, verifica que el email ingresado sea correcto o contacta al soporte.

**P: El botón de pago no funciona**  
R: Verifica que todos los campos requeridos estén completos y que JavaScript esté habilitado en tu navegador.

---

## 16. Soporte Técnico

### 16.1 Canales de Atención

#### 16.1.1 Contacto por Email

**Para consultas técnicas o problemas:**

- **Email:** soporte@colombiarepas.com (ejemplo - actualizar con email real)
- **Tiempo de respuesta:** 24-48 horas hábiles

**Incluye en tu email:**

- Descripción detallada del problema
- Pasos para reproducir el error (si aplica)
- Capturas de pantalla (si es posible)
- Información de tu cuenta (email registrado)

#### 16.1.2 Soporte Telefónico

- **Teléfono:** +57 XXX XXX XXXX (ejemplo - actualizar con teléfono real)
- **Horario de atención:** Lunes a Viernes, 8:00 AM - 6:00 PM

#### 16.1.3 Chat en Línea

Si está disponible, busca el widget de chat en la esquina inferior derecha de la página.

### 16.2 Información para Reportar Problemas

**Cuando reportes un problema, proporciona:**

1. **Descripción del problema:**
   - ¿Qué estabas intentando hacer?
   - ¿Qué resultado esperabas?
   - ¿Qué resultado obtuviste?

2. **Información del sistema:**
   - Navegador y versión
   - Sistema operativo
   - Dispositivo (Desktop/Móvil)

3. **Pasos para reproducir:**
   - Lista detallada de los pasos que seguiste

4. **Capturas de pantalla:**
   - Si es posible, incluye capturas del error

5. **Información de tu cuenta:**
   - Email registrado (no compartas tu contraseña)

### 16.3 Recursos Adicionales

- **Página "Nosotros":** Información sobre la empresa
- **Políticas de Privacidad:** Información sobre el manejo de datos
- **Términos y Condiciones:** Reglas de uso del sitio
- **Página de Envíos:** Información sobre políticas de envío

### 16.4 Horarios de Atención

| Día | Horario |
|-----|---------|
| Lunes - Viernes | 8:00 AM - 6:00 PM |
| Sábados | 9:00 AM - 2:00 PM |
| Domingos y Festivos | Cerrado |

**Nota:** Los horarios pueden variar. Consulta el sitio para información actualizada.

---

## 17. Registro de Actualizaciones

### Versión 2.1 (2024)

**Cambios y mejoras:**

- ✅ Actualización completa del manual de usuario
- ✅ Sección de accesibilidad ampliada
- ✅ Mejoras en la documentación de seguridad
- ✅ Actualización de preguntas frecuentes
- ✅ Corrección de enlaces y referencias
- ✅ Agregado de marcadores para capturas de pantalla

### Versión 2.0 (Anterior)

**Características iniciales:**

- ✅ Registro e inicio de sesión
- ✅ Catálogo de productos con filtros
- ✅ Carrito de compras
- ✅ Proceso de checkout completo
- ✅ Gestión de pedidos
- ✅ Sistema de favoritos
- ✅ Comentarios en productos

### Versión 1.0 (Inicial)

**Versión inicial del sistema:**

- ✅ Funcionalidades básicas de e-commerce
- ✅ Catálogo público
- ✅ Carrito y pedidos básicos

---

## 📸 Resumen de Capturas de Pantalla Requeridas

A continuación se lista el resumen de todas las capturas de pantalla necesarias para completar el manual:

1. **CAPTURA 1:** Página del Catálogo completa
2. **CAPTURA 2:** Barra de búsqueda con ejemplo de búsqueda
3. **CAPTURA 3:** Filtro por categoría con menú desplegable
4. **CAPTURA 4:** Filtro por precio con campos llenos
5. **CAPTURA 5:** Página de detalles del producto completa
6. **CAPTURA 6:** Notificación toast de producto agregado al carrito
7. **CAPTURA 7:** Vista del carrito con productos
8. **CAPTURA 8:** Carrito vacío con mensaje
9. **CAPTURA 9:** Modificar cantidad en carrito (botones +/-)
10. **CAPTURA 10:** Página de resumen y checkout completa
11. **CAPTURA 11:** Tabla de resumen de productos
12. **CAPTURA 12:** Formulario de datos del cliente completo
13. **CAPTURA 13:** Selección de método de pago
14. **CAPTURA 14:** Formulario de datos de tarjeta
15. **CAPTURA 15:** Formulario de transferencia bancaria
16. **CAPTURA 16:** Mensaje de error en checkout
17. **CAPTURA 17:** Página de confirmación de pedido completa
18. **CAPTURA 18:** Factura PDF descargada/abierta
19. **CAPTURA 19:** Correo de confirmación en bandeja de entrada
20. **CAPTURA 20:** Página Mis Pedidos con lista de pedidos
21. **CAPTURA 21:** Detalles de un pedido específico
22. **CAPTURA 22:** Correo de confirmación de entrega
23. **CAPTURA 23:** Botón de favoritos en producto (vacío y relleno)
24. **CAPTURA 24:** Página de favoritos con productos guardados
25. **CAPTURA 25:** Sección de comentarios en producto
26. **CAPTURA 26:** Modo oscuro activado
27. **CAPTURA 27:** Vista móvil del sitio con menú hamburguesa

**Total: 27 capturas de pantalla requeridas**

**Recomendaciones para las capturas:**

- Usa resolución de al menos 1920x1080 para capturas de escritorio
- Usa formato PNG o JPG de alta calidad
- Asegúrate de que el texto sea legible
- Recorta las capturas para mostrar solo el área relevante
- Nombra los archivos descriptivamente (ej: "01_catalogo_completo.png")
- En Word, puedes insertar estas imágenes en los lugares marcados con **[CAPTURA DE PANTALLA X]**

---

## 📝 Notas Finales

Este manual de usuario ha sido diseñado para guiarte en el uso del sistema ColombiArepas siguiendo los lineamientos de MinTIC para documentación clara, accesible y centrada en tareas del usuario final.

**Instrucciones para pasar a Word:**

1. Copia todo el contenido de este archivo Markdown
2. Pégalo en un documento Word nuevo
3. Aplica estilos de Word a los títulos (Título 1, Título 2, etc.)
4. Inserta las capturas de pantalla en los lugares marcados con **[CAPTURA DE PANTALLA X]**
5. Ajusta el formato de tablas si es necesario
6. Genera el índice automático de Word
7. Revisa que todos los hipervínculos funcionen correctamente
8. Aplica formato de página profesional (márgenes, numeración, encabezado/pie de página)

**Última actualización:** 2024  
**Próxima revisión programada:** 2025

---

**© 2024 ColombiArepas - Todos los derechos reservados**

*"Sabores que unen corazones, tradición en cada bocado"*

---
