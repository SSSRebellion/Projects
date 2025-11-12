import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { contactService } from '../services/api';

const Contact = () => {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    tipo: 'otro',
    asunto: '',
    mensaje: ''
  });

  useEffect(() => {
    // Si el usuario está autenticado, prellenar nombre y email
    if (isAuthenticated && user) {
      setFormData(prev => ({
        ...prev,
        nombre: user.nombre || '',
        email: user.email || ''
      }));
    }
  }, [isAuthenticated, user]);

  const validateField = (name, value) => {
    const errors = { ...fieldErrors };
    
    switch (name) {
      case 'nombre':
        if (!value.trim()) {
          errors.nombre = 'El nombre es obligatorio';
        } else if (value.trim().length < 2) {
          errors.nombre = 'El nombre debe tener al menos 2 caracteres';
        } else {
          delete errors.nombre;
        }
        break;
      case 'email':
        if (!value.trim()) {
          errors.email = 'El email es obligatorio';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.email = 'Debe ser un email válido';
        } else {
          delete errors.email;
        }
        break;
      case 'asunto':
        if (!value.trim()) {
          errors.asunto = 'El asunto es obligatorio';
        } else if (value.trim().length < 5) {
          errors.asunto = 'El asunto debe tener al menos 5 caracteres';
        } else {
          delete errors.asunto;
        }
        break;
      case 'mensaje':
        if (!value.trim()) {
          errors.mensaje = 'El mensaje es obligatorio';
        } else if (value.trim().length < 10) {
          errors.mensaje = 'El mensaje debe tener al menos 10 caracteres';
        } else {
          delete errors.mensaje;
        }
        break;
      default:
        break;
    }
    
    setFieldErrors(errors);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    validateField(name, value);
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.nombre.trim()) {
      errors.nombre = 'El nombre es obligatorio';
    } else if (formData.nombre.trim().length < 2) {
      errors.nombre = 'El nombre debe tener al menos 2 caracteres';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'El email es obligatorio';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Debe ser un email válido';
    }
    
    if (!formData.tipo) {
      errors.tipo = 'Debes seleccionar un tipo de mensaje';
    }
    
    if (!formData.asunto.trim()) {
      errors.asunto = 'El asunto es obligatorio';
    } else if (formData.asunto.trim().length < 5) {
      errors.asunto = 'El asunto debe tener al menos 5 caracteres';
    }
    
    if (!formData.mensaje.trim()) {
      errors.mensaje = 'El mensaje es obligatorio';
    } else if (formData.mensaje.trim().length < 10) {
      errors.mensaje = 'El mensaje debe tener al menos 10 caracteres';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      setError('Por favor, corrige los errores en el formulario');
      return;
    }

    setLoading(true);

    try {
      await contactService.create(formData);
      setSuccess('¡Mensaje enviado correctamente! Te responderemos pronto.');
      // Limpiar formulario
      setFormData({
        nombre: isAuthenticated && user ? (user.nombre || '') : '',
        email: isAuthenticated && user ? (user.email || '') : '',
        tipo: 'otro',
        asunto: '',
        mensaje: ''
      });
      setFieldErrors({});
    } catch (err) {
      console.error('Error al enviar mensaje:', err);
      console.error('Error response:', err.response);
      
      let errorMessage = 'Error al enviar el mensaje';
      
      if (err.response) {
        if (err.response.status === 404) {
          errorMessage = 'Ruta no encontrada. Verifica que el backend esté funcionando correctamente.';
        } else if (err.response.status === 400) {
          errorMessage = err.response.data?.error || 'Datos inválidos. Verifica el formulario.';
        } else if (err.response.status === 500) {
          errorMessage = 'Error del servidor. Por favor, intenta más tarde.';
        } else {
          errorMessage = err.response.data?.error || errorMessage;
        }
      } else if (err.code === 'ERR_NETWORK') {
        errorMessage = 'Error de conexión. Verifica que el backend esté ejecutándose.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      
      // Si hay errores de validación del backend, mostrarlos
      if (err.response?.data?.errors) {
        setFieldErrors(err.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="bg-white shadow rounded p-5">
              <div className="text-center mb-5">
                <h2 className="text-primary mb-3">Contáctanos</h2>
                <p className="text-muted">
                  ¿Tienes alguna sugerencia, pregunta o problema? Estamos aquí para ayudarte.
                  Envíanos un mensaje y te responderemos lo antes posible.
                </p>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  <i className="fa fa-exclamation-circle mr-2"></i>
                  {error}
                </div>
              )}

              {success && (
                <div className="alert alert-success" role="alert">
                  <i className="fa fa-check-circle mr-2"></i>
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group mb-3">
                      <label htmlFor="nombre">Nombre *</label>
                      <input
                        type="text"
                        className={`form-control ${fieldErrors.nombre ? 'is-invalid' : formData.nombre ? 'is-valid' : ''}`}
                        id="nombre"
                        name="nombre"
                        value={formData.nombre}
                        onChange={handleChange}
                        onBlur={(e) => validateField(e.target.name, e.target.value)}
                        required
                        disabled={isAuthenticated}
                      />
                      {fieldErrors.nombre && (
                        <div className="invalid-feedback">{fieldErrors.nombre}</div>
                      )}
                      {!fieldErrors.nombre && formData.nombre && (
                        <div className="valid-feedback">✓ Nombre válido</div>
                      )}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group mb-3">
                      <label htmlFor="email">Email *</label>
                      <input
                        type="email"
                        className={`form-control ${fieldErrors.email ? 'is-invalid' : formData.email && !fieldErrors.email ? 'is-valid' : ''}`}
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={(e) => validateField(e.target.name, e.target.value)}
                        required
                        disabled={isAuthenticated}
                      />
                      {fieldErrors.email && (
                        <div className="invalid-feedback">{fieldErrors.email}</div>
                      )}
                      {!fieldErrors.email && formData.email && (
                        <div className="valid-feedback">✓ Email válido</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-group mb-3">
                  <label htmlFor="tipo">Tipo de Mensaje *</label>
                  <select
                    className={`form-control ${fieldErrors.tipo ? 'is-invalid' : formData.tipo ? 'is-valid' : ''}`}
                    id="tipo"
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleChange}
                    required
                  >
                    <option value="sugerencia">💡 Sugerencia</option>
                    <option value="problema">🐛 Reportar Problema</option>
                    <option value="pregunta">❓ Pregunta</option>
                    <option value="otro">📝 Otro</option>
                  </select>
                  {fieldErrors.tipo && (
                    <div className="invalid-feedback">{fieldErrors.tipo}</div>
                  )}
                </div>

                <div className="form-group mb-3">
                  <label htmlFor="asunto">Asunto *</label>
                  <input
                    type="text"
                    className={`form-control ${fieldErrors.asunto ? 'is-invalid' : formData.asunto ? 'is-valid' : ''}`}
                    id="asunto"
                    name="asunto"
                    value={formData.asunto}
                    onChange={handleChange}
                    onBlur={(e) => validateField(e.target.name, e.target.value)}
                    required
                    placeholder="Ej: Problema al cargar imágenes"
                  />
                  {fieldErrors.asunto && (
                    <div className="invalid-feedback">{fieldErrors.asunto}</div>
                  )}
                  {!fieldErrors.asunto && formData.asunto && (
                    <div className="valid-feedback">✓ Asunto válido</div>
                  )}
                </div>

                <div className="form-group mb-3">
                  <label htmlFor="mensaje">Mensaje *</label>
                  <textarea
                    className={`form-control ${fieldErrors.mensaje ? 'is-invalid' : formData.mensaje && !fieldErrors.mensaje ? 'is-valid' : ''}`}
                    id="mensaje"
                    name="mensaje"
                    rows="6"
                    value={formData.mensaje}
                    onChange={handleChange}
                    onBlur={(e) => validateField(e.target.name, e.target.value)}
                    required
                    placeholder="Describe tu sugerencia, problema o pregunta..."
                  />
                  {fieldErrors.mensaje && (
                    <div className="invalid-feedback">{fieldErrors.mensaje}</div>
                  )}
                  {!fieldErrors.mensaje && formData.mensaje && (
                    <div className="valid-feedback">✓ Mensaje válido</div>
                  )}
                  <small className="form-text text-muted">
                    Mínimo 10 caracteres. Sé lo más específico posible para poder ayudarte mejor.
                  </small>
                </div>

                <div className="text-center">
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg px-5"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                        Enviando...
                      </>
                    ) : (
                      <>
                        <i className="fa fa-paper-plane mr-2"></i>
                        Enviar Mensaje
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-5 pt-4 border-top">
                <div className="row text-center">
                  <div className="col-md-4 mb-3">
                    <i className="fa fa-envelope fa-2x text-primary mb-2"></i>
                    <h5>Email</h5>
                    <p className="text-muted mb-0">info@queparche.com</p>
                  </div>
                  <div className="col-md-4 mb-3">
                    <i className="fa fa-phone fa-2x text-primary mb-2"></i>
                    <h5>Teléfono</h5>
                    <p className="text-muted mb-0">+57 300 123 4567</p>
                  </div>
                  <div className="col-md-4 mb-3">
                    <i className="fa fa-clock fa-2x text-primary mb-2"></i>
                    <h5>Horario</h5>
                    <p className="text-muted mb-0">Lun - Vie: 9:00 AM - 6:00 PM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

