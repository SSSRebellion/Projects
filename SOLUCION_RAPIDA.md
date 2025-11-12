# Solución Rápida - Problemas de Imágenes y "Negocio no encontrado"

## 🔍 Diagnóstico

He verificado la base de datos y los negocios destacados existen con estos IDs:
- **DeliaRepa Food Truck**: ID 1
- **Los Perritos**: ID 2  
- **Rápida 33**: ID 3

## ✅ Solución Paso a Paso

### 1. Verificar en la Consola del Navegador

Abre las herramientas de desarrollador (F12) y revisa la consola. Deberías ver:
- `Negocios destacados cargados:` con los IDs y nombres
- `Renderizando negocio destacado:` cuando se renderizan
- `Cargando negocio con ID:` cuando haces clic
- `Respuesta del servidor:` con los datos del negocio

**Si ves errores 404:**
- Verifica que el backend esté corriendo en `http://localhost:3000`
- Verifica que el ID del negocio sea correcto (1, 2 o 3)

### 2. Verificar las Imágenes

**Paso 1:** Asegúrate de que las imágenes estén en:
```
frontend/public/images/
```

**Paso 2:** Los nombres deben ser EXACTAMENTE:
- `delia-repa-food-truck.jpg`
- `los-perritos.jpg`
- `rapida-33.jpg`

**Paso 3:** Prueba accediendo directamente a:
- `http://localhost:5173/images/delia-repa-food-truck.jpg`
- `http://localhost:5173/images/los-perritos.jpg`
- `http://localhost:5173/images/rapida-33.jpg`

Si estas URLs no cargan, las imágenes no están en la carpeta correcta.

### 3. Reiniciar Servidores

1. **Detén ambos servidores** (Ctrl+C en las terminales)
2. **Reinicia el backend:**
   ```bash
   cd backend
   npm run dev
   ```
3. **Reinicia el frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
4. **Recarga la página** con Ctrl+F5 (limpiar caché)

### 4. Verificar la Base de Datos

Si el problema persiste, ejecuta el seeder nuevamente:
```bash
cd backend
npm run seed:featured
```

Esto actualizará los negocios destacados con los datos correctos.

## 🐛 Debugging Avanzado

### Ver qué ID se está usando

En la consola del navegador, busca:
- `Renderizando negocio destacado:` - Te dirá qué ID tiene cada negocio
- `Click en negocio:` - Te dirá qué ID se está usando al hacer clic
- `Cargando negocio con ID:` - Te dirá qué ID se está solicitando al backend

### Verificar la respuesta del backend

En la consola, busca:
- `Respuesta del servidor:` - Debería mostrar los datos del negocio
- Si dice `Negocio no encontrado`, verifica que el ID coincida

### Verificar las imágenes

En la consola, busca:
- `✅ Imagen cargada exitosamente:` - La imagen se cargó correctamente
- `❌ Error cargando imagen:` - La imagen no se pudo cargar

## 📝 Notas Importantes

1. **Las imágenes deben estar en `frontend/public/images/`** - Vite sirve automáticamente los archivos de `public/`
2. **Los nombres de archivo son case-sensitive** - Deben ser exactamente como se especificó
3. **Reinicia el servidor de desarrollo** después de agregar imágenes
4. **Limpia la caché del navegador** (Ctrl+F5) si las imágenes no aparecen

## 🔄 Si Nada Funciona

1. Verifica que ambos servidores estén corriendo
2. Revisa la consola del navegador para ver los errores específicos
3. Verifica que las imágenes existan físicamente en la carpeta
4. Prueba accediendo directamente a las URLs de las imágenes

