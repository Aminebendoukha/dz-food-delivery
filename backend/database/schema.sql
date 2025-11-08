-- DZ Food Delivery Database Schema
-- PostgreSQL version

-- Create database (run this separately if needed)
-- CREATE DATABASE food_delivery;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    role VARCHAR(20) CHECK (role IN ('client', 'restaurant', 'admin')) DEFAULT 'client',
    avatar_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Restaurants table
CREATE TABLE restaurants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    location VARCHAR(150),
    address TEXT,
    phone VARCHAR(20),
    cuisine VARCHAR(100),
    owner_email VARCHAR(120),
    image_url VARCHAR(255),
    rating DECIMAL(3,2) DEFAULT 0.00,
    delivery_fee DECIMAL(10,2) DEFAULT 0.00,
    min_order DECIMAL(10,2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Meals table
CREATE TABLE meals (
    id SERIAL PRIMARY KEY,
    restaurant_id INTEGER NOT NULL,
    category_id INTEGER,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(255),
    is_available BOOLEAN DEFAULT TRUE,
    preparation_time INTEGER DEFAULT 20,
    calories INTEGER,
    allergens TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Orders table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    restaurant_id INTEGER NOT NULL,
    status VARCHAR(20) CHECK (status IN ('pending', 'confirmed', 'preparing', 'on_the_way', 'delivered', 'cancelled')) DEFAULT 'pending',
    total_price DECIMAL(10,2) NOT NULL,
    delivery_fee DECIMAL(10,2) DEFAULT 0.00,
    subtotal DECIMAL(10,2) NOT NULL,
    delivery_address TEXT,
    delivery_phone VARCHAR(20),
    delivery_notes TEXT,
    estimated_delivery_time TIMESTAMP,
    actual_delivery_time TIMESTAMP,
    payment_method VARCHAR(20) CHECK (payment_method IN ('cash', 'card', 'online')) DEFAULT 'cash',
    payment_status VARCHAR(20) CHECK (payment_status IN ('pending', 'paid', 'failed')) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- Order items table
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL,
    meal_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE
);

-- Reviews table
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    restaurant_id INTEGER NOT NULL,
    order_id INTEGER,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
);

