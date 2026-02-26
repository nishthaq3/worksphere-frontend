import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import toast from 'react-hot-toast';

const Profile = () => {
	const { user } = useAuth();
	const [profile, setProfile] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchProfile();
	}, []);

	const fetchProfile = async () => {
		try {
			const res = await api.get('/users/profile');
			setProfile(res.data.data);
		} catch (err) {
			toast.error('Failed to load profile');
		} finally {
			setLoading(false);
		}
	};

	const getInitials = (name) => {
		if (!name) return '?';
		return name
			.split(' ')
			.map((w) => w[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	};

	if (loading) {
		return (
			<div className="loading-container">
				<div className="spinner"></div>
			</div>
		);
	}

	const data = profile || user;

	return (
		<div>
			<div className="page-header">
				<div>
					<h1>My Profile</h1>
					<p>Your account information.</p>
				</div>
			</div>

			<div className="card profile-card">
				<div className="profile-avatar-lg">{getInitials(data?.name)}</div>

				<div className="profile-info">
					<h2>{data?.name}</h2>
					<p className="email">{data?.email}</p>
					<span className={`badge badge-${data?.role}`} style={{ marginTop: '0.75rem' }}>
						{data?.role}
					</span>
				</div>

				<div className="profile-details-list">
					<div className="profile-detail-item">
						<span className="label">Full Name</span>
						<span className="value">{data?.name}</span>
					</div>
					<div className="profile-detail-item">
						<span className="label">Email Address</span>
						<span className="value">{data?.email}</span>
					</div>
					<div className="profile-detail-item">
						<span className="label">Role</span>
						<span className="value" style={{ textTransform: 'capitalize' }}>
							{data?.role}
						</span>
					</div>
					<div className="profile-detail-item">
						<span className="label">Member Since</span>
						<span className="value">
							{data?.createdAt
								? new Date(data.createdAt).toLocaleDateString('en-US', {
									year: 'numeric',
									month: 'long',
									day: 'numeric',
								})
								: '—'}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Profile;
