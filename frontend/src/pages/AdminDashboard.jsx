import React, { useEffect, useState } from 'react';
import api from '../api';
import Modal from '../components/Modal';
import TaskDetailsModal from '../components/TaskDetailsModal';

const AdminDashboard = () => {
    const [view, setView] = useState('tasks'); // 'tasks', 'admins', 'gallery', 'work', 'profile'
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
                                        style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }}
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
                                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#8b949e' }}>No requests found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div className="container" style={{ paddingTop: '8rem', width: '85%', maxWidth: '1600px' }}>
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

            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Admin Dashboard</h2>

                {/* Navigation Tabs */}
                <div className="nav-tabs">
                    <button className={`nav-tab ${view === 'tasks' ? 'active' : ''}`} onClick={() => setView('tasks')}>Requests</button>
                    <button className={`nav-tab ${view === 'admins' ? 'active' : ''}`} onClick={() => setView('admins')}>Admins</button>
                    <button className={`nav-tab ${view === 'gallery' ? 'active' : ''}`} onClick={() => setView('gallery')}>Gallery</button>
                    <button className={`nav-tab ${view === 'work' ? 'active' : ''}`} onClick={() => setView('work')}>Work Showcase</button>
                    <button className={`nav-tab ${view === 'profile' ? 'active' : ''}`} onClick={() => setView('profile')}>My Profile</button>
                </div>
            </div>

            {view === 'tasks' && (
                <div className="fade-in">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', alignItems: 'center' }}>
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
                        <input
                            type="text"
                            placeholder="Search requests..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{ width: '300px', borderRadius: '30px', paddingLeft: '1.2rem' }}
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
            )}

            {view === 'admins' && (
                <div className="grid-layout fade-in">
                    <div className="card">
                        <h3>Add New Admin</h3>
                        <p style={{ color: '#8b949e', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Create a new administrator account.</p>
                        <form onSubmit={handleAddAdmin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Username</label>
                                <input value={newAdminUser} onChange={e => setNewAdminUser(e.target.value)} required disabled={step === 2} />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Email</label>
                                <input type="email" value={newAdminEmail} onChange={e => setNewAdminEmail(e.target.value)} required disabled={step === 2} />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Password</label>
                                <input type="password" value={newAdminPass} onChange={e => setNewAdminPass(e.target.value)} required disabled={step === 2} />
                            </div>
                            {step === 2 && (
                                <div className="form-group" style={{ margin: 0 }}>
                                    <label>Enter OTP</label>
                                    <input value={otp} onChange={e => setOtp(e.target.value)} required placeholder="6-digit code" />
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn" disabled={loading} style={{ flex: 1 }}>
                                    {loading ? 'Processing...' : (step === 1 ? 'Send OTP' : 'Verify & Add')}
                                </button>
                                {step === 2 && (
                                    <button type="button" className="btn-outline" onClick={() => setStep(1)}>Cancel</button>
                                )}
                            </div>
                        </form>
                    </div>

                    <div className="card">
                        <h3>Existing Admins</h3>
                        <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-color)' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid #30363d', textAlign: 'left', color: '#8b949e', fontSize: '0.85rem' }}>
                                        <th style={{ padding: '1rem 0.5rem' }}>Username</th>
                                        <th style={{ padding: '1rem 0.5rem' }}>Email</th>
                                        <th style={{ padding: '1rem 0.5rem' }}>Role</th>
                                        <th style={{ padding: '1rem 0.5rem' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {admins.map(admin => (
                                        <tr key={admin._id} style={{ borderBottom: '1px solid #21262d' }}>
                                            <td style={{ padding: '1rem 0.5rem' }}>{admin.username}</td>
                                            <td style={{ padding: '1rem 0.5rem' }}>{maskEmail(admin.email)}</td>
                                            <td style={{ padding: '1rem 0.5rem' }}>
                                                {admin.isRoot ? <span className="badge" style={{ background: 'gold', color: '#000' }}>Root</span> : 'Admin'}
                                            </td>
                                            <td style={{ padding: '1rem 0.5rem' }}>
                                                {!admin.isRoot && (
                                                    <button
                                                        onClick={() => handleRemoveAdmin(admin._id || admin.id)}
                                                        className="btn-outline"
                                                        style={{ borderColor: '#d73a49', color: '#d73a49', padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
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
                </div>
            )}

            {view === 'gallery' && (
                <div className="grid-layout fade-in">
                    <div className="card">
                        <h3>Add Gallery Image</h3>
                        <form onSubmit={handleUploadGalleryItem} style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={e => setNewGalleryImage(e.target.files[0])}
                                    required
                                    style={{ padding: '0.5rem' }}
                                />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Caption</label>
                                <input
                                    type="text"
                                    value={newGalleryCaption}
                                    onChange={e => setNewGalleryCaption(e.target.value)}
                                    placeholder="Enter caption..."
                                />
                            </div>
                            <button type="submit" className="btn" disabled={galleryLoading} style={{ marginTop: '1rem' }}>
                                {galleryLoading ? 'Uploading...' : 'Upload Image'}
                            </button>
                        </form>
                    </div>

                    <div className="card">
                        <h3>Gallery Items</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
                            {galleryItems.map(item => (
                                <div key={item._id} style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}>
                                    <div style={{ height: '150px', overflow: 'hidden' }}>
                                        <img
                                            src={`http://localhost:5000/${item.imageUrl}`}
                                            alt={item.caption}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                                            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                        />
                                    </div>
                                    <div style={{ padding: '1rem' }}>
                                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#c9d1d9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {item.caption || 'No Caption'}
                                        </p>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', cursor: 'pointer', color: '#8b949e' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={item.isActive}
                                                    onChange={e => handleUpdateGalleryItem(item._id, { isActive: e.target.checked })}
                                                />
                                                Active
                                            </label>
                                            <button
                                                onClick={() => handleDeleteGalleryItem(item._id)}
                                                style={{ background: 'none', border: 'none', color: '#d73a49', cursor: 'pointer', fontSize: '0.8rem' }}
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
            )}

            {view === 'work' && (
                <div className="grid-layout fade-in">
                    <div className="card">
                        <h3>Add Work Item</h3>
                        <form onSubmit={handleUploadWorkItem} style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={e => setNewWorkImage(e.target.files[0])}
                                    required
                                    style={{ padding: '0.5rem' }}
                                />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Title</label>
                                <input
                                    type="text"
                                    value={newWorkTitle}
                                    onChange={e => setNewWorkTitle(e.target.value)}
                                    placeholder="e.g., Portrait Retouching"
                                    required
                                />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Description</label>
                                <textarea
                                    value={newWorkDescription}
                                    onChange={e => setNewWorkDescription(e.target.value)}
                                    placeholder="Brief description..."
                                    required
                                    rows="3"
                                />
                            </div>
                            <button type="submit" className="btn" disabled={workLoading} style={{ marginTop: '1rem' }}>
                                {workLoading ? 'Uploading...' : 'Upload Work Item'}
                            </button>
                        </form>
                    </div>

                    <div className="card">
                        <h3>Work Showcase Items</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
                            {workItems.map(item => (
                                <div key={item._id} style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}>
                                    <div style={{ height: '180px', overflow: 'hidden' }}>
                                        <img
                                            src={`http://localhost:5000/${item.imageUrl}`}
                                            alt={item.title}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                                            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                        />
                                    </div>
                                    <div style={{ padding: '1rem' }}>
                                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#e6edf3', fontSize: '1rem' }}>{item.title}</h4>
                                        <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#8b949e', lineHeight: '1.4', height: '40px', overflow: 'hidden' }}>
                                            {item.description}
                                        </p>
                                        <button
                                            onClick={() => handleDeleteWorkItem(item._id)}
                                            style={{ background: 'none', border: 'none', color: '#d73a49', cursor: 'pointer', fontSize: '0.85rem', padding: 0 }}
                                        >
                                            Delete Item
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {view === 'profile' && (
                <div className="card fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <div style={{
                            width: '120px', height: '120px', borderRadius: '50%', overflow: 'hidden',
                            border: '4px solid var(--primary-color)', margin: '0 auto 1rem auto',
                            background: '#1c2128'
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
                        <h3>{user?.username}</h3>
                        <p style={{ color: '#8b949e' }}>{user?.email}</p>
                    </div>

                    <form onSubmit={handleProfileUpload}>
                        <div className="form-group">
                            <label>Update Profile Picture</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={e => setNewProfilePic(e.target.files[0])}
                                style={{ padding: '0.5rem' }}
                            />
                        </div>
                        <button type="submit" className="btn" disabled={profileLoading} style={{ width: '100%' }}>
                            {profileLoading ? 'Uploading...' : 'Save Changes'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
