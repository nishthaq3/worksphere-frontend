import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error('useAuth must be used within an AuthProvider');
	}
	return context;
};

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(null);
	const [token, setToken] = useState(null);
	const [loading, setLoading] = useState(true);

	
	useEffect(() => {
		const savedToken = localStorage.getItem('token');
		const savedUser = localStorage.getItem('user');
		if (savedToken && savedUser) {
			setToken(savedToken);
			setUser(JSON.parse(savedUser));
		}
		setLoading(false);
	}, []);

	const login = async (email, password) => {
		const response = await api.post('/auth/login', { email, password });
		const { user: userData, token: authToken } = response.data.data;

		localStorage.setItem('token', authToken);
		localStorage.setItem('user', JSON.stringify(userData));
		setToken(authToken);
		setUser(userData);

		return userData;
	};

	const register = async (name, email, password, role) => {
		const response = await api.post('/auth/register', {
			name,
			email,
			password,
			role,
		});
		return response.data;
	};

	const logout = () => {
		localStorage.removeItem('token');
		localStorage.removeItem('user');
		setToken(null);
		setUser(null);
	};

	const isAdmin = () => user?.role === 'admin';
	const isManager = () => user?.role === 'manager';
	const isEmployee = () => user?.role === 'employee';

	const value = {
		user,
		token,
		loading,
		login,
		register,
		logout,
		isAdmin,
		isManager,
		isEmployee,
		isAuthenticated: !!token,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
