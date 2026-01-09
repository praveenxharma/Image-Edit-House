import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../api';
import Modal from './Modal';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation(); // Forces re-render on route change
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    const [profilePic, setProfilePic] = useState(null);
    const [user, setUser] = useState(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    // Modal State: 'login', 'register', or null
    const [activeModal, setActiveModal] = useState(null);

    // Listen to external requests to open login (e.g. from Home page)
    useEffect(() => {
        const handleOpenLogin = () => setActiveModal('login');
        const handleOpenRegister = () => setActiveModal('register');

        window.addEventListener('openLoginModal', handleOpenLogin);
        window.addEventListener('openRegisterModal', handleOpenRegister);

        return () => {
            window.removeEventListener('openLoginModal', handleOpenLogin);
            window.removeEventListener('openRegisterModal', handleOpenRegister);
        };
    }, []);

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

    const closeModal = () => setActiveModal(null);
    const handleLoginSuccess = () => {
        closeModal();
        // Force re-render or navigation to update auth state
        // Since we are not navigating away, we might need to manually trigger state update or reload
        // Simplest: dispatch event or reload if needed. Navbar listens to location but token change doesn't trigger it.
        // Let's reload or navigate to current page to refresh state.
        navigate(0); // Refresh page to ensure all contexts update (simplest for now)
        // Or better: update state locally if possible, but app relies on localStorage token presence
    };

    // Theme Toggle State
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    return (
        <nav className="navbar">
            {/* LEFT: Logo */}
            <div className="nav-left">
                <Link to="/" className="logo" style={{ fontSize: '1.5rem', fontWeight: 'bold', textDecoration: 'none', color: 'inherit' }}>
                    <span style={{ color: 'var(--primary-color)' }}>Image</span> Edit House
                </Link>
            </div>

            {/* CENTER: Navigation Links (Glass Pill) */}
            <div className="nav-center">
                <Link to={token ? "/dashboard" : "/#projects"}>Projects</Link>
                <Link to="/contact">Contact</Link>
                <Link to="/#about">About</Link>
                <Link to="/#blogs">Blogs</Link>
            </div>

            {/* RIGHT: Login/Auth */}
            <div className="nav-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button
                    onClick={toggleTheme}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-color)',
                        cursor: 'pointer',
                        padding: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        transition: 'background 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(128,128,128,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                    {theme === 'dark' ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                    )}
                </button>

                {!token ? (
                    <button
                        onClick={() => setActiveModal('login')}
                        className="btn"
                        style={{
                            padding: '0.6rem 1.5rem',
                            fontSize: '0.95rem'
                        }}
                    >
                        Login
                    </button>
                    // Note: User requested only Login button on right. Register is accessible via Login modal.
                ) : (
                    <div style={{ position: 'relative' }}>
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
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#30363d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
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
                                borderRadius: '12px',
                                padding: '0.5rem',
                                minWidth: '220px',
                                zIndex: 1000,
                                boxShadow: '0 15px 50px rgba(0,0,0,0.5)',
                                backdropFilter: 'blur(10px)'
                            }}>
                                <div style={{ padding: '0.75rem', borderBottom: '1px solid #30363d', marginBottom: '0.5rem', color: '#c9d1d9' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '1rem', color: '#e6edf3' }}>{user?.username || localStorage.getItem('username')}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#8b949e', marginTop: '0.2rem' }}>{user?.email}</div>
                                </div>

                                <Link
                                    to={role === 'admin' ? "/admin" : "/dashboard"}
                                    onClick={() => setDropdownOpen(false)}
                                    style={{ display: 'block', padding: '0.6rem 1rem', color: '#c9d1d9', textDecoration: 'none', transition: 'background 0.2s', borderRadius: '6px' }}
                                    onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.05)'}
                                    onMouseLeave={e => e.target.style.background = 'transparent'}
                                >
                                    Dashboard
                                </Link>

                                <label
                                    style={{
                                        display: 'block',
                                        padding: '0.6rem 1rem',
                                        color: '#c9d1d9',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s',
                                        borderRadius: '6px'
                                    }}
                                    onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.05)'}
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
                                        padding: '0.6rem 1rem',
                                        fontSize: '0.95rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        borderRadius: '6px'
                                    }}
                                    onMouseEnter={e => e.target.style.background = 'rgba(215, 58, 73, 0.1)'}
                                    onMouseLeave={e => e.target.style.background = 'none'}
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Login Modal */}
            <Modal show={activeModal === 'login'} onClose={closeModal}>
                <LoginForm
                    onSuccess={handleLoginSuccess}
                    onSwitchToRegister={() => setActiveModal('register')}
                />
            </Modal>

            {/* Register Modal */}
            <Modal show={activeModal === 'register'} onClose={closeModal}>
                <RegisterForm
                    onSuccess={() => setActiveModal('login')}
                    onSwitchToLogin={() => setActiveModal('login')}
                />
            </Modal>
        </nav>
    );
};

export default Navbar;
