# ⚡ Quick Start - Frontend Testing

## 🎯 3-Step Setup

### Step 1: Install Dependencies
```bash
cd frontend
npm install
```

### Step 2: Create Environment File
```bash
# Windows PowerShell
echo "VITE_API_URL=http://localhost:8000" > .env

# Or manually create .env file with:
# VITE_API_URL=http://localhost:8000
```

### Step 3: Start Development Server
```bash
npm run dev
```

**That's it!** Open http://localhost:5173 in your browser.

## ✅ Verify It's Working

1. **Check the browser console** (F12) - should have no errors
2. **Home page loads** - you should see the hero section
3. **Navigation works** - click around the site

## 🔗 Backend Required

Make sure your backend is running on port 8000:
- Backend must be started separately
- API should be accessible at `http://localhost:8000`
- Test with: `curl http://localhost:8000/health`

## 🐛 Common Issues

**Port already in use?**
```bash
npm run dev -- --port 3000
```

**Dependencies not installing?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Styles not loading?**
- Restart the dev server
- Clear browser cache (Ctrl+Shift+R)

## 📖 Full Testing Guide

See [TESTING_GUIDE.md](../TESTING_GUIDE.md) for comprehensive testing instructions.

