import { useState, useEffect, ImgHTMLAttributes } from 'react';

interface SafeImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallback?: React.ReactNode;
}

/**
 * SafeImage component that handles base64 images and errors gracefully
 * Prevents browser console errors for invalid image URLs
 */
export function SafeImage({ src, alt, fallback, className, ...props }: SafeImageProps) {
  const [error, setError] = useState(false);
  const [validSrc, setValidSrc] = useState<string | undefined>(undefined);

  useEffect(() => {
    // Reset error state when src changes
    setError(false);
    
    if (!src || typeof src !== 'string') {
      setValidSrc(undefined);
      setError(true);
      return;
    }

    // Validate the image source
    const validateImage = () => {
      // Check if it's a valid URL or base64 string
      if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) {
        setValidSrc(src);
      } else if (src.startsWith('data:image/')) {
        // Validate base64 format
        try {
          // Check if base64 string is complete (should end with proper padding or data)
          const base64Pattern = /^data:image\/(png|jpg|jpeg|gif|webp|svg\+xml);base64,/;
          if (base64Pattern.test(src)) {
            // Extract the base64 part
            const base64Data = src.split(',')[1];
            // Check if it's not empty and has reasonable length
            // Also check if it doesn't contain invalid characters that suggest truncation
            if (base64Data && 
                base64Data.length > 100 && 
                !base64Data.includes('JTNDbXhmaWxl') && // Detect encoded XML/SVG issues
                !base64Data.includes('RFWHRteGZpbGU')) { // More truncation patterns
              setValidSrc(src);
            } else {
              // Invalid or truncated base64 - silently fail
              console.warn('Invalid or truncated base64 image detected, using fallback');
              setError(true);
            }
          } else {
            // Invalid format - silently fail
            setError(true);
          }
        } catch (e) {
          // Error validating - silently fail
          setError(true);
        }
      } else {
        // Assume it's a relative path
        setValidSrc(src);
      }
    };

    validateImage();
  }, [src]);

  // Don't render if no src or validation failed
  if (!src || !validSrc || error) {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      className={className}
      onError={(e) => {
        // Prevent default to avoid console errors
        e.preventDefault();
        // Silently handle error and show fallback
        setError(true);
      }}
      {...props}
    />
  );
}
