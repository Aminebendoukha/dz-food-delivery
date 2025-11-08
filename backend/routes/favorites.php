<?php
/**
 * Favorites Route Handlers
 */

function handleToggleFavorite($pdo, $response) {
    try {
        $user = Auth::requireAuth($pdo);
        $data = Validation::getJsonInput();
        
        $errors = Validation::validateRequired($data, ['restaurant_id']);
        if (!empty($errors)) {
            $response->error(implode(', ', $errors));
        }
        
        $restaurantId = $data['restaurant_id'];
        
        // Check if restaurant exists
        $stmt = $pdo->prepare("SELECT id FROM restaurants WHERE id = ? AND is_active = 1");
        $stmt->execute([$restaurantId]);
        if (!$stmt->fetch()) {
            $response->error('Restaurant not found');
        }
        
        // Check if already favorited
        $stmt = $pdo->prepare("SELECT id FROM favorites WHERE user_id = ? AND restaurant_id = ?");
        $stmt->execute([$user['id'], $restaurantId]);
        $existing = $stmt->fetch();
        
        if ($existing) {
            // Remove from favorites
            $stmt = $pdo->prepare("DELETE FROM favorites WHERE user_id = ? AND restaurant_id = ?");
            $stmt->execute([$user['id'], $restaurantId]);
            $favorited = false;
        } else {
            // Add to favorites
            $stmt = $pdo->prepare("INSERT INTO favorites (user_id, restaurant_id) VALUES (?, ?)");
            $stmt->execute([$user['id'], $restaurantId]);
            $favorited = true;
        }
        
        $response->success(['favorited' => $favorited]);
        
    } catch (Exception $e) {
        $response->error($e->getMessage(), $e->getCode());
    }
}
?>
