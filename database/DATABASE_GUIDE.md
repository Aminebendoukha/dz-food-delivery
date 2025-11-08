# 🗄️ Complete Database Guide - DZ Food Delivery

## 📋 Overview

This guide covers the optimized PostgreSQL database schema for DZ Food Delivery platform.

## 🎯 Features

### ✅ Performance Optimizations
- **Comprehensive Indexing**: 30+ indexes for fast queries
- **Full-Text Search**: PostgreSQL full-text search with trigram support
- **Query Optimization**: Views for common queries
- **Connection Pooling**: Ready for PgBouncer or similar

### ✅ Data Integrity
- **Constraints**: CHECK, UNIQUE, NOT NULL constraints
- **Foreign Keys**: Proper referential integrity
- **Triggers**: Automatic updates and calculations
- **Validation**: Email, phone, rating validation

### ✅ Advanced Features
- **UUID Support**: Secure external references
- **Geolocation**: POINT type for coordinates
- **JSON Support**: Flexible JSONB fields
- **Array Support**: For allergens, ingredients
- **Full-Text Search**: For restaurant and meal search

## 🚀 Setup Instructions

### Step 1: Install PostgreSQL

**Windows:**
```powershell
# Using Chocolatey
choco install postgresql

# Or download from postgresql.org
```

**Linux:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

### Step 2: Create Database

```bash
# Connect as postgres user
psql -U postgres

# Create database
CREATE DATABASE food_delivery 
  WITH ENCODING 'UTF8' 
  LC_COLLATE='en_US.UTF-8' 
  LC_CTYPE='en_US.UTF-8';

# Connect to database
\c food_delivery
```

### Step 3: Run Schema

```bash
# From project root
psql -U postgres -d food_delivery -f database/optimized_schema.sql
```

### Step 4: Load Sample Data (Optional)

```bash
psql -U postgres -d food_delivery -f database/sample_data.sql
```

### Step 5: Verify

```bash
psql -U postgres -d food_delivery

# Check tables
\dt

# Check indexes
\di

# Check views
\dv

# Check functions
\df
```

## 📊 Schema Structure

### Tables

1. **users** - User accounts
   - Authentication and profile
   - Role-based access
   - Security tracking

2. **restaurants** - Restaurant information
   - Details and settings
   - Geolocation support
   - Rating tracking

3. **categories** - Food categories
   - Hierarchical support
   - Organization

4. **meals** - Menu items
   - Nutritional info
   - Availability tracking
   - Stock management

5. **orders** - Customer orders
   - Full order tracking
   - Payment information
   - Delivery details

6. **order_items** - Order line items
   - Item details
   - Price snapshots

7. **reviews** - Customer reviews
   - Ratings and comments
   - Moderation support

8. **favorites** - User favorites
   - Restaurant favorites

9. **password_resets** - Password reset tokens
10. **email_verifications** - Email verification tokens

### Indexes

**Performance Indexes:**
- Primary keys (automatic)
- Foreign keys (automatic)
- Search indexes (email, name, location)
- Full-text search indexes
- Composite indexes
- Partial indexes

**Key Indexes:**
- `idx_restaurants_rating` - For sorting by rating
- `idx_orders_user_status` - For user order queries
- `idx_meals_restaurant_available` - For menu queries
- `idx_reviews_restaurant_rating` - For review aggregation

### Views

1. **restaurant_stats** - Restaurant statistics
2. **user_order_stats** - User order statistics
3. **popular_meals** - Popular meals ranking

### Functions

1. **update_updated_at_column()** - Auto-update timestamps
2. **generate_order_number()** - Generate order numbers
3. **update_restaurant_rating()** - Auto-calculate ratings
4. **generate_slug()** - Generate URL-friendly slugs

### Triggers

- Auto-update `updated_at` on all tables
- Auto-generate order numbers
- Auto-update restaurant ratings

## 🔍 Query Examples

### Search Restaurants

```sql
-- Full-text search
SELECT * FROM restaurants 
WHERE to_tsvector('english', name || ' ' || COALESCE(description, '')) 
      @@ to_tsquery('english', 'pizza & italian');

-- Fuzzy search with trigram
SELECT * FROM restaurants 
WHERE name % 'piza'  -- Finds "pizza"
ORDER BY similarity(name, 'piza') DESC;
```

### Get Popular Restaurants

```sql
SELECT * FROM restaurant_stats 
ORDER BY rating DESC, total_orders DESC 
LIMIT 10;
```

### Get User Statistics

```sql
SELECT * FROM user_order_stats 
WHERE id = 1;
```

### Get Popular Meals

```sql
SELECT * FROM popular_meals 
ORDER BY order_count DESC 
LIMIT 20;
```

### Geolocation Queries

```sql
-- Find restaurants within 5km (requires PostGIS for distance)
-- For now, use coordinates for filtering
SELECT * FROM restaurants 
WHERE coordinates IS NOT NULL;
```

## 🔧 Maintenance

### Regular Maintenance

```sql
-- Analyze tables for query optimization
ANALYZE;

-- Vacuum to reclaim space
VACUUM ANALYZE;

-- Reindex if needed
REINDEX DATABASE food_delivery;
```

### Performance Monitoring

```sql
-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check index usage
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

## 🔒 Security Best Practices

1. **Create Dedicated User**
   ```sql
   CREATE USER food_delivery_user WITH PASSWORD 'strong_password';
   GRANT CONNECT ON DATABASE food_delivery TO food_delivery_user;
   GRANT USAGE ON SCHEMA public TO food_delivery_user;
   GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO food_delivery_user;
   GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO food_delivery_user;
   ```

2. **Use SSL in Production**
   - Configure `sslmode=require` in connection string

3. **Regular Backups**
   ```bash
   pg_dump -U postgres -d food_delivery > backup.sql
   ```

## 📈 Performance Tips

1. **Connection Pooling**
   - Use PgBouncer for connection pooling
   - Configure pool size based on load

2. **Query Optimization**
   - Use EXPLAIN ANALYZE for slow queries
   - Monitor query performance
   - Add indexes for frequent queries

3. **Partitioning** (for large datasets)
   - Consider partitioning orders table by date
   - Partition reviews table if needed

4. **Caching**
   - Use application-level caching
   - Cache frequently accessed data
   - Use Redis for session storage

## 🆘 Troubleshooting

### Common Issues

**Connection Refused**
- Check PostgreSQL is running
- Verify port (default: 5432)
- Check firewall rules

**Permission Denied**
- Verify user permissions
- Check database ownership
- Review GRANT statements

**Slow Queries**
- Run ANALYZE
- Check index usage
- Review query plans

**Out of Memory**
- Increase `shared_buffers`
- Adjust `work_mem`
- Consider connection pooling

## 📚 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [PostgreSQL Performance Tips](https://wiki.postgresql.org/wiki/Performance_Optimization)
- [Index Types](https://www.postgresql.org/docs/current/indexes-types.html)

---

**Database Version:** 2.0.0  
**PostgreSQL Version:** 12+ recommended  
**Last Updated:** 2025-01-27

