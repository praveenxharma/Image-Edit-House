import React, { useEffect, useState } from 'react';
import api from '../api';
import Modal from '../components/Modal';
import TaskDetailsModal from '../components/TaskDetailsModal';

const AdminDashboard = () => {
    const [view, setView] = useState('tasks'); // 'tasks' or 'admins'
    const [tasks, setTasks] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [taskFilter, setTaskFilter] = useState('pending'); // 'pending' or 'completed'

    // New Admin Form State
    const [newAdminUser, setNewAdminUser] = useState('');
    const [newAdminEmail, setNewAdminEmail] = useState('');
    const [newAdminPass, setNewAdminPass] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1); // 1: Details, 2: OTP
    const [loading, setLoading] = useState(false);
    const [modal, setModal] = useState({ show: false, title: '', message: '', type: 'success' });

    // Gallery State
    const [galleryItems, setGalleryItems] = useState([]);
    const [newGalleryImage, setNewGalleryImage] = useState(null);
    const [newGalleryCaption, setNewGalleryCaption] = useState('');
    const [galleryLoading, setGalleryLoading] = useState(false);

    // Work Key State
    const [workItems, setWorkItems] = useState([]);
    const [newWorkImage, setNewWorkImage] = useState(null);
    const [newWorkTitle, setNewWorkTitle] = useState('');
    const [newWorkDescription, setNewWorkDescription] = useState('');
    const [workLoading, setWorkLoading] = useState(false);

    // Profile State
    const [user, setUser] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);
    const [newProfilePic, setNewProfilePic] = useState(null);

    useEffect(() => {
        if (view === 'tasks') fetchTasks();
        if (view === 'admins') fetchAdmins();
        if (view === 'gallery') fetchGalleryItems();
        if (view === 'work') fetchWorkItems();
        if (view === 'profile') fetchUser();
    }, [view]);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data);
        } catch (err) {
            console.error('Failed to fetch tasks', err);
        }
    };

    const fetchAdmins = async () => {
        try {
            const res = await api.get('/auth/admins');
            setAdmins(res.data);
        } catch (err) {
            console.error('Failed to fetch admins', err);
        }
    };

    const fetchGalleryItems = async () => {
        try {
            const res = await api.get('/gallery/all');
            setGalleryItems(res.data);
        } catch (err) {
            console.error('Failed to fetch gallery items', err);
        }
    };

    const fetchWorkItems = async () => {
        try {
            const res = await api.get('/work');
            setWorkItems(res.data);
        } catch (err) {
            console.error('Failed to fetch work items', err);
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

    const handleDeleteTask = async (id) => {
        try {
            await api.delete(`/tasks/${id}`);
            setModal({ show: true, title: 'Success', message: 'Task deleted successfully', type: 'success' });
            fetchTasks();
            setSelectedTask(null);
        } catch (err) {
            setModal({ show: true, title: 'Error', message: 'Failed to delete task', type: 'error' });
        }
    };

    const handleTaskUpdate = (title, message) => {
        fetchTasks();
        setModal({ show: true, title, message, type: title === 'Error' ? 'error' : 'success' });
    };

    const handleAddAdmin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (step === 1) {
                await api.post('/auth/send-admin-otp', { email: newAdminEmail });
                setStep(2);
                setModal({ show: true, title: 'OTP Sent', message: 'Please check your email for the verification code.', type: 'success' });
            } else {
                await api.post('/auth/add-admin', {
                    username: newAdminUser,
                    email: newAdminEmail,
                    password: newAdminPass,
                    otp
                });
                setModal({ show: true, title: 'Success', message: 'Admin added successfully!', type: 'success' });
                setNewAdminUser('');
                setNewAdminEmail('');
                setNewAdminPass('');
                setOtp('');
                setStep(1);
                fetchAdmins();
            }
        } catch (err) {
            setModal({ show: true, title: 'Error', message: err.response?.data?.error || err.message, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveAdmin = async (id) => {
        if (!window.confirm('Are you sure you want to remove this admin?')) return;
        try {
            await api.delete(`/auth/remove-admin/${id}`);
            setModal({ show: true, title: 'Removed', message: 'Admin removed successfully', type: 'success' });
            fetchAdmins();
        } catch (err) {
            setModal({ show: true, title: 'Error', message: err.response?.data?.error || err.message, type: 'error' });
        }
    };

    const maskEmail = (email) => {
        if (!email) return '';
        const [user, domain] = email.split('@');
        return `${user[0]}***@${domain}`;
    };

    const handleUploadGalleryItem = async (e) => {
        e.preventDefault();
        if (!newGalleryImage) return alert('Please select an image');

        const formData = new FormData();
        formData.append('image', newGalleryImage);
        formData.append('caption', newGalleryCaption);

        setGalleryLoading(true);
        try {
            await api.post('/gallery', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setNewGalleryImage(null);
            setNewGalleryCaption('');
            setModal({ show: true, title: 'Success', message: 'Image uploaded successfully', type: 'success' });
            fetchGalleryItems();
        } catch (err) {
            console.error('Gallery upload error:', err);
            setModal({
                show: true,
                title: 'Error',
                message: err.response?.data?.error || err.message || 'Failed to upload image',
                type: 'error'
            });
        } finally {
            setGalleryLoading(false);
        }
    };

    const handleDeleteGalleryItem = async (id) => {
        if (!window.confirm('Are you sure you want to delete this image?')) return;
        try {
            await api.delete(`/gallery/${id}`);
            fetchGalleryItems();
            setModal({ show: true, title: 'Success', message: 'Image deleted successfully', type: 'success' });
        } catch (err) {
            setModal({ show: true, title: 'Error', message: 'Failed to delete image', type: 'error' });
        }
    };

    const handleUpdateGalleryItem = async (id, updates) => {
        try {
            await api.put(`/gallery/${id}`, updates);
            fetchGalleryItems();
        } catch (err) {
            console.error('Failed to update item', err);
        }
    };

    const handleUploadWorkItem = async (e) => {
        e.preventDefault();
        if (!newWorkImage) return alert('Please select an image');

        const formData = new FormData();
        formData.append('image', newWorkImage);
        formData.append('title', newWorkTitle);
        formData.append('description', newWorkDescription);

        setWorkLoading(true);
        try {
            await api.post('/work', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setNewWorkImage(null);
            setNewWorkTitle('');
            setNewWorkDescription('');
            setModal({ show: true, title: 'Success', message: 'Work item uploaded successfully', type: 'success' });
            fetchWorkItems();
        } catch (err) {
            console.error('Work upload error:', err);
            setModal({
                show: true,
                title: 'Error',
                message: err.response?.data?.error || err.message || 'Failed to upload work item',
                type: 'error'
            });
        } finally {
            setWorkLoading(false);
        }
    };

    const handleDeleteWorkItem = async (id) => {
        if (!window.confirm('Are you sure you want to delete this work item?')) return;
        try {
            await api.delete(`/work/${id}`);
            fetchWorkItems();
            setModal({ show: true, title: 'Success', message: 'Work item deleted successfully', type: 'success' });
        } catch (err) {
            setModal({ show: true, title: 'Error', message: 'Failed to delete work item', type: 'error' });
        }
    };

    // Filter tasks based on search
    const filteredTasks = tasks.filter(task =>
        (task.user?.username || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const pendingTasks = filteredTasks.filter(t => t.status === 'pending');
    const completedTasks = filteredTasks.filter(t => t.status === 'completed');

    const TaskTable = ({ tasks, title, color }) => (
        <div className="card fade-in" style={{ height: '100%' }}>
            <h3 style={{ marginBottom: '1.5rem', borderBottom: `1px solid ${color}`, paddingBottom: '0.5rem', color: color }}>
                {title} ({tasks.length})
            </h3>
            <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 0.5rem', color: 'var(--text-color)' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', color: '#8b949e', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            <th style={{ padding: '0.5rem' }}>ID</th>
                            <th style={{ padding: '0.5rem' }}>Image</th>
                            <th style={{ padding: '0.5rem' }}>User</th>
                            <th style={{ padding: '0.5rem' }}>Instructions</th>
                            <th style={{ padding: '0.5rem' }}>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map(task => (
                            <tr
                                key={task.id}
                                onClick={() => setSelectedTask(task)}
                                style={{
                                    background: 'rgba(255,255,255,0.02)',
                                    transition: 'background 0.2s',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                            >
                                <td style={{ padding: '0.75rem', borderTopLeftRadius: '8px', borderBottomLeftRadius: '8px', fontSize: '0.9rem' }}>#{task.taskId || task.id.substring(task.id.length - 4)}</td>
                                <td style={{ padding: '0.75rem' }}>
                                    <img
                                        src={`http://localhost:5000/${task.originalImagePath}`}
                                        alt="Task"
                                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                                    />
                                </td>
                                <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>{task.user?.username || 'Unknown'}</td>
                                <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
                                    {task.instructions.length > 50 ? task.instructions.substring(0, 50) + '...' : task.instructions}
                                </td>
                                <td style={{ padding: '0.75rem', fontSize: '0.9rem', borderTopRightRadius: '8px', borderBottomRightRadius: '8px' }}>
                                    {new Date(task.createdAt).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                        {tasks.length === 0 && (
                            <tr>
                                <td colSpan="3" style={{ textAlign: 'center', padding: '2rem', color: '#8b949e' }}>No tasks found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div className="container" style={{ width: '90%', maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
            <Modal
                show={modal.show}
                title={modal.title}
                message={modal.message}
                type={modal.type}
                onClose={() => setModal({ ...modal, show: false })}
            />
            <TaskDetailsModal
                task={selectedTask}
                onClose={() => setSelectedTask(null)}
                onUpdate={handleTaskUpdate}
                onDelete={handleDeleteTask}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>Admin Dashboard</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className={view === 'tasks' ? 'btn' : 'btn-outline'}
                        onClick={() => setView('tasks')}
                    >
                        Tasks
                    </button>
                    <button
                        className={view === 'admins' ? 'btn' : 'btn-outline'}
                        onClick={() => setView('admins')}
                    >
                        Manage Admins
                    </button>
                    <button
                        className={view === 'gallery' ? 'btn' : 'btn-outline'}
                        onClick={() => setView('gallery')}
                    >
                        Gallery
                    </button>
                    <button
                        className={view === 'work' ? 'btn' : 'btn-outline'}
                        onClick={() => setView('work')}
                    >
                        Work Showcase
                    </button>
                    <button
                        className={view === 'profile' ? 'btn' : 'btn-outline'}
                        onClick={() => setView('profile')}
                    >
                        Profile
                    </button>
                </div>
            </div>

            {view === 'tasks' ? (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem', gap: '1rem' }}>
                        <div style={{ display: 'flex', background: '#30363d', borderRadius: '30px', padding: '0.25rem' }}>
                            <button
                                onClick={() => setTaskFilter('pending')}
                                style={{
                                    background: taskFilter === 'pending' ? '#db6d28' : 'transparent',
                                    color: taskFilter === 'pending' ? '#fff' : '#8b949e',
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
                                    background: taskFilter === 'completed' ? '#3fb950' : 'transparent',
                                    color: taskFilter === 'completed' ? '#fff' : '#8b949e',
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
                        <input
                            type="text"
                            placeholder="Search requests by username..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{
                                padding: '0.75rem 1.5rem',
                                borderRadius: '30px',
                                border: '1px solid #30363d',
                                background: 'rgba(255,255,255,0.05)',
                                color: '#c9d1d9',
                                outline: 'none',
                                width: '300px',
                                fontSize: '1rem',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                            }}
                        />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                        {taskFilter === 'pending' ? (
                            <TaskTable tasks={pendingTasks} title="Pending Requests" color="#db6d28" />
                        ) : (
                            <TaskTable tasks={completedTasks} title="Completed Requests" color="#3fb950" />
                        )}
                    </div>
                </div>
            ) : view === 'admins' ? (
                <div style={{ display: 'grid', gap: '2rem' }}>
                    <div className="card">
                        <h3>Existing Admins</h3>
                        {/* ... Existing Admins Table ... */}
                        <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-color)' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid #30363d', textAlign: 'left' }}>
                                        <th style={{ padding: '0.75rem' }}>Username</th>
                                        <th style={{ padding: '0.75rem' }}>Email</th>
                                        <th style={{ padding: '0.75rem' }}>Role</th>
                                        <th style={{ padding: '0.75rem' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {admins.map(admin => (
                                        <tr key={admin._id} style={{ borderBottom: '1px solid #21262d' }}>
                                            <td style={{ padding: '0.75rem' }}>{admin.username}</td>
                                            <td style={{ padding: '0.75rem' }}>{maskEmail(admin.email)}</td>
                                            <td style={{ padding: '0.75rem' }}>
                                                {admin.isRoot ? <span style={{ color: 'gold' }}>Root Admin</span> : 'Admin'}
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                {!admin.isRoot && (
                                                    <button
                                                        onClick={() => handleRemoveAdmin(admin._id || admin.id)}
                                                        className="btn-outline"
                                                        style={{ borderColor: '#d73a49', color: '#d73a49', padding: '0.25rem 0.5rem' }}
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="card">
                        <h3>Add New Admin</h3>
                        <form onSubmit={handleAddAdmin} style={{ marginTop: '1rem', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group">
                                <label>Username</label>
                                <input value={newAdminUser} onChange={e => setNewAdminUser(e.target.value)} required disabled={step === 2} />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" value={newAdminEmail} onChange={e => setNewAdminEmail(e.target.value)} required disabled={step === 2} />
                            </div>
                            <div className="form-group">
                                <label>Password</label>
                                <input type="password" value={newAdminPass} onChange={e => setNewAdminPass(e.target.value)} required disabled={step === 2} />
                            </div>
                            {step === 2 && (
                                <div className="form-group">
                                    <label>Enter OTP</label>
                                    <input value={otp} onChange={e => setOtp(e.target.value)} required placeholder="6-digit code" />
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="submit" className="btn" disabled={loading}>
                                    {loading
                                        ? (step === 1 ? 'Sending OTP...' : 'Verifying...')
                                        : (step === 1 ? 'Send OTP' : 'Verify & Add')
                                    }
                                </button>
                                {step === 2 && (
                                    <button type="button" className="btn-outline" onClick={() => setStep(1)}>Cancel</button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            ) : view === 'gallery' ? (
                <div style={{ display: 'grid', gap: '2rem' }}>
                    <div className="card">
                        <h3>Add Gallery Image</h3>
                        <form onSubmit={handleUploadGalleryItem} style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={e => setNewGalleryImage(e.target.files[0])}
                                    required
                                    style={{ padding: '0.5rem' }}
                                />
                            </div>
                            <div className="form-group" style={{ flex: 2 }}>
                                <label>Caption (Optional)</label>
                                <input
                                    type="text"
                                    value={newGalleryCaption}
                                    onChange={e => setNewGalleryCaption(e.target.value)}
                                    placeholder="Enter caption..."
                                />
                            </div>
                            <button type="submit" className="btn" disabled={galleryLoading}>
                                {galleryLoading ? 'Uploading...' : 'Upload Image'}
                            </button>
                        </form>
                    </div>

                    <div className="card">
                        <h3>Gallery Items</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
                            {galleryItems.map(item => (
                                <div key={item._id} style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    position: 'relative',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}>
                                    <img
                                        src={`http://localhost:5000/${item.imageUrl}`}
                                        alt={item.caption}
                                        style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                                    />
                                    <div style={{ padding: '1rem' }}>
                                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#c9d1d9' }}>
                                            {item.caption || 'No Caption'}
                                        </p>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', cursor: 'pointer' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={item.isActive}
                                                    onChange={e => handleUpdateGalleryItem(item._id, { isActive: e.target.checked })}
                                                />
                                                Active
                                            </label>
                                            <button
                                                onClick={() => handleDeleteGalleryItem(item._id)}
                                                style={{ background: 'none', border: 'none', color: '#d73a49', cursor: 'pointer' }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '2rem' }}>
                    <div className="card">
                        <h3>Add Work Item</h3>
                        <form onSubmit={handleUploadWorkItem} style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group">
                                <label>Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={e => setNewWorkImage(e.target.files[0])}
                                    required
                                    style={{ padding: '0.5rem' }}
                                />
                            </div>
                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    value={newWorkTitle}
                                    onChange={e => setNewWorkTitle(e.target.value)}
                                    placeholder="e.g., Portrait Retouching"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={newWorkDescription}
                                    onChange={e => setNewWorkDescription(e.target.value)}
                                    placeholder="Brief description of the work..."
                                    required
                                    rows="3"
                                    style={{ width: '100%', padding: '0.8rem', borderRadius: '4px', border: '1px solid #30363d', background: '#0d1117', color: '#fff' }}
                                />
                            </div>
                            <button type="submit" className="btn" disabled={workLoading}>
                                {workLoading ? 'Uploading...' : 'Upload Work Item'}
                            </button>
                        </form>
                    </div>

                    <div className="card">
                        <h3>Work Showcase Items</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
                            {workItems.map(item => (
                                <div key={item._id} style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    position: 'relative',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}>
                                    <img
                                        src={`http://localhost:5000/${item.imageUrl}`}
                                        alt={item.title}
                                        style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                                    />
                                    <div style={{ padding: '1rem' }}>
                                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#e6edf3' }}>{item.title}</h4>
                                        <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: '#8b949e', lineHeight: '1.4' }}>
                                            {item.description}
                                        </p>
                                        <button
                                            onClick={() => handleDeleteWorkItem(item._id)}
                                            style={{ background: 'none', border: 'none', color: '#d73a49', cursor: 'pointer', fontSize: '0.9rem' }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
