<?php
/**
 * Logger Utility Class
 * Handles application logging with different log levels
 */

class Logger {
    private static $logPath;
    private static $logLevel;
    private static $levels = ['debug', 'info', 'warning', 'error', 'critical'];

    /**
     * Initialize logger
     */
    public static function init() {
        self::$logPath = Config::get('LOG_PATH', __DIR__ . '/../logs/');
        self::$logLevel = Config::get('LOG_LEVEL', 'info');
        
        // Create logs directory if it doesn't exist
        if (!is_dir(self::$logPath)) {
            mkdir(self::$logPath, 0755, true);
        }
    }

    /**
     * Log a message
     */
    private static function log($level, $message, $context = []) {
        self::init();
        
        // Check if we should log this level
        $currentLevelIndex = array_search(self::$logLevel, self::$levels);
        $messageLevelIndex = array_search($level, self::$levels);
        
        if ($messageLevelIndex < $currentLevelIndex) {
            return;
        }
        
        $timestamp = date('Y-m-d H:i:s');
        $contextStr = !empty($context) ? ' ' . json_encode($context) : '';
        $logMessage = "[$timestamp] [$level] $message$contextStr" . PHP_EOL;
        
        $logFile = self::$logPath . date('Y-m-d') . '.log';
        
        // Rotate log if too large
        if (file_exists($logFile) && filesize($logFile) > Config::getInt('LOG_MAX_SIZE', 10485760)) {
            rename($logFile, $logFile . '.' . time());
        }
        
        file_put_contents($logFile, $logMessage, FILE_APPEND | LOCK_EX);
        
        // Also log to error_log in production for critical errors
        if ($level === 'critical' && Config::isProduction()) {
            error_log($logMessage);
        }
    }

    /**
     * Log debug message
     */
    public static function debug($message, $context = []) {
        self::log('debug', $message, $context);
    }

    /**
     * Log info message
     */
    public static function info($message, $context = []) {
        self::log('info', $message, $context);
    }

    /**
     * Log warning message
     */
    public static function warning($message, $context = []) {
        self::log('warning', $message, $context);
    }

    /**
     * Log error message
     */
    public static function error($message, $context = []) {
        self::log('error', $message, $context);
    }

    /**
     * Log critical message
     */
    public static function critical($message, $context = []) {
        self::log('critical', $message, $context);
    }

    /**
     * Log exception
     */
    public static function exception(Exception $e, $context = []) {
        $message = get_class($e) . ': ' . $e->getMessage();
        $context['file'] = $e->getFile();
        $context['line'] = $e->getLine();
        $context['trace'] = $e->getTraceAsString();
        
        self::error($message, $context);
    }
}
?>

