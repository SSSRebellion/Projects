# ESPECIFICACIÓN DE REQUISITOS DE SOFTWARE (SRS)
## Sistema: QueParche
### Versión: 1.0
### Fecha: 2024

---

## 1. INTRODUCCIÓN

### 1.1 Propósito
Este documento especifica los requisitos funcionales y no funcionales del sistema web "QueParche", una plataforma digital diseñada para visibilizar y promover negocios de comidas rápidas en Medellín, conectando emprendedores con clientes locales y turistas. Este documento está dirigido a desarrolladores, analistas de sistemas, stakeholders y equipo de proyecto.

### 1.2 Alcance
QueParche es una aplicación web que permite:
- Registro y gestión de usuarios (clientes, emprendedores, administradores)
- Registro y gestión de negocios de comidas rápidas
- Sistema de calificaciones y reseñas
- Notificaciones y alertas
- Métricas de marketing y análisis de impacto
- Visibilidad publicitaria digital

**Fuera del alcance:**
- Integración con servicios de domicilios externos
- Procesamiento de pagos en línea
- Gestión de inventario
- Sistema de pedidos en línea

### 1.3 Definiciones, Acrónimos y Abreviaciones
- **SRS**: Software Requirements Specification
- **FO-ERS**: Formato de Especificación de Requisitos de Software
- **API**: Application Programming Interface
- **JWT**: JSON Web Token
- **UI/UX**: User Interface / User Experience
- **RF**: Requisito Funcional
- **RNF**: Requisito No Funcional

### 1.4 Referencias
- IEEE Std 830-1998: Recommended Practice for Software Requirements Specifications
- Estándares FO-ERS para especificación de requisitos
- Documentación técnica del proyecto (README.md)

### 1.5 Resumen
QueParche es una plataforma web que busca democratizar la visibilidad de pequeños emprendimientos de comidas rápidas en Medellín, proporcionando herramientas de marketing digital, interacción con clientes y análisis de impacto, sin depender de servicios de entrega externos.

---

## 2. DESCRIPCIÓN GENERAL

### 2.1 Perspectiva del Producto
QueParche es un sistema web independiente que opera como una plataforma de visibilidad y marketing para negocios de comidas rápidas. Se integra con servicios de base de datos (PostgreSQL) y servicios de autenticación propios. No depende de sistemas externos de terceros para su funcionamiento core.

### 2.2 Funciones del Producto
Las principales funciones del sistema incluyen:

1. **Gestión de Usuarios**
   - Registro y autenticación de usuarios
   - Perfiles diferenciados (cliente, emprendedor, administrador)
   - Gestión de avatares y datos personales

2. **Gestión de Negocios**
   - Registro de negocios de comidas rápidas
   - Información geográfica (coordenadas, dirección)
   - Horarios de atención
   - Imágenes y descripciones

3. **Sistema de Calificaciones y Reseñas**
   - Calificación numérica (1-5 estrellas)
   - Comentarios y reseñas textuales
   - Promedio de calificaciones por negocio

4. **Notificaciones**
   - Alertas a emprendedores sobre nuevas reseñas
   - Notificaciones a clientes sobre actualizaciones de negocios
   - Comunicaciones del sistema

5. **Métricas y Análisis**
   - Visualización de métricas de marketing
   - Análisis de impacto y visibilidad
   - Reportes de interacción

6. **Publicidad Digital**
   - Sistema de visibilidad publicitaria
   - Promoción de negocios destacados

### 2.3 Características de los Usuarios
- **Clientes**: Usuarios que buscan negocios de comidas rápidas, realizan reseñas y calificaciones
- **Emprendedores**: Dueños de negocios que registran y gestionan su información, visualizan métricas
- **Administradores**: Personal que gestiona la plataforma, modera contenido y administra usuarios

### 2.4 Restricciones
- Debe funcionar en navegadores web modernos (Chrome, Firefox, Safari, Edge)
- Requiere conexión a Internet
- Base de datos PostgreSQL como requisito técnico
- No incluye funcionalidades de domicilios
- Idioma principal: Español (Colombia)

