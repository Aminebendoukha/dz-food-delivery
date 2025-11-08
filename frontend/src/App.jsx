import { Routes, Route, Navigate, Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, Suspense, lazy } from "react";
import { AuthProvider, useAuth } from "./core/auth.jsx";
import { ToastProvider } from "./components/ToastProvider.jsx";
import { PageLoader } from "./components/LoadingSpinner.jsx";
import { ScrollToTop } from "./components/ScrollToTop.jsx";
import ScrollToTopButton from "./components/ScrollToTop.jsx";

// Lazy load pages for code splitting
const Home = lazy(() => import("./pages/Home.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const Restaurants = lazy(() => import("./pages/Restaurants.jsx"));
const RestaurantDetail = lazy(() => import("./pages/RestaurantDetail.jsx"));
const Cart = lazy(() => import("./pages/Cart.jsx"));
const Checkout = lazy(() => import("./pages/Checkout.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));

const Page = ({children}) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -20, scale: 0.98 }}
    transition={{ 
      duration: 0.5,
      ease: [0.4, 0, 0.2, 1]
    }}
    className="p-4 md:p-6 max-w-7xl mx-auto"
  >
    {children}
  </motion.div>
);

const NavLink = ({ to, children, icon }) => {
  const location = useLocation();
  const active = location.pathname === to;
  
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Link
        to={to}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
          active 
            ? "bg-white/20 text-white font-semibold shadow-lg" 
            : "text-white/80 hover:text-white hover:bg-white/10"
        }`}
        aria-current={active ? "page" : undefined}
      >
        {icon && <span className="text-lg">{icon}</span>}
        {children}
      </Link>
    </motion.div>
  );
};

const SearchBar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    // Keyboard shortcut: Ctrl/Cmd + K to focus search
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
        setTimeout(() => {
          const input = document.querySelector('input[type="text"]');
          if (input) input.focus();
        }, 100);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      nav(`/restaurants?search=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
    }
  };

  return (
    <div className="relative">
      <motion.div
        initial={false}
        animate={{ width: isSearchOpen ? 350 : 40 }}
        className="relative"
      >
        <form onSubmit={handleSearch} className="flex items-center">
          <motion.input
            type="text"
            placeholder={isSearchOpen ? "Search restaurants, cuisines..." : ""}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchOpen(true)}
            onBlur={() => setTimeout(() => setIsSearchOpen(false), 200)}
            className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all duration-300"
            whileFocus={{ scale: 1.02 }}
          />
          <motion.button
            type="submit"
            whileHover={{ scale: 1.1, rotate: 15 }}
            whileTap={{ scale: 0.9 }}
            className="absolute right-2 text-white/80 hover:text-white text-xl"
          >
            🔍
          </motion.button>
        </form>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-full mt-2 w-full card-glass-strong p-2"
          >
            <div className="text-white/60 text-xs mb-2">Press Enter to search</div>
            <div className="text-white/40 text-xs">Or use Ctrl+K to focus</div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // In real app, this would fetch from API
    // For now, show mock notifications
    if (user) {
      setNotifications([
        { id: 1, message: "Your order #1234 is on the way! 🚚", time: "2 min ago", read: false },
        { id: 2, message: "New restaurant added: Pizza Palace 🍕", time: "1 hour ago", read: false },
        { id: 3, message: "Special offer: 20% off on your next order! 🎉", time: "3 hours ago", read: true }
      ]);
    }
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-white/80 hover:text-white transition-colors"
      >
        <motion.span
          animate={{ rotate: isOpen ? [0, 10, -10, 0] : 0 }}
          transition={{ duration: 0.5 }}
        >
          🔔
        </motion.span>
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold"
          >
            {unreadCount}
          </motion.span>
        )}
      </motion.button>
      
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40"
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95, x: 20 }}
              animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
              exit={{ opacity: 0, y: -10, scale: 0.95, x: 20 }}
              className="absolute right-0 mt-2 w-80 card-glass-strong p-4 z-50 max-h-96 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-white text-lg">Notifications</h3>
                {unreadCount > 0 && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                    className="text-xs text-purple-300 hover:text-purple-200"
                  >
                    Mark all read
                  </motion.button>
                )}
              </div>
              <div className="space-y-2">
                {notifications.length === 0 ? (
                  <div className="text-center text-white/60 py-4">No notifications</div>
                ) : (
                  notifications.map((notification, index) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-3 rounded-lg text-sm transition-all cursor-pointer ${
                        notification.read 
                          ? 'bg-white/5 text-white/70' 
                          : 'bg-purple-500/20 text-white border border-purple-400/30'
                      }`}
                      onClick={() => setNotifications(prev => 
                        prev.map(n => n.id === notification.id ? { ...n, read: true } : n)
                      )}
                    >
                      <div className="font-medium mb-1">{notification.message}</div>
                      <div className="text-xs text-white/50">{notification.time}</div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const Nav = () => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-strong' : 'glass'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-3"
        >
          <Link to="/" className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-3xl">🍽️</span>
            <span className="hidden sm:block">DZ Food</span>
          </Link>
        </motion.div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-4">
          <SearchBar />
          <NavLink to="/restaurants" icon="🏪">Restaurants</NavLink>
          <NavLink to="/cart" icon="🛒">Cart</NavLink>
          {user && <NavLink to="/dashboard" icon="📊">Dashboard</NavLink>}
          <NotificationBell />
        </div>

        {/* Mobile Menu Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="lg:hidden p-2 text-white rounded-lg bg-white/20 backdrop-blur-sm"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          <motion.div
            animate={open ? "open" : "closed"}
            className="w-6 h-6 flex flex-col justify-center items-center"
          >
            <motion.span
              variants={{
                closed: { rotate: 0, y: 0 },
                open: { rotate: 45, y: 6 }
              }}
              className="w-5 h-0.5 bg-white block transition-all"
            />
            <motion.span
              variants={{
                closed: { opacity: 1 },
                open: { opacity: 0 }
              }}
              className="w-5 h-0.5 bg-white block mt-1 transition-all"
            />
            <motion.span
              variants={{
                closed: { rotate: 0, y: 0 },
                open: { rotate: -45, y: -6 }
              }}
              className="w-5 h-0.5 bg-white block mt-1 transition-all"
            />
          </motion.div>
        </motion.button>

        {/* Auth Buttons */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-3"
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all cursor-pointer"
                onClick={() => nav('/dashboard')}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-sm">
                  {user.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                </div>
                <div className="text-white/90 text-sm hidden xl:block">
                  {user.name || user.email}
                </div>
              </motion.div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={logout}
                className="px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 transition-all duration-300"
              >
                Logout
              </motion.button>
            </motion.div>
          ) : (
            <div className="flex items-center gap-3">
              <NavLink to="/login" icon="🔑">Login</NavLink>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  className="px-4 py-2 rounded-xl bg-white text-purple-600 font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg"
                  to="/register"
                >
                  Sign up
                </Link>
              </motion.div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden glass-strong border-t border-white/20"
          >
            <div className="p-4 space-y-3">
              <SearchBar />
              <NavLink to="/restaurants" icon="🏪">Restaurants</NavLink>
              <NavLink to="/cart" icon="🛒">Cart</NavLink>
              {user && <NavLink to="/dashboard" icon="📊">Dashboard</NavLink>}
              <NotificationBell />
              
              {user ? (
                <div className="pt-3 border-t border-white/20">
                  <div className="text-white/90 text-sm mb-3">
                    Welcome, {user.name || user.email}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={logout}
                    className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 transition-all duration-300"
                  >
                    Logout
                  </motion.button>
                </div>
              ) : (
                <div className="pt-3 border-t border-white/20 space-y-3">
                  <NavLink to="/login" icon="🔑">Login</NavLink>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      className="block w-full text-center px-4 py-2 rounded-xl bg-white text-purple-600 font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg"
                      to="/register"
                    >
                      Sign up
                    </Link>
                  </motion.div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

const Protected = ({ children, roles }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }
  
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

export default function App() {
  const location = useLocation();
  
  return (
    <AuthProvider>
      <ToastProvider>
        <ScrollToTop />
        <div className="min-h-screen">
          <Nav />
          <AnimatePresence mode="wait">
            <Page key={location.pathname}>
              <Suspense fallback={<PageLoader text="Loading page..." />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/restaurants" element={<Restaurants />} />
                  <Route path="/restaurant/:id" element={<RestaurantDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
                  <Route path="/dashboard" element={
                    <Protected roles={['client','admin','restaurant']}>
                      <Dashboard />
                    </Protected>
                  } />
                </Routes>
              </Suspense>
            </Page>
          </AnimatePresence>
          <ScrollToTopButton />
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}
