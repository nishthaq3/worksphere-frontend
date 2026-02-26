import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
	LayoutDashboard,
	FolderKanban,
	PlusCircle,
	ClipboardList,
	User,
	LogOut,
} from 'lucide-react';

const Layout = () => {
	const { user, logout, isAdmin, isManager } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	const handleLogout = () => {
		logout();
		navigate('/login');
	};

	const navItems = [
		{ path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
		...(isAdmin() || isManager()
			? [{ path: '/create-project', label: 'Create Project', icon: PlusCircle }]
			: []),
		...(isAdmin() || isManager()
			? [{ path: '/create-task', label: 'Create Task', icon: ClipboardList }]
			: []),
		{ path: '/profile', label: 'Profile', icon: User },
	];

	const getInitials = (name) => {
		if (!name) return '?';
		return name
			.split(' ')
			.map((w) => w[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	};

	return (
		<div className="app-layout">
			{/* Sidebar */}
			<aside className="sidebar">
				<div className="sidebar-header">
					<div className="logo">WorkSphere</div>
				</div>

				<nav className="sidebar-nav">
					{navItems.map((item) => (
						<button
							key={item.path}
							className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
							onClick={() => navigate(item.path)}
						>
							<item.icon size={20} />
							{item.label}
						</button>
					))}
				</nav>

				<div className="sidebar-footer">
					<div className="user-info">
						<div className="user-avatar">{getInitials(user?.name)}</div>
						<div className="user-details">
							<div className="name">{user?.name}</div>
							<div className="role">{user?.role}</div>
						</div>
					</div>
					<button
						className="nav-item"
						onClick={handleLogout}
						style={{ marginTop: '0.75rem', color: 'var(--danger)' }}
					>
						<LogOut size={20} />
						Logout
					</button>
				</div>
			</aside>

			
			<main className="main-content">
				<Outlet />
			</main>
		</div>
	);
};

export default Layout;
