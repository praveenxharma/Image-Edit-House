import React from 'react';
import './Testimonials.css';

const testimonials = [
    {
        id: 1,
        name: "Sarah Jenkins",
        role: "Professional Photographer",
        text: "Image Edit House transformed my workflow. Their retouching is subtle yet impactful, exactly what my clients need.",
        avatar: "https://randomuser.me/api/portraits/women/44.jpg"
    },
    {
        id: 2,
        name: "Michael Chen",
        role: "E-commerce Manager",
        text: "Fast turnaround and consistent quality. Using their services for our product catalog has boosted our conversion rates.",
        avatar: "https://randomuser.me/api/portraits/men/32.jpg"
    },
    {
        id: 3,
        name: "Emma Wilson",
        role: "Real Estate Agent",
        text: "The HDR editing for my property listings is top-notch. Properties look inviting and realistic. Highly recommended!",
        avatar: "https://randomuser.me/api/portraits/women/68.jpg"
    },
    {
        id: 4,
        name: "David Ross",
        role: "Creative Director",
        text: "I appreciate the attention to detail. Complex masking and composition work are handled with great precision.",
        avatar: "https://randomuser.me/api/portraits/men/85.jpg"
    },
    {
        id: 5,
        name: "Jessica Lee",
        role: "Social Media Influencer",
        text: "My feed has never looked better. They nail the aesthetic I'm going for every single time. Love it!",
        avatar: "https://randomuser.me/api/portraits/women/12.jpg"
    }
];

const Testimonials = () => {
    // Duplicate the list to create seamless loop
    const doubledTestimonials = [...testimonials, ...testimonials];

    return (
        <div className="testimonials-section">
            <h2 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem' }}>
                What Our <span style={{ color: 'var(--primary-color)' }}>Clients Say</span>
            </h2>
            <div className="testimonials-container">
                {doubledTestimonials.map((t, index) => (
                    <div className="testimonial-card" key={`${t.id}-${index}`}>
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
        </div>
    );
};

export default Testimonials;
