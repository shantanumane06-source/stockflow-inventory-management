import api from './api.js';

export const changeStock = (id, data) => api.patch(`/products/${id}/stock`, data);
export const getMovements = (params) => api.get('/stock-movements', { params });
export const getStats = () => api.get('/dashboard/stats');
