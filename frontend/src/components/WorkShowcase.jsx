import React, { useState, useEffect } from 'react';
import api, { BASE_URL } from '../api';

const WorkShowcase = () => {
    const [works, setWorks] = useState([]);

    useEffect(() => {
        const fetchWorks = async () => {
            try {
                const res = await api.get('/work');
                setWorks(res.data);
            } catch (err) {
                console.error('Failed to fetch work items', err);
            }
        };
        fetchWorks();
    }, []);

    if (!works || works.length === 0) return null;

    return (
        <div className="fade-in" style={{ marginTop: '5rem' }}>
            <h3 style={{
                marginBottom: '2rem',
                textAlign: 'center',
                fontSize: '2rem',
                fontWeight: '800',
                letterSpacing: '-0.03em',
                color: 'var(--text-color)'
            }}>
                Our <span style={{ color: 'var(--primary-color)' }}>Latest Work</span>
            </h3>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '2rem'
            }}>
                {works.map(work => (
                    <div key={work._id} className="card" style={{
                        padding: 0,
                        overflow: 'hidden',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        cursor: 'default',
                        border: '1px solid rgba(255, 255, 255, 0.08)'
                    }}
                        onMouseOver={e => {
                            e.currentTarget.style.transform = 'translateY(-5px)';
                            e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
                            e.currentTarget.style.borderColor = 'var(--primary-color)';
                        }}
                        onMouseOut={e => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.4)';
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                        }}>
                        <div style={{ height: '200px', overflow: 'hidden' }}>
                            <img
                                src={`${BASE_URL}/${work.imageUrl}`}
                                alt={work.title}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    transition: 'transform 0.5s ease'
                                }}
                                onMouseOver={e => e.target.style.transform = 'scale(1.1)'}
                                onMouseOut={e => e.target.style.transform = 'scale(1)'}
                            />
                        </div>
                        <div style={{ padding: '1.5rem' }}>
                            <h4 style={{
                                margin: '0 0 0.5rem 0',
                                fontSize: '1.25rem',
                                color: '#e6edf3'
                            }}>
                                {work.title}
                            </h4>
                            <p style={{
                                margin: 0,
                                color: '#8b949e',
                                lineHeight: '1.5',
                                fontSize: '0.95rem'
                            }}>
                                {work.description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WorkShowcase;
