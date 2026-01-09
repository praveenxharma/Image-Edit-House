import React from 'react';
import { useNavigate } from 'react-router-dom';
import RegisterForm from '../components/RegisterForm';

const Register = () => {
    const navigate = useNavigate();

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexGrow: 1 }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <RegisterForm
                    onSuccess={() => navigate('/login')}
                    onSwitchToLogin={() => navigate('/login')}
                />
            </div>
        </div>
    );
};

export default Register;
