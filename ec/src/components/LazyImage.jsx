import React, { useState } from 'react';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';

/**
 * Optimized lazy loading image component
 * @param {Object} props - Component props
 * @param {string} props.src - Image source URL
 * @param {string} props.alt - Image alt text
 * @param {string} props.className - CSS classes
 * @param {string} props.fallback - Fallback image URL
 */
const LazyImage = ({ src, alt, className = '', fallback = 'https://via.placeholder.com/400x400?text=No+Image' }) => {
    const [imageSrc, setImageSrc] = useState(null);
    const [imageRef, isIntersecting] = useIntersectionObserver();
    const [hasError, setHasError] = useState(false);

    React.useEffect(() => {
        if (isIntersecting && !imageSrc) {
            setImageSrc(src);
        }
    }, [isIntersecting, src, imageSrc]);

    const handleError = () => {
        setHasError(true);
        setImageSrc(fallback);
    };

    return (
        <div ref={imageRef} className={`relative ${className}`}>
            {!imageSrc ? (
                // Skeleton loader while image loads
                <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
            ) : (
                <img
                    src={imageSrc}
                    alt={alt}
                    className={`w-full h-full object-cover transition-opacity duration-300 ${imageSrc ? 'opacity-100' : 'opacity-0'}`}
                    onError={handleError}
                    loading="lazy"
                />
            )}
        </div>
    );
};

export default React.memo(LazyImage);
