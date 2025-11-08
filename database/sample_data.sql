-- ============================================================================
-- Sample Data for DZ Food Delivery
-- Use this for development and testing
-- ============================================================================

-- Clear existing data (optional - be careful!)
-- TRUNCATE TABLE order_items, orders, reviews, favorites, meals, restaurants, categories, users CASCADE;

-- ============================================================================
-- USERS
-- ============================================================================

-- Admin user (password: admin123)
INSERT INTO users (name, email, password, role, is_active, email_verified) VALUES
('Admin User', 'admin@dzfood.com', '$2y$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'admin', TRUE, TRUE)
ON CONFLICT (email) DO NOTHING;

-- Sample client users (password: password123)
INSERT INTO users (name, email, password, role, phone, address, is_active, email_verified) VALUES
('Ahmed Benali', 'ahmed@example.com', '$2y$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'client', '+213555123456', '123 Rue Didouche Mourad, Algiers', TRUE, TRUE),
('Fatima Khelil', 'fatima@example.com', '$2y$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'client', '+213555234567', '456 Avenue Pasteur, Oran', TRUE, TRUE),
('Karim Meziane', 'karim@example.com', '$2y$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'client', '+213555345678', '789 Boulevard Zirout Youcef, Constantine', TRUE, TRUE)
ON CONFLICT (email) DO NOTHING;

-- Sample restaurant owner (password: password123)
INSERT INTO users (name, email, password, role, phone, address, is_active, email_verified) VALUES
('Mohamed Restaurant Owner', 'restaurant@example.com', '$2y$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'restaurant', '+213555456789', '321 Rue Larbi Ben Mhidi, Algiers', TRUE, TRUE)
ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- CATEGORIES
-- ============================================================================

INSERT INTO categories (name, slug, description, icon, sort_order) VALUES
('Traditional Algerian', 'traditional-algerian', 'Authentic Algerian cuisine including couscous, tajine, and more', '🥘', 1),
('Fast Food', 'fast-food', 'Quick and convenient meals', '🍔', 2),
('Pizza & Italian', 'pizza-italian', 'Italian favorites including pizza and pasta', '🍕', 3),
('Asian', 'asian', 'Asian cuisine including Chinese, Japanese, and Thai', '🍜', 4),
('Desserts', 'desserts', 'Sweet treats and desserts', '🍰', 5),
('Beverages', 'beverages', 'Drinks and beverages', '🥤', 6),
('Seafood', 'seafood', 'Fresh seafood dishes', '🐟', 7),
('Grill', 'grill', 'Grilled meats and kebabs', '🍖', 8)
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- RESTAURANTS
-- ============================================================================

INSERT INTO restaurants (name, slug, description, location, address, phone, email, cuisine, owner_email, image_url, rating, review_count, delivery_fee, min_order, max_delivery_time, is_active, is_featured) VALUES
('Couscous Royal', 'couscous-royal', 'Authentic Algerian cuisine with traditional couscous and tajines. Family recipes passed down for generations.', 'Algiers', '45 Rue Didouche Mourad, Algiers', '+213555111111', 'info@couscousroyal.dz', 'Traditional Algerian', 'restaurant@example.com', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800', 4.8, 125, 200, 500, 40, TRUE, TRUE),
('Pizza Express', 'pizza-express', 'The best pizza in Algiers! Fresh ingredients, authentic Italian recipes, and fast delivery.', 'Algiers', '12 Avenue Pasteur, Algiers', '+213555222222', 'info@pizzaexpress.dz', 'Pizza & Italian', 'restaurant@example.com', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800', 4.6, 89, 150, 400, 35, TRUE, TRUE),
('Burger House', 'burger-house', 'Gourmet burgers made with premium ingredients. Fast, fresh, and delicious!', 'Oran', '78 Boulevard de la Soummam, Oran', '+213555333333', 'info@burgerhouse.dz', 'Fast Food', 'restaurant@example.com', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800', 4.5, 67, 180, 300, 30, TRUE, FALSE),
('Sushi Master', 'sushi-master', 'Fresh sushi and Japanese cuisine. Master chefs prepare authentic dishes daily.', 'Algiers', '23 Rue Larbi Ben Mhidi, Algiers', '+213555444444', 'info@sushimaster.dz', 'Asian', 'restaurant@example.com', 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800', 4.9, 156, 250, 600, 45, TRUE, TRUE),
('Sweet Dreams', 'sweet-dreams', 'Artisan desserts and pastries. Perfect for any occasion!', 'Constantine', '56 Avenue Ali Mendjeli, Constantine', '+213555555555', 'info@sweetdreams.dz', 'Desserts', 'restaurant@example.com', 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800', 4.7, 43, 100, 200, 25, TRUE, FALSE),
('Grill Master', 'grill-master', 'Premium grilled meats and kebabs. Marinated to perfection!', 'Algiers', '89 Rue Amirouche, Algiers', '+213555666666', 'info@grillmaster.dz', 'Grill', 'restaurant@example.com', 'https://images.unsplash.com/photo-1558030006-450675393462?w=800', 4.4, 92, 200, 400, 40, TRUE, FALSE)
ON CONFLICT (slug) DO NOTHING;

-- Update slugs for restaurants that don't have them
UPDATE restaurants SET slug = generate_slug(name) WHERE slug IS NULL;

-- ============================================================================
-- MEALS
-- ============================================================================

-- Get category IDs
DO $$
DECLARE
    trad_id INTEGER;
    fast_id INTEGER;
    pizza_id INTEGER;
    asian_id INTEGER;
    dessert_id INTEGER;
    grill_id INTEGER;
BEGIN
    SELECT id INTO trad_id FROM categories WHERE slug = 'traditional-algerian';
    SELECT id INTO fast_id FROM categories WHERE slug = 'fast-food';
    SELECT id INTO pizza_id FROM categories WHERE slug = 'pizza-italian';
    SELECT id INTO asian_id FROM categories WHERE slug = 'asian';
    SELECT id INTO dessert_id FROM categories WHERE slug = 'desserts';
    SELECT id INTO grill_id FROM categories WHERE slug = 'grill';
    
    -- Couscous Royal meals
    INSERT INTO meals (restaurant_id, category_id, name, description, price, image_url, preparation_time, calories, is_available, is_featured) VALUES
    ((SELECT id FROM restaurants WHERE slug = 'couscous-royal'), trad_id, 'Couscous Royal', 'Traditional couscous with lamb, chicken, and vegetables', 1200, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', 45, 650, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'couscous-royal'), trad_id, 'Tajine Mtewem', 'Slow-cooked lamb tajine with vegetables', 1000, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', 50, 580, TRUE, FALSE),
    ((SELECT id FROM restaurants WHERE slug = 'couscous-royal'), trad_id, 'Chorba Frik', 'Traditional soup with freekeh', 400, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', 30, 250, TRUE, FALSE),
    ((SELECT id FROM restaurants WHERE slug = 'couscous-royal'), trad_id, 'Rechta', 'Traditional pasta dish with chicken', 800, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', 40, 520, TRUE, FALSE);
    
    -- Pizza Express meals
    INSERT INTO meals (restaurant_id, category_id, name, description, price, image_url, preparation_time, calories, is_available, is_featured) VALUES
    ((SELECT id FROM restaurants WHERE slug = 'pizza-express'), pizza_id, 'Margherita Pizza', 'Classic pizza with tomato sauce, mozzarella, and basil', 800, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400', 20, 280, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'pizza-express'), pizza_id, 'Pepperoni Pizza', 'Pizza with pepperoni and mozzarella', 950, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400', 20, 320, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'pizza-express'), pizza_id, 'Quattro Stagioni', 'Four seasons pizza with various toppings', 1100, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400', 25, 380, TRUE, FALSE),
    ((SELECT id FROM restaurants WHERE slug = 'pizza-express'), pizza_id, 'Spaghetti Carbonara', 'Creamy pasta with bacon and parmesan', 700, 'https://images.unsplash.com/photo-1598866594230-a7c12756260f?w=400', 15, 450, TRUE, FALSE);
    
    -- Burger House meals
    INSERT INTO meals (restaurant_id, category_id, name, description, price, image_url, preparation_time, calories, is_available, is_featured) VALUES
    ((SELECT id FROM restaurants WHERE slug = 'burger-house'), fast_id, 'Classic Burger', 'Beef patty, lettuce, tomato, onion, special sauce', 600, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', 15, 550, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'burger-house'), fast_id, 'Cheese Burger', 'Classic burger with melted cheese', 650, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', 15, 600, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'burger-house'), fast_id, 'Chicken Burger', 'Grilled chicken breast with vegetables', 550, 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400', 12, 480, TRUE, FALSE),
    ((SELECT id FROM restaurants WHERE slug = 'burger-house'), fast_id, 'French Fries', 'Crispy golden fries', 200, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', 8, 320, TRUE, FALSE);
    
    -- Sushi Master meals
    INSERT INTO meals (restaurant_id, category_id, name, description, price, image_url, preparation_time, calories, is_available, is_featured) VALUES
    ((SELECT id FROM restaurants WHERE slug = 'sushi-master'), asian_id, 'Salmon Sushi Set', '8 pieces of fresh salmon sushi', 1500, 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400', 20, 350, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'sushi-master'), asian_id, 'Dragon Roll', 'Eel and avocado roll with special sauce', 1200, 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400', 18, 420, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'sushi-master'), asian_id, 'Chicken Teriyaki', 'Grilled chicken with teriyaki sauce and rice', 900, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', 25, 480, TRUE, FALSE);
    
    -- Sweet Dreams meals
    INSERT INTO meals (restaurant_id, category_id, name, description, price, image_url, preparation_time, calories, is_available, is_featured) VALUES
    ((SELECT id FROM restaurants WHERE slug = 'sweet-dreams'), dessert_id, 'Chocolate Cake', 'Rich chocolate cake with cream', 400, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400', 10, 450, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'sweet-dreams'), dessert_id, 'Tiramisu', 'Classic Italian tiramisu', 350, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', 8, 380, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'sweet-dreams'), dessert_id, 'Ice Cream Sundae', 'Vanilla ice cream with chocolate sauce', 250, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', 5, 280, TRUE, FALSE);
    
    -- Grill Master meals
    INSERT INTO meals (restaurant_id, category_id, name, description, price, image_url, preparation_time, calories, is_available, is_featured) VALUES
    ((SELECT id FROM restaurants WHERE slug = 'grill-master'), grill_id, 'Mixed Grill', 'Assorted grilled meats with sides', 1400, 'https://images.unsplash.com/photo-1558030006-450675393462?w=400', 35, 750, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'grill-master'), grill_id, 'Lamb Kebab', 'Marinated lamb kebabs', 1100, 'https://images.unsplash.com/photo-1558030006-450675393462?w=400', 30, 620, TRUE, TRUE),
    ((SELECT id FROM restaurants WHERE slug = 'grill-master'), grill_id, 'Chicken Shawarma', 'Spiced chicken shawarma wrap', 600, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400', 20, 480, TRUE, FALSE);
END $$;

-- ============================================================================
-- REVIEWS
-- ============================================================================

-- Add some sample reviews
INSERT INTO reviews (user_id, restaurant_id, rating, comment, is_verified, is_visible) VALUES
((SELECT id FROM users WHERE email = 'ahmed@example.com'), (SELECT id FROM restaurants WHERE slug = 'couscous-royal'), 5, 'Amazing couscous! Best I''ve had in Algiers. Highly recommended!', TRUE, TRUE),
((SELECT id FROM users WHERE email = 'fatima@example.com'), (SELECT id FROM restaurants WHERE slug = 'pizza-express'), 5, 'Great pizza and fast delivery. Will order again!', TRUE, TRUE),
((SELECT id FROM users WHERE email = 'karim@example.com'), (SELECT id FROM restaurants WHERE slug = 'sushi-master'), 5, 'Fresh sushi and excellent service. Worth every dinar!', TRUE, TRUE),
((SELECT id FROM users WHERE email = 'ahmed@example.com'), (SELECT id FROM restaurants WHERE slug = 'burger-house'), 4, 'Good burgers, could use more seasoning though.', TRUE, TRUE),
((SELECT id FROM users WHERE email = 'fatima@example.com'), (SELECT id FROM restaurants WHERE slug = 'sweet-dreams'), 5, 'Delicious desserts! The chocolate cake is to die for!', TRUE, TRUE)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- FAVORITES
-- ============================================================================

INSERT INTO favorites (user_id, restaurant_id) VALUES
((SELECT id FROM users WHERE email = 'ahmed@example.com'), (SELECT id FROM restaurants WHERE slug = 'couscous-royal')),
((SELECT id FROM users WHERE email = 'ahmed@example.com'), (SELECT id FROM restaurants WHERE slug = 'pizza-express')),
((SELECT id FROM users WHERE email = 'fatima@example.com'), (SELECT id FROM restaurants WHERE slug = 'sushi-master')),
((SELECT id FROM users WHERE email = 'karim@example.com'), (SELECT id FROM restaurants WHERE slug = 'grill-master'))
ON CONFLICT DO NOTHING;

-- ============================================================================
-- ANALYZE TABLES
-- ============================================================================

ANALYZE users;
ANALYZE restaurants;
ANALYZE categories;
ANALYZE meals;
ANALYZE reviews;
ANALYZE favorites;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check data
-- SELECT COUNT(*) as user_count FROM users;
-- SELECT COUNT(*) as restaurant_count FROM restaurants;
-- SELECT COUNT(*) as meal_count FROM meals;
-- SELECT COUNT(*) as review_count FROM reviews;

