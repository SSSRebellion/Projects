import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const businessId = searchParams.get('businessId');
  const transactionId = searchParams.get('transactionId');
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/my-businesses');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6">
            <div className="bg-white shadow rounded p-5 text-center">
              <div className="mb-4">
                <i className="fa fa-check-circle text-success" style={{ fontSize: '5rem' }}></i>
              </div>
              <h2 className="mb-3">¡Pago Exitoso!</h2>
              <p className="text-muted mb-4">
                Tu negocio ha sido registrado correctamente en QueParche.
              </p>

              {transactionId && (
                <div className="alert alert-info mb-4">
                  <strong>ID de Transacción:</strong> {transactionId}
                </div>
              )}

              <div className="d-flex gap-2 justify-content-center">
                <Link to="/my-businesses" className="btn btn-primary">
                  <i className="fa fa-list mr-2"></i>Ver Mis Negocios
                </Link>
                {businessId && (
                  <Link to={`/businesses/${businessId}`} className="btn btn-outline-primary">
                    <i className="fa fa-eye mr-2"></i>Ver Negocio
                  </Link>
                )}
              </div>

              <p className="mt-4 text-muted">
                <small>Serás redirigido automáticamente en {countdown} segundos...</small>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;

