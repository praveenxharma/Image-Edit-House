import React, { useState, useRef, useEffect } from 'react';
import './BeforeAfterSlider.css';

const BeforeAfterSlider = ({ slides }) => {
    // Default demo slides if none provided
    const defaultSlides = [
        { before: '/demo-images/before.png', after: '/demo-images/after.png', label: 'Portrait' },
        { before: '/demo-images/before.png', after: '/demo-images/after.png', label: 'Product' },
        { before: '/demo-images/before.png', after: '/demo-images/after.png', label: 'Jewelry' },
        { before: '/demo-images/before.png', after: '/demo-images/after.png', label: 'Real Estate' },
        { before: '/demo-images/before.png', after: '/demo-images/after.png', label: 'Fashion' },
        { before: '/demo-images/before.png', after: '/demo-images/after.png', label: 'Restoration' }
    ];

    const items = (slides && slides.length > 0) ? slides : defaultSlides;

    const [currentIndex, setCurrentIndex] = useState(0);
    const [sliderPosition, setSliderPosition] = useState(50);
    const [containerWidth, setContainerWidth] = useState(0);

    // State for image swapping (only affects current slide temporarily)
    const [tempImages, setTempImages] = useState({});

    const containerRef = useRef(null);
    const timerRef = useRef(null);
    const beforeInputRef = useRef(null);
    const afterInputRef = useRef(null);

    // Auto-play logic
    useEffect(() => {
        if (items.length > 1) {
            startAutoPlay();
        }
        return () => stopAutoPlay();
    }, [currentIndex, items.length]);

    const startAutoPlay = () => {
        stopAutoPlay();
        // Only autoplay if we have multiple slides
        if (items.length > 1) {
            timerRef.current = setInterval(() => {
                setCurrentIndex(prev => (prev + 1) % items.length);
            }, 4000);
        }
    };

    const stopAutoPlay = () => {
        if (timerRef.current) clearInterval(timerRef.current);
    };

    // Width tracking
    useEffect(() => {
        const updateWidth = () => {
            if (containerRef.current) {
                setContainerWidth(containerRef.current.offsetWidth);
            }
        };

        updateWidth();
        window.addEventListener('resize', updateWidth);
        const observer = new ResizeObserver(updateWidth);
        if (containerRef.current) observer.observe(containerRef.current);

        return () => {
            window.removeEventListener('resize', updateWidth);
            observer.disconnect();
        };
    }, []);

    const handleMove = (e) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        setSliderPosition((x / rect.width) * 100);
    };

    const handleTouchMove = (e) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
        setSliderPosition((x / rect.width) * 100);
    };

    const handleImageChange = (e, type) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setTempImages(prev => ({
                ...prev,
                [currentIndex]: {
                    ...prev[currentIndex],
                    [type]: url
                }
            }));
            stopAutoPlay(); // Stop auto-play if user manually changes image
            setSliderPosition(50); // Reset position to see change comfortably
        }
    };

    const currentSlide = items[currentIndex];
    const displayedBefore = tempImages[currentIndex]?.before || currentSlide.before;
    const displayedAfter = tempImages[currentIndex]?.after || currentSlide.after;

    return (
        <div className="carousel-wrapper" onMouseEnter={stopAutoPlay} onMouseLeave={startAutoPlay}>
            <div
                className="slider-container"
                ref={containerRef}
                onMouseMove={handleMove}
                onTouchMove={handleTouchMove}
            >
                {/* Base Image (Before) */}
                <img src={displayedBefore} alt="Before" className="slider-image" draggable="false" />

                <div className="labels">
                    <span className="label-badge">Before</span>
                    <span className="label-badge">After</span>
                </div>

                {/* Overlay Image (After) */}
                <div
                    className="after-image-wrapper"
                    style={{ width: `${sliderPosition}%` }}
                >
                    <img
                        src={displayedAfter}
                        alt="After"
                        className="slider-image"
                        draggable="false"
                        style={{ width: containerWidth ? `${containerWidth}px` : '100%', maxWidth: 'none' }}
                    />

                    <div className="slider-handle">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 8L22 12L18 16"></path>
                            <path d="M6 8L2 12L6 16"></path>
                        </svg>
                    </div>
                </div>

                {/* Hover Controls */}
                <div className="controls-overlay">
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button className="change-btn" onClick={() => beforeInputRef.current.click()}>
                            Change Before
                        </button>
                        <button className="change-btn" onClick={() => afterInputRef.current.click()}>
                            Change After
                        </button>
                    </div>
                </div>

                {/* Hidden Inputs */}
                <input type="file" ref={beforeInputRef} className="hidden" onChange={(e) => handleImageChange(e, 'before')} style={{ display: 'none' }} accept="image/*" />
                <input type="file" ref={afterInputRef} className="hidden" onChange={(e) => handleImageChange(e, 'after')} style={{ display: 'none' }} accept="image/*" />
            </div>

            {/* Thumbnails (Only show if more than 1 slide) */}
            {items.length > 1 && (
                <div className="thumbnails-wrapper">
                    {items.map((slide, idx) => (
                        <div
                            key={idx}
                            className={`thumbnail-item ${currentIndex === idx ? 'active' : ''}`}
                            onMouseEnter={() => {
                                setCurrentIndex(idx);
                                stopAutoPlay();
                            }}
                            onClick={() => setCurrentIndex(idx)}
                        >
                            <img src={slide.after} alt={`Slide ${idx + 1}`} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BeforeAfterSlider;
