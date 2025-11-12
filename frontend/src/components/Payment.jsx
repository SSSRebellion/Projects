import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { businessService } from '../services/api';

const Payment = () => {
  const [searchParams] = useSearchParams();
  const businessId = searchParams.get('businessId');
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [business, setBusiness] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    email: user?.email || ''
  });

  // Precio del registro (puede venir de configuración o del negocio)
  const registrationFee = 50000; // $50,000 COP

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'entrepreneur' && user?.role !== 'admin')) {
      navigate('/');
      return;
    }

    if (businessId) {
      loadBusiness();
    } else {
      setError('No se proporcionó un ID de negocio');
    }
  }, [businessId, isAuthenticated, user, navigate]);

  const loadBusiness = async () => {
    try {
      const response = await businessService.getById(businessId);
      setBusiness(response.data.business);
    } catch (err) {
      setError('Error al cargar la información del negocio');
      console.error(err);
    }
  };

  const handlePaymentDataChange = (e) => {
    const { name, value } = e.target;
    
    // Formatear número de tarjeta (agregar espacios cada 4 dígitos)
    if (name === 'cardNumber') {
      const formatted = value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
      setPaymentData({ ...paymentData, [name]: formatted });
    }
    // Formatear fecha de expiración (MM/YY)
    else if (name === 'expiryDate') {
      const formatted = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').substring(0, 5);
      setPaymentData({ ...paymentData, [name]: formatted });
    }
    // CVV solo números, máximo 4 dígitos
    else if (name === 'cvv') {
      const formatted = value.replace(/\D/g, '').substring(0, 4);
      setPaymentData({ ...paymentData, [name]: formatted });
    }
    else {
      setPaymentData({ ...paymentData, [name]: value });
    }
  };

  const validatePayment = () => {
    if (paymentMethod === 'card') {
      if (!paymentData.cardNumber || paymentData.cardNumber.replace(/\s/g, '').length < 16) {
        setError('Número de tarjeta inválido');
        return false;
      }
      if (!paymentData.cardName || paymentData.cardName.length < 3) {
        setError('Nombre en la tarjeta es requerido');
        return false;
      }
      if (!paymentData.expiryDate || paymentData.expiryDate.length < 5) {
        setError('Fecha de expiración inválida');
        return false;
      }
      if (!paymentData.cvv || paymentData.cvv.length < 3) {
        setError('CVV inválido');
        return false;
      }
    }
    if (!paymentData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paymentData.email)) {
      setError('Email inválido');
      return false;
    }
    return true;
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setError('');

    if (!validatePayment()) {
      return;
    }

    setProcessing(true);

    try {
      // Simular procesamiento de pago (en producción, aquí se integraría con Stripe, PayPal, etc.)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Aquí iría la integración real con la pasarela de pagos
      // Por ahora, simulamos un pago exitoso
      const paymentResult = {
        success: true,
        transactionId: `TXN-${Date.now()}`,
        amount: registrationFee,
        businessId: businessId
      };

      // En producción, aquí se guardaría la información del pago en la base de datos
      console.log('Pago procesado:', paymentResult);

      // Redirigir a página de éxito
      navigate(`/payment-success?businessId=${businessId}&transactionId=${paymentResult.transactionId}`);
    } catch (err) {
      setError('Error al procesar el pago. Por favor, intenta nuevamente.');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  if (!business) {
    return (
      <div className="container-fluid py-5">
        <div className="container text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="sr-only">Cargando...</span>
          </div>
          <p className="mt-3">Cargando información...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="bg-white shadow rounded p-5">
              <h2 className="mb-4">Pasarela de Pagos</h2>
              <p className="text-muted mb-4">
                Completa el pago para registrar tu negocio en QueParche
              </p>

              {error && (
                <div className="alert alert-danger" role="alert">
                  <i className="fa fa-exclamation-circle mr-2"></i>
                  {error}
                </div>
              )}

              {/* Resumen del negocio */}
              <div className="card mb-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                <div className="card-body">
                  <h5 className="card-title">Resumen del Negocio</h5>
                  <p className="mb-1"><strong>Nombre:</strong> {business.nombre}</p>
                  <p className="mb-1"><strong>Tipo:</strong> {business.tipo}</p>
                  <p className="mb-0"><strong>Dirección:</strong> {business.address || 'No especificada'}</p>
                </div>
              </div>

              {/* Resumen del pago */}
              <div className="card mb-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                <div className="card-body">
                  <h5 className="card-title">Resumen del Pago</h5>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Registro de negocio:</span>
                    <strong>${registrationFee.toLocaleString('es-CO')} COP</strong>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between">
                    <strong>Total a pagar:</strong>
                    <strong className="text-primary">${registrationFee.toLocaleString('es-CO')} COP</strong>
                  </div>
                </div>
              </div>

              {/* Formulario de pago */}
              <form onSubmit={handlePayment}>
                <div className="form-group mb-3">
                  <label>Método de Pago</label>
                  <div className="btn-group btn-group-toggle w-100" data-toggle="buttons">
                    <label className={`btn ${paymentMethod === 'card' ? 'btn-primary' : 'btn-outline-primary'}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="card"
                        checked={paymentMethod === 'card'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <i className="fa fa-credit-card mr-2"></i>Tarjeta de Crédito/Débito
                    </label>
                    <label className={`btn ${paymentMethod === 'pse' ? 'btn-primary' : 'btn-outline-primary'}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="pse"
                        checked={paymentMethod === 'pse'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <i className="fa fa-university mr-2"></i>PSE
                    </label>
                  </div>
                </div>

                {paymentMethod === 'card' && (
                  <>
                    <div className="form-group mb-3">
                      <label htmlFor="cardNumber">Número de Tarjeta *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="cardNumber"
                        name="cardNumber"
                        value={paymentData.cardNumber}
                        onChange={handlePaymentDataChange}
                        placeholder="1234 5678 9012 3456"
                        maxLength="19"
                        required
                      />
                    </div>

                    <div className="form-group mb-3">
                      <label htmlFor="cardName">Nombre en la Tarjeta *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="cardName"
                        name="cardName"
                        value={paymentData.cardName}
                        onChange={handlePaymentDataChange}
                        placeholder="JUAN PEREZ"
                        required
                      />
                    </div>

                    <div className="row">
                      <div className="col-md-6">
                        <div className="form-group mb-3">
                          <label htmlFor="expiryDate">Fecha de Expiración *</label>
                          <input
                            type="text"
                            className="form-control"
                            id="expiryDate"
                            name="expiryDate"
                            value={paymentData.expiryDate}
                            onChange={handlePaymentDataChange}
                            placeholder="MM/YY"
                            maxLength="5"
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group mb-3">
                          <label htmlFor="cvv">CVV *</label>
                          <input
                            type="text"
                            className="form-control"
                            id="cvv"
                            name="cvv"
                            value={paymentData.cvv}
                            onChange={handlePaymentDataChange}
                            placeholder="123"
                            maxLength="4"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {paymentMethod === 'pse' && (
                  <div className="alert alert-info">
                    <i className="fa fa-info-circle mr-2"></i>
                    Serás redirigido a la plataforma PSE para completar el pago de forma segura.
                  </div>
                )}

                <div className="form-group mb-3">
                  <label htmlFor="email">Email para el recibo *</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={paymentData.email}
                    onChange={handlePaymentDataChange}
                    required
                  />
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate('/my-businesses')}
                    disabled={processing}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary flex-fill"
                    disabled={processing}
                  >
                    {processing ? (
                      <>
                        <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                        Procesando pago...
                      </>
                    ) : (
                      <>
                        <i className="fa fa-lock mr-2"></i>
                        Pagar ${registrationFee.toLocaleString('es-CO')} COP
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 text-center">
                  <small className="text-muted">
                    <i className="fa fa-shield-alt mr-1"></i>
                    Tu pago está protegido con encriptación SSL
                  </small>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;

