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
            )}
        </div>
    );
};

export default AdminDashboard;
