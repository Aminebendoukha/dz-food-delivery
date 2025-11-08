<?php
/**
 * Meals Route Handlers
 * Enhanced with pagination, caching, and better error handling
 */

require_once __DIR__ . '/../utils/Pagination.php';
require_once __DIR__ . '/../utils/Cache.php';

function handleGetMeals($pdo, $response) {
    try {
        // Get query parameters
        $restaurantId = $_GET['restaurant_id'] ?? null;
        $categoryId = $_GET['category_id'] ?? null;
        $search = Validation::sanitizeInput($_GET['search'] ?? '');
        $minPrice = $_GET['min_price'] ?? '';
        $maxPrice = $_GET['max_price'] ?? '';
        $sortBy = Validation::sanitizeInput($_GET['sort_by'] ?? 'name');
        $sortOrder = Validation::sanitizeInput($_GET['sort_order'] ?? 'ASC');
        
        // Get pagination parameters
        $pagination = Pagination::getParams(1, 20);
        
        // Build cache key
        $cacheKey = 'meals_' . md5(json_encode([
            'restaurant_id' => $restaurantId,
            'category_id' => $categoryId,
            'search' => $search,
            'min_price' => $minPrice,
            'max_price' => $maxPrice,
            'sort_by' => $sortBy,
            'sort_order' => $sortOrder,
            'page' => $pagination['page'],
            'per_page' => $pagination['per_page']
        ]));
        
        // Try cache
        $cached = Cache::get($cacheKey);
        if ($cached !== null) {
            Logger::debug("Meals cache hit", ['key' => $cacheKey]);
            $response->paginated(
                $cached['meals'],
                $pagination['page'],
                $pagination['per_page'],
                $cached['total'],
                'Meals retrieved successfully'
            );
            return;
        }
        
        // Build query
        $sql = "SELECT m.id, m.restaurant_id, m.category_id, m.name, m.description, m.price, m.image_url, m.is_available, m.preparation_time, m.calories, c.name as category_name, r.name as restaurant_name 
                FROM meals m 
                LEFT JOIN categories c ON m.category_id = c.id 
                LEFT JOIN restaurants r ON m.restaurant_id = r.id 
                WHERE m.is_available = TRUE";
        $params = [];
        
        // Add restaurant filter
        if (!empty($restaurantId)) {
            if (!Validation::validateInt($restaurantId, 1)) {
                $response->error('Invalid restaurant ID', 400);
                return;
            }
            $sql .= " AND m.restaurant_id = ?";
            $params[] = $restaurantId;
        }
        
        // Add category filter
        if (!empty($categoryId)) {
            if (!Validation::validateInt($categoryId, 1)) {
                $response->error('Invalid category ID', 400);
                return;
            }
            $sql .= " AND m.category_id = ?";
            $params[] = $categoryId;
        }
        
        // Add search filter
        if (!empty($search)) {
            $sql .= " AND (m.name ILIKE ? OR m.description ILIKE ?)";
            $searchTerm = "%$search%";
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }
        
        // Add price filters
        if (!empty($minPrice)) {
            if (!Validation::validateFloat($minPrice, 0)) {
                $response->error('Invalid minimum price', 400);
                return;
            }
            $sql .= " AND m.price >= ?";
            $params[] = floatval($minPrice);
        }
        
        if (!empty($maxPrice)) {
            if (!Validation::validateFloat($maxPrice, 0)) {
                $response->error('Invalid maximum price', 400);
                return;
            }
            $sql .= " AND m.price <= ?";
            $params[] = floatval($maxPrice);
        }
        
        // Validate price range
        if (!empty($minPrice) && !empty($maxPrice) && floatval($minPrice) > floatval($maxPrice)) {
            $response->error('Minimum price cannot be greater than maximum price', 400);
            return;
        }
        
        // Get total count
        $countSql = str_replace('SELECT m.id, m.restaurant_id, m.category_id, m.name, m.description, m.price, m.image_url, m.is_available, m.preparation_time, m.calories, c.name as category_name, r.name as restaurant_name', 'SELECT COUNT(*) as total', $sql);
        $countSql = str_replace('LEFT JOIN categories c ON m.category_id = c.id LEFT JOIN restaurants r ON m.restaurant_id = r.id', '', $countSql);
        $countStmt = $pdo->prepare($countSql);
        $countStmt->execute($params);
        $total = (int)($countStmt->fetch()['total'] ?? 0);
        
        // Add sorting
        $allowedSortFields = ['name', 'price', 'preparation_time', 'calories'];
        $sortBy = in_array($sortBy, $allowedSortFields) ? $sortBy : 'name';
        $sortOrder = strtoupper($sortOrder) === 'DESC' ? 'DESC' : 'ASC';
        $sql .= " ORDER BY m.$sortBy $sortOrder";
        
        // Add pagination
        $sql .= " LIMIT :limit OFFSET :offset";
        $params[':limit'] = $pagination['limit'];
        $params[':offset'] = $pagination['offset'];
        
        $stmt = $pdo->prepare($sql);
        foreach ($params as $key => $value) {
            if (strpos($key, ':') === 0) {
                $stmt->bindValue($key, $value, is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR);
            } else {
                $stmt->bindValue($key, $value);
            }
        }
        $stmt->execute();
        $meals = $stmt->fetchAll();
        
        // Convert numeric values
        foreach ($meals as &$meal) {
            $meal['price'] = floatval($meal['price']);
            $meal['preparation_time'] = intval($meal['preparation_time']);
            $meal['calories'] = $meal['calories'] ? intval($meal['calories']) : null;
        }
        
        // Cache for 5 minutes
        Cache::set($cacheKey, [
            'meals' => $meals,
            'total' => $total
        ], 300);
        
        Logger::info("Meals fetched", [
            'count' => count($meals),
            'total' => $total,
            'page' => $pagination['page']
        ]);
        
        $response->paginated($meals, $pagination['page'], $pagination['per_page'], $total, 'Meals retrieved successfully');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleGetMeals']);
        $response->error('Failed to fetch meals: ' . $e->getMessage(), 500);
    }
}
?>
