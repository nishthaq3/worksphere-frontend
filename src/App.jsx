import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProjectDetails from './pages/ProjectDetails.jsx';
import CreateProject from './pages/CreateProject.jsx';
import CreateTask from './pages/CreateTask.jsx';
import EditTask from './pages/EditTask.jsx';
import Profile from './pages/Profile.jsx';

function App() {
	return (
		<AuthProvider>
			<Router>
				<Toaster
					position="top-right"
					toastOptions={{
						duration: 3000,
						style: {
							background: '#1e293b',
							color: '#f1f5f9',
							border: '1px solid rgba(148, 163, 184, 0.2)',
						},
					}}
				/>
				<Routes>
					
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />

					<Route element={<ProtectedRoute />}>
						<Route element={<Layout />}>
							<Route path="/dashboard" element={<Dashboard />} />
							<Route path="/projects/:id" element={<ProjectDetails />} />
							<Route path="/create-project" element={<CreateProject />} />
							<Route path="/create-task" element={<CreateTask />} />
							<Route path="/edit-task/:id" element={<EditTask />} />
							<Route path="/profile" element={<Profile />} />
						</Route>
					</Route>

				
					<Route path="/" element={<Navigate to="/dashboard" replace />} />
					<Route path="*" element={<Navigate to="/dashboard" replace />} />
				</Routes>
			</Router>
		</AuthProvider>
	);
}

export default App;
