<?php
/**
 * Pagination Utility
 * Handles pagination for database queries
 */

class Pagination {
    /**
     * Get pagination parameters from request
     */
    public static function getParams($defaultPage = 1, $defaultPerPage = 20) {
        $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : $defaultPage;
        $perPage = isset($_GET['per_page']) ? max(1, min(100, (int)$_GET['per_page'])) : $defaultPerPage;
        $offset = ($page - 1) * $perPage;
        
        return [
            'page' => $page,
            'per_page' => $perPage,
            'offset' => $offset,
            'limit' => $perPage
        ];
    }

    /**
     * Get total count for pagination
     */
    public static function getTotal($pdo, $table, $where = '', $params = []) {
        $sql = "SELECT COUNT(*) as total FROM $table";
        if ($where) {
            $sql .= " WHERE $where";
        }
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $result = $stmt->fetch();
        
        return (int)($result['total'] ?? 0);
    }

    /**
     * Build paginated query
     */
    public static function buildQuery($baseQuery, $params) {
        return $baseQuery . " LIMIT :limit OFFSET :offset";
    }
}
?>

