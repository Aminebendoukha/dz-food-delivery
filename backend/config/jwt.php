<?php
/**
 * JWT Configuration and Helper Functions
 * Uses environment variables for secure secret management
 */

require_once __DIR__ . '/Config.php';

class JWT {
    private static $algorithm = 'HS256';

    /**
     * Get JWT secret from configuration
     */
    private static function getSecret() {
        $secret = Config::get('JWT_SECRET');
        
        if (empty($secret) || $secret === 'your-super-secret-jwt-key-change-this-in-production-generate-a-strong-random-key') {
            if (class_exists('Logger')) {
                Logger::warning("Using default JWT secret. This is insecure for production!");
            }
            return 'your-super-secret-jwt-key-change-this-in-production-generate-a-strong-random-key';
        }
        
        return $secret;
    }

    /**
     * Get token expiry time
     */
    private static function getExpiry() {
        return Config::getInt('JWT_EXPIRY', 86400); // Default 24 hours
    }

    public static function encode($payload) {
        $secret = self::getSecret();
        $header = json_encode(['typ' => 'JWT', 'alg' => self::$algorithm]);
        $payload['exp'] = time() + self::getExpiry();
        $payload['iat'] = time();
        $payload = json_encode($payload);

        $base64Header = self::base64url_encode($header);
        $base64Payload = self::base64url_encode($payload);

        $signature = hash_hmac('sha256', $base64Header . "." . $base64Payload, $secret, true);
        $base64Signature = self::base64url_encode($signature);

        return $base64Header . "." . $base64Payload . "." . $base64Signature;
    }

    public static function decode($token) {
        $secret = self::getSecret();
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        $header = $parts[0];
        $payload = $parts[1];
        $signature = $parts[2];

        $expectedSignature = hash_hmac('sha256', $header . "." . $payload, $secret, true);
        $expectedSignature = self::base64url_encode($expectedSignature);

        if (!hash_equals($signature, $expectedSignature)) {
            if (class_exists('Logger')) {
                Logger::warning("Invalid JWT signature", ['token' => substr($token, 0, 20) . '...']);
            }
            return null;
        }

        $payload = json_decode(self::base64url_decode($payload), true);

        if (!$payload) {
            return null;
        }

        if (isset($payload['exp']) && $payload['exp'] < time()) {
            if (class_exists('Logger')) {
                Logger::info("JWT token expired");
            }
            return null;
        }

        return $payload;
    }

    private static function base64url_encode($data) {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64url_decode($data) {
        return base64_decode(strtr($data, '-_', '+/') . str_repeat('=', 3 - (3 + strlen($data)) % 4));
    }
}
?>