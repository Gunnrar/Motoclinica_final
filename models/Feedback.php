<?php
/**
 * MotoClinica - Feedback Model
 * 
 * Logs self-check resolution responses ("Did this fix your issue?").
 * NOTE: This feedback is stored strictly for academic thesis analytics and repair quality scoring.
 * It NEVER restricts, alters, or gates user access to any platform features.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

class Feedback
{
    /**
     * Submits a self-check resolution outcome for a Fix Card.
     *
     * @param int $userId
     * @param int $fixCardId
     * @param bool $resolved
     * @return bool
     */
    public static function submit(int $userId, int $fixCardId, bool $resolved): bool
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            INSERT INTO self_check_feedback (user_id, fix_card_id, resolved)
            VALUES (:user_id, :fix_card_id, :resolved)
        ');
        return $stmt->execute([
            'user_id'     => $userId,
            'fix_card_id' => $fixCardId,
            'resolved'    => $resolved ? 1 : 0,
        ]);
    }

    /**
     * Retrieves resolution statistics (total responses, resolved count, percentage) for a Fix Card.
     *
     * @param int $fixCardId
     * @return array{total: int, resolved: int, rate: float}
     */
    public static function getStatsByCard(int $fixCardId): array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN resolved = 1 THEN 1 ELSE 0 END) as resolved
            FROM self_check_feedback 
            WHERE fix_card_id = :fix_card_id
        ');
        $stmt->execute(['fix_card_id' => $fixCardId]);
        $res = $stmt->fetch();
        $total = (int)($res['total'] ?? 0);
        $resolved = (int)($res['resolved'] ?? 0);
        $rate = $total > 0 ? round(($resolved / $total) * 100, 1) : 0.0;

        return [
            'total'    => $total,
            'resolved' => $resolved,
            'rate'     => $rate,
        ];
    }
}
