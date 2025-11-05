# 🔐 Guía de Roles y Acceso Administrativo

## ¿Dónde aparecen los roles?

### 1. **Enlace "Admin" en el Menú** 👑

El enlace **"Admin"** aparece automáticamente en la barra de navegación **SOLO si estás logueado como ADMIN**.

**Ubicación:** En la parte superior derecha de la página, junto a "Carrito" y "Mis Pedidos".

### 2. **Gestionar Roles de Usuarios** 👥

Una vez que accedas al panel de administración:

1. **Haz clic en "Admin"** (solo visible si eres ADMIN)
2. **Haz clic en "Usuarios"** en el menú del panel de admin
3. **Aquí podrás:**
   - Ver todos los usuarios y sus roles
   - Editar usuarios y cambiarles los roles
   - Eliminar usuarios

---

## 🚀 Cómo Acceder como Administrador

### Opción 1: Usar el Usuario Admin por Defecto

1. **Cierra sesión** si estás logueado (botón "Salir")
2. **Haz clic en "Iniciar Sesión"**
3. **Ingresa las credenciales:**
   - **Email:** `admin@admin.com`
   - **Password:** `admin123`
4. **Después de iniciar sesión**, verás el enlace **"Admin"** en el menú

### Opción 2: Crear un Nuevo Usuario y Asignarle Rol ADMIN

Si quieres crear otro usuario administrador:

1. Inicia sesión como `admin@admin.com`
2. Ve a **Admin > Usuarios**
3. Busca el usuario que quieres hacer admin
4. Haz clic en **"Editar"**
5. Marca la casilla de **"ROLE_ADMIN"** en los roles
6. Guarda los cambios

---

## 📍 Rutas del Panel de Administración

Una vez que tengas acceso admin, puedes acceder a:

| Ruta | Descripción |
|------|-------------|
| `/admin/reportes` | Panel de reportes con estadísticas |
| `/admin/usuarios` | Gestión de usuarios y roles |
| `/productos/admin/lista` | Gestión de productos |
| `/comentarios/admin` | Gestión de comentarios |

---

## 🔍 Verificar tu Rol Actual

Si no ves el enlace "Admin", puede ser porque:

1. **No estás logueado como ADMIN**
   - Verifica que estés usando `admin@admin.com`
   - O que tu usuario tenga el rol ADMIN asignado

2. **El rol no se asignó correctamente**
   - Ve a la base de datos y verifica en la tabla `user_roles`
   - O usa otro usuario admin para editar tu usuario

---

## 🛠️ Solución Rápida

**Si no ves productos ni el enlace Admin:**

1. **Cierra sesión** completamente
2. **Inicia sesión con:**
   - Email: `admin@admin.com`
   - Password: `admin123`
3. **Deberías ver:**
   - El enlace "Admin" en el menú
   - Los productos de ejemplo (si se crearon correctamente)

---

## 📝 Notas

- Los roles se guardan en la base de datos en la tabla `roles`
- La relación usuario-rol está en `user_roles`
- Los roles disponibles son:
  - `ROLE_ADMIN` - Acceso completo
  - `ROLE_CLIENTE` - Puede comprar y comentar
  - `ROLE_EMPLEADO` - (No implementado en esta versión)

---

**¿Siguen sin aparecer los productos?** 
- Verifica que la aplicación haya iniciado correctamente
- Revisa los logs de la consola para ver si hubo errores al crear productos
- Puedes crear productos manualmente desde: **Admin > Productos > Nuevo Producto**



