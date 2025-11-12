# Guía de Solución de Problemas - Conexión con la API

## Verificar que el Backend esté ejecutándose

1. **Verifica que el backend esté corriendo:**
   ```bash
   cd backend
   npm start
   ```
   
   Deberías ver: `Server listening on 3000`

2. **Prueba la conexión manualmente:**
   Abre tu navegador y ve a: `http://localhost:3000`
   
   Deberías ver: `{"ok":true,"message":"QueParche API v1"}`

## Verificar que el Frontend esté ejecutándose

1. **Inicia el servidor de desarrollo:**
   ```bash
   cd frontend
   npm run dev
   ```
   
   Deberías ver: `Local: http://localhost:5173`

2. **Abre la consola del navegador:**
   - Presiona F12 en tu navegador
   - Ve a la pestaña "Console"
   - Deberías ver logs de las peticiones API si todo está funcionando

## Problemas Comunes

### Error: "ERR_NETWORK" o "ECONNREFUSED"

**Causa:** El backend no está ejecutándose o no está en el puerto 3000.

**Solución:**
1. Verifica que el backend esté corriendo: `http://localhost:3000`
2. Verifica que no haya otro proceso usando el puerto 3000
3. Reinicia el backend

### Error: CORS

**Causa:** Problemas de CORS entre frontend y backend.

**Solución:**
- El backend ya tiene CORS configurado
- Si persiste el problema, verifica que el backend esté usando `cors()` middleware

### El proxy de Vite no funciona

**Causa:** El servidor de Vite necesita reiniciarse después de cambios en `vite.config.js`.

**Solución:**
1. Detén el servidor de Vite (Ctrl+C)
2. Reinicia el servidor: `npm run dev`
3. Verifica en la consola que el proxy esté activo

### La API funciona pero no se muestran datos

**Causa:** Puede ser que no haya datos en la base de datos.

**Solución:**
1. Ejecuta el seeder: `cd backend && npm run seed`
2. Verifica que la base de datos tenga datos: `http://localhost:3000/api/v1/businesses`

## Configuración Actual

- **Backend:** `http://localhost:3000`
- **Frontend:** `http://localhost:5173`
- **Proxy de Vite:** Las peticiones a `/api/*` se redirigen a `http://localhost:3000/api/*`

## Verificación Rápida

1. Backend corriendo en puerto 3000: ✅
2. Frontend corriendo en puerto 5173: ✅
3. Proxy de Vite configurado: ✅
4. CORS habilitado en backend: ✅
5. Base de datos conectada: ✅ (verifica los logs del backend)

## Logs de Depuración

En desarrollo, el frontend mostrará logs en la consola del navegador:
- `[API Request]` - Peticiones salientes
- `[API Response]` - Respuestas recibidas
- `[API Error]` - Errores de conexión

Revisa la consola del navegador (F12) para ver estos logs.

