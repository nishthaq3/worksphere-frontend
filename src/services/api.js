import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
	baseURL: API_URL,
	headers: {
		'Content-Type': 'application/json',
	},
});

api.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem('token');
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => Promise.reject(error)
);

// ─── Response Interceptor ────────────────────────────────────────────────
// Globally handle 401 errors (expired/invalid token)
api.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response) {
			const { status, data } = error.response;

			if (status === 401) {
				localStorage.removeItem('token');
				localStorage.removeItem('user');
				// Only redirect if not already on login page
				if (window.location.pathname !== '/login') {
					toast.error('Session expired. Please log in again.');
					window.location.href = '/login';
				}
			}

			// Return the server error message
			return Promise.reject(data);
		}

		// Network error
		toast.error('Network error. Please check your connection.');
		return Promise.reject(error);
	}
);

export default api;
