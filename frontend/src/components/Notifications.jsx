import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/api';

const Notifications = () => {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
      // Recargar notificaciones cada 30 segundos
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const loadNotifications = async () => {
    try {
      const response = await notificationService.getAll();
      const notificationsData = response.data.notifications || response.data || [];
      // Ordenar: no leídas primero, luego por fecha más reciente
      const sorted = notificationsData.sort((a, b) => {
        if (a.leida !== b.leida) {
          return a.leida ? 1 : -1;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      setNotifications(sorted);
      setError('');
    } catch (err) {
      console.error('Error al cargar notificaciones:', err);
      setError('Error al cargar notificaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      loadNotifications();
    } catch (err) {
      console.error('Error al marcar notificación como leída:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      loadNotifications();
    } catch (err) {
      console.error('Error al marcar todas como leídas:', err);
    }
  };

  const getNotificationIcon = (tipo) => {
    switch (tipo) {
      case 'nueva_resena':
        return 'fa-star';
      case 'actualizacion_negocio':
        return 'fa-store';
      case 'sistema':
        return 'fa-bell';
      default:
        return 'fa-info-circle';
    }
  };

  const getNotificationLink = (notif) => {
    if (notif.tipo === 'nueva_resena' && notif.referenciaId) {
      return `/businesses/${notif.referenciaId}`;
    }
    return null;
  };

  if (!isAuthenticated) {
    return (
      <div className="container-fluid py-5">
        <div className="container text-center">
          <p>Debes iniciar sesión para ver tus notificaciones</p>
          <Link to="/login" className="btn btn-primary">
            Iniciar Sesión
          </Link>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.leida).length;

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>
            Notificaciones
            {unreadCount > 0 && (
              <span className="badge badge-primary ml-2">{unreadCount}</span>
            )}
          </h2>
          {unreadCount > 0 && (
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={handleMarkAllAsRead}
            >
              Marcar todas como leídas
            </button>
          )}
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="sr-only">Cargando...</span>
            </div>
          </div>
        )}

        {!loading && notifications.length === 0 && (
          <div className="text-center py-5">
            <i className="fa fa-bell-slash fa-4x text-muted mb-3"></i>
            <p className="lead">No tienes notificaciones</p>
          </div>
        )}

        {!loading && notifications.length > 0 && (
          <div className="list-group">
            {notifications.map((notification) => {
              const link = getNotificationLink(notification);
              const content = (
                <div
                  className={`list-group-item list-group-item-action ${
                    !notification.leida ? 'bg-light' : ''
                  }`}
                  style={{ cursor: link ? 'pointer' : 'default' }}
                  onClick={() => {
                    if (!notification.leida) {
                      handleMarkAsRead(notification.id);
                    }
                  }}
                >
                  <div className="d-flex w-100 justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center mb-2">
                        <i
                          className={`fa ${getNotificationIcon(notification.tipo)} mr-2 ${
                            !notification.leida ? 'text-primary' : 'text-muted'
                          }`}
                        ></i>
                        {!notification.leida && (
                          <span className="badge badge-primary mr-2">Nueva</span>
                        )}
                        <small className="text-muted">
                          {new Date(notification.createdAt).toLocaleString()}
                        </small>
                      </div>
                      <p className="mb-1">{notification.mensaje}</p>
                    </div>
                  </div>
                </div>
              );

              if (link) {
                return (
                  <Link
                    key={notification.id}
                    to={link}
                    className="text-decoration-none"
                  >
                    {content}
                  </Link>
                );
              }

              return <div key={notification.id}>{content}</div>;
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;

