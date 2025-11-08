# DZ Food Delivery - Backend API

A modern, secure, and efficient backend API for the DZ Food Delivery platform built with PHP 8+ and MySQL.

## 🚀 Features

- **Modern PHP Architecture** with clean, maintainable code
- **JWT Authentication** with secure token handling
- **Role-based Access Control** (Client, Restaurant, Admin)
- **RESTful API Design** with consistent response formatting
- **Input Validation & Sanitization** for security
- **Database Transactions** for data integrity
- **CORS Support** for cross-origin requests
- **Error Handling** with detailed error messages

## 📋 Requirements

- PHP 8.0 or higher
- MySQL 5.7 or higher
- Apache/Nginx web server
- PHP Extensions:
  - PDO
  - PDO_MySQL
  - JSON
  - OpenSSL
  - mbstring

## 🛠️ Installation

### 1. Database Setup

```bash
# Create database and tables
mysql -u root -p < database/schema.sql
```

### 2. Configuration

Update the database configuration in `config/database.php`:

```php
private $host = 'localhost';
private $db_name = 'food_delivery';
private $username = 'your_username';
private $password = 'your_password';
```

### 3. Web Server Configuration

#### Apache (.htaccess)
```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.php [QSA,L]
```

#### Nginx
```nginx
location / {
    try_files $uri $uri/ /index.php?$query_string;
}
```

## 📚 API Documentation

### Base URL
```
http://localhost:8000/api
```

### Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Endpoints

#### Authentication
- `POST /login` - User login
- `POST /register` - User registration
- `GET /profile` - Get user profile (protected)

#### Restaurants
- `GET /restaurants` - List restaurants with filtering
- `GET /restaurants/show?id={id}` - Get restaurant details

#### Meals
- `GET /meals` - List meals with filtering

#### Categories
- `GET /categories` - List all categories

#### Orders
- `GET /orders` - List orders (protected)
- `GET /orders/show?id={id}` - Get order details (protected)
- `POST /orders/update` - Update order status (protected, admin/restaurant only)
- `POST /checkout` - Create new order (protected)

#### Reviews
- `GET /reviews?restaurant_id={id}` - Get restaurant reviews

#### Favorites
- `POST /favorites/toggle` - Toggle favorite restaurant (protected)

#### Health Check
- `GET /health` - API health check

### Query Parameters

#### Pagination & Filtering
- `search` - Search term
- `cuisine` - Filter by cuisine
- `min_rating` - Minimum rating
- `sort_by` - Sort field
- `sort_order` - Sort order (ASC/DESC)

#### Restaurant-specific
- `restaurant_id` - Filter by restaurant
- `category_id` - Filter by category
- `min_price` / `max_price` - Price range

### Response Format

#### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

#### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

## 🔧 Configuration

### JWT Settings
Update the JWT secret in `config/jwt.php`:
```php
private static $secret = 'your-super-secret-jwt-key-change-this-in-production';
```

### CORS Settings
Update CORS origin in `index.php`:
```php
header('Access-Control-Allow-Origin: http://localhost:5173');
```

## 🗂️ Project Structure

```
backend/
├── index.php              # Main API entry point
├── config/                # Configuration files
│   ├── database.php       # Database configuration
│   └── jwt.php           # JWT configuration
├── utils/                 # Utility classes
│   ├── Response.php       # Response formatting
│   ├── Auth.php          # Authentication utilities
│   └── Validation.php    # Input validation
├── routes/                # Route handlers
│   ├── auth.php          # Authentication routes
│   ├── restaurants.php   # Restaurant routes
│   ├── meals.php         # Meal routes
│   ├── categories.php    # Category routes
│   ├── orders.php        # Order routes
│   ├── reviews.php       # Review routes
│   └── favorites.php     # Favorite routes
├── database/              # Database files
│   └── schema.sql        # Database schema
└── README.md             # This file
```

## 🔒 Security Features

- **JWT Authentication** with secure token handling
- **Input Validation** and sanitization
- **SQL Injection Prevention** with prepared statements
- **Role-based Access Control**
- **CORS Configuration** for cross-origin security
- **Password Hashing** with bcrypt

## 🚀 Getting Started

1. **Clone the repository**
2. **Set up the database** using the schema file
3. **Configure database connection** in `config/database.php`
4. **Start your web server**
5. **Test the API** with the health check endpoint

### Test the API

```bash
# Health check
curl http://localhost:8000/api/health

# Register a user
curl -X POST http://localhost:8000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 📝 Sample Data

The database schema includes sample data:
- **Users**: Admin, Client, and Restaurant owner accounts
- **Categories**: Traditional Algerian, Fast Food, Pizza & Italian, etc.
- **Restaurants**: Sample restaurants with ratings and delivery fees
- **Meals**: Various dishes with prices and preparation times
- **Reviews**: Sample customer reviews

## 🔧 Development

### Adding New Endpoints

1. Add the route to `index.php`
2. Create a handler function in the appropriate route file
3. Add any necessary validation and authentication

### Database Changes

1. Update the schema in `database/schema.sql`
2. Test the changes thoroughly
3. Update any affected route handlers

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check database credentials in `config/database.php`
   - Ensure MySQL service is running

2. **CORS Errors**
   - Verify CORS origin in `index.php` matches your frontend URL

3. **JWT Token Issues**
   - Check JWT secret in `config/jwt.php`
   - Ensure proper Authorization header format

### Debug Mode

Enable error reporting in `index.php`:
```php
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

## 📄 License

This project is part of the DZ Food Delivery platform.

## 🤝 Contributing

1. Follow the existing code structure
2. Add proper error handling
3. Include input validation
4. Test thoroughly before submitting

---

**DZ Food Delivery Backend** - Built with ❤️ for modern food delivery platforms
