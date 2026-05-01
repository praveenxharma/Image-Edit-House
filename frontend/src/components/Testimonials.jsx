import React, { useState, useEffect } from 'react';
import api from '../api';
import './Testimonials.css';

const Testimonials = () => {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Form state
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        role: '',
        text: ''
    });

    const fetchReviews = async () => {
        try {
            const res = await api.get('/reviews');
            setTestimonials(res.data);
        } catch (err) {
            console.error('Error fetching reviews:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/reviews', formData);
            setFormData({ name: '', role: '', text: '' });
            setShowForm(false);
            // Re-fetch to show new review
            fetchReviews();
            alert('Review submitted successfully!');
        } catch (err) {
            console.error('Error submitting review:', err);
            alert('Failed to submit review: ' + (err.response?.data?.error || err.message));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    // Fallback if no reviews
    const defaultTestimonials = [
        {
            _id: 1,
            name: "Sarah Jenkins",
            role: "Professional Photographer",
            text: "Image Edit House transformed my workflow. Their retouching is subtle yet impactful, exactly what my clients need.",
            avatar: "https://randomuser.me/api/portraits/women/44.jpg"
        }
    ];

    const displayTestimonials = testimonials.length > 0 ? testimonials : defaultTestimonials;
    const doubledTestimonials = [...displayTestimonials, ...displayTestimonials];

    return (
        <div className="testimonials-section">
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '2.5rem' }}>
                What Our <span style={{ color: 'var(--primary-color)' }}>Clients Say</span>
            </h2>
            
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    style={{
                        padding: '0.75rem 1.5rem',
                        fontSize: '1rem',
                        borderRadius: '8px',
                        background: showForm ? 'rgba(255,255,255,0.1)' : 'var(--primary-color)',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.3s'
                    }}
                >
                    {showForm ? 'Cancel' : 'Leave a Review'}
                </button>
            </div>

            {showForm && (
                <div style={{ maxWidth: '600px', margin: '0 auto 3rem auto', padding: '2rem', background: 'rgba(22, 27, 34, 0.95)', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <h3 style={{ marginBottom: '1.5rem', textAlign: 'center', color: '#e6edf3' }}>Share Your Experience</h3>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#c9d1d9' }}>Name</label>
                            <input 
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#c9d1d9' }}>Role (Optional)</label>
                            <input 
                                type="text"
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                placeholder="e.g. Photographer, Designer"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#c9d1d9' }}>Your Review</label>
                            <textarea 
                                name="text"
                                value={formData.text}
                                onChange={handleChange}
                                required
                                rows="4"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', resize: 'vertical' }}
                            ></textarea>
                        </div>
                        <button 
                            type="submit" 
                            disabled={isSubmitting}
                            style={{ padding: '0.75rem', marginTop: '1rem', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '6px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Review'}
                        </button>
                    </form>
                </div>
            )}

            {!loading && (
                <div className="testimonials-container">
                    {doubledTestimonials.map((t, index) => (
                        <div className="testimonial-card" key={`${t._id}-${index}`}>
                            <div className="testimonial-header">
                                <img src={t.avatar} alt={t.name} className="testimonial-avatar" />
                                <div className="testimonial-info">
                                    <h4>{t.name}</h4>
                                    <span>{t.role}</span>
                                </div>
                            </div>
                            <p className="testimonial-text">"{t.text}"</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Testimonials;
