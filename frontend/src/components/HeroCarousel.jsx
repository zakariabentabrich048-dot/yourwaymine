import React, { useState, useEffect } from 'react';

import car1 from '../assets/car1.jpeg';
import car2 from '../assets/car2.jpeg';
import car3 from '../assets/car3.jpeg';

function HeroCarousel({ children }) {

    const images = [car1, car2, car3];

    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);

    function nextSlide() {
        setIndex(i => (i + 1) % images.length);
    }

    function previousSlide() {
        setIndex(i => (i + images.length - 1) % images.length);
    }

    useEffect(() => {

        if (paused) return;

        const timer = setInterval(() => {
            setIndex(i => (i + 1) % 3);
        }, 5000);

        return () => clearInterval(timer);

    }, [paused]);

    return (
        <div
            className="hero-carousel"
            style={{
                backgroundImage: `url(${images[index]})`
            }}
        >

            <div className="carousel-overlay"></div>

            <div className="wrap hero-carousel-content">
                {children}
            </div>

            <button
                type="button"
                className="carousel-prev"
                onClick={previousSlide}
                aria-label="Previous slide"
            >
                ❮
            </button>

            <button
                type="button"
                className="carousel-next"
                onClick={nextSlide}
                aria-label="Next slide"
            >
                ❯
            </button>

            <div className="carousel-dots">

                {images.map((image, i) => (
                    <button key={i} type="button" className={index === i ? 'dot active' : 'dot'} 
                    onClick={() => setIndex(i)} aria-label={`Slide ${i + 1}`} aria-pressed={index === i}/>
                ))}

                <button type="button" className="carousel-pause" onClick={() => setPaused(!paused)}>
                    {paused ? '▶' : 'Ⅱ'}
                </button>

            </div>

        </div>
    );
}

export default HeroCarousel;