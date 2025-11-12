import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const token = searchParams.get('token') || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    if (!token) {
      setError('Token inválido');
      return;
    }
    if (!password || password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      setStatus('Contraseña actualizada. Ahora puedes iniciar sesión.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'No fue posible actualizar la contraseña');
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
                <h1 className="text-white m-0">Restablecer contraseña</h1>
              </div>
              <div className="card-body rounded-bottom bg-white p-5">
                {status && <div className="alert alert-success">{status}</div>}
                {error && <div className="alert alert-danger">{error}</div>}
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>Nueva contraseña</label>
                    <input type="password" className="form-control" value={password} onChange={(e)=>setPassword(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Confirmar contraseña</label>
                    <input type="password" className="form-control" value={confirm} onChange={(e)=>setConfirm(e.target.value)} />
                  </div>
                  <button className="btn btn-primary btn-block" disabled={loading}>
                    {loading ? 'Guardando...' : 'Guardar nueva contraseña'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
