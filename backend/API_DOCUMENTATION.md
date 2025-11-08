# 📚 API Documentation - DZ Food Delivery Backend

**Version:** 2.0.0  
**Base URL:** `http://localhost:8000/api`

## 🔐 Authentication

Most endpoints require authentication via JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

---

## 📋 Endpoints

### Health Check

#### `GET /health`

Check API health status.

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "status": "healthy",
    "timestamp": "2025-01-27 10:00:00",
    "version": "2.0.0",
    "environment": "development"
  }
}
```

---

### Authentication

#### `POST /register`

Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "client",
  "phone": "+213555123456",
  "address": "123 Main St"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "client"
    }
  }
}
```

**Validation Rules:**
- `name`: Required, 2-100 characters
- `email`: Required, valid email format
- `password`: Required, minimum 8 characters
- `role`: Optional, must be "client" or "restaurant" (default: "client")
- `phone`: Optional, valid phone format
- `address`: Optional, max 500 characters

---

#### `POST /login`

Login user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "client"
    }
  }
}
```

---

#### `GET /profile`

Get current user profile. **Requires authentication.**

**Response:**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "client",
      "phone": "+213555123456",
      "address": "123 Main St",
      "avatar_url": null,
      "created_at": "2025-01-27 10:00:00"
    }
  }
}
```

---

#### `POST /password/reset`

Request password reset.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "If the email exists, a password reset link has been sent",
  "timestamp": "2025-01-27T10:00:00+00:00"
}
```

---

### Restaurants

#### `GET /restaurants`

Get list of restaurants with filtering, sorting, and pagination.

**Query Parameters:**
- `search` (string, optional): Search in name, description, location, cuisine
- `cuisine` (string, optional): Filter by cuisine type
- `min_rating` (float, optional): Minimum rating (0-5)
- `sort_by` (string, optional): Sort field (name, rating, delivery_fee, created_at)
- `sort_order` (string, optional): Sort order (ASC, DESC)
- `page` (int, optional): Page number (default: 1)
- `per_page` (int, optional): Items per page (default: 20, max: 100)

**Example:**
```
GET /restaurants?search=pizza&min_rating=4&sort_by=rating&sort_order=DESC&page=1&per_page=20
```

**Response:**
```json
{
  "success": true,
  "message": "Restaurants retrieved successfully",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": [
    {
      "id": 1,
      "name": "Pizza Palace",
      "description": "Best pizza in town",
      "location": "Algiers",
      "rating": 4.5,
      "delivery_fee": 200,
      "min_order": 500
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 50,
      "total_pages": 3,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

---

#### `GET /restaurants/show?id={id}`

Get restaurant details.

**Query Parameters:**
- `id` (int, required): Restaurant ID

**Response:**
```json
{
  "success": true,
  "message": "Restaurant retrieved successfully",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "restaurant": {
      "id": 1,
      "name": "Pizza Palace",
      "description": "Best pizza in town",
      "location": "Algiers",
      "address": "123 Main St",
      "phone": "+213555123456",
      "cuisine": "Italian",
      "image_url": "https://example.com/image.jpg",
      "rating": 4.5,
      "delivery_fee": 200,
      "min_order": 500,
      "created_at": "2025-01-27 10:00:00"
    }
  }
}
```

---

### Meals

#### `GET /meals`

Get list of meals with filtering, sorting, and pagination.

**Query Parameters:**
- `restaurant_id` (int, optional): Filter by restaurant
- `category_id` (int, optional): Filter by category
- `search` (string, optional): Search in name, description
- `min_price` (float, optional): Minimum price
- `max_price` (float, optional): Maximum price
- `sort_by` (string, optional): Sort field (name, price, preparation_time, calories)
- `sort_order` (string, optional): Sort order (ASC, DESC)
- `page` (int, optional): Page number (default: 1)
- `per_page` (int, optional): Items per page (default: 20, max: 100)

**Response:**
```json
{
  "success": true,
  "message": "Meals retrieved successfully",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": [
    {
      "id": 1,
      "restaurant_id": 1,
      "category_id": 1,
      "name": "Margherita Pizza",
      "description": "Classic pizza with tomato and mozzarella",
      "price": 800,
      "image_url": "https://example.com/pizza.jpg",
      "is_available": true,
      "preparation_time": 20,
      "calories": 250,
      "category_name": "Pizza",
      "restaurant_name": "Pizza Palace"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 100,
      "total_pages": 5,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

---

### Categories

#### `GET /categories`

Get all food categories.

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "categories": [
      {
        "id": 1,
        "name": "Pizza",
        "description": "Italian pizzas"
      }
    ]
  }
}
```

---

### Orders

#### `GET /orders`

Get user orders. **Requires authentication.**

**Query Parameters:**
- `page` (int, optional): Page number (default: 1)
- `per_page` (int, optional): Items per page (default: 20, max: 100)

**Response:**
```json
{
  "success": true,
  "message": "Orders retrieved successfully",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "user_name": "John Doe",
      "restaurant_id": 1,
      "restaurant_name": "Pizza Palace",
      "status": "pending",
      "total_price": 1000,
      "delivery_fee": 200,
      "subtotal": 800,
      "payment_method": "cash",
      "payment_status": "pending",
      "created_at": "2025-01-27 10:00:00"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 10,
      "total_pages": 1,
      "has_next": false,
      "has_prev": false
    }
  }
}
```

**Role-based Access:**
- **Client**: Sees only their orders
- **Restaurant**: Sees only orders for their restaurant
- **Admin**: Sees all orders

---

#### `GET /orders/show?id={id}`

Get order details. **Requires authentication.**

**Query Parameters:**
- `id` (int, required): Order ID

**Response:**
```json
{
  "success": true,
  "message": "Order retrieved successfully",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "order": {
      "id": 1,
      "user_id": 1,
      "user_name": "John Doe",
      "restaurant_id": 1,
      "restaurant_name": "Pizza Palace",
      "status": "pending",
      "total_price": 1000,
      "delivery_fee": 200,
      "subtotal": 800,
      "delivery_address": "123 Main St",
      "delivery_phone": "+213555123456",
      "delivery_notes": "Ring the bell",
      "payment_method": "cash",
      "payment_status": "pending",
      "items": [
        {
          "id": 1,
          "meal_id": 1,
          "meal_name": "Margherita Pizza",
          "quantity": 2,
          "unit_price": 400,
          "total_price": 800
        }
      ],
      "created_at": "2025-01-27 10:00:00"
    }
  }
}
```

---

#### `POST /orders/update`

Update order status. **Requires authentication (admin or restaurant).**

**Request Body:**
```json
{
  "id": 1,
  "status": "preparing"
}
```

**Allowed Statuses:**
- `pending`
- `confirmed`
- `preparing`
- `on_the_way`
- `delivered`
- `cancelled`

**Response:**
```json
{
  "success": true,
  "message": "Order status updated successfully",
  "timestamp": "2025-01-27T10:00:00+00:00"
}
```

---

#### `POST /checkout`

Place a new order. **Requires authentication.**

**Request Body:**
```json
{
  "restaurant_id": 1,
  "items": [
    {
      "id": 1,
      "quantity": 2
    }
  ],
  "delivery_address": "123 Main St, Algiers",
  "delivery_phone": "+213555123456",
  "delivery_notes": "Ring the bell",
  "payment_method": "cash"
}
```

**Validation:**
- `restaurant_id`: Required, valid integer
- `items`: Required, array with at least one item
- `delivery_address`: Required, 10-500 characters
- `delivery_phone`: Required, valid phone format
- `delivery_notes`: Optional, max 500 characters
- `payment_method`: Optional, must be "cash", "card", or "online" (default: "cash")

**Response:**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "order_id": 1
  }
}
```

---

### Reviews

#### `GET /reviews?restaurant_id={id}`

Get reviews for a restaurant.

**Query Parameters:**
- `restaurant_id` (int, required): Restaurant ID

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "reviews": [
      {
        "id": 1,
        "user_id": 1,
        "user_name": "John Doe",
        "restaurant_id": 1,
        "rating": 5,
        "comment": "Great food!",
        "created_at": "2025-01-27 10:00:00"
      }
    ]
  }
}
```