### 2.5 Suposiciones y Dependencias
- Los usuarios tienen acceso a dispositivos con navegador web
- Los emprendedores tienen conocimientos básicos de tecnología
- La plataforma se desplegará en servicios cloud (Render)
- PostgreSQL Managed estará disponible

---

## 3. REQUISITOS FUNCIONALES

### 3.1 Gestión de Usuarios

#### RF-001: Registro de Usuario
**Prioridad**: Alta  
**Descripción**: El sistema debe permitir el registro de nuevos usuarios con información básica.

**Entradas**:
- Nombre completo
- Email (único)
- Contraseña (mínimo 8 caracteres)
- Rol (cliente, emprendedor, admin) - opcional, por defecto "cliente"
- Avatar (opcional)

**Procesamiento**:
- Validar que el email no exista en el sistema
- Validar formato de email
- Encriptar contraseña con bcrypt
- Crear registro en base de datos

**Salidas**:
- Confirmación de registro exitoso
- Datos del usuario creado (sin contraseña)
- Error si el email ya existe o datos inválidos

**Casos de error**:
- Email duplicado → Error 400
- Contraseña muy corta → Error 400
- Email inválido → Error 400

---

#### RF-002: Autenticación de Usuario (Login)
**Prioridad**: Alta  
**Descripción**: El sistema debe permitir a los usuarios autenticarse con email y contraseña.

**Entradas**:
- Email
- Contraseña

**Procesamiento**:
- Buscar usuario por email
- Comparar contraseña con hash almacenado
- Generar token JWT con información del usuario (id, rol)
- Token válido por 7 días

**Salidas**:
- Token JWT para autenticación en sesiones posteriores
- Error si credenciales son inválidas

**Casos de error**:
- Usuario no encontrado → Error 401
- Contraseña incorrecta → Error 401

---

#### RF-003: Gestión de Perfil de Usuario
**Prioridad**: Media  
**Descripción**: Los usuarios deben poder ver y actualizar su información de perfil.

**Entradas**:
- Token de autenticación
- Datos a actualizar (nombre, avatar)

**Procesamiento**:
- Validar token JWT
- Identificar usuario autenticado
- Actualizar información permitida

**Salidas**:
- Perfil actualizado
- Error si no está autenticado

---

### 3.2 Gestión de Negocios

#### RF-004: Registro de Negocio
**Prioridad**: Alta  
**Descripción**: Los emprendedores deben poder registrar sus negocios de comidas rápidas.

**Entradas**:
- Nombre del negocio
- Descripción
- Tipo de comida
- Coordenadas geográficas (latitud, longitud)
- Dirección física
- Horario de atención
- Imagen del negocio (opcional)
- Usuario emprendedor (asociado automáticamente)

**Procesamiento**:
- Validar que el usuario sea emprendedor o admin
- Validar coordenadas geográficas válidas
- Crear registro del negocio asociado al usuario

**Salidas**:
- Negocio creado con ID único
- Error si datos inválidos o usuario no autorizado

**Casos de error**:
- Usuario no es emprendedor → Error 403
- Coordenadas inválidas → Error 400
- Datos requeridos faltantes → Error 400

---

#### RF-005: Listado de Negocios
**Prioridad**: Alta  
**Descripción**: El sistema debe permitir listar todos los negocios registrados.

**Entradas**:
- Parámetros opcionales: límite, offset, filtros

**Procesamiento**:
- Consultar base de datos de negocios
- Incluir información básica y promedio de calificaciones
- Aplicar límites y paginación si se especifica

**Salidas**:
- Lista de negocios con información básica
- Promedio de calificaciones por negocio

---

#### RF-006: Consulta de Negocio Individual
**Prioridad**: Alta  
**Descripción**: El sistema debe permitir consultar los detalles completos de un negocio específico.

**Entradas**:
- ID del negocio

