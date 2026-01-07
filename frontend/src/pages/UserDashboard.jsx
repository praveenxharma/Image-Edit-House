import React, { useEffect, useState } from 'react';
import api from '../api';

const UserDashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [instructions, setInstructions] = useState('');
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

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
            // Update local storage to keep navbar in sync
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
            fetchUser(); // Refresh user data
        } catch (err) {
            console.error(err);
            alert('Failed to update profile picture');
        } finally {
            setProfileLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image) return alert('Please select an image');

        const formData = new FormData();
        formData.append('image', image);
        formData.append('instructions', instructions);

        setLoading(true);
        try {
            await api.post('/tasks', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setInstructions('');
            setImage(null);
            fetchTasks();
            alert('Task submitted!');
        } catch (err) {
            alert('Failed to submit task: ' + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <h2 style={{ marginBottom: '2rem' }}>User Dashboard</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div className="card">
                    <h3>Create New Task</h3>
                    <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Instructions</label>
                            <textarea
                                rows="4"
                                value={instructions}
                                onChange={e => setInstructions(e.target.value)}
                                placeholder="E.g., Remove background, enhance colors..."
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Upload Image</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={e => setImage(e.target.files[0])}
                                required
                            />
                        </div>
                        <button type="submit" className="btn" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Task'}
                        </button>
                    </form>
                </div>

                <div className="card">
                    <h3>My Requests</h3>
                    <div style={{ marginTop: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
                        {tasks.length === 0 ? <p style={{ color: '#8b949e' }}>No tasks found.</p> : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {tasks.map(task => (
                                    <div key={task.id} style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <span style={{ fontWeight: 'bold' }}>#{task.id}</span>
                                            <span style={{
                                                color: task.status === 'completed' ? '#2ea043' : '#db6d28',
                                                textTransform: 'capitalize'
                                            }}>{task.status}</span>
                                        </div>
                                        <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>{task.instructions}</p>
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <a href={`http://localhost:5000/${task.originalImagePath}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', color: 'var(--primary-color)' }}>View Original</a>
                                            {task.status === 'completed' && (
                                                <a href={`http://localhost:5000/${task.editedImagePath}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', color: '#2ea043' }}>View Edited</a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="card">
                <h3>Profile Settings</h3>
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', border: '3px solid var(--primary-color)', background: '#1c2128' }}>
                        {user?.profilePicture ? (
                            <img
                                src={`http://localhost:5000/${user.profilePicture}`}
                                alt="Profile"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: '#8b949e' }}>
                                {user?.username?.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ margin: 0 }}>{user?.username}</h4>
                        <p style={{ margin: '0.2rem 0', color: '#8b949e', fontSize: '0.9rem' }}>{user?.email}</p>
                    </div>

                    <form onSubmit={handleProfileUpload} style={{ width: '100%', marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Change Profile Picture</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={e => setNewProfilePic(e.target.files[0])}
                                style={{ padding: '0.5rem' }}
                            />
                        </div>
                        <button type="submit" className="btn" disabled={profileLoading} style={{ width: '100%' }}>
                            {profileLoading ? 'Uploading...' : 'Update Picture'}
                        </button>
                    </form>
                </div>
            </div>
        </div>

    );
};

export default UserDashboard;
