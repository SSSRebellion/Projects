import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { businessService, reviewService, contactService, adminService, uploadService } from '../services/api';

const AdminPanel = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('businesses');
  const [messageFilters, setMessageFilters] = useState({
    leido: '',
    tipo: ''
  });
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userFilters, setUserFilters] = useState({ search: '', role: '' });
  const [reportFilters, setReportFilters] = useState({ startDate: '', endDate: '', tipo: '', destacado: '' });
  const [reportLoading, setReportLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [selectedBusinessIds, setSelectedBusinessIds] = useState(new Set());
  const [businessFilters, setBusinessFilters] = useState({ search: '', tipos: new Set(), destacado: '' });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    loadBusinesses();
    if (activeTab === 'reviews') {
      loadReviews();
    }
    if (activeTab === 'messages') {
      loadContactMessages();
    }
    if (activeTab === 'users') {
      loadUsers();
    }
    if (activeTab === 'reports' && !reportData) {
      fetchReport();
    }
  }, [user, isAuthenticated, navigate, activeTab]);

  const loadBusinesses = async () => {
    try {
      setLoading(true);
      const response = await businessService.getAll({});
      const businessesData = response.data.businesses || response.data || [];
      setBusinesses(businessesData);
      setSelectedBusinessIds(new Set());
      setError('');
    } catch (err) {
      console.error('Error al cargar datos:', err);
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async () => {
    try {
      setReportLoading(true);
      const params = { ...reportFilters };
      Object.keys(params).forEach(k => { if (params[k] === '') delete params[k]; });
      const res = await adminService.getInteractionsReport(params);
      setReportData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al generar reporte');
    } finally {
      setReportLoading(false);
    }
  };

  const downloadExcel = async () => {
    try {
      const params = { ...reportFilters, format: 'xlsx' };
      Object.keys(params).forEach(k => { if (params[k] === '') delete params[k]; });
      const res = await adminService.downloadInteractionsXLSX(params);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'interactions_report.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al descargar Excel');
    }
  };

  const handleResetPassword = async (id) => {
    if (!window.confirm('¿Resetear la contraseña de este usuario? Se generará una contraseña temporal.')) return;
    try {
      const res = await adminService.resetPassword(id);
      const temp = res.data?.tempPassword;
      if (temp) {
        window.prompt('Contraseña temporal generada. Cópiala y compártela de forma segura:', temp);
      } else {
        alert('Contraseña reseteada');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al resetear contraseña');
    }
  };

  const loadUsers = async () => {
    try {
      setUsersLoading(true);
      const res = await adminService.getUsers({ ...userFilters });
      const list = res.data.users || [];
      setUsers(list);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar usuarios');
    } finally {
      setUsersLoading(false);
    }
  };

  const handleChangeUserRole = async (id, role) => {
    try {
      await adminService.updateUserRole(id, role);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al actualizar rol');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('¿Eliminar este usuario?')) return;
    try {
      await adminService.deleteUser(id);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar usuario');
    }
  };

  const handleToggleFeatured = async (id, currentStatus) => {
    try {
      await businessService.toggleFeatured(id, !currentStatus);
      loadBusinesses();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al actualizar el negocio');
    }
  };

  const loadReviews = async () => {
    try {
      setReviewsLoading(true);
      // Cargar reseñas de todos los negocios
      const businessesResponse = await businessService.getAll({});
      const businessesData = businessesResponse.data.businesses || businessesResponse.data || [];
      
      // Cargar reseñas de cada negocio
      const allReviews = [];
      for (const business of businessesData) {
        try {
          const reviewsResponse = await reviewService.getByBusiness(business.id);
          const businessReviews = reviewsResponse.data.reviews || [];
          allReviews.push(...businessReviews.map(r => ({ ...r, businessName: business.nombre })));
        } catch (err) {
          console.error(`Error al cargar reseñas del negocio ${business.id}:`, err);
        }
      }
      
      // Ordenar por fecha más reciente
      allReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setReviews(allReviews);
    } catch (err) {
      console.error('Error al cargar reseñas:', err);
      setError('Error al cargar reseñas');
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta reseña?')) {
      return;
    }

    try {
      await reviewService.delete(reviewId);
      loadReviews();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar la reseña');
    }
  };

  const loadContactMessages = async () => {
    try {
      setMessagesLoading(true);
      const params = {};
      if (messageFilters.leido !== '') {
        params.leido = messageFilters.leido;
      }
      if (messageFilters.tipo !== '') {
        params.tipo = messageFilters.tipo;
      }
      
      const response = await contactService.getAll(params);
      const messages = response.data.messages || [];
      setContactMessages(messages);
      setError('');
    } catch (err) {
      console.error('Error al cargar mensajes de contacto:', err);
      setError('Error al cargar mensajes de contacto');
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      await contactService.markAsRead(messageId);
      loadContactMessages();
      if (selectedMessage && selectedMessage.id === messageId) {
        setSelectedMessage({ ...selectedMessage, leido: true });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al marcar mensaje como leído');
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este mensaje?')) {
      return;
    }

    try {
      await contactService.delete(messageId);
      loadContactMessages();
      if (selectedMessage && selectedMessage.id === messageId) {
        setSelectedMessage(null);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar el mensaje');
    }
  };

  const handleViewMessage = async (messageId) => {
    try {
      const response = await contactService.getById(messageId);
      setSelectedMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar el mensaje');
    }
  };

  useEffect(() => {
    if (activeTab === 'messages') {
      loadContactMessages();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messageFilters, activeTab]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <h2 className="mb-4">Panel de Administración</h2>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {activeTab === 'reports' && (
          <div>
            <h4 className="mb-3">Reportes de Interacción</h4>
            <div className="row mb-3">
              <div className="col-md-3">
                <label>Desde</label>
                <input type="date" className="form-control" value={reportFilters.startDate} onChange={(e)=>setReportFilters({ ...reportFilters, startDate: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label>Hasta</label>
                <input type="date" className="form-control" value={reportFilters.endDate} onChange={(e)=>setReportFilters({ ...reportFilters, endDate: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label>Tipo</label>
                <select className="form-control" value={reportFilters.tipo} onChange={(e)=>setReportFilters({ ...reportFilters, tipo: e.target.value })}>
                  <option value="">Todos</option>
                  <option value="Restaurante">Restaurante</option>
                  <option value="Cafetería">Cafetería</option>
                  <option value="Heladería">Heladería</option>
                  <option value="Panadería">Panadería</option>
                </select>
              </div>
              <div className="col-md-3">
                <label>Destacado</label>
                <select className="form-control" value={reportFilters.destacado} onChange={(e)=>setReportFilters({ ...reportFilters, destacado: e.target.value })}>
                  <option value="">Todos</option>
                  <option value="true">Solo destacados</option>
                  <option value="false">No destacados</option>
                </select>
              </div>
            </div>
            <div className="d-flex gap-2 mb-3">
              <button className="btn btn-primary" onClick={fetchReport} disabled={reportLoading}>
                {reportLoading ? 'Generando...' : 'Generar reporte'}
              </button>
              <button className="btn btn-outline-success" onClick={downloadExcel} disabled={reportLoading}>
                Exportar Excel
              </button>
              <button className="btn btn-secondary ml-auto" onClick={()=>{ setReportFilters({ startDate:'', endDate:'', tipo:'', destacado:'' }); setReportData(null); }}>Limpiar</button>
            </div>

            {reportLoading && (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="sr-only">Cargando...</span>
                </div>
              </div>
            )}

            {!reportLoading && reportData && (
              <div className="row">
                <div className="col-md-4">
                  <div className="card mb-3">
                    <div className="card-body">
                      <h5 className="card-title">Resumen</h5>
                      <ul className="mb-0">
                        <li><strong>Negocios:</strong> {reportData.summary?.totalBusinesses || 0}</li>
                        <li><strong>Destacados:</strong> {reportData.summary?.totalHighlighted || 0}</li>
                        <li><strong>Reseñas:</strong> {reportData.summary?.totalReviews || 0}</li>
                        <li><strong>Promedio Rating:</strong> {reportData.summary?.avgRating ?? 0}</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card mb-3">
                    <div className="card-body">
                      <h5 className="card-title">Distribución de Ratings</h5>
                      <ul className="mb-0">
                        {reportData.distribution && Object.entries(reportData.distribution).map(([k,v]) => (
                          <li key={k}>{k} ★: {v}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card mb-3">
                    <div className="card-body">
                      <h5 className="card-title">Top Negocios por Reseñas</h5>
                      <ul className="mb-0">
                        {reportData.topBusinesses && reportData.topBusinesses.map((b) => (
                          <li key={b.id}>{b.nombre} — {b.reviews} reseñas</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <ul className="nav nav-tabs mb-4">
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'businesses' ? 'active' : ''}`}
              onClick={() => setActiveTab('businesses')}
            >
              Gestión de Negocios
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Moderación de Reseñas
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'messages' ? 'active' : ''}`}
              onClick={() => setActiveTab('messages')}
            >
              Mensajes de Contacto
              {contactMessages.filter(m => !m.leido).length > 0 && (
                <span className="badge badge-danger ml-2">
                  {contactMessages.filter(m => !m.leido).length}
                </span>
              )}
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              Gestión de Usuarios
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'reports' ? 'active' : ''}`}
              onClick={() => setActiveTab('reports')}
            >
              Reportes
            </button>
          </li>
        </ul>

        {/* Tab Content */}
        {activeTab === 'businesses' && (
          <div>
            <h4 className="mb-3">Negocios Registrados</h4>
            {/* Filtros rápidos */}
            <div className="row mb-3">
              <div className="col-md-4">
                <label htmlFor="bizSearch">Buscar</label>
                <input
                  id="bizSearch"
                  className="form-control"
                  placeholder="Nombre o dirección"
                  value={businessFilters.search}
                  onChange={(e) => setBusinessFilters({ ...businessFilters, search: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label>Tipo</label>
                <div className="d-flex flex-wrap gap-2">
                  {['Restaurante','Cafetería','Heladería','Panadería'].map(t => (
                    <div className="form-check mr-3" key={t}>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`tipo-${t}`}
                        checked={businessFilters.tipos.has(t)}
                        onChange={(e) => {
                          const next = new Set(businessFilters.tipos);
                          if (e.target.checked) next.add(t); else next.delete(t);
                          setBusinessFilters({ ...businessFilters, tipos: next });
                        }}
                      />
                      <label className="form-check-label" htmlFor={`tipo-${t}`}>{t}</label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-md-2">
                <label>Destacado</label>
                <select
                  className="form-control"
                  value={businessFilters.destacado}
                  onChange={(e) => setBusinessFilters({ ...businessFilters, destacado: e.target.value })}
                >
                  <option value="">Todos</option>
                  <option value="true">Solo destacados</option>
                  <option value="false">No destacados</option>
                </select>
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <button
                  className="btn btn-secondary w-100"
                  onClick={() => setBusinessFilters({ search: '', tipos: new Set(), destacado: '' })}
                >
                  Limpiar filtros
                </button>
              </div>
            </div>

            {/* Acciones masivas */}
            {selectedBusinessIds.size > 0 && (
              <div className="alert alert-info d-flex justify-content-between align-items-center">
                <div>
                  {selectedBusinessIds.size} seleccionados
                </div>
                <div className="btn-group">
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={async () => {
                      if (!window.confirm(`¿Eliminar ${selectedBusinessIds.size} negocio(s)? Esta acción no se puede deshacer.`)) return;
                      try {
                        const ids = Array.from(selectedBusinessIds);
                        await Promise.allSettled(ids.map(id => businessService.delete(id)));
                        await loadBusinesses();
                      } catch (err) {
                        setError('Error al eliminar negocios seleccionados');
                      }
                    }}
                  >
                    <i className="fa fa-trash mr-1"></i>Eliminar seleccionados
                  </button>
                </div>
              </div>
            )}
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="sr-only">Cargando...</span>
                </div>
              </div>
            ) : businesses.length === 0 ? (
              <p className="text-muted">No hay negocios registrados</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          aria-label="Seleccionar todos"
                          checked={
                            (() => {
                              const filtered = businesses.filter((b) => {
                                const okSearch = businessFilters.search.trim() === '' || (b.nombre || '').toLowerCase().includes(businessFilters.search.toLowerCase());
                                const okTipo = businessFilters.tipos.size === 0 || businessFilters.tipos.has(b.tipo);
                                const okDest = businessFilters.destacado === '' || String(!!b.destacado) === businessFilters.destacado;
                                return okSearch && okTipo && okDest;
                              });
                              return filtered.length > 0 && filtered.every(b => selectedBusinessIds.has(b.id));
                            })()
                          }
                          onChange={(e) => {
                            const filtered = businesses.filter((b) => {
                              const okSearch = businessFilters.search.trim() === '' || (b.nombre || '').toLowerCase().includes(businessFilters.search.toLowerCase());
                              const okTipo = businessFilters.tipos.size === 0 || businessFilters.tipos.has(b.tipo);
                              const okDest = businessFilters.destacado === '' || String(!!b.destacado) === businessFilters.destacado;
                              return okSearch && okTipo && okDest;
                            });
                            const next = new Set(selectedBusinessIds);
                            if (e.target.checked) {
                              filtered.forEach(b => next.add(b.id));
                            } else {
                              filtered.forEach(b => next.delete(b.id));
                            }
                            setSelectedBusinessIds(next);
                          }}
                        />
                      </th>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Tipo</th>
                      <th>Emprendedor</th>
                      <th>Calificación</th>
                      <th>Destacado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {businesses
                      .filter((b) => {
                        const okSearch = businessFilters.search.trim() === '' || (b.nombre || '').toLowerCase().includes(businessFilters.search.toLowerCase());
                        const okTipo = businessFilters.tipos.size === 0 || businessFilters.tipos.has(b.tipo);
                        const okDest = businessFilters.destacado === '' || String(!!b.destacado) === businessFilters.destacado;
                        return okSearch && okTipo && okDest;
                      })
                      .map((business) => (
                      <tr key={business.id}>
                        <td>
                          <input
                            type="checkbox"
                            aria-label={`Seleccionar negocio ${business.id}`}
                            checked={selectedBusinessIds.has(business.id)}
                            onChange={(e) => {
                              const next = new Set(selectedBusinessIds);
                              if (e.target.checked) next.add(business.id); else next.delete(business.id);
                              setSelectedBusinessIds(next);
                            }}
                          />
                        </td>
                        <td>{business.id}</td>
                        <td>{business.nombre}</td>
                        <td>{business.tipo}</td>
                        <td>{business.User?.nombre || business.User?.email || 'N/A'}</td>
                        <td>
                          {business.promedio_rating > 0 ? (
                            <>
                              {'★'.repeat(Math.round(business.promedio_rating))}
                              {'☆'.repeat(5 - Math.round(business.promedio_rating))}
                              <span className="ml-1">{business.promedio_rating.toFixed(1)}</span>
                            </>
                          ) : (
                            <span className="text-muted">Sin calificaciones</span>
                          )}
                        </td>
                        <td>
                          <button
                            className={`btn btn-sm ${
                              business.destacado ? 'btn-warning' : 'btn-outline-secondary'
                            }`}
                            onClick={() => handleToggleFeatured(business.id, business.destacado)}
                          >
                            {business.destacado ? (
                              <>
                                <i className="fa fa-star mr-1"></i>Destacado
                              </>
                            ) : (
                              <>
                                <i className="fa fa-star-o mr-1"></i>No destacado
                              </>
                            )}
                          </button>
                        </td>
                        <td>
                          <div className="btn-group" role="group">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => navigate(`/businesses/${business.id}`)}
                            >
                              Ver
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={async () => {
                                if (window.confirm('¿Eliminar este negocio?')) {
                                  try {
                                    await businessService.delete(business.id);
                                    loadBusinesses();
                                  } catch (err) {
                                    setError('Error al eliminar el negocio');
                                  }
                                }
                              }}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div>
            <h4 className="mb-3">Moderación de Reseñas</h4>
            {reviewsLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="sr-only">Cargando...</span>
                </div>
              </div>
            ) : reviews.length === 0 ? (
              <p className="text-muted">No hay reseñas para moderar</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Usuario</th>
                      <th>Negocio</th>
                      <th>Calificación</th>
                      <th>Comentario</th>
                      <th>Fecha</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map((review) => (
                      <tr key={review.id}>
                        <td>{review.id}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            {review.User?.avatar ? (
                              <img
                                src={uploadService.getImageUrl(review.User.avatar)}
                                alt={review.User?.nombre || 'Usuario'}
                                style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', marginRight: 8 }}
                              />
                            ) : (
                              <i className="fa fa-user-circle mr-2" aria-hidden="true" style={{ fontSize: 24, marginRight: 8 }}></i>
                            )}
                            <span>{review.User?.nombre || review.User?.email || 'Usuario'}</span>
                          </div>
                        </td>
                        <td>{review.businessName || 'N/A'}</td>
                        <td>
                          {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                          <span className="ml-1">({review.rating})</span>
                        </td>
                        <td>
                          {review.comentario ? (
                            <div style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {review.comentario}
                            </div>
                          ) : (
                            <span className="text-muted">Sin comentario</span>
                          )}
                        </td>
                        <td>{new Date(review.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="btn-group" role="group">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => navigate(`/businesses/${review.businessId}`)}
                            >
                              Ver Negocio
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDeleteReview(review.id)}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'messages' && (
          <div>
            <h4 className="mb-3">Mensajes de Contacto</h4>
            
            {/* Filtros */}
            <div className="row mb-3">
              <div className="col-md-4">
                <label htmlFor="filterLeido">Filtrar por estado:</label>
                <select
                  id="filterLeido"
                  className="form-control"
                  value={messageFilters.leido}
                  onChange={(e) => setMessageFilters({ ...messageFilters, leido: e.target.value })}
                >
                  <option value="">Todos</option>
                  <option value="false">No leídos</option>
                  <option value="true">Leídos</option>
                </select>
              </div>
              <div className="col-md-4">
                <label htmlFor="filterTipo">Filtrar por tipo:</label>
                <select
                  id="filterTipo"
                  className="form-control"
                  value={messageFilters.tipo}
                  onChange={(e) => setMessageFilters({ ...messageFilters, tipo: e.target.value })}
                >
                  <option value="">Todos</option>
                  <option value="sugerencia">Sugerencia</option>
                  <option value="problema">Problema</option>
                  <option value="pregunta">Pregunta</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <div className="col-md-4 d-flex align-items-end">
                <button
                  className="btn btn-secondary w-100"
                  onClick={() => {
                    setMessageFilters({ leido: '', tipo: '' });
                    setSelectedMessage(null);
                  }}
                >
                  Limpiar Filtros
                </button>
              </div>
            </div>

            {messagesLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="sr-only">Cargando...</span>
                </div>
              </div>
            ) : contactMessages.length === 0 ? (
              <p className="text-muted">No hay mensajes de contacto</p>
            ) : (
              <div className="row">
                <div className={`col-md-${selectedMessage ? '6' : '12'}`}>
                  <div className="table-responsive">
                    <table className="table table-striped table-hover">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Nombre</th>
                          <th>Email</th>
                          <th>Tipo</th>
                          <th>Asunto</th>
                          <th>Fecha</th>
                          <th>Estado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contactMessages.map((message) => (
                          <tr
                            key={message.id}
                            className={!message.leido ? 'table-warning' : ''}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleViewMessage(message.id)}
                          >
                            <td>{message.id}</td>
                            <td>{message.nombre}</td>
                            <td>{message.email}</td>
                            <td>
                              <span className={`badge ${
                                message.tipo === 'problema' ? 'badge-danger' :
                                message.tipo === 'sugerencia' ? 'badge-info' :
                                message.tipo === 'pregunta' ? 'badge-warning' :
                                'badge-secondary'
                              }`}>
                                {message.tipo === 'sugerencia' ? '💡 Sugerencia' :
                                 message.tipo === 'problema' ? '🐛 Problema' :
                                 message.tipo === 'pregunta' ? '❓ Pregunta' :
                                 '📝 Otro'}
                              </span>
                            </td>
                            <td>
                              <div style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {message.asunto}
                              </div>
                            </td>
                            <td>{new Date(message.createdAt).toLocaleDateString()}</td>
                            <td>
                              {message.leido ? (
                                <span className="badge badge-success">Leído</span>
                              ) : (
                                <span className="badge badge-warning">No leído</span>
                              )}
                            </td>
                            <td onClick={(e) => e.stopPropagation()}>
                              <div className="btn-group" role="group">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleViewMessage(message.id)}
                                  title="Ver detalles"
                                >
                                  <i className="fa fa-eye"></i>
                                </button>
                                {!message.leido && (
                                  <button
                                    className="btn btn-sm btn-outline-success"
                                    onClick={() => handleMarkAsRead(message.id)}
                                    title="Marcar como leído"
                                  >
                                    <i className="fa fa-check"></i>
                                  </button>
                                )}
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => handleDeleteMessage(message.id)}
                                  title="Eliminar"
                                >
                                  <i className="fa fa-trash"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Panel de detalles del mensaje */}
                {selectedMessage && (
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">Detalles del Mensaje</h5>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => setSelectedMessage(null)}
                        >
                          <i className="fa fa-times"></i>
                        </button>
                      </div>
                      <div className="card-body">
                        <div className="mb-3">
                          <strong>ID:</strong> {selectedMessage.id}
                        </div>
                        <div className="mb-3">
                          <strong>Nombre:</strong> {selectedMessage.nombre}
                        </div>
                        <div className="mb-3">
                          <strong>Email:</strong>{' '}
                          <a href={`mailto:${selectedMessage.email}`}>{selectedMessage.email}</a>
                        </div>
                        <div className="mb-3">
                          <strong>Tipo:</strong>{' '}
                          <span className={`badge ${
                            selectedMessage.tipo === 'problema' ? 'badge-danger' :
                            selectedMessage.tipo === 'sugerencia' ? 'badge-info' :
                            selectedMessage.tipo === 'pregunta' ? 'badge-warning' :
                            'badge-secondary'
                          }`}>
                            {selectedMessage.tipo === 'sugerencia' ? '💡 Sugerencia' :
                             selectedMessage.tipo === 'problema' ? '🐛 Problema' :
                             selectedMessage.tipo === 'pregunta' ? '❓ Pregunta' :
                             '📝 Otro'}
                          </span>
                        </div>
                        <div className="mb-3">
                          <strong>Asunto:</strong> {selectedMessage.asunto}
                        </div>
                        <div className="mb-3">
                          <strong>Mensaje:</strong>
                          <div className="border rounded p-3 mt-2" style={{ minHeight: '150px', whiteSpace: 'pre-wrap' }}>
                            {selectedMessage.mensaje}
                          </div>
                        </div>
                        <div className="mb-3">
                          <strong>Fecha:</strong> {new Date(selectedMessage.createdAt).toLocaleString()}
                        </div>
                        {selectedMessage.User && (
                          <div className="mb-3">
                            <strong>Usuario registrado:</strong> {selectedMessage.User.nombre || selectedMessage.User.email}
                          </div>
                        )}
                        <div className="mb-3">
                          <strong>Estado:</strong>{' '}
                          {selectedMessage.leido ? (
                            <span className="badge badge-success">Leído</span>
                          ) : (
                            <span className="badge badge-warning">No leído</span>
                          )}
                        </div>
                        <div className="d-flex gap-2">
                          {!selectedMessage.leido && (
                            <button
                              className="btn btn-success"
                              onClick={() => handleMarkAsRead(selectedMessage.id)}
                            >
                              <i className="fa fa-check mr-2"></i>Marcar como Leído
                            </button>
                          )}
                          <button
                            className="btn btn-danger"
                            onClick={() => handleDeleteMessage(selectedMessage.id)}
                          >
                            <i className="fa fa-trash mr-2"></i>Eliminar
                          </button>
                          <a
                            href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.asunto}`}
                            className="btn btn-primary"
                          >
                            <i className="fa fa-reply mr-2"></i>Responder
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h4 className="mb-3">Gestión de Usuarios</h4>
            {/* Filtros */}
            <div className="row mb-3">
              <div className="col-md-4">
                <label htmlFor="userSearch">Buscar</label>
                <input
                  id="userSearch"
                  className="form-control"
                  placeholder="Nombre o email"
                  value={userFilters.search}
                  onChange={(e) => setUserFilters({ ...userFilters, search: e.target.value })}
                  onBlur={loadUsers}
                />
              </div>
              <div className="col-md-4">
                <label htmlFor="userRole">Rol</label>
                <select
                  id="userRole"
                  className="form-control"
                  value={userFilters.role}
                  onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
                  onBlur={loadUsers}
                >
                  <option value="">Todos</option>
                  <option value="client">Cliente</option>
                  <option value="entrepreneur">Emprendedor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="col-md-4 d-flex align-items-end">
                <button className="btn btn-secondary w-100" onClick={() => { setUserFilters({ search: '', role: '' }); setTimeout(loadUsers, 0); }}>Limpiar</button>
              </div>
            </div>

            {usersLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="sr-only">Cargando...</span>
                </div>
              </div>
            ) : users.length === 0 ? (
              <p className="text-muted">No hay usuarios</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>{u.id}</td>
                        <td>{u.nombre || '-'}</td>
                        <td>{u.email}</td>
                        <td style={{ minWidth: 180 }}>
                          <select
                            className="form-control form-control-sm"
                            value={u.role}
                            onChange={(e) => handleChangeUserRole(u.id, e.target.value)}
                          >
                            <option value="client">Cliente</option>
                            <option value="entrepreneur">Emprendedor</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td>
                          <div className="btn-group" role="group">
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => handleResetPassword(u.id)}>
                              <i className="fa fa-key mr-1"></i>Reset Pass
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteUser(u.id)}>
                              <i className="fa fa-trash mr-1"></i>Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;