-- Favorites table
CREATE TABLE favorites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    restaurant_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    UNIQUE(user_id, restaurant_id)
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_restaurants_owner_email ON restaurants(owner_email);
CREATE INDEX idx_restaurants_cuisine ON restaurants(cuisine);
CREATE INDEX idx_restaurants_rating ON restaurants(rating);
CREATE INDEX idx_meals_restaurant_id ON meals(restaurant_id);
CREATE INDEX idx_meals_category_id ON meals(category_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_restaurant_id ON orders(restaurant_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_reviews_restaurant_id ON reviews(restaurant_id);
CREATE INDEX idx_favorites_user_id ON favorites(user_id);

-- Create triggers for updated_at (Oracle)
CREATE OR REPLACE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    :NEW.updated_at := SYSTIMESTAMP;
END;
/

CREATE OR REPLACE TRIGGER trg_restaurants_updated_at
BEFORE UPDATE ON restaurants
FOR EACH ROW
BEGIN
    :NEW.updated_at := SYSTIMESTAMP;
END;
/

CREATE OR REPLACE TRIGGER trg_meals_updated_at
BEFORE UPDATE ON meals
FOR EACH ROW
BEGIN
    :NEW.updated_at := SYSTIMESTAMP;
END;
/

CREATE OR REPLACE TRIGGER trg_orders_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
BEGIN
    :NEW.updated_at := SYSTIMESTAMP;
END;
/

-- Insert sample data
INSERT INTO users (name, email, password, role, phone, address) VALUES
('Admin', 'admin@dzfood.dz', '$2y$10$Z7LAcqCYWhhKZkMnRVhKeuAwjAf1s4ZZzdjYnA3grD8wlJpA2CuG6', 'admin', '+213123456789', 'Algiers, Algeria'),
('Ahmed Benali', 'ahmed@example.com', '$2y$10$1G5Tnq5EZh5cXbzP9kZV4eEY9/CKMiXkqjYfObdFIVD1PQcUSQF9C', 'client', '+213234567890', '123 Rue Didouche Mourad, Algiers'),
('Karim Boudiaf', 'karim@restaurant.dz', '$2y$10$1G5Tnq5EZh5cXbzP9kZV4eEY9/CKMiXkqjYfObdFIVD1PQcUSQF9C', 'restaurant', '+213456789012', 'Restaurant El Dey, Constantine');

-- Insert categories
INSERT INTO categories (name, description, sort_order) VALUES
('Traditional Algerian', 'Authentic Algerian cuisine and traditional dishes', 1),
('Fast Food', 'Quick and delicious fast food options', 2),
('Pizza & Italian', 'Fresh pizzas and Italian specialties', 3),
('Desserts', 'Sweet treats and traditional Algerian pastries', 4),
('Beverages', 'Hot and cold drinks', 5);

-- Insert restaurants
INSERT INTO restaurants (name, description, location, address, phone, cuisine, owner_email, image_url, rating, delivery_fee, min_order) VALUES
('Restaurant El Dey', 'Authentic Algerian cuisine in the heart of Constantine', 'Constantine', '15 Rue Larbi Ben M''Hidi, Constantine', '+213456789012', 'Traditional Algerian', 'karim@restaurant.dz', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400', 4.5, 200.00, 1000.00),
('Café Maure', 'Traditional café serving mint tea and Algerian pastries', 'Algiers', '8 Rue de la Liberté, Algiers', '+213567890123', 'Café & Pastries', 'admin@dzfood.dz', 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400', 4.2, 150.00, 500.00),
('Pizza Palace', 'Best pizzas in town with fresh ingredients', 'Oran', '22 Boulevard de la Soummam, Oran', '+213678901234', 'Pizza & Italian', 'admin@dzfood.dz', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400', 4.0, 180.00, 800.00);

-- Insert meals
INSERT INTO meals (restaurant_id, category_id, name, description, price, image_url, preparation_time, calories) VALUES
-- Restaurant El Dey (Traditional Algerian)
(1, 1, 'Couscous Royal', 'Traditional couscous with lamb, chicken, and vegetables', 1200.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 30, 650),
(1, 1, 'Chakhchoukha', 'Traditional Algerian dish with broken bread and meat sauce', 800.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 25, 450),
(1, 1, 'Mahjouba', 'Algerian crepe filled with tomato and onion', 300.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 15, 200),

-- Café Maure (Café & Pastries)
(2, 4, 'Baklava', 'Traditional Algerian baklava with honey and nuts', 250.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 5, 300),
(2, 4, 'Makroud', 'Date-filled semolina pastry', 200.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 5, 250),
(2, 5, 'Thé à la Menthe', 'Traditional mint tea served hot', 100.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 3, 50),

-- Pizza Palace (Pizza & Italian)
(3, 3, 'Pizza Margherita', 'Classic pizza with tomato sauce, mozzarella, and basil', 800.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 20, 400),
(3, 3, 'Pizza Quatre Fromages', 'Four cheese pizza with mozzarella, gorgonzola, parmesan, and ricotta', 1000.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 22, 500),
(3, 3, 'Pizza Algérienne', 'Pizza with merguez, onions, and harissa', 900.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300', 25, 450);

-- Insert sample reviews
INSERT INTO reviews (user_id, restaurant_id, rating, comment) VALUES
(2, 1, 5, 'Excellent couscous! Very authentic taste.'),
(2, 2, 4, 'Great baklava and mint tea. Will order again!'),
(2, 3, 4, 'Amazing pizza, very fresh ingredients!');

-- Update restaurant ratings
UPDATE restaurants SET rating = (
  SELECT COALESCE(AVG(rating), 0)
  FROM reviews 
  WHERE restaurant_id = restaurants.id
);
