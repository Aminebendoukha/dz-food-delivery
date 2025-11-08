<?php
/**
 * Enhanced Validation Utility Class
 * Provides comprehensive input validation and sanitization
 */

class Validation {
    /**
     * Validate email address
     */
    public static function validateEmail($email) {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    /**
     * Validate password strength
     */
    public static function validatePassword($password, $minLength = 8) {
        if (strlen($password) < $minLength) {
            return false;
        }
        // Optional: Add more complexity requirements
        // if (!preg_match('/[A-Z]/', $password)) return false;
        // if (!preg_match('/[0-9]/', $password)) return false;
        return true;
    }

    /**
     * Validate phone number
     */
    public static function validatePhone($phone) {
        // Remove common formatting characters
        $phone = preg_replace('/[\s\-\(\)]/', '', $phone);
        // Check if it's a valid phone number (8-15 digits, optional + prefix)
        return preg_match('/^\+?[0-9]{8,15}$/', $phone);
    }

    /**
     * Sanitize string input
     */
    public static function sanitizeInput($input) {
        if (is_array($input)) {
            return array_map([self::class, 'sanitizeInput'], $input);
        }
        return htmlspecialchars(strip_tags(trim($input)), ENT_QUOTES, 'UTF-8');
    }

    /**
     * Sanitize for SQL (use with prepared statements)
     */
    public static function sanitizeForSQL($input) {
        return trim($input);
    }

    /**
     * Get JSON input from request body
     */
    public static function getJsonInput() {
        $json = file_get_contents('php://input');
        $data = json_decode($json, true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception('Invalid JSON input: ' . json_last_error_msg());
        }
        
        return $data ?? [];
    }

    /**
     * Validate required fields
     */
    public static function validateRequired($data, $requiredFields) {
        $errors = [];
        
        foreach ($requiredFields as $field) {
            if (!isset($data[$field]) || trim($data[$field]) === '') {
                $errors[] = "Field '$field' is required";
            }
        }
        
        return $errors;
    }

    /**
     * Validate integer
     */
    public static function validateInt($value, $min = null, $max = null) {
        if (!is_numeric($value)) {
            return false;
        }
        
        $int = (int)$value;
        
        if ($min !== null && $int < $min) {
            return false;
        }
        
        if ($max !== null && $int > $max) {
            return false;
        }
        
        return true;
    }

    /**
     * Validate float
     */
    public static function validateFloat($value, $min = null, $max = null) {
        if (!is_numeric($value)) {
            return false;
        }
        
        $float = (float)$value;
        
        if ($min !== null && $float < $min) {
            return false;
        }
        
        if ($max !== null && $float > $max) {
            return false;
        }
        
        return true;
    }

    /**
     * Validate string length
     */
    public static function validateLength($value, $min = null, $max = null) {
        $length = mb_strlen($value);
        
        if ($min !== null && $length < $min) {
            return false;
        }
        
        if ($max !== null && $length > $max) {
            return false;
        }
        
        return true;
    }

    /**
     * Validate URL
     */
    public static function validateUrl($url) {
        return filter_var($url, FILTER_VALIDATE_URL) !== false;
    }

    /**
     * Validate date format
     */
    public static function validateDate($date, $format = 'Y-m-d') {
        $d = DateTime::createFromFormat($format, $date);
        return $d && $d->format($format) === $date;
    }

    /**
     * Validate enum value
     */
    public static function validateEnum($value, $allowedValues) {
        return in_array($value, $allowedValues);
    }

    /**
     * Sanitize filename
     */
    public static function sanitizeFilename($filename) {
        // Remove any character that isn't alphanumeric, dot, hyphen, or underscore
        $filename = preg_replace('/[^a-zA-Z0-9._-]/', '', $filename);
        // Remove multiple dots
        $filename = preg_replace('/\.{2,}/', '.', $filename);
        return $filename;
    }

    /**
     * Validate file upload
     */
    public static function validateFileUpload($file, $allowedTypes = [], $maxSize = 5242880) {
        $errors = [];
        
        if (!isset($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
            $errors[] = 'File upload error';
            return $errors;
        }
        
        if ($file['size'] > $maxSize) {
            $errors[] = 'File size exceeds maximum allowed size';
        }
        
        if (!empty($allowedTypes)) {
            $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            if (!in_array($ext, $allowedTypes)) {
                $errors[] = 'File type not allowed';
            }
        }
        
        return $errors;
    }

    /**
     * Validate and sanitize array of data
     */
    public static function validateAndSanitize($data, $rules) {
        $sanitized = [];
        $errors = [];
        
        foreach ($rules as $field => $rule) {
            $value = $data[$field] ?? null;
            
            // Check required
            if (isset($rule['required']) && $rule['required'] && ($value === null || trim($value) === '')) {
                $errors[$field] = "Field '$field' is required";
                continue;
            }
            
            // Skip validation if field is empty and not required
            if ($value === null || trim($value) === '') {
                $sanitized[$field] = $rule['default'] ?? null;
                continue;
            }
            
            // Validate type
            if (isset($rule['type'])) {
                switch ($rule['type']) {
                    case 'email':
                        if (!self::validateEmail($value)) {
                            $errors[$field] = "Invalid email format";
                            continue 2;
                        }
                        break;
                    case 'int':
                        if (!self::validateInt($value, $rule['min'] ?? null, $rule['max'] ?? null)) {
                            $errors[$field] = "Invalid integer value";
                            continue 2;
                        }
                        $value = (int)$value;
                        break;
                    case 'float':
                        if (!self::validateFloat($value, $rule['min'] ?? null, $rule['max'] ?? null)) {
                            $errors[$field] = "Invalid float value";
                            continue 2;
                        }
                        $value = (float)$value;
                        break;
                    case 'string':
                        if (isset($rule['length'])) {
                            if (!self::validateLength($value, $rule['length']['min'] ?? null, $rule['length']['max'] ?? null)) {
                                $errors[$field] = "Invalid string length";
                                continue 2;
                            }
                        }
                        $value = self::sanitizeInput($value);
                        break;
                }
            }
            
            // Validate enum
            if (isset($rule['enum']) && !self::validateEnum($value, $rule['enum'])) {
                $errors[$field] = "Invalid value. Must be one of: " . implode(', ', $rule['enum']);
                continue;
            }
            
            $sanitized[$field] = $value;
        }
        
        return [
            'data' => $sanitized,
            'errors' => $errors
        ];
    }
}
?>
