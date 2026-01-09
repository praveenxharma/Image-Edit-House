import React, { useState } from 'react';
import api from '../api';

const RegisterForm = ({ onSuccess, onSwitchToLogin }) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', { username, email, password });
            alert('Registration successful! Please login.');
            if (onSwitchToLogin) {
                onSwitchToLogin();
            }
        } catch (err) {
            alert('Registration failed: ' + (err.response?.data?.error || err.message));
        }
    };

    return (
        <div>
            <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#fff' }}>Create Account</h2>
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
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#8b949e' }}>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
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
                    Register
                </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '1.5rem', color: '#8b949e' }}>
                Already have an account? <button onClick={onSwitchToLogin} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', textDecoration: 'underline' }}>Login</button>
            </p>
        </div>
    );
};

export default RegisterForm;
