import axios from 'axios';

// En desarrollo, usar el proxy de Vite (ruta relativa)
// En producción, usar la variable de entorno o la URL completa
const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : 'http://localhost:3000');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000, // 10 segundos de timeout
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Para FormData, no establecer Content-Type (axios lo hará automáticamente)
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  
  // Log en desarrollo para debugging
  if (import.meta.env.DEV) {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, {
      params: config.params,
      hasFormData: config.data instanceof FormData
    });
  }
  
  return config;
});

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => {
    // Log en desarrollo para debugging
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
        status: response.status,
        data: response.data
      });
    }
    return response;
  },
  (error) => {
    // Log de errores en desarrollo
    if (import.meta.env.DEV) {
      console.error('[API Error]', {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        url: error.config?.url,
        baseURL: error.config?.baseURL
      });
    }
    
    // Manejar errores de red
    if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
      console.error('Error de conexión: No se pudo conectar con el servidor backend. Verifica que esté ejecutándose en http://localhost:3000');
    }
    
    // Solo redirigir si no estamos ya en la página de login y es un error 401
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Solo redirigir si estamos en una ruta protegida
      if (window.location.pathname !== '/' && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Servicios de autenticación
export const authService = {
  register: (data) => api.post('/api/v1/auth/register', data),
  login: (data) => api.post('/api/v1/auth/login', data),
  getProfile: () => api.get('/api/v1/auth/profile'),
  updateProfile: (data) => api.put('/api/v1/auth/profile', data),
  forgotPassword: (email) => api.post('/api/v1/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/api/v1/auth/reset-password', { token, password }),
  changePassword: (payload) => api.post('/api/v1/auth/change-password', payload)
};

// Servicios de negocios
export const businessService = {
  getAll: (params) => api.get('/api/v1/businesses', { params }),
  getById: (id) => api.get(`/api/v1/businesses/${id}`),
  create: (data) => api.post('/api/v1/businesses', data),
  update: (id, data) => api.put(`/api/v1/businesses/${id}`, data),
  delete: (id) => api.delete(`/api/v1/businesses/${id}`),
  getForMap: (params) => api.get('/api/v1/businesses/map', { params }),
  toggleFeatured: (id, destacado) => api.patch(`/api/v1/businesses/${id}/destacado`, { destacado })
};

// Servicios de reseñas
export const reviewService = {
  getByBusiness: (businessId, params) => api.get(`/api/v1/reviews/business/${businessId}`, { params }),
  create: (businessId, data) => api.post(`/api/v1/reviews/business/${businessId}`, data),
  update: (id, data) => api.put(`/api/v1/reviews/${id}`, data),
  delete: (id) => api.delete(`/api/v1/reviews/${id}`)
};

// Servicios de notificaciones
export const notificationService = {
  getAll: (params) => api.get('/api/v1/notifications', { params }),
  markAsRead: (id) => api.patch(`/api/v1/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/api/v1/notifications/read-all')
};

// Servicios de métricas
export const metricsService = {
  getBusinessMetrics: (businessId) => api.get(`/api/v1/metrics/business/${businessId}`),
  getBusinessImpact: (businessId) => api.get(`/api/v1/metrics/business/${businessId}/impact`)
};

// Servicios de contacto
export const contactService = {
  create: (data) => api.post('/api/v1/contact', data),
  getAll: (params) => api.get('/api/v1/contact', { params }),
  getById: (id) => api.get(`/api/v1/contact/${id}`),
  markAsRead: (id) => api.patch(`/api/v1/contact/${id}/read`),
  delete: (id) => api.delete(`/api/v1/contact/${id}`)
};

export const adminService = {
  getUsers: (params) => api.get('/api/v1/admin/users', { params }),
  updateUserRole: (id, role) => api.patch(`/api/v1/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/api/v1/admin/users/${id}`),
  resetPassword: (id) => api.post(`/api/v1/admin/users/${id}/reset-password`),
  getInteractionsReport: (params) => api.get('/api/v1/admin/reports/interactions', { params }),
  downloadInteractionsCSV: (params) => api.get('/api/v1/admin/reports/interactions', { params: { ...params, format: 'csv' }, responseType: 'blob' }),
  downloadInteractionsXLSX: (params) => api.get('/api/v1/admin/reports/interactions', { params: { ...params, format: 'xlsx' }, responseType: 'blob' })
};

// Servicios de favoritos (solo clientes)
export const favoritesService = {
  listMine: () => api.get('/api/v1/favorites/mine'),
  add: (businessId) => api.post(`/api/v1/favorites/${businessId}`),
  remove: (businessId) => api.delete(`/api/v1/favorites/${businessId}`),
};

// Servicios de upload
export const uploadService = {
  uploadBusinessImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    return api.post('/api/v1/upload/business', formData, {
      timeout: 30000 // 30 segundos para subida de archivos
    });
  },
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/api/v1/upload/avatar', formData, {
      timeout: 20000
    });
  },
  uploadBusinessImages: (files) => {
    const formData = new FormData();
    // Agregar todas las imágenes con el nombre 'images' para que multer las reconozca como array
    files.forEach((file) => {
      formData.append('images', file);
    });
    
    return api.post('/api/v1/upload/business', formData, {
      timeout: 60000 // 60 segundos para múltiples archivos
    });
  },
  getImageUrl: (imagePath) => {
    // Si es una URL completa, devolverla tal cual
    if (imagePath && (imagePath.startsWith('http://') || imagePath.startsWith('https://'))) {
      return imagePath;
    }
    // Si es una ruta relativa, construir la URL completa
    if (imagePath && imagePath.startsWith('/')) {
      const baseURL = API_BASE_URL || 'http://localhost:3000';
      return `${baseURL}${imagePath}`;
    }
    return imagePath;
  }
};

export default api;

