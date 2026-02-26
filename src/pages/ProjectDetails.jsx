import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import toast from 'react-hot-toast';
import { ArrowLeft, Users, Calendar, ClipboardList } from 'lucide-react';

const ProjectDetails = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const { isAdmin, isManager } = useAuth();
	const [project, setProject] = useState(null);
	const [tasks, setTasks] = useState([]);
	const [loading, setLoading] = useState(true);
	const [statusFilter, setStatusFilter] = useState('');

	useEffect(() => {
		fetchProject();
		fetchTasks();
	}, [id, statusFilter]);

	const fetchProject = async () => {
		try {
			const res = await api.get('/projects');
			const found = res.data.data.find((p) => p._id === id);
			setProject(found);
		} catch (err) {
			toast.error('Failed to load project');
		}
	};

	const fetchTasks = async () => {
		try {
			setLoading(true);
			const params = {};
			if (statusFilter) params.status = statusFilter;
			const res = await api.get(`/tasks/project/${id}`, { params });
			const data = res.data.data;
			setTasks(data.tasks || data);
		} catch (err) {
			toast.error('Failed to load tasks');
		} finally {
			setLoading(false);
		}
	};

	if (!project && loading) {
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
				onClick={() => navigate('/dashboard')}
				style={{ marginBottom: '1.5rem' }}
			>
				<ArrowLeft size={16} /> Back to Dashboard
			</button>

			
			{project && (
				<div className="project-detail-header">
					<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
						<div>
							<h1>{project.name}</h1>
							<p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
								{project.description}
							</p>
						</div>
						<span className={`badge badge-${project.status}`}>{project.status}</span>
					</div>
					<div className="project-meta">
						<div className="meta-item">
							<Users size={16} />
							{project.employees?.length || 0} Members
						</div>
						<div className="meta-item">
							<Calendar size={16} />
							Created {new Date(project.createdAt).toLocaleDateString()}
						</div>
						{project.manager && (
							<div className="meta-item">
								Manager: <strong>{project.manager.name}</strong>
							</div>
						)}
					</div>
				</div>
			)}

			<div className="table-container">
				<div className="table-header">
					<h2>
						<ClipboardList size={20} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
						Tasks
					</h2>
					<div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
						<select
							className="filter-select"
							value={statusFilter}
							onChange={(e) => setStatusFilter(e.target.value)}
						>
							<option value="">All Statuses</option>
							<option value="todo">To Do</option>
							<option value="in-progress">In Progress</option>
							<option value="done">Done</option>
						</select>
						{(isAdmin() || isManager()) && (
							<button className="btn btn-primary btn-sm" onClick={() => navigate('/create-task')}>
								+ Add Task
							</button>
						)}
					</div>
				</div>

				{loading ? (
					<div className="loading-container">
						<div className="spinner"></div>
					</div>
				) : tasks.length === 0 ? (
					<div className="empty-state">
						<ClipboardList size={48} />
						<h3>No tasks found</h3>
						<p>
							{statusFilter
								? 'No tasks match the selected filter.'
								: 'No tasks have been created for this project yet.'}
						</p>
					</div>
				) : (
					<table>
						<thead>
							<tr>
								<th>Title</th>
								<th>Status</th>
								<th>Priority</th>
								<th>Assigned To</th>
								<th>Due Date</th>
								<th>Actions</th>
							</tr>
						</thead>
						<tbody>
							{tasks.map((task) => (
								<tr key={task._id}>
									<td style={{ fontWeight: 500 }}>{task.title}</td>
									<td>
										<span className={`badge badge-${task.status}`}>
											{task.status}
										</span>
									</td>
									<td>
										<span className={`badge badge-${task.priority}`}>
											{task.priority}
										</span>
									</td>
									<td>{task.assignedTo?.name || '—'}</td>
									<td>
										{task.dueDate
											? new Date(task.dueDate).toLocaleDateString()
											: '—'}
									</td>
									<td>
										<button
											className="btn btn-secondary btn-sm"
											onClick={() => navigate(`/edit-task/${task._id}`)}
										>
											Edit
										</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</div>
	);
};

export default ProjectDetails;
