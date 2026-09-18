<?php
/**
 * MotoClinica - FixCard Model
 * 
 * Manages database queries for Fix Cards including search, filtering, and CRUD.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

class FixCard
{
    /**
     * Retrieves paginated Fix Cards with optional system tag and advisory skill level filter.
     *
     * @param string|null $systemTag
     * @param string|null $skillLevel
     * @param string|null $searchQuery
     * @param int $page
     * @param int $perPage
     * @return array{items: array<int, array<string, mixed>>, total: int, totalPages: int}
     */
    public static function getFilteredList(?string $systemTag = null, ?string $skillLevel = null, ?string $searchQuery = null, int $page = 1, int $perPage = 12): array
    {
        $pdo = getDbConnection();
        $offset = max(0, ($page - 1) * $perPage);

        $conditions = [];
        $params = [];

        if (!empty($systemTag) && in_array($systemTag, ['engine', 'CVT', 'electrical', 'brakes', 'bodywork'], true)) {
            $conditions[] = 'system_tag = :system_tag';
            $params['system_tag'] = $systemTag;
        }

        if (!empty($skillLevel) && in_array($skillLevel, ['beginner', 'intermediate', 'advanced'], true)) {
            $conditions[] = 'skill_level = :skill_level';
            $params['skill_level'] = $skillLevel;
        }

        if (!empty($searchQuery)) {
            $conditions[] = '(title LIKE :search OR description LIKE :search)';
            $params['search'] = '%' . $searchQuery . '%';
        }

        $whereClause = !empty($conditions) ? 'WHERE ' . implode(' AND ', $conditions) : '';

        // Total count
        $countSql = "SELECT COUNT(*) FROM fix_cards $whereClause";
        $countStmt = $pdo->prepare($countSql);
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Data rows
        $dataSql = "
            SELECT id, title, description, system_tag, skill_level, video_url, created_at 
            FROM fix_cards 
            $whereClause 
            ORDER BY created_at DESC 
            LIMIT :perPage OFFSET :offset
        ";
        $dataStmt = $pdo->prepare($dataSql);
        foreach ($params as $k => $v) {
            $dataStmt->bindValue(':' . $k, $v);
        }
        $dataStmt->bindValue(':perPage', $perPage, PDO::PARAM_INT);
        $dataStmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $dataStmt->execute();

        $items = $dataStmt->fetchAll();
        $totalPages = $total > 0 ? (int)ceil($total / $perPage) : 1;

        return [
            'items'      => $items,
            'total'      => $total,
            'totalPages' => $totalPages,
        ];
    }

    /**
     * Finds a single Fix Card by ID including decoded photo steps.
     *
     * @param int $id
     * @return array<string, mixed>|null
     */
    public static function findById(int $id): ?array
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT * FROM fix_cards WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $card = $stmt->fetch();

        if ($card && !empty($card['photo_steps']) && is_string($card['photo_steps'])) {
            $card['photo_steps_decoded'] = json_decode($card['photo_steps'], true) ?: [];
        } else {
            $card['photo_steps_decoded'] = [];
        }

        return $card ?: null;
    }

    /**
     * Creates a new Fix Card.
     *
     * @param array<string, mixed> $data
     * @return int Inserted ID
     */
    public static function create(array $data): int
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            INSERT INTO fix_cards (title, description, system_tag, skill_level, tools_needed, parts_needed, video_url, photo_steps, created_by)
            VALUES (:title, :description, :system_tag, :skill_level, :tools_needed, :parts_needed, :video_url, :photo_steps, :created_by)
        ');
        $stmt->execute([
            'title'        => $data['title'],
            'description'  => $data['description'],
            'system_tag'   => $data['system_tag'],
            'skill_level'  => $data['skill_level'],
            'tools_needed' => $data['tools_needed'] ?? null,
            'parts_needed' => $data['parts_needed'] ?? null,
            'video_url'    => $data['video_url'] ?? null,
            'photo_steps'  => json_encode($data['photo_steps'] ?? []),
            'created_by'   => $data['created_by'],
        ]);
        return (int)$pdo->lastInsertId();
    }

    /**
     * Updates an existing Fix Card.
     *
     * @param int $id
     * @param array<string, mixed> $data
     * @return bool
     */
    public static function update(int $id, array $data): bool
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('
            UPDATE fix_cards 
            SET title = :title, description = :description, system_tag = :system_tag, skill_level = :skill_level,
                tools_needed = :tools_needed, parts_needed = :parts_needed, video_url = :video_url, photo_steps = :photo_steps
            WHERE id = :id
        ');
        return $stmt->execute([
            'title'        => $data['title'],
            'description'  => $data['description'],
            'system_tag'   => $data['system_tag'],
            'skill_level'  => $data['skill_level'],
            'tools_needed' => $data['tools_needed'] ?? null,
            'parts_needed' => $data['parts_needed'] ?? null,
            'video_url'    => $data['video_url'] ?? null,
            'photo_steps'  => json_encode($data['photo_steps'] ?? []),
            'id'           => $id,
        ]);
    }

    /**
     * Deletes a Fix Card by ID.
     *
     * @param int $id
     * @return bool
     */
    public static function delete(int $id): bool
    {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('DELETE FROM fix_cards WHERE id = :id');
        return $stmt->execute(['id' => $id]);
    }

    /**
     * Returns total count of Fix Cards.
     *
     * @return int
     */
    public static function countAll(): int
    {
        $pdo = getDbConnection();
        $stmt = $pdo->query('SELECT COUNT(*) FROM fix_cards');
        return (int)$stmt->fetchColumn();
    }
}
