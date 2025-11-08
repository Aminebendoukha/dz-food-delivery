#!/bin/bash
# Database Setup Script for DZ Food Delivery
# PostgreSQL optimized schema setup

set -e

echo "🗄️  DZ Food Delivery - Database Setup"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL is not installed!${NC}"
    echo "Please install PostgreSQL first:"
    echo "  - Windows: Download from postgresql.org"
    echo "  - Linux: sudo apt install postgresql"
    echo "  - macOS: brew install postgresql"
    exit 1
fi

echo -e "${GREEN}✅ PostgreSQL found${NC}"

# Get database credentials
read -p "Enter PostgreSQL username (default: postgres): " DB_USER
DB_USER=${DB_USER:-postgres}

read -sp "Enter PostgreSQL password: " DB_PASS
echo ""

read -p "Enter database name (default: food_delivery): " DB_NAME
DB_NAME=${DB_NAME:-food_delivery}

read -p "Enter database host (default: localhost): " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Enter database port (default: 5432): " DB_PORT
DB_PORT=${DB_PORT:-5432}

echo ""
echo -e "${YELLOW}📋 Configuration:${NC}"
echo "  User: $DB_USER"
echo "  Database: $DB_NAME"
echo "  Host: $DB_HOST"
echo "  Port: $DB_PORT"
echo ""

read -p "Continue? (y/n): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled."
    exit 1
fi

# Set password
export PGPASSWORD=$DB_PASS

# Create database
echo -e "${YELLOW}📦 Creating database...${NC}"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME WITH ENCODING 'UTF8' LC_COLLATE='en_US.UTF-8' LC_CTYPE='en_US.UTF-8';" 2>/dev/null || echo "Database may already exist, continuing..."

# Run schema
echo -e "${YELLOW}📊 Creating tables and indexes...${NC}"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f optimized_schema.sql

# Ask about sample data
read -p "Load sample data? (y/n): " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}📝 Loading sample data...${NC}"
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f sample_data.sql
fi

# Analyze tables
echo -e "${YELLOW}🔍 Analyzing tables...${NC}"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "ANALYZE;"

echo ""
echo -e "${GREEN}✅ Database setup complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your database credentials"
echo "2. Test the connection: psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME"
echo "3. Start your backend server"

