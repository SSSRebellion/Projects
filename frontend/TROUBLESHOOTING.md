# Solución de Problemas - Frontend QueParche

## Problema: Pantalla en blanco

Si la aplicación muestra una pantalla en blanco, sigue estos pasos:

### 1. Verificar que las dependencias estén instaladas

```bash
cd frontend
npm install
```

### 2. Verificar que el servidor de desarrollo esté corriendo

```bash
npm run dev
```

Deberías ver un mensaje como:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### 3. Verificar la consola del navegador

Abre las herramientas de desarrollador (F12) y revisa:
- **Console**: Busca errores en rojo
- **Network**: Verifica que los archivos se estén cargando correctamente

### 4. Verificar que el backend esté ejecutándose

El frontend necesita el backend en `http://localhost:3000`. Si el backend no está corriendo:
- La aplicación seguirá funcionando pero mostrará errores al intentar cargar datos
- Verás mensajes de error amigables en lugar de pantalla en blanco

### 5. Limpiar caché y reinstalar

```bash
# Eliminar node_modules y package-lock.json
rm -rf node_modules package-lock.json

# Reinstalar
npm install

# Ejecutar de nuevo
npm run dev
```

### 6. Verificar la configuración de Vite

Asegúrate de que existe el archivo `vite.config.js` en la carpeta `frontend/`.

### Errores comunes

#### Error: "Cannot find module 'react-router-dom'"
**Solución**: Ejecuta `npm install` en la carpeta frontend.

#### Error: "Failed to fetch" o errores de red
**Solución**: Verifica que el backend esté ejecutándose en el puerto 3000.

#### Error: "useAuth must be used within AuthProvider"
**Solución**: Este error indica un problema con el contexto. Asegúrate de que `App.jsx` envuelva todo con `AuthProvider`.

### Verificar que todo funciona

1. Abre `http://localhost:5173` en tu navegador
2. Deberías ver:
   - Un mensaje de "Cargando..." brevemente
   - Luego la barra de navegación con "QueParche"
   - El listado de negocios (o un mensaje si el backend no está disponible)

Si después de seguir estos pasos sigue sin funcionar, revisa la consola del navegador para ver el error específico.

