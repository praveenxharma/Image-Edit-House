import React, { useState, useEffect } from 'react';
import api from '../api';
import './GallerySlider.css';

const GallerySlider = () => {
    const [slides, setSlides] = useState([]);
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const fetchSlides = async () => {
            try {
                const res = await api.get('/gallery');
                setSlides(res.data);
            } catch (err) {
                console.error('Failed to fetch gallery slides', err);
            }
        };
        fetchSlides();
    }, []);

    useEffect(() => {
        if (slides.length <= 1) return;
        const interval = setInterval(() => {
            setCurrent(current => (current === slides.length - 1 ? 0 : current + 1));
        }, 5000);
        return () => clearInterval(interval);
    }, [slides.length]);

    const nextSlide = () => {
        setCurrent(current === slides.length - 1 ? 0 : current + 1);
    };

    const prevSlide = () => {
        setCurrent(current === 0 ? slides.length - 1 : current - 1);
    };

    if (!slides || slides.length === 0) {
        return (
            <div className="gallery-slider-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a1f25', color: '#8b949e' }}>
                <div style={{ textAlign: 'center' }}>
                    <h2>Gallery Slider</h2>
                    <p>No images uploaded yet. Use the Admin Dashboard to add images.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="gallery-slider-container">
            {slides.map((slide, index) => (
                <div
                    className={`gallery-slide ${index === current ? 'active' : ''}`}
                    key={slide._id || index}
                >
                    <img
                        src={`http://localhost:5000/${slide.imageUrl}`}
                        alt={slide.caption || 'Gallery Image'}
                    />
                    {slide.caption && (
                        <div className="gallery-caption">
                            <h3>{slide.caption}</h3>
                        </div>
                    )}
                </div>
            ))}

            {slides.length > 1 && (
                <>
                    <button className="gallery-nav-btn gallery-nav-prev" onClick={prevSlide}>&#10094;</button>
                    <button className="gallery-nav-btn gallery-nav-next" onClick={nextSlide}>&#10095;</button>
                </>
            )}
        </div>
    );
};

export default GallerySlider;
