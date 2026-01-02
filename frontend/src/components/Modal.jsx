import React from 'react';

const Modal = ({ show, title, message, type, onClose }) => {
    if (!show) return null;

    const isSuccess = type === 'success';
    const borderColor = isSuccess ? '#3fb950' : '#d73a49';
    const icon = isSuccess ? '✓' : '⚠';

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(5px)'
        }}>
            <div style={{
                background: '#161b22',
                border: `1px solid ${borderColor}`,
                borderRadius: '12px',
                padding: '2rem',
                maxWidth: '400px',
                width: '90%',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                textAlign: 'center',
                animation: 'fadeIn 0.2s ease-out'
            }}>
                <div style={{
                    fontSize: '3rem',
                    color: borderColor,
                    marginBottom: '1rem',
                    lineHeight: 1
                }}>
                    {icon}
                </div>
                <h3 style={{ marginBottom: '0.5rem', color: '#fff' }}>{title}</h3>
                <p style={{ color: '#8b949e', marginBottom: '2rem' }}>{message}</p>
                <button
                    onClick={onClose}
                    className="btn"
                    style={{
                        width: '100%',
                        background: isSuccess ? '#238636' : '#da3633',
                        border: 'none'
                    }}
                >
                    Close
                </button>
            </div>
        </div>
    );
};

export default Modal;
