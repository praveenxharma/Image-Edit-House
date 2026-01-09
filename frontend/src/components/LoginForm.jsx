import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const LoginForm = ({ onSuccess, onSwitchToRegister }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/login', { username, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('role', res.data.role);
            localStorage.setItem('username', res.data.username);
            localStorage.setItem('profilePicture', res.data.profilePicture || '');

            if (onSuccess) {
                onSuccess();
            } else {
                navigate('/');
            }
        } catch (err) {
            alert('Login failed: ' + (err.response?.data?.error || err.message));
        }
    };

    return (
        <div>
            <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#fff' }}>Welcome Back</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#8b949e' }}>Username</label>
                    <input
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: '6px',
                            border: '1px solid #30363d',
                            background: '#0d1117',
                            color: '#e6edf3'
                        }}
                    />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#8b949e' }}>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: '6px',
                            border: '1px solid #30363d',
                            background: '#0d1117',
                            color: '#e6edf3'
                        }}
                    />
                </div>
                <button
                    type="submit"
                    className="btn"
                    style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
                >
                    Login
                </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '1.5rem', color: '#8b949e' }}>
                Don't have an account? <button onClick={onSwitchToRegister} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', textDecoration: 'underline' }}>Sign up</button>
            </p>
        </div>
    );
};

export default LoginForm;