**Procesamiento**:
- Buscar negocio por ID
- Incluir información completa, reseñas asociadas y promedio de calificaciones

**Salidas**:
- Información completa del negocio
- Lista de reseñas asociadas
- Promedio de calificaciones

**Casos de error**:
- Negocio no encontrado → Error 404

---

#### RF-007: Actualización de Negocio
**Prioridad**: Media  
**Descripción**: Los emprendedores deben poder actualizar la información de sus negocios.

**Entradas**:
- Token de autenticación
- ID del negocio
- Datos a actualizar

**Procesamiento**:
- Validar que el usuario sea el dueño del negocio o admin
- Actualizar información permitida
- Recalcular promedio de calificaciones si aplica

**Salidas**:
- Negocio actualizado
- Error si no autorizado

**Casos de error**:
- Usuario no es dueño → Error 403
- Negocio no encontrado → Error 404

---

#### RF-008: Eliminación de Negocio
**Prioridad**: Baja  
**Descripción**: Los emprendedores y administradores deben poder eliminar negocios.

**Entradas**:
- Token de autenticación
- ID del negocio

**Procesamiento**:
- Validar autorización (dueño o admin)
- Eliminar negocio y reseñas asociadas (cascada)

**Salidas**:
- Confirmación de eliminación
- Error si no autorizado

---

### 3.3 Sistema de Calificaciones y Reseñas

#### RF-009: Crear Reseña y Calificación
**Prioridad**: Alta  
**Descripción**: Los clientes deben poder crear reseñas y calificar negocios.

**Entradas**:
- Token de autenticación
- ID del negocio
- Calificación (1-5 estrellas)
- Comentario (opcional)

**Procesamiento**:
- Validar que el usuario esté autenticado
- Validar que la calificación esté en rango 1-5
- Crear reseña asociada al usuario y negocio
- Recalcular promedio de calificaciones del negocio

**Salidas**:
- Reseña creada con ID único
- Promedio actualizado del negocio
- Error si datos inválidos

**Casos de error**:
- Usuario no autenticado → Error 401
- Calificación fuera de rango → Error 400
- Negocio no encontrado → Error 404

---

#### RF-010: Listar Reseñas de un Negocio
**Prioridad**: Alta  
**Descripción**: El sistema debe mostrar todas las reseñas de un negocio específico.

**Entradas**:
- ID del negocio
- Parámetros opcionales: orden, límite

**Procesamiento**:
- Buscar todas las reseñas asociadas al negocio
- Incluir información del usuario que hizo la reseña
- Ordenar por fecha (más recientes primero) o por calificación

**Salidas**:
- Lista de reseñas con calificación, comentario, usuario y fecha

---

#### RF-011: Actualizar Reseña Propia
**Prioridad**: Media  
**Descripción**: Los usuarios deben poder editar sus propias reseñas.

**Entradas**:
- Token de autenticación
- ID de la reseña
- Nuevos datos (calificación, comentario)

**Procesamiento**:
- Validar que el usuario sea el autor de la reseña
- Actualizar reseña
- Recalcular promedio del negocio

**Salidas**:
- Reseña actualizada
- Error si no autorizado

---

#### RF-012: Eliminar Reseña Propia
**Prioridad**: Media  
**Descripción**: Los usuarios deben poder eliminar sus propias reseñas.

**Entradas**:
- Token de autenticación
- ID de la reseña

**Procesamiento**:
- Validar autorización
- Eliminar reseña
- Recalcular promedio del negocio

**Salidas**:
- Confirmación de eliminación

---

### 3.4 Sistema de Notificaciones

#### RF-013: Notificación de Nueva Reseña
**Prioridad**: Media  
**Descripción**: El sistema debe notificar a los emprendedores cuando su negocio recibe una nueva reseña.

**Entradas**:
- ID del negocio
- ID de la reseña creada

**Procesamiento**:
- Identificar dueño del negocio
- Generar notificación
- Almacenar notificación en sistema

**Salidas**:
- Notificación creada y disponible para el emprendedor

