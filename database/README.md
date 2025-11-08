# 🗄️ Database Setup Guide - DZ Food Delivery

## Overview

This project uses **PostgreSQL** as the primary database. The optimized schema includes:
- ✅ Performance indexes
- ✅ Data integrity constraints
- ✅ Automatic triggers
- ✅ Full-text search
- ✅ Views for common queries
- ✅ UUID support
- ✅ Geolocation support

## 🚀 Quick Setup

### 1. Install PostgreSQL

**Windows:**
- Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- Or use Chocolatey: `choco install postgresql`

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

### 2. Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE food_delivery WITH ENCODING 'UTF8' LC_COLLATE='en_US.UTF-8' LC_CTYPE='en_US.UTF-8';

# Connect to the database
\c food_delivery
```

### 3. Run Schema

```bash
# From project root
psql -U postgres -d food_delivery -f database/optimized_schema.sql
```

Or using psql:
```bash
psql -U postgres -d food_delivery
\i database/optimized_schema.sql
```

### 4. Verify Installation

```bash
# Check tables
\dt

# Check indexes
\di

# Check views
\dv
```

## 📊 Schema Features

### Performance Optimizations

1. **Indexes**
   - Primary keys (automatic)
   - Foreign keys (automatic)
   - Search indexes (email, name, location)
   - Full-text search indexes
   - Composite indexes for common queries

2. **Query Optimization**
   - Partial indexes for filtered queries
   - GIN indexes for array and text search
   - B-tree indexes for sorting

3. **Triggers**
   - Automatic `updated_at` timestamp updates
   - Automatic order number generation
   - Automatic restaurant rating calculation

### Data Integrity

1. **Constraints**
   - CHECK constraints for valid data ranges
   - UNIQUE constraints for email, slugs
   - NOT NULL constraints where required
   - Foreign key constraints with CASCADE/RESTRICT

2. **Validation**
   - Email format validation
   - Phone number validation
   - Rating range validation (0-5)
   - Price validation (> 0)

### Advanced Features

1. **UUID Support**
   - Each table has UUID for external references
   - More secure than sequential IDs

2. **Geolocation**
   - POINT type for coordinates
   - GIST indexes for spatial queries

3. **Full-Text Search**
   - PostgreSQL full-text search
   - Trigram search for fuzzy matching

4. **JSON Support**
   - JSONB for flexible data (opening_hours, dietary_info)
   - Indexed JSONB queries

## 📁 Files

- `optimized_schema.sql` - Complete optimized schema
- `migrations/` - Database migration scripts
- `sample_data.sql` - Sample data for development (optional)

## 🔧 Configuration

Update `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=food_delivery
DB_USER=postgres
DB_PASS=your_password
```

## 📈 Performance Tips

1. **Regular Maintenance**
   ```sql
   ANALYZE;
   VACUUM ANALYZE;
   ```

2. **Monitor Query Performance**
   ```sql
   EXPLAIN ANALYZE SELECT * FROM restaurants WHERE rating > 4;
   ```

3. **Index Usage**
   - All foreign keys are indexed
   - Common query patterns are indexed
   - Full-text search is indexed

## 🔒 Security

1. **User Permissions**
   - Create dedicated database user
   - Grant only necessary permissions
   - Use strong passwords

2. **Connection Security**
   - Use SSL in production
   - Restrict network access
   - Use connection pooling

## 📝 Notes

- Schema uses PostgreSQL-specific features
- All timestamps are in UTC
- All prices are in DZD (Algerian Dinar)
- UUIDs are generated automatically

## 🆘 Troubleshooting

### Connection Issues
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Check port: Default is 5432
- Check firewall rules

### Permission Issues
- Ensure user has CREATE privileges
- Check database ownership

### Performance Issues
- Run `ANALYZE` after bulk inserts
- Check index usage with `EXPLAIN`
- Monitor slow queries

---

**For more details, see the optimized_schema.sql file.**

