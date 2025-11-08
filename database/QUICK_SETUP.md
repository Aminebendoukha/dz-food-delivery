# ⚡ Quick Database Setup

## 🚀 Fastest Way (PowerShell)

```powershell
cd database
.\setup.ps1
```

## 🐧 Linux/Mac

```bash
cd database
chmod +x setup.sh
./setup.sh
```

## 📝 Manual Setup

### 1. Create Database

```bash
psql -U postgres
CREATE DATABASE food_delivery;
\c food_delivery
```

### 2. Run Schema

```bash
psql -U postgres -d food_delivery -f database/optimized_schema.sql
```

### 3. Load Sample Data (Optional)

```bash
psql -U postgres -d food_delivery -f database/sample_data.sql
```

## ✅ Verify

```bash
psql -U postgres -d food_delivery -c "\dt"
```

You should see all tables created!

## 🔧 Update Backend Config

Update `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=food_delivery
DB_USER=postgres
DB_PASS=your_password
```

## 🎉 Done!

Your database is ready! See `DATABASE_GUIDE.md` for more details.