---

#### RF-014: Notificación de Actualización de Negocio
**Prioridad**: Baja  
**Descripción**: El sistema debe notificar a clientes que han calificado un negocio cuando este se actualiza.

**Entradas**:
- ID del negocio actualizado

**Procesamiento**:
- Identificar clientes que han reseñado el negocio
- Generar notificaciones
- Almacenar notificaciones

**Salidas**:
- Notificaciones creadas

---

#### RF-015: Consultar Notificaciones
**Prioridad**: Media  
**Descripción**: Los usuarios deben poder consultar sus notificaciones.

**Entradas**:
- Token de autenticación
- Filtros opcionales (no leídas, fecha)

**Procesamiento**:
- Identificar usuario autenticado
- Buscar notificaciones del usuario
- Aplicar filtros si se especifican

**Salidas**:
- Lista de notificaciones del usuario

---

#### RF-016: Marcar Notificación como Leída
**Prioridad**: Media  
**Descripción**: Los usuarios deben poder marcar notificaciones como leídas.

**Entradas**:
- Token de autenticación
- ID de la notificación

**Procesamiento**:
- Validar que la notificación pertenezca al usuario
- Marcar como leída

**Salidas**:
- Notificación actualizada

---

### 3.5 Métricas y Análisis

#### RF-017: Visualizar Métricas de Negocio
**Prioridad**: Alta  
**Descripción**: Los emprendedores deben poder visualizar métricas de marketing de sus negocios.

**Entradas**:
- Token de autenticación
- ID del negocio

**Procesamiento**:
- Validar que el usuario sea dueño del negocio
- Calcular métricas:
  - Total de reseñas
  - Promedio de calificaciones
  - Número de visualizaciones (si se implementa)
  - Tendencias de calificaciones en el tiempo
  - Distribución de calificaciones (1-5 estrellas)

**Salidas**:
- Dashboard con métricas del negocio
- Gráficos y visualizaciones

**Casos de error**:
- Usuario no autorizado → Error 403

---

#### RF-018: Análisis de Impacto y Visibilidad
**Prioridad**: Media  
**Descripción**: El sistema debe proporcionar análisis de impacto y visibilidad de los negocios.

**Entradas**:
- Token de autenticación
- ID del negocio
- Período de tiempo (opcional)

**Procesamiento**:
- Calcular métricas de visibilidad:
  - Número de veces que el negocio aparece en búsquedas
  - Número de clics en el perfil
  - Comparación con otros negocios similares
  - Ranking de popularidad

**Salidas**:
- Reporte de impacto y visibilidad
- Comparativas y rankings

---

#### RF-019: Reportes de Interacción
**Prioridad**: Baja  
**Descripción**: El sistema debe generar reportes de interacción de usuarios con negocios.

**Entradas**:
- Token de autenticación (admin)
- Filtros: fecha, tipo de negocio, zona geográfica

**Procesamiento**:
- Agregar datos de interacciones
- Generar reportes estadísticos

**Salidas**:
- Reportes en formato estructurado (JSON, CSV)

---

### 3.6 Publicidad Digital

#### RF-020: Sistema de Negocios Destacados
**Prioridad**: Media  
**Descripción**: El sistema debe permitir destacar negocios en el listado principal.

**Entradas**:
- Token de autenticación (admin)
- ID del negocio
- Estado de destacado (activo/inactivo)

**Procesamiento**:
- Marcar negocio como destacado
- Priorizar en listados y búsquedas

**Salidas**:
- Negocio actualizado con estado destacado

---

#### RF-021: Búsqueda de Negocios
**Prioridad**: Alta  
**Descripción**: El sistema debe permitir buscar negocios por diversos criterios.

**Entradas**:
- Términos de búsqueda (nombre, tipo, ubicación)
- Filtros: calificación mínima, tipo de comida, zona geográfica

**Procesamiento**:
- Buscar en base de datos según criterios
- Aplicar filtros
- Ordenar resultados (relevancia, calificación, distancia)