---

#### `POST /reviews`

Create a review. **Requires authentication.**

**Request Body:**
```json
{
  "restaurant_id": 1,
  "rating": 5,
  "comment": "Great food and service!"
}
```

**Validation:**
- `restaurant_id`: Required, valid integer
- `rating`: Required, integer between 1 and 5
- `comment`: Optional, max 500 characters

**Response:**
```json
{
  "success": true,
  "message": "Review submitted successfully",
  "timestamp": "2025-01-27T10:00:00+00:00"
}
```

---

### Favorites

#### `POST /favorites/toggle`

Toggle restaurant favorite status. **Requires authentication.**

**Request Body:**
```json
{
  "restaurant_id": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Favorite toggled successfully",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "data": {
    "is_favorite": true
  }
}
```

---

## 🔒 Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message",
  "timestamp": "2025-01-27T10:00:00+00:00",
  "details": "Additional error details (optional)",
  "errors": {
    "field": "Field-specific error message"
  }
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `405` - Method Not Allowed
- `409` - Conflict (e.g., email already exists)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error
- `503` - Service Unavailable

---

## 📊 Pagination

All list endpoints support pagination:

**Query Parameters:**
- `page` (int): Page number (default: 1)
- `per_page` (int): Items per page (default: 20, max: 100)

**Response Format:**
```json
{
  "success": true,
  "data": [...],
  "meta": {
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 100,
      "total_pages": 5,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

---

## 🔍 Filtering & Sorting

### Filtering

Most list endpoints support filtering via query parameters:
- `search`: Text search
- `min_*` / `max_*`: Range filters
- `*_id`: ID-based filters

### Sorting

Most list endpoints support sorting:
- `sort_by`: Field to sort by
- `sort_order`: ASC or DESC

---

## 🚀 Rate Limiting

API requests are rate-limited:
- **Default**: 100 requests per hour per IP
- **Configurable**: Via `RATE_LIMIT_REQUESTS` and `RATE_LIMIT_WINDOW` in `.env`

When rate limit is exceeded:
- Status Code: `429`
- Header: `Retry-After: <seconds>`

---

## 📝 Notes

1. All timestamps are in ISO 8601 format (UTC)
2. All prices are in DZD (Algerian Dinar)
3. All IDs are integers
4. All text fields are UTF-8 encoded
5. Responses are compressed with gzip when available
6. CORS is configured for allowed origins only

---

## 🔄 Version History

- **v2.0.0** (2025-01-27): Major upgrade with pagination, caching, enhanced validation
- **v1.0.0**: Initial release

---

**For support or questions, please refer to the project documentation.**

