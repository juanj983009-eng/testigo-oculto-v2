import axios from 'axios';

// Creamos la instancia maestra
const api = axios.create({
  baseURL: '/api', // Se envía a la misma ruta y el proxy de Vite lo redirige al backend
});

// Interceptor: Antes de cada petición, este código revisa si hay un token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;