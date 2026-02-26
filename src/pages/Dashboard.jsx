import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import toast from 'react-hot-toast';
import {
	FolderKanban,
	ClipboardList,
	Users,
	CheckCircle2,
} from 'lucide-react';

const Dashboard = () => {
	const { user, isAdmin, isManager } = useAuth();
	const navigate = useNavigate();
	const [projects, setProjects] = useState([]);
	const [loading, setLoading] = useState(true);
	const [stats, setStats] = useState({
		totalProjects: 0,
		activeProjects: 0,
		completedProjects: 0,
		totalEmployees: 0,
	});

	useEffect(() => {
		fetchDashboardData();
	}, []);

	const fetchDashboardData = async () => {
		try {
			setLoading(true);
			const projectsRes = await api.get('/projects');
			const projectList = projectsRes.data.data;
			setProjects(projectList);

			const active = projectList.filter((p) => p.status === 'active').length;
			const completed = projectList.filter((p) => p.status === 'completed').length;

			let employeeCount = 0;
			if (isAdmin() || isManager()) {
				try {
					const empRes = await api.get('/users/employees');
					employeeCount = empRes.data.data.pagination?.total || empRes.data.data.employees?.length || 0;
				} catch {
					employeeCount = 0;
				}
			}

			setStats({
				totalProjects: projectList.length,
				activeProjects: active,
				completedProjects: completed,
				totalEmployees: employeeCount,
			});
		} catch (err) {
			toast.error('Failed to load dashboard data');
		} finally {
			setLoading(false);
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
			
			<div className="page-header">
				<div>
					<h1>Dashboard</h1>
					<p>Welcome back, {user?.name}! Here&apos;s your overview.</p>
				</div>
				{(isAdmin() || isManager()) && (
					<button className="btn btn-primary" onClick={() => navigate('/create-project')}>
						+ New Project
					</button>
				)}
			</div>

			
			<div className="stats-grid">
				<div className="stat-card">
					<div className="stat-icon purple">
						<FolderKanban size={24} />
					</div>
					<div className="stat-info">
						<h3>{stats.totalProjects}</h3>
						<p>Total Projects</p>
					</div>
				</div>

				<div className="stat-card">
					<div className="stat-icon green">
						<CheckCircle2 size={24} />
					</div>
					<div className="stat-info">
						<h3>{stats.activeProjects}</h3>
						<p>Active Projects</p>
					</div>
				</div>

				<div className="stat-card">
					<div className="stat-icon yellow">
						<ClipboardList size={24} />
					</div>
					<div className="stat-info">
						<h3>{stats.completedProjects}</h3>
						<p>Completed</p>
					</div>
				</div>

				{(isAdmin() || isManager()) && (
					<div className="stat-card">
						<div className="stat-icon blue">
							<Users size={24} />
						</div>
						<div className="stat-info">
							<h3>{stats.totalEmployees}</h3>
							<p>Employees</p>
						</div>
					</div>
				)}
			</div>

			
			<div className="page-header" style={{ marginTop: '0.5rem' }}>
				<h2>Your Projects</h2>
			</div>

			{projects.length === 0 ? (
				<div className="empty-state">
					<FolderKanban size={48} />
					<h3>No projects yet</h3>
					<p>
						{isAdmin() || isManager()
							? 'Create your first project to get started.'
							: 'You haven\'t been assigned to any projects yet.'}
					</p>
				</div>
			) : (
				<div className="projects-grid">
					{projects.map((project) => (
						<div
							key={project._id}
							className="card project-card"
							onClick={() => navigate(`/projects/${project._id}`)}
						>
							<div className="card-header">
								<span className={`badge badge-${project.status}`}>{project.status}</span>
							</div>
							<h3>{project.name}</h3>
							<p>{project.description}</p>
							<div className="project-card-footer">
								<span className="meta-item">
									<Users size={14} />
									{project.employees?.length || 0} members
								</span>
								<span className="meta-item">
									{project.manager?.name ? `Manager: ${project.manager.name}` : 'No manager'}
								</span>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default Dashboard;
