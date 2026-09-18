<?php
/**
 * MotoClinica - ViewHistory Model
 * 
 * Logs Fix Card views for user history and admin metrics.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

class ViewHistory
{
    /**
     * Records a view event for a user and Fix Card.
     *
     * @param int $userId
     * @param int $fixCardId
     * @return bool
     */
    public static function recordView(int $userId, int $fixCardId): bool
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('INSERT INTO view_history (user_id, fix_card_id) VALUES (:user_id, :fix_card_id)');
        return $stmt->execute(['user_id' => $userId, 'fix_card_id' => $fixCardId]);
    }

    /**
     * Retrieves the most recently viewed Fix Cards for a user.
     *
     * @param int $userId
     * @param int $limit
     * @return array<int, array<string, mixed>>
     */
    public static function getUserHistory(int $userId, int $limit = 20): array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            SELECT fc.id, fc.title, fc.description, fc.system_tag, fc.skill_level, vh.viewed_at
            FROM view_history vh
            JOIN fix_cards fc ON vh.fix_card_id = fc.id
            WHERE vh.user_id = :user_id
            ORDER BY vh.viewed_at DESC
            LIMIT :limit
        ');
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /**
     * Counts total view occurrences for a specific Fix Card.
     *
     * @param int $fixCardId
     * @return int
     */
    public static function countByCard(int $fixCardId): int
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM view_history WHERE fix_card_id = :fix_card_id');
        $stmt->execute(['fix_card_id' => $fixCardId]);
        return (int)$stmt->fetchColumn();
    }
}
