import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const Home = () => {
    const [instructions, setInstructions] = useState('');
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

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
            alert('Task submitted successfully! Check your dashboard for status.');
        } catch (err) {
            alert('Failed to submit task: ' + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
            <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>
                Professional Image Editing <br />
                <span style={{ color: 'var(--primary-color)' }}>On Demand</span>
            </h1>
            <p style={{ fontSize: '1.2rem', color: '#8b949e', maxWidth: '600px', margin: '0 auto 2rem auto' }}>
                Upload your images, write your instructions, and let our experts handle the rest.
                Fast, professional, and hassle-free.
            </p>

            {!localStorage.getItem('token') ? (
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to="/login" className="btn" style={{ textDecoration: 'none', padding: '1rem 2rem', fontSize: '1.2rem' }}>
                        Get Started
                    </Link>
                </div>
            ) : (
                <div className="card fade-in" style={{
                    maxWidth: '900px',
                    margin: '3rem auto',
                    textAlign: 'left',
                    background: 'rgba(22, 27, 34, 0.6)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
                    padding: '2.5rem',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '4px',
                        background: 'linear-gradient(90deg, #3b82f6, #2563eb)'
                    }} />

                    <h3 style={{
                        marginBottom: '2rem',
                        textAlign: 'center',
                        fontSize: '2rem',
                        fontWeight: '800',
                        letterSpacing: '-0.03em',
                        color: 'var(--text-color)'
                    }}>
                        Start a <span style={{ color: 'var(--primary-color)' }}>New Project</span>
                    </h3>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                            {/* Step 1: Instructions */}
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                                    <span style={{
                                        background: 'rgba(59, 130, 246, 0.2)',
                                        color: '#60a5fa',
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.9rem',
                                        fontWeight: 'bold',
                                        marginRight: '0.75rem',
                                        border: '1px solid rgba(59, 130, 246, 0.3)'
                                    }}>1</span>
                                    <label style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-color)', margin: 0 }}>Describe your vision</label>
                                </div>
                                <textarea
                                    rows="6"
                                    value={instructions}
                                    onChange={e => setInstructions(e.target.value)}
                                    placeholder="E.g. Remove the background, make the colors pop, and add a soft shadow..."
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        background: 'rgba(0,0,0,0.2)',
                                        color: '#e6edf3',
                                        fontSize: '1rem',
                                        lineHeight: '1.6',
                                        resize: 'none',
                                        minHeight: '180px',
                                        transition: 'border-color 0.2s, box-shadow 0.2s'
                                    }}
                                    onFocus={e => {
                                        e.target.style.borderColor = 'var(--primary-color)';
                                        e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.2)';
                                    }}
                                    onBlur={e => {
                                        e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>

                            {/* Step 2: Upload */}
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                                    <span style={{
                                        background: 'var(--primary-color)',
                                        color: 'white',
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.9rem',
                                        fontWeight: 'bold',
                                        marginRight: '0.75rem',
                                        boxShadow: '0 0 10px rgba(59, 130, 246, 0.4)'
                                    }}>2</span>
                                    <label style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-color)', margin: 0 }}>Upload your image</label>
                                </div>
                                <div style={{ position: 'relative', height: '180px' }}>
                                    <input
                                        type="file"
                                        id="file-upload"
                                        accept="image/*"
                                        onChange={e => setImage(e.target.files[0])}
                                        style={{
                                            opacity: 0,
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: '100%',
                                            cursor: 'pointer',
                                            zIndex: 2
                                        }}
                                        required
                                    />
                                    <div style={{
                                        height: '100%',
                                        border: '2px dashed',
                                        borderColor: image ? 'var(--primary-color)' : 'rgba(255,255,255,0.2)',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: image ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.02)',
                                        transition: 'all 0.3s ease',
                                        cursor: 'pointer'
                                    }}>
                                        <div style={{
                                            fontSize: '3rem',
                                            marginBottom: '1rem',
                                            filter: image ? 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.5))' : 'grayscale(1)',
                                            transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                                        }}>
                                            {image ? '✨' : '☁️'}
                                        </div>
                                        {image ? (
                                            <div style={{ textAlign: 'center' }}>
                                                <span style={{ color: 'var(--primary-color)', fontWeight: 'bold', display: 'block', fontSize: '1.1rem' }}>Ready to Upload</span>
                                                <span style={{ color: '#8b949e', fontSize: '0.9rem' }}>{image.name}</span>
                                            </div>
                                        ) : (
                                            <div style={{ textAlign: 'center' }}>
                                                <span style={{ color: '#e6edf3', fontWeight: '500', display: 'block', marginBottom: '0.25rem' }}>Drop file here</span>
                                                <span style={{ color: '#8b949e', fontSize: '0.9rem' }}>or click to browse</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn"
                            disabled={loading}
                            style={{
                                width: '100%',
                                marginTop: '2.5rem',
                                padding: '1rem',
                                fontSize: '1.1rem',
                                fontWeight: '600',
                                borderRadius: '8px',
                                background: loading ? '#1d4ed8' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                boxShadow: '0 4px 20px rgba(59, 130, 246, 0.4)',
                                border: 'none',
                                transform: loading ? 'scale(0.98)' : 'scale(1)',
                                transition: 'all 0.2s',
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                            onMouseOver={!loading ? e => e.currentTarget.style.transform = 'translateY(-2px)' : null}
                            onMouseOut={!loading ? e => e.currentTarget.style.transform = 'translateY(0)' : null}
                        >
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    <span className="spinner" style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></span>
                                    Processing...
                                </span>
                            ) : (
                                'Submit Project 🚀'
                            )}
                        </button>
                    </form>
                </div>
            )}

            <div className="fade-in" style={{ marginTop: '5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                <div className="card" style={{ transition: 'transform 0.3s ease, border-color 0.3s', cursor: 'default' }}
                    onMouseOver={e => {
                        e.currentTarget.style.transform = 'translateY(-5px)';
                        e.currentTarget.style.borderColor = 'var(--primary-color)';
                    }}
                    onMouseOut={e => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = 'rgba(240, 246, 252, 0.1)';
                    }}>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.8rem', filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.4))' }}>🖼️</span>
                        Upload
                    </h3>
                    <p style={{ color: '#8b949e', lineHeight: '1.6' }}>Simply drag and drop your images. We support all major formats and ensure secure handling.</p>
                </div>
                <div className="card" style={{ transition: 'transform 0.3s ease, border-color 0.3s', cursor: 'default' }}
                    onMouseOver={e => {
                        e.currentTarget.style.transform = 'translateY(-5px)';
                        e.currentTarget.style.borderColor = 'var(--primary-color)';
                    }}
                    onMouseOut={e => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = 'rgba(240, 246, 252, 0.1)';
                    }}>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.8rem', filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.4))' }}>📝</span>
                        Instruct
                    </h3>
                    <p style={{ color: '#8b949e', lineHeight: '1.6' }}>Tell us exactly what you want. "Remove background", "Color correct", "Retouch" - we do it all.</p>
                </div>
                <div className="card" style={{ transition: 'transform 0.3s ease, border-color 0.3s', cursor: 'default' }}
                    onMouseOver={e => {
                        e.currentTarget.style.transform = 'translateY(-5px)';
                        e.currentTarget.style.borderColor = 'var(--primary-color)';
                    }}
                    onMouseOut={e => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = 'rgba(240, 246, 252, 0.1)';
                    }}>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.8rem', filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.4))' }}>✅</span>
                        Receive
                    </h3>
                    <p style={{ color: '#8b949e', lineHeight: '1.6' }}>Get your professionally edited images back in record time, ready for use.</p>
                </div>
            </div>
        </div>
    );
};

export default Home;
