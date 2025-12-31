import React, { useEffect, useState } from 'react';
import api from '../api';

const AdminDashboard = () => {
    const [view, setView] = useState('tasks'); // 'tasks' or 'admins'
    const [tasks, setTasks] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [editingTask, setEditingTask] = useState(null);
    const [file, setFile] = useState(null);

    // New Admin Form State
    const [newAdminUser, setNewAdminUser] = useState('');
    const [newAdminEmail, setNewAdminEmail] = useState('');
    const [newAdminPass, setNewAdminPass] = useState('');

    useEffect(() => {
        if (view === 'tasks') fetchTasks();
        if (view === 'admins') fetchAdmins();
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

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file || !editingTask) return;

        const formData = new FormData();
        formData.append('editedImage', file);

        try {
            await api.put(`/tasks/${editingTask}/complete`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setEditingTask(null);
            setFile(null);
            fetchTasks();
            alert('Task completed!');
        } catch (err) {
            alert('Failed to upload edited image');
        }
    };

    const handleAddAdmin = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/add-admin', {
                username: newAdminUser,
                email: newAdminEmail,
                password: newAdminPass
            });
            alert('Admin added successfully');
            setNewAdminUser('');
            setNewAdminEmail('');
            setNewAdminPass('');
            fetchAdmins();
        } catch (err) {
            alert('Failed to add admin: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleRemoveAdmin = async (id) => {
        if (!window.confirm('Are you sure you want to remove this admin?')) return;
        try {
            await api.delete(`/auth/remove-admin/${id}`);
            alert('Admin removed');
            fetchAdmins();
        } catch (err) {
            alert('Failed to remove admin: ' + (err.response?.data?.error || err.message));
        }
    };

    return (
        <div className="container">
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
                </div>
            </div>

            {view === 'tasks' ? (
                <div className="card fade-in">
                    <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>All Requests</h3>
                    <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 0.5rem', color: 'var(--text-color)' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', color: '#8b949e', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    <th style={{ padding: '0.75rem' }}>ID</th>
                                    <th style={{ padding: '0.75rem' }}>User</th>
                                    <th style={{ padding: '0.75rem' }}>Instructions</th>
                                    <th style={{ padding: '0.75rem' }}>Original</th>
                                    <th style={{ padding: '0.75rem' }}>Status</th>
                                    <th style={{ padding: '0.75rem' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map(task => (
                                    <tr key={task.id} style={{ background: 'rgba(255,255,255,0.02)', transition: 'background 0.2s' }}>
                                        <td style={{ padding: '1rem', borderTopLeftRadius: '8px', borderBottomLeftRadius: '8px' }}>#{task.id}</td>
                                        <td style={{ padding: '1rem' }}>{task.UserId}</td>
                                        <td style={{ padding: '1rem' }}>{task.instructions}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <a href={`http://localhost:5000/${task.originalImagePath}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'none', borderBottom: '1px dashed var(--primary-color)' }}>View Image</a>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.85rem',
                                                fontWeight: 'bold',
                                                background: task.status === 'completed' ? 'rgba(46, 160, 67, 0.2)' : 'rgba(219, 109, 40, 0.2)',
                                                color: task.status === 'completed' ? '#3fb950' : '#db6d28',
                                                border: `1px solid ${task.status === 'completed' ? 'rgba(46, 160, 67, 0.4)' : 'rgba(219, 109, 40, 0.4)'}`
                                            }}>{task.status}</span>
                                        </td>
                                        <td style={{ padding: '1rem', borderTopRightRadius: '8px', borderBottomRightRadius: '8px' }}>
                                            {task.status === 'pending' ? (
                                                editingTask === task.id ? (
                                                    <form onSubmit={handleUpload} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                        <input type="file" onChange={e => setFile(e.target.files[0])} required style={{ width: '200px', fontSize: '0.8rem' }} />
                                                        <button type="submit" className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Upload</button>
                                                        <button type="button" onClick={() => setEditingTask(null)} className="btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Cancel</button>
                                                    </form>
                                                ) : (
                                                    <button onClick={() => setEditingTask(task.id)} className="btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Complete</button>
                                                )
                                            ) : (
                                                <a href={`http://localhost:5000/${task.editedImagePath}`} target="_blank" rel="noopener noreferrer" style={{ color: '#3fb950', textDecoration: 'none', fontWeight: 'bold' }}>View Result ✨</a>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '2rem' }}>
                    <div className="card">
                        <h3>Existing Admins</h3>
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
                                            <td style={{ padding: '0.75rem' }}>{admin.email}</td>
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
                                <input value={newAdminUser} onChange={e => setNewAdminUser(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" value={newAdminEmail} onChange={e => setNewAdminEmail(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Password</label>
                                <input type="password" value={newAdminPass} onChange={e => setNewAdminPass(e.target.value)} required />
                            </div>
                            <button type="submit" className="btn" style={{ alignSelf: 'flex-start' }}>Add Admin</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
