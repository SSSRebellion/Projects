# Documentación de Desarrollo - QueParche

## Estado del Proyecto

El sistema QueParche ha sido desarrollado según los requisitos funcionales y no funcionales especificados en `REQUISITOS.md`. A continuación se detalla lo implementado:

## Backend

### Estructura Implementada

```
backend/src/
├── app.js                 # Aplicación principal Express
├── config/
│   └── database.js        # Configuración de base de datos
├── models/
│   ├── index.js           # Configuración de modelos y relaciones
│   ├── user.js            # Modelo de Usuario
│   ├── business.js        # Modelo de Negocio
│   ├── review.js          # Modelo de Reseña
│   └── notification.js    # Modelo de Notificación
├── controllers/
│   ├── authController.js      # Controlador de autenticación
│   ├── businessController.js  # Controlador de negocios
│   ├── reviewController.js    # Controlador de reseñas
│   ├── notificationController.js # Controlador de notificaciones
│   └── metricsController.js   # Controlador de métricas
├── routes/
│   ├── authRoutes.js          # Rutas de autenticación
│   ├── businessRoutes.js      # Rutas de negocios
│   ├── reviewRoutes.js        # Rutas de reseñas
│   ├── notificationRoutes.js  # Rutas de notificaciones
│   └── metricsRoutes.js       # Rutas de métricas
└── middleware/
    └── auth.js            # Middleware de autenticación JWT
```

### Endpoints Implementados

#### Autenticación (`/api/v1/auth`)
- `POST /register` - RF-001: Registro de usuario
- `POST /login` - RF-002: Login
- `GET /profile` - Obtener perfil del usuario autenticado
- `PUT /profile` - RF-003: Actualizar perfil

#### Negocios (`/api/v1/businesses`)
- `GET /` - RF-005: Listado de negocios (con búsqueda y filtros)
- `GET /map` - RF-022: Negocios para mapa
- `GET /:id` - RF-006: Consulta de negocio individual
- `POST /` - RF-004: Crear negocio (requiere autenticación)
- `PUT /:id` - RF-007: Actualizar negocio
- `DELETE /:id` - RF-008: Eliminar negocio
- `PATCH /:id/destacado` - RF-020: Marcar como destacado (solo admin)

#### Reseñas (`/api/v1/reviews`)
- `GET /business/:businessId` - RF-010: Listar reseñas de un negocio
- `POST /business/:businessId` - RF-009: Crear reseña
- `PUT /:id` - RF-011: Actualizar reseña propia
- `DELETE /:id` - RF-012: Eliminar reseña propia

#### Notificaciones (`/api/v1/notifications`)
- `GET /` - RF-015: Consultar notificaciones
- `PATCH /:id/read` - RF-016: Marcar notificación como leída
- `PATCH /read-all` - Marcar todas como leídas

#### Métricas (`/api/v1/metrics`)
- `GET /business/:businessId` - RF-017: Métricas de negocio
- `GET /business/:businessId/impact` - RF-018: Análisis de impacto

### Características Implementadas

1. **Autenticación JWT**: Sistema completo de autenticación con tokens JWT
2. **Control de Acceso**: Middleware para verificar roles y propiedad de recursos
3. **Búsqueda y Filtros**: Búsqueda por texto, filtros por tipo, calificación y destacados
4. **Sistema de Calificaciones**: Cálculo automático de promedios
5. **Notificaciones**: Sistema de notificaciones para emprendedores
6. **Métricas**: Análisis de reseñas, distribución de calificaciones y tendencias

## Frontend

### Estructura Implementada

```
frontend/src/
├── App.jsx              # Componente principal con rutas
├── main.jsx            # Punto de entrada
├── context/
│   └── AuthContext.jsx # Contexto de autenticación
├── services/
│   └── api.js          # Servicios API con axios
└── components/
    ├── Navbar.jsx          # Barra de navegación
    ├── Login.jsx           # Componente de login
    ├── Register.jsx        # Componente de registro
    ├── BusinessList.jsx    # Listado de negocios
    ├── BusinessDetail.jsx  # Detalle de negocio con reseñas
    ├── BusinessForm.jsx    # Formulario para crear/editar negocios
    ├── BusinessMetrics.jsx # Métricas y análisis de negocios
    ├── BusinessMap.jsx     # Visualización de negocios en mapa
    ├── MyBusinesses.jsx    # Gestión de negocios para emprendedores
    ├── Profile.jsx         # Perfil de usuario
    ├── Notifications.jsx    # Sistema de notificaciones
    ├── AdminPanel.jsx      # Panel de administración
    ├── ProtectedRoute.jsx  # Componente de protección de rutas
    └── ErrorBoundary.jsx   # Manejo de errores
```