**Salidas**:
- Lista de negocios que coinciden con la búsqueda

---

#### RF-022: Visualización en Mapa
**Prioridad**: Media  
**Descripción**: El sistema debe mostrar negocios en un mapa interactivo.

**Entradas**:
- Coordenadas del área visible
- Nivel de zoom

**Procesamiento**:
- Obtener negocios dentro del área visible
- Retornar coordenadas y datos básicos

**Salidas**:
- Lista de negocios con coordenadas para renderizar en mapa

---

### 3.7 Administración

#### RF-023: Gestión de Usuarios (Admin)
**Prioridad**: Media  
**Descripción**: Los administradores deben poder gestionar usuarios del sistema.

**Entradas**:
- Token de autenticación (admin)
- Acción: listar, editar, eliminar, cambiar rol

**Procesamiento**:
- Validar rol de administrador
- Ejecutar acción solicitada

**Salidas**:
- Resultado de la operación
- Error si no autorizado

---

#### RF-024: Moderación de Contenido
**Prioridad**: Media  
**Descripción**: Los administradores deben poder moderar reseñas y negocios.

**Entradas**:
- Token de autenticación (admin)
- ID de contenido a moderar
- Acción: aprobar, rechazar, editar

**Procesamiento**:
- Validar rol de administrador
- Aplicar acción de moderación

**Salidas**:
- Contenido moderado
- Error si no autorizado

---

## 4. REQUISITOS NO FUNCIONALES

### 4.1 Requisitos de Rendimiento

#### RNF-001: Tiempo de Respuesta
**Prioridad**: Alta  
**Descripción**: El sistema debe responder a las peticiones en un tiempo máximo de 2 segundos para operaciones estándar y 5 segundos para operaciones complejas (búsquedas, reportes).

**Métricas**:
- Tiempo de respuesta promedio < 1 segundo
- 95% de las peticiones < 2 segundos
- Operaciones complejas < 5 segundos

---

#### RNF-002: Capacidad de Usuarios Concurrentes
**Prioridad**: Media  
**Descripción**: El sistema debe soportar al menos 100 usuarios concurrentes sin degradación significativa del rendimiento.

**Métricas**:
- Mínimo 100 usuarios concurrentes
- Escalabilidad horizontal para mayor capacidad

---

#### RNF-003: Rendimiento de Base de Datos
**Prioridad**: Alta  
**Descripción**: Las consultas a la base de datos deben optimizarse con índices apropiados.

**Métricas**:
- Consultas simples < 100ms
- Consultas complejas < 500ms
- Índices en campos de búsqueda frecuente

---

### 4.2 Requisitos de Seguridad

#### RNF-004: Autenticación y Autorización
**Prioridad**: Alta  
**Descripción**: El sistema debe implementar autenticación segura mediante JWT y control de acceso basado en roles.

**Especificaciones**:
- Contraseñas encriptadas con bcrypt (mínimo 10 rounds)
- Tokens JWT con expiración de 7 días
- Validación de tokens en cada petición protegida
- Control de acceso basado en roles (RBAC)

---

#### RNF-005: Protección de Datos Sensibles
**Prioridad**: Alta  
**Descripción**: Los datos sensibles deben protegerse adecuadamente.

**Especificaciones**:
- Contraseñas nunca expuestas en respuestas
- Datos personales protegidos según normativa
- Comunicación HTTPS en producción
- Variables de entorno para secretos

---

#### RNF-006: Validación de Entrada
**Prioridad**: Alta  
**Descripción**: Todas las entradas del usuario deben validarse para prevenir inyecciones y ataques.

**Especificaciones**:
- Validación de tipos de datos
- Sanitización de entradas
- Protección contra SQL injection (usar ORM)
- Protección contra XSS

---

### 4.3 Requisitos de Usabilidad

#### RNF-007: Interfaz Intuitiva
**Prioridad**: Alta  
**Descripción**: La interfaz debe ser intuitiva y fácil de usar para usuarios con conocimientos básicos de tecnología.

