# Instrucciones de Acceso - QueParche

## 🚀 Cómo Acceder a la Aplicación

### 1. Backend (API) - Puerto 3000
**URL:** `http://localhost:3000`

Esto es solo la API backend. Verás un JSON:
```json
{"ok":true,"message":"QueParche API v1"}
```

**⚠️ NO es la aplicación principal, es solo la API.**

### 2. Frontend (Aplicación Web) - Puerto 5173
**URL:** `http://localhost:5173` ✅

**Este es el que debes usar para ver la aplicación completa.**

Aquí verás:
- Interfaz de usuario completa
- Lista de negocios
- Sección de destinos destacados
- Formularios de login/registro
- Navegación

## 📋 Pasos para Iniciar la Aplicación

### Opción 1: Iniciar Manualmente

1. **Terminal 1 - Backend:**
   ```bash
   cd backend
   npm start
   ```
   Deberías ver: `Server listening on 3000`

2. **Terminal 2 - Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
   Deberías ver: `Local: http://localhost:5173`

3. **Abrir en el navegador:**
   - Abre: `http://localhost:5173` ✅
   - NO uses: `http://localhost:3000` (solo es la API)

### Opción 2: Si ya están corriendo

Si ya iniciaste los servidores anteriormente:
1. Solo abre tu navegador
2. Ve a: `http://localhost:5173`
3. Deberías ver la aplicación completa

## 🔍 Verificación Rápida

- ✅ Backend en `localhost:3000` → Muestra JSON
- ✅ Frontend en `localhost:5173` → Muestra la aplicación web
- ✅ El frontend se conecta automáticamente al backend usando el proxy

## ❓ Problemas Comunes

### "Solo veo JSON"
**Causa:** Estás en `localhost:3000` (backend)
**Solución:** Ve a `http://localhost:5173` (frontend)

### "No veo nada"
**Causa:** El frontend no está corriendo
**Solución:** 
```bash
cd frontend
npm run dev
```

### "Error de conexión"
**Causa:** El backend no está corriendo
**Solución:**
```bash
cd backend
npm start
```

## 📱 Resumen

| Servicio | Puerto | URL | Qué muestra |
|----------|--------|-----|-------------|
| Backend (API) | 3000 | `http://localhost:3000` | JSON de la API |
| Frontend (App) | 5173 | `http://localhost:5173` ✅ | Aplicación completa |

**👉 Usa siempre `http://localhost:5173` para ver la aplicación**

