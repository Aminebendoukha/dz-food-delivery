<?php
/**
 * DZ Food Delivery - Modern Backend API
 * Built with PHP 8+ and optimized for the React frontend
 * 
 * @version 2.0.0
 * @author DZ Food Delivery Team
 */

// Load configuration first
require_once __DIR__ . '/config/Config.php';
Config::load();

// Set error reporting based on environment
if (Config::isProduction()) {
    error_reporting(0);
    ini_set('display_errors', 0);
    ini_set('log_errors', 1);
    ini_set('error_log', __DIR__ . '/logs/php-errors.log');
} else {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
}

// Load utilities
require_once __DIR__ . '/utils/Logger.php';
require_once __DIR__ . '/utils/Middleware.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/jwt.php';
require_once __DIR__ . '/utils/Response.php';
require_once __DIR__ . '/utils/Auth.php';
require_once __DIR__ . '/utils/Validation.php';

// Initialize logger
Logger::init();

// Apply middleware
try {
    Middleware::apply();
} catch (Exception $e) {
    Logger::exception($e);
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Internal server error'
    ]);
    exit;
}

// Initialize database connection
try {
    $db = Database::getInstance();
    $pdo = $db->getConnection();
} catch (Exception $e) {
    Logger::critical("Failed to initialize database", ['error' => $e->getMessage()]);
    http_response_code(503);
    echo json_encode([
        'success' => false,
        'error' => 'Service temporarily unavailable'
    ]);
    exit;
}

// Get request details
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path = str_replace('/api', '', $path);

// Initialize response handler
$response = new Response();

// Route the request
try {
    // Health check (no logging)
    if ($path === '/health') {
        if ($method === 'GET') {
            $response->success([
                'status' => 'healthy',
                'timestamp' => date('Y-m-d H:i:s'),
                'version' => '2.0.0',
                'environment' => Config::get('APP_ENV', 'development')
            ]);
        } else {
            $response->error('Method not allowed', 405);
        }
        exit;
    }
    
    switch ($path) {
        // Authentication routes
        case '/login':
            if ($method === 'POST') {
                require_once __DIR__ . '/routes/auth.php';
                handleLogin($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        case '/register':
            if ($method === 'POST') {
                require_once __DIR__ . '/routes/auth.php';
                handleRegister($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        case '/profile':
            if ($method === 'GET') {
                require_once __DIR__ . '/routes/auth.php';
                handleGetProfile($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        case '/password/reset':
            if ($method === 'POST') {
                require_once __DIR__ . '/routes/auth.php';
                handlePasswordReset($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        case '/password/reset/confirm':
            if ($method === 'POST') {
                require_once __DIR__ . '/routes/auth.php';
                handlePasswordResetConfirm($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        // Restaurant routes
        case '/restaurants':
            if ($method === 'GET') {
                require_once __DIR__ . '/routes/restaurants.php';
                handleGetRestaurants($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        case '/restaurants/show':
            if ($method === 'GET') {
                require_once __DIR__ . '/routes/restaurants.php';
                handleGetRestaurant($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        // Meal routes
        case '/meals':
            if ($method === 'GET') {
                require_once __DIR__ . '/routes/meals.php';
                handleGetMeals($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        // Category routes
        case '/categories':
            if ($method === 'GET') {
                require_once __DIR__ . '/routes/categories.php';
                handleGetCategories($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        // Order routes
        case '/orders':
            if ($method === 'GET') {
                require_once __DIR__ . '/routes/orders.php';
                handleGetOrders($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        case '/orders/show':
            if ($method === 'GET') {
                require_once __DIR__ . '/routes/orders.php';
                handleGetOrder($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        case '/orders/update':
            if ($method === 'POST') {
                require_once __DIR__ . '/routes/orders.php';
                handleUpdateOrder($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        case '/checkout':
            if ($method === 'POST') {
                require_once __DIR__ . '/routes/orders.php';
                handleCheckout($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        // Review routes
        case '/reviews':
            if ($method === 'GET') {
                require_once __DIR__ . '/routes/reviews.php';
                handleGetReviews($pdo, $response);
            } elseif ($method === 'POST') {
                require_once __DIR__ . '/routes/reviews.php';
                handleCreateReview($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        // Favorite routes
        case '/favorites/toggle':
            if ($method === 'POST') {
                require_once __DIR__ . '/routes/favorites.php';
                handleToggleFavorite($pdo, $response);
            } else {
                $response->error('Method not allowed', 405);
            }
            break;

        default:
            Logger::warning("404 Not Found", [
                'path' => $path,
                'method' => $method,
                'ip' => $_SERVER['REMOTE_ADDR'] ?? 'UNKNOWN'
            ]);
            $response->error('Endpoint not found', 404);
            break;
    }
} catch (Exception $e) {
    Logger::exception($e, [
        'path' => $path,
        'method' => $method
    ]);
    
    // Don't expose internal errors in production
    if (Config::isProduction()) {
        $response->error('Internal server error', 500);
    } else {
        $response->error('Internal server error: ' . $e->getMessage(), 500, [
            'file' => $e->getFile(),
            'line' => $e->getLine(),
            'trace' => $e->getTraceAsString()
        ]);
    }
}
?>
