import React, { useState } from 'react';
import api from '../api';

const TaskDetailsModal = ({ task, onClose, onUpdate, onDelete }) => {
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

    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
            onDelete(task.id);
            onClose();
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, backdropFilter: 'blur(8px)',
            animation: 'fadeIn 0.2s ease-out'
        }}>
            <div style={{
                background: '#0d1117', border: '1px solid #30363d', borderRadius: '16px',
                width: '90%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto',
                boxShadow: '0 24px 48px rgba(0,0,0,0.6)', color: '#c9d1d9',
                display: 'flex', flexDirection: 'column'
            }}>
                {/* Header */}
                <div style={{
                    padding: '1.5rem 2rem', borderBottom: '1px solid #30363d',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                    background: '#161b22', borderTopLeftRadius: '16px', borderTopRightRadius: '16px'
                }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600', color: '#f0f6fc' }}>
                                Task #{task.taskId || task.id.substring(task.id.length - 6)}
                            </h2>
                            <span style={{
                                padding: '0.15rem 0.65rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '600',
                                border: `1px solid ${task.status === 'completed' ? 'rgba(56, 139, 253, 0.4)' : 'rgba(219, 109, 40, 0.4)'}`,
                                color: task.status === 'completed' ? '#58a6ff' : '#db6d28',
                                background: task.status === 'completed' ? 'rgba(56, 139, 253, 0.1)' : 'rgba(219, 109, 40, 0.1)'
                            }}>
                                {task.status.toUpperCase()}
                            </span>
                        </div>
                        <div style={{ color: '#8b949e', fontSize: '0.85rem' }}>
                            Submitted on {formatDate(task.createdAt)}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button
                            onClick={handleDelete}
                            className="btn-outline"
                            style={{
                                borderColor: 'rgba(248, 81, 73, 0.4)',
                                color: '#f85149',
                                padding: '0.4rem 0.8rem',
                                fontSize: '0.85rem',
                                display: 'flex', alignItems: 'center', gap: '0.4rem',
                                borderRadius: '6px',
                                background: 'transparent',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(248, 81, 73, 0.1)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M6.5 1.75a.25.25 0 01.25-.25h2.5a.25.25 0 01.25.25V3h-3V1.75zm4.5 0V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zM4.496 6.675A.75.75 0 015 6h6a.75.75 0 01.5.75v5.5a.75.75 0 01-.75.75h-5a.75.75 0 01-.75-.75v-5.5zM11 5H5v7h6V5z"></path></svg>
                            Delete
                        </button>
                        <button
                            onClick={onClose}
                            style={{
                                background: 'transparent', border: 'none', color: '#8b949e',
                                cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center'
                            }}
                        >
                            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor"><path d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z"></path></svg>
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* User & Instructions */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                        <div>
                            <h3 style={{ fontSize: '0.85rem', color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                Requested By
                            </h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{
                                    width: '36px', height: '36px', borderRadius: '50%', background: '#30363d',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1rem', fontWeight: 'bold', color: '#c9d1d9'
                                }}>
                                    {task.user?.username?.[0]?.toUpperCase() || 'U'}
                                </div>
                                <div style={{ fontWeight: '600', color: '#f0f6fc' }}>
                                    {task.user?.username || 'Unknown User'}
                                </div>
                            </div>
                        </div>
                        <div>
                            <h3 style={{ fontSize: '0.85rem', color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                Instructions
                            </h3>
                            <div style={{
                                background: 'rgba(255,255,255,0.03)', border: '1px solid #30363d', borderRadius: '8px',
                                padding: '1rem', fontSize: '0.95rem', lineHeight: '1.6', color: '#c9d1d9'
                            }}>
                                {task.instructions}
                            </div>
                        </div>
                    </div>

                    {/* Images Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: task.status === 'completed' ? '1fr 1fr' : '1fr', gap: '2rem', marginTop: '1rem' }}>

                        {/* Original Image */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '0.85rem', color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem', width: '100%', textAlign: 'left' }}>
                                Original Image
                            </h3>
                            <div style={{
                                width: '100%', maxWidth: '300px', background: '#0d1117',
                                borderRadius: '8px', border: '1px solid #30363d', padding: '0.5rem'
                            }}>
                                <a href={`http://localhost:5000/${task.originalImagePath}`} target="_blank" rel="noopener noreferrer">
                                    <img
                                        src={`http://localhost:5000/${task.originalImagePath}`}
                                        alt="Original"
                                        style={{ width: '100%', borderRadius: '4px', display: 'block' }}
                                    />
                                </a>
                            </div>
                            <a
                                href={`http://localhost:5000/${task.originalImagePath}`}
                                download
                                style={{
                                    marginTop: '1rem',
                                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                                    padding: '0.5rem 1rem', fontSize: '0.85rem', fontWeight: '500',
                                    color: '#58a6ff', background: 'rgba(56, 139, 253, 0.1)',
                                    border: '1px solid rgba(56, 139, 253, 0.4)', borderRadius: '6px',
                                    textDecoration: 'none', transition: 'all 0.2s'
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(56, 139, 253, 0.2)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(56, 139, 253, 0.1)'}
                            >
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2.75 14A1.75 1.75 0 011 12.25v-2.5a.75.75 0 011.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 00.25-.25v-2.5a.75.75 0 011.5 0v2.5A1.75 1.75 0 0113.25 14H2.75zM8 10a.75.75 0 01-.75-.75V3.31l-1.97 1.97a.75.75 0 11-1.06-1.06l3.25-3.25a.75.75 0 011.06 0l3.25 3.25a.75.75 0 11-1.06 1.06L8.75 3.31v5.94A.75.75 0 018 10z"></path></svg>
                                Download Original
                            </a>
                        </div>

                        {/* Final Result or Upload */}
                        {task.status === 'completed' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <h3 style={{ fontSize: '0.85rem', color: '#3fb950', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem', width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z"></path></svg>
                                    Final Result
                                </h3>
                                <div style={{
                                    width: '100%', maxWidth: '300px', background: '#0d1117',
                                    borderRadius: '8px', border: '1px solid #238636', padding: '0.5rem',
                                    boxShadow: '0 0 20px rgba(35, 134, 54, 0.15)'
                                }}>
                                    <a href={`http://localhost:5000/${task.editedImagePath}`} target="_blank" rel="noopener noreferrer">
                                        <img
                                            src={`http://localhost:5000/${task.editedImagePath}`}
                                            alt="Edited"
                                            style={{ width: '100%', borderRadius: '4px', display: 'block' }}
                                        />
                                    </a>
                                </div>
                                <a
                                    href={`http://localhost:5000/${task.editedImagePath}`}
                                    download
                                    style={{
                                        marginTop: '1rem',
                                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                                        padding: '0.5rem 1rem', fontSize: '0.85rem', fontWeight: '500',
                                        color: '#2ea043', background: 'rgba(46, 160, 67, 0.1)',
                                        border: '1px solid rgba(46, 160, 67, 0.4)', borderRadius: '6px',
                                        textDecoration: 'none', transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(46, 160, 67, 0.2)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(46, 160, 67, 0.1)'}
                                >
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2.75 14A1.75 1.75 0 011 12.25v-2.5a.75.75 0 011.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 00.25-.25v-2.5a.75.75 0 011.5 0v2.5A1.75 1.75 0 0113.25 14H2.75zM8 10a.75.75 0 01-.75-.75V3.31l-1.97 1.97a.75.75 0 11-1.06-1.06l3.25-3.25a.75.75 0 011.06 0l3.25 3.25a.75.75 0 11-1.06 1.06L8.75 3.31v5.94A.75.75 0 018 10z"></path></svg>
                                    Download Result
                                </a>
                            </div>
                        ) : (
                            <div style={{ borderTop: '1px solid #30363d', paddingTop: '2rem', marginTop: '1rem' }}>
                                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#c9d1d9' }}>Upload Completed Work</h3>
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
                                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                                padding: '2.5rem', border: '2px dashed #30363d', borderRadius: '12px',
                                                cursor: 'pointer', transition: 'all 0.2s',
                                                background: file ? 'rgba(46, 160, 67, 0.05)' : 'rgba(255,255,255,0.01)',
                                                borderColor: file ? '#2ea043' : '#30363d'
                                            }}
                                            onMouseEnter={e => !file && (e.currentTarget.style.borderColor = '#8b949e')}
                                            onMouseLeave={e => !file && (e.currentTarget.style.borderColor = '#30363d')}
                                        >
                                            {file ? (
                                                <div style={{ textAlign: 'center' }}>
                                                    <img
                                                        src={URL.createObjectURL(file)}
                                                        alt="Preview"
                                                        style={{ maxHeight: '120px', borderRadius: '6px', marginBottom: '1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                                                    />
                                                    <p style={{ margin: 0, color: '#c9d1d9', fontSize: '0.9rem', fontWeight: '500' }}>{file.name}</p>
                                                    <p style={{ margin: '0.5rem 0 0', color: '#2ea043', fontSize: '0.8rem' }}>Click to change</p>
                                                </div>
                                            ) : (
                                                <div style={{ textAlign: 'center', color: '#8b949e' }}>
                                                    <svg width="32" height="32" viewBox="0 0 16 16" fill="currentColor" style={{ marginBottom: '0.75rem', opacity: 0.7 }}><path d="M1.75 2.5a.25.25 0 00-.25.25v10.5c0 .138.112.25.25.25h.94a.76.76 0 01.03-.03l6.077-6.078a1.75 1.75 0 012.412-.06L14.5 10.31V2.75a.25.25 0 00-.25-.25H1.75zm12.5 11H4.81l5.648-5.646a.25.25 0 01.355.009l3.437 3.437V13.5zM1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0113.25 15H2.75A1.75 1.75 0 011 13.25V2.75z"></path></svg>
                                                    <p style={{ margin: 0, fontSize: '0.95rem' }}>Drag and drop or click to upload</p>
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
                                                background: '#238636', justifyContent: 'center', padding: '0.75rem',
                                                fontSize: '1rem', fontWeight: '600', marginTop: '0.5rem'
                                            }}
                                        >
                                            {loading ? 'Uploading...' : 'Upload & Complete Task'}
                                        </button>
                                    )}
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskDetailsModal;
