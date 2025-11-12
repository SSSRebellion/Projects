const { models } = require('../models');
const { Op } = require('sequelize');

/**
 * RF-004: Registro de Negocio
 */
const createBusiness = async (req, res) => {
  try {
    const { nombre, descripcion, tipo, lat, lng, address, horario, imagen, imagenes } = req.body;

    // Validar que el usuario sea emprendedor o admin
    if (req.user.role !== 'entrepreneur' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Solo los emprendedores pueden registrar negocios' });
    }

    // Validaciones
    if (!nombre || !tipo || !address) {
      return res.status(400).json({ error: 'Nombre, tipo y dirección son requeridos' });
    }

    // Validar coordenadas geográficas
    if (lat !== undefined && (lat < -90 || lat > 90)) {
      return res.status(400).json({ error: 'Latitud inválida (debe estar entre -90 y 90)' });
    }
    if (lng !== undefined && (lng < -180 || lng > 180)) {
      return res.status(400).json({ error: 'Longitud inválida (debe estar entre -180 y 180)' });
    }

    // Procesar imágenes
    let imagenFinal = imagen || null;
    let imagenesArray = null;
    
    // Si se proporciona un array de imágenes, guardarlo como JSON
    if (imagenes) {
      try {
        // Si es string, parsearlo; si ya es array, usarlo directamente
        const imagenesParsed = typeof imagenes === 'string' ? JSON.parse(imagenes) : imagenes;
        if (Array.isArray(imagenesParsed) && imagenesParsed.length > 0) {
          imagenesArray = JSON.stringify(imagenesParsed);
          // La primera imagen será la imagen principal
          if (!imagenFinal && imagenesParsed[0]) {
            imagenFinal = imagenesParsed[0];
          }
        }
      } catch (e) {
        console.error('Error al procesar imágenes:', e);
      }
    }

    // Crear negocio
    const business = await models.Business.create({
      nombre,
      descripcion: descripcion || null,
      tipo,
      lat: lat || null,
      lng: lng || null,
      address,
      horario: horario || null,
      imagen: imagenFinal,
      imagenes: imagenesArray,
      userId: req.user.id
    });

    return res.status(201).json({ business });
  } catch (error) {
    console.error('Error al crear negocio:', error);
    return res.status(500).json({ error: 'Error al crear negocio' });
  }
};

/**
 * RF-005: Listado de Negocios
 */
