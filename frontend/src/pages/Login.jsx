import React from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm';

const Login = () => {
    const navigate = useNavigate();

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexGrow: 1 }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <LoginForm
                    onSuccess={() => navigate('/')}
                    onSwitchToRegister={() => navigate('/register')}
                />
            </div>
        </div>
    );
};

export default Login;
