-- ============================================================================
-- DZ Food Delivery - Optimized PostgreSQL Database Schema
-- Version: 2.0.0
-- Optimized for performance, scalability, and data integrity
-- ============================================================================

-- Create database (run this separately as superuser)
-- CREATE DATABASE food_delivery WITH ENCODING 'UTF8' LC_COLLATE='en_US.UTF-8' LC_CTYPE='en_US.UTF-8';
-- \c food_delivery;

-- Enable extensions for better functionality
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy text search
CREATE EXTENSION IF NOT EXISTS "btree_gin"; -- For GIN indexes on common types

-- ============================================================================
-- TABLES
-- ============================================================================

-- Users table with enhanced security and tracking
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    role VARCHAR(20) CHECK (role IN ('client', 'restaurant', 'admin')) DEFAULT 'client' NOT NULL,
    avatar_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE NOT NULL,
    last_login TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Constraints
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT valid_phone CHECK (phone IS NULL OR phone ~ '^\+?[0-9\s\-\(\)]{8,}$'),
    CONSTRAINT valid_name_length CHECK (char_length(name) >= 2 AND char_length(name) <= 100)
);

-- Restaurants table with enhanced fields
CREATE TABLE restaurants (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) UNIQUE, -- URL-friendly identifier
    description TEXT,
    location VARCHAR(150),
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(120),
    cuisine VARCHAR(100),
    owner_email VARCHAR(120),
    owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    image_url VARCHAR(500),
    rating DECIMAL(3,2) DEFAULT 0.00 CHECK (rating >= 0 AND rating <= 5),
    review_count INTEGER DEFAULT 0,
    delivery_fee DECIMAL(10,2) DEFAULT 0.00 CHECK (delivery_fee >= 0),
    min_order DECIMAL(10,2) DEFAULT 0.00 CHECK (min_order >= 0),
    max_delivery_time INTEGER DEFAULT 45, -- minutes
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    is_featured BOOLEAN DEFAULT FALSE NOT NULL,
    opening_hours JSONB, -- Store opening hours as JSON
    coordinates POINT, -- For geolocation (lat, lng)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Constraints
    CONSTRAINT valid_rating CHECK (rating >= 0 AND rating <= 5),
    CONSTRAINT valid_name_length CHECK (char_length(name) >= 2 AND char_length(name) <= 150)
);

-- Categories table with hierarchy support
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) UNIQUE,
    description TEXT,
    image_url VARCHAR(500),
    parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    sort_order INTEGER DEFAULT 0,
    icon VARCHAR(50), -- Emoji or icon identifier
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT valid_name_length CHECK (char_length(name) >= 2 AND char_length(name) <= 100)
);

-- Meals table with enhanced nutritional and availability info
CREATE TABLE meals (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150),
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price > 0),
    image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT TRUE NOT NULL,
    is_featured BOOLEAN DEFAULT FALSE NOT NULL,
    preparation_time INTEGER DEFAULT 20 CHECK (preparation_time > 0), -- minutes
    calories INTEGER CHECK (calories IS NULL OR calories >= 0),
    allergens TEXT[] DEFAULT ARRAY[]::TEXT[], -- Array of allergens
    ingredients TEXT[] DEFAULT ARRAY[]::TEXT[], -- Array of ingredients
    dietary_info JSONB, -- Vegetarian, vegan, gluten-free, etc.
    stock_quantity INTEGER, -- NULL for unlimited
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Constraints
    CONSTRAINT valid_name_length CHECK (char_length(name) >= 2 AND char_length(name) <= 150),
    CONSTRAINT valid_price CHECK (price > 0)
);

