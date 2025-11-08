<?php
/**
 * Categories Route Handlers
 */

function handleGetCategories($pdo, $response) {
    try {
        $sql = "SELECT id, name, description, image_url FROM categories ORDER BY name ASC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute();
        $categories = $stmt->fetchAll();
        
        $response->success(['categories' => $categories]);
        
    } catch (Exception $e) {
        $response->error('Failed to fetch categories: ' . $e->getMessage());
    }
}
?>
