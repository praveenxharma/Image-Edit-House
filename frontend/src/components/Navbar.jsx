import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation(); // Forces re-render on route change
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo" style={{ fontSize: '1.5rem', fontWeight: 'bold', textDecoration: 'none', color: 'inherit' }}>
                <span style={{ color: 'var(--primary-color)' }}>Image</span>EditHouse
            </Link>
            <div className="nav-links">
                <Link to="/">Home</Link>
                {!token ? (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                ) : (
                    <>
                        {role === 'user' && <Link to="/dashboard">Dashboard</Link>}
                        {role === 'admin' && <Link to="/admin">Admin Dashboard</Link>}
                        <button onClick={handleLogout} className="btn-outline" style={{ marginLeft: '1.5rem', padding: '0.4rem 1rem' }}>Logout</button>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
