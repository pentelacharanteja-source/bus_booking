import axios from 'axios';

// Configure the base URL in .env (see .env.example).
export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api', timeout: 15000 });

// BACKEND: attach the auth token to every request once login returns one.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// The functions below are placeholders. The UI currently uses mock data/LocalStorage instead of calling them.
export const registerUser = (data) => api.post('/auth/register', data);          // BACKEND: POST /auth/register
export const loginUser = (data) => api.post('/auth/login', data);                // BACKEND: POST /auth/login
export const searchBuses = (params) => api.get('/buses/search', { params });     // BACKEND: GET /buses/search?from&to&date
export const getBusDetails = (id) => api.get(`/buses/${id}`);                    // BACKEND: GET /buses/:id
export const getAvailableSeats = (id) => api.get(`/buses/${id}/seats`);         // BACKEND: GET /buses/:id/seats
export const createBooking = (data) => api.post('/bookings', data);             // BACKEND: POST /bookings
export const processPayment = (data) => api.post('/payments', data);            // BACKEND: POST /payments (verify server-side)
export const getUserBookings = () => api.get('/bookings');                       // BACKEND: GET /bookings
export const cancelBooking = (id) => api.post(`/bookings/${id}/cancel`);        // BACKEND: POST /bookings/:id/cancel
