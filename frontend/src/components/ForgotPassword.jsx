import { useState } from 'react';
import { authService } from '../services/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(''); // visible solo para pruebas locales

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    setToken('');
    if (!email.trim()) {
      setError('Ingresa tu email');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setStatus(res.data?.message || 'Si el email existe, se envió un enlace de recuperación.');
      if (res.data?.resetToken) {
        setToken(res.data.resetToken);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'No fue posible procesar la solicitud');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-7">
            <div className="card border-0 shadow-lg">
              <div className="card-header bg-primary text-center p-4">
                <h1 className="text-white m-0">Recuperar contraseña</h1>
              </div>
              <div className="card-body rounded-bottom bg-white p-5">
                {status && <div className="alert alert-success">{status}</div>}
                {error && <div className="alert alert-danger">{error}</div>}
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@email.com"
                    />
                  </div>
                  <button className="btn btn-primary btn-block" disabled={loading}>
                    {loading ? 'Enviando...' : 'Enviar enlace'}
                  </button>
                </form>
                {token && (
                  <div className="alert alert-warning mt-3">
                    <div><strong>Token (solo pruebas):</strong></div>
                    <code style={{wordBreak:'break-all'}}>{token}</code>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
