<?php
/**
 * Authentication Route Handlers
 * Enhanced with better validation, error handling, and password reset
 */

function handleLogin($pdo, $response) {
    try {
        $data = Validation::getJsonInput();
        
        $errors = Validation::validateRequired($data, ['email', 'password']);
        if (!empty($errors)) {
            $response->error('Validation failed', 400, null, $errors);
            return;
        }
        
        $email = Validation::sanitizeInput($data['email']);
        $password = $data['password'];
        
        if (!Validation::validateEmail($email)) {
            $response->error('Invalid email format', 400);
            return;
        }
        
        // Get user
        $stmt = $pdo->prepare("SELECT id, name, email, password, role, phone, address, avatar_url, is_active FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if (!$user) {
            Logger::warning("Login attempt with non-existent email", ['email' => $email]);
            $response->error('Invalid email or password', 401);
            return;
        }
        
        if (!$user['is_active']) {
            Logger::warning("Login attempt for inactive account", ['email' => $email]);
            $response->error('Account is inactive', 403);
            return;
        }
        
        if (!Auth::verifyPassword($password, $user['password'])) {
            Logger::warning("Failed login attempt", ['email' => $email]);
            $response->error('Invalid email or password', 401);
            return;
        }
        
        // Generate JWT
        $token = JWT::encode([
            'user_id' => $user['id'],
            'email' => $user['email'],
            'role' => $user['role']
        ]);
        
        // Remove password from response
        unset($user['password']);
        
        Logger::info("User logged in successfully", [
            'user_id' => $user['id'],
            'email' => $email,
            'role' => $user['role']
        ]);
        
        $response->success([
            'token' => $token,
            'user' => $user
        ], 'Login successful');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleLogin']);
        $response->error('Login failed: ' . $e->getMessage(), 500);
    }
}

function handleRegister($pdo, $response) {
    try {
        $data = Validation::getJsonInput();
        
        // Enhanced validation
        $rules = [
            'name' => ['type' => 'string', 'required' => true, 'length' => ['min' => 2, 'max' => 100]],
            'email' => ['type' => 'email', 'required' => true],
            'password' => ['type' => 'string', 'required' => true, 'length' => ['min' => 8, 'max' => 100]],
            'role' => ['type' => 'string', 'enum' => ['client', 'restaurant'], 'default' => 'client'],
            'phone' => ['type' => 'string'],
            'address' => ['type' => 'string', 'length' => ['max' => 500]]
        ];
        
        $validation = Validation::validateAndSanitize($data, $rules);
        if (!empty($validation['errors'])) {
            $response->error('Validation failed', 400, null, $validation['errors']);
            return;
        }
        
        $data = $validation['data'];
        $name = $data['name'];
        $email = $data['email'];
        $password = $data['password'];
        $role = $data['role'] ?? 'client';
        $phone = $data['phone'] ?? null;
        $address = $data['address'] ?? null;
        
        // Validate password strength
        if (!Validation::validatePassword($password, 8)) {
            $response->error('Password must be at least 8 characters long', 400);
            return;
        }
        
        // Validate phone if provided
        if ($phone && !Validation::validatePhone($phone)) {
            $response->error('Invalid phone number format', 400);
            return;
        }
        
        // Check if email already exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            $response->error('Email already registered', 409);
            return;
        }
        
        // Hash password
        $hashedPassword = Auth::hashPassword($password);
        
        // Create user
        $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role, phone, address) VALUES (?, ?, ?, ?, ?, ?) RETURNING id, name, email, role, phone, address, avatar_url");
        $stmt->execute([$name, $email, $hashedPassword, $role, $phone, $address]);
        $user = $stmt->fetch();
        
        // Generate JWT
        $token = JWT::encode([
            'user_id' => $user['id'],
            'email' => $user['email'],
            'role' => $user['role']
        ]);
        
        Logger::info("User registered successfully", [
            'user_id' => $user['id'],
            'email' => $email,
            'role' => $role
        ]);
        
        http_response_code(201);
        $response->success([
            'token' => $token,
            'user' => $user
        ], 'Registration successful');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleRegister']);
        $response->error('Registration failed: ' . $e->getMessage(), 500);
    }
}

function handleGetProfile($pdo, $response) {
    try {
        $user = Auth::requireAuth($pdo);
        
        // Get fresh user data
        $stmt = $pdo->prepare("SELECT id, name, email, role, phone, address, avatar_url, created_at FROM users WHERE id = ?");
        $stmt->execute([$user['id']]);
        $profile = $stmt->fetch();
        
        if (!$profile) {
            $response->error('User not found', 404);
            return;
        }
        
        $response->success(['user' => $profile], 'Profile retrieved successfully');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleGetProfile']);
        $response->error($e->getMessage(), $e->getCode() ?: 500);
    }
}

function handlePasswordReset($pdo, $response) {
    try {
        $data = Validation::getJsonInput();
        
        $errors = Validation::validateRequired($data, ['email']);
        if (!empty($errors)) {
            $response->error('Validation failed', 400, null, $errors);
            return;
        }
        
        $email = Validation::sanitizeInput($data['email']);
        
        if (!Validation::validateEmail($email)) {
            $response->error('Invalid email format', 400);
            return;
        }
        
        // Check if user exists
        $stmt = $pdo->prepare("SELECT id, name FROM users WHERE email = ? AND is_active = 1");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        // Always return success to prevent email enumeration
        if (!$user) {
            Logger::warning("Password reset requested for non-existent email", ['email' => $email]);
            $response->success(null, 'If the email exists, a password reset link has been sent');
            return;
        }
        
        // Generate reset token (32 character random string)
        $resetToken = bin2hex(random_bytes(16));
        $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour
        
        // Store reset token (you'll need to add a password_resets table)
        // For now, we'll store it in a simple way
        // In production, use a proper password_resets table
        
        Logger::info("Password reset requested", [
            'user_id' => $user['id'],
            'email' => $email
        ]);
        
        // TODO: Send email with reset link
        // For now, just log it
        Logger::info("Password reset token generated", [
            'user_id' => $user['id'],
            'token' => substr($resetToken, 0, 8) . '...'
        ]);
        
        $response->success(null, 'If the email exists, a password reset link has been sent');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handlePasswordReset']);
        $response->error('Password reset failed: ' . $e->getMessage(), 500);
    }
}

function handlePasswordResetConfirm($pdo, $response) {
    try {
        $data = Validation::getJsonInput();
        
        $errors = Validation::validateRequired($data, ['token', 'password']);
        if (!empty($errors)) {
            $response->error('Validation failed', 400, null, $errors);
            return;
        }
        
        $token = Validation::sanitizeInput($data['token']);
        $password = $data['password'];
        
        // Validate password strength
        if (!Validation::validatePassword($password, 8)) {
            $response->error('Password must be at least 8 characters long', 400);
            return;
        }
        
        // TODO: Verify token from password_resets table
        // For now, this is a placeholder
        
        $response->error('Password reset confirmation not yet implemented', 501);
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handlePasswordResetConfirm']);
        $response->error('Password reset confirmation failed: ' . $e->getMessage(), 500);
    }
}
?>
