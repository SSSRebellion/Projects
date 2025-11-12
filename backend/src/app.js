require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { sequelize } = require('./models');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());



// Ruta de salud
app.get('/', (req, res) => res.json({ ok: true, message: 'QueParche API v1' }));

// Rutas de la API
// IMPORTANTE: Las rutas estáticas deben ir ANTES de las rutas con parámetros dinámicos
app.use('/uploads', express.static('uploads')); // Servir archivos estáticos (debe ir antes)

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/businesses', require('./routes/businessRoutes'));
app.use('/api/v1/reviews', require('./routes/reviewRoutes'));
app.use('/api/v1/notifications', require('./routes/notificationRoutes'));
app.use('/api/v1/metrics', require('./routes/metricsRoutes'));
app.use('/api/v1/contact', require('./routes/contactRoutes'));
app.use('/api/v1/upload', require('./routes/uploadRoutes'));
app.use('/api/v1/admin', require('./routes/adminRoutes'));
app.use('/api/v1/favorites', require('./routes/favoriteRoutes'));

// Mantener compatibilidad con rutas antiguas (deprecated)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/businesses', require('./routes/businessRoutes'));
app.use('/api/favorites', require('./routes/favoriteRoutes'));

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Errores de multer (subida de archivos)
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'El archivo es demasiado grande. Máximo 5MB' });
    }
    return res.status(400).json({ error: err.message || 'Error al subir el archivo' });
  }
  
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor'
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  console.log(`Ruta no encontrada: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Start server after DB sync
const PORT = process.env.PORT || 3000;
(async () => {
  try {
    await sequelize.authenticate();
    // Sync models: in production, use migrations; here we sync for simplicity.
    await sequelize.sync({ alter: true });
    app.listen(PORT, () => console.log('Server listening on', PORT));
  } catch (err) {
    console.error('Unable to connect to DB:', err);
  }
})();
