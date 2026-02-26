import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';

const Login = () => {
	const [form, setForm] = useState({ email: '', password: '' });
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const { login } = useAuth();
	const navigate = useNavigate();

	const validate = () => {
		const errs = {};
		if (!form.email) errs.email = 'Email is required';
		else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email format';
		if (!form.password) errs.password = 'Password is required';
		setErrors(errs);
		return Object.keys(errs).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validate()) return;

		setLoading(true);
		try {
			await login(form.email, form.password);
			toast.success('Welcome back!');
			navigate('/dashboard');
		} catch (err) {
			toast.error(err.message || 'Login failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="auth-page">
			<div className="auth-container">
				<div className="auth-header">
					<div className="logo">WorkSphere</div>
					<p>Sign in to your account</p>
				</div>

				<form onSubmit={handleSubmit}>
					<div className="form-group">
						<label htmlFor="email">Email Address</label>
						<input
							id="email"
							type="email"
							placeholder="you@example.com"
							value={form.email}
							onChange={(e) => setForm({ ...form, email: e.target.value })}
						/>
						{errors.email && <div className="form-error">{errors.email}</div>}
					</div>

					<div className="form-group">
						<label htmlFor="password">Password</label>
						<input
							id="password"
							type="password"
							placeholder="Enter your password"
							value={form.password}
							onChange={(e) => setForm({ ...form, password: e.target.value })}
						/>
						{errors.password && <div className="form-error">{errors.password}</div>}
					</div>

					<button type="submit" className="btn btn-primary btn-block" disabled={loading}>
						{loading ? 'Signing in...' : 'Sign In'}
					</button>
				</form>

				<p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
					Don&apos;t have an account?{' '}
					<Link to="/register">Create one</Link>
				</p>
			</div>
		</div>
	);
};

export default Login;
