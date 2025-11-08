<?php
/**
 * Authentication Utility Class
 */

class Auth {
    public static function getCurrentUser($pdo) {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? '';
        
        if (!preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            return null;
        }
        
        $token = $matches[1];
        $payload = JWT::decode($token);
        
        if (!$payload || !isset($payload['user_id'])) {
            return null;
        }
        
        // Get user from database
        $stmt = $pdo->prepare("SELECT id, name, email, role, phone, address, avatar_url FROM users WHERE id = ? AND is_active = 1");
        $stmt->execute([$payload['user_id']]);
        $user = $stmt->fetch();
        
        return $user;
    }

    public static function requireAuth($pdo) {
        $user = self::getCurrentUser($pdo);
        if (!$user) {
            throw new Exception('Unauthorized', 401);
        }
        return $user;
    }

    public static function requireRole($pdo, $roles) {
        $user = self::requireAuth($pdo);
        if (!in_array($user['role'], (array)$roles)) {
            throw new Exception('Forbidden', 403);
        }
        return $user;
    }

    public static function hashPassword($password) {
        return password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    }

    public static function verifyPassword($password, $hash) {
        return password_verify($password, $hash);
    }
}
?>
