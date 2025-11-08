<?php
/**
 * Orders Route Handlers
 * Enhanced with better error handling, validation, and PostgreSQL compatibility
 */

require_once __DIR__ . '/../utils/Pagination.php';
require_once __DIR__ . '/../utils/Cache.php';

function handleGetOrders($pdo, $response) {
    try {
        $user = Auth::requireAuth($pdo);
        
        // Get pagination parameters
        $pagination = Pagination::getParams(1, 20);
        
        // Build query based on user role
        $sql = "SELECT o.id, o.user_id, u.name as user_name, o.restaurant_id, r.name as restaurant_name, o.status, o.total_price, o.delivery_fee, o.subtotal, o.delivery_address, o.delivery_phone, o.payment_method, o.payment_status, o.estimated_delivery_time, o.actual_delivery_time, o.created_at 
                FROM orders o 
                JOIN users u ON o.user_id = u.id 
                JOIN restaurants r ON o.restaurant_id = r.id";
        $params = [];
        
        if ($user['role'] === 'admin') {
            // Admin sees all orders
        } elseif ($user['role'] === 'restaurant') {
            // Restaurant owners see only their orders
            $sql .= " WHERE o.restaurant_id IN (SELECT id FROM restaurants WHERE owner_email = ?)";
            $params[] = $user['email'];
        } else {
            // Regular users see only their orders
            $sql .= " WHERE o.user_id = ?";
            $params[] = $user['id'];
        }
        
        // Get total count
        $countSql = "SELECT COUNT(*) as total FROM orders o";
        $countParams = [];
        
        if ($user['role'] === 'restaurant') {
            $countSql .= " WHERE o.restaurant_id IN (SELECT id FROM restaurants WHERE owner_email = ?)";
            $countParams[] = $user['email'];
        } elseif ($user['role'] === 'client') {
            $countSql .= " WHERE o.user_id = ?";
            $countParams[] = $user['id'];
        }
        
        $countStmt = $pdo->prepare($countSql);
        $countStmt->execute($countParams);
        $total = (int)($countStmt->fetch()['total'] ?? 0);
        
        $sql .= " ORDER BY o.created_at DESC";
        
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
        $orders = $stmt->fetchAll();
        
        // Convert numeric values
        foreach ($orders as &$order) {
            $order['total_price'] = floatval($order['total_price']);
            $order['delivery_fee'] = floatval($order['delivery_fee']);
            $order['subtotal'] = floatval($order['subtotal']);
        }
        
        Logger::info("Orders fetched", [
            'user_id' => $user['id'],
            'role' => $user['role'],
            'count' => count($orders),
            'total' => $total
        ]);
        
        $response->paginated($orders, $pagination['page'], $pagination['per_page'], $total, 'Orders retrieved successfully');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleGetOrders']);
        $response->error($e->getMessage(), $e->getCode() ?: 500);
    }
}

