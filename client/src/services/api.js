import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Unwrap { success, message, data } and turn failures into one readable message
api.interceptors.response.use(
  (res) => res.data.data,
  (err) => {
    const body = err.response?.data;
    const details = body?.errors?.map((e) => e.message).join(', ');
    return Promise.reject(new Error(details || body?.message || 'Cannot reach the server'));
  }
);
export default api;
