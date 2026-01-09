import React from 'react';
import ReactDOM from 'react-dom';

const Modal = ({ show, title, message, type, onClose, children }) => {
    if (!show) return null;

    const isSuccess = type === 'success';
    // If no type provided, default to neutral/dark border or no special border color if children present
    const borderColor = type ? (isSuccess ? '#3fb950' : '#d73a49') : '#30363d';

    // Only show icon if type is explicitly provided
    const showIcon = !!type;
    const icon = showIcon ? (isSuccess ? (
        <svg width="48" height="48" viewBox="0 0 16 16" fill="currentColor"><path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z"></path></svg>
    ) : (
        <svg width="48" height="48" viewBox="0 0 16 16" fill="currentColor"><path fillRule="evenodd" d="M8.22 1.754a.25.25 0 00-.44 0L1.698 13.132a.25.25 0 00.22.368h12.164a.25.25 0 00.22-.368L8.22 1.754zm-1.763-.707c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0114.082 15H1.918a1.75 1.75 0 01-1.543-2.575L6.457 1.047zM9 11a1 1 0 11-2 0 1 1 0 012 0zm-.25-5.25a.75.75 0 00-1.5 0v2.5a.75.75 0 001.5 0v-2.5z"></path></svg>
    )) : null;

    return ReactDOM.createPortal(
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999, // Ensure it's on top of everything
                backdropFilter: 'blur(8px)' // Increased blur as requested
            }}
            onClick={onClose} // Close on backdrop click
        >
            <div
                style={{
                    background: '#161b22',
                    border: `1px solid ${borderColor}`,
                    borderRadius: '12px',
                    padding: '2rem',
                    maxWidth: '400px',
                    width: '90%',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                    // textAlign: children ? 'left' : 'center', // Default left for forms
                    position: 'relative',
                    animation: 'fadeIn 0.2s ease-out'
                }}
                onClick={e => e.stopPropagation()} // Prevent close on content click
            >
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        background: 'none',
                        border: 'none',
                        color: '#8b949e',
                        cursor: 'pointer',
                        fontSize: '1.5rem',
                        lineHeight: 1
                    }}
                >
                    &times;
                </button>

                {showIcon && (
                    <div style={{
                        color: borderColor,
                        marginBottom: '1rem',
                        lineHeight: 1,
                        display: 'flex',
                        justifyContent: 'center'
                    }}>
                        {icon}
                    </div>
                )}

                {title && <h3 style={{ marginBottom: '0.5rem', color: '#fff', textAlign: 'center' }}>{title}</h3>}
                {message && <p style={{ color: '#8b949e', marginBottom: '2rem', textAlign: 'center' }}>{message}</p>}

                {children}

                {!children && (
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
                )}
            </div>
        </div>,
        document.body
    );
};

export default Modal;
