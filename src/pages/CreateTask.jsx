import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';

const CreateTask = () => {
	const navigate = useNavigate();
	const { isAdmin, isManager } = useAuth();
	const [form, setForm] = useState({
		title: '',
		description: '',
		status: 'todo',
		priority: 'medium',
		project: '',
		assignedTo: '',
		dueDate: '',
	});
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const [projects, setProjects] = useState([]);
	const [employees, setEmployees] = useState([]);

	useEffect(() => {
		fetchProjects();
		if (isAdmin() || isManager()) {
			fetchEmployees();
		}
	}, []);

	const fetchProjects = async () => {
		try {
			const res = await api.get('/projects');
			setProjects(res.data.data);
		} catch {
			toast.error('Failed to load projects');
		}
	};

	const fetchEmployees = async () => {
		try {
			const res = await api.get('/users/employees');
			const data = res.data.data;
			setEmployees(data.employees || data);
		} catch {
			
		}
	};

	const validate = () => {
		const errs = {};
		if (!form.title.trim()) errs.title = 'Task title is required';
		if (!form.project) errs.project = 'Please select a project';
		setErrors(errs);
		return Object.keys(errs).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validate()) return;

		setLoading(true);
		try {
			const payload = { ...form };
			if (!payload.assignedTo) delete payload.assignedTo;
			if (!payload.dueDate) delete payload.dueDate;

			await api.post('/tasks', payload);
			toast.success('Task created successfully!');
			navigate(`/projects/${form.project}`);
		} catch (err) {
			toast.error(err.message || 'Failed to create task');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div>
			<button
				className="btn btn-secondary btn-sm"
				onClick={() => navigate(-1)}
				style={{ marginBottom: '1.5rem' }}
			>
				<ArrowLeft size={16} /> Back
			</button>

			<div className="page-header">
				<div>
					<h1>Create Task</h1>
					<p>Add a new task to a project.</p>
				</div>
			</div>

			<div className="card" style={{ maxWidth: '600px' }}>
				<form onSubmit={handleSubmit}>
					<div className="form-group">
						<label htmlFor="title">Task Title</label>
						<input
							id="title"
							type="text"
							placeholder="e.g. Setup employee onboarding flow"
							value={form.title}
							onChange={(e) => setForm({ ...form, title: e.target.value })}
						/>
						{errors.title && <div className="form-error">{errors.title}</div>}
					</div>

					<div className="form-group">
						<label htmlFor="description">Description (optional)</label>
						<textarea
							id="description"
							rows="3"
							placeholder="Details about the task"
							value={form.description}
							onChange={(e) => setForm({ ...form, description: e.target.value })}
						/>
					</div>

					<div className="form-group">
						<label htmlFor="project">Project</label>
						<select
							id="project"
							value={form.project}
							onChange={(e) => setForm({ ...form, project: e.target.value })}
						>
							<option value="">Select a project</option>
							{projects.map((p) => (
								<option key={p._id} value={p._id}>
									{p.name}
								</option>
							))}
						</select>
						{errors.project && <div className="form-error">{errors.project}</div>}
					</div>

					<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
						<div className="form-group">
							<label htmlFor="status">Status</label>
							<select
								id="status"
								value={form.status}
								onChange={(e) => setForm({ ...form, status: e.target.value })}
							>
								<option value="todo">To Do</option>
								<option value="in-progress">In Progress</option>
								<option value="done">Done</option>
							</select>
						</div>

						<div className="form-group">
							<label htmlFor="priority">Priority</label>
							<select
								id="priority"
								value={form.priority}
								onChange={(e) => setForm({ ...form, priority: e.target.value })}
							>
								<option value="low">Low</option>
								<option value="medium">Medium</option>
								<option value="high">High</option>
							</select>
						</div>
					</div>

					<div className="form-group">
						<label htmlFor="assignedTo">Assign To (optional)</label>
						<select
							id="assignedTo"
							value={form.assignedTo}
							onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
						>
							<option value="">Unassigned</option>
							{employees.map((emp) => (
								<option key={emp._id} value={emp._id}>
									{emp.name} ({emp.email})
								</option>
							))}
						</select>
					</div>

					<div className="form-group">
						<label htmlFor="dueDate">Due Date (optional)</label>
						<input
							id="dueDate"
							type="date"
							value={form.dueDate}
							onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
						/>
					</div>

					<button type="submit" className="btn btn-primary" disabled={loading}>
						{loading ? 'Creating...' : 'Create Task'}
					</button>
				</form>
			</div>
		</div>
	);
};

export default CreateTask;
