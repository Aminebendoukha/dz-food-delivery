<?php
/**
 * Middleware System
 * Handles request preprocessing and postprocessing
 */

class Middleware {
    /**
     * Apply security headers
     */
    public static function securityHeaders() {
        // Content Security Policy
        header("Content-Security-Policy: default-src 'self'");
        
        // X-Frame-Options
        header("X-Frame-Options: DENY");
        
        // X-Content-Type-Options
        header("X-Content-Type-Options: nosniff");
        
        // X-XSS-Protection
        header("X-XSS-Protection: 1; mode=block");
        
        // Referrer Policy
        header("Referrer-Policy: strict-origin-when-cross-origin");
        
        // Permissions Policy
        header("Permissions-Policy: geolocation=(), microphone=(), camera=()");
        
        // Strict Transport Security (HTTPS only)
        if (Config::isProduction()) {
            header("Strict-Transport-Security: max-age=31536000; includeSubDomains");
        }
    }

    /**
     * Handle CORS
     */
    public static function cors() {
        $origin = Config::get('CORS_ORIGIN', 'http://localhost:5173');
        $allowedOrigins = explode(',', $origin);
        $requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
        
        if (in_array($requestOrigin, $allowedOrigins) || in_array('*', $allowedOrigins)) {
            header("Access-Control-Allow-Origin: " . ($requestOrigin ?: $allowedOrigins[0]));
        }
        
        header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
        header("Access-Control-Allow-Credentials: true");
        header("Access-Control-Max-Age: 86400");
        
        // Handle preflight
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }

    /**
     * Rate limiting
     */
    public static function rateLimit() {
        if (!Config::getBool('RATE_LIMIT_ENABLED', true)) {
            return;
        }
        
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $key = 'rate_limit_' . md5($ip);
        $maxRequests = Config::getInt('RATE_LIMIT_REQUESTS', 100);
        $window = Config::getInt('RATE_LIMIT_WINDOW', 3600);
        
        $cacheFile = sys_get_temp_dir() . '/' . $key . '.json';
        
        if (file_exists($cacheFile)) {
            $data = json_decode(file_get_contents($cacheFile), true);
            $now = time();
            
            // Reset if window expired
            if ($now - $data['start'] > $window) {
                $data = ['start' => $now, 'count' => 0];
            }
            
            $data['count']++;
            
            if ($data['count'] > $maxRequests) {
                http_response_code(429);
                header('Retry-After: ' . ($window - ($now - $data['start'])));
                echo json_encode([
                    'success' => false,
                    'error' => 'Too many requests. Please try again later.'
                ]);
                exit;
            }
            
            file_put_contents($cacheFile, json_encode($data));
        } else {
            file_put_contents($cacheFile, json_encode([
                'start' => time(),
                'count' => 1
            ]));
        }
    }

    /**
     * Request logging
     */
    public static function logRequest() {
        $method = $_SERVER['REQUEST_METHOD'] ?? 'UNKNOWN';
        $uri = $_SERVER['REQUEST_URI'] ?? 'UNKNOWN';
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'UNKNOWN';
        
        Logger::info("$method $uri", [
            'ip' => $ip,
            'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'UNKNOWN'
        ]);
    }

    /**
     * Apply all middleware
     */
    public static function apply() {
        self::securityHeaders();
        self::cors();
        self::rateLimit();
        
        if (Config::isDebug()) {
            self::logRequest();
        }
    }
}
?>

