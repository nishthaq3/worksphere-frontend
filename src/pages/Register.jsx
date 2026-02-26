import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';

const Register = () => {
	const [form, setForm] = useState({
		name: '',
		email: '',
		password: '',
		role: 'employee',
	});
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const { register } = useAuth();
	const navigate = useNavigate();

	const validate = () => {
		const errs = {};
		if (!form.name.trim()) errs.name = 'Name is required';
		if (!form.email) errs.email = 'Email is required';
		else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email format';
		if (!form.password) errs.password = 'Password is required';
		else if (form.password.length < 8)
			errs.password = 'Password must be at least 8 characters';
		else if (!/[A-Z]/.test(form.password))
			errs.password = 'Password must contain at least one uppercase letter';
		else if (!/[0-9]/.test(form.password))
			errs.password = 'Password must contain at least one number';
		setErrors(errs);
		return Object.keys(errs).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validate()) return;

		setLoading(true);
		try {
			await register(form.name, form.email, form.password, form.role);
			toast.success('Registration successful! Please log in.');
			navigate('/login');
		} catch (err) {
			toast.error(err.message || 'Registration failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="auth-page">
			<div className="auth-container">
				<div className="auth-header">
					<div className="logo">WorkSphere</div>
					<p>Create your account</p>
				</div>

				<form onSubmit={handleSubmit}>
					<div className="form-group">
						<label htmlFor="name">Full Name</label>
						<input
							id="name"
							type="text"
							placeholder="John Doe"
							value={form.name}
							onChange={(e) => setForm({ ...form, name: e.target.value })}
						/>
						{errors.name && <div className="form-error">{errors.name}</div>}
					</div>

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
							placeholder="Min 8 characters, 1 uppercase, 1 number"
							value={form.password}
							onChange={(e) => setForm({ ...form, password: e.target.value })}
						/>
						{errors.password && <div className="form-error">{errors.password}</div>}
					</div>

					<div className="form-group">
						<label htmlFor="role">Role</label>
						<select
							id="role"
							value={form.role}
							onChange={(e) => setForm({ ...form, role: e.target.value })}
						>
							<option value="employee">Employee</option>
							<option value="manager">Manager</option>
							<option value="admin">Admin</option>
						</select>
					</div>

					<button type="submit" className="btn btn-primary btn-block" disabled={loading}>
						{loading ? 'Creating account...' : 'Create Account'}
					</button>
				</form>

				<p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
					Already have an account?{' '}
					<Link to="/login">Sign in</Link>
				</p>
			</div>
		</div>
	);
};

export default Register;
