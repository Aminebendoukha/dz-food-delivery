<?php
/**
 * Backend Setup Script
 * Helps configure the DZ Food Delivery backend
 */

echo "🚀 DZ Food Delivery Backend Setup\n";
echo "================================\n\n";

// Check PHP version
if (version_compare(PHP_VERSION, '8.0.0', '<')) {
    echo "❌ PHP 8.0 or higher is required. Current version: " . PHP_VERSION . "\n";
    exit(1);
}
echo "✅ PHP version: " . PHP_VERSION . "\n";

// Check required extensions
$required_extensions = ['pdo', 'pdo_pgsql', 'json', 'openssl', 'mbstring'];
foreach ($required_extensions as $ext) {
    if (extension_loaded($ext)) {
        echo "✅ Extension '$ext' is loaded\n";
    } else {
        echo "❌ Extension '$ext' is missing\n";
        exit(1);
    }
}

echo "\n📋 Database Configuration\n";
echo "------------------------\n";

// Get database configuration
$host = readline("Database host (default: localhost): ") ?: 'localhost';
$dbname = readline("Database name (default: food_delivery): ") ?: 'food_delivery';
$username = readline("Database username (default: root): ") ?: 'root';
$password = readline("Database password: ");

// Test database connection
try {
    $pdo = new PDO("pgsql:host=$host;port=5432;dbname=$dbname", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
    echo "✅ Database connection successful\n";
} catch (PDOException $e) {
    echo "❌ Database connection failed: " . $e->getMessage() . "\n";
    exit(1);
}

// Check if tables exist
$tables = ['users', 'restaurants', 'categories', 'meals', 'orders', 'order_items', 'reviews', 'favorites'];
$missing_tables = [];

foreach ($tables as $table) {
    try {
        $stmt = $pdo->query("SELECT 1 FROM $table LIMIT 1");
        echo "✅ Table '$table' exists\n";
    } catch (PDOException $e) {
        $missing_tables[] = $table;
        echo "❌ Table '$table' missing\n";
    }
}

if (!empty($missing_tables)) {
    echo "\n⚠️  Some tables are missing. Please run the database schema:\n";
    echo "mysql -u $username -p $dbname < database/schema.sql\n\n";
} else {
    echo "\n✅ All database tables exist\n";
}

// Update database configuration
$config_content = "<?php
/**
 * Database Configuration and Connection
 */

class Database {
    private \$host = '$host';
    private \$db_name = '$dbname';
    private \$username = '$username';
    private \$password = '$password';
    private \$port = '5432';
    private \$conn;

    public function getConnection() {
        \$this->conn = null;

        try {
            \$this->conn = new PDO(
                \"pgsql:host=\" . \$this->host . \";port=\" . \$this->port . \";dbname=\" . \$this->db_name,
                \$this->username,
                \$this->password,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false
                ]
            );
        } catch(PDOException \$exception) {
            throw new Exception(\"Connection error: \" . \$exception->getMessage());
        }

        return \$this->conn;
    }
}
?>";

file_put_contents(__DIR__ . '/config/database.php', $config_content);
echo "✅ Database configuration updated\n";

echo "\n🔐 JWT Configuration\n";
echo "-------------------\n";

$jwt_secret = readline("JWT secret key (press Enter for default): ") ?: 'your-super-secret-jwt-key-change-this-in-production';

$jwt_content = "<?php
/**
 * JWT Configuration and Helper Functions
 */

class JWT {
    private static \$secret = '$jwt_secret';
    private static \$algorithm = 'HS256';

    public static function encode(\$payload) {
        \$header = json_encode(['typ' => 'JWT', 'alg' => self::\$algorithm]);
        \$payload['exp'] = time() + (60 * 60 * 24); // 24 hours
        \$payload['iat'] = time();
        \$payload = json_encode(\$payload);

        \$base64Header = self::base64url_encode(\$header);
        \$base64Payload = self::base64url_encode(\$payload);

        \$signature = hash_hmac('sha256', \$base64Header . \".\" . \$base64Payload, self::\$secret, true);
        \$base64Signature = self::base64url_encode(\$signature);

        return \$base64Header . \".\" . \$base64Payload . \".\" . \$base64Signature;
    }

    public static function decode(\$token) {
        \$parts = explode('.', \$token);
        if (count(\$parts) !== 3) {
            return null;
        }

        \$header = \$parts[0];
        \$payload = \$parts[1];
        \$signature = \$parts[2];

        \$expectedSignature = hash_hmac('sha256', \$header . \".\" . \$payload, self::\$secret, true);
        \$expectedSignature = self::base64url_encode(\$expectedSignature);

        if (!hash_equals(\$signature, \$expectedSignature)) {
            return null;
        }

        \$payload = json_decode(self::base64url_decode(\$payload), true);

        if (\$payload['exp'] < time()) {
            return null;
        }

        return \$payload;
    }

    private static function base64url_encode(\$data) {
        return rtrim(strtr(base64_encode(\$data), '+/', '-_'), '=');
    }

    private static function base64url_decode(\$data) {
        return base64_decode(strtr(\$data, '-_', '+/') . str_repeat('=', 3 - (3 + strlen(\$data)) % 4));
    }
}
?>";

file_put_contents(__DIR__ . '/config/jwt.php', $jwt_content);
echo "✅ JWT configuration updated\n";

echo "\n🌐 CORS Configuration\n";
echo "-------------------\n";

$frontend_url = readline("Frontend URL (default: http://localhost:5173): ") ?: 'http://localhost:5173';

// Update CORS in index.php
$index_content = file_get_contents(__DIR__ . '/index.php');
$index_content = str_replace(
    "header('Access-Control-Allow-Origin: http://localhost:5173');",
    "header('Access-Control-Allow-Origin: $frontend_url');",
    $index_content
);
file_put_contents(__DIR__ . '/index.php', $index_content);
echo "✅ CORS configuration updated\n";

echo "\n🎉 Setup Complete!\n";
echo "=================\n";
echo "Your DZ Food Delivery backend is now configured.\n\n";

echo "📝 Next Steps:\n";
echo "1. Start your web server (Apache/Nginx)\n";
echo "2. Test the API: http://localhost:8000/api/health\n";
echo "3. Start your frontend application\n";
echo "4. Test the full application\n\n";

echo "🔧 Test the backend:\n";
echo "php test.php\n\n";

echo "📚 Documentation:\n";
echo "See README.md for detailed API documentation\n";

?>
