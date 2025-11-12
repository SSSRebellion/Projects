const { models } = require('../models');
const nodemailer = require('nodemailer');

const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return null;
  }
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
};

/**
 * Crear mensaje de contacto
 * Público - no requiere autenticación
 */
const createContactMessage = async (req, res) => {
  try {
    const { nombre, email, tipo, asunto, mensaje } = req.body;

    // Validaciones
    if (!nombre || !email || !tipo || !asunto || !mensaje) {
      return res.status(400).json({ 
        error: 'Todos los campos son obligatorios',
        errors: {
          nombre: !nombre ? 'El nombre es obligatorio' : null,
          email: !email ? 'El email es obligatorio' : null,
          tipo: !tipo ? 'El tipo de mensaje es obligatorio' : null,
          asunto: !asunto ? 'El asunto es obligatorio' : null,
          mensaje: !mensaje ? 'El mensaje es obligatorio' : null
        }
      });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Formato de email inválido' });
    }

    // Validar tipo
    const tiposValidos = ['sugerencia', 'problema', 'pregunta', 'otro'];
    if (!tiposValidos.includes(tipo)) {
      return res.status(400).json({ error: 'Tipo de mensaje inválido' });
    }

    // Validar longitud de campos
    if (nombre.trim().length < 2) {
      return res.status(400).json({ error: 'El nombre debe tener al menos 2 caracteres' });
    }
    if (asunto.trim().length < 5) {
      return res.status(400).json({ error: 'El asunto debe tener al menos 5 caracteres' });
    }
    if (mensaje.trim().length < 10) {
      return res.status(400).json({ error: 'El mensaje debe tener al menos 10 caracteres' });
    }

    // Crear mensaje de contacto
    // Si hay un usuario autenticado (opcional), asociarlo al mensaje
    let userId = null;
    if (req.user && req.user.id) {
      userId = req.user.id;
    }

    const contactMessage = await models.ContactMessage.create({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      tipo,
      asunto: asunto.trim(),
      mensaje: mensaje.trim(),
      userId: userId
    });

    // Envío de correo vía SMTP (si está configurado)
    let mailStatus = 'skipped';
    try {
      const transporter = createTransporter();
      if (transporter) {
        const to = process.env.CONTACT_TO || process.env.SMTP_TO || process.env.SMTP_USER;
        const fromAddr = process.env.SMTP_FROM || `QueParche <${process.env.SMTP_USER}>`;
        const subject = `[${tipo.toUpperCase()}] ${asunto} - ${nombre}`;
        const plain = `Nuevo mensaje de contacto\n\nNombre: ${nombre}\nEmail: ${email}\nTipo: ${tipo}\nAsunto: ${asunto}\n\nMensaje:\n${mensaje}`;
        const html = `
          <h3>Nuevo mensaje de contacto</h3>
          <p><strong>Nombre:</strong> ${nombre}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Tipo:</strong> ${tipo}</p>
          <p><strong>Asunto:</strong> ${asunto}</p>
          <p><strong>Mensaje:</strong></p>
          <pre style="white-space:pre-wrap;font-family:inherit">${mensaje}</pre>
        `;
        await transporter.sendMail({
          from: fromAddr,
          to,
          subject,
          text: plain,
          html,
          replyTo: `${nombre} <${email}>`
        });
        mailStatus = 'sent';
      }
    } catch (mailErr) {
      console.error('Error enviando correo de contacto:', mailErr);
      mailStatus = 'error';
    }

    return res.status(201).json({ 
      message: 'Mensaje enviado correctamente',
      mailStatus,
      contactMessage: {
        id: contactMessage.id,
        tipo: contactMessage.tipo,
        asunto: contactMessage.asunto
      }
    });
  } catch (error) {
    console.error('Error al crear mensaje de contacto:', error);
    return res.status(500).json({ error: 'Error al enviar el mensaje' });
  }
};

/**
 * Obtener todos los mensajes de contacto
 * Solo administradores
 */
const getContactMessages = async (req, res) => {
  try {
    const { leido, tipo, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (leido !== undefined) {
      where.leido = leido === 'true';
    }
    if (tipo) {
      where.tipo = tipo;
    }

    const { count, rows } = await models.ContactMessage.findAndCountAll({
      where,
      include: [
        {
          model: models.User,
          attributes: ['id', 'nombre', 'email'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return res.json({
      messages: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error al obtener mensajes de contacto:', error);
    return res.status(500).json({ error: 'Error al obtener mensajes' });
  }
};

/**
 * Obtener un mensaje de contacto por ID
 * Solo administradores
 */
const getContactMessageById = async (req, res) => {
  try {
    const { id } = req.params;

    const message = await models.ContactMessage.findByPk(id, {
      include: [
        {
          model: models.User,
          attributes: ['id', 'nombre', 'email'],
          required: false
        }
      ]
    });

    if (!message) {
      return res.status(404).json({ error: 'Mensaje no encontrado' });
    }

    return res.json({ message });
  } catch (error) {
    console.error('Error al obtener mensaje de contacto:', error);
    return res.status(500).json({ error: 'Error al obtener el mensaje' });
  }
};

/**
 * Marcar mensaje como leído
 * Solo administradores
 */
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const message = await models.ContactMessage.findByPk(id);
    if (!message) {
      return res.status(404).json({ error: 'Mensaje no encontrado' });
    }

    message.leido = true;
    await message.save();

    return res.json({ message: 'Mensaje marcado como leído', contactMessage: message });
  } catch (error) {
    console.error('Error al marcar mensaje como leído:', error);
    return res.status(500).json({ error: 'Error al actualizar el mensaje' });
  }
};

/**
 * Eliminar mensaje de contacto
 * Solo administradores
 */
const deleteContactMessage = async (req, res) => {
  try {
    const { id } = req.params;

    const message = await models.ContactMessage.findByPk(id);
    if (!message) {
      return res.status(404).json({ error: 'Mensaje no encontrado' });
    }

    await message.destroy();

    return res.json({ message: 'Mensaje eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar mensaje de contacto:', error);
    return res.status(500).json({ error: 'Error al eliminar el mensaje' });
  }
};

module.exports = {
  createContactMessage,
  getContactMessages,
  getContactMessageById,
  markAsRead,
  deleteContactMessage
};