function handleGetOrder($pdo, $response) {
    try {
        $user = Auth::requireAuth($pdo);
        $orderId = $_GET['id'] ?? null;
        
        if (!$orderId) {
            $response->error('Order ID is required', 400);
            return;
        }
        
        // Validate ID
        if (!Validation::validateInt($orderId, 1)) {
            $response->error('Invalid order ID', 400);
            return;
        }
        
        // Get order details
        $sql = "SELECT o.*, u.name as user_name, r.name as restaurant_name 
                FROM orders o 
                JOIN users u ON o.user_id = u.id 
                JOIN restaurants r ON o.restaurant_id = r.id 
                WHERE o.id = ?";
        $params = [$orderId];
        
        if ($user['role'] !== 'admin') {
            if ($user['role'] === 'restaurant') {
                $sql .= " AND o.restaurant_id IN (SELECT id FROM restaurants WHERE owner_email = ?)";
                $params[] = $user['email'];
            } else {
                $sql .= " AND o.user_id = ?";
                $params[] = $user['id'];
            }
        }
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $order = $stmt->fetch();
        
        if (!$order) {
            $response->error('Order not found', 404);
            return;
        }
        
        // Get order items
        $stmt = $pdo->prepare("SELECT oi.*, m.name as meal_name, m.image_url as meal_image 
                               FROM order_items oi 
                               JOIN meals m ON oi.meal_id = m.id 
                               WHERE oi.order_id = ?");
        $stmt->execute([$orderId]);
        $orderItems = $stmt->fetchAll();
        
        // Convert numeric values
        $order['total_price'] = floatval($order['total_price']);
        $order['delivery_fee'] = floatval($order['delivery_fee']);
        $order['subtotal'] = floatval($order['subtotal']);
        
        foreach ($orderItems as &$item) {
            $item['unit_price'] = floatval($item['unit_price']);
            $item['total_price'] = floatval($item['total_price']);
        }
        
        $order['items'] = $orderItems;
        
        $response->success(['order' => $order], 'Order retrieved successfully');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleGetOrder']);
        $response->error($e->getMessage(), $e->getCode() ?: 500);
    }
}

function handleUpdateOrder($pdo, $response) {
    try {
        $user = Auth::requireRole($pdo, ['admin', 'restaurant']);
        $data = Validation::getJsonInput();
        
        $errors = Validation::validateRequired($data, ['id', 'status']);
        if (!empty($errors)) {
            $response->error('Validation failed', 400, null, $errors);
            return;
        }
        
        $orderId = $data['id'];
        $status = Validation::sanitizeInput($data['status']);
        
        // Validate status
        $allowedStatuses = ['pending', 'confirmed', 'preparing', 'on_the_way', 'delivered', 'cancelled'];
        if (!Validation::validateEnum($status, $allowedStatuses)) {
            $response->error('Invalid status. Must be one of: ' . implode(', ', $allowedStatuses), 400);
            return;
        }
        
        // Check if user can update this order
        $sql = "SELECT o.id FROM orders o JOIN restaurants r ON o.restaurant_id = r.id WHERE o.id = ?";
        $params = [$orderId];
        
        if ($user['role'] === 'restaurant') {
            $sql .= " AND r.owner_email = ?";
            $params[] = $user['email'];
        }
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        if (!$stmt->fetch()) {
            $response->error('Order not found or access denied', 403);
            return;
        }
        
        // Update order status
        $stmt = $pdo->prepare("UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?");
        $stmt->execute([$status, $orderId]);
        
        // Clear cache
        Cache::delete('orders_' . $user['id']);
        
        Logger::info("Order status updated", [
            'order_id' => $orderId,
            'new_status' => $status,
            'user_id' => $user['id']
        ]);
        
        $response->success(null, 'Order status updated successfully');
        
    } catch (Exception $e) {
        Logger::exception($e, ['context' => 'handleUpdateOrder']);
        $response->error($e->getMessage(), $e->getCode() ?: 500);
    }
}

function handleCheckout($pdo, $response) {
    try {
        $user = Auth::requireAuth($pdo);
        $data = Validation::getJsonInput();
        
        // Enhanced validation
        $rules = [
            'restaurant_id' => ['type' => 'int', 'required' => true, 'min' => 1],
            'items' => ['required' => true],
            'delivery_address' => ['type' => 'string', 'required' => true, 'length' => ['min' => 10, 'max' => 500]],
            'delivery_phone' => ['type' => 'string', 'required' => true],
            'delivery_notes' => ['type' => 'string', 'length' => ['max' => 500]],
            'payment_method' => ['type' => 'string', 'enum' => ['cash', 'card', 'online'], 'default' => 'cash']
        ];
        
        $validation = Validation::validateAndSanitize($data, $rules);
        if (!empty($validation['errors'])) {
            $response->error('Validation failed', 400, null, $validation['errors']);
            return;
        }
        
        $data = $validation['data'];
        $restaurantId = $data['restaurant_id'];
        $items = $data['items'];
        $deliveryAddress = $data['delivery_address'];
        $deliveryPhone = $data['delivery_phone'];
        $deliveryNotes = $data['delivery_notes'] ?? '';
        $paymentMethod = $data['payment_method'] ?? 'cash';
        
        // Validate phone
        if (!Validation::validatePhone($deliveryPhone)) {
            $response->error('Invalid phone number format', 400);
            return;
        }
        
        if (!is_array($items) || empty($items)) {
            $response->error('No items in order', 400);
            return;
        }
        
        // Start transaction
        $pdo->beginTransaction();
        
        try {
            // Calculate totals
            $subtotal = 0;
            $validItems = [];
            
            foreach ($items as $item) {
                if (!isset($item['id']) || !isset($item['quantity'])) {
                    throw new Exception("Invalid item format. Each item must have 'id' and 'quantity'");
                }
                
                $mealId = (int)$item['id'];
                $quantity = (int)$item['quantity'];
                
                if ($quantity < 1) {
                    throw new Exception("Quantity must be at least 1");
                }
                
                $stmt = $pdo->prepare("SELECT id, name, price FROM meals WHERE id = ? AND is_available = 1");
                $stmt->execute([$mealId]);
                $meal = $stmt->fetch();
                
                if (!$meal) {
                    throw new Exception("Meal with ID $mealId not found or unavailable");
                }
                
                $itemTotal = floatval($meal['price']) * $quantity;
                $subtotal += $itemTotal;
                
                $validItems[] = [
                    'meal_id' => $meal['id'],
                    'quantity' => $quantity,
                    'unit_price' => floatval($meal['price']),
                    'total_price' => $itemTotal
                ];
            }
            
            // Get restaurant delivery fee
            $stmt = $pdo->prepare("SELECT delivery_fee, min_order FROM restaurants WHERE id = ? AND is_active = 1");
            $stmt->execute([$restaurantId]);
            $restaurant = $stmt->fetch();
            
            if (!$restaurant) {
                throw new Exception('Restaurant not found or inactive');
            }
            
            if ($subtotal < floatval($restaurant['min_order'])) {
                throw new Exception('Order minimum not met. Minimum order: ' . $restaurant['min_order'] . ' DZD');
            }
            
            $deliveryFee = floatval($restaurant['delivery_fee']);
            $totalPrice = $subtotal + $deliveryFee;
            
            // Create order (PostgreSQL syntax)
            $stmt = $pdo->prepare("INSERT INTO orders (user_id, restaurant_id, status, total_price, delivery_fee, subtotal, delivery_address, delivery_phone, delivery_notes, payment_method, estimated_delivery_time) VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, NOW() + INTERVAL '45 minutes') RETURNING id");
            $stmt->execute([$user['id'], $restaurantId, $totalPrice, $deliveryFee, $subtotal, $deliveryAddress, $deliveryPhone, $deliveryNotes, $paymentMethod]);
            
            $result = $stmt->fetch();
            $orderId = $result['id'];
            
            // Create order items
            foreach ($validItems as $item) {
                $stmt = $pdo->prepare("INSERT INTO order_items (order_id, meal_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$orderId, $item['meal_id'], $item['quantity'], $item['unit_price'], $item['total_price']]);
            }
            
            $pdo->commit();
            
            // Clear cache
            Cache::delete('orders_' . $user['id']);
            
            Logger::info("Order placed successfully", [
                'order_id' => $orderId,
                'user_id' => $user['id'],
                'restaurant_id' => $restaurantId,
                'total' => $totalPrice
            ]);
            
            $response->success(['order_id' => $orderId], 'Order placed successfully');
            
        } catch (Exception $e) {
            $pdo->rollBack();
            Logger::error("Checkout failed", [
                'error' => $e->getMessage(),
                'user_id' => $user['id']
            ]);
            throw $e;
        }
        
    } catch (Exception $e) {
        $response->error('Checkout failed: ' . $e->getMessage(), 500);
    }
}
?>