const getBusinesses = async (req, res) => {
  try {
    const { limit = 50, offset = 0, tipo, destacado, minRating, search } = req.query;

    // Construir filtros
    const where = {};
    if (tipo) where.tipo = tipo;
    if (destacado === 'true') where.destacado = true;
    if (minRating) where.promedio_rating = { [Op.gte]: parseFloat(minRating) };
    if (search) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${search}%` } },
        { descripcion: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const businesses = await models.Business.findAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          model: models.User,
          attributes: ['id', 'nombre', 'email']
        }
      ],
      order: [
        ['destacado', 'DESC'],
        ['promedio_rating', 'DESC'],
        ['createdAt', 'DESC']
      ]
    });

    const total = await models.Business.count({ where });

    return res.json({
      businesses,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + businesses.length < total
      }
    });
  } catch (error) {
    console.error('Error al listar negocios:', error);
    return res.status(500).json({ error: 'Error al listar negocios' });
  }
};

/**
 * RF-006: Consulta de Negocio Individual
 */
const getBusinessById = async (req, res) => {
  try {
    const { id } = req.params;

    const business = await models.Business.findByPk(id, {
      include: [
        {
          model: models.User,
          attributes: ['id', 'nombre', 'email', 'avatar']
        },
        {
          model: models.Review,
          include: [
            {
              model: models.User,
              attributes: ['id', 'nombre', 'avatar']
            }
          ],
          order: [['createdAt', 'DESC']]
        }
      ]
    });

    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    return res.json({ business });
  } catch (error) {
    console.error('Error al obtener negocio:', error);
    return res.status(500).json({ error: 'Error al obtener negocio' });
  }
};

/**
 * RF-007: Actualización de Negocio
 */
const updateBusiness = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, tipo, lat, lng, address, horario, imagen, imagenes } = req.body;

    const business = await models.Business.findByPk(id);
    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    // Validar propiedad o admin
    if (business.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No eres el dueño de este negocio' });
    }

    // Validar coordenadas si se proporcionan
    if (lat !== undefined && (lat < -90 || lat > 90)) {
      return res.status(400).json({ error: 'Latitud inválida' });
    }
    if (lng !== undefined && (lng < -180 || lng > 180)) {
      return res.status(400).json({ error: 'Longitud inválida' });
    }

    // Procesar imágenes si se proporcionan
    if (imagenes !== undefined) {
      try {
        const imagenesParsed = typeof imagenes === 'string' ? JSON.parse(imagenes) : imagenes;
        if (Array.isArray(imagenesParsed) && imagenesParsed.length > 0) {
          business.imagenes = JSON.stringify(imagenesParsed);
          // La primera imagen será la imagen principal si no se especifica
          if (imagen === undefined && imagenesParsed[0]) {
            business.imagen = imagenesParsed[0];
          }
        } else {
          business.imagenes = null;
        }
      } catch (e) {
        console.error('Error al procesar imágenes:', e);
      }
    }

    // Actualizar campos
    if (nombre !== undefined) business.nombre = nombre;
    if (descripcion !== undefined) business.descripcion = descripcion;
    if (tipo !== undefined) business.tipo = tipo;
    if (lat !== undefined) business.lat = lat;
    if (lng !== undefined) business.lng = lng;
    if (address !== undefined) business.address = address;
    if (horario !== undefined) business.horario = horario;
    if (imagen !== undefined) business.imagen = imagen;

    await business.save();

    return res.json({ business });
  } catch (error) {
    console.error('Error al actualizar negocio:', error);
    return res.status(500).json({ error: 'Error al actualizar negocio' });
  }
};

/**
 * RF-008: Eliminación de Negocio
 */
const deleteBusiness = async (req, res) => {
  try {
    const { id } = req.params;

    const business = await models.Business.findByPk(id);
    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    // Validar propiedad o admin
    if (business.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No eres el dueño de este negocio' });
    }

    await business.destroy();

    return res.json({ message: 'Negocio eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar negocio:', error);
    return res.status(500).json({ error: 'Error al eliminar negocio' });
  }
};

/**
 * RF-020: Marcar negocio como destacado (solo admin)
 */
const toggleDestacado = async (req, res) => {
  try {
    const { id } = req.params;
    const { destacado } = req.body;

    const business = await models.Business.findByPk(id);
    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    business.destacado = destacado === true || destacado === 'true';
    await business.save();

    return res.json({ business });
  } catch (error) {
    console.error('Error al actualizar destacado:', error);
    return res.status(500).json({ error: 'Error al actualizar destacado' });
  }
};

/**
 * RF-022: Obtener negocios para mapa (por área geográfica)
 */
const getBusinessesForMap = async (req, res) => {
  try {
    const { minLat, maxLat, minLng, maxLng } = req.query;

    if (!minLat || !maxLat || !minLng || !maxLng) {
      return res.status(400).json({ error: 'Coordenadas del área requeridas' });
    }

    const businesses = await models.Business.findAll({
      where: {
        lat: { [Op.between]: [parseFloat(minLat), parseFloat(maxLat)] },
        lng: { [Op.between]: [parseFloat(minLng), parseFloat(maxLng)] }
      },
      attributes: ['id', 'nombre', 'tipo', 'lat', 'lng', 'address', 'promedio_rating', 'destacado']
    });

    return res.json({ businesses });
  } catch (error) {
    console.error('Error al obtener negocios para mapa:', error);
    return res.status(500).json({ error: 'Error al obtener negocios para mapa' });
  }
};

module.exports = {
  createBusiness,
  getBusinesses,
  getBusinessById,
  updateBusiness,
  deleteBusiness,
  toggleDestacado,
  getBusinessesForMap
};

