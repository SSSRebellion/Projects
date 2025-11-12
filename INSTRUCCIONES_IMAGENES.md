# Instrucciones para Agregar Imágenes de Negocios Destacados

## ✅ Negocios Creados

Se han agregado exitosamente 3 negocios destacados a la base de datos:

1. **DeliaRepa Food Truck**
   - Calificación: 4.7 ⭐
   - Ubicación: Carrera 70 con Calle 44, Medellín - Laureles
   - Horario: Lun-Dom: 6:00 PM - 2:00 AM

2. **Los Perritos**
   - Calificación: 4.5 ⭐
   - Ubicación: Carrera 43A # 7-50, Medellín - Laureles
   - Horario: Lun-Dom: 11:00 AM - 11:00 PM

3. **Rápida 33**
   - Calificación: 4.3 ⭐
   - Ubicación: Calle 33 # 65-45, Medellín - Centro
   - Horario: Lun-Dom: 10:00 AM - 12:00 AM

## 📸 Agregar las Imágenes

### Opción 1: Imágenes Locales (Recomendado)

1. Guarda las 3 imágenes en la carpeta `frontend/public/images/` con estos nombres:
   - `delia-repa-food-truck.jpg` (imagen del food truck "ecco tuk" / "DELIAREPA")
   - `los-perritos.jpg` (imagen del puesto "LOS PERRITOS")
   - `rapida-33.jpg` (imagen del puesto "Rapida 33")

2. Las imágenes se servirán automáticamente desde `http://localhost:5173/images/`

### Opción 2: URLs Externas

Si prefieres usar URLs externas (por ejemplo, de un servicio de hosting de imágenes):

1. Sube las imágenes a un servicio como:
   - Imgur
   - Cloudinary
   - AWS S3
   - Cualquier servicio de hosting de imágenes

2. Actualiza el archivo `backend/src/seeders/addFeaturedBusinesses.js` con las URLs reales:
   ```javascript
   imagen: 'https://tu-servicio.com/imagenes/delia-repa-food-truck.jpg',
   ```

3. Ejecuta el seeder nuevamente:
   ```bash
   cd backend
   npm run seed:featured
   ```

### Opción 3: Actualizar Manualmente en la Base de Datos

Si ya tienes las URLs de las imágenes, puedes actualizarlas directamente en la base de datos o usar el panel de administración del sistema.

## 🎯 Verificar que Funcionen

1. Asegúrate de que el frontend esté corriendo en `http://localhost:5173`
2. Visita la página principal
3. Los 3 negocios destacados deberían aparecer en la sección "Explora Los Negocios Más Destacados"
4. Verifica que las imágenes se muestren correctamente

## 📝 Notas

- Las imágenes deben estar en formato JPG, PNG o WebP
- Tamaño recomendado: 800x600px o superior
- Las imágenes se optimizarán automáticamente por el navegador