**Especificaciones**:
- Diseño responsive (móvil, tablet, desktop)
- Navegación clara y consistente
- Mensajes de error comprensibles
- Feedback visual para acciones del usuario

---

#### RNF-008: Accesibilidad
**Prioridad**: Media  
**Descripción**: La interfaz debe cumplir con estándares básicos de accesibilidad web.

**Especificaciones**:
- Contraste adecuado de colores (WCAG AA mínimo)
- Navegación por teclado
- Textos alternativos en imágenes
- Estructura semántica HTML

---

### 4.4 Requisitos de Confiabilidad

#### RNF-009: Disponibilidad
**Prioridad**: Alta  
**Descripción**: El sistema debe estar disponible al menos el 99% del tiempo.

**Métricas**:
- Uptime objetivo: 99%
- Tiempo de recuperación (RTO): < 1 hora
- Punto de recuperación (RPO): < 15 minutos

---

#### RNF-010: Manejo de Errores
**Prioridad**: Alta  
**Descripción**: El sistema debe manejar errores de forma elegante sin exponer información sensible.

**Especificaciones**:
- Mensajes de error amigables al usuario
- Logs detallados para administradores
- No exponer stack traces en producción
- Códigos de estado HTTP apropiados

---

#### RNF-011: Integridad de Datos
**Prioridad**: Alta  
**Descripción**: El sistema debe garantizar la integridad de los datos almacenados.

**Especificaciones**:
- Transacciones ACID en operaciones críticas
- Validaciones a nivel de base de datos
- Constraints de integridad referencial
- Backups regulares

---

### 4.5 Requisitos de Mantenibilidad

#### RNF-012: Código Documentado
**Prioridad**: Media  
**Descripción**: El código debe estar documentado siguiendo estándares del proyecto.

**Especificaciones**:
- Comentarios en funciones complejas
- Documentación de API (Swagger/OpenAPI recomendado)
- README actualizado
- Estructura de código clara

---

#### RNF-013: Modularidad
**Prioridad**: Media  
**Descripción**: El sistema debe estar estructurado de forma modular.

**Especificaciones**:
- Separación de responsabilidades (MVC o similar)
- Módulos reutilizables
- Dependencias claras
- Facilidad para agregar nuevas funcionalidades

---

### 4.6 Requisitos de Portabilidad

#### RNF-014: Compatibilidad de Navegadores
**Prioridad**: Alta  
**Descripción**: El sistema debe funcionar en navegadores web modernos.

**Especificaciones**:
- Chrome (últimas 2 versiones)
- Firefox (últimas 2 versiones)
- Safari (últimas 2 versiones)
- Edge (últimas 2 versiones)

---

#### RNF-015: Compatibilidad de Plataforma
**Prioridad**: Media  
**Descripción**: El backend debe ser compatible con diferentes sistemas operativos de servidor.

**Especificaciones**:
- Node.js como runtime
- Compatibilidad con Linux, Windows Server
- Despliegue en servicios cloud (Render, AWS, etc.)

---

### 4.7 Requisitos de Escalabilidad

#### RNF-016: Escalabilidad Horizontal
**Prioridad**: Media  
**Descripción**: El sistema debe diseñarse para escalar horizontalmente.

**Especificaciones**:
- Stateless backend (sin sesiones en servidor)
- Base de datos escalable (PostgreSQL Managed)
- Posibilidad de múltiples instancias

---

### 4.8 Requisitos de Interfaz Externa

#### RNF-017: API RESTful
**Prioridad**: Alta  
**Descripción**: El sistema debe exponer una API RESTful bien definida.

**Especificaciones**:
- Estándares REST
- Códigos de estado HTTP apropiados
- Formato JSON para datos
- Versionado de API (/api/v1/)

---

#### RNF-018: Integración con Mapas
**Prioridad**: Media  
**Descripción**: El sistema debe integrarse con servicios de mapas para visualización geográfica.