### Funcionalidades del Frontend

1. **Autenticación**: Login y registro de usuarios (RF-001, RF-002)
2. **Perfil de Usuario**: Ver y editar perfil (RF-003)
3. **Listado de Negocios**: Con búsqueda y filtros (RF-005, RF-021)
4. **Detalle de Negocio**: Visualización completa con reseñas (RF-006)
5. **Crear Reseñas**: Formulario para calificar negocios (RF-009)
6. **Gestión de Negocios**: Crear, editar y eliminar negocios para emprendedores (RF-004, RF-007, RF-008)
7. **Métricas de Negocios**: Visualización de métricas y análisis de impacto (RF-017, RF-018)
8. **Mapa de Negocios**: Visualización geográfica de negocios (RF-022)
9. **Notificaciones**: Sistema de notificaciones para usuarios (RF-015, RF-016)
10. **Panel de Administración**: Gestión de negocios y usuarios (RF-020, RF-023, RF-024)
11. **Rutas Protegidas**: Sistema de protección de rutas basado en roles
12. **Navegación**: React Router para navegación entre páginas
13. **Contexto de Autenticación**: Gestión global del estado de usuario

## Instalación y Configuración

### Backend

1. Instalar dependencias:
```bash
cd backend
npm install
```

2. Configurar variables de entorno (crear `.env`):
```
DB_HOST=localhost
DB_USER=postgres
DB_PASS=tu_password
DB_NAME=queparche_db
DB_PORT=5432
JWT_SECRET=tu_secret_key_segura
PORT=3000
```

3. Ejecutar seeders:
```bash
npm run seed
```

4. Iniciar servidor:
```bash
npm start
# o para desarrollo:
npm run dev
```

### Frontend

1. Instalar dependencias:
```bash
cd frontend
npm install
```

2. Configurar URL de API (opcional, crear `.env`):
```
VITE_API_URL=http://localhost:3000
```

3. Iniciar servidor de desarrollo:
```bash
npm run dev
```

## Mejoras Implementadas Recientemente

1. **Validación de Formularios Mejorada** (✅ Completado):
   - Validación en tiempo real con mensajes de error específicos por campo
   - Indicadores visuales de campos válidos/inválidos (Bootstrap validation classes)
   - Validación de campos antes de enviar formularios
   - Mensajes de error descriptivos y claros
   - Validación de:
     - Email con formato correcto
     - Contraseñas con requisitos de seguridad (mayúscula, minúscula, número)
     - Coordenadas geográficas (latitud/longitud) con rangos válidos
     - URLs de imágenes con formato correcto
     - Longitud de campos (nombre, descripción, etc.)
   - Implementado en: `BusinessForm`, `Register`, `Login`, `Profile`

2. **Corrección de Relaciones de Modelos** (✅ Completado):
   - Agregadas relaciones `belongsTo` faltantes para el modelo `Review`
   - Corregido error 500 al obtener negocios con reseñas

## Próximos Pasos Sugeridos

1. **Mejoras de UI/UX**:
   - Agregar estilos CSS más elaborados o usar una librería como Material-UI
   - Mejorar la responsividad móvil
   - Agregar animaciones y transiciones

2. **Funcionalidades Adicionales**:
   - ✅ Panel de administración completo (implementado)
   - ✅ Gestión de negocios para emprendedores (implementado)
   - ✅ Visualización de métricas con gráficos (implementado)
   - ✅ Sistema de notificaciones (implementado)
   - ✅ Visualización en mapa (implementado - versión básica con Google Maps estático)
   - ✅ Validación de formularios mejorada (implementado)
   - 🔄 Integración completa con Google Maps API o Mapbox (mejora futura)
   - 🔄 Notificaciones en tiempo real con WebSockets (mejora futura)

3. **Mejoras Técnicas**:
   - Implementar migraciones de base de datos (Sequelize CLI)
   - ✅ Validaciones más robustas en frontend (implementado)
   - Implementar tests unitarios y de integración
   - Agregar documentación API con Swagger
   - Implementar rate limiting
   - Agregar logging estructurado

4. **Seguridad**:
   - Implementar HTTPS en producción
   - Agregar validación de entrada más estricta
   - Implementar sanitización de datos
   - Agregar protección CSRF

## Notas Importantes

- El sistema usa `sync({ alter: true })` para desarrollo. En producción se recomienda usar migraciones.
- Las contraseñas se encriptan con bcrypt (10 rounds).
- Los tokens JWT expiran en 7 días.
- El sistema está preparado para desplegarse en Render con PostgreSQL Managed.

