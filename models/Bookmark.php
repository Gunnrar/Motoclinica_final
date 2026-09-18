<?php
/**
 * MotoClinica - Bookmark Model
 * 
 * Handles user saved workshop Fix Cards.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

class Bookmark
{
    /**
     * Checks if a specific Fix Card is bookmarked by a user.
     *
     * @param int $userId
     * @param int $fixCardId
     * @return bool
     */
    public static function isBookmarked(int $userId, int $fixCardId): bool
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT 1 FROM bookmarks WHERE user_id = :user_id AND fix_card_id = :fix_card_id LIMIT 1');
        $stmt->execute(['user_id' => $userId, 'fix_card_id' => $fixCardId]);
        return (bool)$stmt->fetchColumn();
    }

    /**
     * Toggles a bookmark for a user: adds if not present, removes if already bookmarked.
     *
     * @param int $userId
     * @param int $fixCardId
     * @return bool True if now bookmarked, False if removed
     */
    public static function toggle(int $userId, int $fixCardId): bool
    {
        $pdo = getDbConnection();
        if (self::isBookmarked($userId, $fixCardId)) {
            $stmt = $pdo->prepare('DELETE FROM bookmarks WHERE user_id = :user_id AND fix_card_id = :fix_card_id');
            $stmt->execute(['user_id' => $userId, 'fix_card_id' => $fixCardId]);
            return false;
        } else {
            $stmt = $pdo->prepare('INSERT INTO bookmarks (user_id, fix_card_id) VALUES (:user_id, :fix_card_id)');
            $stmt->execute(['user_id' => $userId, 'fix_card_id' => $fixCardId]);
            return true;
        }
    }

    /**
     * Retrieves all bookmarked Fix Cards for a specific user.
     *
     * @param int $userId
     * @return array<int, array<string, mixed>>
     */
    public static function getUserBookmarks(int $userId): array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            SELECT fc.id, fc.title, fc.description, fc.system_tag, fc.skill_level, b.bookmarked_at
            FROM bookmarks b
            JOIN fix_cards fc ON b.fix_card_id = fc.id
            WHERE b.user_id = :user_id
            ORDER BY b.bookmarked_at DESC
        ');
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll();
    }

    /**
     * Counts the total bookmarks for a specific Fix Card.
     *
     * @param int $fixCardId
     * @return int
     */
    public static function countByCard(int $fixCardId): int
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM bookmarks WHERE fix_card_id = :fix_card_id');
        $stmt->execute(['fix_card_id' => $fixCardId]);
        return (int)$stmt->fetchColumn();
    }
}
