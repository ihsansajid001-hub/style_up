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
            // Also check if it doesn't contain invalid characters that suggest truncation or diagram data
            if (base64Data && 
                base64Data.length > 100 && 
                !base64Data.includes('JTNDbXhmaWxl') && // Detect encoded XML/SVG issues (diagrams.net)
                !base64Data.includes('RFWHRteGZpbGU') && // More truncation patterns
                !base64Data.includes('diagrams.net') && // Direct diagram reference
                !base64Data.includes('mxfile')) { // Draw.io file marker
              setValidSrc(src);
            } else {
              // Invalid or truncated base64 - silently fail (NO console.warn to keep console clean)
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

  // Placeholder icon component
  const PlaceholderIcon = () => (
    <div className={`${className} bg-secondary/20 flex items-center justify-center`}>
      <svg className="w-8 h-8 text-muted-foreground/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
  );

  // Don't render if no src or validation failed
  if (!src || !validSrc || error) {
    return fallback ? <>{fallback}</> : <PlaceholderIcon />;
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
