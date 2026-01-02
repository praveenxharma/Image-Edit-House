import React, { useState } from 'react';
import api from '../api';

const TaskDetailsModal = ({ task, onClose, onUpdate }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);

    if (!task) return null;

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        setLoading(true);
        const formData = new FormData();
        formData.append('editedImage', file);

        try {
            await api.put(`/tasks/${task.id}/complete`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            onUpdate('Success', 'Task completed successfully!');
            onClose();
        } catch (err) {
            onUpdate('Error', 'Failed to upload edited image');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, backdropFilter: 'blur(5px)'
        }}>
            <div style={{
                background: '#161b22', border: '1px solid #30363d', borderRadius: '12px',
                padding: '2rem', maxWidth: '800px', width: '90%', maxHeight: '90vh', overflowY: 'auto',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)', color: '#c9d1d9'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Task Details #{task.id}</h2>
                    <button onClick={onClose} className="btn-outline" style={{ border: 'none', fontSize: '1.5rem', padding: '0 0.5rem' }}>&times;</button>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <p style={{ color: '#8b949e', fontSize: '0.9rem', marginBottom: '0.5rem' }}>REQUESTED BY</p>
                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{task.user?.username || 'Unknown User'}</div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <p style={{ color: '#8b949e', fontSize: '0.9rem', marginBottom: '0.5rem' }}>INSTRUCTIONS</p>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '6px', lineHeight: '1.5' }}>
                        {task.instructions}
                    </div>
                </div>

                <div style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: task.status === 'completed' ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                    <div>
                        <p style={{ color: '#8b949e', fontSize: '0.9rem', marginBottom: '0.5rem' }}>ORIGINAL IMAGE</p>
                        <a href={`http://localhost:5000/${task.originalImagePath}`} target="_blank" rel="noopener noreferrer">
                            <img
                                src={`http://localhost:5000/${task.originalImagePath}`}
                                alt="Original"
                                style={{ width: '100%', borderRadius: '6px', border: '1px solid #30363d' }}
                            />
                        </a>
                    </div>
                    {task.status === 'completed' && (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <p style={{ color: '#3fb950', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 'bold', letterSpacing: '0.05em' }}>✨ FINAL RESULT</p>
                            <a href={`http://localhost:5000/${task.editedImagePath}`} target="_blank" rel="noopener noreferrer" style={{ display: 'block', transition: 'transform 0.2s' }}>
                                <img
                                    src={`http://localhost:5000/${task.editedImagePath}`}
                                    alt="Edited"
                                    style={{
                                        width: '100%',
                                        borderRadius: '8px',
                                        border: '2px solid #3fb950',
                                        boxShadow: '0 0 30px rgba(63, 185, 80, 0.2)'
                                    }}
                                />
                            </a>
                            <a
                                href={`http://localhost:5000/${task.editedImagePath}`}
                                download
                                className="btn"
                                style={{
                                    marginTop: '1rem',
                                    textAlign: 'center',
                                    textDecoration: 'none',
                                    background: '#238636',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem'
                                }}
                            >
                                <span>Download Image</span>
                                <span>⬇️</span>
                            </a>
                        </div>
                    )}
                </div>

                {task.status === 'pending' ? (
                    <div style={{ borderTop: '1px solid #30363d', paddingTop: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Complete Task</h3>
                        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type="file"
                                    id="file-upload"
                                    onChange={e => setFile(e.target.files[0])}
                                    required
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                />
                                <label
                                    htmlFor="file-upload"
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '2rem',
                                        border: '2px dashed #30363d',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        background: file ? 'rgba(63, 185, 80, 0.1)' : 'rgba(255,255,255,0.02)',
                                        borderColor: file ? '#3fb950' : '#30363d'
                                    }}
                                    onMouseEnter={e => !file && (e.currentTarget.style.borderColor = '#8b949e')}
                                    onMouseLeave={e => !file && (e.currentTarget.style.borderColor = '#30363d')}
                                >
                                    {file ? (
                                        <div style={{ textAlign: 'center' }}>
                                            <img
                                                src={URL.createObjectURL(file)}
                                                alt="Preview"
                                                style={{ maxHeight: '150px', borderRadius: '6px', marginBottom: '1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                                            />
                                            <p style={{ margin: 0, color: '#c9d1d9', fontSize: '0.9rem' }}>{file.name}</p>
                                            <p style={{ margin: '0.5rem 0 0', color: '#3fb950', fontSize: '0.8rem' }}>Click to change</p>
                                        </div>
                                    ) : (
                                        <div style={{ textAlign: 'center', color: '#8b949e' }}>
                                            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>📁</span>
                                            <p style={{ margin: 0 }}>Click to select edited image</p>
                                        </div>
                                    )}
                                </label>
                            </div>
                            {file && (
                                <button
                                    type="submit"
                                    className="btn"
                                    disabled={loading}
                                    style={{
                                        background: '#238636',
                                        justifyContent: 'center',
                                        padding: '0.75rem',
                                        fontSize: '1rem'
                                    }}
                                >
                                    {loading ? 'Uploading...' : 'Upload & Complete Task ✨'}
                                </button>
                            )}
                        </form>
                    </div>
                ) : (
                    <div style={{ borderTop: '1px solid #30363d', paddingTop: '1.5rem', textAlign: 'center', color: '#3fb950' }}>
                        <strong>✓ This task is completed</strong>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaskDetailsModal;
