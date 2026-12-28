<?php
/**
 * Reads settings from backend/.env.
 * Real environment variables (for example from Docker) win over the file.
 */
class Env {
    private static $values = null;
    
    public static function get($name, $default = null) {
        $value = getenv($name);
        if ($value !== false) {
            return $value;
        }
        
        if (self::$values === null) {
            $file = __DIR__ . '/../.env';
            self::$values = is_readable($file) ? self::parse(file_get_contents($file)) : [];
        }
        
        return self::$values[$name] ?? $default;
    }
    
    /**
     * NAME=value lines. Lines starting with # are comments, quotes around a value are removed.
     */
    public static function parse($text) {
        $values = [];
        
        foreach (preg_split('/\R/', $text) as $line) {
            if (!preg_match('/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/', $line, $match)) {
                continue;
            }
            $value = $match[2];
            if (preg_match('/^([\'"])(.*)\1$/', $value, $quoted)) {
                $value = $quoted[2];
            }
            $values[$match[1]] = $value;
        }
        
        return $values;
    }
}
