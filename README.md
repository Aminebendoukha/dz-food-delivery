# 🚀 DZ Food Delivery - Complete Platform

A modern, feature-rich food delivery platform with beautiful animations, advanced backend features, and production-ready deployment.

## ✨ Features

### 🎨 Frontend Features
- **Modern UI/UX** with glass morphism design
- **Smooth Animations** using Framer Motion
- **Responsive Design** for all devices
- **Real-time Updates** and notifications
- **Advanced Search & Filtering**
- **Multi-step Checkout Process**
- **Interactive Dashboards**
- **Role-based Access Control**

### 🔧 Backend Features
- **Secure API** with JWT authentication
- **Real-time Notifications** (Email, SMS, In-App)
- **Advanced Analytics** and reporting
- **File Upload System** with image optimization
- **Payment Integration** (Stripe, PayPal)
- **Delivery Zone Management**
- **Promotion System** with discount codes
- **Comprehensive Logging** and monitoring

### 🛡️ Security Features
- **JWT Authentication** with refresh tokens
- **Rate Limiting** to prevent abuse
- **Input Validation** and sanitization
- **SQL Injection Prevention**
- **CORS Protection**
- **Secure File Uploads**
- **Bcrypt Password Hashing**

## 🚀 Quick Start

### Option 1: Windows Quick Start
```bash
# Run the interactive setup script
quick-start.bat
```

### Option 2: Manual Setup

#### 1. Configure Environment Variables
```bash
# Copy environment template
cp backend/env.example backend/.env

# Edit the .env file with your settings
# - Database connection
# - JWT secret
# - Email configuration
# - Payment keys
```

#### 2. Set up Database
```bash
# Install PostgreSQL
# Windows: Download from https://www.postgresql.org/download/windows/
# macOS: brew install postgresql
# Linux: sudo apt install postgresql

# Create database
psql -U postgres -c "CREATE DATABASE food_delivery;"

# Run enhanced schema
psql -U postgres -d food_delivery -f database/enhanced_schema.sql
```

#### 3. Start Backend Server
```bash
cd backend
php -S localhost:8000
```

#### 4. Start Frontend Development Server
```bash
cd frontend
npm install
npm run dev
```

#### 5. Test Everything
```bash
# Test API endpoints
cd backend
php test_api.php
```

## 📁 Project Structure

```
dz-food-delivery/
├── frontend/                 # React.js frontend
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── core/           # Core utilities
│   │   └── index.css       # Global styles
│   ├── package.json
│   └── vite.config.js
├── backend/                  # PHP backend API
│   ├── utils/              # Utility classes
│   │   ├── FileUploader.php
│   │   ├── NotificationService.php
│   │   └── AnalyticsService.php
│   ├── config.php          # Configuration
│   ├── api_routes.php      # API endpoints
│   ├── index.php           # Entry point
│   ├── test_api.php        # API testing
│   └── env.example         # Environment template
├── database/
│   └── enhanced_schema.sql # PostgreSQL schema
├── SETUP_GUIDE.md          # Detailed setup guide
├── deploy.sh               # Production deployment
├── quick-start.bat         # Windows quick start
└── README.md              # This file
```

## 🔧 Configuration

### Environment Variables

Create `backend/.env` with the following settings:

```env
# Database Configuration
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=food_delivery
DB_USER=your_username
DB_PASS=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRY=86400

# CORS Configuration
CORS_ORIGIN=http://localhost:5173

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Payment Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
```

### Database Schema

The enhanced schema includes:
- **Users** with role-based access
- **Restaurants** with ratings and reviews
- **Meals** with categories and pricing
- **Orders** with status tracking
- **Notifications** system
- **Analytics** and reporting tables
- **Payment** transactions
- **Delivery** zones and tracking
- **Promotions** and discounts

## 🧪 Testing

### API Testing
```bash
cd backend
php test_api.php
```

### Frontend Testing
```bash
cd frontend
npm run dev
# Open http://localhost:5173
```

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Restaurant browsing and filtering
- [ ] Cart functionality
- [ ] Checkout process
- [ ] Order management
- [ ] File uploads
- [ ] Notifications
- [ ] Analytics dashboard

## 🚀 Production Deployment

### Automated Deployment
```bash
# Make script executable (Linux/macOS)
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

### Manual Deployment Steps
1. **Configure Production Environment**
   - Set `APP_ENV=production`
   - Configure production database
   - Set up SSL certificates

2. **Web Server Configuration**
   - Apache: Use provided `.htaccess` files
   - Nginx: Use provided configuration

3. **Security Setup**
   - Enable HTTPS
   - Configure firewall
   - Set up monitoring

4. **Monitoring & Maintenance**
   - Set up log rotation
   - Configure backups
   - Monitor performance

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

### Restaurant Endpoints
- `GET /api/restaurants` - List restaurants
- `GET /api/restaurants/{id}` - Get restaurant details
- `POST /api/restaurants` - Create restaurant (admin)
- `PUT /api/restaurants/{id}` - Update restaurant
- `DELETE /api/restaurants/{id}` - Delete restaurant

### Order Endpoints
- `GET /api/orders` - List user orders
- `POST /api/orders` - Create new order
- `GET /api/orders/{id}` - Get order details
- `PUT /api/orders/{id}` - Update order status

### Analytics Endpoints
- `GET /api/analytics` - Get dashboard stats
- `GET /api/analytics/sales` - Sales reports
- `GET /api/analytics/users` - User analytics

## 🛠️ Development

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### Backend Development
```bash
cd backend
php -S localhost:8000
```

### Adding New Features
1. **Frontend**: Add components in `frontend/src/components/`
2. **Backend**: Add routes in `backend/api_routes.php`
3. **Database**: Update schema in `database/enhanced_schema.sql`

## 🔍 Troubleshooting

### Common Issues

**Database Connection Error:**
```bash
# Check PostgreSQL service
sudo systemctl status postgresql

# Test connection
psql -h localhost -U your_username -d food_delivery
```

**CORS Issues:**
- Verify `CORS_ORIGIN` in `.env` matches frontend URL
- Check browser console for CORS errors

**File Upload Issues:**
```bash
# Check upload directory permissions
ls -la backend/uploads/

# Check PHP upload settings
php -i | grep upload
```

**Email Not Sending:**
- Verify SMTP settings in `.env`
- Check if 2FA is enabled for Gmail
- Use app password instead of regular password

## 📞 Support

If you encounter issues:

1. Check the logs: `backend/logs/`
2. Verify environment variables
3. Test database connection
4. Review error messages in browser console
5. Check the troubleshooting section above

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🎉 Success!

Your DZ Food Delivery platform is now ready with:

✅ **Beautiful, animated frontend**  
✅ **Secure, scalable backend**  
✅ **Real-time notifications**  
✅ **Payment processing**  
✅ **File upload system**  
✅ **Analytics and reporting**  
✅ **Production-ready deployment**  

**Happy coding! 🚀**
