<?php
/**
 * Restaurant Route Handlers
 * Enhanced with pagination, caching, and better error handling
 */

require_once __DIR__ . '/../utils/Pagination.php';
require_once __DIR__ . '/../utils/Cache.php';

function handleGetRestaurants($pdo, $response) {
    try {
        // Get query parameters
        $search = Validation::sanitizeInput($_GET['search'] ?? '');
        $cuisine = Validation::sanitizeInput($_GET['cuisine'] ?? '');
        $minRating = $_GET['min_rating'] ?? '';
        $sortBy = Validation::sanitizeInput($_GET['sort_by'] ?? 'name');
        $sortOrder = Validation::sanitizeInput($_GET['sort_order'] ?? 'ASC');
        
        // Get pagination parameters
        $pagination = Pagination::getParams(1, 20);
        
        // Build cache key
        $cacheKey = 'restaurants_' . md5(json_encode([
            'search' => $search,
            'cuisine' => $cuisine,
            'min_rating' => $minRating,
            'sort_by' => $sortBy,
            'sort_order' => $sortOrder,
            'page' => $pagination['page'],
            'per_page' => $pagination['per_page']
        ]));
        
        // Try to get from cache
        $cached = Cache::get($cacheKey);
        if ($cached !== null) {
            Logger::debug("Restaurants cache hit", ['key' => $cacheKey]);
            $response->paginated(
                $cached['restaurants'],
                $pagination['page'],
                $pagination['per_page'],
                $cached['total'],
                'Restaurants retrieved successfully'
            );
            return;
        }
        
        // Build query
        $sql = "SELECT id, name, description, location, address, phone, cuisine, image_url, rating, delivery_fee, min_order, created_at 
                FROM restaurants 
                WHERE is_active = TRUE";
        $params = [];
        
        // Add search filter
        if (!empty($search)) {
            $sql .= " AND (name ILIKE ? OR description ILIKE ? OR location ILIKE ? OR cuisine ILIKE ?)";
            $searchTerm = "%$search%";
            $params = array_merge($params, [$searchTerm, $searchTerm, $searchTerm, $searchTerm]);
        }
        
        // Add cuisine filter
        if (!empty($cuisine)) {
            $sql .= " AND cuisine = ?";
            $params[] = $cuisine;
        }
        
        // Add rating filter
        if (!empty($minRating)) {
            if (!Validation::validateFloat($minRating, 0, 5)) {
                $response->error('Invalid rating value. Must be between 0 and 5', 400);
                return;
            }
            $sql .= " AND rating >= ?";
            $params[] = floatval($minRating);
        }
        
        // Get total count for pagination
        $countSql = "SELECT COUNT(*) as total FROM restaurants WHERE is_active = TRUE";
        $countParams = [];
        
        if (!empty($search)) {
            $countSql .= " AND (name ILIKE ? OR description ILIKE ? OR location ILIKE ? OR cuisine ILIKE ?)";
            $searchTerm = "%$search%";
            $countParams = array_merge($countParams, [$searchTerm, $searchTerm, $searchTerm, $searchTerm]);
        }
        
        if (!empty($cuisine)) {
            $countSql .= " AND cuisine = ?";
            $countParams[] = $cuisine;
        }
        
        if (!empty($minRating)) {
            $countSql .= " AND rating >= ?";
            $countParams[] = floatval($minRating);
        }
        
        $countStmt = $pdo->prepare($countSql);
        $countStmt->execute($countParams);
        $total = (int)($countStmt->fetch()['total'] ?? 0);
        
        // Add sorting (validate to prevent SQL injection)
        $allowedSortFields = ['name', 'rating', 'delivery_fee', 'created_at'];
        $sortBy = in_array($sortBy, $allowedSortFields) ? $sortBy : 'name';
        $sortOrder = strtoupper($sortOrder) === 'DESC' ? 'DESC' : 'ASC';
        $sql .= " ORDER BY $sortBy $sortOrder";
        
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
        $restaurants = $stmt->fetchAll();
        
        // Convert numeric values
        foreach ($restaurants as &$restaurant) {
            $restaurant['rating'] = floatval($restaurant['rating']);
            $restaurant['delivery_fee'] = floatval($restaurant['delivery_fee']);
            $restaurant['min_order'] = floatval($restaurant['min_order']);
        }
        
        // Cache result (5 minutes)
        Cache::set($cacheKey, [
            'restaurants' => $restaurants,
            'total' => $total
        ], 300);
        
        Logger::info("Restaurants fetched", [
            'count' => count($restaurants),
            'total' => $total,
            'page' => $pagination['page']
        ]);
        
        $response->paginated($restaurants, $pagination['page'], $pagination['per_page'], $total, 'Restaurants retrieved successfully');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleGetRestaurants']);
        $response->error('Failed to fetch restaurants: ' . $e->getMessage(), 500);
    }
}

function handleGetRestaurant($pdo, $response) {
    try {
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            $response->error('Restaurant ID is required', 400);
            return;
        }
        
        // Validate ID
        if (!Validation::validateInt($id, 1)) {
            $response->error('Invalid restaurant ID', 400);
            return;
        }
        
        // Try cache
        $cacheKey = 'restaurant_' . $id;
        $cached = Cache::get($cacheKey);
        if ($cached !== null) {
            Logger::debug("Restaurant cache hit", ['id' => $id]);
            $response->success(['restaurant' => $cached], 'Restaurant retrieved successfully');
            return;
        }
        
        // Get restaurant details
        $stmt = $pdo->prepare("SELECT id, name, description, location, address, phone, cuisine, image_url, rating, delivery_fee, min_order, created_at 
                               FROM restaurants 
                               WHERE id = ? AND is_active = TRUE");
        $stmt->execute([$id]);
        $restaurant = $stmt->fetch();
        
        if (!$restaurant) {
            $response->error('Restaurant not found', 404);
            return;
        }
        
        // Convert numeric values
        $restaurant['rating'] = floatval($restaurant['rating']);
        $restaurant['delivery_fee'] = floatval($restaurant['delivery_fee']);
        $restaurant['min_order'] = floatval($restaurant['min_order']);
        
        // Cache for 10 minutes
        Cache::set($cacheKey, $restaurant, 600);
        
        $response->success(['restaurant' => $restaurant], 'Restaurant retrieved successfully');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleGetRestaurant']);
        $response->error('Failed to fetch restaurant: ' . $e->getMessage(), 500);
    }
}
?>
