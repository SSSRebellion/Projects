const jwt = require('jsonwebtoken');
const { models } = require('../models');

/**
 * Middleware de autenticación JWT
 * Verifica que el token sea válido y adjunta el usuario a la request
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token de autenticación requerido' });
    }

    const token = authHeader.substring(7); // Remover "Bearer "
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    // Verificar que el usuario aún existe
    const user = await models.User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token inválido' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado' });
    }
    return res.status(500).json({ error: 'Error en autenticación' });
  }
};

/**
 * Middleware para verificar roles específicos
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Autenticación requerida' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'No tienes permisos para esta acción' });
    }
    next();
  };
};

/**
 * Middleware para verificar que el usuario es dueño del recurso o admin
 */
const requireOwnerOrAdmin = (resourceModel, resourceIdParam = 'id') => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[resourceIdParam];
      const resource = await resourceModel.findByPk(resourceId);
      
      if (!resource) {
        return res.status(404).json({ error: 'Recurso no encontrado' });
      }

      // Admin puede acceder a todo
      if (req.user.role === 'admin') {
        req.resource = resource;
        return next();
      }

      // Verificar propiedad
      const userIdField = resourceModel.name === 'Business' ? 'userId' : 'userId';
      if (resource[userIdField] !== req.user.id) {
        return res.status(403).json({ error: 'No eres el dueño de este recurso' });
      }

      req.resource = resource;
      next();
    } catch (error) {
      return res.status(500).json({ error: 'Error al verificar propiedad' });
    }
  };
};

module.exports = {
  authenticate,
  requireRole,
  requireOwnerOrAdmin
};

