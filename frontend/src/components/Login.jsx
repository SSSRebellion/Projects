import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateField = (name, value) => {
    const errors = { ...fieldErrors };
    
    switch (name) {
      case 'email':
        if (!value.trim()) {
          errors.email = 'El email es obligatorio';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.email = 'Debe ser un email válido';
        } else {
          delete errors.email;
        }
        break;
      case 'password':
        if (!value) {
          errors.password = 'La contraseña es obligatoria';
        } else {
          delete errors.password;
        }
        break;
      default:
        break;
    }
    
    setFieldErrors(errors);
  };

  const validateForm = () => {
    const errors = {};
    
    if (!email.trim()) {
      errors.email = 'El email es obligatorio';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Debe ser un email válido';
    }
    
    if (!password) {
      errors.password = 'La contraseña es obligatoria';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      setError('Por favor, completa todos los campos correctamente');
      return;
    }

    setLoading(true);

    const result = await login(email, password);
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-7">
            <div className="card border-0 shadow-lg">
              <div className="card-header bg-primary text-center p-4">
                <h1 className="text-white m-0">Iniciar Sesión</h1>
              </div>
              <div className="card-body rounded-bottom bg-white p-5">
                <form onSubmit={handleSubmit}>
                  {error && (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                  )}
                  
                  <div className="form-group">
                    <label htmlFor="email">Email *</label>
                    <input
                      type="email"
                      id="email"
                      className={`form-control p-4 ${fieldErrors.email ? 'is-invalid' : email && !fieldErrors.email ? 'is-valid' : ''}`}
                      placeholder="tu@email.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        validateField('email', e.target.value);
                      }}
                      onBlur={(e) => validateField('email', e.target.value)}
                      required
                    />
                    {fieldErrors.email && (
                      <div className="invalid-feedback">{fieldErrors.email}</div>
                    )}
                    {!fieldErrors.email && email && (
                      <div className="valid-feedback">✓ Email válido</div>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="password">Contraseña *</label>
                    <input
                      type="password"
                      id="password"
                      className={`form-control p-4 ${fieldErrors.password ? 'is-invalid' : password && !fieldErrors.password ? 'is-valid' : ''}`}
                      placeholder="Tu contraseña"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        validateField('password', e.target.value);
                      }}
                      onBlur={(e) => validateField('password', e.target.value)}
                      required
                    />
                    {fieldErrors.password && (
                      <div className="invalid-feedback">{fieldErrors.password}</div>
                    )}
                    {!fieldErrors.password && password && (
                      <div className="valid-feedback">✓ Contraseña ingresada</div>
                    )}
                  </div>
                  
                  <div>
                    <button
                      type="submit"
                      className="btn btn-primary btn-block py-3"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                          Iniciando sesión...
                        </>
                      ) : (
                        'Iniciar Sesión'
                      )}
                    </button>
                  </div>
                </form>
                
                <div className="text-center mt-4">
                  <p className="mb-0">
                    ¿No tienes cuenta? <Link to="/register" className="text-primary">Regístrate aquí</Link>
                  </p>
                  <p className="mb-0 mt-2">
                    <Link to="/forgot-password" className="text-primary">¿Olvidaste tu contraseña?</Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

