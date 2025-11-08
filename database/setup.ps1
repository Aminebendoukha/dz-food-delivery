# Database Setup Script for DZ Food Delivery (PowerShell)
# PostgreSQL optimized schema setup

Write-Host "🗄️  DZ Food Delivery - Database Setup" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is installed
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlPath) {
    Write-Host "❌ PostgreSQL is not installed!" -ForegroundColor Red
    Write-Host "Please install PostgreSQL first:"
    Write-Host "  - Download from postgresql.org"
    Write-Host "  - Or use: choco install postgresql"
    exit 1
}

Write-Host "✅ PostgreSQL found" -ForegroundColor Green

# Get database credentials
$DB_USER = Read-Host "Enter PostgreSQL username (default: postgres)"
if ([string]::IsNullOrWhiteSpace($DB_USER)) { $DB_USER = "postgres" }

$securePass = Read-Host "Enter PostgreSQL password" -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePass)
$DB_PASS = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

$DB_NAME = Read-Host "Enter database name (default: food_delivery)"
if ([string]::IsNullOrWhiteSpace($DB_NAME)) { $DB_NAME = "food_delivery" }

$DB_HOST = Read-Host "Enter database host (default: localhost)"
if ([string]::IsNullOrWhiteSpace($DB_HOST)) { $DB_HOST = "localhost" }

$DB_PORT = Read-Host "Enter database port (default: 5432)"
if ([string]::IsNullOrWhiteSpace($DB_PORT)) { $DB_PORT = "5432" }

Write-Host ""
Write-Host "📋 Configuration:" -ForegroundColor Yellow
Write-Host "  User: $DB_USER"
Write-Host "  Database: $DB_NAME"
Write-Host "  Host: $DB_HOST"
Write-Host "  Port: $DB_PORT"
Write-Host ""

$confirm = Read-Host "Continue? (y/n)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-Host "Setup cancelled."
    exit 1
}

# Set password environment variable
$env:PGPASSWORD = $DB_PASS

# Create database
Write-Host "📦 Creating database..." -ForegroundColor Yellow
$createDb = "CREATE DATABASE $DB_NAME WITH ENCODING 'UTF8' LC_COLLATE='en_US.UTF-8' LC_CTYPE='en_US.UTF-8';"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c $createDb 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Database may already exist, continuing..." -ForegroundColor Yellow
}

# Run schema
Write-Host "📊 Creating tables and indexes..." -ForegroundColor Yellow
$schemaFile = Join-Path $PSScriptRoot "optimized_schema.sql"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $schemaFile

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Schema creation failed!" -ForegroundColor Red
    exit 1
}

# Ask about sample data
$loadSample = Read-Host "Load sample data? (y/n)"
if ($loadSample -eq "y" -or $loadSample -eq "Y") {
    Write-Host "📝 Loading sample data..." -ForegroundColor Yellow
    $sampleFile = Join-Path $PSScriptRoot "sample_data.sql"
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $sampleFile
}

# Analyze tables
Write-Host "🔍 Analyzing tables..." -ForegroundColor Yellow
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "ANALYZE;"

Write-Host ""
Write-Host "✅ Database setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Update backend/.env with your database credentials"
Write-Host "2. Test the connection: psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME"
Write-Host "3. Start your backend server"

# Clear password from environment
Remove-Item Env:\PGPASSWORD

