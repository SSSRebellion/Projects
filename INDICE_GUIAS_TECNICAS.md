# 📚 ÍNDICE GENERAL - GUÍAS TÉCNICAS COLOMBIAREPAS

## 🎯 PROPÓSITO

Este índice centraliza todas las guías técnicas del sistema ColombiArepas para facilitar la navegación y comprensión del código.

---

## 📖 GUÍAS DISPONIBLES

### 1. 🏗️ GUÍA DE ARQUITECTURA DEL SISTEMA
**Archivo**: `GUIA_ARQUITECTURA_SISTEMA.md`

**Contenido**:
- Arquitectura general (MVC)
- Capas del sistema (Presentación, Controlador, Servicio, Repositorio)
- Tecnologías utilizadas
- Estructura de paquetes
- Flujo de peticiones
- Base de datos
- Seguridad y transacciones

**Ideal para**: Entender la estructura general del sistema

---

### 2. 💻 GUÍA DE CÓDIGO: REPORTES FINANCIEROS
**Archivo**: `GUIA_CODIGO_REPORTES_FINANCIEROS.md`

**Contenido**:
- DTOs (ProductoFinancieroDTO, ResumenFinancieroDTO)
- Repositorios (OrderItemRepository, ProduccionRepository)
- Servicio (FinancialReportService) - paso a paso
- Controlador (FinancialReportController)
- Generación de Excel con Apache POI
- Explicación línea por línea del código

**Ideal para**: Entender el código específico de reportes financieros

---

### 3. 🔄 GUÍA DE FLUJOS DE DATOS Y CONEXIONES
**Archivo**: `GUIA_FLUJOS_DATOS.md`

**Contenido**:
- Flujo completo de datos (desde usuario hasta respuesta)
- Conexión entre componentes
- Ciclo de vida de una petición
- Dependencias entre capas
- Inyección de dependencias (Spring DI)
- Flujo de datos entre capas

**Ideal para**: Entender cómo se comunican los componentes

---

### 4. 🗄️ GUÍA DE ENTIDADES Y RELACIONES
**Archivo**: `GUIA_ENTIDADES_RELACIONES.md`

**Contenido**:
- Modelo de datos (diagrama ER)
- Entidades principales (User, Order, Product, Produccion, etc.)
- Relaciones JPA (@OneToMany, @ManyToOne, @ManyToMany)
- Mapeo JPA (anotaciones @Entity, @Table, @JoinColumn)
- Fetch Types (EAGER vs LAZY)
- Consultas con JOINs
- Ejemplos prácticos

**Ideal para**: Entender la estructura de base de datos

---

### 5. 📊 GUÍA DE REPORTES FINANCIEROS (Cálculos)
**Archivo**: `GUIA_REPORTES_FINANCIEROS.md`

**Contenido**:
- Cálculos detallados paso a paso
- Fórmulas matemáticas
- Obtención de ventas
- Obtención de costos
- Cálculo de costo proporcional
- Cálculo de utilidad y margen
- Ejemplos prácticos con números

**Ideal para**: Entender la lógica de negocio financiera

---

### 6. ⚙️ GUÍA DE CONFIGURACIÓN Y PROPIEDADES
**Archivo**: `GUIA_CONFIGURACION.md`

**Contenido**:
- Archivo application.properties
- Configuración de base de datos
- Configuración de Spring Security
- Configuración de JPA/Hibernate
- Configuración de Email
- Configuración de archivos estáticos
- Variables de entorno

**Ideal para**: Configurar y entender propiedades del sistema

---

## 🗺️ MAPA DE NAVEGACIÓN

### Si quieres entender...

#### **...la estructura general del sistema**
→ Empieza con: **GUIA_ARQUITECTURA_SISTEMA.md**

#### **...cómo funciona el código específico**
→ Lee: **GUIA_CODIGO_REPORTES_FINANCIEROS.md**

#### **...cómo se conectan los componentes**
→ Revisa: **GUIA_FLUJOS_DATOS.md**

#### **...la base de datos y relaciones**
→ Consulta: **GUIA_ENTIDADES_RELACIONES.md**

#### **...los cálculos financieros**
→ Estudia: **GUIA_REPORTES_FINANCIEROS.md**

#### **...cómo configurar el sistema**
→ Configura con: **GUIA_CONFIGURACION.md**

---

## 🔍 RUTA DE APRENDIZAJE RECOMENDADA

### Para desarrolladores nuevos:

1. **Paso 1**: Lee `GUIA_ARQUITECTURA_SISTEMA.md`
   - Entiende la estructura general
   - Conoce las tecnologías

2. **Paso 2**: Revisa `GUIA_ENTIDADES_RELACIONES.md`
   - Entiende el modelo de datos
   - Conoce las relaciones

3. **Paso 3**: Estudia `GUIA_FLUJOS_DATOS.md`
   - Entiende cómo fluyen los datos
   - Conoce la inyección de dependencias

4. **Paso 4**: Analiza `GUIA_CODIGO_REPORTES_FINANCIEROS.md`
   - Entiende el código específico
   - Aprende paso a paso

5. **Paso 5**: Consulta `GUIA_REPORTES_FINANCIEROS.md`
   - Entiende la lógica de negocio
   - Conoce los cálculos

6. **Paso 6**: Configura con `GUIA_CONFIGURACION.md`
   - Aprende a configurar el sistema
   - Entiende las propiedades

---

## 📋 RESUMEN POR TEMA

### 🏗️ Arquitectura
- **GUIA_ARQUITECTURA_SISTEMA.md**
- **GUIA_FLUJOS_DATOS.md**

### 💻 Código
- **GUIA_CODIGO_REPORTES_FINANCIEROS.md**
- **GUIA_ENTIDADES_RELACIONES.md**

### 📊 Negocio
- **GUIA_REPORTES_FINANCIEROS.md**

### ⚙️ Configuración
- **GUIA_CONFIGURACION.md**

---

## 🎓 CONCEPTOS CLAVE EXPLICADOS

### En estas guías encontrarás explicaciones de:

✅ **Spring Boot**: Framework y configuración
✅ **Spring MVC**: Controladores y vistas
✅ **Spring Data JPA**: Repositorios y consultas
✅ **Spring Security**: Autenticación y autorización
✅ **Thymeleaf**: Plantillas y sintaxis
✅ **JPA/Hibernate**: Mapeo ORM
✅ **MySQL**: Base de datos relacional
✅ **Lombok**: Reducción de código boilerplate
✅ **Apache POI**: Generación de Excel
✅ **Inyección de Dependencias**: Spring DI
✅ **Transacciones**: @Transactional
✅ **DTOs**: Data Transfer Objects
✅ **Repositorios**: Spring Data JPA
✅ **Servicios**: Lógica de negocio
✅ **Controladores**: Manejo de peticiones HTTP

---

## 📞 SOPORTE

Si tienes dudas sobre:
- **Arquitectura**: Consulta `GUIA_ARQUITECTURA_SISTEMA.md`
- **Código específico**: Revisa `GUIA_CODIGO_REPORTES_FINANCIEROS.md`
- **Flujos**: Estudia `GUIA_FLUJOS_DATOS.md`
- **Base de datos**: Lee `GUIA_ENTIDADES_RELACIONES.md`
- **Cálculos**: Consulta `GUIA_REPORTES_FINANCIEROS.md`
- **Configuración**: Revisa `GUIA_CONFIGURACION.md`

---

**Última actualización**: 2025-01-27
**Versión**: 1.0



