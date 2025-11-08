# 🍽️ DZ Food Delivery - Frontend

Modern React-based frontend for the DZ Food Delivery platform.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Backend API running (see backend README)

### Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and set your backend URL
# VITE_API_URL=http://localhost:8000
```

### Development

```bash
# Start development server
npm run dev

# Open http://localhost:5173
```

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── core/           # Core utilities (auth, API)
│   ├── hooks/          # Custom React hooks
│   ├── utils/          # Helper functions
│   └── index.css       # Global styles
├── public/             # Static assets
└── package.json        # Dependencies
```

## 🎨 Features

- ⚡ **Fast**: Built with Vite for instant HMR
- 🎭 **Animated**: Framer Motion for smooth animations
- 📱 **Responsive**: Mobile-first design with Tailwind CSS
- 🔒 **Secure**: JWT authentication
- 🎯 **Accessible**: WCAG compliant
- ⚙️ **Optimized**: Code splitting & lazy loading

## 🧪 Testing

See [TESTING_GUIDE.md](../TESTING_GUIDE.md) for detailed testing instructions.

## 📦 Dependencies

- **React 18.2.0** - UI library
- **React Router 6.23.0** - Routing
- **Framer Motion 11.2.6** - Animations
- **Axios 1.7.2** - HTTP client
- **Tailwind CSS 3.4.4** - Styling
- **Vite 5.3.1** - Build tool

## 🔧 Configuration

### Environment Variables

Create `.env` file:

```env
VITE_API_URL=http://localhost:8000
```

### Vite Configuration

See `vite.config.js` for build optimization settings.

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🐛 Troubleshooting

See [TESTING_GUIDE.md](../TESTING_GUIDE.md) for common issues and solutions.

## 📄 License

See main project README.

