# Imágenes de Negocios Destacados

Esta carpeta contiene las imágenes de los negocios destacados que se muestran en la página principal.

## 📸 Negocios Destacados

1. **DeliaRepa Food Truck** - `delia-repa-food-truck.jpg`
   - Food truck de arepas y waffles
   - Imagen: Escena nocturna con food truck "ecco tuk" / "DELIAREPA"

2. **Los Perritos** - `los-perritos.jpg`
   - Especializado en perros calientes y comidas rápidas
   - Imagen: Puesto "LOS PERRITOS" con menú digital

3. **Rápida 33** - `rapida-33.jpg`
   - Puesto de comida rápida tradicional
   - Imagen: Puesto "Rapida 33" con menú de perros calientes

## 🚀 Instrucciones para Agregar Imágenes

### Paso 1: Guardar las Imágenes

Guarda las 3 imágenes proporcionadas en esta carpeta (`frontend/public/images/`) con estos nombres exactos:

- `delia-repa-food-truck.jpg`
- `los-perritos.jpg`
- `rapida-33.jpg`

### Paso 2: Verificar que Funcionen

1. Asegúrate de que el servidor de desarrollo esté corriendo:
   ```bash
   cd frontend
   npm run dev
   ```

2. Visita `http://localhost:5173`

3. Las imágenes deberían aparecer automáticamente en la sección "Explora Los Negocios Más Destacados"

4. Si una imagen no se carga, se mostrará una imagen por defecto automáticamente

### 📝 Notas Importantes

- **Formato**: Las imágenes pueden ser JPG, PNG o WebP
- **Tamaño recomendado**: 800x600px o superior para mejor calidad
- **Rutas**: Las imágenes se sirven desde `/images/` (Vite sirve automáticamente los archivos de `public/`)
- **Fallback**: Si una imagen no existe, se mostrará una imagen por defecto de Unsplash

### 🔄 Usar URLs Externas (Alternativa)

Si prefieres usar URLs externas en lugar de archivos locales:

1. Sube las imágenes a un servicio de hosting (Imgur, Cloudinary, etc.)
2. Actualiza el archivo `backend/src/seeders/addFeaturedBusinesses.js` con las URLs
3. Ejecuta el seeder nuevamente:
   ```bash
   cd backend
   npm run seed:featured
   ```

