<?php
/**
 * MotoClinica - Triage Model
 * 
 * Drives the dynamic 2-step symptom wizard via database tables.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

class Triage
{
    /**
     * Retrieves all triage questions ordered by step.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function getQuestions(): array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->query('SELECT id, step_order, question_text, help_text FROM triage_questions ORDER BY step_order ASC');
        return $stmt->fetchAll();
    }

    /**
     * Retrieves options belonging to a specific triage question.
     *
     * @param int $questionId
     * @return array<int, array<string, mixed>>
     */
    public static function getOptionsForQuestion(int $questionId): array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            SELECT id, question_id, option_code, option_label, description, system_tag 
            FROM triage_options 
            WHERE question_id = :question_id 
            ORDER BY id ASC
        ');
        $stmt->execute(['question_id' => $questionId]);
        return $stmt->fetchAll();
    }

    /**
     * Retrieves suggested Fix Cards matching a selected symptom code or system tag.
     *
     * @param string $symptomCode
     * @return array<int, array<string, mixed>>
     */
    public static function getSuggestions(string $symptomCode): array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            SELECT fc.id, fc.title, fc.description, fc.system_tag, fc.skill_level, tm.symptom_title
            FROM triage_mappings tm
            JOIN fix_cards fc ON tm.fix_card_id = fc.id
            WHERE tm.symptom_code = :symptom_code
            ORDER BY tm.match_priority ASC, fc.id ASC
            LIMIT 5
        ');
        $stmt->execute(['symptom_code' => $symptomCode]);
        return $stmt->fetchAll();
    }
}
