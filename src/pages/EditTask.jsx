import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';

const EditTask = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const { isEmployee } = useAuth();
	const [form, setForm] = useState({
		title: '',
		description: '',
		status: 'todo',
		priority: 'medium',
		assignedTo: '',
		dueDate: '',
	});
	const [originalTask, setOriginalTask] = useState(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		fetchTask();
	}, [id]);

	const fetchTask = async () => {
		try {
			const res = await api.get(`/tasks/${id}`);
			const task = res.data.data;
			setOriginalTask(task);
			setForm({
				title: task.title || '',
				description: task.description || '',
				status: task.status || 'todo',
				priority: task.priority || 'medium',
				assignedTo: task.assignedTo?._id || '',
				dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
			});
		} catch (err) {
			toast.error('Failed to load task');
			navigate(-1);
		} finally {
			setLoading(false);
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSaving(true);

		try {
			let payload;
			if (isEmployee()) {
				// Employees can only update status
				payload = { status: form.status };
			} else {
				payload = { ...form };
				if (!payload.assignedTo) delete payload.assignedTo;
				if (!payload.dueDate) delete payload.dueDate;
			}

			await api.patch(`/tasks/${id}`, payload);
			toast.success('Task updated successfully!');
			navigate(-1);
		} catch (err) {
			toast.error(err.message || 'Failed to update task');
		} finally {
			setSaving(false);
		}
	};

	if (loading) {
		return (
			<div className="loading-container">
				<div className="spinner"></div>
			</div>
		);
	}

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
					<h1>Edit Task</h1>
					<p>
						{isEmployee()
							? 'You can update the task status.'
							: 'Update task details below.'}
					</p>
				</div>
			</div>

			<div className="card" style={{ maxWidth: '600px' }}>
				<form onSubmit={handleSubmit}>
					
					<div className="form-group">
						<label htmlFor="title">Task Title</label>
						<input
							id="title"
							type="text"
							value={form.title}
							onChange={(e) => setForm({ ...form, title: e.target.value })}
							disabled={isEmployee()}
							style={isEmployee() ? { opacity: 0.6 } : {}}
						/>
					</div>

					{!isEmployee() && (
						<div className="form-group">
							<label htmlFor="description">Description</label>
							<textarea
								id="description"
								rows="3"
								value={form.description}
								onChange={(e) => setForm({ ...form, description: e.target.value })}
							/>
						</div>
					)}

					<div style={{ display: 'grid', gridTemplateColumns: isEmployee() ? '1fr' : '1fr 1fr', gap: '1rem' }}>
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

						{!isEmployee() && (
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
						)}
					</div>

					{!isEmployee() && (
						<div className="form-group">
							<label htmlFor="dueDate">Due Date</label>
							<input
								id="dueDate"
								type="date"
								value={form.dueDate}
								onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
							/>
						</div>
					)}

					<div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
						<button type="submit" className="btn btn-primary" disabled={saving}>
							{saving ? 'Saving...' : 'Save Changes'}
						</button>
						<button
							type="button"
							className="btn btn-secondary"
							onClick={() => navigate(-1)}
						>
							Cancel
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default EditTask;
