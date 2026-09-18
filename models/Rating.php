<?php
/**
 * MotoClinica - Rating Model
 * 
 * Manages 1-5 star user ratings and review comments on Fix Cards.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

class Rating
{
    /**
     * Upserts a user rating and optional comment for a Fix Card (one per user per card).
     *
     * @param int $userId
     * @param int $fixCardId
     * @param int $rating 1 to 5
     * @param string|null $comment
     * @return bool
     */
    public static function upsert(int $userId, int $fixCardId, int $rating, ?string $comment = null): bool
    {
        $pdo = getDbConnection();
        $rating = max(1, min(5, $rating));

        $stmt = $pdo->prepare('
            INSERT INTO ratings (user_id, fix_card_id, rating, comment)
            VALUES (:user_id, :fix_card_id, :rating, :comment)
            ON DUPLICATE KEY UPDATE 
                rating = VALUES(rating),
                comment = VALUES(comment),
                updated_at = CURRENT_TIMESTAMP
        ');
        return $stmt->execute([
            'user_id'     => $userId,
            'fix_card_id' => $fixCardId,
            'rating'      => $rating,
            'comment'     => $comment,
        ]);
    }

    /**
     * Retrieves all ratings and comments for a specific Fix Card.
     *
     * @param int $fixCardId
     * @return array<int, array<string, mixed>>
     */
    public static function getByCard(int $fixCardId): array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            SELECT r.id, r.user_id, u.name as user_name, r.rating, r.comment, r.created_at
            FROM ratings r
            JOIN users u ON r.user_id = u.id
            WHERE r.fix_card_id = :fix_card_id
            ORDER BY r.created_at DESC
        ');
        $stmt->execute(['fix_card_id' => $fixCardId]);
        return $stmt->fetchAll();
    }

    /**
     * Calculates average rating and total ratings count for a Fix Card.
     *
     * @param int $fixCardId
     * @return array{avg_rating: float, count: int}
     */
    public static function getAverage(int $fixCardId): array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            SELECT AVG(rating) as avg_rating, COUNT(*) as count 
            FROM ratings 
            WHERE fix_card_id = :fix_card_id
        ');
        $stmt->execute(['fix_card_id' => $fixCardId]);
        $row = $stmt->fetch();
        return [
            'avg_rating' => $row['avg_rating'] !== null ? round((float)$row['avg_rating'], 1) : 0.0,
            'count'      => (int)($row['count'] ?? 0),
        ];
    }
}
