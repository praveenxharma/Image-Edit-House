import React, { useEffect, useState } from 'react';
import api from '../api';

const UserDashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [instructions, setInstructions] = useState('');
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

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
        </div>
    );
};

export default UserDashboard;
