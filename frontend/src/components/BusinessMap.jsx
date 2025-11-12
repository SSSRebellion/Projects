import { useState, useEffect } from 'react';
import { businessService } from '../services/api';

const BusinessMap = () => {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    loadBusinessesForMap();
  }, []);

  const loadBusinessesForMap = async () => {
    try {
      setLoading(true);
      // Si el endpoint /map requiere parámetros, usar getAll como fallback
      try {
        const response = await businessService.getForMap({});
        const businessesData = response.data.businesses || response.data || [];
        setBusinesses(businessesData);
      } catch (mapError) {
        // Fallback: usar getAll si el endpoint de mapa falla
        const response = await businessService.getAll({});
        const businessesData = response.data.businesses || response.data || [];
        setBusinesses(businessesData);
      }
      setError('');
    } catch (err) {
      console.error('Error al cargar negocios para mapa:', err);
      setError('Error al cargar negocios para el mapa');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (businesses && businesses.length > 0 && !selectedBusiness) {
      setSelectedBusiness(businesses[0]);
    }
  }, [businesses]);

  // Coordenadas por defecto: Medellín
  const defaultLat = 6.2476;
  const defaultLng = -75.5658;
  const defaultZoom = 13;

  // Generar URL de Google Maps estático (sin API key requerida para versión básica)
  const getStaticMapUrl = () => {
    if (businesses.length === 0) {
      return `https://maps.googleapis.com/maps/api/staticmap?center=${defaultLat},${defaultLng}&zoom=${defaultZoom}&size=800x600&maptype=roadmap`;
    }

    // Crear marcadores para cada negocio
    const markers = businesses
      .filter(b => b.lat && b.lng)
      .map((b, index) => {
        const label = String.fromCharCode(65 + (index % 26)); // A, B, C, etc.
        return `markers=color:red|label:${label}|${b.lat},${b.lng}`;
      })
      .join('&');

    const centerLat = businesses[0]?.lat || defaultLat;
    const centerLng = businesses[0]?.lng || defaultLng;

    return `https://maps.googleapis.com/maps/api/staticmap?center=${centerLat},${centerLng}&zoom=${defaultZoom}&size=800x600&maptype=roadmap&${markers}`;
  };

  const handleBusinessClick = (business) => {
    setSelectedBusiness(business);
  };

  if (loading) {
    return (
      <div className="container-fluid py-5">
        <div className="container text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="sr-only">Cargando mapa...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="text-center mb-4">
          <h6 className="text-primary text-uppercase" style={{ letterSpacing: '5px' }}>Mapa</h6>
          <h1>Negocios en el Mapa</h1>
        </div>

        {error && (
          <div className="alert alert-warning" role="alert">
            {error}
            <p className="mb-0 mt-2">
              <small>
                Nota: Para una experiencia completa con mapa interactivo, se requiere integrar Google Maps API o Mapbox.
                Por ahora se muestra una vista estática.
              </small>
            </p>
          </div>
        )}

        <div className="row">
          <div className="col-lg-8 mb-4">
            <div className="bg-white shadow rounded p-3">
              <div className="position-relative" style={{ height: '600px', overflow: 'hidden', background: '#1f1f1f', backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '16px 16px' }}>
                {businesses.length > 0 ? (
                  <>
                    <img
                      src={getStaticMapUrl()}
                      alt="Mapa de negocios"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        cursor: 'pointer'
                      }}
                      onLoad={() => { setMapReady(true); setMapError(false); }}
                      onError={() => { setMapReady(false); setMapError(true); }}
                      onClick={() => {
                        // Abrir Google Maps en nueva ventana
                        const url = `https://www.google.com/maps?q=${defaultLat},${defaultLng}`;
                        window.open(url, '_blank');
                      }}
                    />
                    {/* Loading overlay */}
                    {!mapReady && !mapError && (
                      <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center" style={{ top: 0, left: 0, background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)', backgroundSize: '400% 100%', animation: 'shimmer 1.6s infinite' }}>
                        <div className="text-center text-light">
                          <i className="fa fa-map fa-2x mb-2" aria-hidden="true"></i>
                          <div>Cargando mapa...</div>
                        </div>
                      </div>
                    )}
                    {/* Fallback si falla el mapa */}
                    {mapError && (
                      <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center" style={{ top: 0, left: 0, background: '#2b2b2b' }}>
                        <div className="text-center text-light px-3">
                          <i className="fa fa-exclamation-triangle mb-2" aria-hidden="true"></i>
                          <h6 className="mb-2">No se pudo cargar el mapa</h6>
                          <p className="mb-3" style={{ opacity: 0.85 }}>Puedes abrir la ubicación en Google Maps o navegar la lista de negocios.</p>
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => {
                              const url = `https://www.google.com/maps?q=${defaultLat},${defaultLng}`;
                              window.open(url, '_blank');
                            }}
                          >
                            Abrir en Google Maps
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="position-absolute top-0 end-0 m-2">
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          const url = `https://www.google.com/maps?q=${defaultLat},${defaultLng}`;
                          window.open(url, '_blank');
                        }}
                      >
                        <i className="fa fa-external-link-alt mr-1"></i>
                        Abrir en Google Maps
                      </button>
                    </div>
                    {/* Overlay con conteo y miniaturas (siempre visible cuando hay datos) */}
                    <div className="position-absolute" style={{ left: 12, bottom: 12, right: 12 }}>
                      <div className="d-flex align-items-center" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)', borderRadius: 10, padding: '10px 12px' }}>
                        <span className="badge badge-success mr-2" style={{ fontSize: 12 }}>{businesses.length} negocios</span>
                        <div className="d-flex" style={{ overflowX: 'auto' }}>
                          {businesses.slice(0, 12).map((b) => (
                            <div key={b.id} className="mr-2" title={b.nombre} onClick={() => setSelectedBusiness(b)} onMouseEnter={() => setSelectedBusiness(b)} style={{ cursor: 'pointer' }}>
                              {b.imagen ? (
                                <img src={b.imagen} alt={b.nombre} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 6, border: '1px solid rgba(255,255,255,0.3)' }} />
                              ) : (
                                <div style={{ width: 36, height: 36, borderRadius: 6, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ddd' }}>
                                  <i className="fa fa-store"></i>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Tarjeta flotante de negocio seleccionado (o hint) */}
                    <div className="position-absolute" style={{ left: 12, top: 12, maxWidth: 360 }}>
                      <div className="d-flex align-items-stretch shadow" style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', borderRadius: 10, overflow: 'hidden' }}>
                        {selectedBusiness?.imagen ? (
                          <img src={selectedBusiness.imagen} alt={selectedBusiness.nombre} style={{ width: 96, height: 96, objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: 96, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', background: 'rgba(255,255,255,0.08)' }}>
                            <i className="fa fa-store fa-lg"></i>
                          </div>
                        )}
                        <div className="p-2 text-light" style={{ minWidth: 200 }}>
                          {selectedBusiness ? (
                            <>
                              <div className="d-flex align-items-center mb-1">
                                <i className="fa fa-map-marker-alt mr-2 text-success" aria-hidden="true"></i>
                                <strong>{selectedBusiness.nombre}</strong>
                              </div>
                              <small className="d-block text-muted">{selectedBusiness.tipo || 'Negocio'}</small>
                              {selectedBusiness.address && (
                                <small className="d-block" style={{ opacity: 0.85 }}>{selectedBusiness.address}</small>
                              )}
                              <div className="mt-2">
                                <button
                                  className="btn btn-sm btn-outline-light"
                                  onClick={() => {
                                    window.location.href = `/business-detail.html?id=${selectedBusiness.id}`;
                                  }}
                                >
                                  Ver detalle
                                </button>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="d-flex align-items-center mb-1">
                                <i className="fa fa-info-circle mr-2 text-success" aria-hidden="true"></i>
                                <strong>Explora los negocios</strong>
                              </div>
                              <small className="d-block" style={{ opacity: 0.9 }}>Selecciona un negocio en la lista para ver más información aquí.</small>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100">
                    <div className="text-center">
                      <i className="fa fa-map fa-4x text-muted mb-3"></i>
                      <p className="text-muted">No hay negocios para mostrar en el mapa</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="bg-white shadow rounded p-4">
              <h5 className="mb-3">Lista de Negocios</h5>
              {businesses.length === 0 ? (
                <p className="text-muted">No hay negocios disponibles</p>
              ) : (
                <div className="list-group" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                  {businesses.map((business, index) => {
                    const label = String.fromCharCode(65 + (index % 26));
                    return (
                      <div
                        key={business.id}
                        className={`list-group-item list-group-item-action ${
                          selectedBusiness?.id === business.id ? 'active' : ''
                        }`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleBusinessClick(business)}
                        onMouseEnter={() => setSelectedBusiness(business)}
                        onFocus={() => setSelectedBusiness(business)}
                      >
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <div className="d-flex align-items-center mb-1">
                              <span className="badge badge-primary mr-2">{label}</span>
                              <strong>{business.nombre}</strong>
                            </div>
                            <small className="text-muted d-block">{business.tipo}</small>
                            {business.address && (
                              <small className="text-muted d-block">
                                <i className="fa fa-map-marker-alt mr-1"></i>
                                {business.address}
                              </small>
                            )}
                            {business.promedio_rating > 0 && (
                              <small className="d-block mt-1">
                                {'★'.repeat(Math.round(business.promedio_rating))}
                                {'☆'.repeat(5 - Math.round(business.promedio_rating))}
                                <span className="ml-1">{business.promedio_rating.toFixed(1)}</span>
                              </small>
                            )}
                          </div>
                          {business.imagen ? (
                            <img
                              src={business.imagen}
                              alt={business.nombre}
                              style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, marginLeft: 12 }}
                              loading="lazy"
                              onClick={(e) => e.stopPropagation()}
                            />
                          ) : (
                            <div
                              style={{ width: 64, height: 64, marginLeft: 12, borderRadius: 8, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <i className="fa fa-store text-muted"></i>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {selectedBusiness && (
              <div className="bg-white shadow rounded p-4 mt-4">
                <h5>Detalles</h5>
                {selectedBusiness.imagen ? (
                  <img
                    className="img-fluid mb-3"
                    src={selectedBusiness.imagen}
                    alt={selectedBusiness.nombre}
                    style={{ maxHeight: '180px', width: '100%', objectFit: 'cover', borderRadius: '8px' }}
                  />
                ) : null}
                <h6>{selectedBusiness.nombre}</h6>
                <p className="text-muted">{selectedBusiness.descripcion}</p>
                {selectedBusiness.horario && (
                  <p>
                    <i className="fa fa-clock mr-2"></i>
                    {selectedBusiness.horario}
                  </p>
                )}
                {selectedBusiness.lat && selectedBusiness.lng && (
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      const url = `https://www.google.com/maps?q=${selectedBusiness.lat},${selectedBusiness.lng}`;
                      window.open(url, '_blank');
                    }}
                  >
                    <i className="fa fa-directions mr-1"></i>
                    Cómo llegar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessMap;

