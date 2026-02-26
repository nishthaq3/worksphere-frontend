import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';

const CreateProject = () => {
	const navigate = useNavigate();
	const [form, setForm] = useState({ name: '', description: '' });
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);

	const validate = () => {
		const errs = {};
		if (!form.name.trim()) errs.name = 'Project name is required';
		else if (form.name.length < 2) errs.name = 'Name must be at least 2 characters';
		if (!form.description.trim()) errs.description = 'Description is required';
		setErrors(errs);
		return Object.keys(errs).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validate()) return;

		setLoading(true);
		try {
			await api.post('/projects', form);
			toast.success('Project created successfully!');
			navigate('/dashboard');
		} catch (err) {
			toast.error(err.message || 'Failed to create project');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div>
			<button
				className="btn btn-secondary btn-sm"
				onClick={() => navigate('/dashboard')}
				style={{ marginBottom: '1.5rem' }}
			>
				<ArrowLeft size={16} /> Back
			</button>

			<div className="page-header">
				<div>
					<h1>Create Project</h1>
					<p>Set up a new project for your team.</p>
				</div>
			</div>

			<div className="card" style={{ maxWidth: '600px' }}>
				<form onSubmit={handleSubmit}>
					<div className="form-group">
						<label htmlFor="name">Project Name</label>
						<input
							id="name"
							type="text"
							placeholder="e.g. HR Onboarding System"
							value={form.name}
							onChange={(e) => setForm({ ...form, name: e.target.value })}
						/>
						{errors.name && <div className="form-error">{errors.name}</div>}
					</div>

					<div className="form-group">
						<label htmlFor="description">Description</label>
						<textarea
							id="description"
							rows="4"
							placeholder="Brief description of the project"
							value={form.description}
							onChange={(e) => setForm({ ...form, description: e.target.value })}
						/>
						{errors.description && <div className="form-error">{errors.description}</div>}
					</div>

					<button type="submit" className="btn btn-primary" disabled={loading}>
						{loading ? 'Creating...' : 'Create Project'}
					</button>
				</form>
			</div>
		</div>
	);
};

export default CreateProject;
