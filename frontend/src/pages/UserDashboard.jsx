import React, { useEffect, useState } from 'react';
import api from '../api';

const UserDashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [taskFilter, setTaskFilter] = useState('pending'); // 'pending' or 'completed'

    // Profile State
    const [user, setUser] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);
    const [newProfilePic, setNewProfilePic] = useState(null);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data);
        } catch (err) {
            console.error('Failed to fetch tasks', err);
        }
    };

    const fetchUser = async () => {
        try {
            const res = await api.get('/auth/me');
            setUser(res.data);
            if (res.data.profilePicture) {
                localStorage.setItem('profilePicture', res.data.profilePicture);
                window.dispatchEvent(new Event('profileUpdated'));
            }
        } catch (err) {
            console.error('Failed to fetch user', err);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    const handleProfileUpload = async (e) => {
        e.preventDefault();
        if (!newProfilePic) return alert('Please select an image');

        const formData = new FormData();
        formData.append('profilePicture', newProfilePic);

        setProfileLoading(true);
        try {
            const res = await api.post('/auth/profile-picture', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Profile picture updated successfully!');
            setNewProfilePic(null);
            fetchUser();
        } catch (err) {
            console.error(err);
            alert('Failed to update profile picture');
        } finally {
            setProfileLoading(false);
        }
    };

    // Filter Logic
    const filteredTasks = tasks.filter(task => {
        if (taskFilter === 'pending') {
            return task.status !== 'completed';
        } else {
            return task.status === 'completed';
        }
    });

    const completedCount = tasks.filter(t => t.status === 'completed').length;
    const pendingCount = tasks.filter(t => t.status !== 'completed').length;

    return (
        <div className="container" style={{ paddingTop: '8rem', width: '85%', maxWidth: '1600px' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Welcome Back, {user?.username} 👋</h1>
                <p style={{ color: '#8b949e' }}>Track and manage your project requests.</p>
            </div>

            <div className="grid-layout">
                {/* LEFT COLUMN: Profile & Stats */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Profile Card */}
                    <div className="card fade-in" style={{ textAlign: 'center' }}>
                        <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 1rem auto' }}>
                            <div style={{
                                width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden',
                                border: '4px solid var(--primary-color)', background: '#1c2128'
                            }}>
                                {user?.profilePicture ? (
                                    <img
                                        src={`http://localhost:5000/${user.profilePicture}`}
                                        alt="Profile"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', color: '#8b949e' }}>
                                        {user?.username?.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <label style={{
                                position: 'absolute', bottom: '0', right: '0',
                                background: 'var(--primary-color)', color: 'white',
                                borderRadius: '50%', width: '32px', height: '32px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
                            }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={e => { setNewProfilePic(e.target.files[0]); }}
                                    style={{ display: 'none' }}
                                />
                            </label>
                        </div>

                        {newProfilePic && (
                            <button onClick={handleProfileUpload} className="btn" disabled={profileLoading} style={{ width: '100%', marginBottom: '1rem' }}>
                                {profileLoading ? 'Uploading...' : 'Save New Photo'}
                            </button>
                        )}

                        <h3 style={{ margin: '0.5rem 0' }}>{user?.username}</h3>
                        <p style={{ color: '#8b949e', fontSize: '0.9rem', margin: 0 }}>{user?.email}</p>
                    </div>

                    {/* Stats */}
                    <div className="card fade-in" style={{ animationDelay: '0.1s' }}>
                        <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid #30363d', paddingBottom: '0.5rem' }}>Overview</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                            <span style={{ color: '#8b949e' }}>Total Requests</span>
                            <span style={{ fontWeight: 'bold' }}>{tasks.length}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                            <span style={{ color: '#8b949e' }}>Pending</span>
                            <span style={{ color: '#db6d28', fontWeight: 'bold' }}>{pendingCount}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#8b949e' }}>Completed</span>
                            <span style={{ color: '#2ea043', fontWeight: 'bold' }}>{completedCount}</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Filtered Requests */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    <div className="fade-in" style={{ animationDelay: '0.2s' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Your Projects</h3>

                            {/* Toggle Filter */}
                            <div style={{ display: 'flex', background: '#0d1117', borderRadius: '30px', padding: '0.25rem', border: '1px solid #30363d' }}>
                                <button
                                    onClick={() => setTaskFilter('pending')}
                                    style={{
                                        background: taskFilter === 'pending' ? 'rgba(219, 109, 40, 0.2)' : 'transparent',
                                        color: taskFilter === 'pending' ? '#db6d28' : '#8b949e',
                                        border: 'none',
                                        padding: '0.5rem 1.5rem',
                                        borderRadius: '25px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    Pending
                                </button>
                                <button
                                    onClick={() => setTaskFilter('completed')}
                                    style={{
                                        background: taskFilter === 'completed' ? 'rgba(46, 160, 67, 0.2)' : 'transparent',
                                        color: taskFilter === 'completed' ? '#2ea043' : '#8b949e',
                                        border: 'none',
                                        padding: '0.5rem 1.5rem',
                                        borderRadius: '25px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    Completed
                                </button>
                            </div>
                        </div>

                        {filteredTasks.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                                <p style={{ color: '#8b949e', fontSize: '1.1rem' }}>
                                    No {taskFilter} tasks found.
                                </p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                {filteredTasks.map((task) => (
                                    <div key={task.id} className="card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                        {/* Header */}
                                        <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#8b949e' }}>#{task.id}</span>
                                            <span className={`badge badge-${task.status}`}>{task.status}</span>
                                        </div>

                                        {/* Body */}
                                        <div style={{ padding: '1.5rem', flex: 1 }}>
                                            <p style={{ margin: '0 0 1rem 0', fontSize: '0.95rem', lineHeight: '1.5', color: '#e6edf3' }}>
                                                {task.instructions}
                                            </p>
                                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                <a
                                                    href={`http://localhost:5000/${task.originalImagePath}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn-outline"
                                                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                                                >
                                                    View Original
                                                </a>
                                                {task.status === 'completed' && (
                                                    <a
                                                        href={`http://localhost:5000/${task.editedImagePath}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="btn"
                                                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', background: '#2ea043' }}
                                                    >
                                                        View Result
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
