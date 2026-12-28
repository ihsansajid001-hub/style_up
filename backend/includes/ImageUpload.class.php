<?php
/**
 * Saves product images sent as base64 data URLs
 */
class ImageUpload {
    const MAX_BYTES = 5242880; // 5MB
    
    // The file extension comes from the real image type, never from the client,
    // so an upload cannot be stored as a script
    const EXTENSIONS = [
        IMAGETYPE_JPEG => 'jpg',
        IMAGETYPE_PNG => 'png',
        IMAGETYPE_GIF => 'gif',
        IMAGETYPE_WEBP => 'webp'
    ];
    
    /**
     * Turn submitted image data into a URL.
     * Accepts a base64 data URL (saved to uploads/) or an http(s) image URL.
     * Throws InvalidArgumentException when the image is not acceptable.
     */
    public static function toUrl($image, $prefix = 'product') {
        if (!is_string($image)) {
            throw new InvalidArgumentException('Invalid image');
        }
        
        if (strpos($image, 'data:') !== 0) {
            if (!preg_match('#^https?://#i', $image) || strlen($image) > 255) {
                throw new InvalidArgumentException('Image must be an uploaded file or a web address');
            }
            return $image;
        }
        
        $parts = explode(';base64,', $image, 2);
        $bytes = count($parts) === 2 ? base64_decode($parts[1], true) : false;
        
        if ($bytes === false || $bytes === '') {
            throw new InvalidArgumentException('Invalid image data');
        }
        
        if (strlen($bytes) > self::MAX_BYTES) {
            throw new InvalidArgumentException('Image is larger than 5MB');
        }
        
        $info = @getimagesizefromstring($bytes);
        
        if (!$info || !isset(self::EXTENSIONS[$info[2]])) {
            throw new InvalidArgumentException('Only JPG, PNG, GIF and WebP images are allowed');
        }
        
        $directory = __DIR__ . '/../uploads/';
        if (!is_dir($directory)) {
            mkdir($directory, 0755, true);
        }
        
        $filename = $prefix . '_' . bin2hex(random_bytes(12)) . '.' . self::EXTENSIONS[$info[2]];
        
        if (file_put_contents($directory . $filename, $bytes) === false) {
            throw new RuntimeException('Failed to save image');
        }
        
        return self::baseUrl() . '/uploads/' . $filename;
    }
    
    /**
     * Address of the backend folder, e.g. http://localhost/styleup-api
     */
    private static function baseUrl() {
        $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
        $path = strstr($_SERVER['SCRIPT_NAME'] ?? '', '/api/', true);
        
        return ($https ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . ($path ?: '');
    }
}
