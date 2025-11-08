<?php
/**
 * Database Configuration and Connection
 * Uses environment variables for secure configuration
 */

require_once __DIR__ . '/Config.php';

class Database {
    private $host;
    private $db_name;
    private $username;
    private $password;
    private $port;
    private $conn;
    private static $instance = null;

    public function __construct() {
        $this->host = Config::get('DB_HOST', 'localhost');
        $this->db_name = Config::get('DB_NAME', 'food_delivery');
        $this->username = Config::get('DB_USER', 'postgres');
        $this->password = Config::get('DB_PASS', '');
        $this->port = Config::get('DB_PORT', '5432');
    }

    /**
     * Get singleton instance
     */
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Get database connection
     */
    public function getConnection() {
        if ($this->conn !== null) {
            return $this->conn;
        }

        try {
            $dsn = "pgsql:host={$this->host};port={$this->port};dbname={$this->db_name}";
            
            $this->conn = new PDO(
                $dsn,
                $this->username,
                $this->password,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                    PDO::ATTR_PERSISTENT => false,
                    PDO::ATTR_TIMEOUT => 5
                ]
            );
            
            // Set timezone
            $this->conn->exec("SET timezone = 'UTC'");
            
        } catch(PDOException $exception) {
            // Log error if Logger is available
            if (class_exists('Logger')) {
                Logger::critical("Database connection failed", [
                    'error' => $exception->getMessage(),
                    'host' => $this->host,
                    'db' => $this->db_name
                ]);
            }
            
            throw new Exception("Database connection failed. Please check your configuration.");
        }

        return $this->conn;
    }

    /**
     * Close connection
     */
    public function close() {
        $this->conn = null;
    }
}
?>