# 🚀 Database Performance Tips

## 📊 Index Usage

The optimized schema includes 30+ indexes for optimal performance:

### Critical Indexes

1. **Users**
   - `idx_users_email` - Fast login lookups
   - `idx_users_role` - Role-based queries

2. **Restaurants**
   - `idx_restaurants_rating` - Sorting by rating
   - `idx_restaurants_cuisine` - Filtering by cuisine
   - `idx_restaurants_name_search` - Full-text search
   - `idx_restaurants_coordinates` - Geolocation queries

3. **Orders**
   - `idx_orders_user_status` - User order queries
   - `idx_orders_restaurant_status` - Restaurant order queries
   - `idx_orders_created_at_status` - Time-based queries

4. **Meals**
   - `idx_meals_restaurant_available` - Menu queries
   - `idx_meals_name_search` - Search functionality

## 🔍 Query Optimization

### Use EXPLAIN ANALYZE

```sql
EXPLAIN ANALYZE SELECT * FROM restaurants WHERE rating > 4;
```

### Monitor Slow Queries

Enable `log_min_duration_statement` in `postgresql.conf`:

```conf
log_min_duration_statement = 1000  # Log queries > 1 second
```

## 📈 Maintenance

### Daily

```sql
ANALYZE;
```

### Weekly

```sql
VACUUM ANALYZE;
```

### Monthly

```sql
REINDEX DATABASE food_delivery;
```

## 🔧 Configuration Tuning

### postgresql.conf (for production)

```conf
# Memory
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 16MB
maintenance_work_mem = 128MB

# Connections
max_connections = 100

# Query Planner
random_page_cost = 1.1  # For SSD
effective_io_concurrency = 200  # For SSD
```

## 💡 Best Practices

1. **Use Prepared Statements** - Already implemented in backend
2. **Limit Results** - Use pagination (already implemented)
3. **Cache Frequently Accessed Data** - Use application cache
4. **Monitor Query Performance** - Use pg_stat_statements
5. **Regular Backups** - Daily backups recommended

## 📊 Monitoring Queries

### Table Sizes

```sql
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Index Usage

```sql
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan as times_used
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

### Slow Queries

```sql
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    max_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

---

**For more details, see DATABASE_GUIDE.md**

