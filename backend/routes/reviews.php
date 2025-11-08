<?php
/**
 * Reviews Route Handlers
 */

function handleGetReviews($pdo, $response) {
    try {
        $restaurantId = $_GET['restaurant_id'] ?? null;
        
        if (!$restaurantId) {
            $response->error('Restaurant ID is required');
        }
        
        $sql = "SELECT r.id, r.user_id, u.name as user_name, r.restaurant_id, r.rating, r.comment, r.created_at 
                FROM reviews r 
                JOIN users u ON r.user_id = u.id 
                WHERE r.restaurant_id = ? 
                ORDER BY r.created_at DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$restaurantId]);
        $reviews = $stmt->fetchAll();
        
        // Convert numeric values
        foreach ($reviews as &$review) {
            $review['rating'] = intval($review['rating']);
        }
        
        $response->success(['reviews' => $reviews]);
        
    } catch (Exception $e) {
        $response->error('Failed to fetch reviews: ' . $e->getMessage());
    }
}

function handleCreateReview($pdo, $response) {
    try {
        $user = Auth::requireAuth($pdo);
        $data = Validation::getJsonInput();
        
        $errors = Validation::validateRequired($data, ['restaurant_id', 'rating']);
        if (!empty($errors)) {
            $response->error(implode(', ', $errors));
        }
        
        $restaurantId = $data['restaurant_id'];
        $rating = intval($data['rating']);
        $comment = $data['comment'] ?? null;
        
        // Validate rating
        if ($rating < 1 || $rating > 5) {
            $response->error('Rating must be between 1 and 5');
        }
        
        // Check if restaurant exists
        $stmt = $pdo->prepare("SELECT id FROM restaurants WHERE id = ? AND is_active = 1");
        $stmt->execute([$restaurantId]);
        if (!$stmt->fetch()) {
            $response->error('Restaurant not found');
        }
        
        // Check if user already reviewed this restaurant
        $stmt = $pdo->prepare("SELECT id FROM reviews WHERE user_id = ? AND restaurant_id = ?");
        $stmt->execute([$user['id'], $restaurantId]);
        if ($stmt->fetch()) {
            $response->error('You have already reviewed this restaurant');
        }
        
        // Create review
        $stmt = $pdo->prepare("INSERT INTO reviews (user_id, restaurant_id, rating, comment) VALUES (?, ?, ?, ?)");
        $stmt->execute([$user['id'], $restaurantId, $rating, $comment]);
        
        // Update restaurant rating
        $stmt = $pdo->prepare("UPDATE restaurants SET rating = (
            SELECT COALESCE(AVG(rating), 0)
            FROM reviews 
            WHERE restaurant_id = ?
        ) WHERE id = ?");
        $stmt->execute([$restaurantId, $restaurantId]);
        
        $response->success(null, 'Review submitted successfully');
        
    } catch (Exception $e) {
        $response->error('Failed to create review: ' . $e->getMessage());
    }
}
?>