-- Orders table with comprehensive tracking
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    order_number VARCHAR(20) UNIQUE NOT NULL, -- Human-readable order number
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE RESTRICT,
    status VARCHAR(20) CHECK (status IN ('pending', 'confirmed', 'preparing', 'on_the_way', 'delivered', 'cancelled')) DEFAULT 'pending' NOT NULL,
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
    delivery_fee DECIMAL(10,2) DEFAULT 0.00 CHECK (delivery_fee >= 0),
    subtotal DECIMAL(10,2) NOT NULL CHECK (subtotal >= 0),
    tax_amount DECIMAL(10,2) DEFAULT 0.00 CHECK (tax_amount >= 0),
    discount_amount DECIMAL(10,2) DEFAULT 0.00 CHECK (discount_amount >= 0),
    delivery_address TEXT NOT NULL,
    delivery_phone VARCHAR(20) NOT NULL,
    delivery_notes TEXT,
    delivery_coordinates POINT, -- For delivery tracking
    estimated_delivery_time TIMESTAMP,
    actual_delivery_time TIMESTAMP,
    payment_method VARCHAR(20) CHECK (payment_method IN ('cash', 'card', 'online', 'wallet')) DEFAULT 'cash' NOT NULL,
    payment_status VARCHAR(20) CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')) DEFAULT 'pending' NOT NULL,
    payment_transaction_id VARCHAR(255),
    cancellation_reason TEXT,
    cancelled_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Constraints
    CONSTRAINT valid_delivery_address CHECK (char_length(delivery_address) >= 10),
    CONSTRAINT valid_phone CHECK (delivery_phone ~ '^\+?[0-9\s\-\(\)]{8,}$'),
    CONSTRAINT valid_totals CHECK (total_price = subtotal + delivery_fee + tax_amount - discount_amount)
);

-- Order items table with detailed tracking
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    meal_id INTEGER NOT NULL REFERENCES meals(id) ON DELETE RESTRICT,
    meal_name VARCHAR(150) NOT NULL, -- Snapshot of meal name at time of order
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Constraints
    CONSTRAINT valid_item_total CHECK (total_price = unit_price * quantity)
);

-- Reviews table with moderation support
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    images TEXT[] DEFAULT ARRAY[]::TEXT[], -- Array of image URLs
    is_verified BOOLEAN DEFAULT FALSE NOT NULL, -- Verified purchase
    is_visible BOOLEAN DEFAULT TRUE NOT NULL, -- For moderation
    helpful_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- One review per user per restaurant
    UNIQUE(user_id, restaurant_id)
);

-- Favorites table
CREATE TABLE favorites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- One favorite per user-restaurant pair
    UNIQUE(user_id, restaurant_id)
);