**Especificaciones**:
- Compatibilidad con Google Maps API o similar
- Visualización de negocios en mapa
- Cálculo de distancias (opcional)

---

## 5. MODELO DE DATOS

### 5.1 Entidades Principales

#### Usuario (User)
- **id**: Identificador único (PK)
- **nombre**: Nombre completo
- **email**: Email único
- **password_hash**: Contraseña encriptada
- **role**: Rol (client, entrepreneur, admin)
- **avatar**: URL de imagen de perfil
- **createdAt**: Fecha de creación
- **updatedAt**: Fecha de actualización

**Relaciones**:
- Un usuario puede tener muchos negocios (1:N)
- Un usuario puede tener muchas reseñas (1:N)

---

#### Negocio (Business)
- **id**: Identificador único (PK)
- **nombre**: Nombre del negocio
- **descripcion**: Descripción detallada
- **tipo**: Tipo de comida
- **lat**: Latitud (coordenada geográfica)
- **lng**: Longitud (coordenada geográfica)
- **address**: Dirección física
- **horario**: Horario de atención
- **imagen**: URL de imagen del negocio
- **promedio_rating**: Promedio de calificaciones (calculado)
- **userId**: ID del usuario emprendedor (FK)
- **destacado**: Boolean (negocio destacado)
- **createdAt**: Fecha de creación
- **updatedAt**: Fecha de actualización

**Relaciones**:
- Pertenece a un usuario (N:1)
- Tiene muchas reseñas (1:N)

---

#### Reseña (Review)
- **id**: Identificador único (PK)
- **rating**: Calificación (1-5)
- **comentario**: Comentario textual
- **userId**: ID del usuario que hizo la reseña (FK)
- **businessId**: ID del negocio reseñado (FK)
- **createdAt**: Fecha de creación
- **updatedAt**: Fecha de actualización

**Relaciones**:
- Pertenece a un usuario (N:1)
- Pertenece a un negocio (N:1)

---

#### Notificación (Notification) - Propuesta
- **id**: Identificador único (PK)
- **userId**: ID del usuario destinatario (FK)
- **tipo**: Tipo de notificación (nueva_resena, actualizacion_negocio, sistema)
- **mensaje**: Mensaje de la notificación
- **leida**: Boolean (leída o no)
- **referenciaId**: ID de referencia (negocio, reseña, etc.)
- **createdAt**: Fecha de creación
- **updatedAt**: Fecha de actualización

**Relaciones**:
- Pertenece a un usuario (N:1)

---

### 5.2 Índices Recomendados
- **User.email**: Índice único
- **Business.userId**: Índice para búsquedas por emprendedor
- **Review.businessId**: Índice para búsquedas de reseñas por negocio
- **Review.userId**: Índice para búsquedas de reseñas por usuario
- **Business.lat, Business.lng**: Índice espacial para búsquedas geográficas
- **Notification.userId, Notification.leida**: Índice compuesto para consultas de notificaciones

---

## 6. CASOS DE USO

### CU-001: Registrar Usuario Cliente
**Actor**: Cliente potencial  
**Precondiciones**: No requiere autenticación  
**Flujo Principal**:
1. Usuario accede a la página de registro
2. Completa formulario (nombre, email, contraseña)
3. Sistema valida datos
4. Sistema crea cuenta con rol "cliente"
5. Sistema confirma registro exitoso

**Flujos Alternativos**:
- 3a. Email duplicado → Mostrar error, volver a paso 2
- 3b. Contraseña inválida → Mostrar error, volver a paso 2

---

### CU-002: Registrar Negocio
**Actor**: Emprendedor autenticado  
**Precondiciones**: Usuario autenticado con rol "entrepreneur"  
**Flujo Principal**:
1. Emprendedor accede a "Registrar Negocio"
2. Completa formulario (nombre, descripción, tipo, ubicación, horario, imagen)
3. Sistema valida datos y coordenadas
4. Sistema crea negocio asociado al emprendedor
5. Sistema confirma creación exitosa

