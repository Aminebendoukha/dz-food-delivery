# 🚀 Backend Setup Guide - Upgraded Version

## Quick Start

### 1. Create Environment File

```bash
cd backend
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` file:

```env
# Application
APP_ENV=development
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=food_delivery
DB_USER=postgres
DB_PASS=your_password_here

# JWT - Generate a strong random key!
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-generate-a-strong-random-key
JWT_EXPIRY=86400

# CORS
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=3600
```

### 3. Generate JWT Secret

**Important:** Generate a strong random key for production!

```bash
# Linux/Mac
openssl rand -base64 32

# Or use online generator
# https://www.lastpass.com/features/password-generator
```

### 4. Create Logs Directory

```bash
mkdir -p logs
chmod 755 logs
```

### 5. Test the API

```bash
# Health check
curl http://localhost:8000/api/health

# Should return:
# {
#   "success": true,
#   "message": "Success",
#   "timestamp": "2025-01-27T...",
#   "data": {
#     "status": "healthy",
#     "version": "2.0.0",
#     "environment": "development"
#   }
# }
```

## What's New?

### ✅ Security
- Environment-based configuration
- Security headers
- Rate limiting
- Enhanced JWT handling

### ✅ Logging
- Comprehensive logging system
- Daily log rotation
- Multiple log levels

### ✅ Error Handling
- Production-safe errors
- Detailed logging
- Better error messages

### ✅ Utilities
- Pagination support
- Enhanced validation
- Middleware system

## Troubleshooting

### Database Connection Error
- Check `.env` file has correct credentials
- Verify PostgreSQL is running
- Check database exists

### JWT Errors
- Ensure `JWT_SECRET` is set in `.env`
- Generate a strong random key
- Check token expiry settings

### CORS Errors
- Update `CORS_ORIGIN` in `.env`
- Match frontend URL exactly
- Check middleware is applied

### Logging Issues
- Ensure `logs/` directory exists
- Check write permissions
- Verify `LOG_PATH` in `.env`

## Production Deployment

1. Set `APP_ENV=production`
2. Set `APP_DEBUG=false`
3. Generate strong `JWT_SECRET`
4. Configure proper `CORS_ORIGIN`
5. Set up log rotation
6. Configure HTTPS
7. Review security headers

## Next Steps

See `BACKEND_UPGRADE_SUMMARY.md` for complete upgrade details.

