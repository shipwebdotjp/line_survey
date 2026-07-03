<?php

declare(strict_types=1);

namespace App\Infrastructure\Database;

use App\Infrastructure\Support\DateTimeHelper;
use Illuminate\Database\ConnectionInterface;

class OwnerHonorificOptionRepository
{
    private const TABLE = 'owner_honorific_options';

    public function __construct(
        private ConnectionInterface $db
    ) {
    }

    public function findById(int $id, int $ownerUserId): ?array
    {
        $sql = sprintf('SELECT * FROM %s WHERE id = ? AND owner_user_id = ? LIMIT 1', self::TABLE);
        $result = $this->db->selectOne($sql, [$id, $ownerUserId]);

        if (!$result) {
            return null;
        }

        return (array)$result;
    }

    public function findAllByOwner(int $ownerUserId): array
    {
        $sql = sprintf('SELECT * FROM %s WHERE owner_user_id = ? ORDER BY sort_order ASC, id ASC', self::TABLE);
        $results = $this->db->select($sql, [$ownerUserId]);

        return array_map(fn($row) => (array)$row, $results);
    }

    public function save(array $data): int
    {
        $allowedColumns = ['owner_user_id', 'honorific', 'sort_order', 'created_at', 'updated_at'];
        $data = array_intersect_key($data, array_flip($allowedColumns));

        $now = DateTimeHelper::nowTokyo()->format('Y-m-d H:i:s');
        $data['created_at'] = $data['created_at'] ?? $now;
        $data['updated_at'] = $data['updated_at'] ?? $now;

        $columns = array_keys($data);
        $placeholders = array_fill(0, count($columns), '?');

        $sql = sprintf(
            'INSERT INTO %s (%s) VALUES (%s)',
            self::TABLE,
            implode(', ', $columns),
            implode(', ', $placeholders)
        );

        $this->db->insert($sql, array_values($data));

        return (int)$this->db->getPdo()->lastInsertId();
    }

    public function update(int $id, int $ownerUserId, array $data): bool
    {
        $allowedColumns = ['honorific', 'sort_order', 'updated_at'];
        $data = array_intersect_key($data, array_flip($allowedColumns));

        $now = DateTimeHelper::nowTokyo()->format('Y-m-d H:i:s');
        $data['updated_at'] = $data['updated_at'] ?? $now;

        $sets = [];
        $bindings = [];
        foreach ($data as $column => $value) {
            $sets[] = sprintf('%s = ?', $column);
            $bindings[] = $value;
        }
        $bindings[] = $id;
        $bindings[] = $ownerUserId;

        $sql = sprintf(
            'UPDATE %s SET %s WHERE id = ? AND owner_user_id = ?',
            self::TABLE,
            implode(', ', $sets)
        );

        $this->db->update($sql, $bindings);

        // Always return true because existence is verified by the UseCase
        // and MySQL returns 0 affected rows if values are unchanged.
        return true;
    }

    public function delete(int $id, int $ownerUserId): bool
    {
        $sql = sprintf('DELETE FROM %s WHERE id = ? AND owner_user_id = ?', self::TABLE);
        $affected = $this->db->delete($sql, [$id, $ownerUserId]);

        return $affected > 0;
    }

    public function exists(int $ownerUserId, string $honorific, ?int $excludeId = null): bool
    {
        $sql = sprintf('SELECT COUNT(*) as count FROM %s WHERE owner_user_id = ? AND honorific = ?', self::TABLE);
        $bindings = [$ownerUserId, $honorific];

        if ($excludeId !== null) {
            $sql .= ' AND id != ?';
            $bindings[] = $excludeId;
        }

        $result = $this->db->selectOne($sql, $bindings);
        if (!$result) {
            return false;
        }
        $result = (array)$result;
        return (int)$result['count'] > 0;
    }
}
