# Solución de Problemas: Imágenes y Negocios Destacados

## ✅ Problema 1: "Negocio no encontrado" - RESUELTO

Los negocios destacados ahora tienen `userId` asignado correctamente. Los IDs de los negocios son:
- **DeliaRepa Food Truck**: ID 1
- **Los Perritos**: ID 2
- **Rápida 33**: ID 3

Si aún ves el error, recarga la página o verifica que el backend esté corriendo.

## 📸 Problema 2: Imágenes no se muestran

### Verificación Rápida

1. **Verifica que las imágenes estén en la carpeta correcta:**
   ```
   frontend/public/images/
   ```

2. **Los nombres de archivo deben ser EXACTAMENTE:**
   - `delia-repa-food-truck.jpg`
   - `los-perritos.jpg`
   - `rapida-33.jpg`

3. **Verifica en la consola del navegador (F12):**
   - Busca mensajes como "Error cargando imagen: /images/..."
   - O "Imagen cargada exitosamente: /images/..."

### Pasos para Agregar las Imágenes

1. **Abre la carpeta de imágenes:**
   - Navega a: `frontend/public/images/`
   - Si la carpeta no existe, créala

2. **Copia las 3 imágenes** con estos nombres exactos:
   - `delia-repa-food-truck.jpg`
   - `los-perritos.jpg`
   - `rapida-33.jpg`

3. **Reinicia el servidor de desarrollo:**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Recarga la página** en el navegador (Ctrl+F5 para limpiar caché)

### Si las imágenes aún no aparecen:

1. **Verifica la ruta en la consola del navegador:**
   - Abre las herramientas de desarrollador (F12)
   - Ve a la pestaña "Network"
   - Busca las peticiones a `/images/...`
   - Verifica si hay errores 404

2. **Verifica que Vite esté sirviendo archivos estáticos:**
   - Los archivos en `public/` se sirven automáticamente desde la raíz
   - La URL debería ser: `http://localhost:5173/images/nombre-archivo.jpg`

3. **Prueba accediendo directamente a la imagen:**
   - Abre en el navegador: `http://localhost:5173/images/delia-repa-food-truck.jpg`
   - Si no carga, la imagen no está en la carpeta correcta

### Alternativa: Usar URLs Externas

Si prefieres usar URLs externas en lugar de archivos locales:

1. Sube las imágenes a un servicio como:
   - Imgur (https://imgur.com)
   - Cloudinary
   - Cualquier servicio de hosting de imágenes

2. Actualiza `backend/src/seeders/addFeaturedBusinesses.js` con las URLs:
   ```javascript
   imagen: 'https://tu-servicio.com/imagen.jpg',
   ```

3. Ejecuta el seeder:
   ```bash
   cd backend
   npm run seed:featured
   ```

## 🔍 Debugging

Para ver qué está pasando, abre la consola del navegador (F12) y busca:
- Errores de carga de imágenes
- Peticiones a `/images/...`
- Mensajes de "Error cargando imagen" o "Imagen cargada exitosamente"

Los logs te dirán exactamente qué imagen está fallando y por qué.

