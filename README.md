# QueParche - Proyecto entregable (esqueleto)

Este repo contiene un **backend** en Node.js + Express con Sequelize (PostgreSQL) y un **frontend** simple en React (Vite).
El objetivo: tener una base funcional lista para desplegar en Render con PostgreSQL Managed.

## Estructura
- backend/: API con modelos y un script de seeds
- frontend/: Vite + React demo que consume la API

## Manual de Usuario
- Consulta el manual aquí: [docs/Manual_de_Usuario.md](./docs/Manual_de_Usuario.md)

## Pasos locales (rápido)
1. Backend:
   - Ir a `backend/`
   - Copiar `.env.example` a `.env` y completar variables (DB_HOST, DB_USER, DB_PASS, DB_NAME)
   - `npm install`
   - `npm run seed`  # ejecuta seed que crea tablas y datos
   - `npm start` o `npm run dev`

2. Frontend:
   - Ir a `frontend/`
   - `npm install`
   - `npm run dev`
   - Abrir `http://localhost:5173`

## Despliegue en Render (conceptos)
- Crear Managed Postgres en Render → obtener credenciales.
- En servicio web (backend) configurar variables de entorno con las credenciales.
- Conectar repo a Render y en `build` o `start` ejecutar `npm install` y `npm run seed` (o ejecutar migraciones).
- En frontend puedes crear otro servicio estático o servirlo desde backend.

> Nota: Para producción recomendamos usar migraciones (sequelize-cli) y no `sync({ alter: true })`. Este es un esqueleto pensado para que puedas arrancar rápido y luego adaptar según el documento PPI.