**Flujos Alternativos**:
- 3a. Datos inválidos → Mostrar errores, volver a paso 2
- 3b. Coordenadas inválidas → Mostrar error, volver a paso 2

---

### CU-003: Buscar y Visualizar Negocios
**Actor**: Cliente  
**Precondiciones**: No requiere autenticación (para búsqueda básica)  
**Flujo Principal**:
1. Cliente accede a la página principal o búsqueda
2. Ingresa criterios de búsqueda (opcional)
3. Sistema muestra listado de negocios
4. Cliente selecciona un negocio
5. Sistema muestra detalles completos del negocio y reseñas

**Flujos Alternativos**:
- 2a. Sin criterios → Mostrar todos los negocios
- 2b. Con filtros → Aplicar filtros y mostrar resultados filtrados

---

### CU-004: Calificar y Reseñar Negocio
**Actor**: Cliente autenticado  
**Precondiciones**: Usuario autenticado, negocio existe  
**Flujo Principal**:
1. Cliente visualiza perfil de negocio
2. Cliente accede a "Escribir Reseña"
3. Cliente ingresa calificación (1-5) y comentario (opcional)
4. Sistema valida datos
5. Sistema crea reseña
6. Sistema recalcula promedio del negocio
7. Sistema notifica al emprendedor
8. Sistema confirma reseña creada

**Flujos Alternativos**:
- 4a. Calificación inválida → Mostrar error, volver a paso 3

---

### CU-005: Visualizar Métricas de Negocio
**Actor**: Emprendedor autenticado  
**Precondiciones**: Usuario autenticado, es dueño del negocio  
**Flujo Principal**:
1. Emprendedor accede a "Mis Negocios"
2. Selecciona un negocio
3. Accede a "Métricas"
4. Sistema calcula y muestra métricas (total reseñas, promedio, distribución, tendencias)
5. Emprendedor visualiza dashboard con gráficos

**Flujos Alternativos**:
- 2a. Sin negocios → Mostrar mensaje "Aún no tienes negocios registrados"

---

### CU-006: Gestionar Notificaciones
**Actor**: Usuario autenticado  
**Precondiciones**: Usuario autenticado  
**Flujo Principal**:
1. Usuario accede a "Notificaciones"
2. Sistema muestra lista de notificaciones (no leídas primero)
3. Usuario selecciona una notificación
4. Sistema marca como leída y muestra detalles
5. Usuario puede navegar a contenido relacionado

**Flujos Alternativos**:
- 2a. Sin notificaciones → Mostrar mensaje "No tienes notificaciones"

---

## 7. GLOSARIO

- **Calificación**: Valor numérico de 1 a 5 estrellas asignado a un negocio
- **Emprendedor**: Usuario que registra y gestiona negocios en la plataforma
- **Negocio Destacado**: Negocio promocionado que aparece prioritariamente en búsquedas
- **Reseña**: Comentario textual acompañado de calificación sobre un negocio
- **Token JWT**: Token de autenticación que permite identificar y autorizar usuarios
- **Visibilidad**: Medida de cuántas veces un negocio es visto o accedido en la plataforma

---

## 8. APÉNDICES

### 8.1 Diagrama de Casos de Uso (Referencia)
```
[Cliente] ---> (Buscar Negocios)
[Cliente] ---> (Calificar Negocio)
[Emprendedor] ---> (Registrar Negocio)
[Emprendedor] ---> (Ver Métricas)
[Admin] ---> (Gestionar Usuarios)
[Admin] ---> (Moderar Contenido)
```

### 8.2 Diagrama de Entidad-Relación (Referencia)
```
User (1) ----< (N) Business
User (1) ----< (N) Review
Business (1) ----< (N) Review
User (1) ----< (N) Notification
```

---

## 9. HISTORIAL DE VERSIONES

| Versión | Fecha | Autor | Descripción |
|---------|-------|-------|-------------|
| 1.0 | 2024 | Analista | Versión inicial de la especificación de requisitos |

---

**Fin del Documento**

