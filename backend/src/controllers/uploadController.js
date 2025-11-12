const path = require('path');
const fs = require('fs');

/**
 * Subir una o múltiples imágenes de negocio
 */
const uploadBusinessImages = async (req, res) => {
  try {
    console.log('Upload request recibido');
    console.log('Files:', req.files);
    console.log('User:', req.user ? req.user.id : 'No autenticado');
    
    if (!req.files || req.files.length === 0) {
      console.log('No se recibieron archivos');
      return res.status(400).json({ error: 'No se proporcionaron imágenes' });
    }

    // Procesar todas las imágenes subidas
    const imagePaths = req.files.map(file => `/uploads/${file.filename}`);

    console.log('Imágenes subidas exitosamente:', imagePaths);
    return res.json({
      message: `${req.files.length} imagen(es) subida(s) correctamente`,
      imagePaths: imagePaths,
      images: req.files.map(file => ({
        filename: file.filename,
        path: `/uploads/${file.filename}`,
        size: file.size
      }))
    });
  } catch (error) {
    console.error('Error al subir imágenes:', error);
    return res.status(500).json({ error: 'Error al subir las imágenes' });
  }
};

/**
 * Subir una sola imagen (mantener para compatibilidad)
 */
const uploadBusinessImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se proporcionó ninguna imagen' });
    }

    const imagePath = `/uploads/${req.file.filename}`;

    return res.json({
      message: 'Imagen subida correctamente',
      imagePath: imagePath,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('Error al subir imagen:', error);
    return res.status(500).json({ error: 'Error al subir la imagen' });
  }
};

/**
 * Servir imágenes estáticas
 */
const getImage = (req, res) => {
  try {
    const filename = req.params.filename;
    const imagePath = path.join(__dirname, '../../uploads', filename);

    // Verificar que el archivo existe
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ error: 'Imagen no encontrada' });
    }

    res.sendFile(imagePath);
  } catch (error) {
    console.error('Error al servir imagen:', error);
    return res.status(500).json({ error: 'Error al obtener la imagen' });
  }
};

module.exports = {
  uploadBusinessImage,
  uploadBusinessImages,
  getImage
};

