<?php
/**
 * Simple test script to verify backend setup
 */

// Test database connection
try {
    require_once __DIR__ . '/config/database.php';
    $db = new Database();
    $pdo = $db->getConnection();
    echo "✅ Database connection successful\n";
} catch (Exception $e) {
    echo "❌ Database connection failed: " . $e->getMessage() . "\n";
    exit(1);
}

// Test JWT functionality
try {
    require_once __DIR__ . '/config/jwt.php';
    $testPayload = ['user_id' => 1, 'test' => true];
    $token = JWT::encode($testPayload);
    $decoded = JWT::decode($token);
    
    if ($decoded && $decoded['user_id'] == 1) {
        echo "✅ JWT functionality working\n";
    } else {
        echo "❌ JWT functionality failed\n";
    }
} catch (Exception $e) {
    echo "❌ JWT test failed: " . $e->getMessage() . "\n";
}

// Test database tables
try {
    $tables = ['users', 'restaurants', 'categories', 'meals', 'orders', 'order_items', 'reviews', 'favorites'];
    foreach ($tables as $table) {
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM $table");
        $result = $stmt->fetch();
        echo "✅ Table '$table' exists with {$result['count']} records\n";
    }
} catch (Exception $e) {
    echo "❌ Database table test failed: " . $e->getMessage() . "\n";
}

// Test API endpoints
$baseUrl = 'http://localhost:8000/api';

echo "\n🔍 Testing API endpoints:\n";

// Health check
$health = file_get_contents($baseUrl . '/health');
if ($health) {
    $data = json_decode($health, true);
    if ($data && isset($data['success']) && $data['success']) {
        echo "✅ Health check endpoint working\n";
    } else {
        echo "❌ Health check endpoint failed\n";
    }
} else {
    echo "❌ Health check endpoint not accessible\n";
}

// Test restaurants endpoint
$restaurants = file_get_contents($baseUrl . '/restaurants');
if ($restaurants) {
    $data = json_decode($restaurants, true);
    if ($data && isset($data['success']) && $data['success']) {
        $count = count($data['data']['restaurants']);
        echo "✅ Restaurants endpoint working ($count restaurants)\n";
    } else {
        echo "❌ Restaurants endpoint failed\n";
    }
} else {
    echo "❌ Restaurants endpoint not accessible\n";
}

echo "\n🎉 Backend setup verification complete!\n";
echo "If all tests passed, your backend is ready to use.\n";
?>
