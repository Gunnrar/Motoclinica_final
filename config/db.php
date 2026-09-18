<?php
/**
 * MotoClinica - Database Configuration & PDO Singleton
 * 
 * Manages database connectivity using a singleton PDO instance.
 * Catches all PDOExceptions, logs errors securely to a local log file,
 * and masks raw SQL errors from end users.
 */

declare(strict_types=1);

// Load local database constants if not already defined
if (!defined('DB_HOST')) {
    define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
}
if (!defined('DB_PORT')) {
    define('DB_PORT', getenv('DB_PORT') ?: '3306');
}
if (!defined('DB_NAME')) {
    define('DB_NAME', getenv('DB_NAME') ?: 'motoclinica');
}
if (!defined('DB_USER')) {
    define('DB_USER', getenv('DB_USER') ?: 'root');
}
if (!defined('DB_PASS')) {
    define('DB_PASS', getenv('DB_PASS') !== false ? getenv('DB_PASS') : '');
}
if (!defined('DB_CHARSET')) {
    define('DB_CHARSET', 'utf8mb4');
}

// Log directory and file path
define('DB_LOG_DIR', __DIR__ . '/../logs');
define('DB_LOG_FILE', DB_LOG_DIR . '/db_errors.log');

class Database
{
    /** @var PDO|null Holds the single PDO instance */
    private static ?PDO $instance = null;

    /**
     * Private constructor to prevent direct instantiation.
     */
    private function __construct()
    {
    }

    /**
     * Prevent cloning of the singleton instance.
     */
    private function __clone()
    {
    }

    /**
     * Prevent unserializing of the singleton instance.
     */
    public function __wakeup()
    {
        throw new \Exception("Cannot unserialize a singleton instance.");
    }

    /**
     * Returns the singleton PDO database connection.
     *
     * @return PDO
     */
    public static function getConnection(): PDO
    {
        if (self::$instance === null) {
            $dsn = sprintf(
                'mysql:host=%s;port=%s;dbname=%s;charset=%s',
                DB_HOST,
                DB_PORT,
                DB_NAME,
                DB_CHARSET
            );

            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];

            try {
                self::$instance = new PDO($dsn, DB_USER, DB_PASS, $options);
            } catch (PDOException $e) {
                self::logError($e->getMessage(), [
                    'code' => $e->getCode(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                ]);

                // Show safe generic user message; never expose raw credentials or SQL details
                http_response_code(500);
                die('A database error occurred. Please try again later or contact the administrator.');
            }
        }

        return self::$instance;
    }

    /**
     * Securely logs database errors to a local log file with timestamps.
     *
     * @param string $message
     * @param array<string, mixed> $context
     * @return void
     */
    public static function logError(string $message, array $context = []): void
    {
        if (!is_dir(DB_LOG_DIR)) {
            @mkdir(DB_LOG_DIR, 0755, true);
        }

        $timestamp = date('Y-m-d H:i:s');
        $contextString = !empty($context) ? ' | Context: ' . json_encode($context) : '';
        $formattedLog = sprintf("[%s] DB ERROR: %s%s\n", $timestamp, $message, $contextString);

        @error_log($formattedLog, 3, DB_LOG_FILE);
    }
}

/**
 * Global helper function to retrieve the shared PDO database connection.
 *
 * @return PDO
 */
function getDbConnection(): PDO
{
    return Database::getConnection();
}
