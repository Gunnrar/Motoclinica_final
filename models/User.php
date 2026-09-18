<?php
/**
 * MotoClinica - User Model
 * 
 * Handles database operations for user accounts, credentials, and profiles.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

class User
{
    /**
     * Finds a user record by unique email address.
     *
     * @param string $email
     * @return array<string, mixed>|null
     */
    public static function findByEmail(string $email): ?array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT id, name, email, password_hash, role, skill_tier, created_at FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    /**
     * Finds a user record by primary key ID.
     *
     * @param int $id
     * @return array<string, mixed>|null
     */
    public static function findById(int $id): ?array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT id, name, email, role, skill_tier, created_at FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    /**
     * Creates a new user record with standard 'user' role.
     *
     * @param string $name
     * @param string $email
     * @param string $password
     * @param string $skillTier
     * @return int Inserted user ID
     */
    public static function create(string $name, string $email, string $password, string $skillTier = 'beginner'): int
    {
        $pdo = getDbConnection();
        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        
        // Strict guard: skill tier must be one of allowed ENUM values
        $validTiers = ['beginner', 'intermediate', 'advanced'];
        if (!in_array($skillTier, $validTiers, true)) {
            $skillTier = 'beginner';
        }

        $stmt = $pdo->prepare('
            INSERT INTO users (name, email, password_hash, role, skill_tier)
            VALUES (:name, :email, :password_hash, "user", :skill_tier)
        ');
        $stmt->execute([
            'name'          => $name,
            'email'         => $email,
            'password_hash' => $passwordHash,
            'skill_tier'    => $skillTier,
        ]);

        return (int)$pdo->lastInsertId();
    }

    /**
     * Updates an existing user's profile details without altering their role.
     *
     * @param int $id
     * @param string $name
     * @param string $email
     * @param string $skillTier
     * @return bool
     */
    public static function updateProfile(int $id, string $name, string $email, string $skillTier): bool
    {
        $pdo = getDbConnection();
        $validTiers = ['beginner', 'intermediate', 'advanced'];
        if (!in_array($skillTier, $validTiers, true)) {
            $skillTier = 'beginner';
        }

        $stmt = $pdo->prepare('
            UPDATE users 
            SET name = :name, email = :email, skill_tier = :skill_tier
            WHERE id = :id
        ');
        return $stmt->execute([
            'name'       => $name,
            'email'      => $email,
            'skill_tier' => $skillTier,
            'id'         => $id,
        ]);
    }

    /**
     * Retrieves total registered user count for platform metrics.
     *
     * @return int
     */
    public static function countAll(): int
    {
        $pdo = getDbConnection();
        $stmt = $pdo->query('SELECT COUNT(*) FROM users');
        return (int)$stmt->fetchColumn();
    }
}
