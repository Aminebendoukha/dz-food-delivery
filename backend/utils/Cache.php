<?php
/**
 * Cache Utility Class
 * Simple file-based caching system
 */

class Cache {
    private static $cachePath;
    private static $enabled;

    /**
     * Initialize cache
     */
    public static function init() {
        self::$cachePath = Config::get('CACHE_PATH', __DIR__ . '/../cache/');
        self::$enabled = Config::getBool('CACHE_ENABLED', true);
        
        if (self::$enabled && !is_dir(self::$cachePath)) {
            mkdir(self::$cachePath, 0755, true);
        }
    }

    /**
     * Get cache key path
     */
    private static function getKeyPath($key) {
        self::init();
        $hash = md5($key);
        return self::$cachePath . substr($hash, 0, 2) . '/' . $hash . '.cache';
    }

    /**
     * Get cached value
     */
    public static function get($key) {
        if (!self::$enabled) {
            return null;
        }
        
        self::init();
        $file = self::getKeyPath($key);
        
        if (!file_exists($file)) {
            return null;
        }
        
        $data = json_decode(file_get_contents($file), true);
        
        if (!$data || !isset($data['expires']) || !isset($data['value'])) {
            return null;
        }
        
        // Check if expired
        if ($data['expires'] < time()) {
            self::delete($key);
            return null;
        }
        
        return $data['value'];
    }

    /**
     * Set cache value
     */
    public static function set($key, $value, $ttl = 3600) {
        if (!self::$enabled) {
            return false;
        }
        
        self::init();
        $file = self::getKeyPath($key);
        $dir = dirname($file);
        
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        
        $data = [
            'value' => $value,
            'expires' => time() + $ttl,
            'created' => time()
        ];
        
        return file_put_contents($file, json_encode($data), LOCK_EX) !== false;
    }

    /**
     * Delete cache key
     */
    public static function delete($key) {
        self::init();
        $file = self::getKeyPath($key);
        
        if (file_exists($file)) {
            return unlink($file);
        }
        
        return true;
    }

    /**
     * Clear all cache
     */
    public static function clear() {
        self::init();
        
        if (!is_dir(self::$cachePath)) {
            return true;
        }
        
        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator(self::$cachePath, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::CHILD_FIRST
        );
        
        foreach ($files as $file) {
            if ($file->isFile()) {
                unlink($file->getRealPath());
            }
        }
        
        return true;
    }

    /**
     * Check if key exists and is valid
     */
    public static function has($key) {
        return self::get($key) !== null;
    }

    /**
     * Remember: Get from cache or execute callback and cache result
     */
    public static function remember($key, $callback, $ttl = 3600) {
        $value = self::get($key);
        
        if ($value !== null) {
            return $value;
        }
        
        $value = $callback();
        self::set($key, $value, $ttl);
        
        return $value;
    }
}
?>