-- Password resets table for password reset functionality
CREATE TABLE password_resets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(64) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Email verifications table
CREATE TABLE email_verifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(64) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);
CREATE INDEX idx_users_uuid ON users(uuid);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Restaurants indexes
CREATE INDEX idx_restaurants_owner_email ON restaurants(owner_email) WHERE owner_email IS NOT NULL;
CREATE INDEX idx_restaurants_owner_id ON restaurants(owner_id) WHERE owner_id IS NOT NULL;
CREATE INDEX idx_restaurants_cuisine ON restaurants(cuisine);
CREATE INDEX idx_restaurants_rating ON restaurants(rating DESC);
CREATE INDEX idx_restaurants_is_active ON restaurants(is_active);
CREATE INDEX idx_restaurants_is_featured ON restaurants(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_restaurants_location ON restaurants(location);
CREATE INDEX idx_restaurants_slug ON restaurants(slug) WHERE slug IS NOT NULL;
CREATE INDEX idx_restaurants_coordinates ON restaurants USING GIST(coordinates) WHERE coordinates IS NOT NULL;

-- Full-text search indexes for restaurants
CREATE INDEX idx_restaurants_name_search ON restaurants USING GIN(to_tsvector('english', name));
CREATE INDEX idx_restaurants_description_search ON restaurants USING GIN(to_tsvector('english', description));
CREATE INDEX idx_restaurants_trgm_name ON restaurants USING GIN(name gin_trgm_ops);

-- Categories indexes
CREATE INDEX idx_categories_parent_id ON categories(parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX idx_categories_is_active ON categories(is_active);
CREATE INDEX idx_categories_sort_order ON categories(sort_order);
CREATE INDEX idx_categories_slug ON categories(slug);

-- Meals indexes
CREATE INDEX idx_meals_restaurant_id ON meals(restaurant_id);
CREATE INDEX idx_meals_category_id ON meals(category_id) WHERE category_id IS NOT NULL;
CREATE INDEX idx_meals_is_available ON meals(is_available);
CREATE INDEX idx_meals_is_featured ON meals(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_meals_price ON meals(price);
CREATE INDEX idx_meals_restaurant_available ON meals(restaurant_id, is_available) WHERE is_available = TRUE;
CREATE INDEX idx_meals_name_search ON meals USING GIN(to_tsvector('english', name));

-- Orders indexes
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_restaurant_id ON orders(restaurant_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_uuid ON orders(uuid);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_orders_restaurant_status ON orders(restaurant_id, status);
CREATE INDEX idx_orders_created_at_status ON orders(created_at DESC, status);

-- Order items indexes
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_meal_id ON order_items(meal_id);

-- Reviews indexes
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_restaurant_id ON reviews(restaurant_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
CREATE INDEX idx_reviews_restaurant_rating ON reviews(restaurant_id, rating);
CREATE INDEX idx_reviews_is_visible ON reviews(is_visible) WHERE is_visible = TRUE;

-- Favorites indexes
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_restaurant_id ON favorites(restaurant_id);

-- Password resets indexes
CREATE INDEX idx_password_resets_token ON password_resets(token);
CREATE INDEX idx_password_resets_user_id ON password_resets(user_id);
CREATE INDEX idx_password_resets_expires_at ON password_resets(expires_at);

-- Email verifications indexes
CREATE INDEX idx_email_verifications_token ON email_verifications(token);
CREATE INDEX idx_email_verifications_user_id ON email_verifications(user_id);

-- ============================================================================
-- FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.order_number IS NULL THEN
        NEW.order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(NEW.id::TEXT, 6, '0');
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to update restaurant rating
CREATE OR REPLACE FUNCTION update_restaurant_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE restaurants
    SET rating = (
        SELECT COALESCE(AVG(rating)::DECIMAL(3,2), 0.00)
        FROM reviews
        WHERE restaurant_id = NEW.restaurant_id
        AND is_visible = TRUE
    ),
    review_count = (
        SELECT COUNT(*)
        FROM reviews
        WHERE restaurant_id = NEW.restaurant_id
        AND is_visible = TRUE
    )
    WHERE id = NEW.restaurant_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to generate slug from name
CREATE OR REPLACE FUNCTION generate_slug(input_text TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN lower(regexp_replace(input_text, '[^a-zA-Z0-9]+', '-', 'g'));
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_restaurants_updated_at BEFORE UPDATE ON restaurants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meals_updated_at BEFORE UPDATE ON meals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger for order number generation
CREATE TRIGGER generate_order_number_trigger BEFORE INSERT ON orders
    FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- Trigger to update restaurant rating when review is added/updated
CREATE TRIGGER update_restaurant_rating_trigger AFTER INSERT OR UPDATE OR DELETE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_restaurant_rating();

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View for restaurant statistics
CREATE OR REPLACE VIEW restaurant_stats AS
SELECT 
    r.id,
    r.name,
    r.rating,
    r.review_count,
    COUNT(DISTINCT o.id) as total_orders,
    COUNT(DISTINCT f.user_id) as favorite_count,
    COALESCE(SUM(CASE WHEN o.status = 'delivered' THEN o.total_price ELSE 0 END), 0) as total_revenue,
    COALESCE(AVG(CASE WHEN o.status = 'delivered' THEN o.total_price END), 0) as avg_order_value
FROM restaurants r
LEFT JOIN orders o ON r.id = o.restaurant_id
LEFT JOIN favorites f ON r.id = f.restaurant_id
WHERE r.is_active = TRUE
GROUP BY r.id, r.name, r.rating, r.review_count;

-- View for user order statistics
CREATE OR REPLACE VIEW user_order_stats AS
SELECT 
    u.id,
    u.name,
    u.email,
    COUNT(DISTINCT o.id) as total_orders,
    COUNT(DISTINCT CASE WHEN o.status = 'delivered' THEN o.id END) as completed_orders,
    COALESCE(SUM(CASE WHEN o.status = 'delivered' THEN o.total_price ELSE 0 END), 0) as total_spent,
    COALESCE(AVG(CASE WHEN o.status = 'delivered' THEN o.total_price END), 0) as avg_order_value,
    MAX(o.created_at) as last_order_date
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.role = 'client'
GROUP BY u.id, u.name, u.email;

-- View for popular meals
CREATE OR REPLACE VIEW popular_meals AS
SELECT 
    m.id,
    m.name,
    m.restaurant_id,
    r.name as restaurant_name,
    m.price,
    m.rating,
    COUNT(DISTINCT oi.order_id) as order_count,
    SUM(oi.quantity) as total_quantity_ordered
FROM meals m
JOIN restaurants r ON m.restaurant_id = r.id
LEFT JOIN order_items oi ON m.id = oi.meal_id
WHERE m.is_available = TRUE AND r.is_active = TRUE
GROUP BY m.id, m.name, m.restaurant_id, r.name, m.price, m.rating
ORDER BY order_count DESC, total_quantity_ordered DESC;

-- ============================================================================
-- SAMPLE DATA (Optional - for development)
-- ============================================================================

-- Insert sample categories
INSERT INTO categories (name, slug, description, icon, sort_order) VALUES
('Traditional Algerian', 'traditional-algerian', 'Authentic Algerian cuisine', '🥘', 1),
('Fast Food', 'fast-food', 'Quick and convenient meals', '🍔', 2),
('Pizza & Italian', 'pizza-italian', 'Italian favorites', '🍕', 3),
('Asian', 'asian', 'Asian cuisine', '🍜', 4),
('Desserts', 'desserts', 'Sweet treats', '🍰', 5),
('Beverages', 'beverages', 'Drinks and beverages', '🥤', 6)
ON CONFLICT (name) DO NOTHING;

-- Insert sample admin user (password: admin123)
INSERT INTO users (name, email, password, role, is_active, email_verified) VALUES
('Admin User', 'admin@dzfood.com', '$2y$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Y5', 'admin', TRUE, TRUE)
ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE users IS 'User accounts with authentication and profile information';
COMMENT ON TABLE restaurants IS 'Restaurant information and settings';
COMMENT ON TABLE categories IS 'Food categories for organizing meals';
COMMENT ON TABLE meals IS 'Individual food items/menu items';
COMMENT ON TABLE orders IS 'Customer orders with full tracking';
COMMENT ON TABLE order_items IS 'Individual items within an order';
COMMENT ON TABLE reviews IS 'Customer reviews and ratings';
COMMENT ON TABLE favorites IS 'User favorite restaurants';
COMMENT ON TABLE password_resets IS 'Password reset tokens';
COMMENT ON TABLE email_verifications IS 'Email verification tokens';

-- ============================================================================
-- GRANT PERMISSIONS (Adjust based on your setup)
-- ============================================================================

-- Example: Grant permissions to application user
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO food_delivery_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO food_delivery_user;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO food_delivery_user;

-- ============================================================================
-- MAINTENANCE QUERIES
-- ============================================================================

-- Analyze tables for query optimization
-- ANALYZE users;
-- ANALYZE restaurants;
-- ANALYZE meals;
-- ANALYZE orders;
-- ANALYZE order_items;
-- ANALYZE reviews;

-- Vacuum and reindex (run periodically)
-- VACUUM ANALYZE;
-- REINDEX DATABASE food_delivery;

