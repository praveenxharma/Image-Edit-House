import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../api';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation(); // Forces re-render on route change
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    const [profilePic, setProfilePic] = useState(null);
    const [user, setUser] = useState(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    useEffect(() => {
        if (token) {
            const fetchUser = async () => {
                try {
                    const res = await api.get('/auth/me');
                    setUser(res.data);
                    setProfilePic(res.data.profilePicture);
                    localStorage.setItem('profilePicture', res.data.profilePicture || '');
                } catch (err) {
                    console.error('Failed to fetch user in Navbar', err);
                }
            };
            fetchUser();
        }
    }, [token, location]);

    // Listen for profile update event
    useEffect(() => {
        const handleProfileUpdate = () => {
            // Re-fetch or just check local storage if we updated it there
            const storedPic = localStorage.getItem('profilePicture');
            setProfilePic(storedPic);
        };
        window.addEventListener('profileUpdated', handleProfileUpdate);
        return () => window.removeEventListener('profileUpdated', handleProfileUpdate);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('profilePicture');
        localStorage.removeItem('username');
        setProfilePic(null);
        navigate('/login');
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profilePicture', file);

        try {
            const res = await api.post('/auth/profile-picture', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            // Update UI immediately
            setProfilePic(res.data.profilePicture);
            localStorage.setItem('profilePicture', res.data.profilePicture);
            // Notify other components
            window.dispatchEvent(new Event('profileUpdated'));

            // If we also updated user object in state
            if (user) {
                setUser({ ...user, profilePicture: res.data.profilePicture });
            }
            alert('Profile picture updated!');
        } catch (err) {
            console.error('Navbar upload error', err);
            const errorMsg = err.response?.data?.error || err.message || 'Failed to update profile picture';
            alert(errorMsg);
        }
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo" style={{ fontSize: '1.5rem', fontWeight: 'bold', textDecoration: 'none', color: 'inherit' }}>
                <span style={{ color: 'var(--primary-color)' }}>Image</span>EditHouse
            </Link>
            <div className="nav-links">
                {!token ? (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                ) : (
                    <>
                        <div style={{ position: 'relative', marginLeft: '1rem' }}>
                            <div
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                            >
                                {profilePic ? (
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--primary-color)' }}>
                                        <img
                                            src={`http://localhost:5000/${profilePic}`}
                                            alt="Profile"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    </div>
                                ) : (
                                    role && <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#30363d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                                        {localStorage.getItem('username')?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                )}
                            </div>

                            {dropdownOpen && (
                                <div style={{
                                    position: 'absolute',
                                    top: '120%',
                                    right: 0,
                                    background: '#161b22',
                                    border: '1px solid #30363d',
                                    borderRadius: '6px',
                                    padding: '0.5rem',
                                    minWidth: '200px',
                                    zIndex: 1000,
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
                                }}>
                                    <div style={{ padding: '0.75rem', borderBottom: '1px solid #30363d', marginBottom: '0.5rem', color: '#c9d1d9' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '1rem', color: '#e6edf3' }}>{user?.username || localStorage.getItem('username')}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#8b949e', marginTop: '0.2rem' }}>{user?.email}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--primary-color)', marginTop: '0.2rem', textTransform: 'uppercase' }}>
                                            {role === 'admin' ? 'Administrator' : 'User Member'}
                                        </div>
                                    </div>

                                    <Link
                                        to={role === 'admin' ? "/admin" : "/dashboard"}
                                        onClick={() => setDropdownOpen(false)}
                                        style={{ display: 'block', padding: '0.5rem', color: '#c9d1d9', textDecoration: 'none', transition: 'background 0.2s', borderRadius: '4px' }}
                                        onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.1)'}
                                        onMouseLeave={e => e.target.style.background = 'transparent'}
                                    >
                                        Dashboard
                                    </Link>

                                    <label
                                        style={{
                                            display: 'block',
                                            padding: '0.5rem',
                                            color: '#c9d1d9',
                                            cursor: 'pointer',
                                            transition: 'background 0.2s',
                                            borderRadius: '4px'
                                        }}
                                        onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.1)'}
                                        onMouseLeave={e => e.target.style.background = 'transparent'}
                                    >
                                        Change Photo
                                        <input
                                            type="file"
                                            accept="image/*"
                                            style={{ display: 'none' }}
                                            onChange={handleFileChange}
                                        />
                                    </label>

                                    <div style={{ borderTop: '1px solid #30363d', margin: '0.5rem 0' }}></div>

                                    <button
                                        onClick={handleLogout}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#d73a49',
                                            cursor: 'pointer',
                                            width: '100%',
                                            textAlign: 'left',
                                            padding: '0.5rem',
                                            fontSize: '0.95rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                            borderRadius: '4px'
                                        }}
                                        onMouseEnter={e => e.target.style.background = 'rgba(215, 58, 73, 0.1)'}
                                        onMouseLeave={e => e.target.style.background = 'none'}
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
